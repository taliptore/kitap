// "Mıknatıs Neyi Çeker, Neden İter?" rehberli dersi (Türkiye Yüzyılı Maarif Modeli 6 adımlı akış).
function miknatisSvg(tur) {
  if (tur === "kutuplar") {
    return `<svg viewBox="0 0 360 190" width="100%" style="max-height:190px;display:block;margin:0 auto" role="img" aria-label="Mıknatıs kutupları">
      <rect width="360" height="190" rx="14" fill="#0f2238"/>
      <rect x="65" y="65" width="115" height="60" rx="6" fill="#d93829"/>
      <rect x="180" y="65" width="115" height="60" rx="6" fill="#2563eb"/>
      <g font-family="system-ui,sans-serif" font-weight="800" fill="#fff" text-anchor="middle">
        <text x="122" y="103" font-size="28">N</text>
        <text x="237" y="103" font-size="28">S</text>
        <text x="122" y="148" font-size="13" fill="#fca5a5">Kuzey Kutbu</text>
        <text x="237" y="148" font-size="13" fill="#93c5fd">Güney Kutbu</text>
      </g>
    </svg>`;
  }
  if (tur === "itme_cekme") {
    return `<svg viewBox="0 0 360 200" width="100%" style="max-height:200px;display:block;margin:0 auto" role="img" aria-label="İtme ve çekme kuvveti">
      <rect width="360" height="200" rx="14" fill="#0f2238"/>
      <rect x="28" y="28" width="60" height="36" fill="#2563eb"/><rect x="88" y="28" width="60" height="36" fill="#d93829"/>
      <rect x="212" y="28" width="60" height="36" fill="#2563eb"/><rect x="272" y="28" width="60" height="36" fill="#d93829"/>
      <rect x="28" y="114" width="60" height="36" fill="#2563eb"/><rect x="88" y="114" width="60" height="36" fill="#d93829"/>
      <rect x="212" y="114" width="60" height="36" fill="#d93829"/><rect x="272" y="114" width="60" height="36" fill="#2563eb"/>
      <g font-family="system-ui,sans-serif" font-weight="800" fill="#fff" text-anchor="middle" font-size="18">
        <text x="58" y="52">S</text><text x="118" y="52">N</text><text x="242" y="52">S</text><text x="302" y="52">N</text>
        <text x="180" y="52" fill="#4ade80" font-size="14">➡ ÇEKER ⬅</text>
        <text x="58" y="138">S</text><text x="118" y="138">N</text><text x="242" y="138">N</text><text x="302" y="138">S</text>
        <text x="180" y="138" fill="#f87171" font-size="14">⬅ İTER ➡</text>
        <text x="180" y="84" fill="#cbd5e1" font-size="12">Zıt kutuplar (N - S) birbirini çeker</text>
        <text x="180" y="172" fill="#cbd5e1" font-size="12">Aynı kutuplar (N - N) birbirini iter</text>
      </g>
    </svg>`;
  }
  if (tur === "maddeler") {
    return `<svg viewBox="0 0 360 190" width="100%" style="max-height:190px;display:block;margin:0 auto" role="img" aria-label="Çekilen ve çekilmeyen maddeler">
      <rect width="360" height="190" rx="14" fill="#0f2238"/>
      <rect x="20" y="22" width="150" height="146" rx="12" fill="#133829" stroke="#22c55e" stroke-width="2"/>
      <rect x="190" y="22" width="150" height="146" rx="12" fill="#3a1922" stroke="#ef4444" stroke-width="2"/>
      <g font-family="system-ui,sans-serif" fill="#f8fafc" text-anchor="middle">
        <text x="95" y="48" font-size="14" font-weight="800" fill="#86efac">✅ ÇEKER</text>
        <text x="95" y="82" font-size="14">🔩 Demir çivi</text>
        <text x="95" y="112" font-size="14">📎 Çelik ataş</text>
        <text x="95" y="142" font-size="14">🪙 Nikel / Kobalt</text>
        <text x="265" y="48" font-size="14" font-weight="800" fill="#fca5a5">✖ ÇEKMEZ</text>
        <text x="265" y="82" font-size="14">🟠 Bakır tel</text>
        <text x="265" y="112" font-size="14">🥄 Tahta / Cam</text>
        <text x="265" y="142" font-size="14">📏 Plastik / Alüminyum</text>
      </g>
    </svg>`;
  }
  if (tur === "bolunme") {
    return `<svg viewBox="0 0 360 190" width="100%" style="max-height:190px;display:block;margin:0 auto" role="img" aria-label="Bölünen mıknatıs">
      <rect width="360" height="190" rx="14" fill="#0f2238"/>
      <rect x="35" y="68" width="60" height="44" fill="#d93829"/><rect x="95" y="68" width="60" height="44" fill="#2563eb"/>
      <rect x="205" y="68" width="60" height="44" fill="#d93829"/><rect x="265" y="68" width="60" height="44" fill="#2563eb"/>
      <line x1="180" y1="36" x2="180" y2="142" stroke="#facc15" stroke-width="3" stroke-dasharray="6 5"/>
      <g font-family="system-ui,sans-serif" font-weight="800" fill="#fff" text-anchor="middle" font-size="20">
        <text x="65" y="97">N</text><text x="125" y="97">S</text>
        <text x="235" y="97">N</text><text x="295" y="97">S</text>
        <text x="180" y="166" font-size="13" fill="#fde047">Bölünse bile her parça yine N ve S kutuplu olur!</text>
      </g>
    </svg>`;
  }
  return `<svg viewBox="0 0 360 190" width="100%" style="max-height:190px;display:block;margin:0 auto" role="img" aria-label="Günlük hayatta mıknatıs">
    <rect width="360" height="190" rx="14" fill="#0f2238"/>
    <g font-family="system-ui,sans-serif" fill="#f8fafc" text-anchor="middle">
      <text x="72" y="80" font-size="38">🧭</text><text x="72" y="114" font-size="13" font-weight="700">Pusula</text>
      <text x="180" y="80" font-size="38">🔊</text><text x="180" y="114" font-size="13" font-weight="700">Hoparlör</text>
      <text x="288" y="80" font-size="38">🚄</text><text x="288" y="114" font-size="13" font-weight="700">Hızlı Tren</text>
      <text x="180" y="158" font-size="12" fill="#fca5a5">⚠️ Telefon, tablet ve banka kartlarından uzak tut!</text>
    </g>
  </svg>`;
}

