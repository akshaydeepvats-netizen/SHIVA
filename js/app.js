/* SHIVA app: state, accounts, subject matching and the interface. Needs data.js loaded first. */
/* ---- State, accounts and storage ----
   Logged-in users: every change is saved automatically under their own key.
   Guests: state lives in memory only and is never written to storage. */
var LEGACY_KEY='s2s:v1',USERS_KEY='shiva:users',SESSION_KEY='shiva:session',DATA_PREFIX='shiva:data:';
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
function lsDel(k){try{localStorage.removeItem(k);}catch(e){}}
function blankState(){return {prog:'btech',branch:'cse',sem:'2',text:'',role:'web',stage:1,status:{},gaps:{},tasks:{},story:[],tab:'overview',filter:'all',exam:'',days:[]};}
var S=blankState();
var AUTH={user:null,guest:false};
var SAVED_AT=0;
function normalizeState(){
  if(!S.prog)S.prog=(S.branch==='other')?'other':'btech';
  if(S.prog==='btech'&&!BTECH.branches[S.branch])S.branch='cse';
  if(S.prog==='bca'&&!BCA_P.branches[S.branch])S.branch='bgen';
  var info=S.prog==='bca'?BCA_P:(S.prog==='btech'?BTECH:null);
  if(info&&!(+S.sem>=1&&+S.sem<=info.max))S.sem='1';
  S.sem=String(S.sem||'1');
  if(!ROLES[S.role])S.role='web';
  if(!(S.stage>=1&&S.stage<=3))S.stage=1;
  ['status','gaps','tasks'].forEach(function(k){if(!S[k]||typeof S[k]!=='object')S[k]={};});
  if(!Array.isArray(S.story))S.story=[];
  if(!S.text)S.text=presetFor(S.prog,S.branch,+S.sem)||'';
  if(!S.tab)S.tab='overview';
  if(!S.filter)S.filter='all';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(S.exam||''))S.exam='';
  if(!Array.isArray(S.days))S.days=[];
  S.days=S.days.filter(function(x){return typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);}).slice(-400);
}
function save(){
  if(!AUTH.user)return false;
  var ok=lsSet(DATA_PREFIX+AUTH.user.email,JSON.stringify(S));
  if(ok)SAVED_AT=Date.now();
  if(typeof updateSaveStatus==='function')updateSaveStatus(ok);
  return ok;
}
function loadUserData(email,carry){
  var next=blankState();
  if(carry){next=carry;}
  else{
    var raw=lsGet(DATA_PREFIX+email);
    if(raw){try{var p=JSON.parse(raw);for(var k in p)next[k]=p[k];}catch(e){}}
  }
  S=next;normalizeState();
}

function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function list(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];}

function parse(text){
  var seen={},matched=[],unmapped=[];
  text.split(/[\n,;]+/).forEach(function(tok){
    var t=tok.replace(/^[\s\d.\-*•)]+/,'').trim();
    if(t.length<2)return;
    var low=t.toLowerCase(),hit=null;
    for(var i=0;i<ORDER.length;i++){if(SUBJ[ORDER[i]].re.test(low)){hit=ORDER[i];break;}}
    if(!hit){unmapped.push(t);return;}
    if(seen[hit])return;
    seen[hit]=1;matched.push({id:hit,raw:t,s:SUBJ[hit]});
  });
  return {matched:matched,unmapped:unmapped};
}



/* ================= UI ================= */
if(!S.tab)S.tab='overview';
if(!S.filter)S.filter='all';
var TABS=[['overview','Overview'],['subjects','Subjects'],['skills','Bridge skills'],['project','Project'],['story','Story']];
var HRS=[3,4,5];
var FOCUS=null,COPYFAIL='';
function hashTab(){var h='';try{h=(location.hash||'').replace('#','');}catch(e){}for(var i=0;i<TABS.length;i++){if(TABS[i][0]===h)return h;}return null;}
var ht=hashTab();if(ht)S.tab=ht;

function storyLabel(){return S.prog==='other'?'Custom semester':progLabel()+' · Semester '+S.sem;}
function level(p){return p>=80?'Portfolio-ready':p>=50?'Shipper':p>=25?'Builder':'Starter';}
function levelNext(p){return p>=80?'You have a full story to show recruiters.':p>=50?(80-p)+'% to Portfolio-ready':p>=25?(50-p)+'% to Shipper':(25-p)+'% to Builder';}

function ctx(){
  var res=parse(S.text),M=res.matched,role=S.role,gaps=GAPS[role],plan=PLAN[role];
  var inSyl={};M.forEach(function(m){inSyl[m.id]=1;});
  var doneGaps=0;gaps.forEach(function(g,i){if(S.gaps[role+':'+i])doneGaps++;});
  var total=0,doneT=0;
  plan.weeks.forEach(function(w,wi){w.tasks.forEach(function(t,ti){total++;if(S.tasks[role+':'+wi+':'+ti])doneT++;});});
  var pct=Math.round((doneGaps+doneT)/(gaps.length+total)*100);
  return {res:res,M:M,role:role,R:ROLES[role],gaps:gaps,plan:plan,inSyl:inSyl,doneGaps:doneGaps,total:total,doneT:doneT,pct:pct,stage:STAGES[S.stage-1]};
}


