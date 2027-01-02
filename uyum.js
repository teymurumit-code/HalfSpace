// Uyum katmanı: oyuncuyu takımın oyununa göre okur. Bütün cümleler sayılardan kurallarla üretilir.
// Lig seviyesi: ligdeki kadroların ortanca piyasa değerinin 2 tabanında logaritması (Ocak 2027)
const SEV={tr:5.2,47:9.5,87:7.2,55:7.8,54:7.5,53:7.4,57:5.6,61:5.1,40:5.2,69:5,135:3.3,64:3.8,38:3.5,46:4.5,59:4.1,67:3.8,196:4,122:3.4,252:3.5,182:3.6,189:3.1,127:3,63:5.2,268:6.6,536:3.9};
// ClubElo varsa lig seviyesi, takımların ortalama güç puanından aynı ölçeğe çevrilir
const elMemo=new Map(),seviye=l=>{if(!elMemo.has(l)){const p=l==='tr'?'tr':'eu'+l+'-',v=Object.entries(globalThis.ELO?.t||{}).filter(x=>x[0].startsWith(p)).map(x=>x[1]);elMemo.set(l,v.length<8?SEV[l]:-16.73+.0138*v.reduce((a,b)=>a+b,0)/v.length)}return elMemo.get(l)};
const TK='matchstats.headers.tackles',sik=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ort=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null,ilk=s=>s?s[0].toLocaleUpperCase('tr')+s.slice(1):'';

/* ---- Takımın oyunu: her alan 0 (ligin en azı) – 1 (en çoğu) ---- */
const uzunPay=t=>{let u=0,s=0;for(const q of pool(league,season))if(q.team===t.id&&q.r&&q.minutes90){const a=rv(q.r,'long_balls_accurate'),b=rv(q.r,'successful_passes');if(a!=null&&b!=null){u+=a*q.minutes90;s+=b*q.minutes90}}return s?100*u/s:null};
const STIL={top:['pos'],pres:['ppda',1],kontra:['hiz'],orta:['cro'],kutu:['box'],xga:['xga'],gol:['xg'],hava:['aer']};
const stilMemo=new Map();
function stil(t){const c=league+season+t.id+(radarSet()?1:0);if(stilMemo.has(c))return stilMemo.get(c);const T=data().teams,o={r:{},v:{},n:T.length};
 const koy=(k,f,ters)=>{const V=T.map(x=>[x.id,f(x)]).filter(x=>x[1]!=null&&Number.isFinite(x[1])),b=V.find(x=>x[0]===t.id);if(!b||V.length<8)return;const cok=V.filter(x=>ters?x[1]<b[1]:x[1]>b[1]).length,az=V.filter(x=>ters?x[1]>b[1]:x[1]<b[1]).length;o[k]=(az+(V.length-cok-az-1)/2)/(V.length-1);o.r[k]=cok+1;o.v[k]=b[1]};
 for(const[k,[m,ters]]of Object.entries(STIL)){const f=k==='orta'&&isTR()?x=>mk(x,'Maç Başı İsabetli Orta'):metric(m)?.f;if(f)koy(k,f,ters)}koy('uzun',uzunPay);stilMemo.set(c,o);return o}
const COK=.67,AZ=.33,cok=v=>v!=null&&v>=COK,az=v=>v!=null&&v<=AZ;
function stilText(t,s){const a=[];if(s.top!=null)a.push(cok(s.top)?`topa çok sahip oluyor (%${nf(s.v.top,1)}, ligde ${s.r.top}.)`:az(s.top)?`topu çoğunlukla rakibe bırakıyor (%${nf(s.v.top,1)})`:`topa ortalama düzeyde sahip oluyor (%${nf(s.v.top,1)})`);if(s.pres!=null)a.push(cok(s.pres)?`önde yoğun basıyor (PPDA ${nf(s.v.pres,1)}, ligde ${s.r.pres}.)`:az(s.pres)?`rakibi geride karşılıyor (PPDA ${nf(s.v.pres,1)})`:`orta yoğunlukta pres yapıyor (PPDA ${nf(s.v.pres,1)})`);if(cok(s.uzun))a.push('oyunu sık sık uzun paslarla kuruyor');else if(az(s.uzun))a.push('kısa paslarla oyun kuruyor, nadiren uzun pasla çıkmayı tercih ediyor');if(cok(s.orta))a.push('kanatlardan sık orta yapıyor');if(cok(s.kontra)&&s.v.kontra>=3)a.push('hızlı hücumlardan gol buluyor');// Her cümlede en çok iki özellik olsun
 return a.length?`${t.name} ${andList(a.slice(0,2))}.${a.length>2?` ${ilk(andList(a.slice(2)))}.`:''}`:''}

/* ---- Ölçütlerin bu takımdaki önemi (1 = olağan) ---- */
function onem(pos,s){const T=(s.top??.5)-.5,P=(s.pres??.5)-.5,U=(s.uzun??.5)-.5,O=(s.orta??.5)-.5,K=(s.kontra??.5)-.5,k=kind(pos),w={};
 if(k==='cb')Object.assign(w,{hava:1.1-.5*T+.3*U,blocked_shots:.8-1.1*T,clearances:.75-1.1*T,recoveries:1+1*P,interceptions:1.1+.5*T+.8*P,[TK]:1+.6*P,successful_passes:1+1.4*T,successful_passes_accuracy:1+1.3*T,long_balls_accurate:.8+1.5*U,yerde:1+.4*P,yenen:1.1+.7*P+.4*T,son3:.7+1.1*T});
 else if(k==='fb')Object.assign(w,{recoveries:1+.9*P,interceptions:1+.5*P-.3*T,[TK]:1.1-.5*T,crosses_succeeeded:1+1.3*O,chances_created:1+.6*T,expected_assists:1+.5*T,drib:.9+.5*K+.3*T,successful_passes:.9+1.2*T,successful_passes_accuracy:.8+1.1*T,yerde:1+.3*P,yenen:1.2-.3*T,son3:.8+.9*T});
 else if(k==='mid'){const d=pos==='centerdefensivemidfielder'?.25:0;Object.assign(w,{recoveries:1+d+.9*P,interceptions:1+d+.5*P,[TK]:1+d+.5*P,successful_passes:1.1+1.3*T,successful_passes_accuracy:1+1.2*T,long_balls_accurate:.8+1.4*U,chances_created:1.1-2*d+.5*T,drib:.8-d+.5*K+.3*T,hava:.6+d-.4*T+.5*U,yerde:.9+d+.5*P,yenen:.6+d+.4*P,son3:1+1*T,on3:Math.max(.25,.6-2*d+1.1*P)})}
 else if(k==='am'){const c=pos==='centerattackingmidfielder';Object.assign(w,{gol90:1.1,non_penalty_xg:1.2,expected_goals:1.2,shots_on_target:.8,shots:.7,touches_opp_box:1+.5*T,chances_created:1.2+.4*T+(c?.2:0),expected_assists:1.1+.3*T,drib:1+.6*T+.5*K,crosses_succeeeded:c?.4:.8+1.2*O,recoveries:.7+.5*P,on3:.8+1.3*P,successful_passes:.8+.9*T,successful_passes_accuracy:.7+.9*T,son3:.7+.6*T})}
 else if(k==='st')Object.assign(w,{gol90:1.4,non_penalty_xg:1.4,expected_goals:1.4,shots_on_target:.9,shots:.8,touches_opp_box:1.1+.6*T,hava:.8+.9*O+.9*U,chances_created:.8+.5*T,drib:.7+.9*K,recoveries:.6+.5*P,on3:.7+1.3*P,successful_passes:.7+1*T});
 else Object.assign(w,{save_percentage:1.4,goals_prevented:1.4,keeper_high_claim:.9,keeper_sweeper:.9+1.1*P+.5*T,successful_passes_accuracy:.8+1.3*T,long_balls_accurate:.7+1.4*U});
 for(const x in w)w[x]=sik(w[x],.25,1.8);return w}
