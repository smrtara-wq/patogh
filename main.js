const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),fa=n=>String(n).replace(/\d/g,x=>'۰۱۲۳۴۵۶۷۸۹'[x]),date=(d,opt)=>new Date(d+'T12:00').toLocaleDateString('fa-IR',opt),key=t=>new Date(t).toISOString().slice(0,10),shift=(d,i)=>key(Date.parse(d)+86400000*i),now=()=>key(Date.now()+12600000)
let today=now(),day=today,id='p',me='me',db,room=location.hash.slice(1)||localStorage.room,online=!!URL_DB,busy=false,timer
const colors=['#7051cc','#158575','#306cc4','#ba476f','#bf601f','#445067']
let s=JSON.parse((online?null:localStorage.ham1)||'null')||{owner:me,people:{me:'من'},marks:{},campaigns:{p:{name:'نماز روزانه',color:colors[0],slots:['صبح 05:00','ظهر 12:15','عصر 15:30','مغرب 17:30','عشا 19:30'],badges:[['🌱','اولین قدم',1],['🌙','هفت شب',7],['🕌','یک ماه',30]]},e:{name:'ورزش',color:colors[1],slots:['تمرین 18:00'],badges:[['👟','شروع',1],['💪','پرانرژی',5],['🏆','قهرمان',21]]}}}
const people=()=>Object.keys(s.people).filter(u=>isEnrolled(id,u)),admin=()=>me===s.owner,c=()=>s.campaigns[id],mark=(u,d,i)=>[id,u,d,i].join('/'),hit=(u,d)=>slotsFor(d,u).filter((_,i)=>completed(s.marks[mark(u,d,i)])).length,full=(u,d)=>slotsFor(d,u).length>0&&hit(u,d)===slotsFor(d,u).length,range=(d,n)=>Array.from({length:n},(_,i)=>shift(d,i+1-n))
function scheduleFor(d,a=c()){
 const entry=Object.entries(a.schedules||{}).filter(([from])=>from<=d).sort(([a],[b])=>b.localeCompare(a))[0]
 return entry?.[1]||{slots:a.slots,days:[0,1,2,3,4,5,6]}
}
function slotsFor(d,u=me){
 const schedule=scheduleFor(d)
 const days=id==='e'?(workoutDays(d,u)||schedule.days):schedule.days
 return days.includes(new Date(d+'T12:00Z').getUTCDay())?schedule.slots:[]
}
function previousActive(d,u){
 do{d=shift(d,-1)}while(!slotsFor(d,u).length)
 return d
}
function streak(u){
 let d=full(u,today)?today:previousActive(today,u),n=0
 while(full(u,d)){n++;d=previousActive(d,u)}
 return n
}
function best(u){
 let n=0,b=0,last
 const dates=[...new Set(Object.keys(s.marks).filter(k=>k.startsWith(id+'/'+u+'/')).map(k=>k.split('/')[2]))].sort()
 for(const d of dates)if(full(u,d)){
  n=last&&previousActive(d,u)===last?n+1:1
  b=Math.max(b,n);last=d
 }
 return b
}
function art(){return `<svg class="art" viewBox="0 0 320 200" preserveAspectRatio="xMinYMax meet"><g fill="#fff3bf">${[35,96,200,248,149,65,270].map((x,i)=>`<path transform="translate(${x} ${18+i*37%78})" d="M0 -5L1 -1L5 0L1 1L0 5L-1 1L-5 0L-1 -1Z"/>`).join('')}${id==='p'?'<path d="M159 17a27 27 0 1 0 29 39 24 24 0 0 1-29-39"/>':'<circle cx="115" cy="61" r="33"/>'}</g><path fill="#ffffff25" d="M0 106Q60 54 160 130T320 151V200H0"/><path fill="#21184b55" d="M0 126L82 84L155 148L209 108L320 200H0"/>${id==='p'?`<g fill="#251953"><path d="M58 193V137H63Q50 112 104 85L107 72L110 85Q164 112 151 137H156V194Z"/>${[30,182].map(x=>`<path transform="translate(${x} 0)" d="M-8 185V93L-13 86H-7V72L0 46L7 72V86H13L8 93V185Z"/>`).join('')}${[73,101,129].map(x=>`<path fill="#ffd891" d="M${x} 173v-17q6-16 12 0v17Z"/>`).join('')}</g>`:''}<path fill="#201646" opacity=".8" d="M0 159Q115 207 200 157Q236 143 320 200H0"/></svg>`}
function chooseCampaign(k){if(!isEnrolled(k)&&!admin())return;id=k;home=false;catalog=false;day=today}
function chooseDay(k){day=k}
function quickDates(){
 return range(shift(day,4),7).map(d=>{
  const label=d===today?'امروز':d===shift(today,1)?'فردا':date(d,{weekday:'short'}).slice(0,1)
  const title=date(d,{weekday:'long',day:'numeric',month:'long'})
  return `<button class="${day===d?'active':''}" aria-label="${title}" aria-pressed="${day===d}" onclick="chooseDay('${d}');render()">${label}<b>${date(d,{day:'numeric'})}</b>${!slotsFor(d).length?'–':full(me,d)?'✓':'·'}</button>`
 }).join('')
}

