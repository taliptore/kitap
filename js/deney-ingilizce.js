// Canlı AR İngilizce: Dinle, 3B Kelime Kartına Dokun ve TPR Hareketi Yap!
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, oku, okuDil, ilerlemeYaz, tebrik } from "./ortak.js";
import { kameraIzniOnayla } from "./gizlilik.js";
import {
  EL_HAREKET,
  ElHareketTanima,
  avucMerkezi,
  coverKoordinat,
  elTakipciOlustur,
  iskeletCiz,
  kiskacOrtasi
} from "./el-takibi.js";
import { JiroskopAR } from "./jiroskop-ar.js";

const GOREVLER = [
  {
    tip: "kelime",
    url: "modeller/Parrot.glb",
    boy: 1.55,
    yonY: 0.35,
    baseY: 0.25,
    ing: "PARROT",
    tr: "Papağan",
    sesEn: "Parrot! Touch the word Parrot!",
    cumle: "The parrot can fly!",
    secenekler: ["PARROT", "FOX", "HORSE"]
  },
  {
    tip: "kelime",
    url: "modeller/Fox.glb",
    boy: 1.38,
    yonY: 0.5,
    baseY: -0.35,
    ing: "FOX",
    tr: "Tilki",
    sesEn: "Fox! Find the word Fox!",
    cumle: "The fox lives in the forest!",
    secenekler: ["FOX", "ROBOT", "PARROT"]
  },
  {
    tip: "kelime",
    url: "modeller/Horse.glb",
    boy: 1.85,
    yonY: 0.65,
    baseY: -0.35,
    ing: "HORSE",
    tr: "At",
    sesEn: "Horse! Touch the word Horse!",
    cumle: "The horse can run fast!",
    secenekler: ["HORSE", "PARROT", "FOX"]
  },
  {
    tip: "kelime",
    url: "modeller/RobotExpressive.glb",
    boy: 1.85,
    yonY: 0,
    baseY: -0.35,
    ing: "ROBOT",
    tr: "Robot",
    sesEn: "Robot! Touch the word Robot!",
    cumle: "Hello, I am a friendly robot!",
    secenekler: ["ROBOT", "HORSE", "FOX"]
  },
  {
    tip: "tpr",
    hareket: EL_HAREKET.Selamla,
    anim: "Wave",
    url: "modeller/RobotExpressive.glb",
    boy: 1.9,
    yonY: 0,
    baseY: -0.35,
    ing: "WAVE!",
    tr: "Elini salla!",
    sesEn: "Wave your hand! Say hello!",
    cumle: "Great waving! Hello friend!"
  },
  {
    tip: "tpr",
    hareket: EL_HAREKET.Onayla,
    anim: "ThumbsUp",
    url: "modeller/RobotExpressive.glb",
    boy: 1.9,
    yonY: 0,
    baseY: -0.35,
    ing: "THUMBS UP!",
    tr: "Başparmak yukarı!",
    sesEn: "Thumbs up! Awesome job!",
    cumle: "Thumbs up! You are a star!"
  }
];

function kartSpriteOlustur(metin, renk = "#2563eb") {
  const c = document.createElement("canvas");
  c.width = 320; c.height = 160;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(10,18,34,0.92)";
  g.beginPath(); g.roundRect(10, 12, 300, 136, 28); g.fill();
  g.lineWidth = 10; g.strokeStyle = renk; g.stroke();
  g.fillStyle = "#ffffff";
  g.font = "bold 46px sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(metin, 160, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(1.58, 0.79, 1);
  return sp;
}

function sesEfekti() {
  let ctx = null;
  const ac = () => {
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume().catch(() => {}); } catch {}
    return ctx;
  };
  const cal = (f, d = 0.14, tip = "triangle", v = 0.13, gec = 0) => {
    const c = ac(); if (!c) return;
    const t = c.currentTime + gec;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tip; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + d + 0.02);
  };
  return {
    dogru() { cal(523, 0.12); cal(659, 0.12, "triangle", 0.13, 0.09); cal(784, 0.22, "triangle", 0.14, 0.18); },
    yanlis() { cal(240, 0.16, "sine", 0.1); },
    final() { [523, 659, 784, 1046].forEach((f, i) => cal(f, 0.24, "triangle", 0.14, i * 0.11)); }
  };
}

