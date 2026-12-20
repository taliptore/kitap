// Kitabım Canlanıyor AR — Kalıcı Otomatik Doğrulama ve Birim Test Paketi
// Çalıştırma: node --test tests/platform.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  EL_HAREKET,
  ElHareketTanima,
  CiftElYumrukTakipci
} from "../js/el-takibi.js";
import {
  AyakTekmeTakipci,
  SporHareketSayaci
} from "../js/ayak-takibi.js";
import {
  seriHesapla,
  ilerlemeOzeti,
  seviyeBul,
  rozetleriHesapla
} from "../js/oyunlastirma.js";
import {
  pozKalibrasyonKontrol,
  elKalibrasyonKontrol
} from "../js/saglik-kalibrasyon.js";
import { ipucuUret } from "../js/test.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KOK = path.resolve(__dirname, "..");

globalThis.window = globalThis.window || {};
await import("../js/dersler.js");
const DERSLER = globalThis.window.DERSLER;

test("Katalog bütünlüğü: 23 ders, kademe, model, deney, GLB ve sorular tam", () => {
  const anahtarlar = Object.keys(DERSLER);
  assert.ok(anahtarlar.length >= 23, `En az 23 ders bekleniyor, bulunan: ${anahtarlar.length}`);

  const modellerKaynagi = fs.readFileSync(path.join(KOK, "js/modeller.js"), "utf8");
  const gecerliKademeler = new Set(["Okul Öncesi", "İlkokul", "Ortaokul", "Lise", "Tüm Kademeler"]);

  for (const [id, d] of Object.entries(DERSLER)) {
    assert.ok(d.baslik && d.sinif && d.unite && d.simge && d.renk, `${id}: temel alan eksik`);
    assert.ok(gecerliKademeler.has(d.kademe), `${id}: geçersiz veya eksik kademe (${d.kademe})`);

    const parcaSayi = Object.keys(d.parcalar || {}).length;
    assert.ok(parcaSayi >= 4, `${id}: en az 4 parça bekleniyor (${parcaSayi})`);

    assert.ok(
      new RegExp(`\\b${d.model}\\s*\\(`).test(modellerKaynagi),
      `${id}: modeller.js içinde '${d.model}()' bulunamadı`
    );

    const deneyYolu = path.join(KOK, "js", `deney-${d.deney}.js`);
    assert.ok(fs.existsSync(deneyYolu), `${id}: deney dosyası yok (${deneyYolu})`);

    if (d.karakterGlb) {
      assert.ok(fs.existsSync(path.join(KOK, d.karakterGlb)), `${id}: karakterGlb yok (${d.karakterGlb})`);
    }
    if (d.glb) {
      assert.ok(fs.existsSync(path.join(KOK, d.glb)), `${id}: glb yok (${d.glb})`);
    }

    assert.ok(Array.isArray(d.test) && d.test.length >= 6, `${id}: en az 6 test sorusu bekleniyor`);
    for (const q of d.test) {
      assert.ok(q.soru && Array.isArray(q.secenekler) && q.secenekler.length >= 2, `${id}: hatalı soru`);
      assert.ok(Number.isInteger(q.dogru) && q.dogru >= 0 && q.dogru < q.secenekler.length, `${id}: hatalı doğru şık`);
    }
  }
});

test("KVKK gizlilik kapısı: getUserMedia kullanan her JS modülü kameraIzniOnayla çağırır", () => {
  const jsKlasor = path.join(KOK, "js");
  for (const ad of fs.readdirSync(jsKlasor).filter((f) => f.endsWith(".js"))) {
    const icerik = fs.readFileSync(path.join(jsKlasor, ad), "utf8");
    if (icerik.includes("getUserMedia(")) {
      assert.ok(
        icerik.includes("kameraIzniOnayla("),
        `${ad}: getUserMedia çağrısı var fakat kameraIzniOnayla() yok!`
      );
    }
  }
});

