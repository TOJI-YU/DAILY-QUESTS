import { initializeApp } from "https://gstatic.com";
import { getFirestore, doc, getDoc, setDoc } from "https://gstatic.com";

const firebaseConfig = {
  apiKey: "AIzaSyClHwm_jGooxerLTPfZXuKAR9JFtURmKTE",
  authDomain: "https://firebaseapp.com",
  projectId: "daily-quests-cde54",
  storageBucket: "daily-quests-cde54.firebasestorage.app",
  messagingSenderId: "473412970204",
  appId: "1:473412970204:web:34b2d07ea725cd1d927619",
  measurementId: "G-ETLPD5G7H3"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const userDocRef = doc(db, "users", "main_user");

var K='fit-v1',XPD=100,PER=300;
function today(){return new Date().toISOString().slice(0,10)}
var S={tasks:[{id:1,t:'ضغط بنش 4×10',d:false},{id:2,t:'ضغط دمبل مائل 3×12',d:false},{id:3,t:'تفتيح كابل 3×15',d:false}],pts:[0],days:{},xp:0,date:today(),counted:false,nid:4,v:2};

try{var r=localStorage.getItem(K);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
if(!S.start)S.start=Object.keys(S.days).sort()[0]||today();
if(S.date!==today()){S.tasks.forEach(function(x){x.d=false});S.date=today();S.counted=false}

var $=function(i){return document.getElementById(i)};

async function save(){
  try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}
  try{await setDoc(userDocRef, S)}catch(e){console.error("خطأ في الحفظ السحابي:", e)}
}

async function loadFromCloud(){
  try{
    const snap = await getDoc(userDocRef);
    if(snap.exists()){
      S = Object.assign(S, snap.data());
      if(!S.start)S.start=Object.keys(S.days).sort()[0]||today();
      if(S.date!==today()){S.tasks.forEach(function(x){x.d=false});S.date=today();S.counted=false;save();}
      try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}
      render();
    } else {
      await save();
    }
  }catch(e){console.error("خطأ في التحميل السحابي:", e)}
}

function toast(m){$('toast').textContent=m}

function check(){
 var all=S.tasks.length&&S.tasks.every(function(x){return x.d});
 if(!all&&S.counted){S.counted=false;delete S.days[today()];S.xp=Math.max(0,S.xp-XPD);toast('رجع اليوم غير مكتمل')}
 if(all&&!S.counted){
  S.counted=true;S.days[today()]=1;S.xp+=XPD;
  toast('أحسنت! أكملت تمارين اليوم +'+XPD+' XP');
 }
}

function render(){
 var l=$('list');l.innerHTML='';
 S.tasks.forEach(function(x){
  var li=document.createElement('li');li.className='row'+(x.d?' done':'');
  var lb=document.createElement('label');
  var cb=document.createElement('input');cb.type='checkbox';cb.checked=x.d;
  cb.onchange=function(){x.d=cb.checked;toast('');check();save();render()};
  var sp=document.createElement('span');sp.textContent=x.t;
  lb.appendChild(cb);lb.appendChild(sp);
  var d=document.createElement('button');d.className='x';d.textContent='×';d.setAttribute('aria-label','حذف '+x.t);
  d.onclick=function(){S.tasks=S.tasks.filter(function(y){return y.id!==x.id});save();render()};
  li.appendChild(lb);li.appendChild(d);l.appendChild(li);
 });
 var dn=S.tasks.filter(function(x){return x.d}).length;
 $('count').textContent=S.tasks.length?('تم '+dn+' من '+S.tasks.length):'إضافة أول تمرين';
 var lv=Math.floor(S.xp/PER)+1,into=S.xp%PER;
 $('lnum').textContent=lv;$('lxp').textContent=into+' / '+PER+' XP';
 $('lfill').style.width=(into/PER*100)+'%';$('lbar').setAttribute('aria-valuenow',into);
 $('lnote').textContent='باقي '+(PER-into)+' XP للمستوى '+(lv+1)+' · كل يوم مكتمل = '+XPD+' XP';
 chart();
}

