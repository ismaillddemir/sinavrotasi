(()=>{
 const verified=new Set(checks.verified), box=byId('audit'), has=q=>graded(q[0])&&!!solutions[q[0]]?.length
 const stats=list=>{
  const n=list.length,k=list.filter(has).length
  return k+' / '+n+' çözüm (%'+(100*k/n).toLocaleString('tr-TR',{maximumFractionDigits:1})+') · '+(n-k)+' bekliyor · '+list.filter(q=>verified.has(q[0])).length+' kontrol edildi · '+list.filter(q=>!graded(q[0])).length+' incelemede'
 }
 byId('numbers').textContent=bank.length.toLocaleString('tr-TR')+' soru kimliği ve '+bank.filter(has).length.toLocaleString('tr-TR')+' doğrulanmış çözüm.'
 box.append(E('strong',stats(bank)),E('p','Kontrol sayısı bu çalışmada görselden çözülerek anahtarı doğrulanan veya düzeltilen soruları gösterir. İncelemedeki sorular puanlanmaz.'))
 function details(target,label){
  const d=E('details');d.append(E('summary',label));target.append(d);return d
 }
 const group=(a,i)=>[...new Set(a.map(q=>q[i]))].sort((x,y)=>x.localeCompare(y,'tr')).map(k=>[k,a.filter(q=>q[i]===k)])
 for(const [city,qs] of group(byProvince,1)){
  const d=details(box,city+' · '+stats(qs))
  for(const [year,list] of group(qs,2).reverse()){
   const part=details(d,year+' · '+stats(list))
   for(const [name,rows] of group(list,3))part.append(E('p',name+' · '+stats(rows)))
  }
 }
 const flagged=details(box,'İnceleme listesi ('+pendingReview.length+')')
 for(const id of pendingReview){
  const q=bank.find(row=>row[0]===id)
  flagged.append(E('p',[sourceCity(q),q[2],q[3],q[5]+'. soru',id].join(' · ')),E('p',checks.review[id]))
 }
 const fixes=details(box,'Düzeltilen anahtarlar ('+Object.keys(checks.changes).length+')')
 for(const [id,[before,after,reason]] of Object.entries(checks.changes)){
  const q=bank.find(row=>row[0]===id)
  fixes.append(E('strong',[sourceCity(q),q[2],q[3],q[5]+'. soru',id,before+' → '+after].join(' · ')),E('p',reason.replaceAll('|',' ')))
 }
 const n=bank.length-2918,inc=bank.slice(2918)
 box.append(E('p','Başlangıçta 2.918 soru ve 438 açıklama vardı. Yeni soruların sayısı '+n+'. '+group(inc,1).flatMap(([c,a])=>group(a,2).map(([y,b])=>c+' '+y+' · '+b.length)).join(', ')+'. Önceki açıklamalar korundu. İncelemedeki sorular doğrulanmış çözüm sayısına dahil edilmedi.'))
 box.append(E('p','77 PDF’nin 1.524 sayfası teknik olarak açıldı. Üç dosya birebir tekrar. Arşivin tamamında soru ve iptal karşılaştırması henüz bitmedi.'))
 const todo=details(box,'Aktarım bekleyen kayıtlar')
 for(const msg of ["Mersin 2025 · Sosyal Bilgiler 7 — B seçeneği de sarsıntı sırasında güvenli bir öneri sayılmaz. Birden fazla yanıt mümkün.", "Mersin 2025 · İngilizce 10 — Tarama göz rengini mavi ile yeşil arasında gösteriyor. A ve C ayırt edilemiyor.", "Mersin 2025 · Fen Bilimleri 6 — Hareket yönü ve noktaların tam uçlarda olup olmadığı gösterilmediği için anlık hareketler belirsiz.", "Mersin 2025 · Fen Bilimleri 11 — Sarı renkle beyaz arasındaki fark taramada çok az, seçenekler güvenle ayırt edilemiyor.", "Sakarya 2018 · İlk bölümde 22 ve 31. sorular inceleme bekliyor.", "Sakarya 2020 · Cevap anahtarı eksik.", "Sakarya 2021 · 51 ortak soru aynı kimlikle gösteriliyor. Seçenekleri farklı iki kayıt ayrıca eklenmedi."])todo.append(E('p',msg))
})()
