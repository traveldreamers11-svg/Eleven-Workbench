if(engine.jobs.length!==4||!engine.jobs[1].block||engine.jobs[0].on)throw Error('恢复中断状态失败')
action('go:auto')
// ---
if(executing||engine.jobs[2].next<Date.now()||db.ideas.length!==3||!engine.log.some(x=>x.state==='中断'))throw Error('启动补跑失败')
let j=engine.jobs[1];autoAction('edit',j.id);window.confirm=()=>true;autoAction('delete',j.id)
if(engine.jobs.length!==3||modal.open||window.fault)throw Error('删除失败')
