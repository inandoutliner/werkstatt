// Tellerregal aus Kiefer mit Hakenleiste und Geschirr. Maße aus drei Fotos zurückgerechnet, in Metern bei angenommenen 1 m Breite, S = Einheiten je Meter. G verfeinert die Holzmaserung, die Größe bleibt gleich.
// x quer, y oben, z von der Wand (z=0) nach vorn. Geschirr (Nummern ab 100) ist die Umgebung und lässt sich ausschalten.
(self.MODELLE??=[]).push({id:'tellerregal',name:'Tellerregal',beschreibung:'Zeichnung des Tellerregals mit Geschirr, drehbar',start:'Von vorne links',format:'quer',
  blatt:(w,h)=>w<h?1.12*h/w:w>h?.95:1.05,
  ansichten:{'Von vorne links':[-26,-9,17.5],'Von rechts unten':[46,-16,18.6],'Seitenwange':[68,4,18.4],'Mit Blick auf die Krüge':[22,20,17.5],'Frontal':[0,0,16.4],'Seite':[90,0,16],'Von oben':[28,48,16.5],'Isometrie':[45,35,19],'Von hinten':[205,12,19]},
  bauBlick:[34,16],
  anleitung:[['Seitenwange',2,[[1,-2.4,0,0],['2 4',2.4,0,0]]],['Deckbrett',1,[[3,0,2.9,0]]],['Tellerboden',2,[[5,0,.9,0],[6,0,-.5,0]]],['Bodenbrett',1,[[7,0,-1.8,0]]],
    ['Bodenleiste',3,[[8,.9],[9,-.5],[10,-1.8]].map(([i,y])=>[i,0,y,1.1])],['Halteleiste',3,[[11,1.6],[12,.2],[13,-1.1]].map(([i,y])=>[i,0,y,1.5])],['Hakenleiste',1,[[14,0,-2.7,0]]],['Haken',7,[0,1,2,3,4,5,6].map(i=>[20+i,0,-2.7,.9,{still:i!==3}])]],
  bau(T){
  const {V,rohr}=HILFE(T),S=8,G=2.3,root=new T.Group(),obj=new T.Group(),env=new T.Group();
  const mesh=(g,id,geo,o={})=>{const m=new T.Mesh(geo);m.userData={id,wood:0,map:null,glass:0,can:0,...o};g.add(m);return m};
  // Brett: Umriss p [[u,v],..] in der Ebene U,W, Faserrichtung f, ab o entlang der Normalen d dick, Löcher l
  const brett=(id,p,U,W,f,o,d,opt={wood:1},g=obj,l=[],O=V(0,0,0))=>{const n=Math.hypot(...f),a=f[0]/n,b=f[1]/n,N=U.clone().cross(W),k=S*G,q=([u,v])=>new T.Vector2((u*b-v*a)*k,(u*a+v*b)*k),s=new T.Shape(p.map(q));
    s.holes=l.map(h=>new T.Path(h.map(q)));
    const y=U.clone().multiplyScalar(a).addScaledVector(W,b),x=U.clone().multiplyScalar(b).addScaledVector(W,-a),m=mesh(g,id,new T.ExtrudeGeometry(s,{depth:d*k,bevelEnabled:false}),opt);
    m.applyMatrix4(new T.Matrix4().makeBasis(x,y,N).setPosition(N.clone().multiplyScalar(o*S).addScaledVector(O,S)).scale(V(1/G,1/G,1/G)));return m};
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),re=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
  const weich=(p,n=28)=>new T.SplineCurve(p.map(q=>new T.Vector2(...q))).getPoints(n).map(q=>[q.x,q.y]);
  const W=.5,I=.48,H=.695,U=.677;
  // Seitenwange [z,y]: Zinken oben und unten, drei Bögen, dazwischen Ausklinkungen für die Leisten
  const zi=[[.026,.037],[.070,.080],[.098,.111]];
  const wange=[[0,.042],[0,U],...zi.flatMap(([a,b])=>[[a,U],[a,H],[b,H],[b,U]]),
    ...weich([[.114,.673],[.139,.660],[.160,.642],[.174,.622],[.182,.605],[.1845,.589],[.184,.572],[.180,.556],[.175,.543],[.168,.530]]),[.164,.534],[.130,.501],
    ...weich([[.128,.495],[.117,.486],[.105,.476],[.092,.461],[.083,.446],[.076,.430],[.071,.413]]),[.071,.384],
    ...weich([[.0711,.384],[.088,.381],[.110,.372],[.125,.359],[.133,.344],[.1355,.328],[.133,.311],[.127,.296]]),[.121,.294],[.097,.270],
    ...weich([[.095,.263],[.081,.251],[.070,.240],[.062,.228],[.056,.216]]),[.056,.186],
    ...weich([[.0561,.186],[.069,.182],[.082,.173],[.091,.160],[.095,.146],[.095,.131],[.091,.120],[.084,.111]]),[.081,.112],[.063,.085],
    ...weich([[.063,.077],[.058,.068],[.052,.060],[.043,.053]],10),[.043,.024],[.030,.024],[.030,.042],[.012,.042],[.012,.024],[.004,.024],[.004,.042]];
  // Ebene Z,Y hat -x als Normale
  brett(1,wange,Z,Y,[0,1],I,W-I);brett(2,wange,Z,Y,[0,1],-W,W-I);
  // Astloch in der rechten Wange
  brett(4,Array.from({length:40},(_,i)=>{const a=i/20*Math.PI;return[.117+.0095*Math.cos(a),.309+.0125*Math.sin(a)]}),Z,Y,[0,1],-W-.0006,W-I+.0012,{});
  // Deckbrett mit Aussparungen für die Zinken, vorn die Zierkante. Ebene Z,X hat y als Normale
  const rand=zi.flatMap(([a,b])=>[[a,W],[a,I],[b,I],[b,W]]);
  brett(3,[[0,-W],...rand.map(([z,x])=>[z,-x]),[.114,-W],[.114,W],...rand.slice().reverse(),[0,W]],Z,X,[0,1],U,H-U);
  brett(3,[[.114,U],[.126,.671],[.134,.671],[.1365,.678],[.139,.6815],[.143,.683],[.143,H-.002],[.141,H],[.114,H]],Z,Y,[0,1],-W,2*W,{});
  // Tellerböden und Bodenbrett, dann die Leisten davor
  brett(5,re(0,.071,-I,I),Z,X,[0,1],.384,.018);brett(6,re(0,.056,-I,I),Z,X,[0,1],.187,.018);
  const bo=[[0,W],[.004,W],[.004,I],[.012,I],[.012,W],[.030,W],[.030,I],[.043,I]];
  brett(7,[...bo.map(([z,x])=>[z,-x]),...bo.slice().reverse()],Z,X,[0,1],.024,.018);
  // Leiste: Querschnitt [z,y], Faser läuft längs x
  const leiste=(id,p,x=W)=>{const s=new T.Shape(p.map(([z,y])=>new T.Vector2(z*S*G,y*S*G))),m=mesh(obj,id,new T.ExtrudeGeometry(s,{depth:2*x*S*G,bevelEnabled:false}).applyMatrix4(new T.Matrix4().makeBasis(V(1,0,0),V(0,0,1),V(0,-1,0))),{wood:1});
    m.applyMatrix4(new T.Matrix4().makeBasis(Z,X,Y).setPosition(x*S,0,0).scale(V(1/G,1/G,1/G)));return m};
  const quer=re;
  leiste(8,quer(.071,.083,.384,.413));leiste(9,quer(.056,.074,.187,.216));leiste(10,quer(.043,.055,.024,.053));
  leiste(11,[[.176,.521],[.1745,.5255],[.164,.534],[.130,.501],[.146,.491]]);leiste(12,[[.136,.285],[.1345,.2885],[.121,.294],[.097,.270],[.113,.261]]);leiste(13,[[.094,.108],[.0925,.111],[.081,.1125],[.063,.085],[.077,.078]]);
  brett(14,[[-.495,-.057],[-.489,-.063],[.489,-.063],[.495,-.057],[.495,.024],[-.495,.024]],X,Y,[1,0],0,.017);
  // Haken: Rosette, Bogen, Kugel
  const dreh=(p,n=48)=>new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r*S,y*S)),n);
  [-.430,-.290,-.150,-.010,.135,.283,.427].forEach((x,i)=>{const g=new T.Group(),id=20+i;mesh(g,id,dreh([[.011,0],[.011,.002],[.008,.005],[.0045,.009],[0,.010]]).rotateX(Math.PI/2));
    mesh(g,id,rohr([[0,0,.006],[0,-.004,.016],[0,-.008,.026],[0,-.004,.034],[0,.006,.039],[0,.014,.041]].map(p=>[V(...p).multiplyScalar(S),.0026*S]),30,24));
    mesh(g,id,new T.SphereGeometry(.0052*S,32,20).translate(0,.017*S,.0415*S));g.position.set(x*S,-.020*S,.017*S);obj.add(g)});

  // --- Geschirr ---
  // Fläche f(a,t): a läuft ringsum 0..2π, t 0..1
  const flaeche=(f,nt,na=160)=>{const P=[],uv=[],ix=[];for(let i=0;i<=nt;i++)for(let j=0;j<=na;j++){const p=f(j/na*2*Math.PI,i/nt);P.push(p[0]*S,p[1]*S,p[2]*S);uv.push(j/na,i/nt);if(i<nt&&j<na){const a=i*(na+1)+j;ix.push(a,a+1,a+na+1,a+1,a+na+2,a+na+1)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    const n=g.attributes.normal,q=new T.Vector3(),r=new T.Vector3();for(let i=0;i<=nt;i++){const a=i*(na+1),b=a+na;q.fromBufferAttribute(n,a);r.fromBufferAttribute(n,b);q.add(r).normalize();n.setXYZ(a,q.x,q.y,q.z);n.setXYZ(b,q.x,q.y,q.z)}return g};
  const linear=p=>t=>{const k=t*(p.length-1),i=Math.min(p.length-2,Math.floor(k)),s=k-i;return p[i].map((a,j)=>a+(p[i+1][j]-a)*s)};
  const bild=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle=x.strokeStyle='#000';f(x);const t=new T.CanvasTexture(c);t.anisotropy=8;return t};
  // Schüssel, mit der Öffnung schräg nach vorn unten an die Leiste gelehnt. n: Nummer, prof [[Maßstab,Tiefe],..] vom Boden zum Rand, form(a,t) verändert Maßstab und Tiefe
  const lage=(cx,cy,cz,al)=>{const g=new T.Group();g.matrix.makeBasis(X,V(0,Math.cos(al),Math.sin(al)),V(0,-Math.sin(al),Math.cos(al))).setPosition(cx*S,cy*S,cz*S);g.matrix.decompose(g.position,g.quaternion,g.scale);env.add(g);return g};
  const schale=(n,[cx,cy,cz,rx,ry,al],prof,form=()=>[0,0],o={},d=.004)=>{const g=lage(cx,cy,cz,al),L=linear(weich(prof,24)),e=(a,t,i)=>{const [s,z]=L(t),[fs,fz]=form(a,t),k=s*(1+fs);return[Math.cos(a)*(rx*k-i),Math.sin(a)*(ry*k-i),-z-fz+(1-t)*i]};
    mesh(g,n,flaeche((a,t)=>e(a,t,0),24),o);mesh(g,n+1,flaeche((a,t)=>e(a,t,d),24),o);mesh(g,n+2,flaeche((a,t)=>{const p=e(a,1,0),q=e(a,1,d);return p.map((v,i)=>v+(q[i]-v)*t)},2));
    mesh(g,n,flaeche((a,t)=>e(a,0,0).map((v,i)=>i<2?v*t:v),2));mesh(g,n+1,flaeche((a,t)=>e(a,0,d).map((v,i)=>i<2?v*t:v),2));return g};
  const buckel=(a,m,b)=>{let d=Math.abs(a-m)%(2*Math.PI);d=Math.min(d,2*Math.PI-d);return Math.exp(-((d/b)**4))};
  schale(100,[-.34,.501,.113,.131,.131,.94],[[.9,.034],[.95,.018],[1,0]],(a,t)=>[.022*t*Math.cos(34*a),0]);                                  // Quicheform mit Wellenrand
  schale(104,[.008,.518,.125,.101,.143,1.022],[[.60,.058],[.74,.050],[.86,.030],[.94,.010],[1,0]],(a,t)=>[t**8*.09*(buckel(a,Math.PI/2,.5)+buckel(a,-Math.PI/2,.5)),0]); // ovale Auflaufform
  schale(108,[.286,.489,.109,.101,.093,.646],[[.84,.078],[.89,.070],[.92,.04],[.95,.012],[1,.006],[1,0]]);                                 // Souffléform
  const gitter=bild(2048,256,x=>{x.lineWidth=9;for(let i=-4;i<36;i++)for(const s of[1,-1]){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64+s*128,222);x.stroke()}x.fillRect(0,222,2048,6)});
  schale(112,[-.309,.263,.083,.093,.094,.96],[[.5,.042],[.68,.036],[.84,.018],[1,0]],undefined,{map:gitter});                           // Gitterschale
  schale(116,[.009,.274,.092,.106,.114,.969],[[.42,.056],[.66,.05],[.85,.028],[1,0]],(a,t)=>[t*.035*Math.cos(12*a),.006*t**3*Math.cos(6*a)]); // Muschelschale
  {const g=schale(120,[.294,.281,.099,.085,.104,.875],[[.42,.058],[.68,.052],[.88,.03],[.96,.01],[1,0]]);                                  // Schüssel mit Griffen
    for(const s of[1,-1])mesh(g,123,rohr([[-.03,.096*s,-.008],[-.024,.108*s,-.006],[0,.115*s,-.005],[.024,.108*s,-.006],[.03,.096*s,-.008]].map(p=>[V(...p).multiplyScalar(S),.0042*S]),40,24))}
  // Bretter, Ebene X,u wie bei den Schüsseln
  const tafel=(id,[cx,cy,cz,al],p,f,d,o=0,opt,l)=>{const u=V(0,Math.cos(al),Math.sin(al)),n=X.clone().cross(u);return brett(id,p,X,u,f,-o-d,d,opt,env,l,V(cx,cy,cz))};
  const oval=(a,b,e=2,n=96)=>Array.from({length:n},(_,i)=>{const t=i/n*2*Math.PI,c=Math.cos(t),s=Math.sin(t);return[a*Math.sign(c)*Math.abs(c)**(2/e),b*Math.sign(s)*Math.abs(s)**(2/e)]});
  tafel(126,[-.349,.111,.085,.95],oval(.117,.082,7),[1,0],.014);
  const grund=[-.081,.136,.112,.811];
  tafel(127,grund,[...Array.from({length:81},(_,i)=>{const t=1.949+i/80*(2*Math.PI+1.193-1.949);return[.122*Math.cos(t),.113*Math.sin(t)]}),...weich([[.043,.098],[.03,.088],[0,.084],[-.03,.088],[-.043,.098]],16)],[0,1],.016);
  {const g=lage(...grund);mesh(g,128,rohr([[-.05,.098,-.008],[-.05,.112,-.008],[-.043,.118,-.008],[0,.121,-.008],[.043,.118,-.008],[.05,.112,-.008],[.05,.098,-.008]].map(p=>[V(...p).multiplyScalar(S),.003*S]),60,20))}
  tafel(129,[.183,.108,.081,.802],new T.SplineCurve([[.105,0],[.08,.045],[.02,.064],[-.045,.05],[-.072,.027],[-.095,.026],[-.118,.02],[-.124,0],[-.118,-.02],[-.095,-.026],[-.072,-.027],[-.045,-.05],[.02,-.064],[.08,-.045],[.105,0]].map(p=>new T.Vector2(...p))).getPoints(96).slice(0,-1).map(p=>[p.x,p.y]),[1,0],.014);
  const kork=bild(512,512,x=>{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<900;i++){x.beginPath();x.arc(r()*512,r()*512,1+r()*3.2,0,7);x.fill()}});kork.wrapS=kork.wrapT=T.RepeatWrapping;
  const st=[.393,.121,.086,1.1];tafel(130,st,oval(.08,.094),[1,0],.012);tafel(131,st,oval(.078,.091),[1,0],.008,.0125,{map:kork});tafel(132,st,oval(.077,.090),[1,0],.008,.021,{map:kork});tafel(133,st,oval(.08,.093),[1,0],.010,.0295);
  // Gefäß: prof [[r,y],..] außen von unten nach oben, tu Ausguss [Winkel, Länge, Breite], henkel Winkel
  const topf=(n,x,z,prof,{tu,henkel,map,d=.004}={})=>{prof=prof.map(([r,y])=>[r,y*.79]);const g=new T.Group(),h=prof[prof.length-1][1],L=linear(weich(prof,32)),e=(a,t,i)=>{const [r,y]=L(t),b=tu?buckel(a,tu[0],tu[2])*t**6:0,k=r-i+(tu?b*tu[1]:0);return[Math.cos(a)*k,y+b*.006,-Math.sin(a)*k]};
    mesh(g,n,flaeche((a,t)=>e(a,t,0),32),map?{map}:{});mesh(g,n+1,flaeche((a,t)=>e(a,.12+.88*t,d),32));mesh(g,n+2,flaeche((a,t)=>{const p=e(a,1,0),q=e(a,1,d);return p.map((v,i)=>v+(q[i]-v)*t)},2));
    mesh(g,n,flaeche((a,t)=>{const p=e(a,0,0);return[p[0]*t,p[1],p[2]*t]},2));mesh(g,n+1,flaeche((a,t)=>{const p=e(a,.12,d);return[p[0]*t,p[1],p[2]*t]},2));
    if(henkel!==undefined){const c=Math.cos(henkel),s=-Math.sin(henkel),r=y=>L(Math.max(0,Math.min(1,y/h)))[0],q=[[r(h*.82)-.003,h*.82],[r(h*.8)+.014,h*.85],[r(h*.6)+.024,h*.68],[r(h*.45)+.016,h*.42],[r(h*.28)-.003,h*.26]];mesh(g,n+3,rohr(q.map(([a,y])=>[V(a*c,y,a*s).multiplyScalar(S),.0045*S]),40,24))}
    g.position.set(x*S,H*S,z*S);env.add(g)};
  const punkte=bild(1536,512,x=>{for(let j=0;j<5;j++)for(let i=0;i<13;i++){x.beginPath();x.ellipse((i+.5+(j%2)*.5)*118.15%1536,60+j*98,34,34,0,0,7);x.fill()}});
  const bluete=bild(1536,512,x=>{x.lineWidth=11;for(let i=0;i<4;i++){const m=192+i*384;for(let k=0;k<6;k++){const a=k*Math.PI/3;x.beginPath();x.ellipse(m+62*Math.cos(a),270+62*Math.sin(a),40,26,a,0,7);x.stroke()}x.beginPath();x.arc(m,270,17,0,7);x.fill();
    for(const s of[-150,150]){x.beginPath();x.moveTo(m+s,60);x.lineTo(m+s,470);x.stroke()}}});
  const PI=Math.PI;
  topf(140,-.391,.088,[[.037,0],[.039,.03],[.041,.06],[.042,.098]],{map:punkte,henkel:.6});
  topf(144,-.243,.088,[[.037,0],[.039,.03],[.041,.06],[.042,.092]],{map:bluete,henkel:.6});
  topf(148,-.087,.088,[[.038,0],[.046,.02],[.049,.045],[.045,.072],[.043,.088],[.046,.1]],{henkel:1.2});
  topf(152,.092,.086,[[.034,0],[.047,.02],[.052,.045],[.046,.072],[.040,.088],[.043,.1],[.049,.108]],{tu:[PI*1.1,.014,.4],henkel:.3});
  topf(156,.245,.088,[[.036,0],[.042,.02],[.044,.045],[.042,.07],[.041,.09],[.042,.105]],{tu:[PI*1.15,.026,.42],henkel:.3});
  topf(160,.408,.088,[[.036,0],[.045,.02],[.049,.042],[.045,.068],[.041,.088],[.042,.098],[.044,.102]],{tu:[PI*1.12,.008,.4],henkel:.35});
  // vier Salzstreuer aus Glas
  [.364,.397,.430,.463].forEach((x,i)=>{const g=new T.Group();mesh(g,170+i*2,dreh([[0,0],[.013,0],[.0145,.004],[.0135,.014],[.0095,.024],[.0125,.034]]),{glass:1});mesh(g,171+i*2,dreh([[.0125,.034],[.0138,.034],[.0138,.038],[.012,.0405],[0,.0415]]));g.position.set(x*S,.205*S,.034*S);env.add(g)});
  // Schaukelpferdchen aus Porzellan an Bändern
  const pferd=new T.SplineCurve([[-.026,-.016],[-.014,-.023],[.004,-.025],[.018,-.021],[.029,-.011],[.027,-.009],[.017,-.014],[.014,-.004],[.016,.003],[.021,.009],[.0285,.008],[.0295,.012],[.022,.020],[.019,.025],[.015,.021],[.008,.013],[.002,.007],[-.008,.006],[-.014,.008],[-.021,.007],[-.026,.001],[-.021,.001],[-.017,-.002],[-.0185,-.014],[-.026,-.016]].map(p=>new T.Vector2(...p))).getPoints(140).slice(0,-1).map(p=>[p.x,p.y]);
  const bauch=[[-.011,-.015],[-.009,-.006],[.007,-.006],[.009,-.015],[.0,-.018]];
  [[-.315,.416,1],[.010,.392,-1],[.314,.407,-1]].forEach(([x,y,s],i)=>{const sp=p=>p.map(([a,b])=>[s*a,b]);brett(180+i*2,sp(pferd),X,Y,[1,0],-.0045,.009,{},env,[sp(weich([...bauch,bauch[0]],30).slice(0,-1))],V(x,y,.160));
    mesh(env,181+i*2,rohr([[x,y+.006,.160],[x,(y+.49)/2,.160],[x,.492,.1475]].map(p=>[V(...p).multiplyScalar(S),.0013*S]),12,12))});
  root.add(obj,env);root.updateMatrixWorld(true);
  return{titel:'Tellerregal',schluessel:'tellerregal-v1',datei:'tellerregal',groesse:9.4,objekt:root,umgebung:env,umgebungSichtbar:()=>true,root,axes:[[V(0,6.55,.07*S),V(0,7.0,.07*S)],[V(0,-1.15,.07*S),V(0,-.7,.07*S)]]};
}});
