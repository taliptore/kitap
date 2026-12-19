// Gerçek 3B Animasyonlu Hayvanlarla AR Doğa Safari Oyunu (MediaPipe El Takibi + Dokunmatik)
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";
import { kameraIzniOnayla } from "./gizlilik.js";
import {
  EL_HAREKET,
  ElHareketTanima,
  avucMerkezi,
  coverKoordinat,
  elTakipciOlustur,
  hareketEtiketi,
  iskeletCiz,
  kiskacOrtasi
} from "./el-takibi.js";
import { JiroskopAR } from "./jiroskop-ar.js";

const GOREVLER = [
  {
    id: "papagan",
    ad: "Papağan",
    url: "modeller/Parrot.glb",
    boy: 1.55,
    yonY: 0.35,
    baseY: 0.25,
    ucan: true,
    soru: "🦜 Papağan nerede yaşar ve meyve yer?",
    bilgi: "Papağanlar tropik ormanlarda yaşar, kanatlarıyla uçar ve meyve-tohum yer!",
    dogru: "orman",
    secenekler: [
      { id: "orman", emoji: "🌴", ad: "Orman & Meyve", renk: "#16a34a" },
      { id: "kutup", emoji: "🧊", ad: "Kutup Buzulu", renk: "#38bdf8" },
      { id: "col", emoji: "🏜️", ad: "Sıcak Çöl", renk: "#f59e0b" }
    ]
  },
  {
    id: "at",
    ad: "At",
    url: "modeller/Horse.glb",
    boy: 1.85,
    yonY: 0.65,
    baseY: -0.35,
    ucan: false,
    soru: "🐎 Dört nala koşan at ne ile beslenir?",
    bilgi: "Atlar otçul canlılardır; geniş çayırlarda ot ve samanla beslenir!",
    dogru: "cayir",
    secenekler: [
      { id: "cayir", emoji: "🌾", ad: "Çayır & Ot", renk: "#22c55e" },
      { id: "balik", emoji: "🐟", ad: "Deniz Balığı", renk: "#0ea5e9" },
      { id: "et", emoji: "🍖", ad: "Et Yemeği", renk: "#ef4444" }
    ]
  },
  {
    id: "flamingo",
    ad: "Flamingo",
    url: "modeller/Flamingo.glb",
    boy: 1.65,
    yonY: 0.35,
    baseY: 0.22,
    ucan: true,
    soru: "🦩 Uzun bacaklı flamingo nerede yaşar?",
    bilgi: "Flamingolar sığ göl ve sulak alanlarda yaşar; pembe rengi yediği besinlerden gelir!",
    dogru: "gol",
    secenekler: [
      { id: "gol", emoji: "💧", ad: "Göl & Sulak", renk: "#06b6d4" },
      { id: "volkan", emoji: "🌋", ad: "Yanardağ", renk: "#dc2626" },
      { id: "sehir", emoji: "🏙️", ad: "Gökdelen", renk: "#64748b" }
    ]
  },
  {
    id: "tilki",
    ad: "Tilki",
    url: "modeller/Fox.glb",
    boy: 1.35,
    yonY: 0.5,
    baseY: -0.4,
    ucan: false,
    soru: "🦊 Orman tilkisi nerede yuva yapar?",
    bilgi: "Tilki keskin kulakları ve sıcak kürküyle ormanlarda yaşar, toprak altında yuva kurar!",
    dogru: "orman_yuva",
    secenekler: [
      { id: "orman_yuva", emoji: "🌲", ad: "Orman & Yuva", renk: "#15803d" },
      { id: "okyanus", emoji: "🌊", ad: "Okyanus Dibi", renk: "#2563eb" },
      { id: "bulut", emoji: "☁️", ad: "Bulut Üstü", renk: "#94a3b8" }
    ]
  }
];

