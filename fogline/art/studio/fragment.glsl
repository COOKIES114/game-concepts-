  vec3 n=normalize(axis);
  // Keep the underside of the jaw in shade at low camera elevations.
  if(n.z<0.&&abs(part-1.)>.5)n=-n;
  float code=floor(part+.5);
  vec3 light=normalize(vec3(-.59,.62,.74));
  float key=dot(n,light),rim=1.-clamp(n.z,0.,1.);
  float soft=smoothstep(-.51,.75,key),cut=smoothstep(-.135,.126,key);
  vec3 rgb=tint;
  if(code==1.){
   vec4 dab=texture2D(skin,clamp(vec2(.5)+local.xy/.256,vec2(.01),vec2(.99,.726)));
   float paint=dab.a*smoothstep(.035,.064,local.z);
   rgb=sqrt(mix(tint*tint,dab.rgb*dab.rgb,paint));
   float side=smoothstep(.052,.081,abs(local.x));
   float jaw=smoothstep(.052,.094,-local.y)*(1.-smoothstep(-.59,-.17,n.y));
   float shadow=1.-occlusion;
   float under=smoothstep(.076,.123,-local.y)*.5;
   float band=clamp(.28*side+.55*jaw+.47*(1.-cut)+1.12*shadow+under,0.,1.);
   rgb*=mix(vec3(1.023,1.,.996),vec3(.787,.594,.678),band);
   rgb+=vec3(.027,.023,.011)*soft*(1.-side);
   rgb+=vec3(.066,.056,.047)*exp(-length((local.xy-vec2(-.0026,-.0344))*vec2(533.,789.)))*smoothstep(.076,.093,local.z);
   if(local.y<-.075){
    float nap=(1.-smoothstep(-.037,.011,local.z));
    float jawCast=1.-smoothstep(.078,.137,-local.y-.33*local.x+.19*local.z);
    float contact=smoothstep(.123,.16,-local.y);
    float depth=clamp(.092+.57*nap+.236*(1.-soft)+.51*jawCast+.30*contact+.124*rim,0.,1.);
    vec3 warm=mix(vec3(1.,.841,.783),vec3(.711,.415,.474),depth);
    rgb=mix(rgb,warm,smoothstep(.075,.105,-local.y)*(1.-smoothstep(.041,.071,local.z)));
   }
   rgb=mix(rgb,vec3(.455,.253,.299),(.175+.61*side)*smoothstep(.753,.98,rim));
  }else if(code==2.){
   vec2 v=vec2(local.x-sign(local.x)*.03265,local.y+.00048)-gaze*vec2(.00096,-.00096);
   vec2 uv=clamp(vec2(.5)+v/.019,vec2(.012),vec2(.988));
   vec4 eyePigment=texture2D(skin,(vec2(0.,768.)+uv*256.)/1024.);
   vec3 pearl=tint*vec3(1.01,1.,1.015);
   float shade=smoothstep(.0009,.0068,local.y);
   vec3 amber=eyePigment.rgb;
   float sunbeam=exp(-length((v+vec2(.001,.0049))*vec2(318.,503.)));
   amber+=vec3(.186,.106,.024)*sunbeam;
   rgb=mix(pearl*(1.-.039*shade),amber*(1.-.097*shade),eyePigment.a);
  }else if(code<8.){
   rgb=tint*(.84+.164*soft);
  }else if(code>=18.){
   vec3 r=reflect(vec3(0.,0.,-1.),n);
   float env=dot(r,vec3(-.41,.79,.42));
   float band=smoothstep(.20,.36,env)-smoothstep(.45,.58,env);
   float metal=code==33.||code==31.||code==21.?1.:.0;
   float shine=pow(max(0.,dot(n,normalize(vec3(-.18,.39,.93)))),28.);
   rgb=tint*(.63+.46*soft+.097*cut)+vec3(.58,.57,.66)*(.065+.204*metal)*(band+shine);
   rgb+=vec3(.24,.27,.37)*rim*rim*(.58+.37*metal);
   rgb*=1.-.5*smoothstep(.86,.99,rim);
  }else{
   vec2 uv=(vec2(320.5,768.5)+fibre.xy*vec2(639.,255.))/1024.;
   float flow=texture2D(skin,uv).r;
   float strand=mix(.82,flow,fibre.z);
   float shadow=1.-occlusion;
   float lightness=.663+.157*soft+.027*cut;
   rgb=tint*mix(vec3(.78,.73,.868),vec3(1.03,1.02,1.068),soft);
   rgb*=lightness+.76*(strand-.822)-.282*shadow;
   float u=fibre.x,t=fibre.y;
   float thread=sin(81.*u+3.*sin(5.*t)+3.*t);
   float bend=local.y-.069-.019*cos(local.x*23.)+.009*sin(28.*local.z)+.007*sin(24.*u+t);
   float sheen=pow(max(0.,dot(n,normalize(vec3(-.36,.45,.80)))),8.);
   float ribbon=exp(-abs(bend)*79.)+.36*exp(-abs(bend+.026)*145.);
   float gloss=(.057*sheen+.114*ribbon*(.78+.22*thread))*(.32+.68*soft);
   rgb+=vec3(.914,.94,1.)*(gloss+.022+.066*pow(rim,2.4));
   float edge=abs(2.*u-1.)*fibre.z;
   rgb*=1.-.113*smoothstep(.839,.99,edge)-.198*smoothstep(.86,.99,rim);
   rgb=mix(rgb,vec3(.24,.209,.333),.18*smoothstep(.97,1.,edge));
   rgb=mix(rgb,vec3(.848,.829,.984),.29*smoothstep(.81,.99,rim)*(1.-fibre.z));
   rgb-=.047*vec3(1.,.91,.59)*smoothstep(.03,.18,-local.y);
   rgb=min(rgb,vec3(.963,.956,1.));
  }
