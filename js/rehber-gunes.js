// "Güneş, Dünya ve Ay: Tutulmalar Nasıl Olur?" — 5. Sınıf Fen Bilimleri (TYMM FB.5.1.1 / FB.5.1.2).
function uzaySvg(tur) {
  if (tur === "gunes_tutulmasi") {
    return `<svg viewBox="0 0 360 190" width="100%" style="max-height:190px;display:block;margin:0 auto" role="img" aria-label="Güneş tutulması şeması">
      <rect width="360" height="190" rx="14" fill="#071226"/>
      <circle cx="48" cy="95" r="36" fill="#ffb703"/>
      <polygon points="182,81 292,89 292,101 182,109" fill="#020617" opacity="0.88"/>
      <circle cx="182" cy="95" r="14" fill="#cbd5e1"/>
      <circle cx="295" cy="95" r="28" fill="#2563eb"/>
      <circle cx="272" cy="95" r="7" fill="#020617"/>
      <g font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#e2e8f0" text-anchor="middle">
        <text x="48" y="150" fill="#fde047">GÜNEŞ</text>
        <text x="182" y="150">AY (Arada)</text>
        <text x="295" y="150" fill="#93c5fd">DÜNYA</text>
        <text x="180" y="28" font-size="13" fill="#fbbf24">Güneş Tutulması (Yeni Ay evresinde)</text>
      </g>
    </svg>`;
  }
  if (tur === "ay_tutulmasi") {
    return `<svg viewBox="0 0 360 190" width="100%" style="max-height:190px;display:block;margin:0 auto" role="img" aria-label="Ay tutulması şeması">
      <rect width="360" height="190" rx="14" fill="#071226"/>
      <circle cx="48" cy="95" r="36" fill="#ffb703"/>
      <polygon points="190,67 325,82 325,108 190,123" fill="#020617" opacity="0.82"/>
      <circle cx="190" cy="95" r="28" fill="#2563eb"/>
      <circle cx="305" cy="95" r="14" fill="#c2410c"/>
      <g font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#e2e8f0" text-anchor="middle">
        <text x="48" y="150" fill="#fde047">GÜNEŞ</text>
        <text x="190" y="150" fill="#93c5fd">DÜNYA (Arada)</text>
        <text x="305" y="150" fill="#fdba74">AY (Kızıl)</text>
        <text x="180" y="28" font-size="13" fill="#fca5a5">Ay Tutulması (Dolunay evresinde)</text>
      </g>
    </svg>`;
  }
  if (tur === "evreler") {
    return `<svg viewBox="0 0 360 190" width="100%" style="max-height:190px;display:block;margin:0 auto" role="img" aria-label="Ay'ın ana evreleri">
      <rect width="360" height="190" rx="14" fill="#071226"/>
      <g font-family="system-ui,sans-serif" fill="#e2e8f0" text-anchor="middle" font-size="12" font-weight="700">
        <text x="58" y="88" font-size="34">🌑</text><text x="58" y="124">Yeni Ay</text>
        <text x="140" y="88" font-size="34">🌓</text><text x="140" y="124">İlk Dördün</text>
        <text x="222" y="88" font-size="34">🌕</text><text x="222" y="124">Dolunay</text>
        <text x="304" y="88" font-size="34">🌗</text><text x="304" y="124">Son Dördün</text>
        <text x="180" y="34" font-size="13" fill="#93c5fd">Ay'ın kendi ışığı yoktur; Güneş ışığını yansıtır</text>
      </g>
    </svg>`;
  }
  return `<svg viewBox="0 0 360 190" width="100%" style="max-height:190px;display:block;margin:0 auto" role="img" aria-label="Güneş Dünya Ay sistemi">
    <rect width="360" height="190" rx="14" fill="#071226"/>
    <circle cx="66" cy="95" r="42" fill="#ffb703"/>
    <ellipse cx="220" cy="95" rx="95" ry="38" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="5 5"/>
    <circle cx="220" cy="95" r="22" fill="#2563eb"/>
    <circle cx="286" cy="82" r="10" fill="#cbd5e1"/>
    <g font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#e2e8f0" text-anchor="middle">
      <text x="66" y="158" fill="#fde047">GÜNEŞ (Yıldız)</text>
      <text x="220" y="158" fill="#93c5fd">DÜNYA (Gezegen)</text>
      <text x="298" y="114">AY (Uydu)</text>
    </g>
  </svg>`;
}

