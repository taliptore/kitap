import { el, ilerlemeOku } from "./ortak.js";
import { molaSayaciBaslat } from "./saglik-kalibrasyon.js";

molaSayaciBaslat(15);

const p = new URLSearchParams(location.search);
const dersId = p.get("k");
const ders = window.DERSLER[dersId];
const icerik = document.getElementById("icerik");
let durdur = null;

if (!ders) {
  document.getElementById("d-baslik").textContent = "Ders bulunamadı";
  icerik.append(el("div", { class: "kart" }, "Karekod bu sitedeki bir derse ait değil. ", el("a", { href: "index.html" }, "Tüm derslere bak")));
} else {
  baslat();
}

function baslat() {
  document.title = ders.baslik;
  document.documentElement.style.setProperty("--ana", ders.renk);
  document.getElementById("d-sinif").textContent = `${ders.sinif} · ${ders.unite}`;
  document.getElementById("d-baslik").textContent = ders.rehber ? ders.baslik : `${ders.simge} ${ders.baslik}`;
  if (ders.rehber) { // rehberli derste ilk sekme dersin kendisidir, ötekiler serbest çalışmadır
    document.body.classList.add("rehberli");
    const ad = {
      video: "Ders",
      parcala: ders.parcalaAd || "3B Model",
      test: "Ek test",
      deney: ders.deneyAd || "Atölye"
    };
    document.querySelectorAll(".sekme").forEach(b => (b.textContent = ad[b.dataset.s]));
  }
  rozetleriGoster();
  document.addEventListener("ilerleme", rozetleriGoster);

  document.querySelectorAll(".sekme").forEach(b => b.addEventListener("click", () => ac(b.dataset.s)));
  window.addEventListener("popstate", () => ac(new URLSearchParams(location.search).get("s") || "video", false));
  ac(p.get("s") || "video", false);
}

function rozetleriGoster() {
  const i = ilerlemeOku()[dersId] || {};
  const r = document.getElementById("d-rozetler");
  r.innerHTML = "";
  if (ders.rehber) return; // ilerleme dersin içinde gösterilir
  if (i.parcala) r.append(el("span", { class: "rozet" }, "🧩 Birleştirdi"));
  if (i.test) r.append(el("span", { class: "rozet" }, "⭐".repeat(i.test)));
  if (i.deney) r.append(el("span", { class: "rozet" }, "🧪 Deney tamam"));
}


async function ac(bolum, gecmis = true) {
  if (!["video", "parcala", "test", "deney"].includes(bolum)) bolum = "video";
  document.querySelectorAll(".sekme").forEach(b => b.classList.toggle("aktif", b.dataset.s === bolum));
  if (gecmis) {
    const u = new URL(location.href);
    u.searchParams.set("s", bolum);
    history.pushState(null, "", u);
  }
  if (durdur) { durdur(); durdur = null; }
  icerik.innerHTML = "";
  const kap = el("div");
  icerik.append(kap);

  if (bolum === "video" && !ders.rehber) return videoGoster(kap);
  const yukleniyor = el("div", { class: "kart", style: "text-align:center;padding:32px" }, "⏳ Etkinlik hazırlanıyor...");
  kap.append(yukleniyor);

  const yol = { video: "./rehber.js", parcala: "./parcala.js", test: "./test.js", deney: `./deney-${ders.deney}.js` }[bolum];
  try {
    const modul = await import(yol + new URL(import.meta.url).search);
    if (!kap.isConnected) return; // bu arada başka sekmeye geçildi
    yukleniyor.remove();
    const kapat = (await modul.baslat(kap, dersId, ders)) || null;
    if (kap.isConnected) durdur = kapat; else kapat?.();
  } catch (err) {
    if (!kap.isConnected) return;
    yukleniyor.replaceWith(
      el("div", { class: "kart" },
        el("h2", {}, "Bağlantı sorunu"),
        el("p", {}, "Bu bölüm şu an yüklenemedi. İnternet bağlantını kontrol edip tekrar dene."),
        el("button", { class: "dugme", onclick: () => ac(bolum, false) }, "Tekrar dene")
      )
    );
  }
}

async function odanaYerlestir() {
  try {
    const m = await import("./gercek-ar.js" + new URL(import.meta.url).search);
    await m.odanaYerlestirAc(ders);
  } catch {
    alert("Gerçek AR modülü yüklenemedi. İnternet bağlantını kontrol et.");
  }
}

function videoGoster(kap) {
  const v = ders.video || {};
  const kutu = el("div", { class: "video-kutu" });
  if (v.youtube) {
    kutu.append(el("iframe", {
      src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtube)}?rel=0&modestbranding=1&playsinline=1`,
      allow: "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture",
      allowfullscreen: "", title: ders.baslik
    }));
  } else if (v.mp4) {
    kutu.append(el("video", { src: v.mp4, controls: "", playsinline: "", preload: "metadata" }));
  } else {
    kutu.style.aspectRatio = "auto";
    kutu.append(el("div", { class: "video-yok" }, el("div", {}, el("div", { class: "s" }, "🎬"), el("div", {}, "3B sesli konu anlatımı hazırlanıyor…"))));
    import("./canli-anlatim.js" + new URL(import.meta.url).search)
      .then((m) => {
        if (!kutu.isConnected) return;
        return m.canliAnlatimKur(kutu, dersId, ders);
      })
      .then((temizle) => {
        if (temizle) {
          if (kutu.isConnected) durdur = temizle;
          else temizle();
        }
      })
      .catch(() => {});
  }
  kap.append(
    el("div", { class: "kart" }, el("h2", {}, "Konuyu izle"), kutu, el("p", {}, v.ozet || "")),
    el("div", { class: "kart" },
      el("h2", {}, "Sonra ne yapalım?"),
      el("div", { class: "dugmeler" },
        ders.oyunOncelikli
          ? [
              el("button", { class: "dugme", onclick: () => ac("deney") }, ders.oyunDugme || "🎈 AR Balon Avı Oyununu Başlat"),
              el("button", { class: "dugme ikincil", onclick: () => ac("parcala") }, "🖐️ 3B Karakter & El Hareketli AR"),
              el("button", { class: "dugme ikincil", onclick: odanaYerlestir }, "🏠 Odana Yerleştir (Gerçek AR)"),
              el("button", { class: "dugme ikincil", onclick: () => ac("test") }, "⭐ Sesli Mini Test")
            ]
          : [
              el("button", { class: "dugme", onclick: () => ac("parcala") }, ders.karakterGlb ? "🖐️ 3B Karakter & El Hareketli AR" : "🧩 Parçala ve birleştir"),
              el("button", { class: "dugme ikincil", onclick: () => ac("deney") }, "🧪 Deneyi yap"),
              el("button", { class: "dugme ikincil", onclick: odanaYerlestir }, "🏠 Odana Yerleştir (Gerçek AR)"),
              el("button", { class: "dugme ikincil", onclick: () => ac("test") }, "⭐ Kendini dene")
            ]))
  );
}
