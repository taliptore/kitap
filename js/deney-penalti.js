// 3B Ayakla Penaltı AR Oyunu (MediaPipe PoseLandmarker + Parmakla Kaydırma Yedeği)
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";
import { kameraIzniOnayla } from "./gizlilik.js";
import { pozKalibrasyonKontrol, kalibrasyonRozetiOlustur } from "./saglik-kalibrasyon.js";
import { coverKoordinat } from "./el-takibi.js";
import { JiroskopAR } from "./jiroskop-ar.js";
import {
  AyakTekmeTakipci,
  bacakIskeletCiz,
  pozTakipciOlustur
} from "./ayak-takibi.js";

const TOPLAM_ATIS = 5;

function futbolTopDokusu() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#f8fafc";
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#111827";
  const merkezler = [
    [64, 64], [192, 64], [320, 64], [448, 64],
    [128, 128], [256, 128], [384, 128], [0, 128], [512, 128],
    [64, 192], [192, 192], [320, 192], [448, 192]
  ];
  for (const [x, y] of merkezler) {
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * 26;
      const py = y + Math.sin(a) * 26;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function sesEfekt() {
  let ctx = null;
  const ac = () => {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    } catch {}
    return ctx;
  };
  const cal = (f, sure = 0.14, tip = "sine", vol = 0.14, sonF = null, gec = 0) => {
    const c = ac(); if (!c) return;
    const t = c.currentTime + gec;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tip; o.frequency.setValueAtTime(f, t);
    if (sonF) o.frequency.exponentialRampToValueAtTime(sonF, t + sure);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + sure);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + sure + 0.02);
  };
  return {
    tekme() { cal(175, 0.11, "triangle", 0.22, 65); },
    direk() { cal(640, 0.22, "square", 0.08, 320); },
    kurtaris() { cal(340, 0.14, "triangle", 0.14, 180); cal(210, 0.16, "sine", 0.12, 130, 0.1); },
    gol() {
      cal(523, 0.14, "triangle", 0.16);
      cal(659, 0.14, "triangle", 0.16, null, 0.1);
      cal(784, 0.18, "triangle", 0.18, null, 0.2);
      cal(1046, 0.34, "triangle", 0.18, null, 0.32);
    },
    duduk() { cal(2200, 0.18, "sine", 0.08, 2400); }
  };
}

