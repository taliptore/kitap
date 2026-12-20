// JigSpace Tarzı Etkileşimli Sesli 3B Konu Anlatıcısı ("🎬 İzle" sekmesi için).
// Video dosyası olmayan derslerde 3B modeli parça parça vurgulayarak Türkçe sesli anlatır.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { el, ilerlemeYaz } from "./ortak.js";
import { MODELLER } from "./modeller.js";

/** Ders verisinden adım adım anlatım slaytlarını üretir (saf fonksiyon). */
export function slaytlarOlustur(ders) {
  if (!ders) return [];
  const slaytlar = [
    {
      id: "_giris",
      baslik: `${ders.simge || "🎬"} ${ders.baslik}`,
      metin: ders.video?.ozet || `${ders.baslik} konusunu üç boyutlu model üzerinde adım adım inceleyelim.`,
      parcaId: null,
      dagitik: false
    }
  ];

  for (const [pid, p] of Object.entries(ders.parcalar || {})) {
    slaytlar.push({
      id: pid,
      baslik: `🔎 ${p.ad}`,
      metin: p.aciklama || p.ipucu || p.ad,
      parcaId: pid,
      dagitik: true
    });
  }

  slaytlar.push({
    id: "_ozet",
    baslik: "✅ Konu Özeti Tamamlandı!",
    metin: "Harika! Tüm bölümleri öğrendin. Şimdi üç boyutlu modeli elinle parçalayabilir, artırılmış gerçeklik deneyini başlatabilir veya mini testi çözebilirsin!",
    parcaId: null,
    dagitik: false
  });
  return slaytlar;
}

function sesliOkuBekle(metin, iptalSinyali) {
  return new Promise((coz) => {
    const tahminiSn = Math.max(3.4, Math.min(11, metin.length * 0.075));
    let bitti = false;
    const bitir = () => {
      if (bitti) return;
      bitti = true;
      clearTimeout(yedekTimer);
      coz();
    };
    const yedekTimer = setTimeout(bitir, tahminiSn * 1000);
    iptalSinyali.iptalEt = () => {
      clearTimeout(yedekTimer);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        speechSynthesis.cancel();
      }
      bitti = true;
    };

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(metin);
        u.lang = "tr-TR";
        const ses = speechSynthesis.getVoices().find((s) => s.lang?.toLowerCase().startsWith("tr"));
        if (ses) u.voice = ses;
        u.rate = 0.94;
        u.onend = () => setTimeout(bitir, 450);
        u.onerror = () => {};
        speechSynthesis.speak(u);
      } catch {}
    }
  });
}

