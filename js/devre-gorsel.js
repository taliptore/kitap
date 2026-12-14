// Elektrik devresi çizimi: bağlantıları çözer, akımı hareketli noktalarla gösterir.
// Uçlar: P+ / P- pil, A1 / A2 ampul duyu, S1 / S2 anahtar. Kablo: ["P+", "A2"]
const NS = "http://www.w3.org/2000/svg";
const s = (ad, oz = {}, ...c) => {
  const e = document.createElementNS(NS, ad);
  for (const [k, v] of Object.entries(oz)) if (v != null) e.setAttribute(k, v);
  e.append(...c.filter(x => x != null));
  return e;
};

const UC = { "P+": [270, 235], "P-": [130, 235], A1: [150, 110], A2: [250, 110], S1: [340, 122], S2: [340, 190] };
const UC_ADI = {
  "P+": "pilin artı ucu", "P-": "pilin eksi ucu", A1: "duyun sol ucu", A2: "duyun sağ ucu",
  S1: "anahtarın üst ucu", S2: "anahtarın alt ucu"
};
const YOL = {
  "P+>A2": "M270 235H340V110H250", "P+>S2": "M270 235H340V190", "S1>A2": "M340 122V110H250",
  "A1>P-": "M150 110H60V235H130", "P+>P-": "M270 235V276H130V235", "A1>A2": "M150 110V142H250V110"
};

/** Devre çözümü: "yanik" | "acik" | "kisa". yol: akımın P+ ucundan P- ucuna geçtiği uçlar. */
export function coz({ kablolar, anahtarVar, anahtarKapali, kopuk }) {
  const saglam = kablolar.filter((_, i) => i !== kopuk);
  if (anahtarVar && anahtarKapali) saglam.push(["S1", "S2"]);
  const ara = kenarlar => {
    const gelen = { "P+": null }, sira = ["P+"];
    while (sira.length) {
      const u = sira.shift();
      if (u === "P-") { const y = []; for (let x = u; x; x = gelen[x]) y.unshift(x); return y; }
      for (const [a, b] of kenarlar) {
        const v = a === u ? b : b === u ? a : null;
        if (v && !(v in gelen)) { gelen[v] = u; sira.push(v); }
      }
    }
    return null;
  };
  // Ampule uğramadan pile dönen ya da ampulün iki ucunu birleştiren yol: kısa devre
  if (ara(saglam)) return { sonuc: "kisa", yol: null };
  const yol = ara([...saglam, ["A2", "A1"]]);
  return { sonuc: yol ? "yanik" : "acik", yol };
}

