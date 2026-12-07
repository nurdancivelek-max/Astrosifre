import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/LegalPage";
import { legalHead } from "@/lib/legal-head";

export const Route = createFileRoute("/gizlilik")({
  head: () => legalHead("Gizlilik Politikası", "AstroŞifre’de kişisel bilgiler, oturum saklama, hizmet sağlayıcılar ve çerezsiz ziyaret ölçümü hakkında bilgi.", "/gizlilik"),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <LegalPage title="Gizlilik Politikası" intro="Hesap bilgileriniz, tarayıcıda tutulan oturum verileri ve siteyi çalıştırmak için kullanılan hizmetler hakkında açık bilgi.">
    <p>Site / kulüp adı: AstroŞifre. İletişim: astrosifre@gmail.com. Veri sorumlusunun resmi kimliği ve başvuru adresi henüz belirlenmemiştir.</p>
    <LegalSection title="1. Hesap ve AstroŞifre Kulübü bilgileri">
      <p>Herkese açık mini analiz kaldırılmıştır. Kişisel hesaplamalar özel davet ve AstroŞifre onayıyla erişilir. Herkese açık kayıt ve ön kayıt Google dahil kapalıdır. Davet kodu veya e-posta doğrulaması tek başına yeni hesap ya da araç erişimi sağlamaz. Mevcut hesapların erişimini yalnızca AstroŞifre yönetir.</p>
      <p>E-posta, profil, doğum ve partner bilgileri, üyelik kayıtları, mesajlar ve kullanılan özelliğe göre rapor talepleri Lovable Cloud üzerinde işlenir. Giriş ve hesap doğrulaması da bu hizmet üzerinden yürütülür. Google ile giriş yapmayı seçerseniz Google kimlik doğrulama sürecine katılır ve hesap bilgileri giriş hizmetiyle paylaşılır.</p>
      <p>Şifrenizi veya sağlık, finans, kimlik belgesi gibi gereksiz hassas bilgileri mesajlara yazmayın. Yeni partner kayıtlarında gerçek ad yerine Partner 1/2 etiketi kullanılır. Doğum tarihi, isteğe bağlı saat, şehir ve hesaplamanın gerektirdiği koordinat/saat dilimi alınır. Partner bilgilendirme taslağını okuma ve ekleme yetkisi beyanı ayrı alınır; sürüm ve tarih kaydedilir. Bu beyan partnerin açık rızasını tek başına kanıtlamaz. Gereken açık rıza süreçleri uzman değerlendirmesi bekliyor.</p>
    </LegalSection>
    <LegalSection title="2. Tarayıcıda saklanan bilgiler ve gerekli çerez">
      <p>Girişinizi sürdürebilmek için oturum bilgileri tarayıcınızın yerel depolamasında tutulur. Davet kodları bağlantıda veya tarayıcı yerel depolamasında tutulmaz; forma girilir. Kodun özeti, davet edilen e-posta adresi, oluşturan yönetici ve kullanım/sona erme tarihleri Lovable Cloud üzerinde saklanır. Kayıt doğrulama sürecinde kullanılan kod hesap hizmetine de gönderilir; kullanıldıktan sonra tekrar kullanılamaz. Eski referans kayıtları korunur ancak erişim veya ortak davet kodu sağlamaz.</p>
      <p>Barındırma sağlayıcımız kesinlikle gerekli bir çerez yerleştirir. Bu çerez, yüklediğiniz tüm sayfaların sitenin aynı sürümünden gelmesini sağlar. Sizin hakkınızda bilgi içermez ve en geç 7 gün içinde sona erer.</p>
      <p>Tarayıcınızın site verilerini temizleyebilirsiniz; bu işlem yeniden giriş yapmanızı gerektirebilir. Tarayıcı verilerini temizlemek, Lovable Cloud üzerindeki hesap ve harita kayıtlarınızı silmez.</p>
    </LegalSection>
    <LegalSection title="3. Çerezsiz ziyaret ölçümü">
      <p>Lovable ziyaret ölçümü çerez kullanmaz, ziyaretçinin cihazına veri kaydetmez, IP adreslerini saklamaz ve ziyaretçilerin kimliğini belirlemez. Ziyaret edilen sayfalar, ziyaretin geldiği kaynak, ülke, tarayıcı, işletim sistemi, cihaz türü, sayfada kalma süresi, yükleme hızı ve hatalar ölçülür.</p>
      <p>Tarayıcınız Global Privacy Control (GPC) sinyali göndermedikçe, tüm ziyaretçilerin düğme ve bağlantı tıklamalarını kaydederiz. Tüm ziyaretçiler için temel ziyaret istatistiklerini sayarız: ziyaret edilen sayfalar, sayfada geçirilen süre, sayfa hızı ve hatalar. Bu işlem çerez kullanmaz ve kimliğinizi belirlemez.</p>
      <p>Ayrıntılı veriler 90 gün, günlük özetler bir yıl saklanır. Lovable bu verileri bizim için toplar. <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer" className="text-primary underline underline-offset-4">Lovable’ın gizlilik politikası</a> bu verilerin nasıl işlendiğini açıklar. Uygulama hataları da sorunları incelemek amacıyla Lovable’a raporlanır.</p>
    </LegalSection>
    <LegalSection title="4. Diğer dış hizmetler">
      <p>Doğum yeri ararken yazdığınız şehir arama metni, sonuç ve koordinat bulmak için Open-Meteo şehir arama hizmetine gönderilir. Bu istek tarayıcınızdan doğrudan yapılır; sağlayıcı bağlantıya ait teknik bilgileri alabilir.</p>
      <p>Yazı tipleri Google Fonts üzerinden yüklenir; yükleme sırasında Google bağlantıya ait teknik bilgileri alabilir. Dış hizmetlerin kendi gizlilik koşulları geçerlidir.</p>
    </LegalSection>
    <LegalSection title="5. Saklama, güvenlik ve talepler">
      <p>Özel alan erişimleri hesap ve üyelik yetkileriyle sınırlandırılır; hiçbir internet hizmeti için mutlak güvenlik garantisi verilemez. Üyelik sona erdiğinde kayıtlar korunur, özel erişim kapanır. Hesap ve mesajlara ilişkin kesin saklama süreleri ve varsa yurt dışı aktarım şartları yayın öncesinde tamamlanacaktır.</p>
      <p>Hesap, veri ve partner verisi silme talepleri Hesap ve veri talepleri bölümünden iletilir; talep türü, açıklaması, durumu ve yönetici yanıtı kaydedilir. Talep oluşturmak veya yanıtlamak otomatik silme değildir. Hesabınıza erişemiyorsanız astrosifre@gmail.com adresine yazabilirsiniz. Hesap sahipliğinizin doğrulanması istenebilir. Bu politika hizmet ve veri işleme süreçleri değiştikçe güncellenir.</p>
    </LegalSection>
  </LegalPage>;
}