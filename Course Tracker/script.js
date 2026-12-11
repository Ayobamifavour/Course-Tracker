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
function avp(sz,ph){return ph?'<img class="av" src="'+E(ph)+'" alt="" style="width:'+sz+'px;height:'+sz+'px;object-fit:cover">':'<span class="av" style="background:'+E(P().color||"#0E7C86")+';width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.4)+'px" aria-hidden="true">'+E(initials(S.user.name))+'</span>'}
function av(sz){return avp(sz,P().photo)}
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
 '<div class="full"><label for="pph">Profile photo</label><div class="row" style="justify-content:flex-start;flex-wrap:wrap"><input class="inp" id="pph" type="file" accept="image/*" data-photo style="max-width:320px"><button type="button" class="btn alt sm" data-act="delphoto">Remove photo</button></div><div class="mute" style="margin-top:4px">A square picture works best. It is shrunk before saving.</div></div>'+
 '<div class="full"><label>Avatar colour</label><div class="swr">'+COLORS.map(function(c,i){return'<label class="sw"><input type="radio" name="color" value="'+c+'" aria-label="Colour '+(i+1)+'"'+((p.color||COLORS[0])===c?" checked":"")+'><span style="background:'+c+'"></span></label>'}).join("")+'</div></div>'+
 '<div class="full"><button class="btn">Save profile</button></div></form>'}
function saveProfile(f){
 var g=function(n){return(f.elements[n].value||"").trim()},name=g("pname"),age=g("age"),t=g("target");
 if(!name)return toast("Enter your name.");
 if(age&&(+age<10||+age>90))return toast("Enter a realistic age.");
 if(t&&(+t<0||+t>5))return toast("Target GPA must be between 0 and 5.");
 D.profile={photo:(PH!==undefined?PH:(P().photo||"")),gender:g("gender"),age:age,school:g("school"),dept:g("dept"),level:g("level"),matric:g("matric"),target:t,bio:g("bio"),color:f.elements.color.value||COLORS[0]};
 S.user.name=name;updateProfile(fbAuth.currentUser,{displayName:name}).catch(function(){});
 PH=undefined;save();render();toast("Profile saved");
}
var DAYS=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],PH,T={mode:"focus",len:25,left:1500,running:false,endAt:0,course:""};
function L(k){return D[k]||(D[k]=[])}
function ymd(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function fm(m){return m<60?m+" min":Math.floor(m/60)+"h "+(m%60)+"m"}
function mins(s){return parseInt(s.slice(0,2),10)*60+parseInt(s.slice(3),10)}
function sum(a){return a.reduce(function(x,y){return x+y.min},0)}
function totalMin(){return sum(L("sessions"))}
function minToday(){var t=ymd();return sum(L("sessions").filter(function(x){return x.d===t}))}
function streak(){var a={},d=new Date(),n=0;L("sessions").forEach(function(x){a[x.d]=1});D.tasks.forEach(function(t){if(t.done&&t.doneOn)a[t.doneOn]=1});if(!a[ymd(d)])d.setDate(d.getDate()-1);while(a[ymd(d)]){n++;d.setDate(d.getDate()-1)}return n}
function week(){var o=[];for(var i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var k=ymd(d);o.push({l:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()],v:sum(L("sessions").filter(function(x){return x.d===k}))})}return o}
function perCourse(){var m={};L("sessions").forEach(function(x){var c=x.course||"General";m[c]=(m[c]||0)+x.min});return Object.keys(m).map(function(k){return[k,m[k]]}).sort(function(a,b){return b[1]-a[1]})}
function cgpa(){var u=0,p=0;L("semesters").forEach(function(s){u+=s.units;p+=s.gpa*s.units});return u?p/u:null}
function nextClass(){var n=new Date(),nd=(n.getDay()+6)%7,nm=n.getHours()*60+n.getMinutes(),best=null;
 L("timetable").forEach(function(c){var d=((c.day-nd+7)%7)*1440+mins(c.start)-nm;if(d<0)d+=10080;if(!best||d<best.d)best={d:d,c:c}});
 if(!best)return null;var d=best.d,w=d===0?"now":d<60?"in "+d+" min":d<1440?"in "+Math.floor(d/60)+"h "+(d%60)+"m":"in "+Math.floor(d/1440)+" day"+(d>=2880?"s":"");
 return{course:best.c.course,day:best.c.day,start:best.c.start,venue:best.c.venue,when:w}}
