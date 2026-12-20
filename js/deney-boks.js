// Çift El Takibine Dayalı 3B AR Boks Torbası ve Kardiyo Antrenmanı
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";
import {
  avucMerkezi,
  coverKoordinat,
  ciftElTakipciOlustur,
  CiftElYumrukTakipci,
  eldivenCiz
} from "./el-takibi.js";
import { JiroskopAR } from "./jiroskop-ar.js";
import { kameraIzniOnayla } from "./gizlilik.js";
import { elKalibrasyonKontrol, kalibrasyonRozetiOlustur } from "./saglik-kalibrasyon.js";

const RAUNDLAR = [
  { no: 1, ad: "Isınma", hedef: 6, komboSira: false, komut: "Birinci raund! Isınma başlıyor. İstediğin elinle altı yumruk at!" },
  { no: 2, ad: "Sol-Sağ Kombo", hedef: 6, komboSira: true, komut: "İkinci raund! Şimdi sırayla mavi sol ve kırmızı sağ yumruk!" },
  { no: 3, ad: "Hız Patlaması", hedef: 6, komboSira: false, komut: "Son raund! Hız patlaması! Tüm gücünle altı yumruk at!" }
];

function sesMotoru() {
  let ctx = null;
  const ac = () => {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    } catch {}
    return ctx;
  };
  return {
    yumruk(guc = 0.7) {
      const c = ac(); if (!c) return;
      const t = c.currentTime;
      // Deri torba gümbürtüsü
      const o = c.createOscillator(), g = c.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(145 + guc * 45, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.28 + guc * 0.18, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.19);
    },
    kombo(sayi) {
      const c = ac(); if (!c) return;
      const t = c.currentTime;
      const o = c.createOscillator(), g = c.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(480 + Math.min(sayi, 12) * 38, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.11, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.14);
    },
    zil(tekrar = 2) {
      const c = ac(); if (!c) return;
      for (let i = 0; i < tekrar; i++) {
        const t = c.currentTime + i * 0.28;
        const o1 = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
        o1.type = "sine"; o2.type = "triangle";
        o1.frequency.setValueAtTime(980, t);
        o2.frequency.setValueAtTime(1470, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.2, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        o1.connect(g); o2.connect(g); g.connect(c.destination);
        o1.start(t); o2.start(t);
        o1.stop(t + 0.47); o2.stop(t + 0.47);
      }
    }
  };
}

