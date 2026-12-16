/* Ürün kartı ve ortak yazım kuralları. Site ile yönetim sayfasındaki önizleme aynı kartı kullanır. */
{
  const A = window.AYARLAR, H = window.HESAP;
  const kok = document.documentElement.dataset.kok || ""; // yönetim sayfaları bir alt klasörde
  const SEVIYE = [
    { ad: "Gümüş", alt: "Giriş seviyesi" },
    { ad: "Altın", alt: "Orta seviye", gecis: "Altın’a" },
    { ad: "Platin", alt: "Üst seviye", gecis: "Platin’e" },
  ];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const sayi = (n, basamak = 1) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: basamak }).format(n);
  const tl = (n) => `${new Intl.NumberFormat("tr-TR", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n)}\u00a0TL`; // bölünmeyen boşluk: tutar ile TL aynı satırda kalır
  const birlesik = (s) => s.replace(/(\d) (?=(W|GB|TB|mAh|dB)\b)/g, "$1 "); // "12 W" bölünmesin
  const adres = (u) => (/^https?:\/\//.test(u.link) ? u.link : A.aramaAdresi + encodeURIComponent(u.ad));
  const deger = (d, birim) => (typeof d !== "number" ? "Bilgi yok" : d ? `${sayi(d, 2)}${birim ? ` ${birim}` : ""}` : "Yok");

  /* Ürüne fiyatını, tarihini ve hesaplanan puanını ekler */
  const hazirla = (kat, i, f) => {
    const gorunur = H.gorunur(f);
    return {
      ...kat.urunler[i], gorunur, puan: H.puan(kat, i), durum: H.durum(f), fiyat: gorunur ? f.fiyat : null,
      gun: gorunur ? H.tarihOku(f.tarih).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) : "",
    };
  };

  const madde = (liste, tur) => liste.map((m) => `<li class="${tur}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${tur === "arti" ? "M8 2v12M2 8h12" : "M2 8h12"}"/></svg><span><span class="gizli">${tur === "arti" ? "Artı: " : "Eksi: "}</span>${esc(m)}</span></li>`).join("");
  const resim = (kat, u, i) => (u.resim ? `<img src="${esc(/^resim\//.test(u.resim) ? kok + u.resim : u.resim)}" alt="${esc(u.ad)}">` : window.urunCizimi(kat.cizim, i));

  const kart = (kat, i, u) => `<article class="urun u${i}">
    <div class="plaka">
      <div class="bas"><h2>${SEVIYE[i].ad}</h2><span>${SEVIYE[i].alt}</span></div>
      ${i === kat.onerilen ? `<span class="oneri">Önerimiz</span>` : ""}${u.reklam ? `<span class="oneri reklam">Reklam</span>` : ""}
      <div class="resim">${resim(kat, u, i)}</div>
      <h3>${esc(birlesik(u.ad))}</h3>
      <p class="kime">${esc(u.kime)}</p>
      <div class="al">${u.gorunur ? `<strong>${tl(u.fiyat)}</strong>` : ""}<a class="btn" href="${esc(adres(u))}" target="_blank" rel="noopener sponsored" aria-label="${esc(u.ad)}: ${u.gorunur ? "satın al" : "güncel fiyata bak"}">${u.gorunur ? "Satın al" : "Güncel fiyata bak"}</a></div>
      <p class="tarih">${u.gorunur ? `Fiyat tarihi: ${u.gun}${u.durum === "eski" ? ", değişmiş olabilir" : ""}` : "Fiyatı yeniliyoruz"}</p>${A.komisyon && /^https?:\/\//.test(u.link) ? `<p class="tarih">Reklam: komisyonlu link</p>` : ""}
    </div>
    <div class="not"><p>${esc(u.neden)}</p><ul>${madde(u.arti, "arti")}${madde(u.eksi, "eksi")}</ul></div>
  </article>`;

  const cubuklar = (degerler, max, yazi) => degerler.map((d, i) => `<div class="cubuk"><span>${SEVIYE[i].ad}</span><div><i class="r${i}" style="width:${((d || 0) / max) * 100}%"></i><b>${esc(yazi(d))}</b></div></div>`).join("");

  window.KART = { SEVIYE, esc, sayi, tl, adres, deger, hazirla, kart, cubuklar };
}
