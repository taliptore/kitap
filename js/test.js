// Uyarlanabilir (Adaptive) Sesli Mini Test:
// - 💡 İpucu + 1 yanlış seçeneği eleme
// - İlk hatada cesaretlendirici ikinci şans (Lingokids / Duolingo tarzı)
// - Test sonunda "🎯 Yanlışlarımı Tekrar Çöz" ustalık döngüsü
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

/** Ders parçalarından soruya en uygun ipucu metnini seçer (saf fonksiyon). */
export function ipucuUret(soru, ders) {
  if (soru?.ipucu) return soru.ipucu;
  const parcalar = Object.values(ders?.parcalar || {});
  if (parcalar.length) {
    const hedefMetin = `${soru?.soru || ""} ${soru?.secenekler?.[soru?.dogru] || ""}`.toLocaleLowerCase("tr");
    const kelimeler = hedefMetin.split(/[^a-zçğıöşü0-9]+/i).filter((w) => w.length >= 4);
    let enIyi = null;
    let enSkor = 0;
    for (const p of parcalar) {
      const aday = `${p.ad || ""} ${p.ipucu || ""} ${p.aciklama || ""}`.toLocaleLowerCase("tr");
      let skor = 0;
      for (const k of kelimeler) if (aday.includes(k)) skor++;
      if (skor > enSkor) {
        enSkor = skor;
        enIyi = p;
      }
    }
    if (enIyi) return enIyi.ipucu || enIyi.aciklama;
  }
  return ders?.video?.ozet || "Soruyu bir kez daha sesli dinleyip elenen seçeneğe dikkat et!";
}