/* ---------- Future-ready features: exam pacing, streak, badges, role match, roadmap, backup ---------- */
function pad2(n){return (n<10?'0':'')+n;}
function dayKey(d){d=d||new Date();return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());}
function dayNum(k){var p=k.split('-');return Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5);}
function touch(){var k=dayKey();if(S.days.indexOf(k)<0){S.days.push(k);if(S.days.length>400)S.days=S.days.slice(-400);}}
function streakInfo(){
  var set={};S.days.forEach(function(k){set[dayNum(k)]=1;});
  var today=dayNum(dayKey()),n=set[today]?today:today-1,cur=0;
  while(set[n]){cur++;n--;}
  var nums=Object.keys(set).map(Number).sort(function(a,b){return a-b;}),best=0,run=0,prev=null;
  nums.forEach(function(x){run=(prev!==null&&x===prev+1)?run+1:1;if(run>best)best=run;prev=x;});
  return {cur:cur,best:best,today:!!set[today]};
}
function examInfo(){
  if(!S.exam)return null;
  var n=dayNum(S.exam)-dayNum(dayKey());
  if(n<0)return {n:n,mode:'past'};
  return {n:n,mode:n>21?'normal':(n>7?'light':'week')};
}
function paceHours(){
  var e=examInfo(),h=HRS[S.stage-1];
  if(e&&e.mode==='light')return Math.max(1,Math.round(h/2));
  if(e&&e.mode==='week')return 0;
  return h;
}
function examBanner(){
  var e=examInfo();if(!e||e.mode==='past'||e.mode==='normal'){
    if(e&&e.mode==='normal')return '<p class="note exam-line">Next exam in '+e.n+' days. Full pace until three weeks before.</p>';
    return '';}
  var when=e.n===0?'today':(e.n===1?'tomorrow':'in '+e.n+' days');
  if(e.mode==='week')return '<section class="exam wk" role="status"><span class="mono">Exam week</span><h3>Exam '+when+'. Pause the project.</h3><p>Revise first. Only do a ten-minute task if it helps you relax. Your progress and streak are safe.</p></section>';
  return '<section class="exam lt" role="status"><span class="mono">Exam mode</span><h3>Exam '+when+'. Light pace: about '+paceHours()+' hr a week.</h3><p>Pick only the smallest task from your next move. Full pace returns after the exam.</p></section>';
}
function badgeList(c){
  var best=streakInfo().best,allG=Object.keys(S.gaps).length,allT=Object.keys(S.tasks).length;
  var wk1=c.plan.weeks[0].tasks.every(function(t,i){return S.tasks[c.role+':0:'+i];});
  return [
    {n:'First step',d:'Finish one skill or task',on:allG+allT>=1},
    {n:'Bridge builder',d:'Learn 3 bridge skills',on:allG>=3},
    {n:'All bridges',d:'Learn every bridge skill for this role',on:c.doneGaps===c.gaps.length},
    {n:'Week 1 done',d:'Finish week 1 of the capstone',on:wk1},
    {n:'Capstone shipped',d:'Finish all 4 weeks',on:c.doneT===c.total},
    {n:'Story keeper',d:'Save a semester to your story',on:S.story.length>=1},
    {n:'7-day streak',d:'Be active 7 days in a row',on:best>=7}
  ];
}
function streakCard(c){
  var st=streakInfo(),b=badgeList(c),got=b.filter(function(x){return x.on;}).length;
  var msg=st.cur===0?'Do one small thing today to start a streak.':(st.today?'Done for today. Come back tomorrow.':'Do one thing today to keep it going.');
  return '<section class="card streak" aria-labelledby="h-streak"><div class="card-h"><div><h2 id="h-streak">Streak and badges</h2><p>'+msg+'</p></div>'+
    '<div class="flame" aria-label="'+st.cur+' day streak"><b>'+st.cur+'</b><span>day'+(st.cur===1?'':'s')+'</span></div></div>'+
    '<p class="note">Best streak '+st.best+' · badges '+got+' of '+b.length+(AUTH.user?'':' · guest progress is not kept after you leave')+'</p>'+
    '<ul class="badges">'+b.map(function(x){return '<li class="bdg'+(x.on?' on':'')+'"><b>'+esc(x.n)+'</b><span>'+esc(x.d)+'</span><i class="sr">'+(x.on?'Earned':'Locked')+'</i></li>';}).join('')+'</ul></section>';
}
function roleMatches(c){
  var out=[];
  Object.keys(ROLES).forEach(function(id){
    var gs=GAPS[id];if(!gs)return;
    var hit=0,subj={};
    gs.forEach(function(g){var h=false;g.from.forEach(function(f){if(c.inSyl[f]){h=true;subj[f]=1;}});if(h)hit++;});
    out.push({id:id,name:ROLES[id].name,pct:Math.round(hit/gs.length*100),subj:Object.keys(subj).length,hit:hit,total:gs.length});
  });
  out.sort(function(a,b){return b.pct-a.pct||b.subj-a.subj;});
  return out;
}
function matchCard(c){
  var all=roleMatches(c),top=all.slice(0,3);
  if(!all.length)return '';
  var rows=top.map(function(r){
    var cur=r.id===c.role;
    return '<li class="rm"><div><b>'+esc(r.name)+'</b><span class="note">'+r.hit+' of '+r.total+' bridge skills build on your subjects</span></div>'+
      '<div class="bar"><span style="width:'+r.pct+'%"></span></div><span class="mono">'+r.pct+'%</span>'+
      (cur?'<span class="pill now">Current</span>':'<button type="button" class="btn ghost" id="rm-'+r.id+'" data-role="'+r.id+'">Switch</button>')+'</li>';
  }).join('');
  return '<section class="card" aria-labelledby="h-match"><div class="card-h"><div><h2 id="h-match">Roles your subjects fit best</h2><p>Based on how many of each role\'s bridge skills your current subjects already support.</p></div></div><ul class="rms">'+rows+'</ul></section>';
}
function roadmapCard(){
  if(S.prog==='other')return '';
  var info=S.prog==='bca'?BCA_P:BTECH,cur=+S.sem,rows='';
  for(var s=cur;s<=Math.min(cur+2,info.max);s++){
    var r=(S.prog==='bca'&&ROADMAP_BCA[s])||ROADMAP[s];if(!r)continue;
    rows+='<li class="rd'+(s===cur?' now':'')+'"><span class="mono">Semester '+s+(s===cur?' · now':'')+'</span>'+
      '<p><b>Focus</b> '+esc(r.f)+'</p><p><b>Build</b> '+esc(r.b)+'</p><p><b>Apply</b> '+esc(r.a)+'</p></li>';
  }
  if(!rows)return '';
  return '<section class="card" aria-labelledby="h-road"><div class="card-h"><div><h2 id="h-road">Your next semesters</h2><p>A simple internship and portfolio path. Adjust it to your college calendar.</p></div></div><ol class="rds">'+rows+'</ol></section>';
}
function learnLinks(g){
  var q=encodeURIComponent(g.n);
  return '<div class="sk-links"><a href="https://www.youtube.com/results?search_query='+q+'+tutorial+for+beginners" target="_blank" rel="noopener noreferrer">Video tutorials</a>'+
    '<a href="https://www.google.com/search?q='+q+'+free+course" target="_blank" rel="noopener noreferrer">Free courses</a></div>';
}
/* ---- backup and restore ---- */
function exportData(){
  return JSON.stringify({app:'SHIVA',v:1,exported:new Date().toISOString(),data:S},null,2);
}
function sanitizeImport(raw){
  var p;try{p=JSON.parse(raw);}catch(e){return {err:'That is not valid JSON.'};}
  if(!p||p.app!=='SHIVA'||typeof p.data!=='object'||!p.data)return {err:'This is not a SHIVA backup file.'};
  var d=p.data,n=blankState(),KEY=/^[a-z]+:\d+(:\d+)?$/;
  if(d.prog==='btech'||d.prog==='bca'||d.prog==='other')n.prog=d.prog;
  if(typeof d.branch==='string'&&d.branch.length<20)n.branch=d.branch;
  if(d.sem!=null)n.sem=String(d.sem).slice(0,2);
  if(typeof d.text==='string')n.text=d.text.slice(0,6000);
  if(typeof d.role==='string'&&ROLES[d.role])n.role=d.role;
  if(d.stage>=1&&d.stage<=3)n.stage=+d.stage|0;
  ['gaps','tasks'].forEach(function(k){var o=d[k];if(o&&typeof o==='object'){var c=0;Object.keys(o).forEach(function(x){if(c<500&&KEY.test(x)&&o[x]){n[k][x]=1;c++;}});}});
  if(d.status&&typeof d.status==='object'){Object.keys(d.status).forEach(function(x){if(SUBJ[x]&&d.status[x]==='mastered')n.status[x]='mastered';});}
  if(Array.isArray(d.story)){n.story=d.story.slice(0,60).map(function(e){
    if(!e||typeof e!=='object')return null;
    return {label:String(e.label||'').slice(0,120),role:String(e.role||'').slice(0,60),
      subjects:Array.isArray(e.subjects)?e.subjects.slice(0,40).map(function(x){return String(x).slice(0,60);}):[],
      resume:String(e.resume||'').slice(0,800)};}).filter(Boolean);}
  if(/^\d{4}-\d{2}-\d{2}$/.test(d.exam||''))n.exam=d.exam;
  if(Array.isArray(d.days))n.days=d.days.filter(function(x){return typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);}).slice(-400);
  return {state:n};
}
var BACKUP_MSG='',BACKUP_OPEN=false;
function applyImport(raw){
  var r=sanitizeImport(raw);
  if(r.err){BACKUP_MSG=r.err;return false;}
  var keepTab=S.tab;S=r.state;S.tab=keepTab;normalizeState();save();
  BACKUP_MSG='Backup restored.';
  if(typeof setupControls==='function')setupControls();
  return true;
}
function backupCard(){
  return '<section class="card" aria-labelledby="h-bk"><div class="card-h"><div><h2 id="h-bk">Backup and restore</h2><p>Save your progress as a file, or restore it on another device or browser. Works for guests too.</p></div></div>'+
    '<div class="btns"><button type="button" class="btn ghost" id="bk-export" data-bk="export">Copy backup</button>'+
    '<button type="button" class="btn ghost" id="bk-dl" data-bk="download">Download backup file</button>'+
    '<label class="btn ghost filebtn" for="bk-file">Restore from file<input type="file" id="bk-file" class="sr" accept=".json,application/json"></label></div>'+
    '<label class="lbl" for="bk-paste">Or paste a backup here</label><textarea id="bk-paste" rows="3" spellcheck="false" placeholder="Paste backup text"></textarea>'+
    '<div class="btns"><button type="button" class="btn ghost" id="bk-import" data-bk="import">Restore from pasted text</button></div>'+
    '<p class="note" id="bk-msg" role="status" aria-live="polite">'+esc(BACKUP_MSG)+'</p></section>';
}

