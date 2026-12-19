// KVKK ve Çocuk Gizliliği uyumlu tek seferlik kamera onay katmanı.
// Kamera görüntüsü hiçbir sunucuya gönderilmez; %100 cihaz üzerinde işlenir.
const ANAHTAR = "kk_kamera_kvkk";

function modalKur(sadeceBilgi = false, cozum = null) {
  const eski = document.getElementById("kk-kvkk-modal");
  if (eski) eski.remove();

  const perde = document.createElement("div");
  perde.id = "kk-kvkk-modal";
  perde.style.cssText =
    "position:fixed;inset:0;z-index:200;background:rgba(5,12,25,.82);display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(6px)";

  const kart = document.createElement("div");
  kart.style.cssText =
    "background:#ffffff;color:#0f172a;max-width:440px;width:100%;border-radius:20px;padding:24px;box-shadow:0 20px 50px rgba(0,0,0,.45);font-family:system-ui,-apple-system,sans-serif;line-height:1.5";

  kart.innerHTML = `
    <div style="font-size:38px;margin-bottom:6px">🔒</div>
    <h2 style="margin:0 0 8px;font-size:21px;color:#0f172a">Kamera Gizliliği ve Güvenlik (KVKK)</h2>
    <p style="margin:0 0 12px;font-size:14px;color:#334155">
      Bu platformda el, vücut ve kâğıt takibi <strong>%100 cihazınızın üzerinde</strong> çalışır:
    </p>
    <ul style="margin:0 0 16px;padding-left:18px;font-size:14px;color:#1e293b">
      <li>Kamera görüntüsü <strong>hiçbir sunucuya gönderilmez</strong> ve kaydedilmez.</li>
      <li>Fotoğraf, yüz verisi veya öğrenci adı toplanmaz.</li>
      <li>İlerleme yıldızları yalnızca bu cihazda (<code>localStorage</code>) saklanır.</li>
    </ul>
  `;

  const butonSatir = document.createElement("div");
  butonSatir.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end";

  if (sadeceBilgi) {
    const sifirla = document.createElement("button");
    sifirla.textContent = "Onayı Sıfırla";
    sifirla.style.cssText = "padding:10px 14px;border-radius:12px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-weight:700;cursor:pointer";
    sifirla.onclick = () => {
      try { localStorage.removeItem(ANAHTAR); } catch {}
      perde.remove();
    };
    const kapat = document.createElement("button");
    kapat.textContent = "Tamam";
    kapat.style.cssText = "padding:10px 18px;border-radius:12px;border:0;background:#2563eb;color:#fff;font-weight:800;cursor:pointer";
    kapat.onclick = () => perde.remove();
    butonSatir.append(sifirla, kapat);
  } else {
    const vazgec = document.createElement("button");
    vazgec.textContent = "Vazgeç";
    vazgec.style.cssText = "padding:10px 16px;border-radius:12px;border:1px solid #cbd5e1;background:#f1f5f9;color:#334155;font-weight:700;cursor:pointer";
    vazgec.onclick = () => {
      perde.remove();
      cozum?.(false);
    };
    const onay = document.createElement("button");
    onay.textContent = "✅ Anladım, Devam Et";
    onay.style.cssText = "padding:10px 18px;border-radius:12px;border:0;background:#16a34a;color:#fff;font-weight:800;cursor:pointer";
    onay.onclick = () => {
      try { localStorage.setItem(ANAHTAR, "1"); } catch {}
      perde.remove();
      cozum?.(true);
    };
    butonSatir.append(vazgec, onay);
  }

  kart.append(butonSatir);
  perde.append(kart);
  document.body.append(perde);
}

export function kameraIzniOnayla() {
  try {
    if (localStorage.getItem(ANAHTAR) === "1") return Promise.resolve(true);
  } catch {}
  return new Promise((resolve) => modalKur(false, resolve));
}

export function gizlilikPenceresiAc() {
  modalKur(true, null);
}