const onemTxt=(w,x=w>=1.25?2:w<=.7?0:1)=>['düşük','orta','yüksek'][x];

/* ---- Oyuncunun sayısı, kendi takımının oyun hacminden yarı yarıya arındırılır ---- */
const HACIM={successful_passes:'pas',son3:'pas',recoveries:'rec',on3:'rec',interceptions:'int',[TK]:'tac',clearances:'clr',touches_opp_box:'box',shots:'sh'};
const hacMemo=new Map();
function hacim(l,s,tid,k){const m=HACIM[k];if(!m||!tid)return 1;const c=l+s+m;if(!hacMemo.has(c))hacMemo.set(c,inLeague(l,s,()=>{const f=metric(m)?.f,o={};if(!f)return o;const V=data().teams.map(t=>[t.id,f(t)]).filter(x=>x[1]>0),g=ort(V.map(x=>x[1]));for(const[i,v]of V)o[i]=sik(Math.sqrt(g/v),.75,1.35);return o}));return hacMemo.get(c)[tid]||1}
const av=(p,k)=>{const v=pv(p,k);return v==null?null:v*hacim(p.l,p.s,p.team,k)};
const dagMemo=globalThis.DAG=new Map();
function dag(p,k){const c=p.l+p.s+p.pos+k;if(!dagMemo.has(c)){const V=peers(p).map(q=>av(q,k)).filter(x=>x!=null),m=ort(V);dagMemo.set(c,V.length<8?null:{V,m,sd:Math.sqrt(ort(V.map(x=>(x-m)**2)))||1})}return dagMemo.get(c)}
const yuz=(p,k)=>{k=eskiK(p,k);const d=dag(p,k),v=av(p,k);if(!d||v==null)return null;const u=d.V.filter(x=>x>v+1e-9).length,a=d.V.filter(x=>x<v-1e-9).length;const r=sik((a+Math.max(0,d.V.length-u-a-1)/2)/(d.V.length-1));return TERS[k]?1-r:r};
const zz=(p,k)=>{k=eskiK(p,k);const d=dag(p,k),v=av(p,k);return d&&v!=null?sik((TERS[k]?-1:1)*(v-d.m)/d.sd,-2.5,2.5):null};

/* ---- Hangi tip oyuncuyla daha iyi oynar: takımın oyununa göre değişir, isim verilmez ---- */
// Hücum presi: asıl ölçü hücum bölgesinde kazanılan top, genel top kazanma destekler. Savunma yardımı: top kazanma, müdahale, pas arası ve yerdeki mücadele
const tart=(p,a)=>{let t=0,b=0;for(const[q,g]of a){const v=yuz(p,q);if(v!=null){t+=g*v;b+=g}}return b?t/b:null},basPay=p=>tart(p,[['on3',.7],['recoveries',.3]]),yarPay=p=>tart(p,[['recoveries',.35],[TK,.25],['interceptions',.2],['yerde',.2]]);
function esTip(p,t,s,M){const k=kind(p.pos),ad=p.name.split(' ').at(-1),pas=M('successful_passes','successful_passes_accuracy'),kes=M('interceptions',TK,'recoveries'),hava=M('hava'),koru=M('clearances','blocked_shots'),hu=M('chances_created','expected_assists'),orta=M('crosses_succeeeded'),dr=M('drib'),rec=k==='am'||k==='st'?basPay(p)??.5:M('recoveries'),yar=yarPay(p)??.5,S=[];
 const kur=(a,b)=>S.push(['kur','Geriden oyun kuran takımda',a,b]),kap=(a,b)=>S.push(['kap','Kapanan, geride savunan takımda',a,b]),bas=(a,b)=>S.push(['bas','Önde basan takımda',a,b]);let baslik='Hangi tip oyuncularla daha iyi oynar?';
 if(k==='cb'){baslik='Hangi tip stoperle daha iyi oynar?';
  if(pas<=.45)kur('Pas becerisi yüksek bir stoper şart',`Oyun kurma ${ad} için güçlü bir yön değil. Topu yanındaki kullanmalı, o savunmaya odaklanmalı.`);else if(pas>=.67)kur(hava<=.45?'Hava topuna hakim, savunmacı bir stoper':'Yerini koruyan, savunmacı bir stoper',`Oyunu ${ad} kurabilir, yanındakinin pası ikinci planda kalır.`);else kur('Pası düzgün, topla rahat bir stoper','Oyun kurma yükünü paylaşmaları gerekir, tek başına taşıyacak kadar öne çıkmıyor.');
  if(hava>=.6||koru>=.6)kap('Öne çıkıp müdahale eden, kesici bir stoper',`${ad} ${hava>=.6&&koru>=.6?'hava topunda ve uzaklaştırmada':hava>=.6?'hava topunda':'uzaklaştırma ve şut engellemede'} güçlü, ceza sahasını o korur.`);else if(kes>=.6)kap('Hava topunda ve uzaklaştırmada güçlü bir stoper',`${ad} kesici özelliğiyle öne çıkar, yanındaki ceza sahasını korumalı.`);else kap('Hava topunda güçlü, ceza sahasını koruyan bir stoper',`${ad} ${kes>=.45?'bu alanlarda orta düzeyde':'savunma sayılarında öne çıkmıyor'}, savunma yükünü paylaşacağı biri gerekir.`);
  if(kes<=.45)bas('Öne çıkıp top kazanan, kesici bir stoper',`${ad} yerini korumalı, ilk müdahaleyi yanındaki yapmalı.`);else if(kes>=.62)bas('Yerini koruyup arkasını toplayan bir stoper',`İlk müdahaleyi ${ad} yapabilir, arkasında kalan alanı yanındaki kapatmalı.`);else bas('Pas arası ve müdahalesi iyi bir stoper','Öne çıkma işini sırayla yapabilecekleri, dengeli bir ikili olmalı.')}
 else if(k==='fb'){baslik='Önünde hangi tip kanatla daha iyi oynar?';
  if(Math.max(orta||0,hu||0)>=.6)kur('İçeri dönen, çizgiyi ona bırakan bir kanat',`${ad} dışarıdan bindirip orta ve pasla katkı verir.`);else kur('Çizgide kalan, adam eksilten bir kanat',`${ad} hücumda fark yaratan bir bek değil, genişliği önündeki sağlamalı.`);
  if(kes<=.45)kap('Savunmaya dönen, çalışkan bir kanat',`${ad} savunma sayılarında geride, ikinci adam gerekir.`);else kap('Topu ileri taşıyan bir kanat',`${ad} arkada dengeyi sağlar, önündeki kontraya çıkabilir.`);
  if(rec<=.45)bas('Önde çok top kazanan bir kanat',`${ad} az top kazanıyor, baskıyı önündeki başlatmalı.`);else bas('Birebirde güçlü bir kanat',`${ad} topu kazandığında hemen ileri oynayabileceği biri olmalı.`)}
 else if(k==='mid'){baslik='Yanında hangi tip orta sahayla daha iyi oynar?';
  if(pas<=.45)kur('Oyunu kuran, pası güçlü bir orta saha şart',`Oyun kurma ${ad} için güçlü bir yön değil, topu yanındaki kullanmalı.`);else if(pas>=.67)kur(kes>=.6?'Hücuma çıkan, pozisyon hazırlayan bir orta saha':'Top kazanan, alan kapatan bir orta saha',kes>=.6?`${ad} hem oyunu kurar hem dengeyi korur.`:`Oyunu ${ad} kurar, arkasını yanındaki toplar.`);else kur('Pası düzgün, oyunu paylaşan bir orta saha',`${ad} oyunu tek başına kuracak kadar öne çıkmıyor.`);
  if(kes>=.6)kap('Topu ileri taşıyan ya da uzun pas atan bir orta saha',`${ad} kesici özelliğiyle öne çıkar, kazanılan topu yanındaki ileri götürmeli.`);else kap('Savunmanın önünü kapatan, kesici bir orta saha',`${ad} top kazanmada öne çıkmıyor, savunma yükünü yanındaki almalı.`);
  if(rec<=.45&&M('on3')>=.67)bas('Arkasını toplayan, çok top kazanan bir orta saha',`${ad} önde baskıya katılıp top kapabiliyor, arkasında kalan alanı yanındaki kapatmalı.`);else if(rec<=.45)bas('Çok top kazanan, geniş alan kapatan bir orta saha',`${ad} az top kazanıyor, baskının gücü yanındakinden gelmeli.`);else bas('Topu kazandıktan sonra hızlı ve doğru oynayan bir orta saha',`Topu ${ad} kazanabilir, sonrasını yanındaki yönetmeli.`)}
 else if(k==='am'){const kan=p.pos!=='centerattackingmidfielder';
  if(kan){if(orta>=.62)kur('Hava topunda güçlü bir santrafor','Ortalarının gole dönmesi buna bağlı.');else if(dr>=.6)kur('Dışarıdan bindiren bir bek',`${ad} içeri dönüp adam eksiltirken çizgiyi bek doldurmalı.`);else kur('Çizgide oynayan, orta açan bir bek',`${ad} çalımla fark yaratmıyor, pas seçeneğine ihtiyacı var.`);if(yar<=.45)kap('Savunması güçlü, geride kalan bir bek',`${ad} savunmaya az katkı veriyor, arkasını bek kapatmalı.`);else kap('Topu tutup ona oynayan bir santrafor',`${ad} savunmaya yardım eder, çıkışta topu tutan biri gerekir.`)}
  else{if(hu>=.6)kur('Ceza sahasında bitiren bir santrafor',`Son pası ${ad} atar, önündeki golcü olmalı.`);else kur('Oyunu kuran orta sahalar',`${ad} pozisyon hazırlamada öne çıkmıyor, topu ona ceza sahasına yakın vermeliler.`);if(yar<=.45)kap('Arkasında çok koşan, top kazanan iki orta saha',`${ad} savunma yükünü az alıyor.`);else kap('Topu tutan, duvar olan bir santrafor',`${ad} arkadan gelip pozisyona girebilir.`)}
  if(rec<=.45)bas('Önde çok basan bir santrafor ve orta saha',`${ad} önde az top kazanıyor, baskıyı arkadaşları başlatmalı.`);else bas('Top kazanıldığında ceza sahasına koşan bir santrafor',`${ad} baskıya katılıyor, kazandığı topu değerlendirecek biri olmalı.`)}
 else if(k==='st'){const bag=M('chances_created','successful_passes');baslik='Hangi tip hücumcularla daha iyi oynar?';
  if(bag<=.5)kur('Pozisyon hazırlayan bir on numara ya da kanat',`${ad} oyun kuran bir forvet değil, son pası arkadaşları atmalı.`);else kur('Ceza sahasına koşan, gol atan kanatlar',`${ad} geriye gelip arkadaşlarını oyuna sokabilir.`);
  if(hava>=.6)kap('İkinci topları toplayan hareketli bir hücumcu',`Uzun toplarda ${ad} hedef olur, indirdiği topu alan biri gerekir.`);else kap('Topu taşıyan, adam eksilten kanatlar',`${ad} uzun toplarda hedef değil, top ona yerden gelmeli.`);
  if(rec<=.45)bas('Önde çok basan kanatlar ve on numara',`${ad} önde az top kazanıyor, baskının yükünü onlar almalı.`);else bas('Kapılan topu hemen ona oynayan bir on numara',`İlk baskıyı ${ad} yapabilir.`)}
 else{const acc=M('successful_passes_accuracy'),cik=M('keeper_sweeper'),yuk=M('keeper_high_claim');baslik='Önünde hangi tip stoperlerle daha iyi oynar?';
  if(acc<=.45)kur('Topla rahat, oyunu kuran stoperler şart',`Kısa pasla başlamak ${ad} için güçlü bir yön değil.`);else kur('Açılıp pas seçeneği veren stoperler',`${ad} kısa pasla oyunu başlatabilir.`);
  if(yuk<=.5)kap('Hava topuna hakim stoperler',`${ad} yan toplara az çıkıyor, kornerleri onlar karşılamalı.`);else kap('Şut önüne geçen, ceza sahasını koruyan stoperler',`Yan toplarda ${ad} zaten yardımcı oluyor.`);
  if(cik<=.5)bas('Yerini koruyan, arkasını toplayan stoperler',`${ad} kalesinden az çıkıyor, savunma arkası onlara kalır.`);else bas('Öne çıkıp top kazanan stoperler',`${ad} savunma arkasını süpürebilir.`)}
 const uy={kur:cok(s.top),kap:az(s.top)||az(s.pres),bas:cok(s.pres)};return{baslik,S:S.map(x=>[...x,!!uy[x[0]]]).sort((a,b)=>b[4]-a[4])}}

