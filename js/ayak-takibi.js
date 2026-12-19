// MediaPipe PoseLandmarker (33 vücut noktası) ile gerçek zamanlı ayak ve tekme algılama.
// Saf ES modülüdür: AyakTekmeTakipci sınıfı Node ortamında DOM olmadan test edilebilir.

const MP_VER = "0.10.35";
const MP_BUNDLE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}/vision_bundle.mjs`;
const MP_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}/wasm`;
const POSE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task";

// MediaPipe Pose indeksleri:
// 23: Sol kalça, 24: Sağ kalça, 25: Sol diz, 26: Sağ diz
// 27: Sol bilek, 28: Sağ bilek, 31: Sol parmak ucu, 32: Sağ parmak ucu
export const BACAK_BAGLANTILAR = [
  [23, 25], [25, 27], [27, 31],
  [24, 26], [26, 28], [28, 32]
];

function ayakNoktasi(lm, bilekIdx, ucIdx, minGorunurluk = 0.35) {
  const b = lm[bilekIdx];
  const u = lm[ucIdx];
  if (!b || !u) return null;
  const bv = b.visibility ?? 1;
  const uv = u.visibility ?? 1;
  if (bv < minGorunurluk && uv < minGorunurluk) return null;
  if (uv < minGorunurluk) return { x: b.x, y: b.y, vis: bv };
  if (bv < minGorunurluk) return { x: u.x, y: u.y, vis: uv };
  return {
    x: (b.x + u.x) * 0.5,
    y: (b.y + u.y) * 0.5,
    vis: Math.max(bv, uv)
  };
}

export class AyakTekmeTakipci {
  constructor(ayar = {}) {
    this.minGorunurluk = ayar.minGorunurluk ?? 0.35;
    this.vurusYaricap = ayar.vurusYaricap ?? 0.145;
    this.minHiz = ayar.minHiz ?? 0.32;
    this.minYukariHiz = ayar.minYukariHiz ?? -0.22;
    this.beklemeSn = ayar.beklemeSn ?? 1.1;
    this.sifirla();
  }

  sifirla() {
    this.onceki = { sol: null, sag: null };
    this.hiz = { sol: { vx: 0, vy: 0 }, sag: { vx: 0, vy: 0 } };
    this.sonTekmeSn = -10;
  }

  /**
   * @param {Array<{x:number,y:number,visibility?:number}>} lm - 33 poz noktası (cover-eşlenmiş [0..1])
   * @param {{x:number,y:number}} topEkran - 3B topun ekrandaki normalize konumu [0..1]
   * @param {number} t - saniye cinsinden zaman
   */
  guncelle(lm, topEkran, t) {
    if (!lm || lm.length < 33) {
      return { sol: null, sag: null, tekme: null };
    }

    const sol = ayakNoktasi(lm, 27, 31, this.minGorunurluk);
    const sag = ayakNoktasi(lm, 28, 32, this.minGorunurluk);
    let tekme = null;

    const isle = (ad, nokta) => {
      if (!nokta) {
        this.onceki[ad] = null;
        this.hiz[ad] = { vx: 0, vy: 0 };
        return;
      }
      const onc = this.onceki[ad];
      let vx = 0, vy = 0;
      if (onc) {
        const dt = t - onc.t;
        if (dt >= 0.015 && dt <= 0.25) {
          const hamVx = (nokta.x - onc.x) / dt;
          const hamVy = (nokta.y - onc.y) / dt;
          vx = this.hiz[ad].vx * 0.35 + hamVx * 0.65;
          vy = this.hiz[ad].vy * 0.35 + hamVy * 0.65;
          this.hiz[ad] = { vx, vy };
        }
      }
      this.onceki[ad] = { x: nokta.x, y: nokta.y, t };

      if (!topEkran || tekme || t - this.sonTekmeSn < this.beklemeSn) return;

      const mesafe = Math.hypot(nokta.x - topEkran.x, nokta.y - topEkran.y);
      const hizBuyukluk = Math.hypot(vx, vy);
      if (mesafe <= this.vurusYaricap && (hizBuyukluk >= this.minHiz || vy <= this.minYukariHiz)) {
        this.sonTekmeSn = t;
        // Topa göre ayak salınım yönü + ofset karışımı (-1 sol köşe .. +1 sağ köşe)
        const ofsetX = (topEkran.x - nokta.x) * 3.8;
        const salinimX = vx * 0.65;
        const yonX = Math.max(-1, Math.min(1, salinimX + ofsetX));
        const guc = Math.max(0.45, Math.min(1.0, hizBuyukluk / 1.45));
        tekme = { ayak: ad, yonX, guc, vx, vy };
      }
    };

    isle("sol", sol);
    isle("sag", sag);
    return { sol, sag, tekme };
  }
}