function nextAction(c){
  var role=c.role;
  function gapNow(){for(var i=0;i<c.gaps.length;i++){var g=c.gaps[i];if(!S.gaps[role+':'+i]&&g.lvl<=S.stage)return {kind:'gap',key:role+':'+i,title:'Learn '+g.n,why:g.why,label:'Mark learned',tab:'skills',tabName:'Bridge skills'};}return null;}
  function gapAny(){for(var i=0;i<c.gaps.length;i++){var g=c.gaps[i];if(!S.gaps[role+':'+i])return {kind:'gap',key:role+':'+i,title:'Learn '+g.n,why:g.why,label:'Mark learned',tab:'skills',tabName:'Bridge skills'};}return null;}
  function task(){for(var w=0;w<c.plan.weeks.length;w++){var wk=c.plan.weeks[w];for(var t=0;t<wk.tasks.length;t++){var k=role+':'+w+':'+t;if(!S.tasks[k])return {kind:'task',key:k,title:'Week '+(w+1)+': '+wk.tasks[t],why:wk.t+'. You will ship: '+wk.ship,label:'Mark done',tab:'project',tabName:'Project'};}}return null;}
  var order=S.stage===3?[task,gapNow,gapAny]:[gapNow,task,gapAny];
  for(var o=0;o<order.length;o++){var r=order[o]();if(r)return r;}
  return {kind:'story',title:'Save this semester to your story',why:'Every skill and task is done. Turn it into a resume line.',label:'Open story',tab:'story',tabName:'Story'};
}

function tile(label,num,cap,pct){
  return '<div class="tile"><span class="mono">'+label+'</span><div class="num">'+num+'</div><p class="cap">'+cap+'</p>'+(pct!=null?'<div class="bar"><span style="width:'+pct+'%"></span></div>':'')+'</div>';
}

function mapSvg(c){
  var M=c.M,G=c.gaps,rowH=44,n=Math.max(M.length,G.length),H=n*rowH+12,role=c.role;
  var offL=(n-M.length)*rowH/2,offR=(n-G.length)*rowH/2,yL={},yR=[];
  M.forEach(function(m,i){yL[m.id]=6+offL+i*rowH+rowH/2;});
  G.forEach(function(g,i){yR[i]=6+offR+i*rowH+rowH/2;});
  var fo=FOCUS,lines='',left='',right='';
  G.forEach(function(g,j){g.from.forEach(function(sid){
    if(yL[sid]===undefined)return;
    var on=!fo||(fo.t==='s'&&fo.id===sid)||(fo.t==='g'&&fo.id===String(j));
    lines+='<path class="ln'+(fo?(on?' on':' off'):'')+'" d="M190,'+yL[sid]+' C325,'+yL[sid]+' 325,'+yR[j]+' 460,'+yR[j]+'"/>';
  });});
  M.forEach(function(m){
    var y=yL[m.id],mas=S.status[m.id]==='mastered',sel=fo&&fo.t==='s'&&fo.id===m.id;
    left+='<g class="nd'+(sel?' sel':'')+'" tabindex="0" role="button" id="ns-'+m.id+'" data-focus="s:'+m.id+'" aria-label="'+esc(m.s.name)+', '+(mas?'comfortable':'active')+'. Show connected skills">'+
      '<rect x="0" y="'+(y-17)+'" width="190" height="34" rx="10"/><circle class="dot '+(mas?'m':'a')+'" cx="17" cy="'+y+'" r="5"/>'+
      '<text class="nd-t" x="32" y="'+(y+4.5)+'">'+esc(m.s.short)+'</text></g>';
  });
  G.forEach(function(g,j){
    var y=yR[j],done=!!S.gaps[role+':'+j],now=g.lvl<=S.stage,sel=fo&&fo.t==='g'&&fo.id===String(j);
    right+='<g class="nd '+(done?'done':'todo')+(sel?' sel':'')+'" tabindex="0" role="button" id="ng-'+j+'" data-focus="g:'+j+'" aria-label="'+esc(g.n)+', '+(done?'learned':'not learned yet')+'. Show connected subjects">'+
      '<rect x="460" y="'+(y-17)+'" width="300" height="34" rx="10"/><circle class="dot '+(done?'m':(now?'n':'l'))+'" cx="477" cy="'+y+'" r="5"/>'+
      '<text class="nd-t" x="492" y="'+(y+4.5)+'">'+esc(g.n.length>38?g.n.slice(0,37)+'…':g.n)+'</text></g>';
  });
  return '<svg viewBox="0 0 760 '+H+'" role="group" aria-label="Map linking your subjects to the bridge skills they feed">'+lines+left+right+'</svg>';
}

