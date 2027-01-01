// Uyum katmanı: oyuncuyu takımın oyununa göre okur. Bütün cümleler sayılardan kurallarla üretilir.
// Lig seviyesi: ligdeki kadroların ortanca piyasa değerinin 2 tabanında logaritması (Ocak 2027)
const SEV={tr:5.2,47:9.5,87:7.2,55:7.8,54:7.5,53:7.4,57:5.6,61:5.1,40:5.2,69:5,135:3.3,64:3.8,38:3.5,46:4.5,59:4.1,67:3.8,196:4,122:3.4,252:3.5,182:3.6,189:3.1,127:3,268:6.6};
const TK='matchstats.headers.tackles',sik=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ort=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null,ilk=s=>s?s[0].toLocaleUpperCase('tr')+s.slice(1):'';

/* ---- Takımın oyunu: her alan 0 (ligin en azı) – 1 (en çoğu) ---- */
const uzunPay=t=>{let u=0,s=0;for(const q of pool(league,season))if(q.team===t.id&&q.r&&q.minutes90){const a=rv(q.r,'long_balls_accurate'),b=rv(q.r,'successful_passes');if(a!=null&&b!=null){u+=a*q.minutes90;s+=b*q.minutes90}}return s?100*u/s:null};
const STIL={top:['pos'],pres:['ppda',1],kontra:['hiz'],orta:['cro'],kutu:['box'],xga:['xga'],gol:['xg'],hava:['aer']};
const stilMemo=new Map();
function stil(t){const c=league+season+t.id+(radarSet()?1:0);if(stilMemo.has(c))return stilMemo.get(c);const T=data().teams,o={r:{},v:{},n:T.length};
 const koy=(k,f,ters)=>{const V=T.map(x=>[x.id,f(x)]).filter(x=>x[1]!=null&&Number.isFinite(x[1])),b=V.find(x=>x[0]===t.id);if(!b||V.length<8)return;const cok=V.filter(x=>ters?x[1]<b[1]:x[1]>b[1]).length,az=V.filter(x=>ters?x[1]>b[1]:x[1]<b[1]).length;o[k]=(az+(V.length-cok-az-1)/2)/(V.length-1);o.r[k]=cok+1;o.v[k]=b[1]};
 for(const[k,[m,ters]]of Object.entries(STIL)){const f=k==='orta'&&isTR()?x=>mk(x,'Maç Başı İsabetli Orta'):metric(m)?.f;if(f)koy(k,f,ters)}koy('uzun',uzunPay);stilMemo.set(c,o);return o}
const COK=.67,AZ=.33,cok=v=>v!=null&&v>=COK,az=v=>v!=null&&v<=AZ;
function stilText(t,s){const a=[];if(s.top!=null)a.push(cok(s.top)?`topa çok sahip oluyor (%${nf(s.v.top,1)}, ligde ${s.r.top}.)`:az(s.top)?`topu çoğunlukla rakibe bırakıyor (%${nf(s.v.top,1)})`:`topa ortalama düzeyde sahip oluyor (%${nf(s.v.top,1)})`);if(s.pres!=null)a.push(cok(s.pres)?`önde yoğun basıyor (PPDA ${nf(s.v.pres,1)}, ligde ${s.r.pres}.)`:az(s.pres)?`rakibi geride karşılıyor (PPDA ${nf(s.v.pres,1)})`:`orta yoğunlukta pres yapıyor (PPDA ${nf(s.v.pres,1)})`);if(cok(s.uzun))a.push('uzun pası sık kullanıyor');else if(az(s.uzun))a.push('uzun pası az kullanıyor');if(cok(s.orta))a.push('çok orta açıyor');if(cok(s.kontra)&&s.v.kontra>=3)a.push('hızlı hücumlardan gol buluyor');return a.length?`${t.name} ${andList(a)}.`:''}

