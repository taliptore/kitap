// Oyunlaştırma (Gamification): Günlük Seri (Streak), XP, Seviye, Avatar ve Rozet Sistemi.
// Saf hesaplama fonksiyonları DOM gerektirmez; Node testlerinde doğrudan çalıştırılabilir.

const PROFIL_ANAHTAR = "kk_kahraman_profil";

export const AVATARLAR = ["🤖", "🦊", "🚀", "🦁", "🦄", "⚡"];

export const SEVIYELER = [
  { seviye: 1, minXp: 0, unvan: "🌱 Meraklı Kaşif" },
  { seviye: 2, minXp: 120, unvan: "🔭 AR Çırağı" },
  { seviye: 3, minXp: 300, unvan: "🧪 Bilim Avcısı" },
  { seviye: 4, minXp: 600, unvan: "⚡ Spor & Kod Ustası" },
  { seviye: 5, minXp: 1000, unvan: "🏆 Galaksi Kahramanı" }
];

const SPOR_DERSLERI = ["penalti", "basketbol", "beden_spor", "boks_spor"];

export const ROZET_TANIMLARI = [
  {
    id: "ilk_adim",
    simge: "🌟",
    ad: "İlk Adım",
    aciklama: "İlk AR ders etkinliğini tamamladın!",
    kontrol: (ozet) => ozet.etkinlikSayisi >= 1
  },
  {
    id: "usta_3b",
    simge: "🧩",
    ad: "3B Usta",
    aciklama: "3 farklı 3B modeli parçalayıp birleştirdin!",
    kontrol: (ozet) => ozet.parcalaSayisi >= 3
  },
  {
    id: "deney_kasifi",
    simge: "🧪",
    ad: "Deney Kaşifi",
    aciklama: "5 AR deney veya oyununu başarıyla bitirdin!",
    kontrol: (ozet) => ozet.deneySayisi >= 5
  },
  {
    id: "spor_sampiyonu",
    simge: "🥊",
    ad: "Spor Şampiyonu",
    aciklama: "En az 2 AR spor oyununu (Penaltı, Basketbol, Spor Koçu, Boks) tamamladın!",
    kontrol: (ozet) => ozet.sporSayisi >= 2
  },
  {
    id: "tam_isabet",
    simge: "💯",
    ad: "Tam İsabet",
    aciklama: "3 mini testten 3 yıldız (tam puan) aldın!",
    kontrol: (ozet) => ozet.ucYildizSayisi >= 3
  },
  {
    id: "seri_3",
    simge: "🔥",
    ad: "3 Gün Seri",
    aciklama: "3 gün üst üste öğrenmeye devam ettin!",
    kontrol: (_ozet, profil) => (profil?.seri || 0) >= 3
  },
  {
    id: "cok_yonlu",
    simge: "🎓",
    ad: "Çok Yönlü",
    aciklama: "8 farklı derste ilerleme kaydettin!",
    kontrol: (ozet) => ozet.dersSayisi >= 8
  },
  {
    id: "ar_efsanesi",
    simge: "🏆",
    ad: "AR Efsanesi",
    aciklama: "15 farklı dersi keşfettin!",
    kontrol: (ozet) => ozet.dersSayisi >= 15
  }
];

