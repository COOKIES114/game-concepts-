  vec3 p=pos*.00001;
  local=p;part=mat.x;tint=col;occlusion=mat.y/255.;fibre=detail.xyz/255.;
  bool cap=pose.w>.5;
  if((closed&&part==2.)||(cap&&(part==9.||part==18.||part==21.||part==30.))||(part>=30.&&!comms)){
   gl_Position=vec4(2.,2.,2.,1.);return;
  }
  if(part<=3.){
   // Bind the lid rim, crease, lash fans and moving eye to the same key.
   vec3 delta=(detail.xyz-vec3(128.))/vec3(18.,8.,12.);
   if(part>=2.){
    delta.y=(255.*col.r-226.)/15.;
    tint.r=detail.w/255.;
   }
   p+=.001*lid*delta;
   if(part==1.){
    float tuck=smoothstep(.079,.142,-local.y)*(1.-smoothstep(.039,.071,local.z));
    p+=tuck*(neckline-vec3(0.,-.142,-.0035));
    p.x-=.098*tuck*local.x;
    p.z-=.116*tuck*(local.z+.0035);
   }
  }else if(part>=30.){
   if(cap){
    float spread=smoothstep(.051,.095,abs(p.x));
    p.x+=sign(p.x)*.008*spread;
    p.y-=.006*spread;
   }
  }else if(part==12.||part==13.||part==22.||part==23.){
   float weight=smoothstep(.114,.202,-p.z);
   float loose=weight*(.21+.79*smoothstep(.0,.32,length(p.yz-vec2(.108,-.14))));
   p.xy+=pose.xy*loose*vec2(.189,.097);
   if(cap){
    float root=1.-smoothstep(.103,.20,-p.z);
    p.y-=.123+.012*root;
    p.x*=1.-.19*root;
    p.z+=.016*root;
   }
   if(pose.z>0.){
    vec2 pivot=cap?vec2(-.028,-.101):vec2(.102,-.118);
    vec2 r=p.yz-pivot;
    float a=drape*smoothstep(.036,.248,-r.x-.78*r.y);
    float s=sin(a),c=cos(a);
    vec2 arc=pivot+vec2(c*r.x-s*r.y,s*r.x+c*r.y);
    // At full flexion, turn the length of the locks over the pack along
    // a soft crest. Preserve their local thickness across the new tangent.
    float run=max(-.055,-r.x),width=-r.y;
    float t=smoothstep(.008,.114,width+.38*run);
    float crown=(cap?.051:.114)+.61*(width-.081)+(cap?.035:-.012)*smoothstep(-.016,.176,run);
    crown-=(cap?.032:.046)*smoothstep(.147,.29,run);
    crown+=.010*(pose.z-1.);
    float along=.059+.898*run+.313*width;
    vec2 draped=mix(p.yz,vec2(crown,pivot.y-along),t);
    p.yz=mix(arc,draped,smoothstep(.82,cap?1.698:1.292,drape));
   }
  }else if(part>=8.){
   if(part==11.||part==14.){
    float fall=smoothstep(.004,.172,-p.y);
    p.x+=pose.x*.034*fall;p.z+=pose.y*.021*fall;
   }
   if(cap){
    float fringe=max(float(part==10.),smoothstep(.039,.106,p.z));
    vec3 wrap=mix(vec3(.934,.82,.906),vec3(.814,.785,.752),fringe);
    p*=mix(vec3(1.),wrap,smoothstep(-.025*fringe,.084-.022*fringe,p.y));
    if(part==14.||part==11.)p.xz*=1.-.136*smoothstep(-.006,.045,local.y);
   }
  }
