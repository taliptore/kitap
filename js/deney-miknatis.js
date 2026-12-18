// Sanal deney: Mıknatıs hangi maddeleri çeker, aynı ve zıt kutuplar birbirine ne yapar?
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

const MADDELER = [
  { id: "civi", ad: "Demir çivi", simge: "🔩", ceker: true, not: "Demir içerdiği için mıknatıs güçlüce çeker." },
  { id: "tahta", ad: "Tahta kaşık", simge: "🥄", ceker: false, not: "Tahta metal değildir, mıknatıs çekmez." },
  { id: "bakir", ad: "Bakır tel", simge: "🟠", ceker: false, not: "Bakır bir metaldir ama mıknatıs bakırı çekmez!" },
  { id: "atas", ad: "Çelik ataş", simge: "📎", ceker: true, not: "Çelik demirden yapıldığı için mıknatıs çeker." },
  { id: "plastik", ad: "Plastik cetvel", simge: "📏", ceker: false, not: "Plastik manyetik değildir, hareket etmez." },
  { id: "nikel", ad: "Nikel para", simge: "🪙", ceker: true, not: "Nikel mıknatısın çektiği metallerden biridir." }
];

const GOREVLER = [
  { ad: "En az 2 çekilen madde bul (demir, çelik, nikel)" },
  { ad: "Bakır telin neden çekilmediğini test et" },
  { ad: "İki mıknatısın birbirini ÇEKTİĞİ durumu gör (zıt kutuplar)" },
  { ad: "İki mıknatısın birbirini İTTİĞİ durumu gör (aynı kutuplar)" }
];

