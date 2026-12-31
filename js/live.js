// The living photo. Each city picture is studied once: where its sky is, and where its trees and
// grass are. Then the graphics card draws it again with a moving sky for the weather and the hour,
// light to match, and the real trees bending in the real wind.

const EZLive = (() => {
  const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

  const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uPhoto, uMask, uOld, uNoise;
uniform vec2 uSize, uCrop, uPan;
uniform float uT, uAir, uHor, uCover, uDark, uFog, uSnow, uWet, uWind, uTwist, uDust, uSmoke, uHeat, uFlash, uBow, uStars, uKeep, uSelf, uFire, uMoon, uFrost, uShape, uSea, uOpen, uVivid; uniform vec4 uPlane;
uniform vec3 uZen, uMid, uLow, uLit, uShade, uGrade, uSunCol, uFogCol;
uniform vec2 uSun;
float n2(vec2 p){ return texture(uNoise, p/256.).r; }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n2(p); p=p*mat2(1.62,1.18,-1.18,1.62)+17.3; a*=.5; } return s/.97; }
float fbm3(vec2 p){ return (n2(p)*.55+n2(p*2.1+9.)*.29+n2(p*4.3+31.)*.16); }
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }

// A funnel cloud, marched through in depth, hanging from the storm.
vec4 funnel(vec2 s, float asp){
  float y = clamp(s.y,0.,1.15), x = s.x*asp;             // y: 0 at the ground, 1 at the cloud
  float bend = sin(y*2.6+uT*.35)*.035 + (y*y)*.13 + sin(uT*.13)*.1;
  float cx = uOpen*asp + bend-.05;
  float r = .026 + .075*y + .30*pow(y,3.4) + .012*sin(y*9.-uT*1.3);
  float X = (x-cx)/r; vec3 col=vec3(0.); float a=0.;
  if(abs(X)<1.7){
    for(int i=0;i<18;i++){
      float z = -1.25+2.5*(float(i)+.5)/18.; float d = length(vec2(X,z)); float ang = atan(z,X);
      float w = fbm3(vec2(ang*20.4+uT*34.+y*46., y*62.-uT*7.+d*9.));   // 20.4*2pi = half the noise tile
      float w2 = fbm3(vec2(ang*40.7+uT*66.-y*30., y*150.));
      float den = smoothstep(1.16,.55,d+(w-.5)*1.05+(w2-.5)*.4);
      den *= .34*smoothstep(1.13,.9,y);
      float lit = .5+.5*clamp(-X*.75-z*.55+(w-.5)*1.5,-1.,1.);
      vec3 c = mix(uShade*.5,uLit*.56,lit*lit); c = mix(c, vec3(.27,.21,.16)*(.5+lit), smoothstep(.4,.0,y)*.75);
      col += (1.-a)*den*c; a += (1.-a)*den;
    }
  }
  // Dust and wreckage thrown up around the foot.
  vec2 q = vec2((x-cx+.0)/.24, (y-.05)/.17); float sw = fbm(vec2(q.x*13.-uT*16.*sign(q.y+.2), q.y*15.-uT*5.)+vec2(uT*6.,0.));
  float dst = smoothstep(1.05,.1,length(q)+(sw-.5)*1.5)*.93; vec3 dc = mix(vec3(.15,.12,.1),vec3(.44,.36,.28),sw);
  col = mix(col, dc, dst); a = mix(a,1.,dst);
  return vec4(col,a);
}