const defaultWorkoutDays=[6,2,4]
const minDay='2020-01-01'
function workoutDays(d,u){
 const history=s.workoutDays?.[u]||{}
 return Object.entries(history).filter(([from])=>from<=d).sort(([a],[b])=>b.localeCompare(a))[0]?.[1]
}
function personalWorkout(){
 const days=workoutDays(shift(today,1),me)||defaultWorkoutDays
 const names=['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه']
 pop('روزهای ورزش من','<p>سه روز انتخاب کنید. تغییر از فردا اعمال می‌شود.</p>'+[6,0,1,2,3,4,5].map(i=>`<label style="display:block"><input style="width:auto" type="checkbox" name="workout" value="${i}" ${days.includes(i)?'checked':''}> ${names[i]}</label>`).join(''),()=>{
  const chosen=Array.from($('form').querySelectorAll('[name=workout]:checked'),el=>+el.value)
  if(chosen.length!==3)return msg('دقیقاً سه روز انتخاب کنید.')
  change('workout',{days:chosen})
 })
}
let calendarMonth
const persianDay=d=>Number(new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{day:'numeric'}).format(new Date(d+'T12:00')))
function monthStart(d){return shift(d,1-persianDay(d))}
function calendar(){
 calendarMonth=monthStart(day)
 drawCalendar()
}
function moveMonth(delta){
 const next=delta<0?monthStart(shift(calendarMonth,-1)):monthStart(shift(calendarMonth,32))
 if(next<=monthStart(shift(today,365))&&shift(next,30)>=minDay){calendarMonth=next;drawCalendar()}
}
function selectCalendarDay(d){
 day=d;$('modal').close();render()
}
function tickColor(value){return value==='early'?'#128354':value==='late'?'#a65305':value==='no'?'#ab3049':value?'#6e58a8':'#d9dce6'}
function drawCalendar(){
 const start=calendarMonth, offset=(new Date(start+'T12:00Z').getUTCDay()+1)%7
 const dates=[]
 for(let d=start;d===start||persianDay(d)!==1;d=shift(d,1))dates.push(d)
 const html=`<div class="between"><button type="button" onclick="moveMonth(-1)">ماه قبل</button><b>${date(start,{month:'long',year:'numeric'})}</b><button type="button" onclick="moveMonth(1)" ${start===monthStart(shift(today,365))?'disabled':''}>ماه بعد</button></div>
 <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:12px 0;text-align:center">
 ${['ش','ی','د','س','چ','پ','ج'].map(x=>'<small>'+x+'</small>').join('')}${'<span></span>'.repeat(offset)}
 ${dates.map(d=>`<button type="button" style="padding:4px 0;min-height:44px;${d===day?'outline:2px solid var(--c)':''}" aria-label="${date(d,{day:'numeric',month:'long'})}" ${d>shift(today,365)||d<minDay?'disabled':''} onclick="selectCalendarDay('${d}')">${fa(persianDay(d))}<span style="display:flex;justify-content:center;gap:2px;flex-wrap:wrap">${slotsFor(d).map((_,i)=>`<i style="background:${tickColor(s.marks[mark(me,d,i)])};width:5px;height:5px;border-radius:50%"></i>`).join('')||'–'}</span></button>`).join('')}</div>
 ${responseMode()==='prayer'?'<small style="color:#128354">● اول وقت</small>　<small style="color:#a65305">● غیر اول وقت</small>　<small style="color:#6e58a8">● ثبت قبلی</small>':responseMode()==='yesno'?'<small style="color:#6e58a8">● بله</small>　<small style="color:#ab3049">● خیر</small>':''}
 <p><small>روز را انتخاب کنید. روزهای آینده فقط برای مشاهدهٔ برنامه‌اند.</small></p>`
 if($('modal').open)$('modal').close()
 pop('تقویم '+esc(c().name),html)
}
function responseMode(campaign=c(), key=id){
 return campaign.responseMode||(key==='p'?'prayer':'check')
}
function completed(value){
 return value&&value!=='no'
}
let home=true,catalog=false
const activeCampaigns=()=>Object.entries(s.campaigns).filter(([k,a])=>/^(p|e|c[0-9]+)$/.test(k)&&!a.archivedAt)
function isEnrolled(k,u=me){
 if(!Object.hasOwn(s.campaignMembership||{},u))return true
 return s.campaignMembership[u][k]===true
}
function managerName(){return s.people[s.owner]||'مدیر گروه'}
function editFromCatalog(k){if(admin()&&s.campaigns[k]&&!s.campaigns[k].archivedAt){id=k;edit(false)}}
function openCatalog(){home=true;catalog=true;day=today;render()}
function groupRoster(){
 if(!admin())return ''
 const campaigns=activeCampaigns()
 const members=Object.entries(s.people)
 return `<section class="panel" style="margin-top:16px"><div class="between"><h2>اعضای گروه · ${fa(members.length)} نفر</h2>${online?'<button class="link" onclick="refreshGroup(true)">به‌روزرسانی</button>':''}</div>
 ${members.map(([u,name])=>{
  const joined=campaigns.filter(([k])=>isEnrolled(k,u)).map(([,c])=>esc(c.name))
  return `<div class="item"><div class="grow"><b>${esc(name)}</b><br><small>${joined.length?joined.join('، '):'هنوز کمپینی انتخاب نکرده'}</small></div></div>`
 }).join('')}</section>`
}

