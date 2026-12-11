// Sanal deney: trafik ışıkları ve yaya geçidinden güvenli karşıya geçiş.
// Türkiye'de araçlar sağdan gider: yakın şeritteki araçlar soldan gelir.
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

const DONGU = 18; // saniye
function isiklar(t) {
  const z = t % DONGU;
  if (z < 6) return { arac: "yesil", yaya: "kirmizi" };
  if (z < 8) return { arac: "sari", yaya: "kirmizi" };
  if (z < 9) return { arac: "kirmizi", yaya: "kirmizi" };
  if (z < 15) return { arac: "kirmizi", yaya: "yesil" };
  if (z < 17) return { arac: "kirmizi", yaya: "yanip" };
  return { arac: "kirmizi", yaya: "kirmizi" };
}

export function baslat(kap, dersId) {
  const G = 640, Y = 400;
  const tuval = el("canvas", { class: "deney-tuval", width: G * 2, height: Y * 2 });
  const g = tuval.getContext("2d");
  g.scale(2, 2);

  const YOL_UST = 110, YOL_ALT = 290, SERIT_UZAK = 155, SERIT_YAKIN = 245;
  const GECIT_X = 290, GECIT_G = 60;
  const DUR_YAKIN = GECIT_X - 14, DUR_UZAK = GECIT_X + GECIT_G + 14;
  const RENKLER = ["#e53935", "#1e88e5", "#43a047", "#fb8c00", "#8e24aa", "#00897b"];

  let zaman = 0, bakti = { sol: false, sag: false }, cocuk = { durum: "bekliyor", y: 340, sure: 0 };
  let guvenli = 0, seri = 0, korna = 0, uyari = "";
  const tamam = new Set();
  const araclar = { yakin: [], uzak: [] };
  let uretYakin = 0.5, uretUzak = 1.4;

  const durum = el("div", { class: "durum" });
  const solD = el("button", { class: "dugme ikincil", onclick: () => bak("sol") }, "👈 Sola bak");
  const sagD = el("button", { class: "dugme ikincil", onclick: () => bak("sag") }, "👉 Sağa bak");
  const gecD = el("button", { class: "dugme", onclick: gec }, "🚶 Karşıya geç");
  const liste = el("div", { class: "gorevler" });
  const mesaj = el("div", { class: "oyun-mesaj" });

  const GOREVLER = [
    { id: "ilk", ad: () => "Yeşil ışıkta, iki yana bakıp karşıya geç" },
    { id: "uc", ad: () => `3 kez güvenle karşıya geç (${Math.min(guvenli, 3)}/3)` },
    { id: "seri", ad: () => `Hiç kural bozmadan arka arkaya 3 geçiş yap (${Math.min(seri, 3)}/3)` }
  ];

  kap.append(
    el("div", { class: "kart" },
      el("h2", {}, "🧪 Okula güvenle geçelim"),
      el("p", { class: "soluk", style: "margin-top:0" }, "Karşıdaki okula geçmek için yaya ışığını izle. Yeşil yanınca önce sola, sonra sağa bak, sonra geç."),
      tuval, durum,
      el("div", { class: "dugmeler", style: "justify-content:center" }, solD, sagD, gecD)),
    el("div", { class: "kart" }, el("h2", {}, "Görevler"), liste, mesaj),
    el("div", { class: "kart" }, el("h2", {}, "Unutma"),
      el("p", { style: "margin:0" }, "Gerçek yolda da her zaman bir büyüğünle geç. Yanıp sönen yeşilde yeni geçişe başlama; yolda koşma, telefonla oynama.")));

  function gorevleriCiz() {
    liste.innerHTML = "";
    GOREVLER.forEach(t => liste.append(el("div", { class: "gorev" + (tamam.has(t.id) ? " tamam" : "") },
      el("span", { class: "t" }, tamam.has(t.id) ? "✅" : "⬜"), t.ad())));
  }
  function gorevTamam(id) {
    if (tamam.has(id)) return;
    tamam.add(id);
    if (tamam.size === GOREVLER.length) {
      mesaj.textContent = "🎉 Tüm görevler tamam! Artık ışıklarda güvenle geçmeyi biliyorsun.";
      oku("Tüm görevler tamam! Artık ışıklarda güvenle geçmeyi biliyorsun.");
      tebrik(); ilerlemeYaz(dersId, "deney", true);
    }
  }
  function bildir(metin, sesli = metin) { uyari = metin; mesaj.textContent = metin; oku(sesli); }

  function bak(yon) {
    if (cocuk.durum !== "bekliyor") return;
    bakti[yon] = true;
    (yon === "sol" ? solD : sagD).textContent = yon === "sol" ? "👈 Sola baktım ✓" : "👉 Sağa baktım ✓";
    oku(yon === "sol" ? "Sola baktım." : "Sağa baktım.");
  }
  function bakislariSifirla() {
    bakti = { sol: false, sag: false };
    solD.textContent = "👈 Sola bak"; sagD.textContent = "👉 Sağa bak";
  }

  function gec() {
    if (cocuk.durum !== "bekliyor") return;
    const { yaya } = isiklar(zaman);
    if (yaya === "kirmizi") { seri = 0; korna = 1.2; bildir("✋ Dur! Yaya ışığı kırmızı. Yeşil yanana kadar kaldırımda bekle."); }
    else if (yaya === "yanip") { seri = 0; bildir("⏳ Işık yanıp sönüyor. Yeni geçişe başlama, bir sonraki yeşili bekle."); }
    else if (!bakti.sol || !bakti.sag) { seri = 0; bildir("👀 Yeşil yandı ama önce sola, sonra sağa bakmalısın!", "Önce sola, sonra sağa bakmalısın!"); }
    else {
      cocuk = { durum: "geciyor", y: 340, sure: 0 };
      guvenli++; seri++;
      bildir("👏 Harika! Yeşilde, iki yana bakarak geçiyorsun.", "Harika! Güvenle geçiyorsun.");
      gorevTamam("ilk");
      if (guvenli >= 3) gorevTamam("uc");
      if (seri >= 3) gorevTamam("seri");
    }
    gorevleriCiz();
  }

  function aracEkle(serit) {
    const sag = serit === "yakin"; // yakın şerit: soldan sağa
    const son = araclar[serit][araclar[serit].length - 1];
    if (son && (sag ? son.x < 40 : son.x > G - 40)) return; // giriş dolu: kuyruk birikmesin
    araclar[serit].push({ x: sag ? -80 : G + 80, renk: RENKLER[Math.floor(Math.random() * RENKLER.length)], hiz: 0 });
  }

  function aracGuncelle(serit, dt, aracIsigi, yayaYolda) {
    const sag = serit === "yakin", yon = sag ? 1 : -1, liste = araclar[serit];
    const durCizgisi = sag ? DUR_YAKIN : DUR_UZAK;
    const durGerek = aracIsigi !== "yesil" || yayaYolda; // sürücüler yayaya yol verir
    liste.forEach((a, i) => {
      const on = a.x + yon * 35; // aracın burnu
      const geride = sag ? on < durCizgisi : on > durCizgisi;
      const kalan = Math.abs(durCizgisi - on);
      if (!durGerek) a.duracak = false;
      else if (geride && kalan >= 18) a.duracak = true; // çizgiye çok yakınsa durmaz, geçip gider
      let hedefHiz = a.duracak ? Math.max(0, kalan - 3) * 2.2 : 150;
      const onundeki = liste[i - 1];
      if (onundeki) {
        const ara = Math.abs(onundeki.x - a.x) - 80;
        hedefHiz = Math.min(hedefHiz, Math.max(0, ara) * 3);
      }
      a.hiz += (hedefHiz - a.hiz) * Math.min(1, dt * 4);
      a.x += yon * a.hiz * dt;
      if (a.duracak) { // durmaya karar veren araç çizgiyi asla geçmez
        const sinir = durCizgisi - yon * 37;
        a.x = sag ? Math.min(a.x, sinir) : Math.max(a.x, sinir);
      }
      if (onundeki) { // öndeki araca asla çarpmaz
        const sinir = onundeki.x - yon * 78;
        if (sag ? a.x > sinir : a.x < sinir) { a.x = sinir; a.hiz = Math.min(a.hiz, onundeki.hiz); }
      }
    });
    araclar[serit] = liste.filter(a => a.x > -120 && a.x < G + 120);
  }

  function aracCiz(a, y, sag) {
    g.save(); g.translate(a.x, y); if (!sag) g.scale(-1, 1);
    g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(-33, -15, 70, 34);
    g.fillStyle = a.renk; g.beginPath(); g.roundRect(-35, -17, 70, 34, 9); g.fill();
    g.fillStyle = "#cfe8ff"; g.fillRect(8, -13, 14, 26); g.fillRect(-24, -12, 10, 24);
    g.fillStyle = "#fff59d"; g.fillRect(32, -14, 4, 7); g.fillRect(32, 7, 4, 7);
    g.restore();
  }

  function lambaCiz(x, y, renk, etiket) {
    g.fillStyle = "#23272d"; g.beginPath(); g.roundRect(x, y, 30, 78, 6); g.fill();
    [["kirmizi", "#ff3b30"], ["sari", "#ffc400"], ["yesil", "#2ed15a"]].forEach(([r, c], i) => {
      g.fillStyle = r === renk ? c : "#3a3f46";
      if (r === renk) { g.shadowColor = c; g.shadowBlur = 12; }
      g.beginPath(); g.arc(x + 15, y + 14 + i * 25, 9, 0, Math.PI * 2); g.fill();
      g.shadowBlur = 0;
    });
    g.fillStyle = "#1d2a3a"; g.font = "bold 11px sans-serif"; g.textAlign = "center";
    g.fillText(etiket, x + 15, y + 92); g.textAlign = "left";
  }

  function yayaLambaCiz(x, y, durumYaya, zamanS) {
    g.fillStyle = "#23272d"; g.beginPath(); g.roundRect(x, y, 34, 62, 6); g.fill();
    const kirmizi = durumYaya === "kirmizi";
    const yesilYanik = durumYaya === "yesil" || (durumYaya === "yanip" && Math.floor(zamanS * 3) % 2 === 0);
    g.font = "22px sans-serif"; g.textAlign = "center";
    g.globalAlpha = kirmizi ? 1 : 0.2; g.fillText("🧍", x + 17, y + 26);
    g.globalAlpha = yesilYanik ? 1 : 0.2; g.fillText("🚶", x + 17, y + 54);
    g.globalAlpha = 1;
    g.fillStyle = "#1d2a3a"; g.font = "bold 11px sans-serif"; g.fillText("Yaya ışığı", x + 17, y + 76); g.textAlign = "left";
    if (kirmizi) { g.strokeStyle = "#ff3b30"; g.lineWidth = 2; g.strokeRect(x + 3, y + 4, 28, 26); }
    if (yesilYanik) { g.strokeStyle = "#2ed15a"; g.lineWidth = 2; g.strokeRect(x + 3, y + 32, 28, 26); }
  }

  let calisiyor = true, onceki = performance.now();
  (function ciz(simdi) {
    if (!calisiyor) return;
    simdi = simdi || performance.now();
    const dt = Math.min((simdi - onceki) / 1000, 0.05);
    onceki = simdi; zaman += dt;
    const isik = isiklar(zaman);

    // Araçlar
    uretYakin -= dt; uretUzak -= dt;
    if (uretYakin <= 0) { aracEkle("yakin"); uretYakin = 1.6 + Math.random() * 1.4; }
    if (uretUzak <= 0) { aracEkle("uzak"); uretUzak = 1.8 + Math.random() * 1.6; }
    const yayaYolda = cocuk.durum === "geciyor";
    aracGuncelle("yakin", dt, isik.arac, yayaYolda);
    aracGuncelle("uzak", dt, isik.arac, yayaYolda);

    // Çocuk
    if (cocuk.durum === "geciyor") {
      cocuk.y -= 75 * dt;
      if (cocuk.y <= 62) { cocuk.durum = "vardi"; cocuk.sure = 0; oku("Okula vardın!"); }
    } else if (cocuk.durum === "vardi") {
      cocuk.sure += dt;
      if (cocuk.sure > 2) { cocuk = { durum: "bekliyor", y: 340, sure: 0 }; bakislariSifirla(); mesaj.textContent = "Bir daha deneyelim: ışığı bekle."; }
    }
    if (korna > 0) korna -= dt;

    // Çizim: kaldırımlar, yol, geçit
    g.fillStyle = "#cfd8dc"; g.fillRect(0, 0, G, YOL_UST); g.fillRect(0, YOL_ALT, G, Y - YOL_ALT);
    g.fillStyle = "#ffe0b2"; g.beginPath(); g.roundRect(430, 14, 180, 80, 8); g.fill();
    g.fillStyle = "#e65100"; g.font = "bold 18px sans-serif"; g.fillText("🏫 OKUL", 470, 62);
    g.fillStyle = "#455a64"; g.fillRect(0, YOL_UST, G, YOL_ALT - YOL_UST);
    g.strokeStyle = "#fff"; g.lineWidth = 3; g.setLineDash([22, 18]);
    g.beginPath(); g.moveTo(0, 200); g.lineTo(G, 200); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#fafafa";
    for (let y = YOL_UST + 6; y < YOL_ALT - 6; y += 22) g.fillRect(GECIT_X, y, GECIT_G, 12);
    g.fillStyle = "#fff"; g.fillRect(DUR_YAKIN - 4, 200, 4, YOL_ALT - 200); g.fillRect(DUR_UZAK, YOL_UST, 4, 200 - YOL_UST);
    // Yön okları
    g.fillStyle = "rgba(255,255,255,.55)"; g.font = "bold 22px sans-serif";
    g.fillText("→", 60, SERIT_YAKIN + 8); g.fillText("←", 560, SERIT_UZAK + 8);

    araclar.uzak.forEach(a => aracCiz(a, SERIT_UZAK, false));
    araclar.yakin.forEach(a => aracCiz(a, SERIT_YAKIN, true));

    lambaCiz(14, 8, isik.arac, "Araç ışığı");
    yayaLambaCiz(372, 300, isik.yaya, zaman);

    // Çocuk ve bakışlar
    g.font = "34px sans-serif"; g.textAlign = "center";
    g.fillText("🧒", GECIT_X + GECIT_G / 2, cocuk.y + 12);
    g.font = "bold 13px sans-serif"; g.fillStyle = "#1d2a3a";
    if (cocuk.durum === "bekliyor") {
      if (bakti.sol) g.fillText("👀←", GECIT_X - 22, cocuk.y - 18);
      if (bakti.sag) g.fillText("→👀", GECIT_X + GECIT_G + 22, cocuk.y - 18);
    }
    if (korna > 0) { g.font = "bold 20px sans-serif"; g.fillStyle = "#d32f2f"; g.fillText("📢 Düüüt!", 170, SERIT_YAKIN - 30); }
    g.textAlign = "left";

    const yazi = { kirmizi: "🧍 Yaya ışığı kırmızı: BEKLE", yesil: "🚶 Yaya ışığı yeşil: iki yana bak, GEÇ", yanip: "⏳ Yeşil yanıp sönüyor: yeni geçişe BAŞLAMA" }[isik.yaya];
    durum.textContent = cocuk.durum === "geciyor" ? "🚶 Geçiyorsun…" : cocuk.durum === "vardi" ? "🏫 Okula vardın!" : yazi;

    requestAnimationFrame(ciz);
  })();

  gorevleriCiz();
  tuval._durum = () => ({ araclar, cocuk, isik: isiklar(zaman) }); // test için
  return () => (calisiyor = false);
}
