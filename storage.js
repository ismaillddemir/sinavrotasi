// Read legacy rota1 records without trusting their shape or rendering stored markup.
function normalizeProgress(raw, bankIndex) {
 const obj=x=>x && typeof x==='object' && !Array.isArray(x)
 if(!obj(raw)||!['history','answers','marks','stars','active','nickname'].some(k=>Object.hasOwn(raw,k)))throw Error('Kayıt tanınamadı')
 const array=x=>Array.isArray(x)?x:[]
 const valid=id=>typeof id==='string' && Object.hasOwn(bankIndex,id)
 const ids=x=>[...new Set(array(x).filter(valid))]
 const entries=x=>Object.entries(obj(x)?x:{})
 const answers=x=>Object.fromEntries(entries(x).filter(([id,v])=>valid(id)&&['A','B','C','D'].includes(v)))
 const date=x=>typeof x==='string'&&/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(x)?x:''
 const clean=(x,n)=>typeof x==='string'?x.replace(/[<>&"'\x00-\x1f]/g,'').slice(0,n):''
 const days=x=>Object.fromEntries(entries(x).filter(([k,v])=>date(k)&&v===true))
 const gearIds=[...new Set(array(raw.owned).filter(i=>Number.isInteger(i)&&i>=0&&i<goods.length))]
 function test(t){
  if(!obj(t))return null
  const list=ids(t.ids)
  if(!list.length)return null
  const pool=new Set(list),a=Object.fromEntries(Object.entries(answers(t.a)).filter(([id])=>pool.has(id)))
  const pos=Math.max(0,list.indexOf(t.ids[t.pos]))
  const out={ids:list,a,pos,name:clean(t.name,100)||'Test',date:date(t.date),badges:array(t.badges).map(v=>clean(v,40))}
  for(const k of ['gain','levelUp','elapsed'])if(Number.isSafeInteger(t[k])&&t[k]>=0)out[k]=t[k]
  for(const k of ['missionDone','expired','reached'])out[k]=t[k]===true
  if(t.newPlace)out.newPlace=clean(t.newPlace,32)
  if(stamps.includes(t.gift))out.gift=t.gift
  if(Number.isSafeInteger(t.start)&&Number.isSafeInteger(t.end)&&Number.isInteger(t.duration)&&t.duration>0&&t.duration<=240&&t.end>=t.start&&t.end-t.start<=t.duration*60000+1000)
   Object.assign(out,{start:t.start,end:t.end,duration:t.duration,elapsed:out.elapsed||0})
  // Legacy in-progress tests remain in exam mode so no answers are accidentally revealed.
  out.mode=t.mode==='learn'&&!out.end?'learn':'exam'
  out.confirmed=out.mode==='learn'?Object.fromEntries(entries(t.confirmed).filter(([id,v])=>pool.has(id)&&Object.hasOwn(a,id)&&v===true)):{}
  return out
 }
 const history=array(raw.history).map(test).filter(Boolean).slice(0,30)
 const state={schema:2,history,active:test(raw.active),answers:answers(raw.answers),marks:ids(raw.marks),
  stars:Object.fromEntries(entries(raw.stars).filter(([id,v])=>valid(id)&&v===true)),
  nickname:typeof raw.nickname==='string'?raw.nickname.slice(0,16):'',avatar:Number.isInteger(raw.avatar)&&pals[raw.avatar]?raw.avatar:0,
  audio:raw.audio===true,goal:[5,10,15,20].includes(raw.goal)?raw.goal:10,
  days:days(raw.days),gifts:Object.fromEntries(entries(raw.gifts).filter(([k,v])=>date(k)&&stamps.includes(v))),
  owned:gearIds,wear:gearIds.includes(raw.wear)?raw.wear:null}
 if(date(raw.day?.date)&&Array.isArray(raw.day.ids))state.day={date:raw.day.date,ids:ids(raw.day.ids)}
 for(const t of [...history].reverse())for(const [id,v] of Object.entries(t.a)){
  if(!Object.hasOwn(raw.answers||{},id))state.answers[id]=v
  if(graded(id)&&bankIndex[id][4]===v)state.stars[id]=true
 }
 for(const [id,v] of Object.entries(state.answers))if(graded(id)&&bankIndex[id][4]===v)state.stars[id]=true
 return state
}
function progressStore(index, getStorage=()=>localStorage){
 const key='rota1',backup='rota1.backup',original='rota1.original'
 let last,canWrite=true,notice=''
 function warn(msg){notice=msg}
 function read(){
  const empty=normalizeProgress({marks:[]},index)
  try{
   const db=getStorage()
   last=db.getItem(key)
   const copy=db.getItem(backup)
   if(last===null&&copy===null)return empty
   let best=null,quality=-1
   for(const str of [last,copy]){
    if(!str)continue
    try{
     const raw=JSON.parse(str)
     if(raw?.schema>2){canWrite=false;warn('Kayıt daha yeni bir sürüme ait. Bu oturum kaydedilmeyecek.');return empty}
     const s=normalizeProgress(raw,index)
     const score=Number(Array.isArray(raw.history))+Number(!!raw.answers&&typeof raw.answers==='object'&&!Array.isArray(raw.answers))+Number(Array.isArray(raw.marks))
     if(score>quality){best={s,str,raw};quality=score}
     if(score===3)break
    }catch{}
   }
   if(last&&(!best||best.raw.schema!==2||quality<3||best.str!==last)){
    if(db.getItem(original)===null)db.setItem(original,last)
   }
   if(!best){warn('Eski kayıt okunamadı. Kurtarma için bu cihazda saklandı.');return empty}
   if(best.str!==last)warn('İlerlemen cihazdaki yedekten geri yüklendi.')
   else if(quality<3)warn('Eksik kayıt onarıldı. Önceki veriler bu cihazda saklandı.')
   return best.s
  }catch{canWrite=false;warn('Bu cihazda kayıt alanına erişilemiyor. İlerlemen kaydedilmeyecek.');try{return normalizeProgress(JSON.parse(last),index)}catch{return empty}}
 }
 function write(s){
  if(!canWrite)return false
  try{
   const db=getStorage()
   if(db.getItem(key)!==last){warn('İlerleme başka bir sekmede değişti. Bu sekme kaydedilmiyor. Güncel kaydı açmak için yenile.');canWrite=false;return false}
   const next=JSON.stringify(s)
   db.setItem(key,next);last=next
   try{db.setItem(backup,next)}catch{warn('İlerleme kaydedildi ancak yedek için yeterli alan yok.')}
   return true
  }catch{warn('İlerleme kaydedilemedi. Cihazdaki boş alanı kontrol et.');return false}
 }
 return {read,write,get notice(){return notice}}
}