function campaignCatalog(){
 const cards=activeCampaigns().map(([k,a])=>{
  const joined=isEnrolled(k)
  return `<section class="panel home-card" style="--c:${a.color};--p:${a.color}12"><div class="between"><h2>${esc(a.name)}</h2>${joined?'<span class="pill">عضو هستی</span>':''}</div>
   <p class="muted">مدیر کمپین · ${esc(managerName())}</p>
   <div class="row campaign-actions">${joined?`<button class="link" onclick="chooseCampaign('${k}');render()">باز کردن</button>`:''}${admin()?`<button class="link" aria-label="ویرایش کمپین ${esc(a.name)}" onclick="editFromCatalog('${k}')">ویرایش</button>`:''}
   ${joined?`<button class="link" onclick="leaveCampaign('${k}')">خروج از کمپین</button>`:`<button class="primary" onclick="change('campaign_join',{id:'${k}'})">عضویت در کمپین</button>`}</div></section>`
 }).join('')
 return `<h2 style="margin-bottom:12px">انتخاب کمپین</h2>${cards?`<div class="home-grid">${cards}</div>`:'<div class="panel">هنوز کمپین فعالی وجود ندارد.</div>'}${groupRoster()}`
}
function leaveCampaign(k){
 const a=s.campaigns[k]
 if(!a||!isEnrolled(k))return
 pop('خروج از کمپین',`<p>از «${esc(a.name)}» خارج می‌شوی. ثبت‌های قبلی‌ات حفظ می‌شوند و می‌توانی دوباره عضو شوی.</p><button type="button" class="primary" onclick="change('campaign_leave',{id:'${k}'})">خروج از کمپین</button>`)
}
function confirmCampaignDeletion(k){
 const a=s.campaigns[k]
 if(!admin()||!a||a.archivedAt)return
 pop('تأیید حذف کمپین',`<p>«${esc(a.name)}» از فهرست همهٔ اعضا حذف می‌شود. برای تأیید دوباره، نام کمپین را وارد کنید.</p><label>نام کمپین<input id="campaignConfirm" required autocomplete="off"></label>`,()=>{
  if(val('campaignConfirm')!==a.name)return msg('نام واردشده با نام کمپین یکی نیست.')
  change('campaign_delete',{id:k,confirm:a.name})
 })
}
function requestCampaignDeletion(k){
 $('modal').close()
 confirmCampaignDeletion(k)
}
function updateLocalMembership(k,join){
 s.campaignMembership||={}
 s.campaignMembership[me]||=Object.fromEntries(activeCampaigns().map(([key])=>[key,true]))
 s.campaignMembership[me][k]=join
}

function openHome(){home=true;catalog=false;day=today;render()}
function runResponse(campaign,d,action,index,status){
 id=campaign
 day=d
 if(action==='answer')return chooseAnswer(index,status)
 if(action==='options')return editAnswer(index)
 toggleSlot(index)
}
function homeView(){
 const selected=id, selectedDay=day
 const cards=activeCampaigns().filter(([k])=>isEnrolled(k)).map(([k,a])=>{
  id=k;day=today
  const slots=slotsFor(today)
  return `<section class="panel home-card" style="--c:${a.color};--p:${a.color}12"><div class="between"><h2><button class="link home-title" onclick="chooseCampaign('${k}');render()">${esc(a.name)}</button></h2><span class="pill">${slots.length?fa(hit(me,today))+' از '+fa(slots.length):'استراحت'}</span></div>
  <p class="muted">مدیر کمپین · ${esc(managerName())}</p>
  ${slots.map((v,i)=>`<div class="item"><div class="grow"><b>${esc(v.slice(0,-6))}</b><small style="display:block" dir="ltr">${fa(v.slice(-5))}</small></div><div class="row home-actions">${responseButtons(i,v)}</div></div>`).join('')}</section>`
 }).join('')
 id=selected;day=selectedDay
 return cards?`<div class="home-grid">${cards}</div>`:`<div class="panel"><p>هنوز عضو کمپینی نیستی.</p><button class="primary" onclick="openCatalog()">انتخاب کمپین</button></div>`
}

function responseButtons(i,v){
 const run=(action,status)=>`runResponse('${id}','${day}','${action}',${i}${status?",'"+status+"'":""})`
 const value=s.marks[mark(me,day,i)],mode=responseMode()
 const disabled=day>today||!isEnrolled(id)?'disabled':''
 if(mode==='prayer'||mode==='yesno'){
  const choices=mode==='prayer'?[['early','اول وقت'],['late','غیر اول وقت']]:[['yes','بله'],['no','خیر']]
  return choices.map(([status,label])=>`<button type="button" ${disabled} class="${value===status?'done':''}" style="${value===status?'background:'+tickColor(value):''}" aria-pressed="${value===status}" onclick="${run('answer',status)}">${label}</button>`).join('')
 }
 if(mode==='single'||mode==='multi'){
  const labels=Array.isArray(value)?value.join('، '):value?'ثبت شده':'انتخاب گزینه'
  return `<button type="button" ${disabled} onclick="${run('options')}">${esc(labels)}</button>`
 }
 return `<button type="button" aria-label="ثبت ${esc(v)}" ${disabled} aria-pressed="${!!value}" class="check ${value?'done':''}" onclick="${run('tick')}">${value?'✓':''}</button>`
}
function chooseAnswer(i,status){
 if(day>today||!isEnrolled(id))return
 change('tick',{id,day,i,status,on:s.marks[mark(me,day,i)]!==status})
}
function editAnswer(i){
 if(day>today||!isEnrolled(id))return
 const options=c().responseChoices||[]
 const stored=s.marks[mark(me,day,i)]
 const selected=Array.isArray(stored)?stored:[]
 const multi=responseMode()==='multi'
 pop(esc(slotsFor(day)[i].slice(0,-6)),options.map((label,index)=>`<label style="display:block"><input style="width:auto" type="${multi?'checkbox':'radio'}" name="answer" value="${index}" ${selected.includes(label)?'checked':''}> ${esc(label)}</label>`).join('')+(stored?`<button type="button" onclick="change('tick',{id,day,i:${i},on:false})">پاک کردن پاسخ</button>`:''),()=>{
  const answers=Array.from($('form').querySelectorAll('[name=answer]:checked'),el=>options[Number(el.value)])
  if(!answers.length)return msg('حداقل یک گزینه را انتخاب کنید.')
  change('tick',{id,day,i,on:true,answers})
 })
}

