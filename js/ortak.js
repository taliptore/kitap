// Küçük yardımcılar: ilerleme kaydı, sesli okuma, öğe oluşturma.
import { etkinlikKaydet } from "./oyunlastirma.js";

const ANAHTAR = "kk_ilerleme";

export function ilerlemeOku() {
  if (typeof localStorage === "undefined") return {};
  try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch { return {}; }
}
export function ilerlemeYaz(dersId, alan, deger) {
  const t = ilerlemeOku();
  t[dersId] = t[dersId] || {};
  if (alan === "test") deger = Math.max(deger, t[dersId].test || 0);
  t[dersId][alan] = deger;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(ANAHTAR, JSON.stringify(t));
  }
  etkinlikKaydet(dersId, t);
  if (typeof document !== "undefined") {
    document.dispatchEvent(new CustomEvent("ilerleme"));
  }
}

let turkceSes = null;
function sesBul() {
  const sesler = speechSynthesis.getVoices();
  turkceSes = sesler.find(s => s.lang && s.lang.toLowerCase().startsWith("tr")) || null;
}
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  sesBul();
  speechSynthesis.onvoiceschanged = sesBul;
}
export function oku(metin) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(metin);
  u.lang = "tr-TR";
  if (turkceSes) u.voice = turkceSes;
  u.rate = 0.92;
  speechSynthesis.speak(u);
}

export function okuDil(metin, dil = "en-US", hiz = 0.88) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const sesler = speechSynthesis.getVoices();
  const onEk = dil.toLowerCase().slice(0, 2);
  const ses = sesler.find(s => s.lang && s.lang.toLowerCase().startsWith(onEk)) || null;
  const u = new SpeechSynthesisUtterance(metin);
  u.lang = dil;
  if (ses) u.voice = ses;
  u.rate = hiz;
  speechSynthesis.speak(u);
}

export function el(etiket, ozellik = {}, ...cocuklar) {
  const e = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellik)) {
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "html") e.innerHTML = v;
    else e.setAttribute(k, v);
  }
  for (const c of cocuklar.flat()) if (c != null) e.append(c);
  return e;
}

export function tebrik(kap) {
  const s = ["🎉", "⭐", "🌟", "✨", "🎈"];
  for (let i = 0; i < 18; i++) {
    const p = el("span", { class: "konfeti" }, s[i % s.length]);
    p.style.cssText = `position:fixed;left:${Math.random() * 100}vw;top:-40px;font-size:${22 + Math.random() * 18}px;z-index:60;transition:transform ${1.4 + Math.random()}s ease-in, opacity 2s;pointer-events:none`;
    document.body.append(p);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      p.style.transform = `translateY(${window.innerHeight + 80}px) rotate(${Math.random() * 360}deg)`;
      p.style.opacity = "0.2";
    }));
    setTimeout(() => p.remove(), 2600);
  }
}