const havaT=p=>`Girdiği hava mücadelelerinin %${nf(pv(p,'hava'),0)} kadarını kazanıyor (${sayimTxt(p,'hava')}).`,calimT=p=>p.s===NOW?`Çalımlarının %${nf(pv(p,'drib'),0)} kadarı başarılı (${sayimTxt(p,'drib')}).`:`90 dakikada ${nf(pv(p,'dribbles_succeeded'))} başarılı çalım.`;
const KAPALI='Kapanan rakiplere karşı';
function kullanim(p,t,s,w){const y=Object.fromEntries(TSET[kind(p.pos)].map(k=>[k,yuz(p,k)??NaN])),G=(k,e=.67)=>y[k]!=null&&y[k]>=e,Z=(k,e=.33)=>y[k]!=null&&y[k]<=e,M=(...k)=>ort(k.map(x=>y[x]).filter(x=>x>=0))??NaN,xg=pv(p,'non_penalty_xg')!=null?`, penaltısız xG ${nf(pv(p,'non_penalty_xg'))}`:'',U=[],R=[],u=(s,a,b)=>U.push([s,a,b]),r=(s,a,b)=>R.push([s,a,b]),k=kind(p.pos),n=t.name,sy=(k,ek='')=>`${ilk(low(k))} ${val(pv(p,k),isPct(k))}${ek}`,top=cok(s.top),geri=az(s.top)||az(s.pres),pres=cok(s.pres),BEK=['leftback','rightback'],KANAT=['leftwinger','rightwinger'],ORTA=['centermidfielder','centerdefensivemidfielder'],pas=M('successful_passes','successful_passes_accuracy'),def=M('recoveries','interceptions',TK),CAL=G('drib')&&(denPct(p,'drib')??1)>=.4,
  on=pv(p,'on3'),bas=basPay(p),yar=yarPay(p),basT=on!=null?`90 dakikada hücum bölgesinde ${nf(on)}, toplamda ${nf(pv(p,'recoveries'))} top kazanıyor.`:`90 dakikada ${nf(pv(p,'recoveries'))} top kazanıyor.`,yarT=[['top kazanma','recoveries',0],['topa müdahale',TK,0],['pas arası','interceptions',0],['yerde kazanılan mücadele','yerde',1]].filter(q=>pv(p,q[1])!=null).map(([a,q,y])=>`${a} ${y?'%':''}${nf(pv(p,q),y?0:undefined)}`).join(', ');
 if(k==='cb'){
  const iyiPas=pas>=.6,uz=y.long_balls_accurate;
  if(iyiPas&&uz>=.7&&!az(s.uzun))u(5,'Hem kısa hem uzun pasla oyun kurabilir',`${sy('successful_passes_accuracy')}, isabetli uzun pas ${nf(pv(p,'long_balls_accurate'))}. Hücumu geriden başlatma işi ona verilebilir.`);
  else if(iyiPas)u(5,'Oyunu kısa, ayağa paslarla başlatmalı',`${sy('successful_passes')}, pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}. ${az(s.uzun)?`${n} zaten kısa paslarla oyun kuruyor, uzun pas sayısı burada belirleyici değil.`:uz<=.4?'Uzun oyun kurulumu ona bırakılmamalı.':'Topla rahat olduğu için geride sorumluluk alabilir.'}`);
  else if(uz>=.7)u(3,'Uzun pasla hücumu başlatabilir',`90 dakikada ${nf(pv(p,'long_balls_accurate'))} isabetli uzun pas atıyor.${az(s.uzun)?` ${n} bunu az kullanıyor, takım için yeni bir seçenek olur.`:''}`);
  if(pas<=.33)r(top?5:2,'Oyun kurulumu ona bırakılmamalı',`Pas sayısı ve isabeti mevkidaşlarının gerisinde.${top?` ${n} topa çok sahip olduğu için bu daha çok göze batar.`:''}`);
  if(G('hava'))u(4.5,'Duran toplarda ve yan toplarda üstünlük sağlar',`${havaT(p)} Hem savunmada hem rakip kalede kornerlerde kullanılmalı.`);
  if(iyiPas&&!az(s.top)&&(G('hava')||top))u(top?4:2.5,`${KAPALI} iyi olma potansiyeli var`,G('hava')?'Topu rahat kullanıyor ve kornerlerde hava topu tehdidi ekliyor.':'Önde oynanan maçlarda topu dolaştırmakta zorlanmaz.');
  if(G('interceptions'))u(pres||top?4.2:3,'Öne çıkıp rakibin paslarını kesebilir',`Pas arasında mevkidaşlarının üst sıralarında (${nf(pv(p,'interceptions'))}). Rakibin ileri paslarını kesme işi ona verilebilir.`);
  if(M('recoveries',TK)>=.68)u(pres?4:3,'Rakibin üstüne çıkan, ilk müdahaleyi yapan stoper olabilir',`${sy('recoveries')}, topa müdahale ${nf(pv(p,TK))}.`);
  if(M('clearances','blocked_shots')>=.68)u(geri?4.5:2,'Ceza sahasını koruyan geride savunmaya uygun',`${sy('clearances')}, şut engelleme ${nf(pv(p,'blocked_shots'))}.${top?' Öndeyken skoru korumak için işe yarar.':''}`);
  if(Z('interceptions'))r(top||pres?4.5:3,'Araya girip pas kesmesi beklenmemeli',`90 dakikada ${nf(pv(p,'interceptions'))} pas arası, mevkisinin alt sıralarında. Pası kesme işini yanındaki stoper ya da önündeki orta saha almalı.`);
  if(Z('hava'))r(4,'Yan toplarda yalnız bırakılmamalı',`${havaT(p)}`);
  if(M('recoveries',TK)<=.33&&!az(s.pres))r(pres?4.5:2.5,'Öne çıkıp top kapması beklenmemeli',`${sy('recoveries')}, topa müdahale ${nf(pv(p,TK))}. Geride kalıp alanı kapatan stoper olmalı.`);
  if(geri&&M('clearances','blocked_shots')<=.33)r(3.5,'Ceza sahasında uzun süre savunma yapmak zorlayabilir',`${sy('clearances')}, şut engelleme ${nf(pv(p,'blocked_shots'))}.`);
  if(cok(s.uzun)&&uz<=.33)r(3,'Uzun oyun ona göre değil',`${n} uzun pası sık kullanıyor, oyuncunun isabetli uzun pası ise az (${nf(pv(p,'long_balls_accurate'))}).`);
  if(G('yenen')&&y.yerde>=.45)u(pres||top?4.4:3.4,'Rakip forvetle birebir bırakılabilir',`90 dakikada yalnızca ${nf(pv(p,'yenen'))} kez çalım yiyor, yerdeki mücadelelerin %${nf(pv(p,'yerde'),0)} kadarını kazanıyor.${top||pres?` ${n} önde oynadığı için bu değerli.`:''}`);
  if(Z('yenen'))r(pres||top?4.7:3.7,'Birebirde geçilme riski var',`90 dakikada ${nf(pv(p,'yenen'))} kez çalım yiyor, mevkisinin yüksek sayılarından. Önüne ya da yanına destek gerekir.`);
  if(G('son3',.75)&&top)u(3.9,'Topu doğrudan rakip yarı sahaya taşıyabilir',`90 dakikada son bölgeye ${nf(pv(p,'son3'))} pas atıyor.`);}
 else if(k==='fb'){
  const hu=M('chances_created','expected_assists');
  if(G('crosses_succeeeded'))u(cok(s.orta)?5:4,'Çizgiye inip orta açmalı',`90 dakikada ${nf(pv(p,'crosses_succeeeded'))} isabetli orta.${az(s.orta)?` ${n} az orta açıyor, takıma yeni bir yol ekler.`:''}`);
  if(hu>=.67)u(4,'Hücuma katılma izni verilmeli',`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.${top?' Kapanan rakiplere karşı ek pas seçeneği olur.':''}`);
  if(CAL)u(cok(s.kontra)?4:3,'Topu taşıyarak hücumu başlatabilir',`${calimT(p)} Önünde boş alan bulduğunda etkili.`);
  if(pas>=.67)u(top?4.3:2.5,'Ortaya gelip pas oyununa katılabilir',`${sy('successful_passes')}, pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.`);
  if(def>=.64)u(3.8,'Rakibin en iyi kanadına karşı kullanılabilir',`${sy('recoveries')}, pas arası ${nf(pv(p,'interceptions'))}, topa müdahale ${nf(pv(p,TK))}.`);
  if(G('yenen')&&y.yerde>=.45)u(4.1,'Kanadını birebirde tek başına savunabilir',`90 dakikada ${nf(pv(p,'yenen'))} kez çalım yiyor, yerdeki mücadelelerin %${nf(pv(p,'yerde'),0)} kadarını kazanıyor.`);
  if(Z('yenen'))r(4.6,'Çalımcı kanatlara karşı destek almalı',`90 dakikada ${nf(pv(p,'yenen'))} kez çalım yiyor, mevkisinin yüksek sayılarından.`);
  if(def<=.36)r(pres||top?4.5:4,'Savunmada desteğe ihtiyacı olabilir',`Top kazanma ve müdahale sayıları mevkisinde düşük.`);
  if(Z('crosses_succeeeded')&&hu<.5)r(cok(s.orta)?4:2,'Ondan çok orta beklenmemeli',`90 dakikada ${nf(pv(p,'crosses_succeeeded'))} isabetli orta. İçeri dönüp pas vermesi daha doğru.`);
  if(pas<=.33)r(top?4:2,'Baskı altında oyun kurmamalı',`Pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}. Top ona geldiğinde yakın pas seçeneği gerekir.`);
  if(hu<=.3&&Z('drib'))r(top?3.5:2,'Hücumda fark yaratması beklenmemeli','Pozisyon hazırlama ve adam eksiltme sayıları düşük, geride dengeyi koruyan bek olmalı.');
 }
 else if(k==='mid'){
  if(def>=.64)u(pres?5:4,'Savunmanın önünde top kesen rol ona verilmeli',`${sy('recoveries')}, pas arası ${nf(pv(p,'interceptions'))}, topa müdahale ${nf(pv(p,TK))}.`);
  if(pas>=.67)u(top?5:3.5,'Oyun onun üzerinden kurulabilir',`${sy('successful_passes')}, pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.${az(s.top)?` ${n} topu az tuttuğu için bu yönü daha az görünür.`:''}`);
  if(G('long_balls_accurate'))u(az(s.uzun)?2.5:4,'Uzun pasla oyunun yönünü değiştirebilir',`90 dakikada ${nf(pv(p,'long_balls_accurate'))} isabetli uzun pas.${az(s.uzun)?` ${n} bunu az kullanıyor.`:''}`);
  if(G('chances_created'))u(4.2,'Rakip ceza sahasına yakın oynamalı',`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.${top?' Kapanan rakiplere karşı değerli.':''}`);
  if(G('son3',.72))u(top?4.5:3.4,'Topu rakip ceza sahasına yaklaştıran pasları o atmalı',`90 dakikada son bölgeye ${nf(pv(p,'son3'))} pas atıyor.`);
  if(G('yerde',.72))u(3.3,'Orta sahadaki ikili mücadelelerde üstünlük sağlar',`Yerdeki mücadelelerin %${nf(pv(p,'yerde'),0)} kadarını kazanıyor.`);
  if(Z('yerde',.28))r(3.4,'Sert ve çekişmeli maçlarda zorlanabilir',`Yerdeki mücadelelerin %${nf(pv(p,'yerde'),0)} kadarını kazanıyor, mevkisinin alt sıralarında.`);
  if(G('on3')&&p.pos!=='centerdefensivemidfielder')u(pres?4.7:3.3,'Önde baskıda kullanılabilir',basT);
  if(CAL)u(3,'Rakibin presini topu taşıyarak kırabilir',calimT(p));
  if(G('hava'))u(2.8,'Duran toplarda ve ikinci toplarda avantaj sağlar',`${havaT(p)}`);
  if(def<=.36)r(pres||p.pos==='centerdefensivemidfielder'?5:3.8,'Savunmanın önünde tek başına bırakılmamalı',`Top kazanma ve müdahale sayıları mevkisinde düşük.${pres?` ${n} önde bastığı için açık büyüyebilir.`:''}`);
  if(pas<=.33)r(top?5:2.5,'Oyun kurma yükü ona verilmemeli',`${sy('successful_passes')}, pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.${top?` ${n} topa çok sahip oluyor, bu fark daha çok hissedilir.`:''}`);
  if(Z('chances_created')&&p.pos!=='centerdefensivemidfielder')r(top?3.5:2.5,`${KAPALI} kilidi açması beklenmemeli`,`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.`);
  if(Z('drib')&&pres&&Z('successful_passes_accuracy'))r(3,'Dar alanda baskı altında zorlanabilir','Hem adam eksiltme hem pas isabeti mevkisinin gerisinde.');}
 else if(k==='am'){const kan=p.pos!=='centerattackingmidfielder',gol=M('non_penalty_xg','touches_opp_box'),hz=M('chances_created','expected_assists');
  if(CAL)u(top?5:4,top?`${KAPALI} çalımıyla alan açabilir`:cok(s.kontra)?'Kontralarda topu o taşımalı':'Birebir bırakılmalı',calimT(p));
  if(gol>=.67)u(4.6,'Ceza sahasına koşu yapmalı, ikinci forvet gibi oynamalı',`${sy('touches_opp_box')}${xg}.`);
  if(G('gol90')&&!(gol>=.67))u(4,'Bitirici vuruşlar ona hazırlanmalı',`90 dakikada ${nf(pv(p,'gol90'))} penaltısız gol.`);
  if(hz>=.67)u(4.5,'Son pası o atmalı',`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.${kan?'':' Forvetin arkasında serbest oynamalı.'}`);
  if(kan&&G('crosses_succeeeded'))u(cok(s.orta)?4.4:3.4,'Çizgide kalıp orta açabilir',`90 dakikada ${nf(pv(p,'crosses_succeeeded'))} isabetli orta.`);
  if(bas>=.67)u(pres?4.5:2.6,'Önde preste kullanılmalı',basT);
  if(kan&&yar>=.67)u(geri?4.2:2.9,'Kanadında savunmaya da yardım eder',`90 dakikada ${yarT}.`);
  if(pas>=.67)u(top?3.8:2,'Dar alanda topu tutup pas oyununa katılabilir',`${sy('successful_passes')}, pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.`);
  if(bas!=null&&bas<=.33)r(pres?4.6:2.2,'Önde az top kazanıyor',`${basT} Bu sayı ne kadar koştuğunu değil, kaptığı topu gösterir.${pres?` ${n} önde bastığı için yükü arkadaşları almalı.`:''}`);
  if(kan&&yar!=null&&yar<=.33)r(geri?4.5:pres?3.9:2.9,'Savunma yardımı sınırlı kalabilir',`90 dakikada ${yarT}. Arkasındaki bek desteklenmeli.`);
  if(Z('drib'))r(top?4:2.5,top?`${KAPALI} çalımla alan açması beklenmemeli`:'Birebirde top ona bırakılmamalı',`${calimT(p)} Duvar pası ve koşularla beslenmeli.`);
  if(pas<=.33)r(top?3.8:2,'Kalabalıkta top kaybına dikkat',`Pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.`);
  if(gol<=.33)r(3.4,'Gol yükü ona verilmemeli',`${sy('touches_opp_box')}${xg}.`);
  if(hz<=.33)r(3,'Pozisyon hazırlayan rol ona göre değil',`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.`);
 }
 else if(k==='st'){const poz=M('non_penalty_xg','touches_opp_box'),bag=M('chances_created','successful_passes');
  if(poz>=.67)u(5,'Ceza sahasında beslenmeli',`${sy('touches_opp_box')}${xg}.${top?' Kapanan rakiplere karşı da pozisyona girebilir.':''}`);
  if(G('gol90')&&!(poz>=.67))u(4.4,'Son vuruşu yapan oyuncu olmalı',`90 dakikada ${nf(pv(p,'gol90'))} penaltısız gol. Ceza sahasında çok topla buluşmasa da sonuç alıyor.`);
  if(G('hava'))u(cok(s.orta)||cok(s.uzun)?4.8:3.6,'Orta ve uzun toplarda hedef oyuncu olabilir',`${havaT(p)}${az(s.orta)?` ${n} az orta açıyor, bu gücü kullanmak için kanatlardan daha çok orta gerekir.`:''}`);
  if(bag>=.67)u(top?4.2:3,'Geriye gelip arkadaşlarını oyuna sokabilir',`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.`);
  if(CAL)u(cok(s.kontra)?4.4:3.2,'Topla birebir kalması hedeflenmeli',`90 dakikada ${nf(pv(p,'dribbles_succeeded'))} başarılı çalım, santraforlar arasında üst sıralarda.`);
  if(bas>=.67)u(pres?4.4:2.6,'Önde preste ilk basan oyuncu olmalı',basT);
  if(y.gol90>=.67&&y.non_penalty_xg<=.5)r(3.5,'Gol sayısı bu tempoda sürmeyebilir',`Golleri, girdiği pozisyonların kalitesinin üstünde (90 dakikada ${nf(pv(p,'gol90'))} gol, ${nf(pv(p,'non_penalty_xg'))} xG).`);
  if(y.non_penalty_xg>=.6&&y.gol90<=.4)r(3.5,'Bitiriciliği geliştirmeli',`İyi pozisyona giriyor ama golü az (90 dakikada ${nf(pv(p,'non_penalty_xg'))} xG, ${nf(pv(p,'gol90'))} gol).`);
  if(bas!=null&&bas<=.33)r(pres?4.5:2,'Preste yükü arkadaşları almalı',`${basT}${pres?` ${n} önde bastığı için bu önemli.`:''}`);
  if(Z('hava'))r(cok(s.orta)||cok(s.uzun)?4.4:2.6,'Yüksek toplarla beslenmemeli',`${havaT(p)} Yerden ve ayağa oynanmalı.`);
  if(poz<=.33)r(top?4.4:3.6,top?`${KAPALI} etkisiz kalabilir`:'Tek başına gol yükünü taşıması zor',`${sy('touches_opp_box')}${xg}.`);
  if(bag<=.33)r(top?3.2:1.8,'Oyunu bağlaması beklenmemeli','Pas ve pozisyon hazırlama sayıları düşük, ceza sahasına yakın kalmalı.');}
 else{
  if(M('save_percentage','goals_prevented')>=.67)u(5,'Çok şut yenen maçlarda puan kazandırabilir',`Kurtarış yüzdesi %${nf(pv(p,'save_percentage'),0)}.${az(s.xga)?` ${n} zaten az pozisyon veriyor, farkı büyük maçlarda görülür.`:''}`);
  if(G('keeper_sweeper'))u(pres||top?4.6:3,'Önde kurulan savunmanın arkasını süpürebilir',`90 dakikada ${nf(pv(p,'keeper_sweeper'))} kez kalesinden çıkıyor.`);
  if(G('keeper_high_claim'))u(3.8,'Yan toplarda savunmayı rahatlatır',`90 dakikada ${nf(pv(p,'keeper_high_claim'))} yüksek top alıyor.`);
  if(G('successful_passes_accuracy'))u(top?4.5:2.8,'Oyunu geriden kısa pasla başlatabilir',`Pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.`);
  if(G('long_balls_accurate'))u(cok(s.uzun)||cok(s.kontra)?4.3:2.6,'Uzun pasla hızlı hücum başlatabilir',`90 dakikada ${nf(pv(p,'long_balls_accurate'))} isabetli uzun pas.`);
  if(M('save_percentage','goals_prevented')<=.33)r(5,'Kaleyi çok şuta açan oyun riskli olur',`Kurtarış yüzdesi %${nf(pv(p,'save_percentage'),0)}.`);
  if(Z('keeper_sweeper'))r(pres||top?4.4:2,'Savunma arkasına atılan toplara dikkat',`Kalesinden az çıkıyor (90 dakikada ${nf(pv(p,'keeper_sweeper'))}).${pres||top?` ${n} önde oynadığı için bu önemli.`:''}`);
  if(Z('keeper_high_claim'))r(3,'Kornerlerde stoperler daha çok iş almalı',`90 dakikada ${nf(pv(p,'keeper_high_claim'))} yüksek top alıyor.`);
  if(Z('successful_passes_accuracy')&&!cok(s.uzun))r(top?4:2,'Baskı altında kısa pasa zorlanmamalı',`Pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.`);}
 for(const m in y){const N=m==='goals_prevented'?null:m==='non_penalty_xg'?['xg','pozisyona girme']:NEED[m],q=N&&metric(N[0]),z=G(m)&&q&&!q.neu&&stat(t,q);if(z?.rank&&z.rank>z.total*2/3){u(4.7,`Takımın ${N[1]} eksiğini kapatabilir`,`${n} bu alanda ligde ${z.rank}. sırada, oyuncu ise mevkisinin üst sıralarında.`);break}}
 if(U.length<2){const b=Object.keys(y).filter(m=>!TERS[m]&&y[m]>=.5&&y[m]<.67&&w[m]>.7).sort((a,c)=>w[c]*y[c]-w[a]*y[a])[0];if(b)u(1,`En çok ${low(b)} yönünden yararlanılmalı`,`${sy(b)}. Mevkisinde ortalamanın biraz üstünde olduğu alan.`)}
 const sil=x=>/–/.test(x)?x.replace(/, [^,.]* –(?=[.,])/g,'').replace(/90 dakikada –[^.]*\./,'Bu alanda kayda geçen sayısı çok az.').replace(/[^.]* –[^.]*\.\s*/g,'').trim():x,sir=a=>a.sort((a,b)=>b[0]-a[0]).map(x=>[x[0],x[1],sil(x[2])]);return{y,U:sir(U).slice(0,4),R:sir(R).slice(0,3),es:esTip(p,t,s,M)}}

