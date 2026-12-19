// 3B Salon Ortası AR Basketbol Oyunu (MediaPipe El Takibi + Parmakla Kaydırma Yedeği)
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

const HEDEF_PUAN = 10;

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
    tut() { cal(280, 0.08, "sine", 0.12, 460); },
    firlat() { cal(360, 0.14, "triangle", 0.12, 180); },
    sekme(sid = 0.5) { cal(125 + sid * 60, 0.09, "sine", Math.min(0.18, 0.06 + sid * 0.1), 68); },
    basket(seri = 1) {
      const b = 523.25 * Math.min(1.35, 1 + (seri - 1) * 0.08);
      cal(b, 0.12, "triangle", 0.15);
      cal(b * 1.25, 0.12, "triangle", 0.15, null, 0.09);
      cal(b * 1.5, 0.24, "triangle", 0.17, null, 0.18);
    },
    selam() { cal(620, 0.1, "sine", 0.11, 880); cal(880, 0.16, "sine", 0.11, 1080, 0.08); },
    kazan() { [523, 659, 784, 1046, 1318].forEach((f, i) => cal(f, 0.25, "triangle", 0.15, null, i * 0.1)); }
  };
}

export async function baslat(kap, dersId) {
  const ses = sesEfekt();
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:460px;background:radial-gradient(circle at 50% 25%,#1e3a5f,#0f172a 75%)"
  });
  const elCanvas = el("canvas", { class: "el-iskelet gizli" });
  const mesajRozet = el("div", {
    class: "el-rozet",
    style: "font-size:15px;padding:8px 14px;border-color:#f97316"
  }, "🏀 Topu yukarı kaydır veya elinle at!");
  const skorRozet = el("span", { class: "el-rozet", style: "border-color:#facc15" }, "🏀 0 / 10");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" },
    mesajRozet,
    el("div", { class: "el-butonlar" }, skorRozet, cevirBtn, kapatBtn)
  );
  const ipucu = el("div", { class: "sahne-ipucu", style: "font-size:14px;font-weight:700" },
    "👆 Parmağınla topu yukarı kaydır · 🖐️ AR'da 🤏 Tut & 🖐️ Bırak!");
  const tekrarBtn = el("button", {
    class: "dugme gizli",
    style: "position:absolute;bottom:52px;left:50%;transform:translateX(-50%);z-index:5;background:#f97316;font-size:17px;padding:12px 24px",
    onclick: () => oyunSifirla()
  }, "🔁 Yeni Oyun");

  sarmalayici.append(elCanvas, hud, tekrarBtn, ipucu);

  const kameraBtn = el("button", {
    class: "dugme",
    style: "background:#f97316",
    onclick: () => kameraAc(true)
  }, "🖐️ AR Kamerayla Oyna (Salon Potası)");
  const resetBtn = el("button", {
    class: "dugme ikincil",
    onclick: () => oyunSifirla()
  }, "🔁 Skoru Sıfırla");

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🏀 AR Basketbol: Salon Potası"),
    el("p", { class: "soluk", style: "margin:4px 0 10px" },
      "Kameranla salonun ortasına 3B pota koy! Topu elinle tutup potaya fırlat (ya da ekranda yukarı kaydır). 10 puana ulaşınca Robo-Dost seninle kutlama dansı yapar!"),
    sarmalayici,
    el("div", { class: "dugmeler", style: "margin-top:12px" }, kameraBtn, resetBtn)
  ));

  // --- Three.js Sahne ---
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.style.cssText = "position:relative;z-index:1;width:100%;height:100%;display:block;touch-action:none";
  sarmalayici.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 60);
  camera.position.set(0, 0.55, 4.7);
  camera.lookAt(0, 0.45, -2.5);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x223344, 1.55));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.2);
  gunes.position.set(3, 5.5, 4.5);
  scene.add(gunes);

  const ZEMIN_Y = -1.25;
  const POTA_Z = -3.1;
  const CEMBER_Y = 1.15;
  const CEMBER_Z = POTA_Z + 0.52;
  const CEMBER_R = 0.52;

  // 3B Basketbol Potası
  const potaGrubu = new THREE.Group();
  const direkMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.32 });
  const panyaMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.08 });
  const turuncuMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.38 });
  const fileMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, wireframe: true, transparent: true, opacity: 0.78 });

  const direk = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 2.85, 16), direkMat);
  direk.position.set(0, ZEMIN_Y + 1.425, POTA_Z - 0.18);
  const taban = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.1, 20), direkMat);
  taban.position.set(0, ZEMIN_Y + 0.05, POTA_Z - 0.18);
  const panya = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.32, 0.09), panyaMat);
  panya.position.set(0, 1.62, POTA_Z);
  const kare = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.58, 0.03), turuncuMat);
  kare.position.set(0, 1.42, POTA_Z + 0.055);
  const cember = new THREE.Mesh(new THREE.TorusGeometry(CEMBER_R, 0.045, 14, 32), turuncuMat);
  cember.rotation.x = Math.PI / 2;
  cember.position.set(0, CEMBER_Y, CEMBER_Z);
  const file = new THREE.Mesh(new THREE.CylinderGeometry(CEMBER_R * 0.96, CEMBER_R * 0.6, 0.66, 12, 3, true), fileMat);
  file.position.set(0, CEMBER_Y - 0.33, CEMBER_Z);

  potaGrubu.add(direk, taban, panya, kare, cember, file);
  scene.add(potaGrubu);

  // 3B Basketbol Topu
  const TOP_R = 0.28;
  const TOP_BAS = new THREE.Vector3(0, -0.45, 1.25);
  const top = new THREE.Mesh(
    new THREE.SphereGeometry(TOP_R, 28, 28),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.48, metalness: 0.06 })
  );
  const cizgiMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  const c1 = new THREE.Mesh(new THREE.TorusGeometry(TOP_R + 0.004, 0.012, 6, 28), cizgiMat);
  const c2 = c1.clone();
  c2.rotation.y = Math.PI / 2;
  top.add(c1, c2);
  top.position.copy(TOP_BAS);
  scene.add(top);

  // 3B El İmleç Küresi
  const elKure = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 18, 18),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
  );
  elKure.visible = false;
  scene.add(elKure);

  // Kenarda Tezahürat Yapan Robo-Dost
  let roboMixer = null;
  let roboAksiyon = new Map();
  let roboAktif = null;
  const roboGrubu = new THREE.Group();
  roboGrubu.position.set(-1.55, ZEMIN_Y, -2.55);
  roboGrubu.rotation.y = 0.45;
  scene.add(roboGrubu);

  function roboAnim(ad, tekSefer = false) {
    if (!roboMixer || !roboAksiyon.has(ad)) return;
    const next = roboAksiyon.get(ad);
    if (tekSefer) {
      next.reset().setLoop(THREE.LoopOnce, 1);
      next.clampWhenFinished = true;
      next.fadeIn(0.15).play();
    } else {
      next.setLoop(THREE.LoopRepeat, Infinity);
      next.clampWhenFinished = false;
      next.reset().fadeIn(0.2).play();
    }
    if (roboAktif && roboAktif !== next) roboAktif.fadeOut(0.2);
    roboAktif = next;
  }

  try {
    const gltf = await new GLTFLoader().loadAsync("modeller/RobotExpressive.glb" + new URL(import.meta.url).search);
    const km = gltf.scene;
    const box = new THREE.Box3().setFromObject(km);
    const size = new THREE.Vector3();
    box.getSize(size);
    const sc = size.y > 0.001 ? 1.6 / size.y : 1;
    km.scale.multiplyScalar(sc);
    km.updateMatrixWorld(true);
    const sb = new THREE.Box3().setFromObject(km);
    const ctr = new THREE.Vector3();
    sb.getCenter(ctr);
    km.position.x -= ctr.x;
    km.position.z -= ctr.z;
    km.position.y -= sb.min.y;
    roboGrubu.add(km);

    roboMixer = new THREE.AnimationMixer(km);
    for (const c of gltf.animations) roboAksiyon.set(c.name, roboMixer.clipAction(c));
    roboAnim("Idle", false);
  } catch (e) {
    console.warn("Robo-Dost yüklenemedi:", e);
  }

  // Konfeti parçacıkları
  const konfeti = [];
  const kGeo = new THREE.OctahedronGeometry(0.085, 0);
  function konfetiPatlat(konum, adet = 22) {
    const palet = [0xfacc15, 0xf97316, 0x38bdf8, 0x34d399, 0xffffff];
    for (let i = 0; i < adet; i++) {
      const m = new THREE.Mesh(kGeo, new THREE.MeshBasicMaterial({ color: palet[i % palet.length], transparent: true, opacity: 1 }));
      m.position.copy(konum);
      const a = (Math.PI * 2 * i) / adet + Math.random() * 0.4;
      const h = 1.8 + Math.random() * 3.0;
      scene.add(m);
      konfeti.push({ m, v: new THREE.Vector3(Math.cos(a) * h, 1.8 + Math.random() * 2.4, Math.sin(a) * h * 0.6), life: 1.0 });
    }
  }

  // --- Oyun Durumu & Fizik ---
  let skor = 0, seri = 0, kazandi = false;
  let tutuyor = false, ucus = false, skorBekleme = 0, respawnTimer = 0, fileTitresim = 0;
  let oncekiY = TOP_BAS.y;
  let topHiz = new THREE.Vector3();
  const elGecmis = [];
  let sonAtisZamani = 0, sonSelamZamani = 0;
  let calisiyor = true, raf = null;

  function skorGuncelle() {
    skorRozet.textContent = seri > 1 ? `🏀 ${skor}/${HEDEF_PUAN}  🔥x${seri}` : `🏀 ${skor}/${HEDEF_PUAN}`;
  }

  function topSifirla() {
    tutuyor = false;
    ucus = false;
    respawnTimer = 0;
    top.position.copy(TOP_BAS);
    top.rotation.set(0, 0, 0);
    topHiz.set(0, 0, 0);
    oncekiY = TOP_BAS.y;
  }

  function oyunSifirla() {
    skor = 0; seri = 0; kazandi = false;
    tekrarBtn.classList.add("gizli");
    skorGuncelle();
    topSifirla();
    roboAnim("Idle", false);
    mesajRozet.textContent = "🏀 Hadi! Topu tut ve potaya fırlat!";
  }

  function hizliAtis(yonX = 0, guc = 0.85) {
    if (ucus) return;
    tutuyor = false;
    ucus = true;
    respawnTimer = 3.2;
    const dx = THREE.MathUtils.clamp(yonX, -1, 1);
    const clG = THREE.MathUtils.clamp(guc, 0.55, 1.15);
    // Çocuk dostu potaya yay çizen parabolik atış
    topHiz.set(dx * 2.4 - top.position.x * 0.45, 7.2 + (clG - 0.8) * 2.5, -6.15);
    ses.firlat();
    mesajRozet.textContent = "🚀 Potaya gidiyor!";
  }

  function eldenBirak() {
    if (!tutuyor) return;
    tutuyor = false;
    ucus = true;
    respawnTimer = 3.2;
    let vx = 0, vy = 6.8, vz = -6.0;
    if (elGecmis.length >= 2) {
      const ilk = elGecmis[0], son = elGecmis[elGecmis.length - 1];
      const dt = Math.max(0.02, son.t - ilk.t);
      vx = THREE.MathUtils.clamp((son.p.x - ilk.p.x) / dt * 0.85, -3.5, 3.5);
      vy = THREE.MathUtils.clamp((son.p.y - ilk.p.y) / dt * 0.85 + 5.6, 5.8, 8.8);
      vz = THREE.MathUtils.clamp(-5.8 - Math.abs(vy - 6.8) * 0.4, -7.2, -5.0);
    }
    topHiz.set(vx - top.position.x * 0.35, vy, vz);
    ses.firlat();
    mesajRozet.textContent = "🚀 Harika atış!";
  }

  function basketKaydet() {
    skorBekleme = 1.0;
    respawnTimer = 1.3;
    seri += 1;
    const puan = 2;
    skor += puan;
    fileTitresim = 1.0;
    ses.basket(seri);
    konfetiPatlat(new THREE.Vector3(0, CEMBER_Y, CEMBER_Z), 24);
    roboAnim(seri > 1 ? "Dance" : "Jump", true);
    skorGuncelle();

    if (skor >= HEDEF_PUAN && !kazandi) {
      kazandi = true;
      ses.kazan();
      tekrarBtn.classList.remove("gizli");
      mesajRozet.textContent = `🏆 ŞAMPİYON! ${skor} Puan!`;
      oku("Tebrikler şampiyon! On puana ulaşıp basketbol oyununu kazandın!");
      tebrik();
      ilerlemeYaz(dersId, "deney", true);
    } else {
      mesajRozet.textContent = seri > 1 ? `🔥 BASKET! x${seri} Seri!` : "🎉 BASKET!";
      oku(seri > 1 ? `Basket! ${seri} üst üste!` : "Basket!");
    }
  }

  // --- Dokunmatik / Fare Yedek Kontrolü ---
  let baslangic = null;
  renderer.domElement.addEventListener("pointerdown", e => {
    baslangic = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  renderer.domElement.addEventListener("pointerup", e => {
    if (!baslangic || ucus) return;
    const dx = e.clientX - baslangic.x;
    const dy = e.clientY - baslangic.y;
    const dt = Math.max(80, performance.now() - baslangic.t);
    baslangic = null;
    if (dy > -20 && Math.hypot(dx, dy) < 28) {
      hizliAtis(0, 0.85);
      return;
    }
    const yonX = THREE.MathUtils.clamp(dx / 150, -0.85, 0.85);
    const guc = THREE.MathUtils.clamp(Math.hypot(dx, dy) / (dt * 0.9), 0.65, 1.05);
    hizliAtis(yonX, guc);
  });

  // --- Boyutlandırma ---
  const elCtx = elCanvas.getContext("2d");
  function boyutla() {
    const w = sarmalayici.clientWidth || 360;
    const h = sarmalayici.clientHeight || 460;
    renderer.setSize(w, h, false);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    elCanvas.width = Math.floor(w * dpr);
    elCanvas.height = Math.floor(h * dpr);
    elCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera.aspect = w / h;
    camera.position.z = w < h ? 5.6 : 4.7;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla);
  ro.observe(sarmalayici);
  boyutla();

  // --- Kamera & MediaPipe El Takibi ---
  let kameraAkis = null, kameraVideo = null, kameraYonu = "environment";
  let elTakipci = null, elModu = false, sonElMs = 0, sonVideoT = -1;
  const tanima = new ElHareketTanima();
  const jiro = new JiroskopAR();
  const bazKamPos = new THREE.Vector3(0, 0.55, 4.7);
  const bazKamHedef = new THREE.Vector3(0, 0.45, -2.5);
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const duzlem = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.25);
  const nokta3B = new THREE.Vector3();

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
    elKure.visible = false;
    elCanvas.classList.add("gizli");
    sarmalayici.classList.remove("tam-ekran");
    document.body.style.overflow = "";
    elCtx.clearRect(0, 0, elCanvas.width, elCanvas.height);
    kameraBtn.textContent = "🖐️ AR Kamerayla Oyna (Salon Potası)";
    setTimeout(boyutla, 60);
  }

  async function kameraAc(tamEkran = true) {
    if (!(await kameraIzniOnayla())) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      alert("Kamera desteklenmiyor. Parmağınla topu yukarı kaydırarak atabilirsin!");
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
      ipucu.textContent = "🤏 Topu Tut & 🖐️ Bırak · ☝️ Hızlı Atış · 👋 Robo-Dost'u Selamla!";
      kameraBtn.textContent = "✖ Kamerayı kapat";
      setTimeout(boyutla, 60);

      elModu = true;
      sonVideoT = -1;
      tanima.sifirla();
      if (!elTakipci) {
        mesajRozet.textContent = "⏳ El takibi yükleniyor…";
        elTakipci = await elTakipciOlustur();
      }
      mesajRozet.textContent = "🖐️ Elini göster ve potaya şut at!";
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
      if (tutuyor) eldenBirak();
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

    elGecmis.push({ p: nokta3B.clone(), t: sn });
    while (elGecmis.length > 2 && sn - elGecmis[0].t > 0.16) elGecmis.shift();

    if (hareket === EL_HAREKET.Selamla && sn - sonSelamZamani > 1.8) {
      sonSelamZamani = sn;
      ses.selam();
      roboAnim("Wave", true);
      oku("Merhaba! Hadi bir basket daha atalım!");
      return;
    }

    if (hareket === EL_HAREKET.Tut || hareket === EL_HAREKET.Tasi) {
      if (!ucus && !tutuyor) {
        tutuyor = true;
        ses.tut();
        mesajRozet.textContent = "🤏 Top tutuldu! Yukarı savurup bırak!";
      }
      if (tutuyor) {
        top.position.lerp(nokta3B, 0.45);
      }
    } else if (hareket === EL_HAREKET.Birak && tutuyor) {
      eldenBirak();
    } else if (hareket === EL_HAREKET.Sec && !ucus && !tutuyor && sn - sonAtisZamani > 1.1) {
      if (top.position.distanceTo(nokta3B) < 0.85) {
        sonAtisZamani = sn;
        hizliAtis(0, 0.85);
      }
    } else if (hareket !== EL_HAREKET.Yok && !ucus && !tutuyor) {
      mesajRozet.textContent = hareketEtiketi(hareket);
    }
  }

  // --- Render ve Fizik Döngüsü ---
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

    if (roboMixer) roboMixer.update(dt);
    if (skorBekleme > 0) skorBekleme -= dt;

    if (ucus) {
      topHiz.y -= 9.81 * dt;
      oncekiY = top.position.y;
      top.position.addScaledVector(topHiz, dt);
      top.rotation.x += topHiz.z * dt * 1.9;
      top.rotation.z -= topHiz.x * dt * 1.6;

      // Zemin sekmesi
      if (top.position.y < ZEMIN_Y + TOP_R) {
        top.position.y = ZEMIN_Y + TOP_R;
        if (Math.abs(topHiz.y) > 0.7) ses.sekme(Math.abs(topHiz.y) / 6);
        topHiz.y *= -0.68;
        topHiz.x *= 0.85;
        topHiz.z *= 0.85;
      }

      // Panya sekmesi
      if (
        Math.abs(top.position.x) < 1.12 &&
        top.position.y > 0.9 &&
        top.position.y < 2.35 &&
        top.position.z - TOP_R < POTA_Z + 0.05 &&
        top.position.z > POTA_Z - 0.16 &&
        topHiz.z < 0
      ) {
        top.position.z = POTA_Z + 0.05 + TOP_R;
        topHiz.z *= -0.6;
        ses.sekme(0.5);
      }

      // Çemberden aşağı geçiş (BASKET!)
      const yatayMesafe = Math.hypot(top.position.x, top.position.z - CEMBER_Z);
      if (
        skorBekleme <= 0 &&
        oncekiY >= CEMBER_Y &&
        top.position.y < CEMBER_Y &&
        yatayMesafe < CEMBER_R - 0.04
      ) {
        basketKaydet();
      }

      respawnTimer -= dt;
      if (respawnTimer <= 0 || top.position.y < -3 || Math.abs(top.position.x) > 5) {
        topSifirla();
      }
    }

    if (fileTitresim > 0) {
      fileTitresim = Math.max(0, fileTitresim - dt * 1.8);
      file.scale.set(1 + Math.sin(t * 26) * 0.12 * fileTitresim, 1, 1 + Math.cos(t * 26) * 0.12 * fileTitresim);
    }

    for (let i = konfeti.length - 1; i >= 0; i--) {
      const k = konfeti[i];
      k.life -= dt;
      k.v.y -= 4.4 * dt;
      k.m.position.addScaledVector(k.v, dt);
      k.m.rotation.x += dt * 5;
      k.m.rotation.y += dt * 4;
      k.m.material.opacity = Math.max(0, k.life / 1.0);
      if (k.life <= 0) { scene.remove(k.m); k.m.material.dispose(); konfeti.splice(i, 1); }
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  oyunSifirla();
  raf = requestAnimationFrame(dongu);

  return () => {
    calisiyor = false;
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    kameraKapat();
    if (roboMixer) roboMixer.stopAllAction();
    renderer.dispose();
  };
}
