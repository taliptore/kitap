// Havada El Hareketli 3B AR Piyano (Do - Re - Mi - Fa - Sol - La - Si + Melodi Görevi)
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";
import { coverKoordinat, elTakipciOlustur, iskeletCiz } from "./el-takibi.js";
import { JiroskopAR } from "./jiroskop-ar.js";
import { kameraIzniOnayla } from "./gizlilik.js";

const NOTALAR = [
  { ad: "Do", frek: 261.63, renk: "#ef4444" },
  { ad: "Re", frek: 293.66, renk: "#f97316" },
  { ad: "Mi", frek: 329.63, renk: "#facc15" },
  { ad: "Fa", frek: 349.23, renk: "#22c55e" },
  { ad: "Sol", frek: 392.00, renk: "#06b6d4" },
  { ad: "La", frek: 440.00, renk: "#3b82f6" },
  { ad: "Si", frek: 493.88, renk: "#a855f7" }
];

// "Daha Dün Annemizin" / Twinkle başlangıcı: Do Do Sol Sol La La Sol
const MELODI = ["Do", "Do", "Sol", "Sol", "La", "La", "Sol"];

function notaSesi(frek) {
  try {
    const ctx = (window.__arPiyanoCtx = window.__arPiyanoCtx || new (window.AudioContext || window.webkitAudioContext)());
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const t = ctx.currentTime;
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o1.type = "triangle"; o1.frequency.setValueAtTime(frek, t);
    o2.type = "sine"; o2.frequency.setValueAtTime(frek * 2, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    o1.connect(g); o2.connect(g); g.connect(ctx.destination);
    o1.start(t); o2.start(t); o1.stop(t + 0.58); o2.stop(t + 0.58);
  } catch {}
}

function tusEtiketi(ad, renk) {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(10,18,34,0.85)";
  g.beginPath(); g.roundRect(12, 12, 104, 104, 22); g.fill();
  g.lineWidth = 8; g.strokeStyle = renk; g.stroke();
  g.fillStyle = "#fff"; g.font = "bold 46px sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(ad, 64, 66);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(0.58, 0.58, 1);
  return sp;
}

export function baslat(kap, dersId) {
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:430px;background:radial-gradient(circle at 50% 25%,#581c87,#090d16 78%)"
  });
  const elCanvas = el("canvas", { class: "el-iskelet gizli" });
  const durumRozet = el("div", { class: "el-rozet", style: "font-size:15px;padding:8px 14px;border-color:#c084fc" }, "🎵 Sıradaki: Do");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" }, durumRozet, el("div", { class: "el-butonlar" }, cevirBtn, kapatBtn));
  const ipucu = el("div", { class: "sahne-ipucu", style: "font-size:14px;font-weight:700" },
    "👆 Tuşlara dokun veya kamerayla işaret parmağını havadaki tuşlara değdir!");
  sarmalayici.append(elCanvas, hud, ipucu);

  let melodiIdx = 0;
  let serbestMod = false;
  const kameraBtn = el("button", { class: "dugme", style: "background:#9333ea", onclick: () => kameraAc(true) }, "🖐️ AR El Piyanosunu Aç");
  const modBtn = el("button", {
    class: "dugme ikincil",
    onclick: () => {
      serbestMod = !serbestMod;
      modBtn.textContent = serbestMod ? "🎯 Melodi Görevine Dön" : "🎹 Serbest Çal";
      durumGuncelle();
    }
  }, "🎹 Serbest Çal");

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🎵 Havada El Hareketli AR Piyano"),
    el("p", { class: "soluk", style: "margin:4px 0 8px" }, "Melodi Görevi: Do – Do – Sol – Sol – La – La – Sol"),
    sarmalayici,
    el("div", { class: "dugmeler", style: "margin-top:12px" }, kameraBtn, modBtn)
  ));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.style.cssText = "position:relative;z-index:1;width:100%;height:100%;display:block;touch-action:none";
  sarmalayici.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
  const bazPos = new THREE.Vector3(0, 1.35, 5.2), bazHedef = new THREE.Vector3(0, -0.1, 0);
  camera.position.copy(bazPos); camera.lookAt(bazHedef);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a1a40, 1.6));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.0); gunes.position.set(2, 5, 4); scene.add(gunes);

  const tuslar = [];
  const parc = [];
  const pGeo = new THREE.OctahedronGeometry(0.08, 0);

  NOTALAR.forEach((n, i) => {
    const x = -2.4 + i * 0.8;
    const mat = new THREE.MeshStandardMaterial({ color: n.renk, emissive: n.renk, emissiveIntensity: 0.22, roughness: 0.2 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 1.65), mat);
    mesh.position.set(x, -0.25, 0);
    mesh.userData = { nota: n, bazY: -0.25, basili: 0 };
    const sp = tusEtiketi(n.ad, n.renk);
    sp.position.set(x, 0.38, 0.45);
    scene.add(mesh, sp);
    tuslar.push(mesh);
  });

  const elKure = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
  elKure.visible = false; scene.add(elKure);

  function durumGuncelle() {
    if (serbestMod) {
      durumRozet.textContent = "🎹 Serbest Çal Modu";
      return;
    }
    if (melodiIdx >= MELODI.length) {
      durumRozet.textContent = "🏆 Melodi Tamamlandı! Harikasın!";
    } else {
      durumRozet.textContent = `🎵 Sıradaki (${melodiIdx + 1}/${MELODI.length}): ${MELODI[melodiIdx]}`;
    }
  }

  function tusCal(mesh) {
    const n = mesh.userData.nota;
    notaSesi(n.frek);
    mesh.userData.basili = 1.0;

    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: n.renk, transparent: true, opacity: 1 }));
      m.position.set(mesh.position.x, 0.15, 0.2);
      const a = Math.random() * Math.PI * 2;
      scene.add(m);
      parc.push({ m, v: new THREE.Vector3(Math.cos(a) * 1.4, 2.0 + Math.random(), Math.sin(a) * 0.8), life: 0.65 });
    }

    if (!serbestMod && melodiIdx < MELODI.length) {
      if (n.ad === MELODI[melodiIdx]) {
        melodiIdx += 1;
        durumGuncelle();
        if (melodiIdx >= MELODI.length) {
          oku("Tebrikler! Melodiyi kusursuz çaldın!");
          tebrik(); ilerlemeYaz(dersId, "deney", true);
          setTimeout(() => { melodiIdx = 0; durumGuncelle(); }, 3000);
        }
      } else {
        durumRozet.textContent = `🎵 Tekrar: ${MELODI[melodiIdx]} tuşuna dokun!`;
      }
    }
  }

  const elCtx = elCanvas.getContext("2d");
  function boyutla() {
    const w = sarmalayici.clientWidth || 360, h = sarmalayici.clientHeight || 430;
    renderer.setSize(w, h, false);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    elCanvas.width = Math.floor(w * dpr); elCanvas.height = Math.floor(h * dpr);
    elCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera.aspect = w / h; camera.position.z = w < h ? 7.8 : 5.2; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla); ro.observe(sarmalayici); boyutla();

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), duzlem = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.25), n3 = new THREE.Vector3();
  renderer.domElement.addEventListener("pointerdown", e => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(tuslar, false);
    if (hit.length) tusCal(hit[0].object);
  });

  let kameraAkis = null, kameraVideo = null, kameraYonu = "user";
  let elTakipci = null, elModu = false, sonElMs = 0, sonVideoT = -1, sonTusAdi = null, sonCalMs = 0;
  const jiro = new JiroskopAR();

  function kameraCevir() { kameraYonu = kameraYonu === "user" ? "environment" : "user"; jiro.onKameraAyarla(kameraYonu === "user"); if (kameraAkis) kameraAc(false); }
  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    jiro.kapat(); elModu = false; elKure.visible = false; elCanvas.classList.add("gizli");
    sarmalayici.classList.remove("tam-ekran"); document.body.style.overflow = "";
    kameraBtn.textContent = "🖐️ AR El Piyanosunu Aç"; setTimeout(boyutla, 60);
  }
  async function kameraAc(tam = true) {
    if (tam && !(await kameraIzniOnayla())) return;
    if (!navigator.mediaDevices?.getUserMedia) return alert("Kamera desteklenmiyor. Tuşlara dokunarak çalabilirsin!");
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    try {
      kameraAkis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: kameraYonu }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      const aynali = kameraYonu === "user";
      kameraVideo = el("video", { autoplay: "", playsinline: "", muted: "", style: `position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;border-radius:inherit;${aynali ? "transform:scaleX(-1);" : ""}` });
      kameraVideo.srcObject = kameraAkis; jiro.baslat(aynali);
      if (tam) sarmalayici.classList.add("tam-ekran"); document.body.style.overflow = "hidden";
      sarmalayici.prepend(kameraVideo); await kameraVideo.play().catch(() => {});
      elCanvas.classList.remove("gizli"); kameraBtn.textContent = "✖ Kamerayı kapat";
      setTimeout(boyutla, 60);
      elModu = true; sonVideoT = -1;
      if (!elTakipci) elTakipci = await elTakipciOlustur();
    } catch (e) { kameraKapat(); alert("Kamera açılamadı: " + e.message); }
  }

  function elIsle(ms) {
    if (!elModu || !elTakipci || !kameraVideo || kameraVideo.readyState < 2 || ms - sonElMs < 42) return;
    sonElMs = ms; if (kameraVideo.currentTime === sonVideoT) return; sonVideoT = kameraVideo.currentTime;
    const res = elTakipci.detectForVideo(kameraVideo, ms);
    const w = sarmalayici.clientWidth, h = sarmalayici.clientHeight;
    if (!res.landmarks?.length) { elCtx.clearRect(0, 0, w, h); elKure.visible = false; sonTusAdi = null; return; }
    const lm = res.landmarks[0].map(p => coverKoordinat(p, kameraVideo.videoWidth, kameraVideo.videoHeight, w, h, kameraYonu === "user"));
    iskeletCiz(elCtx, lm, w, h, "PointSelect");

    const tip = lm[8];
    ndc.set(tip.x * 2 - 1, -(tip.y * 2 - 1));
    ray.setFromCamera(ndc, camera);
    ray.ray.intersectPlane(duzlem, n3);
    elKure.visible = true; elKure.position.set(n3.x, 0.2, n3.z);

    const hit = ray.intersectObjects(tuslar, false);
    if (hit.length) {
      const m = hit[0].object;
      const ad = m.userData.nota.ad;
      if (ad !== sonTusAdi || ms - sonCalMs > 420) {
        sonTusAdi = ad; sonCalMs = ms;
        tusCal(m);
      }
    } else {
      sonTusAdi = null;
    }
  }

  let calisiyor = true, raf = null;
  const clock = new THREE.Clock();
  function dongu(ms) {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    elIsle(ms || performance.now());
    if (jiro.aktif) { bazPos.z = camera.position.z; jiro.uygulaKamera(camera, bazPos, bazHedef, dt); }

    for (const t of tuslar) {
      const hedefNota = !serbestMod && melodiIdx < MELODI.length && t.userData.nota.ad === MELODI[melodiIdx];
      t.userData.basili = Math.max(0, t.userData.basili - dt * 3.5);
      t.position.y = t.userData.bazY - t.userData.basili * 0.22;
      t.material.emissiveIntensity = hedefNota ? 0.65 + Math.sin((ms || 0) * 0.01) * 0.3 : (0.18 + t.userData.basili * 0.7);
    }

    for (let i = parc.length - 1; i >= 0; i--) {
      const p = parc[i]; p.life -= dt; p.v.y -= 4.5 * dt; p.m.position.addScaledVector(p.v, dt);
      p.m.material.opacity = Math.max(0, p.life / 0.65);
      if (p.life <= 0) { scene.remove(p.m); p.m.material.dispose(); parc.splice(i, 1); }
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  durumGuncelle();
  raf = requestAnimationFrame(dongu);
  return () => { calisiyor = false; if (raf) cancelAnimationFrame(raf); ro.disconnect(); kameraKapat(); renderer.dispose(); };
}
