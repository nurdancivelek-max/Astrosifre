import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/LegalPage";
import { legalHead } from "@/lib/legal-head";

export const Route = createFileRoute("/kullanim-kosullari")({
  head: () => legalHead("Kullanım Koşulları", "AstroŞifre ücretsiz ön kayıt, danışan erişimi ve astrolojik yorumların sınırları hakkında kullanım koşulları taslağı.", "/kullanim-kosullari"),
  component: TermsPage,
});

function TermsPage() {
  return <LegalPage title="Kullanım Koşulları" intro="Özel davetli AstroŞifre Danışan Alanı’nın kullanım çerçevesi.">
    <LegalSection title="1. Astrolojik yorumların sınırları">
      <p>AstroŞifre’deki hesaplamalar ve yorumlar astrolojik sembolizm, eğlence ve kişisel keşif amaçlıdır. Bilimsel olarak doğrulanmış gelecek öngörüsü, kesin sonuç veya ilişki başarısı garantisi sunmaz. Otomatik yorumlar birebir insan değerlendirmesi anlamına gelmez.</p>
      <p>İçerikler tıbbi, psikolojik, hukuki veya finansal tavsiye yerine geçmez. Önemli kararlar için ilgili alandaki yetkin uzmana başvurun. Doğum saati bilinmiyorsa veya bilgiler hatalıysa hesaplama belirsizliği artar.</p>
    </LegalSection>
    <LegalSection title="2. Hesap ve ücretsiz ön kayıt">
      <p>AstroŞifre özel danışanlara sunulan dijital keşif alanıdır; herkese açık kişisel analiz girişi bulunmaz. Yeni hesap yalnızca kendi e-posta adresinize tanımlanmış tek kullanımlık ve 14 gün geçerli davet koduyla açılır. Davet, ön kayıttır; araç erişimi ayrıca AstroŞifre onayı gerektirir. Arkadaş davetleri de yönetici onayıyla kişiye özel oluşturulur; ortak paylaşım kodu yoktur. Şu anda ücretli üyelik satışı ve ödeme toplama kapalıdır; yalnızca ücretsiz ön kayıt alınır. Ön kayıt, ödeme yükümlülüğü, ücretli üyelik veya tam danışan erişimi başlatmaz.</p>
      <p>Özel danışanlara AstroŞifre Ekibi tarafından bir yıllık hediye erişim tanımlanabilir. E-posta doğrulaması tek başına VIP erişimi sağlamaz. Ön kayıt otomatik ücretli üyeliğe dönüştürülmez; otomatik ücretlendirme yoktur.</p>
    </LegalSection>
    <LegalSection title="3. AstroŞifre Danışan Alanı’nın kullanımı">
      <p>AstroŞifre Danışan Alanı kişisel kullanım içindir. Kendi sabit doğum haritanız ve günlük transitleriniz ile sinastri için en fazla iki partner kaydı kullanılır. Kaydedilen doğum bilgilerinin düzeltilmesi için AstroŞifre Ekibi’ne başvurabilirsiniz.</p>
      <p>Horary ve kompozit çalışma masası danışanlara açık değildir; yetkili AstroŞifre Ekibi’nin özel alanıdır. Hediye veya VIP süresi sona erdiğinde özel özelliklere erişim kapanır; bu durum kayıtlarınızı kendiliğinden silmez.</p>
    </LegalSection>
    <LegalSection title="4. Hesap güvenliği ve üçüncü kişilerin bilgileri">
      <p>Giriş bilgilerinizi paylaşmayın ve başkasının hesabına erişmeye çalışmayın. Partner bilgilendirme taslağını ilgili kişiye ulaştırın ve yalnızca bilgileri ekleme yetkiniz varsa ekleyin. Yeni kayıtlarda partnerin gerçek adı istenmez. Okuma ve yetki beyanları partnerin açık rızası değildir. Yetki yoksa veri eklemeyin; yetkiniz sona ererse Hesap ve veri talepleri bölümünden partner verisini silme talebi iletin. Başka kullanıcıların verilerini toplama, yetkisiz erişim veya hizmeti kötüye kullanma girişimleri yasaktır.</p>
    </LegalSection>
    <LegalSection title="5. Danışma Hattı ve raporlar">
      <p>Danışma Hattı, danışan ile AstroŞifre Ekibi arasındaki özel, eşzamanlı olmayan yazışma alanıdır. Acil yardım kanalı değildir; anında yanıt veya belirli sürede dönüş garantisi verilmez. Tehdit, taciz ve hukuka aykırı içerik paylaşmayın.</p>
      <p>Raporda görünen analiz kod adları yorum tarzlarını ifade eder; belirli bir kişinin raporu okuduğunu veya onayladığını göstermez. Rapor e-postası gönderimi tamamlanmadan otomatik teslimat garantisi verilmez.</p>
    </LegalSection>
    <LegalSection title="6. İçerikler, hizmet değişiklikleri ve haklar">
      <p>AstroŞifre içeriklerini kişisel kullanım amacıyla inceleyebilirsiniz; izinsiz ticari yeniden yayın ve başkalarının özel raporlarını paylaşma uygun değildir. Bakım veya teknik sorunlar nedeniyle hizmet kesintiye uğrayabilir. Değişiklikler bu sayfada açıklanır.</p>
      <p>Bu koşullar mevzuattan doğan haklarınızı ortadan kaldırmaz. Kişisel verilerinizin kullanımı KVKK Aydınlatma Metni ve Gizlilik Politikası’nda açıklanır.</p>
    </LegalSection>
  </LegalPage>;
}