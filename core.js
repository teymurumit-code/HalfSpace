// Veri ve hesaplama katmanı. Ekrana hiçbir şey yazmaz. data/ klasöründeki dosyaların yapısı eski siteyle aynıdır.
const LEAGUES={tr:'Süper Lig',47:'Premier League',87:'La Liga',55:'Serie A',54:'Bundesliga',53:'Ligue 1',57:'Eredivisie',61:'Liga Portugal',40:'Belçika Pro Lig',69:'İsviçre Süper Lig',135:'Yunanistan Süper Ligi',64:'İskoçya Premiership',38:'Avusturya Bundesliga',46:'Danimarka Süper Ligi',59:'Norveç Eliteserien',67:'İsveç Allsvenskan',196:'Polonya Ekstraklasa',122:'Çekya 1. Ligi',252:'Hırvatistan 1. Ligi',182:'Sırbistan Süper Ligi',189:'Romanya 1. Ligi',127:'İsrail Premier Ligi',63:'Rusya Premier Ligi',268:'Brezilya Série A',536:'Suudi Pro Lig'};
const GRUP=[['Büyük ligler',['tr','47','87','55','54','53']],['Diğer Avrupa ligleri',['57','61','40','63','69','135','64','38','46','59','67','196','122','252','182','189','127']],['Dünyadan',['268','536']]];
const LIST=GRUP.flatMap(g=>g[1]).map(l=>[l,LEAGUES[l]]);
// Takvim yılıyla oynanan ligler ve oyuncu verisi 2025/26’dan başlayan ligler
const TAKVIM=['268','59','67'],KISA=['122','182','189','127'];
const NOW='2026/27';
const SEASONS=['2026/27','2025/26','2024/25','2023/24','2022/23'];
const sCode=s=>s.slice(2,4)+s.slice(5);
let league='tr',season=NOW;

// Büyük dosyalar yalnızca gerektiğinde yüklenir
const loading={};
const load=f=>loading[f]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='data/'+f+'.js';s.onload=ok;s.onerror=()=>{delete loading[f];no(Error(f+' yüklenemedi'))};document.head.append(s)});
const radarAll=()=>typeof PLAYER_RADAR_DATA==='undefined'?{}:PLAYER_RADAR_DATA;
const euroAll=()=>globalThis.EUROPE_DATA||{};
// Bu sezon: eu-<lig>.js + ist-<lig>.js (şut, korner, kart). Geçmiş: g-<lig>-<sezon>.js
const loadLeague=(l,s=NOW)=>s!==NOW?Promise.all([load(`g-${l}-${sCode(s)}`),load('mk-gecmis').catch(()=>{})]):Promise.all([detYukle(l),...l==='tr'?[]:[load('eu-'+l),load('mk-'+l).catch(()=>{}),!['47','87','55','54','53','57','61','40','135'].includes(l)?null:load('ist-'+l).catch(()=>{})]]);
const isTR=()=>league==='tr'&&season===NOW;
const fmAll=()=>typeof FM_SUPERLIG==='undefined'?[]:[...FM_SUPERLIG.players,...(FM_SUPERLIG.supplementalPlayers||[])];

const IK=['Shots','ShotsOnTarget','Corners','Yellow','Red'];
const putStats=(m,v)=>IK.forEach((k,i)=>{m['home'+k]=v[2*i];m['away'+k]=v[2*i+1]});
function euNow(l){const d=euroAll()[l]?.[NOW],z=globalThis.ISTAT?.[l];if(d&&z&&!d.ist){d.ist=1;for(const m of d.matches){const v=z[m.home+'|'+m.away];if(v)putStats(m,v)}}return d}
// Geçmiş sezon dosyaları sıkıştırılmış dizilerdir; ilk kullanımda açılır
function hist(l,s){const d=globalThis.GECMIS?.[l]?.[s];if(!d||d.matches)return d;const P=d.pre;d.matches=d.m.map(([date,h,a,hg,ag,aw,...v],i)=>{const m={id:i,date,home:P+h,away:P+a,homeGoals:hg,awayGoals:ag,awarded:!!aw};if(v.length)putStats(m,v);return m});d.ist=d.m.some(m=>m.length>6);d.teamStats=Object.fromEntries(Object.entries(d.ts).map(([t,x])=>[t,Object.fromEntries(Object.entries(x).map(([k,[value,secondary,matches]])=>[k,{value,secondary,matches}]))]));const R=[];d.players=d.p.map(([id,name,t,ps,app,min,g,a,pen,v,gk])=>{const key=P+t+'_'+id,position=ps?{primaryPosition:{key:ps}}:null,metrics={};d.pk.forEach((k,i)=>{const x=v[i];if(x!=null)metrics[k]={per90:x,statValue:x}});if(gk){if(gk[0]!=null)metrics.saves&&(metrics.saves.statValue=gk[0]);if(gk[1]!=null)metrics.goals_conceded&&(metrics.goals_conceded.statValue=gk[1])}if(metrics.goals_prevented)metrics.goals_prevented.statValue=Math.round(metrics.goals_prevented.per90*min/9)/10;const src='https://www.fotmob.com/players/'+id;R.push({id:key,name,position,metrics,source:src,mainLeague:{stats:[{localizedTitleId:'minutes_played',value:min}]}});return{id,key,name,position,team:P+t,appearances:app,minutes90:min,starts:null,goals:g,assists:a,penaltyGoals:pen,source:src,radarId:key}});d.radar={players:R,links:{}};return d}
const data=(l=league,s=season)=>s!==NOW?hist(l,s):l==='tr'?TURKEY_2627:euNow(l);
// Brezilya takvim yılıyla oynanır: veride sezon adı ayrıca durur
const sz=(l=league,s=season)=>s!==NOW&&TAKVIM.includes(l)?s.slice(0,4):data(l,s)?.sezon||s;
const seasonsOf=l=>KISA.includes(l)?SEASONS.slice(0,2):SEASONS;
const team=(id,d=data())=>d?.teams.find(t=>t.id===id);
const num=v=>v==null||!/^%?\d+(,\d+)?$/.test(v)?null:Number(v.replace('%','').replace(',','.'));
const mk=(t,k,s=season)=>num(MACKOLIK_DATA[s]?.teams[t.id]?.[k]);
const fold=s=>String(s??'').toLocaleLowerCase('tr-TR').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,'');
const has=(text,q)=>{const x=fold(text);return fold(q).split(' ').filter(Boolean).every(w=>x.includes(w))};
const div=(a,b)=>a==null||!b?null:a/b;

