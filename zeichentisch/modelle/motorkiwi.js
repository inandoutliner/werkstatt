// Motor-Kiwi, frei erfunden: Kühlrippen als Gefieder, Federbeine, Schraubenschlüssel als Zehen, Verwandter des Schrott-Motorrads.
// Schnabel bei -x, Boden y=0, linke Seite +z. Absichtlich nicht spiegelgleich: Schritt, gedrehter Kopf, schiefe Rippen, links und rechts andere Teile.
(self.MODELLE??=[]).push({id:'motorkiwi',name:'Motor-Kiwi',beschreibung:'Zeichnung eines Kiwis aus Motorteilen, drehbar',start:'Schnabelseite',format:'quer',
  blatt:(w,h)=>w<h?1.12*h/w:w>h?.88:1.12,
  ansichten:{'Schnabelseite':[-24,12,17.5],'Von schräg oben':[-34,34,18],'Seite':[0,0,16.5],'Andere Seite':[205,16,17.5],'Von vorne':[-70,8,19.5],'Schwanzseite':[42,18,19],'Von hinten':[125,22,20]},
  bauBlick:[-28,20],
  anleitung:[['Rippenkörper',1,[['1-5']]],['Hals-Dämpfer',1,[['8-10',-1.2,.7,0]]],['Kopfmutter',1,[[12,-2.4,1.5,0]]],['Kugelauge',1,[['13-15',-2.6,2.1,2.4]]],['Schraubenauge',1,[['16 19',-2.0,2.4,-2.6]]],['Schnabel',1,[['17 18',-3.9,.7,0]]],
    ['Federbein',2,[['30-34',.3,-.5,2],['45-49',.1,-.5,-2]]],['Zahnrad, Pleuel',2,[['35-37',.8,-1.6,2.6],['50-52',.5,-1.6,-2.6]]],['Schlüsselfuß',2,[['38-42',.3,-3,2.6],['53-57',0,-3,-2.6]]],
    ['Zündkerze',1,[['62-65',-.9,.9,2.6]]],['Flügelmutter',1,[['70-72',-.2,2.2,-2.4]]],['Auspuff',2,[['78-80',2.2,-1.1,.6],['81 82',2.6,-.2,-1.6]]]],
  bau(T){
  const root=new T.Group(),obj=new T.Group(),env=new T.Group(),K=KIWITEILE(T,obj),{V,PI,add,rohr,stab,kugel,dreh,ring,platte,feder,vierkant,zahnrad,kurve,boden}=K;
  const C=V(.55,3.6,0),d=V(-.94,.34,0).normalize(),n=V(d.y,-d.x,0),Z=V(0,0,1),p=(s,q=0,z=0)=>C.clone().addScaledVector(d,s).addScaledVector(n,q).setZ(z);
  // Kühlrippen: 13 Scheiben, deren Größe dem Umriss des Kiwis folgt, jede etwas anders verbogen
  const r=kurve([[-2.2,.75],[-1.7,1.32],[-1,1.72],[-.2,1.84],[.6,1.66],[1.3,1.28],[1.9,.9],[2.3,.68]]),
    B=[[.02,.05,.03],[-.05,-.04,-.02],[.06,.03,.0],[-.02,-.06,.04],[.05,.05,-.05],[-.04,.02,.05],[.03,-.05,.0],[.06,.04,-.04],[-.05,-.03,.03],[.02,.06,.0],[-.04,-.05,-.03],[.05,.02,.04],[0,-.03,0]],N=B.length;
  dreh(1,[[0,-2.25],[.55,-2.25],[1.0,-1.6],[1.38,-.8],[1.45,-.1],[1.3,.6],[.95,1.3],[.5,2.2],[0,2.2]],C,d);
  B.forEach(([a,b,q],i)=>{const s=-2.15+i*4.3/(N-1),R=r(s)[0]*(1+q),h=.075,dd=d.clone().addScaledVector(n,a).add(V(0,0,b)).normalize();
    // zwei Rippen sind ausgebrochen, eine oben links, eine rechts
    if(i===4||i===7){const w0=i===4?.42:-1.35,w=i===4?.2:.27,f=new T.Shape();f.absarc(0,0,R,w0+w,w0-w+2*PI,false);const e=k=>[Math.cos(w0+k*w)*R,Math.sin(w0+k*w)*R];for(const [k,t] of[[-.6,.86],[-.1,.9],[.35,.8],[.7,.9]])f.lineTo(e(k)[0]*t,e(k)[1]*t);
      const x=n.clone().addScaledVector(dd,-n.dot(dd)).normalize();platte(2+i%2,f,.15,p(s),x,dd.clone().cross(x))}
    else dreh(2+i%2,[[0,-h],[R-.03,-h],[R,-h+.03],[R,h-.03],[R-.03,h],[0,h]],p(s),dd,96)});
  // Zuganker quer durch alle Rippen, Muttern hinten
  dreh(4,[[0,0],[.42,0],[.42,.12],[0,.12]],p(-2.42),d);stab(5,p(-2.72),p(-2.4),.24,.24,6);kugel(5,p(-2.74),.12);
  // Hals: Stoßdämpfer. Der Kopf ist zur linken Seite gedreht und leicht geneigt
  const HK=V(-3.2,5.12,.12),KM=new T.Matrix4().makeTranslation(HK.x,HK.y,HK.z).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(.13,.26,.04,'YXZ'))).multiply(new T.Matrix4().makeTranslation(-HK.x,-HK.y,-HK.z));
  const h0=p(2.2),h1=HK.clone().add(V(.45,-.2,0)).applyMatrix4(KM),l=t=>h0.clone().lerp(h1,t);
  stab(8,h0,h1,.2);feder(9,l(.0),l(.98),.42,.075,5);stab(10,l(-.1),l(.04),.5);const vorKopf=obj.children.length;
  // Kopf: große Sechskantmutter, das Auge eine Kugellagerkugel
  {const s=new T.Shape();for(let i=0;i<6;i++){const a=(i+.5)*PI/3+.12;i?s.lineTo(Math.cos(a)*.86,Math.sin(a)*.86):s.moveTo(Math.cos(a)*.86,Math.sin(a)*.86)}const o=new T.Path();o.absarc(0,0,.46,0,2*PI,true);s.holes.push(o);platte(12,s,.95,HK,V(1,0,0),V(0,1,0));
    // links eine Kugellagerkugel, rechts eine Schlitzschraube
    const L=HK.clone();ring(13,L.clone().setZ(L.z+.46),Z,.47,.05);kugel(14,L.clone().setZ(L.z+.3),.33);dreh(15,[[0,0],[.12,0],[.12,.03],[0,.03]],L.clone().add(V(-.03,.02,.615)),Z);
    const S=V(0,0,-1),sk=L.clone().setZ(L.z-.4);dreh(16,[[0,0],[.6,0],[.6,.12],[.52,.17],[0,.17]],sk,S,6);
    for(const h of[1,-1]){const f=new T.Shape();f.absarc(0,0,.4,.17,PI-.17,false);platte(19,f,.16,sk.clone().setZ(sk.z-.24),V(h*.86,h*.5,0),V(-h*.5,h*.86,0))}}
  // Schnabel: verdrehter Vierkant wie der Lenker des Motorrads, zur Spitze ausgeschmiedet
  const S=[[V(-3.75,4.98,.12),.34],[V(-4.4,4.7,.1),.29],[V(-5.15,4.14,.04),.23],[V(-5.85,3.3,-.06),.17],[V(-6.35,2.35,-.2),.05]];
  vierkant(18,S,2.1);stab(17,V(-3.68,5.02,.12),V(-3.98,4.9,.12),.4,.4,6);
  for(const m of obj.children.slice(vorKopf))m.geometry.applyMatrix4(KM);
  // Beine: Federbein, Zahnrad als Gelenk, Pleuel, Schraubenschlüssel als Zehen
  // im Schritt: rechts (-z) vorne, links hinten
  let id=30;for(const s of[1,-1]){const li=s>0,a=V(li?.45:.25,li?3.3:3.38,s*1.72),kn=li?V(1.72,1.55,1.74):V(1.08,1.62,-1.7),f=li?V(.98,.3,1.8):V(-.12,.3,-1.62),dr=li?.1:-.06,q=t=>a.clone().lerp(kn,t);
    stab(id,V(a.x,a.y,s*.8),V(a.x,a.y,s*2.05),.17);dreh(id+1,[[0,-.2],[.36,-.2],[.36,.2],[0,.2]],a,Z);
    stab(id+2,q(0),q(.95),.17);feder(id+3,q(.2),q(.8),li?.36:.34,li?.085:.07,li?6:8);stab(id+4,q(.13),q(.2),.45);stab(id+4,q(.8),q(.86),.42);
    platte(id+5,li?zahnrad(.5,12):zahnrad(.6,17,0,.12),li?.26:.18,kn,V(1,0,0),V(0,1,0));stab(id+6,kn.clone().setZ(kn.z-.24),kn.clone().setZ(kn.z+.24),.17,.17,6);
    // Pleuel: Doppel-T, unten Auge
    const v=f.clone().sub(kn).normalize(),w=V(-v.y,v.x,0),L=f.distanceTo(kn),sh=new T.Shape([[-.2,.3],[.2,.3],[.13,L-.1],[-.13,L-.1]].map(e=>new T.Vector2(...e)));platte(id+7,sh,.2,kn.clone(),w,v);
    stab(id+8,f.clone().setY(.05),f.clone().setY(.5),.3,.3,6);
    // Zehen: [Winkel, Länge, halbe Schaftbreite, Kopf, Art], jeder Schlüssel eine andere Größe, rechts ist einer ein Ringschlüssel
    for(const [j,[g,Lz,b,M,ringk]] of(li?[[-.56,1.45,.11,.27],[.02,2.0,.14,.34],[.5,1.68,.13,.29]]:[[-.46,1.75,.13,.31],[.08,1.85,.12,.33,1],[.6,1.4,.11,.26]]).entries()){const m=new T.Shape(),cx=Lz-M*.8,a=Math.asin(b*.85/M);
      m.moveTo(.1,-b);m.lineTo(cx-M*Math.cos(a),-b*.85);
      if(ringk){m.absarc(cx,0,M,PI+a,3*PI-a,false);const o=new T.Path();for(let k=0;k<6;k++){const w=-k*PI/3;k?o.lineTo(cx+Math.cos(w)*M*.62,Math.sin(w)*M*.62):o.moveTo(cx+M*.62,0)}m.holes.push(o)}
      else{const h=M*.45;m.absarc(cx,0,M,PI+a,2*PI-.55,false);m.lineTo(cx,-h);m.lineTo(cx-M*.3,-h);m.lineTo(cx-M*.3,h);m.lineTo(cx,h);m.absarc(cx,0,M,.55,PI-a,false)}
      m.lineTo(.1,b);const dir=V(-Math.cos(g+dr),-.09,Math.sin(g+dr)).normalize(),y=V(0,1,0).cross(dir).normalize();platte(id+9+j,m,.13,f.clone().setY(.27),dir,y)}
    stab(id+12,f.clone().setY(.22),V(f.x+.72,.1,f.z),.12,.07);id+=15}
  // Stummelflügel: links eine Zündkerze, rechts eine Flügelmutter auf ihrem Bolzen
  {const o=V(-.75,4.1,1.25),z=V(.35,-.25,1).normalize(),q=t=>o.clone().addScaledVector(z,t);
    stab(62,q(0),q(.5),.2);stab(63,q(.42),q(.62),.34,.34,6);dreh(64,[[0,0],[.24,0],[.24,.1],[.2,.12],[.21,.2],[.17,.22],[.18,.3],[.14,.32],[.13,.55],[0,.55]],q(.62),z);stab(65,q(1.17),q(1.34),.07);ring(65,q(1.3),z,.06,.035)}
  {const o=V(-.5,4.25,-1.2),z=V(.1,.12,-1).normalize(),q=t=>o.clone().addScaledVector(z,t),x=V(.8,-.6,0).addScaledVector(z,-z.dot(V(.8,-.6,0))).normalize();
    stab(70,q(0),q(1.12),.12);dreh(71,[[0,0],[.32,0],[.22,.34],[0,.34]],q(.6),z);
    for(const h of[1,-1]){const f=new T.Shape();f.moveTo(.1,.02);f.quadraticCurveTo(.45,.0,.72,.34);f.absarc(.6,.5,.2,-.9,PI*.85,false);f.quadraticCurveTo(.32,.36,.1,.32);const xx=x.clone().multiplyScalar(h),b=platte(72,f,.1,q(.6),xx,z)}}
  // Schwanz: der Auspuff läuft unter dem Bauch nach links hinten, frei am Körper vorbei, und steigt als Trichter auf. Daneben ein kürzeres dünnes Rohr
  {const W=[[V(-1.15,3.1,.1),.17],[V(-1.1,2.15,.15),.17],[V(-.4,1.6,.2),.17],[V(1.1,1.5,.4),.17],[V(2.3,1.55,.6),.18],[V(3.2,1.9,.66),.2],[V(3.85,2.6,.6),.24]],c=new T.CatmullRomCurve3(W.map(q=>q[0]),false,'centripetal');add(obj,78,rohr(W,110,36));
    const e=W.at(-1)[0],g=c.getTangent(1);dreh(79,[[.2,-.05],[.27,-.05],[.3,.1],[.38,.5],[.52,.9],[.66,1.12],[.61,1.12],[.47,.88],[.3,.5],[.2,.1],[.2,-.05]],e,g);ring(80,e,g,.29,.045);
    const X=[[V(1.0,1.75,-.25),.11],[V(2.2,1.72,-.2),.11],[V(3.1,1.78,-.1),.11],[V(3.75,2.0,-.15),.12]];add(obj,81,rohr(X,70,28));const y=new T.CatmullRomCurve3(X.map(q=>q[0]),false,'centripetal').getTangent(1);dreh(82,[[.08,-.02],[.16,-.02],[.16,.3],[.12,.3],[.08,.05],[.08,-.02]],X.at(-1)[0],y)}
  boden(env,-.7,5.2,2.7);
  root.add(obj,env);root.updateMatrixWorld(true);
  return{titel:'Motor-Kiwi',datei:'motor-kiwi',groesse:10.4,objekt:obj,umgebung:env,umgebungSichtbar:c=>c.position.y>.3,root,axes:[[p(-3.1),p(2.9)],[V(1.72,1.55,.9),V(1.72,1.55,2.6)]]};
}});
