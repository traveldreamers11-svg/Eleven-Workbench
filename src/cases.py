from markdown_it import MarkdownIt
from pathlib import Path
import re
root=Path(__file__).resolve().parent.parent
source=(root/'案例调研.md').read_text(encoding='utf-8-sig')
md=MarkdownIt().enable('table')
def html(s):
 return md.render(s.strip()).replace('<a href=','<a target="_blank" rel="noopener noreferrer" href=').replace('<table>','<div class="table"><table>').replace('</table>','</table></div>')
main,rest=source.split('## 案例索引')
listing,needs=rest.split('## 对照当前单机版的改进清单')
notes,*parts=listing.split('### ')
top,workflow=main.split('## 把一周的运营排进工作台')
top=html(top).replace('<ul>','<ul class="top">')
cards=''
for i,s in enumerate(parts,1):
 title,tag,*content=s.strip().split('\n\n')
 name=title.split('　',1)[1]
 topic,origin=tag.split('　·　')
 cards+=f'<article id="c{i:02}" data-type="{origin}"><div class="meta"><span>{i:02}　{topic}</span><span>{origin}</span></div><h3>{name}</h3>'+html('\n\n'.join(content))+'</article>'
table=html('## 对照当前单机版的改进清单'+needs)
def jump(m):
 return '<td class="refs">'+''.join(f'<a href="#c{i}">{i}</a> ' for i in m[1].split('、'))+'</td>'
table=re.sub(r'<td>(\d\d(?:、\d\d)*)</td>',jump,table)
out='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>映序 · 案例与功能取舍</title>
<style>
*{box-sizing:border-box}html{scroll-padding-top:86px;background:#edf4fb;color:#142f4a;font:15px/1.78 "Segoe UI","Microsoft YaHei UI",sans-serif}body{margin:0;background:radial-gradient(ellipse 75% 420px at 16% 0,#c1e6ff,transparent),radial-gradient(ellipse 70% 320px at 100% 0,#fce9de,transparent)}main,nav{width:min(1210px,94%);margin:auto}header{position:sticky;top:0;z-index:1;background:#f6fbffda;backdrop-filter:blur(18px);box-shadow:0 1px #1d527917}nav{display:flex;align-items:center;gap:24px;height:62px;overflow:auto;white-space:nowrap}nav b{margin-right:auto;font-size:17px}a{color:#075eb6;text-decoration:none}a:hover{text-decoration:underline}main{padding:38px 0 64px}h1,h2,h3,p{margin:0 0 14px}h1{font-size:clamp(23px,3.3vw,42px);line-height:1.25}h1+p,.meta{color:#466581;font-size:14px}h1+p+p{font-size:17px;max-width:940px}h2{font-size:24px;margin:38px 0 18px}h3{font-size:22px;margin-top:12px}.top,.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;padding:0}.cards{grid-template-columns:repeat(2,minmax(0,1fr))}.top li,article,section,.table{background:#ffffffcc;border-radius:22px;padding:24px;list-style:none;box-shadow:0 10px 30px -20px #3574a955,inset 1px 1px 2px #fff}.top li{font-size:14px}.top strong{display:block;font-size:19px}.top a,.cards a,.refs a{display:inline-block;padding:4px 10px;background:#e9f3ff;border-radius:10px;margin:6px 0;font-size:13px}.top li{color:#435b74}.meta{display:flex;justify-content:space-between}.meta span:first-child{font-weight:600;color:#03695e}article{display:flex;flex-direction:column}article p:last-child{margin:auto 0 0;border-top:1px solid #d9e6f1;padding-top:12px}article:target{outline:3px solid #157fee}article[hidden]{display:none}section{padding:16px 24px;color:#415975;font-size:14px}section p:last-child{margin:0}.filters{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:20px 0}button,input{color:inherit;font:inherit;border:1px solid #dae6ef;background:#ffffffb0;padding:7px 16px;border-radius:24px}button{cursor:pointer}button[aria-pressed=true]{background:#125fb9;color:#fff}input{margin-left:auto;min-width:220px}.table{overflow:auto;padding:0}table{border-collapse:collapse;width:100%;font-size:14px}td,th{text-align:left;padding:14px;vertical-align:top;border-bottom:1px solid #dae6ef}th{background:#d7eafa}td:first-child,th{white-space:nowrap}td:nth-child(2){min-width:95px;font-weight:600}td:nth-child(3){min-width:170px}.refs{min-width:130px}.refs a{padding:2px 7px;margin:1px}#count{color:#456583}
@media(max-width:820px){.cards,.top{grid-template-columns:auto}nav{gap:15px}input{margin:0;width:100%}td{min-width:100px}td:nth-child(4),td:nth-child(5){min-width:225px}}
@media print{header,.filters{display:none}body,html{background:white;font-size:10pt}.top,.cards{display:block}article,tr,.top li{break-inside:avoid}.table{overflow:visible}table{font-size:8pt}td,th{min-width:0!important;padding:4px}h2{break-after:avoid}}
</style>
<header><nav><b>映序　/　调研手册</b><a href="#first">推荐</a><a href="#cases">案例索引</a><a href="#work">一周排程</a><a href="#needs">改进清单</a><a href="自媒体运营工作台.html">打开工作台 ↗</a></nav></header><main id="first">'''+top+'''<h2 id="cases">案例索引</h2><section>'''+html(notes)+'''</section>
<div class="filters"><button aria-pressed="true">全部</button><button>源码</button><button>抖音公开文案</button><button>项目说明</button><button>官方文档</button><input type="search" aria-label="筛选案例" placeholder="搜索脚本、工时、复盘…"><span id="count"></span></div><div class="cards">'''+cards+'''</div><div id="work">'''+html('## 把一周的运营排进工作台'+workflow)+'''</div><div id="needs">'''+table+'''</div></main>
<script>
const all=[...document.querySelectorAll('article')],buttons=[...document.querySelectorAll('button')],q=document.querySelector('input')
let type='全部'
function render(){let n=0;for(let el of all){el.hidden=(type!=='全部'&&el.dataset.type!==type)||!el.textContent.toLowerCase().includes(q.value.trim().toLowerCase());if(!el.hidden)n++}for(let b of buttons)b.setAttribute('aria-pressed',b.innerText===type);document.querySelector('#count').textContent=n+' / '+all.length}
for(let b of buttons)b.onclick=()=>{type=b.innerText;render()}
q.oninput=render;render()
document.querySelectorAll('.refs a').forEach(a=>a.onclick=()=>{q.value='';type='全部';render()})
</script></html>'''
(root/'工作台案例与功能取舍.html').write_text(out,encoding='utf8')
assert len(parts)==12 and out.count('class="refs"')==12
print('case cards',len(parts),'references',out.count('href="#c'),'external',out.count('href="https:'))
