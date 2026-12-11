// Sanal deney: Hangi cisim yuvarlanır, hangisi kayar, hangisi durur?
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

const CISIMLER = [
  { id: "kure", ad: "Küre (top)", s: "⚽", yuvarlanir: true, cizim: "daire", renk: "#ff7a45" },
  { id: "kup", ad: "Küp (zar)", s: "🎲", yuvarlanir: false, cizim: "kare", renk: "#3d8bfd" },
  { id: "silindirYatik", ad: "Silindir, yatık (konserve kutusu)", s: "🥫", yuvarlanir: true, cizim: "silindirYan", renk: "#2fb67c" },
  { id: "silindirDik", ad: "Silindir, dik duran", s: "🥫", yuvarlanir: false, cizim: "silindirDik", renk: "#2fb67c" },
  { id: "prizma", ad: "Dikdörtgenler prizması (kutu)", s: "📦", yuvarlanir: false, cizim: "kutu", renk: "#c98a45" }
];
const SURTUNME = 0.45; // tan(eğim) bundan büyükse kayan cisimler kaymaya başlar (yaklaşık 24°)

export function baslat(kap, dersId) {
  const G = 640, Y = 360;
  const tuval = el("canvas", { class: "deney-tuval", width: G * 2, height: Y * 2 });
  const g = tuval.getContext("2d");
  g.scale(2, 2);

  let secili = 0, egim = 18, tahmin = null, durum = "hazir", s = 0, hiz = 0, donme = 0;
  let dogruTahmin = 0;
  const denenen = new Set(), tamam = new Set();

  const cisimDugmeleri = el("div", { class: "dugmeler" });
  const egimKaydir = el("input", { type: "range", min: "8", max: "40", value: egim, class: "kaydirici", "aria-label": "Rampanın eğimi" });
  const egimYazi = el("b");
  const tahminKutu = el("div", { class: "dugmeler" });
  const sonuc = el("div", { class: "durum" });
  const birak = el("button", { class: "dugme", onclick: birakIslem }, "▶ Bırak");
  const liste = el("div", { class: "gorevler" });
  const mesaj = el("div", { class: "oyun-mesaj" });

  const GOREVLER = [
    { id: "tahmin", ad: () => `3 tahminini doğru yap (${Math.min(dogruTahmin, 3)}/3)` },
    { id: "silindir", ad: () => "Silindiri hem yatık hem dik dene" },
    { id: "kaydir", ad: () => "Eğimi artırıp küpü kaydır" },
    { id: "hepsi", ad: () => `Bütün cisimleri dene (${denenen.size}/${CISIMLER.length})` }
  ];

  kap.append(
    el("div", { class: "kart" },
      el("h2", {}, "🧪 Hangisi yuvarlanır?"),
      el("p", { class: "soluk", style: "margin-top:0" }, "Bir cisim seç, önce tahminini yap, sonra rampadan bırak."),
      cisimDugmeleri, tuval, sonuc,
      el("div", { style: "font-weight:800;margin-top:6px" }, "Rampanın eğimi: ", egimYazi), egimKaydir,
      el("div", { style: "font-weight:800;margin:8px 0 6px" }, "Tahminin ne?"), tahminKutu,
      el("div", { class: "dugmeler", style: "margin-top:10px" }, birak,
        el("button", { class: "dugme ikincil", onclick: sifirla }, "↺ Başa al"))),
    el("div", { class: "kart" }, el("h2", {}, "Görevler"), liste, mesaj),
    el("div", { class: "kart" }, el("h2", {}, "Düşün bakalım"),
      el("p", { style: "margin:0" }, "Yuvarlanan cisimlerin ortak özelliği ne? Evde top, zar ve bir konserve kutusuyla aynı deneyi bir büyüğünle yapabilirsin.")));

  function cisimleriCiz() {
    cisimDugmeleri.innerHTML = "";
    CISIMLER.forEach((c, i) => cisimDugmeleri.append(el("button", {
      class: "dugme kucuk" + (i === secili ? "" : " ikincil"),
      onclick: () => { secili = i; sifirla(); cisimleriCiz(); }
    }, `${c.s} ${c.ad}${denenen.has(c.id) ? " ✓" : ""}`)));
  }
  function tahminleriCiz() {
    tahminKutu.innerHTML = "";
    [["yuvarlanir", "🔄 Yuvarlanır"], ["kayar", "➡️ Kayar"], ["durur", "✋ Durur"]].forEach(([k, a]) =>
      tahminKutu.append(el("button", {
        class: "dugme kucuk" + (tahmin === k ? "" : " ikincil"),
        onclick: () => { if (durum === "hazir") { tahmin = k; tahminleriCiz(); } }
      }, a)));
  }
  function gorevleriCiz() {
    liste.innerHTML = "";
    GOREVLER.forEach(t => liste.append(el("div", { class: "gorev" + (tamam.has(t.id) ? " tamam" : "") },
      el("span", { class: "t" }, tamam.has(t.id) ? "✅" : "⬜"), t.ad())));
  }
  function gorevTamam(id) {
    if (tamam.has(id)) return;
    tamam.add(id); gorevleriCiz();
    if (tamam.size === GOREVLER.length) {
      mesaj.textContent = "🎉 Tüm görevler tamam! Eğri yüzeyi olan cisimler yuvarlanır, düz yüzeyli cisimler kayar ya da durur.";
      oku("Tüm görevler tamam! Eğri yüzeyi olan cisimler yuvarlanır.");
      tebrik(); ilerlemeYaz(dersId, "deney", true);
    }
  }

  egimKaydir.addEventListener("input", () => { egim = +egimKaydir.value; egimYazi.textContent = `${egim}°`; sifirla(); });
  egimYazi.textContent = `${egim}°`;

  function sifirla() {
    durum = "hazir"; s = 0; hiz = 0; donme = 0; tahmin = null;
    sonuc.textContent = "Tahminini seç ve bırak.";
    tahminleriCiz();
  }

  function gercekSonuc() {
    const c = CISIMLER[secili];
    if (c.yuvarlanir) return "yuvarlanir";
    return Math.tan(egim * Math.PI / 180) > SURTUNME ? "kayar" : "durur";
  }

  function birakIslem() {
    if (durum !== "hazir") return;
    if (!tahmin) { sonuc.textContent = "Önce tahminini seç!"; oku("Önce tahminini seç!"); return; }
    durum = "hareket";
    sonuc.textContent = "Bakalım ne olacak… 👀";
    setTimeout(bitir, gercekSonuc() === "durur" ? 1200 : 9000); // yedek: hareket bitince zaten sonuçlanır
  }

  function bitir() {
    if (durum !== "hareket") return;
    durum = "bitti";
    const c = CISIMLER[secili], g2 = gercekSonuc();
    const yazi = { yuvarlanir: "yuvarlandı 🔄", kayar: "kaydı ➡️", durur: "yerinden kıpırdamadı ✋" }[g2];
    const dogru = tahmin === g2;
    if (dogru) dogruTahmin++;
    sonuc.textContent = `${c.s} ${c.ad} ${yazi} ${dogru ? "Tahminin doğru! 🎉" : "Tahminin farklıydı."} (Tekrar için ↺ Başa al)`;
    oku(`${c.ad} ${yazi.replace(/[^\p{L}\s]/gu, "")}. ${dogru ? "Tahminin doğru!" : "Tahminin farklıydı."}`);
    denenen.add(c.id);
    if (dogruTahmin >= 3) gorevTamam("tahmin");
    if (denenen.has("silindirYatik") && denenen.has("silindirDik")) gorevTamam("silindir");
    if (c.id === "kup" && g2 === "kayar") gorevTamam("kaydir");
    if (denenen.size === CISIMLER.length) gorevTamam("hepsi");
    if (c.id === "kup" && g2 === "durur" && !tamam.has("kaydir")) mesaj.textContent = "İpucu: Küpün kayması için rampayı daha dik yap!";
    gorevleriCiz(); cisimleriCiz();
  }

  // Rampa geometrisi
  const X0 = 40, ZEMIN = 320, UZ = 330; // rampanın yatay uzunluğu
  function rampa() {
    const a = egim * Math.PI / 180;
    const ust = { x: X0, y: ZEMIN - Math.tan(a) * UZ };
    return { a, ust, alt: { x: X0 + UZ, y: ZEMIN }, boy: UZ / Math.cos(a) };
  }

  function cisimCiz(c, x, y, a, aci) {
    // (x, y): cismin rampaya değdiği nokta; a: rampa açısı; aci: dönme
    const r = 22;
    g.save();
    g.translate(x, y); g.rotate(a); g.translate(0, -r);
    g.fillStyle = c.renk; g.strokeStyle = "#1d2a3a"; g.lineWidth = 2;
    if (c.cizim === "daire" || c.cizim === "silindirYan") {
      g.rotate(aci);
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.stroke();
      if (c.cizim === "daire") {
        g.fillStyle = "#fff"; g.beginPath(); g.arc(0, -10, 6, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(9, 7, 5, 0, Math.PI * 2); g.fill();
      } else {
        g.beginPath(); g.arc(0, 0, r * 0.55, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke();
      }
    } else if (c.cizim === "kare") {
      g.fillRect(-r, -r, 2 * r, 2 * r); g.strokeRect(-r, -r, 2 * r, 2 * r);
      g.fillStyle = "#fff";
      for (const [px, py] of [[-10, -10], [0, 0], [10, 10]]) { g.beginPath(); g.arc(px, py, 4, 0, Math.PI * 2); g.fill(); }
    } else if (c.cizim === "silindirDik") {
      g.fillRect(-r * 0.8, -r * 1.3, r * 1.6, r * 2.3); g.strokeRect(-r * 0.8, -r * 1.3, r * 1.6, r * 2.3);
      g.beginPath(); g.ellipse(0, -r * 1.3, r * 0.8, 5, 0, 0, Math.PI * 2); g.fillStyle = "#7fd8ad"; g.fill(); g.stroke();
    } else {
      g.fillRect(-r * 1.4, -r * 0.8, r * 2.8, r * 1.8); g.strokeRect(-r * 1.4, -r * 0.8, r * 2.8, r * 1.8);
      g.beginPath(); g.moveTo(-r * 1.4, 0); g.lineTo(r * 1.4, 0); g.stroke();
    }
    g.restore();
  }

  let calisiyor = true, onceki = performance.now();
  (function ciz(simdi) {
    if (!calisiyor) return;
    const dt = Math.min(((simdi || performance.now()) - onceki) / 1000, 0.05);
    onceki = simdi || performance.now();
    const R = rampa(), c = CISIMLER[secili], hareket = gercekSonuc();

    if (durum === "hareket") {
      const ivme = hareket === "yuvarlanir" ? 600 * Math.sin(R.a) * (c.id === "kure" ? 5 / 7 : 2 / 3)
        : hareket === "kayar" ? 600 * (Math.sin(R.a) - SURTUNME * Math.cos(R.a)) : 0;
      if (s < R.boy - 26) hiz += ivme * dt;
      else hiz = hareket === "yuvarlanir" ? hiz * (1 - 0.5 * dt) : Math.max(0, hiz - 400 * dt); // zeminde
      s += hiz * dt;
      if (hareket === "yuvarlanir") donme += (hiz * dt) / 22;
    }

    g.clearRect(0, 0, G, Y);
    const gok = g.createLinearGradient(0, 0, 0, Y);
    gok.addColorStop(0, "#dff0ff"); gok.addColorStop(1, "#f7fbff");
    g.fillStyle = gok; g.fillRect(0, 0, G, Y);
    g.fillStyle = "#b5895a"; g.fillRect(0, ZEMIN, G, Y - ZEMIN);
    g.fillStyle = "#e4c393";
    g.beginPath(); g.moveTo(R.ust.x, R.ust.y); g.lineTo(R.alt.x, R.alt.y); g.lineTo(R.ust.x, R.alt.y); g.fill();
    g.strokeStyle = "#8a6337"; g.lineWidth = 3; g.stroke();
    // açı yayı
    g.strokeStyle = "#8e44c9"; g.lineWidth = 2;
    g.beginPath(); g.arc(R.alt.x, R.alt.y, 46, Math.PI, Math.PI + R.a); g.stroke();
    g.fillStyle = "#8e44c9"; g.font = "bold 15px sans-serif"; g.fillText(`${egim}°`, R.alt.x - 86, R.alt.y - 8);

    // Cismin yeri: rampa üzerinde mi zeminde mi?
    const bas = 26;
    let x, y, a;
    if (s + bas < R.boy - 10) { x = R.ust.x + Math.cos(R.a) * (s + bas); y = R.ust.y + Math.sin(R.a) * (s + bas); a = R.a; }
    else { const fazla = s + bas - (R.boy - 10); x = R.alt.x - Math.cos(R.a) * 10 + fazla; y = ZEMIN; a = 0; }
    if (x > G - 30) { x = G - 30; hiz = 0; }
    if (durum === "hareket" && hareket !== "durur" && a === 0 && hiz === 0) bitir();
    cisimCiz(c, x, y, a, donme);

    requestAnimationFrame(ciz);
  })();

  cisimleriCiz(); gorevleriCiz(); sifirla();
  return () => (calisiyor = false);
}
