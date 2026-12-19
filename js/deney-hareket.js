// Sanal deney: Kuvvet, Sürtünme ve Hareket Labı
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

const ZEMINLER = [
  { id: "buz", ad: "🧊 Buz", surtunme: 4, renk: "#bae6fd", not: "Çok kaygan! Sürtünme kuvveti çok az." },
  { id: "parke", ad: "🪵 Parke", surtunme: 14, renk: "#fde68a", not: "Orta düzey pürüzsüz zemin." },
  { id: "cim", ad: "🌱 Çim", surtunme: 26, renk: "#86efac", not: "Sürtünme belirgin şekilde artar." },
  { id: "kum", ad: "🏖️ Kum", surtunme: 38, renk: "#fdba74", not: "Pürüzlü zemin! Sürtünme kuvveti çok yüksek." }
];

const GOREVLER = [
  "Buz zemininde kaygan hareketi gözlemle",
  "Kum zemininde yüksek sürtünmeyi gözlemle",
  "Dengelenmiş kuvvet oluştur (Kutu hareket etmesin: İtme ≤ Sürtünme)",
  "Net kuvveti 30 N üzerine çıkarıp hızlı ivmeyi gör"
];

export function baslat(kap, dersId) {
  const G = 640, Y = 260;
  const tuval = el("canvas", { class: "deney-tuval", width: G * 2, height: Y * 2 });
  const g = tuval.getContext("2d");
  g.scale(2, 2);

  let zemin = ZEMINLER[1];
  let kuvvet = 30;
  let kutuX = 110;
  let hiz = 0;
  let anim = null;
  let tamam = new Set();

  const durum = el("div", { class: "durum" }, "Bir zemin seç, itme kuvvetini ayarla ve kutuyu it!");
  const kuvvetLbl = el("b", {}, "30 N");
  const kaydirici = el("input", {
    type: "range", min: "10", max: "60", step: "5", value: "30", class: "kaydirici",
    oninput: e => { kuvvet = Number(e.target.value); kuvvetLbl.textContent = `${kuvvet} N`; ciz(); }
  });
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
      mesaj.textContent = "🎉 Harika! Kuvvet ve sürtünme görevlerinin tümünü tamamladın!";
      oku("Tebrikler! Kuvvet ve sürtünme deneyini tamamladın.");
      tebrik();
      ilerlemeYaz(dersId, "deney", true);
    }
  }

  function ciz() {
    g.clearRect(0, 0, G, Y);
    g.fillStyle = "#e0f2fe";
    g.fillRect(0, 0, G, 180);
    g.fillStyle = zemin.renk;
    g.fillRect(0, 180, G, 80);
    g.fillStyle = "#0f172a";
    g.font = "bold 13px sans-serif";
    g.fillText(`Zemin: ${zemin.ad}  ·  Sürtünme: ${zemin.surtunme} N`, 18, 22);

    const net = Math.max(0, kuvvet - zemin.surtunme);
    g.fillStyle = net === 0 ? "#dc2626" : "#059669";
    g.fillText(`İtme: ${kuvvet} N  ·  Net Kuvvet: ${net} N`, 380, 22);

    // Kutu ve karakter
    g.fillStyle = "#b45309";
    g.fillRect(kutuX, 118, 66, 62);
    g.strokeStyle = "#78350f";
    g.lineWidth = 3;
    g.strokeRect(kutuX, 118, 66, 62);
    g.font = "48px sans-serif";
    g.fillText("🧍", kutuX - 48, 174);

    // Kuvvet okları
    g.strokeStyle = "#0284c7";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(kutuX + 68, 142);
    g.lineTo(kutuX + 68 + kuvvet * 1.4, 142);
    g.stroke();
    g.fillStyle = "#0284c7";
    g.font = "bold 11px sans-serif";
    g.fillText(`İtme ${kuvvet} N →`, kutuX + 72, 134);

    g.strokeStyle = "#dc2626";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(kutuX, 172);
    g.lineTo(kutuX - zemin.surtunme * 1.3, 172);
    g.stroke();
    g.fillStyle = "#dc2626";
    g.fillText(`← Sürtünme ${zemin.surtunme} N`, Math.max(8, kutuX - 95), 205);
  }

  function it() {
    if (anim) cancelAnimationFrame(anim);
    kutuX = 110;
    const net = Math.max(0, kuvvet - zemin.surtunme);
    if (zemin.id === "buz") gorevTamam(0);
    if (zemin.id === "kum") gorevTamam(1);
    if (net === 0) {
      gorevTamam(2);
      durum.textContent = `Dengelenmiş kuvvet! İtme (${kuvvet} N) ≤ Sürtünme (${zemin.surtunme} N), kutu hareket etmedi.`;
      ciz();
      return;
    }
    if (net > 30) gorevTamam(3);

    durum.textContent = `${zemin.ad} üzerinde net kuvvet ${net} N! Kutu hızlanarak ilerliyor.`;
    hiz = net * 0.14;
    let kalan = 90;
    const adim = () => {
      if (kalan-- <= 0 || kutuX > 520) { ciz(); return; }
      kutuX += hiz;
      hiz *= 0.985;
      ciz();
      anim = requestAnimationFrame(adim);
    };
    anim = requestAnimationFrame(adim);
  }

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🏃 Kuvvet ve Sürtünme Labı"),
    durum,
    tuval,
    el("div", { class: "dugmeler" },
      ZEMINLER.map(z => el("button", {
        class: "dugme ikincil kucuk",
        onclick: () => { zemin = z; kutuX = 110; durum.textContent = `${z.ad}: ${z.not}`; ciz(); }
      }, z.ad))),
    el("div", { style: "display:flex;justify-content:space-between;margin-top:8px" },
      el("span", {}, "İtme Kuvveti:"), kuvvetLbl),
    kaydirici,
    el("div", { class: "dugmeler" },
      el("button", { class: "dugme", onclick: it }, "🏃 İt ve Gözlemle")),
    mesaj,
    liste
  ));

  listeyiCiz();
  ciz();
  return () => { if (anim) cancelAnimationFrame(anim); };
}
