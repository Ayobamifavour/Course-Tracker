import { auth as fbAuth, db } from "./firebase-config.js";
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, sendPasswordResetEmail, sendEmailVerification, updateProfile, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
function E(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var $=function(s){return document.querySelector(s)};
var S={user:null,ready:false,loadFail:false,mode:"signin",view:"dash",slide:0,err:"",msg:""},D={courses:[],tasks:[]},timer=null;
var PTS={A:5,B:4,C:3,D:2,E:1,F:0};
var G='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.44a5.5 5.5 0 01-2.39 3.61v3h3.86c2.26-2.08 3.59-5.15 3.59-8.8z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0012 24z"/><path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 014.9 12c0-.79.14-1.56.37-2.28V6.63H1.29A11.99 11.99 0 000 12c0 1.94.46 3.77 1.29 5.37l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.63l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"/></svg>';
var SLIDES=[
["Track every course","Add your courses, set the credit units and update your progress as the semester moves.",'<div class="viz"><div><div class="row"><b>Web Development</b><span class="mute">72%</span></div><div class="bar"><i style="width:72%"></i></div></div><div><div class="row"><b>Information Security</b><span class="mute">58%</span></div><div class="bar"><i style="width:58%"></i></div></div><div><div class="row"><b>Mobile Development</b><span class="mute">81%</span></div><div class="bar"><i style="width:81%"></i></div></div></div>'],
["Never miss a deadline","Log assignments with due dates and see what is overdue, due today or coming up.",'<div class="viz"><div class="row"><b>Lab report</b><span class="chip bad">Overdue</span></div><div class="row"><b>Site prototype</b><span class="chip warn">Tomorrow</span></div><div class="row"><b>App demo</b><span class="chip">In 6 days</span></div></div>'],
["Work out your GPA","Pick a grade for each course and watch your GPA and degree class update instantly.",'<div class="viz" style="text-align:center"><div class="num" style="color:var(--ac)">4.32</div><div class="mute">out of 5.0</div><div><span class="chip">Second Class Upper</span></div></div>'],
["Pick up where you left off","Everything saves on your device automatically, and the site works on your phone and laptop.",'<div class="viz"><div class="row"><b>Phone</b><span class="chip">Ready</span></div><div class="row"><b>Laptop</b><span class="chip">Ready</span></div><div class="row"><b>Saved automatically</b><span class="chip">On</span></div></div>']];

function save(){if(S.loadFail)return;setDoc(doc(db,"users",S.user.uid),D).catch(function(){alert("Could not save your changes. Check your connection.")})}
async function loadUser(){S.loadFail=false;try{var s=await getDoc(doc(db,"users",S.user.uid));D=s.exists()?s.data():{courses:[],tasks:[]};D.courses=D.courses||[];D.tasks=D.tasks||[];D.profile=D.profile||{}}catch(e){S.loadFail=true;D={courses:[],tasks:[]}}}
function gpa(){var u=0,p=0;D.courses.forEach(function(c){if(c.grade){u+=c.units;p+=c.units*PTS[c.grade]}});return u?p/u:null}
function cls(g){return g>=4.5?"First Class":g>=3.5?"Second Class Upper":g>=2.4?"Second Class Lower":g>=1.5?"Third Class":"Pass"}
function due(t){var n=new Date();n.setHours(0,0,0,0);var d=Math.round((new Date(t.due+"T00:00:00")-n)/864e5);
 if(t.done)return["Done",""];if(d<0)return["Overdue","bad"];if(d===0)return["Today","warn"];if(d===1)return["Tomorrow","warn"];return["In "+d+" days",""]}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}

