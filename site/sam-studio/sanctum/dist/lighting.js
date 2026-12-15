import * as T from 'three'
export function lightRig(gl,scene,cam){
 const res=new T.Vector2(),v=new T.Vector3()
 const beauty=new T.WebGLRenderTarget(1,1,{samples:Math.min(4,gl.capabilities.maxSamples)})
 const fx=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const a=fx(),b=fx(),plane=new T.PlaneGeometry(2,2),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const quad=new T.Mesh(plane);quad.frustumCulled=false
 const pass=(uniforms,fragmentShader)=>new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 p;'+fragmentShader})
 const blur=pass({src:{value:null},stepUV:{value:new T.Vector2()},bright:{value:false}},`
 uniform sampler2D src;uniform vec2 stepUV;uniform bool bright;
 vec3 getLight(vec2 uv){
  vec3 c=texture2D(src,uv).rgb;
  if(bright)c*=smoothstep(.38,.91,max(c.b,max(c.r,c.g)));
  return c;
 }
 void main(){
  vec3 rgb=vec3(0.);
  for(int i=-6;i<=6;i++){float f=float(i);rgb+=getLight(p+stepUV*f)*exp(-f*f*.083)*.164;}
  gl_FragColor=vec4(rgb,1.);
 }`)
 const combine=pass({base:{value:beauty.texture},haze:{value:b.texture},floorY:{value:0},strength:{value:1},reflection:{value:1}},`
 uniform sampler2D base,haze;uniform float floorY,strength,reflection;
 void main(){
  vec4 c=texture2D(base,p);
  vec3 fog=texture2D(haze,p).rgb*strength;
  float dist=floorY-p.y;
  float grain=fract(sin(dot(floor(p*vec2(340.,1400.)),vec2(127.,51.)))*43758.54);
  if(dist>0. && reflection>0.){
   vec2 q=vec2(p.x+(grain-.5)*.015,p.y+dist*2.2+.003*grain);
   vec3 mirror=texture2D(base,q).rgb;
   float shine=exp(-dist*20.)*reflection;
   fog+=(mirror*.53+vec3(.09,.017,.29)*exp(-pow(abs(p.x-.5)*3.,2.)))*shine*(.65+.65*grain);
  }
  vec3 col=c.rgb+fog;
  float a=clamp(c.a+sqrt(max(fog.r,max(fog.g,fog.b)))*1.2,0.,1.);
  gl_FragColor=vec4(col,a);
  #include <colorspace_fragment>
 }`)
 function draw(material,target){quad.material=material;gl.setRenderTarget(target);gl.render(quad,flat)}
 return (power)=>{
  gl.getDrawingBufferSize(res)
  const w=Math.max(1,Math.ceil(res.x/3)),h=Math.max(1,Math.ceil(res.y/3))
  beauty.setSize(res.x,res.y);a.setSize(w,h);b.setSize(w,h)
  gl.setRenderTarget(beauty);gl.render(scene,cam)
  blur.uniforms.bright.value=true;blur.uniforms.src.value=beauty.texture;blur.uniforms.stepUV.value.set(1/w,0);draw(blur,a)
  blur.uniforms.bright.value=false;blur.uniforms.src.value=a.texture;blur.uniforms.stepUV.value.set(0,1/h);draw(blur,b)
  combine.uniforms.floorY.value=(v.set(0,0,0).project(cam).y+1)*.5
  combine.uniforms.strength.value=power
  combine.uniforms.reflection.value=Math.max(0,1-Math.abs(cam.position.y-.515)*2)
  draw(combine,null)
 }
}