test("Önbellek sürüm tutarlılığı: HTML dosyaları ve sw.js aynı sürümde", () => {
  const sw = fs.readFileSync(path.join(KOK, "sw.js"), "utf8");
  const eslesme = sw.match(/kitap-ar-v(\d+)/);
  assert.ok(eslesme, "sw.js içinde CACHE_NAME sürümü bulunamadı");
  const surum = eslesme[1];

  const htmlDosyalar = [
    "index.html",
    "ders.html",
    "karekod.html",
    "ogretmen.html",
    "calisma-kagidi.html",
    "editor.html",
    "rapor.html"
  ];
  for (const h of htmlDosyalar) {
    const icerik = fs.readFileSync(path.join(KOK, h), "utf8");
    const surumler = [...icerik.matchAll(/\?v=(\d+)/g)].map((m) => m[1]);
    assert.ok(surumler.length > 0, `${h}: ?v= sürüm parametresi yok`);
    for (const s of surumler) {
      assert.equal(s, surum, `${h}: ?v=${s} sürümü sw.js (v${surum}) ile uyuşmuyor`);
    }
  }
});

test("Çift el yumruk takibi: sol-sağ bağımsız kombo ve titreme koruması", () => {
  const elOlustur = (x, y) => Array.from({ length: 21 }, () => ({ x, y, z: 0 }));
  const hedef = { x: 0.5, y: 0.5, rX: 0.16, rY: 0.25 };
  const takip = new CiftElYumrukTakipci();

  assert.equal(takip.guncelle([{ taraf: "sol", lm: elOlustur(0.18, 0.5) }], hedef, 0.0).vuruslar.length, 0);
  let r = takip.guncelle([{ taraf: "sol", lm: elOlustur(0.48, 0.5) }], hedef, 0.05);
  assert.equal(r.vuruslar.length, 1);
  assert.equal(r.vuruslar[0].taraf, "sol");

  // Sol el bekleme süresindeyken sağ el vurduğunda anında algılanmalı
  takip.guncelle([{ taraf: "sol", lm: elOlustur(0.48, 0.5) }, { taraf: "sag", lm: elOlustur(0.82, 0.5) }], hedef, 0.08);
  r = takip.guncelle([{ taraf: "sol", lm: elOlustur(0.48, 0.5) }, { taraf: "sag", lm: elOlustur(0.52, 0.5) }], hedef, 0.12);
  assert.equal(r.vuruslar.length, 1);
  assert.equal(r.vuruslar[0].taraf, "sag");

  // Hedef içinde hareketsiz beklerken çift vuruş üretmemeli
  r = takip.guncelle([{ taraf: "sol", lm: elOlustur(0.485, 0.501) }], hedef, 0.65);
  assert.equal(r.vuruslar.length, 0);
});

test("Tek el kıskaç (Tut / Bırak) hareketi sınıflandırması", () => {
  const tanima = new ElHareketTanima();
  const lm = Array.from({ length: 21 }, (_, i) => ({ x: 0.5 + (i % 5) * 0.03, y: 0.6 - Math.floor(i / 5) * 0.05, z: 0 }));
  // Avuç boyutu: lm[0] -> lm[9] ~0.12. Başparmak (4) ve işaret ucunu (8) birleştir:
  lm[0] = { x: 0.5, y: 0.75, z: 0 };
  lm[9] = { x: 0.5, y: 0.55, z: 0 };
  lm[4] = { x: 0.5, y: 0.45, z: 0 };
  lm[8] = { x: 0.51, y: 0.45, z: 0 };
  assert.equal(tanima.tani(lm, 1.0), EL_HAREKET.Tut);

  // Kıskacı aç -> Bırak
  lm[4] = { x: 0.35, y: 0.45, z: 0 };
  lm[8] = { x: 0.65, y: 0.35, z: 0 };
  assert.equal(tanima.tani(lm, 1.2), EL_HAREKET.Birak);
});

