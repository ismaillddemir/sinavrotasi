// Drawings are independent of the supplied image and of the student's answers.
const inkColors=[['Siyah','#202020'],['Mavi','#2455d6'],['Kırmızı','#dc2626'],['Yeşil','#16803d'],['Mor','#9333ea'],['Turuncu','#c2690a']]
const inkWidths=[2,4,7],eraserWidths=[12,25,45]
function validInk(raw){
 if(!raw||raw.schema!==1||!Array.isArray(raw.ops)||!Number.isInteger(raw.cursor)||raw.cursor<0||raw.cursor>raw.ops.length)throw Error('Çizim kaydı geçersiz')
 for(const s of raw.ops){
  if(s?.tool==='clear')continue
  if(!s||!['pen','eraser'].includes(s.tool)||!Number.isInteger(s.size)||s.size<0||s.size>2||!inkColors.some(c=>c[1]===s.color)||!Array.isArray(s.points)||!s.points.length||!s.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1)))throw Error('Çizim kaydı geçersiz')
 }
 return raw
}
function inkHistory(raw={schema:1,ops:[],cursor:0}){
 const data=validInk(raw)
 return {
  data,
  get canUndo(){return data.cursor>0},
  get canRedo(){return data.cursor<data.ops.length},
  get visible(){let from=0;for(let i=data.cursor-1;i>=0;i--)if(data.ops[i].tool==='clear'){from=i+1;break}return data.ops.slice(from,data.cursor)},
  add(op){data.ops.splice(data.cursor);data.ops.push(op);data.cursor++},
  undo(){if(data.cursor>0)data.cursor--},
  redo(){if(data.cursor<data.ops.length)data.cursor++},
  clear(){this.add({tool:'clear'})}
 }
}
const inkPending=new Map()
function openInk(id,getStorage=()=>localStorage,pending=inkPending){
 const key='rota.ink.v1.'+id
 let previous=null,notice='',blocked=false,history
 try{
  previous=getStorage().getItem(key)
  if(pending.has(id)){
   const unsaved=pending.get(id)
   history=inkHistory(JSON.parse(unsaved.json))
   if(previous!==unsaved.base){blocked=true;notice='Çizim başka bir sekmede değişti. Bu oturumdaki çizimler yalnızca geçici saklanıyor.'}
   else notice='Çizim henüz cihazda kaydedilemedi.'
  }else history=inkHistory(previous===null?undefined:JSON.parse(previous))
 }catch{
  blocked=true;notice='Çizim kaydı okunamadı. Bu oturumdaki çizimler geçici saklanıyor.'
  try{history=inkHistory(JSON.parse(pending.get(id).json))}catch{history=inkHistory()}
 }
 function save(){
  const json=JSON.stringify(history.data)
  try{
   if(blocked)throw Error()
   const db=getStorage()
   if(db.getItem(key)!==previous){blocked=true;notice='Çizim başka bir sekmede değişti. Bu oturumdaki çizimler yalnızca geçici saklanıyor.';throw Error()}
   db.setItem(key,json);previous=json;pending.delete(id);notice='';return true
  }catch{
   pending.set(id,{json,base:previous})
   if(!blocked)notice='Çizim kaydedilemedi. Cihazdaki boş alanı kontrol et.'
   return false
  }
 }
 return {history,save,get notice(){return notice}}
}
function paintInk(ctx,s,w,h,brushScale,points=s.points){
 ctx.globalCompositeOperation=s.tool==='eraser'?'destination-out':'source-over'
 ctx.strokeStyle=ctx.fillStyle=s.tool==='eraser'?'#000':s.color
 ctx.lineWidth=(s.tool==='eraser'?eraserWidths:inkWidths)[s.size]*brushScale
 ctx.lineCap=ctx.lineJoin='round'
 const [x,y]=points[0]
 if(points.length===1){
  ctx.beginPath();ctx.arc(x*w,y*h,ctx.lineWidth/2,0,2*Math.PI);ctx.fill();return
 }
 ctx.beginPath();ctx.moveTo(x*w,y*h)
 for(const [a,b] of points.slice(1))ctx.lineTo(a*w,b*h)
 ctx.stroke()
}
function sketch(id){
 if(!Object.hasOwn(lookup,id))return
 const store=openInk(id),history=store.history
 let mode='pen',color=inkColors[1][1],penSize=0,eraserSize=1,scale=1,active=null,draft=null,brushScale=1
 const ico=(path)=>'<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>'
 const buttons=[
 ['pen','Kalem','<path d="m4 16-1 5 5-1L21 7l-4-4Z M14 6l4 4"/>'],
 ['eraser','Silgi','<path d="m3 13 10-10 8 8-10 10H8Z M8 8l8 8 M10 21h11"/>'],
 ['pan','Kaydır','<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>'],
 ['undo','Geri al','<path d="M9 4 3 10l6 6M3 10h11a6 6 0 0 1 0 12"/>'],
 ['redo','İleri al','<path d="m15 4 6 6-6 6m6-6H10a6 6 0 0 0 0 12"/>'],
 ['clear','Tümünü sil','<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>']
 ].map(([id,label,p])=>'<button type="button" id="'+id+'"'+(['pen','eraser','pan'].includes(id)?' aria-pressed="'+(id==='pen')+'"':'')+'>'+ico(p)+label+'</button>').join('')
 dialogBox('İşlem alanı',`<div class="pens" aria-label="Çizim araçları">${buttons}</div>
 <div class="inkOptions"><div class="inkColors" role="group" aria-label="Kalem rengi">${inkColors.map(([name,c])=>`<button type="button" data-color="${c}" aria-label="${name}" aria-pressed="${c===color}" title="${name}"><span style="background:${c}"></span></button>`).join('')}</div>
 <label>Kalınlık <select id="penSize" aria-label="Kalem kalınlığı"><option value="0">İnce</option><option value="1">Orta</option><option value="2">Kalın</option></select></label>
 <label>Silgi <select id="eraserSize" aria-label="Silgi boyutu"><option value="0">Küçük</option><option value="1" selected>Orta</option><option value="2">Büyük</option></select></label></div>
 <div class="magnify inkZoom"><button id="inkMinus" aria-label="Küçült">−</button><output aria-live="polite">%100</output><button id="inkPlus" aria-label="Büyüt">+</button><button id="inkFit">Ekrana sığdır</button></div>
 <div class="inkConfirm" hidden><b>Bu sorudaki tüm çizimler silinsin mi?</b><div><button id="inkCancel" class="secondary">Vazgeç</button><button id="inkDelete" class="primary">Evet, tümünü sil</button></div></div>
 <div class="viewport"><div id="paper"><img src="q/${id}.webp" draggable="false" alt="Soru"><div class="scratchSpace" aria-hidden="true"></div><canvas aria-label="Çizim alanı"></canvas></div></div><small class="inkStatus" role="status"></small>`,'drawing')
 const paper=$('#paper'),can=paper.querySelector('canvas'),img=paper.querySelector('img'),area=$('.drawing .viewport'),ctx=can.getContext('2d'),status=$('.inkStatus'),confirmBox=$('.inkConfirm')
 function update(){
  if(!can.isConnected)return
  $('#undo').disabled=!history.canUndo;$('#redo').disabled=!history.canRedo;$('#clear').disabled=!history.visible.some(s=>s.tool==='pen')
  status.textContent=store.notice||'Çizimler bu soruya özel, cihazında otomatik saklanır.'
  status.classList.toggle('warning',!!store.notice)
 }
 function render(){
  if(!can.isConnected)return
  const w=paper.offsetWidth,h=paper.offsetHeight
  if(!w||!h)return
  // Limit backing-store pixels on narrow-memory phones, independent of CSS zoom.
  const ratio=Math.min(window.devicePixelRatio||1,4096/w,4096/h,Math.sqrt(6000000/(w*h)))
  can.width=Math.max(1,Math.round(w*ratio));can.height=Math.max(1,Math.round(h*ratio))
  brushScale=can.width/550
  for(const s of history.visible)paintInk(ctx,s,can.width,can.height,brushScale)
  if(draft)paintInk(ctx,draft,can.width,can.height,brushScale)
  update()
 }
 function commit(){
  if(draft){history.add(draft);draft=null;store.save()}
  active=null;update()
 }
 function pos(e){
  const b=can.getBoundingClientRect(),clamp=v=>Math.round(Math.max(0,Math.min(1,v))*10000)/10000
  return [clamp((e.clientX-b.left)/b.width),clamp((e.clientY-b.top)/b.height)]
 }
 can.onpointerdown=e=>{
  if(active!==null||mode==='pan'||e.button!==0||!confirmBox.hidden||!img.naturalWidth)return
  e.preventDefault();active=e.pointerId;can.setPointerCapture(active)
  draft={tool:mode,color,size:mode==='eraser'?eraserSize:penSize,points:[pos(e)]}
  paintInk(ctx,draft,can.width,can.height,brushScale)
 }
 can.onpointermove=e=>{
  if(active!==e.pointerId||!draft)return
  const p=pos(e),last=draft.points.at(-1)
  if(p[0]===last[0]&&p[1]===last[1])return
  draft.points.push(p);paintInk(ctx,draft,can.width,can.height,brushScale,[last,p])
 }
 can.onpointerup=can.onpointercancel=can.onlostpointercapture=e=>{if(active===e.pointerId)commit()}
 function selectTool(m){
  commit();mode=m;can.style.pointerEvents=m==='pan'?'none':'auto';can.style.cursor=m==='eraser'?'cell':'crosshair'
  for(const j of ['pen','eraser','pan'])$('#'+j).setAttribute('aria-pressed',j===m)
 }
 for(const m of ['pen','eraser','pan'])$('#'+m).onclick=()=>selectTool(m)
 modal.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{color=b.dataset.color;selectTool('pen');modal.querySelectorAll('[data-color]').forEach(x=>x.setAttribute('aria-pressed',x===b))})
 $('#penSize').onchange=e=>{selectTool('pen');penSize=+e.target.value}
 $('#eraserSize').onchange=e=>{selectTool('eraser');eraserSize=+e.target.value}
 function change(fn){commit();fn();store.save();render()}
 $('#undo').onclick=()=>change(()=>history.undo())
 $('#redo').onclick=()=>change(()=>history.redo())
 $('#clear').onclick=()=>{commit();confirmBox.hidden=false;$('#inkCancel').focus()}
 $('#inkCancel').onclick=()=>{confirmBox.hidden=true;$('#clear').focus()}
 $('#inkDelete').onclick=()=>{confirmBox.hidden=true;change(()=>history.clear());$('#undo').focus()}
 function setScale(n){
  commit();const x=(area.scrollLeft+area.clientWidth/2)/scale,y=(area.scrollTop+area.clientHeight/2)/scale
  scale=Math.max(1,Math.min(4,n));paper.style.width=scale*100+'%'
  area.scrollLeft=x*scale-area.clientWidth/2;area.scrollTop=y*scale-area.clientHeight/2
  $('.inkZoom output').textContent='%'+Math.round(scale*100)
  $('#inkMinus').disabled=$('#inkFit').disabled=scale===1;$('#inkPlus').disabled=scale===4
  render()
 }
 $('#inkMinus').onclick=()=>setScale(scale-.25)
 $('#inkPlus').onclick=()=>setScale(scale+.25)
 $('#inkFit').onclick=()=>setScale(1)
 img.onload=render
 img.onerror=()=>{status.textContent='Soru görseli yüklenemedi. Kapatıp yeniden dene.'}
 const ro=new ResizeObserver(()=>{if(can.isConnected)render();else ro.disconnect()});ro.observe(paper)
 const close=()=>{if(draft)commit();ro.disconnect();window.removeEventListener('pagehide',pagehide)}
 const pagehide=()=>{if(draft)commit()}
 window.addEventListener('pagehide',pagehide)
 modal.addEventListener('close',close,{once:true})
 setScale(1)
}
