/* Ürün çizimleri. s = 0 Gümüş, 1 Altın, 2 Platin. m0, m1, m2: seviyelerin renk geçişleri. */
{
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="m0" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbfcfc"/><stop offset="1" stop-color="#929da6"/></linearGradient>
  <linearGradient id="m1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe59a"/><stop offset="1" stop-color="#bd8410"/></linearGradient>
  <linearGradient id="m2" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f7fcfc"/><stop offset="1" stop-color="#8aa8ad"/></linearGradient>
  <linearGradient id="celik" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f3f6f7"/><stop offset="1" stop-color="#a9b3ba"/></linearGradient>
</defs></svg>`);

  const koyu = ["#69747e", "#85590a", "#47636a"];
  const isik = ["#ffffff", "#fff0bd", "#ffffff"];
  const golge = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000" opacity=".2"/>`;

  const usbA = (x, yon) => `<g transform="translate(${x} 0) scale(${yon} 1)">
      <rect x="0" y="-17" width="42" height="34" rx="2" fill="url(#celik)"/>
      <rect x="0" y="5" width="42" height="12" fill="#000" opacity=".14"/>
      <rect x="18" y="-10" width="9" height="7" rx="1" fill="#39444b"/><rect x="18" y="3" width="9" height="7" rx="1" fill="#39444b"/>
    </g>`;
  const usbC = (x) => `<g transform="translate(${x} 0)"><rect x="-26" y="-10" width="30" height="20" rx="9" fill="url(#celik)"/><rect x="-26" y="-3" width="9" height="6" rx="3" fill="#39444b"/></g>`;

  const flash = (s) => `${golge(124, 154, 82, 9)}
    <g transform="translate(120 88) rotate(-24)">
      ${s === 2 ? usbC(-56) : ""}${usbA(s === 2 ? 56 : 48, 1)}
      <rect x="${s === 2 ? -58 : -78}" y="-25" width="${s === 2 ? 116 : 128}" height="50" rx="${[10, 8, 14][s]}" fill="url(#m${s})"/>
      <rect x="${s === 2 ? -58 : -78}" y="8" width="${s === 2 ? 116 : 128}" height="17" rx="8" fill="${koyu[s]}" opacity=".35"/>
      <rect x="${s === 2 ? -48 : -68}" y="-21" width="${s === 2 ? 96 : 108}" height="3" rx="1.5" fill="${isik[s]}" opacity=".85"/>
      ${s === 0 ? `<circle cx="-62" cy="0" r="7" fill="${koyu[0]}"/><g stroke="${koyu[0]}" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M16-10V10M25-10V10M34-10V10"/></g>` : ""}
      ${s === 1 ? `<path d="M-78-25h74v50h-74a8 8 0 0 1-8-8v-34a8 8 0 0 1 8-8z" fill="url(#celik)"/><path d="M-86 8h82v17h-74a8 8 0 0 1-8-8z" fill="#000" opacity=".14"/><circle cx="-24" cy="0" r="11" fill="url(#m1)"/><circle cx="-24" cy="0" r="4" fill="${koyu[1]}"/><circle cx="-70" cy="0" r="6" fill="#39444b"/>` : ""}
      ${s === 2 ? `<path d="M-30-3H30" stroke="${koyu[2]}" stroke-width="4" stroke-linecap="round" opacity=".55"/><circle cx="44" cy="-3" r="3.5" fill="#eabf4a"/>` : ""}
    </g>`;

  const kulaklik = (s) => {
    const w = [24, 30, 36][s], h = [52, 62, 70][s], b = [8, 11, 14][s];
    const kap = (x, y) => `<g transform="translate(${x} 104) scale(${y} 1) rotate(6)">
        <rect x="${w * 0.36}" y="${-h / 2 + 4}" width="17" height="${h - 8}" rx="8" fill="#2c363b"/>
        <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${w * 0.46}" fill="url(#m${s})"/>
        <path d="M${-w / 2 + 5} ${-h / 2 + 14}v${h - 28}" stroke="${isik[s]}" stroke-width="3" stroke-linecap="round" opacity=".85"/>
        <rect x="${w / 2 - 8}" y="${-h / 2 + 8}" width="6" height="${h - 16}" rx="3" fill="${koyu[s]}" opacity=".35"/>
      </g>`;
    return `${golge(120, 158, 74, 8)}
      <path d="M62 92C62 10 178 10 178 92" fill="none" stroke="${koyu[s]}" stroke-width="${b + 2}" stroke-linecap="round"/>
      <path d="M62 90C62 8 178 8 178 90" fill="none" stroke="url(#m${s})" stroke-width="${b}" stroke-linecap="round"/>
      ${s ? `<path d="M88 41C104 27 136 27 152 41" fill="none" stroke="#2c363b" stroke-width="${b - 2}" stroke-linecap="round"/>` : ""}
      ${kap(60, 1)}${kap(180, -1)}
      ${s === 2 ? `<circle cx="57" cy="112" r="3.5" fill="#eabf4a"/>` : ""}`;
  };

  const powerbank = (s) => {
    const w = [72, 70, 92][s], h = [116, 108, 130][s], x = 120 - w / 2, y = 150 - h;
    return `${golge(124, 152, w * 0.72, 9)}
      <path d="M${x + w - 8} ${y + 4}l14 7v${h - 18}l-14 7z" fill="${koyu[s]}"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${[12, 18, 14][s]}" fill="url(#m${s})"/>
      <path d="M${x + 7} ${y + 20}v${h - 40}" stroke="${isik[s]}" stroke-width="3" stroke-linecap="round" opacity=".85"/>
      ${s === 2
        ? `<rect x="${x + 18}" y="${y + 18}" width="${w - 36}" height="34" rx="6" fill="#132023"/><text x="120" y="${y + 42}" text-anchor="middle" font-size="20" font-weight="700" fill="#dff3f5" font-family="inherit">%87</text>`
        : [0, 1, 2, 3].map((i) => `<circle cx="${120 - 18 + i * 12}" cy="${y + 24}" r="3.5" fill="${i < 3 ? "#fff" : koyu[s]}" stroke="${koyu[s]}" stroke-width="1"/>`).join("")}
      <path d="M124 ${y + h * 0.48}l-13 22h10l-4 18 14-23h-10z" fill="${koyu[s]}" opacity=".7"/>
      <rect x="${120 - 22}" y="${y + h - 14}" width="18" height="7" rx="${s ? 3.5 : 1}" fill="#2c363b"/><rect x="${120 + 4}" y="${y + h - 14}" width="18" height="7" rx="${s === 2 ? 3.5 : 1}" fill="#2c363b"/>`;
  };

  const mouse = (s) => `${golge(126, 152, [44, 50, 62][s], 10)}
    ${s === 0 ? `<path d="M120 42C120 10 168 26 196 6" fill="none" stroke="#39444b" stroke-width="5" stroke-linecap="round"/>` : ""}
    ${s === 2 ? `<path d="M84 74C54 88 52 132 86 146L120 140V74z" fill="${koyu[2]}"/>` : ""}
    <path d="${["M120 36c28 0 39 24 39 58s-13 58-39 58-39-24-39-58 11-58 39-58z", "M120 30c31 0 43 26 43 62s-14 62-43 62-43-26-43-62 12-62 43-62z", "M122 22c34 0 46 28 46 68s-16 66-46 66-46-26-46-62 12-72 46-72z"][s]}" fill="url(#m${s})"/>
    <path d="${["M150 58c9 24 8 78-30 94 26 0 39-24 39-58 0-14-3-27-9-36z", "M153 54c10 26 8 84-33 100 29 0 43-26 43-62 0-15-3-29-10-38z", "M157 46c11 30 8 94-35 110 30 0 46-26 46-66 0-17-4-33-11-44z"][s]}" fill="${koyu[s]}" opacity=".35"/>
    <path d="M${[84, 80, 79][s]} 88q36 14 ${[73, 81, 88][s]} 0" fill="none" stroke="${koyu[s]}" stroke-width="2" opacity=".7"/>
    <path d="M120 ${[37, 31, 24][s]}V93" stroke="${koyu[s]}" stroke-width="2" opacity=".7"/>
    <rect x="113" y="50" width="14" height="28" rx="7" fill="#2c363b"/><rect x="117" y="54" width="3" height="20" rx="1.5" fill="#fff" opacity=".4"/>
    ${s ? `<path d="M81 98v13M82 117v12" stroke="#2c363b" stroke-width="6" stroke-linecap="round"/>` : ""}
    ${s === 2 ? `<rect x="64" y="96" width="9" height="24" rx="4.5" fill="#dfeaec" stroke="#2c363b" stroke-width="2"/>` : ""}
    <path d="M${[94, 91, 92][s]} 66q4-16 14-21" fill="none" stroke="${isik[s]}" stroke-width="4" stroke-linecap="round" opacity=".85"/>`;

  /* Kendine özel çizimi olmayan kategoriler için ürün kutusu */
  const kutu = (s) => {
    const w = [80, 92, 104][s], h = [66, 82, 98][s], x = 108 - w / 2, y = 152 - h;
    return `${golge(122, 153, w * 0.74, 8)}
      <path d="M${x + w} ${y}l24 -14v${h}l-24 14z" fill="${koyu[s]}"/>
      <path d="M${x} ${y}l24 -14h${w}l-24 14z" fill="url(#m${s})"/><path d="M${x} ${y}l24 -14h${w}l-24 14z" fill="#fff" opacity=".35"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#m${s})"/>
      <path d="M${x + w / 2 - 9} ${y}l24 -14h18l-24 14v${h * 0.32}h-18z" fill="${koyu[s]}" opacity=".45"/>
      <path d="M${x + 10} ${y + h - 20}h${w * 0.34}M${x + 10} ${y + h - 11}h${w * 0.22}" stroke="${koyu[s]}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
  };

  const hepsi = { kutu, flash, kulaklik, powerbank, mouse };
  window.urunCizimi = (tur, s) => `<svg viewBox="30 0 180 170" aria-hidden="true">${(hepsi[tur] || kutu)(s)}</svg>`;
}
