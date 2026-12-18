// Sanal deney: Güneş ve Ay Tutulması + Ay'ın Evreleri Simülatörü (5. Sınıf Fen Bilimleri).
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

const GOREVLER = [
  { ad: "Güneş Tutulması oluştur (Ay, Güneş ile Dünya arasında)", kosul: a => a >= 170 && a <= 190 },
  { ad: "Ay Tutulması oluştur (Dünya, Güneş ile Ay arasında — Kanlı Ay)", kosul: a => a <= 10 || a >= 350 },
  { ad: "İlk Dördün evresini bul (90° konumunda)", kosul: a => a >= 80 && a <= 100 },
  { ad: "Son Dördün evresini bul (270° konumunda)", kosul: a => a >= 260 && a <= 280 }
];

export function baslat(kap, dersId) {
  const G = 640, Y = 380;
  const tuval = el("canvas", { class: "deney-tuval", width: G * 2, height: Y * 2 });
  const g = tuval.getContext("2d");
  g.scale(2, 2);

  const aciGirdi = el("input", { type: "range", min: "0", max: "360", step: "1", value: "55", class: "kaydirici", "aria-label": "Ay konumu" });
  const durum = el("div", { class: "durum" });
  let oynuyor = false;
  const oynat = el("button", { class: "dugme", onclick: () => { oynuyor = !oynuyor; oynat.textContent = oynuyor ? "⏸ Durdur" : "▶ Ay'ı döndür"; } }, "▶ Ay'ı döndür");
  const tamam = new Set();
  const liste = el("div", { class: "gorevler" });
  const mesaj = el("div", { class: "oyun-mesaj" });

  kap.append(
    el("div", { class: "kart" },
      el("h2", {}, "🌑 Güneş ve Ay Tutulması Simülatörü"),
      el("p", { class: "soluk", style: "margin-top:0" }, "Ay'ı parmağınla yörüngede sürükle ya da kaydırıcıyı oynat. Gölge konisine ve sağ üstteki Ay evresine dikkat et!"),
      tuval, durum, aciGirdi,
      el("div", { class: "dugmeler" }, oynat,
        el("button", { class: "dugme ikincil", onclick: kontrol }, "✔ Bu konumu kontrol et"))),
    el("div", { class: "kart" }, el("h2", {}, "Görevler"), liste, mesaj),
    el("div", { class: "kart" }, el("h2", {}, "Düşün bakalım"),
      el("p", { style: "margin:0" }, "Ay Dünya'nın etrafında her ay dolandığı hâlde neden her ay Güneş veya Ay tutulması olmuyor? Araştırıp defterine yaz."))
  );

  function listeyiCiz() {
    liste.innerHTML = "";
    GOREVLER.forEach((t, k) =>
      liste.append(el("div", { class: "gorev" + (tamam.has(k) ? " tamam" : "") }, el("span", { class: "t" }, tamam.has(k) ? "✅" : "⬜"), t.ad))
    );
  }
  listeyiCiz();

  function kontrol() {
    const a = (+aciGirdi.value + 360) % 360;
    const k = GOREVLER.findIndex((t, i) => !tamam.has(i) && t.kosul(a));
    if (k < 0) {
      mesaj.textContent = "Bu konum bir göreve uymuyor. Ay'ı Güneş-Dünya hizasına ya da 90°/270° noktalarına getir!";
      oku("Ay'ı biraz daha hareket ettir.");
      return;
    }
    tamam.add(k); listeyiCiz();
    mesaj.textContent = `✅ Harika: ${GOREVLER[k].ad}`;
    oku("Harika! Doğru konumu buldun.");
    if (tamam.size === GOREVLER.length) {
      mesaj.textContent = "🎉 Tüm gökyüzü görevleri tamam! Güneş ve Ay tutulmalarının sırrını çözdün.";
      oku("Tebrikler! Tüm tutulma ve evre görevlerini tamamladın.");
      tebrik(); ilerlemeYaz(dersId, "deney", true);
    }
  }

  // Parmağıyla Ay'ı yörüngede çevirme
  const ex = 400, ey = 195, R_Y = 128;
  let surukle = false;
  function aciGuncelle(e) {
    const r = tuval.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * G - ex;
    const y = (e.clientY - r.top) / r.height * Y - ey;
    let deg = Math.round((Math.atan2(y, x) * 180) / Math.PI);
    if (deg < 0) deg += 360;
    aciGirdi.value = deg;
  }
  tuval.addEventListener("pointerdown", e => { surukle = true; tuval.setPointerCapture(e.pointerId); aciGuncelle(e); });
  tuval.addEventListener("pointermove", e => surukle && aciGuncelle(e));
  tuval.addEventListener("pointerup", () => (surukle = false));

  let calisiyor = true;
  (function ciz() {
    if (!calisiyor) return;
    if (oynuyor) aciGirdi.value = (+aciGirdi.value + 0.6) % 360;
    const deg = (+aciGirdi.value + 360) % 360;
    const rad = (deg * Math.PI) / 180;
    const mx = ex + Math.cos(rad) * R_Y;
    const my = ey + Math.sin(rad) * R_Y;

    const gunesTutulmasi = deg >= 170 && deg <= 190;
    const ayTutulmasi = deg <= 10 || deg >= 350;

    // Derin uzay arka planı
    g.clearRect(0, 0, G, Y);
    const uzay = g.createLinearGradient(0, 0, G, Y);
    uzay.addColorStop(0, "#050b18"); uzay.addColorStop(1, "#0d1b34");
    g.fillStyle = uzay; g.fillRect(0, 0, G, Y);
    for (let i = 0; i < 65; i++) {
      g.fillStyle = `rgba(255,255,255,${0.25 + (i % 5) * 0.14})`;
      g.fillRect((i * 103) % G, (i * 67) % Y, (i % 3 === 0 ? 2 : 1.3), (i % 3 === 0 ? 2 : 1.3));
    }

    // Güneş (solda)
    const gIsik = g.createRadialGradient(25, ey, 16, 25, ey, 125);
    gIsik.addColorStop(0, "#fff8c4"); gIsik.addColorStop(0.45, "#ffb703"); gIsik.addColorStop(1, "rgba(255,120,0,0)");
    g.fillStyle = gIsik; g.beginPath(); g.arc(25, ey, 125, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff"; g.font = "bold 14px sans-serif"; g.textAlign = "left";
    g.fillText("GÜNEŞ", 14, ey + 5);

    // Işık ışınları
    g.strokeStyle = "rgba(255,230,130,0.16)"; g.lineWidth = 1.5;
    for (let k = -3; k <= 3; k++) {
      g.beginPath(); g.moveTo(110, ey + k * 42); g.lineTo(G - 20, ey + k * 42); g.stroke();
    }

    // Dünya'nın gölge konisi (sağa doğru)
    g.fillStyle = "rgba(3,6,18,0.72)";
    g.beginPath();
    g.moveTo(ex, ey - 38); g.lineTo(ex + 225, ey - 16);
    g.lineTo(ex + 225, ey + 16); g.lineTo(ex, ey + 38);
    g.closePath(); g.fill();

    // Ay'ın yörüngesi
    g.strokeStyle = "rgba(148,163,184,0.35)"; g.lineWidth = 2; g.setLineDash([5, 6]);
    g.beginPath(); g.arc(ex, ey, R_Y, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);

    // Ay'ın gölge konisi (Güneş tutulmasında Dünya'ya düşer!)
    if (gunesTutulmasi) {
      g.fillStyle = "rgba(2,4,12,0.82)";
      g.beginPath();
      g.moveTo(mx, my - 15); g.lineTo(ex + 6, ey - 6);
      g.lineTo(ex + 6, ey + 6); g.lineTo(mx, my + 15);
      g.closePath(); g.fill();
    }

    // Dünya
    g.save(); g.translate(ex, ey);
    g.fillStyle = "#2563eb"; g.beginPath(); g.arc(0, 0, 38, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#2ea043";
    g.beginPath(); g.arc(-10, -8, 13, 0, Math.PI * 2); g.arc(12, 8, 11, 0, Math.PI * 2); g.fill();
    // Gece yarı küresi
    g.fillStyle = "rgba(4,8,24,0.68)";
    g.beginPath(); g.arc(0, 0, 39, -Math.PI / 2, Math.PI / 2); g.fill();
    // Güneş tutulmasında Dünya üzerindeki karanlık gölge noktası
    if (gunesTutulmasi) {
      g.fillStyle = "rgba(0,0,0,0.88)";
      g.beginPath(); g.arc(-32, 0, 9, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    g.fillStyle = "#93c5fd"; g.font = "bold 12px sans-serif"; g.textAlign = "center";
    g.fillText("DÜNYA", ex, ey + 55);

    // Ay
    g.save(); g.translate(mx, my);
    g.fillStyle = ayTutulmasi ? "#b9462d" : "#d4d8e0";
    g.beginPath(); g.arc(0, 0, 15, 0, Math.PI * 2); g.fill();
    g.fillStyle = ayTutulmasi ? "rgba(60,10,5,0.45)" : "rgba(15,23,42,0.72)";
    g.beginPath(); g.arc(0, 0, 15.5, -Math.PI / 2, Math.PI / 2); g.fill();
    g.restore();
    g.fillStyle = "#f8fafc"; g.font = "bold 12px sans-serif"; g.textAlign = "center";
    g.fillText("AY", mx, my - 21);

    // Sağ üstte "Dünya'dan Görünüm" kutusu
    g.fillStyle = "rgba(15,23,42,0.85)"; g.strokeStyle = "rgba(148,163,184,0.4)"; g.lineWidth = 1.5;
    g.beginPath(); g.roundRect(G - 148, 14, 134, 86, 12); g.fill(); g.stroke();
    g.fillStyle = "#cbd5e1"; g.font = "11px sans-serif"; g.textAlign = "center";
    g.fillText("Dünya'dan Görünüm", G - 81, 32);

    const vx = G - 81, vy = 64, vr = 20;
    if (gunesTutulmasi) {
      // Korona halesi + siyah Ay diski
      g.strokeStyle = "#fbbf24"; g.lineWidth = 5;
      g.beginPath(); g.arc(vx, vy, vr, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#020617"; g.beginPath(); g.arc(vx, vy, vr - 1, 0, Math.PI * 2); g.fill();
    } else if (ayTutulmasi) {
      g.fillStyle = "#b9462d"; g.beginPath(); g.arc(vx, vy, vr, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = "#1e293b"; g.beginPath(); g.arc(vx, vy, vr, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f1f5f9";
      const faz = Math.cos(rad); // +1 Dolunay (0°), -1 Yeni Ay (180°)
      g.beginPath();
      if (deg < 180) {
        g.arc(vx, vy, vr, -Math.PI / 2, Math.PI / 2, false);
        g.ellipse(vx, vy, Math.abs(faz) * vr, vr, 0, Math.PI / 2, -Math.PI / 2, faz > 0);
      } else {
        g.arc(vx, vy, vr, Math.PI / 2, -Math.PI / 2, false);
        g.ellipse(vx, vy, Math.abs(faz) * vr, vr, 0, -Math.PI / 2, Math.PI / 2, faz > 0);
      }
      g.fill();
    }

    let etiket = "🌒 Ara Evre";
    if (gunesTutulmasi) etiket = "🌑 GÜNEŞ TUTULMASI! (Ay, Güneş'in ışığını kesti)";
    else if (ayTutulmasi) etiket = "🌕 AY TUTULMASI! (Dünya'nın gölgesi Ay'ı kızıllaştırdı)";
    else if (deg >= 80 && deg <= 100) etiket = "🌓 İlk Dördün Evresi";
    else if (deg >= 260 && deg <= 280) etiket = "🌗 Son Dördün Evresi";
    durum.textContent = `${etiket}  ·  Açı: ${Math.round(deg)}°`;

    requestAnimationFrame(ciz);
  })();

  return () => { calisiyor = false; };
}
