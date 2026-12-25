let fixtureURL='https://www.douyin.com/user/self?showSubTab=video&showTab=favorite_collection'
const assert=(v,label)=>{if(!v)throw Error(label)}
const box=document.createElement('div');document.body.prepend(box)
box.innerHTML='<div data-e2e="user-favorite-list"><ul data-e2e="scroll-list"><li><a href="https://www.douyin.com/video/123456789?track=a"><p>测试标题</p></a></li><li><a href="https://example.com/video/111111"><p>站外</p></a></li></ul></div><a href="https://www.douyin.com/video/777777"><p>推荐</p></a>'
let d=readCards({platform:'douyin'})
assert(d?.length===1&&d[0].source==='https://www.douyin.com/video/123456789','抖音选择范围错误')
fixtureURL=fixtureURL.replace('self','someone')
assert(!readCards({platform:'douyin'}),'其他人')
const profile='/user/profile/0123456789abcdef01234567',home='https://www.xiaohongshu.com'+profile
let card=n=>'<section class="note-item"><a class="cover" href="'+home+'/'+String(n).repeat(24)+'?xsec_token=example">cover</a><div class="title">标题'+n+'</div><div class="author-wrapper"><span class="name">作者</span> 88</div></section>'
fixtureURL=home+'?tab=fav&subTab=note'
box.innerHTML='<nav><a href="'+home+'">我</a></nav><div class="sub-tab-list active">收藏</div><div class="tab-content-item" style="transform:translateX(-100%)">'+card(2)+'</div><div class="tab-content-item">'+card(1)+'</div><div class="tab-content-item" style="transform:translateX(100%)">'+card(3)+'</div>'
assert(ownProfile()===profile,'本人主页')
let x=readCards({platform:'xhs',profile})
assert(x?.length===1&&x[0].title==='标题1'&&!x[0].source.includes('token')&&x[0].note==='作者 · 作者','混入其他页 '+JSON.stringify(x))
assert(!readCards({platform:'xhs',profile:profile+'zzz'}),'他人收藏')
const panels=box.querySelectorAll('.tab-content-item')
panels[1].parentElement.classList.add('feeds-tab-container')
assert(!readCards({platform:'xhs',profile}),'切换期间误读旧页')
panels[1].insertAdjacentHTML('afterbegin','<div class="sub-tab-list"><span class="reds-tab-item active">专辑・2</span></div>')
assert(!readCards({platform:'xhs',profile}),'误读专辑')
panels[1].querySelector('.reds-tab-item').innerText='笔记・3'
assert(readCards({platform:'xhs',profile})?.length===1,'未识别当前笔记面板')
fixtureURL=home+'?tab=posted'
assert(!readCards({platform:'xhs',profile}),'自发笔记')
box.innerHTML='<div>手机号登录</div>'
assert(gate(),'登录拦截')
box.remove()

