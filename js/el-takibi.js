// Gerçek zamanlı MediaPipe 21-nokta el takibi ve 7 el hareketi sınıflandırıcısı.
// Saf ES modülüdür: Node testlerinde DOM olmadan doğrudan içe aktarılabilir.

export const EL_HAREKET = Object.freeze({
  Yok: "None",
  Sec: "PointSelect",
  Tut: "PinchGrab",
  Tasi: "MoveCarry",
  Birak: "OpenRelease",
  Duraklat: "OpenPalmPause",
  Onayla: "ThumbsUpConfirm",
  Selamla: "WaveGreet"
});

const ETIKETLER = Object.freeze({
  [EL_HAREKET.Yok]: "🖐️ El Bekleniyor",
  [EL_HAREKET.Sec]: "☝️ Seç (İşaret)",
  [EL_HAREKET.Tut]: "🤏 Tut (Kıskaç)",
  [EL_HAREKET.Tasi]: "✋ Taşı",
  [EL_HAREKET.Birak]: "🖐️ Bırak",
  [EL_HAREKET.Duraklat]: "✋ Duraklat / Dondur",
  [EL_HAREKET.Onayla]: "👍 Harika!",
  [EL_HAREKET.Selamla]: "👋 Selam!"
});

export function hareketEtiketi(h) {
  return ETIKETLER[h] || ETIKETLER[EL_HAREKET.Yok];
}

const ESIK = Object.freeze({
  kiskacGir: 0.36,
  kiskacCik: 0.48,
  hareket: 0.015,
  avucBekle: 0.45,
  basparmakBekle: 0.35,
  sallaPencere: 1.0,
  sallaMinAdim: 0.035,
  sallaDonusSayi: 2,
  sallaBekleme: 0.9
});

const BAGLANTILAR = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17]
];

const MP_VER = "0.10.35";
const MP_BUNDLE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}/vision_bundle.mjs`;
const MP_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}/wasm`;
const MP_MODEL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

function mesafe2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function avucBoyutu(lm) {
  if (!lm || lm.length < 21) return 0;
  return Math.max(mesafe2D(lm[0], lm[9]), 0.001);
}

export function avucMerkezi(lm) {
  const ids = [0, 5, 9, 13, 17];
  let x = 0, y = 0;
  for (const i of ids) { x += lm[i].x; y += lm[i].y; }
  return { x: x / ids.length, y: y / ids.length };
}

export function kiskacOrtasi(lm) {
  return { x: (lm[4].x + lm[8].x) * 0.5, y: (lm[4].y + lm[8].y) * 0.5 };
}

function parmakAcik(lm, mcp, pip, tip) {
  return (
    mesafe2D(lm[0], lm[tip]) > mesafe2D(lm[0], lm[pip]) * 1.12 &&
    mesafe2D(lm[mcp], lm[tip]) > mesafe2D(lm[mcp], lm[pip]) * 0.85
  );
}

function basparmakAcik(lm, boy) {
  return (
    mesafe2D(lm[17], lm[4]) > mesafe2D(lm[17], lm[3]) * 1.05 &&
    mesafe2D(lm[5], lm[4]) > boy * 0.35
  );
}

export class ElHareketTanima {
  constructor() {
    this.sifirla();
  }

  sifirla() {
    this.tutuyor = false;
    this.sonKiskac = null;
    this.avucBas = -1;
    this.basparmakBas = -1;
    this.sallaOrnekler = [];
    this.sallaBekleSon = -1;
  }

  tani(lm, t) {
    if (!lm || lm.length < 21) {
      this.sifirla();
      return EL_HAREKET.Yok;
    }

    const boy = avucBoyutu(lm);
    const kiskacDist = mesafe2D(lm[4], lm[8]) / boy;
    const kiskac = kiskacOrtasi(lm);
    const merkez = avucMerkezi(lm);

    const bAcik = basparmakAcik(lm, boy);
    const iAcik = parmakAcik(lm, 5, 6, 8);
    const oAcik = parmakAcik(lm, 9, 10, 12);
    const yAcik = parmakAcik(lm, 13, 14, 16);
    const sAcik = parmakAcik(lm, 17, 18, 20);
    const acikSayi = [bAcik, iAcik, oAcik, yAcik, sAcik].filter(Boolean).length;

    // 1. Aktif tutma durumu
    if (this.tutuyor) {
      if (kiskacDist > ESIK.kiskacCik || acikSayi === 5) {
        this.tutuyor = false;
        this.sonKiskac = null;
        this._bekleSifirla();
        return EL_HAREKET.Birak;
      }
      const delta = this.sonKiskac ? mesafe2D(kiskac, this.sonKiskac) : 0;
      this.sonKiskac = kiskac;
      this._bekleSifirla();
      return delta > ESIK.hareket ? EL_HAREKET.Tasi : EL_HAREKET.Tut;
    }

    // 2. Yeni kıskaç girişi
    if (kiskacDist < ESIK.kiskacGir) {
      this.tutuyor = true;
      this.sonKiskac = kiskac;
      this._bekleSifirla();
      return EL_HAREKET.Tut;
    }

    // 3. El sallama (en az 4 parmak açık + yatay yön değişimi)
    if (acikSayi >= 4) {
      this.sallaOrnekler.push({ x: merkez.x, t });
      const sinir = t - ESIK.sallaPencere;
      while (this.sallaOrnekler.length && this.sallaOrnekler[0].t < sinir) {
        this.sallaOrnekler.shift();
      }
      if (t >= this.sallaBekleSon && this._salinimVar()) {
        this.sallaBekleSon = t + ESIK.sallaBekleme;
        this.sallaOrnekler = [];
        this._bekleSifirla();
        return EL_HAREKET.Selamla;
      }
    } else {
      this.sallaOrnekler = [];
    }

    // 4. Başparmak yukarı
    const basparmakPoz =
      bAcik && !iAcik && !oAcik && !yAcik && !sAcik &&
      (lm[4].y < lm[3].y - 0.12 * boy || lm[4].y < lm[2].y - 0.18 * boy);
    if (basparmakPoz) {
      if (this.basparmakBas < 0) this.basparmakBas = t;
      this.avucBas = -1;
      return t - this.basparmakBas >= ESIK.basparmakBekle ? EL_HAREKET.Onayla : EL_HAREKET.Yok;
    }
    this.basparmakBas = -1;

    // 5. Avuç içi duraklat
    if (acikSayi === 5) {
      if (this.avucBas < 0) this.avucBas = t;
      return t - this.avucBas >= ESIK.avucBekle ? EL_HAREKET.Duraklat : EL_HAREKET.Yok;
    }
    this.avucBas = -1;

    // 6. İşaret parmağı seç
    if (iAcik && !oAcik && !yAcik && !sAcik) {
      return EL_HAREKET.Sec;
    }

    return EL_HAREKET.Yok;
  }

