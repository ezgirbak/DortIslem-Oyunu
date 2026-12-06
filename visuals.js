/* =========================================================
   visuals.js — 4. Sınıf Özel Eğitim Dostu SVG Görsel Şemalar
   Parça-bütün modelleri, sayı doğrusu, bölme kutusu ve tablolar
   ========================================================= */

(function (global) {
  "use strict";

  function drawSmallIcon(type, x, y, scale) {
    const s = scale || 1;
    let inner = "";
    switch (type) {
      case "apple":
        inner = `<path d="M0,-9 C-8,-10 -12,-3 -10,5 C-9,11 -4,13 0,11 C4,13 9,11 10,5 C12,-3 8,-10 0,-9 Z" fill="#e63946"/><ellipse cx="4" cy="-11" rx="4" ry="2" transform="rotate(-25 4 -11)" fill="#2a9d8f"/>`;
        break;
      case "orange":
        inner = `<circle cx="0" cy="2" r="10" fill="#f77f00"/><ellipse cx="3" cy="-9" rx="4" ry="2" fill="#2a9d8f"/>`;
        break;
      case "book":
        inner = `<rect x="-10" y="-9" width="20" height="18" rx="3" fill="#4361ee"/><rect x="-7" y="-9" width="14" height="15" rx="1.5" fill="#eff6ff"/><line x1="0" y1="-9" x2="0" y2="6" stroke="#93c5fd" stroke-width="1.5"/>`;
        break;
      case "pencil":
        inner = `<g transform="rotate(-35)"><rect x="-4" y="-10" width="8" height="16" rx="1.5" fill="#ffb703"/><rect x="-4" y="-13" width="8" height="3.5" rx="1" fill="#ff758f"/><polygon points="-4,6 4,6 0,13" fill="#fde68a"/></g>`;
        break;
      case "flower":
        inner = `<circle cx="0" cy="-6" r="4" fill="#ff6b9d"/><circle cx="6" cy="-2" r="4" fill="#ff6b9d"/><circle cx="4" cy="5" r="4" fill="#ff6b9d"/><circle cx="-4" cy="5" r="4" fill="#ff6b9d"/><circle cx="-6" cy="-2" r="4" fill="#ff6b9d"/><circle cx="0" cy="0" r="4" fill="#ffbe0b"/>`;
        break;
      case "car":
        inner = `<rect x="-12" y="-2" width="24" height="10" rx="3" fill="#219ebc"/><path d="M-8,-2 L-5,-9 L5,-9 L8,-2 Z" fill="#8ecae6"/><circle cx="-7" cy="9" r="3.2" fill="#1e293b"/><circle cx="7" cy="9" r="3.2" fill="#1e293b"/>`;
        break;
      default:
        inner = `<polygon points="0,-11 3,-3 11,-3 5,2 7,10 0,6 -7,10 -5,2 -11,-3 -3,-3" fill="#ffbe0b" stroke="#b45309" stroke-width="1.3"/>`;
    }
    return `<g transform="translate(${x},${y}) scale(${s})">${inner}</g>`;
  }

  function renderAddCards(v) {
    const n = v.values.length;
    const cardW = n === 2 ? 180 : 142;
    const gap = n === 2 ? 56 : 40;
    const totalNeeded = n * cardW + (n - 1) * gap + 90;
    const startX = Math.max(20, (680 - totalNeeded) / 2);

    let html = "";
    v.values.forEach((val, idx) => {
      const x = startX + idx * (cardW + gap);
      const valStr = String(val);
      const fontSize = valStr.length > 7 ? 19 : valStr.length > 5 ? 23 : 28;
      html += `
        <rect x="${x}" y="28" width="${cardW}" height="96" rx="18" fill="#ffffff" stroke="#8ad8aa" stroke-width="3"/>
        ${drawSmallIcon(v.item, x + cardW / 2, 56, 1.15)}
        <text x="${x + cardW / 2}" y="103" text-anchor="middle" font-size="${fontSize}" font-weight="900" fill="#105c30">${valStr}</text>
      `;
      if (idx < n - 1) {
        const px = x + cardW + gap / 2;
        html += `
          <circle cx="${px}" cy="76" r="16" fill="#1f8a4c"/>
          <text x="${px}" y="83" text-anchor="middle" font-size="22" font-weight="900" fill="#ffffff">+</text>
        `;
      }
    });

    const eqX = startX + n * cardW + (n - 1) * gap + 22;
    html += `
      <text x="${eqX}" y="84" text-anchor="middle" font-size="28" font-weight="900" fill="#162a45">=</text>
      <rect x="${eqX + 20}" y="42" width="60" height="68" rx="16" fill="#e7f0ff" stroke="#1a56b0" stroke-width="3" stroke-dasharray="6 4"/>
      <text x="${eqX + 50}" y="87" text-anchor="middle" font-size="30" font-weight="900" fill="#1a56b0">?</text>
    `;

    return `<svg viewBox="0 0 680 152" role="img" aria-label="Toplama şeması">${html}</svg>`;
  }

  function renderPartWholeSub(v) {
    return `
      <svg viewBox="0 0 680 164" role="img" aria-label="Parça-bütün çıkarma modeli">
        <rect x="70" y="14" width="540" height="58" rx="16" fill="#fff4e8" stroke="#d96b14" stroke-width="3"/>
        ${drawSmallIcon(v.item, 118, 43, 1.2)}
        <text x="340" y="51" text-anchor="middle" font-size="24" font-weight="900" fill="#9a4405">Toplam: ${v.total}</text>

        <rect x="70" y="88" width="258" height="60" rx="16" fill="#ffffff" stroke="#f7b77d" stroke-width="3"/>
        <text x="199" y="125" text-anchor="middle" font-size="22" font-weight="800" fill="#d96b14">− ${v.part}</text>

        <rect x="342" y="88" width="268" height="60" rx="16" fill="#e7f0ff" stroke="#1a56b0" stroke-width="3" stroke-dasharray="6 4"/>
        <text x="476" y="125" text-anchor="middle" font-size="23" font-weight="900" fill="#1a56b0">Kalan: ?</text>
      </svg>
    `;
  }

  function renderTunnelGap(v) {
    return `
      <svg viewBox="0 0 680 176" role="img" aria-label="Geçit ve araç yükseklik farkı">
        <rect x="70" y="14" width="380" height="146" rx="16" fill="#eef4ff" stroke="#93c5fd" stroke-width="3"/>
        <rect x="70" y="14" width="380" height="26" rx="8" fill="#1a56b0"/>
        <text x="260" y="32" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">ÜST GEÇİT</text>

        <!-- Boşluk okları -->
        <line x1="260" y1="44" x2="260" y2="86" stroke="#d96b14" stroke-width="3" stroke-dasharray="4 3"/>
        <rect x="216" y="52" width="88" height="26" rx="10" fill="#fff4e8" stroke="#d96b14" stroke-width="2"/>
        <text x="260" y="70" text-anchor="middle" font-size="14" font-weight="900" fill="#9a4405">Boşluk: ?</text>

        <!-- Araç -->
        <rect x="140" y="88" width="210" height="64" rx="12" fill="#f59e0b" stroke="#b45309" stroke-width="2.5"/>
        <rect x="350" y="106" width="44" height="46" rx="8" fill="#fbbf24" stroke="#b45309" stroke-width="2.5"/>
        <circle cx="185" cy="154" r="12" fill="#1e293b"/>
        <circle cx="320" cy="154" r="12" fill="#1e293b"/>
        <circle cx="375" cy="154" r="12" fill="#1e293b"/>
        <text x="245" y="126" text-anchor="middle" font-size="19" font-weight="900" fill="#ffffff">${v.bottomVal} cm</text>

        <!-- Sağda toplam yükseklik -->
        <rect x="478" y="36" width="144" height="96" rx="16" fill="#ffffff" stroke="#d7e2f2" stroke-width="2.5"/>
        <text x="550" y="68" text-anchor="middle" font-size="14" font-weight="800" fill="#4b5d78">Geçit Yüksekliği</text>
        <text x="550" y="96" text-anchor="middle" font-size="22" font-weight="900" fill="#1a56b0">${v.topVal} cm</text>
        <text x="550" y="120" text-anchor="middle" font-size="14" font-weight="800" fill="#d96b14">Araç: ${v.bottomVal} cm</text>
      </svg>
    `;
  }

  function renderDigitCards(v) {
    const colors = ["#e7f0ff", "#e7f8ee", "#fff4e8", "#f2ecff"];
    const strokes = ["#1a56b0", "#1f8a4c", "#d96b14", "#6b46c1"];
    let cards = "";
    v.digits.forEach((d, i) => {
      const x = 148 + i * 102;
      cards += `
        <rect x="${x}" y="18" width="78" height="84" rx="16" fill="${colors[i % 4]}" stroke="${strokes[i % 4]}" stroke-width="3"/>
        <text x="${x + 39}" y="72" text-anchor="middle" font-size="38" font-weight="900" fill="${strokes[i % 4]}">${d}</text>
      `;
    });

    return `
      <svg viewBox="0 0 680 162" role="img" aria-label="Rakam kartları">
        ${cards}
        <rect x="118" y="116" width="190" height="36" rx="12" fill="#ffffff" stroke="#93c5fd" stroke-width="2"/>
        <text x="213" y="139" text-anchor="middle" font-size="15" font-weight="800" fill="#1a56b0">${v.labelLeft}: _ _ _ _</text>
        <text x="340" y="140" text-anchor="middle" font-size="22" font-weight="900" fill="#1f8a4c">+</text>
        <rect x="372" y="116" width="190" height="36" rx="12" fill="#ffffff" stroke="#93c5fd" stroke-width="2"/>
        <text x="467" y="139" text-anchor="middle" font-size="15" font-weight="800" fill="#1a56b0">${v.labelRight}: _ _ _ _</text>
      </svg>
    `;
  }

  function renderTableCompare(v) {
    const cols = v.headers.length;
    const rowCount = v.rows.length;
    const rowH = 32;
    const startY = 14;
    const tableW = 540;
    const startX = 70;
    const colW = tableW / cols;

    let out = `
      <rect x="${startX}" y="${startY}" width="${tableW}" height="${rowH}" rx="10" fill="#1a56b0"/>
    `;
    v.headers.forEach((h, c) => {
      out += `<text x="${startX + c * colW + colW / 2}" y="${startY + 21}" text-anchor="middle" font-size="15" font-weight="800" fill="#ffffff">${h}</text>`;
    });

    v.rows.forEach((row, r) => {
      const y = startY + (r + 1) * rowH + 4;
      const bg = r % 2 === 0 ? "#ffffff" : "#f2f5fb";
      out += `<rect x="${startX}" y="${y}" width="${tableW}" height="${rowH - 2}" rx="8" fill="${bg}" stroke="#d7e2f2" stroke-width="1.5"/>`;
      row.forEach((cell, c) => {
        out += `<text x="${startX + c * colW + colW / 2}" y="${y + 20}" text-anchor="middle" font-size="15" font-weight="${c === 0 ? 800 : 900}" fill="${c === 0 ? "#162a45" : "#1a56b0"}">${cell}</text>`;
      });
    });

    const totalH = startY + (rowCount + 1) * rowH + 16;
    return `<svg viewBox="0 0 680 ${totalH}" role="img" aria-label="Karşılaştırma tablosu">${out}</svg>`;
  }

  function renderMulCrates(v) {
    return `
      <svg viewBox="0 0 680 154" role="img" aria-label="Çarpma şeması">
        <rect x="64" y="22" width="180" height="106" rx="18" fill="#ffffff" stroke="#b794f4" stroke-width="3"/>
        ${drawSmallIcon(v.item, 154, 54, 1.3)}
        <text x="154" y="106" text-anchor="middle" font-size="24" font-weight="900" fill="#553c9a">${v.count} adet</text>

        <circle cx="282" cy="75" r="20" fill="#6b46c1"/>
        <text x="282" y="83" text-anchor="middle" font-size="24" font-weight="900" fill="#ffffff">×</text>

        <rect x="320" y="22" width="180" height="106" rx="18" fill="#ffffff" stroke="#b794f4" stroke-width="3"/>
        <text x="410" y="66" text-anchor="middle" font-size="15" font-weight="800" fill="#4b5d78">Her birinde</text>
        <text x="410" y="102" text-anchor="middle" font-size="26" font-weight="900" fill="#553c9a">${v.perCrate} ${v.unit}</text>

        <text x="530" y="84" text-anchor="middle" font-size="28" font-weight="900" fill="#162a45">=</text>
        <rect x="556" y="40" width="64" height="70" rx="16" fill="#e7f0ff" stroke="#1a56b0" stroke-width="3" stroke-dasharray="6 4"/>
        <text x="588" y="86" text-anchor="middle" font-size="30" font-weight="900" fill="#1a56b0">?</text>
      </svg>
    `;
  }

  function renderTwoEquations(v) {
    return `
      <svg viewBox="0 0 680 150" role="img" aria-label="Sembol bulma eşitlikleri">
        <rect x="44" y="24" width="270" height="62" rx="16" fill="#f2ecff" stroke="#b794f4" stroke-width="3"/>
        <text x="179" y="63" text-anchor="middle" font-size="22" font-weight="900" fill="#553c9a">${v.eq1}</text>

        <rect x="366" y="24" width="270" height="62" rx="16" fill="#e7f8ee" stroke="#8ad8aa" stroke-width="3"/>
        <text x="501" y="63" text-anchor="middle" font-size="22" font-weight="900" fill="#105c30">${v.eq2}</text>

        <rect x="220" y="100" width="240" height="38" rx="14" fill="#e7f0ff" stroke="#1a56b0" stroke-width="2.5"/>
        <text x="340" y="125" text-anchor="middle" font-size="20" font-weight="900" fill="#1a56b0">${v.ask}</text>
      </svg>
    `;
  }

  function renderDivShare(v) {
    const boxes = Math.min(v.groups, 6);
    const boxW = Math.min(108, (560 - (boxes - 1) * 14) / boxes);
    const startX = (680 - (boxes * boxW + (boxes - 1) * 14)) / 2;
    let bottomHtml = "";
    for (let i = 0; i < boxes; i++) {
      const bx = startX + i * (boxW + 14);
      bottomHtml += `
        <line x1="340" y1="68" x2="${bx + boxW / 2}" y2="98" stroke="#5cc6d0" stroke-width="3"/>
        <rect x="${bx}" y="98" width="${boxW}" height="52" rx="14" fill="#ffffff" stroke="#38b2ac" stroke-width="3"/>
        ${drawSmallIcon(v.item, bx + 26, 124, 0.95)}
        <text x="${bx + boxW - 24}" y="132" text-anchor="middle" font-size="22" font-weight="900" fill="#0e7c86">?</text>
      `;
    }

    return `
      <svg viewBox="0 0 680 162" role="img" aria-label="Eşit paylaşım bölme şeması">
        <rect x="200" y="12" width="280" height="56" rx="16" fill="#e6f7f8" stroke="#38b2ac" stroke-width="3"/>
        <text x="340" y="48" text-anchor="middle" font-size="24" font-weight="900" fill="#0e7c86">Toplam: ${v.total}</text>
        ${bottomHtml}
      </svg>
    `;
  }

  function renderDivBracket(v) {
    return `
      <svg viewBox="0 0 680 168" role="img" aria-label="Bölme işlemi şeması">
        <rect x="120" y="20" width="440" height="128" rx="20" fill="#ffffff" stroke="#38b2ac" stroke-width="3"/>
        <!-- Dikey ve yatay bölme çizgisi -->
        <line x1="340" y1="34" x2="340" y2="132" stroke="#0e7c86" stroke-width="4" stroke-linecap="round"/>
        <line x1="340" y1="80" x2="520" y2="80" stroke="#0e7c86" stroke-width="4" stroke-linecap="round"/>

        <text x="230" y="50" text-anchor="middle" font-size="13" font-weight="800" fill="#4b5d78">BÖLÜNEN</text>
        <text x="230" y="82" text-anchor="middle" font-size="24" font-weight="900" fill="#1a56b0">${v.dividend}</text>

        <text x="430" y="48" text-anchor="middle" font-size="13" font-weight="800" fill="#4b5d78">BÖLEN</text>
        <text x="430" y="70" text-anchor="middle" font-size="22" font-weight="900" fill="#0e7c86">${v.divisor}</text>

        <text x="430" y="102" text-anchor="middle" font-size="13" font-weight="800" fill="#4b5d78">BÖLÜM</text>
        <text x="430" y="126" text-anchor="middle" font-size="22" font-weight="900" fill="#0e7c86">${v.quotient}</text>

        <rect x="165" y="100" width="130" height="36" rx="10" fill="#fff4e8" stroke="#f7b77d" stroke-width="2"/>
        <text x="230" y="123" text-anchor="middle" font-size="15" font-weight="900" fill="#d96b14">Kalan: ${v.remainder}</text>
      </svg>
    `;
  }

  function renderNumberLineRound(v) {
    const ratio = (v.value - v.low) / (v.high - v.low);
    const dotX = 120 + ratio * 440;
    const midX = 340;
    const midVal = (v.low + v.high) / 2;

    return `
      <svg viewBox="0 0 680 162" role="img" aria-label="Sayı doğrusu üzerinde yuvarlama">
        <rect x="230" y="10" width="220" height="28" rx="14" fill="#fce7f3"/>
        <text x="340" y="29" text-anchor="middle" font-size="14" font-weight="900" fill="#9d174d">${v.stepLabel}</text>

        <line x1="100" y1="98" x2="580" y2="98" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
        <line x1="120" y1="84" x2="120" y2="112" stroke="#1a56b0" stroke-width="4"/>
        <line x1="${midX}" y1="88" x2="${midX}" y2="108" stroke="#94a3b8" stroke-width="3" stroke-dasharray="4 3"/>
        <line x1="560" y1="84" x2="560" y2="112" stroke="#1a56b0" stroke-width="4"/>

        <text x="120" y="138" text-anchor="middle" font-size="20" font-weight="900" fill="#1a56b0">${v.low}</text>
        <text x="${midX}" y="136" text-anchor="middle" font-size="14" font-weight="700" fill="#64748b">${midVal}</text>
        <text x="560" y="138" text-anchor="middle" font-size="20" font-weight="900" fill="#1a56b0">${v.high}</text>

        <circle cx="${dotX}" cy="98" r="10" fill="#c0266a" stroke="#ffffff" stroke-width="3"/>
        <rect x="${dotX - 42}" y="48" width="84" height="32" rx="10" fill="#c0266a"/>
        <text x="${dotX}" y="70" text-anchor="middle" font-size="18" font-weight="900" fill="#ffffff">${v.value}</text>
      </svg>
    `;
  }

  function renderRoundPair(v) {
    const unitWord = v.modeType === "ten" ? "En Yakın Onluk" : "En Yakın Yüzlük";
    return `
      <svg viewBox="0 0 680 154" role="img" aria-label="Yuvarlayarak tahmin şeması">
        <rect x="80" y="18" width="220" height="114" rx="18" fill="#ffffff" stroke="#f472b6" stroke-width="3"/>
        <text x="190" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#9d174d">${unitWord}</text>
        <text x="190" y="84" text-anchor="middle" font-size="28" font-weight="900" fill="#162a45">${v.a}</text>
        <rect x="135" y="96" width="110" height="26" rx="10" fill="#fce7f3"/>
        <text x="190" y="114" text-anchor="middle" font-size="15" font-weight="900" fill="#9d174d">≈ ?</text>

        <circle cx="340" cy="75" r="20" fill="#c0266a"/>
        <text x="340" y="83" text-anchor="middle" font-size="24" font-weight="900" fill="#ffffff">${v.opSymbol}</text>

        <rect x="380" y="18" width="220" height="114" rx="18" fill="#ffffff" stroke="#f472b6" stroke-width="3"/>
        <text x="490" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#9d174d">${unitWord}</text>
        <text x="490" y="84" text-anchor="middle" font-size="28" font-weight="900" fill="#162a45">${v.b}</text>
        <rect x="435" y="96" width="110" height="26" rx="10" fill="#fce7f3"/>
        <text x="490" y="114" text-anchor="middle" font-size="15" font-weight="900" fill="#9d174d">≈ ?</text>
      </svg>
    `;
  }

  function drawSvgFraction(x, y, whole, num, den, color) {
    const c = color || "#0369a1";
    let out = "";
    let fx = x;
    if (whole !== null && whole !== undefined && whole !== "") {
      out += `<text x="${x - 18}" y="${y + 8}" text-anchor="middle" font-size="26" font-weight="900" fill="${c}">${whole}</text>`;
      fx = x + 10;
    }
    out += `
      <text x="${fx}" y="${y - 6}" text-anchor="middle" font-size="20" font-weight="900" fill="${c}">${num}</text>
      <line x1="${fx - 16}" y1="${y + 1}" x2="${fx + 16}" y2="${y + 1}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
      <text x="${fx}" y="${y + 23}" text-anchor="middle" font-size="20" font-weight="900" fill="${c}">${den}</text>
    `;
    return out;
  }

  function renderFracBars(v) {
    const wholes = v.wholes || 1;
    const den = v.den;
    const filled = v.filled;
    const strokeColor = v.color || "#0284c7";
    const fillColor = v.fill || "#bae6fd";

    const gap = wholes === 1 ? 0 : wholes === 2 ? 32 : 22;
    const maxAvail = 580;
    const barW = wholes === 1 ? 420 : Math.floor((maxAvail - (wholes - 1) * gap) / wholes);
    const totalW = wholes * barW + (wholes - 1) * gap;
    const startX = (680 - totalW) / 2;
    const partW = barW / den;
    const barY = 58;
    const barH = 62;

    let html = `
      <rect x="210" y="12" width="260" height="28" rx="14" fill="#e0f2fe"/>
      <text x="340" y="31" text-anchor="middle" font-size="14" font-weight="900" fill="#0369a1">${v.title || "Kesir Modeli"}</text>
    `;

    let remaining = filled;
    for (let w = 0; w < wholes; w++) {
      const bx = startX + w * (barW + gap);
      for (let i = 0; i < den; i++) {
        const px = bx + i * partW;
        const isFilled = remaining > 0;
        if (isFilled) remaining--;
        html += `<rect x="${px}" y="${barY}" width="${partW}" height="${barH}" fill="${isFilled ? fillColor : "#ffffff"}" stroke="${strokeColor}" stroke-width="2.5"/>`;
      }
      html += `<rect x="${bx}" y="${barY}" width="${barW}" height="${barH}" fill="none" stroke="${strokeColor}" stroke-width="3.5" rx="4"/>`;
      if (wholes > 1) {
        html += `<text x="${bx + barW / 2}" y="${barY + barH + 24}" text-anchor="middle" font-size="13" font-weight="800" fill="#4b5d78">${w + 1}. Bütün</text>`;
      }
    }

    return `<svg viewBox="0 0 680 162" role="img" aria-label="Kesir çubuğu modeli">${html}</svg>`;
  }

  function renderFracNumberLine(v) {
    const maxW = v.maxWhole || 1;
    const den = v.den;
    const totalTicks = maxW * den;
    const leftX = 72;
    const lineW = 536;
    const stepX = lineW / totalTicks;
    const yLine = 104;

    let html = `
      <rect x="190" y="10" width="300" height="28" rx="14" fill="#e0f2fe"/>
      <text x="340" y="29" text-anchor="middle" font-size="14" font-weight="900" fill="#0369a1">${v.title || "Sayı Doğrusu"}</text>
      <line x1="${leftX - 24}" y1="${yLine}" x2="${leftX + lineW + 24}" y2="${yLine}" stroke="#1a56b0" stroke-width="3.5" stroke-linecap="round"/>
      <polygon points="${leftX + lineW + 28},${yLine} ${leftX + lineW + 16},${yLine - 6} ${leftX + lineW + 16},${yLine + 6}" fill="#1a56b0"/>
    `;

    for (let i = 0; i <= totalTicks; i++) {
      const x = leftX + i * stepX;
      const isWhole = i % den === 0;
      const tickH = isWhole ? 16 : 9;
      html += `<line x1="${x}" y1="${yLine - tickH}" x2="${x}" y2="${yLine + tickH}" stroke="#1a56b0" stroke-width="${isWhole ? 3.5 : 2}"/>`;
      if (isWhole) {
        html += `<text x="${x}" y="${yLine + 38}" text-anchor="middle" font-size="19" font-weight="900" fill="#162a45">${i / den}</text>`;
      }
    }

    (v.markers || []).forEach((m) => {
      const mx = leftX + m.pos * stepX;
      const mc = m.color || "#d96b14";
      html += `
        <circle cx="${mx}" cy="${yLine}" r="9" fill="${mc}" stroke="#ffffff" stroke-width="2.5"/>
        <rect x="${mx - 18}" y="${yLine - 48}" width="36" height="28" rx="9" fill="${mc}"/>
        <text x="${mx}" y="${yLine - 29}" text-anchor="middle" font-size="16" font-weight="900" fill="#ffffff">${m.label}</text>
      `;
    });

    return `<svg viewBox="0 0 680 162" role="img" aria-label="Kesirler sayı doğrusu">${html}</svg>`;
  }

  function renderFracCompare(v) {
    const items = v.items || [];
    const n = items.length;
    const rowH = n <= 2 ? 48 : n === 3 ? 38 : 32;
    const gap = n <= 2 ? 16 : 8;
    const startY = 18;
    const barX = 158;
    const barW = 390;

    let html = "";
    items.forEach((item, idx) => {
      const y = startY + idx * (rowH + gap);
      const partW = barW / item.den;
      const stroke = item.color || "#0284c7";
      const fill = item.fill || "#bae6fd";

      html += `<text x="142" y="${y + rowH * 0.65}" text-anchor="end" font-size="16" font-weight="900" fill="#162a45">${item.label}</text>`;
      for (let i = 0; i < item.den; i++) {
        const px = barX + i * partW;
        html += `<rect x="${px}" y="${y}" width="${partW}" height="${rowH}" fill="${i < item.num ? fill : "#ffffff"}" stroke="${stroke}" stroke-width="2"/>`;
      }
      html += `<rect x="${barX}" y="${y}" width="${barW}" height="${rowH}" fill="none" stroke="${stroke}" stroke-width="3" rx="4"/>`;

      if (item.rightText) {
        html += `<text x="${barX + barW + 22}" y="${y + rowH * 0.65}" text-anchor="start" font-size="16" font-weight="900" fill="${stroke}">${item.rightText}</text>`;
      }
    });

    const totalH = Math.max(150, startY + n * (rowH + gap) + 14);
    return `<svg viewBox="0 0 680 ${totalH}" role="img" aria-label="Kesir karşılaştırma çubukları">${html}</svg>`;
  }

  function renderFracEquation(v) {
    if (v.type === "two_types") {
      return `
        <svg viewBox="0 0 680 156" role="img" aria-label="Kesir çeşitleri sembol kartları">
          <rect x="52" y="20" width="266" height="114" rx="18" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/>
          ${drawSvgFraction(120, 74, null, v.leftNum, v.leftDen, "#0369a1")}
          <rect x="166" y="54" width="134" height="44" rx="12" fill="#ffffff" stroke="#7dd3fc" stroke-width="2"/>
          <text x="233" y="82" text-anchor="middle" font-size="17" font-weight="900" fill="#0369a1">${v.leftLabel}</text>

          <rect x="362" y="20" width="266" height="114" rx="18" fill="#e7f8ee" stroke="#1f8a4c" stroke-width="3"/>
          ${drawSvgFraction(430, 74, null, v.rightNum, v.rightDen, "#105c30")}
          <rect x="476" y="54" width="134" height="44" rx="12" fill="#ffffff" stroke="#8ad8aa" stroke-width="2"/>
          <text x="543" y="82" text-anchor="middle" font-size="17" font-weight="900" fill="#105c30">${v.rightLabel}</text>
        </svg>
      `;
    }

    if (v.type === "range") {
      return `
        <svg viewBox="0 0 680 150" role="img" aria-label="Kesir sıralama aralığı">
          <rect x="120" y="22" width="440" height="106" rx="20" fill="#f2f5fb" stroke="#93c5fd" stroke-width="3"/>
          ${drawSvgFraction(220, 74, null, v.a, v.den, "#1a56b0")}
          <text x="280" y="84" text-anchor="middle" font-size="30" font-weight="900" fill="#4b5d78">&lt;</text>
          ${drawSvgFraction(340, 74, null, "□", v.den, "#d96b14")}
          <text x="400" y="84" text-anchor="middle" font-size="30" font-weight="900" fill="#4b5d78">&lt;</text>
          ${drawSvgFraction(460, 74, null, v.b, v.den, "#1a56b0")}
        </svg>
      `;
    }

    // single card classify
    return `
      <svg viewBox="0 0 680 150" role="img" aria-label="Kesir kartı">
        <rect x="210" y="20" width="260" height="110" rx="20" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/>
        ${drawSvgFraction(340, 74, v.whole, v.num, v.den, "#0369a1")}
      </svg>
    `;
  }

  function renderVisual(visual) {
    if (!visual) return "";
    switch (visual.mode) {
      case "add_cards": return renderAddCards(visual);
      case "part_whole_sub": return renderPartWholeSub(visual);
      case "tunnel_gap": return renderTunnelGap(visual);
      case "digit_cards": return renderDigitCards(visual);
      case "table_compare": return renderTableCompare(visual);
      case "mul_crates": return renderMulCrates(visual);
      case "two_equations": return renderTwoEquations(visual);
      case "div_share": return renderDivShare(visual);
      case "div_bracket": return renderDivBracket(visual);
      case "number_line_round": return renderNumberLineRound(visual);
      case "round_pair": return renderRoundPair(visual);
      case "frac_bars": return renderFracBars(visual);
      case "frac_number_line": return renderFracNumberLine(visual);
      case "frac_compare": return renderFracCompare(visual);
      case "frac_equation": return renderFracEquation(visual);
      default: return "";
    }
  }

  global.VisualRenderer = {
    renderVisual
  };
})(window);
