/* İletişim ve bilgiler sayfasını yönetim panelindeki ayarlardan doldurur. */
{
  const $ = (id) => document.getElementById(id);
  const A = window.AYARLAR;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  const satirlar = [
    ["Sorumlu", esc(A.sahip)],
    ["Adres", esc(A.adres)],
    ["E-posta", A.eposta && `<a href="mailto:${esc(A.eposta)}">${esc(A.eposta)}</a>`],
    ["Telefon", A.telefon && `<a href="tel:${esc(A.telefon.replace(/[^\d+]/g, ""))}">${esc(A.telefon)}</a>`],
    ["Vergi veya sicil no", esc(A.vergiNo)],
    ["Yer sağlayıcı", esc(A.yerSaglayici)],
  ].filter(([, d]) => d);
  $("kunye").innerHTML = A.sahip || A.eposta
    ? satirlar.map(([ad, d]) => `<div><dt>${ad}</dt><dd>${d}</dd></div>`).join("")
    : "<p>İletişim bilgileri henüz eklenmedi.</p>";

  $("komisyon").textContent = A.komisyon
    ? "Altında “Reklam: komisyonlu link” yazan düğmelerden alışveriş yaparsan mağaza bize komisyon ödeyebilir. Mağaza bu alışverişin bizim sitemizden geldiğini çerezle kaydeder. Komisyon performans puanını etkilemez."
    : "“Satın al” düğmeleri mağazaların ürün sayfalarına gider. Bu linklerden komisyon almıyoruz.";
  $("googleReklam").hidden = $("cerezler").hidden = !A.reklamGoster;
  $("yok").textContent = A.reklamGoster ? "Üyelik, form ve ziyaretçi sayacı yoktur." : "Üyelik, form, ziyaretçi sayacı ve reklam çerezi yoktur.";
  $("saklanan").textContent = A.reklamGoster ? "Bütçe seçimin, çerez tercihin ve sayfanın bir kopyası" : "Bütçe seçimin ve sayfanın bir kopyası";
  $("sorumlu").textContent = `Bu sitede kişisel verilerden sorumlu olan (veri sorumlusu) ${A.sahip || "site sahibi"}.`;
  $("barindirma").textContent = `Siteyi barındıran hizmet${A.yerSaglayici ? ` (${A.yerSaglayici})` : ""} sayfayı sana ulaştırmak ve güvenliği sağlamak için IP adresini, tarayıcı bilgini ve istek zamanını otomatik olarak kaydeder. Bu işlem meşru menfaate dayanır (Kanun madde 5/2-f). Sunucular yurt dışında olabilir.`;
}
