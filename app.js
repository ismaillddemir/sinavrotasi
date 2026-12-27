const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),subjects=['Türkçe','Matematik','Fen Bilimleri','Sosyal Bilgiler','Din Kültürü ve Ahlak Bilgisi','Genel Yetenek',...(bank.some(q=>q[3]==='İngilizce')?['İngilizce']:[]),...new Set(bank.map(q=>q[3]).filter(s=>!['Türkçe','Matematik','Fen Bilimleri','Sosyal Bilgiler','Din Kültürü ve Ahlak Bilgisi','Genel Yetenek','İngilizce'].includes(s)))],short=s=>s===subjects[4]?'Din Kültürü':s,lookup=Object.fromEntries(bank.map(q=>[q[0],q])),unique=a=>[...new Set(a)].sort((x,y)=>x.localeCompare(y,'tr')),cities=unique(byProvince.map(q=>q[1])),fmt=x=>x.toLocaleString('tr-TR')
const paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M4 4H20V21H4ZM8 9H16M8 13H16M8 17H12','M6 3H18V21L12 17L6 21Z','M4 20V13M11 20V4M18 20V9','M9 6L15 12L9 18','M6 4V20L20 12Z','M11 7V15M7 11H15M17 17L22 22M19 11A8 8 0 1 1 3 11A8 8 0 1 1 19 11','M5 5L19 19M5 19L19 5']
const ic=(i,fill=false)=>'<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'
const storage=progressStore(lookup),state=storage.read()
function notifySave(){const n=$('#notice');n.textContent=storage.notice;n.hidden=!storage.notice}
function save(){storage.write(state);notifySave()}
notifySave()
let page=0,subject='',city='',year='',size=10,review=null,reviewPos=0
function show(html,n=page,scroll=true){page=n;document.documentElement?.classList.toggle("solving",html.includes('id="solve18"'));document.documentElement?.classList.toggle('landing',html.includes('id="rota"')||html.includes('id="explore18"')||html.includes('id="finishD"')||html.includes('id="growthE"')||html.includes('id="createF"')||html.includes('id="shelfG"')||html.includes('id="profileH"'));miniProfile();main.innerHTML=html;paintRoute();$('nav').innerHTML=['Ana Sayfa','Çıkmış Sorular','Test Oluştur','Soru Defterim','Gelişimim'].map((x,k)=>{const i=[0,4,1,2,3][k];return '<button class="'+(i===n?'active':'')+'" onclick="go('+i+')">'+(i===4?'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21"/></svg>':ic(i))+x+'</button>'}).join('');if(scroll)window.scrollTo(0,0)}
function go(n){review=null;[home,()=>setup(''),marks,progress,cityPick][n]()}
function rotaText(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function rotaTheme(change=false){
 const root=document.documentElement;if(!root)return
 let night=root.classList.contains('gece')
 try{if(!change)night=localStorage.getItem('sr18-tema')==='gece'}catch{}
 if(change){night=!night;try{localStorage.setItem('sr18-tema',night?'gece':'gunduz')}catch{}}
 root.classList.toggle('gece',night)
 const b=$('#tema');b.setAttribute('aria-pressed',String(night))
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(night?'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12l2 2M4 20l2-2M18 6l2-2"/>':'<path d="M21 13a9 9 0 1 1-10-10A8 8 0 0 0 21 13Z"/>')+'</svg>'
}
function home(){
 review=null
 const a=state.active,goal=state.goal||10,n=currentDay().ids.length
 const {s,done}=mission(),{L}=levelInfo(),{n:stars}=trip()
 const rows=byProvince.filter(q=>activeQuestion(q[0])&&graded(q[0]))
 const cc=unique(rows.map(q=>q[1])), yy=unique(rows.map(q=>q[2]))
 const featured=unique([...cc]).sort((x,y)=>['Ankara','Karabük','Kayseri','Trabzon'].includes(y)-['Ankara','Karabük','Kayseri','Trabzon'].includes(x)).slice(0,4)
 const order=subjects.map((_,i)=>i).sort((i,j)=>Number(subjects[i]==='Genel Yetenek')-Number(subjects[j]==='Genel Yetenek'))
 const cards=order.map((i,k)=>'<button class="iLesson c'+i+'" style="background:'+ (hue18[k]||'#e1f5fe')+'" onclick="setup(subjects['+i+'])"><span class="iArt" aria-hidden="true">'+(i<4?'<span class="object"></span>':'')+'</span>'+rotaText(short(subjects[i]))+ic(4)+'</button>').join('')
 const portable=typeof prefix18!=='undefined'&&prefix18===null
 const count=bank.length.toLocaleString('tr-TR')
 const arrow=ic(4)
 const prev=a&&lookup[a.ids[a.pos]]
 const origin=prev&&cc.find(c=>a.name?.startsWith(c))||prev?.[1]
 const banner=a?`<button class="iResume" onclick="quiz()"><span class="picture18 ${scene18(origin)}"></span><span><b>Kaldığın yerden devam et</b>${rotaText(a.name)} ${a.end?'<span class="clock"></span>':''}</span><progress value="${a.pos+1}" max="${a.ids.length}"></progress><span>${a.pos+1} / ${a.ids.length}</span><strong>Devam et ${arrow}</strong></button>`:''
 const citiesI=featured.map(c=>`<button class="iCity" onclick="cityPick(this.dataset.province)" data-province="${rotaText(c).replace(/"/g,'&quot;')}"><span class="picture18 ${scene18(c)}"><b>${new Set(rows.filter(q=>q[1]===c).map(q=>q[2])).size} yıl</b></span><span>${rotaText(c)}${arrow}</span></button>`).join('')
 show(`<div id="rota" class="iHome">
 <div class="iHero"><section><div>4. Sınıf · Proje Okulu Sınavları</div><h1>Çıkmış Sınav<br>Soruları</h1><div class="iMeta"><span>${cc.length} il</span><span>${yy[0]}–${yy[yy.length-1]}</span><span>${count} soru${portable?' · Seçki':''}</span></div></section>
 <form id="iFind"><h2>${ic(6).replace('M11 7V15M7 11H15','')} Sınavını bul</h2>
 <label>İl<select id="iCity"></select></label><label>Sınav yılı<select id="iYear"></select></label>
 <label>Ders<select id="iCourse"></select></label><button id="iStart" aria-live="polite" type="submit">Sınavı seç</button></form></div>
 <div class="iLower"><div class="iLeft">${banner}
 <div class="iHead"><h2>İlleri keşfet</h2><button onclick="cityPick()">${cc.length} ili gör ${arrow}</button></div>
 <div class="iCities">${citiesI}</div>
 <div class="iRail"><button onclick="begin(mix(),10,0)">${ic(1)}Günün testi<small>10 soru</small></button>
 <button onclick="customize()">${ic(3)}Günlük hedefim<small>${n} / ${goal} soru</small></button>
 <button onclick="openMap()">${starIcon()}Başarı yolculuğum<small>Seviye ${L} · ${stars} yıldız</small></button></div>
 <button class="iMission" onclick="${done===5?'openMap()':'startMission()'}">${ic(5,true)} Günlük görev · ${done===5?'Tamamladın!':short(s)+' · '+done+'/5'} ${arrow}</button></div>
 <section class="iSide"><h2>Derse göre seç</h2>${cards}</section></div>
 ${portable?'<details class="portableInfo"><summary>Seçkiden tam arşive nasıl geçerim?</summary><p>Tam paket ZIP dosyasını çıkar ve dist klasöründeki index.html dosyasını aç. Seçki ve tam arşivin ilerleme kayıtları ayrıdır.</p></details>':''}</div>`,0)
 if(document.documentElement){
 rotaTheme()
 const ci=$('#iCity'),yr=$('#iYear'),co=$('#iCourse'),start=$('#iStart')
 const fill=(el,list,chosen)=>{el.innerHTML='';list.forEach(v=>el.add(new Option(v?short(v):'Tüm dersler',v)));if(list.includes(chosen))el.value=chosen}
 const available=()=>rows.filter(q=>q[1]===ci.value&&q[2]===yr.value&&(!co.value||q[3]===co.value))
 function update(){const total=available().length;start.disabled=!total;start.textContent=total?total+' soruyla başla  →':'Soru bulunamadı'}
 function setCourses(){fill(co,['',...order.map(i=>subjects[i]).filter(d=>rows.some(q=>q[1]===ci.value&&q[2]===yr.value&&q[3]===d))],co.value);update()}
 function setYears(){fill(yr,unique(rows.filter(q=>q[1]===ci.value).map(q=>q[2])).reverse());setCourses()}
 fill(ci,cc,origin||'Karabük');setYears()
 ci.onchange=setYears;yr.onchange=setCourses;co.onchange=update
 $('#iFind').onsubmit=e=>{e.preventDefault();const list=available().sort((x,y)=>subjects.indexOf(x[3])-subjects.indexOf(y[3])||Number(x[5])-Number(y[5]));begin(list,list.length,4,[ci.value,yr.value,short(co.value)].filter(Boolean).join(' '))}
 }
 tickClock()
}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function mix(){let list=[],groups=subjects.map(s=>shuffle(bank.filter(q=>activeQuestion(q[0])&&q[3]===s)));while(list.length<10&&groups.some(g=>g.length))for(let g of shuffle(groups))if(list.length<10&&g.length)list.push(g.pop());return list}
let modeF='learn',wishF=10
function setup(s){
 review=null;subject=s;city=year='';modeF='learn';wishF=10;filters(true)
}
function pool(){return cityBank(city).filter(q=>activeQuestion(q[0])&&(!city||q[1]===city)&&(!year||q[2]===year)&&(!subject||q[3]===subject))}
function availableF(){return [...new Map(pool().filter(q=>graded(q[0])).map(q=>[q[0],q])).values()]}
function filters(top=false){
 const all=byProvince.filter(q=>activeQuestion(q[0])&&graded(q[0])&&(!subject||q[3]===subject))
 const cc=unique(all.map(q=>q[1])).sort((a,b)=>a.localeCompare(b,'tr'))
 if(!cc.includes(city))city=''
 const yy=unique(all.filter(q=>!city||q[1]===city).map(q=>q[2])).sort().reverse()
 if(!yy.includes(year))year=''
 const n=availableF().length
 size=wishF==='all'?n:Math.min(wishF,n)
 const opt=(a,v,label)=>'<option value="">'+label+'</option>'+a.map(x=>'<option '+(x===v?'selected':'')+'>'+x+'</option>').join('')
 const choices=[-1,...subjects.map((_,i)=>i).sort((a,b)=>Number(a===5)-Number(b===5))]
 const keep=top?'':document.activeElement?.id
 const minutes=top?15:($('#timeF')?.value||15)
 show(`<section id="createF">
 <div class="banner18"><div class="pan18" aria-hidden="true"></div><h1>Test oluştur</h1><div>Seç, başla, kendini dene!</div></div>
 <div class="fBody"><div>
 <h2><i>1</i> Hangi ders?</h2>
 <div class="fCards">${choices.map(i=>`<button id="fsub${i}" aria-pressed="${subject===(subjects[i]||'')}" onclick="subject=subjects[${i}]||'';filters()"><span aria-hidden="true" class="tile18 c${i}" style="background:${hue18[i]||'#d5f7ec'}">${i<0?'<span class="mixF"><i></i><i></i><i></i><i></i></span>':i<4?'<span class="object"></span>':''}</span>${i<0?'Karışık':short(subjects[i])}</button>`).join('')}</div>
 <div class="fSelect"><label>İl<select id="cityF" onchange="city=this.value;filters()">${opt(cc,city,'Tüm iller')}</select></label><label>Sınav yılı<select id="yearF" onchange="year=this.value;filters()">${opt(yy,year,'Tüm yıllar')}</select></label></div>
 <h2><i>2</i> Kaç soru çözmek istersin?</h2>
 <div class="fCounts">${[5,10,15,20,40].filter(x=>x<n).map(x=>`<button id="fnum${x}" aria-pressed="${size===x}" onclick="setF(${x})">${x}</button>`).join('')}<button id="fall" aria-pressed="${size===n}" onclick="setF('all')">Tümü (${fmt(n)})</button></div>
 <div class="fAdjust"><button aria-label="Bir soru azalt" onclick="stepF(-1)">−</button><label><input type="number" inputmode="numeric" aria-label="Soru sayısı" id="numberF" min="1" max="${n}" value="${size}" oninput="syncF(true)"> soru</label><button aria-label="Bir soru artır" onclick="stepF(1)">+</button><small>${fmt(n)} soru hazır</small></div>
 </div>
 <div><h2><i>3</i> Nasıl çalışalım?</h2>
 <div class="fModes">${[['learn','Öğrenme','Cevabını onayla, çözümü hemen gör.'],['exam','Sınav','Süren sınırsız. Sonuçları testin sonunda gör.'],['timer','Süreli sınav','Süren bitince testin otomatik biter.']].map(([m,title,tip])=>`<button aria-pressed="${modeF===m}" data-choice="${m}" onclick="modeF=this.dataset.choice;syncF()"><i></i><span>${title}<small>${tip}</small></span></button>`).join('')}</div>
 <label id="clockF" ${modeF==='timer'?'':'hidden'}>Süre <input id="timeF" aria-label="Sınav süresi, dakika" type="number" min="1" max="240" inputmode="numeric" value="${minutes}" oninput="syncF()"> dakika</label>
 <div class="fReady"><div aria-live="polite" id="sumF"></div><button id="startF" class="launch" onclick="launchF()">Teste başla →</button><button class="fReset" onclick="setup('')">Seçimleri sıfırla</button></div>
 </div></div></section>`,1,top)
 rotaTheme();syncF()
 if(keep)document.getElementById(keep)?.focus({preventScroll:true})
}
function stepF(d){setF(Math.max(1,Math.min(+$('#numberF').max,(Math.trunc(+$('#numberF').value)||0)+d)))}
function setF(x){wishF=x;$('#numberF').value=x==='all'?$('#numberF').max:x;syncF()}
function syncF(manual=false){
 const el=$('#numberF'),n=+el.max,timed=modeF==='timer',t=+$('#timeF').value
 size=+el.value
 const good=Number.isInteger(size)&&size>=1&&size<=n
 if(manual&&good)wishF=size
 const validTime=!timed||Number.isInteger(t)&&t>=1&&t<=240
 $('#clockF').hidden=!timed
 document.querySelectorAll('.fModes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.choice===modeF))
 document.querySelectorAll('.fCounts button').forEach(b=>b.setAttribute('aria-pressed',good&&size===(b.id==='fall'?n:+b.textContent)))
 const error=!n?'Bu seçimde soru yok. Başka bir ders seç.':!good?'1 ile '+fmt(n)+' arasında tam sayı yaz.':!validTime?'1 ile 240 arasında bir dakika seç.':''
 $('#sumF').innerHTML=error||'<b>'+[short(subject)||'Karışık',fmt(size)+' soru'].join(' · ')+'</b><small>'+[city,year,timed?t+' dakika':modeF==='learn'?'Öğrenme modu':'Sınav modu'].filter(Boolean).join(' · ')+'</small>'
 $('#startF').disabled=!!error
 return !error
}
function launchF(){
 if(!syncF()||tickClock())return
 let a=availableF()
 if(size<a.length){
  if(subject)shuffle(a)
  else{
   const groups=shuffle(subjects.map(s=>shuffle(a.filter(q=>q[3]===s))))
   a=[]
   while(a.length<size&&groups.some(g=>g.length))for(const g of groups)if(g.length)a.push(g.pop())
  }
 }else a.sort((a,b)=>subjects.indexOf(a[3])-subjects.indexOf(b[3])||Number(a[5])-Number(b[5]))
 begin(a,size,1,[city,year,short(subject)].filter(Boolean).join(' ')||'Karışık test',modeF==='timer'?+$('#timeF').value:0,modeF)
}
function startFilter(minutes=0){let a=pool();begin(size===a.length?a.sort((a,b)=>subjects.indexOf(a[3])-subjects.indexOf(b[3])||Number(a[5])-Number(b[5])):shuffle(a),size,page===4?4:1,[city,year,short(subject)].filter(Boolean).join(' '),minutes)}
function ask(title,msg,yes,fn){modal.className='';modal.innerHTML=`<h2>${title}</h2><p>${msg}</p><div class="row"><button class="secondary" onclick="modal.close()">Vazgeç</button><button id="yes" class="primary">${yes}</button></div>`;$('#yes').onclick=()=>{modal.close();fn()};modal.showModal()}
function modeName(t){return t.mode==='learn'?'Öğrenme modu':'Sınav modu'}
function isLearning(t){return t?.mode==='learn'&&!t.end}
function confirmed(t,id){return isLearning(t)&&t.confirmed?.[id]===true}
function submittedAnswers(t){return isLearning(t)?Object.fromEntries(Object.entries(t.a).filter(([id])=>confirmed(t,id))):t.a}
function begin(arr,count,origin,name='Karışık test',minutes=0,preset=''){
 arr=arr.filter(q=>activeQuestion(q[0]));count=Math.min(count,arr.length);
 if(!count||!arr.length)return
 const start=mode=>{
  const launch=()=>{review=null;page=origin;state.active={ids:arr.slice(0,count).map(q=>q[0]),pos:0,a:{},name:name||'Karışık test',mode,confirmed:{}};if(minutes)Object.assign(state.active,{duration:minutes,start:Date.now(),end:Date.now()+minutes*60000});save();quiz()}
  if(state.active)ask('Yeni teste geçilsin mi?','Yarım kalan testteki işaretlemelerin silinecek.','Yeni test',launch);else launch()
 }
 if(minutes){start('exam');return}
 if(preset==='learn'||preset==='exam'){start(preset);return}
 modal.className='modeDialog';modal.innerHTML=`<h2>Nasıl çalışmak istersin?</h2><p>${count} soru</p><fieldset class="modeOptions"><legend class="srOnly">Test modu</legend><label><input type="radio" name="testMode" value="learn" checked><span><b>📖 Öğrenme modu</b><small>Cevabını onayla, hemen öğren.</small></span></label><label><input type="radio" name="testMode" value="exam"><span><b>📝 Sınav modu</b><small>Cevapları ve çözümleri test sonunda gör.</small></span></label></fieldset><button class="primary fill" id="modeStart">Teste başla</button><button class="link fill" onclick="modal.close()">Vazgeç</button>`
 $('#modeStart').onclick=()=>{const mode=modal.querySelector('input[name="testMode"]:checked')?.value==='exam'?'exam':'learn';modal.close();start(mode)}
 modal.showModal()
}
function mark(id){let a=state.marks;if(a.includes(id))a.splice(a.indexOf(id),1);else a.push(id);save();quiz(false)}
function feedbackFor(id,ans){
 if(!graded(id))return '<section class="answerFeedback" role="status">Bu soru inceleniyor. Puanını ve yıldızlarını etkilemez.</section>'+(solutionFor(id)||'<details open class="explain"><summary>Neden puanlanmıyor?</summary><div>'+reviewNotes[id].replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</div></details>')
 const right=lookup[id][4],good=ans===right
 if(review?.fromShelf&&!ans)return '<section class="answerFeedback">Doğru cevap <b>'+right+'</b></section>'+(solutionFor(id)||'')
 return `<section class="answerFeedback ${good?'correct':ans?'incorrect':'unanswered'}" role="status"><b>${good?'✓ Harika, doğru cevap!':ans?'Yanlış cevap. Birlikte öğrenelim.':'Bu soruyu boş bırakmışsın.'}</b><div>Senin cevabın <b>${ans||'Boş'}</b> · Doğru cevap <b>${right}</b></div></section>`+(solutionFor(id)||'<p class="solutionPending">Açıklamalı çözüm henüz hazırlanmadı.</p>')
}
function quiz(top=true){
 if(tickClock())return
 const t=review||state.active
 if(!t)return home()
 const i=review?reviewPos:t.pos,id=t.ids[i],q=lookup[id],m=state.marks.includes(id),last=i===t.ids.length-1,ans=t.a[id],learn=!review&&isLearning(t),locked=!!review||confirmed(t,id),pending=learn&&!locked&&!!ans
 const next=last?(review?'results(review)':'finish()'):'move(1)'
 const exit=review?'results(review)':'home()'
 const idx=i+1,total=t.ids.length,timed=t.end&&!review
 show(`<section id="solve18">
 <div class="sBar"><div class="sBrand">Sınav Rotası</div><button onclick="${exit}">${sIcon('exit')}${review?t.fromShelf?'Defterime dön':t.study?'Yanlışlarıma dön':'Sonuçlara dön':timed?'Çık · Süre işler':'Kaydet ve çık'}</button></div>
 <div class="sHero"><h1>${short(q[3])}</h1><span>${sourceCity(q)} · ${q[2]}</span><b>${sIcon(review?'page':learn?'cap':'time')}${review?'Cevap inceleme':modeName(t)}</b></div>
 <div class="sProgress"><h2 tabindex="-1">Soru ${idx} <span>/ ${total}</span></h2>
 ${timed?'<b class="clock"></b><button class="sOpt" onclick="sheet()">Optik form</button>':''}
 <button class="sMark" aria-label="${m?'Kaydı kaldır':'Soruyu kaydet'}" aria-pressed="${m}" onclick="mark('${id}')">${ic(2,m)}${m?'Kaydedildi':'Kaydet'}</button></div>
 <div class="sTrack"><div style="width:${100*idx/total}%"></div></div>
 <div class="sBoard">${questionCard(q)}
 <div class="sSide"><h2>Cevabın</h2>
 <div class="answer" aria-label="Cevap seçenekleri">${[...'ABCD'].map(a=>'<button aria-label="'+a+(locked&&graded(id)&&a===q[4]?' — doğru cevap':locked&&a===ans?' — senin cevabın':'')+'" aria-pressed="'+(ans===a)+'" class="'+(locked&&graded(id)?(a===q[4]?'good':a===ans?'bad':''):ans===a?'sel':'')+'" '+(locked?'disabled':'onclick="choose(\''+a+'\')"')+'>'+a+'</button>').join('')}</div>
 ${learn&&!locked?'<button class="primary fill confirmAnswer" '+(!ans?'disabled':'')+' onclick="confirmAnswer()">Cevabımı onayla</button>':''}
 ${locked?feedbackFor(id,ans):''}
 <div class="sNav"><button ${i?'':'disabled'} onclick="move(-1)">${sIcon('left')}Önceki</button>
 <button onclick="questionList18()">${sIcon('grid')}Sorular</button>
 <button ${pending?'disabled':''} onclick="${next}">${last?(review?t.fromShelf?'Defterim':'Sonuçlar':'Testi bitir'):learn&&!locked&&!ans?'Boş geç':'Sonraki'}${sIcon('right')}</button></div>
 ${!review&&!last?'<button class="sFinish" onclick="finish()">Testi bitir</button>':''}
 </div></div></section>`,page,top);tickClock()
}
function sIcon(key){
 const p={exit:'M10 4H4v16h6M8 12h13m-5-5 5 5-5 5',left:'M21 12H3m7-7-7 7 7 7',right:'M3 12h18m-7-7 7 7-7 7',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',cap:'M2 9l10-5 10 5-10 5zM6 12v5q6 4 12 0v-5M22 9v8',pen:'M3 21l1-5L17 3l4 4-13 13zM14 6l4 4',page:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6',time:'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0'}
 return '<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+p[key]+'"/></svg>'
}
function questionList18(){
 if(tickClock())return
 const t=review||state.active;if(!t)return
 const pos=review?reviewPos:t.pos
 dialogBox('Sorular',`<p>Gitmek istediğin soru numarasını seç.</p><div class="sNumbers">${t.ids.map((id,k)=>{
 const done=t.a[id]&&(review||!isLearning(t)||confirmed(t,id)),wait=!done&&!!t.a[id]
 return '<button '+(k===pos?'aria-current="step" ':'')+'class="'+(done?'filled':wait?'waiting':'')+'" aria-label="'+(k+1)+'. soru, '+(done?'yanıtlandı':wait?'onay bekliyor':'boş')+'" onclick="goto18('+k+')">'+(k+1)+(done?' ✓':wait?' …':'')+'</button>'
 }).join('')}</div><p>✓ Yanıtlandı'+(isLearning(t)&&!review?'　… Onay bekliyor':'')+'</p><button class="secondary fill" onclick="modal.close()">Geri dön</button>`,'sList')
 modal.querySelector?.('[aria-current="step"]')?.scrollIntoView?.({block:'nearest'})
}
function goto18(i){
 if(tickClock())return
 const t=review||state.active;if(!t||!t.ids[i])return
 modal.close()
 if(review)reviewPos=i;else{t.pos=i;save()}quiz()
}
function choose(a){
 if(tickClock()||review||!state.active||!['A','B','C','D'].includes(a))return
 const t=state.active,id=t.ids[t.pos]
 if(confirmed(t,id))return
 tone();if(t.a[id]===a)delete t.a[id];else t.a[id]=a
 save();quiz(false);document.querySelectorAll(".answer button")["ABCD".indexOf(a)]?.focus?.({preventScroll:true})
}
function confirmAnswer(){
 if(tickClock()||review)return
 const t=state.active,id=t?.ids[t.pos]
 if(!isLearning(t)||!t.a[id]||confirmed(t,id))return
 t.confirmed=t.confirmed??{};t.confirmed[id]=true;save();quiz(false);$(".answerFeedback")?.scrollIntoView?.({block:"nearest"})
}
function move(d){
 if(tickClock())return
 const t=review||state.active
 if(!t)return
 const i=review?reviewPos:t.pos,to=i+d
 if(to<0||to>=t.ids.length)return
 if(!review&&d>0&&isLearning(t)&&t.a[t.ids[i]]&&!confirmed(t,t.ids[i]))return
 if(review)reviewPos=to;else{t.pos=to;save()}quiz()
}
function score(t){let right=0,wrong=0;const a=submittedAnswers(t);const ids=t.ids.filter(graded);for(let id of ids)if(a[id])a[id]===lookup[id][4]?right++:wrong++;return [right,wrong,ids.length-right-wrong]}
function finish(){if(tickClock())return;let t=state.active,b=score(t)[2];ask('Testi bitiriyor musun?',b?b+' soru boş'+(isLearning(t)?' veya onaysız':'')+' kaldı. İstersen geri dönüp cevaplayabilirsin.':'Tüm soruları cevapladın. Sonuçlarını görebilirsin.','Bitir',()=>complete(t))}
function complete(t,expired=false){if(!t||state.active!==t)return
if(isLearning(t))t.a=submittedAnswers(t)
if(t.end){t.expired=expired||Date.now()>=t.end;t.elapsed=Math.min(t.duration*60,Math.max(0,Math.floor((Date.now()-t.start)/1000)))}
record(t);let prior=levelInfo().L,old=trip(),before=mission().done;credit(t);countDay(t,prior);const now=trip();t.missionDone=before<5&&mission().done===5;if(old.base!==now.base||old.current!==now.current)t.newPlace=now.places[now.current].name;Object.assign(state.answers,t.a);t.date=new Date().toLocaleDateString('tr-TR');state.history.unshift(t);state.history=state.history.slice(0,30);state.active=null;save();results(t);celebrate(t)}
function inspect(t,i){review=t;reviewPos=i;quiz()}
let sheetD
const namesD=['Doğru','Yanlış','Boş','İncelemede']
function analyzeD(t){
 const a=submittedAnswers(t)
 const list=t.ids.map((id,i)=>{
  const q=lookup[id],kind=!graded(id)?3:!a[id]?2:a[id]===q[4]?0:1
  return {id,i,q,kind}
 })
 const groups=[...new Set(list.map(x=>x.q[3]))].map(name=>{
  const all=list.filter(x=>x.q[3]===name),counts=namesD.map((_,j)=>all.filter(x=>x.kind===j).length)
  const [r,w,b]=counts,n=r+w+b
  return {name,r,w,b,n,all}
 })
 return {list,groups,k:-1,g:-1}
}
function results(t){
 if(t.fromShelf){returnG();return}
 if(t.study){review=null;mistakes();return}
 if(t!==review||!sheetD||sheetD.test!==t)sheetD={...analyzeD(t),test:t}
 review=t
 const {groups,list}=sheetD,[r,w,b]=score(t),n=r+w+b,extra=t.ids.length-n
 const pick=groups.filter(x=>x.w+x.b).sort((a,b)=>b.w-a.w||b.b-a.b)[0]
 const practice=pick?pick.all.filter(x=>[1,2].includes(x.kind)&&activeQuestion(x.id)).sort((a,b)=>a.kind-b.kind).slice(0,5):[]
 sheetD.practice=practice.map(x=>x.q)
 const title=!n?'Testin bitti':r===n?'Hepsi doğru!':r/n>=.8?'Harika iş çıkardın!':r?'Adım adım ilerliyorsun!':'Birlikte deneyelim!'
 const tip=practice.length?(pick.w?short(pick.name)+' dersinde '+pick.w+' yanlışın var. Birlikte tekrar edelim.':short(pick.name)+' dersinde '+pick.b+' soruyu boş bıraktın. İlkinden başlayalım.'):''
 const prize=t.gain||t.badges?.length?earned({...t,badges:t.badges||[]}):''
 show(`<section id="finishD">
 <div class="way18"><button onclick="home()">← Ana sayfa</button><span>Test sonucu</span><button onclick="go(3)">Gelişimim →</button></div>
 <div class="heroD"><div>${t.name}</div><h1>${title}</h1><div>${n?n+' sorudan '+r+' doğru':'Puanlanan soru yok'}</div></div>
 <div class="metaD"><span>${t.end?'Süreli sınav':modeName(t)}${n?' · %'+Math.round(100*r/n)+' doğru':''}${t.end?' · '+(t.expired?'Süre doldu · ':'')+clockText(t.elapsed)+' / '+t.duration+' dk':''}</span>${prize}${welcome(t)}${missionResult(t)}</div>
 ${extra?'<p>'+extra+' soru incelemede olduğu için puana katılmadı.</p>':''}
 <div class="totalsD">${[r,w,b].map((v,j)=>`<button class="type${j}" onclick="selectD(-1,${j},true)" aria-label="${v} ${namesD[j]} soruyu incele"><i aria-hidden="true">${['✓','×','–'][j]}</i><span><b>${v}</b>${namesD[j]}</span></button>`).join('')}</div>
 <div class="nextD"><div><strong>${practice.length?'Sıradaki adımın':n&&r===n?'Bu testi eksiksiz tamamladın!':'Yeni bir test seçebilirsin.'}</strong>${tip?'<p>'+tip+'</p>':''}</div>
 ${practice.length?`<button class="launch" onclick="begin(sheetD.practice,sheetD.practice.length,3,'${short(pick.name)} tekrarı')">${practice.length} soru çalış →</button>`:`<button class="launch" onclick="go(1)">Test oluştur →</button>`}</div>
 <div class="columnsD"><section><h2>Derslerim</h2><div class="boxD">
 ${groups.map(({name,r,w,b,n},j)=>{
 const i=subjects.indexOf(name)
 return `<button class="subjectD" onclick="selectD(${j},-1,true)"><span class="tile18 c${i}" style="background:${hue18[i]}" aria-hidden="true">${i<4?'<span class="object"></span>':'<canvas data-sub="'+i+'"></canvas>'}</span><span><span class="lineD"><b>${short(name)}</b><b>${r}/${n}</b></span><span class="barD">${[r,w,b].map((v,k)=>'<i class="type'+k+'" style="width:'+100*v/(n||1)+'%"></i>').join('')}</span><small>${r} doğru · ${w} yanlış · ${b} boş</small></span>${ic(4)}</button>`
 }).join('')}</div></section>
 <section id="answersD"><h2>Cevaplarım</h2><div class="boxD filtersD">
 <select aria-label="Ders seç" onchange="selectD(+this.value,sheetD.k)"><option value="-1">Tüm dersler</option>${groups.map((x,i)=>'<option value="'+i+'">'+short(x.name)+'</option>').join('')}</select>
 <div class="chipsD"></div><div class="gridD" aria-live="polite"></div>
 <p>Çözümü görmek için soru numarasına dokun.</p>
 ${w+b?'<button class="againD" onclick="retry(review)">Yanlış ve boşları çöz ('+(w+b)+')</button>':''}</div></section></div></section>`,3)
 document.querySelectorAll('[data-sub]').forEach(el=>draw(el,+el.dataset.sub))
 selectD(sheetD.g,sheetD.k)
}
function selectD(g,k,jump=false){
 const s=sheetD;s.g=g;s.k=k
 const list=g<0?s.list:s.groups[g].all
 $('#answersD select').value=g
 $('.chipsD').innerHTML=['Tümü',...namesD].map((v,i)=>i===4&&!s.list.some(x=>x.kind===3)?'':`<button aria-pressed="${i-1===k}" onclick="selectD(${g},${i-1})">${v}</button>`).join('')
 $('.gridD').innerHTML=list.filter(x=>k<0||x.kind===k).map(({i,q,kind})=>`<button class="type${kind}" aria-label="${i+1}. soru, ${short(q[3])}, ${namesD[kind]}" onclick="inspect(review,${i})">${i+1}<sup aria-hidden="true">${['✓','×','–','?'][kind]}</sup></button>`).join('')||'<span>Bu seçimde soru yok.</span>'
 if(jump)$('#answersD').scrollIntoView({block:'start'})
}
function retry(t){let a=t.ids.filter(id=>graded(id)&&t.a[id]!==lookup[id][4]).map(id=>lookup[id]);begin(a,a.length,3,'Tekrar testi')}
function rows(ids,action,t){return '<div class="panel">'+ids.map((id,i)=>{let q=lookup[id];return `<button class="review" onclick="${action(i)}"><div class="row"><span>${i+1}. ${short(q[3])}<small>${sourceCity(q)} · ${q[2]} · Soru ${q[5]}${solutions[id]?' · Çözümlü':''}</small></span>${t?'<span style="color:'+(!graded(id)?'#51615d':t.a[id]===q[4]?'#087761':'#a04121')+'">'+(!graded(id)?'İncelemede':t.a[id]===q[4]?'Doğru':t.a[id]?'Yanlış':'Boş')+'</span>':ic(4)}</div></button>`}).join('')+'</div>'}
const labelsG=['Kaydettiklerim','Yanlışlarım','Boşlarım']
let shelfG
function dataG(){
 const last=new Map()
 for(const t of state.history)for(const id of t.ids)if(!last.has(id)&&lookup[id]&&graded(id))last.set(id,t.a[id]||'')
 const wrong=Object.keys(state.answers).filter(id=>lookup[id]&&graded(id)&&state.answers[id]&&state.answers[id]!==lookup[id][4])
 return [[...new Set(state.marks.filter(id=>lookup[id]))].reverse(),wrong.reverse(),[...last.keys()].filter(id=>!last.get(id))]
}
function marks(tab=0){
 shelfG={tab,sub:-1,limit:12}
 renderG(true)
}
function filterG(i){shelfG.sub=i;shelfG.limit=12;renderG(false)}
function renderG(top=false){
 review=null
 const s=shelfG,sets=dataG(),all=sets[s.tab],list=all.filter(id=>s.sub<0||lookup[id][3]===subjects[s.sub])
 s.ids=list;s.play=list.filter(graded)
 const count=i=>all.filter(id=>lookup[id][3]===subjects[i]).length
 const tabs=labelsG.map((name,i)=>`<button aria-pressed="${s.tab===i}" onclick="marks(${i})"><span>${sets[i].length}</span>${name}</button>`).join('')
 const tips=['Sorunun üstündeki yer imine dokunarak buraya kaydedebilirsin.','Son cevabın yanlışsa soru burada görünür. Doğru çözüp testi bitirdiğinde listeden çıkar.','Son 30 testinde en son boş bıraktığın sorular. Birini yanıtlayıp testi bitirince buradan kalkar.']
 const tools=all.length?`<div class="gFilter"><label>Ders seç<select onchange="filterG(+this.value)"><option value="-1">Tüm dersler (${all.length})</option>${subjects.map((x,i)=>count(i)?'<option value="'+i+'" '+(s.sub===i?'selected':'')+'>'+short(x)+' ('+count(i)+')</option>':'').join('')}</select></label>
 <div>${s.play.length>5?'<button class="againD" onclick="solveG(5)">5 soru çöz</button>':''}${s.play.length?'<button class="launch" onclick="solveG()">Tümünü çöz ('+s.play.length+') →</button>':''}</div></div>`:''
 const rows=list.slice(0,s.limit).map((id,k)=>{
 const q=lookup[id],i=subjects.indexOf(q[3]),m=state.marks.includes(id),a=state.answers[id]
 const status=!graded(id)?'İncelemede':s.tab===2?'Boş':!a?'Yeni':a===q[4]?'Doğru':'Yanlış'
 return `<article class="boxD"><div class="gInfo"><span class="tile18 c${i}" aria-hidden="true" style="background:${hue18[i]}">${i<4?'<span class="object"></span>':''}</span><span><b>${short(q[3])}</b><small>${rotaText(sourceCity(q))} · ${q[2]} · Soru ${q[5]}</small></span>
 <button class="gMark" aria-pressed="${m}" aria-label="${m?'Kaydı kaldır':'Kaydet'} · ${short(q[3])} soru ${q[5]}" onclick="toggleG(${k})">${ic(2,m)}</button></div>
 <div class="gActions"><span class="gState" data-status="${status}">${status}</span><button onclick="reviewG(${k})">İncele</button>${graded(id)?'<button onclick="solveG(1,'+k+')">Çöz →</button>':''}</div></article>`
 }).join('')
 const breakdown=s.tab===1&&all.length?`<section class="gBreak boxD"><h2>Hangi derste kaç yanlışım var?</h2>${subjects.map((v,i)=>count(i)?`<button aria-pressed="${s.sub===i}" onclick="filterG(${s.sub===i?-1:i})"><span>${short(v)}</span><span class="barD"><i class="type1" style="width:${count(i)*100/all.length}%"></i></span><b>${count(i)}</b></button>`:'').join('')}</section>`:''
 const empty=`<div class="boxD gEmpty"><h2>${['Henüz soru kaydetmedin.','Şu an yanlışın yok.','Şu an boş sorun yok.'][s.tab]}</h2><button class="launch" onclick="go(1)">Test oluştur →</button></div>`
 show(`<section id="shelfG"><div class="banner18"><div class="pan18 map18" aria-hidden="true"></div><h1>Soru defterim</h1><div>${['Sakladığın sorular','Bir daha deneyelim!','Kaldığın yerden başla'][s.tab]}</div></div>
 <div class="gTabs">${tabs}</div>
 <p>${tips[s.tab]}</p>
 ${breakdown}${tools}
 ${s.undo?'<div class="gUndo" role="status">Kayıt kaldırıldı. <button onclick="undoG()">Geri al</button></div>':''}
 ${list.length?'<div class="gGrid">'+rows+'</div>':empty}
 ${list.length>s.limit?'<button class="againD gMore" onclick="shelfG.limit+=12;renderG()">Daha fazla soru göster</button>':''}
 </section>`,2,top)
 rotaTheme()
}
function toggleG(k){
 const s=shelfG,id=s.ids[k],i=state.marks.indexOf(id)
 if(i<0){state.marks.push(id);s.undo=null}
 else{state.marks.splice(i,1);s.undo={id,i};if(!dataG()[s.tab].some(x=>lookup[x][3]===subjects[s.sub]))s.sub=-1}
 save();renderG()
}
function undoG(){
 const {i,id}=shelfG.undo
 if(!state.marks.includes(id))state.marks.splice(i,0,id)
 shelfG.undo=null;save();renderG()
}
function solveG(limit,k){
 const ids=k===undefined?(limit?shuffle([...shelfG.play]).slice(0,limit):shelfG.play):[shelfG.ids[k]]
 begin(ids.filter(graded).map(id=>lookup[id]),ids.length,2,labelsG[shelfG.tab])
}
function reviewG(k){
 if(tickClock())return
 const test=state.active
 const blocked=test&&!isLearning(test)?new Set(test.ids):new Set()
 const id=shelfG.ids[k]
 if(blocked.has(id)){
  dialogBox('Sınavın devam ediyor','<p>Bu sorunun çözümünü sınavı bitirdikten sonra görebilirsin.</p><button class="primary fill" onclick="modal.close();quiz()">Sınava dön</button><button class="link fill" onclick="modal.close()">Kapat</button>')
  return
 }
 const visible=shelfG.ids.filter(x=>!blocked.has(x))
 shelfG.y=window.scrollY
 inspect({study:true,fromShelf:true,ids:visible,a:shelfG.tab===2?{}:{...state.answers}},visible.indexOf(id))
}
function returnG(){
 if(!dataG()[shelfG.tab].some(x=>lookup[x][3]===subjects[shelfG.sub]))shelfG.sub=-1
 renderG();window.scrollTo(0,shelfG.y||0)
}
function saved(i,one){let a=one?[state.marks[i]]:state.marks;begin(a.map(id=>lookup[id]),a.length,2,'Kaydedilenler')}
function statsE(){
 const ids=Object.keys(state.answers).filter(id=>graded(id)&&state.answers[id])
 const rows=subjects.map((name,i)=>{
  const all=ids.filter(id=>lookup[id][3]===name)
  const wrong=all.filter(id=>state.answers[id]!==lookup[id][4])
  return {name,i,n:all.length,r:all.length-wrong.length,wrong}
 })
 const retry=rows.slice().sort((a,b)=>b.wrong.length-a.wrong.length).find(row=>row.wrong.some(activeQuestion))
 const count=rows.reduce((sum,x)=>sum+x.r,0)
 return {rows,n:ids.length,count,retry}
}
function practiceE(i){
 const row=statsE().rows[i],set=row.wrong.filter(activeQuestion).slice(0,5).map(id=>lookup[id])
 if(set.length)begin(set,set.length,3,short(row.name)+' tekrarı')
 else setup(row.name)
}
function graphE(limit){
 const tests=state.history.slice(0,limit)
 const bars=tests.map((t,i)=>{
  const [r,w,b]=score(t),n=r+w+b,p=n?Math.round(100*r/n):0
  return `<button onclick="results(state.history[${i}])" aria-label="${rotaText(t.name)} · ${rotaText(t.date)} · ${n?r+' doğru, '+w+' yanlış, '+b+' boş':'Puanlanmadı'}"><span>${n?'%'+p:'—'}</span><i style="height:${4+p*.91}px"></i><small>${i===0?'Son':tests.length-i+'.'}</small></button>`
 }).reverse().join('')
 return tests.length?`<div class="ePlot">${bars}</div><p>Her sütun bir testin doğru yüzdesini gösterir. Sonucuna bakmak için sütuna dokun.</p>`:'<p>İlk testini bitirince sonucunu burada göreceksin.</p>'
}
function progress(){
 review=null
 const {rows,n,count,retry}=statsE(),done=currentDay().ids.length,goal=state.goal||10,lv=levelInfo()
 const days=Array.from({length:7},(_,i)=>{
 const d=new Date();d.setDate(d.getDate()-6+i)
 const day=d.toLocaleDateString('tr-TR'),worked=!!state.days[day]
 return `<span class="${worked?'worked':''}" aria-label="${day} · ${worked?'Çalıştın':'Kayıt yok'}"><i>${worked?'✓':d.getDate()}</i>${i===6?'Bugün':['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'][d.getDay()]}</span>`
 }).join('')
 const preview=retry?retry.wrong.filter(activeQuestion).slice(0,5).length:0
 const suggest=state.active?['Yarım kalan testin var',rotaText(state.active.name),'Devam et','quiz()']:retry?['Bugün ne çalışsam?',short(retry.name)+' dersinde yanıldığın soruları yeniden dene.',preview+' soru çöz','practiceE('+retry.i+')']:[n?'Yeni bir teste hazır mısın?':'İlk adımı atalım','Farklı derslerden 10 soruluk bir test seni bekliyor.','Teste başla','begin(mix(),10,3)']
 show(`<section id="growthE">
 <div class="banner18"><div class="pan18 map18" aria-hidden="true"></div><h1>Gelişimim</h1><div>${n?n+' farklı soru çözdün.':'Her soru bir adım!'}</div><strong>${n?count+' doğru · '+(n-count)+' yanlış':'İlk testinle başla.'}</strong></div>
 <div class="eStats">
 <button onclick="customize()"><span class="eRing" style="--value:${Math.min(100,100*done/goal)}%"><b>${done}</b></span><span>Günlük hedefim<small>${done>=goal?'Hedef tamamlandı!':goal+' sorudan '+done+' tanesi'}</small></span></button>
 <button onclick="openMap()"><span class="medal"></span><span>Seviye ${lv.L}<small>${lv.n} yıldız · Haritayı aç</small></span></button>
 <button onclick="collection()"><span class="eSun">${streak()}</span><span>Günlük serim<small>${streak()} gün · Çıkartmalarım</small></span></button></div>
 <div class="nextD"><div><strong>${suggest[0]}</strong><p>${suggest[1]}</p></div><button class="launch" onclick="${suggest[3]}">${suggest[2]} →</button></div>
 <div class="eSplit"><section class="boxD"><h2>Son 7 günüm</h2><div class="eDays">${days}</div><p>✓ işareti, soru yanıtlayıp test bitirdiğin günleri gösterir.</p></section>
 <section class="boxD"><div class="lineD"><h2>Testlerim</h2>${state.history.length>5?'<select aria-label="Grafikteki test sayısı" onchange="document.getElementById(\'barsE\').innerHTML=graphE(+this.value);const plot=document.querySelector(\'.ePlot\');plot.scrollLeft=plot.scrollWidth"><option value="5">Son 5 test</option><option value="10">Son 10 test</option></select>':''}</div><div id="barsE">${graphE(5)}</div></section></div>
 <div class="eHead"><h2>Derslerim</h2><button onclick="mistakes()">Yanlışlarım (${n-count}) →</button></div>
 <p>Her soruda son verdiğin cevabı saydık. Çalışmak istediğin derse dokun.</p>
 <div class="eLessons">${rows.map(({name,i,r,n})=>`<button class="boxD" onclick="setup(subjects[${i}])"><span class="tile18 c${i}" style="background:${hue18[i]}" aria-hidden="true">${i<4?'<span class="object"></span>':''}</span><span><b>${short(name)}</b><span class="barD"><i class="type0" style="width:${n?100*r/n:0}%"></i></span><small>${n?r+' doğru · '+(n-r)+' yanlış':'Henüz başlamadın'}</small></span>${ic(4)}</button>`).join('')}</div>
 <h2 class="eHead">Son testlerim</h2>
 ${state.history.length?`<div class="boxD eHistory">${state.history.map((t,i)=>{const [r,w,b]=score(t);return `<button ${i>=5?'hidden':''} onclick="results(state.history[${i}])"><span>${rotaText(t.name)}<small>${rotaText(t.date)} · ${modeName(t)}</small></span><span>${r+w+b?r+' / '+(r+w+b)+' doğru':'Puanlanmadı'}</span>${ic(4)}</button>`}).join('')}${state.history.length>5?'<button onclick="expandE(this)">Diğer testleri göster</button>':''}</div>`:'<p>Bitirdiğin son 30 testi burada bulabilirsin.</p>'}
 ${journey()}${trophyWall()}${lv.n?'<button class="againD" onclick="certificate()">Başarı sertifikam</button>':''}</section>`,3)
 rotaTheme()
}
function expandE(btn){
 const list=btn.parentElement.children
 for(let i=5;i<list.length-1;i++)list[i].hidden=!list[i].hidden
 btn.textContent=list[5].hidden?'Diğer testleri göster':'Daha az göster'
}
function wrongTest(){let a=bank.filter(q=>graded(q[0])&&state.answers[q[0]]&&state.answers[q[0]]!==q[4]);begin(a,a.length,3,'Yanlışlarım')}
initPlay()
if(!review)home()
