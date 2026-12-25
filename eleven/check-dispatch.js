window.test=(v,m)=>{if(!v)throw Error(m)}
window.hit=a=>{let b=[...(modal.open?modal:document).querySelectorAll('[data-act]')].find(x=>x.dataset.act===a);test(b,'no action '+a);b.click()}
window.set=(name,v)=>{let el=modal.querySelector('[name="'+name+'"]');el.value=v;el.dispatchEvent(new Event('change'))}
window.finish=()=>modal.querySelector('form').requestSubmit()
window.hiddenInputs=()=>test(['upload','csv'].every(id=>{let el=document.getElementById(id);return el.hidden&&getComputedStyle(el).display==='none'&&!el.getClientRects().length}),'导入控件外露')
window.newTask=(name,mode)=>{hit('cxqueue');hit('cxtask');set('title',name);set('collector',mode);finish()}
for(let theme of ['glass','soft']){hit('skin:'+theme);for(let v in pages){action('go:'+v);hiddenInputs()}}
action('go:task');window.scrollTo(0,document.documentElement.scrollHeight)
// ---
newTask('摄影技巧专题','web');$('#cxscope').value='采集最近七天的公开摄影教程。'
window.key=db.tasks[0].id;window.before=db.ideas.length
// ---
hit('cxrun:'+key)
// ---
test(!activeRun&&db.tasks[0].cx.state==='review',JSON.stringify([activeRun,db.tasks[0].cx,window.fault]))
test(db.ideas.length===before&&!done(db.tasks[0]),'验收前写入')
hit('cxaccept:'+key);test(db.ideas.length===before+1&&done(db.tasks[0]),'验收或去重失败')
newTask('最近收藏','favorites')
test(modal.querySelector('[data-act^="cxrun:"]').hidden,'私人收藏错误开放非交互通道')
$('#cxscope').value='小红书「拍摄」最近七天';window.key=db.tasks[0].id;hit('cxchat:'+key)
test($('#cxprompt').value.includes('$eleven-collect')&&$('#cxprompt').value.includes('ego-browser'),'缺少收藏指令')
// ---
let c=db.tasks[0].cx
let info={run:'other',status:'ok',summary:'手动回填',items:[{title:'手动灵感',source:'https://example.com/p2',note:'案例'}]}
$('#cxpaste').value=JSON.stringify(info);hit('cxpaste:'+key);test($('#err').innerText.includes('编号不同'),'未拒绝错误编号')
info.run=c.run;$('#cxpaste').value=JSON.stringify(info);hit('cxpaste:'+key);hit('cxaccept:'+key)
test(db.ideas.length===before+2&&done(db.tasks[0]),'收藏回填失败')
newTask('模拟失败','data');window.key=db.tasks[0].id;$('#cxscope').value='2026-12-01 测试 数据 155';hit('cxrun:'+key)
// ---
test(db.tasks[0].cx.state==='blocked'&&!done(db.tasks[0]),'失败未被标记')
let real=window.confirm;window.confirm=()=>true;hit('cxreset:'+key);window.confirm=real;test(!db.tasks[0].cx,'撤回失败')
newTask('模拟延时','web');window.key=db.tasks[0].id;$('#cxscope').value='手动停止测试';hit('cxrun:'+key)
// ---
hit('cxstop:'+key)
// ---
test(!activeRun&&db.tasks[0].cx.error.includes('停止'),'未停止')
test(!window.fault,JSON.stringify(window.fault));test(validate(db)&&native.Read(space)===raw,'保存失败')
modal.close();action('go:task');hiddenInputs();hit('cxqueue')
// ---
modal.close()
newTask('读取本人后台','analytics')
test(modal.querySelector('[data-act^="cxrun:"]').hidden,'后台需要交互')
$('#cxscope').value='样例账号，今天发布的图文，按作品列出阅读数'
let task=db.tasks[0];hit('cxchat:'+task.id)
test($('#cxprompt').value.includes('创作者后台'),'未生成后台流程')
let answer={run:task.cx.run,status:'ok',summary:'核对指标',items:[{title:'文章1',source:'统计页 第1行',note:'阅读数 40'}]}
$('#cxpaste').value=JSON.stringify(answer);hit('cxpaste:'+task.id);hit('cxaccept:'+task.id)
test(done(task)&&db.ideas.length===before+2,'后台指标误写为灵感')
test(!window.fault,JSON.stringify(window.fault));hiddenInputs()

