'use strict';
const byId=id=>document.getElementById(id);
const labels={both:'Kitapçık + anahtar ilanı',book:'Kitapçık / anahtar doğrulanmadı',key:'Cevap anahtarı ilanı / kitapçık bulunmadı',candidate:'Kaynak doğrulaması bekliyor',sample:'Örnek soru · çıkmış olarak alınmaz'};
const {cities:allCities,rows}=archiveData;
const existing=new Map();
for(const q of byProvince){const k=q[1]+'|'+q[2];existing.set(k,(existing.get(k)||0)+1)}
const count=(city,year)=>existing.get(city+'|'+year)||0;
const E=(tag,content,cl)=>{const el=document.createElement(tag);if(content!==undefined)el.textContent=content;if(cl)el.className=cl;return el};
function opts(el,values,first){el.append(new Option(first,''));for(const val of values)el.append(new Option(val,val))}
function external(title,url){const a=E('a',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
const pdfOpened=r=>r.documents.some(d=>d.status==='PDF açıldı');
opts(byId('city'),allCities,'Tüm iller');opts(byId('year'),Array.from({length:10},(_,i)=>2026-i),'Tüm yıllar');
byId('legal').href=archiveData.legal;
for(const [v,l] of [[81,'Hedef il'],[new Set(rows.map(r=>r.city)).size,'Kaynak izi olan il'],[rows.length,'Aday kayıt'],[rows.filter(pdfOpened).length,'PDF açılan kayıt'],[archiveData.duplicateGroups.length,'Tekrar grubu'],[bank.length,'Mevcut soru'],[archiveData.cancellations.length,'İptal edilen soru'],[bank.filter(q=>q[0].startsWith('P')).length,'Özel testte yeni soru']]){const d=E('div');d.append(E('strong',v),E('span',l));byId('stats').append(d)}
function render(){
 const city=byId('city').value,year=byId('year').value,kind=byId('kind').value,verified=byId('verified').value;
 const list=rows.filter(r=>(!city||r.city===city)&&(!year||String(r.year)===year)&&(!kind||r.kind===kind)&&(!verified||(verified==='pdf'?pdfOpened(r):verified==='pending'?!pdfOpened(r):/^T\d+/.test(r.duplicate)))).sort((a,b)=>a.city.localeCompare(b.city,'tr')||b.year-a.year);
 byId('result').textContent=list.length+' kaynak kaydı'+(city&&year?' · Mevcut banka: '+count(city,year)+' soru':'');
 const target=byId('list');target.replaceChildren();
 if(!list.length)target.append(E('p','Bu filtrede doğrulanmış kaynak kaydı yok. Araştırma sürmeli; bu sonuç sınav olmadığı anlamına gelmez.'));
 for(const r of list){const a=E('article'),n=count(r.city,r.year);
 a.append(E('b',r.city+' · '+r.year+' · '+r.school),E('p',labels[r.kind]+' · '+r.validation),E('span',r.permission,'tag'),E('p',n?'Mevcut banka: '+n+' soru · olası çakışma, içerik eşleştirilmedi':'Mevcut bankada bu il-yıl yok; başka illerde tekrar ihtimali incelenmedi'),E('small',r.note||'Dosyalar ve iptal durumu ayrıca doğrulanmalı.'));
 if(/^T\d+/.test(r.duplicate))a.append(E('p',r.duplicate));
 const tail=E('p');tail.append(external('Resmî kaynak ilanı',r.source));a.append(tail);
 if(r.documents.length){const ul=E('ul',undefined,'doclist');for(const d of r.documents){const li=E('li');li.append(external(d.role,d.url),E('span',' · '+d.status+(d.pages?' · '+d.pages+' sayfa':'')));ul.append(li)}a.append(ul)}
 a.append(E('small','İptal denetimi: '+r.cancellation));target.append(a)}
}
for(const id of ['city','year','kind','verified'])byId(id).addEventListener('change',render);render();
for(const city of allCities){const r=rows.filter(x=>x.city===city),n=byProvince.filter(q=>q[1]===city).length;byId('coverage').append(E('span',city+' · '+r.length+' kaynak / '+n+' soru'))}
for(const g of archiveData.duplicateGroups){const a=E('article');a.append(E('b',g.id+' · '+g.city+' '+g.year),E('p',g.primary+' / '+g.alternate),E('small',g.evidence));byId('duplicates').append(a)}
const csvCell=v=>'"'+String(v??'').replaceAll('"','""')+'"';
byId('download').addEventListener('click',()=>{const values=[['İl','Yıl','Okul','Belge durumu','Resmî kaynak','İzin','Mevcut il-yıl soru sayısı','Tekrar denetimi','İptal durumu','Not','Dosya denetimi','Dosya bağlantıları ve durumları','Yeni soru','Aktarım durumu','İlk izin önceliği']];for(const c of allCities)for(let y=2017;y<=2026;y++){const rs=rows.filter(r=>r.city===c&&r.year===y);if(!rs.length)values.push([c,y,'','Kaynak kaydı bulunamadı','','Belirsiz',count(c,y),'Denetlenmedi','Denetlenmedi','Sınav yapılmadığı anlamına gelmez','','',0,'Kaynak yok','Hayır']);else for(const r of rs)values.push([c,y,r.school,labels[r.kind],r.source,r.permission,count(c,y),r.duplicate,r.cancellation,r.note,r.validation,r.documents.map(d=>d.role+' | '+d.status+' | '+d.url).join(' ; '),r.imported,r.importStatus,r.priority?'Evet':'Hayır'])}const blob=new Blob(['\ufeff'+values.map(row=>row.map(csvCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob),a=E('a');a.href=url;a.download='Sinav_Rotasi_2017_2026_Kaynak_Envanteri.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
for(const r of archiveData.cancellations){const a=E('article');a.append(E('b',r.city+' · '+r.year+' · '+r.school),E('p',r.question),E('p',r.status),external('İptal duyurusu',r.source));byId('cancellations').append(a)}

function permissionText(r){return r.school+' Müdürlüğüne,\n\n'+r.city+' ilinde '+r.year+' yılında yapılan 5. sınıf öğrenci kabul/seçme sınavının yayımlanan soru kitapçığı ve cevap anahtarını, 4. sınıf öğrencilerine yönelik Sınav Rotası adlı mobil sınav hazırlık uygulamasında kullanmak için yazılı izin talep ediyorum.\n\nTalep edilen kullanım: soruların orijinal görsellerinin tek tek ayrılması, uygulama içi görüntülenmesi ve dağıtımı, cevap anahtarıyla değerlendirme ve özgün açıklamalı çözümler hazırlanması; gelecekte ücretli erişim olasılığı. Kaynak adı ve bağlantısı korunacaktır. İptal edilen sorular kullanılmayacaktır.\n\nKurumunuzun bu içeriklere ilişkin hak sahibi olup olmadığının, üçüncü taraf sorularının/görsellerinin kapsam dışı olup olmadığının, izin şartlarının, süresinin ve ücretli kullanımın kapsam dahilinde olup olmadığının yazılı olarak bildirilmesini rica ederim.\n\nKaynak: '+r.source+'\n\nSaygılarımla,\n[Ad Soyad / İletişim]'}
function downloadPermission(r){const blob=new Blob([permissionText(r)],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=E('a');a.href=url;a.download='Izin_Talebi_'+r.recordId+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
for(const r of rows.filter(r=>r.priority)){const a=E('article'),parent=E('p'),button=E('button','İzin talebi metnini indir');button.addEventListener('click',()=>downloadPermission(r));parent.append(external('Okulun resmî kaynak sayfası',r.source));a.append(E('b',r.city+' · '+r.year+' · '+r.school),E('p',r.keyVerified?'Kitapçık ve yayımlanan anahtar eşleştirildi. Ticari kullanım ve kesin içerik denetimi bekleniyor.':'Kitapçık ve anahtar bağlantıları tespit edildi. İzin ve kesin cevap eşleştirmesi bekleniyor.'),parent,button);byId('priority').append(a)}
