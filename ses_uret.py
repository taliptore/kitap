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