/* ---- Sonuç: oyuna uyum ve mevcut oyunculara göre katkı ---- */
function uyum(p,l,tid,hs=p.s){return inLeague(l,hs,()=>{const t=team(tid);if(!t||!solid(p)||!POS[p.pos]||peers(p).length<8)return null;const s=stil(t),w=onem(p.pos,s),K=kullanim(p,t,s,w),ks=Object.keys(w).filter(k=>K.y[k]>=0);if(ks.length<4)return null;const top=ks.reduce((a,k)=>a+w[k],0);let f=ks.reduce((a,k)=>a+w[k]*K.y[k],0)/top;
 const F=l==='tr'?LINEUP_DATA[hs]?.teams[tid]:null,d=F?.formations?.[0],g=SHAPES[p.pos];if(d&&d.count/F.matches.length>=.4&&g&&!g.test(d.name)){f-=.12;K.R.unshift([6,'Dizilişte doğal yeri yok',`Takım en çok ${d.name} oynuyor (${F.matches.length} maçın ${d.count} tanesi), bu dizilişte ${p.role.toLocaleLowerCase('tr')} bulunmuyor.`]);K.R.length=Math.min(3,K.R.length)}
 const M=kadrosu(l,hs,tid).filter(q=>q.key!==p.key&&fotId(q)!==fotId(p)&&q.pos===p.pos&&q.r&&(q.minutes90||0)>=180),lf=x=>x===l?0:sik(((seviye(x)??6)-(seviye(l)??6))*.22,-.8,.8),fark=lf(p.l);let a=0,b=0,kd=0,kw=0;for(const k of ks){const z=zz(p,k);if(z==null)continue;kd+=w[k]*z;kw+=w[k];let m=0;if(M.length){const V=M.map(q=>{const v=zz(q,k);return[v==null?null:v+lf(q.l),q.minutes90]}).filter(x=>x[0]!=null),mm=V.reduce((s,x)=>s+x[1],0);if(!mm)continue;m=V.reduce((s,x)=>s+x[0]*x[1],0)/mm}a+=w[k]*sik(z-m,-2,2);b+=w[k]}const c=b?a/b+fark:null;
 return{t,s,w,y:K.y,kul:K.U,risk:K.R,es:K.es,puan:f,kat:c,dz:kw?kd/kw+fark:null,bos:!M.length,fark,fit:f>=.58?'Yüksek':f>=.43?'Orta':'Düşük',ton:f>=.58?'good':f>=.43?'':'bad',text:stilText(t,s)}})}
