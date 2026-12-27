function draw(el,i){
let c=el.getContext('2d'),hero=i===undefined,w=hero?660:64,h=hero?265:64;
el.width=w*2;el.height=h*2;c.scale(2,2);
function p(d,f,s,l=2){let a=new Path2D(d);if(f){c.fillStyle=f;c.fill(a)}if(s){c.lineWidth=l;c.lineJoin='round';c.lineCap='round';c.strokeStyle=s;c.stroke(a)}}
function circ(x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
if(!hero){
if(!Number.isInteger(i)||i<0||i>6)i=5;
el.style.background=['#fde7e3','#e0eeff','#d8f6ea','#fff0d7','#eee6ff','#ffeadb','#e5efff'][i];
c.translate(32,32);c.rotate([-.16,.12,-.15,.13,-.12,.12,.08][i]);c.translate(-32,-32)
let white='#fff';
if(i===0){p('M11 15Q24 12 32 19Q41 12 53 15V49Q42 46 32 52Q22 46 11 49Z','#bd4142');p('M13 12Q24 10 32 16Q41 10 51 12V45Q41 43 32 49Q22 43 13 45Z','#fb6b60');p('M32 16V48',null,'#dc4744');p('M18 21L26 23M18 27L26 29M38 23L46 21M38 29L46 27',null,white)}
if(i===1){p('M19 10H45Q49 10 49 15V49Q49 55 44 55H20Q15 55 15 49V15Q15 10 19 10','#285ba9');p('M19 8H45Q49 8 49 13V46Q49 52 44 52H20Q15 52 15 46V13Q15 8 19 8','#498df7');p('M20 14H44V24H20Z','#ecfafd');for(let j=0;j<9;j++)circ(23+j%3*9,31+Math.floor(j/3)*7.5,2.6,j==8?'#ffbc50':white)}
if(i===2){p('M26 12V27L12 47Q10 53 18 53H48Q54 53 51 47L38 27V12Z',white,'#179686',3);p('M23 35Q31 32 40 36L48 49H16Z','#10b999');p('M23 11H41',null,'#179686',5);circ(28,41,2,white);circ(36,46,2,white);circ(47,19,3,'#30c39d');circ(52,10,2,'#30c39d')}
if(i===3){p('M48 10A25 25 0 0 1 16 48M33 53V56M22 57H44',null,'#b7742d',3);circ(31,29,20,'#3d9cdf');p('M14 19L22 12L28 12L33 18L27 25L29 29L22 28L17 22Z M30 33L38 35L39 39L32 48L27 43L24 35Z M50 25L45 18L39 20L36 26L40 30L46 30Z','#8bd685')}
if(i===4){circ(31,32,21,'#8855d9');c.save();c.globalCompositeOperation='destination-out';circ(39,24,18,'#fff');c.restore();p('M43 14L46 21L54 22L48 27L49 35L43 31L36 35L38 27L32 22L40 21Z','#ffaf26')}
if(i===6){p('M7 12H57V46H31L17 56V46H7Z','#3170af');c.fillStyle='white';c.font='bold 21px Arial';c.fillText('Hi!',18,36)}
if(i===5){p('M14 18H26C19 4 45 4 38 18H50V30C38 23 38 46 50 39V52H37C44 39 20 39 27 52H14V40C1 46 1 23 14 30Z','#f68b38','#d86620',1.7);p('M19 23H28',null,'#ffce8e',3)}
return}
circ(452,85,51,'#ffcf67')
for(let [x,y,s] of [[190,76,.8],[545,45,.63],[330,30,.4]]){c.save();c.translate(x,y);c.scale(s,s);p('M0 23Q1 8 22 10C27 -10 59 -10 64 9Q85 7 86 23Z','#fffdf2');c.restore()}
p('M40 247L234 115L261 128L317 82L432 187L551 86L676 190V265H40Z','#a6dcd3')
p('M110 257L319 135L360 150L454 89L534 161L610 108L698 151V265H110Z','#69bcb2')
p('M0 265Q117 190 209 174Q309 157 455 213L660 191V265Z','#89ceb0')
p('M155 265Q235 200 310 186C414 166 414 126 502 105Q550 91 663 180V268Z','#36a789')
p('M252 265C286 225 448 221 428 201C408 181 356 197 370 176Q384 160 433 143Q459 126 501 105Q476 125 459 144C449 158 395 166 396 176C399 187 484 173 488 201C491 228 390 233 357 265Z','#ffe6a5')
p('M508 105V28',null,'#184849',5);p('M510 28Q527 19 545 26T586 27L574 43L585 60Q564 67 545 59T510 61Z','#fa6c3c');p('M512 36Q526 30 538 33',null,'#ffb05f',3)
p('M0 265Q104 182 269 265M402 265Q572 177 660 183V265Z','#198474')
for(let [x,y,k] of [[184,210,.6],[211,213,.82],[571,214,.88],[611,213,1.35],[650,217,.8],[133,261,.62],[507,242,.68],[545,231,1.1],[235,241,.54]]){
 c.save();c.translate(x,y);c.scale(k,k);p('M0 0V-30',null,'#164e48',5);p('M0 -84L-17 -49H-10L-25 -20H25L11 -49H17Z','#066659');p('M0 -84L-17 -49H-10L-25 -20H0Z','#218976');c.restore()}
p('M474 265Q593 201 670 232V268Z','#076859')
for(let [x,y] of [[304,54],[324,43],[348,61]])p('M'+x+' '+y+'q6 0 9 6q4 -7 10 -7',null,'#257873',2.7)
p('M335 211C302 176 310 155 335 155C360 155 368 176 335 211Z','#fc7044','#fff',3);circ(335,176,8,'white')
}