export async function baslat(kap, dersId) {
  const ses = sesEfekt();
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:460px;background:linear-gradient(180deg,#0c4a6e 0%,#0369a1 45%,#15803d 47%,#14532d 100%)"
  });
  const ayakCanvas = el("canvas", { class: "el-iskelet gizli" });
  const mesajRozet = el("div", {
    class: "el-rozet",
    style: "font-size:15px;padding:8px 14px;border-color:#10b981"
  }, "⚽ Hazır! Topu kaleye yolla!");
  const skorRozet = el("span", { class: "el-rozet", style: "border-color:#facc15" }, "⚽ 0  🧤 0  ·  1/5");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" },
    mesajRozet,
    el("div", { class: "el-butonlar" }, skorRozet, cevirBtn, kapatBtn)
  );
  const ipucu = el("div", { class: "sahne-ipucu", style: "font-size:14px;font-weight:700" },
    "👆 Parmağınla topu yukarı kaydır veya 👟 Ayakla AR Kamerayı aç!");
  const yeniMacBtn = el("button", {
    class: "dugme gizli",
    style: "position:absolute;bottom:52px;left:50%;transform:translateX(-50%);z-index:5;background:#10b981;font-size:17px;padding:12px 24px",
    onclick: () => macBaslat()
  }, "🔁 Yeni Penaltı Maçı");

  sarmalayici.append(ayakCanvas, hud, yeniMacBtn, ipucu);
  const kalibRozet = kalibrasyonRozetiOlustur(sarmalayici);

  const kameraBtn = el("button", {
    class: "dugme",
    style: "background:#10b981",
    onclick: () => kameraAc(true)
  }, "👟 Ayakla AR Kamerayı Aç");
  const resetBtn = el("button", {
    class: "dugme ikincil",
    onclick: () => macBaslat()
  }, "🔁 Yeni Maç");

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "⚽ AR Ayakla Penaltı: Kaleci Robo-Dost"),
    el("p", { class: "soluk", style: "margin:4px 0 10px" },
      "Telefonu yere/masaya yaslayıp 1.5–2 metre geri çekil! Ayakların ekranda parlayacak; ayağını 3B topa savur ve kaleci Robo-Dost'a gol at!"),
    sarmalayici,
    el("div", { class: "dugmeler", style: "margin-top:12px" }, kameraBtn, resetBtn)
  ));

  // --- Three.js Sahne ---
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.domElement.style.cssText = "position:relative;z-index:1;width:100%;height:100%;display:block;touch-action:none";
  sarmalayici.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 60);
  camera.position.set(0, 0.62, 4.4);
  camera.lookAt(0, 0.08, -2.5);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1e3a2f, 1.5));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.2);
  gunes.position.set(2.5, 5.5, 4.5);
  scene.add(gunes);

  // 3B Kale (Genişlik: 4.6, Yükseklik: 2.25, z = -3.8)
  const KALE_Z = -3.8;
  const KALE_YARI_EN = 2.3;
  const KALE_UST_Y = 1.25;
  const ZEMIN_Y = -1.0;

  const kaleGrubu = new THREE.Group();
  const direkMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.2 });
  const direkGeo = new THREE.CylinderGeometry(0.09, 0.09, KALE_UST_Y - ZEMIN_Y, 16);
  const solDirek = new THREE.Mesh(direkGeo, direkMat);
  solDirek.position.set(-KALE_YARI_EN, (KALE_UST_Y + ZEMIN_Y) * 0.5, KALE_Z);
  const sagDirek = solDirek.clone();
  sagDirek.position.x = KALE_YARI_EN;
  const ustDirek = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, KALE_YARI_EN * 2 + 0.16, 16), direkMat);
  ustDirek.rotation.z = Math.PI / 2;
  ustDirek.position.set(0, KALE_UST_Y, KALE_Z);

  const fileMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
  const fileArka = new THREE.Mesh(new THREE.PlaneGeometry(KALE_YARI_EN * 2, KALE_UST_Y - ZEMIN_Y, 14, 8), fileMat);
  fileArka.position.set(0, (KALE_UST_Y + ZEMIN_Y) * 0.5, KALE_Z - 1.15);
  const fileUst = new THREE.Mesh(new THREE.PlaneGeometry(KALE_YARI_EN * 2, 1.15, 14, 5), fileMat);
  fileUst.rotation.x = Math.PI / 2;
  fileUst.position.set(0, KALE_UST_Y, KALE_Z - 0.575);
  const fileSol = new THREE.Mesh(new THREE.PlaneGeometry(1.15, KALE_UST_Y - ZEMIN_Y, 5, 8), fileMat);
  fileSol.rotation.y = Math.PI / 2;
  fileSol.position.set(-KALE_YARI_EN, (KALE_UST_Y + ZEMIN_Y) * 0.5, KALE_Z - 0.575);
  const fileSag = fileSol.clone();
  fileSag.position.x = KALE_YARI_EN;

  // Penaltı noktası halkası
  const noktaHalka = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.42, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
  );
  noktaHalka.rotation.x = -Math.PI / 2;
  noktaHalka.position.set(0, ZEMIN_Y + 0.01, 1.35);

  kaleGrubu.add(solDirek, sagDirek, ustDirek, fileArka, fileUst, fileSol, fileSag, noktaHalka);
  scene.add(kaleGrubu);

  // 3B Futbol Topu
  const TOP_YARICAP = 0.28;
  const TOP_BAS = new THREE.Vector3(0, ZEMIN_Y + TOP_YARICAP, 1.35);
  const top = new THREE.Mesh(
    new THREE.SphereGeometry(TOP_YARICAP, 28, 28),
    new THREE.MeshStandardMaterial({ map: futbolTopDokusu(), roughness: 0.38, metalness: 0.08 })
  );
  top.position.copy(TOP_BAS);
  scene.add(top);

  // 3B Kaleci Robo-Dost
  let kaleciMixer = null;
  let kaleciAksiyon = new Map();
  let kaleciAktif = null;
  const kaleciGrubu = new THREE.Group();
  kaleciGrubu.position.set(0, ZEMIN_Y, -3.25);
  scene.add(kaleciGrubu);

  function kaleciAnim(ad, tekSefer = false) {
    if (!kaleciMixer || !kaleciAksiyon.has(ad)) return;
    const next = kaleciAksiyon.get(ad);
    if (tekSefer) {
      next.reset().setLoop(THREE.LoopOnce, 1);
      next.clampWhenFinished = true;
      next.fadeIn(0.15).play();
    } else {
      next.setLoop(THREE.LoopRepeat, Infinity);
      next.clampWhenFinished = false;
      next.reset().fadeIn(0.18).play();
    }
    if (kaleciAktif && kaleciAktif !== next) kaleciAktif.fadeOut(0.18);
    kaleciAktif = next;
  }

  try {
    const gltf = await new GLTFLoader().loadAsync("modeller/RobotExpressive.glb" + new URL(import.meta.url).search);
    const km = gltf.scene;
    const box = new THREE.Box3().setFromObject(km);
    const size = new THREE.Vector3();
    box.getSize(size);
    const sc = size.y > 0.001 ? 1.85 / size.y : 1;
    km.scale.multiplyScalar(sc);
    km.updateMatrixWorld(true);
    const sb = new THREE.Box3().setFromObject(km);
    const ctr = new THREE.Vector3();
    sb.getCenter(ctr);
    km.position.x -= ctr.x;
    km.position.z -= ctr.z;
    km.position.y -= sb.min.y;
    kaleciGrubu.add(km);

    kaleciMixer = new THREE.AnimationMixer(km);
    for (const c of gltf.animations) kaleciAksiyon.set(c.name, kaleciMixer.clipAction(c));
    kaleciAnim("Idle", false);
  } catch (e) {
    console.warn("Kaleci GLB yüklenemedi:", e);
  }

  // Konfeti parçacıkları
  const konfeti = [];
  const kGeo = new THREE.OctahedronGeometry(0.085, 0);
  function konfetiPatlat(konum, renk = 0xfacc15, adet = 24) {
    const palet = [renk, 0x38bdf8, 0xf472b6, 0x34d399, 0xffffff];
    for (let i = 0; i < adet; i++) {
      const m = new THREE.Mesh(kGeo, new THREE.MeshBasicMaterial({ color: palet[i % palet.length], transparent: true, opacity: 1 }));
      m.position.copy(konum);
      const a = (Math.PI * 2 * i) / adet + Math.random() * 0.4;
      const h = 2 + Math.random() * 3.2;
      scene.add(m);
      konfeti.push({ m, v: new THREE.Vector3(Math.cos(a) * h, 2 + Math.random() * 2.5, Math.sin(a) * h * 0.6), life: 1.1 });
    }
  }

  // --- Maç Durumu ---
  let durum = "hazir"; // "hazir" | "ucus" | "bekle" | "bitti"
  let atis = 0, gol = 0, kurtaris = 0;
  let topHiz = new THREE.Vector3();
  let kaleciHedefX = 0;
  let fileTitresim = 0;
  let calisiyor = true, raf = null;

  function skorGuncelle() {
    const gosterAtis = Math.min(atis + (durum === "bitti" ? 0 : 1), TOPLAM_ATIS);
    skorRozet.textContent = `⚽ ${gol}  🧤 ${kurtaris}  ·  ${gosterAtis}/${TOPLAM_ATIS}`;
  }

  function topSifirla() {
    top.position.copy(TOP_BAS);
    top.rotation.set(0, 0, 0);
    topHiz.set(0, 0, 0);
    kaleciGrubu.position.set(0, ZEMIN_Y, -3.25);
    kaleciGrubu.rotation.set(0, 0, 0);
    kaleciHedefX = 0;
    kaleciAnim("Idle", false);
    if (atis >= TOPLAM_ATIS) {
      durum = "bitti";
      yeniMacBtn.classList.remove("gizli");
      mesajRozet.textContent = `🏆 Maç Bitti! Skor: ${gol} Gol / ${kurtaris} Kurtarış`;
      oku(`Maç bitti! Beş atışta ${gol} gol attın!`);
      tebrik();
      ilerlemeYaz(dersId, "deney", true);
    } else {
      durum = "hazir";
      mesajRozet.textContent = "⚽ Hazır! Ayağını savur veya topu kaydır!";
    }
    skorGuncelle();
  }

  function macBaslat() {
    atis = 0; gol = 0; kurtaris = 0;
    yeniMacBtn.classList.add("gizli");
    ses.duduk();
    topSifirla();
  }

  function sutCek(yonX, guc = 0.78) {
    if (durum !== "hazir") return;
    durum = "ucus";
    atis += 1;
    skorGuncelle();
    ses.tekme();

    const clX = THREE.MathUtils.clamp(yonX, -1, 1);
    const clG = THREE.MathUtils.clamp(guc, 0.45, 1.0);
    const hizZ = -(8.8 + clG * 3.8);
    topHiz.set(clX * 4.4, 2.3 + clG * 1.9, hizZ);

    // Kaleci Robo-Dost yapay zekâsı: %60 doğru köşe tahmini (eğlenceli çocuk dengesi!)
    const dogruTahmin = Math.random() < 0.6;
    kaleciHedefX = dogruTahmin
      ? THREE.MathUtils.clamp(clX * 1.95, -1.7, 1.7)
      : (clX >= 0 ? -1.45 : 1.45);
    kaleciAnim("Running", false);
    mesajRozet.textContent = "🚀 ŞUT!";
  }

  function sonucVer(tur, metin) {
    durum = "bekle";
    if (tur === "gol") {
      gol += 1;
      fileTitresim = 1.0;
      ses.gol();
      konfetiPatlat(new THREE.Vector3(top.position.x, 0.4, KALE_Z + 0.2), 0xfacc15, 28);
      kaleciAnim("No", true);
    } else if (tur === "kurtaris") {
      kurtaris += 1;
      ses.kurtaris();
      kaleciAnim("Dance", true);
    } else {
      ses.direk();
      kaleciAnim("ThumbsUp", true);
    }
    mesajRozet.textContent = metin;
    oku(metin.replace(/[⚽🧤🎉🥅]/g, ""));
    skorGuncelle();
    setTimeout(topSifirla, 2100);
  }

  // --- Dokunmatik / Fareyle Kaydırarak Şut ---
  let baslangic = null;
  renderer.domElement.addEventListener("pointerdown", e => {
    baslangic = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  renderer.domElement.addEventListener("pointerup", e => {
    if (!baslangic || durum !== "hazir") return;
    const dx = e.clientX - baslangic.x;
    const dy = e.clientY - baslangic.y;
    const dt = Math.max(80, performance.now() - baslangic.t);
    baslangic = null;
    if (dy > -22 && Math.hypot(dx, dy) < 28) {
      // Hızlı dokunuşta rastgele güzel şut
      sutCek((Math.random() - 0.5) * 1.4, 0.78);
      return;
    }
    const yonX = THREE.MathUtils.clamp(dx / 130, -1, 1);
    const guc = THREE.MathUtils.clamp(Math.hypot(dx, dy) / (dt * 0.9), 0.5, 1.0);
    sutCek(yonX, guc);
  });

  // --- Boyutlandırma ---
  const ayakCtx = ayakCanvas.getContext("2d");
  function boyutla() {
    const w = sarmalayici.clientWidth || 360;
    const h = sarmalayici.clientHeight || 460;
    renderer.setSize(w, h, false);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    ayakCanvas.width = Math.floor(w * dpr);
    ayakCanvas.height = Math.floor(h * dpr);
    ayakCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera.aspect = w / h;
    camera.position.z = w < h ? 5.3 : 4.4;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla);
  ro.observe(sarmalayici);
  boyutla();

  // --- Kamera & PoseLandmarker Ayak Takibi ---
  let kameraAkis = null, kameraVideo = null, kameraYonu = "user";
  let pozTakipci = null, pozModu = false, sonPozMs = 0, sonVideoT = -1;
  const ayakTakip = new AyakTekmeTakipci();
  const jiro = new JiroskopAR();
  const bazKamPos = new THREE.Vector3(0, 0.62, 4.4);
  const bazKamHedef = new THREE.Vector3(0, 0.08, -2.5);

  function kameraCevir() {
    kameraYonu = kameraYonu === "user" ? "environment" : "user";
    jiro.onKameraAyarla(kameraYonu === "user");
    if (kameraAkis) kameraAc(false);
  }

  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    jiro.kapat();
    pozModu = false;
    ayakTakip.sifirla();
    ayakCanvas.classList.add("gizli");
    kalibRozet.gizle();
    sarmalayici.classList.remove("tam-ekran");
    document.body.style.overflow = "";
    ayakCtx.clearRect(0, 0, ayakCanvas.width, ayakCanvas.height);
    kameraBtn.textContent = "👟 Ayakla AR Kamerayı Aç";
    setTimeout(boyutla, 60);
  }

  async function kameraAc(tamEkran = true) {
    if (!(await kameraIzniOnayla())) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      alert("Kamera desteklenmiyor. Parmağınla topu kaydırarak şut çekebilirsin!");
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

      ayakCanvas.classList.remove("gizli");
      ipucu.textContent = "👟 Geri çekil! Ayakların görününce topa tekme at!";
      kameraBtn.textContent = "✖ Kamerayı kapat";
      setTimeout(boyutla, 60);

      pozModu = true;
      sonVideoT = -1;
      ayakTakip.sifirla();
      if (!pozTakipci) {
        mesajRozet.textContent = "⏳ Ayak algılama yükleniyor…";
        pozTakipci = await pozTakipciOlustur();
      }
      mesajRozet.textContent = "👟 Ayaklarını göster ve topa vur!";
    } catch (e) {
      kameraKapat();
      alert("Kamera açılamadı: " + e.message);
    } finally {
      kameraBtn.disabled = false;
    }
  }

  const projTmp = new THREE.Vector3();
  function topEkranKonumu() {
    projTmp.copy(top.position).project(camera);
    return { x: (projTmp.x + 1) * 0.5, y: (1 - projTmp.y) * 0.5 };
  }

  function pozIsle(simdiMs) {
    if (!pozModu || !pozTakipci || !kameraVideo || kameraVideo.readyState < 2) return;
    if (simdiMs - sonPozMs < 48) return;
    sonPozMs = simdiMs;
    if (kameraVideo.currentTime === sonVideoT) return;
    sonVideoT = kameraVideo.currentTime;

    const sonuc = pozTakipci.detectForVideo(kameraVideo, simdiMs);
    const w = sarmalayici.clientWidth, h = sarmalayici.clientHeight;
    const topEk = topEkranKonumu();

    if (!sonuc.landmarks || !sonuc.landmarks.length) {
      bacakIskeletCiz(ayakCtx, null, null, topEk, w, h, durum === "hazir", simdiMs);
      kalibRozet.goster(pozKalibrasyonKontrol(null, "ayak"));
      return;
    }

    const aynali = kameraYonu === "user";
    const lm = sonuc.landmarks[0].map(p => ({
      ...coverKoordinat(p, kameraVideo.videoWidth, kameraVideo.videoHeight, w, h, aynali),
      visibility: p.visibility ?? 1
    }));
    kalibRozet.goster(pozKalibrasyonKontrol(lm, "ayak"));
    const iz = ayakTakip.guncelle(lm, durum === "hazir" ? topEk : null, simdiMs * 0.001);
    bacakIskeletCiz(ayakCtx, lm, iz, topEk, w, h, durum === "hazir", simdiMs);

    if (iz.tekme && durum === "hazir") {
      sutCek(iz.tekme.yonX, iz.tekme.guc);
    }
  }

  // --- Render ve Fizik Döngüsü ---
  const clock = new THREE.Clock();
  function dongu(simdiMs) {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = simdiMs * 0.001;
    pozIsle(simdiMs || performance.now());
    if (jiro.aktif) {
      bazKamPos.z = camera.position.z;
      jiro.uygulaKamera(camera, bazKamPos, bazKamHedef, dt);
    }

    if (kaleciMixer) kaleciMixer.update(dt);

    if (durum === "hazir") {
      kaleciGrubu.position.x = Math.sin(t * 1.4) * 0.65;
    } else if (durum === "ucus") {
      topHiz.y -= 7.2 * dt;
      top.position.addScaledVector(topHiz, dt);
      top.rotation.x += topHiz.z * dt * 1.8;
      top.rotation.z -= topHiz.x * dt * 1.5;

      // Kaleci atlayışı
      kaleciGrubu.position.x = THREE.MathUtils.lerp(kaleciGrubu.position.x, kaleciHedefX, Math.min(1, dt * 6.5));
      kaleciGrubu.rotation.z = THREE.MathUtils.clamp((kaleciGrubu.position.x - kaleciHedefX) * 0.35, -0.45, 0.45);

      // Kaleci kurtarış kontrolü
      if (
        top.position.z <= -2.95 &&
        top.position.z >= -3.55 &&
        Math.abs(top.position.x - kaleciGrubu.position.x) < 0.72 &&
        top.position.y < 1.05
      ) {
        topHiz.z = 3.5;
        topHiz.y = 2.1;
        sonucVer("kurtaris", "🧤 Kaleci Robo-Dost Kurtardı!");
      } else if (top.position.z <= KALE_Z) {
        // Kale çizgisi kontrolü
        if (Math.abs(top.position.x) < KALE_YARI_EN - 0.16 && top.position.y < KALE_UST_Y - 0.12) {
          sonucVer("gol", "🎉 GOOOOL! Harika Şut!");
        } else {
          sonucVer("disari", "🥅 Direkten veya Dışarı! Tekrar dene!");
        }
      }
    } else if (durum === "bekle") {
      topHiz.y -= 8.0 * dt;
      top.position.addScaledVector(topHiz, dt);
      if (top.position.y < ZEMIN_Y + TOP_YARICAP) {
        top.position.y = ZEMIN_Y + TOP_YARICAP;
        topHiz.y *= -0.5;
        topHiz.x *= 0.8;
        topHiz.z *= 0.8;
      }
    }

    if (fileTitresim > 0) {
      fileTitresim = Math.max(0, fileTitresim - dt * 1.6);
      fileArka.position.z = KALE_Z - 1.15 - Math.sin(t * 28) * 0.12 * fileTitresim;
    }

    for (let i = konfeti.length - 1; i >= 0; i--) {
      const k = konfeti[i];
      k.life -= dt;
      k.v.y -= 4.5 * dt;
      k.m.position.addScaledVector(k.v, dt);
      k.m.rotation.x += dt * 5;
      k.m.rotation.y += dt * 4;
      k.m.material.opacity = Math.max(0, k.life / 1.1);
      if (k.life <= 0) { scene.remove(k.m); k.m.material.dispose(); konfeti.splice(i, 1); }
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  macBaslat();
  raf = requestAnimationFrame(dongu);

  return () => {
    calisiyor = false;
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    kameraKapat();
    if (kaleciMixer) kaleciMixer.stopAllAction();
    renderer.dispose();
  };
}
