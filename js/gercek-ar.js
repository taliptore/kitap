// "Odana Yerleştir": Gerçek yüzey algılamalı AR (Android WebXR / Scene Viewer, iOS AR Quick Look)
// Google <model-viewer> bileşeni isteğe bağlı olarak yüklenir. GLB'si olmayan dersler için
// prosedürel 3B model tarayıcıda GLTFExporter ile anında GLB'ye dönüştürülür.
import * as THREE from "three";
import { el } from "./ortak.js";

const MV_URL = "https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js";
let mvYukleme = null;

function modelViewerYukle() {
  if (customElements.get("model-viewer")) return Promise.resolve();
  if (!mvYukleme) mvYukleme = import(MV_URL).catch((e) => { mvYukleme = null; throw e; });
  return mvYukleme;
}

/** Ders için AR'da kullanılacak GLB kaynağını belirler. */
export function arKaynagiSec(ders) {
  if (!ders) return null;
  if (ders.arGlb) return { tur: "dosya", yol: ders.arGlb };
  if (ders.karakterGlb) return { tur: "dosya", yol: ders.karakterGlb };
  if (ders.glb) return { tur: "dosya", yol: ders.glb };
  if (ders.model) return { tur: "prosedurel", model: ders.model };
  return null;
}

async function prosedurelGlb(modelAdi) {
  const [{ MODELLER }, { GLTFExporter }] = await Promise.all([
    import("./modeller.js" + new URL(import.meta.url).search),
    import("three/addons/exporters/GLTFExporter.js")
  ]);
  const fabrika = MODELLER[modelAdi];
  if (!fabrika) throw new Error("Model bulunamadı: " + modelAdi);
  const m = fabrika();

  const govde = new THREE.Group();
  for (const id of m.sira) {
    const nesne = m.nesneler[id];
    if (!nesne) continue;
    if (m.toplu?.[id]) nesne.position.copy(m.toplu[id]);
    if (m.don?.toplu?.[id]) nesne.rotation.copy(m.don.toplu[id]);
    govde.add(nesne);
  }
  const kok = new THREE.Group();
  kok.add(govde);
  kok.updateMatrixWorld(true);
  // Gerçek dünyada masaya/zemine uygun boyut: en uzun kenar ~60 cm (AR'da parmakla büyütülebilir)
  const ham = new THREE.Vector3();
  new THREE.Box3().setFromObject(kok).getSize(ham);
  govde.scale.setScalar(0.6 / Math.max(ham.x, ham.y, ham.z, 0.01));
  kok.updateMatrixWorld(true);
  const kutu = new THREE.Box3().setFromObject(kok);
  const merkez = new THREE.Vector3();
  kutu.getCenter(merkez);
  govde.position.set(-merkez.x, -kutu.min.y, -merkez.z); // tabanı zemine otursun
  kok.updateMatrixWorld(true);

  const veri = await new GLTFExporter().parseAsync(kok, { binary: true, onlyVisible: true });
  return URL.createObjectURL(new Blob([veri], { type: "model/gltf-binary" }));
}

