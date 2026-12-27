let audioCtx
const goods=[['🎀','Kurdele',2],['🕶️','Gözlük',5],['🎩','Şapka',10],['👑','Taç',20],['🎧','Kulaklık',30],['🎓','Kep',40]]
const stamps=['🐬','🦋','🌞','🪐','🐳','🌈','🐣','🐞','🦉','🌵','🚀','🍀','🌻','🐝','🐢','🦜','🦄','🐙','🦩','🛸']
function initPlay(){
 state.owned=state.owned??[];state.gifts=state.gifts??{};state.days=state.days??{}
 for(const t of state.history)if(Object.keys(t.a).length)state.days[t.date]=true
 tickClock();setInterval(tickClock,500)
 document.addEventListener('visibilitychange',tickClock)
}
function tone(win=false){
 if(!state.audio)return
 try{
 audioCtx=audioCtx??new (window.AudioContext||window.webkitAudioContext)()
 audioCtx.resume()
 ;(win?[523,659,784]:[622]).forEach((hz,i)=>{
 const o=audioCtx.createOscillator(),g=audioCtx.createGain(),start=audioCtx.currentTime+i*.115
 o.frequency.value=hz;g.gain.setValueAtTime(.045,start);g.gain.exponentialRampToValueAtTime(.001,start+.17)
 o.connect(g);g.connect(audioCtx.destination);o.start(start);o.stop(start+.18)
 })
 }catch{}
}
function streak(){
 let d=new Date(),total=0
 if(!state.days[today()])d.setDate(d.getDate()-1)
 while(state.days[d.toLocaleDateString('tr-TR')]){total++;d.setDate(d.getDate()-1)}
 return total
}
function record(t){
 if(!Object.keys(t.a).length)return
 const day=today()
 state.days[day]=true
 if(!state.gifts[day]){
 let rest=stamps.filter(s=>!Object.values(state.gifts).includes(s))
 if(!rest.length)rest=stamps
 t.gift=state.gifts[day]=rest[Math.floor(Math.random()*rest.length)]
 }
 tone(true)
}
function speech(){
 return '<span class="speech">'+(state.active?'Devam edelim mi?':currentDay().ids.length>=(state.goal||10)?'Hedef tamam!':mission().done===5?'Görev tamam!':'Hazır mısın?')+'</span>'
}
function balance(){return Math.max(0,Object.keys(state.stars).length-state.owned.reduce((a,i)=>a+goods[i][2],0))}
function gear(){
 if(state.wear==null)return ''
 return '<span class="gear g'+state.wear+'">'+goods[state.wear][0]+'</span>'
}
function dialogBox(title,body,cls=''){
 modal.className=cls
 modal.innerHTML='<div class="row"><h2>'+title+'</h2><button class="mark" aria-label="Kapat" onclick="modal.close()">'+ic(7)+'</button></div>'+body
 if(!modal.open)modal.showModal()
}
let tabH=0
function profile(tab=0,stay=false){
 if(modal.open)modal.close()
 review=null;tabH=tab
 const {n,L,goal}=levelInfo(),target=state.goal||10,done=currentDay().ids.length
 const badges=awards(),unlocked=badges.filter(a=>a[1]>=a[2]).length,album=new Set(Object.values(state.gifts))
 const rank=['Yeni Kaşif','Meraklı Kaşif','İz Sürücü','Rota Ustası','Uzman Kaşif'][Math.min(4,Math.floor((L-1)/3))]
 const bar=(x,y)=>'<span class="hBar"><i style="width:'+Math.min(100,x*100/Math.max(y,1))+'%"></i></span>'
 const heading=['Rozetlerim','Aksesuarlarım','Çıkartmalarım']
 const counts=[unlocked+'/'+badges.length,state.owned.length+'/'+goods.length,album.size+'/'+stamps.length]
 const badgeList=()=>badges.map(([title,v,max,unit],i)=>{
 const got=v>=max
 return `<article class="boxD hBadge"><span class="hArt">${medal(got)}</span><div><b>${title}</b><small>${max} ${unit}</small>${bar(v,max)}<span class="hTag">${got?'✓ Kazandın':Math.min(v,max)+' / '+max}</span></div></article>`
 }).join('')
 const closetList=()=>goods.map(([icon,title,price],i)=>{
 const own=state.owned.includes(i),on=state.wear===i,need=price-balance()
 return `<button class="boxD hItem" ${!own&&need>0?'disabled':''} onclick="wear(${i})" ${own?'aria-pressed="'+on+'"':''}><span class="hArt" aria-hidden="true">${icon}</span><span>${title}<small>${on?'Takılı · Çıkar':own?'Tak':need>0?price+' yıldız · '+need+' eksik':price+' yıldız · Al'}</small></span></button>`
 }).join('')
 const stickers=()=>stamps.map((s,i)=>`<span class="hSticker ${album.has(s)?'found':''}" role="img" aria-label="${album.has(s)?'Kazanıldı '+s:'Sürpriz '+(i+1)}">${album.has(s)?s:'?'}</span>`).join('')
 show(`<section id="profileH"><div class="way18"><button onclick="home()">← Ana sayfa</button><button onclick="go(3)">Gelişimim →</button></div>
 <div class="banner18"><div class="pan18 map18" aria-hidden="true"></div><div class="portrait"><canvas></canvas>${gear()}</div>
 <div class="hWho"><div>Profilim</div><h1>${rotaText(state.nickname||pals[state.avatar||0])}</h1><b>Seviye ${L} · ${rank}</b></div></div>
 <div class="hTools"><button onclick="customize()">${sIcon('pen')} Profilimi düzenle</button><button aria-pressed="${!!state.audio}" onclick="state.audio=!state.audio;save();tone(true);this.setAttribute('aria-pressed',state.audio);this.textContent=state.audio?'Ses açık':'Ses kapalı'">${state.audio?'Ses açık':'Ses kapalı'}</button></div>
 <div class="hStats">
 <button class="boxD" onclick="openMap()"><span class="hIcon medal"></span><span><small>Deneyim puanım</small><b>${fmt(n*10)} XP</b>${bar(n,goal)}<small>${n>=goal?'Zirvedesin!':'Yeni seviyeye '+fmt((goal-n)*10)+' XP'}</small></span></button>
 <button class="boxD" onclick="customize()"><span class="hIcon">🎯</span><span><small>Günlük hedefim</small><b>${done} / ${target} soru</b>${bar(done,target)}<small>${done>=target?'Hedef tamamlandı!':target-done+' soru kaldı'}</small></span></button>
 <button class="boxD" onclick="go(3)"><span class="hIcon">🔥</span><span><small>Çalışma serim</small><b>${streak()} gün</b><small>${state.days[today()]?'Bugün de çalıştın!':'Bugün bir test bitir.'}</small></span></button></div>
 <div class="hTitle"><h2>Ödüllerim</h2><span>${starIcon()} ${fmt(balance())} yıldız</span></div>
 <div class="hTabs">${heading.map((t,i)=>`<button id="tabH${i}" onclick="profile(${i},true)" aria-pressed="${tab===i}">${t} <span>${counts[i]}</span></button>`).join('')}</div>
 <p>${['Her farklı soruyu ilk kez doğru çözdüğünde 1 yıldız ve 10 XP kazanırsın.','Burada kullanabileceğin yıldızları görüyorsun. Aksesuar aldığında XP ve seviyen korunur.','Günün ilk çıkartmasını almak için en az bir soruyu yanıtla ve testi bitir.'][tab]}</p>
 <div class="hRewards kind${tab}">${[badgeList,closetList,stickers][tab]()}</div>
 ${n?'<button class="againD" onclick="certificate()">Başarı sertifikamı aç</button>':''}</section>`, -1,!stay)
 animal($('#profileH .portrait canvas'),state.avatar||0)
 rotaTheme()
 if(stay)$('#tabH'+tab).focus({preventScroll:true})
}
function collection(){profile(2)}
function closet(){profile(1,true)}
function wear(i){
 const apply=()=>{state.wear=state.wear===i?null:i;save();miniProfile();tone();closet()}
 if(state.owned.includes(i))return apply()
 if(balance()<goods[i][2])return
 modal.close();ask(goods[i][1]+' alınsın mı?',goods[i][2]+' yıldız harcayacaksın.','Al ve tak',()=>{state.owned.push(i);apply()})
}
function charts(ids,answers){
 return subjects.map(s=>{
 let list=ids.filter(id=>graded(id)&&lookup[id][3]===s),n=list.length
 if(!n)return ''
 let [r,w,b]=score({ids:list,a:answers}),pct=Math.round(100*r/n)
 return `<div class="chart"><div class="row"><b>${short(s)}</b><b>%${pct}</b></div><div class="meter"><i style="width:${100*r/n}%"></i><i style="background:#ee956b;width:${100*w/n}%"></i></div><small>${r} doğru · ${w} yanlış${b?' · '+b+' boş':''}</small></div>`
 }).join('')
}
function learning(){
 const ids=Object.keys(state.answers),wrong=ids.filter(id=>graded(id)&&state.answers[id]!==lookup[id][4])
 return `<div class="panel"><h2>Çalışma serim · ${streak()} gün</h2><p>${state.days[today()]?'Bugünkü çalışman kaydedildi.':'Bugün bir testi yanıtlayıp bitirerek serine devam edebilirsin.'}</p><button class="secondary fill" onclick="collection()">🎁 Günlük çıkartmalarım</button></div><div class="panel"><h2>Derslere göre başarı</h2><p>${ids.length?'Her soruya verdiğin son yanıtı kullandık.':'İlk testini tamamladığında grafiğini burada göreceksin.'}</p>${charts(ids,state.answers)}<button class="primary fill" onclick="mistakes()">Yanlışlarımdan öğren · ${wrong.length}</button>${Object.keys(state.stars).length?'<button class="link fill" onclick="certificate()">Başarı sertifikam</button>':''}</div>`
}
function mistakes(){marks(1)}
function learn(i){
 review={study:true,ids:Object.keys(state.answers).filter(id=>graded(id)&&state.answers[id]!==lookup[id][4]),a:state.answers}
 reviewPos=i;quiz()
}
function certificate(){
 const n=Object.keys(state.stars).length
 dialogBox('Başarı sertifikam','<canvas id="cert"></canvas><a class="primary" id="download" download="Sinav-Rotasi-Sertifika.png">Sertifikayı indir</a><small>Adını değiştirmek için profiline git.</small>','certificate')
 let el=$('#cert');el.width=1500;el.height=1080;let c=el.getContext('2d')
 c.fillStyle='#fffaf0';c.fillRect(0,0,1500,1080)
 c.strokeStyle='#086b61';c.lineWidth=14;c.strokeRect(35,35,1430,1010);c.strokeStyle='#daa741';c.lineWidth=4;c.strokeRect(58,58,1384,964)
 c.textAlign='center'
 function line(txt,y,size,color='#124b47'){c.font='bold '+size+'px sans-serif';c.fillStyle=color;c.fillText(txt,750,y,1300)}
 line('SINAV ROTASI    •    4. SINIF',158,38);line('★   ★   ★',270,72,'#c38b1f');line('Başarı Sertifikası',405,94)
 line(state.nickname||'Sınav Rotası Öğrencisi',560,78,'#a5611d')
 line(n+' farklı soruyu doğru yanıtlayarak',688,48);line(n+' yıldız kazandın. Emeğine sağlık!',756,48)
 line(today()+'   •   Seviye '+levelInfo().L,930,36)
 $('#download').href=el.toDataURL('image/png')
}
function practice(c,y){
 const rows=cityBank(c).filter(q=>activeQuestion(q[0])&&q[1]===c&&q[2]===y),n=rows.length
 const official=c==='Karabük'&&['2024','2025'].includes(y)&&n===65,minutes=official?105:Math.min(240,n)
 const opts=Array.from(new Set([30,60,90,minutes].concat(official?[n]:[]))).sort((a,b)=>a-b)
 dialogBox('Süreli sınav provası',`<div class="timeArt18"><b>${c} ${y}</b><span>${new Set(rows.map(q=>q[3])).size} ders · ${n} soru</span></div>
 <form id="form18"><label for="minutes">Prova süresi (dakika)</label>
 <div class="dial18"><button type="button" aria-label="5 dakika azalt" onclick="shift18(-5)">−</button>
 <input type="number" min="1" max="240" id="minutes" value="${minutes}" required inputmode="numeric" oninput="sync18()">
 <button type="button" aria-label="5 dakika artır" onclick="shift18(5)">+</button></div>
 <div class="presets18">${opts.map(x=>'<button type="button" value="'+x+'" aria-pressed="'+(x===minutes)+'" onclick="shift18(0,this.value)">'+x+' dk</button>').join('')}</div>
 <div class="info18">${official?'<strong>Kitapçık süresi 105 dakika.</strong> ':''}Başlayınca süre işler. Ekrandan çıksan da sayaç devam eder. Süre dolunca işaretlediğin cevaplar değerlendirilir.</div>
 <button type="submit" class="start18" id="startExam">${ic(5,true)}Provayı başlat</button>
 <button type="button" class="cancel18" onclick="modal.close()">Derslere dön</button></form>`,'prepare18')
 $('#form18').onsubmit=e=>{
 e.preventDefault()
 const m=$('#minutes')
 if(!m.reportValidity())return
 const chosen=+m.value
 modal.close();city=c;year=y;subject='';size=n;startFilter(chosen)
 }
}
function sync18(){
 const m=$('#minutes')
 document.querySelectorAll('.presets18 button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===m.value)))
}
function shift18(d,value){
 const m=$('#minutes')
 m.value=Math.max(1,Math.min(240,value?Number(value):Math.round(+m.value)+d));sync18()
}
function clockText(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}
function tickClock(){
 const t=state.active;if(!t?.end)return false
 const remain=Math.ceil((t.end-Date.now())/1000)
 if(remain<=0){if(modal.open)modal.close();complete(t,true);return true}
 for(let el of document.querySelectorAll('.clock'))el.textContent=clockText(remain)
 return false
}
function sheet(){
 if(tickClock())return
 const t=state.active
 dialogBox('Optik cevap formu',`<p><b class="clock"></b> · ${t.ids.length-Object.keys(t.a).length} boş</p><small>Soruya gitmek için numarasına dokun.</small><div class="optical">${t.ids.map((id,i)=>`<div><button class="number" aria-label="Soru ${i+1}" onclick="jump(${i})">${i+1}</button>${[...'ABCD'].map(a=>`<button aria-label="${i+1}. soru ${a}" aria-pressed="${t.a[id]===a}" onclick="bubble(this,${i},'${a}')">${a}</button>`).join('')}</div>`).join('')}</div><button class="primary fill" onclick="modal.close();quiz(false)">Sorulara dön</button>`,'sheet')
 tickClock()
}
function bubble(el,i,a){
 if(tickClock())return
 const t=state.active,id=t.ids[i]
 if(t.a[id]===a)delete t.a[id];else t.a[id]=a
 for(let x of el.parentNode.children)if(!x.className)x.setAttribute('aria-pressed',x.textContent===t.a[id])
 $('.sheet p').innerHTML='<b class="clock"></b> · '+(t.ids.length-Object.keys(t.a).length)+' boş'
 save();tone();tickClock();quiz(false)
}
function jump(i){if(tickClock())return;modal.close();state.active.pos=i;save();quiz()}
function report(t){
 const [r,w,b]=score(t)
 const excluded=t.ids.length-r-w-b
 if(excluded===t.ids.length)return '<p>İncelemedeki sorular puanlanmadı.</p>'
 return `${excluded?'<p>'+excluded+' soru incelendiği için puan dışında tutuldu.</p>':''}<div class="feedback">${t.expired?'Süre doldu. ':''}${t.gift?'Bugünün sürprizi '+t.gift+' · ':''}${t.badges?.length?'Yeni rozetini kazandın!':w?'Yanlışlar sana neyi tekrar edeceğini gösterir.':b?'Boş sorulara yeniden bakabilirsin.':'Harika, tüm sorular doğru!'}</div>${t.end?'<p>Prova süren '+clockText(t.elapsed)+' / '+t.duration+' dk</p>':''}<details class="analysis"><summary>Ders raporu · %${Math.round(100*r/(r+w+b||1))} doğru</summary>${charts(t.ids,t.a)}</details>`
}
