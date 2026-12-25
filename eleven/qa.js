window.test=(ok,msg)=>{if(!ok)throw Error(msg)}
window.hit=a=>{let button=[...(modal.open?modal:document).querySelectorAll('[data-act]')].find(x=>x.dataset.act===a);test(button,'找不到 '+a);button.click()}
window.submit=values=>{let f=modal.querySelector('form');test(f,'没有表单');for(let [k,v] of Object.entries(values)){let el=f.elements.namedItem(k);test(el,'找不到字段 '+k);if(el.type==='checkbox')el.checked=!!v;else el.value=v}test(f.checkValidity(),[...f.querySelectorAll(':invalid')].map(x=>x.name+' '+x.validationMessage).join(','));f.requestSubmit();test(!$('#err')?.textContent,$('#err')?.textContent)}
window.dismiss=()=>{if(modal.open)modal.close()}
test(native&&native.Read(space)===raw&&validate(db),'没有连接数据库')
test($('#app .meter')&&skin==='soft','首页')
test(document.querySelector('.brand').clientHeight<70,'名称溢出')
// ---
hit('skin:glass')
// ---
hit('skin:soft');hit('go:work')
// ---
hit('go:plan')
// ---
hit('go:task')
// ---
hit('go:review')
// ---
hit('spaces');test(space==='mine'&&!db.tasks.length,'工作区未隔离')
hit('go:accounts')
for(let platform of ['抖音','小红书']){hit('account');submit({platform,title:'实验号'})}
hit('go:plan');hit('planedit');hit('dates:1');submit({title:'月度计划',goal:'2',original:1})
let p=db.plans[0];hit('under:'+p.id);submit({title:'测试视频',script:'测试脚本',deadline:add(today(),3)})
let w=db.works[0]
hit('start:'+w.id);submit({})
test(db.tasks.length===4&&db.tasks[3].due===w.deadline,'倒排失败')
hit('toggle:'+db.tasks[1].id);test(!done(db.tasks[1]),'依赖失效')
hit('track:'+db.tasks[0].id);test(db.tasks[0].running,'计时失败')
hit('track:'+db.tasks[0].id);test(db.tasks[0].spent>0,'停止失败')
for(let t of db.tasks)hit('toggle:'+t.id)
test(phase(w)==='待自检','自检状态错误')
hit('pass:'+w.id);submit({k0:true,k1:true,k2:true});test(w.passed,'检查未通过')
// ---
let w=db.works[0]
for(let a of db.accounts){
 hit('schedule:'+w.id);submit({account:a.id})
 let x=db.posts[0];hit('publish:'+x.id);submit({actual:add(today(),-8)+'T12:00',confirm:true})
 test(x.actual,'发布未登记');hit('work:'+w.id)
}
test(db.tasks.length===10&&phase(w)==='待复盘','复盘数量错误')
test(progress(db.plans[0]).o===1,'原创交付重复计数')
for(let x of db.posts){
 hit('post:'+x.id)
 for(let stage of [1,3,7]){hit('report:'+x.id+':'+stage);submit({date:add(dt(x.actual),stage),views:stage*500,likes:10,comments:2,saves:6,shares:2,fans:-1,note:'测试结论',idea:'下次实验'})}
 test(x.snaps.length===3&&x.report.views===3500,'快照未新增')
 hit('work:'+w.id)
}
test(phase(w)==='已复盘','流程未完结');hit('post:'+db.posts[0].id);hit('derive:'+db.posts[0].id);submit({})
test(db.works.length===2,'复盘转新选题')
dismiss();hit('go:review');hit('csvout')
// ---
hit('go:work');hit('flows');hit('flow:图文');hit('addstep');modal.querySelector('.stepdef:last-child input').value='归档';submit({title:'归档流程'})
test(db.flows[0].steps.length===4,'模板未保存')
dismiss();hit('go:task');hit('taskadd');submit({title:'独立受阻任务',status:'受阻',reason:'原片不全',due:add(today(),-1),start:add(today(),-1)})
hit('filter:逾期');test(document.body.innerText.includes('原片不全'),'逾期筛选')
hit('go:inbox');hit('contact');submit({title:'如何运镜？'});hit('contact:'+db.inbox[0].id);hit('fromcontact:'+db.inbox[0].id);submit({})
test(db.ideas.length===1,'互动转灵感失败')
hit('go:assets');hit('asset');submit({title:'测试素材',asset:'C:/sample.mp4'})
hit('go:jobs');hit('job');submit({title:'样本项目',client:'匿名',amount:'2000',paid:'500',cost:'200'})
test(db.jobs[0].paid===500&&db.assets.length===1,'商单或素材')
hit('go:data');hit('export')
// ---
hit('history');test(modal.querySelectorAll('.row').length>5,'没有本地历史');modal.querySelector('button.row').click();test(modal.innerText.includes('确认恢复'),'历史预览失败')
submit({ok:true});test(db.jobs.length===0,'恢复版本失败')
for(let k in pages){action('go:'+k);test(document.body.scrollWidth<=innerWidth+1,'过宽 '+k)}
test(!window.fault,JSON.stringify(window.fault))
test(validate(JSON.parse(native.Read('mine'))),'数据校验失败')
action('go:calendar')

// ---
hit('period:month')
test(document.querySelectorAll('.months .col').length>=28,'月视图')
hit('month:1');hit('month:-1');hit('period:week');hit('go:task');hit('repeat');submit({title:'复核月计划',times:'4',first:'2026-01-31',cycle:'每月'})
test(db.tasks.at(-3).due==='2026-02-28','月末日期错误')
hit('go:plan');hit('weekly');hit('weekfile');dismiss()
test(!window.fault,JSON.stringify(window.fault))
hit('go:data');test(native.History('mine').split('|').length===25,'自动版本数量错误')
// ---
let orig=JSON.parse(raw)
try{let bad=JSON.parse(raw);bad.tasks[1].depends=bad.tasks[1].id;validate(bad);throw Error('未拦截')}catch(e){test(e.message!=='未拦截','循环依赖错误')}
test(native.Read('mine')===raw,'未保存完整记录')
let legacy=blank();legacy.plans=[{id:'oldP',title:'旧版计划',goal:2,start:today(),end:add(today(),2)}]
restore(JSON.stringify(legacy));submit({ok:true});test(db.plans[0].id==='oldP','旧版导入')
restore(JSON.stringify(orig));submit({ok:true})
test(db.tasks.length===15,'恢复后任务丢失')
test(!window.fault,JSON.stringify(window.fault))

// ---
let w=db.works[1]
action('work:'+w.id);hit('batch:'+w.id);try{submit({a0:true,a1:true})}catch(e){test(e.message.includes('相同时间'),'冲突提示错误')}
test(posts(w.id).length===2,'未拦截冲突')
submit({a0:true,a1:true,time0:add(today(),2)+'T16:00',time1:add(today(),2)+'T19:00'})
test(posts(w.id).length===4,'批量排期未生成')
dismiss();hit('go:task');hit('filter:可开工');test(!window.fault,JSON.stringify(window.fault))
action('go:work');hit('flows');hit('flow:'+db.flows[0].id);test(document.querySelectorAll('.stepdef').length===4,'无法编辑模板');dismiss()
hit('go:plan');hit('period:month');test(document.querySelectorAll('.months .col').length>=28,'制作月历')
test(validate(db)&&native.Read('mine')===raw,'保存失败')