let ortakPoz = null;

export async function pozTakipciOlustur() {
  if (ortakPoz) return ortakPoz;
  const { FilesetResolver, PoseLandmarker } = await import(MP_BUNDLE);
  const vision = await FilesetResolver.forVisionTasks(MP_WASM);
  try {
    ortakPoz = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: POSE_MODEL, delegate: "GPU" },
      runningMode: "VIDEO",
      numPoses: 1
    });
  } catch {
    ortakPoz = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: POSE_MODEL, delegate: "CPU" },
      runningMode: "VIDEO",
      numPoses: 1
    });
  }
  return ortakPoz;
}

export function bacakIskeletCiz(ctx, lm, ayaklar, topEkran, w, h, hazir, simdiMs = 0) {
  ctx.clearRect(0, 0, w, h);

  // Topun etrafında atan penaltı hedef halkası
  if (hazir && topEkran) {
    const nabiz = 1 + Math.sin(simdiMs * 0.008) * 0.14;
    const tx = topEkran.x * w;
    const ty = topEkran.y * h;
    ctx.strokeStyle = "rgba(16,185,129,0.85)";
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(tx, ty, 44 * nabiz, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (!lm || lm.length < 33) return;

  // Bacak iskeleti
  ctx.strokeStyle = "rgba(56,189,248,0.85)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (const [a, b] of BACAK_BAGLANTILAR) {
    const pa = lm[a], pb = lm[b];
    if (!pa || !pb) continue;
    if ((pa.visibility ?? 1) < 0.3 || (pb.visibility ?? 1) < 0.3) continue;
    ctx.moveTo(pa.x * w, pa.y * h);
    ctx.lineTo(pb.x * w, pb.y * h);
  }
  ctx.stroke();

  // Sol ve sağ ayakta parlayan ayakkabı halkası
  for (const [ad, p] of [["sol", ayaklar?.sol], ["sag", ayaklar?.sag]]) {
    if (!p) continue;
    const px = p.x * w;
    const py = p.y * h;
    ctx.fillStyle = ad === "sol" ? "rgba(250,204,21,0.34)" : "rgba(52,211,153,0.34)";
    ctx.strokeStyle = ad === "sol" ? "#facc15" : "#34d399";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(px, py, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = "26px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("👟", px, py);
  }
}

// Beden eğitimi için tam vücut iskelet bağlantıları (MediaPipe Pose 33 nokta)
export const VUCUT_BAGLANTILAR = [
  [11, 12], [11, 23], [12, 24], [23, 24], // Gövde
  [11, 13], [13, 15], [12, 14], [14, 16], // Kollar
  [23, 25], [25, 27], [24, 26], [26, 28]  // Bacaklar
];

export function vucutIskeletCiz(ctx, lm, w, h, renk = "#38bdf8") {
  ctx.clearRect(0, 0, w, h);
  if (!lm || lm.length < 33) return;
  ctx.strokeStyle = renk;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (const [a, b] of VUCUT_BAGLANTILAR) {
    const pa = lm[a], pb = lm[b];
    if (!pa || !pb) continue;
    if ((pa.visibility ?? 1) < 0.3 || (pb.visibility ?? 1) < 0.3) continue;
    ctx.moveTo(pa.x * w, pa.y * h);
    ctx.lineTo(pb.x * w, pb.y * h);
  }
  ctx.stroke();

  for (const idx of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
    const p = lm[idx];
    if (!p || (p.visibility ?? 1) < 0.3) continue;
    ctx.fillStyle = idx === 15 || idx === 16 ? "#facc15" : "#ffffff";
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, idx === 15 || idx === 16 ? 7 : 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * 4 etkileşimli beden eğitimi hareketi için tekrar sayıcı:
 * - kol_kaldir: İki bilek omuz üstüne çıkıp inince +1 tekrar
 * - comel: Squat (kalça-diz mesafesi küçülüp yeniden büyüyünce +1 tekrar)
 * - zipla: Omuzların hızlı yukarı zıplaması veya baş üstü alkışta +1 tekrar
 * - kosu: Dizlerin dönüşümlü yukarı-aşağı hareketinde +1 adım
 */
export class SporHareketSayaci {
  constructor() {
    this.sifirla();
  }

  sifirla() {
    this.kolYukarida = false;
    this.comeldi = false;
    this.sonOmuzY = null;
    this.sonZaman = -10;
    this.sonTetik = -10;
    this.sonDizYon = 0;
  }

  guncelle(hareket, lm, t) {
    if (!lm || lm.length < 33) return false;
    const visOk = (...ids) => ids.every(i => lm[i] && (lm[i].visibility ?? 1) >= 0.3);

    if (hareket === "kol_kaldir") {
      if (!visOk(11, 12, 15, 16)) return false;
      const omuzY = (lm[11].y + lm[12].y) * 0.5;
      const bilekYukari = lm[15].y < omuzY - 0.06 && lm[16].y < omuzY - 0.06;
      const bilekAsagi = lm[15].y > omuzY + 0.04 && lm[16].y > omuzY + 0.04;
      if (bilekYukari && !this.kolYukarida && t - this.sonTetik > 0.35) {
        this.kolYukarida = true;
        this.sonTetik = t;
        return true;
      }
      if (bilekAsagi) this.kolYukarida = false;
      return false;
    }

    if (hareket === "comel") {
      if (!visOk(23, 24, 25, 26)) return false;
      const kalcaY = (lm[23].y + lm[24].y) * 0.5;
      const dizY = (lm[25].y + lm[26].y) * 0.5;
      const fark = dizY - kalcaY;
      if (fark < 0.14 && !this.comeldi) {
        this.comeldi = true;
      } else if (fark > 0.18 && this.comeldi && t - this.sonTetik > 0.4) {
        this.comeldi = false;
        this.sonTetik = t;
        return true;
      }
      return false;
    }

    if (hareket === "zipla") {
      if (!visOk(11, 12)) return false;
      const omuzY = (lm[11].y + lm[12].y) * 0.5;
      let tetik = false;
      if (this.sonOmuzY !== null) {
        const dt = t - this.sonZaman;
        if (dt >= 0.02 && dt <= 0.25) {
          const vy = (omuzY - this.sonOmuzY) / dt;
          if (vy < -0.25 && t - this.sonTetik > 0.55) {
            this.sonTetik = t;
            tetik = true;
          }
        }
      }
      this.sonOmuzY = omuzY;
      this.sonZaman = t;
      // Eller baş üstünde alkışlanırsa (jumping jack) de kabul et
      if (!tetik && visOk(15, 16) && lm[15].y < omuzY - 0.1 && lm[16].y < omuzY - 0.1 && Math.abs(lm[15].x - lm[16].x) < 0.14 && t - this.sonTetik > 0.55) {
        this.sonTetik = t;
        return true;
      }
      return tetik;
    }

    if (hareket === "kosu") {
      if (!visOk(25, 26)) return false;
      const fark = lm[25].y - lm[26].y;
      if (Math.abs(fark) < 0.04) return false;
      const yon = fark > 0 ? 1 : -1;
      if (yon !== this.sonDizYon && t - this.sonTetik > 0.22) {
        this.sonDizYon = yon;
        this.sonTetik = t;
        return true;
      }
      return false;
    }

    return false;
  }
}