  _bekleSifirla() {
    this.avucBas = -1;
    this.basparmakBas = -1;
  }

  _salinimVar() {
    if (this.sallaOrnekler.length < 4) return false;
    let donus = 0, sonYon = 0, capaX = this.sallaOrnekler[0].x;
    for (let i = 1; i < this.sallaOrnekler.length; i++) {
      const dx = this.sallaOrnekler[i].x - capaX;
      if (Math.abs(dx) < ESIK.sallaMinAdim) continue;
      const yon = dx > 0 ? 1 : -1;
      if (sonYon !== 0 && yon !== sonYon) {
        donus++;
        if (donus >= ESIK.sallaDonusSayi) return true;
      }
      sonYon = yon;
      capaX = this.sallaOrnekler[i].x;
    }
    return false;
  }
}

/**
 * object-fit: cover kırpmasını ve ön kamera aynalamasını hesaba katarak
 * MediaPipe normalize koordinatlarını kap (container) [0..1] koordinatlarına çevirir.
 */
export function coverKoordinat(lm, videoW, videoH, kapW, kapH, aynala = false) {
  if (!videoW || !videoH || !kapW || !kapH) {
    return { x: aynala ? 1 - lm.x : lm.x, y: lm.y, z: lm.z || 0 };
  }
  const olcek = Math.max(kapW / videoW, kapH / videoH);
  const cizilenW = videoW * olcek;
  const cizilenH = videoH * olcek;
  const ofsetX = (cizilenW - kapW) * 0.5;
  const ofsetY = (cizilenH - kapH) * 0.5;
  const hamX = aynala ? 1 - lm.x : lm.x;
  return {
    x: (hamX * cizilenW - ofsetX) / kapW,
    y: (lm.y * cizilenH - ofsetY) / kapH,
    z: lm.z || 0
  };
}

let ortakTakipci = null;

export async function elTakipciOlustur() {
  if (ortakTakipci) return ortakTakipci;
  const { FilesetResolver, HandLandmarker } = await import(MP_BUNDLE);
  const vision = await FilesetResolver.forVisionTasks(MP_WASM);
  try {
    ortakTakipci = await HandLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MP_MODEL, delegate: "GPU" },
      runningMode: "VIDEO",
      numHands: 1
    });
  } catch {
    ortakTakipci = await HandLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MP_MODEL, delegate: "CPU" },
      runningMode: "VIDEO",
      numHands: 1
    });
  }
  return ortakTakipci;
}

export function iskeletCiz(ctx, lm, w, h, hareket) {
  ctx.clearRect(0, 0, w, h);
  if (!lm || lm.length < 21) return;

  const renkler = {
    [EL_HAREKET.Tut]: "#fbbf24",
    [EL_HAREKET.Tasi]: "#fb923c",
    [EL_HAREKET.Selamla]: "#34d399",
    [EL_HAREKET.Duraklat]: "#fb7185",
    [EL_HAREKET.Onayla]: "#a3e635"
  };
  const renk = renkler[hareket] || "#38bdf8";

  ctx.lineWidth = 3;
  ctx.strokeStyle = renk;
  ctx.beginPath();
  for (const [a, b] of BAGLANTILAR) {
    ctx.moveTo(lm[a].x * w, lm[a].y * h);
    ctx.lineTo(lm[b].x * w, lm[b].y * h);
  }
  ctx.stroke();

  for (let i = 0; i < lm.length; i++) {
    const uc = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
    ctx.fillStyle = uc ? "#ffffff" : renk;
    ctx.beginPath();
    ctx.arc(lm[i].x * w, lm[i].y * h, uc ? 5.2 : 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}
