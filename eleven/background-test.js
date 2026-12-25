// WAIT_BACKGROUND_TICK
action('spaces')
action('go:auto')
engine.jobs=[{title:'后台同步',id:uid(),period:'daily',time:'09:00',on:true,kind:'douyin',limit:4,next:Date.now()+1000}]
autoSave()
autoHost('hide')
// ---
if(db.ideas.length!==1||engine.jobs[0].next<=Date.now()||executing||window.fault)throw Error('后台调度失败 '+JSON.stringify([document.hidden,engine,window.fault]))

