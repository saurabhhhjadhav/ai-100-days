"""Episode JSON of the "100 Days, 100 AI Concepts" repo -> script.py for this 3D engine.
  python3 from_episode.py <repo>/episodes/day-016.json
Keeps the approved words, Roman captions and day badge. Old 2D scenes (stickman, robot, ...) are only listed as hints:
every line gets one empty 3D shot name to build in shots.js."""
import json,os,sys,re,pprint
f=os.path.abspath(sys.argv[1]);repo=os.path.dirname(os.path.dirname(f));ep=json.load(open(f))
try:
    sys.path.insert(0,os.path.join(repo,'pipeline'));from run_day import add_welcome;from hindi_tts import hindi_tts;ep=hindi_tts(add_welcome(ep))
except Exception as e: print('welcome line / Hindi spelling step skipped:',e)
if os.path.exists('script.py'): os.replace('script.py','script_old.py')
L=[];H=[];n=len(ep['lines'])
for i,l in enumerate(ep['lines']):
    id='end' if i==n-1 else 'welcome' if l.get('auto')=='welcome' else f'l{i:02d}';L.append((id,l['tts'],l['caps'],l['text']));H.append(f"# {id}: {l['text']}\n#    old 2D scene: {', '.join(s['type'] for s in l.get('scenes',[]))}")
o='# '+ep['topic']+f" (day {ep.get('day')}), made from {os.path.basename(f)}\nLINES="+pprint.pformat(L,width=220)+'\n# what each line says -> build a 3D shot with the same name in shots.js\n'+'\n'.join(H)
o+='\nSHOTS=dict('+','.join(f"{l[0]}=[('{l[0]}',0,0,0)]" for l in L)+')\n'
o+=f"BRAND=dict(top='100 DAYS',bottom='AI CHALLENGE',button='+ FOLLOW',bottomSize=112,badge={ep.get('badge','')!r})\nCOLORS={{}};LOW=[];COUNTERS=[];TITLES=[];MUSIC={{}}\n"
open('script.py','w').write(o)
if ep.get('post'): json.dump({k:ep['post'].get(k,'') for k in('title','description','tags')},open('post.json','w'),ensure_ascii=False,indent=1)
print('script.py written:',n,'lines')
