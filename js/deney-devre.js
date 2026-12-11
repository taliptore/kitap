// Sanal deney: basit elektrik devresi, anahtar, iletken/yalıtkan cisimler.
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

const NS = "http://www.w3.org/2000/svg";
const s = (etiket, oz = {}, ...c) => {
  const e = document.createElementNS(NS, etiket);
  for (const [k, v] of Object.entries(oz)) e.setAttribute(k, v);
  c.forEach(x => e.append(x));
  return e;
};

const CISIMLER = [
  { ad: "Hiçbir şey (boşluk)", iletken: false, s: "" },
  { ad: "Metal kaşık", iletken: true, s: "🥄" },
  { ad: "Tahta kalem", iletken: false, s: "✏️" },
  { ad: "Bozuk para", iletken: true, s: "🪙" },
  { ad: "Plastik cetvel", iletken: false, s: "📏" },
  { ad: "Alüminyum folyo", iletken: true, s: "✨" },
  { ad: "Silgi", iletken: false, s: "🧽" }
];

const UCLAR = {
  "ampul.a": [150, 78], "ampul.b": [250, 78],
  "anahtar.a": [350, 115], "anahtar.b": [350, 215],
  "bosluk.a": [50, 115], "bosluk.b": [50, 215],
  "pil.-": [130, 275], "pil.+": [270, 275]
};

const GOREVLER = [
  { id: "yak", ad: "Kabloları bağla ve ampulü yak" },
  { id: "sondur", ad: "Anahtarı açarak ampulü söndür" },
  { id: "iletken", ad: "İki farklı iletken cisim bul" },
  { id: "yalitkan", ad: "Ampulü yakmayan bir yalıtkan cisim bul" },
  { id: "parlak", ad: "Pil sayısını artırıp ampulü daha parlak yak" }
];