function overviewView(c){
  var na=nextAction(c),C=2*Math.PI*56,off=C*(1-c.pct/100);
  var hero='<section class="hero" aria-label="Progress">'+
    '<svg class="deco" viewBox="0 0 800 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5CE1FF" stop-opacity="0"/><stop offset="1" stop-color="#5CE1FF" stop-opacity=".28"/></linearGradient><linearGradient id="rg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5CE1FF"/><stop offset=".5" stop-color="#9B7BFF"/><stop offset="1" stop-color="#FF6AA9"/></linearGradient></defs><rect y="196" width="800" height="104" fill="url(#fl)"/><g fill="#fff" opacity=".7"><circle cx="560" cy="36" r="1.3"/><circle cx="610" cy="90" r="1"/><circle cx="650" cy="28" r="1.2"/><circle cx="505" cy="72" r="1"/><circle cx="470" cy="30" r="1.1"/></g><path d="M0 300V232L70 182L118 212L205 128L268 196L352 146L430 218L520 150L610 208L700 122L800 190V300Z" fill="#07061C" fill-opacity=".5" stroke="url(#rg)" stroke-opacity=".5" stroke-width="1.5"/><path d="M185 158L205 128L225 160M334 168L352 146L368 170M504 172L520 150L536 174M680 152L700 122L718 156" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/><path d="M0 300V262L90 226L160 254L260 206L340 250L440 214L540 252L650 212L740 244L800 226V300Z" fill="rgba(255,106,169,.05)" stroke="#FF6AA9" stroke-opacity=".5" stroke-width="1.2"/><g fill="none" stroke="#5CE1FF" stroke-opacity=".42" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M740 252V96M708 78V128C708 146 722 156 740 156C758 156 772 146 772 128V78"/><path d="M740 58L731 82H749ZM708 62L700 84H716ZM772 62L764 84H780Z"/></g></svg>'+
    '<svg class="moon" viewBox="0 0 48 48" aria-hidden="true"><defs><mask id="cres"><rect width="48" height="48" fill="#fff"/><circle cx="31" cy="17" r="14" fill="#000"/></mask></defs><circle cx="22" cy="26" r="17" fill="#F4F1E6" mask="url(#cres)"/></svg>'+'<div class="ring" style="position:relative" role="img" aria-label="'+c.pct+' percent complete"><svg viewBox="0 0 150 150"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5CE1FF"/><stop offset=".5" stop-color="#9B7BFF"/><stop offset="1" stop-color="#FFD36B"/></linearGradient></defs><g class="spin"><circle cx="75" cy="75" r="72" fill="none" stroke="rgba(92,225,255,.55)" stroke-width="1" stroke-dasharray="2 5"/><circle cx="75" cy="75" r="68" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="1"/></g><g class="spin2" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1"><rect x="52" y="52" width="46" height="46"/><rect x="52" y="52" width="46" height="46" transform="rotate(45 75 75)"/><circle cx="75" cy="75" r="31"/></g><circle class="rt" cx="75" cy="75" r="56"/><circle class="rp" cx="75" cy="75" r="56" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 75 75)"/></svg>'+
    '<div class="rc"><b>'+c.pct+'%</b><span>'+level(c.pct)+'</span></div></div>'+
    '<div class="hero-body"><span class="mono">Next best move</span><h2 class="hero-title">'+esc(na.title)+'</h2><p class="hero-why">'+esc(na.why)+'</p>'+
    '<div class="btns">'+(na.kind==='story'?'':'<button type="button" class="btn sun" id="next-btn" data-next="'+na.kind+'" data-key="'+na.key+'">'+na.label+'</button>')+
    '<button type="button" class="btn line" id="next-go" data-go="'+na.tab+'">Open '+na.tabName+'</button></div>'+
    '<p class="hero-foot">'+levelNext(c.pct)+'</p></div></section>';

  var tiles='<div class="tiles">'+
    tile('Subjects mapped',c.M.length,'to '+esc(c.R.name)+' work')+
    tile('Bridge skills',c.doneGaps+' / '+c.gaps.length,'learned so far',Math.round(c.doneGaps/c.gaps.length*100))+
    tile('Project tasks',c.doneT+' / '+c.total,'done in the 4-week plan',Math.round(c.doneT/c.total*100))+
    tile('Pace',paceHours()?paceHours()+' hrs':'Pause',paceHours()?'a week, beside exams':'exam week: revise first')+'</div>';

  var uncovered=c.gaps.filter(function(g){return !g.from.some(function(f){return c.inSyl[f];});}).length;
  var map='<section class="card" aria-labelledby="h-map"><div class="card-h"><div><h2 id="h-map">How your classes connect to '+esc(c.R.name)+'</h2>'+
    '<p>Tap a subject or a skill to see what links to it. Skills with no line are not covered by anything you study this term.</p></div>'+
    '<div class="legend"><span><i style="background:var(--brand)"></i>Active subject</span><span><i style="background:var(--mint)"></i>Comfortable or learned</span><span><i style="background:var(--sun)"></i>Start now</span></div></div>'+
    '<div class="mapscroll">'+mapSvg(c)+'</div>'+
    '<p class="note">'+(uncovered?uncovered+' of '+c.gaps.length+' bridge skills are not taught by your current subjects. That is the gap this plan fills.':'Your current subjects touch every bridge skill for this role.')+'</p></section>';

  var wk='<section class="mini"><span class="mono">This weekend</span><h3>'+esc(c.plan.weekend.title)+'</h3><p>'+esc(c.plan.weekend.brief)+'</p>'+
    '<button type="button" class="btn" id="see-plan" data-go="project">See the 4-week plan</button></section>';
  return examBanner()+hero+tiles+streakCard(c)+matchCard(c)+map+roadmapCard()+wk;
}

function subjectsView(c){
  var M=c.M,gaps=c.gaps,plan=c.plan,role=c.role;
  var mast=M.filter(function(m){return S.status[m.id]==='mastered';});
  var act=M.filter(function(m){return S.status[m.id]!=='mastered';});
  var pend=[];gaps.forEach(function(g,i){if(!S.gaps[role+':'+i])pend.push(g.n);});
  function col(cls,title,items,empty){
    return '<div class="bcol '+cls+'"><h3>'+title+'<span class="mono muted">'+items.length+'</span></h3><ul>'+
      (items.length?items.map(function(x){return '<li>'+esc(x)+'</li>';}).join(''):'<li class="none">'+empty+'</li>')+'</ul></div>';
  }
  var up=pend.slice(0,5);if(pend.length>5)up.push('+ '+(pend.length-5)+' more');
  var board='<div class="board">'+col('m','Mastered',mast.map(function(m){return m.s.short;}),'Mark a subject Comfortable on its card.')+
    col('','Active focus',act.map(function(m){return m.s.short;}),'Everything is marked Comfortable.')+
    col('b','Upcoming bridge skills',up,'All bridge skills learned.')+'</div>';

  var scores=M.map(function(m){
    var f=0,w=0;gaps.forEach(function(g){if(g.from.indexOf(m.id)>-1)f++;});plan.weeks.forEach(function(wk){if(wk.from.indexOf(m.id)>-1)w++;});
    return {m:m,f:f,w:w,sc:f+w};
  }).sort(function(a,b){return b.sc-a.sc;});
  var max=Math.max(1,scores[0].sc);
  var bars=scores.map(function(x){
    return '<div class="pw"><span>'+esc(x.m.s.short)+'</span><div class="bar"><span style="width:'+Math.round(x.sc/max*100)+'%"></span></div><span class="mono">'+x.f+' skills · '+x.w+' weeks</span></div>';
  }).join('');

  var cards=M.map(function(m){
    var s=m.s,st=S.status[m.id]==='mastered'?'mastered':'active';
    var feeds=[],wks=[];
    gaps.forEach(function(g){if(g.from.indexOf(m.id)>-1)feeds.push(g.n);});
    plan.weeks.forEach(function(w,wi){if(w.from.indexOf(m.id)>-1)wks.push('Week '+(wi+1));});
    var showName=m.raw.toLowerCase()!==s.name.toLowerCase();
    return '<article class="sc"><div><h3>'+esc(m.raw)+'</h3><p class="cls">'+(showName?'Mapped to '+esc(s.name)+'. ':'')+'In class: '+esc(s.topics)+'</p></div>'+
      '<div class="seg" role="group" aria-label="Status of '+esc(s.short)+'">'+
      '<button type="button" id="st-'+m.id+'-active" data-sid="'+m.id+'" data-status="active" aria-pressed="'+(st==='active')+'">Active</button>'+
      '<button type="button" id="st-'+m.id+'-mastered" data-sid="'+m.id+'" data-status="mastered" aria-pressed="'+(st==='mastered')+'">Comfortable</button></div>'+
      '<div class="field"><span class="mono">In '+esc(c.R.short)+' work</span>'+esc(s.uses[role]||s.gen||'Foundation subject for this role.')+'</div>'+
      (feeds.length?'<div class="tags">'+feeds.map(function(f){return '<span class="tag g">'+esc(f)+'</span>';}).join('')+'</div>':'')+
      (wks.length?'<div class="tags">'+wks.map(function(f){return '<span class="tag p">'+f+'</span>';}).join('')+'</div>':'')+'</article>';
  }).join('');

  return '<section aria-label="Status board">'+board+'</section>'+
    '<section class="card"><div class="card-h"><div><h2>Which subjects matter most</h2><p>Counts how many bridge skills and project weeks each of your subjects feeds for '+esc(c.R.name)+'.</p></div></div>'+bars+'</section>'+
    '<section><div class="card-h" style="margin-bottom:12px"><div><h2>What each subject is used for</h2><p>Orange tags are skills the subject feeds. Blue tags are the project weeks that use it.</p></div></div><div class="cards">'+cards+'</div></section>';
}

