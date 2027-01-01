// Yorum katmanı: oyuncunun öne çıkan yönleri ve transfer senaryosu. Bütün cümleler sayılardan kurallarla üretilir.
const MIN=450;
// ölçüt: [grup, güçlü cümle, zayıf cümle]
const TRAIT={
 gol90:['bitirici','sık gol atıyor','gol katkısı düşük'],non_penalty_xg:['bitirici','iyi pozisyonlara giriyor','net pozisyona az giriyor'],expected_goals:['bitirici','iyi pozisyonlara giriyor','net pozisyona az giriyor'],shots_on_target:['bitirici','kaleyi sık buluyor','kaleyi az buluyor'],shots:['bitirici','çok şut çekiyor','az şut çekiyor'],touches_opp_box:['ceza sahasında etkili','rakip ceza sahasında sık topla buluşuyor','ceza sahasına az giriyor'],
 chances_created:['yaratıcı','arkadaşlarına çok pozisyon hazırlıyor','az pozisyon hazırlıyor'],expected_assists:['yaratıcı','asiste yakın paslar atıyor','gole götüren pası az'],crosses_succeeeded:['yaratıcı','isabetli orta açıyor','isabetli ortası az'],
 dribbles_succeeded:['top taşıyan','adam eksiltiyor','adam eksiltmekte zorlanıyor'],drib:['top taşıyan','adam eksiltiyor','çalımlarda sık top kaybediyor','','az çalım deniyor, başarısı da düşük'],
 hava:['hava toplarına hakim','hava mücadelelerinde üstün','hava mücadelelerinin çoğunu kaybediyor','havaya az çıkıyor ama çıktığında kazanıyor','havaya az çıkıyor, çıktığında da geride kalıyor'],
 successful_passes:['oyun kuran','oyunun içinde, çok pas yapıyor','oyuna az katılıyor'],successful_passes_accuracy:['oyun kuran','topu kolay kaybetmiyor','pas hatası fazla'],long_balls_accurate:['oyun kuran','uzun pasla oyunu yönlendiriyor','uzun pasta etkisiz'],
 recoveries:['top kapan','çok top kazanıyor','az top kazanıyor'],interceptions:['top kapan','pas aralarını iyi okuyor','pas arasına az giriyor'],'matchstats.headers.tackles':['top kapan','ikili mücadelede top kazanıyor','az müdahale ediyor'],
 aerials_won:['hava toplarına hakim','hava toplarında üstün','hava toplarında etkisiz'],blocked_shots:['ceza sahasını koruyan','şutların önüne geçiyor','az şut engelliyor'],clearances:['ceza sahasını koruyan','tehlikeyi uzaklaştırıyor','az uzaklaştırma yapıyor'],
 save_percentage:['şut durduran','gelen şutların çoğunu kurtarıyor','kurtarış yüzdesi düşük'],goals_prevented:['şut durduran','beklenenden az gol yiyor','beklenenden çok gol yiyor'],keeper_high_claim:['alanına hakim','yan toplara çıkıyor','yan toplara az çıkıyor'],keeper_sweeper:['alanına hakim','savunma arkasını süpürüyor','kaleden az çıkıyor'],
 son3:['oyun kuran','topu rakip kaleye yaklaştıran pasları atıyor','son bölgeye az pas atıyor'],yerde:['ikili mücadelede güçlü','yerdeki mücadeleleri kazanıyor','yerdeki mücadelelerde geride kalıyor'],on3:['önde top kapan','hücum bölgesinde çok top kazanıyor','hücum bölgesinde az top kazanıyor'],yenen:['birebirde sağlam','birebirde kolay geçilmiyor','sık çalım yiyor']};