test("Ayak penaltı ve beden eğitimi hareket sayıcıları", () => {
  const bosPoz = () => Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.95 }));
  const ayak = new AyakTekmeTakipci();
  const top = { x: 0.5, y: 0.72 };

  const p1 = bosPoz();
  p1[28] = { x: 0.52, y: 0.9, visibility: 0.95 };
  p1[32] = { x: 0.52, y: 0.92, visibility: 0.95 };
  ayak.guncelle(p1, top, 0.0);

  const p2 = bosPoz();
  p2[28] = { x: 0.5, y: 0.73, visibility: 0.95 };
  p2[32] = { x: 0.5, y: 0.73, visibility: 0.95 };
  const sut = ayak.guncelle(p2, top, 0.08);
  assert.ok(sut.tekme, "Hızlı ayak vuruşu algılanmalı");
  assert.equal(sut.tekme.ayak, "sag");

  const sayac = new SporHareketSayaci();
  const s1 = bosPoz();
  s1[11] = { x: 0.4, y: 0.35, visibility: 0.95 };
  s1[12] = { x: 0.6, y: 0.35, visibility: 0.95 };
  s1[15] = { x: 0.38, y: 0.2, visibility: 0.95 };
  s1[16] = { x: 0.62, y: 0.2, visibility: 0.95 };
  assert.equal(sayac.guncelle("kol_kaldir", s1, 1.0), true);
});

test("Oyunlaştırma: seri, XP, seviye ve rozet hesaplaması", () => {
  let p = seriHesapla({}, "2026-12-18");
  assert.equal(p.seri, 1);
  p = seriHesapla(p, "2026-12-19");
  assert.equal(p.seri, 2);
  p = seriHesapla(p, "2026-12-20");
  assert.equal(p.seri, 3);

  const ilerleme = {
    dunya: { ders: true, parcala: true, test: 3, deney: true },
    boks_spor: { parcala: true, test: 3, deney: true },
    penalti: { parcala: true, test: 3, deney: true }
  };
  const ozet = ilerlemeOzeti(ilerleme, p);
  assert.ok(ozet.xp >= 300, `XP en az 300 olmalı: ${ozet.xp}`);
  assert.ok(seviyeBul(ozet.xp).seviye >= 3);

  const rozetler = Object.fromEntries(rozetleriHesapla(ilerleme, p).map((r) => [r.id, r.acik]));
  assert.equal(rozetler.ilk_adim, true);
  assert.equal(rozetler.usta_3b, true);
  assert.equal(rozetler.spor_sampiyonu, true);
  assert.equal(rozetler.tam_isabet, true);
  assert.equal(rozetler.seri_3, true);
});

test("Mesafe kalibrasyonu ve uyarlanabilir test ipucu üretimi", () => {
  assert.equal(pozKalibrasyonKontrol(null, "vucut").hazir, false);
  const tamPoz = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.9 }));
  tamPoz[11] = { x: 0.38, y: 0.3, visibility: 0.95 };
  tamPoz[12] = { x: 0.62, y: 0.3, visibility: 0.95 };
  tamPoz[25] = { x: 0.42, y: 0.75, visibility: 0.95 };
  tamPoz[26] = { x: 0.58, y: 0.75, visibility: 0.95 };
  assert.equal(pozKalibrasyonKontrol(tamPoz, "vucut").hazir, true);

  const el = Array.from({ length: 21 }, () => ({ x: 0.4, y: 0.5 }));
  el[0] = { x: 0.4, y: 0.6 };
  el[9] = { x: 0.4, y: 0.45 };
  assert.equal(elKalibrasyonKontrol([{ lm: el }, { lm: el }], 2).kod, "tamam");

  const ipucu = ipucuUret(DERSLER.boks_spor.test[2], DERSLER.boks_spor);
  assert.ok(typeof ipucu === "string" && ipucu.length > 10);
});