/* ---- Ölçütlerin bu takımdaki önemi (1 = olağan) ---- */
function onem(pos,s){const T=(s.top??.5)-.5,P=(s.pres??.5)-.5,U=(s.uzun??.5)-.5,O=(s.orta??.5)-.5,K=(s.kontra??.5)-.5,k=kind(pos),w={};
 if(k==='cb')Object.assign(w,{aerials_won:1.1-.5*T+.3*U,blocked_shots:.8-1.1*T,clearances:.75-1.1*T,recoveries:1+1*P,interceptions:1.1+.5*T+.8*P,[TK]:1+.6*P,successful_passes:1+1.4*T,successful_passes_accuracy:1+1.3*T,long_balls_accurate:.8+1.5*U});
 else if(k==='fb')Object.assign(w,{recoveries:1+.9*P,interceptions:1+.5*P-.3*T,[TK]:1.1-.5*T,crosses_succeeeded:1+1.3*O,chances_created:1+.6*T,expected_assists:1+.5*T,dribbles_succeeded:.9+.5*K+.3*T,successful_passes:.9+1.2*T,successful_passes_accuracy:.8+1.1*T});
 else if(k==='mid'){const d=pos==='centerdefensivemidfielder'?.25:0;Object.assign(w,{recoveries:1+d+.9*P,interceptions:1+d+.5*P,[TK]:1+d+.5*P,successful_passes:1.1+1.3*T,successful_passes_accuracy:1+1.2*T,long_balls_accurate:.8+1.4*U,chances_created:1.1-2*d+.5*T,dribbles_succeeded:.8-d+.5*K+.3*T,aerials_won:.6+d-.4*T+.5*U})}
 else if(k==='am'){const c=pos==='centerattackingmidfielder';Object.assign(w,{gol90:1.1,non_penalty_xg:1.2,expected_goals:1.2,shots_on_target:.8,shots:.7,touches_opp_box:1+.5*T,chances_created:1.2+.4*T+(c?.2:0),expected_assists:1.1+.3*T,dribbles_succeeded:1+.6*T+.5*K,crosses_succeeeded:c?.4:.8+1.2*O,recoveries:.8+1.1*P,successful_passes:.8+.9*T,successful_passes_accuracy:.7+.9*T})}
 else if(k==='st')Object.assign(w,{gol90:1.4,non_penalty_xg:1.4,expected_goals:1.4,shots_on_target:.9,shots:.8,touches_opp_box:1.1+.6*T,aerials_won:.8+.9*O+.9*U,chances_created:.8+.5*T,dribbles_succeeded:.7+.9*K,recoveries:.7+1.1*P,successful_passes:.7+1*T});
 else Object.assign(w,{save_percentage:1.4,goals_prevented:1.4,keeper_high_claim:.9,keeper_sweeper:.9+1.1*P+.5*T,successful_passes_accuracy:.8+1.3*T,long_balls_accurate:.7+1.4*U});
 for(const x in w)w[x]=sik(w[x],.25,1.8);return w}
const onemTxt=(w,x=w>=1.25?2:w<=.7?0:1)=>['düşük','orta','yüksek'][x];

/* ---- Oyuncunun sayısı, kendi takımının oyun hacminden yarı yarıya arındırılır ---- */
const HACIM={successful_passes:'pas',recoveries:'rec',interceptions:'int',[TK]:'tac',clearances:'clr',touches_opp_box:'box',shots:'sh'};
const hacMemo=new Map();
function hacim(l,s,tid,k){const m=HACIM[k];if(!m||!tid)return 1;const c=l+s+m;if(!hacMemo.has(c))hacMemo.set(c,inLeague(l,s,()=>{const f=metric(m)?.f,o={};if(!f)return o;const V=data().teams.map(t=>[t.id,f(t)]).filter(x=>x[1]>0),g=ort(V.map(x=>x[1]));for(const[i,v]of V)o[i]=sik(Math.sqrt(g/v),.75,1.35);return o}));return hacMemo.get(c)[tid]||1}
const av=(p,k)=>{const v=pv(p,k);return v==null?null:v*hacim(p.l,p.s,p.team,k)};
const dagMemo=new Map();
function dag(p,k){const c=p.l+p.s+p.pos+k;if(!dagMemo.has(c)){const V=peers(p).map(q=>av(q,k)).filter(x=>x!=null),m=ort(V);dagMemo.set(c,V.length<8?null:{V,m,sd:Math.sqrt(ort(V.map(x=>(x-m)**2)))||1})}return dagMemo.get(c)}
const yuz=(p,k)=>{const d=dag(p,k),v=av(p,k);if(!d||v==null)return null;const u=d.V.filter(x=>x>v+1e-9).length,a=d.V.filter(x=>x<v-1e-9).length;return sik((a+Math.max(0,d.V.length-u-a-1)/2)/(d.V.length-1))};
const zz=(p,k)=>{const d=dag(p,k),v=av(p,k);return d&&v!=null?sik((v-d.m)/d.sd,-2.5,2.5):null};

/* ---- Yanına uyan oyuncu: takımın kadrosundan, gereken ölçütlerde en iyi olan ---- */
function yaninda(tid,p,poss,ks){const Q=pool(league,p.s).filter(q=>q.team===tid&&q.key!==p.key&&poss.includes(q.pos)&&solid(q)).map(q=>({q,y:ort(ks.map(k=>yuz(q,k)).filter(x=>x!=null))})).filter(x=>x.y!=null&&x.y>=.55).sort((a,b)=>b.y-a.y)[0];return Q?` Kadroda buna en yakın isim ${Q.q.name}.`:' Kadroda bu işi belirgin biçimde iyi yapan biri görünmüyor.'}

