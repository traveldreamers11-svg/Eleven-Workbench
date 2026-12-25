window.test=(ok,msg)=>{if(!ok)throw Error(msg)}
window.hit=a=>{let el=[...(modal.open?modal:document).querySelectorAll('[data-act]')].find(x=>x.dataset.act===a);test(el,'找不到 '+a);el.click()}
window.submit=values=>{let f=modal.querySelector('form');test(f,'没有表单');for(let [k,v] of Object.entries(values)){let el=f.elements.namedItem(k);test(el,'找不到字段 '+k);if(el.type==='checkbox')el.checked=!!v;else el.value=v}test(f.checkValidity(),'form invalid');f.requestSubmit();test(!$('#err')?.textContent,$('#err')?.textContent)}
window.doneRun=()=>test(!executing&&!window.fault,JSON.stringify([executing,window.fault]))
hit('go:auto');test(!document.querySelector('.auto-cards'),'demo')
hit('auto:mine');test(space==='mine'&&view==='auto','switch')
window.demoFirst=read('demo')
test(new Date(nextTime({period:'weekly',time:'09:00',weekday:'1'},+new Date('2026-12-21T10:00'))).getDate()===28,'week')
test(new Date(nextTime({period:'daily',time:'09:00'},+new Date('2026-12-31T10:00'))).getFullYear()===2027,'year')
test(autoURL('https://www.xiaohongshu.com/user/profile/abc/123456789012345678901234?xsec_token=secret','xhs')==='https://www.xiaohongshu.com/explore/123456789012345678901234','token')
let rejected=false;try{autoURL('https://fake.com/video/122222','douyin')}catch{rejected=true}test(rejected,'domain')
hit('auto:new:douyin');submit({time:'09:10',first:true})
// ---
doneRun();test(db.ideas.length===1&&engine.log.length===1,JSON.stringify(engine))
window.dy=engine.jobs[0]
hit('auto:run:'+dy.id)
hit('auto:new:xhs')
modal.querySelector('[name=title]').value='我的小红书收藏'
// ---
doneRun();test(db.ideas.length===1&&dy.last.includes('重复 1'),'dedup');test(modal.open&&modal.querySelector('[name=title]').value==='我的小红书收藏','覆盖编辑')
submit({limit:17,first:true,time:'10:00',ai:true})
// ---
doneRun();window.red=engine.jobs[1];test(red.login&&!!red.block&&db.ideas.length===1,'login')
red.next=0;autoTick();test(!executing,'blocked retry')
// ---
hit('auto:run:'+red.id)
// ---
doneRun();test(db.ideas.length===2&&!red.block&&engine.log[0].extra.includes('模拟回传'),'AI '+JSON.stringify(engine.log[0]))
hit('auto:new:web');submit({scope:'近一周摄影教程',period:'weekly',time:'08:00',first:true})
// ---
doneRun();test(engine.jobs.length===3&&db.ideas.length===3&&read('demo')===demoFirst&&raw===read('mine'),'writeback')
test(document.body.scrollWidth<=innerWidth,'overflow')
// ---
hit('skin:glass');hit('auto:global');dy.next=0;autoTick();test(!executing,'pause')
hit('auto:global');test(executing?.j===dy,'catchup')
// ---
doneRun();test(dy.next>Date.now(),'repeated missed runs');autoTick();test(!executing,'catchup twice')
hit('skin:soft');hit('go:task');hit('cxqueue');hit('cxtask');submit({title:'读本人收藏',collector:'favorites'})
window.tid=db.tasks[0].id;hit('autolink:douyin:'+tid);submit({first:true})
// ---
doneRun();test(done(db.tasks[0])&&engine.jobs.at(-1).on===false,'linked')
test(validate(db)&&raw===read('mine'),'db')
hit('auto:toggle:'+dy.id);test(!dy.on,'pause')
hit('auto:edit:'+red.id);submit({limit:5,ai:false,time:'17:00'});test(engine.jobs[1].time==='17:00','edit')
engine.jobs[1].running='old';engine.jobs[2].next=0;autoSave()

