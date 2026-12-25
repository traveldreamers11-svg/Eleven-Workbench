'use strict';
const $=s=>document.querySelector(s),modal=$('#modal'),esc=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c])),pad=x=>String(x).padStart(2,'0')
const day=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),today=()=>day(new Date()),date=s=>new Date(s+'T12:00:00'),add=(s,n)=>{let d=date(s);d.setDate(d.getDate()+n);return day(d)},now=()=>day(new Date())+'T'+pad(new Date().getHours())+':'+pad(new Date().getMinutes()),mon=s=>add(s,-((date(s).getDay()+6)%7)),md=s=>Number(s.slice(5,7))+'月'+Number(s.slice(8,10))+'日',weekday=s=>'周'+'日一二三四五六'[date(s).getDay()],short=s=>s?.slice(5,16).replace('T',' ')||'',uid=()=>crypto.randomUUID()
const svg={
home:'M3 4h7v6H3z M14 4h7v6h-7z M3 14h7v6H3z M14 14h7v6h-7z',
plan:'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12l8-9v4h-4V3',
work:'M3 5h18v14H3z M9 5v14 M15 5v14 M5 9h2m4 0h2m4 0h2m-8 4h2',
task:'M10 4H5q-2 0-2 2v13q0 2 2 2h13q2 0 2-2v-7 M8 11l4 4L21 4',
calendar:'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2',
review:'M3 20h18M6 16v-5m6 5V4m6 12V8',
accounts:'M16 8a4 4 0 1 1-8 0a4 4 0 0 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
data:'M3 6a9 3 0 0 0 18 0a9 3 0 0 0-18 0v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
search:'M17 10a7 7 0 1 1-14 0a7 7 0 0 1 14 0M15 15l6 6',
plus:'M12 4v16M4 12h16',next:'M9 6l6 6-6 6',back:'M15 6l-6 6 6 6',close:'M6 6l12 12M6 18L18 6',more:'M5 12h.1m6.9 0h.1m6.9 0h.1',check:'M5 12l5 5L20 6',
pen:'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1z M14 6l4 4',
clock:'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0 M12 6v6l4 2',
sun:'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
swap:'M3 8h17l-4-4M21 16H4l4 4',screen:'M3 4h18v13H3z M12 17v4M8 21h8',
bulb:'M8 17c0-4-3-4-3-9a7 7 0 0 1 14 0c0 5-3 5-3 9zM9 21h6m-3-4v-6l-2-2m2 2 2-2'}
const ic=k=>k?'<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="'+svg[k]+'"/></svg>':''
const btn=(act,label='',icon='',cls='pill',title='')=>`<button type="button" class="${cls}" data-act="${esc(act)}" ${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''}>${ic(icon)+label}</button>`
const templates={'短视频':[['写脚本和分镜',0],['拍摄与补录',1],['粗剪与精剪',2],['检查封面、字幕与授权',2]],'图文':[['整理资料及提纲',0],['撰写正文与配图',1],['校对标题和来源',1]],'直播':[['确定主题与流程',0],['准备物料与预告',1],['设备彩排',2],['完成直播与回放整理',2]]}
const blank=()=>({version:1,plans:[],works:[],tasks:[],accounts:[],posts:[]})
function demo(){
 const d=blank(),D=n=>add(today(),n),w=mon(today())
 d.plans=[{id:'p',title:'冬日城市影像计划',start:add(w,-7),end:add(w,6),goal:6,note:'用三条城市短片测试开场的吸引力。'}]
 d.accounts=['小红书','抖音','视频号'].map((platform,i)=>({id:'a'+i,platform,title:'拾光手记',note:'城市影像与创作技巧'}))
 d.works=['城市漫游｜冬日里的第一束光','把日落装进口袋：海边拍摄笔记','剪辑台上的 5 个效率技巧','周末街拍，如何找到好机位','一部手机拍出电影感夜景','城市里的蓝调时刻'].map((title,i)=>({id:'w'+i,title,kind:i===1?'图文':'短视频',plan:'p',begun:i!==3,brief:['清晨的街道，以第一束阳光开场。','日落前半小时的光线与构图技巧。','分享常用的剪辑快捷键与预设。','从读者留言中的机位问题入手。','拍摄前后对比。','记录日落后十分钟的城市。'][i],script:'',asset:''}))
 d.tasks=['完成城市漫游短片精剪','整理海边拍摄笔记与配图','录制剪辑技巧演示','确认短片配乐授权','整理剪辑脚本与分镜','校对标题和来源'].map((title,i)=>({id:'t'+i,title,work:'w'+[0,1,2,0,2,1][i],due:D(i===5?1:0),priority:i===0?'高':'普通',status:i>2&&i<5?'已完成':i===0?'进行中':'待办',done:i>2&&i<5?today()+'T0'+(i+5)+':20':''}))
 d.posts=[0,1,4,5].map((j,i)=>({id:'r'+i,work:'w'+j,account:'a'+[1,0,0,2][i],title:d.works[j].title,copy:d.works[j].brief,at:D([0,1,-2,-3][i])+'T'+['18:30','12:00','16:00','17:00'][i],actual:i>1?D(i===2?-2:-3)+'T17:02':'',url:'',report:i>1?{views:i===2?15640:8920,likes:531,comments:36,saves:84,shares:12,fans:21,note:'开场的前后对比引发了评论。',idea:'不同曝光参数的夜景对比',time:D(-1)+'T20:10'}:null}))
 for(let r of d.posts.filter(x=>x.report))d.tasks.push({id:'rev'+r.id,title:'复盘 · '+r.title,work:r.work,post:r.id,due:add(r.actual.slice(0,10),1),priority:'普通',status:'已完成',done:r.report.time})
 return d
}
const prefix='yingxu.v1.',read=k=>localStorage.getItem(prefix+k),put=(k,v)=>localStorage.setItem(prefix+k,v)
let space='demo',skin='glass',db,raw,view='home',selected=today(),week=mon(today()),filter='',accountFilter='',lastDay=today(),timer
function load(){
 raw=read(space); db=raw?JSON.parse(raw):space==='demo'?demo():blank()
 if(!raw){raw=JSON.stringify(db);put(space,raw)}
}
function warn(msg){let el=$('#err');if(modal.open&&el){el.textContent=msg;el.scrollIntoView({block:'nearest'})}else{clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',3000)}}
function save(next,msg='已保存到本机'){
 try{
 if(read(space)!==raw){db=JSON.parse(raw);alert('另一窗口已保存新版本。请复制未保存的输入并刷新页面，本次修改未写入。');return}
 let s=JSON.stringify(db);put(space,s);raw=s
 }catch(e){db=JSON.parse(raw);warn('保存失败，请检查存储权限或空间并导出备份。');return}
 modal.close();render();if(next)action(next);else warn(msg)
}
const find=(k,id)=>db[k].find(t=>t.id===id),work=id=>find('works',id),posts=id=>db.posts.filter(x=>x.work===id),tasks=id=>db.tasks.filter(x=>x.work===id&&!x.post),done=t=>t.status==='已完成',pending=id=>tasks(id).filter(x=>!done(x)),over=t=>!done(t)&&t.due<today(),acc=id=>{let a=find('accounts',id);return a?a.platform+' · '+a.title:'未指定'},plan=id=>find('plans',id)?.title||'未归计划',sortAt=(a,b)=>a.at.localeCompare(b.at),queue=()=>db.posts.filter(x=>!x.actual).sort(sortAt)
function phase(w){let p=posts(w.id);return !w.begun&&!tasks(w.id).length&&!p.length?'选题':pending(w.id).length||!p.length?'制作中':p.some(x=>!x.actual)?'待发布':p.some(x=>!x.report)?'待复盘':'已复盘'}
function meter(p){
 const n=Math.round(p*100),y=211-182*p
 if(skin==='soft')return `<svg class="orb" viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="m" x2=".75" y2="1"><stop stop-color="#fffefa"/><stop offset="1" stop-color="#e3e0d7"/></linearGradient><filter id="sh"><feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#695d4b" flood-opacity=".46"/></filter></defs>
 <circle cx="120" cy="120" r="104" fill="url(#m)" stroke="#fff"/><circle cx="120" cy="120" r="95" stroke="#bcb8af" stroke-width="4" stroke-dasharray="1.3 8.65" fill="none"/>
 <circle cx="120" cy="120" r="76" stroke="#c6c0b8" stroke-width="22" fill="#d6d2c9"/>
 <g filter="url(#sh)"><circle cx="120" cy="120" r="61" fill="url(#m)" stroke="#fff"/><g transform="rotate(-90 120 120)" fill="none" stroke-linecap="round">${n?`<circle cx="120" cy="120" r="76" stroke="#d5763a" stroke-width="20" pathLength="100" stroke-dasharray="${n} 110"/><circle cx="120" cy="120" r="76" stroke="#ffa66b" stroke-width="17" pathLength="100" stroke-dasharray="${n} 110"/><circle cx="120" cy="120" r="72" stroke="#ffbc89" stroke-width="4" pathLength="100" stroke-dasharray="${n} 110"/>`:''}<circle cx="196" cy="120" r="4" fill="#fff9ea" transform="rotate(${360*p} 120 120)"/></g></g>
 <path d="M106 98q0-6 5-3l34 22q5 3 0 6l-34 22q-5 3-5-3Z" fill="none" stroke="#b6afa6" stroke-width="6" stroke-linejoin="round"/></svg>`
 return `<svg class="orb" viewBox="0 0 240 240" aria-hidden="true"><defs>
 <radialGradient id="shell" cx=".41" cy=".37" r=".62"><stop stop-color="#edfbff" stop-opacity=".65"/><stop offset=".7" stop-color="#a5ddff" stop-opacity=".65"/><stop offset=".88" stop-color="#75c4f4" stop-opacity=".8"/><stop offset=".97" stop-color="#258ace"/><stop offset="1" stop-color="#c9fbff"/></radialGradient>
 <linearGradient id="water" x1="0" y1=".8" x2=".9" y2=".4"><stop stop-color="#0634b4"/><stop offset=".32" stop-color="#017ae5"/><stop offset=".75" stop-color="#00d7ff"/><stop offset="1" stop-color="#009edf"/></linearGradient>
 <linearGradient id="crest"><stop stop-color="#078bcf"/><stop offset=".44" stop-color="#9effff"/><stop offset=".8" stop-color="#01a7ee"/></linearGradient>
 <radialGradient id="light"><stop stop-color="#9ff" stop-opacity=".86"/><stop offset="1" stop-color="#00dbfc" stop-opacity="0"/></radialGradient>
 <clipPath id="mask"><circle cx="120" cy="118" r="101"/></clipPath></defs>
 <ellipse cx="120" cy="218" rx="110" ry="15" fill="url(#light)"/><circle cx="120" cy="118" r="105" fill="url(#shell)" stroke="#fff" stroke-width="2"/>
 <g clip-path="url(#mask)">${n?`<g transform="translate(0 ${n===100?0:y})"><g class="wave"><path d="M-5 0 Q43 14 91 -5 T180 -3 T300 0V245H-5Z" fill="url(#crest)" stroke="#c1ffff"/>
 <path d="M-5 6 Q46 -5 110 6 T203 6 T300 6V245H-5Z" fill="#079ee3aa" stroke="#9cffff"/><path d="M-5 11 Q48 18 88 10 T159 18 T240 10 T300 10V245H-5Z" fill="url(#water)" stroke="#cbffff"/></g>
 <ellipse cx="149" cy="65" rx="74" ry="60" fill="url(#light)"/>${Array.from({length:16},(_,i)=>`<circle cx="${38+(i*47)%162}" cy="${25+(i*31)%95}" r="${1+i%3*.75}" fill="#aefbff44" stroke="#e1ffff99" stroke-width=".7"/>`).join('')}</g>`:''}
 <ellipse cx="71" cy="52" rx="42" ry="12" transform="rotate(-42 71 52)" fill="#fff" opacity=".72"/><ellipse cx="61" cy="51" rx="19" ry="5" transform="rotate(-43 61 51)" fill="#fff"/><ellipse cx="205" cy="79" rx="5" ry="24" transform="rotate(-25 205 79)" fill="#fff" opacity=".76"/><circle cx="42" cy="82" r="4" fill="white"/>
 <path d="M37 162 A94 94 0 0 0 211 141" fill="none" stroke="#cbffff9c" stroke-width="4"/><circle cx="120" cy="118" r="99" fill="none" stroke="#166db952" stroke-width="4"/></g></svg>`
}
const pages={home:'今日总览',plan:'工作计划',work:'内容工作流',task:'任务跟踪',calendar:'发布日历',review:'数据复盘',accounts:'账号管理',data:'本机数据'}
const empty=(s,a,l)=>'<div class="empty">'+s+(a?'<br>'+btn(a,l,'plus'):'')+'</div>',panel=(title,op,body)=>`<section class="panel"><div class="bar"><h2>${title}</h2>${op}</div>${body}</section>`,link=(a,t,i)=>btn(a,t,i,'link'),bar=(x,y)=>'<div class="bar">'+x+y+'</div>',filters=arr=>'<div class="filters">'+['全部',...arr].map(x=>btn('filter:'+x,x,'',filter===x||(!filter&&x==='全部')?'on':'')).join('')+'</div>'
function render(){
 document.documentElement.dataset.skin=skin
 let overdue=db.tasks.filter(over).length,nav=Object.entries(pages).map(([id,title],i)=>(i===4?'<div class="section">发布与分析</div>':i===7?'<div class="spacer"></div>':'')+btn('go:'+id,'<span>'+title+'</span>'+(id==='task'&&overdue?'<em>'+overdue+'</em>':''),id,'nav '+(view===id?'on':''),title)).join('')
 let h=new Date().getHours(),greet=h<6?'夜深了':h<11?'上午好':h<14?'中午好':h<18?'下午好':'晚上好'
 $('#app').innerHTML=`<aside><div class="brand"><span class="logo"><svg viewBox="0 0 32 32"><path d="M11 6q0-3 3-1l14 9q3 2 0 4l-14 9q-3 2-3-1z" fill="#fff"/><path d="M4 9v14" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></span><span>映序</span></div>${nav}
 ${btn('spaces','<span>'+(space==='demo'?'切换到我的空间':'切换到演示空间')+'</span>','swap','nav','切换工作空间')}
 <div class="foot"><span class="dot"></span><span>${space==='demo'?'演示空间':'我的空间'} · 本机保存</span></div></aside>
 <main><header><div><h1 class="flex">${view==='home'?greet+' <span style="color:#e48809;display:flex">'+ic('sun')+'</span>':pages[view]}</h1><small>${md(today())} · ${weekday(today())}　${space==='demo'?'演示空间':'我的空间'}</small></div>
 <div class="tools">${btn('search','<span>搜索作品、任务</span><kbd>Ctrl K</kbd>','search','search','搜索')}
 <div class="switch">${btn('skin:glass','液态玻璃','',skin==='glass'?'on':'')+btn('skin:soft','柔感硅胶','',skin==='soft'?'on':'')}</div>${btn('create','新建','plus','main')}</div></header>
 ${({home,plan:plansPage,task:tasksPage,work:worksPage,calendar,review:reviews,accounts:accountsPage,data:dataPage})[view]()}</main>`
}
function taskRow(t){
 let status=done(t)?'完成于 '+(t.done.slice(0,10)===t.due?t.done.slice(11):short(t.done)):over(t)?'已逾期 · '+t.status:t.status
 let subtitle=work(t.work)?.title||'日常运营'
 return `<div class="row ${done(t)?'done':''}">${btn('toggle:'+t.id,'',done(t)?'check':'','check '+(done(t)?'yes':''),t.post?'查看复盘':done(t)?'撤销完成':'完成任务')}
 ${btn('task:'+t.id,`<b class="clip">${esc(t.title)}</b><small class="clip"><span class="state ${done(t)?'good':over(t)||t.status==='受阻'?'warn':''}">${status}</span> · ${!done(t)&&t.priority==='高'?'高优先 · ':''}${view==='home'?'':md(t.due)+' · '}${esc(t.status==='受阻'?t.reason:subtitle)}</small>`,'','grow')}
 ${btn('task:'+t.id,'','more','more','任务详情')}</div>`
}
const order=(a,b)=>done(a)-done(b)||a.due.localeCompare(b.due)||['高','普通','低'].indexOf(a.priority)-['高','普通','低'].indexOf(b.priority)
function thumb(i){
 let c=i%2?['#ffb58b','#ffdf9a','#bf6e58','#623e53']:['#64b1ed','#fff4da','#789bbb','#254e73']
 return `<svg class="thumb" viewBox="0 0 54 42" aria-hidden="true"><defs><linearGradient id="sky${i}" x2=".2" y2="1"><stop stop-color="${c[0]}"/><stop offset=".72" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient></defs><path fill="url(#sky${i})" d="M0 0H54V42H0Z"/><circle cx="34" cy="17" r="6" fill="#fffae6"/><path fill="${c[2]}" d="M0 15L9 21 14 19 24 25 38 20 44 22 54 15V29H0Z"/><path fill="${c[3]}" d="M0 22l19 6 10 2H0ZM54 25L27 37 0 34v8h54Z"/><path stroke="#fffa" d="M30 31h8m-10 2h5"/></svg>`
}
function home(){
 let items=db.tasks.filter(t=>t.due===selected).sort(order),n=items.filter(done).length,p=n/(items.length||1),q=queue(),late=db.tasks.filter(over).length
 let days=Array.from({length:7},(_,i)=>add(mon(selected),i)).map(d=>btn('day:'+d,(d===today()?'今天':weekday(d))+'<b>'+Number(d.slice(8))+'</b>','','day '+(selected===d?'on':''),d)).join('')
 return `<div class="home">
 <section class="panel meter"><h2>${selected===today()?'今日':md(selected)}任务进度</h2><div class="hero"><div><div class="percent">${Math.round(p*100)}<span>%</span></div><div>${items.length?'已完成 '+n+' / '+items.length+' 项':'还没有安排任务'}</div>
 ${late?link('late',late+' 项逾期 ›','clock'):link('go:plan','查看工作计划 ›','plan')}</div>${meter(p)}</div><div class="days">${days}</div></section>
 <section class="panel focus">${bar('<h2>'+(selected===today()?'今日聚焦':md(selected)+'任务')+'</h2>',btn('taskadd','新建任务','plus'))}<div class="scroll">${items.map(taskRow).join('')||empty('这一天还没有任务','taskadd','添加任务')}</div></section>
 <section class="panel shortcuts">${bar('<h2>快捷操作</h2>',link('go:work','内容工作流 ›'))}<div class="quicklist">${[['workedit','记选题','pen'],['planedit','建计划','plan'],['postedit','排发布','calendar'],['go:review','做复盘','review']].map(([a,l,k],i)=>btn(a,'<span class="tile c'+i+'">'+ic(k)+'</span>'+l,'','quick')).join('')}</div></section>
 <section class="panel queue">${bar('<h2>近期发布</h2>',link('go:calendar','发布日历 ›'))}${q.slice(0,2).map((x,i)=>btn('post:'+x.id,thumb(i)+'<div class="grow"><b class="clip">'+esc(x.title)+'</b><small class="clip">'+esc(acc(x.account))+'</small></div><span class="stamp '+(x.at<now()?'warn':'')+'">'+(x.at.slice(0,10)===today()?'今天':x.at.slice(5,10))+' '+x.at.slice(11)+'</span>'+ic('next'),'','row')).join('')||empty('暂无待发内容','postedit','安排发布')}</section></div>`
}
function plansPage(){
 return '<div class="stack">'+panel('计划与目标',btn('planedit','新建计划','plus','main'),db.plans.map(p=>{
 let ws=db.works.filter(w=>w.plan===p.id),ps=db.posts.filter(r=>ws.some(w=>w.id===r.work)),n=ps.filter(r=>r.actual&&r.actual.slice(0,10)>=p.start&&r.actual.slice(0,10)<=p.end).length
 return btn('plan:'+p.id,'<div class="grow"><b class="clip">'+esc(p.title)+'</b><small>'+p.start+' 至 '+p.end+' · '+ws.length+' 件作品</small><div class="track" style="margin-top:10px"><span style="width:'+Math.min(100,n*100/p.goal)+'%"></span></div></div><div><b>'+n+' / '+p.goal+' 条</b><small>实际发布 '+Math.round(n*100/p.goal)+'%</small></div>'+ic('next'),'','row')
 }).join('')||empty('为这周定一个发布目标','planedit','新建计划'))+'</div>'
}
function workRow(w){let ts=tasks(w.id),ps=posts(w.id),tip=(ts.length?' · 任务 '+ts.filter(done).length+'/'+ts.length:'')+(ps.length?' · 发布 '+ps.filter(x=>x.actual).length+'/'+ps.length:'');return btn('work:'+w.id,'<div class="grow"><b class="clip">'+esc(w.title)+'</b><small class="clip">'+esc(w.kind)+' · '+esc(plan(w.plan))+tip+'</small></div><span class="tag">'+phase(w)+'</span>'+ic('next'),'','row')}
function worksPage(){
 let list=db.works.filter(w=>!filter||phase(w)===filter)
 return panel('作品与选题',btn('workedit','新建选题','plus','main'),filters(['选题','制作中','待发布','待复盘','已复盘'])+(list.map(workRow).join('')||empty('当前没有符合条件的作品','workedit','记选题')))
}
function tasksPage(){
 return panel('任务清单',btn('taskadd','新建任务','plus','main'),filters(['今天','逾期','待办','进行中','受阻','已完成'])+(db.tasks.filter(t=>!filter||(filter==='今天'?t.due===today():filter==='逾期'?over(t):t.status===filter)).sort(order).map(taskRow).join('')||empty('暂无匹配的任务')))
}
function postRow(x){
 return btn('post:'+x.id,'<div class="grow"><b class="clip">'+esc(x.title)+'</b><small class="clip">'+esc(acc(x.account))+' · '+short(x.actual||x.at)+'</small></div><span class="state '+(x.actual?'good':x.at<now()?'warn':'')+'">'+(x.report?'已复盘':x.actual?'待复盘':x.at<now()?'到期待确认':'待发布')+'</span>'+ic('next'),'','row')
}
function calendar(){
 let cols=Array.from({length:7},(_,i)=>add(week,i)).map(d=>`<div class="col ${d===today()?'today':''}">${btn('postday:'+d,weekday(d)+' '+d.slice(5),'','','在 '+d+' 排期')}${db.posts.filter(x=>x.at.startsWith(d)).sort(sortAt).map(x=>btn('post:'+x.id,'<b>'+x.at.slice(11)+' '+esc(find('accounts',x.account).platform)+'</b><br>'+esc(x.title)+'<small>'+(x.actual?'✓ 已发布':'待发布')+'</small>','','slot')).join('')}</div>`).join('')
 return '<div class="stack">'+panel(md(week)+' — '+md(add(week,6)),`<div class="actions">${btn('week:-1','','back','key','上周')+btn('week:0','本周')+btn('week:1','','next','key','下周')+btn('postedit','安排发布','plus','main')}</div>`,'<small>按计划时间展示 · 点击日期排期，发布需在平台手动完成。</small><div class="calendar"><div class="week">'+cols+'</div></div>')+panel('待发布 · '+queue().length,'',queue().map(postRow).join('')||empty('暂无待发内容'))+'</div>'
}
const fields={views:'播放 / 阅读',likes:'点赞',comments:'评论',saves:'收藏',shares:'分享',fans:'净增粉'}
function rate(r){return r.views&&['likes','comments','saves','shares'].every(k=>r[k]!=null)?((r.likes+r.comments+r.saves+r.shares)/r.views*100).toFixed(2)+'%':'—'}
function reviews(){
 let all=db.posts.filter(p=>p.actual&&(!accountFilter||p.account===accountFilter)).sort((a,b)=>b.actual.localeCompare(a.actual)),wait=all.filter(x=>!x.report),doneList=all.filter(x=>x.report)
 return '<div class="stack">'+panel('待复盘 · '+wait.length,'<div><select aria-label="筛选账号" id="accountFilter">'+options([['','全部账号'],...db.accounts.map(a=>[a.id,acc(a.id)])],accountFilter)+'</select></div>',wait.map(postRow).join('')||empty('没有等待复盘的发布单'))+panel('复盘记录 · '+doneList.length,'<small>各账号最新累计值</small>',doneList.map(x=>btn('post:'+x.id,'<div class="grow"><b class="clip">'+esc(x.title)+'</b><small class="clip">'+esc(acc(x.account))+' · '+short(x.actual)+' · '+esc(x.report.note)+'</small></div><div>'+x.report.views.toLocaleString()+' 次<small>互动率 '+rate(x.report)+'</small></div>'+ic('next'),'','row')).join('')||empty('发布后可在此回填数据'))+'</div>'
}
function accountsPage(){return panel('运营账号',btn('account','添加账号','plus','main'),db.accounts.map(a=>btn('account:'+a.id,ic('accounts')+'<div class="grow"><b class="clip">'+esc(acc(a.id))+'</b><small class="clip">'+esc(a.note||'未填写定位')+'</small></div><span class="tag">'+db.posts.filter(p=>p.account===a.id&&p.actual).length+' 条已发</span>'+ic('next'),'','row')).join('')||empty('添加第一个平台账号，无需密码','account','添加账号'))}
function dataPage(){return '<div class="stack">'+panel(space==='demo'?'演示空间':'我的空间',btn('spaces','切换空间','swap'),'<p>当前空间有 '+db.plans.length+' 个计划、'+db.works.length+' 件作品、'+db.tasks.length+' 项任务和 '+db.posts.length+' 条发布单。</p><small>两个空间分别保存。首次使用请切换到「我的空间」录入个人数据。</small>')+panel('备份与恢复','',`<p>数据仅保存在当前浏览器的本地存储中。建议固定文件位置、浏览器和用户配置，使用一个窗口编辑。清理缓存数据、移动文件、使用隐私窗口或更换浏览器都可能导致记录无法读取。</p><p style="margin:14px 0">请定期导出 JSON 并妥善保管。备份含当前空间的文本与路径，不含素材原件。导入会替换当前空间。</p><div class="flex">${btn('export','导出备份','data','main')+btn('import','恢复备份')}</div>`)+panel('使用顺序','', '<p>添加账号 → 新建计划 → 记选题 → 启动工作流 → 勾选制作任务 → 排期并手动发布 → 确认实发 → 次日复盘 → 转为新选题。</p><small>映序 · 单机版 1.0　仅在打开页面时显示到期信息，不会自动发稿或抓取平台数据。</small>')+'</div>'}
const options=(arr,v)=>arr.map(o=>{let [id,name]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(id)+'" '+(id===v?'selected':'')+'>'+esc(name)+'</option>'}).join('')
function input(k,l,v='',type='text',req=true,extra=''){
 let attr='name="'+k+'" '+(req?'required ':'')+extra
 return '<label>'+l+(Array.isArray(type)?'<select '+attr+'>'+options(type,v)+'</select>':type==='area'?'<textarea '+attr+' maxlength="25000">'+esc(v)+'</textarea>':'<input '+attr+' type="'+type+'" value="'+esc(v)+'" maxlength="250">')+'</label>'
}
const area=(k,l,v,req=false)=>input(k,l,v,'area',req),pair=(x,y)=>'<div class="pair">'+x+y+'</div>',actions=(...args)=>'<div class="actions">'+args.join('')+'</div>',info=s=>'<div class="info">'+s+'</div>',mainBtn=(a,t)=>btn(a,t,'','main'),note=s=>'<p class="note">'+esc(s)+'</p>'
function show(title,body,submit,label='保存'){
 modal.innerHTML=bar('<h2 id="heading">'+esc(title)+'</h2>',btn('close','','close','key','关闭'))+(submit?'<form>'+body+'<div id="err" role="alert"></div><div class="actions">'+btn('close','取消')+'<button type="submit" class="main">'+label+'</button></div></form>':body+'<div id="err" role="alert"></div>')
 modal.setAttribute('aria-labelledby','heading')
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 if(submit){
 const form=modal.querySelector('form')
 form.onsubmit=e=>{e.preventDefault();let f=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));if([...form.elements].some(x=>x.required&&!x.value.trim()))return warn('请填写必填项');submit(f)}
 form.querySelector('input,select,textarea')?.focus()
 }
}
function upsert(k,id,obj){if(id)Object.assign(find(k,id),obj);else{obj.id=uid();db[k].unshift(obj)}return id||obj.id}
const choices=(k,title)=>[['',title],...db[k].map(t=>[t.id,t.title])]
function planEdit(id){
 let p=find('plans',id)||{},s=mon(today())
 show(id?'编辑计划':'新建计划',input('title','计划名称',p.title)+pair(input('start','开始日期',p.start||s,'date'),input('end','结束日期',p.end||add(s,6),'date'))+input('goal','目标发布条数',p.goal||5,'number',true,'min="1" max="100000"')+area('note','计划说明（可选）',p.note),f=>{
 if(f.end<f.start)return warn('结束日期不能早于开始日期')
 let key=upsert('plans',id,{...f,goal:+f.goal});save('plan:'+key)
 })
}
function planDetail(id){
 let p=find('plans',id),ws=db.works.filter(w=>w.plan===id)
 show(p.title,info(p.start+' 至 '+p.end+'　目标 '+p.goal+' 条')+note(p.note)+bar('<h3>关联作品</h3>',link('planedit:'+id,'编辑计划','pen'))+(ws.map(workRow).join('')||empty('计划里还没有作品'))+actions(mainBtn('under:'+id,'添加选题')))
}
function workEdit(id,pid='',ref=''){
 let w=work(id)||{},r=find('posts',ref)
 show(id?'编辑作品':ref?'复盘转选题':'新建选题',input('title','选题标题',w.title||r?.report.idea)+pair(input('kind','内容形式',w.kind||'短视频',Object.keys(templates))+input('plan','所属计划',w.plan??pid,choices('plans','暂不关联'),false),area('brief','受众、切入点、标签或参考链接',w.brief||(r?'来自《'+r.title+'》的复盘：'+r.report.note:'')))+area('script','脚本 / 母稿',w.script)+area('asset','素材路径、封面与授权说明',w.asset)+(w.begun?'<small>修改内容形式不会重建已有任务。</small>':''),f=>{
 if(id&&w.plan!==f.plan&&posts(id).some(x=>x.actual)&&!confirm('更改计划会同时调整历史发布统计，继续吗？'))return
 let key=upsert('works',id,{...f,...(id?{}:{begun:false,ref})});save('work:'+key)
 })
}
function workDetail(id){
 let w=work(id),ts=tasks(id),ps=posts(id)
 show(w.title,info(esc(w.kind)+' · '+esc(plan(w.plan))+' · '+phase(w))+(w.ref?link('post:'+w.ref,'查看来源复盘 ›'):'')+note(w.brief)+((w.script||w.asset)?'<details><summary>脚本与素材</summary>'+note(w.script)+note(w.asset)+'</details>':'')+
 bar('<h3>制作任务 '+ts.filter(done).length+' / '+ts.length+'</h3>',link('for:'+id,'加任务','plus'))+ts.map(taskRow).join('')+(!w.begun?btn('start:'+id,'启动'+w.kind+'工作流','plus','main'):'')+
 bar('<h3>发布单 · '+ps.length+'</h3>',link('schedule:'+id,'安排发布','calendar'))+ps.map(postRow).join('')+actions(btn('workedit:'+id,'编辑作品','pen'),!ts.length&&!ps.length?btn('delwork:'+id,'移除选题','','pill warn'):''))
}
function start(id){
 let w=work(id),ts=templates[w.kind]
 if(w.begun)return workDetail(id)
 show('启动'+w.kind+'工作流',input('date','开工日期',today(),'date')+info(ts.map(([t,n])=>'第 '+(n+1)+' 天　'+t).join('<br>'))+'<small>按自然日生成，可在任务详情单独改期。已有任务保留。</small>',f=>{
 w.begun=true
 ts.forEach(([title,n])=>db.tasks.push({id:uid(),title,work:id,due:add(f.date,n),priority:'普通',status:'待办',done:''}))
 save('work:'+id)
 },'生成 '+ts.length+' 项任务')
}
function taskEdit(id,wid=''){
 let t=find('tasks',id)||{}
 if(t.post)return postDetail(t.post)
 show(id?'任务详情':'新建任务',(t.work?link('work:'+t.work,'所属作品 · '+esc(work(t.work).title)+' ›'):'')+input('title','任务名称',t.title)+input('work','关联作品',t.work??wid,choices('works','独立运营任务'),false)+pair(input('due','截止日期',t.due||(view==='home'?selected:today()),'date'),input('priority','优先级',t.priority||'普通',['高','普通','低']))+input('status','状态',t.status||'待办',['待办','进行中','受阻','已完成'])+input('reason','受阻原因 / 备注',t.reason,'text',false)+(id?link('deltask:'+id,'移除此任务'):''),
 f=>{if(f.status==='受阻'&&!f.reason)return warn('请记录受阻原因');upsert('tasks',id,{...f,prev:done(f)?(done(t)?t.prev||'待办':t.status||'待办'):'',done:done(f)?t.done||now():''});save(f.work&&wid?'work:'+f.work:'')})
}
function accountEdit(id,back){
 let a=find('accounts',id)||{}
 show(id?'编辑账号':'添加账号',input('platform','平台',a.platform||'抖音','text',true,'list="platforms"')+'<datalist id="platforms">'+options(['小红书','抖音','视频号','哔哩哔哩','微信公众号','快手','YouTube'])+'</datalist>'+input('title','账号名称',a.title)+area('note','受众与栏目定位（可选）',a.note)+'<small>只用于区分发布记录，无需填写登录信息。</small>',f=>{
 if(db.accounts.some(x=>x.id!==id&&x.platform===f.platform&&x.title===f.title))return warn('该平台账号已经存在')
 upsert('accounts',id,f);save(back)
 })
}
function postEdit(id,wid='',d=today()){
 let x=find('posts',id)||{},w=work(x.work||wid)||db.works[0]
 if(!w)return show('先创建一件作品',note('发布单需要关联选题或作品。')+mainBtn('workedit','新建选题'))
 if(!db.accounts.length)return show('先添加运营账号',note('选择发布平台时需要一个账号名称。')+mainBtn('firstaccount:'+w.id,'添加账号'))
 let sent=!!x.actual
 show(id?'编辑发布单':'安排发布',(sent?info(esc(acc(x.account))+' · 已发布'):input('work','作品',w.id,db.works.map(t=>[t.id,t.title]))+input('account','平台账号',x.account,db.accounts.map(t=>[t.id,acc(t.id)]))+input('at','计划时间',x.at||d+'T18:00','datetime-local'))+
 input('title','平台标题',x.title||w.title)+area('copy','平台文案 / 话题',x.copy??w.script)+(sent?actualFields(x):'<small>保存后进入本机排期，需自行前往平台发布。</small>'),f=>{
 if(!sent&&db.posts.some(p=>p.account===f.account&&p.at===f.at&&p.id!==id))return warn('同一账号在这个时间已有排期，请调整时间。')
 if(sent){if(f.actual>now())return warn('实发时间不能晚于现在');let t=db.tasks.find(t=>t.post===id);if(t&&!done(t))t.due=add(f.actual.slice(0,10),1)}
 let key=upsert('posts',id,{...f,...(id?{}:{actual:'',url:'',report:null})});if(!sent)week=mon(f.at.slice(0,10));save('post:'+key)
 })
 if(!sent)modal.querySelector('[name=work]').onchange=e=>{let w=work(e.target.value);modal.querySelector('[name=title]').value=w.title;modal.querySelector('[name=copy]').value=w.script||''}
}
const actualFields=x=>input('actual','实际发布时间',x.actual||now(),'datetime-local',true,'max="'+now()+'"')+input('url','作品链接（可选）',x.url,'url',false)
function postDetail(id){
 let x=find('posts',id),r=x.report,block=pending(x.work).length,child=db.works.find(w=>w.ref===id)
 show(x.title,info(esc(acc(x.account))+'<br>计划 '+x.at.replace('T',' ')+(x.actual?'<br>实发 '+x.actual.replace('T',' '):''))+link('work:'+x.work,'查看作品与任务 ›')+note(x.copy)+note(x.url)+
 actions(btn('postedit:'+id,'编辑发布单'),x.copy?btn('copy:'+id,'复制文案'):'',x.actual?'':btn('cancel:'+id,'取消排期','','pill warn'))+
 (!x.actual?(block?info('还有 '+block+' 项制作任务未完成，完成后可确认发布。'):actions(mainBtn('publish:'+id,'确认已在平台发布'))):
 (r?'<h3>复盘 · '+short(r.time)+'</h3>'+info(Object.entries(fields).map(([k,v])=>v+' '+(r[k]??'—')).join('　')+'　互动率 '+rate(r))+note(r.note)+(r.idea?note('下次实验 · '+r.idea):''):'')+actions(mainBtn('report:'+id,r?'编辑复盘':'填写复盘'),r?btn(child?'work:'+child.id:'derive:'+id,child?'查看衍生选题':'转为新选题'):'')))
}
function publish(id){
 let x=find('posts',id)
 if(x.actual||pending(x.work).length)return postDetail(id)
 show('确认实发',info(esc(x.title)+' · '+esc(acc(x.account)))+actualFields(x)+'<small>仅登记实际发布结果，同时安排次日复盘。</small>',f=>{
 if(f.actual>now())return warn('实发时间不能晚于现在')
 Object.assign(x,f);db.tasks.push({id:uid(),title:'复盘 · '+x.title,work:x.work,post:id,due:add(f.actual.slice(0,10),1),priority:'普通',status:'待办',done:''});save('post:'+id)
 },'登记发布')
}
function report(id){
 let x=find('posts',id),r=x.report||{}
 show('发布复盘',info(esc(x.title)+' · '+esc(acc(x.account)))+'<div class="pair">'+Object.entries(fields).map(([k,v])=>input(k,v+(k==='views'?'':'（可选）'),r[k],'number',k==='views',(k==='fans'?'':'min="0" ')+'step="1" max="999999999999"')).join('')+'</div>'+area('note','复盘结论 · 哪个片段值得保留或改动？',r.note,true)+input('idea','下次实验（可选）',r.idea,'text',false)+'<small>按最新累计值保存。缺少互动项或播放为零时不计算互动率。</small>',f=>{
 for(let k in fields)f[k]=f[k]===''?null:Number(f[k])
 x.report={...f,time:now()};let t=db.tasks.find(t=>t.post===id);if(t&&!done(t)){t.status='已完成';t.done=now()}save('post:'+id)
 })
}
function search(){
 show('搜索工作台','<input id="query" placeholder="输入标题、账号、脚本或素材关键词" aria-label="搜索内容"><div id="results"></div>')
 let q=$('#query');q.oninput=()=>{let s=q.value.trim().toLowerCase()
 $('#results').innerHTML=Object.entries({works:['work','作品'],tasks:['task','任务'],plans:['plan','计划'],accounts:['account','账号'],posts:['post','发布单']}).flatMap(([k,[a,t]])=>db[k].filter(x=>[x.title,x.platform,x.note,x.brief,x.script,x.asset,x.copy,x.report?.note,x.reason].join(' ').toLowerCase().includes(s)).map(x=>btn(a+':'+x.id,'<span class="tag">'+t+'</span><span class="grow clip">'+esc(k==='accounts'?acc(x.id):x.title)+'</span>'+ic('next'),'','row'))).slice(0,80).join('')||empty('未找到匹配结果')};q.oninput();q.focus()
}
function validate(b){
 const obj=x=>x&&Object.getPrototypeOf(x)===Object.prototype&&!Object.hasOwn(x,'__proto__'),str=x=>typeof x==='string',validDay=s=>str(s)&&/^\d{4}-\d\d-\d\d$/.test(s)&&day(date(s))===s,time=s=>str(s)&&validDay(s.slice(0,10))&&/^.{10}T([01]\d|2[0-3]):[0-5]\d$/.test(s),int=n=>Number.isSafeInteger(n)
 if(!obj(b)||b.version!==1)return false
 for(let k of ['plans','works','tasks','accounts','posts']){
 let arr=b[k];if(!Array.isArray(arr)||!arr.every(x=>obj(x)&&str(x.id)&&/^[a-zA-Z0-9-]+$/.test(x.id)&&str(x.title)&&x.title.trim()&&(!Object.hasOwn(x,'report')||k==='posts')&&Object.entries(x).every(([k,v])=>k==='report'||v===null||['boolean','string','number'].includes(typeof v)))||new Set(arr.map(x=>x.id)).size!==arr.length)return false}
 const has=(k,id)=>b[k].some(x=>x.id===id)
 return b.plans.every(x=>validDay(x.start)&&validDay(x.end)&&x.end>=x.start&&int(x.goal)&&x.goal>0)&&b.accounts.every(x=>str(x.platform)&&x.platform.trim())&&
 b.works.every(x=>str(x.kind)&&Object.hasOwn(templates,x.kind)&&(!x.plan||has('plans',x.plan))&&(!x.ref||has('posts',x.ref)))&&
 b.tasks.every(x=>['待办','进行中','受阻','已完成'].includes(x.status)&&(!x.prev||['待办','进行中','受阻'].includes(x.prev))&&validDay(x.due)&&(!x.work||has('works',x.work))&&(!x.post||b.posts.some(p=>p.id===x.post&&p.actual&&p.work===x.work&&!!p.report===done(x)))&&(!done(x)||time(x.done)))&&
 b.posts.every(x=>has('works',x.work)&&has('accounts',x.account)&&time(x.at)&&(!x.actual||time(x.actual)&&b.tasks.filter(t=>t.post===x.id).length===1)&&(!x.report||x.actual&&obj(x.report)&&time(x.report.time)&&str(x.report.note)&&int(x.report.views)&&Object.keys(fields).every(k=>x.report[k]==null||int(x.report[k])&&(k==='fans'||x.report[k]>=0))))
}
function backup(){
 let url=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='映序-'+(space==='demo'?'演示':'个人')+'-'+now().replace(':','')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
$('#upload').onchange=async e=>{
 let file=e.target.files[0];if(!file)return;e.target.value=''
 try{let b=JSON.parse(await file.text());if(!validate(b))throw Error()
 if(confirm('将用备份中的 '+b.works.length+' 件作品、'+b.tasks.length+' 项任务替换'+(space==='demo'?'演示空间':'我的空间')+'的全部记录。请先导出当前数据。确认恢复？')){db=b;filter=accountFilter='';save('','已恢复备份')}
 }catch{warn('文件格式或关联数据不正确，未覆盖当前记录。')}
}
function action(a){
 let [k,id]=a.split(':'),t=find('tasks',id),x=find('posts',id)
 switch(k){
 case 'go':view=id;filter=accountFilter='';if(view==='home')selected=today();if(view==='calendar')week=mon(today());modal.close();render();window.scrollTo(0,0);break
 case 'close':modal.close();break
 case 'skin':skin=id;put('skin',id);render();break
 case 'spaces':space=space==='demo'?'mine':'demo';put('space',space);load();action('go:home');break
 case 'search':search();break
 case 'day':selected=id;render();break
 case 'week':week=+id?add(week,7*Number(id)):mon(today());render();break
 case 'filter':filter=id==='全部'?'':id;render();break
 case 'late':view='task';filter='逾期';render();break
 case 'create':show('新建',[['workedit','选题 / 作品','pen'],['taskadd','任务','task'],['planedit','工作计划','plan'],['postedit','发布排期','calendar'],['account','运营账号','accounts']].map(([a,l,i])=>btn(a,l,i,'row')).join(''));break
 case 'plan':planDetail(id);break
 case 'planedit':planEdit(id);break
 case 'under':workEdit('',id);break
 case 'workedit':workEdit(id);break
 case 'work':workDetail(id);break
 case 'start':start(id);break
 case 'delwork':if(!tasks(id).length&&!posts(id).length&&confirm('移除该选题？')){db.works=db.works.filter(w=>w.id!==id);save()}break
 case 'task':taskEdit(id);break
 case 'taskadd':taskEdit();break
 case 'for':taskEdit('',id);break
 case 'deltask':if(!t.post&&confirm('确认移除此任务？')){db.tasks=db.tasks.filter(y=>y.id!==id);save()}break
 case 'toggle':if(t.post){postDetail(t.post);break}let old=done(t);if(old){t.status=['待办','进行中','受阻'].includes(t.prev)?t.prev:'待办';t.done=''}else{t.prev=t.status;t.status='已完成';t.done=now()}save(modal.open&&t.work?'work:'+t.work:'',old?'已重新打开任务':'任务已完成');break
 case 'account':accountEdit(id);break
 case 'firstaccount':accountEdit('','schedule:'+id);break
 case 'postday':postEdit('','',id);break
 case 'postedit':postEdit(id);break
 case 'schedule':postEdit('',id);break
 case 'post':postDetail(id);break
 case 'publish':publish(id);break
 case 'report':report(id);break
 case 'derive':workEdit('','',id);break
 case 'copy':navigator.clipboard.writeText(x.copy).then(()=>{modal.querySelector('[data-act^="copy:"]').textContent='已复制'}).catch(()=>warn('请选中文案手动复制'));break
 case 'cancel':if(!x.actual&&confirm('取消这条排期？作品和其他发布单会保留。')){db.posts=db.posts.filter(p=>p.id!==id);save('work:'+x.work)}break
 case 'export':backup();break
 case 'import':$('#upload').click();break
 }
}
document.addEventListener('click',e=>{let a=e.target.closest('[data-act]');if(a)action(a.dataset.act)})
document.addEventListener('change',e=>{if(e.target.id==='accountFilter'){accountFilter=e.target.value;render()}})
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!modal.open){e.preventDefault();search()}})
try{space=read('space')==='mine'?'mine':'demo';skin=read('skin')==='soft'?'soft':'glass';load();render()
 setInterval(()=>{if(modal.open)return;if(lastDay!==today()){if(selected===lastDay)selected=today();lastDay=today();render()}else if(view==='home')document.querySelectorAll('.stamp').forEach((el,i)=>el.classList.toggle('warn',queue()[i]?.at<now()));else if(view==='calendar')document.querySelectorAll('.row .state').forEach((el,i)=>{let overdue=queue()[i]?.at<now();el.classList.toggle('warn',overdue);el.textContent=overdue?'到期待确认':'待发布'})},60000)
}catch(e){console.error(e);$('#app').innerHTML='<section class="panel" style="grid-column:1/-1"><h2>无法打开本机数据</h2><p>请允许浏览器保存本地数据，并使用普通窗口打开。原记录没有被替换。</p></section>'}
