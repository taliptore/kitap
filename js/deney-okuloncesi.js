// 4–6 Yaş Çocuklar İçin Etkileşimli AR Balon Avı (El Hareketli Sihirli Ayna + Dokunmatik)
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";
import { kameraIzniOnayla } from "./gizlilik.js";
import {
  EL_HAREKET,
  ElHareketTanima,
  avucMerkezi,
  coverKoordinat,
  elTakipciOlustur
} from "./el-takibi.js";

const RENK_BALONLARI = [
  { id: "kirmizi", ad: "Kırmızı", renk: "#ef4444", simge: "🍎", komut: "Kırmızı balonu elinle patlat!" },
  { id: "mavi", ad: "Mavi", renk: "#3b82f6", simge: "💧", komut: "Mavi balonu yakala!" },
  { id: "sari", ad: "Sarı", renk: "#facc15", simge: "☀️", komut: "Sarı balonu bul!" },
  { id: "yesil", ad: "Yeşil", renk: "#22c55e", simge: "🍃", komut: "Yeşil balonu patlat!" }
];

const HAYVANLAR = [
  { id: "kedi", ad: "Kedi", renk: "#fb923c", simge: "🐱", komut: "Miyav diyen kediyi yakala!" },
  { id: "kopek", ad: "Köpek", renk: "#a78bfa", simge: "🐶", komut: "Hav hav diyen köpeği bul!" },
  { id: "tilki", ad: "Tilki", renk: "#f97316", simge: "🦊", komut: "Sevimli tilkiye dokun!" },
  { id: "kurbaga", ad: "Kurbağa", renk: "#10b981", simge: "🐸", komut: "Zıplayan kurbağayı yakala!" }
];

const SAYILAR = ["Bir!", "İki!", "Üç! Harikasın!"];

// Basit Web Audio efektleri (patlama, alkış melodisi, nazik uyarı)
function sesUret() {
  let ctx = null;
  const ac = () => {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    } catch {}
    return ctx;
  };
  const nota = (f, sure = 0.14, tip = "sine", vol = 0.12, hedefF = null, gecikme = 0) => {
    const c = ac(); if (!c) return;
    const t = c.currentTime + gecikme;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tip;
    o.frequency.setValueAtTime(f, t);
    if (hedefF) o.frequency.exponentialRampToValueAtTime(hedefF, t + sure);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + sure);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + sure + 0.02);
  };
  return {
    patlat() { nota(460, 0.12, "triangle", 0.16, 980); nota(740, 0.16, "sine", 0.12, 1180, 0.05); },
    yanlis() { nota(280, 0.14, "sine", 0.09, 220); },
    kutla() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => nota(f, 0.22, "triangle", 0.15, null, i * 0.11));
    }
  };
}

