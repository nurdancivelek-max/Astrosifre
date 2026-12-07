import {describe,it,expect} from 'vitest';
import {ASPECTS} from '@/lib/astro';
import {synastrySummary} from '@/lib/synastry-summary';
import type {CrossAspect} from '@/lib/synastry';
const aspect=(type:string,weight:number,a:CrossAspect['a']='Venus',b:CrossAspect['b']='Mars'):CrossAspect=>({a,b,aName:a,bName:b,type:ASPECTS.find(t=>t.name===type)!,orb:1,weight});
describe('sinastri genel özeti',()=>{
 it('açı yokken uyum puanı uydurmaz',()=>expect(synastrySummary([])).toBeNull());
 it('mevcut açı puanlamasını kullanır',()=>expect(synastrySummary([aspect('Üçgen',10)])?.score).toBe(70));
 it('en güçlü destek ve zorlanmayı ayrı seçer',()=>{const strong=aspect('Kare',8),weak=aspect('Kare',1),support=aspect('Üçgen',4);const s=synastrySummary([weak,support,strong]);expect(s?.challenge?.aspect).toBe(strong);expect(s?.support?.aspect).toBe(support);expect(s?.focus).toBe(strong);});
 it('Merkür zorlanmasında iletişim önerir',()=>expect(synastrySummary([aspect('Kare',5,'Mercury','Saturn')])?.advice).toContain('ne demek istediğini sorun'));
 it('Ay zorlanmasında duygusal ihtiyaç önerir',()=>expect(synastrySummary([aspect('Karşıt',5,'Moon','Moon')])?.advice).toContain('Yakınlık ve yalnız kalma'));
 it('Satürn kavuşumunu otomatik rahat uyum saymaz',()=>expect(synastrySummary([aspect('Kavuşum',5,'Saturn','Venus')])?.challenge?.aspect.type.name).toBe('Kavuşum'));
});
