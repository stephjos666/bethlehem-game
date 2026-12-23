from playwright.sync_api import sync_playwright
import subprocess,time,base64
from PIL import Image
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  def ph(w,h,n=''):
    g=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=1.5).new_page();g.on('pageerror',lambda e:print('GERR',e));g.goto('http://localhost:8123/')
    if n:g.evaluate(f"localStorage.bt_me=JSON.stringify({{name:'{n}',team:'red',hero:0,game:'angel'}})");g.reload()
    g.wait_for_timeout(700);return g
  g=ph(390,760,'มิน');st=lambda t:print(t,g.evaluate("[__bt.mode,__bt.mus&&__bt.mus.S.name,__bt.mus&&__bt.mus.i,__bt.mg&&+__bt.mg.toFixed(2),document.querySelector('#mhome').innerText,localStorage.bt_music,localStorage.bt_mute]"))
  st('load');g.touchscreen.tap(200,200);g.wait_for_timeout(2600);st('tap');g.screenshot(path='/tmp/b1.png')
  g.click('#mhome');g.wait_for_timeout(400);st('off');g.screenshot(path='/tmp/b2.png');g.touchscreen.tap(200,200);g.wait_for_timeout(200);st('still off');g.reload();g.wait_for_timeout(600);st('reload');g.click('#mhome');g.wait_for_timeout(500);st('on')
  g.click('#play');g.wait_for_timeout(400);st('play');g.evaluate("__bt.S.a.on=true;__bt.S.d=0");g.click('#mute');g.wait_for_timeout(100);st('mute all');g.click('#pz');g.wait_for_timeout(200);g.screenshot(path='/tmp/b3.png');print('pause btn',g.inner_text('#pause'));g.click('#pause .mbtn');g.wait_for_timeout(300);st('music from pause');g.click('#res')
  g.wait_for_timeout(100);g.evaluate("__bt.finish('hit')");g.wait_for_timeout(1500);st('over');g.click('#back');g.wait_for_timeout(200);st('home')
  r=g.evaluate("""async()=>{const b=await __bt.offline(40),d=b.getChannelData(0);let pk=0,n=0;const e=[];for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v;if(v>.99)n++}for(let s=0;s<36;s+=4){let q=0;for(let i=s*44100;i<(s+4)*44100;i++)q+=d[i]*d[i];e.push(+Math.sqrt(q/176400).toFixed(3))}const o=new Int16Array(d.length);for(let i=0;i<d.length;i++)o[i]=d[i]*30000;let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return [pk,n,e,btoa(s)]}""");print('peak',r[0],'clip',r[1],'rms',r[2])
  import wave;w=wave.open('/tmp/pop.wav','wb');w.setparams((1,2,44100,0,'NONE','x'));w.writeframes(base64.b64decode(r[3]));w.close()
  for n,w_,h in [('4',360,600),('5',780,360)]:
    x=ph(w_,h,'มิน');x.screenshot(path=f'/tmp/b{n}.png')
  for d in g.evaluate("__bt.POP.m.map(b=>b.reduce((a,x)=>a+x[1],0))"):assert d==8,d
finally:srv.kill()
o=Image.new('RGB',(1500,640),'white');x=0
for n in '1234':
  m=Image.open(f'/tmp/b{n}.png').convert('RGB');m=m.resize((250,m.height*250//m.width));o.paste(m,(x,0));x+=255
o.paste(Image.open('/tmp/b5.png').convert('RGB').resize((470,217)),(1025,0));o.save('/tmp/z.png')
