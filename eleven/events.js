function remove(k,id){
 let x=find(k,id)
 if(k==='tasks'&&x.post||k==='posts'&&x.actual)return warn('已发和复盘记录需要保留')
 if(k==='tasks'&&descendants(id).length)return warn('请先解除后续任务的依赖')
 if(k==='works'&&(tasks(id).length||posts(id).length||[...db.jobs,...db.assets,...db.inbox].some(a=>a.work===id)))return warn('请先处理关联任务、发布、素材、互动和商单')
 if(k==='accounts'&&db.posts.some(a=>a.account===id))return warn('账号已被发布单引用')
 if(!confirm('确定移除「'+x.title+'」？'))return
 db[k]=db[k].filter(y=>y.id!==id)
 if(k==='works')for(let i of db.ideas)if(i.work===id)i.work=''
 if(planFilter===id)planFilter=''
 save('','已移除','移除 · '+x.title)
}
function action(a){
 let [k,id,arg]=a.split(':'),t=find('tasks',id),x=find('posts',id),w=work(id)
 if((activeRun||executing)&&['spaces','restore','import','csvin'].includes(k))return warn('采集运行中，请等候回传或先停止任务。')
 if(k==='remove'&&id==='tasks'&&activeRun&&find('tasks',arg)?.cx?.run===activeRun)return warn('请先停止此项采集。')
 switch(k){
 case 'auto':autoAction(id,arg);break
 case 'autolink':autoForm(id,'',arg,$('#cxscope')?.value.trim()||'');break
 case 'cxqueue':cxQueue();break
 case 'cxtask':taskEdit('','',planFilter,today());modal.querySelector('[name=collector]').value='web';break
 case 'cx':cxOpen(id);break
 case 'cxedit':cxOpen(id,true);break
 case 'cxcopy':cxCopy();break
 case 'cxchat':cxStart(id,true);break
 case 'cxrun':cxStart(id,false);break
 case 'cxstop':window.chrome.webview.postMessage('cxstop\n'+activeRun);break
 case 'cxpaste':cxReceive(t,$('#cxpaste').value,'',true);break
 case 'cxaccept':cxAccept(t);break
 case 'cxreset':if(confirm('撤回此次交接并保留原任务？')){delete t.cx;t.status='待办';t.collector='me';logTask(t,'撤回 Codex 交接');save('','已撤回')}break
 case 'go':view=id;filter=accountFilter=planFilter=priority='';week=mon(today());month=today().slice(0,7);period='week';selected=today();modal.close();render();window.scrollTo(0,0);break
 case 'close':modal.close();break
 case 'skin':skin=id;put('skin',id);render();break
 case 'spaces':if(db.tasks.some(t=>t.running))return warn('请先暂停计时，再切换空间');space=space==='demo'?'mine':'demo';put('space',space);load();action('go:home');break
 case 'search':search();break
 case 'day':selected=id;render();$('.day[aria-pressed="true"]')?.focus({preventScroll:true});break
 case 'shift':week=+id?add(week,7*Number(id)):mon(today());render();break
 case 'filter':filter=id==='全部'?'':id;render();break
 case 'mode':workMode=id;filter='';render();break
 case 'taskmode':taskMode=id;filter='';render();break
 case 'late':action('go:task');taskMode='list';filter='逾期';render();break
 case 'create':show('新建',[['idea','灵感','ideas'],['workedit','选题 / 作品','pen'],['taskadd','任务','task'],['planedit','工作计划','plan'],['postedit','发布排期','calendar'],['account','运营账号','accounts'],['asset','素材','assets'],['contact','读者互动','inbox'],['job','商单','jobs']].map(([a,l,i])=>btn(a,l,i,'row')).join(''));break
 case 'alerts':show('待关注',alertItems().map(([a,s])=>btn(a,s,'clock','row')).join(''));break
 case 'weekly':weekly();break
 case 'repeat':recurring();break
 case 'period':period=id;if(id==='month')month=add(week,3).slice(0,7);else week=mon(month===today().slice(0,7)?today():month+'-01');render();break
 case 'month':month=+id?day(new Date(+month.slice(0,4),+month.slice(5)-1+Number(id),1)).slice(0,7):today().slice(0,7);render();break
 case 'dates':dates(+id);break
 case 'plan':planDetail(id);break
 case 'mainplan':db.mainPlan=db.mainPlan===id?'':id;save('plan:'+id);break
 case 'planedit':planEdit(id);break
 case 'clone':planEdit(id,true);break
 case 'showplan':action('go:plan');planFilter=id;let p=find('plans',id);week=mon(range(p.start,p.end,today())?today():p.start);render();$('.calendar').scrollIntoView({block:'center'});break
 case 'under':workEdit('',id);break
 case 'workedit':workEdit(id,planFilter);break
 case 'work':workDetail(id);break
 case 'revert':if(confirm('将此版本恢复为母稿？当前母稿会进入历史版本。')){let v=w.versions.splice(+arg,1)[0];w.versions.unshift({text:w.script||'',time:now()});w.script=v.text;w.recheck=!!w.passed;save('work:'+id,'','恢复母稿 · '+w.title)}break
 case 'feature':db.featured=db.featured===id?'':id;save('work:'+id);break
 case 'pass':pass(id);break
 case 'start':start(id);break
 case 'flows':flows();break
 case 'flow':flowEdit(id);break
 case 'remove':remove(id,arg);break
 case 'task':taskEdit(id);break
 case 'taskadd':taskEdit('','',planFilter,view==='home'?selected:today());break
 case 'taskday':taskEdit('','',planFilter,id);break
 case 'intask':taskEdit('','',id,today());break
 case 'for':taskEdit('',id,'',today());break
 case 'toggle':toggleTask(t);break
 case 'track':track(t);break
 case 'account':accountEdit(id);break
 case 'firstaccount':accountEdit('','schedule:'+id);break
 case 'postday':postEdit('','',id);break
 case 'postedit':postEdit(id);break
 case 'batch':batch(id);break
 case 'schedule':postEdit('',id);break
 case 'post':postDetail(id);break
 case 'publish':publish(id);break
 case 'report':report(id,+arg);break
 case 'derive':workEdit('','',id);break
 case 'copy':if(navigator.clipboard)navigator.clipboard.writeText(x.copy).then(()=>{let b=modal.querySelector('[data-act^="copy:"]');if(b)b.textContent='已复制'}).catch(()=>warn('请选择文字手动复制'));else{let a=document.createElement('textarea');a.value=x.copy;modal.append(a);a.select();let ok=document.execCommand('copy');a.remove();warn(ok?'已复制':'请手动复制')}break
 case 'idea':idea(id);break
 case 'convert':workEdit('','','',id);break
 case 'fromcontact':idea('',id);break
 case 'contact':contact(id);break
 case 'asset':assetEdit(id);break
 case 'attach':assetEdit('',id);break
 case 'job':jobEdit(id);break
 case 'pick':pathPick();break
 case 'settings':settings();break
 case 'folder':window.chrome.webview.postMessage('folder');break
 case 'history':versions();break
 case 'restore':restore(native.Previous(space,id));break
 case 'export':download('Eleven-'+space+'-'+now().replace(':','')+'.json',JSON.stringify(db,null,2));break
 case 'import':$('#upload').click();break
 case 'csvout':csvout();break
 case 'csvin':$('#csv').click();break
 }
}
document.addEventListener('click',e=>{let a=e.target.closest('[data-act]');if(!a)return;if(a.dataset.act==='cutstep')a.closest('.stepdef').remove();else action(a.dataset.act)})
document.addEventListener('change',e=>{let k=e.target.id,v=e.target.value;if(k==='accountFilter')accountFilter=v;else if(k==='planFilter')planFilter=v;else if(k==='priority')priority=v;else return;render()})
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!modal.open){e.preventDefault();search()}})
document.addEventListener('keydown',e=>{
 if(modal.open||e.altKey||e.metaKey||e.ctrlKey||!e.target.closest('.overview .day'))return
 let steps={ArrowLeft:-1,ArrowRight:1,Home:0,End:6}
 if(!Object.hasOwn(steps,e.key))return
 e.preventDefault()
 let target=add(e.key.startsWith('Arrow')?selected:mon(selected),steps[e.key])
 if(mon(target)===mon(selected))action('day:'+target)
})
document.addEventListener('pointerdown',e=>{let b=e.target.closest('.slot[data-act^="task:"]');if(b)b.draggable=true})
document.addEventListener('dragstart',e=>{let b=e.target.closest('.slot[data-act^="task:"]');if(b)e.dataTransfer.setData('application/eleven',b.dataset.act.slice(5))})
document.addEventListener('dragover',e=>{if(e.target.closest('[data-day]')&&e.dataTransfer.types.includes('application/eleven'))e.preventDefault()})
document.addEventListener('drop',e=>{
 e.preventDefault();let col=e.target.closest('[data-day]'),t=find('tasks',e.dataTransfer.getData('application/eleven'))
 if(!col||!t||col.dataset.day===t.due)return
 if(done(t)||t.post)return warn('已完成任务和复盘节点不支持拖动')
 let delta=Math.round((date(col.dataset.day)-date(t.due))/86400000)
 shiftChain(descendants(t.id),delta,t.work);moveDate(t,delta);save('','已改期至 '+t.due,'改期 · '+t.title)
})
try{
 space=read('space')==='mine'?'mine':'demo';skin=read('skin')==='glass'?'glass':'soft';load();autoInit();render()
 let alerted=new Set(),alertCount=alertItems().length
 setInterval(()=>{
  if(modal.open)return
  let count=alertItems().length;if(count!==alertCount){alertCount=count;render()}
  let run=db.tasks.find(t=>t.running)
  if(run&&$('#ticker'))$('#ticker').textContent=dur(elapsed(run))
  if(lastDay!==today()){if(selected===lastDay)selected=today();lastDay=today();render()}
  for(let t of db.tasks)if(!done(t)&&t.remind&&t.remind<=now()&&!alerted.has(t.id+t.remind)){alerted.add(t.id+t.remind);warn('任务提醒 · '+t.title);break}
 },15000)
}catch(e){console.error(e);$('#app').innerHTML='<section class="panel" style="grid-column:1/-1"><h2>无法载入本机数据</h2><p>'+esc(e.message)+'</p><p>请保留原数据库并检查备份。</p></section>'}
