// Sanal deney: Orman Ekosistemi ve Besin Zinciri Labı
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

const ZINCIR = [
  { id: "gunes", ad: "Güneş (Enerji)", simge: "☀️" },
  { id: "bitki", ad: "Yeşil Bitki (Üretici)", simge: "🌿" },
  { id: "tavsan", ad: "Tavşan (Otçul)", simge: "🐇" },
  { id: "tilki", ad: "Tilki (Etçil)", simge: "🦊" }
];

const SENARYOLAR = [
  { id: "normal", ad: "Dengeli Orman", bitki: 80, tavsan: 65, tilki: 45, not: "Güneş ışığı yeterli; üretici, otçul ve etçil canlılar dengede!" },
  { id: "az_bitki", ad: "Kuraklık (Az Bitki)", bitki: 25, tavsan: 30, tilki: 20, not: "Bitkiler azalınca tavşanlar besin bulamaz, tilkiler de etkilenir." },
  { id: "cok_tavsan", ad: "Tilki Azalırsa", bitki: 35, tavsan: 95, tilki: 12, not: "Tilkiler azalınca tavşanlar hızla çoğalır ve bitkileri aşırı tüketir!" }
];

const GOREVLER = [
  "Besin zincirini doğru sırayla kur (Güneş → Bitki → Tavşan → Tilki)",
  "Kuraklık senaryosunu incele",
  "Tilki azalırsa ekosistemde ne olacağını gözlemle",
  "Dengeli Orman durumuna geri dön"
];

export function baslat(kap, dersId) {
  const G = 640, Y = 260;
  const tuval = el("canvas", { class: "deney-tuval", width: G * 2, height: Y * 2 });
  const g = tuval.getContext("2d");
  g.scale(2, 2);

  let secilen = [];
  let aktifSenaryo = SENARYOLAR[0];
  let tamam = new Set();
  const durum = el("div", { class: "durum" }, "Önce besin zincirini doğru sırayla kurmak için kartlara tıkla.");
  const liste = el("div", { class: "gorevler" });
  const mesaj = el("div", { class: "oyun-mesaj" });

  function listeyiCiz() {
    liste.innerHTML = "";
    GOREVLER.forEach((ad, i) =>
      liste.append(el("div", { class: "gorev" + (tamam.has(i) ? " tamam" : "") },
        el("span", { class: "t" }, tamam.has(i) ? "✅" : "⬜"), ad))
    );
  }

  function gorevTamam(i) {
    if (tamam.has(i)) return;
    tamam.add(i);
    listeyiCiz();
    if (tamam.size === GOREVLER.length) {
      mesaj.textContent = "🎉 Tebrikler! Ekosistem dengesini ve besin zincirini çözdün!";
      oku("Tebrikler! Tüm ekosistem görevlerini tamamladın.");
      tebrik();
      ilerlemeYaz(dersId, "deney", true);
    }
  }

  function ciz() {
    g.clearRect(0, 0, G, Y);
    const bg = g.createLinearGradient(0, 0, 0, Y);
    bg.addColorStop(0, "#bae6fd");
    bg.addColorStop(0.58, "#e0f2fe");
    bg.addColorStop(0.6, "#86efac");
    bg.addColorStop(1, "#22c55e");
    g.fillStyle = bg;
    g.fillRect(0, 0, G, Y);

    // Zincir yuvalari
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (let i = 0; i < 4; i++) {
      const x = 90 + i * 150;
      const y = 74;
      g.fillStyle = "rgba(255,255,255,0.88)";
      g.beginPath();
      g.roundRect(x - 52, y - 42, 104, 84, 16);
      g.fill();
      g.strokeStyle = secilen[i] ? "#16a34a" : "#94a3b8";
      g.lineWidth = 2.5;
      g.stroke();

      if (secilen[i]) {
        const z = ZINCIR.find(o => o.id === secilen[i]);
        g.font = "36px sans-serif";
        g.fillText(z.simge, x, y - 8);
        g.font = "bold 11px sans-serif";
        g.fillStyle = "#0f172a";
        g.fillText(z.ad.split(" ")[0], x, y + 26);
      } else {
        g.font = "bold 18px sans-serif";
        g.fillStyle = "#64748b";
        g.fillText(`${i + 1}.`, x, y);
      }

      if (i < 3) {
        g.font = "bold 24px sans-serif";
        g.fillStyle = "#0369a1";
        g.fillText("→", x + 75, y);
      }
    }

    // Popülasyon çubukları
    const barlar = [
      ["🌿 Bitki", aktifSenaryo.bitki, "#16a34a"],
      ["🐇 Tavşan", aktifSenaryo.tavsan, "#0ea5e9"],
      ["🦊 Tilki", aktifSenaryo.tilki, "#ea580c"]
    ];
    g.textAlign = "left";
    barlar.forEach(([ad, val, renk], i) => {
      const y = 162 + i * 30;
      g.fillStyle = "#0f172a";
      g.font = "bold 13px sans-serif";
      g.fillText(ad, 42, y + 9);
      g.fillStyle = "rgba(255,255,255,0.75)";
      g.fillRect(130, y, 420, 18);
      g.fillStyle = renk;
      g.fillRect(130, y, (420 * val) / 100, 18);
      g.fillStyle = "#0f172a";
      g.fillText(`%${val}`, 560, y + 9);
    });
  }

  function halkaSec(id) {
    const beklenen = ZINCIR[secilen.length];
    if (!beklenen) return;
    if (id === beklenen.id) {
      secilen.push(id);
      durum.textContent = `✅ Doğru: ${beklenen.ad}`;
      oku(beklenen.ad);
      if (secilen.length === 4) {
        durum.textContent = "Harika! Besin zinciri kuruldu: Güneş → Bitki → Tavşan → Tilki.";
        gorevTamam(0);
      }
    } else {
      const o = ZINCIR.find(x => x.id === id);
      durum.textContent = `Bu sıraya ${o.ad} gelmiyor. Enerji kaynağı ve üreticilerle başla!`;
    }
    ciz();
  }

  function senaryoSec(s) {
    aktifSenaryo = s;
    durum.textContent = `${s.ad}: ${s.not}`;
    if (s.id === "az_bitki") gorevTamam(1);
    if (s.id === "cok_tavsan") gorevTamam(2);
    if (s.id === "normal") gorevTamam(3);
    ciz();
  }

  const kartlar = el("div", { class: "dugmeler" },
    [...ZINCIR].reverse().map(z =>
      el("button", { class: "dugme ikincil kucuk", onclick: () => halkaSec(z.id) }, `${z.simge} ${z.ad}`)
    ));

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🦊 Besin Zinciri ve Ekosistem Labı"),
    durum,
    tuval,
    el("b", {}, "1. Besin zincirine sırayla ekle:"),
    kartlar,
    el("b", { style: "margin-top:8px;display:block" }, "2. Ekosistem senaryosunu dene:"),
    el("div", { class: "dugmeler" },
      SENARYOLAR.map(s => el("button", { class: "dugme kucuk", onclick: () => senaryoSec(s) }, s.ad))),
    mesaj,
    liste
  ));

  listeyiCiz();
  ciz();
}