function toggleSlot(i){
 if(day>today||!isEnrolled(id))return
 change('tick',{id,day,i,on:!s.marks[mark(me,day,i)]})
}
function render(){
const available=activeCampaigns()
if(!available.some(([k])=>k===id)){id=available[0]?.[0];home=true}
if(!home&&!isEnrolled(id)&&!admin())home=true
let a=c()||{color:colors[0]},n=home?0:slotsFor(day).length,h=home?0:hit(me,day),b=home?0:best(me),pct=home?0:Math.round(100*people().reduce((z,u)=>z+hit(u,day),0)/(people().reduce((z,u)=>z+slotsFor(day,u).length,0)||1))
document.body.style.cssText='--c:'+a.color+';--p:'+a.color+'12'
$('app').innerHTML=`<header><nav><div class="row brand"><span class="logo"><img src="patogh-icon.png" alt=""></span>پاتوق</div><div class="row"><button onclick="invite()">＋ دعوت دوستان</button><button class="link" onclick="profile()" title="حساب من">حساب من</button></div></nav></header>
<main>${online&&!linked()?'<div class="between panel" style="margin:14px 0;padding:12px"><small>برای حفظ سوابق روی گوشی جدید</small><button class="link" onclick="profile()">اتصال به گوگل</button></div>':''}<div class="between intro"><div><h1>سلام، ${s.people[me]==='من'?'همراه':esc(s.people[me])} 👋</h1><div class="muted">${date(today,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · ${online?'گروهی':'نسخهٔ محلی'}</div></div>${home?'':'<button onclick="report()">▥　گزارش هفتگی</button>'}</div>
<div class="tabs"><button class="${home&&!catalog?'active':''}" onclick="openHome()">خانه</button><button class="${home&&catalog?'active':''}" onclick="openCatalog()">کمپین‌ها</button>${available.filter(([k])=>isEnrolled(k)).map(([k,v])=>`<button class="${!home&&k===id?'active':''}" onclick="chooseCampaign('${k}');render()">${k==='p'?'☾':k==='e'?'⚡':'✦'}　${esc(v.name)}</button>`).join('')}${admin()?'<button class="new" onclick="edit(true)">＋ کمپین جدید</button>':''}</div>
${home?(catalog?campaignCatalog():homeView()):`<div class="grid"><section><div class="hero">${art()}<div><div class="row">پیشرفت من</div><h1>${esc(a.name)}</h1><div>مدیر کمپین · ${esc(managerName())}</div><div class="between">${fa(h)} از ${fa(n)} نوبت <b>${fa(Math.round(h/(n||1)*100))}٪</b></div><div class="bar"><i style="width:${h/(n||1)*100}%"></i></div></div></div>
<div class="panel"><div class="row campaign-actions">${admin()?'<button class="link" onclick="edit(false)">⚙ ویرایش کمپین</button>':''}${isEnrolled(id)?`<button class="link" onclick="leaveCampaign('${id}')">خروج از کمپین</button>`:`<button class="link" onclick="change('campaign_join',{id})">عضویت در کمپین</button>`}</div><div class="between"><h2>برنامهٔ ${day===today?'امروز':date(day,{day:'numeric',month:'long'})}</h2><span class="pill">${!n?'استراحت':day>today?fa(n)+' نوبت برنامه‌ریزی‌شده':h===n?'کامل شد ✓':fa(n-h)+' نوبت مانده'}</span></div>
<div class="row"><button class="link" onclick="calendar()">▦ تقویم و ثبت روزهای قبل</button>${id==='e'?'<button class="link" onclick="personalWorkout()">روزهای ورزش من</button>':''}</div><div class="week">${quickDates()}</div>
${n?slotsFor(day).map((v,i)=>`<div class="item"><span class="symbol">${id==='p'?'☼☀◒◑☾'[i]||'✦':'✦'}</span><b class="grow">${esc(v.slice(0,-6))}</b><span class="muted" dir="ltr">${fa(v.slice(-5))}</span><div class="row" style="flex-wrap:wrap;justify-content:end">${responseButtons(i,v)}</div></div>`).join(''):'<p>برای این روز نوبتی برنامه‌ریزی نشده است.</p>'}</div></section>
<aside><div class="panel"><h2>مسیر من</h2><div class="stats"><div><b>🔥 ${fa(streak(me))}</b>روز پیاپی</div><div><b>🏆 ${fa(b)}</b>بهترین رکورد</div></div><div class="between"><b>نشان‌های کمپین</b>${admin()?'<button class="link" onclick="badge()">＋ افزودن نشان</button>':''}</div><div class="badges">${badgeCards(b)}</div></div>
<div class="panel"><div class="between"><h2>اعضای کمپین · ${fa(people().length)} نفر</h2><span class="pill">${fa(pct)}٪ گروه</span></div><small>${date(day,{day:'numeric',month:'long'})} · نوبت‌های انجام‌شده و استریک فعلی</small>${people().map(u=>`<div class="item"><span class="avatar">${esc(s.people[u][0])}</span><b class="grow">${esc(s.people[u])}</b>${fa(hit(u,day))} از ${fa(slotsFor(day,u).length)} <small>🔥 ${fa(streak(u))}</small></div>`).join('')}</div></aside></div><footer class="muted">زمان‌ها به وقت تهران · با تکمیل همهٔ نوبت‌ها یک روز به استریک اضافه می‌شود.</footer>`}</main>`}
function pop(title,html,save){$('modal').innerHTML=`<div class="between"><h2>${title}</h2><button type="button" onclick="$('modal').close()">×</button></div><form id="form">${html}${save?'<button class="primary">ذخیره</button>':''}<p id="error" role="alert"></p></form>`;$('form').onsubmit=e=>{e.preventDefault();save?.()};$('modal').showModal()}
function msg(v){if($('modal').open){$('error').textContent=v;return}$('toast').hidden=false;$('toast').textContent=v;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,4000)}
const field=(k,v,max=26)=>`<input id="${k}" required pattern=".*\\S.*" maxlength="${max}" value="${esc(v)}">`,val=k=>$(k).value.trim()