/* ---- Takımdaki rolü: mevcut mevkidaşlarına göre yeri, oyuna uyumu, 24 yaş altında ayrıca gelişim işaretleri ---- */
const GENC=24,dogum=p=>globalThis.KISI?.[p.l]?.[fotId(p)]?.d||globalThis.DUNYA?.find(x=>String(x[0])===String(fotId(p)))?.[8]||null;
// Eski sezonda o sezonun ortasındaki (1 Ocak) yaş
const refGun=p=>{if(p.s===NOW)return new Date();const y=+(String(p.s).match(/\d{4}/)||[])[0];return y?new Date(Date.UTC(y+1,0,1)):null};
function yasi(p){const d=dogum(p),r=refGun(p);if(!d||!r)return null;const a=+d.slice(0,4),m=+d.slice(5,7)-1,g=+d.slice(8,10),y=r.getFullYear()-a-(r.getMonth()<m||r.getMonth()===m&&r.getDate()<g?1:0);return y>=14&&y<50?y:null}
// Son bir yılda piyasa değeri kaç katına çıktı
function degerArtis(p){const M=globalThis.KISI?.[p.l]?.[fotId(p)]?.m,r=refGun(p);if(!M?.length||!r)return null;const a=s=>+s.slice(0,4)*12+ +s.slice(5,7),n=r.getFullYear()*12+r.getMonth()+1,x=M.filter(m=>a(m[0])<=n),s=x.at(-1);if(!s||n-a(s[0])>9)return null;const e=x.filter(m=>a(s[0])-a(m[0])>=9).at(-1);return e&&e[1]&&a(s[0])-a(e[0])<=20?s[1]/e[1]:null}
const enCokDk=new Map(),ligDk=p=>{const k=p.l+p.s;if(!enCokDk.has(k))enCokDk.set(k,Math.max(1,...pool(p.l,p.s).map(q=>q.minutes90||0)));return enCokDk.get(k)};
function rol(p,u){if(!u||u.kat==null)return null;const c=u.kat,T=u.t.name,y=yasi(p),g=y!=null&&y<GENC,S=(ad,ton,not)=>({ad,ton,not,y,genc:g});
 if(u.bos)return c>=.1?S('Boş mevkiye güçlü aday','good',`${T} kadrosunda bu mevkide süre alan başka oyuncu yok, doğrudan ilk 11’e girebilir.`):S('Boş mevkiyi doldurur','',`${T} kadrosunda bu mevkide süre alan başka oyuncu yok.`);
 if(c>=.3)return S('İlk 11’i güçlendirir','good',`${g?`${y} yaşında olmasına rağmen sayıları`:'Sayıları'} bu mevkide oynayanların önünde.`);
 if(c>=-.2)return S('İlk 11 için yarışır','',`${g?`${y} yaşında ve sayıları şimdiden`:'Sayıları'} bu mevkide oynayanlarla aynı düzeyde.`);
 const dk=p.minutes90||0,pay=dk/ligDk(p),art=degerArtis(p),N=[pay>=.55&&`liginde ${nf(dk)} dakikayla düzenli oynuyor`,u.dz-u.fark>=.05&&'kendi ligindeki mevkidaşlarının ortalamasının üzerinde',art>=1.25&&'piyasa değeri son bir yılda yükseldi'].filter(Boolean);
 // Gelişim puanı: kendi düzeyi (lig seviyesi dahil), yaşı, süresi, değerindeki değişim
 const gel=g?(u.dz??-1)+(GENC-y)*.08+(pay>=.55?.2:0)+(art==null?0:art>=1.25?.25:art<.8?-.15:0):null,pot=g&&gel>=.15&&N.length>0&&(art>=1.25||u.dz-u.fark>=.05),yakin=c+(sik(u.puan,.2,.75)-.43)*(u.puan<.43?3:1.5)>=-.6;
 if(yakin)return S(pot?'Potansiyelli bir alternatif':'İyi bir alternatif','good',`Sayıları bu mevkide oynayanların biraz gerisinde, kadroda ilk 11’i zorlayan bir yedek olabilir.${pot?` ${y} yaşında, gelişime de açık: ${andList(N)}.`:''}`);
 if(pot)return S('Gelişime açık, potansiyelli','good',`${y} yaşında: ${andList(N)}. Bugün ilk 11 için erken, iyi bir yedek olarak başlayabilir.`);
 if(g)return S('Gelecek için izlenebilir','',`${y} yaşında. Bugün bu mevkide oynayanların gerisinde, sayılarının gelişmesini beklemek gerekiyor.`);
 return S('Kadroya katkısı sınırlı','bad',`Sayıları bu mevkide oynayanların gerisinde${u.fit==='Düşük'?' ve takımın oyununa da tam uymuyor':''}.`)}