function skillsView(c){
  var role=c.role,items=c.gaps.map(function(g,i){return {g:g,i:i,done:!!S.gaps[role+':'+i],now:g.lvl<=S.stage};});
  var cnt={all:items.length,now:items.filter(function(x){return x.now&&!x.done;}).length,later:items.filter(function(x){return !x.now&&!x.done;}).length,done:items.filter(function(x){return x.done;}).length};
  var F=[['all','All'],['now','Start now'],['later','Later'],['done','Done']];
  var fl='<div class="filters" role="group" aria-label="Filter skills">'+F.map(function(f){
    return '<button type="button" class="fl" id="fl-'+f[0]+'" data-filter="'+f[0]+'" aria-pressed="'+(S.filter===f[0])+'">'+f[1]+' ('+cnt[f[0]]+')</button>';}).join('')+'</div>';
  var shown=items.filter(function(x){
    return S.filter==='all'||(S.filter==='done'&&x.done)||(S.filter==='now'&&x.now&&!x.done)||(S.filter==='later'&&!x.now&&!x.done);});
  var rows=shown.map(function(x){
    var g=x.g,id='g-'+role+'-'+x.i;
    var feeds=g.from.filter(function(f){return c.inSyl[f];}).map(function(f){return SUBJ[f].short;});
    var cls=x.done?'is-done':(x.now?'':'later');
    return '<li class="sk '+cls+'"><input type="checkbox" id="'+id+'" data-kind="gap" data-key="'+role+':'+x.i+'"'+(x.done?' checked':'')+'>'+
      '<label for="'+id+'"><span class="sk-top"><span>'+esc(g.n)+'</span><span class="pill '+(x.done?'done':(x.now?'now':'later'))+'">'+(x.done?'Learned':(x.now?'Start now':'Later'))+'</span></span>'+
      '<span class="sk-why">'+esc(g.why)+'</span>'+
      (feeds.length?'<span class="sk-from">Builds on '+esc(feeds.join(', '))+'</span>':'<span class="sk-from warn">Not covered by your current subjects</span>')+'</label>'+learnLinks(g)+'</li>';
  }).join('');
  return '<section class="card"><div class="card-h"><div><h2>Missing bridge skills</h2><p>Not in a typical first- or second-year syllabus, but expected in '+esc(c.R.name)+' internships. Tick a skill when you can use it without a tutorial.</p></div></div>'+fl+
    (rows?'<ul class="sks">'+rows+'</ul>':'<p class="note">Nothing here yet. Try another filter.</p>')+'</section>';
}

function planText(c){
  var t='# '+c.plan.capstone+' ('+c.R.name+')\nWeekend: '+c.plan.weekend.title+' - '+c.plan.weekend.brief+'\n';
  c.plan.weeks.forEach(function(w,wi){t+='\nWeek '+(wi+1)+' - '+w.t+'\n';w.tasks.forEach(function(x,ti){t+=(S.tasks[c.role+':'+wi+':'+ti]?'[x] ':'[ ] ')+x+'\n';});t+='Ship: '+w.ship+'\n';});
  return t;
}

function projectView(c){
  var role=c.role,pct=Math.round(c.doneT/c.total*100);
  var weeks=c.plan.weeks.map(function(w,wi){
    var tasks=w.tasks.map(function(t,ti){
      var key=role+':'+wi+':'+ti,d=!!S.tasks[key],id='t-'+role+'-'+wi+'-'+ti;
      return '<li class="task'+(d?' is-done':'')+'"><input type="checkbox" id="'+id+'" data-kind="task" data-key="'+key+'"'+(d?' checked':'')+'><label for="'+id+'">'+esc(t)+'</label></li>';
    }).join('');
    var tags=w.from.map(function(f){return '<span class="tag'+(c.inSyl[f]?' p':' dim')+'">'+esc(SUBJ[f].short)+(c.inSyl[f]?'':' (not this term)')+'</span>';}).join('');
    return '<article class="week"><div><div class="wn">'+(wi+1)+'</div><span class="mono muted">Week</span><h3>'+esc(w.t)+'</h3></div><ul class="tasks">'+tasks+'</ul><div class="tags">'+tags+'</div><p class="ship"><b>You ship:</b> '+esc(w.ship)+'</p></article>';
  }).join('');
  var win=pct===100?'<div class="win"><div><h3>Capstone complete</h3><p class="note">You finished "'+esc(c.plan.capstone)+'". Save it so it becomes a resume line.</p></div><button type="button" class="btn" id="win-go" data-go="story">Open story</button></div>':'';
  return '<section class="mini"><span class="mono">This weekend</span><h3>'+esc(c.plan.weekend.title)+'</h3><p>'+esc(c.plan.weekend.brief)+'</p></section>'+
    '<section class="card"><div class="card-h"><div><h2>'+esc(c.plan.capstone)+'</h2><p>Four weeks, three tasks each. Small enough to fit around exams, specific enough to put on a resume.</p></div>'+
    '<button type="button" class="btn ghost" id="copy-plan" data-copyplan="1">Copy as checklist</button></div>'+
    '<div class="progress"><span>'+c.doneT+' of '+c.total+' tasks</span><div class="bar" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="Project progress"><span style="width:'+pct+'%"></span></div><span>'+pct+'%</span></div>'+
    (COPYFAIL?'<textarea class="copybox" id="copybox" readonly rows="10">'+esc(COPYFAIL)+'</textarea>':'')+'</section>'+win+'<div class="weeks">'+weeks+'</div>';
}

function storyView(c){
  var entries=S.story.map(function(e,i){
    return '<article class="entry"><div><h3>'+esc(e.label)+'</h3><p class="note">'+esc(e.role)+'</p></div>'+
      '<div class="tags">'+e.subjects.map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join('')+'</div>'+
      '<q id="resume-'+i+'">'+esc(e.resume)+'</q>'+
      '<div class="btns"><button type="button" class="btn ghost" id="copy-'+i+'" data-copy="'+i+'">Copy resume line</button><button type="button" class="btn ghost" id="del-'+i+'" data-del="'+i+'">Remove</button></div></article>';
  }).join('');
  return '<section class="card"><div class="card-h"><div><h2>Semester story</h2><p>Save each semester as it ends. Next term, change the semester on the left and save again. Your saved lines become the projects section of your resume.</p></div>'+
    '<button type="button" class="btn" id="save-story" data-save="1">Save '+esc(storyLabel())+'</button></div></section>'+
    (entries||'<div class="empty">Nothing saved yet. Tick off some skills and tasks, then save this semester.</div>')+backupCard()+
    (COPYFAIL?'<textarea class="copybox" id="copybox" readonly rows="4">'+esc(COPYFAIL)+'</textarea>':'');
}

function render(){
  var c=ctx();
  document.getElementById('pace').textContent=c.stage.pace+(examInfo()&&examInfo().mode!=='normal'&&examInfo().mode!=='past'?' Pace is reduced for your exam.':'');
  var ex=document.getElementById('exam');if(ex&&ex.value!==S.exam)ex.value=S.exam;
  var eh=document.getElementById('exam-hint');if(eh){var ei=examInfo();eh.textContent=!ei?'Optional. Adds exam-aware pacing.':(ei.mode==='past'?'That date has passed. Clear it or pick the next one.':ei.n+' day'+(ei.n===1?'':'s')+' to go.');}
  document.getElementById('sum').textContent=(S.prog==='other'?'Custom':progLabel()+' · Sem '+S.sem)+' · '+c.R.name;
  var hint=c.M.length+(c.M.length===1?' subject':' subjects')+' mapped.';
  if(c.res.unmapped.length)hint+=' Not recognised: '+c.res.unmapped.join('; ')+'. Try the standard name, for example "Data Structures".';
  document.getElementById('parsed').textContent=hint;
  var out=document.getElementById('out');
  if(!c.M.length){out.innerHTML='<div class="empty">Add at least one subject on the left, for example "Data Structures" or "Linear Algebra", to see your roadmap.</div>';return;}
  var pend=c.gaps.length-c.doneGaps;
  var badge={skills:pend?pend:'',project:c.total?Math.round(c.doneT/c.total*100)+'%':'',story:S.story.length||''};
  var tabs='<div class="tabs" role="tablist" aria-label="Sections">'+TABS.map(function(t){
    var b=badge[t[0]];
    return '<button type="button" role="tab" class="tab" id="tab-'+t[0]+'" data-tab="'+t[0]+'" aria-selected="'+(S.tab===t[0])+'" aria-controls="panel">'+t[1]+(b!==''&&b!==undefined?'<span class="bd">'+b+'</span>':'')+'</button>';}).join('')+'</div>';
  var views={overview:overviewView,subjects:subjectsView,skills:skillsView,project:projectView,story:storyView};
  var v=views[S.tab]||overviewView;
  out.innerHTML=guestBanner()+tabs+'<div id="panel" role="tabpanel" aria-labelledby="tab-'+S.tab+'">'+v(c)+'</div>';
  var cb=document.getElementById('copybox');if(cb){cb.focus();cb.select();}
}
function rerender(id){render();if(id){var el=document.getElementById(id);if(el)el.focus();}}
function goTab(t,focusId){S.tab=t;COPYFAIL='';save();try{location.hash=t;}catch(e){}rerender(focusId||('tab-'+t));}