const KAPALI='Kapanan rakiplere karşı';
function kullanim(p,t,s,w){const y=Object.fromEntries(TSET[kind(p.pos)].map(k=>[k,yuz(p,k)??NaN])),G=(k,e=.67)=>y[k]!=null&&y[k]>=e,Z=(k,e=.33)=>y[k]!=null&&y[k]<=e,M=(...k)=>ort(k.map(x=>y[x]).filter(x=>x>=0))??NaN,xg=pv(p,'non_penalty_xg')!=null?`, penaltısız xG ${nf(pv(p,'non_penalty_xg'))}`:'',U=[],R=[],u=(s,a,b)=>U.push([s,a,b]),r=(s,a,b)=>R.push([s,a,b]),k=kind(p.pos),n=t.name,sy=(k,ek='')=>`${ilk(low(k))} ${val(pv(p,k),isPct(k))}${ek}`,top=cok(s.top),geri=az(s.top)||az(s.pres),pres=cok(s.pres),BEK=['leftback','rightback'],KANAT=['leftwinger','rightwinger'],ORTA=['centermidfielder','centerdefensivemidfielder'],pas=M('successful_passes','successful_passes_accuracy'),def=M('recoveries','interceptions',TK);let e=null;const es=(a,poss,ks,ek='')=>{e=[a,ek+yaninda(t.id,p,poss,ks).trim()]};
 if(k==='cb'){
  const iyiPas=pas>=.6,uz=y.long_balls_accurate;
  if(iyiPas&&uz>=.7&&!az(s.uzun))u(5,'Hem kısa hem uzun pasla oyun kurabilir',`${sy('successful_passes_accuracy')}, isabetli uzun pas ${nf(pv(p,'long_balls_accurate'))}. Hücumu geriden başlatma işi ona verilebilir.`);
  else if(iyiPas)u(5,'Oyunu kısa, ayağa paslarla başlatmalı',`${sy('successful_passes')}, pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}. ${az(s.uzun)?`${n} zaten az uzun pas atıyor, uzun pas sayısı burada belirleyici değil.`:uz<=.4?'Uzun oyun kurulumu ona bırakılmamalı.':'Topla rahat olduğu için geride sorumluluk alabilir.'}`);
  else if(uz>=.7)u(3,'Uzun pasla hücumu başlatabilir',`90 dakikada ${nf(pv(p,'long_balls_accurate'))} isabetli uzun pas atıyor.${az(s.uzun)?` ${n} bunu az kullanıyor, takım için yeni bir seçenek olur.`:''}`);
  if(pas<=.33)r(top?5:2,'Oyun kurulumu ona bırakılmamalı',`Pas sayısı ve isabeti mevkidaşlarının gerisinde.${top?` ${n} topa çok sahip olduğu için bu daha çok göze batar.`:''}`);
  if(G('aerials_won'))u(4.5,'Duran toplarda ve yan toplarda üstünlük sağlar',`90 dakikada ${nf(pv(p,'aerials_won'))} hava topu kazanıyor. Hem savunmada hem rakip kalede kornerlerde kullanılmalı.`);
  if(iyiPas&&!az(s.top)&&(G('aerials_won')||top))u(top?4:2.5,`${KAPALI} iyi olma potansiyeli var`,G('aerials_won')?'Topu rahat kullanıyor ve kornerlerde hava topu tehdidi ekliyor.':'Önde oynanan maçlarda topu dolaştırmakta zorlanmaz.');
  if(G('interceptions'))u(pres||top?4.2:3,'Öne çıkıp rakibin paslarını kesebilir',`Pas arasında mevkidaşlarının üst sıralarında (${nf(pv(p,'interceptions'))}). Rakibin ileri paslarını kesme işi ona verilebilir.`);
  if(M('recoveries',TK)>=.68)u(pres?4:3,'Rakibin üstüne çıkan, ilk müdahaleyi yapan stoper olabilir',`${sy('recoveries')}, topa müdahale ${nf(pv(p,TK))}.`);
  if(M('clearances','blocked_shots')>=.68)u(geri?4.5:2,'Ceza sahasını koruyan geride savunmaya uygun',`${sy('clearances')}, şut engelleme ${nf(pv(p,'blocked_shots'))}.${top?' Öndeyken skoru korumak için işe yarar.':''}`);
  if(Z('interceptions'))r(top||pres?4.5:3,'Araya girip pas kesmesi beklenmemeli',`90 dakikada ${nf(pv(p,'interceptions'))} pas arası, mevkisinin alt sıralarında. Pası kesme işini yanındaki stoper ya da önündeki orta saha almalı.`);
  if(Z('aerials_won'))r(4,'Yan toplarda yalnız bırakılmamalı',`90 dakikada yalnızca ${nf(pv(p,'aerials_won'))} hava topu kazanıyor.`);
  if(M('recoveries',TK)<=.33&&!az(s.pres))r(pres?4.5:2.5,'Öne çıkıp top kapması beklenmemeli',`${sy('recoveries')}, topa müdahale ${nf(pv(p,TK))}. Geride kalıp alanı kapatan stoper olmalı.`);
  if(geri&&M('clearances','blocked_shots')<=.33)r(3.5,'Ceza sahasında uzun süre savunma yapmak zorlayabilir',`${sy('clearances')}, şut engelleme ${nf(pv(p,'blocked_shots'))}.`);
  if(cok(s.uzun)&&uz<=.33)r(3,'Uzun oyun ona göre değil',`${n} uzun pası sık kullanıyor, oyuncunun isabetli uzun pası ise az (${nf(pv(p,'long_balls_accurate'))}).`);
  const kes=M('interceptions',TK,'recoveries');
  if((Z('interceptions')||kes<=.4))es('Top kesen, öne çıkan bir stoper',['centerback'],['interceptions',TK,'recoveries'],'Onun az yaptığı pas arası ve müdahaleyi karşılar. ');else if(y.aerials_won<=.4)es('Hava topuna hakim bir stoper',['centerback'],['aerials_won','clearances'],'Yan toplardaki açığını kapatır. ');else if(pas<=.4)es('Topla oynayabilen bir stoper',['centerback'],['successful_passes','successful_passes_accuracy'],'Oyunu kuran taraf yanındaki olur. ');else es('Ceza sahasını koruyan bir stoper',['centerback'],['clearances','blocked_shots','aerials_won'],'Belirgin bir açığı yok, öne çıktığında arkasını toplayan biri yeter. ')}
 else if(k==='fb'){
  const hu=M('chances_created','expected_assists');
  if(G('crosses_succeeeded'))u(cok(s.orta)?5:4,'Çizgiye inip orta açmalı',`90 dakikada ${nf(pv(p,'crosses_succeeeded'))} isabetli orta.${az(s.orta)?` ${n} az orta açıyor, takıma yeni bir yol ekler.`:''}`);
  if(hu>=.67)u(4,'Hücuma katılma izni verilmeli',`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.${top?' Kapanan rakiplere karşı ek pas seçeneği olur.':''}`);
  if(G('dribbles_succeeded'))u(cok(s.kontra)?4:3,'Topu taşıyarak hücumu başlatabilir',`${sy('dribbles_succeeded')}. Önünde boş alan bulduğunda etkili.`);
  if(pas>=.67)u(top?4.3:2.5,'Ortaya gelip pas oyununa katılabilir',`${sy('successful_passes')}, pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.`);
  if(def>=.64)u(3.8,'Rakibin en iyi kanadına karşı kullanılabilir',`${sy('recoveries')}, pas arası ${nf(pv(p,'interceptions'))}, topa müdahale ${nf(pv(p,TK))}.`);
  if(def<=.36)r(pres||top?4.5:4,'Savunmada desteğe ihtiyacı olabilir',`Top kazanma ve müdahale sayıları mevkisinde düşük.`);
  if(Z('crosses_succeeeded')&&hu<.5)r(cok(s.orta)?4:2,'Ondan çok orta beklenmemeli',`90 dakikada ${nf(pv(p,'crosses_succeeeded'))} isabetli orta. İçeri dönüp pas vermesi daha doğru.`);
  if(pas<=.33)r(top?4:2,'Baskı altında oyun kurmamalı',`Pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}. Top ona geldiğinde yakın pas seçeneği gerekir.`);
  if(hu<=.3&&Z('dribbles_succeeded'))r(top?3.5:2,'Hücumda fark yaratması beklenmemeli','Pozisyon hazırlama ve adam eksiltme sayıları düşük, geride dengeyi koruyan bek olmalı.');
  const ka=p.pos==='leftback'?['leftwinger']:['rightwinger'];
  if(G('crosses_succeeeded'))es('Hava topunda güçlü bir santrafor',['striker'],['aerials_won'],'Ortalarının karşılığını bulması buna bağlı. ');else if(def<=.4)es('Savunmaya dönen bir kanat oyuncusu',ka,['recoveries'],'Önündeki oyuncu geri gelirse açığı azalır. ');else es('Adam eksilten bir kanat oyuncusu',ka,['dribbles_succeeded','chances_created'],'O dengeyi korurken önündeki oyuncu birebire kalabilir. ')}
 else if(k==='mid'){
  if(def>=.64)u(pres?5:4,'Savunmanın önünde top kesen rol ona verilmeli',`${sy('recoveries')}, pas arası ${nf(pv(p,'interceptions'))}, topa müdahale ${nf(pv(p,TK))}.`);
  if(pas>=.67)u(top?5:3.5,'Oyun onun üzerinden kurulabilir',`${sy('successful_passes')}, pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.${az(s.top)?` ${n} topu az tuttuğu için bu yönü daha az görünür.`:''}`);
  if(G('long_balls_accurate'))u(az(s.uzun)?2.5:4,'Uzun pasla oyunun yönünü değiştirebilir',`90 dakikada ${nf(pv(p,'long_balls_accurate'))} isabetli uzun pas.${az(s.uzun)?` ${n} bunu az kullanıyor.`:''}`);
  if(G('chances_created'))u(4.2,'Rakip ceza sahasına yakın oynamalı',`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.${top?' Kapanan rakiplere karşı değerli.':''}`);
  if(G('dribbles_succeeded'))u(3,'Rakibin presini topu taşıyarak kırabilir',`${sy('dribbles_succeeded')}.`);
  if(G('aerials_won'))u(2.8,'Duran toplarda ve ikinci toplarda avantaj sağlar',`90 dakikada ${nf(pv(p,'aerials_won'))} hava topu kazanıyor.`);
  if(def<=.36)r(pres||p.pos==='centerdefensivemidfielder'?5:3.8,'Savunmanın önünde tek başına bırakılmamalı',`Top kazanma ve müdahale sayıları mevkisinde düşük.${pres?` ${n} önde bastığı için açık büyüyebilir.`:''}`);
  if(pas<=.33)r(top?5:2.5,'Oyun kurma yükü ona verilmemeli',`${sy('successful_passes')}, pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.${top?` ${n} topa çok sahip oluyor, bu fark daha çok hissedilir.`:''}`);
  if(Z('chances_created')&&p.pos!=='centerdefensivemidfielder')r(top?3.5:2.5,`${KAPALI} kilidi açması beklenmemeli`,`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.`);
  if(Z('dribbles_succeeded')&&pres&&Z('successful_passes_accuracy'))r(3,'Dar alanda baskı altında zorlanabilir','Hem adam eksiltme hem pas isabeti mevkisinin gerisinde.');
  if(def<=.45&&def<=pas)es('Top kazanan bir orta saha',ORTA,['recoveries','interceptions',TK],'Onun açık bıraktığı alanı toplar. ');else if(pas<=.45)es('Oyunu kuran, pası güçlü bir orta saha',ORTA,['successful_passes','successful_passes_accuracy'],'O top kazanır, yanındaki topu kullanır. ');else es('Hücuma çıkan, pozisyon hazırlayan bir orta saha',[...ORTA,'centerattackingmidfielder'],['chances_created'],'O dengeyi korurken diğeri öne çıkabilir. ')}
 else if(k==='am'){const kan=p.pos!=='centerattackingmidfielder',gol=M('non_penalty_xg','touches_opp_box'),hz=M('chances_created','expected_assists');
  if(G('dribbles_succeeded'))u(top?5:4,top?`${KAPALI} çalımıyla alan açabilir`:cok(s.kontra)?'Kontralarda topu o taşımalı':'Birebir bırakılmalı',`90 dakikada ${nf(pv(p,'dribbles_succeeded'))} başarılı çalım.`);
  if(gol>=.67)u(4.6,'Ceza sahasına koşu yapmalı, ikinci forvet gibi oynamalı',`${sy('touches_opp_box')}${xg}.`);
  if(G('gol90')&&!(gol>=.67))u(4,'Bitirici vuruşlar ona hazırlanmalı',`90 dakikada ${nf(pv(p,'gol90'))} penaltısız gol.`);
  if(hz>=.67)u(4.5,'Son pası o atmalı',`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.${kan?'':' Forvetin arkasında serbest oynamalı.'}`);
  if(kan&&G('crosses_succeeeded'))u(cok(s.orta)?4.4:3.4,'Çizgide kalıp orta açabilir',`90 dakikada ${nf(pv(p,'crosses_succeeeded'))} isabetli orta.`);
  if(G('recoveries'))u(pres?4.4:2.5,'Önde preste kullanılmalı',`90 dakikada ${nf(pv(p,'recoveries'))} top kazanıyor.`);
  if(pas>=.67)u(top?3.8:2,'Dar alanda topu tutup pas oyununa katılabilir',`${sy('successful_passes')}, pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.`);
  if(Z('recoveries'))r(pres?4.6:2.5,'Savunma yardımı sınırlı kalabilir',`90 dakikada ${nf(pv(p,'recoveries'))} top kazanıyor.${pres?` ${n} önde bastığı için arkasındaki oyuncu destek vermeli.`:''}`);
  if(Z('dribbles_succeeded'))r(top?4:2.5,top?`${KAPALI} çalımla alan açması beklenmemeli`:'Birebirde top ona bırakılmamalı',`90 dakikada ${nf(pv(p,'dribbles_succeeded'))} başarılı çalım. Duvar pası ve koşularla beslenmeli.`);
  if(pas<=.33)r(top?3.8:2,'Kalabalıkta top kaybına dikkat',`Pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.`);
  if(gol<=.33)r(3.4,'Gol yükü ona verilmemeli',`${sy('touches_opp_box')}${xg}.`);
  if(hz<=.33)r(3,'Pozisyon hazırlayan rol ona göre değil',`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.`);
  const be=p.pos==='leftwinger'?['leftback']:p.pos==='rightwinger'?['rightback']:null;
  if(kan&&G('crosses_succeeeded')&&gol<.67)es('Hava topunda güçlü bir santrafor',['striker'],['aerials_won'],'Ortalarının karşılığını bulması buna bağlı. ');else if(kan&&Z('recoveries'))es('Savunması güçlü bir bek',be,['recoveries','interceptions',TK],'Arkasında kalan alanı kapatır. ');else if(kan)es('Hücuma çıkan bir bek',be,['chances_created','crosses_succeeeded'],'Bek dışarıdan gelince içeri dönecek alan bulur. ');else es('Ceza sahasında bitiren bir santrafor',['striker'],['non_penalty_xg','touches_opp_box'],'Hazırladığı pozisyonların karşılığını bulması buna bağlı. ')}
 else if(k==='st'){const poz=M('non_penalty_xg','touches_opp_box'),bag=M('chances_created','successful_passes');
  if(poz>=.67)u(5,'Ceza sahasında beslenmeli',`${sy('touches_opp_box')}${xg}.${top?' Kapanan rakiplere karşı da pozisyona girebilir.':''}`);
  if(G('gol90')&&!(poz>=.67))u(4.4,'Son vuruşu yapan oyuncu olmalı',`90 dakikada ${nf(pv(p,'gol90'))} penaltısız gol. Ceza sahasında çok topla buluşmasa da sonuç alıyor.`);
  if(G('aerials_won'))u(cok(s.orta)||cok(s.uzun)?4.8:3.6,'Orta ve uzun toplarda hedef oyuncu olabilir',`90 dakikada ${nf(pv(p,'aerials_won'))} hava topu kazanıyor.${az(s.orta)?` ${n} az orta açıyor, bu gücü kullanmak için kanatlardan daha çok orta gerekir.`:''}`);
  if(bag>=.67)u(top?4.2:3,'Geriye gelip arkadaşlarını oyuna sokabilir',`90 dakikada ${nf(pv(p,'chances_created'))} pozisyon hazırlıyor.`);
  if(G('dribbles_succeeded'))u(cok(s.kontra)?4.4:3.2,'Topla birebir kalması hedeflenmeli',`90 dakikada ${nf(pv(p,'dribbles_succeeded'))} başarılı çalım, santraforlar arasında üst sıralarda.`);
  if(G('recoveries'))u(pres?4.3:2.5,'Önde preste ilk basan oyuncu olmalı',`90 dakikada ${nf(pv(p,'recoveries'))} top kazanıyor.`);
  if(y.gol90>=.67&&y.non_penalty_xg<=.5)r(3.5,'Gol sayısı bu tempoda sürmeyebilir',`Golleri, girdiği pozisyonların kalitesinin üstünde (90 dakikada ${nf(pv(p,'gol90'))} gol, ${nf(pv(p,'non_penalty_xg'))} xG).`);
  if(y.non_penalty_xg>=.6&&y.gol90<=.4)r(3.5,'Bitiriciliği geliştirmeli',`İyi pozisyona giriyor ama golü az (90 dakikada ${nf(pv(p,'non_penalty_xg'))} xG, ${nf(pv(p,'gol90'))} gol).`);
  if(Z('recoveries'))r(pres?4.5:2,'Preste yükü arkadaşları almalı',`90 dakikada ${nf(pv(p,'recoveries'))} top kazanıyor.${pres?` ${n} önde bastığı için bu önemli.`:''}`);
  if(Z('aerials_won'))r(cok(s.orta)||cok(s.uzun)?4.4:2.6,'Yüksek toplarla beslenmemeli',`90 dakikada ${nf(pv(p,'aerials_won'))} hava topu kazanıyor. Yerden ve ayağa oynanmalı.`);
  if(poz<=.33)r(top?4.4:3.6,top?`${KAPALI} etkisiz kalabilir`:'Tek başına gol yükünü taşıması zor',`${sy('touches_opp_box')}${xg}.`);
  if(bag<=.33)r(top?3.2:1.8,'Oyunu bağlaması beklenmemeli','Pas ve pozisyon hazırlama sayıları düşük, ceza sahasına yakın kalmalı.');
  if(G('aerials_won'))es('İyi orta açan bir kanat ya da bek',[...KANAT,...BEK],['crosses_succeeeded'],'Hava topundaki gücü böyle gole döner. ');else es('Pozisyon hazırlayan bir ofansif oyuncu',['centerattackingmidfielder',...KANAT],['chances_created','expected_assists'],poz>=.5?'Ceza sahasındaki koşularını bulan birine ihtiyacı var. ':'Pozisyona girmesini kolaylaştırır. ')}
 else{
  if(M('save_percentage','goals_prevented')>=.67)u(5,'Çok şut yenen maçlarda puan kazandırabilir',`Kurtarış yüzdesi %${nf(pv(p,'save_percentage'),0)}.${az(s.xga)?` ${n} zaten az pozisyon veriyor, farkı büyük maçlarda görülür.`:''}`);
  if(G('keeper_sweeper'))u(pres||top?4.6:3,'Önde kurulan savunmanın arkasını süpürebilir',`90 dakikada ${nf(pv(p,'keeper_sweeper'))} kez kalesinden çıkıyor.`);
  if(G('keeper_high_claim'))u(3.8,'Yan toplarda savunmayı rahatlatır',`90 dakikada ${nf(pv(p,'keeper_high_claim'))} yüksek top alıyor.`);
  if(G('successful_passes_accuracy'))u(top?4.5:2.8,'Oyunu geriden kısa pasla başlatabilir',`Pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.`);
  if(G('long_balls_accurate'))u(cok(s.uzun)||cok(s.kontra)?4.3:2.6,'Uzun pasla hızlı hücum başlatabilir',`90 dakikada ${nf(pv(p,'long_balls_accurate'))} isabetli uzun pas.`);
  if(M('save_percentage','goals_prevented')<=.33)r(5,'Kaleyi çok şuta açan oyun riskli olur',`Kurtarış yüzdesi %${nf(pv(p,'save_percentage'),0)}.`);
  if(Z('keeper_sweeper'))r(pres||top?4.4:2,'Savunma arkasına atılan toplara dikkat',`Kalesinden az çıkıyor (90 dakikada ${nf(pv(p,'keeper_sweeper'))}).${pres||top?` ${n} önde oynadığı için bu önemli.`:''}`);
  if(Z('keeper_high_claim'))r(3,'Kornerlerde stoperler daha çok iş almalı',`90 dakikada ${nf(pv(p,'keeper_high_claim'))} yüksek top alıyor.`);
  if(Z('successful_passes_accuracy')&&!cok(s.uzun))r(top?4:2,'Baskı altında kısa pasa zorlanmamalı',`Pas isabeti %${nf(pv(p,'successful_passes_accuracy'),1)}.`);
  if(y.keeper_high_claim<=.5)es('Hava topuna hakim stoperler',['centerback'],['aerials_won','clearances'],'Yan topları onlar karşılar. ');else es('Topla rahat stoperler',['centerback'],['successful_passes','successful_passes_accuracy'],'Oyunu birlikte geriden kurabilirler. ')}
 for(const m in y){const N=m==='goals_prevented'?null:m==='non_penalty_xg'?['xg','pozisyona girme']:NEED[m],q=N&&metric(N[0]),z=G(m)&&q&&!q.neu&&stat(t,q);if(z?.rank&&z.rank>z.total*2/3){u(4.7,`Takımın ${N[1]} eksiğini kapatabilir`,`${n} bu alanda ligde ${z.rank}. sırada, oyuncu ise mevkisinin üst sıralarında.`);break}}
 if(U.length<2){const b=Object.keys(y).filter(m=>y[m]>=.5&&y[m]<.67&&w[m]>.7).sort((a,c)=>w[c]*y[c]-w[a]*y[a])[0];if(b)u(1,`En çok ${low(b)} yönünden yararlanılmalı`,`${sy(b)}. Mevkisinde ortalamanın biraz üstünde olduğu alan.`)}
 const sir=a=>a.sort((a,b)=>b[0]-a[0]);return{y,U:sir(U).slice(0,4),R:sir(R).slice(0,3),es:e}}