const LOC={tr:'Süper Lig’deki',47:'Premier League’deki',87:'La Liga’daki',55:'Serie A’daki',54:'Bundesliga’daki',53:'Ligue 1’deki',57:'Eredivisie’deki',61:'Liga Portugal’daki',40:'Belçika Pro Lig’deki',69:'İsviçre Süper Lig’deki',135:'Yunanistan Süper Ligi’ndeki',64:'İskoçya Premiership’teki',38:'Avusturya Bundesliga’daki',46:'Danimarka Süper Ligi’ndeki',59:'Norveç Eliteserien’deki',67:'İsveç Allsvenskan’daki',196:'Polonya Ekstraklasa’daki',122:'Çekya 1. Ligi’ndeki',252:'Hırvatistan 1. Ligi’ndeki',182:'Sırbistan Süper Ligi’ndeki',189:'Romanya 1. Ligi’ndeki',127:'İsrail Premier Ligi’ndeki',63:'Rusya Premier Ligi’ndeki',268:'Brezilya Série A’daki',536:'Suudi Pro Lig’deki'};
const CORE={gk:['save_percentage','goals_prevented'],cb:['hava','blocked_shots','recoveries','interceptions','matchstats.headers.tackles'],fb:['recoveries','interceptions','matchstats.headers.tackles','crosses_succeeeded','chances_created'],mid:['recoveries','interceptions','matchstats.headers.tackles','successful_passes','successful_passes_accuracy'],am:['gol90','non_penalty_xg','expected_goals','chances_created','expected_assists','drib'],st:['gol90','non_penalty_xg','expected_goals','shots','touches_opp_box']};
const PASS=['successful_passes','successful_passes_accuracy'],BALL=['recoveries','interceptions','matchstats.headers.tackles'];
const TSET={gk:['save_percentage','goals_prevented','keeper_high_claim','keeper_sweeper','successful_passes_accuracy','long_balls_accurate'],cb:['hava','blocked_shots','clearances',...BALL,...PASS,'long_balls_accurate','yerde','yenen','son3'],fb:[...BALL,'crosses_succeeeded','chances_created','expected_assists','drib',...PASS,'yerde','yenen','son3'],mid:[...BALL,...PASS,'long_balls_accurate','chances_created','drib','hava','yerde','yenen','son3','on3'],am:['gol90','non_penalty_xg','expected_goals','shots_on_target','shots','touches_opp_box','chances_created','expected_assists','drib','crosses_succeeeded','recoveries',...PASS,'son3','on3'],st:['gol90','non_penalty_xg','expected_goals','shots_on_target','shots','touches_opp_box','hava','chances_created','drib','recoveries','successful_passes','on3']};
const kind=pos=>({keeper_long:'gk',centerback:'cb',striker:'st',leftback:'fb',rightback:'fb',leftwinger:'am',rightwinger:'am',centerattackingmidfielder:'am'})[pos]||'mid';
// Geçmiş sezonda çalım denemesi kayıtlı değil, orada başarılı çalım sayısı kullanılır
const eskiK=(p,k)=>p.s!==NOW&&k==='drib'?'dribbles_succeeded':k;
// Deneme sayısının mevkidaşlar içindeki yeri: 0 en az, 1 en çok
const denMemo=globalThis.DEN=new Map();
function denPct(p,k){const f=q=>{const z=sayim(q,k);return z?z.n/z.dk:null},c=p.l+p.s+p.pos+k;if(!denMemo.has(c))denMemo.set(c,peers(p).map(f).filter(x=>x!=null));const V=denMemo.get(c),v=f(p);return v==null||V.length<8?null:V.filter(x=>x<v).length/(V.length-1)}
const trt=(t,i)=>TRAIT[t.k][t.h!=null&&t.h<=.25&&TRAIT[t.k][i+2]?i+2:i];
const traitName=k=>k==='gol90'?'Penaltısız gol':RM[k][0];
const pv=(p,k)=>k==='gol90'?(p.goals==null||!p.minutes90?null:(p.goals-(p.penaltyGoals||0))/p.minutes90*90):rv(p.r,k);
const solid=p=>!!p.r&&mins(p.r)>=MIN;
const peerMemo=globalThis.PEER=new Map();
function peers(p){const k=p.l+p.s+p.pos;if(!peerMemo.has(k)){const seen=new Set();peerMemo.set(k,pool(p.l,p.s).filter(q=>q.pos===p.pos&&solid(q)&&!seen.has(q.r.id)&&seen.add(q.r.id)))}return peerMemo.get(k)}
const pctMemo=globalThis.PCT=new Map();
function pctOf(p,k){const ps=peers(p),c=p.l+p.s+p.pos+k;if(!pctMemo.has(c))pctMemo.set(c,ps.map(q=>pv(q,k)).filter(x=>x!=null));const vs=pctMemo.get(c),v=pv(p,k);if(v==null||vs.length<8)return null;let up=vs.filter(x=>x>v+1e-9).length,lo=vs.filter(x=>x<v-1e-9).length;if(TERS[k])[up,lo]=[lo,up];return{k,v,rank:up+1,n:vs.length+(p.asil?1:0),pct:Math.max(0,Math.min(1,(lo+Math.max(0,vs.length-up-lo-1)/2)/(vs.length-1)))}}
// "%90’ından iyi": sayının okunuşuna göre ek
const BIR=['','’inden','’sinden','’ünden','’ünden','’inden','’sından','’sinden','’inden','’undan'],ON=['’ından','’undan','’sinden','’undan','’ından','’sinden','’ından','’inden','’inden','’ından'];
const pctTxt=x=>{const n=Math.round(x*100);return `%${n}${n===100?'’ünden':n%10?BIR[n%10]:ON[n/10]}`};
const rankTxt2=t=>t.rank===1?`mevkisinde ligin birincisi (${t.n} oyuncu)`:t.rank===t.n?`mevkisinde son sırada (${t.n} oyuncu)`:`mevkidaşlarının ${pctTxt(t.pct)} iyi (${t.n} oyuncu içinde ${t.rank}.)`;
// Aynı lig ve mevkide en az 450 dakika oynayanlar içindeki yeri. pct 1 = en iyi
// Sayısı takımın oyununa bağlı olanlarda isabet oranına da bakılır: az ama isabetli atan zayıf sayılmaz, çok ama isabetsiz atan güçlü sayılmaz
const ISAB={long_balls_accurate:'uzun',crosses_succeeeded:'ortai'};
function traits(p){if(!solid(p)||!POS[p.pos])return [];const ps=peers(p);if(ps.length<8)return [];return TSET[kind(p.pos)].map(k0=>{const k=eskiK(p,k0),r=pctOf(p,k);return r&&{...r,g:TRAIT[k][0],h:k==='hava'||k==='drib'?denPct(p,k):null,o:ISAB[k]?pctOf(p,ISAB[k])?.pct??null:null,mid:kind(p.pos)==='mid'}}).filter(Boolean)}
// Az çalım deneyen, oranı yüksek olsa da "adam eksiltiyor" sayılmaz
const strong=ts=>ts.filter(t=>t.pct>=.7&&!(t.o!=null&&t.o<.3)&&!(t.k==='drib'&&t.h!=null&&t.h<.4)).sort((a,b)=>b.pct-a.pct),// Önde çok top kazanan hücumcuya ayrıca "az top kazanıyor" denmez
 weak=ts=>ts.filter(t=>t.pct<=.3&&!(t.o!=null&&t.o>=.5)&&!(t.k==='on3'&&t.mid)&&!(t.k==='recoveries'&&ts.some(x=>x.k==='on3'&&x.pct>=.6))).sort((a,b)=>a.pct-b.pct);
