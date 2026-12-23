from playwright.sync_api import sync_playwright
import subprocess,time,json,urllib.request as U
from PIL import Image
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
A='http://localhost:8123/api'
def post(o):return json.loads(U.urlopen(U.Request(A,json.dumps(o).encode())).read())
try:
 with sync_playwright() as p:
  h=p.chromium.launch().new_page(viewport={'width':1536,'height':735});h.on('pageerror',lambda e:print('HERR',e));w=h.wait_for_timeout
  h.goto('http://localhost:8123/host.html');w(300);h.fill('#u2',A);h.fill('#u3','2512');h.click('#save');w(700);h.click('[data-m=solo]');w(600);h.click('#start');w(900)
  for i in range(37):post(dict(a='score',game='angel',name='น้อง%d'%(i+1),team='solo',hero=int('1'+''.join(str((i*3+j)%5) for j in range(10))),score=5000-i*110,dist=9,dev='d%d'%i,run='r%d'%i,sinceStart=100,sinceEnd=50))
  w(5000);st=lambda t:print(t,h.locator('#board li').count(),h.evaluate("[board.scrollTop|0,board.scrollHeight,board.clientHeight]"),h.inner_text('.nt').replace('\n',' '))
  st('live');h.screenshot(path='/tmp/c1.png');w(7000);st('auto 1');h.screenshot(path='/tmp/c2.png');w(28000);st('auto later')
  h.mouse.move(500,400);h.mouse.wheel(0,99999);w(900);st('manual end');h.screenshot(path='/tmp/c3.png');a=h.evaluate('board.scrollTop');w(9000);print('held',a==h.evaluate('board.scrollTop'))
  li=h.locator('#board li').last;print('last:',li.inner_text().replace('\n',' '));li.hover();li.locator('.x').click();li.locator('.x').click();w(1800);st('hide last')
  t=time.time();n=h.evaluate("new Promise(r=>{let n=0,s=performance.now();(function f(){n++;performance.now()-s<2000?requestAnimationFrame(f):r(n/2)})()})");print('fps',n)
  h.click('#stop');h.click('#stop');w(900);st('closed');h.evaluate('board.scrollTop=1500');w(600);h.screenshot(path='/tmp/c4.png')
finally:srv.kill()
o=Image.new('RGB',(1550,745),'white')
for i in range(4):o.paste(Image.open(f'/tmp/c{i+1}.png').convert('RGB').resize((770,368)),(i%2*778,i//2*375))
o.save('/tmp/z.png')
