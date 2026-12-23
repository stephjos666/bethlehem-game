from playwright.sync_api import sync_playwright
import subprocess,time,base64,wave
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
try:
 with sync_playwright() as p:
  g=p.chromium.launch().new_page(viewport={'width':390,'height':760});g.on('pageerror',lambda e:print('GERR',e));g.goto('http://localhost:8123/')
  g.evaluate("localStorage.bt_me=JSON.stringify({name:'a',team:'red',hero:0,game:'angel'})");g.reload();g.wait_for_timeout(500)
  N="__bt.mus&&__bt.mus.S.name"
  seen=[]
  for k in range(17):
    g.click('#play' if k==0 else '#again');g.wait_for_timeout(250);seen.append(g.evaluate(N));g.evaluate("__bt.finish('hit')");g.wait_for_timeout(1100)
  print(seen[:8]);assert len(set(seen[:8]))==8 and len(set(seen[8:16]))==8 and seen[7]!=seen[8]
  print('results page',g.evaluate(N));g.click('#again');g.wait_for_timeout(200)
  a=g.evaluate(N);g.evaluate("__bt.S.a.on=false;__bt.mus.i=__bt.mus.S.n.length;__bt.mus.t=0");g.wait_for_timeout(500);print('song ends:',a,'->',g.evaluate(N),g.evaluate('__bt.mode'))
  K=g.evaluate("[__bt.KINGS.n.reduce((a,x)=>a+x[1],0),__bt.KINGS.lh.length*3,__bt.KINGS.q]");print('units',K,'sec',K[0]*K[2]);assert K[0]==K[1]
  g.evaluate("__bt.song(__bt.KINGS)");g.evaluate("__bt.S.a.on=false");g.wait_for_timeout(6000);print('live',g.evaluate("[__bt.mus.S.name,__bt.mus.i,__bt.mus.bi,+(__bt.mus.t-__bt.mus.bt).toFixed(2)]"))
  for n,sec in [('KINGS',51)]:
    r=g.evaluate("""async([n,sec])=>{const b=await __bt.rec(__bt[n],sec),d=b.getChannelData(0);let pk=0;const o=new Int16Array(d.length);for(let i=0;i<d.length;i++){pk=Math.max(pk,Math.abs(d[i]));o[i]=d[i]*30000}let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return [pk,btoa(s)]}""",[n,sec]);print(n,'peak',round(r[0],2))
    w=wave.open(f'/tmp/{n}.wav','wb');w.setparams((1,2,44100,0,'NONE','x'));w.writeframes(base64.b64decode(r[1]));w.close()
finally:srv.kill()
