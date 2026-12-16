{
  const $ = (id) => document.getElementById(id);
  const A = window.AYARLAR, H = window.HESAP;
  const { SEVIYE, esc, sayi, tl, deger, hazirla, kart, cubuklar } = window.KART;
  const kucuk = (s) => s.toLocaleLowerCase("tr");
  const hafiza = {
    al(k) { try { return localStorage.getItem(k); } catch { return null; } },
    yaz(k, v) { try { localStorage.setItem(k, v); } catch { /* gizli sekme */ } },
  };

  /* Üç ürünü tamamlanmamış kategoriler sitede görünmez */
  const K = window.KATEGORILER.filter(H.yayinda).map((k) => ({ ...k, urunler: k.urunler.map((_, i) => hazirla(k, i, window.FIYATLAR[k.kod]?.[i])) }));
  let secili = K[0];

  /* ---------- Fiyat / performans ---------- */
  const adimlar = () => [1, 2].map((i) => {
    const a = secili.urunler[i - 1], b = secili.urunler[i];
    const dTL = a.gorunur && b.gorunur ? b.fiyat - a.fiyat : null, dPuan = b.puan - a.puan;
    return { i, dTL, dPuan, oran: dTL > 0 ? (dPuan / dTL) * 100 : 0 };
  });
  const fiyatlarTam = () => secili.urunler.every((u) => u.gorunur);
  const isaretli = (n) => (n < 0 ? "−" : "+") + sayi(Math.abs(n));

  const temizAdim = (max) => {
    const ham = max / 4, us = 10 ** Math.floor(Math.log10(ham));
    return [1, 2, 2.5, 5, 10].map((k) => k * us).find((k) => k >= ham);
  };

  const egriCiz = () => {
    const svg = $("egri"), W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !fiyatlarTam()) return;
    const sol = 34, sag = 14, ust = 40, alt = 34;
    const enYuksek = Math.max(...secili.urunler.map((u) => u.fiyat)), adim = temizAdim(enYuksek);
    const xMax = enYuksek * 1.06;
    const x = (v) => sol + (v / xMax) * (W - sol - sag), y = (v) => H - alt - (v / 100) * (H - ust - alt);
    const xler = []; for (let v = 0; v <= enYuksek; v += adim) xler.push(v);
    const p = secili.urunler.map((u) => [x(u.fiyat), y(u.puan)]);
    /* Etiketleri çakışmadan ve taşmadan yerleştir: noktanın sağ altı, sol üstü, sol altı, sağ üstü */
    const dolu = p.map(([px, py]) => [px - 9, py - 9, px + 9, py + 9]);
    const yer = p.map(([px, py], i) => {
      const en = `${SEVIYE[i].ad} ${secili.urunler[i].puan} puan`.length * 7.9;
      const adaylar = [[14, 24, false], [8, -18, true], [-14, 24, true], [-8, -18, false]].map(([dx, dy, son]) => {
        const tx = px + dx, ty = py + dy, x0 = son ? tx - en : tx;
        return { x: tx, y: ty, son, kutu: [x0, ty - 15, x0 + en, ty + 4] };
      });
      if (i === 2) adaylar.unshift(adaylar[1]);
      const uygun = adaylar.find(({ kutu: [a, b, c, d] }) => a >= sol && c <= W && d <= H - alt + 4 && !dolu.some(([e, f, g, h]) => a < g && c > e && b < h && d > f)) || adaylar[i === 2 ? 0 : 2];
      dolu.push(uygun.kutu);
      return uygun;
    });
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML =
      [0, 25, 50, 75, 100].map((v) => `<path d="M${sol} ${y(v)}H${W - sag}" stroke="var(--line)"/><text x="${sol - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join("") +
      xler.map((v) => `<text x="${x(v)}" y="${H - 8}" text-anchor="${v ? "middle" : "start"}">${v ? tl(v) : "0"}</text>`).join("") +
      `<path d="M${p.map((q) => q.join(" ")).join("L")}" fill="none" stroke="var(--mut)" stroke-width="2" stroke-linejoin="round"/>` +
      p.map(([px, py], i) => `<g class="nokta" data-i="${i}" tabindex="0" role="img" aria-label="${SEVIYE[i].ad}: ${tl(secili.urunler[i].fiyat)}, ${secili.urunler[i].puan} puan">
        <circle cx="${px}" cy="${py}" r="22" fill="transparent"/><circle class="halka" cx="${px}" cy="${py}" r="11" fill="var(--bg)" stroke="var(--bg)" stroke-width="2"/><circle cx="${px}" cy="${py}" r="8" fill="var(--c${i})"/></g>
        <text class="ad" x="${yer[i].x}" y="${yer[i].y}" text-anchor="${yer[i].son ? "end" : "start"}"><tspan>${SEVIYE[i].ad}</tspan> ${secili.urunler[i].puan} puan</text>`).join("");
  };

  const ipucuGoster = (e) => {
    const g = e.target.closest?.(".nokta"), kutu = $("ipucu");
    if (!g) { kutu.hidden = true; return; }
    const i = +g.dataset.i, u = secili.urunler[i], c = g.querySelector("circle"), W = $("egri").clientWidth;
    kutu.innerHTML = `<b>${esc(u.ad)}</b><br>${tl(u.fiyat)}, ${u.puan} puan`;
    kutu.hidden = false;
    const yari = kutu.offsetWidth / 2;
    kutu.style.left = `${Math.min(Math.max(+c.getAttribute("cx"), yari), W - yari)}px`;
    kutu.style.top = `${c.getAttribute("cy")}px`;
  };

  /* ---------- Özellik çubukları ---------- */
  const ozellik = (o) => `<div><h3>${esc(o.ad)} <span>${o.azIyi ? "düşük olan iyi, " : ""}puandaki payı %${sayi(H.payYuzde(secili, o))}</span></h3>${cubuklar(o.deger, Math.max(...o.deger) || 1, (d) => deger(d, o.birim))}</div>`;

  /* Her hücrede değer ve o değerin aldığı puan birlikte görünür: puan hesabı açıkça izlenebilir */
  const tablo = () => {
    const satir = (ad, alt, hucre) => `<tr><td>${esc(ad)}${alt ? `<small>${esc(alt)}</small>` : ""}</td>${hucre.map(([h, k]) => `<td>${esc(h)}${k ? `<small>${esc(k)}</small>` : ""}</td>`).join("")}</tr>`;
    return `<thead><tr><th>Özellik</th>${SEVIYE.map((s) => `<th>${s.ad}</th>`).join("")}</tr></thead><tbody>` +
      secili.ozellikler.map((o) => satir(o.birim ? `${o.ad} (${o.birim})` : o.ad, `Payı %${sayi(H.payYuzde(secili, o))}, tam puan ${sayi(H.hedef(o), 2)} ve ${o.azIyi ? "altı" : "üstü"}`, o.deger.map((d, i) => [deger(d), `${Math.round(H.ozellikPuani(o, i))} puan`]))).join("") +
      satir("Performans puanı", "Paylara göre ortalama", secili.urunler.map((u) => [u.puan])) +
      satir("Fiyat", "", secili.urunler.map((u) => [u.gorunur ? tl(u.fiyat) : "Yenileniyor"])) + "</tbody>";
  };

  /* ---------- Seçili kategoriyi çiz ---------- */
  const goster = (kat) => {
    secili = kat;
    $("katAd").textContent = kat.ad;
    $("secim").innerHTML = K.map((k) => `<button type="button" data-kod="${esc(k.kod)}" aria-pressed="${k === kat}">${esc(k.ad)}</button>`).join("");
    document.querySelectorAll(".urun").forEach((n) => n.remove());
    $("sahne").insertAdjacentHTML("beforeend", kat.urunler.map((u, i) => kart(kat, i, u)).join(""));
    const ad = adimlar(), tam = fiyatlarTam();
    $("grafikAd").textContent = tam ? "Fiyata göre performans puanı (100 üzerinden)" : "Performans puanı (100 üzerinden)";
    $("fiyatli").hidden = !tam;
    $("puanlar").hidden = tam;
    $("puanlar").innerHTML = tam ? "" : cubuklar(kat.urunler.map((u) => u.puan), 100, (d) => `${d} puan`);
    /* Fiyat da puan da her basamakta artıyorsa basamakları karşılaştır, yoksa fiyatına göre en iyisini söyle */
    const enKarli = kat.urunler.reduce((e, u, i, l) => (u.puan / u.fiyat > l[e].puan / l[e].fiyat ? i : e), 0);
    $("bulgu").textContent = ad.every((a) => a.dTL > 0 && a.dPuan > 0)
      ? `${SEVIYE[1].gecis} geçerken her ${tl(100)} ${sayi(ad[0].oran)} puan kazandırıyor, ${SEVIYE[2].gecis} geçerken ${sayi(ad[1].oran)}`
      : `Fiyatına göre en çok puanı ${SEVIYE[enKarli].ad} veriyor`;
    /* Fiyatlardan biri gizliyse fiyat/performans hesabı yapılamaz, yalnızca puanlar gösterilir */
    if (!tam) $("bulgu").textContent = "Fiyatları yeniliyoruz, performans puanları geçerli";
    $("karar").textContent = kat.karar;
    $("adimlar").innerHTML = ad.map((a) => `<div><span>${SEVIYE[a.i - 1].ad} yerine ${SEVIYE[a.i].ad}</span><b>${a.dTL === null ? "" : `${a.dTL < 0 ? "−" : "+"}${tl(Math.abs(a.dTL))}`}</b><b>${isaretli(a.dPuan)} puan</b></div>`).join("");
    $("ozellikler").innerHTML = kat.ozellikler.map(ozellik).join("");
    $("tablo").innerHTML = tablo();
    $("ipucu").hidden = true;
    egriCiz();
  };

  /* ---------- Kategori listesi ---------- */
  const listele = () => {
    const butce = +$("butce").value, aranan = kucuk($("ara").value.trim());
    $("butceYazi").textContent = tl(butce);
    const uygun = K.filter((k) => kucuk(k.ad).includes(aranan));
    $("liste").innerHTML = uygun.map((k) => {
      const alinir = (u) => u.gorunur && u.fiyat <= butce;
      const yeten = k.urunler.map((u, i) => (alinir(u) ? i : -1)).filter((i) => i >= 0).pop();
      const enUcuz = Math.min(...k.urunler.filter((u) => u.gorunur).map((u) => u.fiyat));
      const sonuc = yeten !== undefined ? `Bütçen ${SEVIYE[yeten].ad} seviyesine yetiyor` : enUcuz < Infinity ? `En az ${tl(enUcuz)} gerekiyor` : "Fiyatları yeniliyoruz";
      return `<a href="#${esc(k.kod)}"><div><h3>${esc(k.ad)}</h3><p>${sonuc}</p></div>
        <div class="uc">${k.urunler.map((u, i) => `<span class="${alinir(u) ? `r${i}` : "ust"}">${SEVIYE[i].ad} <b>${u.gorunur ? tl(u.fiyat) : "Yenileniyor"}</b></span>`).join("")}</div></a>`;
    }).join("") || `<p class="bos">Bu adla bir kategori yok. Başka bir kelime dene.</p>`;
  };

  /* ---------- Olaylar ---------- */
  const adrestenAc = (kaydir) => {
    const kat = K.find((k) => `#${k.kod}` === location.hash);
    if (kat) { goster(kat); if (kaydir) scrollTo({ top: 0 }); }
    return !!kat;
  };
  $("secim").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const kat = K.find((k) => k.kod === b.dataset.kod);
    goster(kat);
    history.replaceState(null, "", `#${kat.kod}`);
    $("secim").querySelector("[aria-pressed=true]").focus({ preventScroll: true });
  });
  $("liste").addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a && a.hash === location.hash) { e.preventDefault(); adrestenAc(true); }
  });
  document.querySelector('a[href="#hesap"]').addEventListener("click", (e) => {
    e.preventDefault();
    $("hesap").open = true;
    $("hesap").scrollIntoView();
  });
  addEventListener("hashchange", () => adrestenAc(true));
  for (const o of ["pointerover", "focusin"]) $("egri").addEventListener(o, ipucuGoster);
  for (const o of ["pointerleave", "focusout"]) $("egri").addEventListener(o, () => { $("ipucu").hidden = true; });
  $("ara").addEventListener("input", listele);
  $("butce").addEventListener("input", () => { hafiza.yaz("butce", $("butce").value); listele(); });

  /* ---------- Başlangıç ---------- */
  $("butce").max = Math.max(1000, ...K.flatMap((k) => k.urunler.map((u) => u.fiyat || 0)));
  $("butce").value = hafiza.al("butce") || 1000;
  $("not").textContent = A.ornekVeri ? "Ürünler, fiyatlar ve özellikler örnektir." : "";
  if (K.length) {
    if (!adrestenAc(false)) goster(K[0]);
    listele();
    new ResizeObserver(egriCiz).observe($("egri"));
  } else {
    $("ust").innerHTML = `<section class="bant"><div class="ic"><h1>Ürünler hazırlanıyor</h1></div></section>`;
  }

  /* Telefona uygulama gibi kurulabilmesi için (yalnızca yayındaki sitede çalışır) */
  if (location.protocol === "https:" && window.top === window && "serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
