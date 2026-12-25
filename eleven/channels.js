function postEdit(id,wid='',d=today()){
 let x=find('posts',id)||{},w=work(x.work||wid)||db.works[0]
 if(!w)return show('先创建一件作品',note('发布单需要关联选题或作品。')+mainBtn('workedit','新建选题'))
 if(!db.accounts.length)return show('先添加运营账号',note('选择发布平台时需要一个账号名称。')+mainBtn('firstaccount:'+w.id,'添加账号'))
 let sent=!!x.actual
 show(id?'编辑发布单':'安排发布',(sent?info(esc(acc(x.account))+' · 已发布'):input('work','作品',w.id,db.works.map(t=>[t.id,t.title]))+input('account','平台账号',x.account,db.accounts.map(t=>[t.id,acc(t.id)]))+input('at','计划时间',x.at||d+'T18:00','datetime-local'))+
 input('title','平台标题',x.title||w.title)+area('copy','平台文案 / 话题',x.copy??w.script)+(sent?actualFields(x):input('state','准备状态',x.state||'待发布',['待发布','草稿','失败'])+input('reason','备注或失败原因',x.reason,'text',false)+'<small>保存后进入本机排期，需自行前往平台发布。</small>'),f=>{
 if(!sent&&db.posts.some(p=>p.account===f.account&&p.at===f.at&&p.id!==id))return warn('同一账号在这个时间已有排期，请调整时间。')
 if(sent){if(f.actual>now())return warn('实发时间不能晚于现在');if(x.snaps.some(r=>r.date<dt(f.actual)))return warn('实发日不能晚于已保存的快照日期');for(let t of db.tasks.filter(t=>t.post===id&&!done(t)))t.start=t.due=add(dt(f.actual),t.stage)}
 let key=upsert('posts',id,{...f,...(id?{}:{actual:'',url:'',report:null,snaps:[]})});if(!sent){week=mon(f.at.slice(0,10));month=f.at.slice(0,7)}save('post:'+key,'','保存发布单 · '+f.title)
 })
 if(!sent)modal.querySelector('[name=work]').onchange=e=>{let w=work(e.target.value);modal.querySelector('[name=title]').value=w.title;modal.querySelector('[name=copy]').value=w.script||''}
}
const actualFields=x=>input('actual','实际发布时间',x.actual||now(),'datetime-local',true,'max="'+now()+'"')+input('url','作品链接（可选）',x.url,'url',false)
function postStatus(x){
 return x.actual?db.tasks.some(t=>t.post===x.id&&!done(t))?'待复盘':'已复盘':x.state==='失败'?'失败':missing(x)?'到期待确认':x.state||'待发布'
}
function postRow(x){return btn('post:'+x.id,'<div class="grow"><b class="clip">'+esc(x.title)+'</b><small class="clip">'+esc(acc(x.account))+' · '+short(x.actual||x.at)+'</small></div><span class="state '+(x.actual?'good':missing(x)?'warn':'')+'">'+esc(postStatus(x))+'</span>'+ic('next'),'','row')}
function calendar(){
 return '<div class="stack">'+weekPanel('calendar')+panel('发布记录',actions(selector('accountFilter',[['','全部账号'],...db.accounts.map(x=>[x.id,acc(x.id)])],accountFilter,'选择账号'),mainBtn('postedit','安排发布')),filters(['未发布','已发布','失败'])+(db.posts.filter(x=>(!planFilter||work(x.work).plan===planFilter)&&(!accountFilter||x.account===accountFilter)&&(!filter||(filter==='未发布'?!x.actual:filter==='已发布'?x.actual:x.state==='失败'&&!x.actual))).sort((a,b)=>!!a.actual-!!b.actual||(a.actual?b.actual.localeCompare(a.actual):sortAt(a,b))).map(postRow).join('')||empty('暂无发布记录')))+'</div>'
}
function postDetail(id){
 let x=find('posts',id),w=work(x.work),block=pending(x.work).length,child=db.works.find(w=>w.ref===id)
 let rs=db.tasks.filter(t=>t.post===id).sort((a,b)=>a.stage-b.stage)
 show(x.title,info(esc(acc(x.account))+' · '+esc(postStatus(x))+'<br>计划 '+x.at.replace('T',' ')+(x.actual?'<br>实发 '+x.actual.replace('T',' '):''))+link('work:'+x.work,'查看作品与任务 ›')+note(x.copy)+note(x.url)+note(x.reason)+actions(btn('postedit:'+id,'编辑发布单'),x.copy?btn('copy:'+id,'复制文案'):'',x.actual?'':btn('remove:posts:'+id,'取消排期','','pill warn'))+
 (!x.actual?(block?info('还需完成 '+block+' 项制作任务。'):!w.passed||w.recheck?actions(mainBtn('pass:'+w.id,'先完成成品自检')):actions(mainBtn('publish:'+id,'确认已在平台发布'))):
 '<h3>数据快照</h3>'+note(x.hypothesis)+rs.map(t=>{let r=x.snaps.find(r=>r.stage===t.stage)
 return btn('report:'+id+':'+t.stage,'<div class="grow"><b>第 '+t.stage+' 天　'+esc(r?.date||t.due)+'</b><small>'+(r?r.views.toLocaleString()+' 次 · 互动率 '+rate(r)+' · '+esc(r.note):'待录入')+'</small></div>'+ic('next'),'','row')}).join('')+
 (x.report?actions(btn(child?'work:'+child.id:'derive:'+id,child?'查看衍生选题':'复盘转新选题')):'')))
}
function publish(id){
 let x=find('posts',id),w=work(x.work)
 if(x.actual||pending(x.work).length||!w.passed||w.recheck)return postDetail(id)
 show('确认实发',info(esc(x.title)+' · '+esc(acc(x.account)))+actualFields(x)+check('confirm','我已在该账号实际发出此作品',false,true)+'<small>此操作只登记结果，自动安排发布后第 '+db.stages.join('、')+' 天复盘。</small>',f=>{
 if(f.actual>now())return warn('实发时间不能晚于现在')
 Object.assign(x,{actual:f.actual,url:f.url,hypothesis:w.test||'',state:'已发布'})
 for(let stage of db.stages){
 let due=add(dt(x.actual),stage)
 db.tasks.push({id:uid(),title:'第 '+stage+' 天复盘 · '+x.title,work:x.work,post:id,due,start:due,priority:'普通',status:'待办',done:'',stage,min:15,spent:0})
 }
 save('post:'+id,'','发布 · '+acc(x.account)+' · '+x.title)
 },'登记并安排复盘')
}
function record(x,data){
 let r={...data,time:now()}
 x.snaps=x.snaps.filter(y=>y.stage!==r.stage)
 x.snaps.push(r);x.snaps.sort((a,b)=>a.date.localeCompare(b.date)||a.stage-b.stage)
 x.report=x.snaps.at(-1)
 let t=db.tasks.find(t=>t.post===x.id&&t.stage===r.stage)
 if(t&&!done(t)){t.status='已完成';t.done=now();logTask(t,'保存快照')}
}
function report(id,stage){
 let x=find('posts',id),r=x.snaps.find(v=>v.stage===stage)||{},due=db.tasks.find(t=>t.post===id&&t.stage===stage).due
 show('第 '+stage+' 天复盘',info(esc(x.title)+' · '+esc(acc(x.account))+'<br>计划采集 '+due)+input('date','实际统计日期',r.date||today(),'date',true,'min="'+dt(x.actual)+'" max="'+today()+'"')+(()=>{let t=db.tasks.find(t=>t.post===id&&t.stage===stage);return '<div class="cxblock">'+link('cx:'+t.id,'Codex · '+cxState(t),'flow')+(t.cx?.result?note(t.cx.result.summary):'')+'</div>'})()+'<div class="pair">'+Object.entries(fields).map(([k,v])=>input(k,v+(k==='views'?'':'（选填）'),r[k],'number',k==='views',(k==='fans'?'':'min="0" ')+'step="1" max="999999999999"')).join('')+'</div>'+area('note','结论与改进方向',r.note||db.tasks.find(t=>t.post===id&&t.stage===stage&&t.cx?.state==='accepted')?.cx.result.summary,true)+input('idea','下次实验（可选）',r.idea,'text',false)+'<small>填累计值。同一实际统计日只保存一个节点，零播放或互动项缺失时不显示互动率。</small>',f=>{
 if(x.snaps.some(y=>y.stage!==stage&&y.date===f.date))return warn('该统计日已有快照，请修改已有节点或选择其他日期。')
 for(let k in fields)f[k]=f[k]===''?null:Number(f[k])
 record(x,{...f,stage});save('post:'+id,'','复盘 · 第 '+stage+' 天 · '+x.title)
 })
}
function reviews(){
 let all=db.posts.filter(x=>x.actual&&(!accountFilter||accountFilter===x.account)).sort((a,b)=>b.actual.localeCompare(a.actual))
 let ts=db.tasks.filter(t=>t.post&&!done(t)&&all.some(x=>x.id===t.post)).sort(order)
 let rs=all.filter(x=>x.report)
 return '<div class="stack">'+panel('复盘日程 · '+ts.length,actions(selector('accountFilter',[['','所有账号'],...db.accounts.map(a=>[a.id,acc(a.id)])],accountFilter,'统计账号'),btn('csvout','导出统计表'),btn('csvin','导入 CSV')),'<div class="metrics">'+summary('已实发',all.length+' 条','按账号计')+summary('待采集',ts.length+' 次',ts.filter(t=>t.due<=today()).length+' 次已到期')+summary('最新播放 / 阅读',sum(rs,x=>x.report.views).toLocaleString(),'累计值相加，未去重')+'</div>'+(ts.map(t=>btn('report:'+t.post+':'+t.stage,'<div class="grow"><b class="clip">'+esc(t.title)+'</b><small>'+esc(acc(find('posts',t.post).account))+'</small></div><span class="'+(over(t)?'warn':'')+'">'+t.due+'</span>'+ic('next'),'','row')).join('')||empty('暂无待采集数据')))+
 panel('作品表现','<small>按实际统计日期比较累计值</small>',rs.map(x=>btn('post:'+x.id,'<div class="grow"><b class="clip">'+esc(x.title)+'</b><small class="clip">'+esc(acc(x.account))+' · '+esc(x.report.note)+'</small></div><div><b>'+x.snaps.map(r=>r.views.toLocaleString()).join(' → ')+'</b><small>互动率 '+rate(x.report)+' · 净增粉 '+(x.report.fans??'—')+'</small></div>'+ic('next'),'','row')).join('')||empty('回填数据后在这里比较增长'))+'</div>'
}
const csvCols=['发布单ID','账号','作品','节点天数','统计日期',...Object.values(fields),'结论','下次实验']
function csvout(){
 let rows=[csvCols]
 for(let t of db.tasks.filter(t=>t.post)){
  let x=find('posts',t.post),r=x.snaps.find(v=>v.stage===t.stage)||{}
  if(accountFilter&&x.account!==accountFilter)continue
  rows.push([x.id,acc(x.account),x.title,t.stage,r.date||t.due,...Object.keys(fields).map(k=>r[k]),r.note,r.idea])
 }
 download('Eleven-数据快照-'+today()+'.csv','\ufeff'+rows.map(row=>row.map(v=>'"'+(typeof v==='string'&&/^[\s]*[=@+\-]/.test(v)?"'":'')+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n'))
}
function parseCsv(str){
 let rows=[],row=[],v='',inside=false
 for(let i=0;i<str.length;i++){let c=str[i]
 if(c==='"'){if(inside&&str[i+1]==='"'){v+='"';i++}else inside=!inside}
 else if(!inside&&c===','){row.push(v);v=''}
 else if(!inside&&c==='\n'){row.push(v.trimEnd());if(row.some(x=>x))rows.push(row);row=[];v=''}
 else v+=c}
 if(inside)throw Error('引号未闭合')
 return rows
}
$('#csv').onchange=async e=>{
 let file=e.target.files[0];e.target.value='';if(!file)return
 try{
 let [head,...rows]=parseCsv((await file.text()).replace(/^\ufeff/,'')+'\n')
 requireOK(head?.join()===csvCols.join(),'请先导出统计表，保留表头、发布单 ID 和节点，再填写数据。')
 let preview=JSON.parse(raw),updated=0,created=0,skip=0,dates=new Set()
 for(let row of rows){
 if(!row[5]){skip++;continue}
 let [id,,,stage,d]=row;stage=+stage
 let x=preview.posts.find(x=>x.id===id&&x.actual)
 requireOK(x&&preview.tasks.some(t=>t.post===id&&t.stage===stage)&&validDate(d)&&d>=dt(x.actual)&&d<=today(),'作品、节点或日期无效 · '+row[2])
 requireOK(!dates.has(id+':'+stage)&&!x.snaps.some(r=>r.date===d&&r.stage!==stage),'重复日期或节点 · '+row[2]);dates.add(id+':'+stage)
 let r={stage,date:d,note:row[11]||'CSV 导入',idea:row[12]||''}
 Object.keys(fields).forEach((k,i)=>{let val=row[5+i];r[k]=val?Number(val):null;requireOK(r[k]==null||Number.isSafeInteger(r[k])&&(k==='fans'||r[k]>=0),'指标无效 · '+row[2])})
 x.snaps.some(y=>y.stage===stage)?updated++:created++
 record(x,r)
 }
 validate(preview)
 show('导入快照',info('新增 '+created+' 条，覆盖 '+updated+' 条，跳过空行 '+skip+' 条。')+'<small>匹配依据为发布单 ID 与节点天数。同节点旧数据会被覆盖。</small>',()=>{db=preview;save('','快照已导入','导入快照 '+(created+updated)+' 条')},'确认导入')
 }catch(err){warn(err.message)}
}

function batch(wid){
 let w=work(wid)
 show('多账号排期',info(esc(w.title)+' · 勾选要分发的账号，分别设置发布时间。每个账号会生成一份独立文案。')+db.accounts.map((a,i)=>'<div class="pair">'+check('a'+i,acc(a.id))+input('time'+i,'计划时间',today()+'T18:00','datetime-local')+'</div>').join('')+area('copy','共用文案，可在发布单单独修改',w.script),f=>{
 let selected=db.accounts.map((a,i)=>f['a'+i]?{id:uid(),account:a.id,work:wid,title:w.title,at:f['time'+i],copy:f.copy,actual:'',state:'待发布',url:'',report:null,snaps:[]}:null).filter(Boolean)
 if(!selected.length)return warn('请选择账号')
 let collision=selected.find(o=>db.posts.some(x=>x.account===o.account&&x.at===o.at))
 if(collision)return warn(acc(collision.account)+' 已有相同时间的排期')
 db.posts.push(...selected);save('work:'+wid,'','批量安排 '+selected.length+' 条发布 · '+w.title)
 },'生成发布单')
}