function edit(fresh){
 const k=fresh?'c'+Date.now():id
 const a=fresh?{name:'',slots:['نوبت ۱ 08:00'],color:colors[2],badges:[['⭐','اولین روز',1]]}:c()
 const tomorrow=shift(today,1), schedule=scheduleFor(tomorrow,a)
 const weekdays=['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه']
 pop(fresh?'کمپین جدید':'تنظیمات کمپین',`نام کمپین${field('title',a.name)}رنگ<input type="color" id="color" value="${a.color}"><b>روزهای فعال</b><div style="display:flex;flex-wrap:wrap;gap:8px">${[6,0,1,2,3,4,5].map(i=>`<label><input style="width:auto;margin:4px" type="checkbox" name="weekday" value="${i}" ${schedule.days.includes(i)?'checked':''}>${weekdays[i]}</label>`).join('')}</div><label>نوع پاسخ<select id="responseMode">${[['check','تیک ساده'],['yesno','بله / خیر'],['prayer','اول وقت / غیر اول وقت'],['single','گزینه‌های دلخواه · انتخاب یک گزینه'],['multi','گزینه‌های دلخواه · انتخاب چند گزینه']].map(([value,label])=>`<option value="${value}" ${responseMode(a,k)===value?'selected':''}>${label}</option>`).join('')}</select></label><label id="choiceFields" hidden>هر گزینه در یک خط<textarea id="responseChoices" maxlength="260" style="height:90px">${esc((a.responseChoices||[]).join('\n'))}</textarea></label><p>${fresh?'نام و ساعت نوبت‌ها را وارد کنید.':'تغییر نوبت‌ها و روزهای فعال از فردا اعمال می‌شود.'}</p><div id="slots"></div><button type="button" id="addSlot">＋ افزودن نوبت</button>${fresh?'':`<p><button type="button" class="delete-campaign" onclick="requestCampaignDeletion('${k}')">حذف کمپین</button></p>`}`,()=>{
  const slots=Array.from($('slots').children,el=>el.children[0].value.trim()+' '+el.children[1].value)
  const days=Array.from($('form').querySelectorAll('[name=weekday]:checked'),el=>+el.value)
  if(!slots.length||!days.length)return msg('حداقل یک نوبت و یک روز فعال انتخاب کنید.')
  const mode=val('responseMode')
  const choices=[...new Set(val('responseChoices').split(/\r?\n/).map(x=>x.trim()).filter(Boolean))]
  if(['single','multi'].includes(mode)&&(choices.length<2||choices.length>8||choices.some(x=>x.length>32)))return msg('بین ۲ تا ۸ گزینهٔ کوتاه وارد کنید.')
  const updated={...a,name:val('title'),color:val('color'),responseMode:mode,responseChoices:choices}
  if(fresh)updated.slots=slots
  updated.schedules={...a.schedules,[fresh?today:tomorrow]:{slots,days}}
  change('save',{id:k,a:updated})
 })
 let index=0
 function addSlot(v){
  if($('slots').children.length>=24)return msg('حداکثر ۲۴ نوبت قابل ثبت است.')
  const row=document.createElement('div');row.className='row'
  row.innerHTML=`${field('slot'+index++,v.slice(0,-6))}<input aria-label="ساعت نوبت" required type="time" value="${v.slice(-5)}"><button type="button" aria-label="حذف نوبت">×</button>`
  row.lastChild.onclick=()=>row.remove()
  $('slots').append(row)
 }
 const showChoices=()=>$('choiceFields').hidden=!['single','multi'].includes(val('responseMode'))
 $('responseMode').onchange=showChoices
 showChoices()
 schedule.slots.forEach(addSlot)
 $('addSlot').onclick=()=>addSlot('نوبت جدید 08:00')
}

const prayerOptions=[['early','اول وقت'],['late','غیر اول وقت']]
const yesNoOptions=[['yes','بله'],['no','خیر']]
function badgeOptions(){
 const mode=responseMode()
 if(mode==='prayer')return prayerOptions
 if(mode==='yesno')return yesNoOptions
 if(mode==='single'||mode==='multi')return (c().responseChoices||[]).map(label=>[label,label])
 return []
}
function slotName(slot){return slot.slice(0,-6)}
function indicesForBadge(d,rule){
 const slots=slotsFor(d,me)
 if(!rule.slot)return slots.map((_,i)=>i)
 return slots.flatMap((v,i)=>slotName(v)===rule.slot?[i]:[])
}
function countsForBadge(d,rule){
 return indicesForBadge(d,rule).filter(i=>{
  const value=s.marks[mark(me,d,i)]
  if(rule.option===null)return completed(value)
  if(Array.isArray(value))return rule.custom&&value.includes(rule.option)
  return !rule.custom&&value===rule.option
 }).length
}
function badgeProgress(rule,record){
 if(!rule||rule.metric==='complete')return record
 const prefix=id+'/'+me+'/'
 const playedDays=[...new Set(Object.keys(s.marks).filter(k=>k.startsWith(prefix)).map(k=>k.split('/')[2]))].filter(d=>d<=today).sort()
 if(rule.metric==='total')return playedDays.reduce((sum,d)=>sum+countsForBadge(d,rule),0)
 if(rule.metric==='totalDays')return playedDays.filter(d=>countsForBadge(d,rule)>0).length
 let run=0,best=0,previous
 for(const d of playedDays){
  if(!countsForBadge(d,rule))continue
  let consecutive=!!previous
  if(previous)for(let next=shift(previous,1);next<d;next=shift(next,1)){
   if(indicesForBadge(next,rule).length){consecutive=false;break}
  }
  run=consecutive?run+1:1
  best=Math.max(best,run)
  previous=d
 }
 return best
}
function badgeCards(record){
 return c().badges.map(([icon,name,target,rule],index)=>{
  const progress=badgeProgress(rule,record),earned=progress>=target
  const option=rule?.optionLabel?esc(rule.optionLabel):'',slot=rule?.slot?esc(rule.slot):''
  const detail=[slot,option].filter(Boolean).join(' · ')
  const unit=rule?.metric==='total'?'ثبت':rule?.metric==='totalDays'?'روز':rule?.metric==='streak'?'روز پیاپی':'روز کامل پیاپی'
  const hint=detail?`<small>${detail}</small><br>`:''
  return `<div><div class="medal ${earned?'':'locked'}">${medalContent(icon)}</div>${esc(name)}<br>${hint}<small>${earned?'گرفتی ✓ · ':''}${fa(progress)} از ${fa(target)} ${unit}</small>${admin()?`<br><button class="link" aria-label="ویرایش نشان ${esc(name)}" onclick="badge(${index})">ویرایش</button>`: ''}</div>`
 }).join('')
}

