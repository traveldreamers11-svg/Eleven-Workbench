if(space!=='mine'||db.tasks.length!==15||db.posts.length!==4||db.works.length!==2||!validate(db)||raw!==native.Read('mine'))throw Error('重启恢复失败')
action('go:review')
let t=db.tasks.find(t=>t.post)
let csv='\ufeff'+csvCols.join(',')+'\n'+[t.post,'账号','作品',t.stage,t.due,156,9,1,2,0,-1,'核对','新实验'].join(',')+'\n'
let transfer=new DataTransfer();transfer.items.add(new File([csv],'metrics.csv',{type:'text/csv'}));$('#csv').files=transfer.files;$('#csv').dispatchEvent(new Event('change'))
// ---
if(!modal.open||!modal.innerText.includes('覆盖 1 条'))throw Error('CSV 导入预览失败 '+document.body.innerText.slice(-300))
modal.querySelector('form').requestSubmit()
let t=db.tasks.find(t=>t.post)
if(find('posts',t.post).snaps.find(r=>r.stage===t.stage).views!==156)throw Error('CSV 更新失败')
if(window.fault)throw Error(JSON.stringify(window.fault))
action('go:home')
