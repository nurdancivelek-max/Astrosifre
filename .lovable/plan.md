# Ücretli üyelikleri ücretsiz ön kayda dönüştürme

## Amaç
Vergi dairesi başvurusu henüz yapılmadığı için ücretli üyelik satışı yerine yalnızca ücretsiz ön kayıt alınacak. Ödeme alınmayacak, ön kayıt VIP erişimini açmayacak ve üyelik süresini başlatmayacak. Satış ancak sizin açık kararınızla yeniden açılacak.

## Yapılacaklar
1. Ana sayfa, danışan alanı ve kilitli analiz yönlendirmelerini “VIP ön kayıt” diline çevireceğiz. “Şimdilik yalnızca ücretsiz ön kayıt alıyoruz. Ödeme alınmaz; ön kayıt VIP erişimi başlatmaz.” açıklamasını görünür tutacağız. Vergi başvurunuzun ayrıntısını ziyaretçilere göstermeyeceğiz.
2. Paketleri ilgi tercihi olarak koruyacağız; fiyatları ve satış/indirim vurgularını şimdilik ekranlardan kaldıracağız. Daha önce kararlaştırılan 200 / 500 / 850 / 1.200 TL fiyatlarını ilerisi için koruyacağız. Düğmeler “Ücretsiz ön kayıt yap”, başvuru sonucu “Ön kaydınız alındı” olacak. Aktif üyeler için talep de ücretli uzatma değil, ön kayıt olacak.
3. E-posta doğrulamasından sonra seçilen paket tercihini mevcut başvuru akışıyla saklayacağız. Ön kayıt erişim açmayacak, aktif üyeliğin bitiş tarihini değiştirmeyecek. Mevcut bekleyen talepler ön kayıt olarak gösterilecek; otomatik ücretli onay verilmeyecek.
4. AstroŞifre Masası’nda talepleri “Ön kayıt” olarak göstereceğiz. “Ödeme teyitli · Onayla” düğmesini kaldıracağız ve ücretli paketlerin etkinleştirilmesini yalnızca ekranda değil, işlemin kendisinde de engelleyeceğiz. Ön kayıtlar daha sonra değerlendirilmek üzere tutulacak.
5. Mevcut aktif danışan erişimlerini ve özel danışana 1 yıl hediye verme seçeneğini koruyacağız. Bu değişiklik ücretsiz hesap açmayı, kişisel harita bilgilerini veya özel masanızı kapatmayacak.

## Teknik ayrıntılar
- İncelenen mevcut `request_vip` işlemi paket tercihini kaydediyor; aktif olmayan üyelerde başvuruyu beklemeye alıyor. `approve_vip` ise şu anda ücretli paketleri ve hediyeyi etkinleştirebiliyor.
- Ön kayıt için yeni tablo eklemek yerine mevcut başvuru alanları kullanılacak; bekleyen durumun kullanıcıya görünen adı değişecek.
- `approve_vip` ücretli paketleri reddedecek, yalnızca danışan hediyesi açık kalacak. Aynı kısıt uygulamanın onay işleminde de uygulanacak; doğrudan çağrılarla aşılmayacak.
- Ana sayfa, portal, ortak paket/kilit alanları ve yönetici onay ekranındaki açıklamalar birlikte güncellenecek.

## Kontrol ve teslim
- Ön kaydın VIP erişimi veya süre uzatımı sağlamadığını, ücretli etkinleştirmenin reddedildiğini ve hediye erişiminin korunduğunu test edeceğiz.
- Masaüstü ve mobilde ön kayıt metinlerini, başvuru sonucunu ve yönetici ekranını kontrol edeceğiz; derleme ve ilgili testleri tamamlayacağız.
- Yayın yapılmayacak. Değişiklikler önizlemede sizin incelemenize bırakılacak.