function matches(id,scope='all',d=data()){return d.matches.filter(m=>scope==='home'?m.home===id:scope==='away'?m.away===id:m.home===id||m.away===id).map(m=>{const h=m.home===id,p=h?'home':'away',o=h?'away':'home';return{...m,h,opp:team(m[o],d),gf:m[p+'Goals'],ga:m[o+'Goals'],shots:m[p+'Shots'],sot:m[p+'ShotsOnTarget'],corners:m[p+'Corners'],yellow:m[p+'Yellow'],shotsA:m[o+'Shots'],sotA:m[o+'ShotsOnTarget'],red:m[p+'Red']}}).sort((a,b)=>b.date.localeCompare(a.date))}
function summary(ms){const avg=k=>{const a=ms.filter(m=>m[k]!=null&&!m.awarded);return a.length?a.reduce((n,m)=>n+m[k],0)/a.length:null},n=ms.length,gf=ms.reduce((s,m)=>s+m.gf,0),ga=ms.reduce((s,m)=>s+m.ga,0),w=ms.filter(m=>m.gf>m.ga).length,b=ms.filter(m=>m.gf===m.ga).length;return{n,w,b,l:n-w-b,gf,ga,gfA:div(gf,n),gaA:div(ga,n),pts:div(3*w+b,n),clean:ms.filter(m=>m.ga===0).length,blank:ms.filter(m=>m.gf===0).length,shots:avg('shots'),sot:avg('sot'),corners:avg('corners'),yellow:avg('yellow'),shotsA:avg('shotsA'),sotA:avg('sotA')}}
function rankOf(rows,id,asc){const v=rows.filter(r=>Number.isFinite(r.v)),own=v.find(r=>r.id===id);if(!own)return null;const eq=(a,b)=>Math.abs(a-b)<1e-9;return{rank:1+v.filter(r=>!eq(r.v,own.v)&&(asc?r.v<own.v:r.v>own.v)).length,total:v.length,tied:v.filter(r=>eq(r.v,own.v)).length>1}}

