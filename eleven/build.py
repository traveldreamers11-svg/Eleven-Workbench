from pathlib import Path
import base64,subprocess,sys,os
from PIL import Image,ImageDraw
src=Path(__file__).resolve().parent
out=src.parent/'Eleven·工作台'
qa='--test' in sys.argv
def read(n):return (src/n).read_text(encoding='utf-8-sig')
icon=Image.new('RGBA',(256,256))
p=ImageDraw.Draw(icon)
p.rounded_rectangle((3,3,253,253),68,fill='#263f57',outline='#607789',width=5)
for x in [58,134]:
 p.line([(x,97),(x+39,69),(x+39,187)],fill='#ffa66a' if x>60 else '#faf6ed',width=24,joint='curve')
icon.save(src/'Eleven.ico')
css=read('base.css').replace('TIDEBG',base64.b64encode((src/'tide.webp').read_bytes()).decode())+read('desk.css')+read('home.css')
script='\n'.join(read(f+'.js') for f in ('base','model','layout','planner','flow','channels','library','dispatch','automatic','events'))
subprocess.run(['node','--check'],input=script.encode('utf8'),check=True)
html='''<!doctype html><html lang="zh-CN" data-skin="soft"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'"><title>Eleven·工作台</title><style>'''+css+'''</style></head><body><div id="app"></div><dialog id="modal"></dialog><div role="status" id="toast"></div><input type="file" accept=".json" hidden id="upload"><input type="file" hidden id="csv" accept=".csv"><script>'''+script+'</script></body></html>'
(src/'app.html').write_text(html,encoding='utf8')
exe=out/('ElevenTest.exe' if qa else 'Eleven·工作台-1.3.exe')
subprocess.run([os.environ['windir']+r'\Microsoft.NET\Framework64\v4.0.30319\csc.exe','/nologo','/platform:x64','/target:winexe','/optimize+','/codepage:65001','/win32icon:Eleven.ico','/resource:app.html,app.html','/resource:schema.json,schema.json','/resource:collector.mjs,collector.mjs','/out:'+str(exe),*( ['/define:TEST'] if qa else []),*['/reference:'+str(out/('Microsoft.Web.WebView2.'+s+'.dll')) for s in ['Core','WinForms']],'Desktop.cs','Dispatch.cs','Background.cs','Browser.cs'],cwd=src,check=True)
print('Built',exe.name)