export function baslat(kap, dersId, ders) {
  const tumSorular = ders.test || [];
  let aktifHavuz = tumSorular;
  let tekrarModu = false;
  let i = 0;
  let dogruSay = 0;
  let puanToplam = 0;
  let arkaArkaya = 0;
  let yanlisSorular = [];

  const kart = el("div", { class: "kart" });
  kap.append(kart);
  goster();

  function goster() {
    kart.innerHTML = "";
    const s = aktifHavuz[i];
    let cevaplandi = false;
    let ilkHataYapildi = false;
    let ipucuKullanildi = false;

    const ileri = el(
      "button",
      {
        class: "dugme gizli",
        style: "margin-top:8px",
        onclick: () => {
          i++;
          i < aktifHavuz.length ? goster() : bitir();
        }
      },
      i + 1 < aktifHavuz.length ? "Sonraki soru →" : "Sonucu gör"
    );

    const aciklama = el("div", { class: "oyun-mesaj", style: "margin-top:6px" });

    const ustBilgi = el("div", { style: "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px" },
      el("span", { class: "soluk" },
        (tekrarModu ? "🎯 Tekrar Turu · " : "") + `Soru ${i + 1} / ${aktifHavuz.length}`
      ),
      arkaArkaya >= 2
        ? el("span", { style: "background:#fef3c7;color:#b45309;font-weight:800;font-size:13px;padding:3px 10px;border-radius:999px" }, `🔥 ${arkaArkaya} Seri!`)
        : null
    );

    const ipucuBtn = el("button", {
      class: "dugme kucuk ikincil",
      style: "margin-left:6px",
      onclick: () => {
        if (cevaplandi || ipucuKullanildi) return;
        ipucuKullanildi = true;
        ipucuBtn.disabled = true;
        const metin = ipucuUret(s, ders);
        // 3+ seçenek varsa henüz elenmemiş 1 yanlış şıkkı grileştir
        const butonlar = [...kart.querySelectorAll(".secenek")];
        const adaylar = butonlar
          .map((b, idx) => ({ b, idx }))
          .filter((x) => x.idx !== s.dogru && !x.b.disabled);
        if (adaylar.length >= 2) {
          const elenen = adaylar[0].b;
          elenen.disabled = true;
          elenen.style.opacity = "0.42";
        }
        aciklama.textContent = `💡 İpucu: ${metin}`;
        oku("İpucu: " + metin);
      }
    }, "💡 İpucu");

    const soruSatiri = el(
      "div",
      { class: "soru" },
      s.soru,
      " ",
      el("button", {
        class: "dugme kucuk ikincil",
        onclick: () => oku(s.soru + " " + s.secenekler.join(", "))
      }, "🔊"),
      ipucuBtn
    );

    const secenekButonlari = s.secenekler.map((m, k) =>
      el(
        "button",
        {
          class: "secenek",
          onclick: (e) => {
            if (cevaplandi || e.currentTarget.disabled) return;
            const butonlar = kart.querySelectorAll(".secenek");

            if (k === s.dogru) {
              cevaplandi = true;
              butonlar[s.dogru].classList.add("dogru");
              dogruSay++;
              puanToplam += ilkHataYapildi ? 0.75 : 1;
              arkaArkaya++;
              const mesaj = ilkHataYapildi
                ? "👏 İkinci denemede buldun! Harika!"
                : arkaArkaya >= 3
                ? `✅ Süper! Üst üste ${arkaArkaya} doğru!`
                : "✅ Doğru!";
              aciklama.textContent = mesaj;
              oku(mesaj.replace(/[✅👏🔥]/g, ""));
              ileri.classList.remove("gizli");
              return;
            }

            // İlk yanlışta 3+ seçenek varsa ikinci şans tanı (uyarlanabilir öğrenme)
            if (!ilkHataYapildi && s.secenekler.length >= 3) {
              ilkHataYapildi = true;
              arkaArkaya = 0;
              if (!yanlisSorular.includes(s)) yanlisSorular.push(s);
              e.currentTarget.classList.add("yanlis");
              e.currentTarget.disabled = true;
              e.currentTarget.style.opacity = "0.55";
              aciklama.textContent = "🤔 Yaklaştın! Bir şansın daha var — kalan seçeneklere dikkatli bak!";
              oku("Yaklaştın! Bir şansın daha var.");
              return;
            }

            // İkinci yanlış (veya 2 şıklı soru): doğru cevabı göster
            cevaplandi = true;
            arkaArkaya = 0;
            if (!yanlisSorular.includes(s)) yanlisSorular.push(s);
            e.currentTarget.classList.add("yanlis");
            butonlar[s.dogru].classList.add("dogru");
            aciklama.textContent = `Doğru cevap: ${s.secenekler[s.dogru]}`;
            oku("Doğru cevap: " + s.secenekler[s.dogru]);
            ileri.classList.remove("gizli");
          }
        },
        `${"ABCD"[k] || k + 1}) ${m}`
      )
    );

    kart.append(
      el("div", { class: "ilerleme" }, el("i", { style: `width:${(i / aktifHavuz.length) * 100}%` })),
      ustBilgi,
      soruSatiri,
      ...secenekButonlari,
      aciklama,
      ileri
    );
  }

  function bitir() {
    const oran = aktifHavuz.length ? puanToplam / aktifHavuz.length : 0;
    const yildiz = dogruSay === aktifHavuz.length && oran >= 0.92 ? 3 : oran >= 0.6 ? 2 : dogruSay > 0 ? 1 : 0;
    if (!tekrarModu && yildiz) ilerlemeYaz(dersId, "test", yildiz);
    if (tekrarModu && yanlisSorular.length === 0) ilerlemeYaz(dersId, "test", 3);
    if (yildiz === 3) tebrik();

    const soz = [
      "Haydi 3B anlatımı dinleyip tekrar deneyelim!",
      "İyi başlangıç! Zorlandığın soruları tekrar çözerek ustalaşabilirsin.",
      "Çok iyi! Neredeyse tam puan!",
      "Mükemmel! Hepsini doğru bildin!"
    ][yildiz];
    oku(`${aktifHavuz.length} sorudan ${dogruSay} doğru. ${soz}`);

    kart.innerHTML = "";
    const dugmeler = [];
    if (yanlisSorular.length > 0) {
      const tekrarHedef = [...yanlisSorular];
      dugmeler.push(
        el("button", {
          class: "dugme",
          style: "background:#d97706",
          onclick: () => {
            aktifHavuz = tekrarHedef;
            tekrarModu = true;
            i = 0; dogruSay = 0; puanToplam = 0; arkaArkaya = 0; yanlisSorular = [];
            goster();
          }
        }, `🎯 Zorlandığım ${tekrarHedef.length} Soruyu Tekrar Çöz`)
      );
    }
    dugmeler.push(
      el("button", {
        class: yanlisSorular.length > 0 ? "dugme ikincil" : "dugme",
        onclick: () => {
          aktifHavuz = tumSorular;
          tekrarModu = false;
          i = 0; dogruSay = 0; puanToplam = 0; arkaArkaya = 0; yanlisSorular = [];
          goster();
        }
      }, "🔁 Tüm Testi Çöz")
    );

    kart.append(
      el("h2", {}, tekrarModu ? "🎯 Tekrar Turu Sonucu" : "Sonuç"),
      el("div", { class: "yildizlar" }, "⭐".repeat(yildiz) + "☆".repeat(3 - yildiz)),
      el("p", { style: "text-align:center;font-size:22px;font-weight:800" }, `${aktifHavuz.length} sorudan ${dogruSay} doğru`),
      el("p", { style: "text-align:center" }, soz),
      el("div", { class: "dugmeler", style: "justify-content:center" }, ...dugmeler)
    );
  }
}