function saveStory(){
  var M=parse(S.text).matched;if(!M.length)return;
  var role=S.role,R=ROLES[role],plan=PLAN[role],gaps=GAPS[role],n=0;
  gaps.forEach(function(g,i){if(S.gaps[role+':'+i])n++;});
  var label=storyLabel();
  var names=M.slice(0,3).map(function(m){return m.s.name;});
  var entry={label:label,role:R.name,subjects:M.map(function(m){return m.s.short;}),
    resume:'Built "'+plan.weekend.title+'" and "'+plan.capstone+'" for '+R.name+', applying '+list(names)+'. Bridge skills completed: '+n+' of '+gaps.length+'.'};
  var rep=-1;S.story.forEach(function(e,i){if(e.label===label&&e.role===R.name)rep=i;});
  if(rep>-1)S.story[rep]=entry;else S.story.push(entry);
  save();
}
function copyText(text,btn){
  var fail=function(){COPYFAIL=text;render();};
  try{navigator.clipboard.writeText(text).then(function(){var o=btn.textContent;btn.textContent='Copied';setTimeout(function(){btn.textContent=o;},1500);},fail);}catch(e){fail();}
}
function toggleFocus(f){
  var p=f.dataset.focus.split(':'),t=p[0],id=p[1];
  FOCUS=(FOCUS&&FOCUS.t===t&&FOCUS.id===id)?null:{t:t,id:id};
  rerender(f.id);
}

var out=document.getElementById('out');
out.addEventListener('change',function(e){
  var t=e.target;if(!t||!t.dataset)return;
  if(t.dataset.kind==='gap'){if(t.checked){S.gaps[t.dataset.key]=1;touch();}else delete S.gaps[t.dataset.key];save();rerender(t.id);}
  else if(t.dataset.kind==='task'){if(t.checked){S.tasks[t.dataset.key]=1;touch();}else delete S.tasks[t.dataset.key];save();rerender(t.id);}
});
out.addEventListener('click',function(e){
  var f=e.target.closest('[data-focus]');if(f){toggleFocus(f);return;}
  var b=e.target.closest('button');if(!b)return;
  var d=b.dataset;
  if(d.auth){showAuth(d.auth);return;}
  if(d.tab){goTab(d.tab);return;}
  if(d.go){goTab(d.go);return;}
  if(d.next){if(d.next==='gap')S.gaps[d.key]=1;else S.tasks[d.key]=1;touch();save();rerender('next-btn');return;}
  if(d.sid){S.status[d.sid]=d.status;save();rerender(b.id);return;}
  if(d.filter){S.filter=d.filter;save();rerender(b.id);return;}
  if(d.role){S.role=d.role;FOCUS=null;save();if(typeof drawRoles==='function')drawRoles();rerender('tab-overview');return;}
  if(d.bk){bkAction(d.bk,b);return;}
  if(d.save){saveStory();touch();save();rerender('save-story');return;}
  if(d.del!==undefined){S.story.splice(+d.del,1);save();rerender('save-story');return;}
  if(d.copy!==undefined){copyText(document.getElementById('resume-'+d.copy).textContent,b);return;}
  if(d.copyplan){copyText(planText(ctx()),b);return;}
});
out.addEventListener('keydown',function(e){
  var f=e.target.closest&&e.target.closest('[data-focus]');
  if(f&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggleFocus(f);return;}
  var tb=e.target.closest&&e.target.closest('.tab');
  if(tb&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
    var i=0;TABS.forEach(function(t,k){if(t[0]===tb.dataset.tab)i=k;});
    i=(i+(e.key==='ArrowRight'?1:TABS.length-1))%TABS.length;
    e.preventDefault();goTab(TABS[i][0]);
  }
});
function bkAction(a,btn){
  if(a==='export'){var txt=exportData();var fail=function(){COPYFAIL=txt;render();};try{navigator.clipboard.writeText(txt).then(function(){BACKUP_MSG='Backup copied. Paste it into a text file or a note.';render();},fail);}catch(e){fail();}return;}
  if(a==='download'){
    try{var bl=new Blob([exportData()],{type:'application/json'}),u=URL.createObjectURL(bl),el=document.createElement('a');el.href=u;el.download='shiva-backup-'+dayKey()+'.json';document.body.appendChild(el);el.click();document.body.removeChild(el);setTimeout(function(){URL.revokeObjectURL(u);},1500);BACKUP_MSG='Download started. If nothing downloads here, use Copy backup instead.';}
    catch(e){BACKUP_MSG='Download is not available here. Use Copy backup instead.';}
    render();return;}
  if(a==='import'){var v=(document.getElementById('bk-paste')||{}).value||'';if(!v.trim()){BACKUP_MSG='Paste your backup text first.';render();return;}applyImport(v);render();}
}
out.addEventListener('change',function(e){
  if(e.target&&e.target.id==='bk-file'&&e.target.files&&e.target.files[0]){
    var f=e.target.files[0];
    if(f.size>600000){BACKUP_MSG='That file is too large to be a SHIVA backup.';render();return;}
    var rd=new FileReader();rd.onload=function(){applyImport(String(rd.result));render();};rd.onerror=function(){BACKUP_MSG='Could not read that file.';render();};rd.readAsText(f);
  }
});
window.addEventListener('hashchange',function(){var h=hashTab();if(h&&h!==S.tab){S.tab=h;save();render();}});