/** Tam ekran 3B / AR penceresini açar. */
export async function odanaYerlestirAc(ders) {
  const kaynak = arKaynagiSec(ders);
  if (!kaynak) return alert("Bu ders için 3B model bulunamadı.");

  const eski = document.getElementById("kk-gercek-ar");
  if (eski) eski.remove();

  const durum = el("div", {
    style: "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#fff;font-weight:800;font-size:16px;text-align:center;z-index:2"
  }, "⏳ 3B model hazırlanıyor…");
  const bilgi = el("div", {
    style: "position:absolute;left:12px;right:12px;bottom:86px;z-index:3;color:#e2e8f0;font-size:13px;text-align:center;line-height:1.45;text-shadow:0 1px 3px #000"
  }, "Parmağınla döndür, iki parmakla büyüt. AR'da telefonu yavaşça zemine doğrult.");
  let blobUrl = null;
  const kapat = () => {
    perde.remove();
    document.body.style.overflow = "";
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  };
  const kapatBtn = el("button", {
    style: "position:absolute;top:12px;right:12px;z-index:4;border:0;border-radius:999px;padding:10px 16px;font-weight:800;background:#ef4444;color:#fff;cursor:pointer",
    onclick: kapat
  }, "✖ Kapat");
  const baslik = el("div", {
    style: "position:absolute;top:14px;left:14px;right:110px;z-index:4;color:#fff;font-weight:800;font-size:16px;text-shadow:0 1px 3px #000"
  }, `${ders.simge || "🧊"} ${ders.baslik}`);

  const perde = el("div", {
    id: "kk-gercek-ar",
    style: "position:fixed;inset:0;z-index:150;background:radial-gradient(circle at 50% 30%,#1e3a5f,#020617 80%)"
  }, baslik, kapatBtn, durum, bilgi);
  document.body.append(perde);
  document.body.style.overflow = "hidden";

  try {
    await modelViewerYukle();
    const src = kaynak.tur === "dosya"
      ? kaynak.yol + new URL(import.meta.url).search
      : (blobUrl = await prosedurelGlb(kaynak.model));
    if (!perde.isConnected) { if (blobUrl) URL.revokeObjectURL(blobUrl); return; }

    const mv = document.createElement("model-viewer");
    mv.setAttribute("src", src);
    mv.setAttribute("alt", ders.baslik);
    mv.setAttribute("ar", "");
    // Blob adresi Scene Viewer uygulamasına aktarılamaz; prosedürel modelde WebXR + Quick Look kullanılır
    mv.setAttribute("ar-modes", kaynak.tur === "dosya" ? "webxr scene-viewer quick-look" : "webxr quick-look");
    mv.setAttribute("ar-placement", "floor");
    mv.setAttribute("ar-scale", "auto");
    mv.setAttribute("camera-controls", "");
    mv.setAttribute("touch-action", "pan-y");
    mv.setAttribute("auto-rotate", "");
    mv.setAttribute("autoplay", "");
    mv.setAttribute("shadow-intensity", "1");
    mv.setAttribute("environment-image", "neutral");
    mv.setAttribute("exposure", "1.05");
    mv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;background:transparent;--poster-color:transparent";

    const arBtn = el("button", {
      slot: "ar-button",
      style: "position:absolute;left:50%;bottom:24px;transform:translateX(-50%);border:0;border-radius:999px;padding:14px 24px;font-size:17px;font-weight:900;background:#16a34a;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.4);cursor:pointer;white-space:nowrap"
    }, "🏠 Odana Yerleştir (AR)");
    mv.append(arBtn);

    mv.addEventListener("load", () => {
      durum.remove();
      if (!mv.canActivateAR) {
        bilgi.textContent = "💻 Bu cihazda gerçek AR desteklenmiyor. Modeli döndürüp büyüterek inceleyebilirsin. (AR için ARCore destekli Android veya iPhone/iPad kullan.)";
      }
    });
    mv.addEventListener("ar-status", (e) => {
      if (e.detail?.status === "failed") {
        bilgi.textContent = "⚠️ Zemin bulunamadı ya da AR başlatılamadı. Işıklı ve desenli bir zemine doğrultup tekrar dene.";
      } else if (e.detail?.status === "session-started") {
        bilgi.textContent = "📱 Telefonu yavaşça sağa sola gezdir; zemin bulununca model yerleşir.";
      }
    });
    mv.addEventListener("error", () => {
      durum.textContent = "⚠️ Model yüklenemedi. İnternet bağlantını kontrol et.";
    });
    perde.prepend(mv);
  } catch (e) {
    durum.textContent = "⚠️ 3B görüntüleyici yüklenemedi: " + (e?.message || e);
  }
}