// Takım ölçütleri. asc: az olan iyi. neu: iyi/kötü denmez. q: özet cümlesinde kullanılabilir.
const gfA=t=>div(t.goalsFor,t.played),gaA=t=>div(t.goalsAgainst,t.played);
const memo=new Map();const sum=(t,sc='all')=>{const k=league+season+t.id+sc;if(!memo.has(k))memo.set(k,summary(matches(t.id,sc)));return memo.get(k)};
const per=(k)=>t=>div(mk(t,k),t.played);
const TR_METRICS=[
 {k:'gf',l:'Atılan gol',u:'maç başına',g:'h',q:1,f:gfA},
 {k:'xg',l:'Gol beklentisi (xG)',u:'maç başına',g:'h',q:1,f:per('Gol Beklentisi (xG)')},
 {k:'sh',l:'Şut',u:'maç başına',g:'h',q:1,f:t=>sum(t).shots},
 {k:'st',l:'İsabetli şut',u:'maç başına',g:'h',q:1,f:t=>sum(t).sot},
 {k:'box',l:'Rakip ceza sahasında buluşma',u:'maç başına',g:'h',q:1,f:t=>mk(t,'Rakip Ceza Sahasında Topla Buluşma')},
 {k:'big',l:'Yaratılan büyük şans',u:'toplam',g:'h',f:t=>mk(t,'Yaratılan Büyük Şans')},
 {k:'fin',l:'Bitiricilik',p:1,g:'h',f:t=>mk(t,'Bitiricilik Yüzdesi (%)')},
 {k:'pos',l:'Topa sahip olma',p:1,g:'h',neu:1,f:t=>mk(t,'Topla Oynama (%)')},
 {k:'pas',l:'Başarılı pas',u:'maç başına',g:'h',neu:1,f:t=>mk(t,'Maç Başı İsabetli Pas')},
 {k:'cor',l:'Korner',u:'maç başına',g:'h',f:t=>sum(t).corners},
 {k:'dri',l:'Başarılı dribling',u:'maç başına',g:'h',f:t=>mk(t,'Maç Başı Başarılı Top Sürme')},
 {k:'rpa',l:'Rakip sahada başarılı pas',u:'maç başına',g:'h',neu:1,f:t=>mk(t,'Maç Başı Rakip Sahada İsabetli Pas')},
 {k:'hiz',l:'Hızlı hücum golü',u:'toplam',g:'h',f:t=>mk(t,'Hızlı Hücum Golleri')},
 {k:'ga',l:'Yenilen gol',u:'maç başına',g:'s',asc:1,q:1,f:gaA},
 {k:'xga',l:'Rakibin gol beklentisi (xGA)',u:'maç başına',g:'s',asc:1,q:1,f:per('Karşılaşılan Gol Beklentisi (xGA)')},
 {k:'ppda',l:'Pres yoğunluğu (PPDA)',u:'düşük olan daha yoğun',g:'s',asc:1,neu:1,f:t=>mk(t,'PPDA')},
 {k:'cs',l:'Gol yemeden biten maç',u:'toplam',g:'s',q:1,f:t=>sum(t).clean},
 {k:'sha',l:'Rakibin şutu',u:'maç başına',g:'s',asc:1,f:t=>sum(t).shotsA},
 {k:'rec',l:'Top kazanma',u:'maç başına',g:'s',f:t=>mk(t,'Maç Başı Top Kazanma')},
 {k:'int',l:'Pas arası',u:'maç başına',g:'s',f:t=>mk(t,'Maç Başı Pas Arası')},
 {k:'tac',l:'Başarılı müdahale',u:'maç başına',g:'s',f:t=>mk(t,'Maç Başı Başarılı Müdahale')},
 {k:'iki',l:'Kazanılan ikili mücadele',p:1,g:'s',f:t=>mk(t,'Kazanılan İkili Mücadele (%)')},
 {k:'aer',l:'Kazanılan hava topu',p:1,g:'s',f:t=>mk(t,'Kazanılan Hava Topu Mücadelesi (%)')},
 {k:'yel',l:'Sarı kart',u:'maç başına',g:'s',asc:1,f:t=>sum(t).yellow}];
// Maçkolik takım ölçütleri: bu sezon mk-<lig>.js, geçmiş mk-gecmis.js
const mq=k=>t=>{const S=season===NOW?globalThis.MKNOW?.[league]:null,K=S?S.k:globalThis.MKG?.k,T=S?S.t:season===NOW?null:globalThis.MKG?.l[league]?.[season];return T?.[t.id]?.[K.indexOf(k)]??null};
const es=(key,o={})=>t=>{const r=data()?.teamStats?.[t.id]?.[key],v=o.sec?r?.secondary:r?.value;return !Number.isFinite(v)?null:o.per?div(v,r.matches):v};
const EU_METRICS=[
 {k:'gf',l:'Atılan gol',u:'maç başına',g:'h',q:1,f:gfA},
 {k:'xg',l:'Gol beklentisi (xG)',u:'maç başına',g:'h',q:1,f:es('expected_goals_team',{per:1})},
 {k:'sh',l:'Şut',u:'maç başına',g:'h',q:1,f:t=>sum(t).shots??mq('sut')(t)},
 {k:'st',l:'İsabetli şut',u:'maç başına',g:'h',q:1,f:es('ontarget_scoring_att_team')},
 {k:'box',l:'Rakip ceza sahasında buluşma',u:'maç başına',g:'h',q:1,f:es('touches_in_opp_box_team',{per:1})},
 {k:'big',l:'Büyük fırsat',u:'maç başına',g:'h',f:es('big_chance_team',{per:1})},
 {k:'miss',l:'Kaçan büyük fırsat',u:'maç başına',g:'h',asc:1,f:es('big_chance_missed_team',{per:1})},
 {k:'pos',l:'Topa sahip olma',p:1,g:'h',neu:1,f:es('possession_percentage_team')},
 {k:'pas',l:'Başarılı pas',u:'maç başına',g:'h',neu:1,f:es('accurate_pass_team')},
 {k:'acc',l:'Pas isabeti',p:1,g:'h',neu:1,f:es('accurate_pass_team',{sec:1})},
 {k:'fin',l:'Bitiricilik',p:1,g:'h',f:mq('fin')},
 {k:'dri',l:'Başarılı dribling',u:'maç başına',g:'h',f:mq('drib')},
 {k:'rpa',l:'Rakip sahada başarılı pas',u:'maç başına',g:'h',neu:1,f:mq('rpas')},
 {k:'hiz',l:'Hızlı hücum golü',u:'toplam',g:'h',f:mq('hizli')},
 {k:'cro',l:'Başarılı orta',u:'maç başına',g:'h',f:es('accurate_cross_team')},
 {k:'cor',l:'Korner',u:'maç başına',g:'h',f:es('corner_taken_team',{per:1})},
 {k:'set',l:'Duran toptan gol',u:'toplam',g:'h',f:es('_set_piece_goals_team')},
 {k:'ga',l:'Yenilen gol',u:'maç başına',g:'s',asc:1,q:1,f:gaA},
 {k:'xga',l:'Rakibin gol beklentisi (xGA)',u:'maç başına',g:'s',asc:1,q:1,f:es('expected_goals_conceded_team',{per:1})},
 {k:'ppda',l:'Pres yoğunluğu (PPDA)',u:'düşük olan daha yoğun',g:'s',asc:1,neu:1,f:mq('ppda')},
 {k:'cs',l:'Gol yemeden biten maç',u:'toplam',g:'s',q:1,f:es('clean_sheet_team')},
 {k:'sha',l:'Rakibin şutu',u:'maç başına',g:'s',asc:1,f:t=>sum(t).shotsA},
 {k:'hi',l:'Hücum bölgesinde top kazanma',u:'maç başına',g:'s',q:1,f:es('poss_won_att_3rd_team')},
 {k:'rec',l:'Top kazanma',u:'maç başına',g:'s',f:mq('rec')},
 {k:'iki',l:'Kazanılan ikili mücadele',p:1,g:'s',f:mq('ikili')},
 {k:'aer',l:'Kazanılan hava topu',p:1,g:'s',f:mq('hava')},
 {k:'int',l:'Pas arası',u:'maç başına',g:'s',f:es('interception_team')},
 {k:'tac',l:'Topa müdahale',u:'maç başına',g:'s',f:es('total_tackle_team')},
 {k:'clr',l:'Tehlike uzaklaştırma',u:'maç başına',g:'s',neu:1,f:es('effective_clearance_team')},
 {k:'sav',l:'Kurtarış',u:'maç başına',g:'s',neu:1,f:es('saves_team')},
 {k:'setc',l:'Duran toptan yenilen gol',u:'toplam',g:'s',asc:1,f:es('_set_piece_goals_conceded_team')},
 {k:'fou',l:'Faul',u:'maç başına',g:'s',asc:1,neu:1,f:es('fk_foul_lost_team')},
 {k:'yel',l:'Sarı kart',u:'toplam',g:'s',asc:1,f:es('total_yel_card_team')},
 {k:'red',l:'Kırmızı kart',u:'toplam',g:'s',asc:1,f:es('total_red_card_team')}];