const badgeImagePattern=/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/
function medalContent(icon){
 return badgeImagePattern.test(icon)?`<img class="medal-image" src="${icon}" alt="">`:esc(icon)
}
async function encodeBadgeImage(file){
 if(!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type)||file.size>10*1024*1024)
  throw new Error('تصویر PNG، JPEG، WebP یا GIF تا ۱۰ مگابایت انتخاب کنید.')
 const image=await createImageBitmap(file)
 try{
  const canvas=document.createElement('canvas'),size=144
  canvas.width=canvas.height=size
  const factor=Math.min(size/image.width,size/image.height)
  const width=Math.round(image.width*factor),height=Math.round(image.height*factor)
  canvas.getContext('2d').drawImage(image,(size-width)/2,(size-height)/2,width,height)
  const encoded=canvas.toDataURL('image/webp',0.78)
  if(!badgeImagePattern.test(encoded)||encoded.length>16000)throw new Error('لطفاً تصویر ساده‌تر یا کوچک‌تری انتخاب کنید.')
  return encoded
 }finally{image.close()}
}
function saveBadges(campaignId,campaign,badges){
 const payload={id:campaignId,a:{...campaign,badges}}
 if(new TextEncoder().encode(JSON.stringify(payload)).length>47500)
  return msg('فضای تصاویر این کمپین پر شده است. می‌توانید نشان را با نماد ذخیره کنید.')
 return change('save',payload)
}
function confirmBadgeRemoval(campaignId,index){
 if(!admin())return
 const campaign=s.campaigns[campaignId], existing=campaign?.badges[index]
 if(!existing||campaign.archivedAt)return
 $('modal').close()
 pop('حذف نشان',`<p>نشان «${esc(existing[1])}» از کمپین حذف می‌شود.</p><button type="button" class="delete-campaign" id="confirmBadgeRemoval">تأیید حذف نشان</button>`)
 $('confirmBadgeRemoval').onclick=()=>{
  if(!busy)saveBadges(campaignId,campaign,campaign.badges.filter((_,i)=>i!==index))
 }
}
function badge(index){
 if(!admin())return
 const campaignId=id, campaign=c()
 const existing=Number.isInteger(index)?campaign.badges[index]:null
 const [oldIcon,oldLabel,oldLimit,oldRule]=existing||['🎖️','',7,null]
 const hasImage=badgeImagePattern.test(oldIcon)
 const currentCustom=['single','multi'].includes(responseMode())
 const options=badgeOptions().map(([value,label])=>({value,label,custom:currentCustom}))
 if(oldRule?.option!=null&&!options.some(o=>o.value===oldRule.option&&o.custom===!!oldRule.custom)){
  options.push({value:oldRule.option,label:oldRule.optionLabel||oldRule.option,custom:!!oldRule.custom})
 }
 const slots=[...new Set([...scheduleFor(today).slots,...scheduleFor(shift(today,1)).slots].map(slotName))]
 if(oldRule?.slot&&!slots.includes(oldRule.slot))slots.push(oldRule.slot)
 const choices=`<label>نوبت<select id="badgeSlot"><option value="">همهٔ نوبت‌ها</option>${slots.map((name,i)=>`<option value="${i}">${esc(name)}</option>`).join('')}</select></label>
 <label>پاسخ<select id="badgeOption"><option value="">هر پاسخ انجام‌شده</option>${options.map(({label},i)=>`<option value="${i}">${esc(label)}</option>`).join('')}</select></label>`
 let saving=false
 pop(existing?'ویرایش نشان':'نشان جدید',`<label>تصویر نشان<input id="badgeImage" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label>
 ${hasImage?`<div class="row"><div class="medal">${medalContent(oldIcon)}</div><label><input type="checkbox" id="replaceBadgeImage" style="width:auto"> استفاده از نماد به جای تصویر فعلی</label></div>`:''}
 <label>نماد جایگزین${field('icon',hasImage?'🎖️':oldIcon,8)}</label><label>نام نشان${field('label',oldLabel,16)}</label>
 <label>نوع شرط<select id="badgeMetric"><option value="complete">روزهای کامل پیاپی</option><option value="streak">روزهای پیاپی با این پاسخ یا نوبت</option><option value="total">مجموع ثبت‌ها</option><option value="totalDays">مجموع روزها، بدون شرط پیاپی</option></select></label>
 <div id="badgeFilters" hidden>${choices}</div><label>حد نصاب<input id="limit" type="number" min="1" max="3650" required value="${oldLimit}"></label>
 ${existing?'<p><button type="button" id="removeBadge" class="delete-campaign">حذف نشان</button></p>':''}`,async()=>{
  if(saving||busy)return
  const form=$('form'),file=$('badgeImage').files[0],label=val('label'),limit=+val('limit')
  const metric=val('badgeMetric'), slotIndex=val('badgeSlot'), optionIndex=val('badgeOption')
  const option=optionIndex===''||metric==='complete'?null:options[Number(optionIndex)]
  const rule={metric,slot:metric==='complete'||slotIndex===''?null:slots[Number(slotIndex)],
   option:option?.value??null,optionLabel:option?.label??null,custom:option?.custom??false}
  const symbol=hasImage&&!$('replaceBadgeImage').checked?oldIcon:val('icon')
  saving=true
  try{
   const icon=file?await encodeBadgeImage(file):symbol
   if($('form')!==form||!$('modal').open)return
   const badges=campaign.badges.slice()
   if(existing)badges[index]=[icon,label,limit,rule]
   else badges.push([icon,label,limit,rule])
   await saveBadges(campaignId,campaign,badges)
  }catch(error){if($('modal').open&&$('form')===form)msg(error instanceof Error?error.message:'تصویر باز نشد.')}
  finally{saving=false}
 })
 $('badgeMetric').value=oldRule?.metric||'complete'
 const toggleFilters=()=>{$('badgeFilters').hidden=val('badgeMetric')==='complete'}
 $('badgeMetric').onchange=toggleFilters
 toggleFilters()
 const slotIndex=slots.indexOf(oldRule?.slot)
 const optionIndex=options.findIndex(o=>o.value===oldRule?.option&&o.custom===!!oldRule?.custom)
 if(slotIndex!==-1)$('badgeSlot').value=String(slotIndex)
 if(optionIndex!==-1)$('badgeOption').value=String(optionIndex)
 if(existing)$('removeBadge').onclick=()=>confirmBadgeRemoval(campaignId,index)
}

