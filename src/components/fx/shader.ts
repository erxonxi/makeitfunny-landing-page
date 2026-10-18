/**
 * Hero smiley drawn as a signed distance field: X eyes that follow the
 * pointer, noise warp, RGB split, scanlines and tearing. Uniforms:
 * R resolution, T time, A audio level (0..1), P party (0..1), M pointer,
 * S party flash color (0 orange, 1 cream). S changes on the party flash's
 * beat, never faster: a strobe on its own clock broke the 3 flashes/s limit.
 */
export const VERTEX_SHADER =
  "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}";

export const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R;uniform float T,A,P,S;uniform vec2 M;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
float smiley(vec2 p,vec2 look){
 float face=length(p)-.42;
 vec2 e1=p-vec2(-.15,.11)-look,e2=p-vec2(.15,.11)-look;float s=.065,w=.024;
 float x1=min(seg(e1,vec2(-s,-s),vec2(s,s)),seg(e1,vec2(-s,s),vec2(s,-s)))-w;
 float x2=min(seg(e2,vec2(-s,-s),vec2(s,s)),seg(e2,vec2(-s,s),vec2(s,-s)))-w;
 vec2 q=p-vec2(0.,-.02);float a=atan(q.x,-q.y);float m=abs(length(q)-.24)-w;m=max(m,abs(a)-1.05);m=max(m,q.y+.02);
 return max(face,-min(min(x1,x2),m));}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);
 p.y-=R.x<R.y?.22:.13;
 vec2 m=(M-.5)*vec2(R.x/R.y,1.);
 float t=T*.4;
 vec2 w=vec2(n(p*3.+t),n(p*3.-t+7.))-.5;
 float k=.05+A*.35+P*.25;p+=w*k;
 float d=length(p-m*.15);p+=(p-m*.15)*.06*sin(d*30.-T*6.)*(A+P*.5);
 p*=1.-A*.12;
 vec2 rot=vec2(m.x*.18,m.y*.14);p.x+= -rot.x*p.y*p.y*.6;
 float sh=.006+A*.03+P*.02;
 float r=smiley(p+vec2(sh,0),m*.05),g=smiley(p,m*.05),b=smiley(p-vec2(sh,0),m*.05);
 float aa=1.5/min(R.x,R.y);
 vec3 or=vec3(1.,.353,0.);
 vec3 col=vec3(0.043);
 float ring=abs(length(p)-.5-A*.08)-.001;col+=vec3(.9)*smoothstep(aa*2.,0.,ring)*.25;
 col+=or*.15*smoothstep(.9,.2,length(p))*(.4+A);
 float ghost=max(smoothstep(aa,-aa,r),smoothstep(aa,-aa,b));col=mix(col,or*.45,ghost*(1.-smoothstep(aa,-aa,g)));col=mix(col,or,smoothstep(aa,-aa,g));
 float sl=.5+.5*sin(gl_FragCoord.y*1.6+T*20.);col*=.88+.12*sl;
 float tear=step(.985-A*.06,h(vec2(floor(uv.y*60.),floor(T*14.))));col=mix(col,vec3(dot(col,vec3(.33)))*1.6,tear*.6);
 col+=(h(gl_FragCoord.xy+T)-.5)*.09;
 if(P>0.){float st=S;col=mix(col,mix(or,vec3(.94,.92,.89),st)*(1.-smoothstep(aa,-aa,g)),P*(.55+.45*st));}
 col*=1.-.55*pow(length(uv-.5)*1.25,2.);
 gl_FragColor=vec4(col,1.);}`;
