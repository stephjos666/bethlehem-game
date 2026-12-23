import subprocess,time,json,urllib.request as U
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
A='http://localhost:8123/api'
def post(o):return json.loads(U.urlopen(U.Request(A,json.dumps(o).encode())).read())
g=lambda u:json.loads(U.urlopen('http://localhost:8123'+u).read())
N=['a','b','c','d']
def sc(name,s,i):return post(dict(a='score',name=name,team='red',hero=0,score=s,dist=5,dev='d'+i,run='r'+i,sinceStart=50,sinceEnd=10))
try:
  for game in ['angel','camel','angel']:
    post(dict(a='conf',pin='2512',mode='solo',names=N,game=game));post(dict(a='start',pin='2512',mins=5));time.sleep(5.1)
    r=sc('มิน',100,game+str(time.time()));sc('โบ๊ท',300,game+'x'+str(time.time()));b=g('/api?a=board');print(game,'rank',r['rank'],[(e['name'],e['score']) for e in b['entries']])
  k=b['entries'][0]['key'];print('hide ->',[e['name'] for e in post(dict(a='hide',pin='2512',key=k))['entries']])
  time.sleep(.2);post(dict(a='check',pin='2512'))
  for t,v in g('/data?all').items():print(t,'|',v[0][5],'| rows',[(x[1],x[2],x[4],x[9]) for x in v[1:]])
  post(dict(a='reset',pin='2512'));print('after reset',g('/api?a=board')['round'],'rows',sum(len(v)-1 for v in g('/data?all').values()))
finally:srv.kill()
