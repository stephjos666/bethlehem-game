from playwright.sync_api import sync_playwright
import subprocess,time,sys
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
try:
 with sync_playwright() as p:
  b=p.chromium.launch();g=b.new_page(viewport={'width':1296,'height':1000});g.on('pageerror',lambda e:print('GERR',e));g.goto('http://localhost:8123/');g.wait_for_timeout(600)
  for part,(a,z) in enumerate([(0,5),(5,10),(10,14)]):
    g.evaluate("""([a,z])=>{let d=document.getElementById('zz');if(d)d.remove();d=document.createElement('div');d.id='zz';d.style='position:fixed;inset:0;z-index:99;background:#fff;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;align-content:start';document.body.append(d);for(let i=a;i<z;i++)for(const u of [.3,.85,1.6,2.7]){const c=document.createElement('canvas');c.style.width='100%';d.append(c);__bt.toon(c,i,u,u*4+.3)}}""",[a,z]);g.wait_for_timeout(150);g.screenshot(path=f'/tmp/a9{part}.png')
finally:srv.kill()
