export function art(n,count=3,stage=0,year=n?2025:1995,depart=false){
let a=n?'#78eada':'#ffcc76',d='#222337',r=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
let v=r(0,0,320,112,n?'#365078':'#ae6253')+r(13,9,294,66,n?'#92bdde':'#ffd18d')+'<circle cx="243" cy="33" r="19" fill="'+(n?'#defafa':'#fff7c4')+'"/>'
for(let k=0;k<17;k++){let h=12+(k*23)%39;v+=r(14+k*17,75-h,16,h,n?'#5477a0':'#d78862')+r(17+k*17,79-h,4,4,a)}
for(let x of [10,108,207,304])v+=r(x,7,6,70,d)
v+=r(0,74,320,5,d)+r(0,98,320,14,d)
for(let k=0;k<3;k++){let x=8+104*k;v+=r(x+36,49,54,42,n||stage>=2?d:'#fce1ae')+r(x+41,54,44,30,d)+r(x+45,59,24,3,a)+r(x+45,66,33,2,a)+r(x+45,72,16,2,a)+r(x+58,88,9,10,d)
if(k<count||(depart&&k===count))v+='<g class="'+(k>=count?'leave':'')+'">'+r(x+7,50,24,25,'#ffba88')+r(x+4,44,29,14,year-(n?2025:1995)>25?'#ddd5c7':year>2010&&!n?'#988b84':d)+r(x+4,57,10,13,d)+r(x+25,60,3,4,d)+r(x+3,76,30,22,k==1?'#ef8463':a)+'<g class="type">'+r(x+27,90,23,8,'#ffba88')+'</g></g>'}
if(n||stage>=2){
v+=r(16,13,95,22,d)
for(let q=0;q<10;q++) v+=r(21+q*9,29-(q*7+stage*3)%12,6,3+(q*7+stage*3)%12,a)
}
if(n&&stage>1)for(let q=count;q<3;q++)v+=r(12+104*q,77,29,21,d)+r(16+104*q,82,6,5,a)+r(30+104*q,82,6,5,a)
if(n){
 for(let x of [0,104,208])v+=r(x+78,62,28,29,d)+r(x+81,65,22,18,'#334968')+r(x+84,69,14,2,a)+r(x+84,74,8,2,a)
 v+='<text x="120" y="27" font-size="10" font-family="monospace" fill="#151c37">AI AGENT / '+year+'</text>'
}else{
 v+=r(19,13,40,23,'#fff1cb')+r(19,12,40,5,'#cd5434')+'<text x="24" y="31" font-size="11" fill="#502b20">'+year+'</text>'
 v+=r(75,92,22,7,'#fff3d7')+r(178,92,23,6,d)+r(181,88,16,4,d)+r(177,85,25,4,d)
}
return '<svg aria-hidden="true" viewBox="0 0 320 112">'+v+'</svg>'}
