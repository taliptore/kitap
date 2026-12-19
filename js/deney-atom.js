// Lise (9. Sınıf TYT Kimya) 3B AR Bohr Atom Modeli & Foton Uyarılma Labı
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";
import { kameraIzniOnayla } from "./gizlilik.js";
import { JiroskopAR } from "./jiroskop-ar.js";

const ELEMENTLER = ["", "H (Hidrojen)", "He (Helyum)", "Li (Lityum)", "Be (Berilyum)", "B (Bor)", "C (Karbon)", "N (Azot)", "O (Oksijen)"];
const GOREVLER = [
  "Helyum-4 (⁴₂He) oluştur: 2 proton, 2 nötron, 2 elektron",
  "Karbon-12 (¹²₆C) oluştur: 6 proton, 6 nötron, 6 elektron",
  "Lityum Katyonu (Li⁺) oluştur: 3 proton, 4 nötron, 2 elektron",
  "⚡ Foton Göndererek elektron uyarılma & ışımasını gözlemle"
];

export function baslat(kap, dersId) {
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:430px;background:radial-gradient(circle at 50% 25%,#312e81,#090e1c 78%)"
  });
  const atomRozet = el("div", { class: "el-rozet", style: "font-size:15px;padding:8px 14px;border-color:#818cf8" }, "⚛️ He (2p, 2n, 2e)");
  const katmanRozet = el("span", { class: "el-rozet", style: "border-color:#22d3ee" }, "K:2 L:0");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" }, atomRozet, el("div", { class: "el-butonlar" }, katmanRozet, cevirBtn, kapatBtn));
  sarmalayici.append(hud);

  let p = 1, n = 0, e = 1;
  let uyarilma = 0;
  const tamam = new Set();
  const liste = el("div", { class: "gorevler" });

  function listeyiCiz() {
    liste.innerHTML = "";
    GOREVLER.forEach((ad, i) => liste.append(el("div", { class: "gorev" + (tamam.has(i) ? " tamam" : "") }, el("span", { class: "t" }, tamam.has(i) ? "✅" : "⬜"), ad)));
  }
  function tamamla(i) {
    if (tamam.has(i)) return;
    tamam.add(i); listeyiCiz();
    if (tamam.size === GOREVLER.length) {
      oku("Tebrikler! Tüm Bohr atom ve foton görevlerini tamamladın!");
      tebrik(); ilerlemeYaz(dersId, "deney", true);
    }
  }

  const degis = (dp, dn, de) => {
    p = Math.max(1, Math.min(8, p + dp));
    n = Math.max(0, Math.min(10, n + dn));
    e = Math.max(0, Math.min(8, e + de));
    atomYenile();
  };

  const kameraBtn = el("button", { class: "dugme", style: "background:#4f46e5", onclick: () => kameraAc(true) }, "🖐️ AR Kamerada İncele");
  const fotonBtn = el("button", {
    class: "dugme",
    style: "background:#06b6d4",
    onclick: () => {
      uyarilma = 1.6;
      tamamla(3);
      oku("Foton soğuruldu! Elektron üst enerji katmanına sıçrayıp ışık yayarak geri dönüyor.");
    }
  }, "⚡ Foton Gönder (Uyarılma)");

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "⚛️ 3B AR Bohr Atom Modeli & Foton Labı (TYT)"),
    sarmalayici,
    el("div", { class: "dugmeler", style: "margin-top:10px;justify-content:center" },
      el("button", { class: "dugme kucuk", style: "background:#ef4444", onclick: () => degis(1, 0, 0) }, "+ p⁺"),
      el("button", { class: "dugme kucuk ikincil", onclick: () => degis(-1, 0, 0) }, "− p⁺"),
      el("button", { class: "dugme kucuk", style: "background:#64748b", onclick: () => degis(0, 1, 0) }, "+ n⁰"),
      el("button", { class: "dugme kucuk ikincil", onclick: () => degis(0, -1, 0) }, "− n⁰"),
      el("button", { class: "dugme kucuk", style: "background:#0891b2", onclick: () => degis(0, 0, 1) }, "+ e⁻"),
      el("button", { class: "dugme kucuk ikincil", onclick: () => degis(0, 0, -1) }, "− e⁻")
    ),
    el("div", { class: "dugmeler", style: "margin-top:8px" }, kameraBtn, fotonBtn),
    liste
  ));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.style.cssText = "position:relative;z-index:1;width:100%;height:100%;display:block";
  sarmalayici.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
  const bazPos = new THREE.Vector3(0, 0.35, 5.4), bazHedef = new THREE.Vector3(0, 0, 0);
  camera.position.copy(bazPos); camera.lookAt(bazHedef);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1e35, 1.6));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.0); gunes.position.set(3, 5, 4); scene.add(gunes);

  const cekirdekGrubu = new THREE.Group();
  const elektronGrubu = new THREE.Group();
  const halkaMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45, transparent: true, opacity: 0.6 });
  const kHalka = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.02, 10, 56), halkaMat);
  const lHalka = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.02, 10, 64), halkaMat);
  const fotonHalka = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.04, 12, 48), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0 }));
  scene.add(cekirdekGrubu, elektronGrubu, kHalka, lHalka, fotonHalka);

  const pGeo = new THREE.SphereGeometry(0.16, 16, 14);
  const eGeo = new THREE.SphereGeometry(0.1, 14, 14);
  const pMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.4, roughness: 0.25 });
  const nMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.25 });
  const eMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.0 });

  let elektronlar = [];

  function atomYenile() {
    while (cekirdekGrubu.children.length) cekirdekGrubu.remove(cekirdekGrubu.children[0]);
    while (elektronGrubu.children.length) elektronGrubu.remove(elektronGrubu.children[0]);
    elektronlar = [];

    const toplam = p + n;
    for (let i = 0; i < toplam; i++) {
      const m = new THREE.Mesh(pGeo, i < p ? pMat : nMat);
      const phi = Math.acos(1 - 2 * ((i + 0.5) / Math.max(toplam, 1)));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const rad = toplam === 1 ? 0 : 0.22 + (toplam > 6 ? 0.1 : 0);
      m.position.set(rad * Math.sin(phi) * Math.cos(theta), rad * Math.cos(phi), rad * Math.sin(phi) * Math.sin(theta));
      cekirdekGrubu.add(m);
    }

    const kSay = Math.min(2, e);
    const lSay = Math.max(0, e - 2);
    lHalka.visible = lSay > 0 || uyarilma > 0;

    for (let i = 0; i < kSay; i++) {
      const em = new THREE.Mesh(eGeo, eMat);
      elektronGrubu.add(em);
      elektronlar.push({ m: em, katman: 0, aci: (i / kSay) * Math.PI * 2, hiz: 1.8 });
    }
    for (let i = 0; i < lSay; i++) {
      const em = new THREE.Mesh(eGeo, eMat);
      elektronGrubu.add(em);
      elektronlar.push({ m: em, katman: 1, aci: (i / lSay) * Math.PI * 2, hiz: 1.15 });
    }

    const yuk = p - e;
    const yukStr = yuk === 0 ? "Nötr" : (yuk > 0 ? `+${yuk} Katyon` : `${yuk} Anyon`);
    atomRozet.textContent = `⚛️ ${ELEMENTLER[p]} · Z=${p} A=${p + n} · ${yukStr}`;
    katmanRozet.textContent = `K:${kSay} L:${lSay}`;

    if (p === 2 && n === 2 && e === 2) tamamla(0);
    if (p === 6 && n === 6 && e === 6) tamamla(1);
    if (p === 3 && n === 4 && e === 2) tamamla(2);
  }

  function boyutla() {
    const w = sarmalayici.clientWidth || 360, h = sarmalayici.clientHeight || 430;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.z = w < h ? 6.6 : 5.4; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla); ro.observe(sarmalayici); boyutla();

  let kameraAkis = null, kameraVideo = null, kameraYonu = "environment";
  const jiro = new JiroskopAR();
  function kameraCevir() { kameraYonu = kameraYonu === "environment" ? "user" : "environment"; jiro.onKameraAyarla(kameraYonu === "user"); if (kameraAkis) kameraAc(false); }
  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    jiro.kapat(); sarmalayici.classList.remove("tam-ekran"); document.body.style.overflow = "";
    kameraBtn.textContent = "🖐️ AR Kamerada İncele"; setTimeout(boyutla, 60);
  }
  async function kameraAc(tam = true) {
    if (!(await kameraIzniOnayla())) return;
    if (!navigator.mediaDevices?.getUserMedia) return alert("Kamera desteklenmiyor.");
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    try {
      kameraAkis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: kameraYonu } }, audio: false });
      const aynali = kameraYonu === "user";
      kameraVideo = el("video", { autoplay: "", playsinline: "", muted: "", style: `position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;border-radius:inherit;${aynali ? "transform:scaleX(-1);" : ""}` });
      kameraVideo.srcObject = kameraAkis; jiro.baslat(aynali);
      if (tam) sarmalayici.classList.add("tam-ekran"); document.body.style.overflow = "hidden";
      sarmalayici.prepend(kameraVideo); await kameraVideo.play().catch(() => {});
      kameraBtn.textContent = "✖ Kamerayı kapat"; setTimeout(boyutla, 60);
    } catch (e) { kameraKapat(); alert("Kamera açılamadı: " + e.message); }
  }

  let calisiyor = true, raf = null;
  const clock = new THREE.Clock();
  function dongu() {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (jiro.aktif) { bazPos.z = camera.position.z; jiro.uygulaKamera(camera, bazPos, bazHedef, dt); }
    cekirdekGrubu.rotation.y += dt * 0.6;
    if (uyarilma > 0) {
      uyarilma = Math.max(0, uyarilma - dt);
      lHalka.visible = true;
      fotonHalka.material.opacity = Math.min(1, uyarilma * 0.85);
      fotonHalka.scale.setScalar(1 + (1.6 - uyarilma) * 1.15);
    } else {
      fotonHalka.material.opacity = 0;
    }
    for (const elObj of elektronlar) {
      elObj.aci += dt * elObj.hiz;
      const bonusR = (uyarilma > 0.6 && elObj.katman === 0) ? 0.55 : 0;
      const r = (elObj.katman === 0 ? 0.95 : 1.62) + bonusR;
      elObj.m.position.set(Math.cos(elObj.aci) * r, Math.sin(elObj.aci) * r, 0);
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  listeyiCiz();
  atomYenile();
  raf = requestAnimationFrame(dongu);
  return () => { calisiyor = false; if (raf) cancelAnimationFrame(raf); ro.disconnect(); kameraKapat(); renderer.dispose(); };
}