const andList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' ve '+a.at(-1);
function style(ts){const g=[...new Set(strong(ts).filter(t=>t.h==null||t.h>.25).map(t=>t.g))].slice(0,2);return g}
// Oyun kuran orta saha: kesme işi asıl görevi değildir, bu alanlardaki düşük sayılar zayıflık diye yazılmaz. Defansif orta sahada yazılır
const KESME={interceptions:'pas arası',recoveries:'top kazanma','matchstats.headers.tackles':'müdahale',yerde:'ikili mücadele'};
function oyunKuran(p,ts){if(p.pos==='centerattackingmidfielder')return true;if(p.pos!=='centermidfielder')return false;const o=a=>{const v=ts.filter(t=>a.includes(t.k)).map(t=>t.pct);return v.length?v.reduce((x,y)=>x+y,0)/v.length:null},k=o(['chances_created','son3','successful_passes']),d=o(BALL);return k!=null&&d!=null&&k>=.6&&k-d>=.15}
const azYer=(p,ts)=>oyunKuran(p,ts)?weak(ts).filter(t=>KESME[t.k]):[],zayif=(p,ts)=>{const a=azYer(p,ts);return weak(ts).filter(t=>!a.includes(t))};
function azYerTxt(p,ts){const on=ts.find(x=>x.k==='on3');return azYer(p,ts).every(t=>t.k==='yerde')?'':p.pos==='centerattackingmidfielder'||on&&on.pct>=.5?'Önde oynadığı için bu işler daha çok arkasındaki orta sahaya kalıyor.':'Oyun kurmaya ağırlık verdiği için bu işler daha çok yanındaki orta sahaya kalıyor.'}
function verdictText(p,ts){const s=strong(ts),w=zayif(p,ts),ay0=azYer(p,ts),ay=ay0.filter(t=>t.k!=='yerde').slice(0,2),g=style(ts),r=p.role.toLocaleLowerCase('tr');if(!s.length&&!w.length&&!ay0.length)return `${p.name}, ${LEAGUES[p.l]} ${r} ortalamasına yakın, dengeli bir oyuncu. Belirgin bir üstünlüğü ya da açığı görünmüyor.`;return [s.length?`${p.name}, ${g.length?andList(g)+' ':''}bir ${r}. ${LOC[p.l]} mevkidaşlarına göre ${andList(s.slice(0,3).map(t=>trt(t,1)))}.`:`${p.name}, ${LOC[p.l]} mevkidaşlarının önüne geçtiği belirgin bir alan yok.`,w.length?`Buna karşılık ${andList(w.slice(0,2).map(t=>trt(t,2)))}.`:ay0.length?'':'Mevkidaşlarının belirgin gerisinde kaldığı bir alan yok.',ay.length?`${ilk(andList(ay.map(t=>KESME[t.k])))} oyununda az yer tutuyor.`:ay0.length?'İkili mücadeleler oyununun öne çıkan yanı değil.':''].filter(Boolean).join(' ')}