/* ---- Sonuç: oyuna uyum ve mevcut oyunculara göre katkı ---- */
function uyum(p,l,tid){return inLeague(l,p.s,()=>{const t=team(tid);if(!t||!solid(p)||!POS[p.pos]||peers(p).length<8)return null;const s=stil(t),w=onem(p.pos,s),K=kullanim(p,t,s,w),ks=Object.keys(w).filter(k=>K.y[k]>=0);if(ks.length<4)return null;const top=ks.reduce((a,k)=>a+w[k],0);let f=ks.reduce((a,k)=>a+w[k]*K.y[k],0)/top;
 const F=l==='tr'?LINEUP_DATA[p.s]?.teams[tid]:null,d=F?.formations?.[0],g=SHAPES[p.pos];if(d&&d.count/F.matches.length>=.4&&g&&!g.test(d.name)){f-=.12;K.R.unshift([6,'Dizilişte doğal yeri yok',`Takım en çok ${d.name} oynuyor (${F.matches.length} maçın ${d.count} tanesi), bu dizilişte ${p.role.toLocaleLowerCase('tr')} bulunmuyor.`]);K.R.length=Math.min(3,K.R.length)}
 const M=pool(l,p.s).filter(q=>q.team===tid&&q.key!==p.key&&q.pos===p.pos&&q.r&&(q.minutes90||0)>=180),fark=p.l===l?0:sik(((SEV[p.l]??6)-(SEV[l]??6))*.22,-.8,.8);let a=0,b=0;for(const k of ks){const z=zz(p,k);if(z==null)continue;let m=0;if(M.length){const V=M.map(q=>[zz(q,k),q.minutes90]).filter(x=>x[0]!=null),mm=V.reduce((s,x)=>s+x[1],0);if(!mm)continue;m=V.reduce((s,x)=>s+x[0]*x[1],0)/mm}a+=w[k]*sik(z-m,-2,2);b+=w[k]}const c=b?a/b+fark:null;
 return{t,s,w,y:K.y,kul:K.U,risk:K.R,es:K.es,puan:f,kat:c,fark,fit:f>=.58?'Yüksek':f>=.43?'Orta':'Düşük',ton:f>=.58?'good':f>=.43?'':'bad',katki:c==null?'':!M.length?(c>=.1?'Boş mevkiye güçlü aday':'Boş mevkiyi doldurur'):c>=.3?'Takımı güçlendirir':c>=-.2?'Benzer seviyede':'Geride kalıyor',kton:c==null?'':c>=.3?'good':c>=-.2?'':'bad',text:stilText(t,s)}})}
