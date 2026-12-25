function smallRow(type,x,text){
 return btn(type+':'+x.id,'<div class="grow"><b class="clip">'+esc(x.title)+'</b><small class="clip">'+esc(text)+'</small></div>'+ic('next'),'','row')
}
function accountsPage(){return panel('运营账号',mainBtn('account','添加账号'),db.accounts.map(a=>smallRow('account',{...a,title:acc(a.id)},db.posts.filter(x=>x.account===a.id&&x.actual).length+' 条已发 · '+(a.note||'未填写定位'))).join('')||empty('添加第一个账号，无需密码','account','添加账号'))}
function ideasPage(){
 return panel('灵感收件箱',mainBtn('idea','记灵感'),filters(['待筛选','已立项','暂存'])+(db.ideas.filter(i=>!filter||filter===(i.work?'已立项':i.state||'待筛选')).map(i=>'<div class="row">'+btn('idea:'+i.id,'<b class="clip">'+esc(i.title)+'</b><small class="clip">'+esc([i.topic,i.source,i.note].filter(Boolean).join(' · ')||'未分类')+'</small>','','grow')+(i.work?btn('work:'+i.work,'进入作品'):btn('convert:'+i.id,'转为作品','plus'))+'</div>').join('')||empty('记下一个问题、一句开场或一个镜头','idea','添加灵感')))
}
function idea(id,from){
 let i=find('ideas',id)||{},c=find('inbox',from)
 show('选题灵感',input('title','一句话选题',i.title||c?.title)+pair(input('topic','栏目 / 标签',i.topic,'text',false),input('state','状态',i.state||'待筛选',['待筛选','暂存']))+input('source','参考来源或对标链接',i.source||c?.source,'text',false)+area('note','受众问题、差异化角度与成本',i.note||c?.note)+(id?link('remove:ideas:'+id,'删除灵感'):''),f=>{
 let key=upsert('ideas',id,f);if(c)c.idea=key;save('','已存入灵感收件箱','记录灵感 · '+f.title)
 })
}
function assetsPage(){
 return panel('素材索引',mainBtn('asset','添加素材'),filters(['原片','工程','封面','成片','音频','文档'])+'<small>只记录原文件位置与授权信息。素材文件保留在原目录。</small>'+(db.assets.filter(x=>!filter||x.kind===filter).map(x=>smallRow('asset',x,[x.kind,work(x.work)?.title,x.expires?'授权至 '+x.expires:'',x.tags,x.asset].filter(Boolean).join(' · '))).join('')||empty('还没有符合条件的素材','asset','添加素材')))
}
const related=id=>input('work','关联作品',id,choices('works','暂不关联'),false)
function assetEdit(id,wid){
 let x=find('assets',id)||{}
 show('素材信息',input('title','素材名称',x.title)+pair(input('kind','类型',x.kind,['原片','工程','封面','成片','音频','文档']),related(x.work||wid))+area('asset','本地路径或来源链接',x.asset,true)+(native?link('pick','选取本地文件','assets'):'')+pair(input('tags','标签',x.tags,'text',false),input('expires','授权到期（可选）',x.expires,'date',false))+area('note','使用范围与授权备注',x.note)+(id?link('remove:assets:'+id,'移除索引，保留文件'):''),f=>{upsert('assets',id,f);save(wid?'work:'+wid:'','已记录素材','素材 · '+f.title)})
}
function inboxPage(){return panel('读者互动',mainBtn('contact','记录互动'),filters(['待回复','已处理'])+(db.inbox.filter(x=>!filter||filter===(x.closed?'已处理':'待回复')).map(x=>smallRow('contact',x,[x.closed?'已处理':'待回复 · '+x.due,x.source,x.note].filter(Boolean).join(' · '))).join('')||empty('记录高频问题与待跟进线索','contact','添加记录')))}
function contact(id){
 let x=find('inbox',id)||{}
 show('读者互动',input('title','问题或线索摘要',x.title)+input('source','渠道 / 来源',x.source,'text',false)+pair(related(x.work),input('due','跟进日期',x.due||today(),'date'))+area('note','回复与跟进内容',x.note)+check('closed','已处理',x.closed)+(id?actions(link('remove:inbox:'+id,'删除'),x.idea&&find('ideas',x.idea)?link('idea:'+x.idea,'查看灵感'):link('fromcontact:'+id,'将已保存内容转灵感')):''),f=>{upsert('inbox',id,{...f,closed:!!f.closed});save('','已记录','互动 · '+f.title)})
}
const money=n=>'¥'+n.toLocaleString('zh-CN',{maximumFractionDigits:2})
function jobsPage(){
 let arr=db.jobs,total=sum(arr,j=>j.amount),paid=sum(arr,j=>j.paid)
 return '<div class="stack"><div class="metrics">'+summary('合同额',money(total))+summary('已到账',money(paid))+summary('应收',money(total-paid))+summary('制作成本',money(sum(arr,j=>j.cost)))+'</div>'+panel('商单与回款',mainBtn('job','新建商单'),arr.map(x=>smallRow('job',x,[x.client,x.state,'待收 '+money(x.amount-x.paid),'收款日 '+x.due].join(' · '))).join('')||empty('尚未添加合作项目','job','新建商单'))+'</div>'
}
function jobEdit(id){
 let j=find('jobs',id)||{}
 const cash=(k,l)=>input(k,l,j[k]||0,'number',true,'min="0" step="0.01" max="100000000"')
 show('商单管理',input('title','合作项目',j.title)+pair(input('client','客户',j.client),input('state','阶段',j.state,['洽谈','签约','制作','待审','已交付','已结束']))+related(j.work)+pair(cash('amount','合同额（元）'),cash('paid','已到账（元）'))+pair(cash('cost','成本（元）'),input('due','收款日期',j.due||today(),'date'))+area('note','交付清单与验收要求',j.note)+(id?link('remove:jobs:'+id,'删除商单'):''),f=>{if(+f.paid>+f.amount)return warn('到账金额高于合同额');upsert('jobs',id,{...f,paid:+f.paid,cost:+f.cost,amount:+f.amount});save('','已保存','商单 · '+f.title)})
}
function dataPage(){
 let name=space==='demo'?'演示空间':'我的空间'
 return '<div class="stack">'+panel(name,actions(btn('spaces','切换空间','swap'),btn('settings','工作偏好')),info('当前有 '+db.plans.length+' 项计划、'+db.works.length+' 件作品、'+db.tasks.length+' 个任务、'+db.posts.length+' 条发布单。两个空间分别保存。')+
 '<p>每日容量 '+dur(db.capacity)+'　·　新发布单在第 '+db.stages.join('、')+' 天安排复盘</p><small>任务提醒、待回复和收款提示在工作台内显示。关闭软件后计时中的任务继续按时间差累计，请离开前暂停。</small>')+
 panel('备份与恢复',native?link('folder','打开数据目录 ›'):'','<p>'+(native?'SQLite · '+esc(native.PathInfo())+'<small>每个空间保存最近 25 个版本。每天第一次修改前在 Backups 目录保存原数据，保留最近 14 个有修改的日期。</small>':'浏览器预览 · 仅保存到当前浏览器，不与桌面版共享。')+'</p><p class="muted">备份包含当前空间的文字和文件路径，不包含素材原文件。支持导入旧版映序 JSON，确认后替换当前空间。</p>'+actions(btn('import','导入备份'),native?btn('history','恢复历史版本'):'',mainBtn('export','导出 JSON')))+
 panel('操作记录','<small>最近 50 条</small>',db.history.slice(0,50).map(x=>'<div class="row"><span class="stamp">'+esc(short(x.time))+'</span><span class="clip">'+esc(x.title)+'</span></div>').join('')||empty('暂无变更记录'))+'</div>'
}
function settings(){
 show('工作偏好',numInput('capacity','每日可用分钟',db.capacity,1,1440)+'<h3>新发布单复盘时间</h3>'+[1,3,7].map(i=>check('s'+i,'发布后第 '+i+' 天',db.stages.includes(i))).join('')+'<small>至少选一项，历史排期不变。</small>',f=>{
 let s=[1,3,7].filter(i=>f['s'+i]);if(!s.length)return warn('至少选择一个复盘节点')
 db.stages=s;db.capacity=+f.capacity;save('','偏好已保存','调整复盘时间与每日容量')
 })
}
function restore(text){
 try{
 let b=upgrade(JSON.parse(text.replace(/^\ufeff/,'')));validate(b)
 show('确认恢复',info('备份包含 '+b.works.length+' 件作品，'+b.tasks.length+' 项任务，'+b.posts.length+' 条发布单。')+check('ok','替换当前'+(space==='demo'?'演示空间':'我的空间')+'的全部记录',false,true),()=>{db=b;planFilter=accountFilter=filter='';save('','已恢复备份','恢复数据')},'确认恢复')
 }catch(e){warn('无法导入 · '+e.message)}
}
function versions(){
 show('恢复历史版本',info('点击旧版本可预览数量，确认后恢复。最新 25 个版本存放在本机数据库中。')+native.History(space).split('|').slice(1).map(item=>{let i=item.indexOf(':');return btn('restore:'+item.slice(0,i),esc(item.slice(i+1))+' · 版本 '+item.slice(0,i),'clock','row')}).join(''))
}
function download(name,s){
 if(native){window.chrome.webview.postMessage('save\n'+name+'\n'+s);return}
 let url=URL.createObjectURL(new Blob([s],{type:'application/octet-stream'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
$('#upload').onchange=async e=>{let file=e.target.files[0];e.target.value='';if(file)restore(await file.text())}
function search(){
 show('搜索工作台','<input id="query" placeholder="搜索作品、任务、脚本、素材、商单" aria-label="搜索内容"><div id="results"></div>')
 let q=$('#query');q.oninput=()=>{let s=q.value.trim().toLowerCase()
 $('#results').innerHTML=Object.entries({works:['work','作品'],tasks:['task','任务'],plans:['plan','计划'],ideas:['idea','灵感'],accounts:['account','账号'],posts:['post','发布单'],assets:['asset','素材'],jobs:['job','商单'],inbox:['contact','互动']}).flatMap(([k,[a,t]])=>db[k].filter(x=>[x.title,x.platform,x.note,x.brief,x.script,x.asset,x.copy,x.report?.note,x.reason,x.tags,x.client,x.source].join(' ').toLowerCase().includes(s)).map(x=>btn(a+':'+x.id,'<span class="tag">'+t+'</span><span class="grow clip">'+esc(k==='accounts'?acc(x.id):x.title)+'</span>'+ic('next'),'','row'))).slice(0,100).join('')||empty('未找到匹配结果')};q.oninput();q.focus()
}
