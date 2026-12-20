// Beden Eğitimi: Salon Ortasında AR Spor Koçu Robo-Dost ile Birlikte Spor!
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";
import { kameraIzniOnayla } from "./gizlilik.js";
import { coverKoordinat } from "./el-takibi.js";
import { JiroskopAR } from "./jiroskop-ar.js";
import { pozKalibrasyonKontrol, kalibrasyonRozetiOlustur } from "./saglik-kalibrasyon.js";
import {
  SporHareketSayaci,
  pozTakipciOlustur,
  vucutIskeletCiz
} from "./ayak-takibi.js";

const EGZERSIZLER = [
  { id: "kol_kaldir", ad: "🙌 Kolları Yukarı Kaldır", hedef: 4, anim: "Wave", komut: "Şimdi kollarını yukarı kaldır! Dört kez!" },
  { id: "comel", ad: "🏋️ Çömel-Kalk (Squat)", hedef: 4, anim: "Sitting", komut: "Harika! Şimdi çömel ve kalk! Dört tekrar!" },
  { id: "zipla", ad: "⭐ Zıpla!", hedef: 4, anim: "Jump", komut: "Süpersin! Şimdi yukarı zıpla! Dört kez!" },
  { id: "kosu", ad: "🏃 Yerinde Hızlı Koşu", hedef: 6, anim: "Running", komut: "Son set! Yerinde hızlı koş! Altı adım!" }
];

const SAY = ["", "Bir!", "İki!", "Üç!", "Dört!", "Beş!", "Altı!"];

function sesEfekt() {
  let ctx = null;
  const ac = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume().catch(() => {}); } catch {} return ctx; };
  const cal = (f, d = 0.14, tip = "triangle", v = 0.15, gec = 0) => {
    const c = ac(); if (!c) return;
    const t = c.currentTime + gec;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tip; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
  };
  return {
    tekrar(n) { cal(420 + n * 65, 0.12, "triangle", 0.15); },
    setBitti() { cal(523, 0.12); cal(659, 0.12, "triangle", 0.15, 0.09); cal(784, 0.22, "triangle", 0.16, 0.18); },
    final() { [523, 659, 784, 1046, 1318].forEach((f, i) => cal(f, 0.25, "triangle", 0.15, i * 0.1)); }
  };
}

