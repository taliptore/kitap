// "Dünyamızın Katmanları" rehberli dersi (Türkiye Yüzyılı Maarif Modeli 6 adımlı akış).
function katmanSvg(vurgu) {
  const op = id => (!vurgu || vurgu === id ? "1" : "0.28");
  const st = id => (vurgu === id ? 'stroke="#ffffff" stroke-width="3"' : 'stroke="none"');
  return `<svg viewBox="0 0 360 220" width="100%" style="max-height:220px;display:block;margin:0 auto" role="img" aria-label="Dünya katmanları kesiti">
    <rect width="360" height="220" rx="14" fill="#0f2238"/>
    <g transform="translate(135,110)">
      <circle r="88" fill="#2f7de1" opacity="${op("kabuk")}" ${st("kabuk")}/>
      <circle r="78" fill="#e65c2e" opacity="${op("manto")}" ${st("manto")}/>
      <circle r="44" fill="#f5a623" opacity="${op("dis")}" ${st("dis")}/>
      <circle r="22" fill="#fff2a8" opacity="${op("ic")}" ${st("ic")}/>
    </g>
    <g font-family="system-ui,sans-serif" font-size="13" fill="#eaf2fb" font-weight="700">
      <circle cx="248" cy="52" r="6" fill="#2f7de1"/><text x="260" y="56" opacity="${op("kabuk")}">Yer Kabuğu</text>
      <circle cx="248" cy="88" r="6" fill="#e65c2e"/><text x="260" y="92" opacity="${op("manto")}">Manto</text>
      <circle cx="248" cy="124" r="6" fill="#f5a623"/><text x="260" y="128" opacity="${op("dis")}">Dış Çekirdek</text>
      <circle cx="248" cy="160" r="6" fill="#fff2a8"/><text x="260" y="164" opacity="${op("ic")}">İç Çekirdek</text>
    </g>
  </svg>`;
}