/* ---- Benzer oyuncular ---- */
// Her oyuncunun kendi ligindeki yüzdelikleri karşılaştırılır; aynı mevki, en az 450 dakika, en az 5 ortak ölçüt
const vecMemo=globalThis.VEC=new Map();
const vec=p=>{const c=p.uid+p.l+p.pos;if(!vecMemo.has(c))vecMemo.set(c,Object.fromEntries(traits(p).map(t=>[t.k,t.pct])));return vecMemo.get(c)};
function similar(p,ls,n=6,skip=()=>false){if(!solid(p))return [];const a=vec(p),ks=Object.keys(a);if(ks.length<5)return [];const out=[],seen=new Set([p.r.id]);for(const l of ls)for(const q of data(l,p.s)?peersOf(l,p.pos,p.s):[]){if(seen.has(q.r.id)||skip(q))continue;seen.add(q.r.id);const b=vec(q),c=ks.filter(k=>b[k]!=null);if(c.length<5||c.length<ks.length*.7)continue;const d=Math.sqrt(c.reduce((s,k)=>s+(a[k]-b[k])**2,0)/c.length);out.push({q,score:1-d,same:c.filter(k=>a[k]>=.65&&b[k]>=.65).sort((x,y)=>a[y]+b[y]-a[x]-b[x]).slice(0,3),diff:c.map(k=>[k,b[k]-a[k]]).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]))[0]})}return out.sort((x,y)=>y.score-x.score).slice(0,n)}
const peersOf=(l,pos,s=NOW)=>{const x=pool(l,s).find(q=>q.pos===pos);return x?peers(x):[]};