/* ---------- Setup controls (programme, branch, semester, role, stage) ---------- */
function progInfo(){return S.prog==='bca'?BCA_P:(S.prog==='btech'?BTECH:null);}
function progLabel(){return S.prog==='bca'?'BCA '+(BCA_P.branches[S.branch]||''):(S.prog==='btech'?'B.Tech '+(BTECH.branches[S.branch]||''):'Custom');}
function fillSelect(el,opts,val){
  el.innerHTML=opts.map(function(o){return '<option value="'+o[0]+'">'+esc(o[1])+'</option>';}).join('');
  el.value=val;
}
function suggestions(){return S.prog==='other'?[]:(SUGGEST[S.branch]||[]);}
function drawBranchSem(){
  var info=progInfo(),b=document.getElementById('branch'),sl=document.getElementById('sem');
  var bw=document.getElementById('branch-wrap'),sw=document.getElementById('sem-wrap');
  if(!info){bw.hidden=true;sw.hidden=true;return;}
  var bo=Object.keys(info.branches).map(function(k){return [k,info.branches[k]];});
  fillSelect(b,bo,S.branch);
  var so=[];for(var i=1;i<=info.max;i++)so.push([String(i),'Semester '+i+(S.prog==='bca'&&i>6?' (Hons)':'')]);
  fillSelect(sl,so,S.sem);
  document.getElementById('branch-lbl').textContent=S.prog==='bca'?'Specialisation':'Branch';
  var note=document.getElementById('sem-note');
  note.hidden=(S.prog!=='bca');
  note.textContent='Semesters 7 and 8 apply to the four-year BCA (Honours).';
  bw.hidden=false;
  sw.hidden=false;
}
function drawRoles(){
  var sug=suggestions(),r='';
  Object.keys(ROLES).forEach(function(k){
    r+='<label class="chip'+(sug.indexOf(k)>-1?' sug':'')+'"><input type="radio" name="role" value="'+k+'"'+(S.role===k?' checked':'')+'><span>'+ROLES[k].name+'</span></label>';
  });
  document.getElementById('roles').innerHTML=r;
  document.getElementById('role-hint').textContent=sug.length?'The gold dot marks roles that suit your branch.':'';
}
function drawStages(){
  var g='';
  STAGES.forEach(function(st){g+='<label class="chip"><input type="radio" name="stage" value="'+st.id+'"'+(S.stage===st.id?' checked':'')+'><span>'+st.name+'</span></label>';});
  document.getElementById('stages').innerHTML=g;
}
function applyPreset(){
  var p=presetFor(S.prog,S.branch,+S.sem);
  if(p){S.text=p;document.getElementById('syl').value=p;}
}
function suggestRole(){
  var sug=suggestions();
  if(sug.length&&sug.indexOf(S.role)<0)S.role=sug[0];
}
function setupControls(){
  document.getElementById('prog').value=S.prog;
  drawBranchSem();
  document.getElementById('syl').value=S.text;
  drawRoles();
  drawStages();
  document.getElementById('exam').value=S.exam||'';
  try{if(window.matchMedia('(max-width:920px)').matches)document.getElementById('setup').open=false;}catch(e){}
}

document.getElementById('prog').addEventListener('change',function(e){
  var v=e.target.value;
  S.prog=v;S.branch=v==='btech'?'cse':(v==='bca'?'bgen':'other');S.sem='1';FOCUS=null;
  drawBranchSem();applyPreset();suggestRole();drawRoles();save();render();
});
document.getElementById('branch').addEventListener('change',function(e){
  S.branch=e.target.value;FOCUS=null;applyPreset();suggestRole();drawRoles();save();render();
});
document.getElementById('sem').addEventListener('change',function(e){
  S.sem=e.target.value;FOCUS=null;applyPreset();save();render();
});
document.getElementById('roles').addEventListener('change',function(e){S.role=e.target.value;FOCUS=null;save();render();});
document.getElementById('stages').addEventListener('change',function(e){S.stage=+e.target.value;save();render();});
document.getElementById('exam').addEventListener('change',function(e){S.exam=e.target.value||'';save();render();});
document.getElementById('exam-clear').addEventListener('click',function(){S.exam='';document.getElementById('exam').value='';save();render();});
var timer=null;
document.getElementById('syl').addEventListener('input',function(e){S.text=e.target.value;FOCUS=null;save();clearTimeout(timer);timer=setTimeout(render,250);});



/* ================= Accounts, guest mode and auto-save =================
   Accounts live in this browser's localStorage. Passwords are salted and hashed with PBKDF2 (SHA-256) and
   the password itself is never stored. There is no server, so an account does not follow you to another device. */
