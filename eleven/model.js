const native=window.chrome?.webview?.hostObjects?.sync?.ledger
const read=k=>native?native.Read(k):localStorage.getItem('Eleven.'+k)||''
function put(k,v,old=''){
 if(native){if(!native.Write(k,old,v))throw Error('已有更新，请重新打开工作台后再修改')}
 else{if(['demo','mine'].includes(k)&&old!==read(k))throw Error('记录已更新，请刷新后再试');localStorage.setItem('Eleven.'+k,v)}
}
let month=today().slice(0,7),space='demo',skin='soft',db,raw,view='home',selected=today(),week=mon(today()),filter='',accountFilter='',lastDay=today(),timer,planFilter='',priority='',workMode='board',period='week',focusPlan='',taskMode='list'
const sum=(xs,fn)=>xs.reduce((s,x)=>s+Number(fn(x)||0),0),pct=(n,m)=>m?Math.round(100*n/m):0,meterbar=(n,m)=>'<div class="track"><span style="width:'+Math.min(100,pct(n,m))+'%"></span></div>',dur=m=>m>=60?Math.floor(m/60)+'时'+(m%60?Math.round(m%60)+'分':''):Math.round(m)+' 分钟',dt=t=>t?.slice(0,10),fmt=t=>t?md(t)+' '+t.slice(11):'未安排',range=(a,b,d)=>d>=a&&d<=b
const stepList=kind=>templates[kind].map(([title,offset],i)=>({title,offset,min:[45,90,100,20][i]}))
function seed(d){
 Object.assign(d.plans[0],{original:4,budget:20})
 d.tasks.forEach((t,i)=>Object.assign(t,{min:[90,45,40,15,35,25][i],spent:done(t)?[0,0,0,16,32][i]:0,start:t.due}))
 d.tasks[0].depends='t3';d.tasks[2].depends='t4'
 d.works[0].script='镜头一　清晨空街，固定机位 3 秒。\n镜头二　逆光行人进入画面，切近景。'
 d.featured='w0'
 d.works.push({id:'w6',kind:'短视频',title:'三种构图，拍出街角的层次',plan:'p',begun:true,passed:today()})
 d.posts.push({id:'r6',work:'w6',account:'a0',title:d.works[6].title,at:add(today(),2)+'T19:00',copy:'同一条街，三个视角。',actual:''})
 d.ideas=[{id:'i1',title:'为什么手机夜景总是发灰？',source:'评论区 · 夜拍教程',note:'同一机位对比三个曝光参数',topic:'摄影教程'}]
 return d
}
function upgrade(b){
 if(!b||![1,2].includes(b.version))throw Error('不是受支持的工作台备份')
 for(let k of ['tasks','accounts','works','posts','plans'])if(!Array.isArray(b[k]))throw Error('缺少 '+k)
 if(b.version===1){
  for(let x of b.posts)if(x.actual){
   let t=b.tasks.find(t=>t.post===x.id)
   if(!t)b.tasks.push(t={id:uid(),title:'复盘 · '+x.title,work:x.work,post:x.id,due:add(dt(x.actual),1),priority:'普通',status:x.report?'已完成':'待办',done:x.report?.time||''})
   t.stage=1;if(x.report)x.snaps=[{...x.report,stage:1,date:dt(x.report.time)}]
  }
  for(let w of b.works){let x=b.posts.find(x=>x.work===w.id&&x.actual);if(x&&!w.passed)w.passed=dt(x.actual)}
  b.version=2
 }
 for(let k of ['ideas','assets','jobs','inbox','flows','history'])b[k]??=[]
 b.capacity??=360;b.stages??=[1,3,7]
 for(let p of b.plans){p.original??=p.goal;p.budget??=0}
 for(let t of b.tasks){t.min??=t.post?15:30;t.spent??=0;t.start??=t.due}
 for(let x of b.posts){x.snaps??=[];x.report=x.snaps.at(-1)||null}
 return b
}
const validDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&day(date(d))===d
const validTime=s=>typeof s==='string'&&validDate(dt(s))&&/^.{10}T([01]\d|2[0-3]):[0-5]\d$/.test(s)
const requireOK=(ok,m)=>{if(!ok)throw Error(m||'记录不完整')}
function validate(b){
 const id=v=>typeof v==='string'&&/^[\w-]{1,90}$/.test(v),num=n=>Number.isFinite(n)&&n>=0,sets={}
 for(let k of ['tasks','accounts','works','posts','plans','ideas','assets','jobs','inbox','flows']){
  let s=sets[k]=new Set()
  requireOK(Array.isArray(b[k]))
  for(let o of b[k]){
   requireOK(o&&id(o.id)&&!s.has(o.id)&&typeof o.title==='string'&&o.title.trim()&&!Object.hasOwn(o,'__proto__'),'有重复编号或空标题')
   s.add(o.id)
  }
 }
 requireOK(Array.isArray(b.history)&&b.history.every(o=>o&&typeof o.title==='string')&&Number.isInteger(b.capacity)&&b.capacity>0&&Array.isArray(b.stages)&&b.stages.length&&b.stages.every(v=>[1,3,7].includes(v))&&new Set(b.stages).size===b.stages.length)
 for(let p of b.plans)requireOK(validDate(p.start)&&validDate(p.end)&&p.end>=p.start&&num(p.budget)&&num(p.original)&&num(p.goal)&&p.goal>0,'计划日期或目标无效')
 for(let w of b.works)requireOK(Object.hasOwn(templates,w.kind)&&(!w.plan||sets.plans.has(w.plan))&&(!w.ref||sets.posts.has(w.ref))&&(!w.passed||validDate(w.passed))&&(!w.versions||Array.isArray(w.versions)&&w.versions.every(v=>v&&typeof v.text==='string')),'作品关联无效')
 for(let x of b.posts){
  requireOK(sets.works.has(x.work)&&sets.accounts.has(x.account)&&validTime(x.at)&&(!x.actual||validTime(x.actual))&&Array.isArray(x.snaps),'发布单缺少作品、账号或时间')
  requireOK(x.snaps.every(r=>typeof r.note==='string'&&validDate(r.date)&&num(r.views)&&[1,3,7].includes(r.stage)&&Object.keys(fields).every(k=>r[k]==null||Number.isFinite(r[k])&&(k==='fans'||r[k]>=0))))
  requireOK(!x.actual||b.tasks.some(t=>t.post===x.id),'已发单缺少复盘任务')
 }
 const map=new Map(b.tasks.map(t=>[t.id,t]))
 for(let t of b.tasks){
  requireOK(validDate(t.due)&&validDate(t.start)&&t.start<=t.due&&num(t.min)&&num(t.spent)&&(!t.running||num(t.running))&&(!t.work||sets.works.has(t.work))&&(!t.plan||sets.plans.has(t.plan))&&['待办','进行中','已完成','受阻'].includes(t.status)&&(!done(t)||validTime(t.done)),'任务日期、工时或状态无效')
  if(t.cx){
   let c=t.cx
   requireOK(typeof c.run==='string'&&/^[0-9a-f]{32}$/.test(c.run)&&['web','data','analytics','favorites'].includes(c.type)&&['chat','running','review','blocked','accepted'].includes(c.state)&&Number.isInteger(c.limit)&&c.limit>=1&&c.limit<=20&&typeof c.scope==='string','采集记录无效')
   if(c.result||['accepted','review'].includes(c.state))cxParse(c,JSON.stringify({...c.result,run:c.run}))
  }
  if(t.log)requireOK(Array.isArray(t.log)&&t.log.every(l=>typeof l==='string'))
  if(t.post)requireOK(b.posts.some(x=>x.id===t.post&&x.actual&&t.work===x.work&&done(t)===x.snaps.some(r=>r.stage===t.stage))&&[1,3,7].includes(t.stage),'复盘任务与快照不一致')
  let seen=new Set([t.id]),node=t
  while(node.depends){requireOK(!seen.has(node.depends)&&map.has(node.depends),'前置任务无效或形成循环');seen.add(node.depends);node=map.get(node.depends)}
 }
 for(let f of b.flows)requireOK(Array.isArray(f.steps)&&f.steps.length&&f.steps.every(x=>x&&num(x.min)&&num(x.offset)&&typeof x.title==='string'))
 for(let x of b.jobs)requireOK(num(x.paid)&&num(x.amount)&&num(x.cost)&&x.paid<=x.amount&&validDate(x.due),'请检查商单的金额和日期')
 for(let x of b.accounts)requireOK(typeof x.platform==='string'&&x.platform.trim(),'缺少平台名称')
 for(let x of b.tasks)requireOK(!x.remind||validTime(x.remind),'请检查任务提醒时间')
 for(let k of ['jobs','assets','inbox','ideas'])for(let x of b[k])requireOK((!x.work||sets.works.has(x.work))&&(!x.due||validDate(x.due))&&(!x.expires||validDate(x.expires)))
 return true
}
function load(){
 raw=read(space);db=upgrade(raw?JSON.parse(raw):space==='demo'?demo():blank());validate(db)
 let s=JSON.stringify(db);if(raw!==s){put(space,s,raw);raw=s}
}
function save(next,msg='已保存到本机',entry=''){
 try{
  if(entry)db.history.unshift({time:now(),title:entry})
  db.history.length=Math.min(db.history.length,500)
  validate(db);let s=JSON.stringify(db);if(s!==raw)put(space,s,raw);raw=s
 }catch(e){db=JSON.parse(raw);warn('未能保存 · '+e.message);return false}
 modal.close();render();if(next)action(next);else warn(msg);return true
}
const parent=t=>t.work?work(t.work)?.plan:t.plan,waiting=t=>t.depends&&!done(find('tasks',t.depends)),elapsed=t=>t.spent+(t.running?Math.max(0,Math.floor((Date.now()-t.running)/60000)):0),rank=t=>['高','普通','低'].indexOf(t.priority),order=(a,b)=>done(a)-done(b)||a.due.localeCompare(b.due)||rank(a)-rank(b)||Number(!!a.running)*-1+Number(!!b.running)
function phase(w){
 let ps=posts(w.id)
 if(!w.begun&&!tasks(w.id).length&&!ps.length&&!w.passed)return '选题'
 if(pending(w.id).length)return '制作中'
 if(!w.passed||w.recheck)return '待自检'
 if(!ps.length||ps.some(x=>!x.actual))return '待发布'
 return db.tasks.some(t=>t.post&&t.work===w.id&&!done(t))?'待复盘':'已复盘'
}
const logTask=(t,what)=>{t.log=[now().replace('T',' ')+'  '+what,...(t.log||[])].slice(0,40)}
function stop(t){if(t.running){t.spent+=Math.max(1,Math.round((Date.now()-t.running)/60000));t.running=0}}
function progress(p){
 let ws=db.works.filter(w=>w.plan===p.id),ts=db.tasks.filter(t=>parent(t)===p.id),ps=db.posts.filter(x=>work(x.work)?.plan===p.id),inside=d=>range(p.start,p.end,d)
 return {ws,ts,ps,n:ps.filter(x=>x.actual&&inside(dt(x.actual))).length,o:ws.filter(w=>w.passed&&inside(w.passed)).length,minutes:sum(ts,elapsed),est:sum(ts,t=>t.min)}
}
const summary=(label,value,sub='')=>'<div class="stat"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong><small>'+esc(sub)+'</small></div>'
const selector=(key,optionsList,value,label)=>'<select class="select" id="'+key+'" aria-label="'+label+'">'+options(optionsList,value)+'</select>'
const numInput=(k,l,v,min=0,max=1000000)=>input(k,l,v,'number',true,'min="'+min+'" max="'+max+'"')
const check=(key,l,checked=false,required=false)=>'<label class="tick"><input type="checkbox" name="'+key+'" '+(checked?'checked ':'')+(required?'required':'')+'>'+esc(l)+'</label>'
const missing=(p)=>p&&p.at<now()&&!p.actual
const dayList=()=>Array.from({length:7},(_,i)=>add(week,i))
const exactPlan=()=>selector('planFilter',choices('plans','全部计划'),planFilter,'按计划筛选')
const dayNav=()=>'<div class="flex">'+btn('shift:-1','','back','key','上一周')+btn('shift:0','本周')+btn('shift:1','','next','key','下一周')+'</div>'
function switcher(key,list,value){return '<div class="switch">'+list.map(([k,n])=>btn(key+':'+k,n,'',value===k?'on':'')).join('')+'</div>'}
function pathPick(){if(native)window.chrome.webview.postMessage('select')}
if(native)window.chrome.webview.addEventListener('message',e=>{if(e.data.startsWith('cx\n')||e.data.startsWith('auto:'))return;if(e.data.startsWith('result:')){warn(e.data.slice(7));return}let a=modal.querySelector('[name=asset]');if(a)a.value=[a.value,e.data].filter(Boolean).join('\n')})

