// 3B AR Matematik: Kovalara Taş Toplama, Toplama ve Eşit Paylaştırma Labı
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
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

const GOREVLER = [
  { ad: "1. Sayma: Mavi kovaya tam 4 taş topla!", basSol: 0, basSag: 0, hedefSol: 4, hedefSag: 0, tekKova: true },
  { ad: "2. Toplama (3 + 2): Mavi kovada 3 taş var, 2 taş daha ekle!", basSol: 3, basSag: 0, hedefSol: 5, hedefSag: 0, tekKova: true },
  { ad: "3. Eşit Paylaştırma (6 ÷ 2): İki kovaya da 3'er taş koy!", basSol: 0, basSag: 0, hedefSol: 3, hedefSag: 3, tekKova: false },
  { ad: "4. Tamamlama (4 + ? = 7): Mavi kovayı 7 taşa tamamla!", basSol: 4, basSag: 0, hedefSol: 7, hedefSag: 0, tekKova: true }
];

const SAYI_AD = ["Sıfır", "Bir", "İki", "Üç", "Dört", "Beş", "Altı", "Yedi", "Sekiz"];

function etiketSprite(metin, renk) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 112;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(10,18,34,0.88)";
  g.beginPath(); g.roundRect(10, 10, 236, 92, 24); g.fill();
  g.lineWidth = 8; g.strokeStyle = renk; g.stroke();
  g.fillStyle = "#fff";
  g.font = "bold 46px sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(metin, 128, 58);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(1.3, 0.56, 1);
  return { sp, tex, c, g, renk };
}

function etiketGuncelle(obj, metin) {
  const { g, c, tex, renk } = obj;
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = "rgba(10,18,34,0.88)";
  g.beginPath(); g.roundRect(10, 10, 236, 92, 24); g.fill();
  g.lineWidth = 8; g.strokeStyle = renk; g.stroke();
  g.fillStyle = "#fff"; g.font = "bold 46px sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(metin, 128, 58);
  tex.needsUpdate = true;
}

function sesEfekt() {
  let ctx = null;
  const ac = () => {
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume().catch(() => {}); } catch {}
    return ctx;
  };
  const cal = (f, d = 0.12, tip = "sine", v = 0.14, sonF = null, gec = 0) => {
    const c = ac(); if (!c) return;
    const t = c.currentTime + gec;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tip; o.frequency.setValueAtTime(f, t);
    if (sonF) o.frequency.exponentialRampToValueAtTime(sonF, t + d);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
  };
  return {
    at(sayi) { cal(300 + sayi * 55, 0.13, "triangle", 0.16, 180 + sayi * 25); },
    dogru() { cal(523, 0.12, "triangle", 0.15); cal(659, 0.12, "triangle", 0.15, null, 0.09); cal(784, 0.24, "triangle", 0.16, null, 0.18); },
    fazla() { cal(220, 0.18, "sine", 0.1, 160); }
  };
}

