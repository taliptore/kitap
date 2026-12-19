// 3B AR Fen Bilimleri: Canlı Bitki Büyümesi ve Fotosentez Labı
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";
import { kameraIzniOnayla } from "./gizlilik.js";
import {
  EL_HAREKET,
  ElHareketTanima,
  coverKoordinat,
  elTakipciOlustur,
  iskeletCiz,
  kiskacOrtasi
} from "./el-takibi.js";
import { JiroskopAR } from "./jiroskop-ar.js";

const ELEMENTLER = [
  { id: "su", emoji: "💧", ad: "Su (H₂O)", renk: "#38bdf8", x: -1.85 },
  { id: "gunes", emoji: "☀️", ad: "Güneş Işığı", renk: "#facc15", x: -0.62 },
  { id: "co2", emoji: "💨", ad: "CO₂ (Hava)", renk: "#94a3b8", x: 0.62 },
  { id: "karanlik", emoji: "🌑", ad: "Karanlık", renk: "#475569", x: 1.85 }
];

const ASAMALAR = [
  { ad: "1. Çimlenme: Tohuma önce 💧 Su ver!", gereken: "su", not: "Tohum suyu emdi ve uyanmaya başladı!" },
  { ad: "2. Filizlenme: Şimdi ☀️ Güneş Işığı ver!", gereken: "gunes", not: "Güneş ışığıyla yeşil yapraklar açtı!" },
  { ad: "3. Fotosentez: Yapraklara 💨 CO₂ (Hava) ver!", gereken: "co2", not: "Fotosentez başladı! Bitki havaya O₂ (Oksijen) üretiyor!" },
  { ad: "4. Çiçeklenme: Son kez 💧 Su verip çiçeği açtır!", gereken: "su", not: "Muhteşem! Bitkin sağlıklı dev bir çiçeğe dönüştü!" }
];

function kureEtiket(emoji, ad, renk) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(10,18,34,0.9)";
  g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.fill();
  g.lineWidth = 14; g.strokeStyle = renk; g.stroke();
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "92px sans-serif"; g.fillText(emoji, 128, 108);
  g.fillStyle = "#fff"; g.font = "bold 28px sans-serif"; g.fillText(ad, 128, 188);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(1.05, 1.05, 1);
  return sp;
}

function sesEfekt() {
  let ctx = null;
  const ac = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume().catch(() => {}); } catch {} return ctx; };
  const cal = (f, d = 0.14, tip = "sine", v = 0.13, gec = 0) => {
    const c = ac(); if (!c) return;
    const t = c.currentTime + gec;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tip; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
  };
  return {
    buyu(asama) { cal(360 + asama * 80, 0.14, "triangle", 0.14); cal(480 + asama * 90, 0.2, "sine", 0.12, 0.09); },
    uyari() { cal(220, 0.16, "sine", 0.1); },
    final() { [523, 659, 784, 1046].forEach((f, i) => cal(f, 0.24, "triangle", 0.14, i * 0.11)); }
  };
}