export async function baslat(kap, dersId) {
  const ses = sesEfekti();
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:450px;background:radial-gradient(circle at 50% 25%,#1e3a8a,#0f172a 75%)"
  });
  const elCanvas = el("canvas", { class: "el-iskelet gizli" });
  const soruRozet = el("div", { class: "el-rozet", style: "font-size:15px;padding:8px 14px;border-color:#60a5fa" }, "⏳ Hazırlanıyor…");
  const skorRozet = el("span", { class: "el-rozet", style: "border-color:#facc15" }, "⭐ 0/6");
  const dinleBtn = el("button", { class: "el-buton", onclick: tekrarDinle }, "🔊 EN Dinle");
  const konusBtn = el("button", { class: "el-buton", onclick: mikrofonDinle }, "🎙️ Söyle (EN)");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" }, soruRozet, el("div", { class: "el-butonlar" }, skorRozet, dinleBtn, konusBtn, cevirBtn, kapatBtn));
  const ipucu = el("div", { class: "sahne-ipucu", style: "font-size:14px;font-weight:700" }, "👆 Doğru İngilizce karta dokun veya elini uzat!");
  const aksiyonBtn = el("button", {
    class: "dugme gizli",
    style: "position:absolute;bottom:52px;left:50%;transform:translateX(-50%);z-index:5;background:#2563eb;font-size:17px;padding:12px 24px",
    onclick: () => (bitti ? oyunuBaslat() : dogruVer())
  }, "👋 Hareketi Yaptım!");

  sarmalayici.append(elCanvas, hud, aksiyonBtn, ipucu);

  const kameraBtn = el("button", { class: "dugme", style: "background:#2563eb", onclick: () => kameraAc(true) }, "🖐️ Canlı AR İngilizce");
  const resetBtn = el("button", { class: "dugme ikincil", onclick: () => oyunuBaslat() }, "🔁 Tekrar Başla");

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🇬🇧 Canlı AR İngilizce: Dinle, Dokun & Yap!"),
    el("p", { class: "soluk", style: "margin:4px 0 10px" },
      "İngilizce telaffuzu dinle, gerçek 3B hayvanı tanı ve doğru 3B kelime kartını elinle seç! Son 2 görevde el sallama (Wave) ve onay (Thumbs Up) yap."),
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
  camera.position.set(0, 0.4, 5.2);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x223344, 1.6));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.0); gunes.position.set(3, 5, 4); scene.add(gunes);

  const modelGrubu = new THREE.Group();
  const kartGrubu = new THREE.Group();
  const elKure = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.85 }));
  elKure.visible = false;
  scene.add(modelGrubu, kartGrubu, elKure);

  const loader = new GLTFLoader();
  const cache = new Map();
  let mixer = null, aksiyonlar = new Map(), kartlar = [];
  let idx = 0, skor = 0, gecis = false, bitti = false, sonSecim = 0;
  let calisiyor = true, raf = null;

  async function modelYukle(gr) {
    if (mixer) { mixer.stopAllAction(); mixer = null; }
    aksiyonlar.clear();
    while (modelGrubu.children.length) modelGrubu.remove(modelGrubu.children[0]);
    if (!cache.has(gr.url)) cache.set(gr.url, await loader.loadAsync(gr.url + new URL(import.meta.url).search));
    const gltf = cache.get(gr.url);
    const m = gltf.scene.clone(true);
    m.rotation.y = gr.yonY || 0;
    m.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(m);
    const sz = new THREE.Vector3(); box.getSize(sz);
    m.scale.multiplyScalar(sz.y > 0.001 ? gr.boy / sz.y : 1);
    m.updateMatrixWorld(true);
    const sb = new THREE.Box3().setFromObject(m);
    const c = new THREE.Vector3(); sb.getCenter(c);
    m.position.set(m.position.x - c.x, m.position.y - sb.min.y - 0.55, m.position.z - c.z);
    modelGrubu.position.y = gr.baseY;
    modelGrubu.add(m);
    if (gltf.animations?.length) {
      mixer = new THREE.AnimationMixer(m);
      for (const cl of gltf.animations) aksiyonlar.set(cl.name, mixer.clipAction(cl));
      const ilk = [...aksiyonlar.keys()].find(n => /idle|survey|run|walk/i.test(n)) || gltf.animations[0].name;
      aksiyonlar.get(ilk).play();
    }
  }

  function tekrarDinle() {
    if (bitti) return;
    okuDil(GOREVLER[idx].sesEn, "en-US", 0.86);
  }

  let aktifRec = null;
  function mikrofonDinle() {
    if (bitti || gecis) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      soruRozet.textContent = "ℹ️ Bu tarayıcı mikrofon tanımayı desteklemiyor; karta dokunabilirsin.";
      return;
    }
    if (aktifRec) { try { aktifRec.stop(); } catch {} }
    try { speechSynthesis.cancel(); } catch {}
    const gr = GOREVLER[idx];
    const hedef = gr.ing.toLowerCase().replace(/[^a-z\s]/g, "").trim();
    const rec = new SR();
    aktifRec = rec;
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    konusBtn.textContent = "🎙️ Dinliyorum…";
    soruRozet.textContent = `🎙️ Şimdi İngilizce söyle: "${gr.ing}"`;

    rec.onresult = (ev) => {
      const sonuclar = Array.from(ev.results[0]).map(r => r.transcript.toLowerCase().trim());
      const birlesik = sonuclar.join(" ");
      const eslesti = sonuclar.some(s =>
        s.includes(hedef) ||
        (hedef === "thumbs up" && (s.includes("thumb") || s.includes("up"))) ||
        (hedef === "parrot" && (s.includes("carrot") || s.includes("parent"))) ||
        (hedef === "wave" && s.includes("hello"))
      );
      if (eslesti) {
        soruRozet.textContent = `✅ Harika telaffuz! "${sonuclar[0]}"`;
        dogruVer();
      } else {
        ses.yanlis();
        soruRozet.textContent = `🎙️ Duydum: "${birlesik}" — Tekrar dene: "${gr.ing}"`;
      }
    };
    rec.onerror = () => {
      soruRozet.textContent = "⚠️ Mikrofon erişilemedi veya ses anlaşılamadı. Tekrar dene!";
    };
    rec.onend = () => {
      konusBtn.textContent = "🎙️ Söyle (EN)";
      aktifRec = null;
    };
    rec.start();
  }

  async function gorevYukle(i) {
    idx = i; gecis = false; bitti = false;
    while (kartGrubu.children.length) kartGrubu.remove(kartGrubu.children[0]);
    kartlar = [];
    const gr = GOREVLER[idx];
    soruRozet.textContent = `⏳ Yükleniyor…`;
    await modelYukle(gr);

    if (gr.tip === "kelime") {
      aksiyonBtn.classList.add("gizli");
      const renkler = ["#3b82f6", "#22c55e", "#f97316"];
      const kar = [...gr.secenekler].sort(() => Math.random() - 0.5);
      kar.forEach((kelime, k) => {
        const sp = kartSpriteOlustur(kelime, renkler[k % 3]);
        sp.position.set([-1.8, 0, 1.8][k], -1.25, 0.35);
        sp.userData = { kelime };
        kartGrubu.add(sp);
        kartlar.push(sp);
      });
      soruRozet.textContent = `🇬🇧 ${gr.ing} (${gr.tr}) — Doğru kartı seç!`;
    } else {
      aksiyonBtn.textContent = `${gr.ing} (${gr.tr}) — Yaptım!`;
      aksiyonBtn.classList.remove("gizli");
      soruRozet.textContent = `🇬🇧 ${gr.ing} — ${gr.tr}`;
      const anim = aksiyonlar.get(gr.anim);
      if (anim) anim.reset().play();
    }
    tekrarDinle();
  }

  function dogruVer() {
    if (gecis || bitti) return;
    gecis = true;
    skor += 1;
    skorRozet.textContent = `⭐ ${skor}/6`;
    const gr = GOREVLER[idx];
    ses.dogru();
    const anim = aksiyonlar.get(gr.anim || "Dance") || aksiyonlar.get("Jump");
    if (anim) { anim.reset().setLoop(THREE.LoopOnce, 1).play(); }
    soruRozet.textContent = `✅ ${gr.ing} = ${gr.tr} · "${gr.cumle}"`;
    okuDil(gr.cumle, "en-US", 0.9);
    if (idx + 1 < GOREVLER.length) {
      setTimeout(() => gorevYukle(idx + 1), 2400);
    } else {
      setTimeout(() => {
        bitti = true;
        ses.final();
        aksiyonBtn.textContent = "🔁 Tekrar Oyna";
        aksiyonBtn.classList.remove("gizli");
        soruRozet.textContent = "🏆 Harika! 6/6 İngilizce görevi tamamlandı!";
        oku("Tebrikler! Tüm İngilizce AR görevlerini tamamladın!");
        tebrik();
        ilerlemeYaz(dersId, "deney", true);
      }, 2100);
    }
  }

  function kartSec(sp) {
    if (gecis || bitti) return;
    const gr = GOREVLER[idx];
    if (sp.userData.kelime === gr.ing) {
      dogruVer();
    } else {
      ses.yanlis();
      oku(`${sp.userData.kelime} değil, ${gr.ing} kartını bulalım!`);
      sp.scale.set(1.3, 0.65, 1);
      setTimeout(() => sp.scale.set(1.58, 0.79, 1), 220);
    }
  }

  function oyunuBaslat() {
    skor = 0; skorRozet.textContent = "⭐ 0/6";
    gorevYukle(0);
  }

  const elCtx = elCanvas.getContext("2d");
  function boyutla() {
    const w = sarmalayici.clientWidth || 360, h = sarmalayici.clientHeight || 450;
    renderer.setSize(w, h, false);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    elCanvas.width = Math.floor(w * dpr); elCanvas.height = Math.floor(h * dpr);
    elCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera.aspect = w / h;
    camera.position.z = w < h ? 6.9 : 5.2;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla); ro.observe(sarmalayici); boyutla();

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), duzlem = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), n3 = new THREE.Vector3();
  renderer.domElement.addEventListener("pointerdown", e => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(kartlar, false);
    if (hit.length) kartSec(hit[0].object);
  });

  let kameraAkis = null, kameraVideo = null, kameraYonu = "user";
  let elTakipci = null, elModu = false, sonElMs = 0, sonVideoT = -1;
  const tanima = new ElHareketTanima();
  const jiro = new JiroskopAR();
  const bazKamPos = new THREE.Vector3(0, 0.4, 5.2);
  const bazKamHedef = new THREE.Vector3(0, 0, 0);

  function kameraCevir() { kameraYonu = kameraYonu === "user" ? "environment" : "user"; jiro.onKameraAyarla(kameraYonu === "user"); if (kameraAkis) kameraAc(false); }
  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    jiro.kapat();
    elModu = false; elKure.visible = false; elCanvas.classList.add("gizli");
    sarmalayici.classList.remove("tam-ekran"); document.body.style.overflow = "";
    kameraBtn.textContent = "🖐️ Canlı AR İngilizce"; setTimeout(boyutla, 60);
  }
  async function kameraAc(tam = true) {
    if (!(await kameraIzniOnayla())) return;
    if (!navigator.mediaDevices?.getUserMedia) return alert("Kamera desteklenmiyor. Kartlara dokunarak oynayabilirsin!");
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
      document.body.style.overflow = "hidden";
      sarmalayici.prepend(kameraVideo);
      await kameraVideo.play().catch(() => {});
      elCanvas.classList.remove("gizli");
      kameraBtn.textContent = "✖ Kamerayı kapat";
      setTimeout(boyutla, 60);
      elModu = true; sonVideoT = -1; tanima.sifirla();
      if (!elTakipci) elTakipci = await elTakipciOlustur();
    } catch (e) { kameraKapat(); alert("Kamera açılamadı: " + e.message); }
    finally { kameraBtn.disabled = false; }
  }

  function elIsle(ms) {
    if (!elModu || !elTakipci || !kameraVideo || kameraVideo.readyState < 2 || ms - sonElMs < 48) return;
    sonElMs = ms; if (kameraVideo.currentTime === sonVideoT) return; sonVideoT = kameraVideo.currentTime;
    const res = elTakipci.detectForVideo(kameraVideo, ms);
    const w = sarmalayici.clientWidth, h = sarmalayici.clientHeight;
    if (!res.landmarks?.length) { elCtx.clearRect(0, 0, w, h); elKure.visible = false; tanima.sifirla(); return; }
    const lm = res.landmarks[0].map(p => coverKoordinat(p, kameraVideo.videoWidth, kameraVideo.videoHeight, w, h, kameraYonu === "user"));
    const sn = ms * 0.001, hkt = tanima.tani(lm, sn);
    iskeletCiz(elCtx, lm, w, h, hkt);
    const pt = hkt === EL_HAREKET.Tut ? kiskacOrtasi(lm) : (hkt === EL_HAREKET.Selamla ? avucMerkezi(lm) : lm[8]);
    ndc.set(pt.x * 2 - 1, -(pt.y * 2 - 1)); ray.setFromCamera(ndc, camera); ray.ray.intersectPlane(duzlem, n3);
    elKure.visible = true; elKure.position.copy(n3);

    const gr = GOREVLER[idx];
    if (gr?.tip === "tpr" && !gecis && !bitti && (hkt === gr.hareket || (gr.hareket === EL_HAREKET.Onayla && hkt === EL_HAREKET.Onayla))) {
      dogruVer();
      return;
    }
    if (gr?.tip === "kelime" && !gecis && !bitti && (hkt === EL_HAREKET.Sec || hkt === EL_HAREKET.Tut) && sn - sonSecim > 0.9) {
      const hit = ray.intersectObjects(kartlar, false);
      if (hit.length) { sonSecim = sn; kartSec(hit[0].object); }
    }
  }

  const clock = new THREE.Clock();
  function dongu(ms) {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    elIsle(ms || performance.now());
    if (jiro.aktif) {
      bazKamPos.z = camera.position.z;
      jiro.uygulaKamera(camera, bazKamPos, bazKamHedef, dt);
    }
    if (mixer) mixer.update(dt);
    modelGrubu.rotation.y = Math.sin((ms || 0) * 0.0006) * 0.28;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  await gorevYukle(0);
  raf = requestAnimationFrame(dongu);
  return () => { calisiyor = false; if (aktifRec) { try { aktifRec.abort(); } catch {} } if (raf) cancelAnimationFrame(raf); ro.disconnect(); kameraKapat(); if (mixer) mixer.stopAllAction(); renderer.dispose(); };
}
