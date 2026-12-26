"""Free stand-in voice (Kokoro, runs on this computer). VOICE=hm_omega (Hindi man), hf_alpha (Hindi woman), am_michael with VLANG=en-us ..."""
import os,sys;sys.path.insert(0,os.getcwd())
import numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from script import LINES
H=os.environ.get('S3D_HOME',os.path.expanduser('~/.saurabh-3d'));k=Kokoro(f'{H}/kokoro-v1.0.onnx',f'{H}/voices-v1.0.bin');G=lambda s:np.zeros(int(s*24000),np.float32);o=[G(.1)]
for l in LINES:
    x,sr=k.create(l[1],voice=os.environ.get('VOICE','hm_omega'),speed=float(os.environ.get('SPEED','1.1')),lang=os.environ.get('VLANG','hi'))
    e=np.where(np.abs(x)>.012)[0];o+=[x[max(0,e[0]-400):e[-1]+1200],G(.38)]
sf.write('voice_free.wav',np.concatenate(o),24000);print('voice_free.wav %.1f s'%(sum(map(len,o))/24000))
