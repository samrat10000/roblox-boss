import numpy as np
from PIL import Image
rng=np.random.default_rng(2307)
w,h=2048,1152
y,x=np.mgrid[:h,:w].astype('f')
x=(x-w/2)/h;y=(y-h/2)/h
def noise(n):
 field=rng.standard_normal((n,int(1.78*n))).astype('f')
 return np.array(Image.fromarray(field).resize((w,h),Image.Resampling.BICUBIC))
def fbm(n):
 return sum(noise(n*2**k)*.655**k for k in range(7))
a=fbm(6);b=fbm(7);f=fbm(22)
u=x+.044*a;v=y+.047*b
r=np.hypot(u*1.02,v*1.53);angle=np.arctan2(v*1.5,u)
curve=.51+.099*np.sin(angle*2+r*5)+.087*np.sin(angle*4+.4)
cloud=np.exp(-((r-curve)/.131)**2)*np.maximum(.05,1+f*.58)**2
wisps=np.exp(-np.abs(r-curve)*50)*np.maximum(0,1+.43*b+f)**1.75
mist=np.exp(-r*r*2.4)*np.maximum(.05,1+.19*f)
rgb=np.zeros((h,w,3),dtype='f')
for i in range(3):
 rgb[:,:,i]=[4,3,12][i]+[15,7,34][i]*mist+[7,2,17][i]*cloud+[15,4,26][i]*wisps+[.55,.35,.88][i]*a
for i in range(9400):
 X,Y=rng.integers([24,24],[w-24,h-24]);brightness=rng.random()**5
 k=1 if i>80 else 20
 t,z=np.mgrid[-k:k+1,-k:k+1];d=t*t+z*z
 flux=np.exp(-d/(.56+brightness))*(35+190*brightness)
 if k>1:flux+=np.exp(-d/55)*39+np.exp(-abs(t*z)*2-d/52)*105
 rgb[Y-k:Y+k+1,X-k:X+k+1,:]+=flux[:,:,None]*np.array([.78,.57,1.])
Image.fromarray(np.uint8(rgb.clip(0,255))).save('dist/nebula.webp',quality=94)