// 24 yaş altında düşük uyum bir hüküm gibi yazılmaz
const uyumAd=(f,genc)=>f==='Düşük'&&genc?'Zamanla uyum sağlayabilir':f;
function uyumKart(p,u,baslik){const li=(a,c)=>a.map(x=>`<li class="${c}"><b>${e(x[1])}</b><small>${e(x[2])}</small></li>`).join('');return `<section class="sec"><h2>${baslik}</h2>${u.text?`<p>${e(u.text)}</p>`:''}<div class="two"><div><h3>En verimli kullanım</h3><ul class="tr">${li(u.kul,'up')||'<li>Öne çıkan tek bir yönü yok, dengeli bir rolde kullanılmalı.</li>'}</ul></div><div><h3>Dikkat edilecekler</h3><ul class="tr">${li(u.risk,'dn')||'<li>Takımın oyunu için belirgin bir risk görünmüyor.</li>'}</ul></div></div><h3>${u.es.baslik}</h3><ul class="es">${u.es.S.map(x=>`<li class="${x[4]?'bu':''}"><small>${x[1]}${x[4]?`, ${e(u.t.name)} böyle oynuyor`:''}</small><b>${e(x[2])}</b><span>${e(x[3])}</span></li>`).join('')}</ul></section>`}

/* ---- Mevki seçimi: oyuncu, seçilen mevkide oynayanlarla karşılaştırılır ---- */
let mevkiSec={};try{mevkiSec=JSON.parse(localStorage.getItem('halfspace-mevki')||'{}')||{}}catch{}
const mevkiAd=p=>p.l+':'+(p.r?.id||p.key);
function mevkili(p){if(!p||p.s!==NOW||p.gk||p.asil)return p;const m=mevkiSec[mevkiAd(p)];return !m||m===p.pos||!POS[m]?p:{...p,pos:m,role:POS[m],asil:p.pos}}
function mevkiYaz(p,m){const a=mevkiAd(p);if(m===(p.asil||p.pos))delete mevkiSec[a];else mevkiSec[a]=m;try{localStorage.setItem('halfspace-mevki',JSON.stringify(mevkiSec))}catch{}}
// 8 numaraların kaynakta ofansif orta saha yazılan maçları merkez orta sahaya eklenir
function mevkiler(p){if(globalThis.DET?.[p.l]?.yer)return Object.entries(yerler(p.l,p.r||p)||{}).filter(x=>POS[x[0]]).sort((a,b)=>b[1]-a[1]);const o={};for(const[k,n]of globalThis.MEVKI?.[p.l]?.[fotId(p)]||[]){let m=SAME[k]||k;if(p.sekiz&&m==='centerattackingmidfielder')m='centermidfielder';if(POS[m])o[m]=(o[m]||0)+n}return Object.entries(o).sort((a,b)=>b[1]-a[1])}
// Oynadığı mevkiler maç sayısıyla, diğerleri ayrı grupta
function mevkiKutu(p,id){if(p.gk||p.s!==NOW||!p.r)return '';const a=p.asil||p.pos,M=mevkiler(p).filter(x=>x[0]!=='keeper_long'),var_=new Set([a,...M.map(x=>x[0])]),s=(k,t)=>`<option value="${k}" ${k===p.pos?'selected':''}>${t}</option>`,ilkler=[...(M.some(x=>x[0]===a)?[]:[[a,0]]),...M];return `<label class="mevki" for="${id}"><span>Hangi mevkide değerlendirilsin?</span><select id="${id}"><optgroup label="Bu sezon ilk 11’de oynadığı">${ilkler.map(([k,n])=>s(k,POS[k]+(n?` (${n} maç)`:''))).join('')}</optgroup><optgroup label="Diğer mevkiler">${Object.keys(POS).filter(k=>k!=='keeper_long'&&!var_.has(k)).map(k=>s(k,POS[k])).join('')}</optgroup></select></label>`}
const mevkiNot=p=>p.asil?`<p class="note"><span>${e(p.name)} burada ${e(p.role.toLocaleLowerCase('tr'))} olarak değerlendiriliyor. Sayıları ise bu sezon ağırlıklı olarak ${e(POS[p.asil].toLocaleLowerCase('tr'))} oynarken oluştu, başka mevkide değişebilir.</span></p>`:'';

