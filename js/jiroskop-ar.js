// Kurulumsuz Web AR için telefon jiroskop (DeviceOrientation) tabanlı uzamsal paralaks modülü.
// Telefonu sağa/sola/yukarı/aşağı çevirdiğinizde 3B karakterler, pota ve kale odada sabit duruyormuş gibi hissedilir!

export function aciFarki(hedef, kaynak) {
  let d = ((hedef - kaynak) % 360 + 540) % 360 - 180;
  if (d === -180) d = 180;
  return d;
}

function sinirla(deger, min, max) {
  return Math.max(min, Math.min(max, deger));
}

export class JiroskopAR {
  constructor() {
    this.aktif = false;
    this.onKamera = false;
    this.bazAlpha = null;
    this.bazBeta = null;
    this.sonAlpha = 0;
    this.sonBeta = 0;
    this.hedefYaw = 0;
    this.hedefPitch = 0;
    this.yaw = 0;
    this.pitch = 0;
    this._dinleyici = (e) => {
      if (e.alpha == null || e.beta == null) return;
      this.guncelle(e.alpha, e.beta);
    };
  }

  onKameraAyarla(onKamera) {
    this.onKamera = !!onKamera;
  }

  sifirla() {
    this.bazAlpha = this.sonAlpha;
    this.bazBeta = this.sonBeta;
    this.hedefYaw = 0;
    this.hedefPitch = 0;
  }

  async baslat(onKamera = false) {
    this.onKamera = !!onKamera;
    this.bazAlpha = null;
    this.bazBeta = null;
    this.hedefYaw = 0;
    this.hedefPitch = 0;

    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      this.aktif = false;
      return false;
    }

    // iOS 13+ izin isteği (reddedilirse sessizce 0 ofsetle devam et)
    try {
      if (typeof DeviceOrientationEvent.requestPermission === "function") {
        const izin = await DeviceOrientationEvent.requestPermission();
        if (izin !== "granted") {
          this.aktif = false;
          return false;
        }
      }
    } catch {
      this.aktif = false;
      return false;
    }

    window.removeEventListener("deviceorientation", this._dinleyici);
    window.addEventListener("deviceorientation", this._dinleyici, { passive: true });
    this.aktif = true;
    return true;
  }

  kapat() {
    if (typeof window !== "undefined") {
      window.removeEventListener("deviceorientation", this._dinleyici);
    }
    this.aktif = false;
    this.hedefYaw = 0;
    this.hedefPitch = 0;
    this.yaw = 0;
    this.pitch = 0;
    this.bazAlpha = null;
    this.bazBeta = null;
  }

  guncelle(alpha, beta) {
    this.sonAlpha = alpha;
    this.sonBeta = beta;
    if (this.bazAlpha === null || this.bazBeta === null) {
      this.bazAlpha = alpha;
      this.bazBeta = beta;
    }
    const dYawDeg = aciFarki(alpha, this.bazAlpha);
    const dPitchDeg = aciFarki(beta, this.bazBeta);

    const maxYaw = this.onKamera ? 0.16 : 0.48;
    const maxPitch = this.onKamera ? 0.10 : 0.26;
    const hassasiyet = Math.PI / 180;

    this.hedefYaw = sinirla(-dYawDeg * hassasiyet * 0.85, -maxYaw, maxYaw);
    this.hedefPitch = sinirla(dPitchDeg * hassasiyet * 0.72, -maxPitch, maxPitch);
  }

  yumusat(dt = 0.016) {
    const k = Math.min(1, dt * 8.0);
    this.yaw += (this.hedefYaw - this.yaw) * k;
    this.pitch += (this.hedefPitch - this.pitch) * k;
    return { yaw: this.yaw, pitch: this.pitch };
  }

  /**
   * Sabit kamera kullanan 3B AR oyunları (Safari, Penaltı, Basketbol, İngilizce, Matematik, Fen, Beden)
   * için telefon eğimine göre uzamsal paralaks uygular.
   */
  uygulaKamera(camera, bazPos, bazHedef, dt = 0.016) {
    const { yaw, pitch } = this.yumusat(dt);
    const rx = Math.sin(yaw) * (this.onKamera ? 0.65 : 1.35);
    const ry = Math.sin(pitch) * (this.onKamera ? 0.35 : 0.78);
    camera.position.set(bazPos.x + rx, bazPos.y + ry, bazPos.z);
    camera.lookAt(bazHedef.x, bazHedef.y, bazHedef.z);
  }
}
