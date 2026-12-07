import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
    <Link to="/" className="text-sm text-primary underline underline-offset-4">← Ana sayfa</Link>
    <header className="mb-8 mt-8 border-b border-border pb-8">
      <p className="text-xs uppercase tracking-widest text-primary">AstroŞifre · Bilgilendirme</p>
      <h1 className="mt-3 break-words font-display text-3xl font-semibold sm:text-4xl">{title}</h1>
      <p className="mt-4 leading-7 text-muted-foreground">{intro}</p>
      <p className="mt-4 text-xs text-muted-foreground">Taslak tarihi: 7 Aralık 2026</p>
    </header>
    <aside aria-label="Taslak bilgilendirmesi" className="mb-8 rounded-xl border border-primary/30 bg-primary/5 p-5 text-sm leading-6">
      <strong>Yayın öncesi taslak.</strong> Resmi veri sorumlusu kimliği, adresi, saklama süreleri ve veri aktarım şartları henüz kesinleştirilmemiştir. Bu metinler hukuki uygunluk garantisi değildir; yayından önce yetkin bir hukuk uzmanıyla değerlendirilmelidir.
    </aside>
    <div className="space-y-8 text-sm leading-7 sm:text-base">{children}</div>
    <section className="mt-10 rounded-xl border border-border bg-card p-5">
      <h2 className="font-display text-lg font-semibold">İletişim ve veri talepleri</h2>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">Hesabınız veya kişisel bilgileriniz hakkında AstroŞifre Ekibi’ne yazabilirsiniz. Şifrenizi göndermeyin.</p>
      <a href="mailto:astrosifre@gmail.com" className="mt-3 inline-block break-all text-sm text-primary underline underline-offset-4">astrosifre@gmail.com</a>
    </section>
  </article>;
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return <section><h2 className="mb-3 font-display text-xl font-semibold">{title}</h2><div className="space-y-3 text-muted-foreground">{children}</div></section>;
}