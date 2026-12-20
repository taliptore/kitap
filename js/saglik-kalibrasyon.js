// Nex Playground / Osmo tarzı Oyun Alanı Mesafe Kalibrasyonu ve 15 Dakika Sağlıklı Mola Koçu.
// Saf kontrol fonksiyonları DOM olmadan Node testlerinde çalıştırılabilir.
import { oku } from "./ortak.js";
import { avucBoyutu } from "./el-takibi.js";

/**
 * 33 noktalı MediaPipe poz verisine göre çocuğun kameraya mesafesini değerlendirir.
 * @param {Array<{x:number,y:number,visibility?:number}>|null} lm
 * @param {"vucut"|"ayak"} mod
 */
export function pozKalibrasyonKontrol(lm, mod = "vucut") {
  if (!lm || lm.length < 33) {
    return {
      hazir: false,
      kod: "yok",
      mesaj: "👀 Kameranın karşısına geç (1.5 – 2 m mesafe)"
    };
  }
  const gor = (i) => Boolean(lm[i] && (lm[i].visibility ?? 1) >= 0.35 && lm[i].x >= 0.02 && lm[i].x <= 0.98 && lm[i].y >= 0.02 && lm[i].y <= 0.98);

  if (mod === "ayak") {
    const ayakVar = gor(27) || gor(28) || gor(31) || gor(32);
    if (!ayakVar) {
      return {
        hazir: false,
        kod: "ayak_gorunmuyor",
        mesaj: "📏 1 adım geri çekil veya kamerayı hafif aşağı eğ — ayakların görünsün!"
      };
    }
    return { hazir: true, kod: "tamam", mesaj: "✅ Mesafe harika! Ayaklar net görünüyor" };
  }

  // Tam vücut sporu (omuz + kalça + diz kontrolü)
  const omuzVar = gor(11) && gor(12);
  if (!omuzVar) {
    return {
      hazir: false,
      kod: "ust_yok",
      mesaj: "📏 Kameranın ortasına geç — omuzların görünsün!"
    };
  }
  const omuzGenislik = Math.abs(lm[11].x - lm[12].x);
  if (omuzGenislik > 0.52) {
    return {
      hazir: false,
      kod: "cok_yakin",
      mesaj: "📏 Kameraya çok yakınsın — 1 büyük adım geri çekil!"
    };
  }
  const dizVar = gor(25) || gor(26);
  if (!dizVar) {
    return {
      hazir: false,
      kod: "diz_yok",
      mesaj: "📏 Yarım adım geri çekil — dizlerin de kadraja girsin!"
    };
  }
  return { hazir: true, kod: "tamam", mesaj: "✅ Oyun alanı hazır! Harika konum" };
}

/**
 * Tek veya çift el oyunları için el mesafe ve kadraj kalibrasyonu.
 * @param {Array<{lm:Array<{x:number,y:number}>}>} eller
 * @param {number} hedefElSayisi
 */
export function elKalibrasyonKontrol(eller, hedefElSayisi = 2) {
  if (!eller || eller.length === 0) {
    return {
      hazir: false,
      kod: "el_yok",
      mesaj: hedefElSayisi === 2
        ? "🥊 İki elini de göğüs hizasında kameraya göster!"
        : "🖐️ Elini kameraya göster!"
    };
  }
  for (const e of eller) {
    if (avucBoyutu(e?.lm) > 0.42) {
      return {
        hazir: false,
        kod: "cok_yakin",
        mesaj: "📏 Elin kameraya çok yakın — yarım adım geri çekil!"
      };
    }
  }
  if (hedefElSayisi === 2 && eller.length < 2) {
    return {
      hazir: true,
      kod: "tek_el",
      mesaj: "🥊 Tek el hazır — kombo için diğer elini de kaldır!"
    };
  }
  return { hazir: true, kod: "tamam", mesaj: "✅ Çift el kadrajda! Yumruğa hazır" };
}