const metrics=()=>isTR()?TR_METRICS:EU_METRICS;
// İç saha ve deplasman için yalnızca maç maç bilinen ölçütler
const SCOPES=[['all','Genel'],['home','İç saha'],['away','Deplasman']];
const possOf=(t,sc)=>{const x=(isTR()?EXTRA_DATA[season]?.matches||[]:[]).filter(m=>m.homePossession!=null&&(sc!=='away'&&m.home===t.id||sc!=='home'&&m.away===t.id));return x.length?x.reduce((s,m)=>s+(m.home===t.id?m.homePossession:100-m.homePossession),0)/x.length:null};
const scoped=sc=>[{k:'pts',l:'Puan',u:'maç başına',g:'o',f:t=>sum(t,sc).pts},{k:'gf',l:'Atılan gol',u:'maç başına',g:'h',f:t=>sum(t,sc).gfA},{k:'sh',l:'Şut',u:'maç başına',g:'h',f:t=>sum(t,sc).shots},{k:'st',l:'İsabetli şut',u:'maç başına',g:'h',f:t=>sum(t,sc).sot},{k:'cor',l:'Korner',u:'maç başına',g:'h',f:t=>sum(t,sc).corners},{k:'pos',l:'Topa sahip olma',p:1,neu:1,g:'h',f:t=>possOf(t,sc)},{k:'ga',l:'Yenilen gol',u:'maç başına',asc:1,g:'s',f:t=>sum(t,sc).gaA},{k:'cs',l:'Gol yemeden biten maç',p:1,g:'s',f:t=>{const z=sum(t,sc);return z.n?100*z.clean/z.n:null}},{k:'sha',l:'Rakibin şutu',u:'maç başına',asc:1,g:'s',f:t=>sum(t,sc).shotsA},{k:'sta',l:'Rakibin isabetli şutu',u:'maç başına',asc:1,g:'s',f:t=>sum(t,sc).sotA},{k:'yel',l:'Sarı kart',u:'maç başına',asc:1,g:'s',f:t=>sum(t,sc).yellow}];
const metric=k=>metrics().find(m=>m.k===k);
function stat(t,m){const rows=data().teams.map(q=>({id:q.id,v:m.f(q),n:q.played})),ok=rows.filter(r=>Number.isFinite(r.v)),v=rows.find(r=>r.id===t.id).v;if(!Number.isFinite(v))return null;const n=ok.reduce((s,r)=>s+r.n,0);return{m,v,max:Math.max(...ok.map(r=>r.v)),avg:n?ok.reduce((s,r)=>s+r.v*r.n,0)/n:null,...rankOf(rows,t.id,m.asc)}}