export async function baslat(kap, dersId) {
  const ses = sesEfekt();
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:460px;background:radial-gradient(circle at 50% 25%,#9f1239,#0f172a 75%)"
  });
  const pozCanvas = el("canvas", { class: "el-iskelet gizli" });
  const hareketRozet = el("div", { class: "el-rozet", style: "font-size:15px;padding:8px 14px;border-color:#fb7185" }, "🤸 Hazırlanıyor…");
  const tekrarRozet = el("span", { class: "el-rozet", style: "border-color:#facc15" }, "0 / 4");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" }, hareketRozet, el("div", { class: "el-butonlar" }, tekrarRozet, cevirBtn, kapatBtn));
  const ipucu = el("div", { class: "sahne-ipucu", style: "font-size:14px;font-weight:700" },
    "🤸 Kamerayı açıp Robo-Dost ile aynı hareketi yap!");
  const manuelBtn = el("button", {
    class: "dugme",
    style: "position:absolute;bottom:52px;left:50%;transform:translateX(-50%);z-index:5;background:#e11d48;font-size:16px;padding:11px 22px",
    onclick: () => (bitti ? antrenmanBaslat() : tekrarKaydet())
  }, "👆 Tekrar Say (+1)");

  sarmalayici.append(pozCanvas, hud, manuelBtn, ipucu);
  const kalibRozet = kalibrasyonRozetiOlustur(sarmalayici);

  const kameraBtn = el("button", { class: "dugme", style: "background:#e11d48", onclick: () => kameraAc(true) }, "🤸 Kamerayla Robo-Dost ile Spor Yap!");
  const resetBtn = el("button", { class: "dugme ikincil", onclick: () => antrenmanBaslat() }, "🔁 Baştan Başla");
  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🤸 AR Spor Koçu: Robo-Dost ile Spor!"),
    el("p", { class: "soluk", style: "margin:4px 0 10px" },
      "Telefonu karşıya koyup biraz geri çekil! Robo-Dost seninle birlikte kol kaldırıyor, çömelip kalkıyor, zıplıyor ve koşuyor. Yapay zekâ tekrarlarını canlı sayar!"),
    sarmalayici,
    el("div", { class: "dugmeler", style: "margin-top:12px" }, kameraBtn, resetBtn)
  ));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.style.cssText = "position:relative;z-index:1;width:100%;height:100%;display:block";
  sarmalayici.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
  camera.position.set(0, 0.45, 5.2);
  camera.lookAt(0, 0.05, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x223344, 1.6));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.2); gunes.position.set(3, 5, 4); scene.add(gunes);

  // Koç Robo-Dost (salonun sağ/orta kenarında net görünür!)
  let mixer = null, aksiyon = new Map(), aktifAks = null;
  const kocGrubu = new THREE.Group();
  kocGrubu.position.set(0, -1.1, 0);
  scene.add(kocGrubu);

  function kocAnim(ad, loop = true) {
    if (!mixer || !aksiyon.has(ad)) return;
    const next = aksiyon.get(ad);
    next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    next.clampWhenFinished = !loop;
    next.reset().fadeIn(0.2).play();
    if (aktifAks && aktifAks !== next) aktifAks.fadeOut(0.2);
    aktifAks = next;
  }

  try {
    const gltf = await new GLTFLoader().loadAsync("modeller/RobotExpressive.glb" + new URL(import.meta.url).search);
    const km = gltf.scene;
    const box = new THREE.Box3().setFromObject(km); const sz = new THREE.Vector3(); box.getSize(sz);
    km.scale.multiplyScalar(2.15 / Math.max(sz.y, 0.01));
    km.updateMatrixWorld(true);
    const sb = new THREE.Box3().setFromObject(km); const c = new THREE.Vector3(); sb.getCenter(c);
    km.position.set(-c.x, -sb.min.y, -c.z);
    kocGrubu.add(km);
    mixer = new THREE.AnimationMixer(km);
    for (const cl of gltf.animations) aksiyon.set(cl.name, mixer.clipAction(cl));
    kocAnim("Idle", true);
  } catch {}

  const parc = [];
  const pGeo = new THREE.OctahedronGeometry(0.09, 0);
  function yildizPatlat(adet = 18) {
    const palet = [0xfacc15, 0xfb7185, 0x38bdf8, 0x34d399, 0xffffff];
    for (let i = 0; i < adet; i++) {
      const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: palet[i % palet.length], transparent: true, opacity: 1 }));
      m.position.set(kocGrubu.position.x, 0.3, 0.2);
      const a = (Math.PI * 2 * i) / adet;
      scene.add(m);
      parc.push({ m, v: new THREE.Vector3(Math.cos(a) * 2.6, 1.8 + Math.random() * 2.0, Math.sin(a) * 1.1), life: 0.9 });
    }
  }

  let setIdx = 0, tekrar = 0, gecis = false, bitti = false;
  let calisiyor = true, raf = null;
  const sayac = new SporHareketSayaci();

  function setYukle(i) {
    setIdx = i; tekrar = 0; gecis = false; bitti = false;
    sayac.sifirla();
    const ex = EGZERSIZLER[setIdx];
    hareketRozet.textContent = `${setIdx + 1}/4 · ${ex.ad}`;
    tekrarRozet.textContent = `0 / ${ex.hedef}`;
    manuelBtn.textContent = "👆 Tekrar Say (+1)";
    kocAnim(ex.anim, true);
    oku(ex.komut);
  }

  function antrenmanBaslat() {
    setYukle(0);
  }

  function tekrarKaydet() {
    if (gecis || bitti) return;
    const ex = EGZERSIZLER[setIdx];
    tekrar += 1;
    tekrarRozet.textContent = `${tekrar} / ${ex.hedef}`;
    ses.tekrar(tekrar);
    yildizPatlat(10);
    oku(SAY[tekrar] || String(tekrar));

    if (tekrar >= ex.hedef) {
      gecis = true;
      ses.setBitti();
      kocAnim("Dance", true);
      if (setIdx + 1 < EGZERSIZLER.length) {
        hareketRozet.textContent = `✅ Harika! Sıradaki hareket geliyor…`;
        setTimeout(() => setYukle(setIdx + 1), 1700);
      } else {
        bitti = true;
        ses.final();
        yildizPatlat(30);
        hareketRozet.textContent = "🏆 ANTRENMAN TAMAMLANDI! Şampiyon!";
        manuelBtn.textContent = "🔁 Tekrar Spor Yap";
        oku("Tebrikler şampiyon! Tüm spor setlerini tamamladın. Bir bardak su içmeyi unutma!");
        tebrik();
        ilerlemeYaz(dersId, "deney", true);
      }
    }
  }

  const pozCtx = pozCanvas.getContext("2d");
  function boyutla() {
    const w = sarmalayici.clientWidth || 360, h = sarmalayici.clientHeight || 460;
    renderer.setSize(w, h, false);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    pozCanvas.width = Math.floor(w * dpr); pozCanvas.height = Math.floor(h * dpr);
    pozCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera.aspect = w / h; camera.position.z = w < h ? 6.0 : 5.2; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla); ro.observe(sarmalayici); boyutla();

  let kameraAkis = null, kameraVideo = null, kameraYonu = "user";
  let pozTakipci = null, pozModu = false, sonPozMs = 0, sonVideoT = -1;
  const jiro = new JiroskopAR();
  const bazKamPos = new THREE.Vector3(0, 0.45, 5.2);
  const bazKamHedef = new THREE.Vector3(0, 0.05, 0);

  function kameraCevir() { kameraYonu = kameraYonu === "user" ? "environment" : "user"; jiro.onKameraAyarla(kameraYonu === "user"); if (kameraAkis) kameraAc(false); }
  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    jiro.kapat();
    pozModu = false; pozCanvas.classList.add("gizli");
    kalibRozet.gizle();
    kocGrubu.position.x = 0;
    sarmalayici.classList.remove("tam-ekran"); document.body.style.overflow = "";
    kameraBtn.textContent = "🤸 Kamerayla Robo-Dost ile Spor Yap!"; setTimeout(boyutla, 60);
  }
  async function kameraAc(tam = true) {
    if (!(await kameraIzniOnayla())) return;
    if (!navigator.mediaDevices?.getUserMedia) return alert("Kamera desteklenmiyor. '+1' düğmesiyle devam edebilirsin!");
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    kameraBtn.disabled = true;
    try {
      kameraAkis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: kameraYonu }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      const aynali = kameraYonu === "user";
      kameraVideo = el("video", { autoplay: "", playsinline: "", muted: "", style: `position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;border-radius:inherit;${aynali ? "transform:scaleX(-1);" : ""}` });
      kameraVideo.srcObject = kameraAkis;
      jiro.baslat(aynali);
      if (tam) sarmalayici.classList.add("tam-ekran");
      document.body.style.overflow = "hidden"; sarmalayici.prepend(kameraVideo);
      await kameraVideo.play().catch(() => {});
      pozCanvas.classList.remove("gizli");
      // Kamerada çocuk ortada görünsün, Koç Robo-Dost hemen yanında spor yapsın!
      kocGrubu.position.x = 1.15;
      kameraBtn.textContent = "✖ Kamerayı kapat";
      setTimeout(boyutla, 60);
      pozModu = true; sonVideoT = -1; sayac.sifirla();
      if (!pozTakipci) {
        hareketRozet.textContent = "⏳ Vücut takibi yükleniyor…";
        pozTakipci = await pozTakipciOlustur();
      }
      hareketRozet.textContent = `${setIdx + 1}/4 · ${EGZERSIZLER[setIdx].ad}`;
    } catch (e) { kameraKapat(); alert("Kamera açılamadı: " + e.message); }
    finally { kameraBtn.disabled = false; }
  }

  function pozIsle(ms) {
    if (!pozModu || !pozTakipci || !kameraVideo || kameraVideo.readyState < 2 || ms - sonPozMs < 48) return;
    sonPozMs = ms; if (kameraVideo.currentTime === sonVideoT) return; sonVideoT = kameraVideo.currentTime;
    const res = pozTakipci.detectForVideo(kameraVideo, ms);
    const w = sarmalayici.clientWidth, h = sarmalayici.clientHeight;
    if (!res.landmarks?.length) {
      pozCtx.clearRect(0, 0, w, h);
      kalibRozet.goster(pozKalibrasyonKontrol(null, "vucut"));
      return;
    }
    const lm = res.landmarks[0].map(p => ({ ...coverKoordinat(p, kameraVideo.videoWidth, kameraVideo.videoHeight, w, h, kameraYonu === "user"), visibility: p.visibility ?? 1 }));
    kalibRozet.goster(pozKalibrasyonKontrol(lm, "vucut"));
    vucutIskeletCiz(pozCtx, lm, w, h, gecis ? "#34d399" : "#38bdf8");
    if (!gecis && !bitti && sayac.guncelle(EGZERSIZLER[setIdx].id, lm, ms * 0.001)) {
      tekrarKaydet();
    }
  }

  const clock = new THREE.Clock();
  function dongu(ms) {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    pozIsle(ms || performance.now());
    if (jiro.aktif) {
      bazKamPos.z = camera.position.z;
      jiro.uygulaKamera(camera, bazKamPos, bazKamHedef, dt);
    }
    if (mixer) mixer.update(dt);
    for (let i = parc.length - 1; i >= 0; i--) {
      const p = parc[i]; p.life -= dt; p.v.y -= 4.2 * dt; p.m.position.addScaledVector(p.v, dt);
      p.m.material.opacity = Math.max(0, p.life / 0.9);
      if (p.life <= 0) { scene.remove(p.m); p.m.material.dispose(); parc.splice(i, 1); }
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  antrenmanBaslat();
  raf = requestAnimationFrame(dongu);
  return () => { calisiyor = false; if (raf) cancelAnimationFrame(raf); ro.disconnect(); kameraKapat(); if (mixer) mixer.stopAllAction(); renderer.dispose(); };
}
