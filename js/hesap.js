/* Puan formülü, fiyat tarihi ve eksik bilgi kuralları. Hem site hem yönetim sayfaları bu dosyayı kullanır. */
{
  const A = window.AYARLAR;
  const ADLAR = ["Gümüş", "Altın", "Platin"];
  const iki = (n) => String(n).padStart(2, "0");

  /* ---------- Tarih ---------- */
  const tarihOku = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    if (!m) return null;
    const d = new Date(+m[1], m[2] - 1, +m[3]);
    return d.getMonth() === m[2] - 1 && d.getDate() === +m[3] ? d : null;
  };
  const bugun = (d = new Date()) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
  const yas = (s, simdi = new Date()) => {
    const d = tarihOku(s);
    return d ? Math.round((tarihOku(bugun(simdi)) - d) / 86400000) : null;
  };

  /* ---------- Fiyatın durumu ----------
     guncel: normal gösterilir        eski: gösterilir, "değişmiş olabilir" notu çıkar
     gizli: sitede gösterilmez        yok: fiyat veya tarih eksik, hatalı ya da gelecekte */
  const durum = (kayit, simdi) => {
    const y = kayit && kayit.fiyat > 0 ? yas(kayit.tarih, simdi) : null;
    if (y === null || y < -1) return "yok";
    return y > A.gizlemeGunu ? "gizli" : y > A.uyariGunu ? "eski" : "guncel";
  };
  const gorunur = (kayit, simdi) => ["guncel", "eski"].includes(durum(kayit, simdi));

  /* ---------- Puan ----------
     Her özellik hedefe ne kadar yaklaştıysa o oranda puan alır (en çok 100).
     azIyi olanlarda oran ters kurulur. Hedef boşsa üç üründen en iyisinin değeri hedef sayılır.
     Sonuç, paylara göre ağırlıklı ortalamadır. */
  const hedef = (o) => {
    if (o.hedef > 0) return o.hedef;
    const v = o.deger.filter((d) => d > 0);
    return v.length ? (o.azIyi ? Math.min(...v) : Math.max(...v)) : 0;
  };
  const ozellikPuani = (o, i) => {
    const d = o.deger[i], h = hedef(o);
    if (!(h > 0) || !(d > 0)) return 0;
    return 100 * Math.min(1, o.azIyi ? h / d : d / h);
  };
  const payToplami = (kat) => kat.ozellikler.reduce((t, o) => t + (o.pay || 0), 0);
  const payYuzde = (kat, o) => { const t = payToplami(kat); return t ? ((o.pay || 0) / t) * 100 : 0; };
  const puan = (kat, i) => Math.round(kat.ozellikler.reduce((t, o) => t + (payYuzde(kat, o) / 100) * ozellikPuani(o, i), 0));

  /* ---------- Eksik bilgiler ---------- */
  /* Bunlardan biri varsa kategori sitede gösterilmez, yönetim sayfasında taslak olarak durur */
  const eksikler = (k) => [
    ...(k.ad ? [] : ["kategori adı"]),
    ...ADLAR.filter((_, i) => !k.urunler[i]?.ad).map((a) => `${a} ürünü`),
    ...(k.ozellikler.length ? [] : ["en az bir özellik"]),
  ];
  const yayinda = (k) => !eksikler(k).length;

  /* Bunlar kategoriyi gizlemez ama düzeltilmesi iyi olur */
  const uyarilar = (k, fiyatOku) => {
    const u = [], dolu = [0, 1, 2].filter((i) => k.urunler[i]?.ad);
    const hangi = (kosul) => dolu.filter(kosul).map((i) => ADLAR[i]).join(", ");
    const ekle = (kimler, mesaj) => { if (kimler) u.push(`${kimler}: ${mesaj}`); };
    ekle(hangi((i) => !/^https?:\/\//.test(k.urunler[i].link)), "mağaza linki yok, düğme ürün adıyla arama açıyor.");
    ekle(hangi((i) => !(fiyatOku(i)?.fiyat > 0)), "fiyat girilmemiş.");
    for (const o of k.ozellikler) ekle(hangi((i) => typeof o.deger[i] !== "number"), `“${o.ad}” değeri girilmemiş, bu özellikten puan almıyor.`);
    const t = payToplami(k);
    if (k.ozellikler.length && t !== 100) u.push(t ? `Özellik paylarının toplamı %${t}. Puan hesabında 100’e oranlanıyor.` : "Özelliklerin payı yok, puanlar 0 çıkıyor.");
    if (yayinda(k)) {
      const artiyor = (d) => d.every((v, i) => !i || v > d[i - 1]);
      const f = [0, 1, 2].map((i) => fiyatOku(i)?.fiyat).filter((v) => v > 0);
      if (!artiyor(f)) u.push("Fiyatlar Gümüş’ten Platin’e doğru artmıyor.");
      if (!artiyor([0, 1, 2].map((i) => puan(k, i)))) u.push("Puanlar Gümüş’ten Platin’e doğru artmıyor.");
    }
    return u;
  };

  window.HESAP = { tarihOku, bugun, yas, durum, gorunur, hedef, ozellikPuani, payToplami, payYuzde, puan, eksikler, yayinda, uyarilar };
}