// Oyuncular
const POS={keeper_long:'Kaleci',centerback:'Stoper',rightback:'Sağ bek',leftback:'Sol bek',centerdefensivemidfielder:'Defansif orta saha',centermidfielder:'Merkez orta saha',centerattackingmidfielder:'Ofansif orta saha',rightwinger:'Sağ kanat',leftwinger:'Sol kanat',striker:'Santrafor'};
const SAME={right_wing_back:'rightback',left_wing_back:'leftback',rightmidfielder:'rightwinger',leftmidfielder:'leftwinger'};
const posOf=p=>{const k=p?.position?.primaryPosition?.key||'';return SAME[k]||k};
const RM={recoveries:['Top kazanma'],interceptions:['Pas arası'],'matchstats.headers.tackles':['Topa müdahale'],dribbles_succeeded:['Başarılı dribling'],successful_passes:['Başarılı pas'],successful_passes_accuracy:['Pas isabeti',1],long_balls_accurate:['İsabetli uzun pas'],non_penalty_xg:['Penaltısız xG'],shots:['Şut'],touches_opp_box:['Ceza sahası buluşması'],chances_created:['Yaratılan şans'],aerials_won:['Hava topu kazanma'],blocked_shots:['Şut engelleme'],clearances:['Tehlike uzaklaştırma'],expected_assists:['Beklenen asist'],crosses_succeeeded:['Başarılı orta'],saves:['Kurtarış'],save_percentage:['Kurtarış yüzdesi',1],keeper_high_claim:['Yüksek top alma'],keeper_sweeper:['Kaleden çıkış'],goals_prevented:['Önlenen gol'],expected_goals:['Gol beklentisi (xG)'],shots_on_target:['İsabetli şut'],son3:['Son bölgeye pas'],yerde:['Yerde kazanılan mücadele',1],yenen:['Çalım yeme'],on3:['Hücum bölgesinde top kazanma'],hava:['Hava topu kazanma oranı',1],drib:['Çalım başarısı',1],uzun:['Uzun pas isabeti',1],ortai:['Orta isabeti',1]};
// Oran ölçütleri: [başarılı, toplam] det-<lig>.js içindeki sıraları. En az 20 denemesi olmayana puan verilmez
const ORAN={hava:[10,11,'mücadele','kazandı'],drib:[6,7,'deneme','başarılı'],yerde:[8,9,'mücadele','kazandı']},ENAZ=20;
// Uzun pas ve ortada deneme sayısı, isabetli sayı ile isabet yüzdesinden bulunur
const YUZDE={uzun:['long_balls_accurate','long_ball_succeeeded_accuracy','uzun pas'],ortai:['crosses_succeeeded','crosses_succeeeded_accuracy','orta']};
const yuzSayim=(r,k)=>{const a=Number(r?.metrics?.[YUZDE[k][0]]?.statValue),y=Number(r?.metrics?.[YUZDE[k][1]]?.statValue);return Number.isFinite(a)&&y>0?{w:a,n:Math.round(100*a/y),dk:mins(r)}:null};
const sayim=(p,k)=>{if(YUZDE[k])return p.s===NOW?yuzSayim(p.r,k):null;const x=p.s===NOW&&globalThis.DET?.[p.l]?.p[fotId(p)];return x&&ORAN[k]&&x[2]>0?{w:x[ORAN[k][0]]||0,n:x[ORAN[k][1]]||0,dk:x[2]}:null};
const sayimTxt=(p,k)=>{const z=sayim(p,k);if(YUZDE[k])return z?`${nf(z.n,0)} ${YUZDE[k][2]}, ${nf(z.w,0)} isabetli`:'';return z?`${nf(z.n,0)} ${ORAN[k][2]}, ${nf(z.w,0)} ${ORAN[k][3]}`:''};
// Az olanın iyi olduğu ölçütler
const TERS={yenen:1};
const AX={mid:['recoveries','interceptions','matchstats.headers.tackles','drib','chances_created','successful_passes_accuracy','uzun','son3','on3'],gk:['saves','save_percentage','keeper_high_claim','keeper_sweeper','successful_passes_accuracy','uzun'],cb:['recoveries','interceptions','matchstats.headers.tackles','yerde','hava','blocked_shots','successful_passes_accuracy'],st:['non_penalty_xg','shots','touches_opp_box','drib','chances_created','hava','successful_passes_accuracy','on3'],fb:['recoveries','interceptions','matchstats.headers.tackles','drib','ortai','successful_passes_accuracy','chances_created','yerde'],am:['non_penalty_xg','shots','touches_opp_box','drib','chances_created','expected_assists','successful_passes_accuracy','on3']};
const axes=pos=>!POS[pos]?[]:AX[{keeper_long:'gk',centerback:'cb',striker:'st',leftback:'fb',rightback:'fb',leftwinger:'am',rightwinger:'am',centerattackingmidfielder:'am'}[pos]||'mid'];
// Geçmiş sezonlarda bulunmayan ölçütlerin yerine en yakını konur
const OLD={non_penalty_xg:'expected_goals',touches_opp_box:'shots_on_target',hava:'clearances',drib:'dribbles_succeeded',uzun:'long_balls_accurate',ortai:'expected_assists'};
const axesFor=p=>p.s===NOW?axes(p.pos):[...new Set(axes(p.pos).map(k=>OLD[k]||k))];
const radarSet=(l=league,s=season)=>l==='tr'&&s===NOW?radarAll()[s]:data(l,s)?.radar;
const mins=r=>r?.mainLeague?.stats.find(s=>s.localizedTitleId==='minutes_played')?.value??null;
function rv(r,k){const m=r?.metrics?.[k];if(!m||(RM[k]?.[1]&&m.statValue==null))return null;const v=RM[k]?.[1]?Number(m.statValue):m.per90;return Number.isFinite(v)?v:null}
const total=(r,k)=>{const v=r?.metrics?.[k]?.statValue;return v==null||!Number.isFinite(Number(v))?null:Number(v)};
// Maçlardan toplanan ek oyuncu ölçütleri (det-<lig>.js): son bölgeye pas, çalım yeme, yerdeki mücadele
const detVar=l=>!!globalThis.DET?.[l];
function detEkle(r,l,s){const x=r&&s===NOW&&globalThis.DET?.[l]?.p[/players\/(\d+)/.exec(r.source||'')?.[1]];if(!x||!(x[2]>0)||r.metrics.son3)return r;const k=(i,f=90/x[2])=>x[i]==null?undefined:{per90:Math.round(100*x[i]*f)/100,statValue:x[i]},o={son3:k(3),yenen:k(5),yerde:x[9]>=20?{per90:null,statValue:Math.round(1000*x[8]/x[9])/10}:undefined};const on=globalThis.DET[l].on?.[/players\/(\d+)/.exec(r.source||'')?.[1]];if(on!=null)o.on3={per90:on,statValue:on};for(const q of['hava','drib'])if(x[ORAN[q][1]]>=ENAZ)o[q]={per90:null,statValue:Math.round(1000*(x[ORAN[q][0]]||0)/x[ORAN[q][1]])/10};for(const q in YUZDE){const z=yuzSayim(r,q);if(z&&z.n>=ENAZ)o[q]={per90:null,statValue:Math.round(1000*z.w/z.n)/10}}for(const q in o)if(o[q])r.metrics[q]=o[q];return r}
// Ek dosya lig verisinden sonra gelirse önbellekler yenilenir
function detYeni(l){for(const m of [poolMemo,dist,globalThis.PEER,globalThis.PCT,globalThis.VEC,globalThis.DAG,globalThis.DEN])for(const k of m?[...m.keys()]:[])if(m===globalThis.VEC||k.startsWith(l+NOW))m.delete(k)}
const detDene={},detYukle=l=>Promise.all([load('det-'+l).then(()=>detYeni(l)).catch(()=>{}),load('kadro-'+l).catch(()=>{})]).then(()=>{detDene[l]=1});
// Kaynağın ofansif orta saha saydığı 8 numaralar (4-1-4-1 ve 4-3-3'ün iç oyuncuları)
const sekizMi=(l,r)=>{const id=+(/players\/(\d+)/.exec(r?.source||'')?.[1]||0);return !!id&&!!globalThis.DET?.[l]?.sk?.includes(id)};
// Bu sezon ilk 11'de başladığı mevkiler. En az 3 maç ve %60 pay yeter; sağ ve sol kanat (ya da bek) birlikte sayılır, çok oynadığı taraf yazılır
const yerler=(l,r)=>globalThis.DET?.[l]?.yer?.[/players\/(\d+)/.exec(r?.source||'')?.[1]]||null;
const AILE={leftwinger:'k',rightwinger:'k',leftback:'b',rightback:'b'};
function buSezon(l,r){const y=yerler(l,r);if(!y)return null;const E=Object.entries(y),t=E.reduce((a,x)=>a+x[1],0),g={};for(const[k,n]of E){const f=AILE[k]||k;g[f]=(g[f]||0)+n}const[f,n]=Object.entries(g).sort((a,b)=>b[1]-a[1])[0]||[];return t>=3&&n>=(t<5?.75:.6)*t?E.filter(x=>(AILE[x[0]]||x[0])===f).sort((a,b)=>b[1]-a[1])[0][0]:null}
// 8 numara düzeltmesi, ilk 11 kaydı başka bir mevkiyi gösteriyorsa uygulanmaz
const sekizUyar=(l,r)=>{const E=Object.entries(yerler(l,r)||{}).sort((a,b)=>b[1]-a[1]);return !E.length||(yerler(l,r).centermidfielder||0)>=E[0][1]};
const poolMemo=new Map();
// Bir ligin oyuncuları; ayrıntılı profil varsa r alanında
function pool(l=league,s=season){const key=l+s+(radarSet(l,s)?1:0)+(s===NOW&&detVar(l)?'d':'');if(poolMemo.has(key))return poolMemo.get(key);const d=data(l,s),raw=(l==='tr'&&s===NOW?(typeof EXTRA_DATA==='undefined'?null:EXTRA_DATA[s]?.players):d?.players)||[],set=radarSet(l,s),by=new Map((set?.players||[]).map(r=>[r.id,r]));const out=raw.map(p=>{const r=detEkle(by.get(p.radarId||set?.links?.[p.key])||null,l,s),pos0=posOf(r)||posOf(p),sekiz=pos0==='centerattackingmidfielder'&&s===NOW&&sekizMi(l,r||p)&&sekizUyar(l,r||p),pos=s===NOW&&buSezon(l,r||p)||(sekiz?'centermidfielder':pos0);return{...p,r,pos,sekiz,role:POS[pos]||'',name:r?.name||p.name,l,s,t:team(p.team,d),gk:pos==='keeper_long',uid:s+':'+p.key}});if(d)poolMemo.set(key,out);return out}
const dist=new Map();
function spread(p,k){const key=p.l+p.s+p.pos+k;if(!dist.has(key)){const v=pool(p.l,p.s).filter(q=>q.pos===p.pos&&q.r&&mins(q.r)>0);const seen=new Set(),u=v.filter(q=>!seen.has(q.r.id)&&seen.add(q.r.id)),vals=u.map(q=>rv(q.r,k)).filter(x=>x!=null),big=u.filter(q=>mins(q.r)>=450).map(q=>rv(q.r,k)).filter(x=>x!=null);dist.set(key,vals.length<3?null:{mean:vals.reduce((a,b)=>a+b,0)/vals.length,max:Math.max(...(big.length?big:vals),0),n:vals.length})}return dist.get(key)}
const usable=p=>!p.r||!(mins(p.r)>0)?[]:axesFor(p).filter(k=>rv(p.r,k)!=null&&spread(p,k));