function sesEfekti() {
  let ctx = null;
  const ac = () => {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    } catch {}
    return ctx;
  };
  const cal = (f, sure = 0.14, tip = "triangle", vol = 0.12, hedefF = null, gec = 0) => {
    const c = ac(); if (!c) return;
    const t = c.currentTime + gec;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tip; o.frequency.setValueAtTime(f, t);
    if (hedefF) o.frequency.exponentialRampToValueAtTime(hedefF, t + sure);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + sure);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + sure + 0.02);
  };
  return {
    sec() { cal(520, 0.09, "sine", 0.1, 740); },
    dogru() { cal(523, 0.14, "triangle", 0.14); cal(659, 0.14, "triangle", 0.14, null, 0.09); cal(784, 0.22, "triangle", 0.15, null, 0.18); },
    yanlis() { cal(270, 0.15, "sine", 0.09, 200); },
    selam() { cal(600, 0.1, "sine", 0.1, 880); cal(880, 0.16, "sine", 0.1, 1080, 0.08); },
    final() { [523, 659, 784, 1046, 1318].forEach((f, i) => cal(f, 0.26, "triangle", 0.14, null, i * 0.1)); }
  };
}

function portalSpriteOlustur(emoji, etiket, renk) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const g = c.getContext("2d");

  // Parlayan yuvarlak arka plan
  g.fillStyle = "rgba(10,18,32,0.88)";
  g.beginPath(); g.arc(128, 128, 114, 0, Math.PI * 2); g.fill();
  g.lineWidth = 14; g.strokeStyle = renk; g.stroke();

  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "96px sans-serif";
  g.fillText(emoji, 128, 106);

  g.fillStyle = "#ffffff";
  g.font = "bold 28px sans-serif";
  g.fillText(etiket, 128, 190);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(1.18, 1.18, 1);
  return sp;
}

