const pals=['Pusula','Badem','Pamuk','Bambu','Tarçın','Bulut']
function painter(el,w,h){
 let c=el.getContext('2d');el.width=w*3;el.height=h*3;c.scale(3,3)
 function p(path,f,s,l=2){let a=new Path2D(path);if(f){c.fillStyle=f;c.fill(a)}if(s){c.lineJoin=c.lineCap='round';c.strokeStyle=s;c.lineWidth=l;c.stroke(a)}}
 function o(x,y,a,b,f,t=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,t,0,7);c.fill()}
 function rect(x,y,a,b,f){c.fillStyle=f;c.fillRect(x,y,a,b)}
 return {c,p,o,rect}
}
function animal(el,i=0,full=false,wink=false,angle=0){
 let {c,p,o,rect}=painter(el,200,full?210:180)
 const ink='#252a39',cream='#fff9ed',fur=['#ff8a32','#b57547','#fffefa','#fffefa','#eda353','#a7becd'][i],dark=['#bc451b','#835033','#d8cace',ink,'#a95825','#657e97'][i]
 if(full){
 o(103,198,74,9,'#07564c40')
 p('M130 174Q189 183 179 111Q209 134 189 175Q172 199 125 190Z',fur)
 p('M179 111Q199 124 196 149L187 143L181 150L175 139Z',cream)
 o(100,159,46,41,fur);o(102,166,29,31,cream)
 for(let x of [72,128])o(x,191,20,10,dark)
 o(60,159,12,24,fur,-.35);c.save();c.translate(140,153);c.rotate(angle);c.translate(-140,-153);o(150,140,13,27,fur,.76);o(169,120,15,14,fur)
 for(let x of [159,169,179])o(x,x===169?108:112,5,7,fur)
 o(169,121,7,5,dark);c.restore()
 p('M92 133L73 174L86 173L91 183L112 141Z','#056457')
 p('M51 117Q100 139 149 116L145 138Q95 159 53 135Z','#09947b')
 p('M61 132Q100 145 137 132',null,'#56d5b4',4)
 o(112,143,12,12,'#f9ad25');o(112,143,8,8,cream);p('M117 137L114 145L107 149L110 141Z','#157c78')
 c.translate(0,1)
 }else c.translate(0,17)
 if(i===2){c.translate(15,25);c.scale(.85,.85)}
 for(let j of [0,1]){
 c.save();if(j){c.translate(200,0);c.scale(-1,1)}
 if(i===0||i===4){
 p('M34 77Q21 47 28 12Q31 4 42 10L88 42Z',fur)
 p('M39 56L38 21L68 43Z',dark)
 p('M28 29Q26 3 39 8L55 18Q37 17 28 29',ink)
 }else if(i===2){o(66,20,17,42,fur,-.27);o(66,18,8,30,'#ffa8a7',-.27)}
 else{o(45,49,27,27,dark);o(45,49,16,16,i===3?ink:'#ffb397')}
 c.restore()}
 o(100,86,71,55,fur)
 if(i===0||i===4){p('M33 67L18 83L29 85L14 96Q41 139 100 139Q159 139 186 96L171 85L182 83L167 67Z',fur)
 p('M81 39Q80 29 70 23Q92 22 100 30L97 19Q120 21 126 42Z',fur)
 p('M20 96Q53 69 98 105Q141 69 180 96Q166 139 100 141Q40 139 20 96',cream)}
 else o(100,110,35,25,cream)
 for(let x of [68,132]){
 if(i===3)o(x,82,20,24,ink,x===68?.5:-.5)
 if(wink&&x===132)p('M123 85Q132 74 141 85',null,ink,5);else{o(x,82,8,11,ink);o(x-2,78,3,3,'white')}o(x<100?51:149,102,10,5,'#ff9985')
 if(i===0)p('M'+(x-8)+' 63q7 -6 14 -2',null,'#9c471d',4)
 }
 p('M87 110Q100 118 113 110Q111 127 100 127Q89 127 87 110',ink)
 o(100,122,7,3.5,'#ff8382');o(100,103,i===5?11:9,i===5?15:6,ink);o(98,101,3,1.6,'#ffffff66')
}
const sitesMap={Kastamonu:'Kastamonu Kalesi',Kocaeli:'İzmit Körfezi',Mersin:'Kızkalesi',Sakarya:'Sapanca Gölü',Konya:'Konya Ovası',Erzurum:'Palandöken',Kayseri:'Erciyes Dağı',Ankara:'Anıtkabir',Bursa:'Uludağ Teleferiği',Karabük:'Safranbolu Evleri',Ordu:'Boztepe',Sivas:'Çifte Minareli Medrese',Trabzon:'Uzungöl'}
function landscape(el,city){
 let {c,p,o,rect}=painter(el,400,140)
 o(295,38,25,25,'#ffcc5a')
 for(let [x,y] of [[104,44],[344,28],[208,22]]){o(x,y,28,6,'white');o(x+3,y-5,12,10,'white')}
 p('M0 140L103 69L140 83L205 43L295 91L363 48L410 80V140Z','#8ccfc5')
 p('M0 140Q130 65 235 89Q330 102 400 68V140Z','#45a994')
 const tree=(x,y,h)=>{c.save();c.translate(x,y);c.scale(h,h);p('M-3 0H3V-10H17L10 -24H14L0 -52L-14 -24H-10L-17 -10H-3Z','#096960');c.restore()}
 if(city==='Kayseri'||city==='Bursa'||city==='Trabzon'){
 p('M48 131L159 80L185 53L201 58L252 6L272 29L285 26L311 61L397 123Z','#5279a8')
 p('M252 6L272 29L285 26L311 61L387 118L273 97Z','#355c83')
 p('M157 81L185 53L201 58L252 6L272 29L285 26L311 61L331 76L292 61L274 43L280 69L253 44L234 75L234 49L200 83L190 68Z','#fffefa')
 }
 p('M-10 143Q120 70 242 105Q335 119 410 86V147Z','#69be89')
 if(city==='Ankara'){
 for(let j=0;j<5;j++)rect(146+5*j,121-j*5,212-10*j,6,'#ba8651')
 rect(175,54,154,49,'#865736')
 for(let j=0;j<10;j++)rect(175+j*16,54,10,49,'#ffda94')
 rect(167,39,171,19,'#e8ae68');rect(165,36,175,6,'#ffda94')
 p('M338 39L366 57V107L329 103V57H338Z','#af784a')
 p('M128 107V32',null,'#415868');p('M129 32Q145 25 166 35V55Q144 45 129 52Z','#e7423d');o(142,41,6,6,'white');o(145,40,5,5,'#e7423d');o(151,41,1.6,1.6,'white')
 }
 if(city==='Sivas'){
 for(let x of [191,300]){
 rect(x,25,17,87,'#bb6947');for(let j=0;j<4;j++)rect(x+3+j*4,27,2,80,'#f2ab70')
 rect(x-3,26,23,5,'#157b83');rect(x-3,54,23,5,'#157b83')
 p('M'+x+' 25l8 -23 9 23Z','#466073')
 }
 rect(158,84,192,36,'#deb478');rect(210,61,88,60,'#ffe1a7');rect(218,68,72,53,'#b68859')
 p('M228 121V95Q229 83 254 74Q279 83 280 95V121Z','#50453e')
 }
 if(city==='Ordu'||city==='Trabzon'){
 p('M43 140Q126 96 247 103Q303 104 400 90V140Z','#4bbdd3')
 for(let i=0;i<7;i++)rect(130+i*39,116+(i%3)*6,22,2,'#caefef')
 if(city==='Trabzon'){rect(235,79,52,25,'#fff3d5');o(261,80,24,12,'#31696c');for(let x of [229,288]){rect(x,58,6,46,'#fff9ea');p('M'+x+' 58l3 -21 3 21Z','#235966')}}
 }
 if(city==='Karabük'||city==='Ordu'||city==='Trabzon'){
 for(let [x,y,k] of city==='Karabük'?[[116,67,.78],[274,48,1],[180,39,1.3]]:[[143,76,.42],[173,70,.53],[320,71,.4]]){
 c.save();c.translate(x,y);c.scale(k,k);rect(4,20,64,47,'#fff6da');rect(0,20,72,23,'#fff5e7');p('M-6 20L16 3H56L78 20Z','#c95638');for(let j=0;j<4;j++){rect(6+j*17,25,8,13,'#45596a');rect(1+j*22,42,3,25,'#734c37')}rect(28,48,15,19,'#674639');rect(0,41,72,3,'#874d32');c.restore()}
 }
 if(city==='Bursa'||city==='Ordu'){
 p('M86 88L397 5',null,'#2b4957',2)
 for(let [x,y] of [[178,63],[322,25]]){rect(x,y,3,17,'#30445c');rect(x-19,y+15,41,29,'#ed643d');rect(x-16,y+18,35,15,'#d9ffff');rect(x,y+18,3,15,'#71403b')}
 }
 p('M0 140Q80 90 202 140M278 140Q371 107 400 108V140Z','#13816d')
 for(let j of [[92,134,.7],[119,133,1],[360,138,.87],[388,134,1.25]])tree(...j)
}
const today=()=>new Date().toLocaleDateString('tr-TR')
function currentDay(){
 if(state.day?.date!==today()){
 let ids=new Set()
 for(let t of state.history)if(t.date===today())Object.keys(t.a).forEach(k=>ids.add(k))
 state.day={date:today(),ids:[...ids]}
 }
 return state.day
}
function levelInfo(){
 let n=Object.keys(state.stars).length,L=1,goal=5
 while(n>=goal){L++;goal+=Math.min(50,L*5)}
 return {L,n,goal:Math.min(goal,bank.filter(q=>graded(q[0])).length||goal)}
}
function countDay(t,old){
 let day=currentDay(),before=day.ids.length,goal=state.goal||10
 day.ids=[...new Set([...day.ids,...Object.keys(t.a)])]
 t.levelUp=levelInfo().L>old?levelInfo().L:0
 t.reached=before<goal&&day.ids.length>=goal
}
function miniProfile(){
 let {L}=levelInfo()
 $('.level').innerHTML=`<button class="myself" onclick="profile()" aria-label="Profilim"><span class="face"><canvas></canvas>${gear()}</span><span>Seviye ${L}</span></button>`
 animal($('.myself canvas'),state.avatar||0)
}
function dailyPanel(){
 let goal=state.goal||10,n=currentDay().ids.length,{L,n:stars,goal:next}=levelInfo()
 return `<section class="daily"><button onclick="customize()"><span class="target">🎯</span><span><b>${n>=goal?'Hedef tamamlandı!':'Günlük hedefim'}</b><small>${n} / ${goal} soru</small><span class="meter"><i style="width:${Math.min(100,n*100/goal)}%"></i></span></span></button><button onclick="openMap()"><span class="target">🏆</span><span><b>Seviye ${L}</b><small>${stars===next?'Zirvedesin!':(next-stars)+' yıldız sonra seviye '+(L+1)}</small><span class="meter"><i style="width:${stars*100/next}%"></i></span></span></button></section>`
}
function customize(){
 let avatar=state.avatar||0,goal=state.goal||10
 modal.className='profile'
 modal.innerHTML=`<div class="row"><h2>Avatarını seç</h2><button aria-label="Kapat" class="mark" onclick="modal.close()">${ic(7)}</button></div><label class="nickname">Adın veya takma adın <small>(isteğe bağlı)</small><input id="nickname" maxlength="16" autocomplete="off" placeholder="Örneğin Zeynep"></label><small>Yalnızca bu tarayıcıya kaydedilir.</small><div class="pals">${pals.map((x,i)=>`<button aria-pressed="${i===avatar}"><canvas></canvas>${x}</button>`).join('')}</div><h2>Günlük soru hedefin</h2><p>Bitirdiğin testlerde yanıtladığın her farklı soru bir kez sayılır.</p><div class="goals">${[5,10,15,20].map(x=>`<button class="pill" aria-pressed="${goal===x}">${x}</button>`).join('')}</div><button class="primary fill" id="apply">Kaydet</button>`
 $('#nickname').value=state.nickname||''
 let choice=(sel,fn)=>{let buttons=modal.querySelectorAll(sel+' button');buttons.forEach((b,i)=>{if(b.querySelector('canvas'))animal(b.querySelector('canvas'),i);b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));fn(i,b)}})}
 choice('.pals',i=>avatar=i);choice('.goals',(i,b)=>goal=+b.textContent)
 $('#apply').onclick=()=>{state.nickname=$('#nickname').value.trim().replace(/\s+/g,' ');greet();state.goal=goal;state.avatar=avatar;save();modal.close();miniProfile();if($('#rota'))home();else if($('#profileH'))profile(tabH,true);else if($('#growthE'))progress();else if($('.daily'))$('.daily').outerHTML=dailyPanel()}
 modal.showModal()
}
function celebrate(t){
 if(!t.gain&&!t.reached&&!t.levelUp&&!t.missionDone)return
 const box=document.createElement('div');box.className='confetti';box.setAttribute('aria-hidden','true')
 for(let i=0;i<34;i++){let piece=document.createElement('i');piece.style.cssText='left:'+Math.random()*100+'%;background:'+['#ed7646','#ffcc38','#20b796','#729bf7'][i%4]+';animation-delay:'+Math.random()*.5+'s';box.append(piece)}
 document.body.append(box);setTimeout(()=>box.remove(),2300)
}
function welcome(t){
 let list=[t.levelUp?'Seviye '+t.levelUp+' açıldı!':'',t.reached?'Günlük hedefine ulaştın!':''].filter(Boolean)
 return list.length?'<div class="done">'+list.join(' · ')+'</div>':''
}