// Takip listesi. Eski sitedeki kayıt anahtarı korunur.
let saved=[];try{saved=JSON.parse(localStorage.getItem('atlas-real-watch')||'[]');if(!Array.isArray(saved))saved=[]}catch{saved=[]}
const isSaved=u=>saved.includes(u);
function toggleSave(u){saved=isSaved(u)?saved.filter(x=>x!==u):[...saved,u];try{localStorage.setItem('atlas-real-watch',JSON.stringify(saved))}catch{}}
// Kendi takımın
let mine=null;try{mine=JSON.parse(localStorage.getItem('halfspace-takim')||'null');if(!mine||!LEAGUES[mine.l]||typeof mine.id!=='string')mine=null}catch{mine=null}
function setMine(l,id,name){mine=id?{l,id,name}:null;try{mine?localStorage.setItem('halfspace-takim',JSON.stringify(mine)):localStorage.removeItem('halfspace-takim')}catch{}}
const isMine=t=>!!t&&mine?.id===t.id;
const leagueOfKey=u=>/:eu(\d+)-/.exec(u)?.[1]||'tr';

// FM27
const FM_LEAGUE={tr:130286,47:11,87:67,55:32,54:22,53:16,57:29,61:60,40:1,69:137889,268:102423,135:129650,64:45,38:136543,46:6,59:1300397,67:50,196:129558,122:131287,252:129645,182:132321,189:7540024,127:7860000,63:130486,536:7920263};
const FM_CLUB={"Amed Sportif":"Amedspor","Başakşehir FK":"Başakşehir","Rizespor":"Çaykur Rizespor","Man City":"Manchester City","Brighton":"Brighton & Hove Albion","Leeds":"Leeds United","Newcastle":"Newcastle United","Bournemouth":"AFC Bournemouth","Hull":"Hull City","Spurs":"Tottenham Hotspur","Nott'm Forest":"Nottingham Forest","Man Utd":"Manchester United","Coventry":"Coventry City","Ipswich":"Ipswich Town","R. Madrid":"Real Madrid","A. Madrid":"Atlético Madrid","Real Hispalis":"Real Betis","A. Bilbao":"Athletic Club","Real San Sebastián":"Real Sociedad","Alavés":"Deportivo Alavés","Vallecano":"Rayo Vallecano","R. Santander":"Racing Santander","Coruña":"Deportivo A Coruña","Atlético Pamplona":"Osasuna","Vigo":"Celta Vigo","AC Milan":"Milan","AS Roma":"Roma","AC Monza":"Monza","U.S. Lecce":"Lecce","Parma Calcio":"Parma","PSG":"Paris Saint-Germain","OM":"Marseille","OL":"Lyon","AS Monaco":"Monaco","LOSC":"Lille","FC Lorient":"Lorient","RC Lens":"Lens","OGC Nice":"Nice","Toulouse FC":"Toulouse","ESTAC":"Troyes","AJ Auxerre":"Auxerre","Angers SCO":"Angers","Havre AC":"Le Havre","Bayer 04":"Bayer Leverkusen","SC Freiburg":"Freiburg","FC Bayern":"Bayern München","SV Elversberg":"Elversberg","TSG Hoffenheim":"Hoffenheim","SV Werder":"Werder Bremen","Borussia M'gladbach":"Borussia Mönchengladbach"};
const fmClub=p=>FM_CLUB[p.club]||p.club;
const FM_TR={'Corners':'Korner','Crossing':'Orta','Dribbling':'Dribling','Finishing':'Bitiricilik','First Touch':'İlk kontrol','Free-kick taking':'Serbest vuruş','Heading':'Kafa vuruşu','Long Shots':'Uzaktan şut','Long Throws':'Uzun taç','Marking':'Markaj','Passing':'Pas','Penalties':'Penaltı','Tackling':'Top kapma','Technique':'Teknik','Aggression':'Agresiflik','Anticipation':'Önsezi','Bravery':'Cesaret','Composure':'Soğukkanlılık','Concentration':'Konsantrasyon','Decisions':'Karar alma','Determination':'Kararlılık','Flair':'Özel yetenek','Leadership':'Liderlik','Off the ball':'Topsuz alan','Positioning':'Pozisyon alma','Teamwork':'Takım oyunu','Vision':'Vizyon','Work Rate':'Çalışkanlık','Acceleration':'Hızlanma','Agility':'Çeviklik','Balance':'Denge','Natural Fitness':'Doğal kondisyon','Pace':'Hız','Stamina':'Dayanıklılık','Strength':'Güç','Jumping Reach':'Sıçrama','Handling':'Elle kontrol','Reflexes':'Refleks','Kicking':'Ayakla dağıtım','Throwing':'Elle dağıtım','Communication':'İletişim','Eccentricity':'Eksantriklik','Punching':'Yumruklama','Aerial Reach':'Hava hakimiyeti','Command Of Area':'Alan hakimiyeti','One-on-ones':'Bire bir','Rushing Out':'Çıkışlar'};
const FM_GROUPS={Kalecilik:['Reflexes','Handling','One-on-ones','Command Of Area','Aerial Reach','Communication','Kicking','Throwing','Rushing Out','Punching','Eccentricity'],Teknik:['Passing','Technique','First Touch','Dribbling','Finishing','Crossing','Long Shots','Heading','Tackling','Marking','Corners','Free-kick taking','Penalties','Long Throws'],Zihinsel:['Vision','Decisions','Anticipation','Composure','Concentration','Positioning','Off the ball','Teamwork','Work Rate','Determination','Bravery','Flair','Leadership','Aggression'],Fiziksel:['Pace','Acceleration','Stamina','Strength','Agility','Balance','Jumping Reach','Natural Fitness']};
const fkey=s=>fold(s).replaceAll(' ','');
let fmIdx=null,fmRoles=new Map(),fmRolesFor='';
function fmFind(name,l,club){if(!fmAll().length)return null;if(!fmIdx){fmIdx=new Map();for(const p of fmAll())for(const k of new Set([p.name,...(p.aliases||[])].map(fkey)))fmIdx.set(k,[...(fmIdx.get(k)||[]),p])}const h=(fmIdx.get(fkey(name))||[]).filter(p=>p.leagueId===FM_LEAGUE[l]);const c=club?h.filter(p=>fmClub(p)===club):h;return c.length===1?c[0]:null}
// Gerçek oyuncuyla ad ve kulüp eşleşirse onun mevkisi, yoksa oyundaki mevkisi kullanılır
function fmRole(p){const sig=Object.keys(euroAll()).length+'/'+Object.keys(radarAll()).length;if(fmRolesFor!==sig){fmRoles=new Map();fmRolesFor=sig;for(const l of Object.keys(LEAGUES))for(const q of pool(l,NOW)){const f=q.t&&fmFind(q.name,l,q.t.name);if(f)fmRoles.set(f.uid,q.pos)}}return p.attributes.Reflexes!=null?'keeper_long':fmRoles.get(p.uid)||p.rol||''}

