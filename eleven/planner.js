function weekGrid(mode){
 return '<div class="calendar"><div class="week">'+dayList().map(d=>{
 let ts=db.tasks.filter(t=>t.due===d&&(!planFilter||parent(t)===planFilter)).sort(order),ps=db.posts.filter(x=>dt(x.at)===d&&(!planFilter||work(x.work).plan===planFilter)&&(!accountFilter||x.account===accountFilter)).sort(sortAt)
 let load=sum(ts.filter(t=>!done(t)),t=>t.min)
 return '<div class="col '+(d===today()?'today':'')+'" data-day="'+d+'">'+btn((mode==='calendar'?'postday:':'taskday:')+d,weekday(d)+' '+d.slice(5),'','','点击添加')+
 (mode!=='calendar'?'<small class="'+(load>db.capacity?'warn':'')+'">'+(load>db.capacity?'超出 '+dur(load-db.capacity):load?'待做 '+dur(load):'空闲')+'</small>'+ts.map(t=>btn('task:'+t.id,'<b>'+esc(t.title)+'</b><small>'+esc(t.status)+' · '+dur(t.min)+'</small>','','slot '+(done(t)?'faded':over(t)?'risk':''))).join(''):'')+
 (mode!=='task'?ps.map(x=>btn('post:'+x.id,'<b>'+x.at.slice(11)+' '+esc(find('accounts',x.account).platform)+'</b><br>'+esc(x.title)+'<small>'+postStatus(x)+'</small>','','slot publish')).join(''):'')+'</div>'
 }).join('')+'</div></div>'
}
function weekPanel(mode){
 if(mode!=='task'&&period==='month')return monthPanel(mode)
 return panel(md(week)+' — '+md(add(week,6)),actions(mode==='task'?'':switcher('period',[['week','周'],['month','月']],period),dayNav()),'<div class="bar">'+exactPlan()+'<small>'+(mode==='calendar'?'点击日期安排发布':'点击日期添加任务 · 每日容量 '+dur(db.capacity)+' · 拖动任务可改期')+'</small></div>'+weekGrid(mode))
}
function plansPage(){
 let ps=db.plans.filter(p=>!filter||(filter==='进行中'?range(p.start,p.end,today()):filter==='未开始'?p.start>today():p.end<today()))
 return '<div class="stack">'+panel('目标与进展',actions(btn('weekly','本周报告','review'),mainBtn('planedit','新建计划')),filters(['进行中','未开始','已结束'])+(ps.map(p=>{
 let {o,n,minutes,ts}=progress(p)
 return btn('plan:'+p.id,'<div class="grow"><b class="clip">'+esc(p.title)+'</b><small>'+p.start+' 至 '+p.end+'</small></div>'+[['原创交付',o,p.original],['账号实发',n,p.goal],['已完成任务',ts.filter(done).length,ts.length]].map(([title,x,y])=>'<div class="mini"><small>'+title+'　'+x+' / '+y+'</small>'+meterbar(x,y)+'</div>').join('')+'<div class="stamp">用时 '+dur(minutes)+'</div>'+ic('next'),'','row planrow')
 }).join('')||empty('定一个周期和创作目标','planedit','建立计划')))+weekPanel('plan')+'</div>'
}
function weekly(){
 let end=add(week,6),inside=s=>range(week,end,dt(s)),ts=db.tasks.filter(t=>inside(t.due)&&(!planFilter||parent(t)===planFilter)),ws=db.works.filter(w=>!planFilter||w.plan===planFilter),ps=db.posts.filter(p=>ws.includes(work(p.work))&&p.actual&&inside(p.actual)),unfinished=ts.filter(t=>!done(t))
 let txt=[week+' 至 '+end+' · '+(planFilter?plan(planFilter):'全部计划'),'原创交付 '+ws.filter(w=>w.passed&&inside(w.passed)).length+' 件，实发 '+ps.length+' 条','本周到期任务 '+ts.filter(done).length+'/'+ts.length+'，预计 '+dur(sum(ts,t=>t.min))+'，已记录 '+dur(sum(ts,elapsed)),'','未完成与受阻',...unfinished.map(t=>t.due+'　'+t.title+' · '+t.status+' '+(t.reason||'')),'','账号实发与复盘',...ps.map(x=>acc(x.account)+'　'+x.title+' · '+(x.report?x.report.note:'待采集')),'','下周实验',...ps.map(x=>x.report?.idea).filter(Boolean)].join('\n')
 show('周报 · '+md(week),note(txt)+actions(btn('weekfile','导出文本','data')))
 modal.querySelector('button[data-act="weekfile"]').onclick=()=>download('Eleven-周报-'+week+'.txt',txt)
}
function planEdit(id,copy=false){
 let p=find('plans',id)||{},s=copy?add(p.end,1):p.start||week
 let end=copy?add(s,Math.round((date(p.end)-date(p.start))/86400000)):p.end||add(s,6)
 show(copy?'复制目标到下一周期':id?'编辑计划':'新建计划',input('title','计划名称',p.title)+actions(...['本周','本月','本季','本年'].map((x,i)=>btn('dates:'+i,x)))+pair(input('start','开始日期',s,'date'),input('end','结束日期',end,'date'))+pair(numInput('original','原创交付目标（件）',p.original??3),numInput('goal','各账号实发目标（条）',p.goal??5,1))+numInput('budget','投入预算（小时，0 表示不限）',p.budget??15)+area('note','栏目、目标受众与本期实验',p.note),f=>{
 if(f.end<f.start)return warn('结束日期不能早于开始日期')
 let key=upsert('plans',copy?'':id,{...f,goal:+f.goal,original:+f.original,budget:+f.budget});week=mon(f.start);month=f.start.slice(0,7);filter='';save('plan:'+key,'','设置计划 · '+f.title)
 })
}
function dates(i){
 let d=new Date(),m=d.getMonth(),y=d.getFullYear(),a=i===1?m:i===2?Math.floor(m/3)*3:0
 modal.querySelector('[name=start]').value=i?day(new Date(y,a,1)):mon(today())
 modal.querySelector('[name=end]').value=i?day(new Date(y,a+[0,1,3,12][i],0)):add(mon(today()),6)
}
function planDetail(id){
 let p=find('plans',id),{o,n,minutes,est,ts,ws}=progress(p)
 show(p.title,info(p.start+' 至 '+p.end+' · 预算 '+(p.budget?p.budget+' 小时':'不限'))+'<div class="metrics">'+summary('原创交付',o+' / '+p.original,'按通过自检计')+summary('账号实发',n+' / '+p.goal,'按实际发布计')+summary('累计工时',dur(minutes),'预估 '+dur(est))+'</div>'+(p.budget&&est>p.budget*60?info('预计超出预算 '+dur(est-p.budget*60)):'')+note(p.note)+actions(link('mainplan:'+id,db.mainPlan===id?'取消首页置顶':'首页置顶'),link('planedit:'+id,'编辑计划'),link('clone:'+id,'复制到下期'),link('showplan:'+id,'按周查看'))+
 bar('<h3>计划作品</h3>',link('under:'+id,'添加选题','plus'))+ws.map(workRow).join('')+bar('<h3>任务 '+ts.filter(done).length+'/'+ts.length+'</h3>',link('intask:'+id,'添加任务','plus'))+ts.sort(order).map(taskRow).join('')+(!ts.length&&!ws.length?actions(btn('remove:plans:'+id,'删除空计划')):''))
 modal.className='wide'
}
function tasksPage(){
 let list=db.tasks.filter(t=>(!planFilter||parent(t)===planFilter)&&(!priority||t.priority===priority)&&(!filter||(filter==='今天'?t.due===today():filter==='可开工'?!done(t)&&t.start<=today()&&!waiting(t)&&t.status!=='受阻':filter==='逾期'?over(t):filter==='待开始'?waiting(t):t.status===filter))).sort(order)
 let due=db.tasks.filter(t=>t.due===today()),remaining=sum(due.filter(t=>!done(t)),t=>t.min),used=sum(due,elapsed)
 return '<div class="stack"><div class="metrics">'+summary('今日到期',due.length+' 项','已完成 '+due.filter(done).length+' 项')+summary('待投入',dur(remaining),'每日容量 '+dur(db.capacity))+summary('今日到期任务用时',dur(used),remaining+used>db.capacity?'预计超出 '+dur(remaining+used-db.capacity):'计划内')+summary('逾期 / 受阻',db.tasks.filter(over).length+' / '+db.tasks.filter(t=>t.status==='受阻').length,'全部任务')+'</div>'+
 panel('任务中心',actions(btn('cxqueue','Codex 采集','flow'),switcher('taskmode',[['list','清单'],['week','周视图']],taskMode),btn('repeat','周期任务'),mainBtn('taskadd','新建任务')),taskMode==='list'?'<div class="bar">'+filters(['今天','可开工','逾期','待办','进行中','受阻','已完成'])+'<div class="flex">'+exactPlan()+selector('priority',[['','全部优先级'],'高','普通','低'],priority,'优先级')+'</div></div>'+(list.map(taskRow).join('')||empty('暂无匹配任务')):'<small>按截止日期排程。预计用时超出容量时，建议改期或拆分。</small>')+(taskMode==='week'?weekPanel('task'):'')+'</div>'
}
const descendants=id=>{let out=[],ids=new Set([id]);for(let i=0;i<=out.length;i++){let x=i?out[i-1].id:id;for(let t of db.tasks)if(t.depends===x&&!ids.has(t.id)){out.push(t);ids.add(t.id)}}return out}
function taskEdit(id,wid='',pid='',d=selected){
 let t=find('tasks',id)||{},deps=id?descendants(id):[]
 if(t.cx?.state==='running'&&t.cx.run===activeRun)return cxOpen(t.id)
 if(t.post)return postDetail(t.post)
 let source=t.work||wid
 show(id?'任务详情':'新建任务',(source?link('work:'+source,'所属作品 · '+esc(work(source).title)+' ›'):'')+pair(input('title','任务名称',t.title),ownerField(t))+pair(input('work','关联作品',source,choices('works','独立任务'),false),input('plan','独立任务所属计划',t.plan||pid,choices('plans','未归计划'),false))+
 pair(input('start','计划开工',t.start||d,'date'),input('due','截止日期',t.due||d,'date'))+pair(input('priority','优先级',t.priority||'普通',['高','普通','低']),input('status','状态',t.status||'待办',['待办','进行中','受阻','已完成']))+
 pair(numInput('min','预计分钟',t.min??30),numInput('spent','已用分钟',elapsed({...t,spent:t.spent||0})))+
 pair(input('depends','前置任务',t.depends,[['','无前置任务'],...db.tasks.filter(a=>a.id!==id&&!a.post&&!deps.includes(a)).map(a=>[a.id,a.title])],false),input('remind','提醒时间（可选）',t.remind,'datetime-local',false))+
 input('reason','受阻原因 / 交付要求',t.reason,'text',false)+(t.log?.length?'<details><summary>变更记录 · '+t.log.length+'</summary>'+note(t.log.join('\n'))+'</details>':'')+(id?actions(link('remove:tasks:'+id,'删除任务'),!done(t)||t.cx?link('cx:'+id,'Codex · '+cxState(t),'flow'):''):''),
 f=>{
 if(id&&t.done!==find('tasks',id)?.done)return warn('任务已更新，请重新打开。')
 if(t.cx&&['review','chat'].includes(t.cx.state)&&done(f))return warn('请通过 Codex 采集面板验收结果，或先取消交接。')
 if(f.status==='受阻'&&!f.reason)return warn('请写明受阻原因')
 if(f.start>f.due)return warn('开工日不能晚于截止日')
 if(f.depends&&!done(find('tasks',f.depends))&&['进行中','已完成'].includes(f.status))return warn('请先完成前置任务')
 if(!done(f)&&deps.some(done))return warn('后续步骤已完成，请先撤销后续步骤或新增返工任务')
 if(f.work)f.plan=''
 let delta=id?Math.round((date(f.due)-date(t.due))/86400000):0
 if(delta&&deps.some(x=>!done(x)))shiftChain(deps,delta,t.work)
 if(delta&&t.remind&&f.remind===t.remind)f.remind=add(dt(t.remind),delta)+t.remind.slice(10)
 if(f.work&&!done(f)&&work(f.work).passed)work(f.work).recheck=true
 let key=upsert('tasks',id,{...f,min:+f.min,spent:+f.spent,running:t.running&&f.status==='进行中'?Date.now():0,done:done(f)?t.done||now():'',prev:done(f)&&!done(t)?t.status||'待办':''})
 logTask(find('tasks',key),f.status+' · 截止 '+f.due+' · '+f.spent+' 分钟')
 save(f.collector!=='me'&&!done(f)&&!f.depends&&!t.running?'cx:'+key:wid?'work:'+wid:pid?'plan:'+pid:'','任务已保存',f.title+' · '+f.status)
 })
 modal.className='wide'
 let w=modal.querySelector('[name=work]'),p=modal.querySelector('[name=plan]');w.onchange=()=>{p.disabled=!!w.value;if(w.value)p.value=work(w.value).plan||''};w.onchange()
 if(!id){let start=modal.querySelector('[name=start]'),due=modal.querySelector('[name=due]');due.onchange=()=>{if(start.value>due.value)start.value=due.value}}
}
function shiftChain(deps,delta,wid){
 let open=deps.filter(t=>!done(t));if(!open.length)return
 let msg=open.map(t=>t.title+'　'+t.due+' → '+add(t.due,delta)).join('\n')
 let dates=queue().filter(x=>x.work===wid).map(x=>x.title+' · '+short(x.at))
 if(confirm('一并移动以下后续任务吗？取消则只改当前任务。\n'+msg+'\n发布排期不变。\n'+dates.join('\n')))for(let t of open){moveDate(t,delta)}
}
function moveDate(t,delta){
 t.due=add(t.due,delta);t.start=add(t.start,delta);if(t.remind)t.remind=add(dt(t.remind),delta)+t.remind.slice(10);logTask(t,'改期至 '+t.due)
}
function toggleTask(t){
 if(t.cx&&!done(t)&&['running','chat','review'].includes(t.cx.state))return cxOpen(t.id)
 if(t.post)return postDetail(t.post)
 if(!done(t)&&waiting(t))return warn('请先完成「'+find('tasks',t.depends).title+'」')
 if(done(t)&&descendants(t.id).some(done))return warn('请先撤销已完成的后续任务，或新增返工项')
 stop(t)
 if(done(t)){if(t.work&&work(t.work).passed)work(t.work).recheck=true;t.status=t.prev==='进行中'?'进行中':'待办';t.done=''}
 else{t.prev=t.status;t.status='已完成';t.done=now()}
 logTask(t,t.status)
 save(modal.open&&t.work?'work:'+t.work:'',t.status,t.title+' · '+t.status)
}
function track(t){
 if(t.cx&&['running','chat','review'].includes(t.cx.state))return cxOpen(t.id)
 if(done(t)||waiting(t))return warn('请先完成前置任务')
 if(t.running)stop(t)
 else{db.tasks.filter(x=>x.running).forEach(stop);t.running=Date.now();t.status='进行中'}
 let s=t.running?'开始计时':'暂停计时';logTask(t,s);save(modal.open&&t.work?'work:'+t.work:'',s,t.title+' · '+s)
}