export async function baslat(kap, dersId) {
  const ses = sesMotoru();
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:470px;background:radial-gradient(circle at 50% 25%,#991b1b,#0f172a 76%);touch-action:manipulation"
  });
  const elCanvas = el("canvas", { class: "el-iskelet gizli" });
  const durumRozet = el("div", {
    class: "el-rozet",
    style: "font-size:15px;padding:8px 14px;border-color:#facc15"
  }, "🥊 Hazır!");
  const yumrukRozet = el("span", { class: "el-rozet", style: "border-color:#ef4444" }, "🥊 0");
  const komboRozet = el("span", { class: "el-rozet", style: "border-color:#fb923c" }, "🔥 0");
  const kaloriRozet = el("span", { class: "el-rozet", style: "border-color:#22c55e" }, "⚡ 0.0 kcal");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el(
    "div",
    { class: "el-hud" },
    durumRozet,
    el("div", { class: "el-butonlar" }, yumrukRozet, komboRozet, kaloriRozet, cevirBtn, kapatBtn)
  );

  const vurusCubugu = el("div", {
    style: "position:absolute;bottom:48px;left:50%;transform:translateX(-50%);z-index:5;display:flex;gap:10px;flex-wrap:nowrap"
  },
  el("button", {
    class: "dugme",
    style: "background:#0284c7;padding:10px 16px;font-size:14px;white-space:nowrap",
    onclick: (e) => { e.stopPropagation(); yumrukUygula("sol", 0.85, 0.8, 0); }
  }, "🔵 Sol Yumruk (A)"),
  el("button", {
    class: "dugme",
    style: "background:#dc2626;padding:10px 16px;font-size:14px;white-space:nowrap",
    onclick: (e) => { e.stopPropagation(); yumrukUygula("sag", 0.85, -0.8, 0); }
  }, "🔴 Sağ Yumruk (D)")
  );

  const ipucu = el("div", { class: "sahne-ipucu", style: "font-size:13px;font-weight:700" },
    "🥊 İki elini kameraya göster ve torbaya yumruk at! (Yedek: dokun veya A / D)");

  sarmalayici.append(elCanvas, hud, vurusCubugu, ipucu);
  const kalibRozet = kalibrasyonRozetiOlustur(sarmalayici);

  const kameraBtn = el("button", {
    class: "dugme",
    style: "background:#dc2626",
    onclick: () => kameraAc(true)
  }, "🥊 Çift El AR Kamerayı Aç");
  const modBtn = el("button", {
    class: "dugme ikincil",
    onclick: modDegistir
  }, "♾️ Serbest Mod");
  const sifirlaBtn = el("button", {
    class: "dugme ikincil",
    onclick: antrenmanBaslat
  }, "🔁 Baştan Başla");

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🥊 AR Boks Torbası: Çift El Sporu"),
    el("p", { class: "soluk", style: "margin:4px 0 10px" },
      "Kamerayı aç ve iki elini de göster! Mavi (SOL) ve Kırmızı (SAĞ) sanal eldivenlerle sallanan 3B boks torbasına yumruk at. 3 raundluk kardiyo antrenmanını Koç Robo-Dost ile tamamla!"),
    sarmalayici,
    el("div", { class: "dugmeler", style: "margin-top:12px" }, kameraBtn, modBtn, sifirlaBtn)
  ));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.style.cssText = "position:relative;z-index:1;width:100%;height:100%;display:block;cursor:pointer";
  sarmalayici.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
  camera.position.set(0, 0.25, 5.4);
  camera.lookAt(0, 0.1, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.55));
  const anaIsik = new THREE.DirectionalLight(0xffffff, 2.4);
  anaIsik.position.set(3, 5, 5);
  scene.add(anaIsik);
  const konturIsik = new THREE.DirectionalLight(0x38bdf8, 1.0);
  konturIsik.position.set(-4, 2, -2);
  scene.add(konturIsik);

  // Sarkaç askı noktası: (0, 1.95, 0)
  const sarkacKok = new THREE.Group();
  sarkacKok.position.set(0, 1.95, 0);
  scene.add(sarkacKok);

  const celikMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.22 });
  const siyahMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.58 });
  const torbaMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.12,
    roughness: 0.28,
    metalness: 0.12
  });
  const hedefMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.85,
    roughness: 0.2
  });

  // Tavan kancası & zincir
  const kanca = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 10, 24), celikMat);
  kanca.position.set(0, 0, 0);
  sarkacKok.add(kanca);

  for (let i = 0; i < 4; i++) {
    const halka = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 18), celikMat);
    halka.position.set(0, -0.14 - i * 0.13, 0);
    if (i % 2 === 1) halka.rotation.y = Math.PI / 2;
    sarkacKok.add(halka);
  }

  // Ağır boks torbası gövdesi
  const torbaGovde = new THREE.Group();
  torbaGovde.position.set(0, -1.65, 0);
  sarkacKok.add(torbaGovde);

  const silindir = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.46, 1.75, 36), torbaMat);
  const ustKapak = new THREE.Mesh(new THREE.SphereGeometry(0.48, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), siyahMat);
  ustKapak.scale.y = 0.42; ustKapak.position.y = 0.86;
  const altKapak = new THREE.Mesh(new THREE.SphereGeometry(0.46, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), siyahMat);
  altKapak.scale.y = 0.42; altKapak.position.y = -0.86;
  const ustKus = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.12, 32), siyahMat);
  ustKus.position.y = 0.72;
  const altKus = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.12, 32), siyahMat);
  altKus.position.y = -0.72;

  // Parlak sarı hedef halkaları
  const hedefHalka = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 12, 36), hedefMat);
  hedefHalka.position.set(0, 0.12, 0.47);
  const hedefMerkez = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), hedefMat);
  hedefMerkez.position.set(0, 0.12, 0.48);

  torbaGovde.add(silindir, ustKapak, altKapak, ustKus, altKus, hedefHalka, hedefMerkez);

  // Koç Robo-Dost yan tarafta
  let mixer = null;
  const aksiyon = new Map();
  let aktifAks = null;
  const kocGrubu = new THREE.Group();
  kocGrubu.position.set(1.55, -1.25, -0.35);
  kocGrubu.rotation.y = -0.38;
  scene.add(kocGrubu);

  function kocAnim(ad, loop = true) {
    if (!mixer || !aksiyon.has(ad)) return;
    const next = aksiyon.get(ad);
    next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    next.clampWhenFinished = !loop;
    next.reset().fadeIn(0.15).play();
    if (aktifAks && aktifAks !== next) aktifAks.fadeOut(0.15);
    aktifAks = next;
  }

  try {
    const gltf = await new GLTFLoader().loadAsync("modeller/RobotExpressive.glb" + new URL(import.meta.url).search);
    const km = gltf.scene;
    const box = new THREE.Box3().setFromObject(km);
    const sz = new THREE.Vector3(); box.getSize(sz);
    km.scale.multiplyScalar(2.05 / Math.max(sz.y, 0.01));
    km.updateMatrixWorld(true);
    const sb = new THREE.Box3().setFromObject(km);
    const c = new THREE.Vector3(); sb.getCenter(c);
    km.position.set(-c.x, -sb.min.y, -c.z);
    kocGrubu.add(km);
    mixer = new THREE.AnimationMixer(km);
    for (const cl of gltf.animations) aksiyon.set(cl.name, mixer.clipAction(cl));
    kocAnim("Idle", true);
  } catch {}

  // Kıvılcım parçacıkları
  const kivilcimlar = [];
  const pGeo = new THREE.OctahedronGeometry(0.065, 0);
  const dunyaMerkez = new THREE.Vector3();
  const ekranVek = new THREE.Vector3();

  function kivilcimPatlat(renk, adet = 16) {
    hedefMerkez.getWorldPosition(dunyaMerkez);
    const palet = [renk, 0xfacc15, 0xffffff];
    for (let i = 0; i < adet; i++) {
      const m = new THREE.Mesh(
        pGeo,
        new THREE.MeshBasicMaterial({ color: palet[i % palet.length], transparent: true, opacity: 1 })
      );
      m.position.copy(dunyaMerkez);
      const a = Math.random() * Math.PI * 2;
      const hiz = 1.6 + Math.random() * 2.4;
      scene.add(m);
      kivilcimlar.push({
        m,
        v: new THREE.Vector3(Math.cos(a) * hiz, 0.8 + Math.random() * 2.0, 0.8 + Math.random() * 1.4),
        life: 0.55 + Math.random() * 0.2
      });
    }
  }

  // Sarkaç fizik durumu
  let aciX = 0, aciZ = 0, hizX = 0, hizZ = 0;
  let flas = 0;

  // Oyun durumu
  let serbestMod = false;
  let raundIdx = 0;
  let raundVurus = 0;
  let toplamVurus = 0;
  let kombo = 0;
  let kalori = 0;
  let beklenenEl = "sol";
  let gecis = false;
  let bitti = false;
  let zamanlayici = null;
  let calisiyor = true;
  let raf = null;

  function hedefEkran() {
    hedefMerkez.getWorldPosition(ekranVek);
    ekranVek.project(camera);
    return {
      x: Math.min(0.82, Math.max(0.18, (ekranVek.x + 1) * 0.5)),
      y: Math.min(0.8, Math.max(0.22, (1 - ekranVek.y) * 0.5)),
      rX: 0.17,
      rY: 0.26
    };
  }

  function hudGuncelle(ozelYazi = "") {
    yumrukRozet.textContent = `🥊 ${toplamVurus}`;
    komboRozet.textContent = `🔥 ${kombo}`;
    kaloriRozet.textContent = `⚡ ${kalori.toFixed(1)} kcal`;
    if (ozelYazi) {
      durumRozet.textContent = ozelYazi;
      return;
    }
    if (serbestMod) {
      durumRozet.textContent = "♾️ Serbest Boks Antrenmanı";
      return;
    }
    if (bitti) {
      durumRozet.textContent = "🏆 3 Raund Tamamlandı! Şampiyon!";
      return;
    }
    const r = RAUNDLAR[raundIdx];
    if (r.komboSira) {
      const elYazi = beklenenEl === "sol" ? "🔵 SOL EL!" : "🔴 SAĞ EL!";
      durumRozet.textContent = `R${r.no}/3 · ${elYazi} (${raundVurus}/${r.hedef})`;
      durumRozet.style.borderColor = beklenenEl === "sol" ? "#38bdf8" : "#ef4444";
    } else {
      durumRozet.textContent = `R${r.no}/3 ${r.ad} (${raundVurus}/${r.hedef})`;
      durumRozet.style.borderColor = "#facc15";
    }
  }

  function raundYukle(i) {
    raundIdx = i;
    raundVurus = 0;
    beklenenEl = "sol";
    gecis = false;
    bitti = false;
    const r = RAUNDLAR[i];
    ses.zil(1);
    kocAnim("Jump", false);
    hudGuncelle();
    oku(r.komut);
  }

  function antrenmanBaslat() {
    if (zamanlayici) { clearTimeout(zamanlayici); zamanlayici = null; }
    serbestMod = false;
    modBtn.textContent = "♾️ Serbest Mod";
    toplamVurus = 0; kombo = 0; kalori = 0;
    aciX = 0; aciZ = 0; hizX = 0; hizZ = 0;
    raundYukle(0);
  }

  function modDegistir() {
    if (zamanlayici) { clearTimeout(zamanlayici); zamanlayici = null; }
    serbestMod = !serbestMod;
    gecis = false; bitti = false;
    modBtn.textContent = serbestMod ? "🏁 3 Raund Modu" : "♾️ Serbest Mod";
    if (serbestMod) {
      hudGuncelle("♾️ Serbest Boks Antrenmanı");
      oku("Serbest mod aktif! İki elinle istediğin kadar yumruk at.");
    } else {
      antrenmanBaslat();
    }
  }

  function yumrukUygula(taraf, guc = 0.78, vx = 0) {
    // Fizik tepkisi: Sol yumruk torbayı sağa (+Z), Sağ yumruk sola (-Z) iter
    const yon = taraf === "sol" ? 1 : -1;
    hizZ += yon * (2.6 + guc * 3.1) + (vx ? Math.max(-1.2, Math.min(1.2, vx * 0.4)) : 0);
    hizX -= 1.8 + guc * 2.2;
    flas = 1.0;

    kivilcimPatlat(taraf === "sol" ? 0x38bdf8 : 0xef4444, 16);
    ses.yumruk(guc);
    kocAnim("Punch", false);

    toplamVurus += 1;
    kalori += 0.35 + guc * 0.25;

    if (serbestMod || bitti || gecis) {
      kombo += 1;
      ses.kombo(kombo);
      hudGuncelle();
      return;
    }

    const r = RAUNDLAR[raundIdx];
    if (r.komboSira && taraf !== beklenenEl) {
      const istenen = beklenenEl === "sol" ? "🔵 SOL ELLE vur!" : "🔴 SAĞ ELLE vur!";
      hudGuncelle(`↩️ Sıra ${istenen} (${raundVurus}/${r.hedef})`);
      return;
    }

    raundVurus += 1;
    kombo += 1;
    ses.kombo(kombo);
    if (r.komboSira) beklenenEl = beklenenEl === "sol" ? "sag" : "sol";
    hudGuncelle();

    if (raundVurus >= r.hedef) {
      gecis = true;
      ses.zil(2);
      kocAnim("Dance", true);
      if (raundIdx + 1 < RAUNDLAR.length) {
        hudGuncelle(`🔔 Raund ${r.no} Bitti! Nefes al…`);
        zamanlayici = setTimeout(() => raundYukle(raundIdx + 1), 1900);
      } else {
        bitti = true;
        ses.zil(3);
        kivilcimPatlat(0xfacc15, 28);
        hudGuncelle("🏆 DING DING DING! Şampiyon Oldun!");
        oku("Tebrikler şampiyon! Üç raundluk çift el boks antrenmanını tamamladın. Derin nefes al ve su içmeyi unutma!");
        tebrik();
        ilerlemeYaz(dersId, "deney", true);
      }
    }
  }

  // Dokunmatik / fare yedek kontrolü
  function tuvalTikla(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    const x = (e.clientX - rect.left) / Math.max(rect.width, 1);
    yumrukUygula(x < 0.5 ? "sol" : "sag", 0.82, x < 0.5 ? 0.6 : -0.6);
  }
  renderer.domElement.addEventListener("pointerdown", tuvalTikla);

  // Klavye yedek kontrolü (A = Sol, D = Sağ)
  function tusBasildi(e) {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === "a" || k === "arrowleft") yumrukUygula("sol", 0.85, 0.7);
    else if (k === "d" || k === "arrowright") yumrukUygula("sag", 0.85, -0.7);
  }
  window.addEventListener("keydown", tusBasildi);

  const elCtx = elCanvas.getContext("2d");
  function boyutla() {
    const w = sarmalayici.clientWidth || 360;
    const h = sarmalayici.clientHeight || 470;
    renderer.setSize(w, h, false);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    elCanvas.width = Math.floor(w * dpr);
    elCanvas.height = Math.floor(h * dpr);
    elCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera.aspect = w / h;
    camera.position.z = w < h ? 6.2 : 5.4;
    kocGrubu.position.x = w < h ? 1.15 : 1.65;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla);
  ro.observe(sarmalayici);
  boyutla();

  // Çift el takibi & kamera yönetimi
  let kameraAkis = null;
  let kameraVideo = null;
  let kameraYonu = "user";
  let elTakipci = null;
  let elModu = false;
  let sonElMs = 0;
  let sonVideoT = -1;
  const yumrukTakipci = new CiftElYumrukTakipci();
  const jiro = new JiroskopAR();
  const bazKamPos = new THREE.Vector3(0, 0.25, 5.4);
  const bazKamHedef = new THREE.Vector3(0, 0.1, 0);

  function kameraCevir() {
    kameraYonu = kameraYonu === "user" ? "environment" : "user";
    jiro.onKameraAyarla(kameraYonu === "user");
    if (kameraAkis) kameraAc(false);
  }

  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    jiro.kapat();
    elModu = false;
    elCanvas.classList.add("gizli");
    kalibRozet.gizle();
    sarmalayici.classList.remove("tam-ekran");
    document.body.style.overflow = "";
    kameraBtn.textContent = "🥊 Çift El AR Kamerayı Aç";
    setTimeout(boyutla, 60);
  }

  async function kameraAc(tam = true) {
    if (!navigator.mediaDevices?.getUserMedia) {
      return alert("Kamera desteklenmiyor. Torbaya dokunarak veya A/D tuşlarıyla oynayabilirsin!");
    }
    const izin = await kameraIzniOnayla();
    if (!izin) return;

    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    kameraBtn.disabled = true;

    try {
      kameraAkis = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: kameraYonu }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      const aynali = kameraYonu === "user";
      kameraVideo = el("video", {
        autoplay: "",
        playsinline: "",
        muted: "",
        style: `position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;border-radius:inherit;${aynali ? "transform:scaleX(-1);" : ""}`
      });
      kameraVideo.srcObject = kameraAkis;
      jiro.baslat(aynali);
      if (tam) sarmalayici.classList.add("tam-ekran");
      document.body.style.overflow = "hidden";
      sarmalayici.prepend(kameraVideo);
      await kameraVideo.play().catch(() => {});
      elCanvas.classList.remove("gizli");
      kameraBtn.textContent = "✖ Kamerayı kapat";
      setTimeout(boyutla, 60);

      elModu = true;
      sonVideoT = -1;
      yumrukTakipci.sifirla();

      if (!elTakipci) {
        hudGuncelle("⏳ Çift el yapay zekâ yükleniyor…");
        elTakipci = await ciftElTakipciOlustur();
      }
      hudGuncelle();
    } catch (e) {
      kameraKapat();
      alert("Kamera açılamadı: " + e.message);
    } finally {
      kameraBtn.disabled = false;
    }
  }

  function elleriIsle(ms) {
    if (!elModu || !elTakipci || !kameraVideo || kameraVideo.readyState < 2 || ms - sonElMs < 38) return;
    sonElMs = ms;
    if (kameraVideo.currentTime === sonVideoT) return;
    sonVideoT = kameraVideo.currentTime;

    const res = elTakipci.detectForVideo(kameraVideo, ms);
    const w = sarmalayici.clientWidth;
    const h = sarmalayici.clientHeight;
    if (!res.landmarks?.length) {
      elCtx.clearRect(0, 0, w, h);
      yumrukTakipci.guncelle([], hedefEkran(), ms * 0.001);
      kalibRozet.goster(elKalibrasyonKontrol([], 2));
      return;
    }

    const aynali = kameraYonu === "user";
    const donusmus = res.landmarks.slice(0, 2).map((hand) => {
      const lm = hand.map(p => coverKoordinat(p, kameraVideo.videoWidth, kameraVideo.videoHeight, w, h, aynali));
      return { lm, x: avucMerkezi(lm).x };
    });

    // Sol/sağ atamasını aynalı MediaPipe etiketi yerine ekran X konumuna göre yap
    const eller = [];
    if (donusmus.length === 2) {
      donusmus.sort((a, b) => a.x - b.x);
      eller.push({ taraf: "sol", lm: donusmus[0].lm });
      eller.push({ taraf: "sag", lm: donusmus[1].lm });
    } else if (donusmus.length === 1) {
      eller.push({ taraf: donusmus[0].x < 0.5 ? "sol" : "sag", lm: donusmus[0].lm });
    }

    eldivenCiz(elCtx, eller, w, h);
    kalibRozet.goster(elKalibrasyonKontrol(eller, 2));
    const sonuc = yumrukTakipci.guncelle(eller, hedefEkran(), ms * 0.001);
    for (const v of sonuc.vuruslar) {
      yumrukUygula(v.taraf, v.guc, v.vx);
    }
  }

  const clock = new THREE.Clock();
  function dongu(ms) {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05);

    elleriIsle(ms || performance.now());

    // Sönümlü 3B sarkaç fiziği
    const yayK = 16.5;
    const sonum = Math.exp(-3.4 * dt);
    hizX += (-yayK * aciX) * dt;
    hizZ += (-yayK * aciZ) * dt;
    hizX *= sonum;
    hizZ *= sonum;
    aciX = Math.max(-0.95, Math.min(0.95, aciX + hizX * dt));
    aciZ = Math.max(-0.95, Math.min(0.95, aciZ + hizZ * dt));
    sarkacKok.rotation.x = aciX;
    sarkacKok.rotation.z = aciZ;

    // Darbe parlaması
    if (flas > 0) {
      flas = Math.max(0, flas - dt * 5.2);
      torbaMat.emissiveIntensity = 0.12 + flas * 0.95;
      hedefMat.emissiveIntensity = 0.85 + flas * 1.4;
      const sc = 1 + flas * 0.07;
      torbaGovde.scale.set(sc, 1 - flas * 0.04, sc);
    }

    if (jiro.aktif) {
      bazKamPos.z = camera.position.z;
      jiro.uygulaKamera(camera, bazKamPos, bazKamHedef, dt);
    }
    if (mixer) mixer.update(dt);

    for (let i = kivilcimlar.length - 1; i >= 0; i--) {
      const p = kivilcimlar[i];
      p.life -= dt;
      p.v.y -= 5.2 * dt;
      p.m.position.addScaledVector(p.v, dt);
      p.m.rotation.x += dt * 6;
      p.m.material.opacity = Math.max(0, p.life / 0.75);
      if (p.life <= 0) {
        scene.remove(p.m);
        p.m.material.dispose();
        kivilcimlar.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  antrenmanBaslat();
  raf = requestAnimationFrame(dongu);

  return () => {
    calisiyor = false;
    if (raf) cancelAnimationFrame(raf);
    if (zamanlayici) clearTimeout(zamanlayici);
    ro.disconnect();
    renderer.domElement.removeEventListener("pointerdown", tuvalTikla);
    window.removeEventListener("keydown", tusBasildi);
    kameraKapat();
    if (mixer) mixer.stopAllAction();
    renderer.dispose();
  };
}