/* ---- Oyuncu alternatifleri: bütün liglerdeki mevkidaşlar (data/dunya.js) ---- */
// Benzerlik, kendi ligindeki yüzdeliklerin yakınlığıdır. Oyuncunun liginden zayıf ligler seviye farkı kadar geriye düşer.
function alternatif(p,n=5,atla=()=>false){if(!globalThis.DUNYA||!solid(p))return [];const ks=TSET[kind(p.pos)],T=Object.fromEntries(traits(p).map(x=>[x.k,x.pct])),K=ks.filter(k=>T[k]!=null);if(K.length<5)return [];const gor=new Set([p.r.id]),o=[],PD=DUNYA.find(x=>x[0]===p.r.id)?.[6];for(const[id,l,key,ad,tk,pos,dg,dt,y]of DUNYA){if(pos!==p.pos||gor.has(id)||p.s!==NOW&&ad===p.name||atla(key,l,id))continue;const v=y.split(',').map(x=>x===''?null:+x/100),c=K.filter(k=>v[ks.indexOf(k)]!=null);if(c.length<5||c.length<K.length*.7)continue;const b=k=>v[ks.indexOf(k)],d=Math.sqrt(c.reduce((s,k)=>s+(T[k]-b(k))**2,0)/c.length),fark=Math.max(0,(seviye(p.l)??5)-(seviye(l)??5));o.push({id,l,key,ad,tk,dg,dt,score:1-d,sira:1-d-.02*fark-(PD?.015*sik(Math.log2(PD/Math.max(dg,100)),0,6):0),same:c.filter(k=>T[k]>=.65&&b(k)>=.65).sort((x,y)=>T[y]+b(y)-T[x]-b(x)).slice(0,3),diff:c.map(k=>[k,b(k)-T[k]]).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]))[0]})}o.sort((a,b)=>b.sira-a.sira);const s=[];for(const x of o){if(gor.has(x.id))continue;gor.add(x.id);s.push(x);if(s.length===n)break}return s.sort((a,b)=>b.score-a.score)}
const altKart=(x,alt='')=>`<div class="fm"><div><div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><a class="tl" href="${link('profil',x.key,x.l,NOW)}">${badge({name:x.tk})}<span class="name-w">${e(x.ad)}</span></a><b class="sim">%${Math.round(100*x.score)}</b></div><small>${e(x.tk)}, ${LEAGUES[x.l]}${x.dt||x.dg?'<br>':''}${[x.dt&&yas(x.dt)+' yaşında',x.dg&&euro(x.dg*1e3)].filter(Boolean).join(', ')}</small></div><p class="sm">${x.same.length?`Ortak güçlü yanları: ${e(andList(x.same.map(k=>TERS[k]?'birebirde geçilmeme':low(k))))}.`:'Genel profilleri birbirine yakın.'}${Math.abs(x.diff[1])>=.2?` En büyük fark: ${e(low(x.diff[0]))} (${TERS[x.diff[0]]?x.diff[1]>0?'daha az':'daha çok':x.diff[1]>0?'daha yüksek':'daha düşük'}).`:''}</p>${alt}</div>`;
const ALTNOT='25 ligde aynı mevkide oynayanlar arasından seçilir. Yüzde, oyun tarzının ne kadar benzediğini gösterir, kalitesini değil. Seçerken lig seviyesi ve piyasa değeri de hesaba katılır, çok alt seviyedeki benzerler geriye düşer.';