function chart(){
 var d=new Date(),y=d.getFullYear(),m=d.getMonth(),N=new Date(y,m+1,0).getDate(),td=d.getDate();
 var pad=function(n){return(n<10?'0':'')+n},pre=y+'-'+pad(m+1)+'-';
 var cum=[],done=[],miss=[],c=0,sc=0,ms=0;
 for(var i=1;i<=N;i++){var k=pre+pad(i),ok=!!S.days[k],past=i<td&&k>=S.start&&!ok;
  if(ok){c++;sc++}else if(past){ms++;sc=Math.max(0,sc-1)}
  cum.push(sc);done.push(ok);miss.push(past)}
 var W=640,H=280,L=36,R=16,T=16,B=36,iw=W-L-R,ih=H-T-B;
 var mx=Math.max(6,Math.ceil((c+2)/2)*2);
 var X=function(i){return L+(i-1)*iw/(N-1)},Y=function(v){return T+ih-v/mx*ih};
 var s='<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D4AF37" stop-opacity=".45"/><stop offset="1" stop-color="#D4AF37" stop-opacity="0"/></linearGradient></defs>';
 for(var g=0;g<=mx;g+=2){var yy=Y(g);s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" stroke="#2A2A2A"/><text x="'+(L-8)+'" y="'+(yy+5)+'" fill="#B8B8B8" font-size="13" text-anchor="end">'+g+'</text>'}
 for(i=1;i<=N;i++){if(i===1||i%5===0||i===N)s+='<text x="'+X(i)+'" y="'+(H-12)+'" fill="#B8B8B8" font-size="13" text-anchor="middle">'+i+'</text>'}
 s+='<line x1="'+X(td)+'" x2="'+X(td)+'" y1="'+T+'" y2="'+(T+ih)+'" stroke="#FFFFFF" stroke-dasharray="4 5" opacity=".5"/>';
 var pts=[];for(i=1;i<=td;i++)pts.push(X(i)+','+Y(cum[i-1]));
 s+='<polygon points="'+X(1)+','+Y(0)+' '+pts.join(' ')+' '+X(td)+','+Y(0)+'" fill="url(#g)"/>';
 s+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="#D4AF37" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>';
 for(i=1;i<=td;i++){if(done[i-1])s+='<circle cx="'+X(i)+'" cy="'+Y(cum[i-1])+'" r="'+(i===td?7:5)+'" fill="#D4AF37" stroke="#000" stroke-width="2"/>';else if(miss[i-1])s+='<circle cx="'+X(i)+'" cy="'+Y(cum[i-1])+'" r="5" fill="#000" stroke="#D4AF37" stroke-width="2"/>'}
 $('chart').innerHTML=s;
 $('mon').textContent=d.toLocaleDateString('ar-EG',{month:'long',year:'numeric'})+' · مكتمل '+c+' من '+N+' · فائت '+ms;
 var st='';for(i=1;i<=N;i++)st+='<div class="cell'+(done[i-1]?' on':'')+(miss[i-1]?' miss':'')+(i===td?' today':'')+'">'+i+'</div>';
 $('strip').innerHTML=st;
}

function add(){
 var v=$('inp').value.trim();if(!v)return;
 S.tasks.push({id:S.nid++,t:v,d:false});if(S.counted){delete S.days[today()];S.xp=Math.max(0,S.xp-XPD)}S.counted=false;$('inp').value='';toast('');save();render();$('inp').focus();
}

$('addb').onclick=add;
$('inp').addEventListener('keydown',function(e){if(e.key==='Enter')add()});
$('newday').onclick=function(){S.tasks.forEach(function(x){x.d=false});if(S.counted){delete S.days[today()];S.xp=Math.max(0,S.xp-XPD)}S.counted=false;toast('يوم جديد، بالتوفيق!');save();render()};

render();
loadFromCloud();

/* ===== إشعارات اليوم ===== */
var NOTIFY_HOUR = 17;
var MSG_LATE = 'مهام اليوم يا علق';
var MSG_DONE = 'مبروك خلصت يوم لسه فاضل قدم بس عاش يا علق';

function notify(title, body){
  try{
    if('Notification' in window && Notification.permission === 'granted'){
      new Notification(title, {body: body});
    }
  }catch(e){}
  toast(body);
}

document.addEventListener('click', function askPerm(){
  if('Notification' in window && Notification.permission === 'default'){
    try{ Notification.requestPermission(); }catch(e){}
  }
  document.removeEventListener('click', askPerm);
});

var _check = check;
check = function(){
  var was = S.counted;
  _check();
  if(!was && S.counted) notify('مهام اليوم ✅', MSG_DONE);
};

function lateCheck(){
  if(!S.tasks.length) return;
  var all = S.tasks.every(function(x){ return x.d; });
  if(all) return;
  if(new Date().getHours() < NOTIFY_HOUR) return;
  if(S.nlast === today()) return;
  S.nlast = today(); save();
  var left = S.tasks.filter(function(x){ return !x.d; }).length;
  notify('فاضلة ' + left + ' مهمة', MSG_LATE);
}
lateCheck();
setInterval(lateCheck, 30000);