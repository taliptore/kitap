// Sanal deney: Dünya kendi etrafında dönünce gece ve gündüz oluşur.
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

const GOREVLER = [
  { ad: "Türkiye'de öğle vakti olsun (Güneş tam karşıda)", kosul: h => h >= 11 && h <= 13 },
  { ad: "Türkiye'de gece yarısı olsun", kosul: h => h >= 23 || h <= 1 },
  { ad: "Türkiye'de Güneş doğuyor olsun", kosul: h => h >= 5.25 && h <= 6.75 },
  { ad: "Türkiye'de Güneş batıyor olsun", kosul: h => h >= 17.25 && h <= 18.75 }
];

export function baslat(kap, dersId) {
  const G = 640, Y = 380;
  const tuval = el("canvas", { class: "deney-tuval", width: G * 2, height: Y * 2 });
  const g = tuval.getContext("2d");
  g.scale(2, 2);
  const saat = el("input", { type: "range", min: "0", max: "24", step: "0.25", value: "9", class: "kaydirici", "aria-label": "Saat" });
  const durum = el("div", { class: "durum" });
  let oynuyor = false;
  const oynat = el("button", { class: "dugme", onclick: () => { oynuyor = !oynuyor; oynat.textContent = oynuyor ? "⏸ Durdur" : "▶ Dünya'yı döndür"; } }, "▶ Dünya'yı döndür");
  const tamam = new Set();
  const liste = el("div", { class: "gorevler" });
  const mesaj = el("div", { class: "oyun-mesaj" });

  kap.append(
    el("div", { class: "kart" },
      el("h2", {}, "🧪 Gece ve gündüz deneyi"),
      el("p", { class: "soluk", style: "margin-top:0" }, "Dünya'ya Kuzey Kutbu'nun üstünden bakıyoruz. Dünya'yı parmağınla çevir ya da kaydırıcıyı oynat."),
      tuval, durum, saat,
      el("div", { class: "dugmeler" }, oynat,
        el("button", { class: "dugme ikincil", onclick: kontrol }, "✔ Kontrol et"))),
    el("div", { class: "kart" }, el("h2", {}, "Görevler"), liste, mesaj),
    el("div", { class: "kart" }, el("h2", {}, "Düşün bakalım"),
      el("p", { style: "margin:0" }, "Dünya hiç dönmeseydi Türkiye'de ne olurdu? Hep gündüz ya da hep gece mi olurdu? Cevabını defterine yaz.")));

  function listeyiCiz() {
    liste.innerHTML = "";
    GOREVLER.forEach((t, k) => liste.append(el("div", { class: "gorev" + (tamam.has(k) ? " tamam" : "") }, el("span", { class: "t" }, tamam.has(k) ? "✅" : "⬜"), t.ad)));
  }
  listeyiCiz();

  function kontrol() {
    const h = +saat.value;
    const k = GOREVLER.findIndex((t, i) => !tamam.has(i) && t.kosul(h));
    if (k < 0) { mesaj.textContent = "Bu konum bir göreve uymuyor. Dünya'yı biraz daha çevir!"; oku("Biraz daha çevir!"); return; }
    tamam.add(k); listeyiCiz();
    mesaj.textContent = `✅ Aferin: ${GOREVLER[k].ad}`; oku("Aferin!");
    if (tamam.size === GOREVLER.length) {
      mesaj.textContent = "🎉 Tüm görevler tamam! Dünya bir turunu 24 saatte, yani 1 günde tamamlar.";
      oku("Tüm görevler tamam! Dünya bir turunu yirmi dört saatte tamamlar.");
      tebrik(); ilerlemeYaz(dersId, "deney", true);
    }
  }

  // Parmakla çevirme
  const cx = 420, cy = 190, R = 120;
  let surukle = false;
  const aci = e => {
    const r = tuval.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * G - cx, y = (e.clientY - r.top) / r.height * Y - cy;
    return Math.atan2(-y, x);
  };
  tuval.addEventListener("pointerdown", e => { surukle = true; tuval.setPointerCapture(e.pointerId); saatAyarla(aci(e)); });
  tuval.addEventListener("pointermove", e => surukle && saatAyarla(aci(e)));
  tuval.addEventListener("pointerup", () => (surukle = false));
  function saatAyarla(th) {
    let h = ((th - Math.PI) / (2 * Math.PI)) * 24 + 12;
    h = ((h % 24) + 24) % 24;
    saat.value = Math.round(h * 4) / 4;
  }

  // Kıta şekilleri (sabit)
  const kitalar = Array.from({ length: 9 }, (_, i) => ({ a: i * 0.7 + 0.3, r: 30 + (i * 37) % 70, s: 14 + (i * 13) % 18 }));

  let calisiyor = true;
  (function ciz() {
    if (!calisiyor) return;
    if (oynuyor) saat.value = (+saat.value + 0.05) % 24;
    const h = +saat.value;
    const th = Math.PI + ((h - 12) / 24) * 2 * Math.PI;

    g.clearRect(0, 0, G, Y);
    g.fillStyle = "#0b1526"; g.fillRect(0, 0, G, Y);
    for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect((i * 97) % G, (i * 53) % Y, 1.5, 1.5); }
    // Güneş ve ışınlar
    const isik = g.createRadialGradient(0, cy, 10, 0, cy, 110);
    isik.addColorStop(0, "#fff6b0"); isik.addColorStop(0.5, "#ffc928"); isik.addColorStop(1, "rgba(255,170,0,0)");
    g.fillStyle = isik; g.beginPath(); g.arc(0, cy, 110, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(255,220,90,.35)"; g.lineWidth = 2;
    for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(110, cy + k * 40); g.lineTo(cx - R - 10, cy + k * 40); g.stroke(); }
    g.fillStyle = "#fff"; g.font = "bold 15px sans-serif"; g.fillText("GÜNEŞ", 18, cy + 5);

    // Dünya
    g.save(); g.translate(cx, cy);
    g.fillStyle = "#2a7fd4"; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
    g.save(); g.rotate(-th); g.fillStyle = "#3fa34d";
    for (const k of kitalar) { g.beginPath(); g.arc(Math.cos(k.a) * k.r, Math.sin(k.a) * k.r, k.s, 0, Math.PI * 2); g.fill(); }
    g.restore();
    g.fillStyle = "#f4f8ff"; g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(5,10,35,.68)"; g.beginPath(); g.arc(0, 0, R + 1, -Math.PI / 2, Math.PI / 2); g.fill();
    // Dönme yönü oku
    g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, R + 18, -0.3, -1.2, true); g.stroke();
    const ux = Math.cos(-1.2) * (R + 18), uy = Math.sin(-1.2) * (R + 18);
    g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.moveTo(ux - 10, uy + 2); g.lineTo(ux + 4, uy - 8); g.lineTo(ux + 4, uy + 10); g.fill();
    // Türkiye işareti
    const mx = Math.cos(th) * R, my = -Math.sin(th) * R;
    g.fillStyle = "#e30a17"; g.beginPath(); g.arc(mx, my, 9, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#fff"; g.lineWidth = 3; g.stroke();
    g.font = "26px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("🧒", Math.cos(th) * (R + 26), -Math.sin(th) * (R + 26));
    g.restore();
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.fillStyle = "#cfe0f7"; g.font = "13px sans-serif"; g.fillText("Kırmızı nokta: Türkiye", cx - 70, Y - 12);

    const ss = String(Math.floor(h)).padStart(2, "0"), dd = String(Math.floor((h % 1) * 60)).padStart(2, "0");
    let d = "🌙 Gece";
    if (h >= 5.25 && h < 6.75) d = "🌅 Güneş doğuyor";
    else if (h >= 6.75 && h < 11) d = "☀️ Sabah";
    else if (h >= 11 && h <= 13) d = "🌞 Öğle";
    else if (h > 13 && h < 17.25) d = "☀️ Öğleden sonra";
    else if (h >= 17.25 && h <= 18.75) d = "🌇 Güneş batıyor";
    durum.textContent = `Saat ${ss}:${dd} · ${d}`;
    requestAnimationFrame(ciz);
  })();

  return () => (calisiyor = false);
}
