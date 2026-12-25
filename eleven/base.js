'use strict';
const $=s=>document.querySelector(s),modal=$('#modal'),esc=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c])),pad=x=>String(x).padStart(2,'0')
const day=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),today=()=>day(new Date()),date=s=>new Date(s+'T12:00:00'),add=(s,n)=>{let d=date(s);d.setDate(d.getDate()+n);return day(d)},now=()=>day(new Date())+'T'+pad(new Date().getHours())+':'+pad(new Date().getMinutes()),mon=s=>add(s,-((date(s).getDay()+6)%7)),md=s=>Number(s.slice(5,7))+'月'+Number(s.slice(8,10))+'日',weekday=s=>'周'+'日一二三四五六'[date(s).getDay()],short=s=>s?.slice(5,16).replace('T',' ')||'',uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('')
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
 return seed(d)
}
function warn(msg){let el=$('#err');if(modal.open&&el){el.textContent=msg;el.scrollIntoView({block:'nearest'})}else{clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',3000)}}
const find=(k,id)=>db[k].find(t=>t.id===id),work=id=>find('works',id),posts=id=>db.posts.filter(x=>x.work===id),tasks=id=>db.tasks.filter(x=>x.work===id&&!x.post),done=t=>t.status==='已完成',pending=id=>tasks(id).filter(x=>!done(x)),over=t=>!done(t)&&t.due<today(),acc=id=>{let a=find('accounts',id);return a?a.platform+' · '+a.title:'未指定'},plan=id=>find('plans',id)?.title||'未归计划',sortAt=(a,b)=>a.at.localeCompare(b.at),queue=()=>db.posts.filter(x=>!x.actual).sort(sortAt)
// The landscape is decorative. All progress values and navigation remain native HTML.
function lakeScene(){
 const glass=skin==='glass'
 const hues=glass?['#e1f4ff','#bcdefc','#93c8ee','#629cd2','#447db9','#24578e','#123f70','#ffe7ac','#ffaf56']:['#fff3d7','#ffe0b6','#eac39b','#a4bbba','#7e9fa1','#426e79','#214a58','#ffe19f','#f49954']
 const [haze,light,far,mist,peak,wood,ink,gold,orange]=hues
 let seed=19
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const tree=(x,y,h,fill)=>`<path fill="${fill}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(h/50).toFixed(2)})" d="M-1 1v-6l-10 1 7-10-5 2 6-11-4 2 5-11-3 1 5-19 5 19-3-1 5 11-4-2 6 11-5-2 7 10-10-1v6z"/>`
 const ripples=Array.from({length:63},(_,i)=>{
  let y=145+rand()*70,x=115+rand()*275,w=3+rand()*34
  return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}" stroke="${i%4? '#fff':wood}" opacity="${i%4?'.61':'.16'}" stroke-width="${i%3?'.8':'1.6'}"/>`
 }).join('')
 const sparkle=Array.from({length:27},(_,i)=>{
  let w=rand()*(34-i*.65)+3
  return `<path d="M${(241-w/2+(rand()-.5)*i*1.15).toFixed(1)} ${145+i*2}h${w.toFixed(1)}" stroke="${i%3?'#fff8dc':gold}" stroke-width="${i%4?1:2}" opacity=".92"/>`
 }).join('')
 const forest=Array.from({length:56},(_,i)=>tree(293+i*2.1,154-55*(i/56)**1.7,rand()*12+i*.23+4,i%4?wood:ink)).join('')
 return `<svg class="lake" aria-hidden="true" viewBox="0 0 400 224" preserveAspectRatio="none">
 <defs>
 <linearGradient id="dawn" x2="0" y2="1"><stop stop-color="${light}" stop-opacity=".16"/><stop offset=".62" stop-color="${haze}"/><stop offset="1" stop-color="${light}"/></linearGradient>
 <linearGradient id="water" x2=".1" y2="1"><stop stop-color="${light}"/><stop offset=".32" stop-color="${haze}"/><stop offset="1" stop-color="${mist}"/></linearGradient>
 <linearGradient id="sunset" x2=".2" y2="1"><stop stop-color="${gold}"/><stop offset="1" stop-color="${orange}"/></linearGradient>
 <linearGradient id="ridge" x2="0" y2="1"><stop stop-color="${mist}"/><stop offset="1" stop-color="${haze}"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="${gold}" stop-opacity=".7"/><stop offset="1" stop-color="${gold}" stop-opacity="0"/></radialGradient>
 </defs>
 <path fill="url(#dawn)" d="M0 0h400v160H0z"/>
 <circle cx="241" cy="83" r="102" fill="url(#halo)"/>
 <circle cx="241" cy="83" r="36" fill="url(#sunset)"/>
 <g fill="#fff" opacity=".68"><path d="M264 65q4-6 20-5 9-10 21-2 15-3 27 4l31 2zM128 85q4-3 27-4 12-9 30-2 9-2 19 3l27 2zM233 94l47-4 15 3z"/></g>
 <path fill="${far}" opacity=".61" d="M0 83l58-8 39 17 21-1 23 7 19-6 23 6 28 12 19-5 11 3 27-10 9 2 31-17 27 5 32-14 34-4v90H0Z"/>
 <path fill="url(#ridge)" d="M0 106l65-14 44-17 21 6 19 9 14 1 32 17 23 8 15 8 27-7 21-11 13-2 30-15 14 4 31-22 31 13v68H0z"/>
 <path fill="${peak}" opacity=".61" d="M0 111L74 94l36 8 11 6 18-2 41 18 17 2 24 10 58-12 16-10 14-1 41-19 13 3 37-17v76H0z"/>
 <path fill="${wood}" opacity=".60" d="M0 112L56 109l26 9 25-1 33 9 22 1 22 9 29 5 38 3 42-16 25-4 49-15 33-16v62H0z"/>
 <path fill="url(#water)" d="M0 143q150-5 198-1l202-2v84H0z"/>
 <path fill="${wood}" d="M0 141l84-8 42-1 32 10 32 3-125 3zM251 145l64-18 45-1 40-25v37z" opacity=".74"/>
 <g stroke-linecap="round">${ripples}${sparkle}</g>
 <g fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"><path d="M170 57q6 0 9 4 2-6 9-8m-33-5q5 0 7 3 1-4 6-5m21-8q4 0 6 3 1-4 6-4"/></g>
 <path fill="${wood}" d="M282 155q58-10 84-34l34-18v51l-85 3z"/>${forest}
 <path fill="${wood}" opacity=".17" d="M287 158l113-5v27l-37-9 13-3-63-6 24-1z"/>
 <path fill="${ink}" d="M322 176q32-1 47-16l33-29v45z"/>
 ${tree(361,169,39,ink)}${tree(378,169,69,ink)}${tree(397,162,92,ink)}${tree(344,174,23,ink)}
 <g transform="translate(221 174)"><path stroke="${ink}" stroke-width="1.3" d="M0-42V0"/><path fill="#fffef2" d="M-2-40Q-7-20-22-4L-2-6Z"/><path fill="#f37b43" d="M2-35Q6-19 18-5L2-6Z"/><path fill="${ink}" d="M-22-2H20L14 3H-15Z"/><path fill="${ink}" opacity=".25" d="M-17 5h34L6 8H-8l18 2-24 2z"/></g>
 </svg>`
}
const empty=(s,a,l)=>'<div class="empty">'+s+(a?'<br>'+btn(a,l,'plus'):'')+'</div>',panel=(title,op,body)=>`<section class="panel"><div class="bar"><h2>${title}</h2>${op}</div>${body}</section>`,link=(a,t,i)=>btn(a,t,i,'link'),bar=(x,y)=>'<div class="bar">'+x+y+'</div>',filters=arr=>'<div class="filters">'+['全部',...arr].map(x=>btn('filter:'+x,x,'',filter===x||(!filter&&x==='全部')?'on':'')).join('')+'</div>'
function thumb(i){
 let c=i%2?['#ffb58b','#ffdf9a','#bf6e58','#623e53']:['#64b1ed','#fff4da','#789bbb','#254e73']
 return `<svg class="thumb" viewBox="0 0 54 42" aria-hidden="true"><defs><linearGradient id="sky${i}" x2=".2" y2="1"><stop stop-color="${c[0]}"/><stop offset=".72" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient></defs><path fill="url(#sky${i})" d="M0 0H54V42H0Z"/><circle cx="34" cy="17" r="6" fill="#fffae6"/><path fill="${c[2]}" d="M0 15L9 21 14 19 24 25 38 20 44 22 54 15V29H0Z"/><path fill="${c[3]}" d="M0 22l19 6 10 2H0ZM54 25L27 37 0 34v8h54Z"/><path stroke="#fffa" d="M30 31h8m-10 2h5"/></svg>`
}
const fields={views:'播放 / 阅读',likes:'点赞',comments:'评论',saves:'收藏',shares:'分享',fans:'净增粉'}
function rate(r){return r.views&&['likes','comments','saves','shares'].every(k=>r[k]!=null)?((r.likes+r.comments+r.saves+r.shares)/r.views*100).toFixed(2)+'%':'—'}
const options=(arr,v)=>arr.map(o=>{let [id,name]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(id)+'" '+(id===v?'selected':'')+'>'+esc(name)+'</option>'}).join('')
function input(k,l,v='',type='text',req=true,extra=''){
 let attr='name="'+k+'" '+(req?'required ':'')+extra
 return '<label>'+l+(Array.isArray(type)?'<select '+attr+'>'+options(type,v)+'</select>':type==='area'?'<textarea '+attr+' maxlength="90000">'+esc(v)+'</textarea>':'<input '+attr+' type="'+type+'" value="'+esc(v)+'" maxlength="520">')+'</label>'
}
const area=(k,l,v,req=false)=>input(k,l,v,'area',req),pair=(x,y)=>'<div class="pair">'+x+y+'</div>',actions=(...args)=>'<div class="actions">'+args.join('')+'</div>',info=s=>'<div class="info">'+s+'</div>',mainBtn=(a,t)=>btn(a,t,'','main'),note=s=>'<p class="note">'+esc(s)+'</p>'
function show(title,body,submit,label='保存'){
 delete modal.dataset.cx;modal.className="";modal.innerHTML=bar('<h2 id="heading">'+esc(title)+'</h2>',btn('close','','close','key','关闭'))+(submit?'<form>'+body+'<div id="err" role="alert"></div><div class="actions">'+btn('close','取消')+'<button type="submit" class="main">'+label+'</button></div></form>':body+'<div id="err" role="alert"></div>')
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
function accountEdit(id,back){
 let a=find('accounts',id)||{}
 show(id?'编辑账号':'添加账号',input('platform','平台',a.platform||'抖音','text',true,'list="platforms"')+'<datalist id="platforms">'+options(['小红书','抖音','视频号','哔哩哔哩','微信公众号','快手','YouTube'])+'</datalist>'+input('title','账号名称',a.title)+area('note','受众与栏目定位（可选）',a.note)+'<small>只用于区分发布记录，无需填写登录信息。</small>'+(id?link('remove:accounts:'+id,'移除账号'):''),f=>{
 if(db.accounts.some(x=>x.id!==id&&x.platform===f.platform&&x.title===f.title))return warn('该平台账号已经存在')
 upsert('accounts',id,f);save(back)
 })
}
