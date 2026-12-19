// 3B modeller. Her parça kendi merkezinde kurulur; "toplu" birleşik hâldeki yeri,
// "dagitik" incele modundaki yeri, "oyunYerleri" oyunda parçaların dağıldığı yerlerdir.
import * as THREE from "three";

function rastgele(tohum) {
  return () => ((tohum = (tohum * 16807) % 2147483647) / 2147483647);
}

function dunyaDokusu() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#2a7fd4"; g.fillRect(0, 0, 512, 256);
  const r = rastgele(7);
  for (let i = 0; i < 26; i++) {
    const x = r() * 512, y = 40 + r() * 176, s = 14 + r() * 38;
    g.fillStyle = r() > 0.35 ? "#3fa34d" : "#b98d4f";
    g.beginPath();
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2, rr = s * (0.6 + r() * 0.6);
      g.lineTo(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr);
    }
    g.fill();
  }
  g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, 512, 16); g.fillRect(0, 240, 512, 16);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const kesik = (r, renk, yan = THREE.DoubleSide) => new THREE.Mesh(
  new THREE.SphereGeometry(r, 64, 40, 0, Math.PI * 1.5),
  new THREE.MeshStandardMaterial({ color: renk, roughness: 0.75, side: yan })
);

export const MODELLER = {
  dunya() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const ic = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 32),
      new THREE.MeshStandardMaterial({ color: 0xffe07a, emissive: 0xffb300, emissiveIntensity: 0.6, roughness: 0.4 }));
    const dis = kesik(0.6, 0xff9a3c);
    const manto = kesik(0.9, 0xd2502f);
    const kabuk = new THREE.Group();
    const dokulu = new THREE.Mesh(new THREE.SphereGeometry(1.0, 64, 40, 0, Math.PI * 1.5),
      new THREE.MeshStandardMaterial({ map: dunyaDokusu(), roughness: 0.8 }));
    const kabukIc = kesik(0.985, 0x8a5a33, THREE.BackSide);
    kabuk.add(dokulu, kabukIc);
    for (const m of [dis, manto, dokulu, kabukIc]) m.rotation.y = Math.PI * 0.8;
    return {
      sira: ["ic_cekirdek", "dis_cekirdek", "manto", "kabuk"],
      nesneler: { ic_cekirdek: ic, dis_cekirdek: dis, manto, kabuk },
      toplu: { ic_cekirdek: v(0, 0), dis_cekirdek: v(0, 0), manto: v(0, 0), kabuk: v(0, 0) },
      dagitik: { ic_cekirdek: v(-2.95, 0), dis_cekirdek: v(-1.7, 0), manto: v(0.1, 0), kabuk: v(2.3, 0) },
      oyunYerleri: [v(-2.5, 1.35), v(2.5, 1.35), v(-2.5, -1.35), v(2.5, -1.35)],
      kamera: { hedefY: 0, en: 7.4, boy: 4.8, topluEn: 2.4, topluBoy: 2.4 },
      arOlcek: 0.15
    };
  },

  ampul() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const metal = new THREE.MeshStandardMaterial({ color: 0xc9cdd4, metalness: 0.9, roughness: 0.3 });
    const pirinc = new THREE.MeshStandardMaterial({ color: 0xd9a53b, metalness: 0.85, roughness: 0.35 });
    const cam = new THREE.MeshStandardMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });

    const kontak = new THREE.Group();
    kontak.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.12, 32), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 })));
    const uc = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 24), pirinc);
    uc.position.y = -0.09; kontak.add(uc);

    const duy = new THREE.Group();
    duy.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.6, 40), metal));
    for (let i = 0; i < 4; i++) {
      const dis = new THREE.Mesh(new THREE.TorusGeometry(0.35 - i * 0.012, 0.035, 10, 40), metal);
      dis.rotation.x = Math.PI / 2; dis.position.y = 0.2 - i * 0.14; duy.add(dis);
    }

    const teller = new THREE.Group();
    const ayak = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.16, 0.5, 20), cam.clone());
    ayak.material.opacity = 0.5; ayak.position.y = -0.35; teller.add(ayak);
    for (const x of [-0.22, 0.22]) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.8, 8), metal);
      t.position.set(x * 0.6, 0.22, 0); t.rotation.z = -x * 0.5; teller.add(t);
    }

    class Sarmal extends THREE.Curve {
      getPoint(t, h = new THREE.Vector3()) {
        const a = t * Math.PI * 2 * 9;
        return h.set(-0.25 + t * 0.5, Math.sin(a) * 0.045 + Math.sin(t * Math.PI) * 0.06, Math.cos(a) * 0.045);
      }
    }
    const flaman = new THREE.Mesh(new THREE.TubeGeometry(new Sarmal(), 300, 0.012, 6),
      new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff8c1a, emissiveIntensity: 1.4 }));

    const fanus = new THREE.Group();
    fanus.add(new THREE.Mesh(new THREE.SphereGeometry(0.85, 48, 32), cam));
    const boyun = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.55, 40, 1, true), cam);
    boyun.position.y = -0.82; fanus.add(boyun);

    return {
      sira: ["kontak", "duy", "teller", "flaman", "fanus"],
      nesneler: { kontak, duy, teller, flaman, fanus },
      toplu: { kontak: v(0, -0.71), duy: v(0, -0.35), teller: v(0, 0.55), flaman: v(0, 1.08), fanus: v(0, 1.05) },
      dagitik: { kontak: v(0, -2.0), duy: v(0, -1.15), teller: v(-1.6, 0.5), flaman: v(1.6, 0.9), fanus: v(0, 2.3) },
      oyunYerleri: [v(-2.1, 2.0), v(2.1, 2.0), v(-2.1, -0.9), v(2.1, -0.9), v(0, -2.3)],
      kamera: { hedefY: 0.25, en: 5.4, boy: 6.8, topluEn: 2.2, topluBoy: 3.2 },
      arOlcek: 0.1
    };
  },

  // Küp ve açınımı: parçalar hem yer hem yön değiştirir ("don" = dönüş).
  kup() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const e = (x, y, z = 0) => new THREE.Euler(x, y, z);
    const K = 1.2, Y = K / 2, P = Math.PI;
    const NOKTA = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
    const RENK = { alt: "#3d8bfd", on: "#ff7a45", sag: "#2fb67c", sol: "#f5b700", arka: "#e2487a", ust: "#8e44c9" };
    const SAYI = { alt: 1, on: 2, sag: 3, sol: 4, arka: 5, ust: 6 };

    function yuz(id) {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const g = c.getContext("2d");
      g.fillStyle = RENK[id]; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 10; g.strokeRect(12, 12, 232, 232);
      g.fillStyle = "#fff";
      for (const n of NOKTA[SAYI[id]]) {
        g.beginPath(); g.arc(64 + (n % 3) * 64, 64 + Math.floor(n / 3) * 64, 22, 0, P * 2); g.fill();
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(K, K),
        new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.6 }));
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x1d2a3a })));
      return m;
    }
    const sira = ["alt", "on", "sag", "arka", "sol", "ust"];
    const nesneler = Object.fromEntries(sira.map(id => [id, yuz(id)]));
    return {
      sira, nesneler,
      toplu: { alt: v(0, -Y), ust: v(0, Y), on: v(0, 0, Y), arka: v(0, 0, -Y), sol: v(-Y, 0), sag: v(Y, 0) },
      // Haç biçimli açınım
      dagitik: { on: v(0, -1.95), alt: v(0, -0.65), arka: v(0, 0.65), ust: v(0, 1.95), sol: v(-1.3, -0.65), sag: v(1.3, -0.65) },
      don: {
        toplu: { alt: e(P / 2, 0), ust: e(-P / 2, 0), on: e(0, 0), arka: e(0, P), sol: e(0, -P / 2), sag: e(0, P / 2) },
        dagitik: {}
      },
      oyunYerleri: [v(-2.3, 1.6), v(2.3, 1.6), v(-2.3, 0), v(2.3, 0), v(-2.3, -1.6), v(2.3, -1.6)],
      kamera: { hedefY: 0, en: 5.8, boy: 6.4, topluEn: 2.4, topluBoy: 2.4 },
      arOlcek: 0.1
    };
  },

  // Trafik lambası: direk dağınıkken yatar ("don").
  lamba() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const e = (x, y, z = 0) => new THREE.Euler(x, y, z);
    const direk = new THREE.Group();
    direk.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 24),
      new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.6, roughness: 0.4 })));
    const ayak = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.1, 24),
      new THREE.MeshStandardMaterial({ color: 0x6b737c, metalness: 0.5, roughness: 0.5 }));
    ayak.position.y = -1.3; direk.add(ayak);

    const govde = new THREE.Group();
    const kutu = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.9, 0.4), new THREE.MeshStandardMaterial({ color: 0x23272d, roughness: 0.7 }));
    const cerceve = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.98, 0.3), new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.6 }));
    cerceve.position.z = -0.08;
    govde.add(cerceve, kutu);
    for (const y of [0.6, 0, -0.6]) { // lambaların takılacağı yuvalar
      const yuva = new THREE.Mesh(new THREE.CircleGeometry(0.24, 32), new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 1 }));
      yuva.position.set(0, y, 0.201); govde.add(yuva);
    }

    function isik(renk) {
      const g = new THREE.Group();
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 20),
        new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 1.1, roughness: 0.3 }));
      top.scale.z = 0.45; g.add(top);
      const siper = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.26, 32, 1, true, Math.PI / 2, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x15181c, side: THREE.DoubleSide, roughness: 0.8 }));
      siper.rotation.x = Math.PI / 2; siper.position.z = 0.12; g.add(siper);
      return g;
    }
    const kirmizi = isik(0xff3b30), sari = isik(0xffc400), yesil = isik(0x2ed15a);
    return {
      sira: ["direk", "govde", "yesil", "sari", "kirmizi"],
      nesneler: { direk, govde, yesil, sari, kirmizi },
      toplu: { direk: v(0, -1.0), govde: v(0, 1.25), yesil: v(0, 0.65, 0.22), sari: v(0, 1.25, 0.22), kirmizi: v(0, 1.85, 0.22) },
      dagitik: { direk: v(0, -2.3), govde: v(-0.8, 0.6), yesil: v(0.9, -0.3, 0.22), sari: v(0.9, 0.6, 0.22), kirmizi: v(0.9, 1.5, 0.22) },
      don: { toplu: {}, dagitik: { direk: e(0, 0, Math.PI / 2) } },
      oyunYerleri: [v(-1.9, 1.7), v(1.9, 1.7), v(-1.9, 0.1), v(1.9, 0.1), v(-1.9, -1.5), v(1.9, -1.5)],
      kamera: { hedefY: 0.1, en: 6.6, boy: 5.6, topluEn: 1.6, topluBoy: 4.8 },
      arOlcek: 0.12
    };
  },

  miknatis() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    function kutupDokusu(harf, renk) {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 256;
      const g = c.getContext("2d");
      g.fillStyle = renk; g.fillRect(0, 0, 256, 256);
      g.fillStyle = "#ffffff";
      g.font = "bold 130px sans-serif";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(harf, 128, 132);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    }
    const kuzey = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.56, 0.42),
      new THREE.MeshStandardMaterial({ map: kutupDokusu("N", "#d93829"), roughness: 0.45, metalness: 0.25 })
    );
    const guney = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.56, 0.42),
      new THREE.MeshStandardMaterial({ map: kutupDokusu("S", "#2563eb"), roughness: 0.45, metalness: 0.25 })
    );

    const alan = new THREE.Group();
    const alanMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7,
      transparent: true, opacity: 0.5, roughness: 0.2
    });
    for (const [ry, r] of [[0, 1.35], [Math.PI / 3, 1.45], [-Math.PI / 3, 1.45]]) {
      const halka = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 10, 64), alanMat);
      halka.scale.set(1.05, 0.65, 1);
      halka.rotation.x = ry;
      alan.add(halka);
    }

    const civi = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: 0xb8c2cc, metalness: 0.9, roughness: 0.25 });
    const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.85, 20), metal);
    govde.rotation.z = Math.PI / 2;
    const bas = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 24), metal);
    bas.rotation.z = Math.PI / 2; bas.position.x = 0.44;
    const uc = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18, 20), metal);
    uc.rotation.z = Math.PI / 2; uc.position.x = -0.5;
    civi.add(govde, bas, uc);

    return {
      sira: ["kuzey", "guney", "alan", "civi"],
      nesneler: { kuzey, guney, alan, civi },
      toplu: { kuzey: v(-0.58, 0), guney: v(0.58, 0), alan: v(0, 0), civi: v(-1.68, 0) },
      dagitik: { kuzey: v(-1.6, 0.9), guney: v(1.6, 0.9), alan: v(0, -1.15), civi: v(-2.4, -0.5) },
      oyunYerleri: [v(-2.2, 1.3), v(2.2, 1.3), v(-2.2, -1.3), v(2.2, -1.3)],
      kamera: { hedefY: 0, en: 6.4, boy: 4.8, topluEn: 4.6, topluBoy: 2.8 },
      arOlcek: 0.14
    };
  },

  gunes_sistemi() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const gunes = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 48, 32),
      new THREE.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0xff6b00, emissiveIntensity: 1.3, roughness: 0.4 })
    );
    const dunya = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 48, 32),
      new THREE.MeshStandardMaterial({ map: dunyaDokusu(), roughness: 0.55 })
    );
    const ay = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 32, 24),
      new THREE.MeshStandardMaterial({ color: 0xb8bdc6, roughness: 0.92 })
    );
    const yorunge = new THREE.Group();
    const o1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.95, 0.018, 10, 80),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8, transparent: true, opacity: 0.55 })
    );
    o1.rotation.x = Math.PI / 2;
    yorunge.add(o1);

    return {
      sira: ["gunes", "yorunge", "dunya", "ay"],
      nesneler: { gunes, yorunge, dunya, ay },
      toplu: { gunes: v(0, 0, 0), yorunge: v(0, 0, 0), dunya: v(1.95, 0, 0), ay: v(2.77, 0, 0) },
      dagitik: { gunes: v(-2.1, 0.2, 0), yorunge: v(0, -1.55, 0), dunya: v(0.95, 0.2, 0), ay: v(2.45, 0.2, 0) },
      oyunYerleri: [v(-2.3, 1.3), v(0, -1.7), v(2.1, 1.3), v(2.3, -1.1)],
      kamera: { hedefY: 0, en: 7.2, boy: 5.2, topluEn: 5.8, topluBoy: 3.4 },
      arOlcek: 0.11
    };
  },

  robotik() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const nokta = (renk) => {
      const g = new THREE.Group();
      const cekirdek = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 24, 24),
        new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.75, roughness: 0.25 })
      );
      const halka = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.03, 10, 32),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: renk, emissiveIntensity: 0.45, transparent: true, opacity: 0.85 })
      );
      g.add(cekirdek, halka);
      return g;
    };
    return {
      sira: ["algilayici", "islemci", "motor", "batarya"],
      nesneler: {
        algilayici: nokta(0x38bdf8),
        islemci: nokta(0xfbbf24),
        motor: nokta(0x34d399),
        batarya: nokta(0xa855f7)
      },
      toplu: {
        algilayici: v(0.0, 0.78, 0.42),
        islemci: v(0.0, 0.18, 0.44),
        motor: v(0.68, 0.05, 0.12),
        batarya: v(0.0, -0.58, 0.36)
      },
      dagitik: {
        algilayici: v(-1.75, 1.0, 0.2),
        islemci: v(1.75, 1.0, 0.2),
        motor: v(-1.85, -0.35, 0.2),
        batarya: v(1.85, -0.35, 0.2)
      },
      oyunYerleri: [v(-1.9, 1.05), v(1.9, 1.05), v(-1.9, -0.65), v(1.9, -0.65)],
      kamera: { hedefY: 0.05, en: 4.8, boy: 3.4, topluEn: 2.5, topluBoy: 2.6 },
      arOlcek: 0.45
    };
  },

  canlilar() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const nokta = (renk) => {
      const g = new THREE.Group();
      const cekirdek = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 24, 24),
        new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.75, roughness: 0.25 })
      );
      const halka = new THREE.Mesh(
        new THREE.TorusGeometry(0.23, 0.028, 10, 32),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: renk, emissiveIntensity: 0.45, transparent: true, opacity: 0.85 })
      );
      g.add(cekirdek, halka);
      return g;
    };
    return {
      sira: ["kulak", "kurk", "kuyruk", "pence"],
      nesneler: {
        kulak: nokta(0xfb923c),
        kurk: nokta(0xfacc15),
        kuyruk: nokta(0x34d399),
        pence: nokta(0x38bdf8)
      },
      toplu: {
        kulak: v(0.28, 0.12, 0.78),
        kurk: v(0.0, -0.05, 0.15),
        kuyruk: v(-0.22, -0.18, -0.95),
        pence: v(0.22, -0.96, 0.45)
      },
      dagitik: {
        kulak: v(1.75, 0.9, 0.2),
        kurk: v(-1.75, 0.9, 0.2),
        kuyruk: v(-1.85, -0.5, 0.2),
        pence: v(1.85, -0.5, 0.2)
      },
      oyunYerleri: [v(-1.9, 1.0), v(1.9, 1.0), v(-1.9, -0.65), v(1.9, -0.65)],
      kamera: { hedefY: -0.25, en: 5.0, boy: 3.1, topluEn: 2.8, topluBoy: 2.2 },
      arOlcek: 0.4
    };
  },

  hareket() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const nokta = (renk) => {
      const g = new THREE.Group();
      const cekirdek = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 24, 24),
        new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.75, roughness: 0.25 })
      );
      const halka = new THREE.Mesh(
        new THREE.TorusGeometry(0.23, 0.028, 10, 32),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: renk, emissiveIntensity: 0.45, transparent: true, opacity: 0.85 })
      );
      g.add(cekirdek, halka);
      return g;
    };
    return {
      sira: ["kafatasi", "omurga", "eklem", "kas"],
      nesneler: {
        kafatasi: nokta(0xf43f5e),
        omurga: nokta(0x38bdf8),
        eklem: nokta(0xfbbf24),
        kas: nokta(0x22c55e)
      },
      toplu: {
        kafatasi: v(0.0, 0.86, 0.34),
        omurga: v(0.0, 0.24, -0.34),
        eklem: v(0.24, -0.45, 0.28),
        kas: v(-0.46, 0.22, 0.26)
      },
      dagitik: {
        kafatasi: v(-1.7, 1.0, 0.2),
        omurga: v(1.7, 1.0, 0.2),
        eklem: v(1.8, -0.45, 0.2),
        kas: v(-1.8, -0.45, 0.2)
      },
      oyunYerleri: [v(-1.9, 1.05), v(1.9, 1.05), v(-1.9, -0.65), v(1.9, -0.65)],
      kamera: { hedefY: 0.0, en: 4.8, boy: 3.4, topluEn: 2.5, topluBoy: 2.6 },
      arOlcek: 0.5
    };
  },

  okuloncesi() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const balon = (renk) => {
      const g = new THREE.Group();
      const top = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 32, 24),
        new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.32, roughness: 0.18, metalness: 0.08 })
      );
      const parlak = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 })
      );
      parlak.position.set(-0.1, 0.12, 0.26);
      const ip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.38, 8),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      ip.position.y = -0.45;
      g.add(top, parlak, ip);
      return g;
    };
    return {
      sira: ["kirmizi", "mavi", "sari", "yesil"],
      nesneler: {
        kirmizi: balon(0xef4444),
        mavi: balon(0x3b82f6),
        sari: balon(0xfacc15),
        yesil: balon(0x22c55e)
      },
      toplu: {
        kirmizi: v(-1.25, 0.72, 0.18),
        mavi: v(1.25, 0.72, 0.18),
        sari: v(-1.35, -0.32, 0.2),
        yesil: v(1.35, -0.32, 0.2)
      },
      dagitik: {
        kirmizi: v(-1.85, 0.95, 0.2),
        mavi: v(1.85, 0.95, 0.2),
        sari: v(-1.85, -0.55, 0.2),
        yesil: v(1.85, -0.55, 0.2)
      },
      oyunYerleri: [v(-1.9, 0.95), v(1.9, 0.95), v(-1.9, -0.6), v(1.9, -0.6)],
      kamera: { hedefY: 0.05, en: 5.0, boy: 3.4, topluEn: 3.6, topluBoy: 2.6 },
      arOlcek: 0.45
    };
  },

  safari() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const nokta = (renk) => {
      const g = new THREE.Group();
      const cekirdek = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 24, 24),
        new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.75, roughness: 0.25 })
      );
      const halka = new THREE.Mesh(
        new THREE.TorusGeometry(0.23, 0.028, 10, 32),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: renk, emissiveIntensity: 0.45, transparent: true, opacity: 0.85 })
      );
      g.add(cekirdek, halka);
      return g;
    };
    return {
      sira: ["bas", "yele", "bacak", "kuyruk"],
      nesneler: {
        bas: nokta(0xfbbf24),
        yele: nokta(0x22c55e),
        bacak: nokta(0x38bdf8),
        kuyruk: nokta(0xf472b6)
      },
      toplu: {
        bas: v(0.45, 0.65, 0.68),
        yele: v(0.22, 0.42, 0.28),
        bacak: v(0.28, -0.65, 0.22),
        kuyruk: v(-0.45, 0.02, -0.78)
      },
      dagitik: {
        bas: v(1.75, 0.95, 0.2),
        yele: v(-1.75, 0.95, 0.2),
        bacak: v(1.85, -0.55, 0.2),
        kuyruk: v(-1.85, -0.55, 0.2)
      },
      oyunYerleri: [v(-1.9, 1.0), v(1.9, 1.0), v(-1.9, -0.6), v(1.9, -0.6)],
      kamera: { hedefY: -0.05, en: 5.0, boy: 3.3, topluEn: 2.9, topluBoy: 2.5 },
      arOlcek: 0.45
    };
  },

  penalti() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const nokta = (renk) => {
      const g = new THREE.Group();
      const cekirdek = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 24, 24),
        new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.75, roughness: 0.25 })
      );
      const halka = new THREE.Mesh(
        new THREE.TorusGeometry(0.23, 0.028, 10, 32),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: renk, emissiveIntensity: 0.45, transparent: true, opacity: 0.85 })
      );
      g.add(cekirdek, halka);
      return g;
    };
    return {
      sira: ["kaleci", "kale", "top", "vurus"],
      nesneler: {
        kaleci: nokta(0x38bdf8),
        kale: nokta(0xffffff),
        top: nokta(0xfacc15),
        vurus: nokta(0x10b981)
      },
      toplu: {
        kaleci: v(0.0, 0.65, 0.4),
        kale: v(-1.45, 0.9, 0.0),
        top: v(0.0, -0.85, 0.55),
        vurus: v(0.95, -0.45, 0.35)
      },
      dagitik: {
        kaleci: v(-1.8, 0.95, 0.2),
        kale: v(1.8, 0.95, 0.2),
        top: v(-1.8, -0.55, 0.2),
        vurus: v(1.8, -0.55, 0.2)
      },
      oyunYerleri: [v(-1.9, 1.0), v(1.9, 1.0), v(-1.9, -0.6), v(1.9, -0.6)],
      kamera: { hedefY: 0.05, en: 4.9, boy: 3.4, topluEn: 2.8, topluBoy: 2.6 },
      arOlcek: 0.45
    };
  },

  basketbol() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const nokta = (renk) => {
      const g = new THREE.Group();
      const cekirdek = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 24, 24),
        new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.75, roughness: 0.25 })
      );
      const halka = new THREE.Mesh(
        new THREE.TorusGeometry(0.23, 0.028, 10, 32),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: renk, emissiveIntensity: 0.45, transparent: true, opacity: 0.85 })
      );
      g.add(cekirdek, halka);
      return g;
    };
    return {
      sira: ["pota", "cember", "top", "atis"],
      nesneler: {
        pota: nokta(0xf8fafc),
        cember: nokta(0xf97316),
        top: nokta(0xfbbf24),
        atis: nokta(0x38bdf8)
      },
      toplu: {
        pota: v(0.0, 0.95, 0.0),
        cember: v(-1.35, 0.52, 0.25),
        top: v(0.0, -0.78, 0.52),
        atis: v(1.25, -0.15, 0.28)
      },
      dagitik: {
        pota: v(-1.8, 0.95, 0.2),
        cember: v(1.8, 0.95, 0.2),
        top: v(-1.8, -0.55, 0.2),
        atis: v(1.8, -0.55, 0.2)
      },
      oyunYerleri: [v(-1.9, 1.0), v(1.9, 1.0), v(-1.9, -0.6), v(1.9, -0.6)],
      kamera: { hedefY: 0.05, en: 4.9, boy: 3.4, topluEn: 2.8, topluBoy: 2.6 },
      arOlcek: 0.45
    };
  },

  ingilizce() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const nokta = (renk) => {
      const g = new THREE.Group();
      g.add(
        new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 24), new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.72, roughness: 0.25 })),
        new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.028, 10, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: renk, emissiveIntensity: 0.45, transparent: true, opacity: 0.85 }))
      );
      return g;
    };
    return {
      sira: ["parrot", "fox", "horse", "robot"],
      nesneler: { parrot: nokta(0x22c55e), fox: nokta(0xf97316), horse: nokta(0x38bdf8), robot: nokta(0xa855f7) },
      toplu: { parrot: v(-1.25, 0.75, 0.2), fox: v(1.25, 0.75, 0.2), horse: v(-1.3, -0.4, 0.2), robot: v(1.3, -0.4, 0.2) },
      dagitik: { parrot: v(-1.85, 0.95, 0.2), fox: v(1.85, 0.95, 0.2), horse: v(-1.85, -0.55, 0.2), robot: v(1.85, -0.55, 0.2) },
      oyunYerleri: [v(-1.9, 1.0), v(1.9, 1.0), v(-1.9, -0.6), v(1.9, -0.6)],
      kamera: { hedefY: 0.05, en: 5.0, boy: 3.4, topluEn: 3.4, topluBoy: 2.6 },
      arOlcek: 0.45
    };
  },

  matematik() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const nokta = (renk) => {
      const g = new THREE.Group();
      g.add(
        new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 24), new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.72, roughness: 0.22 })),
        new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 10, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: renk, emissiveIntensity: 0.45, transparent: true, opacity: 0.85 }))
      );
      return g;
    };
    return {
      sira: ["birlik", "toplama", "esitlik", "kova"],
      nesneler: { birlik: nokta(0x38bdf8), toplama: nokta(0x22c55e), esitlik: nokta(0xfacc15), kova: nokta(0xf97316) },
      toplu: { birlik: v(-1.25, 0.65, 0.2), toplama: v(1.25, 0.65, 0.2), esitlik: v(-1.25, -0.45, 0.2), kova: v(1.25, -0.45, 0.2) },
      dagitik: { birlik: v(-1.85, 0.95, 0.2), toplama: v(1.85, 0.95, 0.2), esitlik: v(-1.85, -0.55, 0.2), kova: v(1.85, -0.55, 0.2) },
      oyunYerleri: [v(-1.9, 1.0), v(1.9, 1.0), v(-1.9, -0.6), v(1.9, -0.6)],
      kamera: { hedefY: 0.05, en: 5.0, boy: 3.4, topluEn: 3.4, topluBoy: 2.6 },
      arOlcek: 0.45
    };
  },

  fen_bitki() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const saksi = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.42, 0.72, 24), new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.75 }));
    const kok = new THREE.Group();
    kok.add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.25, 0.4, 16), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })));
    const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.25, 16), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 }));
    const yaprak = new THREE.Group();
    const yMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 });
    const y1 = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), yMat); y1.scale.set(1.4, 0.25, 0.7); y1.position.set(-0.42, 0, 0); y1.rotation.z = 0.35;
    const y2 = y1.clone(); y2.position.x = 0.42; y2.rotation.z = -0.35;
    yaprak.add(y1, y2);
    const cicek = new THREE.Group();
    const orta = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 20), new THREE.MeshStandardMaterial({ color: 0x92400e }));
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.28 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), petalMat);
      p.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0);
      cicek.add(p);
    }
    cicek.add(orta);
    void saksi;
    return {
      sira: ["kok", "govde", "yaprak", "cicek"],
      nesneler: { kok, govde, yaprak, cicek },
      toplu: { kok: v(0, -1.05, 0), govde: v(0, -0.25, 0), yaprak: v(0, 0.02, 0.1), cicek: v(0, 0.65, 0.1) },
      dagitik: { kok: v(0, -1.35, 0), govde: v(-1.2, -0.2, 0), yaprak: v(1.2, -0.1, 0), cicek: v(0, 1.15, 0) },
      oyunYerleri: [v(-1.9, -0.65), v(1.9, -0.65), v(-1.9, 0.95), v(1.9, 0.95)],
      kamera: { hedefY: -0.1, en: 5.0, boy: 3.4, topluEn: 2.6, topluBoy: 2.8 },
      arOlcek: 0.42
    };
  },

  beden_spor() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const nokta = (renk) => {
      const g = new THREE.Group();
      g.add(
        new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 24), new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.72, roughness: 0.25 })),
        new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.028, 10, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: renk, emissiveIntensity: 0.45, transparent: true, opacity: 0.85 }))
      );
      return g;
    };
    return {
      sira: ["isinma", "denge", "kas_gucu", "nefes"],
      nesneler: { isinma: nokta(0xf97316), denge: nokta(0x38bdf8), kas_gucu: nokta(0x22c55e), nefes: nokta(0xa855f7) },
      toplu: { isinma: v(-0.95, 0.65, 0.25), denge: v(0.95, 0.65, 0.25), kas_gucu: v(-0.85, -0.5, 0.25), nefes: v(0.85, -0.5, 0.25) },
      dagitik: { isinma: v(-1.8, 0.95, 0.2), denge: v(1.8, 0.95, 0.2), kas_gucu: v(-1.8, -0.55, 0.2), nefes: v(1.8, -0.55, 0.2) },
      oyunYerleri: [v(-1.9, 1.0), v(1.9, 1.0), v(-1.9, -0.6), v(1.9, -0.6)],
      kamera: { hedefY: 0.05, en: 4.9, boy: 3.4, topluEn: 2.9, topluBoy: 2.6 },
      arOlcek: 0.45
    };
  },

  su_dongusu() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const deniz = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.48, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.15 })
    );
    const gunes_su = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 32, 24),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.1, roughness: 0.35 })
    );
    const bulut = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
    for (const [bx, by, br] of [[-0.42, 0, 0.36], [0, 0.14, 0.44], [0.42, 0, 0.34]]) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(br, 20, 16), bMat);
      s.position.set(bx, by, 0); bulut.add(s);
    }
    const yagmur = new THREE.Group();
    const dMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 });
    for (const dx of [-0.4, 0, 0.4]) {
      const damla = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 12), dMat);
      damla.position.set(dx, 0, 0); yagmur.add(damla);
    }
    return {
      sira: ["deniz", "gunes_su", "bulut", "yagmur"],
      nesneler: { deniz, gunes_su, bulut, yagmur },
      toplu: { deniz: v(0, -1.0, 0), gunes_su: v(-1.1, 0.85, -0.2), bulut: v(0.75, 0.9, 0.1), yagmur: v(0.75, 0.05, 0.1) },
      dagitik: { deniz: v(-0.2, -1.4, 0), gunes_su: v(-1.95, 0.95, 0), bulut: v(1.75, 0.95, 0), yagmur: v(1.75, -0.45, 0) },
      oyunYerleri: [v(-1.8, -0.8), v(-1.8, 0.95), v(1.8, 0.95), v(1.8, -0.6)],
      kamera: { hedefY: 0.0, en: 5.4, boy: 3.6, topluEn: 4.0, topluBoy: 3.0 },
      arOlcek: 0.35
    };
  },

  dna_sarmal() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const fosfatMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3, metalness: 0.2 });
    const sekerMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.15 });
    const aMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.3 });
    const tMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
    const gMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
    const cMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.3 });

    const fosfat = new THREE.Group(), seker = new THREE.Group(), at_cifti = new THREE.Group(), gc_cifti = new THREE.Group();
    const adim = 8, r = 0.72;
    for (let i = 0; i < adim; i++) {
      const y = -1.25 + i * 0.36;
      const a = i * 0.58;
      const p1 = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      const p2 = new THREE.Vector3(Math.cos(a + Math.PI) * r, y, Math.sin(a + Math.PI) * r);

      const f1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), fosfatMat); f1.position.copy(p1);
      const f2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), fosfatMat); f2.position.copy(p2);
      fosfat.add(f1, f2);

      const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), sekerMat); s1.position.copy(p1).lerp(p2, 0.18);
      const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), sekerMat); s2.position.copy(p2).lerp(p1, 0.18);
      seker.add(s1, s2);

      const yarim1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, r * 0.78, 10), i % 2 === 0 ? aMat : gMat);
      const yarim2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, r * 0.78, 10), i % 2 === 0 ? tMat : cMat);
      yarim1.position.copy(p1).lerp(p2, 0.34);
      yarim2.position.copy(p1).lerp(p2, 0.66);
      yarim1.rotation.z = Math.PI / 2; yarim1.rotation.y = -a;
      yarim2.rotation.z = Math.PI / 2; yarim2.rotation.y = -a;
      if (i % 2 === 0) at_cifti.add(yarim1, yarim2);
      else gc_cifti.add(yarim1, yarim2);
    }
    return {
      sira: ["fosfat", "seker", "at_cifti", "gc_cifti"],
      nesneler: { fosfat, seker, at_cifti, gc_cifti },
      toplu: { fosfat: v(0, 0, 0), seker: v(0, 0, 0), at_cifti: v(0, 0, 0), gc_cifti: v(0, 0, 0) },
      dagitik: { fosfat: v(-1.95, 0, 0), seker: v(-0.65, 0, 0), at_cifti: v(0.75, 0, 0), gc_cifti: v(1.95, 0, 0) },
      oyunYerleri: [v(-2.0, 0.85), v(2.0, 0.85), v(-2.0, -0.7), v(2.0, -0.7)],
      kamera: { hedefY: 0, en: 5.5, boy: 3.8, topluEn: 2.5, topluBoy: 3.4 },
      arOlcek: 0.42
    };
  },

  atom_bohr() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const proton = new THREE.Group();
    const pMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.45, roughness: 0.25 });
    for (const [px, py, pz] of [[0.14, 0.12, 0], [-0.14, -0.1, 0.08], [0.02, -0.14, -0.12]]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), pMat); m.position.set(px, py, pz); proton.add(m);
    }
    const notron = new THREE.Group();
    const nMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.3 });
    for (const [nx, ny, nz] of [[-0.14, 0.12, -0.06], [0.14, -0.1, 0.1], [0, 0.15, 0.12]]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), nMat); m.position.set(nx, ny, nz); notron.add(m);
    }
    const katman = new THREE.Group();
    const kMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, transparent: true, opacity: 0.72 });
    const k1 = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.022, 10, 48), kMat); k1.rotation.x = Math.PI / 3;
    const k2 = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.022, 10, 56), kMat); k2.rotation.set(Math.PI / 2.2, 0.4, 0);
    katman.add(k1, k2);
    const elektron = new THREE.Group();
    const eMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.95 });
    for (const [ex, ey, ez] of [[0.85, 0, 0], [-0.85, 0, 0], [0, 1.32, 0.4], [0, -1.32, -0.4]]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), eMat); e.position.set(ex, ey, ez); elektron.add(e);
    }
    return {
      sira: ["proton", "notron", "katman", "elektron"],
      nesneler: { proton, notron, katman, elektron },
      toplu: { proton: v(0, 0, 0), notron: v(0, 0, 0), katman: v(0, 0, 0), elektron: v(0, 0, 0) },
      dagitik: { proton: v(-1.95, 0.55, 0), notron: v(-1.95, -0.6, 0), katman: v(0.2, 0, 0), elektron: v(2.05, 0, 0) },
      oyunYerleri: [v(-2.0, 0.95), v(-2.0, -0.75), v(2.0, 0.95), v(2.0, -0.75)],
      kamera: { hedefY: 0, en: 5.8, boy: 4.0, topluEn: 3.4, topluBoy: 3.2 },
      arOlcek: 0.36
    };
  },

  kalp_3b() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const kirmizi = new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x881337, emissiveIntensity: 0.28, roughness: 0.3 });
    const koyu = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.35 });
    const mavi = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 });
    const sag_kulakcik = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 20), mavi);
    const sol_kulakcik = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 20), kirmizi);
    const karincik = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.32, 24), koyu);
    karincik.rotation.x = Math.PI;
    const aort = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.14, 14, 28, Math.PI * 1.15), kirmizi);
    return {
      sira: ["sag_kulakcik", "sol_kulakcik", "karincik", "aort"],
      nesneler: { sag_kulakcik, sol_kulakcik, karincik, aort },
      toplu: { sag_kulakcik: v(-0.48, 0.48, 0), sol_kulakcik: v(0.48, 0.48, 0), karincik: v(0, -0.35, 0), aort: v(0.08, 0.85, -0.05) },
      dagitik: { sag_kulakcik: v(-1.65, 0.65, 0), sol_kulakcik: v(1.65, 0.65, 0), karincik: v(0, -1.05, 0), aort: v(0, 1.35, 0) },
      oyunYerleri: [v(-1.9, 0.9), v(1.9, 0.9), v(0, -1.0), v(0, 1.25)],
      kamera: { hedefY: 0.05, en: 5.2, boy: 3.8, topluEn: 2.8, topluBoy: 3.0 },
      arOlcek: 0.38
    };
  },

  piyano_3b() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const tus = (renk) => new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.28, 1.55),
      new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.25, roughness: 0.2 })
    );
    return {
      sira: ["do_notasi", "mi_notasi", "sol_notasi", "ritim"],
      nesneler: {
        do_notasi: tus(0xef4444),
        mi_notasi: tus(0xfacc15),
        sol_notasi: tus(0x38bdf8),
        ritim: tus(0xa855f7)
      },
      toplu: { do_notasi: v(-1.2, 0, 0), mi_notasi: v(-0.4, 0, 0), sol_notasi: v(0.4, 0, 0), ritim: v(1.2, 0, 0) },
      dagitik: { do_notasi: v(-1.85, 0.55, 0), mi_notasi: v(-0.62, -0.45, 0), sol_notasi: v(0.62, 0.55, 0), ritim: v(1.85, -0.45, 0) },
      oyunYerleri: [v(-1.85, 0.75), v(-0.62, -0.65), v(0.62, 0.75), v(1.85, -0.65)],
      kamera: { hedefY: 0, en: 5.4, boy: 3.2, topluEn: 3.6, topluBoy: 2.4 },
      arOlcek: 0.38
    };
  },

  boks_torbasi() {
    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const celik = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
    const kirmizi = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.12 });
    const siyah = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55 });

    const zincir = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const halka = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 8, 20), celik);
      halka.position.y = i * 0.14 - 0.2;
      if (i % 2 === 1) halka.rotation.y = Math.PI / 2;
      zincir.add(halka);
    }

    const torba = new THREE.Group();
    const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 1.55, 32), kirmizi);
    const ust = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.18, 32), siyah); ust.position.y = 0.72;
    const alt = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.42, 0.18, 32), siyah); alt.position.y = -0.72;
    torba.add(govde, ust, alt);

    const hedef_bolge = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.045, 12, 36),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.75, roughness: 0.2 })
    );

    const eldiven = new THREE.Group();
    const yumruk = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 20), kirmizi);
    yumruk.scale.set(1.05, 0.92, 1.15);
    const bilek = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.22, 20), siyah);
    bilek.position.y = -0.22;
    eldiven.add(yumruk, bilek);

    return {
      sira: ["zincir", "torba", "hedef_bolge", "eldiven"],
      nesneler: { zincir, torba, hedef_bolge, eldiven },
      toplu: { zincir: v(0, 1.32, 0), torba: v(0, 0.12, 0), hedef_bolge: v(0, 0.15, 0.46), eldiven: v(0.92, 0.15, 0.35) },
      dagitik: { zincir: v(0, 1.65, 0), torba: v(-0.45, -0.1, 0), hedef_bolge: v(0.95, 0.45, 0), eldiven: v(1.65, -0.45, 0) },
      oyunYerleri: [v(0, 1.45), v(-1.75, 0.1), v(1.75, 0.65), v(1.75, -0.75)],
      kamera: { hedefY: 0.15, en: 5.2, boy: 4.0, topluEn: 2.8, topluBoy: 3.6 },
      arOlcek: 0.34
    };
  }
};