export function baslat(kap, dersId) {
  const ses = sesUret();
  const sarmalayici = el("div", {
    class: "sahne",
    style: "height:440px;background:radial-gradient(circle at 50% 25%,#fde68a33,#ec489933 45%,#0f172a)"
  });
  const tuval = el("canvas", {
    style: "position:absolute;inset:0;width:100%;height:100%;z-index:2;touch-action:none"
  });
  const ctx = tuval.getContext("2d");

  const hedefRozet = el("div", {
    class: "el-rozet",
    style: "font-size:17px;padding:9px 16px;background:rgba(15,23,42,.86);border-color:#f472b6"
  }, "🎈 Başla!");
  const skorRozet = el("span", { class: "el-rozet", style: "border-color:#facc15" }, "⭐ 0");
  const cevirBtn = el("button", { class: "el-buton", onclick: kameraCevir }, "🔄 Ön/Arka");
  const kapatBtn = el("button", { class: "el-buton el-kapat", onclick: kameraKapat }, "✖ Kapat");
  const hud = el("div", { class: "el-hud" },
    hedefRozet,
    el("div", { class: "el-butonlar" }, skorRozet, cevirBtn, kapatBtn)
  );
  const ipucu = el("div", { class: "sahne-ipucu", style: "font-size:15px;font-weight:700" },
    "👆 Balonlara dokun veya kamerayla elini uzat!");
  const kutlamaButon = el("button", {
    class: "dugme gizli",
    style: "position:absolute;bottom:52px;left:50%;transform:translateX(-50%);z-index:5;background:#ec4899;font-size:18px;padding:12px 24px",
    onclick: () => (tur === 3 ? kutlamaBitir() : oyunuBaslat())
  }, "👋 El Salla / Kutla!");

  sarmalayici.append(tuval, hud, kutlamaButon, ipucu);

  const kameraBaslatBtn = el("button", {
    class: "dugme",
    style: "background:#ec4899",
    onclick: () => kameraAc(true)
  }, "🖐️ AR Kamerayla Oyna (Sihirli Ayna)");
  const tekrarBtn = el("button", {
    class: "dugme ikincil",
    onclick: oyunuBaslat
  }, "🔁 Yeniden Başla");

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🎈 AR Balon Avı (4–6 Yaş)"),
    el("p", { class: "soluk", style: "margin:4px 0 10px" },
      "Çocuğunuz telefonun karşısında elini uzatıp renkleri, hayvanları ve yıldızları yakalasın! Kamera olmadan ekrana dokunarak da oynanır."),
    sarmalayici,
    el("div", { class: "dugmeler", style: "margin-top:12px" }, kameraBaslatBtn, tekrarBtn)
  ));

  // --- Oyun durumu ---
  // tur: 0 = Renkler (3), 1 = Hayvanlar (3), 2 = Sayma (1-2-3), 3 = El Salla kutlama, 4 = Bitti
  let tur = 0, adim = 0, skor = 0;
  let hedef = null;
  let balonlar = [];
  let konfeti = [];
  let elKonumlari = []; // [{x,y}] px cinsinden sihirli el izleri
  let sonYanlisUyari = 0;
  let genislik = 360, yukseklik = 440;
  let kameraAkis = null, kameraVideo = null, kameraYonu = "user";
  let elTakipci = null, elModu = false, sonElMs = 0, sonVideoT = -1;
  const tanima = new ElHareketTanima();
  let calisiyor = true, raf = null;

  function boyutla() {
    genislik = sarmalayici.clientWidth || 360;
    yukseklik = sarmalayici.clientHeight || 440;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    tuval.width = Math.floor(genislik * dpr);
    tuval.height = Math.floor(yukseklik * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const ro = new ResizeObserver(boyutla);
  ro.observe(sarmalayici);
  boyutla();

  function konfetiPatlat(x, y, renk, adet = 20) {
    const palet = [renk, "#facc15", "#38bdf8", "#f472b6", "#34d399", "#ffffff"];
    for (let i = 0; i < adet; i++) {
      const a = (Math.PI * 2 * i) / adet + Math.random() * 0.4;
      const hiz = 2 + Math.random() * 4.5;
      konfeti.push({
        x, y,
        vx: Math.cos(a) * hiz,
        vy: Math.sin(a) * hiz - 2.2,
        r: 4 + Math.random() * 5,
        renk: palet[i % palet.length],
        omur: 1.0
      });
    }
  }

  function balonYerlestir(items) {
    const r = Math.min(genislik, yukseklik) * 0.135;
    const maxR = Math.max(40, Math.min(r, 64));
    const cols = items.length;
    balonlar = items.map((item, i) => ({
      ...item,
      x: ((i + 0.5) / cols) * (genislik - 40) + 20,
      y: yukseklik * (0.42 + (i % 2) * 0.2),
      bazY: yukseklik * (0.42 + (i % 2) * 0.2),
      r: maxR,
      faz: i * 1.4,
      titresim: 0,
      patladi: false
    }));
  }

  function turKur() {
    kutlamaButon.classList.add("gizli");
    if (tur === 0) {
      const karisik = [...RENK_BALONLARI].sort(() => Math.random() - 0.5);
      hedef = karisik[0];
      balonYerlestir(karisik);
      hedefRozet.textContent = `Bul: ${hedef.simge} ${hedef.ad}`;
      oku(hedef.komut);
    } else if (tur === 1) {
      const karisik = [...HAYVANLAR].sort(() => Math.random() - 0.5);
      hedef = karisik[0];
      balonYerlestir(karisik);
      hedefRozet.textContent = `Bul: ${hedef.simge} ${hedef.ad}`;
      oku(hedef.komut);
    } else if (tur === 2) {
      hedef = { id: "yildiz", ad: "Yıldız" };
      const yildizlar = [0, 1, 2].map(i => ({ id: "yildiz", ad: `${i + 1}`, renk: "#facc15", simge: "⭐" }));
      balonYerlestir(yildizlar);
      adim = 0;
      hedefRozet.textContent = "Say: ⭐ 1 · 2 · 3";
      oku("Şimdi üç altın yıldızı yakalayıp sayalım!");
    } else if (tur === 3) {
      balonlar = [];
      hedef = null;
      hedefRozet.textContent = "👋 Kameraya El Salla!";
      kutlamaButon.textContent = "👋 El Salla ve Kutla!";
      kutlamaButon.classList.remove("gizli");
      oku("Süpersin! Şimdi kutlamak için kameraya el salla!");
    }
  }

  function oyunuBaslat() {
    tur = 0; adim = 0; skor = 0;
    skorRozet.textContent = "⭐ 0";
    konfeti = [];
    turKur();
  }

  function kutlamaBitir() {
    if (tur === 4) return;
    tur = 4;
    ses.kutla();
    for (let i = 0; i < 4; i++) {
      konfetiPatlat(genislik * (0.2 + i * 0.2), yukseklik * 0.4, "#ec4899", 26);
    }
    hedefRozet.textContent = "🏆 Harikasın Şampiyon!";
    kutlamaButon.textContent = "🔁 Tekrar Oyna";
    kutlamaButon.classList.remove("gizli");
    oku("Aferin! Tüm balonları, hayvanları ve yıldızları yakaladın!");
    tebrik();
    ilerlemeYaz(dersId, "deney", true);
  }

  function balonDokun(x, y) {
    if (tur >= 3) return;
    const bonus = 18;
    for (const b of balonlar) {
      if (b.patladi) continue;
      if (Math.hypot(x - b.x, y - b.y) <= b.r + bonus) {
        if (tur === 2 || b.id === hedef.id) {
          b.patladi = true;
          skor += 1;
          skorRozet.textContent = `⭐ ${skor}`;
          ses.patlat();
          konfetiPatlat(b.x, b.y, b.renk, 24);
          if (tur === 2) {
            oku(SAYILAR[adim] || "Harika!");
            adim += 1;
            hedefRozet.textContent = `Say: ${"⭐".repeat(adim)} (${adim}/3)`;
            if (adim >= 3) {
              tur = 3;
              setTimeout(turKur, 750);
            }
          } else {
            adim += 1;
            oku(`Aferin! ${b.ad}!`);
            if (adim >= 3) {
              tur += 1;
              adim = 0;
              setTimeout(turKur, 850);
            } else {
              setTimeout(turKur, 700);
            }
          }
          return;
        } else if (performance.now() - sonYanlisUyari > 1100) {
          sonYanlisUyari = performance.now();
          b.titresim = 0.4;
          ses.yanlis();
          oku(`Bu ${b.ad}! Hadi ${hedef.ad} bulalım.`);
          return;
        }
      }
    }
  }

  // Dokunmatik / fare yedek kontrolü
  tuval.addEventListener("pointerdown", e => {
    const r = tuval.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    elKonumlari = [{ x, y }];
    balonDokun(x, y);
  });

  // --- Kamera & El Takibi ---
  function kameraCevir() {
    kameraYonu = kameraYonu === "user" ? "environment" : "user";
    if (kameraAkis) kameraAc(false);
  }

  function kameraKapat() {
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }
    elModu = false;
    elKonumlari = [];
    sonVideoT = -1;
    tanima.sifirla();
    sarmalayici.classList.remove("tam-ekran");
    document.body.style.overflow = "";
    kameraBaslatBtn.textContent = "🖐️ AR Kamerayla Oyna (Sihirli Ayna)";
    setTimeout(boyutla, 60);
  }

  async function kameraAc(tamEkran = true) {
    if (!(await kameraIzniOnayla())) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      alert("Bu tarayıcıda kamera desteklenmiyor. Ekrana dokunarak oynayabilirsin!");
      return;
    }
    if (kameraAkis) { kameraAkis.getTracks().forEach(t => t.stop()); kameraAkis = null; }
    if (kameraVideo) { kameraVideo.remove(); kameraVideo = null; }

    kameraBaslatBtn.disabled = true;
    kameraBaslatBtn.textContent = "Kamera açılıyor…";
    try {
      kameraAkis = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: kameraYonu }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      const aynali = kameraYonu === "user";
      kameraVideo = el("video", {
        autoplay: "", playsinline: "", muted: "",
        style: `position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;border-radius:inherit;${aynali ? "transform:scaleX(-1);" : ""}`
      });
      kameraVideo.srcObject = kameraAkis;
      if (tamEkran) sarmalayici.classList.add("tam-ekran");
      document.body.style.overflow = "hidden";
      sarmalayici.prepend(kameraVideo);
      await kameraVideo.play().catch(() => {});
      setTimeout(boyutla, 60);

      elModu = true;
      sonVideoT = -1;
      tanima.sifirla();
      ipucu.textContent = "✨ Elini kamerada uzat ve balona dokundur!";
      if (!elTakipci) {
        elRozetGecici("⏳ Sihirli el hazırlanıyor…");
        elTakipci = await elTakipciOlustur();
      }
      kameraBaslatBtn.textContent = "✖ Kamerayı Kapat";
      turKur();
    } catch (e) {
      kameraKapat();
      alert("Kamera açılamadı: " + e.message);
    } finally {
      kameraBaslatBtn.disabled = false;
    }
  }

  function elRozetGecici(metin) {
    hedefRozet.textContent = metin;
  }

  function elIsle(simdiMs) {
    if (!elModu || !elTakipci || !kameraVideo || kameraVideo.readyState < 2) return;
    if (simdiMs - sonElMs < 48) return;
    sonElMs = simdiMs;
    if (kameraVideo.currentTime === sonVideoT) return;
    sonVideoT = kameraVideo.currentTime;

    const sonuc = elTakipci.detectForVideo(kameraVideo, simdiMs);
    if (!sonuc.landmarks || !sonuc.landmarks.length) {
      elKonumlari = [];
      tanima.sifirla();
      return;
    }

    const aynali = kameraYonu === "user";
    const lm = sonuc.landmarks[0].map(p =>
      coverKoordinat(p, kameraVideo.videoWidth, kameraVideo.videoHeight, genislik, yukseklik, aynali)
    );
    const parmak = { x: lm[8].x * genislik, y: lm[8].y * yukseklik };
    const avuc = avucMerkezi(lm);
    elKonumlari = [parmak, { x: avuc.x * genislik, y: avuc.y * yukseklik }];

    // Küçük çocuklar için geniş sihirli el çarpışması
    balonDokun(parmak.x, parmak.y);
    balonDokun(avuc.x * genislik, avuc.y * yukseklik);

    if (tur === 3) {
      const h = tanima.tani(lm, simdiMs * 0.001);
      if (h === EL_HAREKET.Selamla || h === EL_HAREKET.Onayla) {
        kutlamaBitir();
      }
    }
  }

  // --- Çizim döngüsü ---
  function ciz(simdiMs) {
    if (!calisiyor) return;
    elIsle(simdiMs);
    const t = simdiMs * 0.002;
    ctx.clearRect(0, 0, genislik, yukseklik);

    // Balonlar
    for (const b of balonlar) {
      if (b.patladi) continue;
      if (b.titresim > 0) b.titresim = Math.max(0, b.titresim - 0.025);
      const sallan = Math.sin(t + b.faz) * 14;
      const sx = b.titresim > 0 ? Math.sin(simdiMs * 0.06) * 9 : 0;
      const by = b.bazY + sallan;
      b.y = by;

      // İp
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(b.x + sx, by + b.r * 0.96);
      ctx.quadraticCurveTo(b.x + sx + Math.sin(t + b.faz) * 8, by + b.r * 1.4, b.x + sx, by + b.r * 1.75);
      ctx.stroke();

      // Balon gövdesi
      ctx.fillStyle = b.renk;
      ctx.beginPath();
      ctx.arc(b.x + sx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.stroke();

      // Parlama noktası
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.ellipse(b.x + sx - b.r * 0.32, by - b.r * 0.32, b.r * 0.16, b.r * 0.28, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Dev emoji simge
      ctx.font = `${Math.floor(b.r * 0.9)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.simge, b.x + sx, by + 4);
    }

    // Sihirli yıldız el imleci
    for (const p of elKonumlari) {
      ctx.fillStyle = "rgba(250,204,21,0.35)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "28px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✨", p.x, p.y);
    }

    // Konfeti parçacıkları
    for (let i = konfeti.length - 1; i >= 0; i--) {
      const k = konfeti[i];
      k.x += k.vx;
      k.y += k.vy;
      k.vy += 0.16;
      k.omur -= 0.022;
      if (k.omur <= 0) { konfeti.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, k.omur);
      ctx.fillStyle = k.renk;
      ctx.beginPath();
      ctx.arc(k.x, k.y, k.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    raf = requestAnimationFrame(ciz);
  }

  oyunuBaslat();
  raf = requestAnimationFrame(ciz);

  return () => {
    calisiyor = false;
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    kameraKapat();
  };
}