export function baslat(kap, dersId) {
  let kablolar = [], secili = null, anahtarKapali = true, cisim = 1, pilSayisi = 1, oncekiYanik = false;
  const tamam = new Set(), bulunanIletken = new Set();

  const svg = s("svg", { class: "devre", viewBox: "0 0 400 320" });
  const durum = el("div", { class: "durum" });
  const cisimSec = el("select", { "aria-label": "Boşluğa konan cisim" }, ...CISIMLER.map((c, i) => el("option", { value: i }, `${c.s} ${c.ad}`)));
  cisimSec.value = cisim;
  cisimSec.onchange = () => { cisim = +cisimSec.value; ciz(); };
  const pilSec = el("select", { "aria-label": "Pil sayısı" }, el("option", { value: 1 }, "🔋 1 pil"), el("option", { value: 2 }, "🔋🔋 2 pil"));
  pilSec.onchange = () => { pilSayisi = +pilSec.value; ciz(); };
  const liste = el("div", { class: "gorevler" });
  const mesaj = el("div", { class: "oyun-mesaj" });

  kap.append(
    el("div", { class: "kart" },
      el("h2", {}, "🧪 Ampulü yakalım"),
      el("p", { class: "soluk", style: "margin-top:0" }, "Kablo çekmek için iki uca sırayla dokun. Kabloyu silmek için üstüne dokun. Anahtarı açıp kapatmak için anahtara dokun."),
      svg, durum,
      el("div", { class: "dugmeler", style: "align-items:center" },
        el("label", {}, "Boşluğa koy: ", cisimSec), el("label", {}, pilSec)),
      el("div", { class: "dugmeler", style: "margin-top:10px" },
        el("button", { class: "dugme ikincil kucuk", onclick: () => { kablolar = [["pil.+", "anahtar.b"], ["anahtar.a", "ampul.b"], ["ampul.a", "bosluk.a"], ["bosluk.b", "pil.-"]]; ciz(); } }, "🔌 Kabloları benim için bağla"),
        el("button", { class: "dugme ikincil kucuk", onclick: () => { kablolar = []; secili = null; ciz(); } }, "🧹 Temizle"))),
    el("div", { class: "kart" }, el("h2", {}, "Görevler"), liste, mesaj),
    el("div", { class: "kart" }, el("h2", {}, "⚠️ Unutma"), el("p", { style: "margin:0" }, "Bu deneyi gerçekte yalnızca küçük pillerle, bir büyüğünle birlikte yap. Prizle asla deney yapılmaz!")));

  function hesapla(bosluguIletkenSay = null, anahtarDurum = anahtarKapali) {
    const ata = {};
    const bul = x => (ata[x] ??= x) === x ? x : (ata[x] = bul(ata[x]));
    const birlestir = (a, b) => (ata[bul(a)] = bul(b));
    kablolar.forEach(([a, b]) => birlestir(a, b));
    if (anahtarDurum) birlestir("anahtar.a", "anahtar.b");
    if (bosluguIletkenSay ?? CISIMLER[cisim].iletken) birlestir("bosluk.a", "bosluk.b");
    if (bul("pil.+") === bul("pil.-")) return "kisa";
    birlestir("ampul.a", "ampul.b");
    return bul("pil.+") === bul("pil.-") ? "yanik" : "acik";
  }

  function gorevTamam(id) {
    if (tamam.has(id)) return;
    tamam.add(id);
    const g = GOREVLER.find(x => x.id === id);
    mesaj.textContent = `✅ ${g.ad}`; oku("Aferin!");
    if (tamam.size === GOREVLER.length) {
      mesaj.textContent = "🎉 Tüm görevler tamam! Artık bir elektrik devresi kurabiliyorsun.";
      oku("Tüm görevler tamam! Artık bir elektrik devresi kurabiliyorsun.");
      tebrik(); ilerlemeYaz(dersId, "deney", true);
    }
  }

  function ucaDokun(id) {
    if (!secili) secili = id;
    else if (secili === id) secili = null;
    else {
      if (!kablolar.some(([a, b]) => (a === secili && b === id) || (a === id && b === secili))) kablolar.push([secili, id]);
      secili = null;
    }
    ciz();
  }

  function ciz() {
    const sonuc = hesapla();
    const yanik = sonuc === "yanik";
    svg.innerHTML = "";

    // Ampul
    const parlak = pilSayisi === 2 ? 1 : 0.6;
    if (yanik) svg.append(s("circle", { cx: 200, cy: 55, r: 34 + pilSayisi * 16, fill: "#ffe066", opacity: 0.35 * parlak + 0.15 }));
    svg.append(
      s("circle", { cx: 200, cy: 55, r: 30, fill: yanik ? "#fff3a6" : "#eef3f8", stroke: "#8aa0b8", "stroke-width": 3 }),
      s("path", { d: "M188 62 q4 -14 6 0 q4 -14 6 0 q4 -14 6 0", fill: "none", stroke: yanik ? "#ff8c1a" : "#6b7c90", "stroke-width": 2.5 }),
      s("rect", { x: 186, y: 84, width: 28, height: 14, rx: 3, fill: "#b9c2cc" }),
      s("line", { x1: 150, y1: 78, x2: 186, y2: 92, stroke: "#6b7c90", "stroke-width": 3 }),
      s("line", { x1: 250, y1: 78, x2: 214, y2: 92, stroke: "#6b7c90", "stroke-width": 3 }),
      s("text", { x: 200, y: 118, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: "#5b6b80" }, "Ampul"));

    // Anahtar
    const anahtar = s("g", { style: "cursor:pointer" },
      s("rect", { x: 320, y: 120, width: 60, height: 90, fill: "transparent" }),
      s("line", { x1: 350, y1: 115, x2: 350, y2: 140, stroke: "#444", "stroke-width": 4 }),
      s("line", { x1: 350, y1: 190, x2: 350, y2: 215, stroke: "#444", "stroke-width": 4 }),
      s("line", { x1: 350, y1: 190, x2: anahtarKapali ? 350 : 378, y2: 142, stroke: anahtarKapali ? "#22a559" : "#e24a4a", "stroke-width": 6, "stroke-linecap": "round" }),
      s("text", { x: 318, y: 170, "text-anchor": "end", "font-size": 13, "font-weight": 700, fill: "#5b6b80" }, anahtarKapali ? "Anahtar: kapalı" : "Anahtar: açık"));
    anahtar.addEventListener("click", () => {
      anahtarKapali = !anahtarKapali;
      if (!anahtarKapali && hesapla(null, true) === "yanik") gorevTamam("sondur");
      ciz();
    });
    svg.append(anahtar);

    // Boşluk ve cisim
    const c = CISIMLER[cisim];
    svg.append(
      s("line", { x1: 50, y1: 115, x2: 50, y2: 140, stroke: "#444", "stroke-width": 4 }),
      s("line", { x1: 50, y1: 190, x2: 50, y2: 215, stroke: "#444", "stroke-width": 4 }),
      s("circle", { cx: 50, cy: 140, r: 4, fill: "#444" }), s("circle", { cx: 50, cy: 190, r: 4, fill: "#444" }),
      s("text", { x: 50, y: 175, "text-anchor": "middle", "font-size": 30 }, c.s || "❔"),
      s("text", { x: 82, y: 170, "font-size": 13, "font-weight": 700, fill: "#5b6b80" }, "Deney"),
      s("text", { x: 82, y: 185, "font-size": 13, "font-weight": 700, fill: "#5b6b80" }, "boşluğu"));

    // Pil(ler)
    for (let i = 0; i < pilSayisi; i++) {
      const x = pilSayisi === 1 ? 165 : 140 + i * 62;
      svg.append(s("rect", { x, y: 260, width: 58, height: 30, rx: 6, fill: "#2b2f36" }),
        s("rect", { x: x + 34, y: 260, width: 24, height: 30, rx: 6, fill: "#f2a516" }),
        s("rect", { x: x + 58, y: 268, width: 5, height: 14, fill: "#999" }),
        s("text", { x: x + 16, y: 280, "font-size": 13, "font-weight": 800, fill: "#fff" }, "1,5V"));
    }
    svg.append(s("line", { x1: 130, y1: 275, x2: pilSayisi === 1 ? 165 : 140, y2: 275, stroke: "#444", "stroke-width": 4 }),
      s("line", { x1: pilSayisi === 1 ? 228 : 264, y1: 275, x2: 270, y2: 275, stroke: "#444", "stroke-width": 4 }),
      s("text", { x: 120, y: 305, "font-size": 20, "font-weight": 800, fill: "#1d2a3a" }, "−"),
      s("text", { x: 266, y: 305, "font-size": 20, "font-weight": 800, fill: "#e24a4a" }, "+"));

    // Kablolar
    kablolar.forEach(([a, b], k) => {
      const [x1, y1] = UCLAR[a], [x2, y2] = UCLAR[b];
      const g = s("g", { class: "kablo" },
        s("line", { x1, y1, x2, y2, stroke: "transparent", "stroke-width": 18 }),
        s("line", { x1, y1, x2, y2, stroke: sonuc === "kisa" ? "#e24a4a" : "#e07b1a", "stroke-width": 5, "stroke-linecap": "round" }));
      g.addEventListener("click", () => { kablolar.splice(k, 1); ciz(); });
      svg.append(g);
    });

    // Uçlar
    for (const [id, [x, y]] of Object.entries(UCLAR)) {
      const u = s("g", { class: "uc" + (secili === id ? " secili" : "") },
        s("circle", { cx: x, cy: y, r: 16, fill: "transparent" }),
        s("circle", { cx: x, cy: y, r: 8, fill: "#d9a53b", stroke: "#7a5a12", "stroke-width": 2 }));
      u.addEventListener("click", e => { e.stopPropagation(); ucaDokun(id); });
      svg.append(u);
    }

    // Durum ve görevler
    if (sonuc === "kisa") durum.textContent = "⚠️ Kısa devre! Elektrik ampule uğramadan pile dönüyor, pil ısınır.";
    else if (yanik) durum.textContent = pilSayisi === 2 ? "💡💡 Ampul çok parlak yanıyor!" : "💡 Ampul yanıyor!";
    else if (secili) durum.textContent = "Şimdi bağlamak istediğin ikinci uca dokun.";
    else durum.textContent = "Devre açık: elektrik akmıyor.";

    if (yanik) {
      gorevTamam("yak");
      if (pilSayisi === 2) gorevTamam("parlak");
      if (c.iletken && hesapla(false) !== "yanik") {
        bulunanIletken.add(cisim);
        if (bulunanIletken.size >= 2) gorevTamam("iletken");
      }
    } else if (!c.iletken && cisim !== 0 && anahtarKapali && hesapla(true) === "yanik") gorevTamam("yalitkan");
    if (yanik && !oncekiYanik) oku("Ampul yandı!");
    oncekiYanik = yanik;

    liste.innerHTML = "";
    GOREVLER.forEach(g => liste.append(el("div", { class: "gorev" + (tamam.has(g.id) ? " tamam" : "") },
      el("span", { class: "t" }, tamam.has(g.id) ? "✅" : "⬜"),
      g.id === "iletken" && !tamam.has(g.id) ? `${g.ad} (${bulunanIletken.size}/2)` : g.ad)));
  }

  ciz();
  return null;
}