export async function baslat(kap, dersId) {
  const ses = sesEfekt();
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:450px;background:radial-gradient(circle at 50% 25%,#4c1d95,#0f172a 75%)"
  });
  const elCanvas = el("canvas", { class: "el-iskelet gizli" });
  const gorevRozet = el("div", { class: "el-rozet", style: "font-size:15px;padding:8px 14px;border-color:#a78bfa" }, "🔢 Hazırlanıyor…");
  const skorRozet = el("span", { class: "el-rozet", style: "border-color:#facc15" }, "⭐ 0/4");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" }, gorevRozet, el("div", { class: "el-butonlar" }, skorRozet, cevirBtn, kapatBtn));
  const ipucu = el("div", { class: "sahne-ipucu", style: "font-size:14px;font-weight:700" },
    "👆 Taşlara dokun / sürükle ya da AR'da 🤏 tutup kovaya bırak!");
  const sifirlaBtn = el("button", { class: "dugme ikincil", onclick: () => gorevYukle(gorevIdx) }, "🧹 Kovayı Boşalt");
  const kameraBtn = el("button", { class: "dugme", style: "background:#7c3aed", onclick: () => kameraAc(true) }, "🖐️ AR Kamerayla Taş Topla");

  sarmalayici.append(elCanvas, hud, ipucu);
  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🔢 AR Kovalara Taş Toplama (Matematik)"),
    el("p", { class: "soluk", style: "margin:4px 0 10px" },
      "Parlak 3B taşları elinle tutup mavi ve turuncu kovalara bırak! Sayma, toplama ve eşit paylaştırmayı oynayarak öğren."),
    sarmalayici,
    el("div", { class: "dugmeler", style: "margin-top:12px" }, kameraBtn, sifirlaBtn)
  ));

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
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
  camera.position.set(0, 0.85, 5.4);
  camera.lookAt(0, -0.1, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x223344, 1.55));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.1); gunes.position.set(3, 5, 4); scene.add(gunes);

  function kovaYap(x, renk) {
    const g = new THREE.Group();
    g.position.set(x, -0.65, -0.45);
    const govde = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.48, 1.05, 24, 1, true),
      new THREE.MeshStandardMaterial({ color: renk, roughness: 0.35, metalness: 0.15, side: THREE.DoubleSide })
    );
    const agiz = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.055, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
    );
    agiz.rotation.x = Math.PI / 2; agiz.position.y = 0.52;
    const alt = new THREE.Mesh(new THREE.CircleGeometry(0.48, 24), new THREE.MeshStandardMaterial({ color: renk, roughness: 0.6 }));
    alt.rotation.x = -Math.PI / 2; alt.position.y = -0.52;
    g.add(govde, agiz, alt);
    scene.add(g);
    return g;
  }

  const solKova = kovaYap(-1.35, 0x2563eb);
  const sagKova = kovaYap(1.35, 0xf97316);
  const solEtiket = etiketSprite("0 / 4", "#38bdf8");
  solEtiket.sp.position.set(-1.35, 0.42, -0.45);
  const sagEtiket = etiketSprite("0 / 3", "#fb923c");
  sagEtiket.sp.position.set(1.35, 0.42, -0.45);
  scene.add(solEtiket.sp, sagEtiket.sp);

  // Robo-Dost kutlama asistanı
  let roboMixer = null, roboAks = new Map();
  const roboGrubu = new THREE.Group();
  roboGrubu.position.set(0, -1.1, -1.35);
  scene.add(roboGrubu);
  try {
    const gltf = await new GLTFLoader().loadAsync("modeller/RobotExpressive.glb" + new URL(import.meta.url).search);
    const km = gltf.scene;
    const box = new THREE.Box3().setFromObject(km); const sz = new THREE.Vector3(); box.getSize(sz);
    km.scale.multiplyScalar(1.35 / Math.max(sz.y, 0.01));
    km.updateMatrixWorld(true);
    const sb = new THREE.Box3().setFromObject(km); const c = new THREE.Vector3(); sb.getCenter(c);
    km.position.set(-c.x, -sb.min.y, -c.z);
    roboGrubu.add(km);
    roboMixer = new THREE.AnimationMixer(km);
    for (const cl of gltf.animations) roboAks.set(cl.name, roboMixer.clipAction(cl));
    roboAks.get("Idle")?.play();
  } catch {}

  const elKure = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85 }));
  elKure.visible = false; scene.add(elKure);

  // Parçacık efektleri
  const parc = [];
  const pGeo = new THREE.OctahedronGeometry(0.08, 0);
  function patlat(pos, renk = 0xfacc15, n = 14) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: 1 }));
      m.position.copy(pos);
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      scene.add(m);
      parc.push({ m, v: new THREE.Vector3(Math.cos(a) * 2.1, 1.8 + Math.random() * 1.5, Math.sin(a) * 1.2), life: 0.75 });
    }
  }

  let gorevIdx = 0, tamamSay = 0, solSay = 0, sagSay = 0, gecis = false;
  let taslar = [];
  let tutulanTas = null;
  let calisiyor = true, raf = null;

  const tasRenkleri = [0x38bdf8, 0xfacc15, 0x34d399, 0xf472b6, 0xfb923c, 0xa78bfa, 0xef4444, 0x2dd4bf];
  const tasGeo = new THREE.DodecahedronGeometry(0.24, 1);

  function kovalarGuncelle() {
    const gr = GOREVLER[gorevIdx];
    etiketGuncelle(solEtiket, `${solSay} / ${gr.hedefSol}`);
    sagKova.visible = !gr.tekKova;
    sagEtiket.sp.visible = !gr.tekKova;
    if (!gr.tekKova) etiketGuncelle(sagEtiket, `${sagSay} / ${gr.hedefSag}`);
  }

  function taslariTemizle() {
    for (const t of taslar) scene.remove(t);
    taslar = []; tutulanTas = null;
  }

  function tasEkleKovaya(tas, kovaAdi) {
    if (tas.userData.kovada) return;
    tas.userData.kovada = kovaAdi;
    if (kovaAdi === "sol") {
      solSay += 1;
      tas.position.set(-1.35 + ((solSay % 3) - 1) * 0.22, -0.82 + Math.floor(solSay / 3) * 0.22, -0.45);
      patlat(new THREE.Vector3(-1.35, 0.0, -0.45), 0x38bdf8, 12);
      ses.at(solSay);
      oku(SAYI_AD[solSay] || String(solSay));
    } else {
      sagSay += 1;
      tas.position.set(1.35 + ((sagSay % 3) - 1) * 0.22, -0.82 + Math.floor(sagSay / 3) * 0.22, -0.45);
      patlat(new THREE.Vector3(1.35, 0.0, -0.45), 0xfb923c, 12);
      ses.at(sagSay);
      oku(SAYI_AD[sagSay] || String(sagSay));
    }
    kovalarGuncelle();
    kontrolEt();
  }

  function kontrolEt() {
    if (gecis) return;
    const gr = GOREVLER[gorevIdx];
    if (solSay === gr.hedefSol && sagSay === gr.hedefSag) {
      gecis = true;
      tamamSay += 1;
      skorRozet.textContent = `⭐ ${tamamSay}/4`;
      ses.dogru();
      roboAks.get("Dance")?.reset().setLoop(THREE.LoopOnce, 1).play();
      gorevRozet.textContent = "✅ Doğru! Harika matematik!";
      oku("Tebrikler! Doğru sayıyı buldun!");
      if (gorevIdx + 1 < GOREVLER.length) {
        setTimeout(() => gorevYukle(gorevIdx + 1), 1900);
      } else {
        setTimeout(() => {
          gorevRozet.textContent = "🏆 Süper Matematikçi! 4/4 Tamam!";
          oku("Harikasın! Tüm taş toplama görevlerini tamamladın!");
          tebrik();
          ilerlemeYaz(dersId, "deney", true);
        }, 1700);
      }
    } else if (solSay > gr.hedefSol || sagSay > gr.hedefSag) {
      ses.fazla();
      oku("Biraz fazla oldu! Kovayı boşaltıp tekrar deneyelim.");
      gorevRozet.textContent = "⚠️ Biraz fazla! 'Kovayı Boşalt' düğmesine bas.";
    }
  }

  function gorevYukle(i) {
    gorevIdx = i; gecis = false;
    taslariTemizle();
    const gr = GOREVLER[i];
    solSay = gr.basSol;
    sagSay = gr.basSag;
    gorevRozet.textContent = gr.ad;
    kovalarGuncelle();
    oku(gr.ad);

    // Başlangıçta kovada bulunan taşları göster
    for (let k = 0; k < gr.basSol; k++) {
      const t = new THREE.Mesh(tasGeo, new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.28, metalness: 0.2 }));
      t.position.set(-1.35 + ((k % 3) - 1) * 0.22, -0.82 + Math.floor(k / 3) * 0.22, -0.45);
      t.userData = { kovada: "sol" };
      scene.add(t); taslar.push(t);
    }

    // Ön rafta toplanabilir 8 renkli 3B taş
    for (let k = 0; k < 8; k++) {
      const t = new THREE.Mesh(tasGeo, new THREE.MeshStandardMaterial({ color: tasRenkleri[k], roughness: 0.22, metalness: 0.25 }));
      const x = -2.1 + k * 0.6;
      const y = -1.25 + (k % 2) * 0.14;
      t.position.set(x, y, 0.85);
      t.userData = { kovada: null, evPos: t.position.clone() };
      scene.add(t); taslar.push(t);
    }
  }

  const elCtx = elCanvas.getContext("2d");
  function boyutla() {
    const w = sarmalayici.clientWidth || 360, h = sarmalayici.clientHeight || 450;
    renderer.setSize(w, h, false);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    elCanvas.width = Math.floor(w * dpr); elCanvas.height = Math.floor(h * dpr);
    elCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera.aspect = w / h;
    camera.position.z = w < h ? 7.2 : 5.4;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla); ro.observe(sarmalayici); boyutla();

  // Dokunmatik / fare desteği
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), duzlem = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.35), n3 = new THREE.Vector3();
  renderer.domElement.addEventListener("pointerdown", e => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const serbest = taslar.filter(t => !t.userData.kovada);
    const hit = ray.intersectObjects(serbest, false);
    if (!hit.length) return;
    const gr = GOREVLER[gorevIdx];
    const tas = hit[0].object;
    if (gr.tekKova) {
      tasEkleKovaya(tas, "sol");
    } else {
      tutulanTas = tas;
    }
  });
  renderer.domElement.addEventListener("pointermove", e => {
    if (!tutulanTas) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); ray.ray.intersectPlane(duzlem, n3);
    tutulanTas.position.lerp(n3, 0.45);
  });
  renderer.domElement.addEventListener("pointerup", () => {
    if (!tutulanTas) return;
    const tas = tutulanTas; tutulanTas = null;
    if (tas.position.x < 0) tasEkleKovaya(tas, "sol");
    else tasEkleKovaya(tas, "sag");
  });

  // Kamera & MediaPipe El Takibi
  let kameraAkis = null, kameraVideo = null, kameraYonu = "environment";
  let elTakipci = null, elModu = false, sonElMs = 0, sonVideoT = -1, sonDokun = 0;
  const tanima = new ElHareketTanima();
  const jiro = new JiroskopAR();
  const bazKamPos = new THREE.Vector3(0, 0.85, 5.4);
  const bazKamHedef = new THREE.Vector3(0, -0.1, 0);

  function kameraCevir() { kameraYonu = kameraYonu === "environment" ? "user" : "environment"; jiro.onKameraAyarla(kameraYonu === "user"); if (kameraAkis) kameraAc(false); }
  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    jiro.kapat();
    elModu = false; elKure.visible = false; elCanvas.classList.add("gizli");
    sarmalayici.classList.remove("tam-ekran"); document.body.style.overflow = "";
    kameraBtn.textContent = "🖐️ AR Kamerayla Taş Topla"; setTimeout(boyutla, 60);
  }
  async function kameraAc(tam = true) {
    if (!(await kameraIzniOnayla())) return;
    if (!navigator.mediaDevices?.getUserMedia) return alert("Kamera desteklenmiyor. Taşlara dokunarak oynayabilirsin!");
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
    const pt = hkt === EL_HAREKET.Tut || hkt === EL_HAREKET.Tasi ? kiskacOrtasi(lm) : lm[8];
    ndc.set(pt.x * 2 - 1, -(pt.y * 2 - 1)); ray.setFromCamera(ndc, camera); ray.ray.intersectPlane(duzlem, n3);
    elKure.visible = true; elKure.position.copy(n3);

    const serbest = taslar.filter(t => !t.userData.kovada);
    if (hkt === EL_HAREKET.Tut || hkt === EL_HAREKET.Tasi) {
      if (!tutulanTas) {
        const hit = ray.intersectObjects(serbest, false);
        if (hit.length) tutulanTas = hit[0].object;
      }
      if (tutulanTas) tutulanTas.position.lerp(n3, 0.45);
    } else if (hkt === EL_HAREKET.Birak && tutulanTas) {
      const t = tutulanTas; tutulanTas = null;
      const gr = GOREVLER[gorevIdx];
      if (!gr.tekKova && t.position.x > 0) tasEkleKovaya(t, "sag");
      else tasEkleKovaya(t, "sol");
    } else if (hkt === EL_HAREKET.Sec && sn - sonDokun > 0.75) {
      const hit = ray.intersectObjects(serbest, false);
      if (hit.length) {
        sonDokun = sn;
        const gr = GOREVLER[gorevIdx];
        tasEkleKovaya(hit[0].object, !gr.tekKova && solSay >= gr.hedefSol ? "sag" : "sol");
      }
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
    if (roboMixer) roboMixer.update(dt);
    for (const t of taslar) if (!t.userData.kovada && t !== tutulanTas) t.rotation.y += dt * 1.1;
    for (let i = parc.length - 1; i >= 0; i--) {
      const p = parc[i]; p.life -= dt; p.v.y -= 4.2 * dt; p.m.position.addScaledVector(p.v, dt);
      p.m.material.opacity = Math.max(0, p.life / 0.75);
      if (p.life <= 0) { scene.remove(p.m); p.m.material.dispose(); parc.splice(i, 1); }
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  gorevYukle(0);
  raf = requestAnimationFrame(dongu);
  return () => { calisiyor = false; if (raf) cancelAnimationFrame(raf); ro.disconnect(); kameraKapat(); if (roboMixer) roboMixer.stopAllAction(); renderer.dispose(); };
}