export function devreOlustur(ilk) {
  const d = { kablolar: [], anahtarVar: false, anahtarKapali: false, pil: 1, kopuk: -1, isaret: null, ...ilk };
  d.kablolar = d.kablolar.map(k => [...k]);
  let secili = null;
  const svg = s("svg", { viewBox: "20 14 360 272", class: "devre-ciz", role: d.etkilesim || d.parcaSec ? "group" : "img" });

  const yolBul = (a, b) => {
    if (d.anahtarVar && a + b === "P+A2") return { d: "M270 235H298V110H250", ters: false };
    if (d.anahtarVar && a + b === "A2P+") return { d: "M270 235H298V110H250", ters: true };
    if (YOL[`${a}>${b}`]) return { d: YOL[`${a}>${b}`], ters: false };
    if (YOL[`${b}>${a}`]) return { d: YOL[`${b}>${a}`], ters: true };
    const [x1, y1] = UC[a], [x2, y2] = UC[b];
    return { d: `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`, ters: false };
  };
  const akim = (yol, ters) => s("path", { d: yol, class: "akim" + (ters ? " ters" : "") });

  function dugme(g, etiket, id, islev) {
    g.setAttribute("role", "button"); g.setAttribute("tabindex", "0");
    g.setAttribute("aria-label", etiket); g.dataset.odak = id; g.classList.add("dokun");
    g.addEventListener("click", islev);
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); islev(); } });
    return g;
  }
  function ucSec(id) {
    if (!secili) secili = id;
    else if (secili === id) secili = null;
    else {
      const a = secili; secili = null;
      if (!d.kablolar.some(k => k.includes(a) && k.includes(id))) { d.kablolar.push([a, id]); ciz(); d.degisti?.(); return; }
    }
    ciz(); d.secimDegisti?.(secili && UC_ADI[secili]);
  }

  function ciz() {
    const odak = svg.contains(document.activeElement) ? document.activeElement.dataset.odak : null;
    const { sonuc, yol } = coz(d), yanik = sonuc === "yanik";
    svg.replaceChildren();
    svg.setAttribute("aria-label", d.aciklama || `Elektrik devresi. Ampul ${yanik ? "yanıyor" : "yanmıyor"}.`);
    const sec = (g, id, etiket) => d.parcaSec ? dugme(g, etiket, id, () => d.parcaSec(id)) : g;

    // Kablolar
    d.kablolar.forEach(([a, b], i) => {
      const y = yolBul(a, b);
      const g = s("g", {},
        s("path", { d: y.d, fill: "none", stroke: "transparent", "stroke-width": 26, "pointer-events": "stroke" }),
        s("path", { d: y.d, class: "kablo-cizgi" + (a === "P+" || b === "P+" ? " arti" : "") + (sonuc === "kisa" ? " kisa" : "") }));
      if (i === d.kopuk) g.append(
        s("rect", { x: 46, y: 158, width: 28, height: 26, class: "zemin" }),
        s("path", { d: "M60 158l-5 7M60 158l1 8M60 158l6 6M60 184l-5-7M60 184l1-8M60 184l6-6", class: "kopuk-tel" }));
      if (d.parcaSec) sec(g, "kablo" + i, `${i + 1}. kablo`);
      else if (d.etkilesim) dugme(g, `${UC_ADI[a]} ile ${UC_ADI[b]} arasındaki kablo, çıkarmak için dokun`, "k" + i,
        () => { d.kablolar.splice(i, 1); secili = null; ciz(); d.degisti?.(); });
      svg.append(g);
    });

    // Ampul ve duy
    const ampul = s("g", {},
      yanik ? s("circle", { cx: 200, cy: 56, r: d.pil === 2 ? 52 : 44, class: "isilti" }) : null,
      s("path", { d: "M186 88c0-10-16-16-16-34a30 30 0 0 1 60 0c0 18-16 24-16 34z", class: "cam" + (yanik ? " yanik" : "") }),
      s("path", { d: "M192 88V64l4-7 4 7 4-7 4 7v24", class: "flaman" + (yanik ? " yanik" : "") }),
      s("rect", { x: 184, y: 87, width: 32, height: 14, rx: 2, class: "metal" }),
      s("path", { d: "M184 92h32M184 97h32", class: "vida" }),
      s("rect", { x: 160, y: 100, width: 80, height: 20, rx: 5, class: "duy" }),
      s("path", { d: "M150 110h12M238 110h12", class: "baglanti" }),
      d.sade ? null : s("text", { x: 200, y: 136, class: "yazi" }, "Ampul ve duy"));
    svg.append(sec(ampul, "ampul", "Ampul"));

    // Pil (ikinci pil seçilirse uç uca iki pil)
    const pil = s("g", {}, s("path", { d: "M130 235h20M250 235h20", class: "baglanti" }));
    const en = d.pil === 2 ? 48 : 96;
    for (let i = 0; i < d.pil; i++) {
      const x = 150 + i * 50;
      pil.append(
        s("rect", { x, y: 216, width: en, height: 38, rx: 5, class: "pil-govde" }),
        s("path", { d: `M${x + en * 0.64} 216h${en * 0.36 - 5}a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5h-${en * 0.36 - 5}z`, class: "pil-arti" }),
        s("rect", { x: x + en, y: 227, width: 4, height: 16, rx: 1, class: "metal" }),
        s("text", { x: x + en * 0.3, y: 242, class: "kutup acik" }, "−"),
        s("text", { x: x + en * 0.82, y: 242, class: "kutup" }, "+"));
    }
    if (!d.sade) pil.append(s("text", { x: 200, y: 272, class: "yazi" }, d.pil === 2 ? "İki pil" : "Pil"));
    svg.append(sec(pil, "pil", "Pil"));

    // Anahtar
    if (d.anahtarVar) {
      const g = s("g", {},
        s("rect", { x: 306, y: 120, width: 72, height: 74, fill: "transparent" }),
        s("path", { d: "M340 122v8M340 190v-8", class: "baglanti" }),
        s("line", { x1: 340, y1: 182, x2: d.anahtarKapali ? 340 : 366, y2: d.anahtarKapali ? 130 : 138, class: "kol" }),
        s("circle", { cx: 340, cy: 130, r: 5, class: "metal" }), s("circle", { cx: 340, cy: 182, r: 5, class: "metal" }),
        d.sade ? null : s("text", { x: 326, y: 152, class: "yazi sag" }, "Anahtar"),
        d.sade ? null : s("text", { x: 326, y: 168, class: "yazi sag" }, d.anahtarKapali ? "kapalı" : "açık"));
      if (d.parcaSec) sec(g, "anahtar", "Anahtar");
      else if (d.anahtarDokun) dugme(g, `Anahtar ${d.anahtarKapali ? "kapalı" : "açık"}, değiştirmek için dokun`, "anahtar",
        () => { d.anahtarKapali = !d.anahtarKapali; ciz(); d.degisti?.(); });
      svg.append(g);
    }

    // Akım: pilin artı ucundan çıkıp ampulden geçerek eksi ucuna döner, pilin içinden tamamlanır
    if (yanik) {
      const g = s("g", { class: "akim-katman", "aria-hidden": "true" });
      for (let i = 0; i < yol.length - 1; i++) {
        const [a, b] = [yol[i], yol[i + 1]], cift = a + b;
        if (cift === "A2A1") g.append(akim("M250 110H214V92H208V64L204 57L200 64L196 57L192 64V92H186V110H150"));
        else if (cift === "A1A2") g.append(akim("M250 110H214V92H208V64L204 57L200 64L196 57L192 64V92H186V110H150", true));
        else if (cift === "S2S1") g.append(akim("M340 190V122"));
        else if (cift === "S1S2") g.append(akim("M340 122V190"));
        else { const y = yolBul(a, b); g.append(akim(y.d, y.ters)); }
      }
      g.append(akim("M130 235H270"));
      svg.append(g);
    }

    if (d.isaret) svg.append(s("ellipse", { cx: d.isaret[0], cy: d.isaret[1], rx: d.isaret[2], ry: d.isaret[3] ?? d.isaret[2], class: "isaret" }));

    // Bağlantı uçları
    for (const [id, [x, y]] of Object.entries(UC)) {
      if (id[0] === "S" && !d.anahtarVar) continue;
      const g = s("g", { class: "uc2" + (secili === id ? " secili" : "") });
      if (d.etkilesim) g.append(s("circle", { cx: x, cy: y, r: 27, fill: "transparent" }));
      g.append(s("circle", { cx: x, cy: y, r: d.etkilesim ? 10 : 6, class: "uc-nokta" }));
      if (d.etkilesim) dugme(g, `${UC_ADI[id]}${secili === id ? ", seçildi" : ""}`, id, () => ucSec(id));
      svg.append(g);
    }
    if (odak) svg.querySelector(`[data-odak="${odak}"]`)?.focus();
  }

  ciz();
  return { svg, d, ciz, coz: () => coz(d), ayarla: y => { Object.assign(d, y); secili = null; ciz(); } };
}