export default {
  sureDk: 12,
  adimlar: ["Soru", "Tahmin", "Deney", "Açıklama", "Uygula", "Çıkış"],
  uygulaBitti: "Artık Dünya'nın katmanlarını ve gece-gündüzün neden oluştuğunu kanıtlarıyla açıklayabiliyorsun.",

  soru: {
    baslik: "Dünya'nın içi neden boş değil?",
    metin: "Ayaklarımızın altında sert toprak ve kayalar var. Peki çok derine kazsaydık hep aynı soğuk kayaları mı görürdük?",
    alt: "Kesite iyi bak. Bugün Dünya'nın katmanlarını ve gece-gündüzün sırrını sen keşfedeceksin.",
    svg: katmanSvg(null)
  },

  tahmin: {
    baslik: "Sence Dünya'nın en ortası nasıldır?",
    metin: "Keşfe geçmeden önce bir tahmin seç. Yanılmak sorun değil, birazdan kanıtlarıyla göreceksin.",
    secenekler: [
      { id: "soguk", yazi: "Tamamen soğuk ve sert kayalardan oluşur.", yanit: "Başta soğuk kaya olduğunu düşünmüştün. Oysa derine indikçe sıcaklık çok artar." },
      { id: "sicak_kati", yazi: "Çok sıcaktır ama yüksek basınçtan dolayı katı bir çekirdek vardır.", yanit: "Harika tahmin! İç çekirdek çok sıcak olmasına rağmen yüksek basınç yüzünden katıdır." },
      { id: "bos", yazi: "İçi boştur veya tamamen suyla doludur.", yanit: "Başta içi boş ya da su dolu olduğunu düşünmüştün. Gerçekte Dünya iç içe geçmiş sıcak katmanlardan oluşur." },
      { id: "bilmem", yazi: "Emin değilim.", yanit: "Başta emin değildin. Artık Dünya'nın katmanlarını sırasıyla biliyorsun." }
    ]
  },

  deney: {
    tur: "kesif",
    baslik: "Katmanları incele ve kanıt topla",
    metin: "Yukarıdaki \"3B Dünya\" sekmesinde modeli parçalayıp her katmana dokun, sonra aşağıdaki adımları işaretle.",
    svg: katmanSvg(null),
    gorevler: [
      "En dıştaki mavi-kahverengi katmanın (Yer Kabuğu) ne kadar ince olduğunu gözlemledim.",
      "Turuncu-kırmızı en kalın katmanın (Manto) kabuğun hemen altında olduğunu gördüm.",
      "Ortadaki iki çekirdek katmanından dışta olanın sıvı, en içtekinin katı olduğunu fark ettim."
    ],
    kanit: {
      soru: "Gözlemlerine göre yanardağlardan çıkan kızgın lav hangi katmandan gelir?",
      secenekler: [
        { yazi: "En dıştaki ince yer kabuğundan", yanit: "Yer kabuğu ince ve serttir; lav yer kabuğundaki çatlaklardan dışarı çıkar ama kaynağı bir alt katmandır." },
        { yazi: "Yer kabuğunun altındaki en kalın katman olan mantodan", dogru: true, yanit: "Doğru! Manto çok sıcak ve ağır ağır akan kayalardan oluşur; yanardağ lavı buradan yükselir." },
        { yazi: "En ortadaki katı iç çekirdekten", yanit: "İç çekirdek en merkezdedir ve çok yüksek basınç yüzünden katı hâldedir." }
      ]
    }
  },

  aciklama: {
    baslik: "Dünya bir şeftaliye benzer",
    not: "Katmanların kalınlıkları gerçekte bu çizimdeki kadar eşit değildir; yer kabuğu çok incedir.",
    sahneler: [
      { metin: "En dışta üzerinde yaşadığımız çok ince Yer Kabuğu bulunur. Karalar ve okyanus tabanları buradadır.", svg: katmanSvg("kabuk"), ses: "ses/dunya-1.mp3" },
      { metin: "Yer kabuğunun altında en kalın katman olan Manto yer alır. Yanardağlardan çıkan lav buradan gelir.", svg: katmanSvg("manto"), ses: "ses/dunya-2.mp3" },
      { metin: "Daha derinde erimiş demir ve nikelden oluşan sıvı Dış Çekirdek bulunur.", svg: katmanSvg("dis"), ses: "ses/dunya-3.mp3" },
      { metin: "En merkezde ise çok sıcak ama muazzam basınç nedeniyle katı hâldeki İç Çekirdek yer alır.", svg: katmanSvg("ic"), ses: "ses/dunya-4.mp3" }
    ]
  },

  uygula: [
    {
      tur: "yazi",
      soru: "Bir öğrenci Dünya'yı haşlanmış yumurtaya benzetiyor. Yumurta kabuğu hangi katmana karşılık gelir?",
      svg: katmanSvg("kabuk"),
      secenekler: [
        { yazi: "Manto", yanit: "Manto yumurtanın akı gibi kalın olan orta katmana benzer.", sahne: 1 },
        { yazi: "Yer kabuğu", dogru: true, yanit: "Doğru! Yumurta kabuğu en dışta ve çok ince olduğu için yer kabuğuna benzer." },
        { yazi: "İç çekirdek", yanit: "Çekirdek yumurtanın ortasındaki sarısına benzer.", sahne: 3 }
      ]
    },
    {
      tur: "yazi",
      soru: "İç çekirdek dış çekirdekten daha sıcak olmasına rağmen neden sıvı değil de katıdır?",
      svg: katmanSvg("ic"),
      secenekler: [
        { yazi: "Üzerindeki katmanların yaptığı çok yüksek basınç yüzünden", dogru: true, yanit: "Doğru! Merkezdeki devasa basınç metallerin eriyip akmasını engeller." },
        { yazi: "Okyanus suları soğuttuğu için", yanit: "Okyanuslar yalnızca en dıştaki yer kabuğundadır, merkeze ulaşamaz.", sahne: 0 },
        { yazi: "Hiç ısınmadığı için", yanit: "İç çekirdek Dünya'nın en sıcak katmanıdır.", sahne: 3 }
      ]
    },
    {
      tur: "yazi",
      soru: "Türkiye'de gündüz yaşanırken Dünya'nın öbür tarafında neden gece yaşanır?",
      svg: katmanSvg(null),
      secenekler: [
        { yazi: "Güneş her akşam söndüğü için", yanit: "Güneş sürekli ışık verir; değişen şey Dünya'nın Güneş'e dönük yüzüdür." },
        { yazi: "Dünya kendi etrafında döndüğü için bir yüzü ışık alırken diğer yüzü karanlıkta kalır", dogru: true, yanit: "Doğru! Dünya'nın kendi etrafında 24 saatte dönmesi gece ve gündüzü oluşturur." },
        { yazi: "Ay Güneş'i her gece kapattığı için", yanit: "Ay yalnızca nadir Güneş tutulmalarında Güneş'in önünden geçer." }
      ]
    }
  ],

  cikis: {
    tamBasari: "Dünya'nın katmanlarını ve gece-gündüzün neden oluştuğunu artık açıklayabiliyorsun.",
    sorular: [
      { soru: "Üzerinde yaşadığımız en ince katman hangisidir?", secenekler: ["Manto", "Yer kabuğu", "İç çekirdek"], dogru: 1, konu: "Yer kabuğu", adim: 3, sahne: 0 },
      { soru: "Dünya'nın en kalın katmanı hangisidir?", secenekler: ["Manto", "Yer kabuğu", "Dış çekirdek"], dogru: 0, konu: "Manto", adim: 3, sahne: 1 },
      { soru: "Dış çekirdek hangi hâldedir?", secenekler: ["Katı", "Gaz", "Sıvı"], dogru: 2, konu: "Dış çekirdek", adim: 3, sahne: 2 }
    ],
    yaz: "Dünya'nın en ince katmanı …………, en kalın katmanı ise …………"
  },

  tekrar: [
    { soru: "Volkandan çıkan lav hangi katmandan gelir?", secenekler: ["Manto", "Yer kabuğu", "İç çekirdek"], dogru: 0 },
    { soru: "Dünya kendi etrafındaki bir turunu ne kadar sürede tamamlar?", secenekler: ["12 saat", "24 saat (1 gün)", "1 yıl"], dogru: 1 },
    { soru: "Sıvı hâldeki sıcak metal katman hangisidir?", secenekler: ["Yer kabuğu", "Dış çekirdek", "İç çekirdek"], dogru: 1 }
  ],

  ogretmen: {
    kazanim: {
      kod: "FB.4.1.1 / FB.4.1.2",
      metin: "Yer kabuğunun yapısını ve Dünya'nın dönme hareketini modelleyerek açıklayabilme",
      unite: "4. sınıf, 1. ünite: Yer Kabuğu ve Dünyamızın Hareketleri",
      kaynak: "https://tymm.meb.gov.tr/",
      not: "Türkiye Yüzyılı Maarif Modeli öğretim programı. Öğrenciler tahmin, 3B model inceleme, kanıta dayalı açıklama ve günlük yaşam transferi adımlarını tamamlar."
    },
    sureler: ["1 dk", "1 dk", "4 dk", "2 dk", "2 dk", "2 dk"],
    ogretmenNotu: [
      "Şeftali veya haşlanmış yumurta örneğiyle öğrencilerin ön bilgilerini yoklayın.",
      "Tahminleri tahtaya yazın, doğru cevabı henüz açıklamayın.",
      "3B Dünya sekmesinde kaydırıcıyı açtırıp katman kalınlıklarını karşılaştırın.",
      "Lavın kaynağının manto olduğunu sesli anlatımla pekiştirin.",
      "Yanlış seçeneklerde öğrencinin açıklama sahnesine dönüp kanıt bulmasını isteyin.",
      "Çıkış cümlesini deftere yazdırıp iki üç öğrenciye okutun."
    ],
    yanilgilar: [
      ["Dünya'nın içi tamamen sıvı lavdır.", "İç çekirdeğin yüksek basınç altında katı, dış çekirdeğin sıvı olduğunu ayırt ettirin."],
      ["Gece ve gündüz Güneş'in dönmesiyle oluşur.", "Gece-Gündüz sekmesindeki simülasyonda yalnızca Dünya'nın döndüğünü gözlemletin."]
    ],
    sorular: ["Yer kabuğu bir şeftalinin kabuğuna benzetilirse en kalın kısım hangisi olur?", "Türkiye'de gündüzken Dünya'nın öbür yüzünde neden gece vardır?"],
    malzeme: "Haşlanmış yumurta veya şeftali, el feneri ve küçük bir küre/top.",
    guvenlik: "Meyve veya yumurtayı kesme işlemini yalnızca öğretmen yapmalıdır."
  }
};