function extras(){
 var nc=nextClass(),st=streak();
 return'<div class="grid2"><section class="card"><div class="mute">Next class</div>'+(nc?'<div class="num" style="font-size:26px">'+E(nc.course)+'</div><div class="mute" style="margin-top:6px">'+DAYS[nc.day]+" "+nc.start+(nc.venue?" · "+E(nc.venue):"")+" · "+nc.when+'</div>':'<p style="margin:6px 0 0">Add your lectures under Timetable to see what is next.</p>')+'</section><section class="card"><div class="mute">Study streak</div><div class="num">'+(st?"🔥 ":"")+st+" day"+(st===1?"":"s")+'</div><div class="mute" style="margin-top:6px">'+fm(minToday())+' studied today · <button class="x lk" data-act="nav" data-v="timer">Start a session</button></div></section></div>'}
var BADGES=[["🌱","First step","Add your first course",function(){return D.courses.length>=1}],["✅","Task master","Complete 10 assignments",function(){return D.tasks.filter(function(t){return t.done}).length>=10}],["🎯","Focus starter","Finish a focus session",function(){return L("sessions").length>=1}],["🧠","Deep work","Study for 5 hours in total",function(){return totalMin()>=300}],["🔥","On a roll","Reach a 3-day streak",function(){return streak()>=3}],["⚡","Unstoppable","Reach a 7-day streak",function(){return streak()>=7}],["📅","Organised","Add 5 classes to your timetable",function(){return L("timetable").length>=5}],["📝","Note taker","Write 5 notes",function(){return L("notes").length>=5}],["📈","Record keeper","Save a semester",function(){return L("semesters").length>=1}],["🏆","High flyer","Reach a GPA of 4.5 or more",function(){var g=gpa();return g!=null&&g>=4.5}]];
function earn(){var b=D.badges||(D.badges={}),n=[];BADGES.forEach(function(x){if(!b[x[1]]&&x[3]()){b[x[1]]=ymd();n.push(x[1])}});if(n.length){save();toast("Badge unlocked: "+n[0]+(n.length>1?" and "+(n.length-1)+" more":""))}}
function barSvg(d){var mx=Math.max.apply(null,d.map(function(x){return x.v}).concat([1])),bw=320/d.length;
 return'<svg viewBox="0 0 320 190" class="ch" role="img" aria-label="Minutes studied per day this week: '+d.map(function(x){return x.l+" "+x.v}).join(", ")+'">'+d.map(function(x,i){var h=x.v/mx*120,X=i*bw+10,cx=X+(bw-20)/2;return'<rect x="'+X+'" y="'+(140-h)+'" width="'+(bw-20)+'" height="'+Math.max(h,2)+'" rx="6" fill="var(--ac)" opacity="'+(x.v?1:.25)+'"/>'+(x.v?'<text x="'+cx+'" y="'+(132-h)+'" text-anchor="middle" font-size="12" fill="var(--ink)">'+x.v+'</text>':"")+'<text x="'+cx+'" y="165" text-anchor="middle" font-size="12" fill="var(--mute)">'+x.l+'</text>'}).join("")+'</svg>'}
function lineSvg(d){var n=d.length,pts=d.map(function(x,i){return[20+i*(280/(n-1)),140-x.v/5*110]});
 return'<svg viewBox="0 0 320 190" class="ch" role="img" aria-label="GPA by semester: '+d.map(function(x){return x.l+" "+x.v.toFixed(2)}).join(", ")+'"><polyline fill="none" stroke="var(--ac)" stroke-width="3" points="'+pts.map(function(p){return p.join(",")}).join(" ")+'"/>'+pts.map(function(p,i){return'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="var(--ac)"/><text x="'+p[0]+'" y="'+(p[1]-12)+'" text-anchor="middle" font-size="12" fill="var(--ink)">'+d[i].v.toFixed(2)+'</text><text x="'+p[0]+'" y="170" text-anchor="middle" font-size="11" fill="var(--mute)">'+E(d[i].l.length>10?d[i].l.slice(0,9)+"…":d[i].l)+'</text>'}).join("")+'</svg>'}
