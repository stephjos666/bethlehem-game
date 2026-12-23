import subprocess,time,json,urllib.request as U
from playwright.sync_api import sync_playwright
from PIL import Image
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
A='http://localhost:8123/api'
def post(o):return json.loads(U.urlopen(U.Request(A,json.dumps(o).encode())).read())
AUTO='''(n)=>{const B=__bt,S=B.S;let c=0;while(B.mode==='run'&&c++<60*90&&S.a.n<n){const a=S.a;if(a.q)return 'ask';const nx=a.gates.find(o=>o.x+o.w-S.d>-18);let y=390;if(nx)y=nx.q?(nx.asked?(nx.opt[0]===nx.asked.a?203:593):398):B.aC(nx);if(a.y+a.vy*.03>y+34)B.aTap();B.tick(1/60)}return B.mode+S.a.n}'''
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  h=b.new_page(viewport={'width':1366,'height':768});h.on('pageerror',lambda e:print('HERR',e));h.goto('http://localhost:8123/host.html');h.wait_for_timeout(300);h.fill('#u2',A);h.fill('#u3','2512');h.click('#save');h.wait_for_timeout(900);h.screenshot(path='/tmp/a2h0.png')
  for nm,w,H in [('p',390,760),('s',360,600),('l',780,360),('t',820,1100)]:
    g=b.new_context(viewport={'width':w,'height':H},has_touch=True,is_mobile=True,device_scale_factor=1.5).new_page();g.on('pageerror',lambda e:print('GERR',nm,e));g.goto('http://localhost:8123/?s='+A);g.wait_for_timeout(900);S=lambda k:g.screenshot(path=f'/tmp/a2{nm}{k}.png')
    S(0);g.click('#howb');g.wait_for_timeout(250);S(1);g.click('#hok');g.click('#dressb');g.click('#tabs button:nth-child(4)');g.wait_for_timeout(700);S(2);g.click('#opts button:nth-child(3)');g.click('#dok')
    g.click('#play');g.fill('#who','นีโน่');g.click('#go');g.wait_for_timeout(500);S(3);g.mouse.click(w/2,H/2)
    print(nm,g.evaluate(AUTO,2));g.wait_for_timeout(30);S(4);print(g.evaluate("__bt.S.a.n=0;1"),g.evaluate(AUTO,9));g.wait_for_timeout(950);S(5)
    print('fit',g.evaluate("[...document.querySelectorAll('#gq>div')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)]})"))
    g.evaluate("()=>{const B=__bt;B.aTap();for(let i=0;i<42;i++){const a=B.S.a,o=a.gates.find(o=>o.q&&o.asked&&!o.judged);if(o&&a.y>(o.opt[0]===o.asked.a?203:593)+30&&a.vy>-100)B.aTap();B.tick(1/60)}}");S(6)
    print(g.evaluate(AUTO,5));g.wait_for_timeout(120);S(7);g.wait_for_timeout(2500);S(8);g.close()
finally:srv.kill()
def sh(ks,out,hh):
  ims=[Image.open(f'/tmp/a2{k}.png').convert('RGB') for k in ks];ims=[m.resize((round(m.width*hh/m.height),hh)) for m in ims];o=Image.new('RGB',(sum(m.width+8 for m in ims),hh),'white');x=0
  for m in ims:o.paste(m,(x,0));x+=m.width+8
  o.save(out)
sh(['p%d'%i for i in range(5)],'/tmp/a2P.png',760);sh(['p%d'%i for i in range(5,9)]+['t0'],'/tmp/a2Q.png',760);sh(['s0','s1','s2','s4','s5','s8'],'/tmp/a2S.png',600)
o=Image.new('RGB',(1572,1480),'white')
for i,k in enumerate([0,1,2,3,4,5,6,8]):o.paste(Image.open(f'/tmp/a2l{k}.png').convert('RGB').resize((780,360)),(i%2*790,i//2*370))
o.save('/tmp/a2L.png')