vec3 sky(vec2 uv, float asp, out float cloudy){
  float h = clamp((uSea-uv.y)/uSea,0.,1.3);
  vec3 c = mix(uLow,uMid,smoothstep(0.,.34,h)); c = mix(c,uZen,smoothstep(.22,1.05,h));
  vec2 sp = vec2((uv.x-uSun.x)*asp, (uSea-uv.y)-uSun.y*uSea); float sd = length(sp);
  float clear = 1.-uCover;
  c += uSunCol*(exp(-sd*7.)*.55+exp(-sd*26.)*.7)*(.25+.75*clear);
  if(uStars>0.){ vec2 g = uv*vec2(asp,1.)*95., id=floor(g); float k=hash(id); vec2 f=fract(g)-.5-(vec2(hash(id+3.),hash(id+7.))-.5)*.7; c += uStars*step(.86,k)*smoothstep(.11*(.35+k*.65),0.,length(f))*(.5+.5*sin(uT*(1.+k*2.)+k*90.))*smoothstep(.05,.5,h)*vec3(.9,.95,1.); }
  if(uMoon>0.){ float m = smoothstep(.0235,.0222,sd); float cr = .82+.3*(fbm(sp*900.)-.5); c = mix(c,vec3(1.,.97,.88)*cr,m*uMoon); c += vec3(.35,.42,.6)*exp(-sd*9.)*.5*uMoon; }
  else { c = mix(c, vec3(1.,.97,.85), smoothstep(.024,.02,sd)*clear*step(.01,uSunCol.r)); }
  // A jet far up, drawing its white line.
  if(uPlane.w>0.){ float d=(uPlane.x-uv.x)*uPlane.z*asp, y=uv.y-uPlane.y-d*.045*uPlane.z; float w=.0011+max(d,0.)*.0075; y+=(fbm(vec2(uv.x*60.,uv.y*60.))-.5)*w*1.6;
    if(uStars>0.){ float r=length(vec2(d,y)); c+=vec3(1.,.95,.9)*smoothstep(.0022,0.,r)*.8+vec3(1.,.15,.1)*smoothstep(.0035,0.,length(vec2(d-.006,y)))*step(.8,fract(uT*.9)); }
    else { float line=exp(-y*y/(w*w))*smoothstep(.006,.022,d)*exp(-d*4.2)*(.55+.7*fbm(vec2(uv.x*38.,uv.y*20.))); c=mix(c,uLit,clamp(line*uPlane.w,0.,.85)); c=mix(c,mix(uShade*.7,uLit,.35),smoothstep(1.,.5,length(vec2(d/.0055,y/.0011)))*.9); } }
  // Clouds on a flat ceiling, so they shrink toward the horizon.
  float z = 1./(h*.8+.24); vec2 q = vec2((uv.x-.5)*asp*z*12., z*15.);
  if(uTwist>0.){ vec2 k=vec2((uv.x-uOpen)*asp*z*12., (z-1.1)*15.); float L=length(k), a=atan(k.y,k.x)+uT*.12+5./(1.+L*.2); q = vec2(cos(a),sin(a))*L; }
  vec2 dr = vec2(-uAir*2.2, uAir*.35);
  float warp = fbm(q*.5+dr*.6+40.);
  float d = fbm(q+dr+warp*4.), d2 = fbm(q+dr+warp*4.+vec2((uSun.x-uv.x)*3.,-1.6));
  float edge = mix(.70,.30,uCover); float cl = max(smoothstep(edge,edge+mix(.2,.28,uCover),d), smoothstep(.88,1.,uCover));
  float light = clamp(.62+(d-d2)*mix(2.6,1.7,uCover)-(d-.5)*(.5+uDark*1.5),0.,1.);
  vec3 cc = mix(uShade,uLit,light); cc += uSunCol*exp(-sd*5.)*.35*(1.-uDark);
  cc = mix(cc, mix(uLow,cc,.35), smoothstep(.28,0.,h)*(1.-uDark*.6));
  c = mix(c,cc,cl*mix(.93,1.,uCover)); cloudy = cl;
  if(uTwist>0.) c = mix(c, uLow*(.92+.3*(d-.5)), smoothstep(.62,.08,h)*.82); // the bright strip under a storm, so the funnel stands out
  if(uBow>0.){ float R=length(vec2((uv.x-.42)*asp,(uv.y-uSea-.1))); float k=(R-.52)/.05; if(k>0.&&k<1.){ vec3 rb=clamp(abs(mod((1.-k)*.78*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); c = mix(c, mix(rb,vec3(1.),.12), smoothstep(0.,.2,k)*smoothstep(1.,.88,k)*.42*uBow*smoothstep(.0,.25,h)); } }
  c = mix(c, vec3(.78,.62,.42)*(.75+.35*fbm(vec2(uv.x*30.-uAir*9.,uv.y*22.))), uDust*.86);
  c = mix(c, vec3(.62,.53,.43)*(.8+.3*fbm(vec2(uv.x*14.-uAir*3.,uv.y*18.))), uSmoke*.8);
  c += vec3(1.,.36,.08)*uFire*smoothstep(.55,0.,h)*(.4+.35*fbm(vec2(uv.x*22.,uv.y*20.+uT*2.)));
  c += vec3(.75,.8,1.)*uFlash*(.25+.75*cl)*.8;
  return c;
}

void main(){
  float asp = uSize.x/uSize.y;
  vec2 uv = uPan+(v-.5)*uCrop;
  uv.y = clamp(uv.y,.001,.999);
  if(uHeat>0.) uv += vec2(n2(vec2(uv.x*90.,uv.y*160.+uT*22.))-.5, n2(vec2(uv.x*80.+50.,uv.y*150.+uT*26.))-.5)*.0042*uHeat*smoothstep(-.1,.5,uv.y);
  float iasp = uShape;
  // Trees: slow lean with the gusts, branch sway, and fast leaf flutter.
  float veg = texture(uMask,uv).g;
  float gust = .35+.95*fbm3(vec2(uv.x*16.-uT*(1.6+uWind*5.), uT*2.+uv.y*5.));
  float amp = (.0011+.0125*uWind*uWind+.0045*uWind)*veg;
  float ph = uv.x*15.+uv.y*4.;
  vec2 off = vec2( (uWind*1.15*gust + sin(uT*(1.25+uWind*2.2)+ph)*.62*gust + sin(uT*(2.9+uWind*4.)+ph*2.7)*.24), sin(uT*(1.7+uWind*2.6)+ph*1.6)*.3*gust )*amp;
  off += (vec2(n2(uv*vec2(620.,410.)+uT*vec2(7.,3.)),n2(uv*vec2(520.,460.)-uT*vec2(4.,8.)))-.5)*veg*(.0012+.0042*uWind);
  float own = smoothstep(.12,.55,max(texture(uMask,uv).a,texture(uMask,uv-off).a)); // signs and poles in front of a hedge stand still
  vec2 g = uv-off*own;
  vec3 c = texture(uPhoto,g).rgb; vec4 m = texture(uMask,g); vec3 s = texture(uOld,g).rgb;
  // How much of this point is the photo's own sky showing through.
  vec3 df = c-s; float dist = length(df*vec3(.9,1.,1.1));
  float a = m.r*(1.-smoothstep(mix(.10,.42,m.b),mix(.24,.7,m.b),dist))*(1.-uKeep);
  float cl; vec3 ns = sky(uv,iasp,cl);
  if(uTwist>0.){ vec4 f = funnel(vec2(uv.x,(uSea-uv.y)/uSea),iasp); ns = mix(ns,f.rgb+vec3(.6,.65,.8)*uFlash*f.a*.4,f.a); }
  // The ground, buildings and trees in the light of the moment.
  vec3 fg = c; float lum = dot(fg,vec3(.3,.59,.11));
  fg = mix(fg, vec3(lum), uDark*.12+uFog*.3+uSnow*.12+uDust*.35);
  fg *= mix(uGrade, vec3(1.), uSelf);
  fg = mix(fg, (fg-.5)*(1.-uDark*.12)+.5-uDark*.05, step(.001,uDark));
  if(uSnow>0.){ float land = smoothstep(uHor-.05,.95,uv.y); vec2 e = vec2(0.,.007); float up = dot(texture(uPhoto,g-e,2.).rgb-texture(uPhoto,g+e,2.).rgb,vec3(.33)); float soft = dot(texture(uPhoto,g,1.5).rgb,vec3(.33));
    float t = clamp(smoothstep(.02,.2,up)*.8+smoothstep(.62-.3*uSnow,.95,soft*.5+land*.55+m.g*.28+(fbm(uv*vec2(90.,130.))-.5)*.35),0.,1.); fg = mix(fg, vec3(.93,.96,1.)*mix(uGrade,vec3(1.),.25)*(.7+.42*lum), t*uSnow*.93); }
  if(uFrost>0.){ float t = smoothstep(.25,.8,lum*.7+m.g*.45+(fbm(uv*vec2(160.,160.))-.5)*.4); fg = mix(fg, vec3(.86,.93,1.)*mix(uGrade,vec3(1.),.2)*(.55+.5*lum), t*uFrost*.5); }
  if(uWet>0.){ float land = smoothstep(uHor+.12,1.,uv.y)*(1.-m.g); float sh = fbm(vec2(uv.x*18.,uv.y*70.)); fg *= 1.-.16*uWet; fg = mix(fg, uMid*.55+fg*.5, land*uWet*.45*smoothstep(.4,.62,sh)); }
  fg += vec3(.7,.75,.95)*uFlash*lum*.55;
  fg += vec3(1.,.4,.1)*uFire*lum*.22*(1.-smoothstep(uHor,1.,uv.y));
  vec3 res = fg*(1.-a) + ns*a;
  // Thin mist or thick fog; far things fade first.
  float far = 1.-smoothstep(uHor-.02,1.05,uv.y); float roll = fbm(vec2(uv.x*9.-uAir*2.4,uv.y*20.+uT*.1));
  float fo = uFog*mix(.42+.5*far,1.05,a*.8)*(.55+.85*roll); res = mix(res, uFogCol, clamp(fo,0.,.93));
  float haze = (uDust*.6+uSmoke*.45)*(1.-a)*(.5+.5*far)*(.7+.5*roll); res = mix(res, (uDust>uSmoke?vec3(.74,.58,.39):vec3(.6,.52,.43))*mix(vec3(1.),uFogCol*1.5,step(.001,uStars+uMoon)*.8), clamp(haze,0.,.85));
  if(uTwist>0.) { float r2=fbm(vec2(uv.x*24.-uT*5.,uv.y*46.+uT*2.)); res = mix(res, vec3(.36,.33,.28), smoothstep(.5,.85,r2)*.34*smoothstep(uHor-.1,uHor+.25,uv.y)); }
  // Full, rich colour.
  res = clamp(mix(vec3(dot(res,vec3(.3,.59,.11))),res,uVivid),0.,1.); res = mix(res,res*res*(3.-2.*res),.3*min(1.,uVivid-.75)*2.);
  o = vec4(res,1.);
}`;

  // ---- The glass of the screen: water that lands, sticks, joins and runs; snow that lands and melts ----
  // Each drop is a small uneven lens showing the real scene upside down.
  const GLASS = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D uScene, uNoise; uniform vec2 uCss; uniform float uT, uRain, uFlakes;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ return texture(uNoise,p/256.).r; }
vec2 off; float body, rim, spark, ice;
void lens(vec2 d, float r, float a, float cold){
  float q = length(d)/r; if(q>=1.||a<=0.) return;
  float m = smoothstep(1.,.86,q)*a; if(m<=body) return;
  off = -d*(1.+58./r)*(.55+.45*q); body = m; rim = smoothstep(.45,1.,q)*(.55-.45*d.y/r); spark = smoothstep(.2,.04,length(d/r-vec2(-.3,-.42)*(1.-.1*q)))*.75; ice = cold;
}
vec2 uneven(vec2 p, float r, float k){ return (vec2(n2(p*.16+k*31.),n2(p*.16+k*57.+19.))-.5)*r*.95; }
void beads(vec2 p, float cell, float big, float dens, float life){
  vec2 id0 = floor(p/cell);
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 id=id0+vec2(i,j); float h=hash(id+cell), t=uT/life+h*17., n=floor(t), f=t-n; float k=hash(id+n*7.31+cell); if(k>dens) continue;
    float k2=hash(id+n*3.7+9.); vec2 c=(id+.5+(vec2(k2,hash(id+n*5.1+2.))-.5)*.8)*cell; float r=big*(.25+.75*pow(hash(id+n*2.3+4.),2.2));
    float land=smoothstep(0.,.012,f); r*=land*(1.+.35*exp(-f*life*9.))*(1.-.25*f); vec2 d=p-c; d.y*=.82+.3*k2; d.x*=.9+.35*hash(id+n+1.); lens(d+uneven(p,r,k), r, smoothstep(1.,.86,f), 0.); }
}
void runs(vec2 p, float wide, float big, float dens, float seed){
  float cx=floor(p.x/wide);
  for(int i=-1;i<=1;i++){ float x=cx+float(i), h=hash(vec2(x,seed)), tall=520.+h*420., sp=70.+h*150.; float t=uT*sp/tall+h*31., n=floor((p.y/tall)-t); 
    for(int j=0;j<=1;j++){ float m=n+float(j), k=hash(vec2(x+seed,m)); if(k>dens) continue;
      // Hold, then slip: water waits until it is heavy enough.
      float y0=(m+t)*tall, slip=sin(uT*(.7+k)+k*40.)*46.+sin(uT*(1.7+k)+k*9.)*17.; float y=y0+slip+tall*.25; float path=(n2(vec2(p.y*.055,x*13.+seed))-.5)*wide*.5+(n2(vec2(p.y*.2,x*5.))-.5)*7.;
      float head=(n2(vec2(y*.055,x*13.+seed))-.5)*wide*.5+(n2(vec2(y*.2,x*5.))-.5)*7.; float X=(x+.5+(k-.5)*.4)*wide, r=big*(.55+.45*hash(vec2(m,x)));
      vec2 d=p-vec2(X+head,y); d.y*=d.y<0.?.52:.95; lens(d+uneven(p,r,k)*.6, r, 1., 0.);
      float up=y-p.y; if(up>r*.5&&up<tall*.62){ float fade=1.-up/(tall*.62), w=r*(.3+.22*n2(vec2(p.y*.4,m)))*sqrt(fade); vec2 q=vec2(p.x-X-path,0.); lens(q,w,fade*.55,0.);
        float cell=15.+k*8., b=floor(p.y/cell), kb=hash(vec2(b,m+x)); if(kb>.45) lens(vec2(p.x-X-path-(kb-.7)*9.,p.y-(b+.5)*cell)+uneven(p,3.5,kb), 1.6+3.4*(kb-.45)*fade, fade, 0.); } } }
}
void flakes(vec2 p, float cell, float big, float dens, float life){
  vec2 id0=floor(p/cell);
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 id=id0+vec2(i,j); float h=hash(id+cell+77.), t=uT/life+h*13., n=floor(t), f=t-n, k=hash(id+n*4.7+cell); if(k>dens) continue;
    vec2 c=(id+.5+(vec2(hash(id+n*3.1),hash(id+n*6.3))-.5)*.75)*cell; float r=big*(.4+.6*hash(id+n*1.9))*smoothstep(0.,.01,f)*(1.-.45*smoothstep(.35,.9,f)); vec2 d=p-c+(uneven(p*2.4,r,k)*1.1+uneven(p*.9,r,k+3.)*.6)*(1.-.85*smoothstep(.25,.65,f));
    lens(d, r, smoothstep(1.,.9,f), 1.-smoothstep(.3,.75,f)); }
}
void main(){
  vec2 p=v*uCss; off=vec2(0.); body=0.; rim=0.; spark=0.; ice=0.;
  if(uFlakes>0.){ flakes(p,120.,21.,.75*uFlakes,6.); flakes(p+40.,66.,11.,.75*uFlakes,5.); flakes(p+9.,34.,5.5,.6*uFlakes,4.); }
  if(uRain>0.){ if(uRain>.4) runs(p,118.,13.,.75*uRain,3.); if(uRain>.75) runs(p+61.,176.,17.,.6*uRain,11.); beads(p,74.,19.,.72*uRain,4.6); beads(p+17.,37.,8.,.75*uRain,6.5); beads(p+5.,17.,3.,.42,11.); }
  // A thin sheet of water sliding down in hard rain.
  vec2 film=(vec2(n2(vec2(p.x*.09,p.y*.018-uT*3.2)),n2(vec2(p.x*.07+40.,p.y*.02-uT*2.6)))-.5)*9.*max(0.,uRain-.35);
  vec2 at=(p+mix(film,off,step(.01,body)))/uCss; at=abs(at); at=1.-abs(1.-at); vec3 base=texture(uScene,vec2((p+film).x/uCss.x,1.-(p+film).y/uCss.y)).rgb;
  vec3 c=texture(uScene,vec2(at.x,1.-at.y)).rgb; c=c*(1.08-rim*.62)+vec3(.9,.95,1.)*spark*(.25+.6*dot(base,vec3(.33)));
  if(ice>0.){ float g=.72+.4*n2(p*1.1)+.16*n2(p*3.); vec3 w=(vec3(.80,.86,.95)*.55+base*.55)*g; c=mix(c,w,ice*(.88-.45*rim)); }
  o=vec4(mix(base,c,body),1.);
}`;

  const mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  // Colours of the sky and the light, by time of day.
  const HOURS = {
    morning: { zen: [0.36, 0.55, 0.84], mid: [0.93, 0.76, 0.72], low: [1.0, 0.82, 0.58], lit: [1.0, 0.9, 0.8], shade: [0.68, 0.55, 0.66], grade: [1.0, 0.89, 0.8], sun: [1.0, 0.72, 0.4], at: [0.2, 0.2] },
    day: { zen: [0.13, 0.38, 0.77], mid: [0.38, 0.65, 0.93], low: [0.76, 0.88, 0.97], lit: [1.0, 1.0, 1.0], shade: [0.6, 0.67, 0.78], grade: [1.03, 1.02, 1.0], sun: [1.0, 0.93, 0.72], at: [0.8, 0.86] },
    evening: { zen: [0.15, 0.16, 0.42], mid: [0.74, 0.34, 0.42], low: [1.0, 0.56, 0.2], lit: [1.0, 0.62, 0.38], shade: [0.34, 0.2, 0.38], grade: [0.84, 0.56, 0.47], sun: [1.0, 0.5, 0.18], at: [0.76, 0.13] },
    night: { zen: [0.012, 0.022, 0.075], mid: [0.03, 0.055, 0.15], low: [0.085, 0.11, 0.22], lit: [0.2, 0.24, 0.36], shade: [0.035, 0.045, 0.09], grade: [0.27, 0.33, 0.54], sun: [0, 0, 0], at: [0.74, 0.74] },
  };
  const COVER = { clear: 0.2, extreme_heat: 0.1, sunrise: 0.36, sunset: 0.36, rainbow: 0.5, partly_cloudy: 0.52, high_winds: 0.6, black_ice_frost: 0.16, wildfire: 0.5, smoke_haze: 0.6, poor_air_quality: 0.5, dust_storm: 0.6, fog: 0.95 };
  const DARK = { overcast: 0.22, light_rain: 0.4, steady_rain: 0.55, freezing_rain: 0.4, sleet: 0.5, heavy_rain: 0.76, flash_flood: 0.8, thunderstorm: 0.88, hailstorm: 0.8, hurricane: 0.86, tornado: 0.9, snow_flurries: 0.14, heavy_snow: 0.24, blizzard: 0.3, high_winds: 0.12, wildfire: 0.3 };

  function lookOf(base, phase, windKmh, sameHour) {
    const H = HOURS[phase], dark = DARK[base] || 0, cover = COVER[base] ?? 1, night = phase === "night", grey = Math.max(cover > 0.9 ? 0.9 : 0, Math.min(1, dark * 1.05)), k = night ? 0.35 : phase === "day" ? 1 : 0.72;
    const u = {
      zen: mixc(H.zen, [0.3 - dark * 0.13, 0.35 - dark * 0.14, 0.43 - dark * 0.16], grey * k), mid: mixc(H.mid, [0.5 - dark * 0.24, 0.56 - dark * 0.26, 0.63 - dark * 0.28], grey * k), low: mixc(H.low, [0.72 - dark * 0.3, 0.76 - dark * 0.3, 0.8 - dark * 0.31], grey * k),
      lit: mixc(H.lit, [0.8 - dark * 0.34, 0.84 - dark * 0.35, 0.9 - dark * 0.36], grey * k), shade: mixc(H.shade, [0.44 - dark * 0.33, 0.5 - dark * 0.36, 0.58 - dark * 0.39], grey * k),
      grade: H.grade.map((v, i) => v * (1 - dark * (night ? 0.25 : 0.36)) * [1 - dark * 0.06, 1, 1 + dark * 0.07][i]), sun: H.sun.map((v) => v * Math.max(0, 1 - cover * 0.75 - dark)), at: H.at,
      cover, dark, fog: base === "fog" ? 1 : phase === "morning" && cover < 0.6 ? 0.07 : ["heavy_rain", "flash_flood", "hurricane"].includes(base) ? 0.1 : base === "blizzard" ? 0.55 : base === "heavy_snow" ? 0.14 : base === "steady_rain" || base === "tornado" ? 0.06 : 0,
      snow: base === "blizzard" ? 1 : base === "heavy_snow" ? 0.95 : base === "snow_flurries" ? 0.5 : 0, frost: ["black_ice_frost", "freezing_rain", "sleet"].includes(base) ? 1 : 0,
      wet: ["steady_rain", "heavy_rain", "thunderstorm", "flash_flood", "hurricane"].includes(base) ? 1 : ["light_rain", "freezing_rain", "sleet", "hailstorm", "rainbow"].includes(base) ? 0.6 : 0,
      wind: Math.min(1.25, base === "tornado" ? 1.25 : base === "hurricane" ? 1.1 : Math.max(0.05, windKmh / 72)), twist: base === "tornado" ? 1 : 0,
      dust: base === "dust_storm" ? 1 : 0, smoke: base === "poor_air_quality" ? 0.7 : base === "smoke_haze" ? 0.6 : base === "wildfire" ? 0.75 : 0, fire: base === "wildfire" ? 1 : 0, heat: base === "extreme_heat" ? 1 : 0, bow: base === "rainbow" ? 1 : 0,
      vivid: night ? 0.98 : base === "fog" || base === "blizzard" ? 1.05 : dark > 0.3 ? 1.22 : 1.18,
      rain: { light_rain: 0.3, freezing_rain: 0.35, sleet: 0.3, steady_rain: 0.6, thunderstorm: 0.9, heavy_rain: 1, flash_flood: 1, hurricane: 1, hailstorm: 0.4 }[base] || 0, flakes: { snow_flurries: 0.4, heavy_snow: 0.8, blizzard: 1, sleet: 0.4 }[base] || 0,
      plane: cover < 0.6 && !dark && base !== "tornado" ? 1 : 0,
      stars: night && cover < 0.9 ? 1 - cover * 0.8 : 0, moon: night && cover < 0.6 ? 1 : 0,
      self: sameHour ? 1 - dark : 0, keep: sameHour && phase !== "day" && dark < 0.05 && base !== "fog" ? 0.7 : 0,
    };
    if (base === "tornado" && !night) { u.grade = u.grade.map((v) => v * 1.25); u.mid = [0.3, 0.36, 0.33]; u.low = [0.62, 0.66, 0.55]; u.lit = [0.56, 0.61, 0.58]; u.shade = [0.13, 0.16, 0.17]; }
    u.fogCol = night ? [0.13, 0.16, 0.24] : phase === "evening" ? [0.72, 0.5, 0.46] : phase === "morning" ? [0.95, 0.85, 0.79] : mixc([0.88, 0.91, 0.94], [0.45, 0.5, 0.56], dark);
    return u;
  }

  // ---- Study a photo: its sky, and its trees ----
  const blur = (a, w, h, r, passes = 2) => {
    let s = a, d = new Float32Array(a.length);
    for (let p = 0; p < passes; p++) for (const [n, m, sx, sy] of [[h, w, 1, w], [w, h, w, 1]]) {
      for (let i = 0; i < n; i++) { let sum = 0, b = i * sy; for (let j = -r; j <= r; j++) sum += s[b + Math.max(0, Math.min(m - 1, j)) * sx]; for (let j = 0; j < m; j++) { d[b + j * sx] = sum / (2 * r + 1); sum += s[b + Math.min(m - 1, j + r + 1) * sx] - s[b + Math.max(0, j - r) * sx]; } }
      const t = s === a ? new Float32Array(a.length) : s; s = d; d = t;
    }
    return s;
  };

  function study(img) {
    const w = 480, h = Math.round((480 * img.naturalHeight) / img.naturalWidth), c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
    const px = g.getImageData(0, 0, w, h).data, n = w * h, L = new Float32Array(n), R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n);
    for (let i = 0; i < n; i++) { R[i] = px[i * 4] / 255; G[i] = px[i * 4 + 1] / 255; B[i] = px[i * 4 + 2] / 255; L[i] = R[i] * 0.3 + G[i] * 0.59 + B[i] * 0.11; }
    const rough = new Float32Array(n);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; rough[i] = Math.abs(L[i + 1] - L[i - 1]) + Math.abs(L[i + w] - L[i - w]); }
    // The typical light level of the picture's top decides what counts as sky.
    const tops = []; for (let i = 0; i < w * Math.round(h * 0.12); i++) if (rough[i] < 0.05) tops.push(L[i]);
    tops.sort((a, b) => a - b); const topL = tops[Math.floor(tops.length * 0.6)] ?? 0.6;
    const could = (i) => { const r = R[i], gr = G[i], b = B[i]; return L[i] > Math.min(0.42, topL * 0.62) && gr <= Math.max(r, b) + 0.02 && (b >= r - 0.02 || L[i] > 0.6 || r - b < 0.5 * L[i]) && (b > 0.3 * L[i]); };
    // Under a blue sky, a sunlit white wall is a little warm; the sky never is.
    let blues = 0, seen = 0; for (let i = 0; i < w * Math.round(h * 0.12); i++) if (rough[i] < 0.05 && could(i)) { seen++; if (B[i] - R[i] > 0.1) blues++; }
    const cool = blues > seen * 0.6 ? 0.02 : -1;
    const sky = new Uint8Array(n), q = new Int32Array(n); let a = 0, z = 0;
    for (let x = 0; x < w; x++) for (let y = 1; y < Math.round(h * 0.03) + 2; y++) { const i = y * w + x; if (!sky[i] && rough[i] < 0.06 && could(i) && B[i] - R[i] > cool) { sky[i] = 1; q[z++] = i; } }
    while (a < z) { const i = q[a++], x = i % w; for (const j of [i - 1, i + 1, i - w, i + w]) { if (j < 0 || j >= n || sky[j] || (Math.abs((j % w) - x) > 1)) continue; if (rough[j] < 0.085 && could(j) && B[j] - R[j] > cool && Math.abs(R[j] - R[i]) + Math.abs(G[j] - G[i]) + Math.abs(B[j] - B[i]) < 0.075) { sky[j] = 1; q[z++] = j; } } }
    // Gaps between branches and cables: the same colour as the sky beside them, above the skyline.
    const line = new Int32Array(w); for (let x = 0; x < w; x++) { let y = h - 1; while (y > 0 && !sky[y * w + x]) y--; line[x] = y; }
    const fill = (src) => { const m = Float32Array.from(sky), v = src.map((t, i) => t * m[i]); let out = new Float32Array(n), wt = new Float32Array(n); for (const r of [4, 14, 40, 110]) { const bv = blur(v, w, h, r, 1), bm = blur(m, w, h, r, 1); const k = r === 4 ? 1 : 0.02 / r; for (let i = 0; i < n; i++) { out[i] += bv[i] * k; wt[i] += bm[i] * k; } } for (let i = 0; i < n; i++) out[i] = wt[i] > 1e-6 ? out[i] / wt[i] : 0.7; return out; };
    let oR = fill(R), oG = fill(G), oB = fill(B);
    const near = blur(Float32Array.from(sky), w, h, 16, 1);
    for (let i = 0; i < n; i++) if (!sky[i] && near[i] > 0.06 && could(i) && B[i] - R[i] > cool && Math.abs(R[i] - oR[i]) + Math.abs(G[i] - oG[i]) + Math.abs(B[i] - oB[i]) < 0.17) sky[i] = 1;
    // Sky on the other side of a power line: step over it when the colour carries on.
    a = 0; z = 0; for (let i = 0; i < n; i++) if (sky[i]) q[z++] = i;
    while (a < z) {
      const i = q[a++];
      for (const d of [w * 3, w * 6]) { const j = i + d; if (j < n - w && !sky[j] && rough[j] < 0.04 && could(j) && B[j] - R[j] > -0.012 && Math.abs(R[j] - R[i]) + Math.abs(G[j] - G[i]) + Math.abs(B[j] - B[i]) < 0.1) { sky[j] = 1; q[z++] = j; } }
      const x = i % w; for (const [j, ok] of [[i - 1, x > 0], [i + 1, x < w - 1], [i - w, i >= w], [i + w, i < n - w]]) if (ok && !sky[j] && rough[j] < 0.06 && could(j) && B[j] - R[j] > -0.012 && Math.abs(L[j] - L[i]) < 0.025) { sky[j] = 1; q[z++] = j; }
    }
    // The photo's own clouds: pale patches with sky, or the top edge, most of the way around them.
    const met = new Uint8Array(n); let doubt = 0; // big pale shapes against the sky: wall or cloud, hard to say
    for (let s0 = 0; s0 < n; s0++) {
      if (met[s0] || sky[s0] || L[s0] < 0.5 || Math.abs(R[s0] - B[s0]) > 0.14) continue;
      let from = 0, to = 0, open = 0, shut = 0, hot = 0; q[to++] = s0; met[s0] = 1;
      while (from < to) { const i = q[from++], x = i % w; for (const [j, ok] of [[i - 1, x > 0], [i + 1, x < w - 1], [i - w, i >= w], [i + w, i < n - w]]) { if (!ok) { if (j < 0) open++; continue; } if (sky[j]) open++; else if (L[j] > 0.45 && Math.abs(R[j] - B[j]) < 0.16 && rough[j] < 0.2) { if (!met[j]) { met[j] = 1; q[to++] = j; } } else { shut++; if (R[j] - B[j] > 0.15) hot++; } } }
      if (open > 0 && open <= shut * 2.2 && to > n * 0.004) doubt += to / n;
      if (open > 0 && open > shut * 2.2 && hot < 3) for (let k = 0; k < to; k++) sky[q[k]] = 1;
    }
    oR = fill(R); oG = fill(G); oB = fill(B);
    const solid = blur(Float32Array.from(sky), w, h, 2, 1), reach = blur(Float32Array.from(sky), w, h, 5, 1);
    // A sky that ends without an edge has run into a pale wall: count how often that happens.
    let rim = 0, faint = 0;
    for (let y = 4; y < h - 4; y++) for (let x = 4; x < w - 4; x++) { const i = y * w + x; if (!sky[i]) continue; for (const d of [1, -1, w, -w]) if (!sky[i + d] && !sky[i + 3 * d]) { rim++; if (Math.abs(R[i] - R[i + 3 * d]) + Math.abs(G[i] - G[i + 3 * d]) + Math.abs(B[i] - B[i + 3 * d]) < 0.16) faint++; } }
    let tint = 0; for (let i = 0; i < n; i += 7) tint += Math.max(R[i], G[i], B[i]) - Math.min(R[i], G[i], B[i]); tint /= n / 7;
    let glare = 0, skies = 0; for (let i = 0; i < n; i++) if (sky[i]) { skies++; if (L[i] > 0.93) glare++; }
    let area = 0; for (let i = 0; i < n; i++) area += sky[i];
    let open = 0.5, most = 0; const col = new Float32Array(w); for (let i = 0; i < n; i++) col[i % w] += sky[i] / h; for (let x = Math.round(w * 0.24); x < w * 0.76; x++) { let sum = 0; for (let k = -34; k <= 34; k++) sum += col[Math.max(0, Math.min(w - 1, x + k))]; if (sum > most) { most = sum; open = x / w; } }
    const lows = [...line].filter((y) => y > 2).sort((p, r) => p - r), horizon = lows.length ? lows[Math.floor(lows.length * 0.72)] / h : 0.5;

    // Trees and grass: green or olive, and leafy to the eye. The foot of each stays put.
    const leaf = new Float32Array(n), busy = blur(rough, w, h, 3, 1);
    for (let i = 0; i < n; i++) if (!sky[i]) { const green = 2 * G[i] - R[i] - B[i]; if (green > 0.035 + 0.05 * L[i] && !(R[i] > 0.62 && G[i] > 0.62 && busy[i] < 0.12) && G[i] >= R[i] * 0.93 && G[i] > B[i] * 1.14 && busy[i] > 0.035) leaf[i] = 1; }
    const thick = blur(leaf, w, h, 4, 1), sway = new Float32Array(n); let veg = 0;
    for (let x = 0; x < w; x++) { let foot = h; for (let y = h - 1; y >= 0; y--) { const i = y * w + x; if (thick[i] > 0.3) { veg++; sway[i] = Math.min(1, (foot - y) / (h * 0.3)) * Math.min(1, thick[i] * 1.5); } else if (thick[i] < 0.08) foot = y; } }
    const soft = blur(sway, w, h, 5, 2), leafy = blur(leaf, w, h, 2, 1);
    const mask = new Uint8Array(n * 4), old = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { mask[i * 4] = Math.min(255, reach[i] * 900); mask[i * 4 + 1] = Math.min(255, soft[i] * 255); mask[i * 4 + 2] = solid[i] > 0.98 ? 255 : 0; mask[i * 4 + 3] = Math.min(255, leafy[i] * 330); old[i * 4] = oR[i] * 255; old[i * 4 + 1] = oG[i] * 255; old[i * 4 + 2] = oB[i] * 255; old[i * 4 + 3] = 255; }
    return { w, h, mask, old, tint, doubt, glare: skies ? glare / skies : 0, faint: rim ? faint / rim : 0, sky: area / n, veg: veg / n, horizon: Math.max(0.22, Math.min(0.85, horizon)), sea: Math.max(0.3, Math.min(0.95, (lows[Math.floor(lows.length * 0.97)] || h * 0.5) / h + 0.02)), open };
  }

  class Live {
    constructor(canvas, ghost) {
      this.canvas = canvas; this.ghost = ghost; this.on = false; this.scale = 1; this.slow = 0; this.flash = 0; this.air = Math.random() * 50; this.t0 = performance.now();
      const gl = (this.gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" }));
      if (!gl) return;
      const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error("Picture shader:", gl.getShaderInfoLog(s)); return s; };
      const build = (frag) => { const q = gl.createProgram(); gl.attachShader(q, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(q, make(gl.FRAGMENT_SHADER, frag)); gl.bindAttribLocation(q, 0, "p"); gl.linkProgram(q); return gl.getProgramParameter(q, gl.LINK_STATUS) ? q : null; };
      const p = build(FRAG); if (!p) { this.gl = null; return; }
      const wet = (this.wet = build(GLASS));
      if (wet) { this.pane = gl.createTexture(); this.room = gl.createFramebuffer(); gl.useProgram(wet); gl.uniform1i(gl.getUniformLocation(wet, "uScene"), 4); gl.uniform1i(gl.getUniformLocation(wet, "uNoise"), 3); this.wetLoc = Object.fromEntries(["uCss", "uT", "uRain", "uFlakes"].map((n) => [n, gl.getUniformLocation(wet, n)])); }
      gl.useProgram(p); this.p = p; this.loc = {};
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      this.tex = [0, 1, 2, 3].map(() => gl.createTexture()); ["uPhoto", "uMask", "uOld", "uNoise"].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(p, n), i));
      // Smooth noise that repeats without a seam.
      const N = 256; let a = Float32Array.from({ length: N * N }, Math.random); const noise = new Uint8Array(N * N * 4), s = new Float32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) v += a[((y + j + N) % N) * N + ((x + i + N) % N)] * (2 - Math.abs(i)) * (2 - Math.abs(j)); s[y * N + x] = v / 16; }
      for (let i = 0; i < N * N; i++) { noise[i * 4] = Math.max(0, Math.min(255, (0.5 + (s[i] - 0.5) * 2.6) * 255)); noise[i * 4 + 3] = 255; }
      this.load(3, noise, N, N, gl.REPEAT);
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.on = false; this.gl = null; canvas.style.opacity = 0; this.onlost?.(); });
    }
    load(i, data, w, h, wrap) {
      const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex[i]);
      if (w) gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false), gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, data);
      const mip = !w; if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE);
    }
    // Fade from what is on screen now to the new picture or the new weather.
    fade() {
      if (!this.on) return;
      const g = this.ghost; this.frame(); g.width = this.canvas.width; g.height = this.canvas.height; g.getContext("2d").drawImage(this.canvas, 0, 0);
      g.style.transition = "none"; g.style.opacity = 1; void g.offsetWidth; g.style.transition = "opacity 2s ease"; g.style.opacity = 0;
    }
    show(img, info, look) {
      this.fade(); this.load(0, img); this.load(1, info.mask, info.w, info.h); this.load(2, info.old, info.w, info.h);
      this.info = info; this.look = look; this.shape = img.naturalWidth / img.naturalHeight; this.born = performance.now(); this.way = Math.random() < 0.5 ? 1 : -1; this.on = true; this.canvas.style.opacity = 1;
    }
    hide() { this.on = false; this.canvas.style.opacity = 0; this.ghost.style.opacity = 0; }
    f(name, ...v) { const gl = this.gl, l = this.loc[name] ?? (this.loc[name] = gl.getUniformLocation(this.p, name)); gl[`uniform${v.length}f`](l, ...v); }
    frame() {
      const { gl, canvas, look: u, info } = this; if (!gl || !this.on) return;
      const now = performance.now(), box = canvas.parentElement, dt = Math.min(100, now - (this.last || now)); this.last = now;
      // On a slow computer, draw a little softer rather than less smoothly.
      if (dt > 24) this.slow++; else this.slow = Math.max(0, this.slow - 0.5); if (this.slow > 50 && this.scale > 0.5) { this.scale -= 0.17; this.slow = 0; }
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * this.scale, W = Math.round(box.clientWidth * dpr), H = Math.round(box.clientHeight * dpr); if (!W || !H) return;
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      gl.viewport(0, 0, W, H); gl.useProgram(this.p);
      const glass = this.wet && (u.rain > 0 || u.flakes > 0);
      if (glass) {
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.pane);
        if (this.paneSize !== `${W}x${H}`) { this.paneSize = `${W}x${H}`; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, this.room); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.pane, 0); }
        gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, this.room);
      }
      const t = (now - this.t0) / 1000; this.air += (dt / 1000) * (0.22 + u.wind * 2.6);
      const zoom = 0.93 - 0.035 * Math.sin((now - this.born) / 19000 + 0.6), asp = W / H, cw = (asp > this.shape ? 1 : asp / this.shape) * zoom, ch = (asp > this.shape ? this.shape / asp : 1) * zoom;
      const roamX = (1 - cw) / 2, roamY = (1 - ch) / 2, slide = Math.sin((now - this.born) / 26000) * this.way * Math.min(roamX, 0.09);
      // Look toward the open sky, and keep the sun, moon and funnel in the part the cards leave free.
      const seen = Math.max(0.3, 1 - (this.covered || 0) / box.clientWidth), mid = 0.5 + Math.max(-roamX, Math.min(roamX, (info.open - 0.5 + cw * (0.5 - seen * 0.55)) * (u.twist ? 1 : 0.6)));
      const panX = Math.max(cw / 2, Math.min(1 - cw / 2, mid + slide * (u.twist ? 0.3 : 1))), left = mid - cw / 2, free = cw * seen;
      this.f("uSize", W, H); this.f("uCrop", cw, ch); this.f("uPan", panX, 0.5 + Math.max(-roamY, Math.min(roamY, (info.horizon - 0.56) * 0.7)));
      this.f("uT", t); this.f("uAir", this.air); this.f("uHor", info.horizon); this.f("uSea", info.sea); this.f("uOpen", Math.max(left + free * 0.3, Math.min(left + free * 0.72, info.open))); this.f("uShape", this.shape); this.f("uFlash", this.flash);
      for (const [n, k] of [["uCover", "cover"], ["uDark", "dark"], ["uFog", "fog"], ["uSnow", "snow"], ["uWet", "wet"], ["uWind", "wind"], ["uTwist", "twist"], ["uDust", "dust"], ["uSmoke", "smoke"], ["uHeat", "heat"], ["uBow", "bow"], ["uStars", "stars"], ["uKeep", "keep"], ["uSelf", "self"], ["uFire", "fire"], ["uMoon", "moon"], ["uFrost", "frost"], ["uVivid", "vivid"]]) this.f(n, u[k]);
      for (const [n, k] of [["uZen", "zen"], ["uMid", "mid"], ["uLow", "low"], ["uLit", "lit"], ["uShade", "shade"], ["uGrade", "grade"], ["uSunCol", "sun"], ["uFogCol", "fogCol"]]) this.f(n, ...u[k]);
      this.f("uSun", left + free * u.at[0], u.at[1]);
      // Every minute or so a plane crosses, high up.
      const trip = (t + 62) % 95, fly = trip / 60, away = Math.floor((t + 62) / 95), dir = away % 2 ? 1 : -1;
      this.f("uPlane", dir > 0 ? left - 0.05 + fly * (cw + 0.1) : left + cw + 0.05 - fly * (cw + 0.1), info.sea * (0.16 + 0.16 * ((away * 0.37) % 1)), dir, u.plane && fly < 1.5 ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (glass) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(this.wet); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.pane);
        gl.uniform2f(this.wetLoc.uCss, box.clientWidth, box.clientHeight); gl.uniform1f(this.wetLoc.uT, t); gl.uniform1f(this.wetLoc.uRain, u.rain); gl.uniform1f(this.wetLoc.uFlakes, u.flakes); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }
  }

  // Load a photo with its pixels readable, and study it. Kept for the session.
  const known = new Map();
  function open(url) {
    if (known.size > 30 && !known.has(url)) known.delete(known.keys().next().value);
    if (!known.has(url)) known.set(url, new Promise((done) => {
      const img = new Image(); img.crossOrigin = "anonymous"; img.onerror = () => { known.delete(url); done(null); };
      img.onload = () => { try { done({ img, info: study(img) }); } catch (e) { console.warn("Photo not readable", e); done(null); } }; img.src = url;
    }));
    return known.get(url);
  }
  return { Live, open, lookOf };
})();
window.EZLive = EZLive;