/* ---- Transfer senaryosu ---- */
// oyuncu ölçütü -> takım ölçütü
const NEED={gol90:['gf','gol'],non_penalty_xg:['xg','gol beklentisi'],shots:['sh','şut'],touches_opp_box:['box','rakip ceza sahasına girme'],chances_created:['big','pozisyon üretme'],crosses_succeeeded:['cro','orta'],recoveries:['rec','top kazanma'],interceptions:['int','pas arası'],'matchstats.headers.tackles':['tac','ikili mücadele'],hava:['aer','hava topu'],successful_passes:['pas','pas oyunu'],goals_prevented:['ga','yenen gol']};
const inLeague=(l,s,f)=>{const a=league,b=season;league=l;season=s;try{return f()}finally{league=a;season=b}};
const SHAPES={leftwinger:/^(4-2-3-1|4-3-3|4-1-4-1|4-4-2|4-4-1-1|3-4-3|3-4-2-1|5-4-1|4-5-1|4-2-4|5-2-3)$/,centerattackingmidfielder:/^(4-2-3-1|4-4-1-1|3-4-2-1|3-4-1-2|4-3-1-2|4-1-2-1-2|3-5-1-1|4-3-2-1|3-1-4-2)$/};SHAPES.rightwinger=SHAPES.leftwinger;
function transfer(p,l,tid,hs=NOW){return inLeague(l,hs,()=>{const t=team(tid),ts=traits(p),S=strong(ts),W=weak(ts),sq=kadrosu(l,hs,tid).filter(q=>q.key!==p.key&&fotId(q)!==fotId(p)),same=sq.filter(q=>q.pos===p.pos).sort((a,b)=>(b.minutes90||0)-(a.minutes90||0)),act=same.filter(q=>q.r&&(q.minutes90||0)>=180);
 const plus=[],minus=[],third=x=>x&&!x.m.neu?(x.rank<=x.total/3?1:x.rank>x.total*2/3?-1:0):0,ofTeam=k=>{const m=NEED[k]&&metric(NEED[k][0]);return m?stat(t,m):null};
 // mevcut oyunculara göre fark (dakika ağırlıklı ortalama)
 const core=CORE[kind(p.pos)],ct=ts.filter(x=>core.includes(x.k)),cm=ct.length>=2?ct.reduce((s,x)=>s+x.pct,0)/ct.length:null,front=['st','am'].includes(kind(p.pos)),good=[];
 if(cm>=.75)plus.push([5,`Mevkisinin asıl işlerinde (${andList(ct.sort((a,b)=>b.pct-a.pct).slice(0,3).map(x=>traitName(x.k).toLocaleLowerCase('tr').replace('xg','xG')))}) ${LOC[p.l]} en iyiler arasında.`]);else if(cm!=null&&cm<=.3)minus.push([4,`Mevkisinin asıl işlerinde ${LOC[p.l]} mevkidaşlarının gerisinde.`]);
 const mw=act.reduce((s,q)=>s+q.minutes90,0),base=k=>{const v=act.map(q=>[pv(q,k),q.minutes90]).filter(x=>x[0]!=null),w=v.reduce((s,x)=>s+x[1],0);return w?v.reduce((s,x)=>s+x[0]*x[1],0)/w:null};
 const pe=peersOf(l,p.pos,hs),vals=k=>pe.map(q=>pv(q,k)).filter(x=>x!=null),mean0=k=>{const v=vals(k);return v.length<5?null:v.reduce((s,x)=>s+x,0)/v.length},sd=k=>{const v=vals(k),m=v.reduce((s,x)=>s+x,0)/(v.length||1);return Math.sqrt(v.reduce((s,x)=>s+(x-m)**2,0)/(v.length||1))||1};
 const diff=TSET[kind(p.pos)].map(k=>eskiK(p,k)).map(k=>({k,a:pv(p,k),b:mw?base(k):mean0(k)})).filter(x=>x.a!=null&&x.b!=null).map(x=>({...x,z:(TERS[x.k]?-1:1)*(x.a-x.b)/sd(x.k)})),enough=mw>=900,better=diff.filter(x=>x.z>0).length;
 for(const x of S){const n=ofTeam(x.k),h=third(n);if(h<0)plus.push([3,`${t.name} ${NEED[x.k][1]} alanında ligde ${n.rank}. sırada. ${p.name} tam bu alanda mevkisinin ${x.rank}. ismi, eksiği kapatabilir.`]);else if(h>0)good.push(NEED[x.k][1])}
 if(good.length)plus.push([1,`${t.name} zaten ${andList(good.slice(0,3))} alan${good.length>1?'larında':'ında'} ligin iyilerinden, oyuncu bu gücü korur.`]);
 if(!same.length)plus.push([3,`Kadroda süre alan ${p.role.toLocaleLowerCase('tr')} yok, doğrudan ihtiyaç olan bir mevkiye gelir.`]);
 else if(enough&&diff.length>=4&&solid(p)&&better/diff.length>=.6)plus.push([2,`Bu mevkide oynayanların ortalamasını ${diff.length} ölçütün ${better} tanesinde geçiyor.`]);
 const ppda=metric('ppda')?stat(t,metric('ppda')):null,pos=metric('pos')?stat(t,metric('pos')):null,ball=ts.filter(x=>BALL.includes(x.k)),pass=ts.filter(x=>PASS.includes(x.k)),mean=a=>a.reduce((s,x)=>s+x.pct,0)/a.length;
 if(ppda?.rank&&ball.length&&p.pos!=='keeper_long'){const m=mean(ball);if(ppda.rank<=ppda.total/3&&m<=.35)minus.push([front?1:3,`${t.name} yoğun pres yapıyor (PPDA ${nf(ppda.v)}, ligde ${ppda.rank}.). Oyuncu top kazanmada mevkisinin gerisinde, pres düzenini zayıflatabilir.`]);else if(ppda.rank<=ppda.total/3&&m>=.65)plus.push([2,`${t.name} yoğun pres yapıyor (PPDA ${nf(ppda.v)}, ligde ${ppda.rank}.). Oyuncunun top kazanma sayıları bu oyuna uygun.`])}
 if(pos?.rank&&pass.length){const m=mean(pass);if(pos.rank<=pos.total/3&&m<=.35)minus.push([p.pos==='striker'?1:2,`${t.name} topa çok sahip oluyor (%${nf(pos.v,1)}). Oyuncunun pas katkısı mevkisine göre düşük, oyun akışını yavaşlatabilir.`]);else if(pos.rank<=pos.total/3&&m>=.7)plus.push([2,`${t.name} topa çok sahip oluyor (%${nf(pos.v,1)}). Oyuncunun pas sayıları bu oyuna uygun.`])}
 for(const x of W.slice(0,4)){const n=ofTeam(x.k),h=third(n);if(h<0)minus.push([3,`${t.name} ${NEED[x.k][1]} alanında zaten zorlanıyor (ligde ${n.rank}.). Oyuncu da burada zayıf, sorun büyür.`]);else if(x===W[0]&&!minus.length)minus.push([1,`Mevkisinde zayıf olduğu yön: ${trt(x,2)} (${x.n} oyuncu içinde ${x.rank}.).`])}
 if(enough&&diff.length>=4&&solid(p)&&better/diff.length<=.4)minus.push([cm>=.75?1:3,`Bu mevkide oynayanların ortalamasını ${diff.length} ölçütün yalnızca ${better} tanesinde geçiyor.`]);
 if(act.length>=2)minus.push([act.length>=3?2:1,`Mevkide kalabalık var: ${andList(act.slice(0,3).map(q=>`${q.name} (${nf(q.minutes90)} dk)`))}. Birinin süresi azalır.`]);
 const F=l==='tr'?LINEUP_DATA[hs]?.teams[tid]?.formations?.[0]:null,FN=l==='tr'?LINEUP_DATA[hs]?.teams[tid]?.matches.length:0;
 if(F&&F.count/FN>=.4){const g=SHAPES[p.pos];if(g&&!g.test(F.name))minus.push([3,`Takım en çok ${F.name} oynuyor (${FN} maçın ${F.count} tanesi). Bu dizilişte doğal bir ${p.role.toLocaleLowerCase('tr')} yeri yok.`]);else if(['leftback','rightback'].includes(p.pos)&&/^[35]-/.test(F.name))minus.push([1,`Takım en çok ${F.name} oynuyor. Oyuncunun bek değil, kanat beki olarak oynaması gerekir.`])}
 if(p.l!==l)minus.push([1,`Sayıları ${LEAGUES[p.l]} maçlarından geliyor. ${LEAGUES[l]} seviyesi ve temposu farklı olduğu için birebir taşınmaz.`]);
 if(!solid(p))minus.push([3,`Bu sezon yalnızca ${nf(p.minutes90)} dakika oynadı, sayılarına güvenmek zor.`]);
 const old=p.t&&p.l===l&&p.s===hs?p.t:null,share=p.t&&p.goals!=null&&p.t.goalsFor?p.goals/p.t.goalsFor:0;
 const loss=p.s!==hs||gecis(p)?'':share>=.2?`${p.t.name}, attığı ${p.t.goalsFor} golün ${p.goals} tanesini (%${nf(100*share,0)}) atan oyuncusunu kaybeder.`:p.assists>=4?`${p.t.name} ${p.assists} asist yapan oyuncusunu kaybeder.`:'';
 plus.sort((a,b)=>b[0]-a[0]);minus.sort((a,b)=>b[0]-a[0]);const sc=plus.slice(0,4).reduce((s,x)=>s+x[0],0)-minus.slice(0,4).reduce((s,x)=>s+x[0],0);
 const gain=diff.filter(x=>x.z>=.25).sort((a,b)=>b.z-a.z).slice(0,5),miss=diff.filter(x=>x.z<=-.25).sort((a,b)=>a.z-b.z).slice(0,4);
 const versus=act.slice(0,3).map(q=>{const c=TSET[kind(p.pos)].filter(k=>pv(p,k)!=null&&pv(q,k)!=null);return{q,n:c.length,w:c.filter(k=>TERS[k]?pv(p,k)<pv(q,k):pv(p,k)>pv(q,k)).length}});
 return{gain,miss,versus,basis:mw?'mevcut':'lig',t,ts,plus:plus.slice(0,5).map(x=>x[1]),minus:minus.slice(0,5).map(x=>x[1]),diff,act,loss,old,fit:!solid(p)?'Değerlendirmek için erken':sc>=3?'Uyumluluk: Yüksek':sc>=-1?'Uyumluluk: Orta':'Uyumluluk: Düşük',tone:!solid(p)?'':sc>=3?'good':sc>=-1?'':'bad'}})}

