/* Google reklamları ve çerez onayı.
   Ziyaretçi kabul etmeden Google'a hiçbir istek gitmez ve reklam çerezi bırakılmaz.
   Reklam kapalıyken bu dosya hiçbir şey yapmaz. */
{
  const A = window.AYARLAR, ANAHTAR = "cerez-izni", GECERLI_GUN = 180;

  const oku = () => {
    try {
      const v = JSON.parse(localStorage.getItem(ANAHTAR));
      return v && Date.now() - v.an < GECERLI_GUN * 864e5 ? v.izin : null;
    } catch { return null; }
  };
  const yaz = (izin) => { try { localStorage.setItem(ANAHTAR, JSON.stringify({ izin, an: Date.now() })); } catch { /* gizli sekme */ } };

  /* Onay geri alınınca Google'ın bu siteye bıraktığı çerezleri sil */
  const cerezSil = () => {
    const parca = location.hostname.split(".");
    const alanlar = ["", ...parca.map((_, i) => `; domain=.${parca.slice(i).join(".")}`)];
    for (const c of document.cookie.split("; ")) {
      const ad = c.split("=")[0];
      if (/^__(gads|gpi|eoi)/.test(ad)) for (const a of alanlar) document.cookie = `${ad}=; path=/; max-age=0${a}`;
    }
  };

  const baslat = () => {
    const yer = document.getElementById("googleYeri"); // yalnızca ana sayfada var
    const yerel = location.protocol === "file:" || /^(localhost|127\.)/.test(location.hostname);
    let yuklendi = false;

    const yukle = () => {
      if (!yer || yuklendi) return;
      yuklendi = true;
      if (A.adsBirim) {
        yer.innerHTML = `<div class="ic"><p>Reklamlar</p>${yerel
          ? `<div class="reklamYeri">Google reklamı burada görünecek. Bu bilgisayardaki önizlemede gösterilmez.</div>`
          : `<ins class="adsbygoogle" style="display:block" data-ad-client="ca-${A.adsYayinci}" data-ad-slot="${A.adsBirim}" data-ad-format="auto" data-full-width-responsive="true"></ins>`}</div>`;
        yer.hidden = false;
      }
      if (yerel) return;
      const s = document.createElement("script");
      s.async = true;
      s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${A.adsYayinci}`;
      s.onerror = () => { yer.hidden = true; }; // reklam engelleyici
      document.head.append(s);
      if (A.adsBirim) (window.adsbygoogle = window.adsbygoogle || []).push({});
    };

    const sor = (odakla) => {
      document.querySelector(".cerez")?.remove();
      document.body.insertAdjacentHTML("afterbegin", `<section class="cerez" aria-label="Çerez onayı"><div class="ic">
        <p>Sitede Google reklamları gösteriyoruz. Kabul edersen Google, reklam seçmek ve ölçmek için cihazına çerez bırakır. Reddedersen reklam görünmez, site aynı şekilde çalışır. <a href="bilgi.html#gizlilik">Ayrıntılar</a></p>
        <div><button type="button" value="hayir">Reddet</button><button type="button" value="evet">Kabul et</button></div>
      </div></section>`);
      const kutu = document.querySelector(".cerez");
      if (odakla) kutu.querySelector("button").focus();
      kutu.addEventListener("click", (e) => {
        const izin = e.target.closest("button")?.value;
        if (!izin) return;
        const onceki = oku();
        yaz(izin);
        kutu.remove();
        if (izin === "evet") yukle();
        else if (onceki === "evet" || yuklendi) { cerezSil(); location.reload(); } // yüklenmiş reklam kodu ancak böyle kalkar
      });
    };

    /* Onay, verildiği kadar kolay geri alınabilsin */
    const tercih = document.createElement("button");
    tercih.type = "button";
    tercih.className = "cerezTercih";
    tercih.textContent = "Çerez tercihi";
    tercih.addEventListener("click", () => sor(true));
    (document.getElementById("cerezTercih") || document.querySelector("footer nav"))?.append(tercih);

    if (!yer) return; // Bilgiler sayfası onay vermeden de okunabilsin
    const izin = oku();
    if (izin === "evet") yukle();
    else if (!izin) sor(false);
  };

  if (A.reklamGoster && /^pub-\d{16}$/.test(A.adsYayinci)) baslat();
}
