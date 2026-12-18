// Rehberli ders: Soru → Tahmin → Deney → Açıklama → Uygula → Çıkış.
// İçerik rehber-<ad>.js dosyasından gelir; ilerleme bu telefonda saklanır.
import { el, ilerlemeYaz } from "./ortak.js";
import { devreOlustur } from "./devre-gorsel.js";

const GUN = 24 * 60 * 60 * 1000;

export async function baslat(kap, dersId, ders) {
  const R = (await import(`./rehber-${ders.rehber}.js${new URL(import.meta.url).search}`)).default;
  const ANAHTAR = `kk_rehber_${dersId}`;
  let kayit = { adim: 0, enUzak: 0 };
  try { kayit = { ...kayit, ...JSON.parse(localStorage.getItem(ANAHTAR)) }; } catch { /* kayıt yok */ }
  const kaydet = y => { Object.assign(kayit, y); try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch { /* gizli sekme */ } };

  let calan = null, sesNo = 0;
  function sus() { sesNo++; calan?.pause(); calan = null; window.speechSynthesis?.cancel(); }
  // Metni seslendirir, bitince çözülür. Kayıtlı ses yoksa telefonun sesi; o da yoksa okuma süresi kadar bekler.
  function seslendir(metin, ses) {
    sus();
    const no = sesNo, sure = 1500 + metin.length * 75;
    return new Promise(bitti => {
      const son = () => bitti(no === sesNo);
      const yedek = setTimeout(son, sure * (ses ? 4 : 2));
      const tamam = () => { clearTimeout(yedek); son(); };
      if (ses) { calan = new Audio(ses); calan.onended = tamam; calan.play().catch(() => setTimeout(tamam, sure)); return; }
      const tr = window.speechSynthesis?.getVoices().find(v => v.lang.toLowerCase().startsWith("tr"));
      if (!tr) { setTimeout(tamam, sure); return; }
      const u = new SpeechSynthesisUtterance(metin);
      u.lang = "tr-TR"; u.voice = tr; u.rate = 0.95; u.onend = tamam; u.onerror = () => setTimeout(tamam, sure);
      speechSynthesis.speak(u);
    });
  }
  const dinle = (...m) => el("button", { class: "r-dinle", type: "button", onclick: () => seslendir(m.join(" ")) }, "Dinle");

  const ilerle = el("ol", { class: "r-adimlar" });
  const govde = el("section", { class: "r-govde", tabindex: "-1" });
  const alt = el("div", { class: "r-alt" });
  kap.append(el("div", { class: "rehber" }, ilerle, govde, alt));

  const devreKutu = d => el("div", { class: "r-devre" }, d.svg);
  const gorselKutu = o => {
    if (!o) return null;
    if (o.devre) return devreKutu(devreOlustur(o.devre));
    if (o.svg) return el("div", { class: "r-devre", html: o.svg });
    if (o.gorsel) return el("div", { class: "r-devre" }, el("img", { src: o.gorsel, alt: o.baslik || o.metin || "", style: "width:100%;height:auto;border-radius:10px;display:block" }));
    return null;
  };
  const baslik = (b, ...metin) => [el("h2", {}, b), ...metin.map(m => el("p", {}, m)), dinle(b, ...metin)];
  const geriBildirim = () => el("div", { class: "r-yanit", role: "status" });
  function yanitYaz(kutu, metin, tur, dugme) {
    kutu.className = "r-yanit " + tur;
    kutu.replaceChildren(el("p", {}, metin), ...(dugme ? [dugme] : []));
  }

  function git(adim, ek) {
    sus();
    adim = Math.max(0, Math.min(adim, R.adimlar.length - 1));
    kaydet({ adim, enUzak: Math.max(kayit.enUzak, adim) });
    ilerle.replaceChildren(...R.adimlar.map((ad, i) => {
      const acik = i <= kayit.enUzak;
      const b = el("button", { type: "button", onclick: () => git(i) }, el("span", {}, String(i + 1)), ad);
      b.disabled = !acik;
      if (i === adim) b.setAttribute("aria-current", "step");
      return el("li", { class: i === adim ? "simdi" : i < adim ? "gecti" : "" }, b);
    }));
    govde.replaceChildren(); alt.replaceChildren();
    [soru, tahmin, deney, aciklama, uygula, cikis][adim](ek);
    govde.focus({ preventScroll: true });
    if (kap.getBoundingClientRect().top < 0) kap.scrollIntoView();
  }
  function ileriDugmesi(yazi, acik, islev = () => git(kayit.adim + 1)) {
    const b = el("button", { class: "r-ana", type: "button", onclick: islev }, yazi);
    b.disabled = !acik;
    alt.replaceChildren(b);
    return b;
  }

  // 1. Soru
  function soru() {
    govde.append(...baslik(R.soru.baslik, R.soru.metin));
    const g = gorselKutu(R.soru);
    if (g) govde.append(g);
    govde.append(el("p", {}, R.soru.alt));
    ileriDugmesi("Tahminimi seçeyim", true);
  }

  // 2. Tahmin: doğru-yanlış söylenmez, sonra açıklamada hatırlatılır
  function tahmin() {
    const T = R.tahmin, not = geriBildirim();
    const ileri = ileriDugmesi("Deneyip görelim", !!kayit.tahmin);
    const secenekler = T.secenekler.map(s => {
      const b = el("button", { class: "r-secenek", type: "button", "aria-pressed": String(kayit.tahmin === s.id), onclick: () => {
        kaydet({ tahmin: s.id });
        secenekler.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
        yanitYaz(not, "Tahminini not aldım. Doğru mu, deneyince göreceksin.", "notr");
        ileri.disabled = false;
      } }, s.yazi);
      return b;
    });
    govde.append(...baslik(T.baslik, T.metin), ...secenekler, not);
  }

  // 3. Deney: devre deneyi veya genel keşif görevleri + kanıt sorusu
  function deney() {
    const D = R.deney, gecti = kayit.enUzak > 2;
    const ileri = ileriDugmesi("Bunu açıkla", gecti);
    if (D.tur === "kesif") {
      const not = geriBildirim();
      const g = gorselKutu(D);
      const gorevKutu = el("div", { class: "r-bolum" });
      let tamamlanan = 0;
      const gorevler = (D.gorevler || []).map(yazi => {
        const cb = el("input", { type: "checkbox", onchange: () => {
          tamamlanan = gorevler.filter(x => x.querySelector("input").checked).length;
          if (tamamlanan === gorevler.length) kanitKutu.classList.remove("gizli");
        } });
        return el("label", { style: "display:flex;gap:10px;align-items:flex-start;padding:8px 0;cursor:pointer" }, cb, el("span", {}, yazi));
      });
      gorevKutu.append(el("h3", {}, "Keşif adımları"), ...gorevler);
      const kanitKutu = el("div", { class: "r-bolum" + (gorevler.length && !gecti ? " gizli" : "") },
        el("h3", {}, D.kanit.soru),
        ...secmeli(D.kanit.secenekler, not, () => { ileri.disabled = false; }),
        not
      );
      govde.append(...baslik(D.baslik, D.metin), g, gorevKutu, kanitKutu);
      return;
    }
    const durum = el("p", { class: "r-durum", role: "status" });
    const liste = el("ul", { class: "r-kayit" });
    const kayitKutu = el("div", { class: "gizli" }, el("h3", {}, "Denediklerin"), liste);
    const denenen = new Set();
    let ipucu = 0, yandi = false;

    const bagli = (k, u) => k.some(x => x.includes(u));
    function betimle({ kablolar, pil }) {
      const { sonuc } = devre.coz(), arti = bagli(kablolar, "P+"), eksi = bagli(kablolar, "P-");
      if (sonuc === "yanik") return ["Lamba yandı!", "Pilin iki ucu da ampule bağlı"];
      if (sonuc === "kisa") return ["Dikkat: bir kablo, akımı ampule uğratmadan geçiriyor. Buna kısa devre denir. Gerçekte kablo ve pil ısınır. O kabloyu çıkar.", "Kısa devre"];
      if (!kablolar.length) return ["Hiç kablo yok. Bir uca dokunarak başla.", null];
      const ad = pil === 2 ? "İki pil, " : "";
      if (kablolar.length === 1) return [arti || eksi ? "Yanmadı. Başka bir şey dene." : "Yanmadı. Bu kablo pile değmiyor.", ad + "tek kablo"];
      if (!eksi) return ["Yanmadı. Kablolar pilin yalnızca artı ucunda.", ad + "kabloların hepsi artı uçta"];
      if (!arti) return ["Yanmadı. Kablolar pilin yalnızca eksi ucunda.", ad + "kabloların hepsi eksi uçta"];
      return ["Yanmadı. Artı uçtan başlayıp yolu parmağınla izle. Nerede kesiliyor?", ad + "yol yarım"];
    }
    const buyuk = m => m.charAt(0).toLocaleUpperCase("tr") + m.slice(1);

    const devre = devreOlustur({
      kablolar: D.baslangic, etkilesim: true,
      degisti: () => degerlendir(),
      secimDegisti: ad => { durum.className = "r-durum"; durum.textContent = ad ? `${buyuk(ad)} seçildi. Şimdi ikinci uca dokun.` : betimle(devre.d)[0]; }
    });
    function degerlendir(ilk) {
      const [yazi, kisa] = betimle(devre.d), { sonuc } = devre.coz();
      durum.textContent = ilk ? "Lamba yanmıyor. Neyi değiştirirdin?" : yazi;
      durum.className = "r-durum " + (sonuc === "yanik" ? "iyi" : sonuc === "kisa" ? "uyari" : "");
      if (!ilk && kisa && !denenen.has(kisa)) {
        denenen.add(kisa);
        liste.append(el("li", {}, el("span", {}, buyuk(kisa)), el("b", { class: sonuc === "yanik" ? "iyi" : "" }, sonuc === "yanik" ? "yandı" : "yanmadı")));
        kayitKutu.classList.remove("gizli");
      }
      if (sonuc === "yanik" && !yandi) { yandi = true; ipucuKutu.remove(); kanitSor(); }
    }
    const pilDugme = el("button", { class: "r-ikincil", type: "button", onclick: () => {
      devre.ayarla({ pil: devre.d.pil === 1 ? 2 : 1 });
      pilDugme.textContent = devre.d.pil === 1 ? "İkinci pili ekle" : "İkinci pili çıkar";
      degerlendir();
    } }, "İkinci pili ekle");
    const ipucuYazi = el("p", { role: "status" });
    const ipucuDugme = el("button", { class: "r-ikincil", type: "button", onclick: () => {
      ipucuYazi.textContent = D.ipuclari[ipucu];
      if (ipucu === 1) { devre.d.isaret = [130, 235, 26]; devre.ciz(); }
      ipucu = Math.min(ipucu + 1, D.ipuclari.length - 1);
      ipucuDugme.textContent = "Bir ipucu daha";
    } }, "İpucu ver");
    const ipucuKutu = el("div", { class: "r-ipucu" }, ipucuDugme, ipucuYazi);

    const kanitKutu = el("div"), anahtarKutu = el("div");
    govde.append(...baslik(D.baslik, D.metin), devreKutu(devre), durum, el("div", { class: "r-sira" }, pilDugme), ipucuKutu, kayitKutu, kanitKutu, anahtarKutu);
    degerlendir(true);

    function kanitSor() {
      devre.d.isaret = null; devre.ciz();
      const not = geriBildirim();
      kanitKutu.className = "r-bolum";
      kanitKutu.append(el("h3", {}, D.kanit.soru), ...secmeli(D.kanit.secenekler, not, () => anahtarGoster()), not);
    }
    function anahtarGoster() {
      const A = D.anahtar, not = geriBildirim(); let acti = false, dokunus = 0;
      const d2 = devreOlustur({ ...A.devre, anahtarDokun: true, degisti: () => {
        dokunus++;
        const kapali = d2.d.anahtarKapali;
        acti ||= kapali;
        if (dokunus >= 2) { yanitYaz(not, A.sonuc, "iyi"); ileri.disabled = false; }
        else yanitYaz(not, "Anahtar kapandı, lamba yandı. Bir daha dokun.", "notr");
      } });
      anahtarKutu.className = "r-bolum";
      anahtarKutu.append(el("h3", {}, A.baslik), el("p", {}, A.metin), devreKutu(d2), not);
    }
  }

  // Seçenekli soru: yanlışta yanılgıya özel yanıt verir ve yeniden denetir
  function secmeli(secenekler, not, dogruOlunca) {
    let bitti = false;
    const dugmeler = secenekler.map(s => {
      const b = el("button", { class: "r-secenek", type: "button", onclick: () => {
        if (bitti) return;
        if (s.dogru) {
          bitti = true; b.classList.add("dogru"); dugmeler.forEach(x => (x.disabled = x !== b));
          yanitYaz(not, s.yanit, "iyi"); dogruOlunca();
        } else {
          b.classList.add("yanlis"); b.disabled = true;
          yanitYaz(not, s.yanit, "dusun", sahneDugmesi(s.sahne));
        }
      } }, s.yazi);
      return b;
    });
    return dugmeler;
  }
  const sahneDugmesi = n => n == null ? null : el("button", { class: "r-baglanti", type: "button", onclick: () => git(3, { sahne: n, don: kayit.adim }) }, "Açıklamada göster");

  // 4. Açıklama: sahne sahne, hareketli akım
  function aciklama(ek = {}) {
    const A = R.aciklama, gecti = kayit.enUzak > 3;
    let n = ek.sahne ?? 0, oynuyor = false;
    const ileri = ek.don ? ileriDugmesi("Sorulara dön", true, () => git(ek.don)) : ileriDugmesi("Öğrendiğini kullan", gecti);
    const v = ders.video || {};
    const cizim = el("div", { class: "r-devre" }), yazi = el("p", { class: "r-anlatim", "aria-live": "polite" }), sayac = el("span", { class: "r-sayac" });
    const geri = el("button", { class: "r-ikincil", type: "button", onclick: () => { dur(); goster(n - 1); } }, "Geri");
    const sonraki = el("button", { class: "r-ikincil", type: "button", onclick: () => { dur(); goster(n + 1); } }, "Sonraki");
    const oynat = el("button", { class: "r-ikincil dolu", type: "button", onclick: () => (oynuyor ? dur() : oyna()) }, "Sesli anlat");
    function goster(i) {
      n = Math.max(0, Math.min(i, A.sahneler.length - 1));
      const S = A.sahneler[n];
      if (S.devre) cizim.replaceChildren(devreOlustur(S.devre).svg);
      else if (S.svg) cizim.innerHTML = S.svg;
      else if (S.gorsel) cizim.replaceChildren(el("img", { src: S.gorsel, alt: S.metin, style: "width:100%;height:auto;border-radius:10px;display:block" }));
      else cizim.replaceChildren();
      yazi.textContent = S.metin; sayac.textContent = `${n + 1} / ${A.sahneler.length}`;
      geri.disabled = n === 0; sonraki.disabled = n === A.sahneler.length - 1;
      if (n === A.sahneler.length - 1) ileri.disabled = false;
    }
    function dur() { oynuyor = false; sus(); oynat.textContent = "Sesli anlat"; }
    async function oyna() {
      oynuyor = true; oynat.textContent = "Durdur";
      if (n === A.sahneler.length - 1) goster(0);
      while (oynuyor && cizim.isConnected) {
        const S = A.sahneler[n];
        if (!await seslendir(S.metin, S.ses)) return; // başka bir ses ya da düğme araya girdi
        if (n === A.sahneler.length - 1) break;
        goster(n + 1);
      }
      if (cizim.isConnected) dur();
    }
    govde.append(el("h2", {}, A.baslik));
    const t = R.tahmin.secenekler.find(x => x.id === kayit.tahmin);
    if (t && !ek.don) govde.append(el("p", { class: "r-hatirla" }, t.yanit));
    if (v.youtube) govde.append(el("div", { class: "video-kutu" }, el("iframe", { src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtube)}?rel=0&playsinline=1`, allowfullscreen: "", title: ders.baslik })));
    else if (v.mp4) govde.append(el("div", { class: "video-kutu" }, el("video", { src: v.mp4, controls: "", playsinline: "", preload: "metadata" })));
    govde.append(cizim, yazi, el("div", { class: "r-sira" }, geri, oynat, sonraki, sayac), el("p", { class: "r-kucuk" }, A.not));
    goster(n);
  }

  // 5. Uygula: kaldığı sorudan devam eder
  function uygula() {
    const toplam = R.uygula.length, q = Math.min(kayit.uygula || 0, toplam);
    if (q === toplam) {
      govde.append(el("h2", {}, "Bütün soruları çözdün"), el("p", {}, R.uygulaBitti || "Artık bu konudaki sorunları kanıta dayalı çözebiliyorsun."),
        el("button", { class: "r-ikincil", type: "button", onclick: () => { kaydet({ uygula: 0 }); git(4); } }, "Soruları yeniden çöz"));
      ileriDugmesi("Son üç soruya geç", true);
      return;
    }
    const Q = R.uygula[q], not = geriBildirim();
    const ileri = ileriDugmesi(q + 1 < toplam ? "Sonraki soru" : "Son üç soruya geç", false, () => { kaydet({ uygula: q + 1 }); git(q + 1 < toplam ? 4 : 5); });
    const bitti = () => { ileri.disabled = false; };
    govde.append(el("p", { class: "r-sayac" }, `Soru ${q + 1} / ${toplam}`), el("h2", {}, Q.soru));
    if (Q.tur === "devre") {
      const izgara = el("div", { class: "r-izgara" }); let son = false;
      Q.secenekler.forEach((S, i) => {
        const harf = "ABCD"[i], b = el("button", { class: "r-kart", type: "button", "aria-label": `${harf} devresi` });
        const ciz = yanar => {
          const c = devreOlustur({ ...S.devre, sade: true });
          if (!yanar) c.svg.classList.add("gizli-sonuc");
          b.replaceChildren(el("span", { class: "harf" }, harf), c.svg);
        };
        // Cevap seçilene kadar lamba yanık çizilmez
        ciz(false);
        b.addEventListener("click", () => {
          if (son) return;
          if (S.dogru) { son = true; ciz(true); b.classList.add("dogru"); yanitYaz(not, S.yanit, "iyi"); bitti(); }
          else { b.classList.add("yanlis"); yanitYaz(not, `${harf}: ${S.yanit}`, "dusun", sahneDugmesi(S.sahne)); }
        });
        izgara.append(b);
      });
      govde.append(izgara, not);
    } else if (Q.tur === "yazi") {
      if (Q.devre) {
        const d = devreOlustur(Q.devre);
        govde.append(devreKutu(d), ...secmeli(Q.secenekler, not, () => { if (Q.cozum) d.ayarla(Q.cozum); bitti(); }), not);
      } else {
        const g = gorselKutu(Q);
        govde.append(g, ...secmeli(Q.secenekler, not, bitti), not);
      }
    } else {
      const d = devreOlustur({ ...Q.devre, parcaSec: id => {
        if (!d.d.parcaSec) return;
        if (id === Q.dogru) { d.ayarla({ ...Q.cozum, parcaSec: null }); yanitYaz(not, Q.dogruYanit, "iyi"); bitti(); }
        else yanitYaz(not, Q.yanitlar[id] || Q.yanitlar.kablo, "dusun");
      } });
      govde.append(devreKutu(d), not);
    }
    if (Q.devre || Q.tur === "devre") govde.append(dinle(Q.soru, ...(Q.tur === "yazi" ? Q.secenekler.map(x => x.yazi) : [])));
  }

  // Tek denemelik kısa sorular (çıkış ve tekrar)
  function kisaTest(hedef, sorular, bitince) {
    const cevap = []; let i = 0;
    (function goster() {
      const Q = sorular[i];
      hedef.replaceChildren(el("p", { class: "r-sayac" }, `Soru ${i + 1} / ${sorular.length}`), el("h2", {}, Q.soru),
        ...Q.secenekler.map((yazi, k) => el("button", { class: "r-secenek", type: "button", onclick: () => {
          if (cevap.length > i) return;
          cevap.push(k); i++;
          i < sorular.length ? goster() : bitince(cevap);
        } }, yazi)), dinle(Q.soru, ...Q.secenekler));
    })();
  }
  function sonucListesi(sorular, cevap) {
    return el("ul", { class: "r-sonuc" }, sorular.map((Q, i) => {
      const iyi = cevap[i] === Q.dogru;
      return el("li", { class: iyi ? "iyi" : "dusun" }, el("b", {}, Q.konu || Q.soru),
        el("span", {}, iyi ? "Doğru" : `Doğrusu: ${Q.secenekler[Q.dogru]}`), iyi ? null : sahneDugmesi(Q.sahne));
    }));
  }

  // 6. Çıkış
  function cikis() {
    const C = R.cikis;
    if (kayit.cikis) return sonuc();
    kisaTest(govde, C.sorular, cevap => {
      kaydet({ cikis: cevap, bitti: Date.now() });
      ilerlemeYaz(dersId, "ders", true);
      sonuc(); govde.focus({ preventScroll: true });
    });
    function sonuc() {
      const n = C.sorular.filter((Q, i) => kayit.cikis[i] === Q.dogru).length;
      govde.replaceChildren(
        el("h2", {}, n === 3 ? "Üçü de doğru" : `3 sorudan ${n} doğru`),
        el("p", {}, n === 3 ? (C.tamBasari || "Bu konuyu artık kendi sözlerinle açıklayabiliyorsun.") : "Takıldığın konuyu açıklamada bir daha izle, sonra yeniden dene."),
        sonucListesi(C.sorular, kayit.cikis),
        el("div", { class: "r-bolum" }, el("h3", {}, "Şimdi kitabına yaz"), el("p", {}, "Cümleyi kendi sözlerinle tamamla:"), el("p", { class: "r-yaz" }, C.yaz)),
        el("div", { class: "r-sira" },
          el("button", { class: "r-ikincil", type: "button", onclick: () => { kaydet({ cikis: null }); git(5); } }, "Soruları yeniden çöz"),
          el("button", { class: "r-ikincil", type: "button", onclick: () => { localStorage.removeItem(ANAHTAR); kayit = { adim: 0, enUzak: 0 }; git(0); } }, "Derse baştan başla")));
      alt.replaceChildren();
    }
  }

  // Ders bittikten 3 gün sonra kısa tekrar
  if (kayit.bitti && !kayit.tekrar && Date.now() - kayit.bitti > 3 * GUN) {
    const ic = el("div"), kutu = el("section", { class: "r-tekrar" }, ic);
    ic.append(el("h2", {}, "Hatırlıyor musun?"), el("p", {}, "Bu dersi birkaç gün önce bitirdin. Üç kısa soruyla tazeleyelim."),
      el("div", { class: "r-sira" },
        el("button", { class: "r-ikincil dolu", type: "button", onclick: () => kisaTest(ic, R.tekrar, cevap => {
          kaydet({ tekrar: Date.now() });
          const n = R.tekrar.filter((Q, i) => cevap[i] === Q.dogru).length;
          ic.replaceChildren(el("h2", {}, `3 sorudan ${n} doğru`), sonucListesi(R.tekrar, cevap));
        }) }, "Başla"),
        el("button", { class: "r-ikincil", type: "button", onclick: () => kutu.remove() }, "Sonra")));
    kap.firstChild.prepend(kutu);
  }

  git(kayit.adim);
  return () => { sus(); };
}