export async function canliAnlatimKur(kutu, dersId, ders) {
  const slaytlar = slaytlarOlustur(ders);
  kutu.innerHTML = "";
  kutu.style.cssText = "position:relative;border-radius:16px;overflow:hidden;background:radial-gradient(circle at 50% 25%,#1e3a5f,#0f172a 78%);min-height:360px;display:flex;flex-direction:column";

  const tuvalKap = el("div", { style: "position:relative;height:260px;width:100%;touch-action:none;cursor:grab" });
  const adimRozet = el("div", {
    style: "position:absolute;top:10px;left:10px;z-index:3;background:rgba(15,23,42,.78);color:#f8fafc;padding:5px 11px;border-radius:999px;font-size:12px;font-weight:800;border:1px solid rgba(56,189,248,.5)"
  }, `🎬 3B Sesli Anlatım · 1 / ${slaytlar.length}`);

  const dondurIpucu = el("div", {
    style: "position:absolute;top:10px;right:10px;z-index:3;background:rgba(15,23,42,.65);color:#cbd5e1;padding:4px 9px;border-radius:999px;font-size:11px"
  }, "🔄 Parmağınla döndür");

  tuvalKap.append(adimRozet, dondurIpucu);

  const altPanel = el("div", {
    style: "background:rgba(15,23,42,.92);color:#f8fafc;padding:12px 14px;border-top:1px solid rgba(148,163,184,.2);display:grid;gap:8px"
  });
  const slaytBaslik = el("div", { style: "font-weight:900;font-size:16px;color:#38bdf8" });
  const slaytMetin = el("div", { style: "font-size:14px;line-height:1.45;color:#e2e8f0;min-height:40px" });
  const ilerlemeCubuk = el("div", { style: "height:6px;background:#1e293b;border-radius:999px;overflow:hidden" });
  const ilerlemeDolgu = el("div", { style: "height:100%;width:0%;background:linear-gradient(90deg,#38bdf8,#22c55e);transition:width .3s" });
  ilerlemeCubuk.append(ilerlemeDolgu);

  const oynatBtn = el("button", {
    class: "dugme kucuk",
    style: "background:#16a34a;font-size:14px;padding:8px 16px",
    onclick: () => oynatDuraklat()
  }, "▶️ Sesli Anlatımı Başlat");
  const geriBtn = el("button", {
    class: "dugme ikincil kucuk",
    style: "padding:8px 12px",
    onclick: () => adimSec(Math.max(0, aktifIdx - 1), true)
  }, "⏮️");
  const ileriBtn = el("button", {
    class: "dugme ikincil kucuk",
    style: "padding:8px 12px",
    onclick: () => adimSec(Math.min(slaytlar.length - 1, aktifIdx + 1), true)
  }, "⏭️");

  const kontrolSatir = el("div", { style: "display:flex;align-items:center;gap:8px;flex-wrap:wrap" },
    oynatBtn, geriBtn, ileriBtn
  );
  altPanel.append(slaytBaslik, slaytMetin, ilerlemeCubuk, kontrolSatir);
  kutu.append(tuvalKap, altPanel);

  // --- 3B Sahne Kurulumu ---
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
  tuvalKap.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 60);
  camera.position.set(0, 0.35, 5.2);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.55));
  const gunes = new THREE.DirectionalLight(0xffffff, 2.2);
  gunes.position.set(3, 5, 4);
  scene.add(gunes);

  const kokGrup = new THREE.Group();
  scene.add(kokGrup);

  const fabrika = MODELLER[ders.model];
  const modelVeri = fabrika ? fabrika() : null;
  if (modelVeri) {
    for (const id of modelVeri.sira) {
      const n = modelVeri.nesneler[id];
      if (!n) continue;
      if (modelVeri.toplu?.[id]) n.position.copy(modelVeri.toplu[id]);
      if (modelVeri.don?.toplu?.[id]) n.rotation.copy(modelVeri.don.toplu[id]);
      kokGrup.add(n);
    }
  }

  // Vurgu halkası
  const vurguHalka = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.03, 12, 36),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.9 })
  );
  vurguHalka.visible = false;
  kokGrup.add(vurguHalka);

  // Varsa animasyonlu GLB karakteri arka/orta planda göster
  let mixer = null;
  let calisiyor = true;
  if (ders.karakterGlb) {
    new GLTFLoader().load(
      ders.karakterGlb + new URL(import.meta.url).search,
      (gltf) => {
        if (!calisiyor) return;
        const km = gltf.scene;
        const box = new THREE.Box3().setFromObject(km);
        const sz = new THREE.Vector3(); box.getSize(sz);
        km.scale.multiplyScalar((ders.karakterBoy || 1.9) / Math.max(sz.y, 0.01));
        km.updateMatrixWorld(true);
        const sb = new THREE.Box3().setFromObject(km);
        const c = new THREE.Vector3(); sb.getCenter(c);
        km.position.set(-c.x, -1.05 - sb.min.y, -c.z - 0.15);
        kokGrup.add(km);
        if (gltf.animations?.length) {
          mixer = new THREE.AnimationMixer(km);
          mixer.clipAction(gltf.animations[0]).play();
        }
      },
      undefined,
      () => {}
    );
  }

  // Parmağınla döndürme
  let surukle = false, sonX = 0, kullaniciRotY = 0;
  const birak = () => { surukle = false; };
  tuvalKap.addEventListener("pointerdown", (e) => { surukle = true; sonX = e.clientX; });
  window.addEventListener("pointerup", birak);
  tuvalKap.addEventListener("pointermove", (e) => {
    if (!surukle) return;
    kullaniciRotY += (e.clientX - sonX) * 0.01;
    sonX = e.clientX;
  });

  let aktifIdx = 0;
  let oynuyor = false;
  const sinyal = { iptalEt: null };

  function slaytGoster(i) {
    aktifIdx = i;
    const s = slaytlar[i];
    adimRozet.textContent = `🎬 3B Sesli Anlatım · ${i + 1} / ${slaytlar.length}`;
    slaytBaslik.textContent = s.baslik;
    slaytMetin.textContent = s.metin;
    ilerlemeDolgu.style.width = `${((i + 1) / slaytlar.length) * 100}%`;

    if (s.parcaId && modelVeri?.nesneler[s.parcaId]) {
      vurguHalka.visible = true;
    } else {
      vurguHalka.visible = false;
    }
    if (i === slaytlar.length - 1) {
      ilerlemeYaz(dersId, "ders", true);
    }
  }

  async function oynatDongusu() {
    while (oynuyor && calisiyor && aktifIdx < slaytlar.length) {
      slaytGoster(aktifIdx);
      await sesliOkuBekle(`${slaytlar[aktifIdx].baslik}. ${slaytlar[aktifIdx].metin}`, sinyal);
      if (!oynuyor || !calisiyor) break;
      if (aktifIdx + 1 < slaytlar.length) {
        aktifIdx++;
      } else {
        oynuyor = false;
        oynatBtn.textContent = "🔁 Tekrar Dinle";
        oynatBtn.style.background = "#2563eb";
        break;
      }
    }
  }

  function oynatDuraklat() {
    if (oynuyor) {
      oynuyor = false;
      sinyal.iptalEt?.();
      oynatBtn.textContent = "▶️ Devam Et";
      oynatBtn.style.background = "#16a34a";
      return;
    }
    if (aktifIdx >= slaytlar.length - 1 && oynatBtn.textContent.includes("Tekrar")) {
      aktifIdx = 0;
    }
    oynuyor = true;
    oynatBtn.textContent = "⏸️ Duraklat";
    oynatBtn.style.background = "#d97706";
    oynatDongusu();
  }

  function adimSec(yeniIdx, manuel = false) {
    sinyal.iptalEt?.();
    aktifIdx = yeniIdx;
    slaytGoster(aktifIdx);
    if (manuel && oynuyor) {
      oynatDongusu();
    }
  }

  function boyutla() {
    const w = tuvalKap.clientWidth || 340;
    const h = tuvalKap.clientHeight || 260;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const bazZ = modelVeri?.kamera ? Math.max(modelVeri.kamera.en, modelVeri.kamera.boy) * 0.92 : 5.0;
    camera.position.z = w < h ? bazZ * 1.15 : bazZ;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(boyutla);
  ro.observe(tuvalKap);
  boyutla();
  slaytGoster(0);

  const clock = new THREE.Clock();
  let raf = null;
  let zaman = 0;

  function dongu() {
    if (!calisiyor) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    zaman += dt;

    if (!surukle) kullaniciRotY += dt * 0.32;
    kokGrup.rotation.y = kullaniciRotY;

    const s = slaytlar[aktifIdx];
    if (modelVeri) {
      for (const id of modelVeri.sira) {
        const n = modelVeri.nesneler[id];
        if (!n) continue;
        const hedefKonum = (s.dagitik ? modelVeri.dagitik?.[id] : modelVeri.toplu?.[id]) || modelVeri.toplu?.[id];
        if (hedefKonum) n.position.lerp(hedefKonum, Math.min(1, dt * 5.5));
        const hedefOlcek = s.parcaId ? (id === s.parcaId ? 1.18 + Math.sin(zaman * 5) * 0.05 : 0.86) : 1.0;
        const sSimdi = n.scale.x + (hedefOlcek - n.scale.x) * Math.min(1, dt * 7);
        n.scale.setScalar(sSimdi);
        if (s.parcaId === id) {
          vurguHalka.position.copy(n.position);
          vurguHalka.rotation.y = -kokGrup.rotation.y;
          vurguHalka.scale.setScalar(1 + Math.sin(zaman * 6) * 0.08);
        }
      }
    }

    if (mixer) mixer.update(dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(dongu);
  }
  raf = requestAnimationFrame(dongu);

  return () => {
    calisiyor = false;
    oynuyor = false;
    sinyal.iptalEt?.();
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener("pointerup", birak);
    ro.disconnect();
    if (mixer) mixer.stopAllAction();
    renderer.dispose();
  };
}
