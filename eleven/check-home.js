window.assertHome=(v,m)=>{if(!v)throw Error(m+' '+JSON.stringify(window.fault))}
window.checkHome=()=>{assertHome(!window.fault,'app error');assertHome(document.body.scrollWidth<=innerWidth+1,'horizontal scroll');assertHome(document.querySelectorAll('.meter .day').length===7,'week')}
window.tapHome=a=>{let b=[...document.querySelectorAll('main [data-act]')].find(b=>b.dataset.act===a);assertHome(b,a);b.click()}
checkHome()
assertHome($('.target-plan')&&$('.lake')&&!$('.orb'),'overview')
tapHome('plan:'+db.plans[0].id);assertHome(modal.open,'plan details');modal.close()
tapHome('day:'+mon(today()));assertHome(selected===mon(today()),'date')
document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))
assertHome(selected===add(mon(today()),1)&&document.activeElement.getAttribute('aria-pressed')==='true','arrow nav')
tapHome('day:'+today())
// ---
window.fullDay=add(mon(today()),3)
window.markDay=(d,finished)=>{db.tasks=db.tasks.filter(t=>!t.post||t.due!==d);db.tasks.filter(t=>t.due===d).forEach(t=>t.due=add(d,1));db.tasks.unshift({title:'整理剪辑脚本与分镜',id:'one',status:finished?'已完成':'待办',done:finished?d+'T09:20':'',start:d,due:d,min:45,spent:finished?32:0,priority:'普通'});selected=d;render()}
markDay(fullDay,true);checkHome()
assertHome($('.all-done')&&$('.lake-number strong').innerText==='100%'&&!$('.lake-detail').innerText.includes('0 分钟'),'complete')
assertHome($('.lake-detail').getBoundingClientRect().bottom<=$('.days').getBoundingClientRect().top+1,'日期与状态重叠')
// ---
action('skin:glass');checkHome()
// ---
action('skin:soft');action('spaces');checkHome()
assertHome(!$('.lake-number strong')&&$('.no-plan'),'blank')
tapHome('taskadd');assertHome(modal.open&&modal.querySelector('[name=due]').value===selected,'task creation');modal.close()
// ---
db.ideas.push({title:'雨天的街角，如何拍出倒影的层次？',id:'sample',state:'待筛选'})
render();tapHome('idea:sample');assertHome(modal.open,'ideas');modal.close()
db.tasks.push({title:'跟进测试',id:'late',status:'待办',due:add(today(),-2),priority:'普通',min:20,spent:0})
render();checkHome();tapHome('late');assertHome(view==='task'&&filter==='逾期','late');action('go:home')
assertHome(!window.fault,'js error')
