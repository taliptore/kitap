// Lise (11. Sınıf AYT Biyoloji) 3B Atan İnsan Kalbi & Kan Dolaşımı AR Labı
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";
import { JiroskopAR } from "./jiroskop-ar.js";
import { kameraIzniOnayla } from "./gizlilik.js";

const GOREVLER = [
  "Dinlenme nabzını (60 BPM) gözlemle",
  "Yürüyüş moduna (110 BPM) geç",
  "Koşu/Egzersiz moduna (155 BPM) çık",
  "🔊 Kalp sesini (güm-güm) açıp dinle"
];

function kalpSesi() {
  let ctx = null;
  const ac = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume().catch(() => {}); } catch {} return ctx; };
  const vurus = (frek, sure, vol, gec = 0) => {
    const c = ac(); if (!c) return;
    const t = c.currentTime + gec;
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(frek, t); o.frequency.exponentialRampToValueAtTime(38, t + sure);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + sure);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + sure + 0.02);
  };
  return {
    lubDub() { vurus(82, 0.14, 0.24, 0); vurus(64, 0.16, 0.18, 0.16); }
  };
}

export function baslat(kap, dersId) {
  const ses = kalpSesi();
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:430px;background:radial-gradient(circle at 50% 25%,#4c0519,#090d16 78%)"
  });
  const bpmRozet = el("div", { class: "el-rozet", style: "font-size:15px;padding:8px 14px;border-color:#fb7185" }, "❤️ 60 BPM · Dinlenme");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" }, bpmRozet, el("div", { class: "el-butonlar" }, cevirBtn, kapatBtn));
  sarmalayici.append(hud);

  let bpm = 60, sesAcik = false;
  const tamam = new Set([0]);
  const liste = el("div", { class: "gorevler" });
  function listeyiCiz() {
    liste.innerHTML = "";
    GOREVLER.forEach((ad, i) => liste.append(el("div", { class: "gorev" + (tamam.has(i) ? " tamam" : "") }, el("span", { class: "t" }, tamam.has(i) ? "✅" : "⬜"), ad)));
  }
  function tamamla(i) {
    if (tamam.has(i)) return;
    tamam.add(i); listeyiCiz();
    if (tamam.size === GOREVLER.length) {
      oku("Tebrikler! Kalp atışı ve kan dolaşımı görevlerini tamamladın!");
      tebrik(); ilerlemeYaz(dersId, "deney", true);
    }
  }

  function bpmSec(yeni, etiket, idx) {
    bpm = yeni;
    bpmRozet.textContent = `❤️ ${bpm} BPM · ${etiket}`;
    tamamla(idx);
  }

  const sesBtn = el("button", {
    class: "dugme ikincil kucuk",
    onclick: () => {
      sesAcik = !sesAcik;
      sesBtn.textContent = sesAcik ? "🔊 Ses: Açık (Güm-Güm)" : "🔇 Kalp Sesini Aç";
      if (sesAcik) { ses.lubDub(); tamamla(3); }
    }
  }, "🔇 Kalp Sesini Aç");
  const kameraBtn = el("button", { class: "dugme", style: "background:#e11d48", onclick: () => kameraAc(true) }, "🖐️ AR Kamerada İncele");

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🫀 3B Atan İnsan Kalbi & Kan Dolaşımı (AYT)"),
    el("p", { class: "soluk", style: "margin:4px 0 8px" }, "Mavi küreler oksijence fakir kanı (sağ kalp), kırmızı küreler oksijence zengin kanı (sol kalp ve aort) temsil eder."),
    sarmalayici,
    el("div", { class: "dugmeler", style: "margin-top:10px" },
      el("button", { class: "dugme kucuk", style: "background:#0ea5e9", onclick: () => bpmSec(60, "Dinlenme", 0) }, "60 BPM Dinlenme"),
      el("button", { class: "dugme kucuk", style: "background:#f59e0b", onclick: () => bpmSec(110, "Yürüyüş", 1) }, "110 BPM Yürüyüş"),
      el("button", { class: "dugme kucuk", style: "background:#ef4444", onclick: () => bpmSec(155, "Koşu", 2) }, "155 BPM Koşu"),
      sesBtn,
      kameraBtn
    ),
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
  const bazPos = new THREE.Vector3(0, 0.15, 5.1), bazHedef = new THREE.Vector3(0, 0.05, 0);
  camera.position.copy(bazPos); camera.lookAt(bazHedef);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a1019, 1.55));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.2); gunes.position.set(3, 5, 4); scene.add(gunes);

  // 3B Anatomik Kalp Grubu
  const kalp = new THREE.Group();
  scene.add(kalp);
  const kMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x881337, emissiveIntensity: 0.25, roughness: 0.3 });
  const mMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1d4ed8, emissiveIntensity: 0.2, roughness: 0.32 });

  const sagKulak = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 20), mMat); sagKulak.position.set(-0.56, 0.52, 0.05);
  const solKulak = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 20), kMat); solKulak.position.set(0.56, 0.52, 0.05);
  const karincik = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.65, 28), kMat); karincik.rotation.x = Math.PI; karincik.position.set(0, -0.35, 0);
  const aort = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.16, 14, 28, Math.PI * 1.15), kMat); aort.position.set(0.1, 0.96, -0.05);
  const anaVena = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.85, 16), mMat); anaVena.position.set(-0.62, 1.15, -0.08);
  kalp.add(sagKulak, solKulak, karincik, aort, anaVena);

  // Kan dolaşımı parçacıkları (mavi: toplardamar, kırmızı: atardamar)
  const hucreler = [];
  const hGeo = new THREE.SphereGeometry(0.085, 12, 12);
  for (let i = 0; i < 12; i++) {
    const kirmiziMi = i >= 6;
    const m = new THREE.Mesh(hGeo, new THREE.MeshBasicMaterial({ color: kirmiziMi ? 0xfb7185 : 0x60a5fa }));
    scene.add(m);
    hucreler.push({ m, faz: (i % 6) / 6, kirmiziMi });
  }

  function boyutla() {
    const w = sarmalayici.clientWidth || 360, h = sarmalayici.clientHeight || 430;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.z = w < h ? 6.2 : 5.1; camera.updateProjectionMatrix();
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
    if (tam && !(await kameraIzniOnayla())) return;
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

  let calisiyor = true, raf = null, sonAtisFaz = 0, aci = 0;
  const clock = new THREE.Clock();
  function dongu() {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (jiro.aktif) { bazPos.z = camera.position.z; jiro.uygulaKamera(camera, bazPos, bazHedef, dt); }

    aci += dt * (bpm / 60);
    const faz = aci % 1;
    if (faz < sonAtisFaz && sesAcik) ses.lubDub();
    sonAtisFaz = faz;

    // Gerçekçi lub-dub kasılma dalgası
    const p1 = Math.exp(-Math.pow((faz - 0.14) / 0.055, 2)) * 0.14;
    const p2 = Math.exp(-Math.pow((faz - 0.34) / 0.05, 2)) * 0.09;
    kalp.scale.setScalar(1 + p1 + p2);
    kalp.rotation.y += dt * 0.35;

    // Kan hücresi yörüngeleri
    for (const h of hucreler) {
      h.faz = (h.faz + dt * (bpm / 210)) % 1;
      const a = h.faz * Math.PI * 2;
      if (h.kirmiziMi) {
        h.m.position.set(0.85 + Math.cos(a) * 0.72, Math.sin(a) * 1.15, Math.sin(a * 0.5) * 0.45);
      } else {
        h.m.position.set(-0.85 - Math.cos(a) * 0.72, Math.sin(a) * 1.15, -Math.sin(a * 0.5) * 0.45);
      }
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  listeyiCiz();
  raf = requestAnimationFrame(dongu);
  return () => { calisiyor = false; if (raf) cancelAnimationFrame(raf); ro.disconnect(); kameraKapat(); renderer.dispose(); };
}