export async function baslat(kap, dersId) {
  const ses = sesEfekt();
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:450px;background:radial-gradient(circle at 50% 25%,#065f46,#0f172a 78%)"
  });
  const elCanvas = el("canvas", { class: "el-iskelet gizli" });
  const gorevRozet = el("div", { class: "el-rozet", style: "font-size:15px;padding:8px 14px;border-color:#34d399" }, ASAMALAR[0].ad);
  const skorRozet = el("span", { class: "el-rozet", style: "border-color:#facc15" }, "🌱 0/4");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" }, gorevRozet, el("div", { class: "el-butonlar" }, skorRozet, cevirBtn, kapatBtn));
  const ipucu = el("div", { class: "sahne-ipucu", style: "font-size:14px;font-weight:700" },
    "👆 Doğru kaynağa dokun veya elinle bitkiye ver!");
  const tekrarBtn = el("button", {
    class: "dugme gizli",
    style: "position:absolute;bottom:52px;left:50%;transform:translateX(-50%);z-index:5;background:#059669;font-size:16px;padding:11px 22px",
    onclick: () => sifirla()
  }, "🔁 Tekrar Büyüt");

  sarmalayici.append(elCanvas, hud, tekrarBtn, ipucu);

  const kameraBtn = el("button", { class: "dugme", style: "background:#059669", onclick: () => kameraAc(true) }, "🖐️ AR Kamerayla Büyüt");
  const resetBtn = el("button", { class: "dugme ikincil", onclick: () => sifirla() }, "🌱 Baştan Başla");
  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🔬 AR Canlı Bitki & Fotosentez Labı"),
    el("p", { class: "soluk", style: "margin:4px 0 10px" },
      "Doğru sırayla Su, Güneş Işığı ve CO₂ vererek tohumu dev bir çiçeğe dönüştür! Fotosentez başlayınca yükselen oksijen (O₂) kabarcıklarını izle."),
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
  camera.position.set(0, 0.5, 5.4);
  camera.lookAt(0, 0.0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a332a, 1.55));
  const gunesIsik = new THREE.DirectionalLight(0xfffbeb, 2.2);
  gunesIsik.position.set(3, 5, 4);
  scene.add(gunesIsik);

  // 3B Saksı ve Bitki Katmanları
  const bitkiKoku = new THREE.Group();
  bitkiKoku.position.set(0, -0.5, -0.2);
  scene.add(bitkiKoku);

  const saksi = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.44, 0.72, 24),
    new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.75 })
  );
  saksi.position.y = -0.36;
  const toprak = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 0.08, 24),
    new THREE.MeshStandardMaterial({ color: 0x5c2d0c, roughness: 0.95 })
  );
  toprak.position.y = 0.02;
  const tohum = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 })
  );
  tohum.position.y = 0.1;

  const govde = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 1.55, 16),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 })
  );
  govde.position.y = 0.78;

  const yaprakGrubu = new THREE.Group();
  const yMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.4 });
  const y1 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), yMat);
  y1.scale.set(1.5, 0.2, 0.75); y1.position.set(-0.52, 0.9, 0); y1.rotation.z = 0.38;
  const y2 = y1.clone(); y2.position.x = 0.52; y2.rotation.z = -0.38;
  const y3 = y1.clone(); y3.scale.set(1.2, 0.18, 0.65); y3.position.set(0, 1.25, -0.45); y3.rotation.set(-0.45, Math.PI / 2, 0);
  yaprakGrubu.add(y1, y2, y3);

  const cicekGrubu = new THREE.Group();
  cicekGrubu.position.y = 1.68;
  const orta = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 }));
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.35 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), petalMat);
    p.scale.set(1.3, 0.85, 0.45);
    p.position.set(Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0);
    p.rotation.z = a;
    cicekGrubu.add(p);
  }
  cicekGrubu.add(orta);
  bitkiKoku.add(saksi, toprak, tohum, govde, yaprakGrubu, cicekGrubu);

  // 4 Etkileşimli Element Küresi
  const elementSpriteler = [];
  for (const elCfg of ELEMENTLER) {
    const sp = kureEtiket(elCfg.emoji, elCfg.ad.split(" ")[0], elCfg.renk);
    sp.position.set(elCfg.x, -1.35, 0.65);
    sp.userData = { id: elCfg.id, ad: elCfg.ad, bazY: -1.35, faz: elCfg.x };
    scene.add(sp);
    elementSpriteler.push(sp);
  }

  const elKure = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85 }));
  elKure.visible = false; scene.add(elKure);

  // O₂ oksijen kabarcıkları (fotosentez başlayınca yükselir!)
  const kabarciklar = [];
  const o2Mat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72 });
  const o2Geo = new THREE.SphereGeometry(0.085, 14, 14);

  let asama = 0, calisiyor = true, raf = null, sonSecim = 0;

  function bitkiOlcekHedef() {
    govde.visible = asama >= 1;
    yaprakGrubu.visible = asama >= 2;
    cicekGrubu.visible = asama >= 4;
    tohum.visible = asama === 0;
  }

  function sifirla() {
    asama = 0;
    tekrarBtn.classList.add("gizli");
    skorRozet.textContent = "🌱 0/4";
    gorevRozet.textContent = ASAMALAR[0].ad;
    bitkiOlcekHedef();
    oku(ASAMALAR[0].ad.replace(/[💧☀️💨🌑]/g, ""));
  }

  function elementVer(id) {
    if (asama >= ASAMALAR.length) return;
    if (id === "karanlik") {
      ses.uyari();
      gorevRozet.textContent = "🌑 Karanlıkta fotosentez yapılamaz! Güneş ışığı gerekli!";
      oku("Karanlıkta bitkiler fotosentez yapamaz. Başka bir kaynak dene!");
      return;
    }
    const hedef = ASAMALAR[asama];
    if (id === hedef.gereken) {
      asama += 1;
      ses.buyu(asama);
      skorRozet.textContent = `🌱 ${asama}/4`;
      bitkiOlcekHedef();
      if (asama >= ASAMALAR.length) {
        ses.final();
        gorevRozet.textContent = "🌻 TEBRİKLER! Bitkin Çiçek Açtı (O₂ Üretiyor)!";
        tekrarBtn.classList.remove("gizli");
        oku("Harikasın! Fotosentez tamamlandı ve bitkin çiçek açtı!");
        tebrik();
        ilerlemeYaz(dersId, "deney", true);
      } else {
        gorevRozet.textContent = `✅ ${hedef.not} · Sıradaki: ${ASAMALAR[asama].ad}`;
        oku(`${hedef.not} ${ASAMALAR[asama].ad.replace(/[💧☀️💨🌑]/g, "")}`);
      }
    } else {
      ses.uyari();
      gorevRozet.textContent = `Şimdi önce: ${hedef.ad}`;
      oku(`Önce ${hedef.ad.replace(/[💧☀️💨🌑]/g, "")}`);
    }
  }

  const elCtx = elCanvas.getContext("2d");
  function boyutla() {
    const w = sarmalayici.clientWidth || 360, h = sarmalayici.clientHeight || 450;
    renderer.setSize(w, h, false);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    elCanvas.width = Math.floor(w * dpr); elCanvas.height = Math.floor(h * dpr);
    elCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera.aspect = w / h; camera.position.z = w < h ? 7.2 : 5.4; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla); ro.observe(sarmalayici); boyutla();

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), duzlem = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.65), n3 = new THREE.Vector3();
  renderer.domElement.addEventListener("pointerdown", e => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(elementSpriteler, false);
    if (hit.length) elementVer(hit[0].object.userData.id);
  });

  let kameraAkis = null, kameraVideo = null, kameraYonu = "environment";
  let elTakipci = null, elModu = false, sonElMs = 0, sonVideoT = -1;
  const tanima = new ElHareketTanima();
  const jiro = new JiroskopAR();
  const bazKamPos = new THREE.Vector3(0, 0.5, 5.4);
  const bazKamHedef = new THREE.Vector3(0, 0.0, 0);

  function kameraCevir() { kameraYonu = kameraYonu === "environment" ? "user" : "environment"; jiro.onKameraAyarla(kameraYonu === "user"); if (kameraAkis) kameraAc(false); }
  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    jiro.kapat();
    elModu = false; elKure.visible = false; elCanvas.classList.add("gizli");
    sarmalayici.classList.remove("tam-ekran"); document.body.style.overflow = "";
    kameraBtn.textContent = "🖐️ AR Kamerayla Büyüt"; setTimeout(boyutla, 60);
  }
  async function kameraAc(tam = true) {
    if (!(await kameraIzniOnayla())) return;
    if (!navigator.mediaDevices?.getUserMedia) return alert("Kamera desteklenmiyor. Simgelere dokunarak oynayabilirsin!");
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
      elCanvas.classList.remove("gizli"); kameraBtn.textContent = "✖ Kamerayı kapat";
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
    const pt = hkt === EL_HAREKET.Tut ? kiskacOrtasi(lm) : lm[8];
    ndc.set(pt.x * 2 - 1, -(pt.y * 2 - 1)); ray.setFromCamera(ndc, camera); ray.ray.intersectPlane(duzlem, n3);
    elKure.visible = true; elKure.position.copy(n3);
    if ((hkt === EL_HAREKET.Sec || hkt === EL_HAREKET.Tut) && sn - sonSecim > 0.9) {
      const hit = ray.intersectObjects(elementSpriteler, false);
      if (hit.length) { sonSecim = sn; elementVer(hit[0].object.userData.id); }
    }
  }

  const clock = new THREE.Clock();
  function dongu(ms) {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05), t = (ms || 0) * 0.001;
    elIsle(ms || performance.now());
    if (jiro.aktif) {
      bazKamPos.z = camera.position.z;
      jiro.uygulaKamera(camera, bazKamPos, bazKamHedef, dt);
    }

    bitkiKoku.rotation.y = Math.sin(t * 0.6) * 0.25;
    if (cicekGrubu.visible) cicekGrubu.rotation.z = Math.sin(t * 1.4) * 0.12;
    for (const sp of elementSpriteler) sp.position.y = sp.userData.bazY + Math.sin(t * 2 + sp.userData.faz) * 0.08;

    // Fotosentez aktifse O₂ kabarcıkları çıkar!
    if (asama >= 3 && Math.random() < 0.09) {
      const b = new THREE.Mesh(o2Geo, o2Mat.clone());
      b.position.set((Math.random() - 0.5) * 1.1, 0.35, 0.1 + Math.random() * 0.3);
      scene.add(b);
      kabarciklar.push({ m: b, vy: 0.75 + Math.random() * 0.55, life: 2.2 });
    }
    for (let i = kabarciklar.length - 1; i >= 0; i--) {
      const k = kabarciklar[i]; k.life -= dt; k.m.position.y += k.vy * dt;
      k.m.position.x += Math.sin(t * 3 + i) * 0.004;
      k.m.material.opacity = Math.max(0, (k.life / 2.2) * 0.72);
      if (k.life <= 0) { scene.remove(k.m); k.m.material.dispose(); kabarciklar.splice(i, 1); }
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  sifirla();
  raf = requestAnimationFrame(dongu);
  return () => { calisiyor = false; if (raf) cancelAnimationFrame(raf); ro.disconnect(); kameraKapat(); renderer.dispose(); };
}