function welcome(){
 var m=S.mode,su=m==="signup",rs=m==="reset";
 $("#app").innerHTML='<div class="wrap"><div class="row"><div class="logo">Course<b>Track</b></div></div>'+
 '<div class="hero"><div><h1>Every course, deadline and grade in one place.</h1><p>A simple student portal to track your courses, assignments and GPA each semester.</p></div>'+
 '<form class="card auth" data-form="auth" novalidate>'+(rs?'<div><h2 style="font-size:24px">Reset your password</h2><p class="mute" style="margin:6px 0 0">Enter your email and we will send you a link to choose a new password.</p></div>':'<div class="seg" role="tablist"><button type="button" role="tab" aria-selected="'+!su+'" data-act="mode" data-v="signin">Sign in</button><button type="button" role="tab" aria-selected="'+su+'" data-act="mode" data-v="signup">Create account</button></div>'+
 '<button type="button" class="btn alt" data-act="google">'+G+'Continue with Google</button><div class="or"><i></i>or use your email<i></i></div>')+
 '<div class="fld">'+(su?'<div><label for="nm">Full name</label><input class="inp" id="nm" autocomplete="name" placeholder="Your full name"></div>':'')+
 '<div><label for="em">Email address</label><input class="inp" id="em" type="email" autocomplete="email" placeholder="you@example.com"></div>'+
 (rs?'':'<div><label for="pw">Password</label><input class="inp" id="pw" type="password" autocomplete="'+(su?"new-password":"current-password")+'" placeholder="At least 8 characters"></div>')+'</div>'+
 (m==="signin"?'<button type="button" class="x lk" data-act="mode" data-v="reset">Forgot password?</button>':'')+(rs?'<button type="button" class="x lk" data-act="mode" data-v="signin">Back to sign in</button>':'')+'<div class="err" id="er" role="alert">'+E(S.err)+'</div><div class="ok" id="ok" role="status">'+E(S.msg)+'</div><button class="btn" id="sb">'+(rs?"Send reset link":su?"Create account":"Sign in")+'</button></form></div>'+
 '<section class="show" aria-label="What you can do"><h2>What you can do with CourseTrack</h2><div class="vp"><div class="trk" id="tk">'+
 SLIDES.map(function(s){return'<div class="sl"><div><h3>'+s[0]+'</h3><p>'+s[1]+'</p></div><div>'+s[2]+'</div></div>'}).join("")+'</div></div>'+
 '<div class="ctl"><button class="arr" data-act="prev" aria-label="Previous slide">&#8249;</button><div class="dots">'+SLIDES.map(function(s,i){return'<button data-act="slide" data-v="'+i+'" aria-label="Slide '+(i+1)+'"></button>'}).join("")+'</div><button class="arr" data-act="next" aria-label="Next slide">&#8250;</button></div></section></div>';
 S.err="";S.msg="";go(S.slide);startTimer();
}
function go(n){S.slide=(n+SLIDES.length)%SLIDES.length;var t=$("#tk");if(!t)return;t.style.transform="translateX(-"+S.slide*100+"%)";
 document.querySelectorAll(".dots button").forEach(function(b,i){if(i===S.slide)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")})}
function startTimer(){clearInterval(timer);if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;timer=setInterval(function(){if(!document.hidden&&$("#tk"))go(S.slide+1)},5000)}

var ERR={"auth/invalid-credential":"Email or password is not correct.","auth/wrong-password":"Email or password is not correct.","auth/user-not-found":"Email or password is not correct.","auth/email-already-in-use":"That email already has an account. Try signing in.","auth/weak-password":"Use a password of at least 8 characters.","auth/invalid-email":"Enter a valid email address.","auth/too-many-requests":"Too many attempts. Wait a few minutes and try again.","auth/network-request-failed":"No connection. Check your internet and try again.","auth/popup-closed-by-user":"Google sign-in was closed before it finished.","auth/popup-blocked":"Your browser blocked the Google window. Allow pop-ups and try again.","auth/cancelled-popup-request":""};
function say(id,t){var el=$("#"+id);if(el)el.textContent=t}
function fail(c){S.err=ERR[c]!==undefined?ERR[c]:"Something went wrong. Try again.";say("er",S.err);say("ok","")}
async function auth(){
 var em=($("#em").value||"").trim(),pw=$("#pw")?$("#pw").value:"",nm=$("#nm")?$("#nm").value.trim():"",btn=$("#sb");
 say("er","");say("ok","");
 if(!/^\S+@\S+\.\S+$/.test(em))return fail("auth/invalid-email");
 if(S.mode==="signup"&&!nm){S.err="Enter your full name.";return say("er",S.err)}
 if(S.mode!=="reset"&&!pw){S.err="Enter your password.";return say("er",S.err)}
 if(S.mode==="signup"&&pw.length<8)return fail("auth/weak-password");
 btn.disabled=true;
 try{
  if(S.mode==="signup"){
   var c=await createUserWithEmailAndPassword(fbAuth,em,pw);
   await updateProfile(c.user,{displayName:nm});
   sendEmailVerification(c.user).catch(function(){});
   if(S.user){S.user.name=nm;render()}
  }else if(S.mode==="reset"){
   await sendPasswordResetEmail(fbAuth,em);
   S.msg="If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.";say("ok",S.msg);
  }else{await signInWithEmailAndPassword(fbAuth,em,pw)}
 }catch(e){fail(e.code)}
 if(btn.isConnected)btn.disabled=false;
}
async function google(){try{await signInWithPopup(fbAuth,new GoogleAuthProvider())}catch(e){fail(e.code)}}
onAuthStateChanged(fbAuth,async function(u){
 if(u){try{await u.reload()}catch(e){}S.user={uid:u.uid,email:u.email,name:u.displayName||(u.email||"").split("@")[0],verified:u.emailVerified};S.view="dash";clearInterval(timer);await loadUser()}
 else{S.user=null;D={courses:[],tasks:[]}}
 S.ready=true;render();
});

var TIPS=["Study in short bursts and take a five-minute break after each one.","Write down tomorrow’s top three tasks before you sleep.","Explaining a topic out loud is the quickest test of whether you understand it.","Start with the hardest assignment while your energy is high.","Past questions are the best way to learn how lecturers think.","A good night’s sleep before an exam beats an all-night read.","Small progress every day beats one big cram."];
var COLORS=["#0E7C86","#2F5DA8","#A8620A","#7A4FB0","#C8433A","#2E8B57"];
try{var th=localStorage.getItem("ct_theme");if(th)document.documentElement.setAttribute("data-theme",th)}catch(e){}
function P(){return D.profile||(D.profile={})}
function hello(){var h=new Date().getHours();return h<12?"Good morning":h<17?"Good afternoon":"Good evening"}
function initials(n){var w=(n||"?").trim().split(/\s+/);return((w[0]||"?")[0]+(w.length>1?w[w.length-1][0]:"")).toUpperCase()}
function av(sz){return'<span class="av" style="background:'+E(P().color||"#0E7C86")+';width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.4)+'px" aria-hidden="true">'+E(initials(S.user.name))+'</span>'}
function chip(){return'<button class="me" data-act="nav" data-v="profile">'+av(38)+'<span class="mt"><b>'+E(S.user.name)+'</b><small>'+E(P().school||"Add your school")+'</small></span></button>'}
function toast(t){var el=document.createElement("div");el.className="toast";el.setAttribute("role","status");el.textContent=t;document.body.appendChild(el);setTimeout(function(){el.remove()},2600)}
function toggleTheme(){var r=document.documentElement,c=r.getAttribute("data-theme")||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"),n=c==="dark"?"light":"dark";r.setAttribute("data-theme",n);try{localStorage.setItem("ct_theme",n)}catch(e){}}
window.addEventListener("focus",function(){var u=fbAuth.currentUser;if(u&&S.user&&!S.user.verified)u.reload().then(function(){if(u.emailVerified){S.user.verified=true;render()}}).catch(function(){})});
function goalTip(){
 var g=gpa(),t=+P().target,tip=TIPS[Math.floor(Date.now()/864e5)%TIPS.length];
 var goal=t?'<section class="card"><div class="mute">Target GPA</div><div class="num">'+t.toFixed(2)+'</div><div class="bar"><i style="width:'+Math.min(100,(g||0)/t*100)+'%"></i></div><div class="mute" style="margin-top:8px">'+(g==null?"Add grades to see how close you are.":g>=t?"You have reached your target. Great work!":(t-g).toFixed(2)+" points to go.")+'</div></section>':'<section class="card"><div class="mute">Target GPA</div><p style="margin:6px 0 0">Set a target GPA in your profile to track how close you are.</p></section>';
 return'<div class="grid2">'+goal+'<section class="card"><div class="mute">Study tip of the day</div><p style="margin:6px 0 0;font-size:18px">'+tip+'</p></section></div>'}
function opts(list,val){return list.map(function(o){return'<option value="'+E(o)+'"'+(o===val?" selected":"")+'>'+(o||"Select")+'</option>'}).join("")}
function profile(){
 var p=P(),keys=["gender","age","school","dept","level","matric","bio","target"],n=keys.filter(function(k){return p[k]}).length,pct=Math.round(n/keys.length*100);
 return'<h1 style="font-size:30px">My profile</h1><section class="card prof">'+av(76)+'<div style="flex:1;min-width:200px"><h2 style="font-size:22px">'+E(S.user.name)+'</h2><div class="mute">'+E(S.user.email)+'</div><div class="row" style="margin-top:12px"><span class="mute">Profile '+pct+'% complete</span></div><div class="bar"><i style="width:'+pct+'%"></i></div></div></section>'+
 '<form class="card pf" data-form="profile"><div><label for="pn">Full name</label><input class="inp" id="pn" name="pname" required value="'+E(S.user.name)+'"></div>'+
 '<div><label for="pe">Email</label><input class="inp" id="pe" value="'+E(S.user.email)+'" disabled></div>'+
 '<div><label for="pg">Gender</label><select class="inp" id="pg" name="gender">'+opts(["","Female","Male","Prefer not to say"],p.gender)+'</select></div>'+
 '<div><label for="pa">Age</label><input class="inp" id="pa" name="age" type="number" min="10" max="90" value="'+E(p.age||"")+'"></div>'+
 '<div><label for="ps">School</label><input class="inp" id="ps" name="school" placeholder="e.g. your university" value="'+E(p.school||"")+'"></div>'+
 '<div><label for="pd">Department</label><input class="inp" id="pd" name="dept" placeholder="e.g. Information Technology" value="'+E(p.dept||"")+'"></div>'+
 '<div><label for="pl">Level</label><select class="inp" id="pl" name="level">'+opts(["","100 Level","200 Level","300 Level","400 Level","500 Level"],p.level)+'</select></div>'+
 '<div><label for="pm">Matric number</label><input class="inp" id="pm" name="matric" value="'+E(p.matric||"")+'"></div>'+
 '<div><label for="pt">Target GPA (out of 5.0)</label><input class="inp" id="pt" name="target" type="number" min="0" max="5" step="0.01" value="'+E(p.target||"")+'"></div>'+
 '<div class="full"><label for="pb">About you</label><textarea class="inp" id="pb" name="bio" maxlength="160" placeholder="A short line about you (160 characters)">'+E(p.bio||"")+'</textarea></div>'+
 '<div class="full"><label>Avatar colour</label><div class="swr">'+COLORS.map(function(c,i){return'<label class="sw"><input type="radio" name="color" value="'+c+'" aria-label="Colour '+(i+1)+'"'+((p.color||COLORS[0])===c?" checked":"")+'><span style="background:'+c+'"></span></label>'}).join("")+'</div></div>'+
 '<div class="full"><button class="btn">Save profile</button></div></form>'}
function saveProfile(f){
 var g=function(n){return(f.elements[n].value||"").trim()},name=g("pname"),age=g("age"),t=g("target");
 if(!name)return toast("Enter your name.");
 if(age&&(+age<10||+age>90))return toast("Enter a realistic age.");
 if(t&&(+t<0||+t>5))return toast("Target GPA must be between 0 and 5.");
 D.profile={gender:g("gender"),age:age,school:g("school"),dept:g("dept"),level:g("level"),matric:g("matric"),target:t,bio:g("bio"),color:f.elements.color.value||COLORS[0]};
 S.user.name=name;updateProfile(fbAuth.currentUser,{displayName:name}).catch(function(){});
 save();render();toast("Profile saved");
}
function shell(body){
 var nav=[["dash","Dashboard"],["courses","My courses"],["tasks","Assignments"],["gpa","GPA calculator"],["profile","My profile"]];
 return'<div class="app"><nav class="side" aria-label="Main"><div class="logo">Course<b>Track</b></div>'+chip()+nav.map(function(n){return'<button class="nv" data-act="nav" data-v="'+n[0]+'"'+(S.view===n[0]?' aria-current="page"':'')+'>'+n[1]+'</button>'}).join("")+'<button class="nv" data-act="theme" style="margin-top:auto">Switch theme</button><button class="nv" data-act="logout">Sign out</button></nav><main class="main">'+(S.user.verified?'':'<div class="note" role="status">Please verify your email. We sent a link to <b>'+E(S.user.email)+'</b>. <button class="x lk" data-act="resend">Resend link</button> <button class="x lk" data-act="checkv">I have verified</button></div>')+body+'</main></div>'}
function dash(){
 var g=gpa(),open=D.tasks.filter(function(t){return!t.done}).sort(function(a,b){return a.due<b.due?-1:1});
 return'<div><h1 style="font-size:30px">'+hello()+', '+E(S.user.name.split(" ")[0])+'</h1><div class="mute">'+(P().school?E(P().school)+" · ":"")+'Here is where things stand.</div></div>'+
 '<div class="grid3"><div class="card"><div class="mute">Current GPA</div><div class="num">'+(g==null?"–":g.toFixed(2))+'<span class="mute"> / 5.0</span></div></div><div class="card"><div class="mute">Courses</div><div class="num">'+D.courses.length+'</div></div><div class="card"><div class="mute">Assignments to do</div><div class="num">'+open.length+'</div></div></div>'+
 goalTip()+'<div class="grid2"><section class="card"><h2 style="font-size:20px;margin-bottom:10px">Course progress</h2>'+(D.courses.length?D.courses.map(function(c){return'<div style="margin-top:14px"><div class="row"><b>'+E(c.name)+'</b><span class="mute">'+c.progress+'%</span></div><div class="bar"><i style="width:'+c.progress+'%"></i></div></div>'}).join(""):'<div class="empty">No courses yet. Add your first one under My courses.</div>')+'</section>'+
 '<section class="card"><h2 style="font-size:20px;margin-bottom:6px">Upcoming deadlines</h2>'+(open.length?open.slice(0,5).map(function(t){var d=due(t);return'<div class="item"><div class="g"><b>'+E(t.title)+'</b><div class="mute">'+E(t.course||"General")+'</div></div><span class="chip '+d[1]+'">'+d[0]+'</span></div>'}).join(""):'<div class="empty">Nothing due. Add an assignment to start tracking.</div>')+'</section></div>'}
function courses(){
 return'<h1 style="font-size:30px">My courses</h1><form class="card add" data-form="course"><div style="flex:2 1 220px"><label for="cn">Course name</label><input class="inp" id="cn" required placeholder="e.g. Web Development"></div><div><label for="cu">Credit units</label><select class="inp" id="cu">'+[1,2,3,4,5,6].map(function(n){return'<option'+(n===3?' selected':'')+'>'+n+'</option>'}).join("")+'</select></div><button class="btn">Add course</button></form>'+
 '<section class="card">'+(D.courses.length?D.courses.map(function(c){return'<div class="item"><div class="g"><div class="row"><b>'+E(c.name)+'</b><span class="mute">'+c.units+' units · '+c.progress+'%</span></div><input type="range" min="0" max="100" value="'+c.progress+'" data-prog="'+c.id+'" aria-label="Progress for '+E(c.name)+'"></div><button class="x" data-act="delc" data-v="'+c.id+'" aria-label="Delete '+E(c.name)+'">Delete</button></div>'}).join(""):'<div class="empty">No courses yet. Add one above.</div>')+'</section>'}
function tasks(){
 var t=D.tasks.slice().sort(function(a,b){return a.done-b.done||(a.due<b.due?-1:1)});
 return'<h1 style="font-size:30px">Assignments</h1><form class="card add" data-form="task"><div style="flex:2 1 220px"><label for="tt">Assignment</label><input class="inp" id="tt" required placeholder="e.g. Lab report"></div><div><label for="tc">Course</label><select class="inp" id="tc"><option value="">General</option>'+D.courses.map(function(c){return'<option>'+E(c.name)+'</option>'}).join("")+'</select></div><div><label for="td">Due date</label><input class="inp" id="td" type="date" required></div><button class="btn">Add assignment</button></form>'+
 '<section class="card">'+(t.length?t.map(function(x){var d=due(x);return'<div class="item'+(x.done?" done":"")+'"><input type="checkbox" data-tog="'+x.id+'"'+(x.done?" checked":"")+' aria-label="Mark '+E(x.title)+' done"><div class="g"><b class="t">'+E(x.title)+'</b><div class="mute">'+E(x.course||"General")+'</div></div><span class="chip '+d[1]+'">'+d[0]+'</span><button class="x" data-act="delt" data-v="'+x.id+'" aria-label="Delete '+E(x.title)+'">Delete</button></div>'}).join(""):'<div class="empty">No assignments yet. Add one above.</div>')+'</section>'}
function gpav(){
 var g=gpa();
 return'<h1 style="font-size:30px">GPA calculator</h1><div class="card" style="text-align:center"><div class="mute">Your GPA</div><div class="num" style="font-size:56px;color:var(--ac)">'+(g==null?"–":g.toFixed(2))+'</div><div class="mute">'+(g==null?"Pick a grade for at least one course.":"out of 5.0 · "+cls(g))+'</div></div>'+
 '<section class="card">'+(D.courses.length?D.courses.map(function(c){return'<div class="item"><div class="g"><b>'+E(c.name)+'</b><div class="mute">'+c.units+' units</div></div><select class="inp" style="width:110px" data-grade="'+c.id+'" aria-label="Grade for '+E(c.name)+'"><option value="">Grade</option>'+"ABCDEF".split("").map(function(l){return'<option'+(c.grade===l?" selected":"")+'>'+l+'</option>'}).join("")+'</select></div>'}).join(""):'<div class="empty">Add courses first, then pick a grade for each here.</div>')+'</section>'}
function render(){
 if(!S.ready){$("#app").innerHTML='<div class="wrap"><p class="mute">Loading…</p></div>';return}
 if(!S.user){welcome();return}
 if(S.loadFail){$("#app").innerHTML='<div class="wrap"><div class="card"><h2>We could not load your data</h2><p class="mute">Check your connection and refresh. Your saved data is safe.</p><button class="btn" data-act="logout">Sign out</button></div></div>';return}
 var v={dash:dash,courses:courses,tasks:tasks,gpa:gpav,profile:profile}[S.view]();
 $("#app").innerHTML=shell(v);window.scrollTo(0,0);
}

document.addEventListener("click",function(e){
 var b=e.target.closest("[data-act]");if(!b)return;var a=b.dataset.act,v=b.dataset.v;
 if(a==="mode"){S.mode=v;S.err="";welcome()}
 else if(a==="google"){google()}
 else if(a==="resend"){sendEmailVerification(fbAuth.currentUser).then(function(){b.textContent="Sent";b.disabled=true}).catch(function(){b.textContent="Try again later"})}
 else if(a==="slide"){go(+v);startTimer()}
 else if(a==="prev"){go(S.slide-1);startTimer()}
 else if(a==="next"){go(S.slide+1);startTimer()}
 else if(a==="nav"){S.view=v;render()}
 else if(a==="theme"){toggleTheme()}
 else if(a==="checkv"){var u=fbAuth.currentUser;u.reload().then(function(){S.user.verified=u.emailVerified;toast(u.emailVerified?"Email verified. Thank you!":"Not verified yet. Click the link in your email first.");render()}).catch(function(){toast("Could not check. Try again.")})}
 else if(a==="logout"){S.mode="signin";S.err="";signOut(fbAuth)}
 else if(a==="delc"){D.courses=D.courses.filter(function(c){return c.id!==v});save();render()}
 else if(a==="delt"){D.tasks=D.tasks.filter(function(c){return c.id!==v});save();render()}
});
document.addEventListener("submit",function(e){
 var f=e.target.dataset.form;if(!f)return;e.preventDefault();
 if(f==="auth")auth();
 else if(f==="profile")saveProfile(e.target);
 else if(f==="course"){var n=$("#cn").value.trim();if(!n)return;D.courses.push({id:id(),name:n,units:+$("#cu").value,progress:0,grade:""});save();render()}
 else if(f==="task"){var t=$("#tt").value.trim();if(!t||!$("#td").value)return;D.tasks.push({id:id(),title:t,course:$("#tc").value,due:$("#td").value,done:false});save();render()}
});
document.addEventListener("change",function(e){
 var el=e.target;
 if(el.dataset.prog){D.courses.forEach(function(c){if(c.id===el.dataset.prog)c.progress=+el.value});save();render()}
 else if(el.dataset.grade){D.courses.forEach(function(c){if(c.id===el.dataset.grade)c.grade=el.value});save();render()}
 else if(el.dataset.tog){D.tasks.forEach(function(c){if(c.id===el.dataset.tog)c.done=el.checked});save();render();if(el.checked)toast(["Nice work!","One down!","Keep it up!","Done and dusted!"][Math.floor(Math.random()*4)])}
});
render();