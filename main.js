const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),fa=n=>String(n).replace(/\d/g,x=>'۰۱۲۳۴۵۶۷۸۹'[x]),date=(d,opt)=>new Date(d+'T12:00').toLocaleDateString('fa-IR',opt),key=t=>new Date(t).toISOString().slice(0,10),shift=(d,i)=>key(Date.parse(d)+86400000*i),now=()=>key(Date.now()+12600000)
let today=now(),day=today,id='p',me='me',db,room=location.hash.slice(1)||localStorage.room,online=!!URL_DB,busy=false,timer
const colors=['#7051cc','#158575','#306cc4','#ba476f','#bf601f','#445067']
let s=JSON.parse((online?null:localStorage.ham1)||'null')||{owner:me,people:{me:'من'},marks:{},campaigns:{p:{name:'نماز روزانه',color:colors[0],slots:['صبح 05:00','ظهر 12:15','عصر 15:30','مغرب 17:30','عشا 19:30'],badges:[['🌱','اولین قدم',1],['🌙','هفت شب',7],['🕌','یک ماه',30]]},e:{name:'ورزش',color:colors[1],slots:['تمرین 18:00'],badges:[['👟','شروع',1],['💪','پرانرژی',5],['🏆','قهرمان',21]]}}}
const people=()=>Object.keys(s.people),admin=()=>me===s.owner,c=()=>s.campaigns[id],mark=(u,d,i)=>[id,u,d,i].join('/'),hit=(u,d)=>c().slots.filter((_,i)=>s.marks[mark(u,d,i)]).length,full=(u,d)=>hit(u,d)===c().slots.length,range=(d,n)=>Array.from({length:n},(_,i)=>shift(d,i+1-n))
function streak(u){let d=full(u,today)?today:shift(today,-1),n=0;while(full(u,d)){n++;d=shift(d,-1)}return n}
function best(u){let n=0,b=0,last;for(let d of [...new Set(Object.keys(s.marks).filter(k=>k.startsWith(id+'/'+u+'/')).map(k=>k.split('/')[2]))].sort()){if(full(u,d)){n=last&&shift(last,1)===d?n+1:1;b=Math.max(b,n);last=d}}return b}
function art(){return `<svg class="art" viewBox="0 0 320 200" preserveAspectRatio="xMinYMax meet"><g fill="#fff3bf">${[35,96,200,248,149,65,270].map((x,i)=>`<path transform="translate(${x} ${18+i*37%78})" d="M0 -5L1 -1L5 0L1 1L0 5L-1 1L-5 0L-1 -1Z"/>`).join('')}${id==='p'?'<path d="M159 17a27 27 0 1 0 29 39 24 24 0 0 1-29-39"/>':'<circle cx="115" cy="61" r="33"/>'}</g><path fill="#ffffff25" d="M0 106Q60 54 160 130T320 151V200H0"/><path fill="#21184b55" d="M0 126L82 84L155 148L209 108L320 200H0"/>${id==='p'?`<g fill="#251953"><path d="M58 193V137H63Q50 112 104 85L107 72L110 85Q164 112 151 137H156V194Z"/>${[30,182].map(x=>`<path transform="translate(${x} 0)" d="M-8 185V93L-13 86H-7V72L0 46L7 72V86H13L8 93V185Z"/>`).join('')}${[73,101,129].map(x=>`<path fill="#ffd891" d="M${x} 173v-17q6-16 12 0v17Z"/>`).join('')}</g>`:''}<path fill="#201646" opacity=".8" d="M0 159Q115 207 200 157Q236 143 320 200H0"/></svg>`}
function chooseCampaign(k){id=k}
function chooseDay(k){day=k}
function toggleSlot(i){change('tick',{id,day,i,on:!s.marks[mark(me,day,i)]})}
function render(){
if(!Object.hasOwn(s.campaigns,id))id=Object.keys(s.campaigns)[0]
let a=c(),n=a.slots.length,h=hit(me,day),b=best(me),pct=Math.round(100*people().reduce((z,u)=>z+hit(u,day),0)/people().length/n)
document.body.style.cssText='--c:'+a.color+';--p:'+a.color+'12'
$('app').innerHTML=`<header><nav><div class="row brand"><span class="logo">✓</span>پاتوق</div><div class="row"><button onclick="invite()">＋ دعوت دوستان</button><button class="avatar" onclick="profile()" title="نام من">${esc(s.people[me][0])}</button></div></nav></header>
<main><div class="between intro"><div><h1>سلام، ${s.people[me]==='من'?'همراه':esc(s.people[me])} 👋</h1><div class="muted">${date(today,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · ${online?'گروهی':'نسخهٔ محلی'}</div></div><button onclick="report()">▥　گزارش هفتگی</button></div>
<div class="tabs">${Object.entries(s.campaigns).filter(([k])=>/^(p|e|c[0-9]+)$/.test(k)).map(([k,v])=>`<button class="${k===id?'active':''}" onclick="chooseCampaign('${k}');render()">${k==='p'?'☾':k==='e'?'⚡':'✦'}　${esc(v.name)}</button>`).join('')}${admin()?'<button class="new" onclick="edit(true)">＋ کمپین جدید</button>':''}</div>
<div class="grid"><section><div class="hero">${art()}<div><div class="row">پیشرفت من ${admin()?'<button onclick="edit(false)">⚙ تنظیمات</button>':''}</div><h1>${esc(a.name)}</h1><div class="between">${fa(h)} از ${fa(n)} نوبت <b>${fa(Math.round(h/n*100))}٪</b></div><div class="bar"><i style="width:${h/n*100}%"></i></div></div></div>
<div class="panel"><div class="between"><h2>برنامهٔ ${day===today?'امروز':date(day,{day:'numeric',month:'long'})}</h2><span class="pill">${h===n?'کامل شد ✓':fa(n-h)+' نوبت مانده'}</span></div>
<div class="week">${range(today,7).reverse().map(d=>`<button class="${day===d?'active':''}" onclick="chooseDay('${d}');render()">${date(d,{weekday:'short'}).slice(0,1)}<b>${date(d,{day:'numeric'})}</b>${full(me,d)?'✓':'·'}</button>`).join('')}</div>
${a.slots.map((v,i)=>`<div class="item"><span class="symbol">${id==='p'?'☼☀◒◑☾'[i]||'✦':'✦'}</span><b class="grow">${esc(v.slice(0,-6))}</b><span class="muted" dir="ltr">${fa(v.slice(-5))}</span><button aria-label="ثبت ${esc(v)}" aria-pressed="${!!s.marks[mark(me,day,i)]}" class="check ${s.marks[mark(me,day,i)]?'done':''}" onclick="toggleSlot(${i})">${s.marks[mark(me,day,i)]?'✓':''}</button></div>`).join('')}</div></section>
<aside><div class="panel"><h2>مسیر من</h2><div class="stats"><div><b>🔥 ${fa(streak(me))}</b>روز پیاپی</div><div><b>🏆 ${fa(b)}</b>بهترین رکورد</div></div><div class="between"><b>نشان‌های کمپین</b>${admin()?'<button class="link" onclick="badge()">＋ افزودن نشان</button>':''}</div><div class="badges">${a.badges.map(([icon,name,t])=>`<div><div class="medal ${b<t?'locked':''}">${esc(icon)}</div>${esc(name)}<br><small>${b>=t?'گرفتی ✓':fa(t)+' روز'}</small></div>`).join('')}</div></div>
<div class="panel"><div class="between"><h2>اعضای پاتوق · ${fa(people().length)} نفر</h2><span class="pill">${fa(pct)}٪ گروه</span></div><small>${date(day,{day:'numeric',month:'long'})} · نوبت‌های انجام‌شده و استریک فعلی</small>${people().map(u=>`<div class="item"><span class="avatar">${esc(s.people[u][0])}</span><b class="grow">${esc(s.people[u])}</b>${fa(hit(u,day))} از ${fa(n)} <small>🔥 ${fa(streak(u))}</small></div>`).join('')}</div></aside></div><footer class="muted">زمان‌ها به وقت تهران · با تکمیل همهٔ نوبت‌ها یک روز به استریک اضافه می‌شود.</footer></main>`}
function pop(title,html,save){$('modal').innerHTML=`<div class="between"><h2>${title}</h2><button onclick="$('modal').close()">×</button></div><form id="form">${html}${save?'<button class="primary">ذخیره</button>':''}<p id="error" role="alert"></p></form>`;$('form').onsubmit=e=>{e.preventDefault();save?.()};$('modal').showModal()}
function msg(v){if($('modal').open){$('error').textContent=v;return}$('toast').hidden=false;$('toast').textContent=v;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,4000)}
const field=(k,v,max=26)=>`<input id="${k}" required pattern=".*\\S.*" maxlength="${max}" value="${esc(v)}">`,val=k=>$(k).value.trim()
function profile(){pop('نام نمایشی',field('nickname',s.people[me],18),()=>change('name',{name:val('nickname')}))}
function edit(fresh){
let k=fresh?'c'+Date.now():id,a=fresh?{name:'',slots:['نوبت ۱ 08:00'],color:colors[2],badges:[['⭐','اولین روز',1]]}:c(),fixed=Object.keys(s.marks).some(x=>x.startsWith(k+'/'))
pop(fresh?'کمپین جدید':'تنظیمات کمپین',`نام کمپین${field('title',a.name)}رنگ<input type="color" style="height:46px" id="color" value="${a.color}">تعداد نوبت در روز<input type="number" min="1" max="24" required id="count" value="${a.slots.length}" ${fixed?'disabled':''}><small>${fixed?'برای تغییر تعداد پس از ثبت، کمپین جدید بسازید.':'نام و ساعت هر نوبت را وارد کنید.'} ساعت‌ها دستی‌اند.</small><div id="slots"></div>`,()=>{let slots=Array.from($('slots').children,el=>el.children[0].value.trim()+' '+el.children[1].value);change('save',{id:k,a:{name:val('title'),color:val('color'),slots,badges:a.badges}})})
$('count').oninput=()=>{let el=$('slots'),n=Math.max(0,Math.min(24,Math.floor(+val('count'))));while(el.children.length>n)el.lastChild.remove();while(el.children.length<n){let i=el.children.length,v=a.slots[i]||'نوبت '+fa(i+1)+' 08:00';el.insertAdjacentHTML('beforeend',`<div class="row">${field('slot'+i,v.slice(0,-6))}<input required type="time" value="${v.slice(-5)}"></div>`)}}
$('count').oninput()}
function badge(){pop('نشان جدید','نماد یا ایموجی'+field('icon','🎖️',8)+'نام نشان'+field('label','',16)+'روزهای پیاپی لازم<input id="limit" type="number" min="1" max="3650" required value="7">',()=>change('save',{id,a:{...c(),badges:[...c().badges,[val('icon'),val('label'),+val('limit')]]}}))}
async function copyText(){let t=$('text');t.select();try{await navigator.clipboard.writeText(t.value);msg('کپی شد')}catch{msg(document.execCommand('copy')?'کپی شد':'متن را دستی کپی کنید')}}
function report(){let days=range(today,7),total=0,n=c().slots.length,lines=people().map(u=>{let sum=days.reduce((z,d)=>z+hit(u,d),0);total+=sum;return s.people[u]+' · '+sum+' از '+7*n+' نوبت · 🔥 '+streak(u)+' روز'}),fmt=d=>date(d,{day:'numeric',month:'long'})
pop('گزارش هفت روز اخیر','<p>گزارش شامل نام و عملکرد اعضاست. قبل از ارسال می‌توانید متن را ویرایش کنید.</p><textarea id="text"></textarea><button type="button" class="primary" onclick="copyText()">کپی پیام</button> '+(navigator.share?'<button type="button" onclick="navigator.share({text:val(\'text\')}).catch(()=>{})">اشتراک‌گذاری</button>':''))
$('text').value=fa(['📊 '+c().name,fmt(days[0])+' تا '+fmt(today),'پیشرفت گروه‌ تا این لحظه: '+Math.round(100*total/(7*n*people().length))+'٪','مبنای محاسبه، همهٔ نوبت‌های ۷ روز برای اعضای فعلی است','',...lines].join('\n'))}
function invite(){if(!online)return pop('دعوت دوستان','<p>این نسخه فقط در همین مرورگر ذخیره می‌شود. برای دعوت واقعی، راهنمای README را در بستهٔ پروژه دنبال کنید.</p>');if(!admin())return pop('دعوت دوستان','<p>لینک را از سازندهٔ گروه بگیرید.</p>');pop('دعوت دوستان','<p>هر کس لینک را داشته باشد می‌تواند عضو شود و سابقهٔ همه را ببیند. فقط خصوصی به اشتراک بگذارید.</p><textarea id="text" readonly dir="ltr"></textarea><button type="button" onclick="copyText()">کپی لینک</button>');$('text').value=location.href.split('#')[0]+'#'+room}
async function rpc(op,p){let {data,error}=await db.rpc('hamrah',{r:room,op,p});if(error)throw error;s=data}
async function change(op,p){
if(busy)return;busy=true
try{if(online)await rpc(op,p);else{if(op==='name')s.people[me]=p.name;if(op==='save')s.campaigns[p.id]=p.a;if(op==='tick'){let k=mark(me,p.day,p.i);if(p.on)s.marks[k]=true;else delete s.marks[k]}localStorage.ham1=JSON.stringify(s)}
if(op==='save')id=p.id
if(op==='join'){localStorage.room=room;history.replaceState(null,'',location.pathname)}
$('modal').close();render()
}catch(e){msg('ذخیره نشد. اتصال، ظرفیت گروه و تنظیمات را بررسی کنید.')}finally{busy=false}}
async function start(){
if(!online)return render()
$('app').textContent='در حال اتصال…'
try{
const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
db=createClient(URL_DB,PUBLIC_KEY)
let u=(await db.auth.getSession()).data.session?.user
if(!u)u=(await db.auth.signInAnonymously()).data.user
me=u.id
let create=!room
if(create)room=crypto.randomUUID()
if(!create){let {data,error}=await db.rpc('hamrah',{r:room,op:'read',p:{}});if(error)throw error;if(data){s=data;localStorage.room=room;history.replaceState(null,'',location.pathname);return render()}}
pop(create?'ساخت گروه':'پیوستن به گروه','<p>نام و تیک‌های شما برای همهٔ اعضا قابل مشاهده است. ورود به همین مرورگر وابسته است.</p>نام شما'+field('nickname','',18),()=>change('join',{name:val('nickname'),create,campaigns:s.campaigns}))
}catch{$('app').textContent='اتصال برقرار نشد. تنظیمات Supabase و لینک را بررسی و صفحه را تازه کنید.'}}
setInterval(async()=>{if(busy||$('modal').open||!s.people[me]||online&&(!db||me==="me"))return;let t=now();if(t!==today){day=today=t;render()}if(online){busy=true;try{let old=JSON.stringify(s);await rpc('read',{});if(JSON.stringify(s)!==old)render()}catch{msg('همگام‌سازی ناموفق بود')}finally{busy=false}}},15000)
start()



