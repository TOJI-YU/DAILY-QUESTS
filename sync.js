(function(){
  var link=document.getElementById('acc');
  if(!window.supabase) return;
  var db;
  try{ db=supabase.createClient(SUPABASE_URL,SUPABASE_KEY); }catch(e){ return; }
  var uid=null, busy=false, timer;
  function get(k){ try{return localStorage.getItem(k)}catch(e){return null} }
  function put(k,v){ try{localStorage.setItem(k,v)}catch(e){} }
  /* علامات الإشعارات بتفضل خاصة بكل جهاز */
  function clean(){
    var c=JSON.parse(JSON.stringify(S)); delete c.nlast;
    c.tasks.forEach(function(t){delete t.ns; delete t.ne});
    return JSON.stringify(c);
  }
  async function push(cur){
    var r=await db.from('quests').upsert({user_id:uid,data:JSON.parse(cur),updated_at:new Date().toISOString()});
    if(r.error) throw r.error;
    put('sync-base',cur);
  }
  function apply(data){
    var old={}; S.tasks.forEach(function(t){old[t.id]=t});
    var nlast=S.nlast;
    S=data; S.nlast=nlast;
    S.tasks.forEach(function(t){var o=old[t.id]; if(o){t.ns=o.ns; t.ne=o.ne}});
    put('sync-base',clean());
    if(S.date!==today()){S.tasks.forEach(function(t){t.d=false}); S.date=today(); S.counted=false}
    localSave(); shownLv=lvInfo(S.xp).lv; render();
  }
  async function sync(){
    if(!uid||busy) return false;
    busy=true; var ok=true;
    try{
      var cur=clean(), base=get('sync-base');
      if(base && cur!==base) await push(cur);
      else{
        var r=await db.from('quests').select('data').eq('user_id',uid).maybeSingle();
        if(r.error) throw r.error;
        if(clean()===cur){
          if(!r.data) await push(cur);
          else if(JSON.stringify(r.data.data)!==cur) apply(r.data.data);
        }
      }
    }catch(e){ ok=false; toast('المزامنة واقفة، هنحاول تاني'); }
    busy=false; return ok;
  }
  var localSave=save;
  save=function(){ localSave(); clearTimeout(timer); timer=setTimeout(sync,800); };
  db.auth.getSession().then(function(r){
    var s=r.data.session; if(!s) return;
    uid=s.user.id;
    var owner=get('sync-owner');
    if(owner && owner!==uid){ /* حساب مختلف: متخلطش البيانات */
      S.tasks=[]; S.days={}; S.xp=0; S.counted=false; S.start=today(); localSave(); put('sync-base',''); render();
    }
    put('sync-owner',uid);
    link.textContent='تسجيل الخروج'; link.href='#';
    link.onclick=async function(ev){
      ev.preventDefault();
      if(!await sync()){ toast('استنى المزامنة قبل ما تخرج'); return; }
      await db.auth.signOut();
      try{ [K,'sync-owner','sync-base'].forEach(function(k){localStorage.removeItem(k)}); }catch(e){}
      location.reload();
    };
    sync(); setInterval(sync,20000);
    document.addEventListener('visibilitychange',function(){ if(!document.hidden) sync(); });
  });
})();