export async function baslat(kap, dersId) {
  const ses = sesEfekti();
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:440px;background:radial-gradient(circle at 50% 25%,#1e3a5f,#0f172a 70%)"
  });
  const elCanvas = el("canvas", { class: "el-iskelet gizli" });
  const soruRozet = el("div", {
    class: "el-rozet",
    style: "font-size:15px;padding:8px 14px;border-color:#22c55e"
  }, "⏳ Hayvanlar hazırlanıyor…");
  const skorRozet = el("span", { class: "el-rozet", style: "border-color:#facc15" }, "⭐ 0/4");
  const elDurum = el("span", { class: "el-rozet gizli", style: "border-color:#38bdf8" }, "🖐️ El");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" },
    soruRozet,
    el("div", { class: "el-butonlar" }, skorRozet, elDurum, cevirBtn, kapatBtn)
  );
  const ipucu = el("div", { class: "sahne-ipucu", style: "font-size:14px;font-weight:700" },
    "👆 Doğru yaşam alanına dokun veya hayvanı sürükle!");
  const tekrarBtn = el("button", {
    class: "dugme gizli",
    style: "position:absolute;bottom:52px;left:50%;transform:translateX(-50%);z-index:5;background:#16a34a",
    onclick: () => oyunuBaslat()
  }, "🔁 Tekrar Oyna");

  sarmalayici.append(elCanvas, hud, tekrarBtn, ipucu);

  const kameraBtn = el("button", {
    class: "dugme",
    style: "background:#16a34a",
    onclick: () => kameraAc(true)
  }, "🖐️ AR Kamerayla Oyna");
  const sifirlaBtn = el("button", {
    class: "dugme ikincil",
    onclick: () => oyunuBaslat()
  }, "🔁 Yeniden Başla");

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🦜 AR Doğa Safari (4 Gerçek 3B Hayvan)"),
    el("p", { class: "soluk", style: "margin:4px 0 10px" },
      "Papağan, At, Flamingo ve Tilki odanda canlanıyor! Elini uzatıp doğru yaşam alanına dokun veya hayvanı tutup portala taşı. El sallayınca neşelenirler!"),
    sarmalayici,
    el("div", { class: "dugmeler", style: "margin-top:12px" }, kameraBtn, sifirlaBtn)
  ));

  // --- Three.js sahnesi ---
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

  scene.add(new THREE.HemisphereLight(0xffffff, 0x223344, 1.55));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.1);
  gunes.position.set(3, 5, 4);
  scene.add(gunes);

  const hayvanGrubu = new THREE.Group();
  const portalGrubu = new THREE.Group();
  const finalGrubu = new THREE.Group();
  const elKure = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 18, 18),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
  );
  elKure.visible = false;
  scene.add(hayvanGrubu, portalGrubu, finalGrubu, elKure);

  // 3B yıldız parçacıkları
  const parcaciklar = [];
  const yildizGeo = new THREE.OctahedronGeometry(0.085, 0);
  function yildizPatlat(merkez, renk = 0xfacc15, adet = 16) {
    for (let i = 0; i < adet; i++) {
      const m = new THREE.Mesh(yildizGeo, new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: 1 }));
      m.position.copy(merkez);
      const a = (Math.PI * 2 * i) / adet + Math.random() * 0.35;
      const h = 1.6 + Math.random() * 2.2;
      scene.add(m);
      parcaciklar.push({ m, v: new THREE.Vector3(Math.cos(a) * h, 1.6 + Math.random() * 1.8, Math.sin(a) * h * 0.6), life: 0.9 });
    }
  }

  // --- GLB Önbellek & Normalizasyon ---
  const loader = new GLTFLoader();
  const glbCache = new Map();
  let aktifMixerlar = [];
  let portallar = [];
  let gorevIdx = 0;
  let skor = 0;
  let finalModu = false;
  let gecisBekliyor = false;
  let hayvanTutuldu = false;
  let hayvanSpinTimer = 0;
  let sonSecimZamani = 0, sonSelamZamani = 0;
  let calisiyor = true, raf = null;

  async function glbYukle(cfg) {
    if (!glbCache.has(cfg.url)) {
      const gltf = await loader.loadAsync(cfg.url + new URL(import.meta.url).search);
      glbCache.set(cfg.url, gltf);
    }
    const gltf = glbCache.get(cfg.url);
    const kok = gltf.scene.clone(true);
    kok.rotation.y = cfg.yonY || 0;
    kok.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(kok);
    const size = new THREE.Vector3();
    box.getSize(size);
    const sc = size.y > 0.001 ? cfg.boy / size.y : 1;
    kok.scale.multiplyScalar(sc);
    kok.updateMatrixWorld(true);
    const sb = new THREE.Box3().setFromObject(kok);
    const scenter = new THREE.Vector3();
    sb.getCenter(scenter);
    kok.position.x -= scenter.x;
    kok.position.z -= scenter.z;
    kok.position.y -= sb.min.y + 0.55;

    let mixer = null;
    if (gltf.animations && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(kok);
      const tercih = gltf.animations.find(a => /run|walk|fly|gallop/i.test(a.name)) || gltf.animations[0];
      mixer.clipAction(tercih).play();
    }
    return { kok, mixer };
  }

  function gruplariTemizle() {
    aktifMixerlar.forEach(m => m.stopAllAction());
    aktifMixerlar = [];
    while (hayvanGrubu.children.length) hayvanGrubu.remove(hayvanGrubu.children[0]);
    while (portalGrubu.children.length) portalGrubu.remove(portalGrubu.children[0]);
    while (finalGrubu.children.length) finalGrubu.remove(finalGrubu.children[0]);
    portallar = [];
    hayvanTutuldu = false;
  }

  async function gorevYukle(idx) {
    finalModu = false;
    gecisBekliyor = false;
    gorevIdx = idx;
    tekrarBtn.classList.add("gizli");
    gruplariTemizle();
    const gr = GOREVLER[idx];
    soruRozet.textContent = `⏳ ${gr.ad} geliyor…`;

    const { kok, mixer } = await glbYukle(gr);
    hayvanGrubu.position.set(0, gr.baseY, 0);
    hayvanGrubu.add(kok);
    if (mixer) aktifMixerlar.push(mixer);

    // 3 etkileşimli 3B yaşam alanı portalı
    const karisik = [...gr.secenekler].sort(() => Math.random() - 0.5);
    const xKonum = [-1.85, 0, 1.85];
    karisik.forEach((sec, i) => {
      const sp = portalSpriteOlustur(sec.emoji, sec.ad, sec.renk);
      sp.position.set(xKonum[i], -1.22, 0.35);
      sp.userData = { portalId: sec.id, ad: sec.ad, bazY: -1.22, faz: i * 1.3 };
      portalGrubu.add(sp);
      portallar.push(sp);
    });

    soruRozet.textContent = gr.soru;
    oku(gr.soru.replace(/[🦜🐎🦩🦊]/g, ""));
  }

  async function finalGoster() {
    finalModu = true;
    gecisBekliyor = false;
    gruplariTemizle();
    soruRozet.textContent = "🏆 SAFARİ TAMAMLANDI! 4 Hayvan Odanda!";
    tekrarBtn.classList.remove("gizli");
    ses.final();
    yildizPatlat(new THREE.Vector3(0, 0.4, 0), 0xfacc15, 28);
    oku("Tebrikler şampiyon! Dört gerçek hayvanın da yaşam alanını buldun!");
    tebrik();
    ilerlemeYaz(dersId, "deney", true);

    const acilar = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
    for (let i = 0; i < GOREVLER.length; i++) {
      const cfg = GOREVLER[i];
      const { kok, mixer } = await glbYukle({ ...cfg, boy: cfg.boy * 0.72 });
      const s = new THREE.Group();
      s.add(kok);
      const a = acilar[i];
      const r = 1.65;
      s.position.set(Math.cos(a) * r, cfg.ucan ? 0.65 : -0.45, Math.sin(a) * r * 0.65);
      s.rotation.y = -a;
      finalGrubu.add(s);
      if (mixer) aktifMixerlar.push(mixer);
    }
  }

  function cevapKontrol(portalId, portalObj) {
    if (finalModu || gecisBekliyor) return;
    const gr = GOREVLER[gorevIdx];
    if (portalId === gr.dogru) {
      gecisBekliyor = true;
      hayvanTutuldu = false;
      skor += 1;
      skorRozet.textContent = `⭐ ${skor}/4`;
      ses.dogru();
      yildizPatlat(portalObj.position.clone(), 0x34d399, 22);
      soruRozet.textContent = `✅ Harika! ${gr.bilgi}`;
      oku(`Harika! ${gr.bilgi}`);
      if (gorevIdx + 1 < GOREVLER.length) {
        setTimeout(() => gorevYukle(gorevIdx + 1), 2400);
      } else {
        setTimeout(finalGoster, 2200);
      }
    } else {
      ses.yanlis();
      oku(`Burası ${portalObj.userData.ad} değil! Başka bir yeri dene.`);
      portalObj.scale.set(0.92, 0.92, 1);
      setTimeout(() => portalObj.scale.set(1.18, 1.18, 1), 220);
    }
  }

  function oyunuBaslat() {
    skor = 0;
    skorRozet.textContent = "⭐ 0/4";
    gorevYukle(0);
  }

  // --- Boyutlandırma ---
  const elCtx = elCanvas.getContext("2d");
  function boyutla() {
    const w = sarmalayici.clientWidth || 360;
    const h = sarmalayici.clientHeight || 440;
    renderer.setSize(w, h, false);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    elCanvas.width = Math.floor(w * dpr);
    elCanvas.height = Math.floor(h * dpr);
    elCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera.aspect = w / h;
    // Dikey telefon ekranlarında 3 portalın sığması için mesafeyi otomatik ayarla
    camera.position.z = w < h ? 6.8 : 5.2;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla);
  ro.observe(sarmalayici);
  boyutla();

  // --- Dokunmatik / Fare Yedek Kontrolü ---
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const duzlem = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const nokta3B = new THREE.Vector3();
  let fareSurukle = false;

  renderer.domElement.addEventListener("pointerdown", e => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const pVur = ray.intersectObjects(portallar, false);
    if (pVur.length) {
      cevapKontrol(pVur[0].object.userData.portalId, pVur[0].object);
      return;
    }
    if (!finalModu && ray.intersectObjects(hayvanGrubu.children, true).length) {
      fareSurukle = true;
      ses.sec();
    }
  });

  renderer.domElement.addEventListener("pointermove", e => {
    if (!fareSurukle || finalModu) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    ray.ray.intersectPlane(duzlem, nokta3B);
    hayvanGrubu.position.lerp(nokta3B, 0.35);
  });

  renderer.domElement.addEventListener("pointerup", () => {
    if (!fareSurukle) return;
    fareSurukle = false;
    for (const p of portallar) {
      if (hayvanGrubu.position.distanceTo(p.position) < 1.05) {
        cevapKontrol(p.userData.portalId, p);
        return;
      }
    }
  });

  // --- Kamera & MediaPipe El Takibi ---
  let kameraAkis = null, kameraVideo = null, kameraYonu = "environment";
  let elTakipci = null, elModu = false, sonElMs = 0, sonVideoT = -1;
  const tanima = new ElHareketTanima();
  const jiro = new JiroskopAR();
  const bazKamPos = new THREE.Vector3(0, 0.45, 5.2);
  const bazKamHedef = new THREE.Vector3(0, 0.05, 0);

  function kameraCevir() {
    kameraYonu = kameraYonu === "environment" ? "user" : "environment";
    jiro.onKameraAyarla(kameraYonu === "user");
    if (kameraAkis) kameraAc(false);
  }

  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    jiro.kapat();
    elModu = false;
    hayvanTutuldu = false;
    elKure.visible = false;
    elCanvas.classList.add("gizli");
    elDurum.classList.add("gizli");
    sarmalayici.classList.remove("tam-ekran");
    document.body.style.overflow = "";
    elCtx.clearRect(0, 0, elCanvas.width, elCanvas.height);
    kameraBtn.textContent = "🖐️ AR Kamerayla Oyna";
    setTimeout(boyutla, 60);
  }

  async function kameraAc(tamEkran = true) {
    if (!(await kameraIzniOnayla())) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      alert("Kamera desteklenmiyor. Ekrana dokunarak oynayabilirsin!");
      return;
    }
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }

    kameraBtn.disabled = true;
    kameraBtn.textContent = "Kamera açılıyor…";
    try {
      kameraAkis = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: kameraYonu }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      const aynali = kameraYonu === "user";
      kameraVideo = el("video", {
        autoplay: "", playsinline: "", muted: "",
        style: `position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;border-radius:inherit;${aynali ? "transform:scaleX(-1);" : ""}`
      });
      kameraVideo.srcObject = kameraAkis;
      jiro.baslat(aynali);
      if (tamEkran) sarmalayici.classList.add("tam-ekran");
      document.body.style.overflow = "hidden";
      sarmalayici.prepend(kameraVideo);
      await kameraVideo.play().catch(() => {});

      elCanvas.classList.remove("gizli");
      elDurum.classList.remove("gizli");
      elDurum.textContent = "⏳ El takibi…";
      ipucu.textContent = "☝️ Portala dokun · 🤏 Hayvanı tut & taşı · 👋 El salla!";
      kameraBtn.textContent = "✖ Kamerayı kapat";
      setTimeout(boyutla, 60);

      elModu = true;
      sonVideoT = -1;
      tanima.sifirla();
      if (!elTakipci) elTakipci = await elTakipciOlustur();
      elDurum.textContent = "🖐️ Elini Göster";
    } catch (e) {
      kameraKapat();
      alert("Kamera açılamadı: " + e.message);
    } finally {
      kameraBtn.disabled = false;
    }
  }

  function elIsle(simdiMs) {
    if (!elModu || !elTakipci || !kameraVideo || kameraVideo.readyState < 2) return;
    if (simdiMs - sonElMs < 48) return;
    sonElMs = simdiMs;
    if (kameraVideo.currentTime === sonVideoT) return;
    sonVideoT = kameraVideo.currentTime;

    const sonuc = elTakipci.detectForVideo(kameraVideo, simdiMs);
    const w = sarmalayici.clientWidth, h = sarmalayici.clientHeight;
    if (!sonuc.landmarks || !sonuc.landmarks.length) {
      elCtx.clearRect(0, 0, w, h);
      elKure.visible = false;
      hayvanTutuldu = false;
      tanima.sifirla();
      return;
    }

    const aynali = kameraYonu === "user";
    const lm = sonuc.landmarks[0].map(p =>
      coverKoordinat(p, kameraVideo.videoWidth, kameraVideo.videoHeight, w, h, aynali)
    );
    const sn = simdiMs * 0.001;
    const hareket = tanima.tani(lm, sn);
    iskeletCiz(elCtx, lm, w, h, hareket);
    elDurum.textContent = hareketEtiketi(hareket);

    const pt = (hareket === EL_HAREKET.Tut || hareket === EL_HAREKET.Tasi)
      ? kiskacOrtasi(lm)
      : (hareket === EL_HAREKET.Selamla ? avucMerkezi(lm) : lm[8]);

    ndc.set(pt.x * 2 - 1, -(pt.y * 2 - 1));
    ray.setFromCamera(ndc, camera);
    ray.ray.intersectPlane(duzlem, nokta3B);
    elKure.visible = true;
    elKure.position.copy(nokta3B);
    elKure.material.color.setHex(
      hareket === EL_HAREKET.Tut || hareket === EL_HAREKET.Tasi ? 0xfbbf24 :
      hareket === EL_HAREKET.Selamla ? 0x34d399 : 0x38bdf8
    );

    if (hareket === EL_HAREKET.Selamla && sn - sonSelamZamani > 1.8) {
      sonSelamZamani = sn;
      hayvanSpinTimer = 0.9;
      ses.selam();
      yildizPatlat(new THREE.Vector3(0, 0.3, 0), 0x34d399, 14);
      if (!finalModu) oku(`${GOREVLER[gorevIdx].ad} sana merhaba diyor!`);
      return;
    }

    if (finalModu) return;

    if (hareket === EL_HAREKET.Tut || hareket === EL_HAREKET.Tasi) {
      hayvanTutuldu = true;
      hayvanGrubu.position.lerp(nokta3B, 0.32);
      for (const p of portallar) {
        if (hayvanGrubu.position.distanceTo(p.position) < 1.0) {
          cevapKontrol(p.userData.portalId, p);
          return;
        }
      }
    } else if (hareket === EL_HAREKET.Birak) {
      hayvanTutuldu = false;
    } else if (hareket === EL_HAREKET.Sec && sn - sonSecimZamani > 0.9) {
      const pVur = ray.intersectObjects(portallar, false);
      if (pVur.length) {
        sonSecimZamani = sn;
        cevapKontrol(pVur[0].object.userData.portalId, pVur[0].object);
      }
    }
  }

  // --- Ana Render Döngüsü ---
  const clock = new THREE.Clock();
  function dongu(simdiMs) {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = simdiMs * 0.001;
    elIsle(simdiMs || performance.now());
    if (jiro.aktif) {
      bazKamPos.z = camera.position.z;
      jiro.uygulaKamera(camera, bazKamPos, bazKamHedef, dt);
    }

    for (const m of aktifMixerlar) m.update(dt);

    if (finalModu) {
      finalGrubu.rotation.y += dt * 0.48;
    } else {
      const gr = GOREVLER[gorevIdx];
      if (!hayvanTutuldu && !fareSurukle) {
        hayvanGrubu.position.x = THREE.MathUtils.lerp(hayvanGrubu.position.x, Math.sin(t * 0.7) * 0.25, dt * 3);
        hayvanGrubu.position.y = THREE.MathUtils.lerp(hayvanGrubu.position.y, gr.baseY + Math.sin(t * 1.9) * 0.12, dt * 4);
      }
      if (hayvanSpinTimer > 0) {
        hayvanSpinTimer = Math.max(0, hayvanSpinTimer - dt);
        hayvanGrubu.rotation.y += dt * 6.5;
      } else {
        hayvanGrubu.rotation.y = Math.sin(t * 0.55) * 0.25;
      }
      for (const p of portallar) {
        p.position.y = p.userData.bazY + Math.sin(t * 2.2 + p.userData.faz) * 0.08;
      }
    }

    for (let i = parcaciklar.length - 1; i >= 0; i--) {
      const pt = parcaciklar[i];
      pt.life -= dt;
      pt.v.y -= 4.2 * dt;
      pt.m.position.addScaledVector(pt.v, dt);
      pt.m.rotation.x += dt * 5;
      pt.m.rotation.y += dt * 4;
      pt.m.material.opacity = Math.max(0, pt.life / 0.9);
      if (pt.life <= 0) {
        scene.remove(pt.m);
        pt.m.material.dispose();
        parcaciklar.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  await gorevYukle(0);
  raf = requestAnimationFrame(dongu);

  return () => {
    calisiyor = false;
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    kameraKapat();
    gruplariTemizle();
    renderer.dispose();
  };
}
