// DAILY QUESTS - Supabase cloud persistence
(async function(){
  const DB = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const {data: sessionData, error: sessionError} = await DB.auth.getSession();
  if(sessionError) throw sessionError;
  const USER = sessionData.session && sessionData.session.user;
  if(!USER){ window.location.replace('login.html'); return; }

  // Restore this user's saved app state before rendering the original interface.
  const {data: cloudRow, error: loadError} = await DB
    .from('user_data').select('data').eq('user_id', USER.id).maybeSingle();
  if(loadError){ alert('تعذر تحميل بيانات الحساب: '+loadError.message); }
  if(cloudRow && cloudRow.data){
    try { localStorage.setItem('fit-v1', JSON.stringify(cloudRow.data)); } catch(e) {}
  }

var K='fit-v1',XPT=50,XPD=100;
function pad2(n){return(n<10?'0':'')+n}
function today(){var d=new Date();return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())}
var S={tasks:[{id:1,t:'ضغط بنش 4×10',d:false},{id:2,t:'ضغط دمبل مائل 3×12',d:false},{id:3,t:'تفتيح كابل 3×15',d:false}],pts:[0],days:{},xp:0,date:today(),counted:false,nid:4};
try{var r=localStorage.getItem(K);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
if(!S.v){S.tasks=[];S.counted=false;S.v=2}
if(!S.start)S.start=Object.keys(S.days).sort()[0]||today();
if(S.date!==today()){S.tasks.forEach(function(x){x.d=false});S.date=today();S.counted=false}
var $=function(i){return document.getElementById(i)};
var cloudSaveTimer=null;
function save(){
  try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}
  clearTimeout(cloudSaveTimer);
  cloudSaveTimer=setTimeout(async function(){
    var result=await DB.from('user_data').upsert({
      user_id: USER.id,
      data: S,
      updated_at: new Date().toISOString()
    }, {onConflict:'user_id'});
    if(result.error) toast('تعذر حفظ البيانات سحابيًا: '+result.error.message);
  },500);
}
function toast(m){$('toast').textContent=m}
function check(){
 var all=S.tasks.length&&S.tasks.every(function(x){return x.d});
 if(!all&&S.counted){S.counted=false;delete S.days[today()];S.xp=Math.max(0,S.xp-XPD);toast('رجع اليوم غير مكتمل')}
 if(all&&!S.counted){
  S.counted=true;S.days[today()]=1;S.xp+=XPD;
  toast('أحسنت! أكملت المهام اليوم  +'+XPD+' XP');
 }
}
function lvInfo(xp){
 var lv=1,need=500;
 while(xp>=need){xp-=need;lv++;need+=100}
 return{lv:lv,into:xp,need:need};
}
var shownLv=lvInfo(S.xp).lv;
function lvCheck(lv){
 if(lv>shownLv){
  $('lt').textContent='LEVEL '+lv;
  $('lu').classList.add('show');
  setTimeout(function(){$('lu').classList.remove('show')},3000);
 }
 shownLv=lv;
}
$('lu').onclick=function(){$('lu').classList.remove('show')};
function render(){
 var l=$('list');l.innerHTML='';
 S.tasks.forEach(function(x){
  var li=document.createElement('li');li.className='row'+(x.d?' done':'');
  var lb=document.createElement('label');
  var cb=document.createElement('input');cb.type='checkbox';cb.checked=x.d;
  cb.onchange=function(){x.d=cb.checked;S.xp=cb.checked?S.xp+XPT:Math.max(0,S.xp-XPT);toast(cb.checked?'+'+XPT+' XP':'');check();save();render()};
  var sp=document.createElement('span');sp.textContent=x.t+(x.s?' ('+x.s+(x.e?' - '+x.e:'')+')':'');
  lb.appendChild(cb);lb.appendChild(sp);
  var d=document.createElement('button');d.className='x';d.textContent='×';d.setAttribute('aria-label','حذف '+x.t);
  d.onclick=function(){if(x.d)S.xp=Math.max(0,S.xp-XPT);S.tasks=S.tasks.filter(function(y){return y.id!==x.id});check();save();render()};
  li.appendChild(lb);
  if(x.s){var cal=document.createElement('button');cal.className='x';cal.textContent='📅';cal.setAttribute('aria-label','إضافة للتقويم '+x.t);cal.onclick=function(){toCalendar(x)};li.appendChild(cal)}
  li.appendChild(d);l.appendChild(li);
 });
 var dn=S.tasks.filter(function(x){return x.d}).length;
 $('count').textContent=S.tasks.length?('تم '+dn+' من '+S.tasks.length):'إضافة أول مهمة';
 var I=lvInfo(S.xp);
 lvCheck(I.lv);
 $('lnum').textContent=I.lv;$('lxp').textContent='XP '+I.into+' / '+I.need;
 $('lfill').style.width=(I.into/I.need*100)+'%';$('lbar').setAttribute('aria-valuenow',I.into);$('lbar').setAttribute('aria-valuemax',I.need);
 $('lnote').textContent='باقي '+(I.need-I.into)+' XP للمستوى '+(I.lv+1)+' · كل مهمة = '+XPT+' XP · بونص إنهاء اليوم = '+XPD+' XP';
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
 var s=$('ts').value,e=$('te').value;
 if(e&&!s){toast('حط وقت البداية الأول');return}
 S.tasks.push({id:S.nid++,t:v,d:false,s:s,e:e});$('inp').value=$('ts').value=$('te').value='';toast('');check();save();render();$('inp').focus();
}
$('addb').onclick=add;
$('inp').addEventListener('keydown',function(e){if(e.key==='Enter')add()});
render();
/* ===== إشعارات اليوم ===== */
var NOTIFY_HOUR = 20;
var MSG_LATE = 'مهام اليوم ';
var MSG_DONE = 'مبروك خلصت يوم لسه فاضل كتير بس عاش ';

function notify(title, body){
  function plain(){ try{ new Notification(title, {body: body}); }catch(e){} }
  if('Notification' in window && Notification.permission === 'granted'){
    if('serviceWorker' in navigator){
      navigator.serviceWorker.getRegistration().then(function(r){
        if(r) r.showNotification(title, {body: body, icon: 'icon-192.png'}).catch(plain); else plain();
      }).catch(plain);
    } else plain();
  }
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
/* ===== مواعيد المهام ===== */
function due(time){
  if(!time) return false;
  var n=new Date(), p=time.split(':');
  var diff=n.getHours()*60+n.getMinutes()-(+p[0]*60+ +p[1]);
  return diff>=0 && diff<10;
}
function timeCheck(){
  if(S.date!==today()){ location.reload(); return; }
  S.tasks.forEach(function(x){
    if(x.d) return;
    if(due(x.s) && x.ns!==today()){ x.ns=today(); save(); notify('جه وقت المهمة ⏰', x.t); }
    if(due(x.e) && x.ne!==today()){ x.ne=today(); save(); notify('وقت المهمة خلص', x.t); }
  });
}
timeCheck();
setInterval(timeCheck, 15000);

/* ملف تقويم: تكرار يومي مع تنبيه، بيشتغل والموقع مقفول */
function toCalendar(x){
  function stamp(date,time){ return date.replace(/-/g,'')+'T'+time.replace(':','')+'00'; }
  var day=today(), endDay=day, end=x.e||x.s;
  if(end<x.s){ var d=new Date(); d.setDate(d.getDate()+1); endDay=d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate()); }
  var title=x.t.replace(/([\\;,])/g,'\\$1');
  var ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//daily-quests//AR','BEGIN:VEVENT',
    'UID:task-'+x.id+'-'+Date.now()+'@daily-quests',
    'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d{3}/g,''),
    'DTSTART:'+stamp(day,x.s),'DTEND:'+stamp(endDay,end),'RRULE:FREQ=DAILY','SUMMARY:'+title,
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+title,'TRIGGER:PT0M','END:VALARM',
    'END:VEVENT','END:VCALENDAR'].join('\r\n');
  var a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));
  a.download='task-'+x.id+'.ics';
  document.body.appendChild(a); a.click(); a.remove();
}

if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function(){});

  // Logout button is added to the original page without changing its layout.
  var logoutButton=document.getElementById('logout');
  if(logoutButton){
    logoutButton.addEventListener('click', async function(){
      var result=await DB.auth.signOut();
      if(result.error){ toast('تعذر تسجيل الخروج: '+result.error.message); return; }
      window.location.replace('login.html');
    });
  }
})().catch(function(error){
  console.error(error);
  alert('حدث خطأ في تشغيل DAILY QUESTS: '+(error.message||error));
});
