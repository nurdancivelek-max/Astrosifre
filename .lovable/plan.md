# Şifresiz giriş ve açık sayfalar

## Yapılacaklar
- Giriş ve Kulüp başvurusundaki şifre alanlarını kaldır; e-posta adresine tek kullanımlık giriş bağlantısı gönder.
- Yeni hesapları bekleyen üyelik olarak oluştur; kayıtlı danışan alanı ve mesajlaşma için yönetici onayını koru.
- Günlük harita ve sinastri sayfalarını giriş yapmadan kullanılabilir hale getir; ziyaretçi hesaplamalarını yalnız tarayıcıda yap, kaydetme veya sunucuya gönderme.
- Danışma Hattı ile Hesap sayfalarının tanıtımı herkese açık olsun; kayıtlı haritalar, mesajlar ve veri talepleri yalnız hesap sahibine görünsün.
- Yalnız AstroŞifre Masası ve alt sayfaları oturum ve yönetici yetkisiyle korunmaya devam etsin.
- Masaüstü ve telefonda girişsiz sayfaları, yerel hesaplamaları ve özel veri korumasını test et; yayınlama yapma.

## Teknik yaklaşım
- Mevcut Supabase e-posta bağlantısı oturumunu kullan; parola altyapısını silme, yalnız kullanıcı ekranından kaldır.
- Danışan sayfalarını genel rota alanına taşı; mevcut hesaplama motorlarını değiştirmeden yerel ziyaretçi görünümü ekle.
- Mevcut üye sorgularını ve yetkili sunucu işlevlerini koru; oturum yokken bunları çağırma.
- Şifresiz başvuru ve yerel hesaplama kuralları için testleri güncelle.