// Tek güncelleme bilgisi: seçili lig ve sezonun kaynaklardan en son çekildiği an
// Futbolcunun bu sezonki lig maçları: [tarih, evde, rakip, dakika, gol, asist, puan, atılan, yenilen, sarı, kırmızı]
const fotId=p=>/players\/(\d+)/.exec(p.source||p.r?.source||'')?.[1];
function logs(p){const d=p.s===NOW&&globalThis.MACLAR?.[p.l];if(!d)return null;const i=fotId(p),k=p.l==='tr'?null:i+'_'+p.team.split('-')[1];if(k)return d[k]||null;const c=Object.keys(d).filter(x=>x.startsWith(i+'_'));return c.length?d[c.sort((a,b)=>Math.abs(d[a].length-p.appearances)-Math.abs(d[b].length-p.appearances))[0]]:null}
const scOf=(L,sc)=>sc==='all'?L:L.filter(m=>m[1]===(sc==='home'?1:0));
function logSum(L){const n=L.length,q=i=>L.reduce((s,m)=>s+(m[i]||0),0),min=q(3),rt=L.filter(m=>m[6]),w=L.filter(m=>m[7]>m[8]).length,b=L.filter(m=>m[7]===m[8]).length;return{n,min,g:q(4),a:q(5),y:q(9),r:q(10),ga90:min?90*(q(4)+q(5))/min:null,rate:rt.length?rt.reduce((s,m)=>s+m[6],0)/rt.length:null,pts:n?(3*w+b)/n:null,con:n?q(8)/n:null,cs:L.filter(m=>m[8]===0).length}}
function updated(){const d=data();if(!d)return null;const c=[d.retrievedAt,isTR()?EXTRA_DATA[season]?.retrievedAt:null,isTR()?MACKOLIK_DATA[season]?.retrievedAt:null].filter(Boolean).sort();const k=season===NOW&&DURUM.gruplar[league]?.kontrol;if(k)c.push(k);c.sort((a,b)=>new Date(a)-new Date(b));const at=c.at(-1)||d.snapshotDate;return{at:new Date(at),time:at.length>10,days:Math.floor((Date.now()-new Date((season===NOW&&DURUM.gruplar[league]?.kontrol)||at))/864e5),done:d.complete,last:d.lastMatch}}
