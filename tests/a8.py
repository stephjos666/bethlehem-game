from playwright.sync_api import sync_playwright
import subprocess,time
from PIL import Image
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  def ph(w,h,story=0):
    g=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=1.5).new_page();g.on('pageerror',lambda e:print('GERR',e));g.goto('http://localhost:8123/?s=http://localhost:8123/api');g.evaluate(f"localStorage.bt_me=JSON.stringify({{name:'มิน',team:'red',hero:0}});localStorage.bt_story='{story}'");g.reload();g.wait_for_timeout(1300);return g
  g=ph(390,760);g.screenshot(path='/tmp/a8a.png');g.click('#bookb');g.wait_for_timeout(200);g.screenshot(path='/tmp/a8b.png');g.click('#sgo')
  g.click('#play');g.wait_for_timeout(300);g.touchscreen.tap(200,400);g.wait_for_timeout(100);g.evaluate("__bt.S.bonus=560");g.wait_for_timeout(200);print('angel',g.evaluate('__bt.mode'),g.inner_text('#stt'),g.is_disabled('#sgo'));g.screenshot(path='/tmp/a8c.png');g.wait_for_timeout(1000)
  d=g.evaluate('__bt.S.d');g.wait_for_timeout(300);print('frozen',d==g.evaluate('__bt.S.d'));g.click('#sgo');g.wait_for_timeout(200);print(g.evaluate('[__bt.mode,__bt.S.a.on]'));g.touchscreen.tap(200,400);g.wait_for_timeout(150);print(g.evaluate('[__bt.mode,__bt.S.a.on]'));g.evaluate("__bt.S.bonus=1600");g.wait_for_timeout(1200);print(g.inner_text('#stt'));g.click('#sgo');g.evaluate("__bt.finish('hit')");g.wait_for_timeout(1500);print(g.inner_text('#nx'));g.screenshot(path='/tmp/a8d.png');g.click('#back')
  g.click('#gsel [data-g=camel]');g.click('#play');g.wait_for_timeout(400);g.evaluate("__bt.S.bonus=1000");g.wait_for_timeout(1300);print('camel',g.evaluate('__bt.mode'),g.inner_text('#stt'));g.click('#sgo');g.wait_for_timeout(300);print(g.evaluate('__bt.mode'));g.evaluate("__bt.finish('hit')");g.wait_for_timeout(1300);print(g.inner_text('#nx'));g.click('#back');g.click('#bookb');g.click('#sprev');print(g.inner_text('#story header'))
  g=ph(390,760,14);g.click('#play');g.touchscreen.tap(200,400);g.evaluate("__bt.S.bonus=9000");g.wait_for_timeout(200);print('all got',g.evaluate('__bt.mode'))
  g.evaluate("(()=>{document.body.innerHTML='<div id=z style=\"position:fixed;inset:0;overflow:auto;background:#fff;display:grid;grid-template-columns:1fr 1fr;gap:4px;align-content:start\"></div>';for(let i=0;i<14;i++){const c=document.createElement('canvas');c.style.width='100%';z.append(c);__bt.scene(c,i)}})()");g.set_viewport_size({'width':700,'height':1190});g.wait_for_timeout(200);g.screenshot(path='/tmp/a8s.png')
  for n,w,h in [('e',360,600),('f',780,360)]:
    g=ph(w,h,10 if n=='e' else 11);g.screenshot(path=f'/tmp/a8{n}1.png');g.click('#bookb');g.wait_for_timeout(200);g.screenshot(path=f'/tmp/a8{n}2.png');g.click('#sgo');g.click('#howb');g.wait_for_timeout(200);g.screenshot(path=f'/tmp/a8{n}3.png')
finally:srv.kill()
o=Image.new('RGB',(1900,1500),'white')
x=0
for n in ['a','b','c','d','e1','e2','e3']:
  m=Image.open(f'/tmp/a8{n}.png').convert('RGB');m=m.resize((265,m.height*265//m.width));o.paste(m,(x,0));x+=270
for i in range(3):o.paste(Image.open(f'/tmp/a8f{i+1}.png').convert('RGB').resize((620,286)),(1230,530+i*295))
m=Image.open('/tmp/a8s.png').convert('RGB');o.paste(m.resize((560,m.height*560//m.width)),(0,530))
o.save('/tmp/z.png')