export function baslat(kap, dersId) {
  const G = 640, Y = 340;
  const tuval = el("canvas", { class: "deney-tuval", width: G * 2, height: Y * 2 });
  const g = tuval.getContext("2d");
  g.scale(2, 2);

  let mod = "madde"; // "madde" | "kutup"
  let seciliMadde = null;
  let maddeX = 480;
  let hedefX = 480;
  let solTers = false; // false: S-N (sağ ucu N), true: N-S (sağ ucu S)
  let sagTers = false; // false: N-S (sol ucu N), true: S-N (sol ucu S)
  let kutupMesafe = 110;
  let kutupHedef = 110;

  const cekilenler = new Set();
  const tamam = new Set();

  const durum = el("div", { class: "durum" }, "Bir madde seçip mıknatısa yaklaştır ya da kutup deneyine geç.");
  const liste = el("div", { class: "gorevler" });
  const mesaj = el("div", { class: "oyun-mesaj" });

  function listeyiCiz() {
    liste.innerHTML = "";
    GOREVLER.forEach((t, k) =>
      liste.append(el("div", { class: "gorev" + (tamam.has(k) ? " tamam" : "") }, el("span", { class: "t" }, tamam.has(k) ? "✅" : "⬜"), t.ad))
    );
  }
  listeyiCiz();

  function gorevTamamla(k) {
    if (tamam.has(k)) return;
    tamam.add(k);
    listeyiCiz();
    if (tamam.size === GOREVLER.length) {
      mesaj.textContent = "🎉 Harika! Mıknatıs yalnızca demir, nikel, kobaltı çeker; zıt kutuplar çeker, aynı kutuplar iter.";
      oku("Harika! Tüm mıknatıs görevlerini tamamladın.");
      tebrik();
      ilerlemeYaz(dersId, "deney", true);
    }
  }

  const maddeDugmeleri = el("div", { class: "dugmeler" },
    MADDELER.map(m => el("button", {
      class: "dugme ikincil",
      onclick: () => {
        mod = "madde";
        seciliMadde = m;
        maddeX = 490;
        hedefX = m.ceker ? 278 : 490;
        durum.textContent = `${m.simge} ${m.ad}: ${m.ceker ? "🧲 ÇEKİLDİ! " : "✖ Çekilmedi. "}${m.not}`;
        oku(m.ceker ? `${m.ad} çekildi!` : `${m.ad} çekilmedi.`);
        if (m.ceker) cekilenler.add(m.id);
        if (cekilenler.size >= 2) gorevTamamla(0);
        if (m.id === "bakir") gorevTamamla(1);
      }
    }, `${m.simge} ${m.ad}`))
  );

  function kutupTestEt() {
    mod = "kutup";
    const solUc = solTers ? "S" : "N";
    const sagUc = sagTers ? "S" : "N";
    const ayni = solUc === sagUc;
    kutupMesafe = 110;
    kutupHedef = ayni ? 185 : 16;
    if (ayni) {
      durum.textContent = `↔️ ${solUc} ile ${sagUc} aynı kutuplar: Birbirini İTTİ!`;
      oku("Aynı kutuplar birbirini iter!");
      gorevTamamla(3);
    } else {
      durum.textContent = `🧲 ${solUc} ile ${sagUc} zıt kutuplar: Birbirini ÇEKTİ!`;
      oku("Zıt kutuplar birbirini çeker!");
      gorevTamamla(2);
    }
  }

  const kutupDugmeleri = el("div", { class: "dugmeler" },
    el("button", { class: "dugme ikincil", onclick: () => { solTers = !solTers; kutupTestEt(); } }, "🔄 Sol mıknatısı çevir"),
    el("button", { class: "dugme ikincil", onclick: () => { sagTers = !sagTers; kutupTestEt(); } }, "🔄 Sağ mıknatısı çevir"),
    el("button", { class: "dugme", onclick: kutupTestEt }, "🧲 Kutupları yaklaştır")
  );

  kap.append(
    el("div", { class: "kart" },
      el("h2", {}, "🧪 Mıknatıs atölyesi"),
      el("p", { class: "soluk", style: "margin-top:0" }, "1) Maddeleri tek tek dene. 2) İki mıknatısın kutuplarını çevirip itme ve çekmeyi gözlemle."),
      tuval, durum,
      el("h3", { style: "margin:14px 0 8px" }, "Maddeleri test et"), maddeDugmeleri,
      el("h3", { style: "margin:14px 0 8px" }, "Kutupları dene"), kutupDugmeleri),
    el("div", { class: "kart" }, el("h2", {}, "Görevler"), liste, mesaj),
    el("div", { class: "kart" }, el("h2", {}, "Düşün bakalım"),
      el("p", { style: "margin:0" }, "Bakır tel metal olduğu hâlde mıknatıs onu neden çekmedi? Evinde mıknatısın çekmediği başka hangi metaller olabilir?"))
  );

  function miknatisCiz(x, y, w, h, ters) {
    const sol = ters ? { k: "N", r: "#d93829" } : { k: "S", r: "#2563eb" };
    const sag = ters ? { k: "S", r: "#2563eb" } : { k: "N", r: "#d93829" };
    g.fillStyle = sol.r; g.fillRect(x, y, w / 2, h);
    g.fillStyle = sag.r; g.fillRect(x + w / 2, y, w / 2, h);
    g.strokeStyle = "#ffffff"; g.lineWidth = 2; g.strokeRect(x, y, w, h);
    g.fillStyle = "#ffffff"; g.font = "bold 24px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(sol.k, x + w / 4, y + h / 2);
    g.fillText(sag.k, x + (3 * w) / 4, y + h / 2);
  }

  let calisiyor = true;
  (function ciz() {
    if (!calisiyor) return;
    g.clearRect(0, 0, G, Y);
    g.fillStyle = "#0f1c2e"; g.fillRect(0, 0, G, Y);

    if (mod === "madde") {
      maddeX += (hedefX - maddeX) * 0.14;
      miknatisCiz(80, 130, 180, 74, false);
      g.fillStyle = "#94a3b8"; g.font = "14px sans-serif"; g.textAlign = "center";
      g.fillText("Çubuk Mıknatıs", 170, 226);

      if (seciliMadde) {
        g.font = "52px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(seciliMadde.simge, maddeX, 166);
        g.fillStyle = "#f1f5f9"; g.font = "bold 16px sans-serif";
        g.fillText(seciliMadde.ad, maddeX, 224);
        if (seciliMadde.ceker) {
          g.strokeStyle = "rgba(56,189,248,0.65)"; g.lineWidth = 3; g.setLineDash([6, 6]);
          g.beginPath(); g.moveTo(262, 166); g.lineTo(maddeX - 28, 166); g.stroke();
          g.setLineDash([]);
        }
      } else {
        g.fillStyle = "#cbd5e1"; g.font = "17px sans-serif"; g.textAlign = "center";
        g.fillText("Aşağıdan bir madde seç ⬇", 460, 170);
      }
    } else {
      kutupMesafe += (kutupHedef - kutupMesafe) * 0.12;
      const w = 150, h = 68, orta = G / 2;
      const solX = orta - kutupMesafe / 2 - w;
      const sagX = orta + kutupMesafe / 2;
      miknatisCiz(solX, 134, w, h, solTers);
      miknatisCiz(sagX, 134, w, h, !sagTers);

      const solUc = solTers ? "S" : "N";
      const sagUc = sagTers ? "S" : "N";
      const ayni = solUc === sagUc;
      g.fillStyle = ayni ? "#f87171" : "#4ade80";
      g.font = "bold 20px sans-serif"; g.textAlign = "center";
      g.fillText(ayni ? "⬅ İTME KUVVETİ ➡" : "➡ ÇEKME KUVVETİ ⬅", orta, 90);
    }

    requestAnimationFrame(ciz);
  })();

  return () => { calisiyor = false; };
}