/* ---- Yeni ligdeki beklenen sırası ---- */
// Katsayılar 2022/23–2026/27 arasında lig değiştiren 1.904 oyuncunun önceki ve sonraki sezonundan (Ocak 2027): [eski sayının payı, lig seviyesi farkının payı, sabit, hata]
const GEC={h:[.46,.15,.02,.87],p:[.53,.13,.07,.8],s:[.41,0,-.03,.87],d:[.59,.06,-.04,.78]},GECT={chances_created:'h',expected_assists:'h',non_penalty_xg:'h',shots:'h',touches_opp_box:'h',crosses_succeeeded:'h',successful_passes:'p',successful_passes_accuracy:'p',long_balls_accurate:'p',son3:'p',drib:'d'};
const YERK={cb:['hava','yerde','yenen','interceptions',TK,'clearances','successful_passes_accuracy','long_balls_accurate'],fb:['crosses_succeeeded','chances_created','drib',TK,'interceptions','yenen','successful_passes_accuracy','son3'],mid:['successful_passes','successful_passes_accuracy','son3','chances_created','recoveries','interceptions',TK,'drib'],am:['non_penalty_xg','shots','touches_opp_box','chances_created','drib','crosses_succeeeded','successful_passes_accuracy','recoveries'],st:['non_penalty_xg','shots','touches_opp_box','hava','chances_created','drib','successful_passes','on3']};
function yeniYer(p,l){if(p.l===l||p.gk||!solid(p)||!YERK[kind(p.pos)]||peers(p).length<8)return null;const P=pool(l,NOW).filter(q=>q.pos===p.pos&&solid(q)),seen=new Set(),H=P.filter(q=>fotId(q)!==fotId(p)&&!seen.has(q.r.id)&&seen.add(q.r.id));if(H.length<12)return null;const f=(seviye(p.l)??5)-(seviye(l)??5),n=H.length+1,o=[];
 for(const k of YERK[kind(p.pos)]){const z=zz(p,k),pc=yuz(p,k),V=H.map(q=>zz(q,k)).filter(x=>x!=null);if(z==null||pc==null||V.length<12||k==='hava'&&(denPct(p,k)??1)<.15)continue;const[a,b,c,sd]=GEC[GECT[k]||'s'],m=a*z+b*f+c,yer=x=>1+Math.round(V.filter(v=>v>x).length*(n-1)/V.length);o.push({k,n,bas:yer(m),iyi:yer(m+.6745*sd),kotu:yer(m-.6745*sd),eski:1+Math.round((1-pc)*(peers(p).length-1)),en:peers(p).length})}
 return o.length<4?null:{f,n,L:o.sort((x,y)=>x.bas-y.bas)}}
function yerKart(p,l){const Y=yeniYer(p,l);if(!Y)return '';const de=LOC[l].slice(0,-2),rl=p.role.toLocaleLowerCase('tr'),ad=p.name.split(' ').at(-1),X=x=>100*(1-(x-1)/(Y.n-1)),yb=k=>k==='yenen'?'Birebirde geçilmeme':traitName(k),ust=Y.L.filter(x=>x.bas<=Y.n*.34).slice(0,2),alt=Y.L.filter(x=>x.bas>Y.n*.62).slice(-2).reverse(),ky=x=>x.k==='yenen'?'birebirde geçilmeme':low(x.k);
 const s1=ust.length?`En çok ${andList(ust.map(ky))} ${ust.length>1?'alanlarında':'alanında'} öne çıkması beklenir.`:'Hiçbir alanda ligin üst sıralarına çıkması beklenmiyor, orta sıralarda yer alır.',s2=alt.length?` ${ilk(andList(alt.map(ky)))} ${alt.length>1?'alanlarında':'alanında'} ise alt sıralarda kalabilir.`:'',s3=Math.abs(Y.f)<.6?'İki lig birbirine yakın seviyede.':Y.f>0?`${LEAGUES[p.l]} daha güçlü bir lig, hücum ve pas sayıları ${de} biraz daha iyi görünebilir.`:`${LEAGUES[l]} daha güçlü bir lig, hücum ve pas sayılarının düşmesi beklenir.`;
 return `<section class="sec"><h2>${e(de)} kaçıncı olurdu?</h2><p>${e(ad)} bu sezon ${e(de)} oynasaydı ${Y.n} ${e(rl)} arasında hangi sırada olabileceğinin tahmini. ${e(s1+s2)} ${e(s3)}</p><div class="yrs"><div class="yr bas"><span></span><span class="yy"><i>Son sıra</i><i>İlk sıra</i></span><b>Tahmin</b></div>${Y.L.map(x=>`<div class="yr ${x.bas<=x.n*.34?'good':x.bas>x.n*.62?'bad':''}"><span class="ml">${e(yb(x.k))}<small>${e(LEAGUES[p.l])}: ${x.en} oyuncuda ${x.eski}.</small></span><span class="yt" role="img" aria-label="Tahmini ${x.bas}. sıra, ${x.iyi} ile ${x.kotu} arası"><i style="left:${X(x.kotu).toFixed(1)}%;right:${(100-X(x.iyi)).toFixed(1)}%"></i><u style="left:${X(x.bas).toFixed(1)}%"></u></span><span class="yn"><b>${x.bas}.</b><small>${x.iyi}–${x.kotu} arası</small></span></div>`).join('')}</div><p class="src">Nokta en olası yeri, şerit beklenen aralığı gösterir. Benzer transferlerin yaklaşık yarısında sonuç bu aralıkta kaldı, diğer yarısında dışına çıktı. Tahmin, son beş sezonda lig değiştiren 1.904 oyuncunun yeni liginde ne yaptığına dayanır: öne çıkan sayılar yeni ligde çoğunlukla ortalamaya yaklaşıyor. İkili mücadele, çalım yeme ve ceza sahası sayılarının eski sezon verisi az, onların tahmini benzer ölçütlere göre yapılır. Gol sayısı yeni ligde çok değiştiği için burada yok.</p></section>`}
