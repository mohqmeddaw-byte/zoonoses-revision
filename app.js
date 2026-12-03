var cur={view:'home',card:null,dis:0,tab:'ov',deck:null,idx:0,flipped:false,caseIdx:0};
var audioEl=new Audio();audioEl.preload='none';var playingClip=null;var dxTimer=null;
function toast(t){var e=document.getElementById('toast');e.textContent=t;e.style.opacity=1;setTimeout(function(){e.style.opacity=0},2200)}
function stopAudio(){audioEl.pause();playingClip=null}
function stopDx(){if(dxTimer){clearInterval(dxTimer);dxTimer=null}}
function esc(s){return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function playClip(id){
 if(playingClip===id&&!audioEl.paused){stopAudio();updAudio();return}
 audioEl.pause();audioEl.src='audio/'+id+'.mp3';audioEl.volume=1;
 var p=audioEl.play();playingClip=id;updAudio();
 if(p&&p.catch)p.catch(function(){playingClip=null;updAudio();toast('تعذر تشغيل الصوت، جرب تاني')});
 audioEl.onended=function(){playingClip=null;updAudio()};
 audioEl.onwaiting=function(){toast('بيحمل الصوت...')};
 audioEl.ontimeupdate=function(){var b=document.getElementById('bar-'+id);if(b&&audioEl.duration)b.style.width=(audioEl.currentTime/audioEl.duration*100)+'%'};
}
function updAudio(){var bs=document.querySelectorAll('.audiobox');for(var i=0;i<bs.length;i++){var id=bs[i].getAttribute('data-clip');var on=playingClip===id&&!audioEl.paused;var ic=bs[i].querySelector('.ic');ic.textContent=on?'❚❚':'▶';ic.className='ic'+(on?' pulse':'')}}
function audioBox(clip){return '<div class="audiobox" data-clip="'+clip+'" onclick="playClip(\''+clip+'\')"><div class="ic">▶</div><div class="tx"><b>اسمع الشرح الصوتي</b> - بيتحمل لما تدوس<div class="bar"><i id="bar-'+clip+'"></i></div></div></div>'}
function go(v){stopAudio();stopDx();cur.view=v;cur.card=null;cur.deck=null;render();window.scrollTo(0,0)}
function render(){
 stopDx();
 var app=document.getElementById('app');
 document.getElementById('bHome').className=(cur.view==='home'||cur.view==='card')?'on':'';
 document.getElementById('bCases').className=(cur.view==='cases'||cur.view==='case')?'on':'';
 document.getElementById('bQuiz').className=(cur.view==='quiz'||cur.view==='deck')?'on':'';
 ({home:renderHome,card:renderCard,cases:renderCasesHome,case:renderCaseView,quiz:renderQuizHome,deck:renderDeck})[cur.view](app);
}
/* ---------- home ---------- */
function cardMatches(c,q){if(!q)return true;q=q.toLowerCase();var s=(c.title+' '+c.sub+' '+c.cat+' '+(c.diseases||[]).map(function(d){return d.name+' '+d.agent+' '+d.syno}).join(' ')).toLowerCase();return s.indexOf(q)>=0}
var homeQ='';var openCats={};
function renderHome(app){
 var h='<div class="hero"><h1>مراجعة الأمراض المشتركة</h1><p>اختار مرض: نظرة سريعة، أعراض، وتشخيص بأنيميشن</p></div>';
 h+=audioBox('001');
 h+='<input class="search" id="sq" placeholder="ابحث عن مرض أو ميكروب..." value="'+esc(homeQ)+'" oninput="homeQ=this.value;drawHomeList()">';
 h+='<div id="hl"></div>';
 app.innerHTML=h;drawHomeList();
}
function drawHomeList(){
 var q=homeQ.trim();var sections=[{t:'الأمراض (تشخيص + أعراض)',f:function(c){return c.type!=='theory'}},{t:'الجزء النظري (سكشن 1)',f:function(c){return c.type==='theory'}}];
 var h='',any=false;
 sections.forEach(function(s){
  var cats=[],map={};
  DATA.cards.filter(s.f).forEach(function(c){if(!cardMatches(c,q))return;if(!map[c.cat]){map[c.cat]={cat:c.cat,en:c.cat_en,cards:[]};cats.push(map[c.cat])}map[c.cat].cards.push(c)});
  if(!cats.length)return;any=true;h+='<div class="sec">'+s.t+'</div>';
  cats.forEach(function(g){var open=q||openCats[g.cat];
   h+='<div class="acc'+(open?' open':'')+'"><div class="ah" onclick="togAcc(this,\''+g.cat.replace(/'/g,'')+'\')"><b>'+esc(g.cat)+'</b><small>'+esc(g.en)+' · '+g.cards.length+'</small><span class="arw">◀</span></div><div class="ab">';
   g.cards.forEach(function(c){h+='<div class="cardlink" onclick="openCard('+c.num+')"><div class="n">'+(c.num+1)+'</div><div class="t"><b>'+esc(c.title)+'</b><span>'+esc(c.sub)+'</span></div><div class="ply">◀</div></div>'});
   h+='</div></div>'});
 });
 document.getElementById('hl').innerHTML=any?h:'<div class="srch-none">مفيش نتيجة</div>';
}
function togAcc(el,cat){var a=el.parentNode;a.classList.toggle('open');openCats[cat]=a.classList.contains('open')}
/* ---------- card ---------- */
function getCard(n){return DATA.cards.filter(function(x){return x.num===n})[0]}
function openCard(n){stopAudio();cur.view='card';cur.card=n;cur.dis=0;cur.tab='ov';render();window.scrollTo(0,0)}
function setDis(i){cur.dis=i;render()}
function setTab(t){cur.tab=t;render()}
function kv(lb,vl){return vl&&vl!=='-'?'<div class="kv"><div class="lb">'+lb+'</div>'+vl+'</div>':''}
function listV(items){return '<ul style="margin:4px 0 0;padding-right:18px">'+items.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'}
function shortTxt(s){s=(s||'').split(/ - |، |: /)[0];return s.length>34?s.slice(0,32)+'…':s}
function chain(d){
 var n=[['🏠',d.reservoir],['🥩',d.source],['➜',d.transmission],['🧍','الإنسان']].filter(function(x){return x[1]});
 var h='<div class="chain">',t=0;
 n.forEach(function(x,i){if(i){h+='<span class="ar" style="animation-delay:'+(t-.15)+'s">◀</span>'}h+='<div class="nd" style="animation-delay:'+t+'s"><i>'+x[0]+'</i>'+esc(x[0]==='🧍'?x[1]:shortTxt(x[1]))+'</div>';t+=.5});
 return h+'</div>';
}
function renderCard(app){
 var c=getCard(cur.card);
 var h='<div class="cv"><button class="back" onclick="go(\'home\')">← كل الأمراض</button>';
 h+='<div class="dhead"><span class="catlbl">'+esc(c.cat)+'</span><h2>'+esc(c.title)+'</h2><div class="sub">'+esc(c.sub)+'</div>'+audioBox(c.clip)+'</div>';
 if(c.type==='theory'){
  if(c.intro)h+='<div class="kv">'+esc(c.intro)+'</div>';
  var k=0;c.groups.forEach(function(g){h+='<div class="grp shown" style="animation:fin .5s '+(k*.12)+'s both"><div class="gh">'+esc(g.head)+'</div>';k++;
   g.items.forEach(function(it){h+='<div class="grp it shown"><b>'+esc(it[0])+'</b> - '+esc(it[1])+(it[2]?'<div class="ex">أمثلة: '+esc(it[2])+'</div>':'')+'</div>'});h+='</div>'});
  h+=examBlock(c);
 } else {
  var d=c.diseases[cur.dis];
  if(c.diseases.length>1){h+='<div class="seg">';c.diseases.forEach(function(x,i){h+='<button class="'+(i===cur.dis?'on':'')+'" onclick="setDis('+i+')">'+esc(x.name)+'</button>'});h+='</div>'}
  if(d.syno)h+='<div class="sub" style="color:var(--mut);font-size:12px;margin-bottom:4px">'+esc(d.syno)+'</div>';
  var tabs=[['ov','نظرة'],['sg','الأعراض'],['dx','التشخيص 🎬']];if((c.compare&&c.compare.length)||(c.exam&&c.exam.length))tabs.push(['cm','مقارنة ونقط']);
  h+='<div class="tabrow">';tabs.forEach(function(t){h+='<button class="'+(cur.tab===t[0]?'on':'')+'" onclick="setTab(\''+t[0]+'\')">'+t[1]+'</button>'});h+='</div><div class="pane">';
  if(cur.tab==='ov'){h+=chain(d)+kv('المسبب Causative agent',esc(d.agent))+kv('الريزرفوار Reservoir',esc(d.reservoir))+kv('مصدر العدوى Infection source',esc(d.source))+kv('طريقة الانتقال Transmission',esc(d.transmission))}
  else if(cur.tab==='sg'){h+=kv('Case history',esc(d.case))+kv('I.P فترة الحضانة',esc(d.ip));h+='<div class="kv"><div class="lb">الأعراض Signs</div></div><div class="chips">';(d.signs||[]).forEach(function(s,i){h+='<div class="sg" style="animation-delay:'+(i*.2)+'s">'+esc(s)+'</div>'});h+='</div>'+kv('ملحوظة',esc(d.notes))}
  else if(cur.tab==='dx'){h+='<div id="dxbox"></div>'+dxWritten(d)}
  else {h+=compareBlock(c)+examBlock(c)}
  h+='</div>';
 }
 var nxt=getCard(c.num+1);
 h+='<div class="qnav"><button onclick="go(\'home\')">القائمة</button>'+(nxt?'<button onclick="openCard('+nxt.num+')">الكارت التالي ←</button>':'<button onclick="go(\'quiz\')">يلا اختبر نفسك</button>')+'</div></div>';
 app.innerHTML=h;
 if(cur.tab==='dx'&&c.type!=='theory')startDx(c,c.diseases[cur.dis]);
}
function compareBlock(c){var h='';if(c.compare&&c.compare.length){h+='<div class="cmp"><h3>مقارنة سريعة</h3><table><tr><th>النقطة</th><th>'+esc(c.diseases[0].name)+'</th><th>'+esc((c.diseases[1]||c.diseases[0]).name)+'</th></tr>';c.compare.forEach(function(r){h+='<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>'});h+='</table></div>'}
 if(c.swatches&&c.swatches.length){h+='<div class="cmp"><h3>ألوان ومظاهر الصور</h3><div class="swrow">';c.swatches.forEach(function(s){h+='<div class="sw"><i style="background:'+s[1]+'"></i>'+esc(s[0])+'</div>'});h+='</div></div>'}return h}
function examBlock(c){return c.exam&&c.exam.length?'<div class="tips"><h3>نقط الامتحان</h3><ul style="margin:0;padding-right:16px">'+c.exam.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul></div>':''}
function dxWritten(d){
 return '<div class="kv"><div class="lb">📝 التشخيص المعملي - مختصر زي الورق</div></div>'+kv('🧪 Sample',esc(d.sample))+kv('🎨 Stain',esc(d.me))+kv('🔬 Morphology',esc(d.morphology))+(d.isolation&&d.isolation.length?'<div class="kv"><div class="lb">🧫 Isolation</div>'+listV(d.isolation)+'</div>':'')+kv('🩸 Serology',esc(d.sero))+kv('🧬 Molecular',esc(d.molecular));
}
/* ---------- diagnosis animation ---------- */
var COLS=[[/pink|red/i,'#d76a6a'],[/yellow/i,'#e6c34a'],[/green|metallic/i,'#5bb56a'],[/black|dark/i,'#2a2a2a'],[/turquoise|blue/i,'#4aa3c8'],[/orange/i,'#e8964a'],[/gr[ae]y/i,'#b8b8b0'],[/golden/i,'#d9a520'],[/pale|colou?rless|transparent|white|cream/i,'#eee2c4'],[/purple|violet/i,'#8a5fb0']];
function colOf(s,def){for(var i=0;i<COLS.length;i++)if(COLS[i][0].test(s))return COLS[i][1];return def||'#e9d9a8'}
function cellShape(m){m=m||'';if(/yeast|fung|hyph|mold|spore-forming|conidia|cigar/i.test(m)&&!/rod|bacill/i.test(m))return 'oval';if(/cocci|coccus|clusters/i.test(m)&&!/coccobac/i.test(m))return 'coc';if(/spiral|curved|helical|spirochete/i.test(m))return 'spi';return 'rod'}
function stainCol(d){var m=(d.me||'')+' '+(d.morphology||'');if(/ziehl|acid|AFB|auramine/i.test(m))return {bg:'#3b6fb0',c:'#d63a4a'};if(/PAS/i.test(m))return {bg:'#f2e6ee',c:'#b03a8a'};if(/fontana|dark field/i.test(m))return {bg:'#d9c9a8',c:'#4a3320'};if(/giemsa|geimsa|gimenez|macchiavello|koster/i.test(m))return {bg:'#d9e4f0',c:'#6a3a9a'};if(/\+ve|positive|حمض|موجب/i.test(m)&&!/-ve|negative/i.test(m))return {bg:'#e8ecf5',c:'#5a2d8f'};if(/-ve|negative|سالب/i.test(m))return {bg:'#f3e9ee',c:'#e0507a'};return {bg:'#e8ecf5',c:'#7a4fb8'}}
function cellsSvg(shape,col){
 var o='',i,x,y,r=function(a,b){return a+Math.floor(((i*7919+a*31)%97)/97*(b-a))};
 for(i=0;i<14;i++){x=60+((i*53)%200);y=35+((i*37)%110);var rot=(i*47)%180;
  if(shape==='rod')o+='<rect x="'+x+'" y="'+y+'" width="26" height="9" rx="4.5" fill="'+col+'" transform="rotate('+rot+' '+(x+13)+' '+(y+4)+')"/>';
  else if(shape==='coc'){var cx=x+(i%3)*8,cy=y;o+='<circle cx="'+cx+'" cy="'+cy+'" r="6" fill="'+col+'"/><circle cx="'+(cx+9)+'" cy="'+(cy+5)+'" r="6" fill="'+col+'"/><circle cx="'+(cx+3)+'" cy="'+(cy+11)+'" r="6" fill="'+col+'"/>'}
  else if(shape==='spi')o+='<path d="M'+x+' '+y+' q6 -9 12 0 t12 0 t12 0" stroke="'+col+'" stroke-width="3.5" fill="none" stroke-linecap="round" transform="rotate('+rot+' '+(x+18)+' '+y+')"/>';
  else o+='<ellipse cx="'+x+'" cy="'+y+'" rx="12" ry="7" fill="'+col+'" transform="rotate('+rot+' '+x+' '+y+')"/><circle cx="'+(x+12)+'" cy="'+(y-5)+'" r="3.5" fill="'+col+'"/>';
 }return o}
function sceneSample(d){var t=(d.sample||'').toLowerCase(),ic='💧',col='#c9a24a';if(/blood|serum|دم/.test(t))col='#b02030';else if(/stool|براز/.test(t))col='#8a5a2a';else if(/skin|hair|nail|scrap/.test(t))col='#d9b48a';
 return '<svg viewBox="0 0 320 190"><rect x="136" y="40" width="48" height="120" rx="10" fill="#cfe6f5" fill-opacity=".18" stroke="#8fb8d4" stroke-width="2.5"/><rect class="a-fillup" x="140" y="96" width="40" height="60" rx="7" fill="'+col+'"/><rect x="130" y="34" width="60" height="10" rx="4" fill="#4fc3f7"/><circle class="a-fall" cx="160" cy="30" r="6" fill="'+col+'"/><circle class="a-fall" style="animation-delay:.8s" cx="160" cy="30" r="5" fill="'+col+'"/><text x="160" y="182" fill="#9fb0cc" font-size="13" text-anchor="middle">Sample</text></svg>'}
function sceneStain(d){var sc=stainCol(d),shape=cellShape(d.morphology);
 return '<svg viewBox="0 0 320 190"><defs><clipPath id="fc"><circle cx="160" cy="92" r="82"/></clipPath></defs><circle cx="160" cy="92" r="86" fill="#222" /><g clip-path="url(#fc)"><rect width="320" height="190" fill="'+sc.bg+'"/><g class="a-drift">'+cellsSvg(shape,sc.c)+'</g></g><circle cx="160" cy="92" r="82" fill="none" stroke="#6b7a99" stroke-width="3"/><text x="160" y="186" fill="#9fb0cc" font-size="12" text-anchor="middle">Microscope - '+esc((d.me||'').slice(0,30))+'</text></svg>'}
function sceneDish(line,card){var col=colOf(line);var dots='';var k;for(k=0;k<16;k++){var a=k*2.4,rr=12+(k*13%52);dots+='<circle class="a-grow" style="animation-delay:'+(0.1+k*.07)+'s" cx="'+(160+Math.cos(a)*rr)+'" cy="'+(90+Math.sin(a)*rr)+'" r="'+(4+(k%3)*1.6)+'" fill="'+col+'" stroke="rgba(0,0,0,.25)"/>'}
 return '<svg viewBox="0 0 320 190"><ellipse cx="160" cy="90" rx="84" ry="80" fill="rgba(255,255,255,.08)" stroke="#9fb0cc" stroke-width="3"/><circle cx="160" cy="90" r="68" fill="#d9b86a" fill-opacity=".55"/>'+dots+'<ellipse cx="135" cy="58" rx="22" ry="8" fill="#fff" fill-opacity=".18" transform="rotate(-25 135 58)"/><text x="160" y="187" fill="#9fb0cc" font-size="12" text-anchor="middle">Culture plate</text></svg>'}
function sceneSero(){var w='',i,j,n=0;for(j=0;j<3;j++)for(i=0;i<6;i++){var pos=(i+j)%3!==0;w+='<circle class="a-well" style="animation-delay:'+(n*.12)+'s" cx="'+(75+i*34)+'" cy="'+(55+j*38)+'" r="13" fill="'+(pos?'#f0c230':'#e8eef7')+'" stroke="#8fa0bd" stroke-width="2"/>';n++}
 return '<svg viewBox="0 0 320 190"><rect x="50" y="26" width="220" height="130" rx="12" fill="#2a3650" stroke="#8fa0bd" stroke-width="2"/>'+w+'<text x="160" y="178" fill="#9fb0cc" font-size="12" text-anchor="middle">ELISA / serology - yellow = positive</text></svg>'}
function sceneMol(){var b='',i;var ys=[[70,110,150],[90,130],[70,150],[110],[90,120,150],[70,100]];for(i=0;i<6;i++)ys[i].forEach(function(y,k){b+='<rect class="a-band" style="animation-delay:'+(i*.15+k*.1)+'s" x="'+(60+i*38)+'" y="'+y+'" width="26" height="6" rx="2" fill="#7ee0a3"/>'});
 return '<svg viewBox="0 0 320 190"><rect x="40" y="30" width="240" height="130" rx="10" fill="#1d2a45" stroke="#8fa0bd" stroke-width="2"/>'+b+'<text x="160" y="180" fill="#9fb0cc" font-size="12" text-anchor="middle">PCR - gel bands</text></svg>'}
function buildSteps(d){
 var s=[];
 if(d.sample)s.push({t:'1) العينة Sample',d:d.sample,svg:sceneSample(d)});
 if(d.me||d.morphology)s.push({t:'2) الميكروسكوب',d:(d.me?d.me+' - ':'')+(d.morphology||''),svg:sceneStain(d)});
 (d.isolation||[]).forEach(function(l,i){s.push({t:'3) العزل والزرع'+((d.isolation.length>1)?' ('+(i+1)+'/'+d.isolation.length+')':''),d:l,svg:sceneDish(l)})});
 if(d.sero&&d.sero!=='-')s.push({t:'4) السيرولوجي Serology',d:d.sero,svg:sceneSero()});
 if(d.molecular&&d.molecular!=='-')s.push({t:'5) المولكيولار Molecular',d:d.molecular,svg:sceneMol()});
 return s;
}
var dx={steps:[],i:0,play:false};
function startDx(c,d){dx={steps:buildSteps(d),i:0,play:false};drawDx();}
function drawDx(){
 var box=document.getElementById('dxbox');if(!box)return;var s=dx.steps[dx.i];
 if(!s){box.innerHTML='';return}
 var h='<div class="dx"><div class="stage">'+s.svg+'</div><div class="cap"><div class="t">'+s.t+'</div><div class="d">'+esc(s.d)+'</div></div><div class="ctl"><button onclick="dxPlay()">'+(dx.play?'❚❚':'▶ شغّل')+'</button><button onclick="dxGo(-1)">→</button><div class="dots">';
 dx.steps.forEach(function(x,k){h+='<i class="'+(k===dx.i?'on':(k<dx.i?'done':''))+'" onclick="dxSet('+k+')"></i>'});
 h+='</div><button onclick="dxGo(1)">←</button></div></div>';box.innerHTML=h;
}
function dxSet(k){dx.i=k;drawDx()}
function dxGo(n){dx.i=Math.max(0,Math.min(dx.steps.length-1,dx.i+n));drawDx()}
function dxPlay(){stopDx();dx.play=!dx.play;if(dx.play){if(dx.i>=dx.steps.length-1)dx.i=0;drawDx();dxTimer=setInterval(function(){if(dx.i<dx.steps.length-1){dx.i++;drawDx()}else{dx.play=false;stopDx();drawDx()}},5500)}else drawDx()}
/* ---------- cases ---------- */
var QLABELS=['1. What is the most likely diagnosis?','2. State the causative agent (C.A.).','3. Mention the reservoir of infection.','4. Which clinical findings support your diagnosis?','5. How would you confirm the diagnosis in the laboratory?'];
function caseGroups(){var seen={},order=[];DATA.cases.forEach(function(c){var k=c.mixed?'__mixed':c.disease;if(!seen[k]){seen[k]={name:c.mixed?'كيسيز متنوعة (Mixed)':c.disease,mixed:c.mixed,list:[]};order.push(seen[k])}seen[k].list.push(c)});return order}
var caseQ='';
function renderCasesHome(app){
 var h='<div class="hero"><h1>الكيسيز</h1><p>120 كيس بشكل الامتحان: اقرا، جاوب، وبعدين اكشف الإجابة وطريقة الحل</p></div><input class="search" placeholder="ابحث عن مرض..." value="'+esc(caseQ)+'" oninput="caseQ=this.value;drawCases()"><div id="cl" style="margin-top:10px"></div>';
 app.innerHTML=h;drawCases();
}
function drawCases(){var q=caseQ.trim().toLowerCase(),h='';
 caseGroups().forEach(function(g,i){if(q&&g.name.toLowerCase().indexOf(q)<0)return;
  h+='<div class="acc'+(q?' open':'')+'"><div class="ah" onclick="this.parentNode.classList.toggle(\'open\')"><b>'+esc(g.name)+'</b><small>'+g.list.length+' كيس</small><span class="arw">◀</span></div><div class="ab">';
  g.list.forEach(function(c){var idx=DATA.cases.indexOf(c);h+='<span class="casenum" onclick="openCase('+idx+')">Case '+c.n+'</span>'});h+='</div></div>'});
 document.getElementById('cl').innerHTML=h||'<div class="srch-none">مفيش نتيجة</div>';}
function openCase(i){cur.view='case';cur.caseIdx=i;render();window.scrollTo(0,0)}
function toggleQ(i){document.getElementById('q5-'+i).classList.toggle('open')}
function revealAll(){for(var i=0;i<5;i++)document.getElementById('q5-'+i).classList.add('open')}
function renderCaseView(app){
 var c=DATA.cases[cur.caseIdx];
 var h='<div class="cv"><button class="back" onclick="go(\'cases\')">← كل الكيسيز</button>';
 h+='<div class="dhead"><span class="catlbl">'+(c.mixed?'Mixed cases':'بنك الكيسيز')+'</span><h2 style="font-size:17px">Case '+c.n+(c.mixed?'':' - '+esc(c.disease))+'</h2><div class="sub">اقرا الحالة وحاول تجاوب قبل ما تكشف</div></div>';
 h+='<div class="casetxt">'+esc(c.text)+'</div>';
 h+='<div class="reason"><h4>طريقة الحل: كل معلومة في الحالة بتوصلك لفين</h4>';
 c.clues.forEach(function(cl){h+='<div class="cl"><div class="c">'+esc(cl[0])+'</div><div class="e">⇐ '+esc(cl[1])+'</div></div>'});h+='</div>';
 for(var i=0;i<5;i++){h+='<div class="q5" id="q5-'+i+'" onclick="toggleQ('+i+')"><div class="qq">'+QLABELS[i]+' <span class="tap">(دوس تكشف الإجابة)</span></div><div class="aa">'+esc(c.answers[i])+'</div></div>'}
 h+='<div class="qnav"><button onclick="revealAll()">اكشف الكل</button></div>';
 h+='<div class="cardref" onclick="openCard('+c.card+')">افتح كارت الشرح: '+esc(c.disease)+' ◀</div>';
 h+='<div class="qnav"><button '+(cur.caseIdx>0?'onclick="openCase('+(cur.caseIdx-1)+')"':'disabled')+'>→ السابق</button><button '+(cur.caseIdx<DATA.cases.length-1?'onclick="openCase('+(cur.caseIdx+1)+')"':'disabled')+'>التالي ←</button></div></div>';
 app.innerHTML=h;
}
/* ---------- quiz ---------- */
function progKey(d){return 'zp_'+d}
function getProg(d){try{return JSON.parse(localStorage.getItem(progKey(d))||'{}')}catch(e){return{}}}
function renderQuizHome(app){
 var h='<div class="hero"><h1>اختبر نفسك</h1><p>دوس على الكارت تشوف الإجابة وعلّم عارف أو مش عارف</p></div><div class="qhome">';
 DATA.decks.forEach(function(d){var p=getProg(d.id);var known=Object.keys(p).filter(function(k){return p[k]==='k'}).length;
  h+='<div class="deck" onclick="openDeck(\''+d.id+'\')"><div class="ic">🃏</div><div><b>'+esc(d.name)+'</b><span>'+esc(d.desc)+' - '+d.items.length+' سؤال</span></div><div class="prog">'+known+'/'+d.items.length+' ✓</div></div>'});
 app.innerHTML=h+'</div>';
}
function openDeck(id){cur.view='deck';cur.deck=id;cur.idx=0;cur.flipped=false;render();window.scrollTo(0,0)}
function mark(ans){var d=DATA.decks.filter(function(x){return x.id===cur.deck})[0];var p=getProg(d.id);p[cur.idx]=ans;try{localStorage.setItem(progKey(d.id),JSON.stringify(p))}catch(e){}
 if(cur.idx<d.items.length-1){cur.idx++;cur.flipped=false;render()}else{toast('خلصت الـ deck!');go('quiz')}}
function renderDeck(app){
 var d=DATA.decks.filter(function(x){return x.id===cur.deck})[0];var it=d.items[cur.idx];var p=getProg(d.id);
 var known=Object.keys(p).filter(function(k){return p[k]==='k'}).length;
 var h='<div class="cv"><button class="back" onclick="go(\'quiz\')">← كل الـ decks</button><div class="qmeta"><span>'+esc(d.name)+'</span><span>'+(cur.idx+1)+'/'+d.items.length+' - عارف: '+known+'</span></div><div class="qcard flip" onclick="cur.flipped=!cur.flipped;render()">';
 if(cur.flipped)h+='<div><div class="q" style="font-size:14px;color:var(--mut);margin-bottom:10px">'+esc(it[0])+'</div><div class="a">'+esc(it[1])+'</div></div>';else h+='<div class="q">'+esc(it[0])+'</div>';
 h+='<div class="hint">'+(cur.flipped?'دوس تاني ترجع للسؤال':'دوس تظهر الإجابة')+'</div></div><div class="qnav"><button class="dont" onclick="mark(\'d\')">مش عارف ✗</button><button onclick="if(cur.idx>0){cur.idx--;cur.flipped=false;render();}">السابق</button><button class="know" onclick="mark(\'k\')">عارف ✓</button></div></div>';
 app.innerHTML=h;
}
render();
