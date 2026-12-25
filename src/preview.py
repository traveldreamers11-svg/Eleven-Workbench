from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page(viewport={"width":1440,"height":900},device_scale_factor=0.86,offline=True,reduced_motion="reduce")
 page.on('pageerror',lambda e: print('error',e))
 page.on('console',lambda c: print(c.text[:120]) if c.type=='error' else None)
 page.goto(Path('自媒体运营工作台.html').resolve().as_uri())
 page.set_default_timeout(1500)
 for m in ['glass','soft']:
  page.click('[data-act="skin:'+m+'"]')
  page.screenshot(path="验证/"+m+".png")
 page.set_viewport_size({'width':1366,'height':768})
 page.click('[data-act="skin:glass"]')
 page.screenshot(path="验证/small.png")
 page.goto(Path('需求说明书.html').resolve().as_uri())
 page.screenshot(path="验证/doc.png")
 b.close()