// 90 dakikalık farkı 10 tam maça çevirir
const low=k=>traitName(k).toLocaleLowerCase('tr').replace('xg','xG');
const sgn=(v,d)=>(v>0?'+':'−')+Math.abs(v).toLocaleString('tr-TR',{maximumFractionDigits:d});
const ten=x=>{const v=10*(x.a-x.b);return sgn(v,Math.abs(v)>=10?0:1)};
const isPct=k=>!!RM[k]?.[1],iyiAd=k=>TERS[k]?'daha az '+low(k):low(k);
function gainText(p,r){const g=r.gain.filter(x=>!isPct(x.k)),b=r.basis==='mevcut'?'mevkideki mevcut oyunculara':'ligdeki mevkidaşlarının ortalamasına';if(!r.gain.length)return `${p.name}, ${b} göre belirgin bir sayısal artış getirmiyor.`;return `En büyük kazanç: ${andList(r.gain.slice(0,2).map(x=>iyiAd(x.k)))}.${g.length?` Aynı tempoyu korursa 10 tam maçta yaklaşık ${andList(g.slice(0,2).map(x=>ten(x)+' '+low(x.k)))} demek.`:''}`}
function missText(p,r){const az0=r.miss.filter(x=>r.w&&r.w[x.k]<=.7),azt=az0.length?` ${ilk(andList(az0.map(x=>low(x.k))))} farkı ${r.t.name} için az önemli, oyunu buna dayanmıyor.`:'';r={...r,miss:r.miss.filter(x=>!az0.includes(x))};if(azt&&!r.miss.length)return azt.trim();const g=r.miss.filter(x=>!isPct(x.k));if(!r.miss.length)return `${r.basis==='mevcut'?'Mevcut oyuncuların':'Lig ortalamasının'} belirgin gerisinde kaldığı bir alan yok.`;return `En çok düşebilecek alan: ${andList(r.miss.slice(0,2).map(x=>TERS[x.k]?'birebir savunma':low(x.k)))}.${g.length?` 10 tam maçta yaklaşık ${andList(g.slice(0,2).map(x=>ten(x)+' '+low(x.k)))} demek, bunu takımdaki başka oyuncuların kapatması gerekir.`:''}${azt}`}