export function bugunStr(tarih = new Date()) {
  const y = tarih.getFullYear();
  const m = String(tarih.getMonth() + 1).padStart(2, "0");
  const d = String(tarih.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function gunFarki(g1, g2) {
  if (!g1 || !g2) return 999;
  const [y1, m1, d1] = g1.split("-").map(Number);
  const [y2, m2, d2] = g2.split("-").map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86400000);
}

/** Günlük seri (streak) durumunu günceller (saf fonksiyon). */
export function seriHesapla(mevcutProfil = {}, bugun = bugunStr()) {
  const p = {
    avatar: AVATARLAR.includes(mevcutProfil.avatar) ? mevcutProfil.avatar : "🤖",
    seri: Number(mevcutProfil.seri) || 0,
    enYuksekSeri: Number(mevcutProfil.enYuksekSeri) || 0,
    sonGun: mevcutProfil.sonGun || "",
    sonDers: mevcutProfil.sonDers || "",
    acilanRozetler: Array.isArray(mevcutProfil.acilanRozetler) ? [...mevcutProfil.acilanRozetler] : []
  };
  if (p.sonGun === bugun) {
    if (p.seri < 1) p.seri = 1;
  } else {
    const fark = gunFarki(p.sonGun, bugun);
    p.seri = fark === 1 ? p.seri + 1 : 1;
    p.sonGun = bugun;
  }
  p.enYuksekSeri = Math.max(p.enYuksekSeri, p.seri);
  return p;
}

/** İlerleme tablosundan XP ve istatistik özetini çıkarır. */
export function ilerlemeOzeti(ilerleme = {}, profil = {}) {
  let dersSayisi = 0;
  let parcalaSayisi = 0;
  let deneySayisi = 0;
  let sporSayisi = 0;
  let ucYildizSayisi = 0;
  let toplamYildiz = 0;
  let etkinlikSayisi = 0;
  let xp = 0;

  for (const [id, k] of Object.entries(ilerleme || {})) {
    if (!k || typeof k !== "object") continue;
    let aktif = false;
    if (k.ders) { xp += 30; etkinlikSayisi++; aktif = true; }
    if (k.parcala) { xp += 25; parcalaSayisi++; etkinlikSayisi++; aktif = true; }
    if (k.deney) {
      xp += 35;
      deneySayisi++;
      etkinlikSayisi++;
      aktif = true;
      if (SPOR_DERSLERI.includes(id)) sporSayisi++;
    }
    const y = Number(k.test) || 0;
    if (y > 0) {
      xp += y * 15;
      toplamYildiz += y;
      if (y >= 3) ucYildizSayisi++;
      etkinlikSayisi++;
      aktif = true;
    }
    if (aktif) dersSayisi++;
  }

  xp += Math.min((profil?.seri || 0) * 10, 100);
  return {
    xp,
    dersSayisi,
    parcalaSayisi,
    deneySayisi,
    sporSayisi,
    ucYildizSayisi,
    toplamYildiz,
    etkinlikSayisi
  };
}

export function seviyeBul(xp = 0) {
  let mevcut = SEVIYELER[0];
  let sonraki = null;
  for (let i = 0; i < SEVIYELER.length; i++) {
    if (xp >= SEVIYELER[i].minXp) {
      mevcut = SEVIYELER[i];
      sonraki = SEVIYELER[i + 1] || null;
    }
  }
  const oran = sonraki
    ? Math.min(100, Math.round(((xp - mevcut.minXp) / (sonraki.minXp - mevcut.minXp)) * 100))
    : 100;
  return { ...mevcut, sonrakiMinXp: sonraki ? sonraki.minXp : null, oran };
}

export function rozetleriHesapla(ilerleme = {}, profil = {}) {
  const ozet = ilerlemeOzeti(ilerleme, profil);
  return ROZET_TANIMLARI.map((r) => ({
    id: r.id,
    simge: r.simge,
    ad: r.ad,
    aciklama: r.aciklama,
    acik: Boolean(r.kontrol(ozet, profil))
  }));
}

export function profilOku() {
  if (typeof localStorage === "undefined") {
    return { avatar: "🤖", seri: 0, enYuksekSeri: 0, sonGun: "", sonDers: "", acilanRozetler: [] };
  }
  try {
    const ham = JSON.parse(localStorage.getItem(PROFIL_ANAHTAR) || "{}");
    return {
      avatar: AVATARLAR.includes(ham.avatar) ? ham.avatar : "🤖",
      seri: Number(ham.seri) || 0,
      enYuksekSeri: Number(ham.enYuksekSeri) || 0,
      sonGun: ham.sonGun || "",
      sonDers: ham.sonDers || "",
      acilanRozetler: Array.isArray(ham.acilanRozetler) ? ham.acilanRozetler : []
    };
  } catch {
    return { avatar: "🤖", seri: 0, enYuksekSeri: 0, sonGun: "", sonDers: "", acilanRozetler: [] };
  }
}

export function profilKaydet(profil) {
  if (typeof localStorage === "undefined") return;
  try { localStorage.setItem(PROFIL_ANAHTAR, JSON.stringify(profil)); } catch {}
}

/** Etkinlik tamamlandığında seriyi, son dersi ve yeni açılan rozetleri günceller. */
export function etkinlikKaydet(dersId, ilerleme) {
  const eski = profilOku();
  const guncel = seriHesapla(eski);
  if (dersId) guncel.sonDers = dersId;

  const rozetler = rozetleriHesapla(ilerleme, guncel);
  const yeniAcilanlar = [];
  for (const r of rozetler) {
    if (r.acik && !guncel.acilanRozetler.includes(r.id)) {
      guncel.acilanRozetler.push(r.id);
      yeniAcilanlar.push(r);
    }
  }
  profilKaydet(guncel);

  if (typeof document !== "undefined" && yeniAcilanlar.length) {
    rozetBildirimiGoster(yeniAcilanlar[0]);
  }
  return { profil: guncel, yeniAcilanlar };
}

function rozetBildirimiGoster(rozet) {
  const kutu = document.createElement("div");
  kutu.style.cssText =
    "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:220;background:linear-gradient(135deg,#1e293b,#0f172a);color:#fff;padding:12px 18px;border-radius:16px;border:2px solid #facc15;box-shadow:0 12px 32px rgba(0,0,0,.45);display:flex;align-items:center;gap:12px;font-family:system-ui,-apple-system,sans-serif;max-width:92vw";
  kutu.innerHTML = `
    <span style="font-size:30px">${rozet.simge}</span>
    <div>
      <div style="font-size:12px;color:#facc15;font-weight:800">YENİ ROZET KAZANDIN!</div>
      <div style="font-size:15px;font-weight:800">${rozet.ad}</div>
      <div style="font-size:12px;color:#cbd5e1">${rozet.aciklama}</div>
    </div>
  `;
  document.body.append(kutu);
  setTimeout(() => kutu.remove(), 4200);
}
