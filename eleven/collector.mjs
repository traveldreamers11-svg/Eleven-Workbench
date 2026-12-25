// job is injected by the native host, with a fixed platform, hex id and bounded count.
// Only rendered pages. No storage, private endpoints, messages or downloads.
function gate(){
 const visible=e=>e.getClientRects().length&&!e.closest('[hidden],[aria-hidden="true"]')
 return [...document.querySelectorAll('iframe[src*="captcha"],[class*="captcha" i],.geetest_panel,[class*="verify-container" i],.login-container,.login-modal')].some(visible)||
 /扫码登录|手机号登录|登录后才可|登录后可查看|登录后即可观看|请先登录|登录后推荐更懂|请完成验证|检测到高危插件|滑块验证|请进行安全验证|安全验证后/.test(document.body?.innerText||'')
}
function ownProfile(){
 for(const a of document.querySelectorAll('a[href*="/user/profile/"]')){
  if(!a.getClientRects().length||!a.closest('aside,nav,.side-bar,.sidebar,.side-bar-component,.user,[class*="side-bar"]')||a.closest('.note-item,article')||a.innerText.trim()!=='我')continue
  const u=new URL(a.href)
  if(u.origin==='https://www.xiaohongshu.com'&&/^\/user\/profile\/[0-9a-f]{24}\/?$/i.test(u.pathname))return u.pathname.replace(/\/$/,'')
 }
 return ''
}
function readCards({platform,profile}){
 const dy=platform==='douyin',url=new URL(location.href)
 const visible=e=>e&&e.getClientRects().length&&!e.closest('[hidden],[aria-hidden="true"],[inert]')&&getComputedStyle(e).visibility!=='hidden'
 const clean=s=>String(s||'').replace(/[\s\u0000-\u001f\u007f]+/g,' ').trim().slice(0,320).replace(/[\ud800-\udbff]$/,'')
 let root
 if(dy){
  if(url.origin!=='https://www.douyin.com'||url.pathname!=='/user/self'||url.searchParams.has('modal_id')||
   !['favorite_collection','favorite','collection'].includes(url.searchParams.get('showTab'))||!['video','all',null].includes(url.searchParams.get('showSubTab')))return null
  root=[...document.querySelectorAll('[data-e2e="user-favorite-list"]')].find(visible)
 }else{
  if(!profile||url.origin!=='https://www.xiaohongshu.com'||url.pathname.replace(/\/$/,'')!==profile)return null
  const tab=[...document.querySelectorAll('.sub-tab-list,[role="tab"],.reds-tab-item,.tab-item,.tabs .tab')].find(e=>visible(e)&&/^收藏(?:\s*\d+)?$/.test(e.innerText.trim()))
  const active=tab&&(tab.matches('.active,.reds-tab-item-active,.selected,[aria-selected="true"]')||tab.querySelector('.active,.selected')||/\b(active|selected)\b/.test(tab.className))
  root=[...document.querySelectorAll('#userCollect,#userCollected,#collect,#collection,.collect-container,.collect-list,[data-type="collect"],[data-tab="collect"][role=tabpanel]')].find(e=>visible(e)&&(e.querySelector('.note-item')||/还没有收藏|暂无收藏/.test(e.innerText)))
  const route=['fav','collect','collection'].includes(url.searchParams.get('tab'))&&[null,'note','notes'].includes(url.searchParams.get('subTab'))
  if(!active&&!route&&!root)return null
  if(!root&&route){
   // Only one panel may occupy the viewport after the horizontal tab transition.
   const shown=[...document.querySelectorAll('.tab-content-item')].filter(e=>{
    if(!visible(e)||e.closest('#userPosted,#userLiked'))return false
    if(e.closest('.feeds-tab-container')&&(!active||!/^笔记/.test(e.querySelector('.sub-tab-list .reds-tab-item.active')?.innerText.trim()||'')))return false
    const r=e.getBoundingClientRect()
    return r.width>100&&Math.min(innerWidth,r.right)-Math.max(0,r.left)>r.width*.90&&
     (e.querySelector('.note-item')||/还没有收藏|暂无收藏/.test(e.innerText))
   })
   if(shown.length===1&&(!tab||active)&&!shown[0].querySelector('#userPosted,#userLiked'))root=shown[0]
  }
  if(!root&&active){
   const panels=[...document.querySelectorAll('.feeds-container,[role="tabpanel"]')].filter(e=>visible(e)&&e.querySelector('.note-item')&&!e.closest('#userPosted,#userLiked,[class*="recommend"]'))
   if(panels.length===1&&!document.querySelector('#userPosted .note-item')&&url.searchParams.get('tab')==='collect')root=panels[0]
  }
 }
 if(!root)return null
 const items=[],seen=new Set()
 const cards=root.querySelectorAll(dy?'[data-e2e="scroll-list"] li a[href]':'.note-item')
 for(const card of cards){
  if(!visible(card)||card.closest('aside,nav,[class*="recommend" i],[data-e2e*="recommend"],[data-e2e*="related"]'))continue
  const a=dy?card:card.querySelector('a.cover[href],a[href*="/explore/"],a[href*="/discovery/item/"],a[href*="/user/profile/"]')
  if(!a)continue
  const dest=new URL(a.href)
  if(dest.origin!==url.origin||dest.username||dest.password)continue
  let m=dy?dest.pathname.match(/^\/(video|note|article)\/([1-9]\d{4,29})\/?$/):dest.pathname.match(/^\/(?:explore|discovery\/item|user\/profile\/[\da-f]{24})\/([\da-f]{24})\/?$/i)
  if(!m)continue
  const source=dy?dest.origin+'/'+m[1]+'/'+m[2]:dest.origin+'/explore/'+m[1]
  if(seen.has(source))continue
  const title=clean(card.querySelector(dy?'p':'.title')?.innerText||a.title||card.querySelector('img')?.alt||(dy?a.innerText.split('\n').slice(1).join(' '):''))
  if(!title||/^(已失效视频|已删除|作品已失效)$/.test(title))continue
  const author=dy?'':clean(card.querySelector('.author .name,.author-wrapper .name')?.innerText)
  seen.add(source)
  items.push({title,source,note:author?'作者 · '+author:dy?'来自抖音收藏作品':'来自小红书收藏笔记'})
 }
 return items.length||/暂无收藏|还没有收藏|还没有任何收藏|还没有收藏过|暂无内容/.test(root.innerText)?items:null
}
async function collect(){
 const entry=(await listTaskSpaces()).find(s=>s.name===job.name)
 if(entry&&(entry.ownership==='user'||entry.ownership==='agentDelegatedToUser'&&!job.resume))return {status:'control'}
 const task=!entry?await createTaskSpace(job.name):entry.ownership==='agentDelegatedToUser'?await takeOverTaskSpace(job.name):await useTaskSpace(job.name)
 const page=task.page('p1'),dy=job.platform==='douyin'
 const login=async()=>{await task.handOff();return {status:'login'}}
 let profile=''
 try{
  await page.goto(dy?'https://www.douyin.com/user/self?showSubTab=video&showTab=favorite_collection':'https://www.xiaohongshu.com/explore')
  if(await page.evaluate(gate))return login()
  if(!dy){
   await page.waitForFunction(()=>[...document.querySelectorAll('a[href*="/user/profile/"]')].some(a=>a.innerText.trim()==='我')||/手机号登录|扫码登录/.test(document.body.innerText),undefined,{timeout:10000}).catch(()=>{})
   if(await page.evaluate(gate))return login()
   profile=await page.evaluate(ownProfile)
   if(!profile)return {status:'unsupported'}
   await page.goto('https://www.xiaohongshu.com'+profile)
   await page.waitForFunction(()=>document.body.innerText.includes('收藏'),undefined,{timeout:10000}).catch(()=>{})
   if(await page.evaluate(gate))return login()
   const snap=await page.snapshot()
   if(!snap.includes('收藏'))return {status:'unsupported'}
   const main=await page.evaluate(()=>[...document.querySelectorAll('.sub-tab-list > span')].some(e=>e.innerText.trim()==='收藏'))
   await page.click(main?"xpath=//*[contains(concat(' ',normalize-space(@class),' '),' sub-tab-list ')]/span[normalize-space(.)='收藏']":'text="收藏"')
  }
  await page.waitForFunction(()=>document.querySelector('[data-e2e="user-favorite-list"] li a[href],#userCollect .note-item,#userCollected .note-item,#collect .note-item,.collect-container .note-item,.collect-list .note-item')||[...document.querySelectorAll('.tab-content-item')].some(el=>{
   const r=el.getBoundingClientRect()
   if(el.closest('.feeds-tab-container')&&!/^笔记/.test(el.querySelector('.sub-tab-list .reds-tab-item.active')?.innerText.trim()||''))return false
   return ['fav','collect','collection'].includes(new URL(location.href).searchParams.get('tab'))&&r.width>100&&Math.min(innerWidth,r.right)-Math.max(0,r.left)>r.width*.90&&el.querySelector('.note-item')
  })||/暂无收藏|还没有收藏|手机号登录|扫码登录|请完成验证/.test(document.body.innerText),undefined,{timeout:12000}).catch(()=>{})
  if(await page.evaluate(gate))return login()
  const items=await page.evaluate(readCards,{platform:job.platform,profile})
  if(!items)return {status:'unsupported'}
  return {status:'ok',items:items.slice(0,job.limit)}
 }catch(e){
  if(/control|ownership|closed|hand.?off/i.test(String(e)))return {status:'control'}
  if(await page.evaluate(gate).catch(()=>false))return login()
  return {status:'unsupported'}
 }
}
console.log(job.marker+JSON.stringify(await collect().catch(()=>({status:'control'}))))

