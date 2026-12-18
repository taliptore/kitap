import asyncio
import os
import edge_tts

SAHNELER = {
    "elektrik-1": "Pil, devreye elektrik enerjisi sağlar. İki ucu vardır: artı ve eksi.",
    "elektrik-2": "Tek kablo varken yol yarım kalır. Yarım yolda akım geçmez, lamba yanmaz.",
    "elektrik-3": "İkinci kablo takılınca yol tamamlanır. Akım ampulden geçer ve pile geri döner.",
    "elektrik-4": "Akım ampulde bitmez, devrenin her yerinde aynı anda dolaşır. Ampul, elektrik enerjisini ışığa ve ısıya dönüştürür.",
    "elektrik-5": "Anahtar bu yolu açıp kapatır. Anahtar açıkken yol kesilir ve akım her yerde birden durur.",
    "dunya-1": "En dışta üzerinde yaşadığımız çok ince Yer Kabuğu bulunur. Karalar ve okyanus tabanları buradadır.",
    "dunya-2": "Yer kabuğunun altında en kalın katman olan Manto yer alır. Yanardağlardan çıkan lav buradan gelir.",
    "dunya-3": "Daha derinde erimiş demir ve nikelden oluşan sıvı Dış Çekirdek bulunur.",
    "dunya-4": "En merkezde ise çok sıcak ama muazzam basınç nedeniyle katı hâldeki İç Çekirdek yer alır.",
    "miknatis-1": "Her mıknatısın iki kutbu vardır: Kuzey ve Güney. Çekim gücü en çok bu iki uçta yoğundur.",
    "miknatis-2": "Zıt kutuplar birbirini çeker. Aynı kutuplar ise birbirini iter.",
    "miknatis-3": "Mıknatıs her metali çekmez! Yalnızca demir, nikel ve kobalt içeren maddeleri çeker; bakır, alüminyum, tahta ve plastiği çekmez.",
    "miknatis-4": "Bir mıknatısı ortadan ikiye kırsan bile tek kutuplu parça oluşmaz; her yeni parça yine hem kuzey hem güney kutuplu küçük bir mıknatıs olur.",
    "miknatis-5": "Günlük hayatta pusulada, hoparlörde ve hızlı trenlerde mıknatıs kullanılır. Ancak güçlü mıknatıslar telefonlara ve banka kartlarına zarar verebilir.",
    "gunes-1": "Güneş ısı ve ışık kaynağımız olan dev bir yıldızdır. Çapı Dünya'nın çapının yaklaşık yüz dokuz katıdır.",
    "gunes-2": "Dünya kendi etrafında yirmi dört saatte, Güneş'in etrafında ise üç yüz altmış beş gün altı saatte dolanır.",
    "gunes-3": "Ay Dünya'nın doğal uydusudur. Kendi ışığı yoktur; Güneş'ten aldığı ışığı yansıttığı için Yeni Ay, İlk Dördün, Dolunay ve Son Dördün evreleri oluşur.",
    "gunes-4": "Güneş Tutulması'nda Ay, Güneş ile Dünya arasına girer. Ay çok küçük olmasına rağmen bize çok yakın olduğu için Güneş'i kapatabilir.",
    "gunes-5": "Ay Tutulması'nda ise Dünya, Güneş ile Ay arasına girer. Dünya'nın gölgesi Dolunay evresindeki Ay'ın üzerine düşer ve Ay kızıl bir renk alır.",
}


async def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    ses_dir = os.path.join(base_dir, "ses")
    os.makedirs(ses_dir, exist_ok=True)
    for ad, metin in SAHNELER.items():
        yol = os.path.join(ses_dir, f"{ad}.mp3")
        comm = edge_tts.Communicate(metin, voice="tr-TR-EmelNeural", rate="-5%")
        await comm.save(yol)
        print(f"OK: ses/{ad}.mp3", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
