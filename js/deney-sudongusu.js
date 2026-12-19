// İlkokul 3B AR Simülatörü: Su Döngüsü (Buharlaşma, Yoğuşma, Yağmur ve Kar)
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";
import { kameraIzniOnayla } from "./gizlilik.js";
import { JiroskopAR } from "./jiroskop-ar.js";

const GOREVLER = [
  "Buharlaşmayı başlat (Sıcaklık ≥ 28°C)",
  "Yoğuşma ile yoğun bulut oluştur (Bulut yoğunluğu ≥ %60)",
  "Yağmur yağdır (Bulut yoğunluğu yüksek + üst hava ılık)",
  "Kar yağdır (Üst hava sıcaklığı ≤ 0°C soğuk mod)"
];

export function baslat(kap, dersId) {
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:430px;background:linear-gradient(180deg,#0c4a6e 0%,#0284c7 55%,#0369a1 100%)"
  });
  const durumRozet = el("div", { class: "el-rozet", style: "font-size:14px;padding:7px 14px;border-color:#38bdf8" }, "☀️ Sıcaklığı artırarak başla!");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" }, durumRozet, el("div", { class: "el-butonlar" }, cevirBtn, kapatBtn));
  sarmalayici.append(hud);

  let sicaklik = 20;
  let sogukHava = false;
  let bulutYogun = 20;
  const tamam = new Set();

  const sicLbl = el("b", {}, "20 °C");
  const sicRange = el("input", {
    type: "range", min: "5", max: "40", value: "20", class: "kaydirici",
    oninput: e => { sicaklik = Number(e.target.value); sicLbl.textContent = `${sicaklik} °C`; kontrol(); }
  });
  const sogukBtn = el("button", {
    class: "dugme ikincil kucuk",
    onclick: () => {
      sogukHava = !sogukHava;
      sogukBtn.textContent = sogukHava ? "❄️ Üst Hava: -4°C (Soğuk)" : "🌤️ Üst Hava: 12°C (Ilık)";
      if (sogukHava) bulutYogun = Math.max(bulutYogun, 75);
      kontrol();
    }
  }, "🌤️ Üst Hava: 12°C (Ilık)");
  const kameraBtn = el("button", { class: "dugme", style: "background:#0284c7", onclick: () => kameraAc(true) }, "🖐️ AR Kamerayla İzle");
  const liste = el("div", { class: "gorevler" });

  function listeyiCiz() {
    liste.innerHTML = "";
    GOREVLER.forEach((ad, i) => liste.append(el("div", { class: "gorev" + (tamam.has(i) ? " tamam" : "") }, el("span", { class: "t" }, tamam.has(i) ? "✅" : "⬜"), ad)));
  }

  function tamamla(i) {
    if (tamam.has(i)) return;
    tamam.add(i); listeyiCiz();
    if (tamam.size === GOREVLER.length) {
      durumRozet.textContent = "🏆 Harika! Su döngüsünün 4 aşamasını da gördün!";
      oku("Tebrikler! Su döngüsünün tüm aşamalarını tamamladın!");
      tebrik(); ilerlemeYaz(dersId, "deney", true);
    }
  }

  function kontrol() {
    if (sicaklik >= 28) { tamamla(0); durumRozet.textContent = "💨 Buharlaşma başladı! Su yükseliyor."; }
    if (bulutYogun >= 60) { tamamla(1); }
    if (bulutYogun >= 65 && !sogukHava) { tamamla(2); durumRozet.textContent = "🌧️ Yoğuşma → Yağmur yağıyor!"; }
    if (bulutYogun >= 65 && sogukHava) { tamamla(3); durumRozet.textContent = "❄️ Dondurucu soğuk → Kar yağıyor!"; }
  }

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🌧️ AR Su Döngüsü Simülatörü (İlkokul)"),
    sarmalayici,
    el("div", { style: "display:flex;justify-content:space-between;margin-top:10px" }, el("span", {}, "☀️ Güneş / Su Sıcaklığı:"), sicLbl),
    sicRange,
    el("div", { class: "dugmeler" }, kameraBtn, sogukBtn),
    liste
  ));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.style.cssText = "position:relative;z-index:1;width:100%;height:100%;display:block";
  sarmalayici.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
  const bazPos = new THREE.Vector3(0, 0.4, 5.4), bazHedef = new THREE.Vector3(0, 0, 0);
  camera.position.copy(bazPos); camera.lookAt(bazHedef);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a3a52, 1.5));
  const gunesL = new THREE.DirectionalLight(0xfffbeb, 2.0); gunesL.position.set(-2, 4, 3); scene.add(gunesL);

  const deniz = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 1.8), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25 }));
  deniz.position.set(-0.6, -1.15, 0);
  const dag = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.75, 6), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 }));
  dag.position.set(1.35, -0.55, -0.1);
  const zirve = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.65, 6), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 }));
  zirve.position.set(1.35, 0.02, -0.1);

  const gunes = new THREE.Mesh(new THREE.SphereGeometry(0.48, 28, 24), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.1 }));
  gunes.position.set(-1.55, 1.15, -0.2);

  const bulut = new THREE.Group();
  const bulutMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
  for (const [bx, by, br] of [[-0.48, 0, 0.36], [0, 0.16, 0.48], [0.48, 0, 0.35]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(br, 18, 14), bulutMat); m.position.set(bx, by, 0); bulut.add(m);
  }
  bulut.position.set(0.85, 1.15, 0.1);
  scene.add(deniz, dag, zirve, gunes, bulut);

  // Buhar, yağmur ve kar parçacıkları
  const buharlar = [], damlalar = [];
  const bGeo = new THREE.SphereGeometry(0.06, 10, 10);
  const dGeo = new THREE.ConeGeometry(0.045, 0.18, 8);
  const kGeo = new THREE.OctahedronGeometry(0.055, 0);

  function boyutla() {
    const w = sarmalayici.clientWidth || 360, h = sarmalayici.clientHeight || 430;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.z = w < h ? 6.8 : 5.4; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla); ro.observe(sarmalayici); boyutla();

  let kameraAkis = null, kameraVideo = null, kameraYonu = "environment";
  const jiro = new JiroskopAR();
  function kameraCevir() { kameraYonu = kameraYonu === "environment" ? "user" : "environment"; jiro.onKameraAyarla(kameraYonu === "user"); if (kameraAkis) kameraAc(false); }
  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    jiro.kapat(); sarmalayici.classList.remove("tam-ekran"); document.body.style.overflow = "";
    kameraBtn.textContent = "🖐️ AR Kamerayla İzle"; setTimeout(boyutla, 60);
  }
  async function kameraAc(tam = true) {
    if (!(await kameraIzniOnayla())) return;
    if (!navigator.mediaDevices?.getUserMedia) return alert("Kamera desteklenmiyor.");
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    try {
      kameraAkis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: kameraYonu } }, audio: false });
      const aynali = kameraYonu === "user";
      kameraVideo = el("video", { autoplay: "", playsinline: "", muted: "", style: `position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;border-radius:inherit;${aynali ? "transform:scaleX(-1);" : ""}` });
      kameraVideo.srcObject = kameraAkis; jiro.baslat(aynali);
      if (tam) sarmalayici.classList.add("tam-ekran"); document.body.style.overflow = "hidden";
      sarmalayici.prepend(kameraVideo); await kameraVideo.play().catch(() => {});
      kameraBtn.textContent = "✖ Kamerayı kapat"; setTimeout(boyutla, 60);
    } catch (e) { kameraKapat(); alert("Kamera açılamadı: " + e.message); }
  }

  let calisiyor = true, raf = null;
  const clock = new THREE.Clock();
  function dongu(ms) {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05), t = (ms || 0) * 0.001;
    if (jiro.aktif) { bazPos.z = camera.position.z; jiro.uygulaKamera(camera, bazPos, bazHedef, dt); }

    gunes.scale.setScalar(0.85 + (sicaklik / 40) * 0.4 + Math.sin(t * 2) * 0.04);
    if (sicaklik >= 28) {
      bulutYogun = Math.min(100, bulutYogun + dt * 14);
      if (bulutYogun >= 60) kontrol();
    } else if (sicaklik < 18) {
      bulutYogun = Math.max(15, bulutYogun - dt * 5);
    }

    const koyuluk = 1 - (bulutYogun / 100) * 0.48;
    bulutMat.color.setRGB(koyuluk, koyuluk + 0.02, koyuluk + 0.05);
    bulut.scale.setScalar(0.7 + (bulutYogun / 100) * 0.6);

    // Buharlaşma
    if (sicaklik >= 24 && Math.random() < (sicaklik - 18) * 0.015) {
      const m = new THREE.Mesh(bGeo, new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72 }));
      m.position.set(-1.3 + Math.random() * 1.4, -0.85, (Math.random() - 0.5) * 0.6);
      scene.add(m); buharlar.push({ m, vy: 0.6 + (sicaklik / 40) * 0.7, life: 2.3 });
    }
    for (let i = buharlar.length - 1; i >= 0; i--) {
      const b = buharlar[i]; b.life -= dt; b.m.position.y += b.vy * dt; b.m.position.x += dt * 0.35;
      b.m.material.opacity = Math.max(0, b.life / 2.3 * 0.7);
      if (b.life <= 0) { scene.remove(b.m); b.m.material.dispose(); buharlar.splice(i, 1); }
    }

    // Yağmur / Kar
    if (bulutYogun >= 55 && Math.random() < 0.32) {
      const m = new THREE.Mesh(sogukHava ? kGeo : dGeo, new THREE.MeshBasicMaterial({ color: sogukHava ? 0xffffff : 0x38bdf8, transparent: true, opacity: 0.85 }));
      m.position.set(0.2 + Math.random() * 1.3, 0.85, (Math.random() - 0.5) * 0.4);
      scene.add(m); damlalar.push({ m, vy: sogukHava ? -0.9 : -2.6, life: 1.5 });
    }
    for (let i = damlalar.length - 1; i >= 0; i--) {
      const d = damlalar[i]; d.life -= dt; d.m.position.y += d.vy * dt;
      if (sogukHava) d.m.position.x += Math.sin(t * 4 + i) * 0.008;
      if (d.m.position.y < -1.1 || d.life <= 0) { scene.remove(d.m); d.m.material.dispose(); damlalar.splice(i, 1); }
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  listeyiCiz();
  raf = requestAnimationFrame(dongu);
  return () => { calisiyor = false; if (raf) cancelAnimationFrame(raf); ro.disconnect(); kameraKapat(); renderer.dispose(); };
}