function monthPanel(mode){
 let first=month+'-01',base=mon(first),last=day(new Date(+month.slice(0,4),+month.slice(5),0)),size=Math.ceil(((date(last)-date(base))/86400000+1)/7)*7
 let cells=Array.from({length:size},(_,i)=>{let d=add(base,i),ts=db.tasks.filter(t=>t.due===d&&(!planFilter||parent(t)===planFilter)),ps=db.posts.filter(x=>dt(x.at)===d&&(!planFilter||work(x.work).plan===planFilter)&&(!accountFilter||x.account===accountFilter))
 return '<div class="col '+(d===today()?'today':'')+(d.startsWith(month)?'':' faded')+'" data-day="'+d+'">'+btn((mode==='calendar'?'postday:':'taskday:')+d,Number(d.slice(8))+'','','datekey','添加到 '+d)+(mode==='calendar'?'':ts.map(t=>btn('task:'+t.id,esc(t.title),'','slot clip '+(done(t)?'faded':over(t)?'risk':''),t.title)).join(''))+ps.map(x=>btn('post:'+x.id,x.at.slice(11)+' '+esc(x.title),'','slot publish clip',acc(x.account)+' · '+x.title)).join('')+'</div>'}).join('')
 return panel(month.replace('-',' 年 ')+' 月',actions(switcher('period',[['week','周'],['month','月']],period),btn('month:-1','','back','key','上月'),btn('month:0','本月'),btn('month:1','','next','key','下月')),bar(exactPlan(),'<small>点击日期添加 · 点击条目查看详情</small>')+'<div class="calendar"><div class="months">'+'一二三四五六日'.split('').map(d=>'<b>周'+d+'</b>').join('')+cells+'</div></div>')
}
function recurring(){
 show('安排周期任务',pair(input('title','任务名称'),ownerField({}))+pair(related(''),input('plan','独立任务所属计划',planFilter,choices('plans','未归计划'),false))+pair(input('first','首次执行',today(),'date'),input('cycle','重复周期','每周',['每天','工作日','每周','每月']))+pair(numInput('times','生成次数',4,2,60),numInput('min','每次预计分钟',30,1,1440))+'<div id="repeatPreview"></div><small>一次生成多项独立任务。更改某一天不影响其他日期。关联作品时归入作品所属计划。</small>',f=>{
 let dates=calc(f),group=uid();if(f.work&&work(f.work).passed)work(f.work).recheck=true
 for(let due of dates)db.tasks.push({id:uid(),title:f.title,work:f.work,plan:f.work?'':f.plan,group,collector:f.collector,start:due,due,priority:'普通',min:+f.min,spent:0,status:'待办',done:''})
 week=mon(dates[0]);filter=priority=planFilter='';save('','已生成 '+dates.length+' 项任务','周期任务 · '+f.title+' × '+dates.length)
 },'生成周期任务')
 function calc(f){let d=f.first,ds=[],start=date(d)
 for(let i=0;i<Math.min(60,+f.times);i++){
 if(f.cycle==='工作日')while([0,6].includes(date(d).getDay()))d=add(d,1)
 if(f.cycle==='每月'){let last=new Date(start.getFullYear(),start.getMonth()+i+1,0);last.setDate(Math.min(last.getDate(),start.getDate()));d=day(last)}
 ds.push(d);d=add(d,f.cycle==='每周'?7:1)
 }return ds}
 let form=modal.querySelector('form');form.oninput=()=>{let f=Object.fromEntries(new FormData(form));if(!f.first)return;let ds=calc(f);$('#repeatPreview').innerHTML=info(ds.slice(0,6).join('　')+(ds.length>6?' … 至 '+ds.at(-1):''))};form.oninput()
}