function insv(){
 var st=streak(),sem=L("semesters"),pc=perCourse(),mx=pc.length?pc[0][1]:1,done=D.tasks.filter(function(t){return t.done}).length,bd=D.badges||{};
 return'<h1 style="font-size:30px">Insights</h1><div class="grid3"><div class="card"><div class="mute">Study streak</div><div class="num">'+(st?"🔥 ":"")+st+'<span class="mute"> days</span></div></div><div class="card"><div class="mute">Total study time</div><div class="num">'+fm(totalMin())+'</div></div><div class="card"><div class="mute">Assignments done</div><div class="num">'+done+'</div></div></div>'+
 '<div class="grid2"><section class="card"><h2 style="font-size:20px;margin-bottom:8px">Minutes studied this week</h2>'+barSvg(week())+'</section><section class="card"><h2 style="font-size:20px">Study time by course</h2>'+(pc.length?pc.map(function(x){return'<div style="margin-top:12px"><div class="row"><b>'+E(x[0])+'</b><span class="mute">'+fm(x[1])+'</span></div><div class="bar"><i style="width:'+(x[1]/mx*100)+'%"></i></div></div>'}).join(""):'<div class="empty">Finish a focus session to see this.</div>')+'</section></div>'+
 '<section class="card"><h2 style="font-size:20px;margin-bottom:8px">GPA by semester</h2>'+(sem.length>1?lineSvg(sem.map(function(s){return{l:s.name,v:s.gpa}})):'<div class="empty">Save at least two semesters on the GPA page to see your trend.</div>')+'</section>'+
 '<section class="card"><h2 style="font-size:20px">Badges</h2><div class="badges">'+BADGES.map(function(x){var on=!!bd[x[1]];return'<div class="bd'+(on?" on":"")+'"><span class="bi" aria-hidden="true">'+x[0]+'</span><b>'+x[1]+'</b><small>'+(on?"Unlocked":x[2])+'</small></div>'}).join("")+'</div></section>'}
