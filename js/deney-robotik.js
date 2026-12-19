// Sanal deney: Robo-Dost Blok Kodlama ve Algoritma Labı
import { el, oku, ilerlemeYaz, tebrik } from "./ortak.js";

const GOREVLER = [
  { baslik: "1. Görev: Düz Yolda Yıldıza Ulaş", start: [0, 2, 0], target: [3, 2], walls: [[1, 1], [1, 3]], ipucu: "3 kez İleri git!" },
  { baslik: "2. Görev: Engeli Dönerek Aş", start: [0, 3, 0], target: [3, 1], walls: [[2, 3], [2, 2], [1, 1]], ipucu: "İleri → Sola → İleri → Sağa şeklinde dene." },
  { baslik: "3. Görev: Yıldızı Bul ve Selam Ver!", start: [0, 4, 0], target: [4, 2], walls: [[2, 4], [2, 3], [3, 1]], requireWave: true, ipucu: "Yıldıza ulaştıktan sonra 👋 Selamla ekle!" }
];

// Yonler: 0 = sag (+x), 1 = asagi (+y), 2 = sol (-x), 3 = yukari (-y)
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const OKLAR = ["➡️", "⬇️", "⬅️", "⬆️"];

export function baslat(kap, dersId) {
  const N = 5, HUCRE = 72;
  const tuval = el("canvas", { class: "deney-tuval", width: N * HUCRE * 2, height: N * HUCRE * 2, style: "max-width:420px;margin:0 auto;display:block" });
  const g = tuval.getContext("2d");
  g.scale(2, 2);

  let gorevIdx = 0;
  let komutlar = [];
  let tamam = new Set();
  let robot = { x: 0, y: 2, dir: 0, wave: false };
  let calisiyor = false;
  let timer = null;

  const durum = el("div", { class: "durum" });
  const kuyrukDiv = el("div", { style: "display:flex;flex-wrap:wrap;gap:6px;min-height:36px;padding:8px;border-radius:10px;background:#f1f5f9;margin:8px 0" });
  const liste = el("div", { class: "gorevler" });
  const mesaj = el("div", { class: "oyun-mesaj" });

  function gorevYukle(idx) {
    gorevIdx = idx;
    const gr = GOREVLER[gorevIdx];
    robot = { x: gr.start[0], y: gr.start[1], dir: gr.start[2], wave: false };
    komutlar = [];
    durum.textContent = `${gr.baslik} — İpucu: ${gr.ipucu}`;
    kuyrukCiz();
    ciz();
  }

  function listeyiCiz() {
    liste.innerHTML = "";
    GOREVLER.forEach((gr, i) =>
      liste.append(el("div", { class: "gorev" + (tamam.has(i) ? " tamam" : "") },
        el("span", { class: "t" }, tamam.has(i) ? "✅" : "⬜"), gr.baslik))
    );
  }

  function kuyrukCiz() {
    kuyrukDiv.innerHTML = "";
    if (!komutlar.length) {
      kuyrukDiv.append(el("span", { class: "soluk", style: "font-size:13px" }, "Komut sıran boş. Aşağıdaki düğmelerle algoritma oluştur!"));
      return;
    }
    const ad = { ileri: "⬆️ İleri", sol: "↩️ Sola", sag: "↪️ Sağa", selam: "👋 Selamla" };
    komutlar.forEach((k, idx) =>
      kuyrukDiv.append(el("span", {
        style: "padding:4px 9px;border-radius:8px;background:#0ea5e922;font-weight:700;font-size:13px;cursor:pointer",
        title: "Kaldırmak için tıkla",
        onclick: () => { if (!calisiyor) { komutlar.splice(idx, 1); kuyrukCiz(); } }
      }, ad[k]))
    );
  }

  function ciz() {
    const gr = GOREVLER[gorevIdx];
    g.clearRect(0, 0, N * HUCRE, N * HUCRE);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        g.fillStyle = (x + y) % 2 === 0 ? "#e0f2fe" : "#f0f9ff";
        g.fillRect(x * HUCRE, y * HUCRE, HUCRE, HUCRE);
        g.strokeStyle = "#bae6fd";
        g.strokeRect(x * HUCRE, y * HUCRE, HUCRE, HUCRE);
      }
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "36px sans-serif";
    for (const [wx, wy] of gr.walls) {
      g.fillStyle = "#334155";
      g.fillRect(wx * HUCRE + 5, wy * HUCRE + 5, HUCRE - 10, HUCRE - 10);
      g.fillText("🧱", wx * HUCRE + HUCRE / 2, wy * HUCRE + HUCRE / 2 + 2);
    }
    g.fillText("⭐", gr.target[0] * HUCRE + HUCRE / 2, gr.target[1] * HUCRE + HUCRE / 2 + 2);

    const rx = robot.x * HUCRE + HUCRE / 2;
    const ry = robot.y * HUCRE + HUCRE / 2;
    g.font = "38px sans-serif";
    g.fillText(robot.wave ? "🤖👋" : "🤖", rx, ry);
    g.font = "16px sans-serif";
    g.fillText(OKLAR[robot.dir], rx + 20, ry - 20);
  }

  function ekle(komut) {
    if (calisiyor || komutlar.length >= 14) return;
    komutlar.push(komut);
    kuyrukCiz();
  }

  function calistir() {
    if (calisiyor || !komutlar.length) return;
    const gr = GOREVLER[gorevIdx];
    robot = { x: gr.start[0], y: gr.start[1], dir: gr.start[2], wave: false };
    ciz();
    calisiyor = true;
    let i = 0;

    timer = setInterval(() => {
      if (i >= komutlar.length) {
        clearInterval(timer);
        calisiyor = false;
        const ulasti = robot.x === gr.target[0] && robot.y === gr.target[1];
        const selamOk = !gr.requireWave || robot.wave;
        if (ulasti && selamOk) {
          tamam.add(gorevIdx);
          listeyiCiz();
          mesaj.textContent = `🎉 Tebrikler! ${gr.baslik} tamamlandı!`;
          oku("Harika! Algoritman doğru çalıştı!");
          if (tamam.size === GOREVLER.length) {
            mesaj.textContent = "🏆 Süper kodlayıcı! Tüm 3 robotik görevini tamamladın!";
            tebrik();
            ilerlemeYaz(dersId, "deney", true);
          } else if (gorevIdx + 1 < GOREVLER.length) {
            setTimeout(() => gorevYukle(gorevIdx + 1), 1100);
          }
        } else if (ulasti && !selamOk) {
          mesaj.textContent = "Yıldıza ulaştın ama 👋 Selamla komutunu eklemeyi unutma!";
        } else {
          mesaj.textContent = "Henüz yıldıza ulaşamadın. Komut sıranı düzenleyip tekrar dene!";
        }
        return;
      }

      const k = komutlar[i++];
      if (k === "sol") robot.dir = (robot.dir + 3) % 4;
      else if (k === "sag") robot.dir = (robot.dir + 1) % 4;
      else if (k === "selam") robot.wave = true;
      else if (k === "ileri") {
        const [dx, dy] = DIRS[robot.dir];
        const nx = robot.x + dx, ny = robot.y + dy;
        const engel = gr.walls.some(([wx, wy]) => wx === nx && wy === ny);
        if (nx >= 0 && nx < N && ny >= 0 && ny < N && !engel) {
          robot.x = nx;
          robot.y = ny;
        } else {
          mesaj.textContent = "⚠️ Engele veya kenara çarptı!";
          clearInterval(timer);
          calisiyor = false;
        }
      }
      ciz();
    }, 420);
  }

  kap.append(el("div", { class: "kart" },
    el("h2", {}, "🤖 Algoritma ve Kodlama Labı"),
    durum,
    tuval,
    kuyrukDiv,
    el("div", { class: "dugmeler" },
      el("button", { class: "dugme ikincil kucuk", onclick: () => ekle("ileri") }, "⬆️ İleri"),
      el("button", { class: "dugme ikincil kucuk", onclick: () => ekle("sol") }, "↩️ Sola Dön"),
      el("button", { class: "dugme ikincil kucuk", onclick: () => ekle("sag") }, "↪️ Sağa Dön"),
      el("button", { class: "dugme ikincil kucuk", onclick: () => ekle("selam") }, "👋 Selamla")),
    el("div", { class: "dugmeler", style: "margin-top:8px" },
      el("button", { class: "dugme", onclick: calistir }, "▶ Çalıştır"),
      el("button", { class: "dugme ikincil", onclick: () => { if (!calisiyor) gorevYukle(gorevIdx); } }, "🧹 Temizle")),
    mesaj,
    liste
  ));

  listeyiCiz();
  gorevYukle(0);
  return () => { if (timer) clearInterval(timer); };
}
