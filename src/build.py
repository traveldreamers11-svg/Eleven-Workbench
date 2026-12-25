from pathlib import Path
from base64 import b64encode
from markdown_it import MarkdownIt
import re
src=Path(__file__).resolve().parent
root=src.parent
def read(name):return (src/name).read_text(encoding='utf-8-sig')
def save(name,s): (root/name).write_text(s,encoding="utf8")
md=MarkdownIt().enable("table")
s=md.render(read("../功能需求.md"))
for key,caption in [('glass','液态玻璃'),('soft','柔感硅胶')]:
    path=root/'验证'/(key+'.png')
    if path.exists():
        anchor='<h2>07　验收清单</h2>'
        s=s.replace(anchor,f'<details open><summary>{caption} · 首页实测</summary><img style="width:100%;border-radius:16px;margin:12px 0" src="data:image/png;base64,{b64encode(path.read_bytes()).decode()}" alt="{caption}首页"></details>'+anchor)
nav=''
for i,t in enumerate(re.findall(r'<h2>(.*?)</h2>',s)):
    nav+=f'<a href="#s{i}">{t.split("　")[0]}　{["工作场景","案例调研","需求清单","工作流规则","统计口径","单机与界面","验收清单","交付边界"][i]}</a>'
    s=s.replace(f'<h2>{t}</h2>',f'<h2 id="s{i}">{t}</h2>')
s=re.sub(r'<td>(\d+ · P\d)</td>',r'<td><b>\1</b></td>',s)
save("需求说明书.html",'''<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>映序　产品需求说明书</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#edf5fc;color:#183450;font:15px/1.85 "Microsoft YaHei UI",sans-serif}main{margin:auto;max-width:1300px;padding:36px;display:grid;grid-template-columns:190px 1fr;gap:32px}nav{position:sticky;top:32px;align-self:start;padding:18px 4px}nav a{display:block;padding:8px 12px;border-radius:12px;color:#48617a}a{color:#095eba;text-decoration:none}nav a:hover{background:white}nav a:first-child{background:#1366ce;color:white;margin-bottom:18px;text-align:center}article{background:white;border-radius:24px;padding:4vw;min-width:0}h1{font-size:clamp(21px,3vw,36px);margin:0}h1+p{color:#527497;letter-spacing:1px}h1+p+p{background:#e5f4ff;padding:20px;border-radius:14px;font-size:18px}h2{margin:52px 0 18px;padding-top:16px;border-top:2px solid #ddebf6;font-size:22px;color:#155493;scroll-margin-top:12px}table{border-collapse:collapse;font-size:14px;line-height:1.7;width:100%}td,th{text-align:left;padding:12px 10px;vertical-align:top;border-bottom:1px solid #dae6f0}th{background:#e8f3ff}tr:nth-child(even){background:#f6faff}td b{white-space:nowrap;color:#0b61a3}td:first-child{min-width:108px}td:nth-child(2){min-width:100px}li{margin-bottom:10px}
@media(max-width:850px){main{display:block;padding:10px}nav{position:static}nav a{display:inline-block}table{display:block;overflow:auto}td{min-width:170px}}
@media print{nav{display:none}main,article{display:block;padding:0}body,table{font-size:10pt;background:white}h2,h3{break-after:avoid}tr{break-inside:avoid}td{padding:6px}h2{margin-top:16px}a{text-decoration:underline}}
</style><main><nav><a href="自媒体运营工作台.html">打开单机工作台 ↗</a>'''+nav+'</nav><article>'+s+'</article></main></html>')
bg=b64encode((src/'tide.webp').read_bytes()).decode()
save('自媒体运营工作台.html','''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'"><title>映序 · 自媒体运营工作台</title><style>'''+read('style.css').replace('TIDEBG',bg)+'''</style></head>
<body><div id="app"></div><dialog id="modal"></dialog><div role="status" id="toast"></div><input type="file" accept=".json" hidden id="upload"><script>'''+read('app.js')+'</script></body></html>')
