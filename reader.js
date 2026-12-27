// Preserve the supplied question image as the default in every question view.
function questionCard(q){
 const id=q[0],label=q[1]+' '+q[2]+' · '+q[3]+' · '+q[5]+'. soru'
 const full=typeof pageFor!=='undefined' && pageFor[id]
 const note=full?'<strong class="sourceNo">'+(/^P((067|070)-D|068-[DS])/.test(id)?'2. bölüm · ':'')+'Kitapçıktaki '+q[5]+'. soru</strong>':''
 const context=id==="P051-I06"?'<button class="readMore" onclick="zoom(&quot;P051-I05&quot;)">Susan’ın ortak metnini oku</button>':""
 return `<div class="panel question"><div class="sTools">${note||'<strong>Soru görseli</strong>'}<button onclick="sketch('${id}')">${sIcon('pen')}Kalem</button></div>${context}<img src="q/${id}.webp" alt="${label}" onclick="zoom('${id}')" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div hidden>Görsel yüklenemedi. <button class="link" onclick="quiz(false)">Yeniden dene</button></div>${id==='P047-S09'?'<p>İlk görselde son seçenek eksik. Aşağıda kitapçıktaki tam soru var.</p><img src="pages/47-10-S09.webp" alt="D seçeneği dahil tam soru" onclick="zoom(&quot;P047-S09&quot;,true)">':''}<div class="sZoom"><button class="readMore" onclick="zoom('${id}')">${ic(6)}Soruyu büyüt</button>${full?`<button class="readMore" onclick="zoom('${id}',true)">${sIcon("page")}Tam sayfayı gör</button>`:''}</div></div>`
}
function zoom(id,whole=false){
 const q=lookup[id]
 dialogBox(short(q[3])+' · '+q[5]+'. soru',`<div class="magnify"><button aria-label="Küçült">−</button><output aria-live="polite"></output><button aria-label="Büyüt">+</button><button>Ekrana sığdır</button></div><div class="scan" tabindex="0" aria-label="Soru görseli"><img alt="Büyütülmüş soru" src="${whole?'pages/'+pageFor[id]:'q/'+id}.webp" draggable="false"></div><small>Görseli kaydırabilir veya iki kez dokunarak büyütebilirsin.</small>`,'reader')
 const area=$('.scan'),img=area.querySelector('img'),[minus,plus,fit]=modal.querySelectorAll('.magnify button')
 let level=1
 function set(n,x=area.clientWidth/2,y=area.clientHeight/2){
  const rx=(x+area.scrollLeft)/level,ry=(y+area.scrollTop)/level
  level=Math.min(4,Math.max(1,n))
  img.style.width=level*100+'%'
  area.scrollLeft=rx*level-x;area.scrollTop=ry*level-y
  $('.magnify output').textContent='%'+Math.round(level*100)
  minus.disabled=fit.disabled=level===1;plus.disabled=level===4
 }
 minus.onclick=()=>set(level-.25);plus.onclick=()=>set(level+.25);fit.onclick=()=>set(1)
 img.ondblclick=e=>{const b=area.getBoundingClientRect();set(level===1?2:1,e.clientX-b.left,e.clientY-b.top)}
 img.onerror=()=>{area.textContent='Görsel açılamadı. Kapatıp tekrar dene.'}
 set(1)
}