async function copyText(){let t=$('text');t.select();try{await navigator.clipboard.writeText(t.value);msg('کپی شد')}catch{msg(document.execCommand('copy')?'کپی شد':'متن را دستی کپی کنید')}}
function report(){let days=range(today,7),total=0,planned=0,lines=people().map(u=>{let sum=days.reduce((z,d)=>z+hit(u,d),0),n=days.reduce((z,d)=>z+slotsFor(d,u).length,0);total+=sum;planned+=n;return s.people[u]+' · '+sum+' از '+n+' نوبت · 🔥 '+streak(u)+' روز'}),fmt=d=>date(d,{day:'numeric',month:'long'})
pop('گزارش هفت روز اخیر','<p>گزارش شامل نام و عملکرد اعضاست. قبل از ارسال می‌توانید متن را ویرایش کنید.</p><textarea id="text"></textarea><button type="button" class="primary" onclick="copyText()">کپی پیام</button> '+(navigator.share?'<button type="button" onclick="navigator.share({text:val(\'text\')}).catch(()=>{})">اشتراک‌گذاری</button>':''))
$('text').value=fa(['📊 '+c().name,fmt(days[0])+' تا '+fmt(today),'پیشرفت گروه‌ تا این لحظه: '+Math.round(100*total/(planned||1))+'٪','مبنای محاسبه، نوبت‌های برنامه‌ریزی‌شدهٔ ۷ روز برای اعضای فعلی است','',...lines].join('\n'))}
function invite(){if(!online)return pop('دعوت دوستان','<p>این نسخه فقط در همین مرورگر ذخیره می‌شود. برای دعوت واقعی، راهنمای README را در بستهٔ پروژه دنبال کنید.</p>');if(!admin())return pop('دعوت دوستان','<p>لینک را از سازندهٔ گروه بگیرید.</p>');pop('دعوت دوستان','<p>هر کس لینک را داشته باشد می‌تواند عضو شود و سابقهٔ همه را ببیند. فقط خصوصی به اشتراک بگذارید.</p><textarea id="text" readonly dir="ltr"></textarea><button type="button" onclick="copyText()">کپی لینک</button>');$('text').value=location.href.split('#')[0]+'#'+room}
async function rpc(op,p){let {data,error}=await db.rpc('hamrah',{r:room,op,p});if(error)throw error;s=data}
async function change(op,p){
if(busy)return;busy=true
try{if(online)await rpc(op,p);else{if(op==='workout'){s.workoutDays||={};s.workoutDays[me]||={};s.workoutDays[me][shift(today,1)]=p.days}if(op==='campaign_join'||op==='campaign_leave')updateLocalMembership(p.id,op==='campaign_join');if(op==='campaign_delete')s.campaigns[p.id].archivedAt=new Date().toISOString();if(op==='name')s.people[me]=p.name;if(op==='save')s.campaigns[p.id]=p.a;if(op==='tick'){let k=mark(me,p.day,p.i);if(p.on)s.marks[k]=p.answers||p.status||true;else delete s.marks[k]}localStorage.ham1=JSON.stringify(s)}
if(op==='save'){id=p.id;home=false;catalog=false}
if(['campaign_leave','campaign_delete','campaign_join'].includes(op)){home=true;catalog=true;day=today}
if(op==='join'){home=true;catalog=true;ready=true;localStorage.room=room;history.replaceState(null,'',location.pathname)}
$('modal').close();render()
}catch(e){msg('ذخیره نشد. اتصال، ظرفیت گروه و تنظیمات را بررسی کنید.')}finally{busy=false}}
let account,ready=false
const base=location.origin+location.pathname
const uuid=x=>/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(x||'')
const linked=()=>account?.identities?.some(x=>x.provider==='google')
const googleButton=link=>`<button type="button" class="primary" onclick="google(${link})">${link?'اتصال همین حساب به گوگل':'ورود با گوگل'}</button>`
function profile(){
 let auth=!online?'':linked()?`<p>✓ متصل به گوگل<br><b dir="ltr">${esc(account.email||'')}</b></p><button type="button" onclick="logout()">خروج از این دستگاه</button>`:`<p>اول در همین مرورگر حساب فعلی را وصل کنید تا نقش، تیک‌ها و نشان‌ها حفظ شوند. سپس در دستگاه جدید با همان حساب گوگل وارد شوید.</p>${googleButton(true)}`
 pop('حساب من',auth+'<p>نام نمایشی گروه</p>'+field('nickname',s.people[me],18),()=>change('name',{name:val('nickname')}))
}
async function google(link){
 if(busy)return
 busy=true
 try{
  if(link&&(!ready||linked()))throw Error()
  sessionStorage.oauthRoom=room||''
  sessionStorage.expectedUser=link?me:''
  const options={provider:'google',options:{redirectTo:base,queryParams:{prompt:'select_account'}}}
  const res=link?await db.auth.linkIdentity(options):await db.auth.signInWithOAuth(options)
  if(res.error||!res.data.url)throw Error()
 }catch{busy=false;msg('اتصال به گوگل انجام نشد. دوباره تلاش کنید.')}
}
async function logout(){
 if(!linked()||!confirm('از این دستگاه خارج می‌شوید؟'))return
 const {error}=await db.auth.signOut({scope:'local'})
 if(error)return msg('خروج انجام نشد.')
 localStorage.removeItem('room');location.replace(base)
}
function screen(html){
 $('app').innerHTML='<main style="max-width:510px;margin:9vh auto"><section class="panel"><h1>پاتوق</h1>'+html+'</section></main>'
}
function enter(){
 localStorage.room=room;history.replaceState(null,'',location.pathname);ready=true;if(!activeCampaigns().some(([k])=>isEnrolled(k)))catalog=true;render()
}
function guestEntry(){
 pop('ورود مهمان','<label>لینک دعوت گروه<input id="guestInvite" required dir="ltr" autocomplete="off"></label>',()=>{
  let group
  try{
   const invitation=new URL(val('guestInvite'))
   if(invitation.origin===location.origin&&invitation.pathname===location.pathname)group=invitation.hash.slice(1)
  }catch{}
  if(!uuid(group))return msg('لینک دعوت معتبر پاتوق را وارد کنید.')
  location.replace(base+'#'+group)
  location.reload()
 })
}
async function openRoom(k){
 room=k
 if(room&&account){
  const {data,error}=await db.rpc('hamrah',{r:room,op:'read',p:{}})
  if(error)throw error
  if(data){s=data;return enter()}
 }
 screen(`<h2>${room?'پیوستن به گروه':'ورود به پاتوق'}</h2>${linked()?'<p>وارد شده‌اید · '+esc(account.email)+'</p><button onclick="logout()">خروج</button>':'<p>اگر قبلاً عضو شده‌اید، ابتدا در دستگاه قبلی از «حساب من» گوگل را وصل کنید. سپس اینجا با همان گوگل وارد شوید.</p>'+googleButton(false)}${room?'<p>نام و تیک‌های شما برای اعضای گروه قابل مشاهده است.</p>':!linked()?'<button type="button" style="margin-inline-start:8px" onclick="guestEntry()">ورود مهمان</button>':''}${room||linked()?`<form id="joinForm">نام نمایشی${field('nickname','',18)}<button>${room?'پیوستن':'ساخت گروه جدید'}${linked()?'':' به‌صورت مهمان'}</button></form>`:`<p>برای ساخت گروه جدید با گوگل وارد شوید.</p>`}${linked()?'':'<p class="muted">برای بازیابی حساب مهمان باید پیش از تعویض مرورگر آن را به گوگل وصل کنید.</p>'}`)
 const joinForm=$('joinForm')
 if(!joinForm)return
 joinForm.onsubmit=async e=>{
  e.preventDefault()
  if(busy)return
  if(!account){
   busy=true
   try{const res=await db.auth.signInAnonymously();if(res.error||!res.data.user)throw Error();account=res.data.user;me=account.id}
   catch{return msg('ورود مهمان انجام نشد. دوباره تلاش کنید.')}finally{busy=false}
  }
  const create=!room
  if(create)room=crypto.randomUUID()
  await change('join',{name:val('nickname'),create,campaigns:s.campaigns})
  if(!ready&&create)room=null
 }
}
async function start(){
 if(!online)return render()
 screen('<p>در حال اتصال…</p>')
 const q=new URLSearchParams(location.search),hash=location.hash.slice(1)
 const callback=q.has('code')||q.has('error')||hash.includes('error=')
 const expected=callback?sessionStorage.expectedUser:null
 room=uuid(hash)?hash:callback?sessionStorage.oauthRoom:localStorage.room
 if(!uuid(room))room=null
 try{
 const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
 db=createClient(URL_DB,PUBLIC_KEY,{auth:{flowType:'pkce',detectSessionInUrl:false}})
 let failed=callback
 if(q.has('code')){
  const res=await db.auth.exchangeCodeForSession(q.get('code'));failed=!!res.error
 }
 if(callback){history.replaceState(null,'',location.pathname);sessionStorage.removeItem('expectedUser');sessionStorage.removeItem('oauthRoom')}
 const session=await db.auth.getSession()
 if(session.error)throw session.error
 account=session.data.session?.user
 if(account){
  const user=await db.auth.getUser()
  if(user.error)throw user.error
  account=user.data.user;me=account.id
  if(expected&&expected!==me)throw Error()
  if(!room&&linked()){
   const {data,error}=await db.rpc('patogh_my_rooms')
   if(error)throw error
   if(data.length===1)room=data[0].rid
   if(data.length>1)return screen('<p>گروه خود را انتخاب کنید</p>'+data.filter(x=>uuid(x.rid)).map(x=>`<p><a href="#${x.rid}" onclick="location.replace(base+'#${x.rid}');location.reload();return false">${esc(x.nickname)} · ${x.manager?'مدیر':'عضو'} · ${esc(x.rid.slice(0,6))}</a></p>`).join(''))
  }
 }
 await openRoom(room)
 if(failed||callback&&!linked())msg('اتصال کامل نشد. ممکن است این گوگل قبلاً به حساب دیگری متصل شده باشد.')
 else if(callback)msg('ورود با گوگل انجام شد.')
 }catch{screen('<p>دسترسی به حساب تأیید نشد. مرورگر را پاک نکنید.</p><button onclick="location.reload()">تلاش دوباره</button>')}
}

async function refreshGroup(manual=false){
 if(!online||!ready||busy||$('modal').open||!db)return
 busy=true
 try{
  const previous=JSON.stringify(s)
  const {data,error}=await db.rpc('hamrah',{r:room,op:'read',p:{}})
  if(error||!data)throw error||Error('Group unavailable')
  s=data
  const current=now(),newDay=current!==today
  if(newDay){const viewingToday=day===today;today=current;if(viewingToday)day=today}
  if(manual||newDay||JSON.stringify(s)!==previous)render()
  if(manual)msg('فهرست اعضا به‌روز شد.')
 }catch{if(manual)msg('دریافت فهرست اعضا ممکن نشد. دوباره تلاش کنید.')}
 finally{busy=false}
}
setInterval(()=>refreshGroup(),15000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshGroup()})
start()
