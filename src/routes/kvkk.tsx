import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/LegalPage";
import { legalHead } from "@/lib/legal-head";

export const Route = createFileRoute("/kvkk")({
  head: () => legalHead("KVKK Aydınlatma Metni", "AstroŞifre hesapları, doğum bilgileri ve özel görüşmeler hakkında kişisel veri bilgilendirme taslağı.", "/kvkk"),
  component: KvkkPage,
});

function KvkkPage() {
  return <LegalPage title="KVKK Aydınlatma Metni" intro="Kişisel bilgilerinizin hangi işlemler için kullanıldığını ve taleplerinizi nasıl iletebileceğinizi açıklıyoruz.">
    <LegalSection title="1. Veri sorumlusu hakkında">
      <p>Veri sorumlusu: [Adınız Soyadınız]. Bu bir yer tutucudur; resmi kimlik henüz doğrulanmamıştır. AstroŞifre bir marka adıdır; tek başına resmi veri sorumlusu kimliği yerine geçmez. Veri sorumlusunun resmi kimliği ve başvuru adresi doğrulandıktan sonra bu bölüm tamamlanacaktır. İletişim kanalı: astrosifre@gmail.com.</p>
    </LegalSection>
    <LegalSection title="2. İşlenen bilgi kategorileri">
      <p>Hesap açarken e-posta ve giriş bilgileri; profil oluştururken verdiğiniz ad, doğum tarihi, varsa doğum saati, doğum yeri, koordinatlar ve saat dilimi kullanılır. Davet edilen e-posta, tek kullanımlık davet kodunun özeti, davet/kullanım tarihleri, arkadaş davet isteği, üyelik durumu ve erişim tarihleri kaydedilir. Yeni partner kayıtlarında ad istenmez; Partner 1/2 etiketi kullanılır. Bilgilendirme okuma ve ekleme yetkisi beyanının tarih/sürümü kaydedilir.</p>
      <p>Sinastri için eklediğiniz partner doğum bilgileri ve Danışma Hattı’ndaki mesajlar hesapla ilişkili olarak saklanır. Kullanılan özelliklere göre kaydedilmiş haritalar, rapor talepleri ve referans kayıtları da işlenebilir. Şehir arama metni ve teknik ziyaret bilgileri için Gizlilik Politikası’na bakınız.</p>
    </LegalSection>
    <LegalSection title="3. Amaçlar ve toplama yöntemleri">
      <p>Bilgiler, doldurduğunuz formlar, hesap işlemleri ve gönderdiğiniz mesajlarla elektronik ortamda alınır. Hesabı doğrulamak, kişisel harita ve sinastri hesaplamak, kişisel davetleri değerlendirmek, danışan erişimini yönetmek ve özel görüşmeleri yürütmek için kullanılır. Teknik bilgiler site performansını ve hataları incelemeye yardımcı olur.</p>
      <p>Her işlem için uygulanacak hukuki işleme şartları yayın öncesi değerlendirmede kesinleştirilecektir. Aydınlatma metnini okuma beyanı, açık rıza alınması gereken işlemler için rıza oluşturmaz. Partneri bilgilendirdiğini ve yetkili olduğunu belirten danışan beyanı da partnerin açık rızası yerine geçmez. Her amaç için gerekiyorsa alınacak ayrı, özgür iradeye dayalı açık rıza ve geri çekme mekanizması henüz hukuki değerlendirme bekliyor.</p>
    </LegalSection>
    <LegalSection title="4. Erişim ve hizmet sağlayıcılar">
      <p>Hesap bilgileri, üyelikler ve görüşmeler Lovable Cloud üzerinde saklanır. Özel görüşmelere ilgili hesap ve yetkili AstroŞifre Ekibi erişir; diğer danışanların erişimine açılmaz. Hizmetin sunulmasında barındırma, kimlik doğrulama, şehir arama ve ziyaret ölçümü hizmetlerinden yararlanılır.</p>
      <p>Bu nedenle “veriler hiçbir üçüncü tarafa aktarılmaz” taahhüdü verilmez. Hizmet sağlayıcıların konumları, alıcı grupları ve varsa yurt dışı aktarımlarının hukuki şartları yayından önce doğrulanmalıdır.</p>
    </LegalSection>
    <LegalSection title="5. Saklama ve silme">
      <p>Üyelik süresinin bitmesi kayıtları otomatik silmez; özel erişimi kapatır. Hesap, mesaj ve harita kayıtları için kesin saklama süreleri ve silme süreci henüz belirlenmemiştir. Hesap/veri/partner verisi silme taleplerini Hesap ve veri talepleri bölümünden iletebilir ve yanıtı takip edebilirsiniz. Talep durumu ve yanıtı kaydedilir; talep oluşturmak veya yanıtlamak kendiliğinden silme değildir. Hesabınıza erişemiyorsanız iletişim adresine yazabilirsiniz; işlem öncesinde hesap sahipliğinizin doğrulanması istenebilir.</p>
    </LegalSection>
    <LegalSection title="6. Haklarınız ve başvuru">
      <p>Kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi isteme, işleme amacını ve aktarılan tarafları öğrenme, yanlış veya eksik bilgilerin düzeltilmesini, gerekli şartlarda silinmesini veya yok edilmesini talep etme haklarınız vardır. Otomatik analizlerin aleyhinize sonuç doğurmasına itiraz edebilir ve hukuka aykırı işleme nedeniyle oluşan zararın giderilmesini talep edebilirsiniz.</p>
      <p>Talebinizi astrosifre@gmail.com adresine, hesabınızın e-postasını ve talebinizi belirterek iletin. Kanunen gerekli başvuru usulü ve kimlik doğrulaması ayrıca değerlendirilir. Gereksiz kimlik belgesi veya hassas bilgi göndermeyin.</p>
    </LegalSection>
  </LegalPage>;
}