/* ---- İç saha ve deplasman yorumları ---- */
const chg=(h,a)=>h?100*(a-h)/h:null;
function teamHA(t){const h=sum(t,'home'),a=sum(t,'away');if(h.n<3||a.n<3)return '';const o=[],d=h.pts-a.pts,r=sc=>stat(t,scoped(sc)[0]);
 o.push(d>=.5?`${t.name} evinde belirgin biçimde daha güçlü: iç sahada maç başına ${nf(h.pts)}, deplasmanda ${nf(a.pts)} puan alıyor.`:d<=-.3?`${t.name} deplasmanda daha başarılı: maç başına ${nf(a.pts)} puan alıyor, iç sahada ${nf(h.pts)}.`:`${t.name} iki sahada da benzer: iç sahada maç başına ${nf(h.pts)}, deplasmanda ${nf(a.pts)} puan alıyor.`);
 o.push(`Puan ortalamasında iç sahada ${rankTxt(r('home'))}, deplasmanda ${rankTxt(r('away'))} sırada.`);
 const x=[['attığı gol',h.gfA,a.gfA],['şutu',h.shots,a.shots],['yediği gol',h.gaA,a.gaA],['rakibin şutu',h.shotsA,a.shotsA]].filter(q=>q[1]!=null&&q[2]!=null&&q[1]>0).map(q=>[q[0],chg(q[1],q[2])]).filter(q=>Math.abs(q[1])>=15).sort((p,q)=>Math.abs(q[1])-Math.abs(p[1])).slice(0,2);
 if(x.length)o.push(`Deplasmanda maç başına ${andList(x.map(q=>`${q[0]} %${Math.round(Math.abs(q[1]))} ${q[1]>0?'artıyor':'azalıyor'}`))}.`);return o.join(' ')}
