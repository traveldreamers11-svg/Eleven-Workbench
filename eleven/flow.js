const stages=['选题','制作中','待自检','待发布','待复盘','已复盘']
function workRow(w){
 let ts=tasks(w.id),ps=posts(w.id)
 return btn('work:'+w.id,'<div class="grow"><b class="clip">'+esc(w.title)+'</b><small class="clip">'+esc(w.kind)+' · '+esc(plan(w.plan))+' · 任务 '+ts.filter(done).length+'/'+ts.length+' · 实发 '+ps.filter(x=>x.actual).length+'/'+ps.length+'</small></div><span class="tag">'+phase(w)+'</span>'+ic('next'),'','row')
}
function worksPage(){
 let ws=db.works.filter(w=>!planFilter||w.plan===planFilter)
 return '<div class="stack">'+panel('作品与选题',actions(exactPlan(),switcher('mode',[['board','看板'],['list','列表']],workMode),btn('flows','流程模板','flow'),mainBtn('workedit','新建作品')),workMode==='list'?filters(stages)+(ws.filter(w=>!filter||phase(w)===filter).map(workRow).join('')||empty('暂无匹配作品')):'<small>勾选步骤、通过自检、登记实发和填写复盘后，作品自动进入下一阶段。点击卡片继续工作。</small>')+
 (workMode==='board'?'<div class="board">'+stages.map((s,i)=>{
 let group=ws.filter(w=>phase(w)===s)
 return '<section class="lane"><div class="bar"><h3><i class="phase p'+i+'"></i>'+s+'</h3><b>'+group.length+'</b></div>'+group.map(w=>{
 let ts=tasks(w.id),todo=pending(w.id).sort(order),next=todo.find(t=>!waiting(t))||todo[0],ps=posts(w.id),event=ps.filter(x=>!x.actual).sort(sortAt)[0],review=db.tasks.filter(t=>t.work===w.id&&t.post&&!done(t)).sort(order)[0]
 let tip=['启动制作流程',next?.title,'检查成品与授权',event?acc(event.account):'安排发布',review?.title,'查看复盘结论'][i]
 let due=[w.deadline,next?.due,w.deadline,event?.at,review?.due,''][i]
 return btn('work:'+w.id,'<small>'+esc(w.kind)+(db.featured===w.id?' · 主推':'')+'</small><b>'+esc(w.title)+'</b>'+meterbar(ts.filter(done).length,ts.length)+'<small>'+esc(tip)+'</small><div class="meta"><span class="'+(due&&dt(due)<today()?'warn':'')+'">'+(due?short(due):'')+'</span><span>'+(next?.status==='受阻'?'受阻':i>=3?'发布 '+ps.filter(x=>x.actual).length+'/'+ps.length:'任务 '+ts.filter(done).length+'/'+ts.length)+'</span></div>','','piece')
 }).join('')+(!group.length?'<small>暂无作品</small>':'')+'</section>'
 }).join('')+'</div>':'')+'</div>'
}
function workEdit(id,pid='',ref='',idea=''){
 let w=work(id)||{},r=find('posts',ref),i=find('ideas',idea)
 show(id?'编辑作品':ref?'复盘转选题':'新建作品',input('title','选题标题',w.title||r?.report?.idea||i?.title)+pair(input('kind','内容形式',w.kind||'短视频',Object.keys(templates)),input('plan','所属计划',w.plan??pid,choices('plans','暂不关联'),false))+
 pair(input('column','栏目 / 系列',w.column||i?.topic,'text',false),input('deadline','交稿日',w.deadline,'date',false))+
 area('brief','受众、切入点、来源',w.brief||(r?'来自《'+r.title+'》的复盘 · '+r.report.note:i?[i.note,i.source].join('\n'):''))+area('script','脚本 / 分镜 / 母稿',w.script)+area('asset','工程路径、成片与授权说明',w.asset)+(native?link('pick','选择本机文件','assets'):'')+input('test','发前假设 · 想验证什么？',w.test,'text',false),f=>{
 if(id&&w.plan!==f.plan&&posts(id).some(x=>x.actual)&&!confirm('更改计划会调整历史统计，继续吗？'))return
 if(id&&w.script&&f.script!==w.script)w.versions=[{text:w.script,time:now()},...(w.versions||[])].slice(0,12)
 if(id&&w.passed&&(f.script!==w.script||f.asset!==w.asset||f.title!==w.title))w.recheck=true
 let key=upsert('works',id,{...f,...(id?{}:{begun:false,ref})});if(i)i.work=key
 if(planFilter&&f.plan!==planFilter)planFilter='';filter='';save('work:'+key,'','保存作品 · '+f.title)
 })
 modal.className='wide'
}
function workDetail(id){
 let w=work(id),ts=tasks(id),ps=posts(id),assets=db.assets.filter(x=>x.work===id),status=phase(w)
 let moves={'选题':['start:','启动'+w.kind+'流程'],'制作中':['for:','加制作任务'],'待自检':['pass:','成品自检'],'待发布':['schedule:','安排发布'],'待复盘':['go:','数据复盘'],'已复盘':['schedule:','追加分发']}
 let [act,label]=moves[status]
 show(w.title,'<div class="trail">'+stages.map(x=>'<span class="'+(x===status?'current':'')+'">'+x+'</span>').join('')+'</div>'+
 bar('<small>'+esc(w.kind)+' · '+esc(plan(w.plan))+(w.deadline?' · 交稿 '+w.deadline:'')+'</small>',link('feature:'+id,db.featured===id?'取消主推':'首页主推'))+
 actions(btn('workedit:'+id,'编辑稿件','pen'),!w.begun&&ts.length?btn('start:'+id,'添加模板步骤'):'',mainBtn(act+(act==='go:'?'review':id),label))+
 (w.ref?link('post:'+w.ref,'查看来源复盘 ›'):'')+note(w.brief)+
 '<details><summary>脚本、素材与历史版本（'+(w.versions?.length||0)+'）</summary>'+note(w.script)+note(w.asset)+note(w.test)+(w.versions||[]).map((v,j)=>'<details><summary>'+esc(v.time)+'</summary>'+note(v.text)+link('revert:'+id+':'+j,'恢复此稿')+'</details>').join('')+'</details>'+
 bar('<h3>制作任务 '+ts.filter(done).length+' / '+ts.length+'</h3>',link('for:'+id,'加任务','plus'))+meterbar(ts.filter(done).length,ts.length)+ts.map(taskRow).join('')+
 bar('<h3>素材 · '+assets.length+'</h3>',link('attach:'+id,'关联素材','plus'))+assets.map(x=>smallRow('asset',x,x.kind)).join('')+
 bar('<h3>发布单 · '+ps.length+'</h3>',actions(db.accounts.length>1?link('batch:'+id,'批量排期','work'):'',link('schedule:'+id,'安排发布','calendar')))+ps.map(postRow).join('')+
 (w.passed?'<small>首次自检通过 '+w.passed+' · '+esc(w.checknote||'')+'</small>':'')+
 actions(w.begun&&!ts.length?btn('start:'+id,'重新套用模板'):'',!ts.length&&!ps.length?btn('remove:works:'+id,'移除作品'):''))
 modal.className='wide'
}
function pass(id){
 let w=work(id)
 if(pending(id).length)return warn('还有制作任务未完成')
 show('成品自检',info(esc(w.title))+['核对标题、脚本和事实来源','已检查封面、字幕与导出版本','确认素材授权、隐私和发布范围'].map((s,i)=>check('k'+i,s,false,true)).join('')+area('checknote','交付说明 / 审片意见',w.checknote)+input('passed','本次交付日',today(),'date',true,'max="'+today()+'"')+link('for:'+id,'未通过，创建返工任务','plus'),f=>{
 w.passed=w.passed||f.passed;w.recheck=false;w.checknote=f.checknote;save('work:'+id,'','成品过检 · '+w.title)
 },'通过自检')
}
function flows(){
 show('工作流模板',info('步骤包含任务名称、第几天执行和预计分钟。修改后只作用于新流程。')+[...Object.keys(templates).map(kind=>({id:kind,title:kind+' · 内置',steps:stepList(kind)})),...db.flows].map(f=>btn('flow:'+f.id,'<div class="grow"><b>'+esc(f.title)+'</b><small>'+f.steps.length+' 步 · '+dur(sum(f.steps,x=>x.min))+'</small></div>'+ic('next'),'','row')).join('')+actions(mainBtn('flow','新建模板')))
}
function flowEdit(id){
 let u=find('flows',id),builtin=Object.hasOwn(templates,id),steps=u?.steps||stepList(builtin?id:'短视频')
 let row=x=>'<div class="stepdef"><input required maxlength="180" aria-label="步骤" value="'+esc(x.title)+'"><input required type="number" aria-label="第几天" min="1" max="365" value="'+(Number(x.offset)+1)+'"><input required type="number" aria-label="分钟" min="1" max="1440" value="'+Number(x.min)+'">'+btn('cutstep','','close','more','删除步骤')+'</div>'
 show(u?'编辑模板':builtin?'基于内置模板创建副本':'新建模板',input('title','模板名称',u?.title||(builtin?id+' · 副本':''))+'<small>步骤名称　　　　　　　　　　第几天　　分钟</small><div id="steps">'+steps.map(row).join('')+'</div>'+link('addstep','添加步骤','plus')+(u?link('remove:flows:'+id,'删除模板'):''),f=>{
 let entries=[...modal.querySelectorAll('.stepdef')].map(el=>{let [t,d,m]=el.querySelectorAll('input');return {title:t.value.trim(),offset:+d.value-1,min:+m.value}})
 if(!entries.length||entries.some((x,i)=>!x.title||i&&x.offset<entries[i-1].offset))return warn('至少保留一步，按执行天数升序填写')
 upsert('flows',u?.id,{...f,steps:entries});save('flows','','保存模板 · '+f.title)
 })
 modal.querySelector('[data-act=addstep]').onclick=()=>$('#steps').insertAdjacentHTML('beforeend',row({title:'',offset:+(modal.querySelector('.stepdef:last-child input[type=number]')?.value||1)-1,min:30}))
}
function start(id){
 let w=work(id)
 if(w.begun&&tasks(id).length)return workDetail(id)
 let choices=Object.keys(templates).map(k=>[k,k+' · 内置']).concat(db.flows.map(f=>[f.id,f.title]))
 const calc=f=>{let list=find('flows',f.template)?.steps||stepList(f.template),base=f.way==='倒排交稿日'?add(f.date,-list.at(-1).offset):f.date;return list.map(x=>({...x,due:add(base,x.offset)}))}
 show('启动工作流',input('template','流程模板',w.kind,choices)+pair(input('way','排程方式',w.deadline?'倒排交稿日':'从开工日开始',['从开工日开始','倒排交稿日']),input('date','基准日期',w.deadline||today(),'date'))+check('chain','按顺序设置前置任务',true)+'<div id="preview"></div>',f=>{
 let prev='',list=calc(f);w.begun=true;w.deadline=list.at(-1).due
 for(let step of list){let key=uid();db.tasks.push({id:key,title:step.title,work:id,due:step.due,start:step.due,min:step.min,spent:0,depends:f.chain?prev:'',priority:'普通',status:'待办',done:''});prev=key}
 save('work:'+id,'','启动流程 · '+w.title)
 },'生成任务')
 let form=modal.querySelector('form');form.onchange=()=>{let f=Object.fromEntries(new FormData(form));if(!f.date)return;let list=calc(f)
 $('#preview').innerHTML=info(list.map(x=>x.due+'　'+esc(x.title)+' · '+dur(x.min)).join('<br>'))+'<small>合计 '+dur(sum(list,x=>x.min))+(list[0].due<today()?' · 部分任务将立即逾期':'')+'</small>'};form.onchange()
}
