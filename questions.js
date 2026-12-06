/* =========================================================
   questions.js — 4. Sınıf Düzeyinde Kolaydan Zora Soru Üretici
   Toplama, Çıkarma, Çarpma, Bölme ve Yuvarlama/Tahmin
   (4. Sınıf Deneme tarzında özgün ve görsel destekli)
   ========================================================= */

(function (global) {
  "use strict";

  const OP_META = {
    add: { label: "Toplama", symbol: "+", badgeClass: "op-add" },
    sub: { label: "Çıkarma", symbol: "−", badgeClass: "op-sub" },
    mul: { label: "Çarpma", symbol: "×", badgeClass: "op-mul" },
    div: { label: "Bölme", symbol: "÷", badgeClass: "op-div" },
    round: { label: "Yuvarlama", symbol: "≈", badgeClass: "op-round" },
    frac: { label: "Kesirler", symbol: "½", badgeClass: "op-frac" }
  };

  const DIFF_META = {
    easy: { label: "Kolay", emoji: "🌱", badgeClass: "diff-easy" },
    medium: { label: "Orta", emoji: "⭐", badgeClass: "diff-medium" },
    hard: { label: "Zor", emoji: "🔥", badgeClass: "diff-hard" }
  };

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickVariant(variantHint, count) {
    return typeof variantHint === "number" ? variantHint % count : randInt(0, count - 1);
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function roundTen(n) {
    return Math.round(n / 10) * 10;
  }

  function roundHundred(n) {
    return Math.round(n / 100) * 100;
  }

  function buildNumericOptions(answer, customOffsets) {
    const set = new Set([answer]);
    const stepBase = answer >= 1000 ? [10, -10, 100, -100, 20, -20, 200, -200, 1, -1] :
                     answer >= 100 ? [10, -10, 5, -5, 20, -20, 100, -100, 1, -1] :
                     [1, -1, 2, -2, 3, -3, 10, -10, 4, -4];
    const pool = shuffle((customOffsets || []).concat(stepBase));

    for (let i = 0; i < pool.length && set.size < 4; i++) {
      const cand = answer + pool[i];
      if (cand > 0 && cand !== answer) set.add(cand);
    }

    let k = 1;
    while (set.size < 4) {
      if (answer + k > 0) set.add(answer + k);
      k++;
    }
    return shuffle(Array.from(set));
  }

  function toSpeakableText(str) {
    return String(str)
      .replace(/(\d+)\s(\d+)\/(\d+)/g, "$1 tam $2 bölü $3")
      .replace(/(\d+)\/(\d+)/g, "$1 bölü $2")
      .replace(/▲/g, "üçgen")
      .replace(/★/g, "yıldız")
      .replace(/□/g, "kutu")
      .replace(/</g, " küçüktür ")
      .replace(/>/g, " büyüktür ");
  }

  function makeQuestion(cfg) {
    const meta = OP_META[cfg.op];
    const dMeta = DIFF_META[cfg.difficulty];
    const parts = [cfg.intro];
    if (cfg.bullets && cfg.bullets.length) parts.push(cfg.bullets.join(", "));
    parts.push(cfg.ask);

    return {
      op: cfg.op,
      opLabel: meta.label,
      opSymbol: meta.symbol,
      badgeClass: meta.badgeClass,
      difficulty: cfg.difficulty,
      diffLabel: dMeta.label,
      diffEmoji: dMeta.emoji,
      diffBadgeClass: dMeta.badgeClass,
      intro: cfg.intro,
      bullets: cfg.bullets || [],
      ask: cfg.ask,
      speakText: toSpeakableText(parts.join(" ")),
      answer: cfg.answer,
      options: cfg.options,
      hint: cfg.hint,
      explain: cfg.explain,
      visual: cfg.visual
    };
  }

  // =========================================================
  // 1. TOPLAMA SORULARI (Kolay -> Orta -> Zor)
  // =========================================================
  function createAddQuestion(diff, variantHint) {
    if (diff === "easy") {
      const scenarios = [
        { item: "book", unit: "kitap", place: "Bir okul kütüphanesine", act: "kitap eklendi." },
        { item: "flower", unit: "fidan", place: "Bir parka ilk gün", act: "fidan dikildi." },
        { item: "apple", unit: "kg elma", place: "Bir depoya sabah", act: "kg elma getirildi." }
      ];
      const sc = pick(scenarios);
      const a = randInt(11, 45) * 100 + randInt(1, 8) * 10;
      const b = randInt(10, 35) * 100 + randInt(1, 8) * 10;
      const ans = a + b;
      return makeQuestion({
        op: "add",
        difficulty: "easy",
        intro: `${sc.place} ${a} adet, ikinci gün ${b} adet ${sc.unit} kaydedildi.`,
        ask: `İki günde toplam kaç ${sc.unit} oldu?`,
        answer: ans,
        options: buildNumericOptions(ans, [100, -100, 10, -10, 1000]),
        hint: `İki sayıyı alt alta toplayalım: ${a} + ${b} = ?`,
        explain: `${a} + ${b} = ${ans} olur.`,
        visual: { mode: "add_cards", item: sc.item, values: [a, b] }
      });
    }

    if (diff === "medium") {
      // 3 toplananlı zihinden / kısa yoldan toplama (Deneme S3 / S10 tarzı)
      const variant = pickVariant(variantHint, 2);
      if (variant === 0) {
        const a = randInt(11, 28) * 100 + randInt(1, 9) * 10;
        const b = randInt(10, 22) * 100;
        const c = randInt(10, 24) * 100;
        const ans = a + b + c;
        return makeQuestion({
          op: "add",
          difficulty: "medium",
          intro: "Bir tren 3 günde sırayla şu yolları gitti:",
          bullets: [`1. gün: ${a} km`, `2. gün: ${b} km`, `3. gün: ${c} km`],
          ask: "Tren 3 günde toplam kaç kilometre yol gitti?",
          answer: ans,
          options: buildNumericOptions(ans, [100, -100, 200, -200]),
          hint: `Önce yüzlükleri zihinden toplayabilirsin: ${a} + ${b} + ${c}`,
          explain: `${a} + ${b} + ${c} = ${ans} km eder.`,
          visual: { mode: "add_cards", item: "car", values: [a, b, c] }
        });
      }

      const d1 = randInt(1250, 2450);
      const extra = randInt(240, 680);
      const d2 = d1 + extra;
      const ans = d1 + d2;
      return makeQuestion({
        op: "add",
        difficulty: "medium",
        intro: `Ece pazartesi günü ${d1} adım attı. Salı günü pazartesiden ${extra} adım fazla attı.`,
        ask: "Ece iki günde toplam kaç adım attı?",
        answer: ans,
        options: buildNumericOptions(ans, [-extra, 100, -100, 200]),
        hint: `1. Adım: Salı = ${d1} + ${extra}.  2. Adım: İki günü topla.`,
        explain: `Salı = ${d1} + ${extra} = ${d2}. Toplam = ${d1} + ${d2} = ${ans}.`,
        visual: { mode: "add_cards", item: "star", values: [d1, `${d1} + ${extra}`] }
      });
    }

    // HARD: Deneme S11 / S19 / S20 tarzı çok adımlı
    const variant = pickVariant(variantHint, 3);
    if (variant === 0) {
      // Rakam kartlarıyla en büyük çift + en küçük çift (S11 tarzı özgün rakamlar)
      const digitSets = [
        [3, 0, 5, 8],
        [1, 0, 4, 7],
        [2, 0, 6, 9],
        [5, 0, 3, 6]
      ];
      const digits = pick(digitSets);
      const sortedDesc = digits.slice().sort((x, y) => y - x);
      // En büyük çift için son rakam en küçük çift rakam (0 var!)
      const maxEven = Number(sortedDesc.join("")); // 0 zaten sonda olduğu için çift!

      const nonZeroAsc = digits.filter((d) => d !== 0).sort((x, y) => x - y);
      // En küçük çift: başa nonZeroAsc[0], ikinciye 0. Kalan iki rakamdan biri çiftse sona gelsin.
      const rem = [nonZeroAsc[1], nonZeroAsc[2]];
      let minEvenStr;
      if (rem[1] % 2 === 0) {
        minEvenStr = `${nonZeroAsc[0]}0${rem[0]}${rem[1]}`;
      } else if (rem[0] % 2 === 0) {
        minEvenStr = `${nonZeroAsc[0]}0${rem[1]}${rem[0]}`;
      } else {
        // 0'ı sona al: nonZeroAsc[0], nonZeroAsc[1], nonZeroAsc[2], 0
        minEvenStr = `${nonZeroAsc[0]}${nonZeroAsc[1]}${nonZeroAsc[2]}0`;
      }
      const minEven = Number(minEvenStr);
      const ans = maxEven + minEven;

      return makeQuestion({
        op: "add",
        difficulty: "hard",
        intro: `${digits.join(", ")} rakamları birer kez kullanılarak dört basamaklı sayılar yazılıyor.`,
        ask: "Yazılabilecek en büyük çift sayı ile en küçük çift sayının toplamı kaçtır?",
        answer: ans,
        options: buildNumericOptions(ans, [100, -100, 180, -180, 200]),
        hint: `En büyük çift: ${maxEven}. En küçük çift için 0 başa gelemez: ${minEven}.`,
        explain: `${maxEven} + ${minEven} = ${ans} olur.`,
        visual: { mode: "digit_cards", digits, labelLeft: "En Büyük Çift", labelRight: "En Küçük Çift" }
      });
    }

    if (variant === 1) {
      // 3 günlük koşu antrenmanı (S19 tarzı)
      const wed = randInt(14, 24) * 100 + 50;
      const less = randInt(2, 5) * 100 + 50;
      const more = randInt(2, 5) * 100;
      const mon = wed - less;
      const fri = wed + more;
      const ans = mon + wed + fri;

      return makeQuestion({
        op: "add",
        difficulty: "hard",
        intro: `Can çarşamba günü ${wed} m koştu. Pazartesi çarşambadan ${less} m az, cuma ise ${more} m fazla koştu.`,
        ask: "Can üç günde toplam kaç metre koştu?",
        answer: ans,
        options: buildNumericOptions(ans, [100, -100, 250, -250]),
        hint: `Pazartesi = ${wed} − ${less}. Cuma = ${wed} + ${more}. Sonra üç günü topla.`,
        explain: `Pazartesi ${mon} m, Çarşamba ${wed} m, Cuma ${fri} m. Toplam = ${ans} m.`,
        visual: { mode: "add_cards", item: "car", values: [`${wed}−${less}`, wed, `${wed}+${more}`] }
      });
    }

    // S20 tarzı: İki mağazadan farklı markalardan en az ödeme
    const a1 = randInt(18, 25) * 100 + 50;
    const b1 = a1 - randInt(3, 5) * 100;
    const a2 = randInt(11, 15) * 100 + 40;
    const b2 = a2 + randInt(1, 3) * 100;
    const a3 = randInt(48, 56) * 100 + 25;
    const b3 = a3 - randInt(1, 2) * 100 + 15;
    const ans = Math.min(a1, b1) + Math.min(a2, b2) + Math.min(a3, b3);

    return makeQuestion({
      op: "add",
      difficulty: "hard",
      intro: "Bir mağazada iki markanın ürün fiyatları şöyledir:",
      bullets: [
        `A Markası: Çamaşır ${a1} TL, Bulaşık ${a2} TL, Dolap ${a3} TL`,
        `B Markası: Çamaşır ${b1} TL, Bulaşık ${b2} TL, Dolap ${b3} TL`
      ],
      ask: "Farklı markalardan 3 ürün alan kişi en az kaç lira öder?",
      answer: ans,
      options: buildNumericOptions(ans, [100, -100, 200, 300]),
      hint: "Her ürün için A ve B markasından daha ucuz olanı seçip topla.",
      explain: `En ucuzlar: ${Math.min(a1, b1)} + ${Math.min(a2, b2)} + ${Math.min(a3, b3)} = ${ans} TL.`,
      visual: {
        mode: "table_compare",
        headers: ["Ürün", "A", "B"],
        rows: [
          ["Çamaşır", a1, b1],
          ["Bulaşık", a2, b2],
          ["Dolap", a3, b3]
        ]
      }
    });
  }

  // =========================================================
  // 2. ÇIKARMA SORULARI (Kolay -> Orta -> Zor)
  // =========================================================
  function createSubQuestion(diff, variantHint) {
    if (diff === "easy") {
      const total = randInt(32, 68) * 100 + randInt(2, 9) * 10;
      const sold = randInt(11, 28) * 100 + randInt(1, 5) * 10;
      const ans = total - sold;
      return makeQuestion({
        op: "sub",
        difficulty: "easy",
        intro: `Bir çiftçi ürettiği ${total} kg elmanın ${sold} kg'ını sattı.`,
        ask: "Çiftçinin elinde kaç kilogram elma kaldı?",
        answer: ans,
        options: buildNumericOptions(ans, [100, -100, 10, -10]),
        hint: `Toplamdan satılanı çıkaralım: ${total} − ${sold} = ?`,
        explain: `${total} − ${sold} = ${ans} kg elma kalır.`,
        visual: { mode: "part_whole_sub", total, part: sold, item: "apple" }
      });
    }

    if (diff === "medium") {
      const variant = pickVariant(variantHint, 2);
      if (variant === 0) {
        // Köprü/Tünel yüksekliği - araç yüksekliği (Deneme S5 tarzı)
        const bridge = randInt(42, 56) * 100;
        const truck = randInt(24, 36) * 100 + randInt(1, 9) * 10 + 5;
        const ans = bridge - truck;
        return makeQuestion({
          op: "sub",
          difficulty: "medium",
          intro: `Yüksekliği ${bridge} cm olan üst geçidin altından ${truck} cm yüksekliğinde bir araç geçiyor.`,
          ask: "Aracın üstü ile geçit arasında kaç santimetre boşluk kalır?",
          answer: ans,
          options: buildNumericOptions(ans, [100, -100, 50, -50]),
          hint: `Boşluk = Geçit yüksekliği − Araç yüksekliği (${bridge} − ${truck}).`,
          explain: `${bridge} − ${truck} = ${ans} cm boşluk kalır.`,
          visual: { mode: "tunnel_gap", topVal: bridge, bottomVal: truck }
        });
      }

      // Mahalle nüfusu / Fabrika (S9 / S12 tarzı)
      const total = randInt(6400, 9600);
      const part = randInt(2800, 4900);
      const ans = total - part;
      return makeQuestion({
        op: "sub",
        difficulty: "medium",
        intro: `Nüfusu ${total} olan bir kasabada iki mahalle vardır. Kuzey Mahallesi'nin nüfusu ${part}'tür.`,
        ask: "Güney Mahallesi'nin nüfusu kaçtır?",
        answer: ans,
        options: buildNumericOptions(ans, [100, -100, 10, 200]),
        hint: `Toplam nüfustan Kuzey Mahallesi'ni çıkar: ${total} − ${part}.`,
        explain: `${total} − ${part} = ${ans} olur.`,
        visual: { mode: "part_whole_sub", total, part, item: "book" }
      });
    }

    // HARD: S13 veya S18 tarzı
    const variant = pickVariant(variantHint, 2);
    if (variant === 0) {
      // Tablodaki en az ve en çok ziyaretçi farkı (S13 tarzı)
      const vals = [
        randInt(810, 960),
        randInt(1100, 1450),
        randInt(2650, 3190),
        randInt(1750, 2250)
      ];
      const minV = vals[0];
      const maxV = vals[2];
      const ans = maxV - minV;

      return makeQuestion({
        op: "sub",
        difficulty: "hard",
        intro: "Bir bilim merkezine 4 günde gelen ziyaretçi sayıları şöyledir:",
        bullets: [
          `Salı: ${vals[0]}`,
          `Çarşamba: ${vals[1]}`,
          `Cumartesi: ${vals[2]}`,
          `Pazar: ${vals[3]}`
        ],
        ask: "En fazla ve en az ziyaretçi gelen günlerin farkı kaçtır?",
        answer: ans,
        options: buildNumericOptions(ans, [100, -100, 50, -50]),
        hint: `En büyük sayı ${maxV}, en küçük sayı ${minV}. Farkını bul.`,
        explain: `${maxV} − ${minV} = ${ans} olur.`,
        visual: {
          mode: "table_compare",
          headers: ["Gün", "Ziyaretçi"],
          rows: [
            ["Salı", vals[0]],
            ["Çarşamba", vals[1]],
            ["Cumartesi", vals[2]],
            ["Pazar", vals[3]]
          ]
        }
      });
    }

    // S18 tarzı parkur sorusu
    const track = randInt(2, 3) * 1000;
    const rem1 = randInt(120, 340);
    const rem2 = randInt(410, 780);
    const rem3 = randInt(820, 1180);
    const ans = (track - rem1) + (track - rem2) + (track - rem3);

    return makeQuestion({
      op: "sub",
      difficulty: "hard",
      intro: `Eda, Can ve Ela ${track} metrelik bir parkurda bisiklet sürüyor. Bitişe:`,
      bullets: [`Eda ${rem1} m kala`, `Can ${rem2} m kala`, `Ela ${rem3} m kala bıraktı`],
      ask: "Üçü toplam kaç metre bisiklet sürmüştür?",
      answer: ans,
      options: buildNumericOptions(ans, [100, -100, 200, -200]),
      hint: `Her biri için ${track}'den kalan mesafeyi çıkar, sonra üçünü topla.`,
      explain: `${track - rem1} + ${track - rem2} + ${track - rem3} = ${ans} m.`,
      visual: { mode: "part_whole_sub", total: track, part: rem1, item: "car" }
    });
  }

  // =========================================================
  // 3. ÇARPMA SORULARI (Kolay -> Orta -> Zor)
  // =========================================================
  function createMulQuestion(diff, variantHint) {
    if (diff === "easy") {
      const variant = pickVariant(variantHint, 2);
      if (variant === 0) {
        const boxes = randInt(4, 8);
        const perBox = randInt(14, 36);
        const ans = boxes * perBox;
        return makeQuestion({
          op: "mul",
          difficulty: "easy",
          intro: `Bir kırtasiyede ${boxes} kutu var. Her kutuda ${perBox} kalem bulunuyor.`,
          ask: "Kutularda toplam kaç kalem vardır?",
          answer: ans,
          options: buildNumericOptions(ans, [perBox, -perBox, 10, -10]),
          hint: `${boxes} ile ${perBox} sayılarını çarpalım: ${boxes} × ${perBox} = ?`,
          explain: `${boxes} × ${perBox} = ${ans} kalem vardır.`,
          visual: { mode: "mul_crates", count: boxes, perCrate: perBox, unit: "kalem", item: "pencil" }
        });
      }

      const a = randInt(18, 65);
      const mult = pick([10, 100, 200, 300]);
      const ans = a * mult;
      return makeQuestion({
        op: "mul",
        difficulty: "easy",
        intro: `Bir markette her kolide ${mult} adet meyve suyu bulunan ${a} koli vardır.`,
        ask: "Kısa yoldan çarparak toplam meyve suyu sayısını bulun.",
        answer: ans,
        options: buildNumericOptions(ans, [ans / 10 > 0 ? -Math.floor(ans * 0.9) : 100, 100, -100, 1000]),
        hint: `Sıfırları görmeden çarp, sonra sıfırları sona ekle: ${a} × ${mult}.`,
        explain: `${a} × ${mult} = ${ans} eder.`,
        visual: { mode: "mul_crates", count: a, perCrate: mult, unit: "adet", item: "orange" }
      });
    }

    if (diff === "medium") {
      const variant = pickVariant(variantHint, 2);
      if (variant === 0) {
        // 3 basamaklı x 2 basamaklı (Ders 4 S1-S2 tarzı)
        const crates = randInt(112, 185);
        const perCrate = randInt(14, 28);
        const ans = crates * perCrate;
        return makeQuestion({
          op: "mul",
          difficulty: "medium",
          intro: `Bir meyve bahçesindeki ${crates} kasanın her birinde ${perCrate} elma vardır.`,
          ask: "Kasalarda toplam kaç elma vardır?",
          answer: ans,
          options: buildNumericOptions(ans, [100, -100, crates, -crates, 20]),
          hint: `Alt alta çarpma yap: ${crates} × ${perCrate}. İkinci satırı 1 basamak sola kaydırmayı unutma!`,
          explain: `${crates} × ${perCrate} = ${ans} elma eder.`,
          visual: { mode: "mul_crates", count: crates, perCrate, unit: "elma", item: "apple" }
        });
      }

      // Sembollü kısa yoldan çarpma (Ders 4 S5 tarzı)
      const n1 = randInt(24, 58);
      const tri = pick([10, 100]);
      const star = randInt(35, 85);
      const ans = tri + star;
      return makeQuestion({
        op: "mul",
        difficulty: "medium",
        intro: `${n1} × ▲ = ${n1 * tri}  ve  ★ × 10 = ${star * 10} eşitlikleri veriliyor.`,
        ask: "Buna göre ▲ + ★ işleminin sonucu kaçtır?",
        answer: ans,
        options: buildNumericOptions(ans, [10, -10, 20, -20]),
        hint: `Önce ▲ = ${tri} ve ★ = ${star} değerlerini bul, sonra topla.`,
        explain: `▲ = ${tri}, ★ = ${star}. Toplam = ${tri} + ${star} = ${ans}.`,
        visual: {
          mode: "two_equations",
          eq1: `${n1} × ▲ = ${n1 * tri}`,
          eq2: `★ × 10 = ${star * 10}`,
          ask: "▲ + ★ = ?"
        }
      });
    }

    // HARD: Tahmin x Gerçek çarpım farkı veya 2 adımlı çarpma
    const variant = pickVariant(variantHint, 2);
    if (variant === 0) {
      // Ders 4 S6 tarzı: çarpanları onluğa yuvarlayıp fark bulma
      const a = randInt(3, 6) * 10 + randInt(7, 9); // yukarı yuvarlanacak
      const b = randInt(2, 5) * 10 + randInt(1, 3); // aşağı yuvarlanacak
      const real = a * b;
      const est = roundTen(a) * roundTen(b);
      const ans = Math.abs(real - est);

      return makeQuestion({
        op: "mul",
        difficulty: "hard",
        intro: `${a} × ${b} işleminin çarpanları en yakın onluğa yuvarlanarak tahmini sonucu bulunuyor.`,
        ask: "Gerçek sonuç ile tahmini sonuç arasındaki fark kaçtır?",
        answer: ans,
        options: buildNumericOptions(ans, [10, -10, 4, -4, 12]),
        hint: `Tahmin: ${roundTen(a)} × ${roundTen(b)} = ${est}. Gerçek: ${a} × ${b}. Sonra farkını al.`,
        explain: `Gerçek = ${real}, Tahmin = ${est}. Fark = ${ans}.`,
        visual: { mode: "round_pair", a, b, opSymbol: "×", modeType: "ten" }
      });
    }

    const p1 = randInt(115, 165);
    const c1 = randInt(12, 16);
    const p2 = randInt(65, 95);
    const c2 = 10;
    const ans = p1 * c1 + p2 * c2;
    return makeQuestion({
      op: "mul",
      difficulty: "hard",
      intro: "Bir okul alışverişinde alınan ürünler şöyledir:",
      bullets: [`Tanesi ${p1} TL'den ${c1} çanta`, `Tanesi ${p2} TL'den ${c2} kalemlik`],
      ask: "Alışveriş için toplam kaç lira ödenir?",
      answer: ans,
      options: buildNumericOptions(ans, [100, -100, 50, -50]),
      hint: `Çantalar = ${p1} × ${c1}. Kalemlikler = ${p2} × ${c2}. İkisini topla.`,
      explain: `${p1 * c1} + ${p2 * c2} = ${ans} TL ödenir.`,
      visual: { mode: "mul_crates", count: c1, perCrate: p1, unit: "TL", item: "book" }
    });
  }

  // =========================================================
  // 4. BÖLME SORULARI (Kolay -> Orta -> Zor)
  // =========================================================
  function createDivQuestion(diff, variantHint) {
    if (diff === "easy") {
      const divisor = randInt(3, 6);
      const quotient = randInt(14, 48);
      const total = divisor * quotient;
      return makeQuestion({
        op: "div",
        difficulty: "easy",
        intro: `${total} adet kitap ${divisor} rafa eşit olarak diziliyor.`,
        ask: "Her rafta kaç kitap olur?",
        answer: quotient,
        options: buildNumericOptions(quotient, [10, -10, 2, -2]),
        hint: `Toplam kitabı raf sayısına bölelim: ${total} ÷ ${divisor} = ?`,
        explain: `${total} ÷ ${divisor} = ${quotient} kitap olur.`,
        visual: { mode: "div_share", total, groups: divisor, item: "book" }
      });
    }

    if (diff === "medium") {
      const variant = pickVariant(variantHint, 2);
      if (variant === 0) {
        // Bölünen = Bölen x Bölüm + Kalan (Ders 4 S9 tarzı)
        const divisor = randInt(11, 16);
        const quotient = randInt(18, 32);
        const rem = randInt(2, divisor - 2);
        const ans = divisor * quotient + rem;
        return makeQuestion({
          op: "div",
          difficulty: "medium",
          intro: `Bir bölme işleminde bölen ${divisor}, bölüm ${quotient} ve kalan ${rem}'dir.`,
          ask: "Bu bölme işleminde bölünen sayı kaçtır?",
          answer: ans,
          options: buildNumericOptions(ans, [-rem, rem, 10, -10]),
          hint: `Kural: Bölünen = (Bölen × Bölüm) + Kalan = (${divisor} × ${quotient}) + ${rem}.`,
          explain: `${divisor} × ${quotient} = ${divisor * quotient}. ${divisor * quotient} + ${rem} = ${ans}.`,
          visual: { mode: "div_bracket", dividend: "?", divisor, quotient, remainder: rem }
        });
      }

      // Ortada sıfır çıkan 4 basamaklı bölme (Ders 4 S12 tarzı: 4218 / 6 = 703)
      const divisor = randInt(4, 8);
      const hundreds = randInt(3, 8);
      const ones = randInt(2, 9);
      const quotient = hundreds * 100 + ones;
      const total = divisor * quotient;
      return makeQuestion({
        op: "div",
        difficulty: "medium",
        intro: `Bir depodaki ${total} kg pirinç ${divisor} eşit çuvala dolduruluyor.`,
        ask: "Her çuvalda kaç kilogram pirinç olur?",
        answer: quotient,
        options: buildNumericOptions(quotient, [-90, 90, 10, -10]), // 73 vs 703 tuzağı!
        hint: `${total} ÷ ${divisor} bölerken, bölenin içinde olmayan basamak için bölüme 0 yazmayı unutma!`,
        explain: `${total} ÷ ${divisor} = ${quotient} kg olur.`,
        visual: { mode: "div_share", total, groups: divisor, item: "orange" }
      });
    }

    // HARD: En büyük bölünen veya iki aşamalı bölme (Ders 4 S10 / S11 tarzı)
    const variant = pickVariant(variantHint, 2);
    if (variant === 0) {
      const divisor = randInt(7, 12);
      const quotient = randInt(24, 42);
      const maxRem = divisor - 1;
      const ans = divisor * quotient + maxRem;
      return makeQuestion({
        op: "div",
        difficulty: "hard",
        intro: `Kalanlı bir bölme işleminde bölen ${divisor}, bölüm ${quotient}'tür.`,
        ask: "Buna göre bölünen sayı en fazla kaç olabilir?",
        answer: ans,
        options: buildNumericOptions(ans, [-maxRem, 1, -1, -2]),
        hint: `Kalan, bölenden küçük olmalıdır. En büyük kalan = ${divisor} − 1 = ${maxRem}.`,
        explain: `En büyük kalan ${maxRem}. Bölünen = (${divisor} × ${quotient}) + ${maxRem} = ${ans}.`,
        visual: { mode: "div_bracket", dividend: "En Fazla ?", divisor, quotient, remainder: "En Büyük ?" }
      });
    }

    // İki aşamalı bölme (S10 tarzı)
    const safeQ = randInt(20, 40) * 5; // 5'in katı
    const safeDiv = 8;
    const safeRem = 5;
    const safeNum = safeDiv * safeQ + safeRem; // sonu 5 veya 0!
    const safeAns = safeNum / 5;

    return makeQuestion({
      op: "div",
      difficulty: "hard",
      intro: `Bir sayı ${safeDiv} ile bölündüğünde bölüm ${safeQ}, kalan ${safeRem} oluyor.`,
      ask: "Bu sayı 5 ile bölünseydi bölüm kaç olurdu?",
      answer: safeAns,
      options: buildNumericOptions(safeAns, [5, -5, 10, -10]),
      hint: `1. Adım: Sayıyı bul = (${safeDiv} × ${safeQ}) + ${safeRem}.  2. Adım: Çıkan sayıyı 5'e böl.`,
      explain: `Sayı = ${safeNum}. ${safeNum} ÷ 5 = ${safeAns} olur.`,
      visual: { mode: "div_bracket", dividend: "Sayı ?", divisor: safeDiv, quotient: safeQ, remainder: safeRem }
    });
  }

  // =========================================================
  // 5. YUVARLAMA VE TAHMİN SORULARI (Kolay -> Orta -> Zor)
  // =========================================================
  function createRoundQuestion(diff, variantHint) {
    if (diff === "easy") {
      const toHundred = pickVariant(variantHint, 2) === 1;
      if (!toHundred) {
        const n = randInt(12, 48) * 100 + randInt(1, 8) * 10 + pick([2, 3, 4, 6, 7, 8]);
        const ans = roundTen(n);
        const low = Math.floor(n / 10) * 10;
        const high = low + 10;
        const hLow = Math.floor(n / 100) * 100;
        const hHigh = hLow + 100;
        const roundSet = Array.from(new Set([ans, low, high, hLow, hHigh, low - 10, high + 10])).slice(0, 4);
        return makeQuestion({
          op: "round",
          difficulty: "easy",
          intro: `Bir okulda ${n} adet öğrenci numarası verilmiştir.`,
          ask: "Bu sayı en yakın onluğa yuvarlandığında kaç olur?",
          answer: ans,
          options: shuffle(roundSet),
          hint: "Birler basamağı 5 veya büyükse yukarı, 5'ten küçükse aşağı onluğa yuvarlanır.",
          explain: `${n} sayısı ${ans} onluğuna daha yakındır.`,
          visual: { mode: "number_line_round", value: n, low, high, stepLabel: "En Yakın Onluk" }
        });
      }

      const n = randInt(11, 46) * 100 + pick([18, 27, 36, 42, 63, 74, 86]);
      const ans = roundHundred(n);
      const low = Math.floor(n / 100) * 100;
      const high = low + 100;
      const roundSet = Array.from(new Set([ans, low, high, roundTen(n), low + 50, high + 100])).slice(0, 4);
      return makeQuestion({
        op: "round",
        difficulty: "easy",
        intro: `Bir bisikletin satış fiyatı ${n} TL'dir.`,
        ask: "Bu fiyat en yakın yüzlüğe yuvarlandığında kaç TL olur?",
        answer: ans,
        options: shuffle(roundSet),
        hint: "Son iki basamak (onluk ve birlik) 50 veya büyükse yukarı, 50'den küçükse aşağı yüzlüğe yuvarlanır.",
        explain: `${n} sayısı ${ans} yüzlüğüne daha yakındır.`,
        visual: { mode: "number_line_round", value: n, low, high, stepLabel: "En Yakın Yüzlük" }
      });
    }

    if (diff === "medium") {
      // S7 tarzı: Toplananları en yakın onluğa/yüzlüğe yuvarlayarak tahmini toplam/fark
      const useSub = pickVariant(variantHint, 2) === 1;
      if (!useSub) {
        const a = randInt(12, 34) * 100 + randInt(1, 8) * 10 + pick([3, 4, 6, 7, 8]);
        const b = randInt(11, 28) * 100 + randInt(1, 8) * 10 + pick([2, 4, 7, 8, 9]);
        const ans = roundTen(a) + roundTen(b);
        return makeQuestion({
          op: "round",
          difficulty: "medium",
          intro: `${a} + ${b} = ? işleminin toplanan sayıları en yakın onluğa yuvarlanıyor.`,
          ask: "Toplama işleminin tahminî sonucu kaç olur?",
          answer: ans,
          options: buildNumericOptions(ans, [10, -10, 20, -20, 100]),
          hint: `${a} ≈ ${roundTen(a)} ve ${b} ≈ ${roundTen(b)}. Bu iki sayıyı topla.`,
          explain: `${roundTen(a)} + ${roundTen(b)} = ${ans} olur.`,
          visual: { mode: "round_pair", a, b, opSymbol: "+", modeType: "ten" }
        });
      }

      const a = randInt(32, 58) * 100 + pick([15, 28, 64, 79]);
      const b = randInt(12, 26) * 100 + pick([18, 35, 62, 84]);
      const ans = roundHundred(a) - roundHundred(b);
      return makeQuestion({
        op: "round",
        difficulty: "medium",
        intro: `${a} − ${b} = ? işlemindeki sayılar en yakın yüzlüğe yuvarlanıyor.`,
        ask: "Çıkarma işleminin tahminî sonucu kaç olur?",
        answer: ans,
        options: buildNumericOptions(ans, [100, -100, 200, -200]),
        hint: `${a} ≈ ${roundHundred(a)} ve ${b} ≈ ${roundHundred(b)}. Farkını bul.`,
        explain: `${roundHundred(a)} − ${roundHundred(b)} = ${ans} olur.`,
        visual: { mode: "round_pair", a, b, opSymbol: "−", modeType: "hundred" }
      });
    }

    // HARD: S8 veya S16 tarzı
    const variant = pickVariant(variantHint, 2);
    if (variant === 0) {
      // Gerçek sonuç ile onluğa yuvarlama tahmini arasındaki fark (S8 tarzı)
      const a = randInt(18, 42) * 100 + randInt(2, 8) * 10 + pick([3, 4, 6, 7]);
      const b = randInt(4, 9) * 100 + randInt(1, 8) * 10 + pick([2, 4, 7, 8]);
      const real = a + b;
      const est = roundTen(a) + roundTen(b);
      const ans = Math.abs(real - est);
      // Farkın 0 olmaması için kontrol
      const safeAns = ans === 0 ? Math.abs((a + 1 + b) - (roundTen(a + 1) + roundTen(b))) : ans;
      const safeA = ans === 0 ? a + 1 : a;
      const safeReal = safeA + b;
      const safeEst = roundTen(safeA) + roundTen(b);

      return makeQuestion({
        op: "round",
        difficulty: "hard",
        intro: `${safeA} + ${b} = ? işleminin gerçek sonucu ile sayıların en yakın onluğa yuvarlanmış tahminî sonucu hesaplanıyor.`,
        ask: "Gerçek sonuç ile tahminî sonuç arasındaki fark kaçtır?",
        answer: safeAns,
        options: shuffle([safeAns, safeAns + 1, safeAns + 2, safeAns + 3]),
        hint: `Gerçek: ${safeA} + ${b} = ${safeReal}. Tahmin: ${roundTen(safeA)} + ${roundTen(b)} = ${safeEst}. Farkını al.`,
        explain: `Gerçek = ${safeReal}, Tahmin = ${safeEst}. Fark = ${safeAns}.`,
        visual: { mode: "round_pair", a: safeA, b, opSymbol: "+", modeType: "ten" }
      });
    }

    // S16 tarzı: En yakın yüzlüğe yuvarla, sonra +100 TL ekle
    const p1 = randInt(11, 16) * 100 + pick([25, 38, 65, 78]);
    const p2 = randInt(13, 19) * 100 + pick([19, 42, 68, 84]);
    const p3 = randInt(6, 9) * 100 + pick([22, 45, 76, 89]);
    const addAmt = 100;
    const n1 = roundHundred(p1) + addAmt;
    const n2 = roundHundred(p2) + addAmt;
    const n3 = roundHundred(p3) + addAmt;
    const ans = n1 + n2 + n3;

    return makeQuestion({
      op: "round",
      difficulty: "hard",
      intro: "Üç ürünün eski fiyatları şöyledir:",
      bullets: [`Çanta: ${p1} TL`, `Tablet: ${p2} TL`, `Kulaklık: ${p3} TL`],
      ask: "Fiyatlar en yakın yüzlüğe yuvarlanıp her birine 100 TL eklenirse yeni toplam kaç TL olur?",
      answer: ans,
      options: buildNumericOptions(ans, [100, -100, -300, 200]),
      hint: `Her fiyatı en yakın yüzlüğe yuvarla, sonra her birine 100 TL ekleyip topla.`,
      explain: `${n1} + ${n2} + ${n3} = ${ans} TL olur.`,
      visual: {
        mode: "table_compare",
        headers: ["Ürün", "Eski Fiyat"],
        rows: [
          ["Çanta", p1],
          ["Tablet", p2],
          ["Kulaklık", p3]
        ]
      }
    });
  }

  // =========================================================
  // 6. KESİRLER SORULARI (Kesir Çeşitleri, Sayı Doğrusu, Karşılaştırma)
  // =========================================================
  function buildStringOptions(answer, candidates) {
    const set = new Set([answer]);
    const pool = shuffle(candidates);
    for (let i = 0; i < pool.length && set.size < 4; i++) {
      if (pool[i] && pool[i] !== answer) set.add(pool[i]);
    }
    return shuffle(Array.from(set));
  }

  function createFracQuestion(diff, variantHint) {
    if (diff === "easy") {
      const variant = pickVariant(variantHint, 4);

      if (variant === 0) {
        // Kesir Çeşitleri / Modelleme: 1 bütün üzerinden kesir okuma
        const den = pick([3, 4, 5, 6, 8]);
        const num = randInt(1, den - 1);
        const ans = `${num}/${den}`;
        const otherNum = num === den - 1 ? 1 : num + 1;
        return makeQuestion({
          op: "frac",
          difficulty: "easy",
          intro: `Yukarıdaki bütün ${den} eş parçaya bölünmüş ve ${num} parçası boyanmıştır.`,
          ask: "Boyalı kısmı gösteren kesir hangisidir?",
          answer: ans,
          options: buildStringOptions(ans, [
            `${den}/${num}`,
            `${otherNum}/${den}`,
            `${num}/${den + 1}`,
            `${den - num === num ? otherNum : den - num}/${den}`,
            `${num}/${den - 1}`
          ]),
          hint: "Üste boyalı parça sayısını (pay), alta toplam eş parça sayısını (payda) yaz.",
          explain: `${den} eş parçadan ${num} tanesi boyalı olduğu için kesir ${ans} olur.`,
          visual: { mode: "frac_bars", wholes: 1, den, filled: num, title: "Boyalı Kesir Modeli" }
        });
      }

      if (variant === 1) {
        // Kesir Çeşitleri: Birim / Basit / Bileşik kesir tanıma
        const kind = pick(["birim", "basit", "bilesik"]);
        const d = pick([4, 5, 6, 7, 8]);
        if (kind === "birim") {
          const ans = `1/${d}`;
          return makeQuestion({
            op: "frac",
            difficulty: "easy",
            intro: "Payı 1 olan kesirlere birim kesir denir.",
            ask: "Aşağıdaki kesirlerden hangisi birim kesirdir?",
            answer: ans,
            options: buildStringOptions(ans, [`2/${d}`, `${d + 1}/${d}`, `1 1/${d}`, `3/${d + 1}`]),
            hint: "Üstteki sayısı (payı) 1 olan kesri bul.",
            explain: `${ans} kesrinin payı 1 olduğu için birim kesirdir.`,
            visual: { mode: "frac_bars", wholes: 1, den: d, filled: 1, color: "#6b46c1", fill: "#ddd6fe", title: "Birim Kesir Örneği" }
          });
        }
        if (kind === "basit") {
          const n = randInt(2, d - 1);
          const ans = `${n}/${d}`;
          return makeQuestion({
            op: "frac",
            difficulty: "easy",
            intro: "Payı paydasından küçük olan kesirlere basit kesir denir.",
            ask: "Aşağıdaki kesirlerden hangisi basit kesirdir?",
            answer: ans,
            options: buildStringOptions(ans, [`${d}/${d}`, `${d + 2}/${d}`, `1 2/${d}`, `${d + 1}/${d - 1}`]),
            hint: "Üstteki sayı (pay), alttaki sayıdan (payda) küçük olmalıdır.",
            explain: `${n} < ${d} olduğu için ${ans} basit kesirdir.`,
            visual: { mode: "frac_bars", wholes: 1, den: d, filled: n, title: "Basit Kesir Örneği" }
          });
        }
        const n = d + randInt(1, 3);
        const ans = `${n}/${d}`;
        return makeQuestion({
          op: "frac",
          difficulty: "easy",
          intro: "Payı paydasına eşit veya paydasından büyük olan kesirlere bileşik kesir denir.",
          ask: "Aşağıdaki kesirlerden hangisi bileşik kesirdir?",
          answer: ans,
          options: buildStringOptions(ans, [`2/${d + 1}`, `3/${d + 2}`, `1 1/${d}`, `${d - 1}/${d + 1}`]),
          hint: "Üstteki sayı (pay), alttaki sayıya (payda) eşit veya daha büyük olmalıdır.",
          explain: `${n} ≥ ${d} olduğu için ${ans} bileşik kesirdir.`,
          visual: { mode: "frac_bars", wholes: 2, den: d, filled: n, color: "#1f8a4c", fill: "#bbf7d0", title: "Bileşik Kesir Örneği" }
        });
      }

      if (variant === 2) {
        // Sayı Doğrusu: 0 ile 1 arası basit kesir okuma
        const den = pick([4, 5, 6, 8]);
        const num = randInt(1, den - 1);
        const ans = `${num}/${den}`;
        return makeQuestion({
          op: "frac",
          difficulty: "easy",
          intro: `Sayı doğrusunda 0 ile 1 arası ${den} eş parçaya bölünmüştür.`,
          ask: "A noktasına karşılık gelen kesir aşağıdakilerden hangisidir?",
          answer: ans,
          options: buildStringOptions(ans, [
            `${num}/${den - 1}`,
            `${num === 1 ? 2 : num - 1}/${den}`,
            `${num + 1 <= den ? num + 1 : num}/${den + 1}`,
            `${den}/${num}`
          ]),
          hint: `0'dan başlayarak A noktasına kadar kaç adım ilerlediğimizi say. Payda ${den}.`,
          explain: `0 ile 1 arası ${den} eş parçaya bölünüp ${num} adım gidildiği için A = ${ans} olur.`,
          visual: {
            mode: "frac_number_line",
            maxWhole: 1,
            den,
            markers: [{ pos: num, label: "A", color: "#d96b14" }],
            title: "Sayı Doğrusu (0 – 1 Arası)"
          }
        });
      }

      // variant 3: Karşılaştırma (Paydaları eşit 4 kesirden en büyüğü veya en küçüğü)
      const den = pick([6, 7, 8, 9]);
      const allNums = Array.from({ length: den - 1 }, (_, i) => i + 1);
      const nums = shuffle(allNums).slice(0, 4);
      const askMax = pick([true, false]);
      const targetNum = askMax ? Math.max(...nums) : Math.min(...nums);
      const ans = `${targetNum}/${den}`;
      const barColors = ["#0284c7", "#1f8a4c", "#d96b14", "#6b46c1"];
      const barFills = ["#bae6fd", "#bbf7d0", "#fed7aa", "#ddd6fe"];

      return makeQuestion({
        op: "frac",
        difficulty: "easy",
        intro: "Aşağıdaki kesir çubukları aynı büyüklükteki bütünlerden oluşturulmuştur.",
        ask: askMax ? "Verilen kesirlerden hangisi en büyüktür?" : "Verilen kesirlerden hangisi en küçüktür?",
        answer: ans,
        options: nums.map((n) => `${n}/${den}`),
        hint: "Paydaları eşit kesirlerde payı büyük olan kesir daha büyüktür.",
        explain: askMax
          ? `Paydalar eşit (${den}) olduğu için payı en büyük olan ${ans} en büyüktür.`
          : `Paydalar eşit (${den}) olduğu için payı en küçük olan ${ans} en küçüktür.`,
        visual: {
          mode: "frac_compare",
          items: nums.map((n, idx) => ({
            label: `${idx + 1}. Kesir`,
            num: n,
            den,
            color: barColors[idx],
            fill: barFills[idx],
            rightText: `${n}/${den}`
          }))
        }
      });
    }

    if (diff === "medium") {
      const variant = pickVariant(variantHint, 4);

      if (variant === 0) {
        // Kesir Çeşitleri: Birden fazla bütün modeli (bileşik / tam sayılı)
        const den = pick([3, 4, 5]);
        const whole = pick([1, 2]);
        const rem = randInt(1, den - 1);
        const total = whole * den + rem;
        const wholes = whole + 1;
        const askImproper = pick([true, false]);

        if (askImproper) {
          const ans = `${total}/${den}`;
          return makeQuestion({
            op: "frac",
            difficulty: "medium",
            intro: `Her biri ${den} eş parçaya ayrılmış ${wholes} eş bütünden boyalı kısım gösterilmiştir.`,
            ask: "Modelin ifade ettiği bileşik kesir aşağıdakilerden hangisidir?",
            answer: ans,
            options: buildStringOptions(ans, [
              `${total - 1}/${den}`,
              `${total + 1}/${den}`,
              `${total}/${den + 1}`,
              `${whole + 1} ${rem}/${den}`
            ]),
            hint: `Boyalı tüm eş parçaları say (${total}) ve bir bütünün parça sayısını (${den}) paydaya yaz.`,
            explain: `Toplam ${total} eş parça boyalı ve her bütün ${den} parça olduğu için bileşik kesir ${ans} olur.`,
            visual: { mode: "frac_bars", wholes, den, filled: total, color: "#1f8a4c", fill: "#bbf7d0", title: "Bileşik Kesir Modeli" }
          });
        }

        const ans = `${whole} ${rem}/${den}`;
        return makeQuestion({
          op: "frac",
          difficulty: "medium",
          intro: `Her biri ${den} eş parçaya ayrılmış ${wholes} eş bütünden boyalı kısım gösterilmiştir.`,
          ask: "Modelin ifade ettiği tam sayılı kesir aşağıdakilerden hangisidir?",
          answer: ans,
          options: buildStringOptions(ans, [
            `${whole + 1} ${rem}/${den}`,
            `${whole} ${rem === 1 ? 2 : rem - 1}/${den}`,
            `${whole} ${rem}/${den + 1}`,
            `${rem} ${whole}/${den}`
          ]),
          hint: `Kaç tane tam boyalı bütün var (${whole})? Son bütünde kaç parça boyalı (${rem}/${den})?`,
          explain: `${whole} tam bütün ve ${rem}/${den} basit kesri boyalı olduğu için kesir ${ans} olur.`,
          visual: { mode: "frac_bars", wholes, den, filled: total, color: "#d96b14", fill: "#fed7aa", title: "Tam Sayılı Kesir Modeli" }
        });
      }

      if (variant === 1) {
        // Sayı Doğrusu: 0..2 veya 0..3 arası tam sayılı kesir
        const den = pick([3, 4, 5]);
        const whole = pick([1, 2]);
        const rem = randInt(1, den - 1);
        const pos = whole * den + rem;
        const maxWhole = whole + 1;
        const ans = `${whole} ${rem}/${den}`;

        return makeQuestion({
          op: "frac",
          difficulty: "medium",
          intro: `Sayı doğrusunda ardışık her iki doğal sayı arası ${den} eş parçaya bölünmüştür.`,
          ask: "M noktasına karşılık gelen kesir aşağıdakilerden hangisidir?",
          answer: ans,
          options: buildStringOptions(ans, [
            `${whole} ${rem}/${den + 1}`,
            `${whole === 1 ? 2 : 1} ${rem}/${den}`,
            `${whole} ${rem === 1 ? (den > 2 ? 2 : 1) : rem - 1}/${den}`,
            `${whole + 1} ${rem}/${den}`,
            `${pos + 1}/${den}`
          ]),
          hint: `M noktası ${whole} tamdan sonra ${rem} adım ileridedir. Payda ${den}.`,
          explain: `Her tam arası ${den} parça ve M noktası ${whole}'den ${rem} adım sağda olduğu için ${ans} olur.`,
          visual: {
            mode: "frac_number_line",
            maxWhole,
            den,
            markers: [{ pos, label: "M", color: "#dc2626" }],
            title: `Sayı Doğrusu (0 – ${maxWhole} Arası)`
          }
        });
      }

      if (variant === 2) {
        // Karşılaştırma: Birim kesirler günlük hayat problemi
        const names = ["Ali", "Ayşe", "Kerem", "Zeynep"];
        const dens = shuffle([2, 3, 4, 6, 8]).slice(0, 4);
        const askLeast = pick([true, false]);
        const targetDen = askLeast ? Math.max(...dens) : Math.min(...dens);
        const ans = names[dens.indexOf(targetDen)];
        const barColors = ["#0284c7", "#c0266a", "#1f8a4c", "#d96b14"];
        const barFills = ["#bae6fd", "#fbcfe8", "#bbf7d0", "#fed7aa"];

        return makeQuestion({
          op: "frac",
          difficulty: "medium",
          intro: `Aynı büyüklükteki 4 pizzadan; ${names[0]} 1/${dens[0]}, ${names[1]} 1/${dens[1]}, ${names[2]} 1/${dens[2]}, ${names[3]} 1/${dens[3]} kadar yemiştir.`,
          ask: askLeast ? "Buna göre en az pizza yiyen kimdir?" : "Buna göre en çok pizza yiyen kimdir?",
          answer: ans,
          options: shuffle(names),
          hint: "Birim kesirlerde bütün ne kadar çok parçaya bölünürse her parça o kadar küçülür.",
          explain: askLeast
            ? `Paydası en büyük olan 1/${targetDen} en küçük parçadır. Bu yüzden en az yiyen ${ans}'dir.`
            : `Paydası en küçük olan 1/${targetDen} en büyük parçadır. Bu yüzden en çok yiyen ${ans}'dir.`,
          visual: {
            mode: "frac_compare",
            items: names.map((nm, idx) => ({
              label: nm,
              num: 1,
              den: dens[idx],
              color: barColors[idx],
              fill: barFills[idx],
              rightText: `1/${dens[idx]}`
            }))
          }
        });
      }

      // variant 3: Karşılaştırma - Doğru sıralamayı bulma
      const useSameDen = pick([true, false]);
      if (useSameDen) {
        const d = pick([6, 7, 8, 9]);
        const vals = shuffle([1, 2, 3, 4, 5, d - 1]).slice(0, 3).sort((a, b) => a - b);
        const [a, b, c] = vals;
        const ans = `${a}/${d} < ${b}/${d} < ${c}/${d}`;
        return makeQuestion({
          op: "frac",
          difficulty: "medium",
          intro: "Paydaları eşit olan kesirler küçükten büyüğe sıralanıyor.",
          ask: "Aşağıdaki sıralamalardan hangisi doğrudur?",
          answer: ans,
          options: shuffle([
            ans,
            `${c}/${d} < ${b}/${d} < ${a}/${d}`,
            `${b}/${d} < ${a}/${d} < ${c}/${d}`,
            `${a}/${d} > ${b}/${d} > ${c}/${d}`
          ]),
          hint: "Paydaları eşit kesirlerde payı küçük olan daha küçüktür.",
          explain: `${a} < ${b} < ${c} olduğu için ${ans} sıralaması doğrudur.`,
          visual: {
            mode: "frac_compare",
            items: [
              { label: "1. Kesir", num: a, den: d, color: "#0284c7", fill: "#bae6fd", rightText: `${a}/${d}` },
              { label: "2. Kesir", num: b, den: d, color: "#1f8a4c", fill: "#bbf7d0", rightText: `${b}/${d}` },
              { label: "3. Kesir", num: c, den: d, color: "#d96b14", fill: "#fed7aa", rightText: `${c}/${d}` }
            ]
          }
        });
      }

      const dList = shuffle([2, 3, 4, 5, 6, 8]).slice(0, 3).sort((a, b) => a - b);
      const [d1, d2, d3] = dList;
      const numShared = pick([1, 2]);
      const ans = `${numShared}/${d1} > ${numShared}/${d2} > ${numShared}/${d3}`;
      return makeQuestion({
        op: "frac",
        difficulty: "medium",
        intro: "Payları eşit olan kesirler büyükten küçüğe sıralanıyor.",
        ask: "Aşağıdaki sıralamalardan hangisi doğrudur?",
        answer: ans,
        options: shuffle([
          ans,
          `${numShared}/${d3} > ${numShared}/${d2} > ${numShared}/${d1}`,
          `${numShared}/${d1} < ${numShared}/${d2} < ${numShared}/${d3}`,
          `${numShared}/${d2} > ${numShared}/${d1} > ${numShared}/${d3}`
        ]),
        hint: "Payları eşit kesirlerde paydası küçük olan daha büyüktür.",
        explain: `${d1} < ${d2} < ${d3} olduğundan ${ans} sıralaması doğrudur.`,
        visual: {
          mode: "frac_compare",
          items: [
            { label: "1. Kesir", num: numShared, den: d1, color: "#c0266a", fill: "#fbcfe8", rightText: `${numShared}/${d1}` },
            { label: "2. Kesir", num: numShared, den: d2, color: "#6b46c1", fill: "#ddd6fe", rightText: `${numShared}/${d2}` },
            { label: "3. Kesir", num: numShared, den: d3, color: "#0284c7", fill: "#bae6fd", rightText: `${numShared}/${d3}` }
          ]
        }
      });
    }

    // HARD (3 variants: Kesir Çeşitleri, Sayı Doğrusu, Karşılaştırma)
    const variant = pickVariant(variantHint, 3);

    if (variant === 0) {
      // Kesir Çeşitleri: ▲/den basit, numTop/★ bileşik -> en büyük toplam
      const den = pick([6, 7, 8, 9]);
      const numTop = pick([6, 7, 8, 9, 10]);
      const maxTri = den - 1;
      const maxStar = numTop;
      const ans = maxTri + maxStar;
      return makeQuestion({
        op: "frac",
        difficulty: "hard",
        intro: `▲/${den} kesri bir basit kesir, ${numTop}/★ kesri ise bir bileşik kesirdir.`,
        ask: "▲ ile ★ yerine yazılabilecek en büyük doğal sayıların toplamı kaçtır?",
        answer: ans,
        options: buildNumericOptions(ans, [1, -1, 2, -2]),
        hint: `Basit kesirde ▲ < ${den} olmalı (en fazla ${maxTri}). Bileşik kesirde ★ ≤ ${numTop} olmalı (en fazla ${maxStar}).`,
        explain: `En büyük ▲ = ${maxTri}, en büyük ★ = ${maxStar} olur. Toplam: ${maxTri} + ${maxStar} = ${ans}.`,
        visual: {
          mode: "frac_equation",
          type: "two_types",
          leftNum: "▲",
          leftDen: den,
          leftLabel: "Basit Kesir",
          rightNum: numTop,
          rightDen: "★",
          rightLabel: "Bileşik Kesir"
        }
      });
    }

    if (variant === 1) {
      // Sayı Doğrusu: A ve B iki nokta okuma
      const den = pick([5, 6, 8]);
      const p1 = randInt(1, Math.floor(den / 2));
      const p2 = randInt(Math.floor(den / 2) + 1, den - 1);
      const ans = `A = ${p1}/${den}, B = ${p2}/${den}`;
      return makeQuestion({
        op: "frac",
        difficulty: "hard",
        intro: "Yukarıdaki sayı doğrusunda 0 ile 1 arası eş parçalara ayrılmıştır.",
        ask: "A ve B noktalarına karşılık gelen kesirler hangisidir?",
        answer: ans,
        options: buildStringOptions(ans, [
          `A = ${p1}/${den - 1}, B = ${p2}/${den}`,
          `A = ${p1 + 1}/${den}, B = ${p2}/${den}`,
          `A = ${p1}/${den}, B = ${p2 - 1 === p1 ? p2 + 1 : p2 - 1}/${den}`,
          `A = ${p1}/${den + 1}, B = ${p2}/${den + 1}`
        ]),
        hint: `Önce 0 ile 1 arasının kaç eş aralığa (${den}) bölündüğünü say, sonra A ve B adımlarını bul.`,
        explain: `0 ile 1 arası ${den} eş parçadır; A noktası ${p1}. adımda (${p1}/${den}), B noktası ${p2}. adımda (${p2}/${den}) yer alır.`,
        visual: {
          mode: "frac_number_line",
          maxWhole: 1,
          den,
          markers: [
            { pos: p1, label: "A", color: "#d96b14" },
            { pos: p2, label: "B", color: "#1f8a4c" }
          ],
          title: "Sayı Doğrusunda İki Nokta"
        }
      });
    }

    // variant 2: Karşılaştırma - Aralıkta kaç doğal sayı var?
    const den = pick([9, 10, 11, 12]);
    const a = randInt(2, 4);
    const gap = randInt(4, 6);
    const b = a + gap;
    const ans = gap - 1;
    return makeQuestion({
      op: "frac",
      difficulty: "hard",
      intro: `${a}/${den} < □/${den} < ${b}/${den} sıralaması veriliyor.`,
      ask: "□ yerine yazılabilecek kaç tane doğal sayı vardır?",
      answer: ans,
      options: buildNumericOptions(ans, [1, -1, 2, -2]),
      hint: `Paydalar eşit olduğu için ${a} ile ${b} arasındaki doğal sayıları say.`,
      explain: `${a} < □ < ${b} şartını sağlayan ${ans} tane doğal sayı vardır.`,
      visual: {
        mode: "frac_equation",
        type: "range",
        a,
        b,
        den
      }
    });
  }

  function createByOpAndDiff(op, diff, variantHint) {
    switch (op) {
      case "add": return createAddQuestion(diff, variantHint);
      case "sub": return createSubQuestion(diff, variantHint);
      case "mul": return createMulQuestion(diff, variantHint);
      case "div": return createDivQuestion(diff, variantHint);
      case "round": return createRoundQuestion(diff, variantHint);
      case "frac": return createFracQuestion(diff, variantHint);
      default: return createAddQuestion(diff, variantHint);
    }
  }

  function buildTierSequence(levelChoice, count, isTwoPlayer) {
    if (levelChoice !== "progressive") {
      return Array.from({ length: count }, () => levelChoice);
    }

    if (isTwoPlayer) {
      // 2 kişilik modda her tur iki oyuncu eşit zorluk alsın (çiftli ilerleme)
      const pairs = count / 2;
      const seq = [];
      for (let p = 0; p < pairs; p++) {
        const tier = p < Math.ceil(pairs / 3) ? "easy" : p < Math.ceil((2 * pairs) / 3) ? "medium" : "hard";
        seq.push(tier, tier);
      }
      return seq;
    }

    // 1 kişilik modda kolay -> orta -> zor yumuşak geçiş
    return Array.from({ length: count }, (_, idx) => {
      const ratio = idx / count;
      if (ratio < 0.34) return "easy";
      if (ratio < 0.68) return "medium";
      return "hard";
    });
  }

  function generateQuestionSet(opChoice, levelChoice, count, isTwoPlayer) {
    const allOps = ["add", "sub", "mul", "div", "round", "frac"];
    const tiers = buildTierSequence(levelChoice, count, isTwoPlayer);
    const seen = new Set();
    const result = [];

    const opPool = opChoice === "all" ? shuffle(allOps) : [opChoice];
    const startOffset = randInt(0, 5);

    if (isTwoPlayer) {
      // 2 kişilik modda her tur iki oyuncu aynı konu, aynı zorluk ve aynı soru tipinden çözer
      const pairs = count / 2;
      for (let p = 0; p < pairs; p++) {
        const op = opPool[p % opPool.length];
        const pairVariant = startOffset + p;
        for (let slot = 0; slot < 2; slot++) {
          const diff = tiers[p * 2 + slot];
          let q = null;
          let attempts = 0;
          while (attempts < 15) {
            attempts++;
            const candidate = createByOpAndDiff(op, diff, pairVariant);
            const key = `${candidate.op}|${candidate.answer}|${candidate.intro}|${candidate.ask}`;
            if (!seen.has(key)) {
              seen.add(key);
              q = candidate;
              break;
            }
            q = candidate;
          }
          result.push(q);
        }
      }
      return result;
    }

    for (let i = 0; i < count; i++) {
      const diff = tiers[i];
      const op = opPool[i % opPool.length];
      let q = null;
      let attempts = 0;

      while (attempts < 15) {
        attempts++;
        const candidate = createByOpAndDiff(op, diff, startOffset + i);
        const key = `${candidate.op}|${candidate.answer}|${candidate.intro}|${candidate.ask}`;
        if (!seen.has(key)) {
          seen.add(key);
          q = candidate;
          break;
        }
        q = candidate;
      }
      result.push(q);
    }

    return result;
  }

  global.QuestionBank = {
    generateQuestionSet
  };
})(window);
