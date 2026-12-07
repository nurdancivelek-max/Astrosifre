import { compatibilityScore, crossText, type CrossAspect } from './synastry';

export function synastrySummary(aspects: CrossAspect[]) {
  if (!aspects.length) return null;
  const score = compatibilityScore(aspects);
  const strongest = [...aspects].sort((a,b)=>b.weight-a.weight);
  const challenge = strongest.find(a=>a.type.name==='Kare'||a.type.name==='Karşıt'||(a.type.name==='Kavuşum'&&(a.a==='Saturn'||a.b==='Saturn')));
  const support = strongest.find(a=>a.type.name==='Üçgen'||a.type.name==='Altmışlık');
  const focus = challenge ?? support ?? strongest[0];
  const advice = focus.a==='Mercury'||focus.b==='Mercury'
    ? 'Bir konuda anlaşamadığınızda yanıt vermeden önce birbirinizin ne demek istediğini sorun.'
    : focus.a==='Moon'||focus.b==='Moon'
    ? 'Yakınlık ve yalnız kalma ihtiyacınızı açıkça söyleyin; aynı anda aynı şeyi hissetmek zorunda değilsiniz.'
    : focus.a==='Saturn'||focus.b==='Saturn'
    ? 'Sorumlulukları konuşurken sevgiyi ve takdiri de görünür kılın.'
    : focus.a==='Venus'||focus.b==='Venus'||focus.a==='Mars'||focus.b==='Mars'
    ? 'Yakınlaşırken birbirinizin temposunu ve sınırlarını gözetin.'
    : 'Birlikte iyi gelen alışkanlıklara yer açın ve farklı beklentilerinizi açıkça konuşun.';
  return {
    score,
    label: score>=65?'Destekleyici açılar öne çıkıyor':score<=35?'Farklı ihtiyaçlara daha çok özen gerekiyor':'Destek ve zorlanma bir arada',
    support: support ? {aspect:support, text:crossText(support)} : null,
    challenge: challenge ? {aspect:challenge, text:crossText(challenge)} : null,
    focus, advice,
  };
}