function mmss(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function total(){return(T.mode==="focus"?T.len:5)*60}
function paintTimer(){var el=$("#tmr");if(el)el.textContent=mmss(T.left);var r=$("#ring");if(r)r.style.strokeDashoffset=603.2*(1-T.left/total());document.title=T.running?mmss(T.left)+" · CourseTrack":"CourseTrack – student portal"}
function toggleTimer(){if(T.running)T.running=false;else{T.running=true;T.endAt=Date.now()+T.left*1000}paintTimer();render()}
function resetTimer(){T.running=false;T.left=total();paintTimer();render()}
function setLen(n){if(T.running)return;T.len=n;if(T.mode==="focus")T.left=n*60;render()}
function beep(){try{var c=new(window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);g.gain.value=.15;o.frequency.value=880;o.start();setTimeout(function(){o.stop();c.close()},350)}catch(e){}}
function finishTimer(){
 T.running=false;if(!S.user)return;beep();
 if(T.mode==="focus"){var s=L("sessions");s.push({d:ymd(),course:T.course,min:T.len});if(s.length>600)s.splice(0,s.length-600);save();toast("Focus session complete. +"+T.len+" min");T.mode="break";T.left=300}
 else{toast("Break over. Ready for another round?");T.mode="focus";T.left=T.len*60}
 paintTimer();if(S.view==="timer")render();else earn()}
setInterval(function(){if(!T.running||!S.user)return;T.left=Math.max(0,Math.round((T.endAt-Date.now())/1000));paintTimer();if(T.left<=0)finishTimer()},500);
function copts(sel){return'<option value=""'+(!sel?" selected":"")+'>General</option>'+D.courses.map(function(c){return'<option value="'+E(c.name)+'"'+(sel===c.name?" selected":"")+'>'+E(c.name)+'</option>'}).join("")}
function timerv(){
 var focus=T.mode==="focus",ss=L("sessions").slice(-5).reverse();
 return'<h1 style="font-size:30px">Study timer</h1><section class="card center"><div class="seg" role="tablist" style="max-width:280px;margin:0 auto 18px"><button type="button" role="tab" aria-selected="'+focus+'" data-act="tmode" data-v="focus">Focus</button><button type="button" role="tab" aria-selected="'+!focus+'" data-act="tmode" data-v="break">Break</button></div>'+
 '<div class="ringw"><svg viewBox="0 0 220 220" width="240" height="240" role="img" aria-label="Timer progress"><circle cx="110" cy="110" r="96" fill="none" stroke="var(--soft)" stroke-width="12"/><circle id="ring" cx="110" cy="110" r="96" fill="none" stroke="var(--ac)" stroke-width="12" stroke-linecap="round" stroke-dasharray="603.2" style="stroke-dashoffset:'+(603.2*(1-T.left/total())).toFixed(1)+'" transform="rotate(-90 110 110)"/></svg><div class="tm" id="tmr">'+mmss(T.left)+'</div></div>'+
 '<div class="row" style="justify-content:center;margin-top:16px"><button class="btn" data-act="tstart" style="min-width:140px">'+(T.running?"Pause":"Start")+'</button><button class="btn alt" data-act="treset">Reset</button></div>'+
 '<div class="add" style="margin-top:22px;justify-content:center;text-align:left"><div><label for="tc">Studying</label><select class="inp" id="tc" data-tcourse>'+copts(T.course)+'</select></div><div><label for="tl">Focus length</label><select class="inp" id="tl" data-tlen'+(T.running?" disabled":"")+'>'+[15,25,45,50].map(function(n){return'<option value="'+n+'"'+(n===T.len?" selected":"")+'>'+n+' min</option>'}).join("")+'</select></div></div></section>'+
 '<section class="card"><h2 style="font-size:20px;margin-bottom:6px">Recent sessions</h2>'+(ss.length?ss.map(function(x){return'<div class="item"><div class="g"><b>'+E(x.course||"General")+'</b><div class="mute">'+E(x.d)+'</div></div><span class="chip">'+x.min+' min</span></div>'}).join(""):'<div class="empty">No sessions yet. Finish a focus round to log it here.</div>')+'</section>'}
function ttv(){
 var today=(new Date().getDay()+6)%7;
 return'<h1 style="font-size:30px">Timetable</h1><form class="card add" data-form="class"><div><label for="cd">Day</label><select class="inp" id="cd" name="day">'+DAYS.map(function(d,i){return'<option value="'+i+'"'+(i===today?" selected":"")+'>'+d+'</option>'}).join("")+'</select></div><div><label for="cs">Starts</label><input class="inp" id="cs" name="start" type="time" required value="09:00"></div><div><label for="ce">Ends</label><input class="inp" id="ce" name="end" type="time" required value="10:00"></div><div style="flex:2 1 200px"><label for="cc">Course</label><input class="inp" id="cc" name="course" list="cl" required placeholder="e.g. Web Development"><datalist id="cl">'+D.courses.map(function(c){return'<option value="'+E(c.name)+'">'}).join("")+'</datalist></div><div><label for="cv">Venue</label><input class="inp" id="cv" name="venue" placeholder="e.g. Lab 2"></div><button class="btn">Add class</button></form>'+
 '<div class="tt">'+DAYS.map(function(d,i){var cs=L("timetable").filter(function(c){return c.day===i}).sort(function(a,b){return a.start<b.start?-1:1});return'<section class="card tcol'+(i===today?" today":"")+'"><h2>'+d+'</h2>'+(cs.length?cs.map(function(c){return'<div class="cls"><b>'+E(c.course)+'</b><div class="mute">'+c.start+" – "+c.end+(c.venue?" · "+E(c.venue):"")+'</div><button class="x" data-act="delclass" data-v="'+c.id+'" aria-label="Delete '+E(c.course)+' on '+d+'">Delete</button></div>'}).join(""):'<div class="mute">No classes</div>')+'</section>'}).join("")+'</div>'}
function notesv(){
 var f=S.nf||"",ns=L("notes").filter(function(n){return!f||n.course===f}).slice().reverse();
 return'<h1 style="font-size:30px">Notes</h1><form class="card add" data-form="note"><div><label for="nc">Course</label><select class="inp" id="nc" name="course">'+copts("")+'</select></div><div style="flex:2 1 220px"><label for="nt">Title</label><input class="inp" id="nt" name="title" required maxlength="80" placeholder="e.g. Week 3 summary"></div><div style="flex:1 1 100%"><label for="nb">Note</label><textarea class="inp" id="nb" name="body" required maxlength="3000" placeholder="Write your note"></textarea></div><button class="btn">Save note</button></form>'+
 '<div class="row"><h2 style="font-size:20px">Your notes</h2><select class="inp" style="width:auto;min-width:160px" data-nfilter aria-label="Filter notes by course"><option value="">All courses</option>'+D.courses.map(function(c){return'<option value="'+E(c.name)+'"'+(f===c.name?" selected":"")+'>'+E(c.name)+'</option>'}).join("")+'</select></div>'+
 (ns.length?ns.map(function(n){return'<details class="card nt"><summary><b>'+E(n.title)+'</b> <span class="mute">· '+E(n.course||"General")+" · "+E(n.date)+'</span></summary><p class="nbody">'+E(n.body)+'</p><button class="x" data-act="delnote" data-v="'+n.id+'">Delete note</button></details>'}).join(""):'<div class="card empty">No notes yet. Add one above.</div>')}
function addClass(f){var g=function(n){return(f.elements[n].value||"").trim()},s=g("start"),e=g("end"),c=g("course");if(!c)return toast("Enter a course.");if(mins(e)<=mins(s))return toast("End time must be after the start time.");L("timetable").push({id:id(),day:+g("day"),start:s,end:e,course:c,venue:g("venue")});save();render();toast("Class added")}
function addNote(f){var g=function(n){return(f.elements[n].value||"").trim()};L("notes").push({id:id(),course:g("course"),title:g("title"),body:g("body"),date:ymd()});save();render();toast("Note saved")}
function addSem(f){var gp=gpa();if(gp==null)return toast("Pick grades for your courses first.");var u=D.courses.filter(function(c){return c.grade}).reduce(function(a,c){return a+c.units},0);L("semesters").push({id:id(),name:f.elements.sname.value.trim(),gpa:+gp.toFixed(2),units:u});save();render();toast("Semester saved")}
function photoPick(file){if(!file)return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(im.width,im.height),c=document.createElement("canvas");c.width=c.height=160;c.getContext("2d").drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,160,160);PH=c.toDataURL("image/jpeg",.8);var a=document.querySelector(".prof .av");if(a)a.outerHTML=avp(76,PH)};im.onerror=function(){toast("That file is not a usable image.")};im.src=r.result};r.readAsDataURL(file)}
if("serviceWorker"in navigator)window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});
function ico(p){return'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var TABS=[["dash","Home",'<path d="M3 11l9-8 9 8v10H3z"/>'],["courses","Courses",'<path d="M4 5h7a3 3 0 013 3v12a3 3 0 00-3-3H4zM20 5h-6"/>'],["tasks","Tasks",'<path d="M5 12l5 5 9-10"/>'],["timer","Timer",'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>']];
function topbar(){return'<header class="topbar"><div class="logo">Course<b>Track</b></div><button class="tb-me" data-act="nav" data-v="profile" aria-label="My profile">'+av(36)+'</button></header>'}
function sheet(){var it=[["tt","Timetable"],["notes","Notes"],["gpa","GPA &amp; CGPA"],["ins","Insights"],["profile","My profile"]];
 return'<div class="sheet-bg" data-act="closemore"></div><div class="sheet" role="dialog" aria-label="More">'+it.map(function(x){return'<button class="sh" data-act="nav" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'<button class="sh" data-act="theme">Switch theme</button><button class="sh" data-act="logout">Sign out</button></div>'}
function tabbar(){
 var cur=S.view,prim=TABS.some(function(t){return t[0]===cur});
 return'<nav class="tabbar" aria-label="Main">'+TABS.map(function(t){return'<button data-act="nav" data-v="'+t[0]+'"'+(cur===t[0]?' aria-current="page"':"")+'>'+ico(t[2])+'<span>'+t[1]+'</span></button>'}).join("")+'<button data-act="more"'+(!prim?' aria-current="page"':"")+'>'+ico('<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>')+'<span>More</span></button></nav>'+(S.more?sheet():"")}
function shell(body){
 var nav=[["dash","Dashboard"],["courses","My courses"],["tasks","Assignments"],["tt","Timetable"],["timer","Study timer"],["notes","Notes"],["gpa","GPA & CGPA"],["ins","Insights"],["profile","My profile"]];
 return topbar()+'<div class="app"><nav class="side" aria-label="Main"><div class="logo">Course<b>Track</b></div>'+chip()+nav.map(function(n){return'<button class="nv" data-act="nav" data-v="'+n[0]+'"'+(S.view===n[0]?' aria-current="page"':'')+'>'+n[1]+'</button>'}).join("")+'<button class="nv" data-act="theme" style="margin-top:auto">Switch theme</button><button class="nv" data-act="logout">Sign out</button></nav><main class="main">'+(S.user.verified?'':'<div class="note" role="status">Please verify your email. We sent a link to <b>'+E(S.user.email)+'</b>. <button class="x lk" data-act="resend">Resend link</button> <button class="x lk" data-act="checkv">I have verified</button></div>')+body+'</main></div>'+tabbar()}
function dash(){
 var g=gpa(),open=D.tasks.filter(function(t){return!t.done}).sort(function(a,b){return a.due<b.due?-1:1});
 return'<div><h1 style="font-size:30px">'+hello()+', '+E(S.user.name.split(" ")[0])+'</h1><div class="mute">'+(P().school?E(P().school)+" · ":"")+'Here is where things stand.</div></div>'+
 '<div class="grid3"><div class="card"><div class="mute">Current GPA</div><div class="num">'+(g==null?"–":g.toFixed(2))+'<span class="mute"> / 5.0</span></div></div><div class="card"><div class="mute">Courses</div><div class="num">'+D.courses.length+'</div></div><div class="card"><div class="mute">Assignments to do</div><div class="num">'+open.length+'</div></div></div>'+
 extras()+goalTip()+'<div class="grid2"><section class="card"><h2 style="font-size:20px;margin-bottom:10px">Course progress</h2>'+(D.courses.length?D.courses.map(function(c){return'<div style="margin-top:14px"><div class="row"><b>'+E(c.name)+'</b><span class="mute">'+c.progress+'%</span></div><div class="bar"><i style="width:'+c.progress+'%"></i></div></div>'}).join(""):'<div class="empty">No courses yet. Add your first one under My courses.</div>')+'</section>'+
 '<section class="card"><h2 style="font-size:20px;margin-bottom:6px">Upcoming deadlines</h2>'+(open.length?open.slice(0,5).map(function(t){var d=due(t);return'<div class="item"><div class="g"><b>'+E(t.title)+'</b><div class="mute">'+E(t.course||"General")+'</div></div><span class="chip '+d[1]+'">'+d[0]+'</span></div>'}).join(""):'<div class="empty">Nothing due. Add an assignment to start tracking.</div>')+'</section></div>'}
function courses(){
 return'<h1 style="font-size:30px">My courses</h1><form class="card add" data-form="course"><div style="flex:2 1 220px"><label for="cn">Course name</label><input class="inp" id="cn" required placeholder="e.g. Web Development"></div><div><label for="cu">Credit units</label><select class="inp" id="cu">'+[1,2,3,4,5,6].map(function(n){return'<option'+(n===3?' selected':'')+'>'+n+'</option>'}).join("")+'</select></div><button class="btn">Add course</button></form>'+
 '<section class="card">'+(D.courses.length?D.courses.map(function(c){return'<div class="item"><div class="g"><div class="row"><b>'+E(c.name)+'</b><span class="mute">'+c.units+' units · '+c.progress+'%</span></div><input type="range" min="0" max="100" value="'+c.progress+'" data-prog="'+c.id+'" aria-label="Progress for '+E(c.name)+'"></div><button class="x" data-act="delc" data-v="'+c.id+'" aria-label="Delete '+E(c.name)+'">Delete</button></div>'}).join(""):'<div class="empty">No courses yet. Add one above.</div>')+'</section>'}
function tasks(){
 var t=D.tasks.slice().sort(function(a,b){return a.done-b.done||(a.due<b.due?-1:1)});
 return'<h1 style="font-size:30px">Assignments</h1><form class="card add" data-form="task"><div style="flex:2 1 220px"><label for="tt">Assignment</label><input class="inp" id="tt" required placeholder="e.g. Lab report"></div><div><label for="tc">Course</label><select class="inp" id="tc"><option value="">General</option>'+D.courses.map(function(c){return'<option>'+E(c.name)+'</option>'}).join("")+'</select></div><div><label for="td">Due date</label><input class="inp" id="td" type="date" required></div><button class="btn">Add assignment</button></form>'+
 '<section class="card">'+(t.length?t.map(function(x){var d=due(x);return'<div class="item'+(x.done?" done":"")+'"><input type="checkbox" data-tog="'+x.id+'"'+(x.done?" checked":"")+' aria-label="Mark '+E(x.title)+' done"><div class="g"><b class="t">'+E(x.title)+'</b><div class="mute">'+E(x.course||"General")+'</div></div><span class="chip '+d[1]+'">'+d[0]+'</span><button class="x" data-act="delt" data-v="'+x.id+'" aria-label="Delete '+E(x.title)+'">Delete</button></div>'}).join(""):'<div class="empty">No assignments yet. Add one above.</div>')+'</section>'}
function gpav(){
 var g=gpa(),cg=cgpa(),sem=L("semesters");
 return'<h1 style="font-size:30px">GPA &amp; CGPA</h1><div class="grid2"><div class="card center"><div class="mute">This semester</div><div class="num" style="font-size:52px;color:var(--ac)">'+(g==null?"–":g.toFixed(2))+'</div><div class="mute">'+(g==null?"Pick a grade for at least one course.":"out of 5.0 · "+cls(g))+'</div></div><div class="card center"><div class="mute">Cumulative (CGPA)</div><div class="num" style="font-size:52px;color:var(--ac)">'+(cg==null?"–":cg.toFixed(2))+'</div><div class="mute">'+(cg==null?"Save a semester to start your CGPA.":"out of 5.0 · "+cls(cg)+" · "+sem.length+" semester"+(sem.length>1?"s":""))+'</div></div></div>'+
 '<section class="card">'+(D.courses.length?D.courses.map(function(c){return'<div class="item"><div class="g"><b>'+E(c.name)+'</b><div class="mute">'+c.units+' units</div></div><select class="inp" style="width:110px" data-grade="'+c.id+'" aria-label="Grade for '+E(c.name)+'"><option value="">Grade</option>'+"ABCDEF".split("").map(function(l){return'<option'+(c.grade===l?" selected":"")+'>'+l+'</option>'}).join("")+'</select></div>'}).join(""):'<div class="empty">Add courses first, then pick a grade for each here.</div>')+'</section>'+
 '<form class="card add" data-form="sem"><div style="flex:2 1 220px"><label for="sn">Save this semester as</label><input class="inp" id="sn" name="sname" required maxlength="40" placeholder="e.g. 2025/2026 First"></div><button class="btn"'+(g==null?" disabled":"")+'>Save semester</button></form>'+
 '<section class="card"><h2 style="font-size:20px;margin-bottom:6px">Saved semesters</h2>'+(sem.length?sem.map(function(s){return'<div class="item"><div class="g"><b>'+E(s.name)+'</b><div class="mute">GPA '+s.gpa.toFixed(2)+' · '+s.units+' units</div></div><button class="x" data-act="delsem" data-v="'+s.id+'" aria-label="Delete '+E(s.name)+'">Delete</button></div>'}).join(""):'<div class="empty">No saved semesters yet. Pick your grades, then save the semester above.</div>')+'</section>'}
function render(){
 if(!S.ready){$("#app").innerHTML='<div class="wrap"><p class="mute">Loading…</p></div>';return}
 if(!S.user){welcome();return}
 if(S.loadFail){$("#app").innerHTML='<div class="wrap"><div class="card"><h2>We could not load your data</h2><p class="mute">Check your connection and refresh. Your saved data is safe.</p><button class="btn" data-act="logout">Sign out</button></div></div>';return}
 var v={dash:dash,courses:courses,tasks:tasks,gpa:gpav,profile:profile,tt:ttv,timer:timerv,notes:notesv,ins:insv}[S.view]();
 $("#app").innerHTML=shell(v);window.scrollTo(0,0);earn();
}

document.addEventListener("click",function(e){
 var b=e.target.closest("[data-act]");if(!b)return;var a=b.dataset.act,v=b.dataset.v;
 if(a==="mode"){S.mode=v;S.err="";welcome()}
 else if(a==="google"){google()}
 else if(a==="resend"){sendEmailVerification(fbAuth.currentUser).then(function(){b.textContent="Sent";b.disabled=true}).catch(function(){b.textContent="Try again later"})}
 else if(a==="slide"){go(+v);startTimer()}
 else if(a==="prev"){go(S.slide-1);startTimer()}
 else if(a==="next"){go(S.slide+1);startTimer()}
 else if(a==="nav"){S.view=v;S.more=false;render()}
 else if(a==="more"||a==="closemore"){S.more=a==="more"?!S.more:false;document.querySelectorAll(".sheet,.sheet-bg").forEach(function(n){n.remove()});if(S.more)document.querySelector(".tabbar").insertAdjacentHTML("afterend",sheet())}
 else if(a==="theme"){toggleTheme()}
 else if(a==="tstart"){toggleTimer()}
 else if(a==="treset"){resetTimer()}
 else if(a==="tmode"){T.mode=v;T.running=false;T.left=total();paintTimer();render()}
 else if(a==="delclass"){D.timetable=L("timetable").filter(function(c){return c.id!==v});save();render()}
 else if(a==="delnote"){D.notes=L("notes").filter(function(c){return c.id!==v});save();render()}
 else if(a==="delsem"){D.semesters=L("semesters").filter(function(c){return c.id!==v});save();render()}
 else if(a==="delphoto"){PH="";var pa=document.querySelector(".prof .av");if(pa)pa.outerHTML=avp(76,"")}
 else if(a==="checkv"){var u=fbAuth.currentUser;u.reload().then(function(){S.user.verified=u.emailVerified;toast(u.emailVerified?"Email verified. Thank you!":"Not verified yet. Click the link in your email first.");render()}).catch(function(){toast("Could not check. Try again.")})}
 else if(a==="logout"){S.more=false;S.mode="signin";S.err="";signOut(fbAuth)}
 else if(a==="delc"){D.courses=D.courses.filter(function(c){return c.id!==v});save();render()}
 else if(a==="delt"){D.tasks=D.tasks.filter(function(c){return c.id!==v});save();render()}
});
document.addEventListener("submit",function(e){
 var f=e.target.dataset.form;if(!f)return;e.preventDefault();
 if(f==="auth")auth();
 else if(f==="profile")saveProfile(e.target);
 else if(f==="class")addClass(e.target);
 else if(f==="note")addNote(e.target);
 else if(f==="sem")addSem(e.target);
 else if(f==="course"){var n=$("#cn").value.trim();if(!n)return;D.courses.push({id:id(),name:n,units:+$("#cu").value,progress:0,grade:""});save();render()}
 else if(f==="task"){var t=$("#tt").value.trim();if(!t||!$("#td").value)return;D.tasks.push({id:id(),title:t,course:$("#tc").value,due:$("#td").value,done:false});save();render()}
});
document.addEventListener("change",function(e){
 var el=e.target;
 if(el.dataset.tlen!==undefined){setLen(+el.value)}
 else if(el.dataset.tcourse!==undefined){T.course=el.value}
 else if(el.dataset.nfilter!==undefined){S.nf=el.value;render()}
 else if(el.dataset.photo!==undefined){photoPick(el.files[0])}
 else if(el.dataset.prog){D.courses.forEach(function(c){if(c.id===el.dataset.prog)c.progress=+el.value});save();render()}
 else if(el.dataset.grade){D.courses.forEach(function(c){if(c.id===el.dataset.grade)c.grade=el.value});save();render()}
 else if(el.dataset.tog){D.tasks.forEach(function(c){if(c.id===el.dataset.tog){c.done=el.checked;c.doneOn=el.checked?ymd():""}});save();render();if(el.checked)toast(["Nice work!","One down!","Keep it up!","Done and dusted!"][Math.floor(Math.random()*4)])}
});
render();
