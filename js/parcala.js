// 3B parçala-birleştir ve AR.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MODELLER } from "./modeller.js";
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

export async function baslat(kap, dersId, ders) {
  const model = MODELLER[ders.model]();
  if (ders.glb) {
    try {
      const gltf = await new GLTFLoader().loadAsync(ders.glb + new URL(import.meta.url).search);
      for (const id of model.sira) {
        const bulunan = gltf.scene.getObjectByName(id);
        if (bulunan) {
          bulunan.position.set(0, 0, 0);
          bulunan.rotation.set(0, 0, 0);
          model.nesneler[id] = bulunan;
        }
      }
    } catch (e) {
      console.warn("GLB yüklenemedi, yerleşik 3B model kullanılıyor:", e);
    }
  }
  const bilgiler = ders.parcalar;

  // --- Arayüz ---
  const sahneKutu = el("div", { class: "sahne" });
  const ipucu = el("div", { class: "sahne-ipucu" }, "Parmağınla çevir · iki parmakla yakınlaş · bir parçaya dokun");
  sahneKutu.append(ipucu);
  const kaydirici = el("input", { type: "range", min: "0", max: "100", value: "0", class: "kaydirici", "aria-label": "Parçala" });
  const bilgiKutu = el("div", { class: "bilgi" }, el("span", { class: "soluk" }, "Bir parçaya dokun, adını ve görevini öğren."));
  const mesaj = el("div", { class: "oyun-mesaj" });
  const incelePanel = el("div", {},
    el("div", { style: "display:flex;justify-content:space-between;font-weight:800;margin-top:10px" }, el("span", {}, "🧱 Birleşik"), el("span", {}, "Parçalı 💥")),
    kaydirici, bilgiKutu);
  const oyunPanel = el("div", { class: "gizli" }, mesaj, el("div", { class: "bilgi", id: "oyun-ipucu" }));
  const modDugme = el("button", { class: "dugme", onclick: () => (oyunda ? inceleModu() : oyunModu()) }, "🎮 Birleştirme oyunu");
  const kameraDugme = el("button", { class: "dugme ikincil", onclick: kameraToggle }, "📷 Canlı AR");
  const arDugme = el("button", { class: "dugme ikincil", onclick: arAc }, "📱 AR'da gör");

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "Parçala, incele, birleştir"),
    sahneKutu, incelePanel, oyunPanel,
    el("div", { class: "dugmeler", style: "margin-top:12px" }, modDugme, kameraDugme, arDugme)));

  // --- Dokunma ses/titreşim geri bildirimi ---
  let sesCtx = null;
  function dokunmaEfekti() {
    try { navigator.vibrate?.(18); } catch {}
    try {
      sesCtx = sesCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, sesCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, sesCtx.currentTime + 0.07);
      g.gain.setValueAtTime(0.08, sesCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, sesCtx.currentTime + 0.09);
      osc.connect(g); g.connect(sesCtx.destination);
      osc.start(); osc.stop(sesCtx.currentTime + 0.09);
    } catch {}
  }

  // --- Canlı Kamera Etkileşimli AR (Android + iOS + Tablet) ---
  let kameraAkis = null, kameraVideo = null;
  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    sahneKutu.style.background = "";
    kameraDugme.textContent = "📷 Canlı AR";
    ipucu.textContent = "Parmağınla çevir · iki parmakla yakınlaş · bir parçaya dokun";
  }
  async function kameraToggle() {
    if (kameraAkis) { kameraKapat(); return; }
    if (!navigator.mediaDevices?.getUserMedia) {
      alert("Bu tarayıcıda canlı kamera erişimi desteklenmiyor.");
      return;
    }
    kameraDugme.disabled = true; kameraDugme.textContent = "Kamera açılıyor…";
    try {
      kameraAkis = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } }, audio: false
      });
      kameraVideo = el("video", {
        autoplay: "", playsinline: "", muted: "",
        style: "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;border-radius:inherit"
      });
      kameraVideo.srcObject = kameraAkis;
      sahneKutu.style.background = "#000";
      renderer.domElement.style.position = "relative";
      renderer.domElement.style.zIndex = "1";
      sahneKutu.prepend(kameraVideo);
      kameraDugme.textContent = "✖ Kamerayı kapat";
      ipucu.textContent = "📷 Canlı AR aktif: masanın üstünde dokun, parçala ve birleştir!";
    } catch (e) {
      kameraKapat();
      alert("Kamera açılamadı (izin gerekli veya HTTPS ortamında deneyin): " + e.message);
    } finally {
      kameraDugme.disabled = false;
    }
  }

  // --- Sahne ---
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  sahneKutu.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 1.6));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.2);
  gunes.position.set(3, 4, 5); scene.add(gunes);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.target.set(0, model.kamera.hedefY, 0);

  const kok = new THREE.Group();
  scene.add(kok);

  // --- İsteğe bağlı animasyonlu .glb karakter desteği (robotik, canlilar, hareket) ---
  let karakterMixer = null;
  let karakterAksiyonlari = new Map();
  let aktifAksiyon = null;
  let idleAd = null;
  let tekSeferTimer = null;

  function animOynat(ad, tekSefer = false) {
    if (!karakterMixer || !ad || !karakterAksiyonlari.has(ad)) return;
    const next = karakterAksiyonlari.get(ad);
    if (tekSeferTimer) { clearTimeout(tekSeferTimer); tekSeferTimer = null; }
    if (tekSefer) {
      next.reset();
      next.setLoop(THREE.LoopOnce, 1);
      next.clampWhenFinished = true;
      next.fadeIn(0.18).play();
      if (aktifAksiyon && aktifAksiyon !== next) aktifAksiyon.fadeOut(0.18);
      aktifAksiyon = next;
      const ms = Math.max(500, Math.min(3500, next.getClip().duration * 1000));
      tekSeferTimer = setTimeout(() => { if (idleAd) animOynat(idleAd, false); }, ms);
    } else {
      next.setLoop(THREE.LoopRepeat, Infinity);
      next.clampWhenFinished = false;
      if (aktifAksiyon && aktifAksiyon !== next) {
        next.reset().fadeIn(0.22).play();
        aktifAksiyon.fadeOut(0.22);
      } else {
        next.play();
      }
      aktifAksiyon = next;
    }
  }

  function tepkiAnimasyonu() {
    if (!karakterAksiyonlari.size) return;
    const adlar = [...karakterAksiyonlari.keys()];
    const secilen = adlar.find(n => /wave|thumbs|jump|yes|dance|run|walk/i.test(n));
    if (secilen) animOynat(secilen, true);
  }

  if (ders.karakterGlb) {
    try {
      const kGltf = await new GLTFLoader().loadAsync(ders.karakterGlb + new URL(import.meta.url).search);
      const km = kGltf.scene;
      km.rotation.y = ders.karakterYonY || 0;
      km.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(km);
      const size = new THREE.Vector3();
      box.getSize(size);
      const hedefBoy = ders.karakterBoy || 2.15;
      const olcek = size.y > 0.001 ? hedefBoy / size.y : 1;
      km.scale.multiplyScalar(olcek);
      km.updateMatrixWorld(true);
      const sBox = new THREE.Box3().setFromObject(km);
      const sCenter = new THREE.Vector3();
      sBox.getCenter(sCenter);
      km.position.x -= sCenter.x;
      km.position.z -= sCenter.z;
      km.position.y -= sBox.min.y + 1.15;
      scene.add(km);

      if (kGltf.animations && kGltf.animations.length > 0) {
        karakterMixer = new THREE.AnimationMixer(km);
        const animBar = el("div", { style: "display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center" },
          el("span", { class: "soluk", style: "font-size:12px;font-weight:700" }, "🎬 Animasyon:")
        );
        for (const clip of kGltf.animations) {
          const action = karakterMixer.clipAction(clip);
          karakterAksiyonlari.set(clip.name, action);
          const isIdle = /idle|survey|stand/i.test(clip.name);
          animBar.append(el("button", {
            class: "dugme kucuk ikincil",
            style: "padding:4px 9px;font-size:12px",
            onclick: () => animOynat(clip.name, !isIdle)
          }, clip.name));
        }
        incelePanel.append(animBar);
        idleAd = [...karakterAksiyonlari.keys()].find(n => /idle|survey|stand/i.test(n)) || kGltf.animations[0].name;
        animOynat(idleAd, false);
      }
    } catch (e) {
      console.warn("Karakter GLB yüklenemedi:", e);
    }
  }
  const parcalar = {};
  // İsteğe bağlı dönüşler: model.don.toplu / model.don.dagitik (Euler)
  const donus = (hal, id) => new THREE.Quaternion().setFromEuler(model.don?.[hal]?.[id] || new THREE.Euler());
  const Q = Object.fromEntries(model.sira.map(id => [id, { toplu: donus("toplu", id), dagitik: donus("dagitik", id) }]));
  for (const id of model.sira) {
    const n = model.nesneler[id];
    n.traverse(o => (o.userData.parcaId = id));
    n.position.copy(model.toplu[id]);
    n.quaternion.copy(Q[id].toplu);
    kok.add(n);
    parcalar[id] = { nesne: n, hedef: model.toplu[id].clone(), hedefQ: Q[id].toplu.clone(), olcek: 1 };
  }

  function boyutla() {
    const w = sahneKutu.clientWidth, h = sahneKutu.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 2;
    const d = Math.max(model.kamera.boy / t, model.kamera.en / (t * camera.aspect)) * 1.08;
    camera.position.set(d * 0.18, model.kamera.hedefY + d * 0.22, d);
    const dt = Math.max(model.kamera.topluBoy / t, model.kamera.topluEn / (t * camera.aspect)) * 1.08;
    enYakin = Math.min(d / dt, 2.6);
    camera.updateProjectionMatrix();
  }
  let enYakin = 1, yakinlik = 1, oyunda = false, adim = 0; // birleşikken modele yaklaş
  const ro = new ResizeObserver(boyutla);
  ro.observe(sahneKutu);
  boyutla();

  let calisiyor = true;
  const clock = new THREE.Clock();
  (function dongu() {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (karakterMixer) karakterMixer.update(dt);
    for (const p of Object.values(parcalar)) {
      p.nesne.position.lerp(p.hedef, 0.14);
      p.nesne.quaternion.slerp(p.hedefQ, 0.14);
      const s = THREE.MathUtils.lerp(p.nesne.scale.x, p.olcek, 0.2);
      p.nesne.scale.setScalar(s);
    }
    const hedefZoom = oyunda ? 1 : THREE.MathUtils.lerp(enYakin, 1, kaydirici.value / 100);
    yakinlik = THREE.MathUtils.lerp(yakinlik, hedefZoom, 0.12);
    if (Math.abs(camera.zoom - yakinlik) > 1e-4) { camera.zoom = yakinlik; camera.updateProjectionMatrix(); }
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(dongu);
  })();

  // --- İncele modu ---
  let secili = null;
  kaydirici.addEventListener("input", () => {
    const t = kaydirici.value / 100;
    for (const id of model.sira) {
      parcalar[id].hedef.lerpVectors(model.toplu[id], model.dagitik[id], t);
      parcalar[id].hedefQ.slerpQuaternions(Q[id].toplu, Q[id].dagitik, t);
    }
  });

  function sec(id) {
    secili = id;
    for (const [k, p] of Object.entries(parcalar)) p.olcek = k === id ? 1.12 : 1;
    const b = bilgiler[id];
    bilgiKutu.innerHTML = "";
    bilgiKutu.append(el("b", {}, b.ad), el("div", {}, b.aciklama),
      el("button", { class: "dugme kucuk ikincil", style: "margin-top:8px", onclick: () => oku(`${b.ad}. ${b.aciklama}`) }, "🔊 Dinle"));
    oku(b.ad);
    tepkiAnimasyonu();
  }

  // --- Oyun modu ---

  function oyunModu() {
    oyunda = true; adim = 0;
    modDugme.textContent = "🔍 İncele moduna dön";
    incelePanel.classList.add("gizli"); oyunPanel.classList.remove("gizli");
    const yerler = [...model.oyunYerleri].sort(() => Math.random() - 0.5);
    model.sira.forEach((id, i) => { parcalar[id].hedef.copy(yerler[i]); parcalar[id].hedefQ.copy(Q[id].dagitik); parcalar[id].olcek = 1; });
    mesaj.textContent = ders.oyunMesaji || "Ortada sen kur! İpucundaki parçaya dokun.";
    siradakiIpucu();
  }
  function siradakiIpucu() {
    const id = model.sira[adim];
    const k = oyunPanel.querySelector("#oyun-ipucu");
    k.innerHTML = "";
    k.append(el("b", {}, `${adim + 1}. parça`), el("div", {}, bilgiler[id].ipucu),
      el("button", { class: "dugme kucuk ikincil", style: "margin-top:8px", onclick: () => oku(bilgiler[id].ipucu) }, "🔊 Dinle"));
  }
  function oyunDokun(id) {
    const beklenen = model.sira[adim];
    if (model.sira.indexOf(id) < adim) return;
    if (id === beklenen) {
      parcalar[id].hedef.copy(model.toplu[id]);
      parcalar[id].hedefQ.copy(Q[id].toplu);
      adim++;
      if (adim === model.sira.length) {
        mesaj.textContent = "🎉 Harika! Hepsini doğru yerleştirdin!";
        oyunPanel.querySelector("#oyun-ipucu").innerHTML = "<b>Tamamlandı</b>Şimdi AR'da masana koyabilir ya da testi çözebilirsin.";
        oku("Harika! Hepsini doğru yerleştirdin!");
        tebrik(); ilerlemeYaz(dersId, "parcala", true);
      } else {
        mesaj.textContent = `✅ Doğru: ${bilgiler[id].ad}`;
        oku(`Doğru! ${bilgiler[id].ad}`);
        tepkiAnimasyonu();
        siradakiIpucu();
      }
    } else {
      mesaj.textContent = `Bu ${bilgiler[id].ad}. Tekrar dene!`;
      mesaj.classList.remove("sarsil"); void mesaj.offsetWidth; mesaj.classList.add("sarsil");
      parcalar[id].olcek = 0.85; setTimeout(() => (parcalar[id].olcek = 1), 250);
    }
  }
  function inceleModu() {
    oyunda = false;
    modDugme.textContent = "🎮 Birleştirme oyunu";
    incelePanel.classList.remove("gizli"); oyunPanel.classList.add("gizli");
    kaydirici.dispatchEvent(new Event("input"));
  }

  // --- Dokunma (sürüklemeyi dokunmadan ayır) ---
  const ray = new THREE.Raycaster(), fare = new THREE.Vector2();
  let basla = null;
  renderer.domElement.addEventListener("pointerdown", e => (basla = { x: e.clientX, y: e.clientY }));
  renderer.domElement.addEventListener("pointerup", e => {
    if (!basla || Math.hypot(e.clientX - basla.x, e.clientY - basla.y) > 8) return;
    const r = renderer.domElement.getBoundingClientRect();
    fare.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(fare, camera);
    const vur = ray.intersectObjects(kok.children, true).find(v => v.object.visible);
    if (!vur) return;
    const id = vur.object.userData.parcaId;
    dokunmaEfekti();
    oyunda ? oyunDokun(id) : sec(id);
  });

  // --- AR ---
  async function arAc() {
    arDugme.disabled = true; arDugme.textContent = "Hazırlanıyor…";
    try {
      const mv = document.getElementById("ar-model");
      let url = null;
      if (ders.karakterGlb) {
        mv.src = ders.karakterGlb;
        mv.setAttribute("autoplay", "");
        mv.alt = ders.baslik;
      } else {
        const kopya = kok.clone(true);
        const t = oyunda ? 0 : kaydirici.value / 100;
        kopya.children.forEach((c, i) => {
          const id = model.sira[i];
          c.scale.setScalar(1);
          c.position.lerpVectors(model.toplu[id], model.dagitik[id], t);
          c.quaternion.slerpQuaternions(Q[id].toplu, Q[id].dagitik, t);
        });
        const sar = new THREE.Group();
        sar.add(kopya); sar.scale.setScalar(model.arOlcek);
        const kutu = new THREE.Box3().setFromObject(sar);
        kopya.position.y -= kutu.min.y / model.arOlcek; // modeli zemine oturt
        const veri = await new GLTFExporter().parseAsync(sar, { binary: true });
        url = URL.createObjectURL(new Blob([veri], { type: "model/gltf-binary" }));
        mv.removeAttribute("autoplay");
        mv.src = url;
        mv.alt = ders.baslik;
      }
      document.getElementById("ar-perde").classList.add("acik");
      document.getElementById("ar-kapat").onclick = () => {
        document.getElementById("ar-perde").classList.remove("acik");
        if (url) URL.revokeObjectURL(url);
      };
      document.getElementById("ar-not").textContent = mv.canActivateAR === false
        ? "Bu cihazda AR açılmıyor; modeli burada çevirerek inceleyebilirsin."
        : "Telefonunu masaya ya da yere doğrult.";
    } catch (h) {
      alert("AR modeli hazırlanamadı: " + h.message);
    } finally {
      arDugme.disabled = false; arDugme.textContent = "📱 AR'da gör";
    }
  }

  return () => {
    if (tekSeferTimer) clearTimeout(tekSeferTimer);
    if (karakterMixer) karakterMixer.stopAllAction();
    kameraKapat();
    calisiyor = false; ro.disconnect(); controls.dispose(); renderer.dispose();
  };
}