function uyumKart(p,u,baslik){const li=(a,c)=>a.map(x=>`<li class="${c}"><b>${e(x[1])}</b><small>${e(x[2])}</small></li>`).join('');return `<section class="sec"><h2>${baslik}</h2>${u.text?`<p>${e(u.text)}</p>`:''}<div class="two"><div><h3>En verimli kullanım</h3><ul class="tr">${li(u.kul,'up')||'<li>Öne çıkan tek bir yönü yok, dengeli bir rolde kullanılmalı.</li>'}</ul></div><div><h3>Dikkat edilecekler</h3><ul class="tr">${li(u.risk,'dn')||'<li>Takımın oyunu için belirgin bir risk görünmüyor.</li>'}</ul></div></div>${u.es?`<div class="note"><span><b>Yanına kim yakışır? ${e(u.es[0])}.</b> ${e(u.es[1])}</span></div>`:''}</section>`}

/* ---- Mevki seçimi: oyuncu, seçilen mevkide oynayanlarla karşılaştırılır ---- */
let mevkiSec={};try{mevkiSec=JSON.parse(localStorage.getItem('halfspace-mevki')||'{}')||{}}catch{}
const mevkiAd=p=>p.l+':'+(p.r?.id||p.key);
function mevkili(p){if(!p||p.s!==NOW||p.gk||p.asil)return p;const m=mevkiSec[mevkiAd(p)];return !m||m===p.pos||!POS[m]?p:{...p,pos:m,role:POS[m],asil:p.pos}}
function mevkiYaz(p,m){const a=mevkiAd(p);if(m===(p.asil||p.pos))delete mevkiSec[a];else mevkiSec[a]=m;try{localStorage.setItem('halfspace-mevki',JSON.stringify(mevkiSec))}catch{}}
function mevkiler(p){const o={};for(const[k,n]of globalThis.MEVKI?.[p.l]?.[fotId(p)]||[]){const m=SAME[k]||k;if(POS[m])o[m]=(o[m]||0)+n}return Object.entries(o).sort((a,b)=>b[1]-a[1])}
// Oynadığı mevkiler maç sayısıyla, diğerleri ayrı grupta
function mevkiKutu(p,id){if(p.gk||p.s!==NOW||!p.r)return '';const a=p.asil||p.pos,M=mevkiler(p).filter(x=>x[0]!=='keeper_long'),var_=new Set([a,...M.map(x=>x[0])]),s=(k,t)=>`<option value="${k}" ${k===p.pos?'selected':''}>${t}</option>`,ilkler=[...(M.some(x=>x[0]===a)?[]:[[a,0]]),...M];return `<label class="mevki" for="${id}"><span>Hangi mevkide değerlendirilsin?</span><select id="${id}"><optgroup label="Oynadığı mevkiler">${ilkler.map(([k,n])=>s(k,POS[k]+(n?` (${n} maç)`:''))).join('')}</optgroup><optgroup label="Diğer mevkiler">${Object.keys(POS).filter(k=>k!=='keeper_long'&&!var_.has(k)).map(k=>s(k,POS[k])).join('')}</optgroup></select></label>`}
const mevkiNot=p=>p.asil?`<p class="note"><span>${e(p.name)} burada ${e(p.role.toLocaleLowerCase('tr'))} olarak değerlendiriliyor. Sayıları ise bu sezon ağırlıklı olarak ${e(POS[p.asil].toLocaleLowerCase('tr'))} oynarken oluştu, başka mevkide değişebilir.</span></p>`:'';
