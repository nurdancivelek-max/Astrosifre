export const WHATSAPP_INVITE_REQUEST = `https://wa.me/905331434949?text=${encodeURIComponent('Merhaba, AstroŞifre Kulübü için kişisel davet istemek istiyorum.')}`;

export function personalInvitationMessage(email: string, code: string) {
  return `AstroŞifre Kulübü kişisel davetiniz\n\nDavet edilen e-posta: ${email}\nDavet kodunuz: ${code}\n\nhttps://astrosifre.lovable.app/auth adresinde “Davet kodum var” seçeneğini açın. Bu e-posta ve kodla hesabınızı oluşturun, ardından e-postanızı doğrulayın. Kod 14 gün geçerlidir ve tek kullanımlıktır; farklı e-postayla kullanılamaz. Araç erişimi AstroŞifre onayıyla açılır. Lütfen yalnızca davet edilen kişiyle paylaşın.`;
}