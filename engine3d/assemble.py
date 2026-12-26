"""Cuts every shot to its place in timeline.json: picture.mp4 with exactly timeline.frames frames."""
import json,subprocess,sys
seg=sys.argv[1] if len(sys.argv)>1 else 'seg'
J=json.load(open('timeline.json'));SH=J['shots'];cuts=[int(round(s['a']*30)) for s in SH]+[J['frames']];cuts[0]=0;inp='';fc='';n=len(SH);X=12
for i,s in enumerate(SH):
    p=f"{seg}/{s['f']}.mp4";have=int(subprocess.check_output(f"ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 {p}",shell=True,text=True).strip().strip(','));k=int(s['i']*30)
    need=cuts[i+1]-cuts[i];r=max(1,need/(have-k))
    print(s['line'],s['f'],round(need/30,2),'slowed x%.2f'%r if r>1 else '')
    slow=f"setpts={r:.5f}*(PTS-STARTPTS),"+("minterpolate=fps=30:mi_mode=blend," if r>1.12 else "fps=30,")
    inp+=f' -i {p}';fc+=f"[{i}:v]trim=start_frame={k},{slow}tpad=stop_mode=clone:stop_duration=1,trim=end_frame={need},setpts=PTS-STARTPTS,settb=1/30,scale=1080:1920:flags=bicubic,format=yuv420p[v{i}];"
L=lambda i:(cuts[i+1]-cuts[i])/30
fc+=''.join(f'[v{i}]' for i in range(n))+f"concat=n={n}:v=1[v]"
subprocess.run(f'ffmpeg -v error -y {inp} -filter_complex "{fc}" -map "[v]" -r 30 -c:v libx264 -preset veryfast -crf 13 -pix_fmt yuv420p picture.mp4',shell=True,check=True)
print(subprocess.check_output('ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,width,height -of csv=p=0 picture.mp4',shell=True,text=True).strip(),'want',J['frames'])
