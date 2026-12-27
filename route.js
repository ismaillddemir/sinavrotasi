function starIcon(){return '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 26 26"><path fill="#ffcb43" stroke="#d38a16" stroke-width="1.5" stroke-linejoin="round" d="M13 2L16.5 9L24 10L18.5 15.6L20 23L13 19.4L6 23L7.5 15.6L2 10L9.5 9Z"/></svg>'}
function medal(unlocked){
return `<svg aria-hidden="true" width="48" height="56" viewBox="0 0 48 56"><path d="M11 28L5 53L15 49L21 55L26 32L28 55L35 49L44 53L36 27" fill="${unlocked?'#128374':'#c3d0ce'}"/><circle cx="24" cy="21" r="20" fill="${unlocked?'#ffcb43':'#e4ebea'}" stroke="${unlocked?'#e5a42a':'#b8c8c6'}" stroke-width="2"/><circle cx="24" cy="21" r="15" fill="${unlocked?'#eea325':'#b5c8c5'}"/><path fill="#fff" d="M24 9L27.5 17L36 18L30 24L31 32L24 28L17 32L18 24L12 18L20 17Z"/></svg>`
}
function updateStars(t){
 for(const [id,answer] of Object.entries(t.a))if(graded(id)&&lookup[id]?.[4]===answer)state.stars[id]=true
}
function awards(){
 const qs=Object.keys(state.stars).map(id=>lookup[id]).filter(Boolean),n=qs.length,d=new Set(qs.map(q=>q[3])).size,c=new Set(qs.map(q=>q[1])).size
 return [['İlk Adım',n,1,'yıldız'],['Parlayan Yıldız',n,10,'yıldız'],['Soru Ustası',n,50,'yıldız'],['Zirve Yolcusu',n,100,'yıldız'],['Çok Yönlü',d,6,'derste doğru cevap'],['Türkiye Gezgini',c,7,'ilde doğru cevap']]
}
function totals(){return '<button class="tally" onclick="progress()" aria-label="Yıldızlarım ve rozetlerim">'+starIcon()+fmt(Object.keys(state.stars).length)+' yıldız <span>·</span> '+awards().filter(a=>a[1]>=a[2]).length+' rozet</button>'}
function trophyWall(){return `<section class="panel"><div class="row"><h2>Rozetlerim</h2>${totals()}</div><p>Her farklı soruyu ilk kez doğru cevapladığında bir yıldız kazanırsın. Aynı soruyu tekrar çözmek yıldızını değiştirmez.</p><div class="badges">${awards().map(([title,count,goal,unit])=>`<div class="badge ${count>=goal?'earned':''}">${medal(count>=goal)}<b>${title}</b><small>${goal} ${unit}</small><strong>${count>=goal?'Kazanıldı':count+' / '+goal}</strong></div>`).join('')}</div></section>`}
function earned(t){return t.gain===undefined?'':`<div class="reward">${starIcon()} ${t.gain? '+'+t.gain+' yıldız':'Bu testte yeni yıldız kazanmadın.'}${t.badges.length?'<b>Yeni rozet · '+t.badges.join(', ')+'</b>':''}</div>`}
const views18=['Ankara','Bursa','Erzurum','Karabük','Kastamonu','Kayseri','Kocaeli','Mersin','Ordu','Sakarya','Sivas','Trabzon']
const hue18=['#ffe7ea','#def0ff','#d9f8ed','#ebe7ff','#fff1cd','#ffead9','#e9efff']
function scene18(c){return 'sc'+views18.indexOf(c)}
function citySearch18(input){
 const norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim()
 let count=0
 for(const b of document.querySelectorAll('.province18')){
 b.hidden=!norm(b.dataset.city).includes(norm(input.value))
 if(!b.hidden)count++
 }
 $('#empty18').hidden=count>0
 $('#count18').textContent=count+' il'
}
function cityPick(c='',y=''){
 const all=byProvince.filter(q=>activeQuestion(q[0])&&(!c||q[1]===c)&&(!y||q[2]===y))
 const items=!c?unique(all.map(q=>q[1])):!y?unique(all.map(q=>q[2])).reverse():['',...subjects.filter(s=>all.some(q=>q[3]===s))]
 const solved=list=>list.filter(q=>state.answers[q[0]]).length
 const n=all.length,d=solved(all),kind=!c?'provinces':y?'courses':'years'
 const meter=(a,b)=>'<span class="line18" aria-hidden="true"><i style="width:'+100*a/Math.max(1,b)+'%"></i></span>'
 const back=!c?'home()':!y?'cityPick()':"cityPick('"+c+"')"
 const panels=items.map((x,k)=>{
 const list=all.filter(q=>!x||q[!c?1:!y?2:3]===x),count=list.length,done=solved(list)
 const action=!c?"cityPick('"+x+"')":!y?"cityPick('"+c+"','"+x+"')":"yearTest('"+c+"','"+y+"','"+x+"')"
 const info=done===count?'Tamamlandı':done?done+' / '+count+' çözüldü':'Henüz başlamadın'
 if(!c)return `<button data-city="${x}" class="province18" onclick="${action}"><span class="picture18 ${scene18(x)}" aria-hidden="true"></span><span class="pLabel"><b>${x}</b><small>${new Set(list.map(q=>q[2])).size} yıl · ${count} soru</small></span>${ic(4)}</button>`
 const i=subjects.indexOf(x),tag=y?x?(i<4?'<span class="object"></span>':'<canvas data-sub="'+i+'"></canvas>'):ic(5,true):'<span class="cal18">'+x.slice(2)+'</span>'
 return `<button class="pick18" aria-label="${short(x)||'Tüm dersler'}, ${count} soru, ${info}" onclick="${action}"><span class="tile18 c${i}" style="background:${y?hue18[i]||'#d0f7ed':['#d7f5ed','#e2efff','#eee7fe','#fff0d7'][k%4]}" aria-hidden="true">${tag}</span><span class="label18"><b>${short(x)||'Tüm dersler'}</b>${!y&&k===0?'<em>En yeni</em>':''}<small>${count} soru${y?list.every(q=>solutions[q[0]])?' · Çözümlü':'':' · '+new Set(list.map(q=>q[3])).size+' ders'}</small></span>${ic(4)}<span class="stats18" title="${info}">${meter(done,count)}<small>${info}</small></span></button>`
 }).join('')
 const badge=typeof prefix18!=='undefined'&&prefix18===null
 show(`<section id="explore18" class="${kind}">
 <div class="way18"><button onclick="${back}">${sIcon('left')}${!c?'Ana sayfa':y?'Tüm yıllar':'Tüm iller'}</button>${totals()}</div>
 <div class="banner18"><div class="pan18 ${!c?'map18':scene18(c)}" aria-hidden="true"></div>
 <h1 tabindex="-1">${c?c+(y?' '+y:''):'Çıkmış Sorular'}</h1>
 <div>${!c?'Nereden başlayalım?':!y?'Sınav yılını seç.':'Hangi dersi çözelim?'}</div>
 ${c?'<strong>'+d+' / '+n+' soru çözüldü</strong>'+meter(d,n):'<strong>'+items.length+' il · '+new Set(all.map(q=>q[2])).size+' sınav yılı</strong>'}
 ${c&&sitesMap[c]?'<span class="land18">'+sitesMap[c]+'</span>':''}</div>
 ${y?`<button class="start18" onclick="practice('${c}','${y}')">${sIcon('time')}<span>Süreli sınav provası · ${n} soru</span>${sIcon('right')}</button>`:''}
 <div class="head18"><h2>${!c?'İlini seç':!y?'Sınav yılları':'Dersler'}</h2>
 ${!c?'<label class="search18">'+ic(6).replace("M11 7V15M7 11H15","")+'<input id="city18" type="search" placeholder="İl ara" aria-label="İl ara" oninput="citySearch18(this)"></label><span id="count18" role="status" class="srOnly">'+items.length+' il</span>':'<span>'+(items.length-(y?1:0))+(y?' ders':' yıl')+'</span>'}</div>
 <div class="cards18">${panels}</div>
 ${!c?`<div id="empty18" hidden>Bu adla bir il bulamadık. <button onclick="let a=document.getElementById('city18');a.value='';citySearch18(a);a.focus()">Tümünü göster</button></div>`:''}
 ${badge?'<div class="hint18">Taşınabilir seçki · Yalnızca dosyadaki sorular gösteriliyor.</div>':typeof prefix18==='undefined'&&!c?'<a class="hint18" href="archive.html">81 il için sınav kaynaklarını incele</a>':''}
 </section>`,4)
 if(document.documentElement){
 rotaTheme();$('nav button:nth-child(3) path').setAttribute('d','M12 4V20M4 12H20');$('nav button:nth-child(2)').setAttribute('aria-current','page')
 document.querySelectorAll('[data-sub]').forEach(el=>draw(el,+el.dataset.sub))
 $('#explore18 h1').focus({preventScroll:true})
 }
}
function yearTest(c,y,s){city=c;year=y;subject=s;size=pool().length;startFilter()}
function credit(t){
 const previous=awards(),before=Object.keys(state.stars).length
 updateStars(t)
 t.gain=Object.keys(state.stars).length-before
 t.badges=awards().filter((a,i)=>a[1]>=a[2]&&previous[i][1]<a[2]).map(a=>a[0])
}
