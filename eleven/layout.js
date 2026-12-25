Object.assign(svg,{moon:'M19.5 15.7A9 9 0 0 1 8.3 4.5 8.6 8.6 0 1 0 19.5 15.7ZM16 3v5m-2.5-2.5h5M21 9v2m-1-1h2',auto:'M12 3a9 9 0 1 1-9 9 M3 4v6h6 M11 8l6 4-6 4z',ideas:svg.bulb,assets:'M3 6h7l2 2h9v12H3z M3 11h18',jobs:'M3 6h18v14H3z M9 6V3h6v3M3 11q9 5 18 0m-9 0v4',inbox:'M3 4h18v13H10l-6 4v-4H3zM7 9h10m-10 4h6',play:'M6 3v18l15-9z',pause:'M8 4v16m8-16v16',flow:'M5 3h5v5H5zM14 16h5v5h-5zM8 8v5h9v3'})
const pages={home:'今日总览',plan:'工作计划',work:'内容工作流',task:'任务跟踪',auto:'自动执行',ideas:'灵感选题',assets:'素材库',calendar:'发布日历',review:'数据复盘',accounts:'运营账号',inbox:'互动跟进',jobs:'商单管理',data:'数据与设置'}
function render(){
 document.documentElement.dataset.skin=skin
 let overdue=db.tasks.filter(over).length
 let nav=Object.entries(pages).map(([id,title],i)=>(i===5?'<div class="section">内容与运营</div>':id==='data'?'<div class="spacer"></div>':'')+btn('go:'+id,'<span>'+title+'</span>'+(id==='task'&&overdue?'<em>'+overdue+'</em>':''),id,'nav '+(view===id?'on':''),title)).join('')
 let h=new Date().getHours(),greet=h<6?'夜深了':h<11?'上午好':h<14?'中午好':h<18?'下午好':'晚上好',run=db.tasks.find(t=>t.running)
 $('#app').innerHTML=`<aside><div class="brand"><span class="logo"><svg viewBox="0 0 32 32"><path d="M5 12l6-4v17" fill="none" stroke="white" stroke-width="3.6"/><path d="M17 12l6-4v17" fill="none" stroke="#ffac69" stroke-width="3.6"/></svg></span><span>Eleven<small>工作台</small></span></div>${nav}
 ${btn('spaces','<span>'+(space==='demo'?'切换到我的空间':'打开演示空间')+'</span>','swap','nav','切换空间')}
 <div class="foot"><span class="dot"></span><span>${space==='demo'?'演示空间':'我的空间'} · 本机保存</span></div></aside>
 <main><header><div><h1 class="flex">${view==='home'?greet+' <span class="greeting-icon '+(h<6||h>=19?'night':'')+'">'+ic(h<6||h>=19?'moon':'sun')+'</span>':pages[view]}</h1><small>${md(today())} · ${weekday(today())}　${space==='demo'?'演示空间':'我的空间'}</small></div>
 <div class="tools">${alertItems().length?btn('alerts',String(alertItems().length),'clock','pill orange','待关注事项'):''}${run?btn('track:'+run.id,'<span id="ticker">'+dur(elapsed(run))+'</span>','pause','pill orange','暂停 '+run.title):''}
 ${btn('search','<span>搜索工作台</span><kbd>Ctrl K</kbd>','search','search','搜索工作台')}
 ${switcher('skin',[['soft','柔感硅胶'],['glass','液态玻璃']],skin)}${btn('create','新建','plus','main')}</div></header>
 ${({home,plan:plansPage,task:tasksPage,auto:autoPage,work:worksPage,calendar,review:reviews,accounts:accountsPage,data:dataPage,ideas:ideasPage,assets:assetsPage,jobs:jobsPage,inbox:inboxPage})[view]()}</main>`
}
function taskRow(t){
 let status=done(t)?'完成于 '+(dt(t.done)===t.due?t.done.slice(11):short(t.done)):over(t)?'已逾期 · '+t.status:waiting(t)?'等待前置':t.status
 let sub=t.status==='受阻'?t.cx?.error||t.reason:waiting(t)?find('tasks',t.depends).title:work(t.work)?.title||find('plans',t.plan)?.title||'日常运营'
 return `<div class="row ${done(t)?'done':''}">${btn('toggle:'+t.id,'',done(t)?'check':'','check '+(done(t)?'yes':''),t.post?'查看复盘':done(t)?'撤销完成':'完成任务')}
 ${btn('task:'+t.id,`<b class="clip">${esc(t.title)}</b><small class="clip"><span class="state ${done(t)?'good':over(t)||t.status==='受阻'?'warn':''}">${esc(status)}</span> · ${!done(t)&&t.priority==='高'?'高优先 · ':''}${view==='home'?'':md(t.due)+' · '}${esc(sub)}</small>`,'','grow')}
 ${view==='task'&&!modal.open?cxControl(t):''}<span class="stamp">${done(t)?(t.spent?dur(t.spent):''):t.running?'计时中':dur(t.min)}</span>
 ${!done(t)&&!t.post&&!waiting(t)?btn('track:'+t.id,'',t.running?'pause':'play','more',t.running?'暂停计时':'开始计时'):btn('task:'+t.id,'','more','more','详情')}</div>`
}
function homeWeek(){
 return Array.from({length:7},(_,i)=>add(mon(selected),i)).map(d=>{
  let tasks=db.tasks.filter(t=>t.due===d),count=tasks.length,completed=tasks.filter(done).length
  let status=count?(completed===count?'finished':'scheduled'):''
  const title=md(d)+' '+weekday(d)+(count?'，完成 '+completed+' / '+count+' 项':'，没有任务')
  return `<button type="button" data-act="day:${d}" class="day ${selected===d?'on ':''}${status}" aria-pressed="${selected===d}" ${d===today()?'aria-current="date"':''} aria-label="${title}" title="${title}"><span>${d===today()?'今天':weekday(d)}</span><b>${Number(d.slice(8))}</b><i></i></button>`
 }).join('')
}
function homeTarget(active){
 const metric=(label,n,total)=>`<span class="target-metric"><span>${label}</span><b>${n} <em>/ ${total||'—'}</em></b><i><i style="width:${total?Math.min(100,100*n/total):0}%"></i></i></span>`
 if(!active)return btn('planedit',`<span class="target-top">${ic('plan')}<b>制定本周计划</b>${ic('plus')}</span><small>设置原创和发布目标，在这里跟踪进度。</small>`,'','target-plan no-plan')
 let s=progress(active)
 return btn('plan:'+active.id,`<span class="target-top">${ic('plan')}<b class="clip">${esc(active.title)}</b>${ic('next')}</span>
 <span class="target-compare">${metric('原创',s.o,active.original)}${metric('实发',s.n,active.goal)}</span>`,'','target-plan')
}
function homeProgress(items,n,late){
 let count=items.length,finished=count>0&&count===n
 let remaining=sum(items.filter(t=>!done(t)),t=>Math.max(0,t.min-elapsed(t)))
 let spent=sum(items,elapsed),pctDone=finished?100:Math.min(99,pct(n,count)),label=selected===today()?'今日':md(selected)
 let active=find('plans',db.mainPlan)||db.plans.find(p=>range(p.start,p.end,selected))
 let detail=finished?(spent?`<span>${ic('clock')}用时 ${dur(spent)}</span>`:''):count?`<span>${ic('clock')}${remaining?'预计还需 '+dur(remaining):'剩余 '+(count-n)+' 项'}</span>`:link('taskadd','添加任务','plus')
 let status=finished?`<span class="all-done">${ic('check')}${count} 项全部完成</span>`:`<span>已完成 ${n} / ${count} 项</span>`
 let value=count?`<strong>${pctDone}<em>%</em></strong>${status}`:`<b>暂无任务</b>`
 return `<section class="panel meter overview">
 <div class="scenic">${lakeScene()}<div class="lake-info"><h2>${label}${count?'进度':'安排'}</h2>
 <div class="lake-reading"><div class="lake-number" aria-live="polite">${value}</div>
 <div class="lake-detail">${detail}${late?link('late',late+' 项逾期 ›'):''}</div></div></div></div>
 <div class="days" role="group" aria-label="本周日期">${homeWeek()}</div>
 ${homeTarget(active)}</section>`
}
function focusSuggestions(items){
 if(items.length>2||items.some(t=>!done(t)))return ''
 let upcoming=db.tasks.filter(t=>!done(t)&&t.due>selected).sort(order).slice(0,3)
 let ideas=db.ideas.filter(i=>!i.work&&i.state!=='暂存').slice(0,3)
 if(upcoming.length)return `<div class="up-next">${bar('<h3>接下来</h3>',link('go:task','全部任务 ›'))}${upcoming.map(t=>btn('task:'+t.id,ic('calendar')+'<span class="grow clip">'+esc(t.title)+'</span><small>'+md(t.due)+'</small>','','row')).join('')}</div>`
 if(ideas.length)return `<div class="up-next">${bar('<h3>待筛选的灵感</h3>',link('go:ideas','全部灵感 ›'))}${ideas.map(i=>btn('idea:'+i.id,ic('ideas')+'<span class="grow clip">'+esc(i.title)+'</span>'+ic('next'),'','row')).join('')}</div>`
 return ''
}
function home(){
 let items=db.tasks.filter(t=>t.due===selected).sort(order),n=items.filter(done).length,q=queue(),late=db.tasks.filter(over).length
 let pinned=work(db.featured),next=pinned&&pending(pinned.id).sort(order)[0]
 let extra=focusSuggestions(items)
 return `<div class="home">
 ${homeProgress(items,n,late)}
 <section class="panel focus">${bar('<h2>'+(selected===today()?'今日聚焦':md(selected)+'任务')+'</h2>',btn('taskadd','新建任务','plus'))}<div class="scroll">${items.map(taskRow).join('')||`<div class="focus-clear">${ic('calendar')}<span>${selected===today()?'今天':'当天'}没有到期任务</span></div>`}${extra}</div>
 ${pinned?btn('work:'+pinned.id,'<span>主推</span><b class="clip">'+esc(next?.title||pinned.title)+'</b>'+ic('next'),'','pin'):link('go:work','选择主推作品 ›')}</section>
 <section class="panel shortcuts">${bar('<h2>快捷操作</h2>',link('go:work','内容工作流 ›'))}<div class="quicklist">${[['idea','记灵感','pen'],['planedit','建计划','plan'],['workedit','新作品','work'],['postedit','排发布','calendar']].map(([a,l,k],i)=>btn(a,'<span class="tile c'+i+'">'+ic(k)+'</span>'+l,'','quick')).join('')}</div></section>
 <section class="panel queue">${bar('<h2>近期发布</h2>',link('go:calendar','发布日历 ›'))}${q.slice(0,2).map((x,i)=>btn('post:'+x.id,thumb(i)+'<div class="grow"><b class="clip">'+esc(x.title)+'</b><small class="clip">'+esc(acc(x.account))+'</small></div><span class="stamp '+(missing(x)?'warn':'')+'">'+(dt(x.at)===today()?'今天':x.at.slice(5,10))+' '+x.at.slice(11)+'</span>'+ic('next'),'','row')).join('')||empty('暂无待发内容','postedit','安排发布')}</section></div>
 `
}
function alertItems(){
 let a=[]
 for(let t of db.tasks)if(t.cx?.state==='review')a.push(['cx:'+t.id,'采集待验收 · '+t.title]);else if(!done(t)&&(over(t)||t.status==='受阻'||t.remind&&t.remind<=now()||t.post&&t.due<=today()))a.push(['task:'+t.id,(over(t)?'逾期':t.status==='受阻'?'受阻':'到期')+' · '+t.title])
 for(let x of queue())if(missing(x)||x.state==='失败'||pending(x.work).some(t=>t.due>dt(x.at)))a.push(['post:'+x.id,(x.state==='失败'?'发布失败':missing(x)?'待确认发布':'制作晚于排期')+' · '+x.title])
 for(let w of db.works)if(w.passed&&!posts(w.id).length)a.push(['work:'+w.id,'未排期 · '+w.title])
 for(let x of db.jobs)if(x.due<=today()&&x.paid<x.amount)a.push(['job:'+x.id,'应收款 · '+x.title])
 for(let x of db.inbox)if(x.due<=today()&&!x.closed)a.push(['contact:'+x.id,'待回复 · '+x.title])
 for(let x of db.assets)if(x.expires&&x.expires<=add(today(),7))a.push(['asset:'+x.id,'授权临期或已过期 · '+x.title])
 return a
}