export default {
  sureDk: 14,
  adimlar: ["Soru", "Tahmin", "Deney", "Açıklama", "Uygula", "Çıkış"],
  uygulaBitti: "Artık Güneş ve Ay tutulmalarının hangi dizilimde ve hangi evrede oluştuğunu kanıtlarıyla açıklayabiliyorsun.",

  soru: {
    baslik: "Gündüz vakti gökyüzü birkaç dakikalığına neden gece gibi kararır?",
    metin: "Gökyüzünde tek bir bulut bile yokken Güneş birdenbire siyah bir daireyle kapanır ve etrafı ince bir ışık halkası gibi parlar.",
    alt: "Bugün Güneş, Dünya ve Ay'ın dizilimini 3B uzayda ve tutulma simülatöründe keşfedeceksin.",
    svg: uzaySvg("gunes_tutulmasi")
  },

  tahmin: {
    baslik: "Sence Güneş Tutulması'nda Güneş'in önünü ne kapatır?",
    metin: "Simülatöre geçmeden önce tahminini seç. Yanılmak sorun değil, birazdan gölge konisiyle kanıtlayacaksın.",
    secenekler: [
      { id: "bulut", yazi: "Çok kalın siyah fırtına bulutları Güneş'i örter.", yanit: "Başta kara bulutları düşünmüştün. Oysa Güneş tutulması gökyüzü tamamen açıkken bile olur; ışığı kesen şey Ay'dır." },
      { id: "ay", yazi: "Ay, Güneş ile Dünya'nın arasına girip gölgesini Dünya'ya düşürür.", yanit: "Harika tahmin! Ay Güneş'ten çok küçük olsa da bize çok yakın olduğu için Güneş'i tam olarak örtebilir." },
      { id: "dunya", yazi: "Dünya, Güneş ile Ay'ın arasına girer.", yanit: "Dünya araya girdiğinde Güneş değil, Ay tutulması gerçekleşir!" },
      { id: "bilmem", yazi: "Emin değilim.", yanit: "Başta emin değildin; artık iki tutulma arasındaki farkı net biçimde biliyorsun." }
    ]
  },

  deney: {
    tur: "kesif",
    baslik: "Tutulmaları ve gölge konisini keşfet",
    metin: "Yukarıdaki \"Tutulma Labı\" sekmesinde Ay'ı yörüngede çevir; Güneş ve Ay tutulmalarını oluşturduktan sonra adımları işaretle.",
    svg: uzaySvg("sistem"),
    gorevler: [
      "Ay'ı Güneş ile Dünya arasına getirdiğimde Ay'ın gölgesinin Dünya üzerine düştüğünü (Güneş Tutulması) gördüm.",
      "Dünya'yı Güneş ile Ay arasına aldığımda Dünya'nın gölgesinin Ay'ı kızıllaştırdığını (Ay Tutulması) gördüm.",
      "3B Uzay sekmesinde (veya 📷 Canlı AR'da) kraterli Ay'ı, Dünya'yı ve Güneş'i yakından inceledim."
    ],
    kanit: {
      soru: "Simülatördeki gözlemlerine göre Ay Tutulması sırasında ortada hangi gök cismi bulunur?",
      secenekler: [
        { yazi: "Ay", yanit: "Ay ortada olduğunda Güneş Tutulması oluşur. Simülatörde Ay'ın kızıl renge döndüğü konuma tekrar bak." },
        { yazi: "Dünya", dogru: true, yanit: "Doğru! Dünya, Güneş ile Ay'ın arasına girer ve gölgesi Ay'ın üzerine düşer." },
        { yazi: "Güneş", yanit: "Güneş sistemin merkezindedir, Dünya ile Ay'ın arasına giremez." }
      ]
    }
  },

  aciklama: {
    baslik: "Gök cisimlerinin dansı",
    not: "Uyarı: Güneş tutulmasına asla çıplak gözle veya normal güneş gözlüğüyle bakılmaz; özel tutulma gözlüğü gerekir.",
    sahneler: [
      { metin: "Güneş ısı ve ışık kaynağımız olan dev bir yıldızdır. Çapı Dünya'nın çapının yaklaşık 109 katıdır.", svg: uzaySvg("sistem"), ses: "ses/gunes-1.mp3" },
      { metin: "Dünya kendi etrafında 24 saatte, Güneş'in etrafında ise 365 gün 6 saatte dolanır.", svg: uzaySvg("sistem"), ses: "ses/gunes-2.mp3" },
      { metin: "Ay Dünya'nın doğal uydusudur. Kendi ışığı yoktur; Güneş'ten aldığı ışığı yansıttığı için Yeni Ay, İlk Dördün, Dolunay ve Son Dördün evreleri oluşur.", svg: uzaySvg("evreler"), ses: "ses/gunes-3.mp3" },
      { metin: "Güneş Tutulması'nda Ay, Güneş ile Dünya arasına girer. Ay çok küçük olmasına rağmen bize çok yakın olduğu için Güneş'i kapatabilir.", svg: uzaySvg("gunes_tutulmasi"), ses: "ses/gunes-4.mp3" },
      { metin: "Ay Tutulması'nda ise Dünya, Güneş ile Ay arasına girer. Dünya'nın gölgesi Dolunay evresindeki Ay'ın üzerine düşer ve Ay kızıl bir renk alır.", svg: uzaySvg("ay_tutulmasi"), ses: "ses/gunes-5.mp3" }
    ]
  },

  uygula: [
    {
      tur: "yazi",
      soru: "Bir öğrenci gece gökyüzünde Dolunay'ın yavaş yavaş kararıp kızıl-bakır rengine döndüğünü izliyor. Bu hangi olaydır?",
      svg: uzaySvg("ay_tutulmasi"),
      secenekler: [
        { yazi: "Güneş Tutulması", yanit: "Güneş tutulması gündüz ve Yeni Ay evresinde gerçekleşir.", sahne: 3 },
        { yazi: "Ay Tutulması", dogru: true, yanit: "Doğru! Gece, Dolunay evresinde ve Dünya'nın gölgesi Ay'a düştüğünde Ay Tutulması olur." },
        { yazi: "İlk Dördün evresi", yanit: "İlk Dördün'de Ay yarım daire şeklinde parlak görünür, kızarmaz.", sahne: 2 }
      ]
    },
    {
      tur: "yazi",
      soru: "Ay, Güneş'ten yaklaşık 400 kat daha küçük olduğu hâlde Güneş Tutulması'nda Güneş'i nasıl tamamen örtebiliyor?",
      svg: uzaySvg("gunes_tutulmasi"),
      secenekler: [
        { yazi: "Ay, Dünya'ya Güneş'ten yaklaşık 400 kat daha yakın olduğu için gökyüzünde aynı büyüklükte görünür", dogru: true, yanit: "Doğru! Yakındaki küçük bir para bile uzaktaki koca bir binayı gözümüzün önünde kapatabilir." },
        { yazi: "Tutulma günü Ay şişip büyüdüğü için", yanit: "Ay'ın gerçek boyutu değişmez; bu tamamen uzaklık etkisidir.", sahne: 3 },
        { yazi: "Güneş o gün küçüldüğü için", yanit: "Güneş'in boyutu değişmez.", sahne: 0 }
      ]
    },
    {
      tur: "yazi",
      soru: "Güneş Tutulması'nı izlemek isteyen bir öğrenci göz sağlığını korumak için ne yapmalıdır?",
      svg: uzaySvg("gunes_tutulmasi"),
      secenekler: [
        { yazi: "Çıplak gözle doğrudan Güneş'e bakmalıdır", yanit: "Çok tehlikelidir! Güneş ışınları retinada kalıcı görme hasarı oluşturabilir.", sahne: 3 },
        { yazi: "Sertifikalı özel güneş tutulması gözlüğü veya iğne deliği projeksiyonu kullanmalıdır", dogru: true, yanit: "Doğru! Güneş tutulması yalnızca özel filtreli gözlük veya dolaylı projeksiyonla güvenle izlenir." },
        { yazi: "Sıradan dürbünle bakmalıdır", yanit: "Dürbün ışığı yoğunlaştırır ve gözü saniyeler içinde yakabilir!", sahne: 3 }
      ]
    }
  ],

  cikis: {
    tamBasari: "Güneş, Dünya ve Ay'ın hareketlerini ve tutulmaların nasıl gerçekleştiğini artık kanıtlarıyla açıklayabiliyorsun.",
    sorular: [
      { soru: "Güneş Tutulması sırasında hangi gök cismi ortadadır?", secenekler: ["Dünya", "Ay", "Güneş"], dogru: 1, konu: "Güneş Tutulması", adim: 3, sahne: 3 },
      { soru: "Ay Tutulması Ay'ın hangi evresinde gerçekleşir?", secenekler: ["Yeni Ay", "İlk Dördün", "Dolunay"], dogru: 2, konu: "Ay Tutulması", adim: 3, sahne: 4 },
      { soru: "Ay neden geceleri parlak görünür?", secenekler: ["Kendi ışığını ürettiği için", "Güneş'ten aldığı ışığı yansıttığı için", "Yıldızları topladığı için"], dogru: 1, konu: "Ay'ın ışığı", adim: 3, sahne: 2 }
    ],
    yaz: "Güneş Tutulması'nda ortada ………… bulunur; Ay Tutulması'nda ise ortada ………… bulunur."
  },

  tekrar: [
    { soru: "Güneş Tutulması Ay'ın hangi evresinde oluşur?", secenekler: ["Yeni Ay", "Dolunay", "Son Dördün"], dogru: 0 },
    { soru: "Dünya'nın gölgesi Ay'ın üzerine düştüğünde ne gerçekleşir?", secenekler: ["Güneş Tutulması", "Ay Tutulması", "Mevsim değişimi"], dogru: 1 },
    { soru: "Güneş tutulması hangi zaman diliminde gözlemlenir?", secenekler: ["Gündüz", "Gece yarısı", "Yalnızca kışın"], dogru: 0 }
  ],

  ogretmen: {
    kazanim: {
      kod: "FB.5.1.1 / FB.5.1.2",
      metin: "Güneş, Dünya ve Ay'ın birbirine göre hareketlerini ve tutulma olaylarını modelleyerek açıklayabilme",
      unite: "5. sınıf, 1. ünite: Gökyüzündeki Komşularımız ve Biz",
      kaynak: "https://tymm.meb.gov.tr/",
      not: "Türkiye Yüzyılı Maarif Modeli öğretim programı. Öğrenciler 3B/Canlı AR modeli ve gölge konisi simülatörüyle Güneş ve Ay tutulmalarını kanıta dayalı olarak karşılaştırır."
    },
    sureler: ["1 dk", "1 dk", "4 dk", "3 dk", "3 dk", "2 dk"],
    ogretmenNotu: [
      "Sınıfta bir madeni parayı gözlerine yaklaştırıp uzaktaki tahtayı kapatmalarını isteyerek yakınlık-büyüklük etkisini hissettirin.",
      "Tahminleri tahtaya not edin; Dünya ile Ay'ın yerini karıştıran öğrencileri özellikle gözlemleyin.",
      "Tutulma Labı'nda öğrencilerin gölge konisinin hangi cismin üstüne düştüğünü takip etmesini sağlayın.",
      "3B Uzay sekmesinde 📷 Canlı AR düğmesiyle sıraların üstünde Güneş-Dünya-Ay modelini inceletin.",
      "Uygula adımındaki güvenlik sorusunda çıplak gözle Güneş'e bakmamanın nedenini tartışın.",
      "Çıkış cümlesini deftere yazdırın."
    ],
    yanilgilar: [
      ["Ay kendi ışığını üretir.", "Tutulma simülatöründe Ay'ın yalnızca Güneş'e bakan yüzünün aydınlandığını gösterin."],
      ["Güneş tutulmasında Dünya ortadadır.", "Işığın Güneş'ten çıktığını ve gündüz karanlık olması için Ay'ın Güneş ile Dünya arasına girmesi gerektiğini vurgulayın."],
      ["Her ay mutlaka tutulma olur.", "Ay'ın yörünge düzleminin Dünya'nınkine göre yaklaşık 5° eğik olduğunu (bu yüzden her ay aynı hizaya gelmediklerini) kısaca belirtin."]
    ],
    sorular: [
      "Ay Tutulması Dünya'nın gece yaşanan her yerinden izlenebilirken Güneş Tutulması neden sadece dar bir bölgeden izlenir?",
      "Ay'ın kraterleri neden Dünya'daki gibi rüzgâr ve yağmurla silinmez?"
    ],
    malzeme: "El feneri (Güneş), büyük top (Dünya), pinpon topu (Ay) ve karanlık sınıf ortamı.",
    guvenlik: "Güneş'e ve Güneş tutulmasına asla çıplak gözle, normal güneş gözlüğüyle, dürbün veya teleskopla doğrudan bakılmamalıdır."
  }
};