export default {
  sureDk: 12,
  adimlar: ["Soru", "Tahmin", "Deney", "Açıklama", "Uygula", "Çıkış"],
  uygulaBitti: "Artık mıknatısın hangi maddeleri çektiğini ve kutupların nasıl davrandığını kanıtlarıyla açıklayabiliyorsun.",

  soru: {
    baslik: "Buzdolabı süsü metal kapıda duruyor ama ahşap masada neden düşüyor?",
    metin: "Mıknatıs dokunmadan bile bazı cisimleri kendine doğru çekebilir. Peki mıknatıs gerçekten bütün metalleri mi çeker?",
    alt: "Bugün mıknatısın sırrını, kutuplarını ve hangi maddeleri çektiğini deneyerek keşfedeceksin.",
    svg: miknatisSvg("kutuplar")
  },

  tahmin: {
    baslik: "Sence mıknatıs bütün metalleri çeker mi?",
    metin: "Atölyeye geçmeden önce bir tahmin seç. Yanılmak sorun değil, birazdan deneyle test edeceksin.",
    secenekler: [
      { id: "hepsi", yazi: "Evet, parlak ve metal olan her şeyi çeker.", yanit: "Başta bütün metalleri çektiğini düşünmüştün. Oysa bakır ve alüminyum metal olduğu hâlde mıknatıs onları çekmez." },
      { id: "bazilari", yazi: "Hayır, yalnızca demir, nikel ve kobalt içeren metalleri çeker.", yanit: "Harika tahmin! Mıknatıs her metali değil, yalnızca demir, nikel ve kobalt içeren maddeleri çeker." },
      { id: "agir", yazi: "Yalnızca çok hafif cisimleri çeker.", yanit: "Başta hafif cisimleri çektiğini düşünmüştün. Oysa hafif bir tahta parçasını çekmez ama ağır bir demir çiviyi çeker." },
      { id: "bilmem", yazi: "Emin değilim.", yanit: "Başta emin değildin. Artık hangi maddelerin çekildiğini deneyle kanıtladın." }
    ]
  },

  deney: {
    tur: "kesif",
    baslik: "Maddeleri ve kutupları test et",
    metin: "Yukarıdaki \"Mıknatıs Atölyesi\" sekmesinde maddeleri ve iki mıknatısın kutuplarını dene, sonra gözlemlerini işaretle.",
    svg: miknatisSvg("maddeler"),
    gorevler: [
      "Demir çivi, çelik ataş ve nikel paranın mıknatıs tarafından çekildiğini gördüm.",
      "Bakır telin metal olmasına rağmen mıknatıs tarafından çekilmediğini gözlemledim.",
      "İki mıknatısta N ve S (zıt kutuplar) karşı karşıya gelince çektiğini, aynı kutupların ittiğini gördüm."
    ],
    kanit: {
      soru: "Deney verilerine göre hangisi kesinlikle doğrudur?",
      secenekler: [
        { yazi: "Mıknatıs bütün metalleri çeker.", yanit: "Atölyede bakır teli tekrar dene: bakır metaldir ama mıknatıs çekmez." },
        { yazi: "Mıknatıs yalnızca demir, nikel, kobalt içeren maddeleri çeker; aynı kutuplar birbirini iter.", dogru: true, yanit: "Doğru! Gözlemlerin bu sonucu doğrudan kanıtlıyor." },
        { yazi: "Aynı kutuplar birbirini her zaman çeker.", yanit: "Atölyede N ile N'yi karşı karşıya getir: aynı kutuplar birbirini iter." }
      ]
    }
  },

  aciklama: {
    baslik: "Mıknatıs nasıl çalışır?",
    not: "Mıknatısın uyguladığı itme ve çekme kuvveti temas gerektirmeyen bir kuvvettir.",
    sahneler: [
      { metin: "Her mıknatısın iki kutbu vardır: Kuzey (N) ve Güney (S). Çekim gücü en çok bu iki uçta yoğundur.", svg: miknatisSvg("kutuplar"), ses: "ses/miknatis-1.mp3" },
      { metin: "Zıt kutuplar (N ile S) birbirini çeker. Aynı kutuplar (N ile N ya da S ile S) ise birbirini iter.", svg: miknatisSvg("itme_cekme"), ses: "ses/miknatis-2.mp3" },
      { metin: "Mıknatıs her metali çekmez! Yalnızca demir, nikel ve kobalt içeren maddeleri çeker; bakır, alüminyum, tahta ve plastiği çekmez.", svg: miknatisSvg("maddeler"), ses: "ses/miknatis-3.mp3" },
      { metin: "Bir mıknatısı ortadan ikiye kırsan bile tek kutuplu parça oluşmaz; her yeni parça yine hem N hem S kutuplu küçük bir mıknatıs olur.", svg: miknatisSvg("bolunme"), ses: "ses/miknatis-4.mp3" },
      { metin: "Günlük hayatta pusulada, hoparlörde ve hızlı trenlerde mıknatıs kullanılır. Ancak güçlü mıknatıslar telefonlara ve banka kartlarına zarar verebilir.", svg: miknatisSvg("gunluk"), ses: "ses/miknatis-5.mp3" }
    ]
  },

  uygula: [
    {
      tur: "yazi",
      soru: "Masada karışık hâlde demir ataşlar, tahta kürdanlar ve bakır teller var. Mıknatısı yaklaştırırsan hangilerini ayırırsın?",
      svg: miknatisSvg("maddeler"),
      secenekler: [
        { yazi: "Yalnızca demir ataşları", dogru: true, yanit: "Doğru! Mıknatıs demiri çeker ama tahtayı ve bakırı çekmez." },
        { yazi: "Demir ataşları ve bakır telleri", yanit: "Bakır bir metaldir ama mıknatıs bakırı çekmez.", sahne: 2 },
        { yazi: "Hepsini birden", yanit: "Tahta ve bakır manyetik değildir, masada kalır.", sahne: 2 }
      ]
    },
    {
      tur: "yazi",
      soru: "İki çubuk mıknatısı birbirine yaklaştırdığında dokunmadan birbirini itiyorlar. Karşı karşıya gelen kutuplar hangisi olabilir?",
      svg: miknatisSvg("itme_cekme"),
      secenekler: [
        { yazi: "N ve S", yanit: "Zıt kutuplar (N ve S) birbirini iter değil, çeker.", sahne: 1 },
        { yazi: "S ve S (veya N ve N)", dogru: true, yanit: "Doğru! Aynı kutuplar her zaman birbirini iter." },
        { yazi: "Biri mıknatıs değil, demirdir", yanit: "Mıknatıs demiri itmez, yalnızca çeker.", sahne: 1 }
      ]
    },
    {
      tur: "yazi",
      soru: "Bir çubuk mıknatıs yere düşüp tam ortadan ikiye kırıldı. Oluşan iki parça için ne doğrudur?",
      svg: miknatisSvg("bolunme"),
      secenekler: [
        { yazi: "Bir parça sadece N, diğer parça sadece S kutbu olur", yanit: "Tek kutuplu mıknatıs olmaz; kırılan yerde yeni kutup oluşur.", sahne: 3 },
        { yazi: "Her iki parça da yeniden hem N hem S kutuplu birer mıknatıs olur", dogru: true, yanit: "Doğru! Mıknatıs kaç parçaya bölünürse bölünsün her parça iki kutupludur." },
        { yazi: "Mıknatıslık özelliği tamamen yok olur", yanit: "Kırılmak mıknatıslığı yok etmez, iki küçük mıknatıs oluşturur.", sahne: 3 }
      ]
    }
  ],

  cikis: {
    tamBasari: "Mıknatısın kutuplarını, itme-çekme kuvvetini ve hangi maddeleri çektiğini artık kanıtlarıyla açıklayabiliyorsun.",
    sorular: [
      { soru: "Mıknatıs aşağıdaki maddelerden hangisini ÇEKMEZ?", secenekler: ["Demir çivi", "Bakır tel", "Nikel para"], dogru: 1, konu: "Çekilen maddeler", adim: 3, sahne: 2 },
      { soru: "İki mıknatısın N ve N kutupları yaklaştırılırsa ne olur?", secenekler: ["Birbirini iter", "Birbirini çeker", "Hiçbir şey olmaz"], dogru: 0, konu: "Aynı kutuplar", adim: 3, sahne: 1 },
      { soru: "İkiye bölünen bir mıknatısın her bir parçasında kaç kutup bulunur?", secenekler: ["1 kutup", "2 kutup (N ve S)", "Hiç kutup kalmaz"], dogru: 1, konu: "Mıknatısın bölünmesi", adim: 3, sahne: 3 }
    ],
    yaz: "Mıknatıs ………… maddeleri çeker; aynı kutuplar birbirini …………, zıt kutuplar ise …………"
  },

  tekrar: [
    { soru: "Zıt kutuplar (N ve S) birbirine yaklaştırılırsa ne yapar?", secenekler: ["Birbirini çeker", "Birbirini iter", "Kutupları kaybolur"], dogru: 0 },
    { soru: "Mıknatısın güvenle uzak tutulması gereken eşya hangisidir?", secenekler: ["Tahta kalem", "Banka kartı ve telefon", "Plastik silgi"], dogru: 1 },
    { soru: "Hangisi mıknatısın çektiği metallerden biridir?", secenekler: ["Bakır", "Alüminyum", "Demir"], dogru: 2 }
  ],

  ogretmen: {
    kazanim: {
      kod: "FB.4.3.2",
      metin: "Mıknatısların uyguladığı itme ve çekme kuvvetini gözlemleyerek maddeleri sınıflandırabilme",
      unite: "4. sınıf, 3. ünite: Kuvvetin Etkileri",
      kaynak: "https://tymm.meb.gov.tr/",
      not: "Türkiye Yüzyılı Maarif Modeli öğretim programı. Öğrenciler 'mıknatıs tüm metalleri çeker' yanılgısını deneyle çürütür, temas gerektirmeyen itme/çekme kuvvetini gözlemler ve günlük yaşam uygulamalarıyla ilişkilendirir."
    },
    sureler: ["1 dk", "1 dk", "4 dk", "2 dk", "2 dk", "2 dk"],
    ogretmenNotu: [
      "Buzdolabı süsü örneğiyle günlük yaşamdan köprü kurun; cevabı hemen vermeyin.",
      "Özellikle 'bütün metalleri çeker mi?' sorusundaki tahminleri tahtaya not edin.",
      "Mıknatıs Atölyesi'nde öğrencilerin bakır teli mutlaka test etmesini sağlayın.",
      "Sesli anlatım sahnelerinde bölünme kuralını (her parça yine N-S) vurgulayın.",
      "Uygula adımında yanlış seçen öğrencilerin 'Açıklamada göster' bağlantısıyla kanıt bulmasını isteyin.",
      "Çıkış cümlesini deftere yazdırıp sınıfta paylaşın."
    ],
    yanilgilar: [
      ["Mıknatıs bütün metalleri çeker.", "Bakır tel veya alüminyum folyo ile deney yaptırarak yalnızca demir, nikel ve kobaltın çekildiğini gösterin."],
      ["Mıknatıs ortadan kırılınca tek kutuplu olur.", "Açıklama adımının 4. sahnesindeki bölünme diyagramı üzerinde her parçanın yeniden N-S olduğunu gösterin."],
      ["Kuvvet için mutlaka temas gerekir.", "İki mıknatısın birbirine değmeden birbirini itmesini/çekmesini gözlemletin."]
    ],
    sorular: [
      "Geri dönüşüm tesislerinde tonlarca çöpün içinden demir kutular nasıl ayrılır?",
      "Elinizde etiketsiz iki mıknatıs varsa hangisinin N hangisinin S olduğunu nasıl anlarsınız?",
      "Pusulanın ibresi neden hep kuzeyi gösterir?"
    ],
    malzeme: "2 adet çubuk mıknatıs, demir çivi, çelik ataş, bakır tel, alüminyum folyo, tahta kalem, plastik silgi.",
    guvenlik: "Güçlü mıknatıslar akıllı tahta, telefon, bilgisayar ve manyetik şeritli kartlardan uzak tutulmalıdır. Küçük mıknatısların yutulma riskine karşı dikkat edilmelidir."
  }
};