var ITERS=150000,EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var failCount=0,lockUntil=0,busy=false,delArmed=0,AUTH_MODE='login';
var DUMMY_SALT=new Uint8Array(16);
var NO_CRYPTO='Secure storage is not available on this page, so accounts cannot be used here. Open it over https or from localhost, or continue as a guest.';
function el(id){return document.getElementById(id);}
function cryptoOk(){try{return !!(window.crypto&&window.crypto.subtle&&window.TextEncoder);}catch(e){return false;}}
function toB64(buf){var a=new Uint8Array(buf),s='';for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s);}
function fromB64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
function deriveHash(pw,salt,iters){
  var enc=new window.TextEncoder();
  return window.crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']).then(function(key){
    return window.crypto.subtle.deriveBits({name:'PBKDF2',salt:salt,iterations:iters,hash:'SHA-256'},key,256);
  }).then(toB64);
}
function sameStr(a,b){if(a.length!==b.length)return false;var d=0;for(var i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
function getUsers(){var u={};try{u=JSON.parse(lsGet(USERS_KEY)||'{}')||{};}catch(e){u={};}return u;}
function putUsers(u){return lsSet(USERS_KEY,JSON.stringify(u));}
function normEmail(e){return String(e||'').trim().toLowerCase();}
function pwProblem(pw){
  if(pw.length<8)return 'Use at least 8 characters.';
  if(!/[A-Za-z]/.test(pw)||!/\d/.test(pw))return 'Include at least one letter and one number.';
  return '';
}
function pwScore(pw){var s=0;if(pw.length>=8)s++;if(pw.length>=12)s++;if(/[a-z]/.test(pw)&&/[A-Z]/.test(pw))s++;if(/\d/.test(pw))s++;if(/[^A-Za-z0-9]/.test(pw))s++;return s;}
var PW_LABEL=['Too short','Weak','Fair','Good','Strong','Strong'];

function registerAccount(name,email,pw,pw2){
  name=String(name||'').trim().replace(/\s+/g,' ');email=normEmail(email);
  var fail=function(field,msg){return Promise.resolve({ok:false,field:field,msg:msg});};
  if(name.length<2)return fail('rg-name','Enter your name.');
  if(!EMAIL_RE.test(email))return fail('rg-email','Enter a valid email address.');
  var pp=pwProblem(pw);if(pp)return fail('rg-pass',pp);
  if(pw!==pw2)return fail('rg-pass2','The two passwords do not match.');
  if(!cryptoOk())return fail('',NO_CRYPTO);
  var users=getUsers();
  if(users[email])return fail('rg-email','An account with this email already exists. Log in instead.');
  var salt=new Uint8Array(16);window.crypto.getRandomValues(salt);
  return deriveHash(pw,salt,ITERS).then(function(h){
    var first=Object.keys(users).length===0;
    users[email]={name:name.slice(0,60),salt:toB64(salt),hash:h,iters:ITERS,created:Date.now()};
    if(!putUsers(users))return {ok:false,field:'',msg:'Your browser is blocking storage, so the account could not be saved. Continue as a guest instead.'};
    return {ok:true,email:email,name:users[email].name,first:first};
  });
}
function loginAccount(email,pw){
  email=normEmail(email);
  var wait=lockUntil-Date.now();
  if(wait>0)return Promise.resolve({ok:false,msg:'Too many attempts. Try again in '+Math.ceil(wait/1000)+' seconds.'});
  if(!email||!pw)return Promise.resolve({ok:false,msg:'Enter your email and password.'});
  if(!cryptoOk())return Promise.resolve({ok:false,msg:NO_CRYPTO});
  var u=getUsers()[email];
  var check=u?deriveHash(pw,fromB64(u.salt),u.iters||ITERS).then(function(h){return sameStr(h,u.hash);})
             :deriveHash(pw,DUMMY_SALT,ITERS).then(function(){return false;});
  return check.then(function(ok){
    if(ok){failCount=0;return {ok:true,email:email,name:u.name};}
    failCount++;
    if(failCount>=5){failCount=0;lockUntil=Date.now()+30000;return {ok:false,msg:'Too many attempts. Try again in 30 seconds.'};}
    return {ok:false,msg:'Email or password is incorrect.'};
  });
}

/* ---- Sessions ---- */
function signIn(email,name,carry){
  AUTH={user:{email:email,name:name},guest:false};
  lsSet(SESSION_KEY,email);
  loadUserData(email,carry);
  if(carry)save();
  enterApp();
}
function startGuest(){AUTH={user:null,guest:true};lsDel(SESSION_KEY);S=blankState();normalizeState();enterApp();}
function logOut(){lsDel(SESSION_KEY);AUTH={user:null,guest:false};S=blankState();FOCUS=null;COPYFAIL='';showAuth('login');}
function deleteAccount(){
  if(!AUTH.user)return;
  var em=AUTH.user.email,u=getUsers();
  delete u[em];putUsers(u);lsDel(DATA_PREFIX+em);logOut();
}
function boot(){
  var em=lsGet(SESSION_KEY),u=getUsers();
  if(em&&u[em]){AUTH={user:{email:em,name:u[em].name},guest:false};loadUserData(em);enterApp();return;}
  if(em)lsDel(SESSION_KEY);
  showAuth(Object.keys(u).length?'login':'register');
}

/* ---- Screens ---- */
function enterApp(){
  el('auth').hidden=true;
  el('shell').hidden=false;
  setupControls();
  updateAccount();
  render();
  try{window.scrollTo(0,0);}catch(e){}
}
var ERR_FIELDS=['li-email','li-pass','rg-name','rg-email','rg-pass','rg-pass2'];
function authErr(box,msg,field){
  el(box).textContent=msg||'';
  ERR_FIELDS.forEach(function(id){el(id).setAttribute('aria-invalid','false');});
  if(field){var f=el(field);f.setAttribute('aria-invalid','true');f.focus();}
}
function setMode(mode){
  AUTH_MODE=mode;
  var reg=mode==='register';
  el('login-form').hidden=reg;el('reg-form').hidden=!reg;
  el('atab-login').setAttribute('aria-selected',String(!reg));
  el('atab-register').setAttribute('aria-selected',String(reg));
  el('auth-title').textContent=reg?'Create your account':'Welcome back';
  el('auth-sub').textContent=reg?'Your subjects, skills and project progress then save automatically on this device.':'Log in to pick up where you left off.';
  authErr('li-err','');authErr('rg-err','');
}
function showAuth(mode){
  el('shell').hidden=true;
  el('auth').hidden=false;
  el('auth-back').hidden=!AUTH.guest;
  setMode(mode);
  try{window.scrollTo(0,0);}catch(e){}
  setTimeout(function(){el(mode==='register'?'rg-name':'li-email').focus();},30);
}
function setBusy(b){
  busy=b;
  el('li-submit').disabled=b;el('rg-submit').disabled=b;
  el('li-submit').textContent=b?'Please wait…':'Log in';
  el('rg-submit').textContent=b?'Please wait…':'Create my account';
}
function updateAccount(){
  var box=el('acct');
  if(AUTH.user){
    var ini=(AUTH.user.name||AUTH.user.email).trim().charAt(0).toUpperCase();
    box.innerHTML='<div class="acct-row"><span class="avatar" aria-hidden="true">'+esc(ini)+'</span><div class="acct-who"><b>'+esc(AUTH.user.name)+'</b><span>'+esc(AUTH.user.email)+'</span></div></div>'+
      '<p class="save-status" id="save-status" role="status" aria-live="polite"></p>'+
      '<div class="btns"><button type="button" class="btn ghost sm" id="logout-btn">Log out</button><button type="button" class="btn ghost sm danger" id="delete-btn">Delete account</button></div>';
    updateSaveStatus(true);
  }else if(AUTH.guest){
    box.innerHTML='<div class="acct-row"><span class="avatar guest" aria-hidden="true">G</span><div class="acct-who"><b>Guest mode</b><span>Progress is not saved</span></div></div>'+
      '<p class="save-status warn">Refreshing or closing this page clears everything.</p>'+
      '<div class="btns"><button type="button" class="btn sm" id="guest-signup">Create account</button><button type="button" class="btn ghost sm" id="guest-login">Log in</button></div>';
  }else{box.innerHTML='';}
}
function updateSaveStatus(ok){
  var s=document.getElementById('save-status');
  if(!s||!AUTH.user)return;
  if(!ok){s.className='save-status warn';s.textContent='Could not save. Your browser is blocking storage.';return;}
  s.className='save-status ok';
  if(!SAVED_AT){s.textContent='Saved automatically on this device';return;}
  var t=new Date(SAVED_AT);
  s.textContent='Saved automatically · '+t.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
}
function guestBanner(){
  return AUTH.guest?'<div class="gbanner" role="note"><div><b>Guest mode.</b> Nothing here is saved. Refresh the page and it is gone.</div><button type="button" class="btn sm" id="banner-signup" data-auth="register">Create a free account</button></div>':'';
}

/* ---- Wiring ---- */
el('atab-login').addEventListener('click',function(){setMode('login');el('li-email').focus();});
el('atab-register').addEventListener('click',function(){setMode('register');el('rg-name').focus();});
el('guest-btn').addEventListener('click',startGuest);
el('auth-back').addEventListener('click',enterApp);
el('auth').addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('.show');if(!b)return;
  var inp=el(b.dataset.for),show=inp.type==='password';
  inp.type=show?'text':'password';b.textContent=show?'Hide':'Show';b.setAttribute('aria-pressed',String(show));
});
el('rg-pass').addEventListener('input',function(e){
  var pw=e.target.value,sc=pw?pwScore(pw):0,bar=el('rg-meter');
  bar.style.width=(sc/5*100)+'%';
  bar.style.background=sc<=1?'var(--gap)':(sc===2?'var(--sun)':'var(--mint)');
  el('rg-meter-txt').textContent=pw?PW_LABEL[sc]:'';
});
el('login-form').addEventListener('submit',function(e){
  e.preventDefault();if(busy)return;
  authErr('li-err','');setBusy(true);
  loginAccount(el('li-email').value,el('li-pass').value).then(function(r){
    setBusy(false);
    if(!r.ok){authErr('li-err',r.msg,'li-pass');return;}
    el('li-pass').value='';
    signIn(r.email,r.name,null);
  }).catch(function(){setBusy(false);authErr('li-err','Something went wrong. Please try again.');});
});
el('reg-form').addEventListener('submit',function(e){
  e.preventDefault();if(busy)return;
  authErr('rg-err','');setBusy(true);
  registerAccount(el('rg-name').value,el('rg-email').value,el('rg-pass').value,el('rg-pass2').value).then(function(r){
    setBusy(false);
    if(!r.ok){authErr('rg-err',r.msg,r.field);return;}
    var carry=null;
    if(AUTH.guest){carry=S;}
    else if(r.first){
      var lg=lsGet(LEGACY_KEY);
      if(lg){try{carry=blankState();var p=JSON.parse(lg);for(var k in p)carry[k]=p[k];}catch(x){carry=null;}}
    }
    ['rg-name','rg-email','rg-pass','rg-pass2'].forEach(function(id){el(id).value='';});
    el('rg-meter').style.width='0';el('rg-meter-txt').textContent='';
    signIn(r.email,r.name,carry);
  }).catch(function(){setBusy(false);authErr('rg-err','Something went wrong. Please try again.');});
});
el('acct').addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.id==='logout-btn'){logOut();}
  else if(b.id==='delete-btn'){
    if(delArmed&&Date.now()-delArmed<4000){delArmed=0;deleteAccount();}
    else{
      delArmed=Date.now();b.textContent='Tap again to delete everything';
      setTimeout(function(){delArmed=0;var x=document.getElementById('delete-btn');if(x)x.textContent='Delete account';},4000);
    }
  }
  else if(b.id==='guest-signup'){showAuth('register');}
  else if(b.id==='guest-login'){showAuth('login');}
});

boot();