function playerHA(p,L){const h=logSum(scOf(L,'home')),a=logSum(scOf(L,'away'));if(h.min<270||a.min<270)return `İç sahada ${h.min}, deplasmanda ${a.min} dakika oynadı. Güvenilir bir yorum için iki tarafta da en az 270 dakika gerekiyor.`;const o=[];
 if(p.gk)o.push(Math.abs(h.con-a.con)>=.3?`${h.con<a.con?'İç sahada':'Deplasmanda'} daha az gol yiyor: maç başına iç sahada ${nf(h.con)}, deplasmanda ${nf(a.con)}.`:`Yediği gol iki sahada da benzer: maç başına iç sahada ${nf(h.con)}, deplasmanda ${nf(a.con)}.`);
 else{const d=h.ga90-a.ga90;o.push(h.g+h.a+a.g+a.a===0?'Bu sezon ligde golü ya da asisti yok.':Math.abs(d)>=.15?`Gol katkısı ${d>0?'iç sahada':'deplasmanda'} daha yüksek: 90 dakikada iç sahada ${nf(h.ga90)}, deplasmanda ${nf(a.ga90)} gol ve asist.`:`Gol katkısı iki sahada da benzer: 90 dakikada iç sahada ${nf(h.ga90)}, deplasmanda ${nf(a.ga90)} gol ve asist.`)}
 if(h.rate&&a.rate)o.push(Math.abs(h.rate-a.rate)>=.15?`Maç puanı ${h.rate>a.rate?'iç sahada':'deplasmanda'} daha iyi: iç sahada ${nf(h.rate)}, deplasmanda ${nf(a.rate)}.`:`Maç puanı iki sahada da yakın: ${nf(h.rate)} ve ${nf(a.rate)}.`);return o.join(' ')}
