import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

export function baslat(kap, dersId, ders) {
  const sorular = ders.test;
  let i = 0, dogruSay = 0;
  const kart = el("div", { class: "kart" });
  kap.append(kart);
  goster();

  function goster() {
    kart.innerHTML = "";
    const s = sorular[i];
    let cevaplandi = false;
    const ileri = el("button", { class: "dugme gizli", style: "margin-top:4px", onclick: () => { i++; i < sorular.length ? goster() : bitir(); } },
      i + 1 < sorular.length ? "Sonraki soru →" : "Sonucu gör");
    const aciklama = el("div", { class: "oyun-mesaj" });
    kart.append(
      el("div", { class: "ilerleme" }, el("i", { style: `width:${(i / sorular.length) * 100}%` })),
      el("div", { class: "soluk" }, `Soru ${i + 1} / ${sorular.length}`),
      el("div", { class: "soru" }, s.soru, " ", el("button", { class: "dugme kucuk ikincil", onclick: () => oku(s.soru + " " + s.secenekler.join(", ")) }, "🔊")),
      ...s.secenekler.map((m, k) => el("button", {
        class: "secenek",
        onclick: e => {
          if (cevaplandi) return;
          cevaplandi = true;
          const butonlar = kart.querySelectorAll(".secenek");
          butonlar[s.dogru].classList.add("dogru");
          if (k === s.dogru) { dogruSay++; aciklama.textContent = "✅ Doğru!"; oku("Doğru!"); }
          else { e.currentTarget.classList.add("yanlis"); aciklama.textContent = `Doğru cevap: ${s.secenekler[s.dogru]}`; oku("Doğru cevap: " + s.secenekler[s.dogru]); }
          ileri.classList.remove("gizli");
        }
      }, `${"ABC"[k]}) ${m}`)),
      aciklama, ileri);
  }

  function bitir() {
    const oran = dogruSay / sorular.length;
    const yildiz = oran === 1 ? 3 : oran >= 0.6 ? 2 : oran > 0 ? 1 : 0;
    if (yildiz) ilerlemeYaz(dersId, "test", yildiz);
    if (yildiz === 3) tebrik();
    const soz = ["Haydi videoyu bir daha izleyip tekrar deneyelim!", "İyi başlangıç! Biraz daha çalışalım.", "Çok iyi! Neredeyse hepsi doğru.", "Mükemmel! Hepsini bildin!"][yildiz];
    oku(`${sorular.length} sorudan ${dogruSay} doğru. ${soz}`);
    kart.innerHTML = "";
    kart.append(
      el("h2", {}, "Sonuç"),
      el("div", { class: "yildizlar" }, "⭐".repeat(yildiz) + "☆".repeat(3 - yildiz)),
      el("p", { style: "text-align:center;font-size:22px;font-weight:800" }, `${sorular.length} sorudan ${dogruSay} doğru`),
      el("p", { style: "text-align:center" }, soz),
      el("div", { class: "dugmeler", style: "justify-content:center" },
        el("button", { class: "dugme", onclick: () => { i = 0; dogruSay = 0; goster(); } }, "🔁 Tekrar çöz")));
  }
}
