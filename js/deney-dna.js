// Ortaokul (8. Sınıf LGS) 3B AR DNA Çift Sarmal Eşleme ve Mutasyon Onarım Labı
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";
import { kameraIzniOnayla } from "./gizlilik.js";
import { JiroskopAR } from "./jiroskop-ar.js";

const SABLON = ["A", "T", "G", "C", "A", "G"];
const ESLESME = { A: "T", T: "A", G: "C", C: "G" };
const RENKLER = { A: "#22c55e", T: "#ef4444", G: "#facc15", C: "#a855f7" };
const ADLAR = { A: "Adenin", T: "Timin", G: "Guanin", C: "Sitozin" };

export function baslat(kap, dersId) {
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:430px;background:radial-gradient(circle at 50% 25%,#115e59,#0f172a 75%)"
  });
  const durumRozet = el("div", { class: "el-rozet", style: "font-size:15px;padding:8px 14px;border-color:#2dd4bf" }, "");
  const ilerlemeRozet = el("span", { class: "el-rozet", style: "border-color:#facc15" }, "0 / 6");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" }, durumRozet, el("div", { class: "el-butonlar" }, ilerlemeRozet, cevirBtn, kapatBtn));
  sarmalayici.append(hud);

  let adim = 0, bitti = false;
  const butonlar = ["A", "T", "G", "C"].map(baz =>
    el("button", {
      class: "dugme",
      style: `background:${RENKLER[baz]};color:${baz === "G" ? "#111" : "#fff"};min-width:110px`,
      onclick: () => bazSec(baz)
    }, `${baz} (${ADLAR[baz]})`)
  );
  const kameraBtn = el("button", { class: "dugme ikincil", onclick: () => kameraAc(true) }, "🖐️ AR Kamerada İncele");
  const sifirlaBtn = el("button", { class: "dugme ikincil", onclick: bastan }, "🔁 Yeni Zincir");

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🧬 3B AR DNA Eşleme Labı (LGS)"),
    el("p", { class: "soluk", style: "margin:4px 0 8px" }, "Kural: Adenin (A) ↔ Timin (T) · Guanin (G) ↔ Sitozin (C). Şablon zincirdeki sıradaki bazın eşini seçerek 3B çift sarmalı tamamla!"),
    sarmalayici,
    el("div", { class: "dugmeler", style: "margin-top:10px;justify-content:center" }, butonlar),
    el("div", { class: "dugmeler", style: "margin-top:8px" }, kameraBtn, sifirlaBtn)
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
  const bazPos = new THREE.Vector3(0, 0.1, 5.2), bazHedef = new THREE.Vector3(0, 0, 0);
  camera.position.copy(bazPos); camera.lookAt(bazHedef);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a2e35, 1.6));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.0); gunes.position.set(3, 5, 4); scene.add(gunes);

  const helix = new THREE.Group();
  scene.add(helix);
  const sagBasamaklar = [];
  const omurgaMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 });
  const griMat = new THREE.MeshStandardMaterial({ color: 0x334155, transparent: true, opacity: 0.4 });
  const omurgaGeo = new THREE.SphereGeometry(0.13, 14, 14);
  const basamakGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.72, 12);

  function helixKur() {
    while (helix.children.length) helix.remove(helix.children[0]);
    sagBasamaklar.length = 0;
    const r = 0.85;
    SABLON.forEach((baz, i) => {
      const y = -1.15 + i * 0.46;
      const a = i * 0.65;
      const p1 = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      const p2 = new THREE.Vector3(Math.cos(a + Math.PI) * r, y, Math.sin(a + Math.PI) * r);

      const o1 = new THREE.Mesh(omurgaGeo, omurgaMat); o1.position.copy(p1);
      const o2 = new THREE.Mesh(omurgaGeo, omurgaMat); o2.position.copy(p2);

      const sol = new THREE.Mesh(basamakGeo, new THREE.MeshStandardMaterial({ color: RENKLER[baz], emissive: RENKLER[baz], emissiveIntensity: 0.25 }));
      sol.position.copy(p1).lerp(p2, 0.3);
      sol.rotation.z = Math.PI / 2; sol.rotation.y = -a;

      const sag = new THREE.Mesh(basamakGeo, griMat.clone());
      sag.position.copy(p1).lerp(p2, 0.7);
      sag.rotation.z = Math.PI / 2; sag.rotation.y = -a;
      helix.add(o1, o2, sol, sag);
      sagBasamaklar.push(sag);
    });
  }

  function guncelleDurum() {
    ilerlemeRozet.textContent = `${adim} / ${SABLON.length}`;
    if (adim >= SABLON.length) {
      bitti = true;
      durumRozet.textContent = "🏆 DNA Çift Sarmalı Tamamlandı!";
      oku("Tebrikler! DNA eşlemesini hatasız tamamladın!");
      tebrik(); ilerlemeYaz(dersId, "deney", true);
    } else {
      const b = SABLON[adim];
      durumRozet.textContent = `Sıra ${adim + 1}: Şablon ${b} (${ADLAR[b]}) → Karşısına ne gelir?`;
    }
  }

  function bazSec(secilen) {
    if (bitti) return;
    const sablon = SABLON[adim];
    const dogru = ESLESME[sablon];
    if (secilen === dogru) {
      const m = sagBasamaklar[adim].material;
      m.color.set(RENKLER[secilen]);
      m.emissive.set(RENKLER[secilen]);
      m.emissiveIntensity = 0.45;
      m.transparent = false; m.opacity = 1;
      oku(`${ADLAR[sablon]} ile ${ADLAR[dogru]} eşleşti!`);
      adim += 1;
      guncelleDurum();
    } else {
      oku(`Yanlış eşleşme! ${ADLAR[sablon]} karşısına ${ADLAR[dogru]} gelmeli.`);
      durumRozet.textContent = `⚠️ ${sablon} ile ${secilen} eşleşmez! Tekrar dene.`;
    }
  }

  function bastan() {
    adim = 0; bitti = false;
    helixKur(); guncelleDurum();
  }

  function boyutla() {
    const w = sarmalayici.clientWidth || 360, h = sarmalayici.clientHeight || 430;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.z = w < h ? 6.4 : 5.2; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla); ro.observe(sarmalayici); boyutla();

  let kameraAkis = null, kameraVideo = null, kameraYonu = "environment";
  const jiro = new JiroskopAR();
  function kameraCevir() { kameraYonu = kameraYonu === "environment" ? "user" : "environment"; jiro.onKameraAyarla(kameraYonu === "user"); if (kameraAkis) kameraAc(false); }
  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    jiro.kapat(); sarmalayici.classList.remove("tam-ekran"); document.body.style.overflow = "";
    kameraBtn.textContent = "🖐️ AR Kamerada İncele"; setTimeout(boyutla, 60);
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
  function dongu() {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (jiro.aktif) { bazPos.z = camera.position.z; jiro.uygulaKamera(camera, bazPos, bazHedef, dt); }
    helix.rotation.y += dt * (bitti ? 1.2 : 0.45);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }

  bastan();
  raf = requestAnimationFrame(dongu);
  return () => { calisiyor = false; if (raf) cancelAnimationFrame(raf); ro.disconnect(); kameraKapat(); renderer.dispose(); };
}
