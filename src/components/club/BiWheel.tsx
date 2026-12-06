import { SIGN_GLYPHS, norm, type Chart } from "@/lib/astro";
export function BiWheel({ natal, transit, unknown=false }:{natal:Chart;transit:Chart;unknown?:boolean}) {
 const c=250,asc=unknown?0:natal.angles.asc;
 const pt=(lon:number,r:number)=>{const a=(180+lon-asc)*Math.PI/180;return [c+r*Math.cos(a),c-r*Math.sin(a)];};
 return <svg viewBox="0 0 500 500" className="mx-auto h-auto w-full max-w-[520px]" role="img" aria-label="Doğum haritası ve bugünün transitleri çift çember">
  <circle cx={c} cy={c} r={244} className="fill-background stroke-primary"/><circle cx={c} cy={c} r={194} className="fill-card stroke-primary/50"/><circle cx={c} cy={c} r={162} className="fill-background stroke-primary/40"/><circle cx={c} cy={c} r={104} className="fill-advice/50 stroke-border"/>
  {Array.from({length:12},(_,i)=>{const [x1,y1]=pt(i*30,162),[x2,y2]=pt(i*30,194),[x,y]=pt(i*30+15,179);return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-border"/><text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="fill-primary text-[19px]">{SIGN_GLYPHS[i]}</text></g>;})}
  {!unknown && natal.cusps.map((cu,i)=>{const[x1,y1]=pt(cu,104),[x2,y2]=pt(cu,160),[x,y]=pt(cu+norm(natal.cusps[(i+1)%12]-cu)/2,116);return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-border"/><text x={x} y={y} className="fill-muted-foreground text-[9px]" textAnchor="middle">{i+1}</text></g>;})}
  {[{chart:natal,r:141,kind:"Doğum",cls:"fill-foreground"},{chart:transit,r:216,kind:"Transit",cls:"fill-primary"}].map(({chart,r,kind,cls})=>chart.planets.map((p,i)=>{const[x,y]=pt(p.lon,r+(i%2)*9);return <text key={kind+p.key} x={x} y={y} className={`${cls} text-[19px]`} textAnchor="middle" dominantBaseline="central"><title>{kind} {p.name} · {p.lon.toFixed(2)}°</title>{p.glyph}</text>;}))}
  <text x={c} y={240} textAnchor="middle" className="fill-primary text-[14px]">AstroŞifre</text><text x={c} y={263} textAnchor="middle" className="fill-muted-foreground text-[10px]">Natal + Transit</text>
 </svg>;
}