/** AR sahnesine canlı mesafe/kalibrasyon rozeti ekler. */
export function kalibrasyonRozetiOlustur(sahne) {
  const rozet = document.createElement("div");
  rozet.className = "gizli";
  rozet.style.cssText =
    "position:absolute;top:52px;left:50%;transform:translateX(-50%);z-index:6;padding:5px 12px;border-radius:999px;font-size:12px;font-weight:800;color:#fff;background:rgba(15,23,42,.82);border:1.5px solid #f59e0b;white-space:nowrap;max-width:92%;overflow:hidden;text-overflow:ellipsis;pointer-events:none;transition:opacity .25s,border-color .25s";
  sahne.append(rozet);

  let tamamSayac = 0;
  return {
    goster(durum) {
      rozet.classList.remove("gizli");
      rozet.textContent = durum.mesaj;
      rozet.style.borderColor = durum.hazir ? "#22c55e" : "#f59e0b";
      if (durum.kod === "tamam") {
        tamamSayac++;
        rozet.style.opacity = tamamSayac > 35 ? "0.35" : "1";
      } else {
        tamamSayac = 0;
        rozet.style.opacity = "1";
      }
    },
    gizle() {
      tamamSayac = 0;
      rozet.classList.add("gizli");
    }
  };
}

let molaBasladi = false;

/**
 * Aktif öğrenme/oyun süresi her `dakika` dolduğunda göz dinlendirme (20-20-20)
 * ve su içme molası hatırlatır.
 */
export function molaSayaciBaslat(dakika = 15) {
  if (typeof window === "undefined" || typeof document === "undefined" || molaBasladi) return;
  molaBasladi = true;
  const hedefSn = Math.max(60, Math.round(dakika * 60));
  let aktifSn = 0;

  setInterval(() => {
    if (document.visibilityState !== "visible") return;
    if (document.getElementById("kk-mola-modal")) return;
    aktifSn += 5;
    if (aktifSn >= hedefSn) {
      aktifSn = 0;
      molaPenceresiGoster();
    }
  }, 5000);
}

export function molaPenceresiGoster() {
  if (typeof document === "undefined" || document.getElementById("kk-mola-modal")) return;

  const perde = document.createElement("div");
  perde.id = "kk-mola-modal";
  perde.style.cssText =
    "position:fixed;inset:0;z-index:210;background:rgba(15,23,42,.82);display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(6px)";

  const kart = document.createElement("div");
  kart.style.cssText =
    "background:#ffffff;color:#0f172a;max-width:410px;width:100%;border-radius:22px;padding:24px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.45);font-family:system-ui,-apple-system,sans-serif";

  let kalan = 20;
  kart.innerHTML = `
    <div style="font-size:44px;margin-bottom:6px">💧👀</div>
    <h2 style="margin:0 0 8px;font-size:21px;color:#0f172a">Sağlıklı Mola Zamanı!</h2>
    <p style="margin:0 0 12px;font-size:14px;color:#334155;line-height:1.5">
      15 dakikadır harika çalışıyorsun! Şimdi <strong>20 saniye</strong> ekrandan uzağa bakıp gözlerini dinlendir ve bir yudum <strong>su iç</strong>.
    </p>
    <div id="kk-mola-sayac" style="font-size:28px;font-weight:900;color:#0284c7;margin:10px 0 16px">20 sn</div>
  `;

  const btn = document.createElement("button");
  btn.textContent = "✅ Dinlendim, Devam Et";
  btn.style.cssText =
    "padding:12px 22px;border-radius:14px;border:0;background:#16a34a;color:#fff;font-size:15px;font-weight:800;cursor:pointer";

  const timer = setInterval(() => {
    kalan = Math.max(0, kalan - 1);
    const elSayac = kart.querySelector("#kk-mola-sayac");
    if (elSayac) elSayac.textContent = kalan > 0 ? `${kalan} sn` : "🌟 Gözlerin dinlendi!";
    if (kalan === 0) clearInterval(timer);
  }, 1000);

  btn.onclick = () => {
    clearInterval(timer);
    perde.remove();
  };

  kart.append(btn);
  perde.append(kart);
  document.body.append(perde);
  oku("Sağlıklı mola zamanı! Yirmi saniye uzağa bakıp gözlerini dinlendir ve bir yudum su iç.");
}
