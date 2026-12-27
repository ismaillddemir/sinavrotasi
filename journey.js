function greet(){
 const name=state.nickname||''
 let title=$('.adventure h1')
 if(title)title.textContent=name?'Merhaba, '+name+'!':state.active?'Kaldığın yerden':'Bugünün testi'
}
function wave(){
 const fox=$('.fox')
 if(!fox)return
 animal(fox,0,true)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 let t0=performance.now(),last=0
 function tick(now){
 if(!fox.isConnected)return
 let t=now-t0
 if(t>2400){animal(fox,0,true);return}
 if(now-last>40){
 last=now
 animal(fox,0,true,t>850&&t<1050,t<1600?Math.sin(t*Math.PI/400)*.32:0)
 }
 requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
function mission(){
 const date=new Date(),idx=(Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)+1)%subjects.length
 const s=subjects[idx],answered=new Set(currentDay().ids)
 const available=bank.filter(q=>activeQuestion(q[0])&&q[3]===s),left=available.filter(q=>!answered.has(q[0]))
 const done=Math.min(5,available.length-left.length)
 return {s,done,left}
}
function startMission(){
 const {s,done,left}=mission()
 if(done===5){home();return}
 if(state.active?.name==='Günlük görev · '+short(s)&&state.active.ids.every(id=>lookup[id][3]===s)){quiz();return}
 const fresh=shuffle(left.filter(q=>!state.answers[q[0]])),rest=shuffle(left.filter(q=>state.answers[q[0]]))
 begin([...fresh,...rest],5-done,0,'Günlük görev · '+short(s))
}
function challenge(){
 const {s,done}=mission(),complete=done===5
 return `<section class="task"><span class="taskIcon">${ic(1)}</span><div><b>${complete?'Günlük görevi tamamladın!':'Günlük görev'}</b><div>5 ${short(s)} sorusu çöz · ${done}/5</div></div><button class="secondary" onclick="${complete?'openMap()':'startMission()'}">${complete?'Haritam':'Görevi aç'}</button></section>`
}
const stops=[['Başlangıç',0,'🏕️'],['Göl',5,'⛵'],['Orman',15,'🌲'],['Kale',30,'🏰'],['Yayla',50,'🌿'],['Zirve',75,'🏔️']]
function trip(){
 const n=Object.keys(state.stars).length,base=Math.min(Math.floor((bank.length-1)/100)*100,Math.floor(n/100)*100)
 const places=stops.map(([name,k,icon])=>({name,k:base+k,icon})).filter(p=>p.k<bank.length)
 places.push({name:base===Math.floor((bank.length-1)/100)*100?'Büyük final':'Bayrak',k:Math.min(bank.length,base+100),icon:'🚩'})
 const current=places.filter(p=>p.k<=n).length-1
 return {n,places,current,base}
}
function journey(){
 const {n,places,current,base}=trip(),next=places[current+1]
 return `<section id="journey" class="panel"><div class="row"><h2>Başarı yolculuğum</h2><small>${1+base/100}. etap</small></div>
 <p>${next?next.name+' durağı için '+(next.k-n)+' yıldız daha kazan.':'Tüm durakları açtın!'}</p>
 <div class="atlas"><canvas aria-hidden="true"></canvas>${places.map((p,i)=>`<button class="point ${i<=current?'open':''} ${i===current?'here':''}" onclick="stopInfo(${i})" style="left:${8+i*84/(places.length-1)}%;top:${i%2?29:62}%" aria-label="${p.name}, ${p.k} yıldız, ${i===current?'buradasın':i<current?'açık':'kilitli'}"><span>${i<=current?p.icon:'🔒'}</span><b>${p.name}</b></button>`).join('')}</div>
 <div class="row foot"><span>Şu an · <b>${places[current].name}</b></span><span>${fmt(n)} yıldız</span></div></section>`
}
function stopInfo(i){
 const {n,places,current}=trip(),p=places[i]
 modal.className=''
 modal.innerHTML=`<h2>${p.icon} ${p.name}</h2><p>${i<=current?(i===current?'Bu duraktasın.':'Bu durağı geçtin.'):'Bu durak '+fmt(p.k)+' yıldızda açılır. '+(p.k-n)+' farklı soruyu ilk kez doğru yanıtlayarak buraya ulaşabilirsin.'}</p><div class="row"><button class="secondary" onclick="modal.close()">Kapat</button><button class="primary" onclick="modal.close();${state.active?'quiz()':'setup(\'\')'}">${state.active?'Devam et':'Test oluştur'}</button></div>`
 modal.showModal()
}
function paintRoute(){
 const el=$('.atlas canvas');if(!el)return
 const {places,current}=trip(),{c,p,o}=painter(el,800,195)
 o(676,182,138,36,'#b4e5ec');o(92,0,145,46,'#c3ebcf');o(555,10,89,18,'#c3ebcf')
 for(let [x,y] of [[37,35],[55,43],[242,25],[568,171],[585,165],[741,31],[760,38],[162,164]]){
 p('M'+x+' '+y+'l-10 20h20Z','#71b997')
 }
 for(let i=1;i<places.length;i++){
 const gap=672/(places.length-1),x=64+(i-1)*gap,y=i%2?121:57,z=i%2?57:121
 const path='M'+x+' '+y+' C'+(x+gap*.5)+' '+y+' '+(x+gap*.5)+' '+z+' '+(x+gap)+' '+z
 p(path,null,'#ffffff',17);c.setLineDash(i<=current?[]:[4,10]);p(path,null,i<=current?'#159978':'#9cb9ae',5);c.setLineDash([])
 }
}
function openMap(){
 if(!$('#journey'))progress()
 $('#journey').scrollIntoView({block:'center'})
}
function missionResult(t){
 return (t.missionDone?'<div class="done">Günlük görevi tamamladın!</div>':'')+(t.newPlace?'<button class="link" onclick="openMap()">Yeni durak açıldı · '+t.newPlace+'</button>':'')
}
function refreshDate(){
 if($('#rota')&&state.day?.date!==today())home()
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDate()})
setInterval(refreshDate,60000)
