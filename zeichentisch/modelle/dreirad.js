// Schrott-Dreirad. Kameras und Maße aus fünf Fotos zurückgerechnet, Hinterradradius = 1 Einheit.
// y oben, Boden bei y=0, Fahrtrichtung +z, +x ist links vom Fahrer. Der Lenker ist eingeschlagen und kippt mit dem Vorderrad.
(self.MODELLE??=[]).push({id:'dreirad',name:'Schrott-Dreirad',beschreibung:'Zeichnung des Dreirads aus Schrottteilen, drehbar',start:'Von vorne links',format:'quer',
  blatt:(w,h)=>w<h?h/w*.95:w>h?.86:1.02,
  ansichten:{'Von vorne links':[52,24,13.3],'Von der Seite':[88,12,11.8],'Andere Seite':[-90,14,12.4],'Von vorne':[-8,20,15.3],'Von hinten':[184,30,16.0],'Von hinten rechts':[-132,30,15.5],'Von oben':[90,88,11.8],'Isometrie':[45,35,14.5]},
  anleitung:[['Vorderrad',1,[['9-12 29-32',0,-.6,5]]],['Hinterrad',2,[['1-3',2,0,0],['5-7',-2,0,0]]],['Rahmen mit Achse',1,[['13-23']]],['Fußstange',1,[['24-26',0,-1.9,1.6]]],['Gabel',1,[['27 28 33-36',0,.4,2.6,{p:[[0,3.4,4.6]]}]]],
    ['Lenkstange',2,[['37 39',2.2,3,1],['38 40',-1.6,3.2,1]]],['Schraubenschlüssel',3,[['41-43',3.6,-1.2,3]]],['Lampe',1,[['44-51',.6,3.6,3.6]]],['Tröte',2,[['52-55 66',3.6,2,3.4],['56-59 67',-2.6,2.6,4.6]]],['Sattel',1,[['60-65',0,2.4,-1]]]],
  bau(T){
  const {V,lerp,add,kurve,loft,umriss,abstand,blech}=HILFE(T),PI=Math.PI,root=new T.Group(),obj=new T.Group(),env=new T.Group();
  const v=p=>p.isVector3?p:V(...p),dreh=(a,n=48)=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),n);
  // Drehkörper oder Zylinder, dessen y-Achse von a in Richtung b zeigt
  const along=(g,a,b)=>{const d=v(b).clone().sub(v(a)).normalize();g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d));const p=v(a);g.translate(p.x,p.y,p.z);return g};
  const stab=(id,a,b,r,o,r2=r)=>{const l=v(a).distanceTo(v(b));return add(obj,id,along(dreh([[0,0],[r,0],[r2,l],[0,l]],24),a,b),o)};
  const kugel=(id,p,r)=>{const g=new T.SphereGeometry(r,48,32);g.translate(...v(p).toArray());return add(obj,id,g)};
  // Vierkant von a nach b: w quer, h in Richtung hoch
  const balken=(id,a,b,w,h,hoch=V(0,1,0))=>{a=v(a);b=v(b);const z=b.clone().sub(a),l=z.length();z.normalize();const x=hoch.clone().cross(z).normalize(),y=z.clone().cross(x),g=new T.BoxGeometry(w,h,l);
    g.translate(0,0,l/2);g.applyMatrix4(new T.Matrix4().makeBasis(x,y,z).setPosition(a));return add(obj,id,g)};
  const bild=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle=x.strokeStyle='#000';f(x);const t=new T.CanvasTexture(c);t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
  // Betonstahl: gewundene Rippen als Zeichnung auf einem runden Stab
  const rippen=bild(64,64,x=>{x.lineWidth=15;for(const k of[-64,0,64]){x.beginPath();x.moveTo(-8,k-8);x.lineTo(72,k+72);x.stroke()}},1);
  const stahl=(id,pts,r,takt=.17)=>{const c=pts.length>2?new T.CatmullRomCurve3(pts.map(v),false,'centripetal'):new T.LineCurve3(...pts.map(v)),l=c.getLength(),n=pts.length>2?160:40,g=new T.TubeGeometry(c,n,r,20,false),u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*Math.round(l/takt));add(obj,id,g,{map:rippen});
    for(const t of[0,1]){const p=c.getPoint(t),d=c.getTangent(t).multiplyScalar(t?1:-1);add(obj,id,along(dreh([[r,0],[0,.004]],20),p,p.clone().add(d)))}return c};
  const rund=(id,pts,r)=>{const c=new T.CatmullRomCurve3(pts.map(v),false,'centripetal');add(obj,id,new T.TubeGeometry(c,80,r,20,false));return c};
  // Platte aus einem Umriss in der Ebene x,y, Dicke d in Richtung z
  const platte=(id,form,d,x,y,z,p)=>{const g=new T.ExtrudeGeometry(form,{depth:d,bevelEnabled:false,curveSegments:32});g.translate(0,0,-d/2);g.applyMatrix4(new T.Matrix4().makeBasis(x,y,z).setPosition(v(p)));return add(obj,id,g)};

  // Kurven aus den Fotos
  const LENKL=[[.47,3.3,4.22],[.86,3.82,4.14],[1.2,4.11,4.04],[1.57,4.33,3.78],[2.2,4.51,3.05],[2.65,4.28,2.06],[2.66,3.69,1.12],[2.34,3.05,.67]],
    LENKR=[[-.42,3.75,4.3],[-.29,4.24,4.45],[-.24,4.72,4.5],[-.34,5.61,4.25],[-.5,5.96,4.04],[-1.17,6.49,3.32],[-2.16,6.3,2.48],[-2.76,5.52,2.02]],
    BUEGELO=[[-.02,1.6,2.3],[-.24,1.72,1.92],[-.33,1.97,1.53],[-.21,2.28,1.07],[-.04,2.5,.67],[.03,2.56,.28],[.05,2.52,.03]],BUEGELU=[[0,1.52,2.3],[-.2,1.66,1.6],[-.11,1.99,.95],[-.02,2.23,.51],[.04,2.5,.03]];
  // --- Räder: Stahlring, Nabe, vier Propellerblätter. m Mitte, a Achse (zeigt nach +x), Winkel 0 = vorne, 90 = oben
  const rad=(id,m,a,R,w,nr,nl,winkel,bl)=>{
    m=v(m);a=a.clone().normalize();const d=.035,h=w/2,o=m.clone().addScaledVector(a,-h),q=m.clone().add(a);
    add(obj,id,along(dreh([[R-d,0],[R,0],[R,w],[R-d,w],[R-d,0]],128).toNonIndexed(),o,o.clone().add(a))).geometry.computeVertexNormals();
    const n=m.clone().addScaledVector(a,-nl/2);add(obj,id+1,along(dreh([[0,0],[nr,0],[nr,nl],[0,nl]],64),n,n.clone().add(a)));
    const u=a.clone().cross(V(0,1,0)).normalize(),y=u.clone().cross(a).normalize();
    winkel.forEach((g,k)=>{g*=PI/180;const r=u.clone().multiplyScalar(Math.cos(g)).addScaledVector(y,Math.sin(g)),t=a.clone().cross(r),K=bl.dreh*PI/180,q=t.clone().multiplyScalar(Math.cos(K)).addScaledVector(a,Math.sin(K)),s=new T.Shape(),L=R-d-.005;
      [...bl.form.map(([f,b])=>[lerp(nr*.96,L,f),b]),...bl.form.slice().reverse().map(([f,b])=>[lerp(nr*.96,L,f),-b])].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));
      platte(id+2,s,.05,r,q,r.clone().cross(q),m)})};
  const X=V(1,0,0),TR=2.393,blatt={dreh:18,form:[[0,.07],[.12,.08],[.45,.19],[.8,.17],[1,.13]]};
  // glatt schattierte Ringe brauchen keine gemittelten Kanten, darum toNonIndexed oben
  rad(1,[TR,1,0],X,1,.695,.27,.42,[32,135,-140,-50],blatt);rad(5,[-TR,1,0],X,1,.695,.27,.42,[38,136,-48,-148],blatt);
  const VA=V(1,-.563,-.271).normalize(),VM=V(.267,1.452,9.49);
  rad(9,VM,VA,1.471,.668,.36,.56,[100,9,-80,-170],{dreh:14,form:[[0,.09],[.1,.1],[.5,.19],[.62,.19],[1,.06]]});

  // --- Hinterachse mit Scheiben, Muttern und Fahrgestell
  balken(13,[-TR-.3,1,0],[TR+.3,1,0],.2,.2);
  for(const s of[1,-1]){const i=s>0?0:3,p=x=>[s*x,1,0];
    stab(14+i,p(1.62),p(1.7),.42);stab(15+i,p(TR+.21),p(TR+.27),.2);
    const g=new T.BoxGeometry(.14,.28,.28);g.rotateX(.4);g.translate(s*(TR+.33),1,0);add(obj,16+i,g)}
  const J=V(0,1.62,2.32),TP=V(.02,3.3,4.62);
  const JU=V(0,1.27,2.36);balken(20,[1.62,.92,.12],JU,.09,.17);balken(21,[-1.62,.92,.12],JU,.09,.17);balken(22,V(0,1.18,2.38),V(0,1.75,2.33),.13,.2,V(0,0,1));
  balken(22,J.clone().add(V(0,-.04,-.05)),TP,.11,.17);
  stab(23,[-.05,1.72,2.3],[.05,1.72,2.3],.17);
  // Fußstange
  stahl(24,[[-1.49,1.61,2.4],[1.49,1.58,2.38]],.05,.13);kugel(25,[1.49,1.58,2.38],.1);kugel(26,[-1.49,1.61,2.4],.1);

  // --- Gabel, Platten, Lenker
  const GL=stahl(27,[[.63,1.19,9.37],[.57,2.24,6.9],[.46,3.4,4.24]],.062),GR=stahl(28,[[-.17,1.72,9.6],[-.3,2.82,6.9],[-.42,3.86,4.36]],.062);
  // Achsbolzen, Augen und Muttern am Vorderrad
  const ax=t=>VM.clone().addScaledVector(VA,t);stab(12,ax(-.62),ax(.62),.13);
  for(const s of[1,-1]){const i=s>0?0:2;stab(29+i,ax(s*.43),ax(s*.55),.2);balken(30+i,ax(s*.55),ax(s*.76),.23,.23)}
  // Zwei Platten quer zur Gabel
  const gz=V(0,-.42,1).normalize(),gx=V(1,-.62,0);gx.addScaledVector(gz,-gx.dot(gz)).normalize();const gy=gz.clone().cross(gx),oval=(l,r)=>{const s=new T.Shape();s.absarc(l,0,r,-PI/2,PI/2);s.absarc(-l,0,r,PI/2,PI*1.5);return s};
  const auf=z=>{const f=c=>{let a=0,b=1;for(let i=0;i<40;i++){const m=(a+b)/2;c.getPoint(m).z>z?a=m:b=m}return c.getPoint(a)};return f(GL).add(f(GR)).multiplyScalar(.5)};
  const P2=auf(4.42),P1=auf(5.12);platte(33,oval(.5,.27),.07,gx,gy,gz,P2);platte(34,oval(.46,.27),.07,gx,gy,gz,P1);
  stab(35,P2,P1,.15);
  stab(36,P1.clone().addScaledVector(gy,.02),P1.clone().addScaledVector(gz,.2),.1);
  stahl(37,LENKL,.056);stahl(38,LENKR,.056);kugel(39,[2.34,3.05,.67],.17);kugel(40,[-2.73,5.53,2.03],.17);

  // --- Drei Schraubenschlüssel zwischen den Gabelstäben
  const schluessel=(id,a,b,maul)=>{a=v(a);b=v(b);const x=b.clone().sub(a),l=x.length();x.normalize();const n=V(0,1,.45);n.addScaledVector(x,-n.dot(x)).normalize();const y=n.clone().cross(x);
    const kopf=(cx,r,s,off)=>{const q=new T.Shape(),w=.075,g=.62;if(off){for(let i=0;i<=30;i++){const t=(s>0?0:PI)+g+i/30*(2*PI-2*g);i?q.lineTo(cx+r*Math.cos(t),r*Math.sin(t)):q.moveTo(cx+r*Math.cos(t),r*Math.sin(t))}
        q.lineTo(cx+s*r*.55,-s*w);q.lineTo(cx-s*.02,-s*w);q.lineTo(cx-s*.02,s*w);q.lineTo(cx+s*r*.55,s*w)}
      else{q.absarc(cx,0,r,0,2*PI);const h=new T.Path();h.absarc(cx,0,r*.5,0,2*PI,true);q.holes.push(h)}
      platte(id,q,.06,x,y,n,a)};
    const s=new T.Shape();[[.09,-.05],[l-.09,-.045],[l-.09,.045],[.09,.05]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));platte(id,s,.045,x,y,n,a);kopf(0,.165,-1,maul[0]);kopf(l,.15,1,maul[1])};
  const hoch=p=>[p[0],p[1]+.08,p[2]];
  schluessel(41,[.59,1.93,7.68],[-.24,2.68,7.42],[1,1]);schluessel(42,hoch([.54,2.54,6.21]),hoch([-.24,2.7,7.12]),[1,1]);schluessel(43,hoch([.5,2.62,6.0]),hoch([-.33,3.4,5.58]),[1,0]);

  // --- Lampe: Rohrstück mit Gitter, dahinter halb offener Kegel mit Kugeln
  const LV=V(.627,4.145,5.547),LT=V(.12,3.9,4.12),ld=LT.clone().sub(LV).normalize(),lp=t=>LV.clone().addScaledVector(ld,t),LL=LV.distanceTo(LT);
  add(obj,44,along(dreh([[.4,.0],[.435,0],[.435,.5],[.4,.5],[.4,0]],96).toNonIndexed(),LV,LT)).geometry.computeVertexNormals();
  add(obj,45,along(dreh([[.36,.36],[.385,.5],[.37,.62],[.2,LL],[0,LL]],96),LV,LT));
  const gitter=bild(512,512,x=>{x.lineWidth=13;for(let i=-9;i<20;i++)for(const s of[1,-1]){const k=i*46+20;x.beginPath();if(s>0){x.moveTo(k,0);x.lineTo(k,512)}else{x.moveTo(0,k);x.lineTo(512,k)}x.stroke()}});
  const gi=new T.CircleGeometry(.4,64);gi.rotateX(-PI/2);add(obj,46,along(gi,lp(.05),LV.clone().addScaledVector(ld,-5)),{map:gitter});
  kugel(47,LT,.17);kugel(48,[.55,4.42,4.9],.15);kugel(49,[.4,4.27,4.6],.125);kugel(50,[.26,4.12,4.32],.072);
  // Halter der Lampe
  balken(51,P2.clone().addScaledVector(gz,.35),lp(.95).add(V(0,-.2,0)),.09,.3,gz);

  // --- Zwei Tröten mit Ventilrohr
  const horn=(id,m,ende,r,ka,kb)=>{m=v(m);ende=v(ende);const l=m.distanceTo(ende),y=t=>t*l,pr=[[.028,0],[.03,.18],[.045,.2],[.05,.42],[.062,.6],[.082,.75],[.115,.86],[.17,.93],[.26,.975],[r-.01,1]],k=kurve(pr.map(p=>[p[1],p[0]]));
    const q=[[0,0]];for(let i=0;i<=60;i++)q.push([k(i/60)[0],y(i/60)]);q.push([r,y(1)+.012],[r-.03,y(1)]);for(let i=59;i>=55;i--)q.push([k(i/60)[0]-.02,y(i/60)]);
    const s=[];for(let i=55;i>=44;i--)s.push([Math.max(.02,k(i/60)[0]-.02),y(i/60)]);s.push([0,y(.73)]);add(obj,id>52?67:66,along(dreh(s,72),ende,m)); // Schlund
    add(obj,id,along(dreh(q,72),ende,m),{can:1});
    ka=v(ka);kb=v(kb);stab(id+1,kb,ka,.036,{can:1});kugel(id+2,ka,.068);
    for(const [s,t] of[[.12,.62],[.68,.38]]){const p=ka.clone().lerp(kb,s),e=ende.clone().lerp(m,t);stab(id+3,p,e,.022,{can:1})}};
  horn(52,[1.783,3.441,7.67],[.5,3.5,4.4],.354,[.98,3.19,6.32],[.57,3.2,5.1]);
  horn(56,[.243,4.316,7.891],[-.22,3.95,4.45],.37,[0,3.76,6.64],[-.3,3.72,5.4]);

  // --- Bügel und Sattel
  rund(60,BUEGELO,.052);rund(61,BUEGELU,.045);
  const SX=.07,hoehe=(x,z)=>{const u=x-SX,a=u*u/1.1,b=Math.max(0,-z-1.05)/.85,h=Math.exp(-(u*u/.05+(z+.28)**2/.07));return 2.7+.2*a+.26*b*b+.2*h-.18*Math.max(0,z+1.1)};
  const halb=[[0,-.17],[.13,-.23],[.32,-.39],[.55,-.41],[.8,-.36],[.96,-.4],[1.05,-.57],[1.04,-.86],[.95,-1.2],[.78,-1.52],[.55,-1.75],[.3,-1.86],[0,-1.89]];
  const U=umriss([...halb,...halb.slice(1,-1).reverse().map(([x,z])=>[-x,z])].map(([x,z])=>[x+SX,z]),240),innen=abstand(U);
  // Schrift: Durchbrüche NICHOLSONS am Rand, NEWARK und ENGLAND in der Mitte
  const schrift=bild(1024,1024,x=>{const M=1024/2.4,c=(a,b)=>[(a+1.2)*M,(b+1.2)*M]; // b zeigt nach hinten
    x.textAlign='center';x.textBaseline='middle';
    // w: 0 = rechts vom Fahrer, 90 = hinten, 180 = links; Oberkante der Buchstaben nach außen
    const bogen=(t,cx,cy,rx,ry,w0,w1,gr,fett)=>[...t].forEach((z,i)=>{const w=lerp(w0,w1,(i+.5)/t.length)*PI/180,px=cx+rx*Math.cos(w),py=cy+ry*Math.sin(w),nx=Math.cos(w)/rx,ny=Math.sin(w)/ry;x.save();x.translate(...c(px,py));x.rotate(Math.atan2(ny,nx)+PI/2);x.font=`${fett} ${gr*M}px Arial,sans-serif`;x.fillText(z,0,0);x.restore()});
    bogen('NICHOLSONS',0,-.1,.81,.61,-12,192,.28,700);bogen('NEWARK',0,-.42,.62,.66,48,132,.17,700);bogen('ENGLAND',0,-.68,.34,.34,-5,185,.13,700);
    x.lineWidth=7;const [a,b]=c(0,0);x.strokeRect(a-14,b-14,28,28)});
  // Untergrund der Schrift: x quer, Mitte bei z=-1.07
  const sitz=blech({pos:(x,z)=>V(x,hoehe(x,z),z),F:innen,u:[-1.15,1.3],v:[-2,-.15],nu:110,nv:90,d:.05});{const p=sitz.attributes.position,u=sitz.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(SX-p.getX(i)+1.2)/2.4,1-(-p.getZ(i)-1.07+1.2)/2.4)}
  add(obj,62,sitz,{map:schrift});
  add(obj,63,new T.TubeGeometry(new T.CatmullRomCurve3(U.slice(0,-1).map(([x,z])=>V(x,hoehe(x,z)+.01,z)),true),240,.042,14,true));
  balken(64,[.05,2.52,.12],[.07,2.6,-.75],.16,.05);kugel(65,[.33,2.76,-1.42],.05);kugel(65,[-.2,2.76,-1.42],.05);

  const g=new T.CylinderGeometry(1,1,.12,128);g.scale(4,1,6.9);g.translate(.1,-.06,4.6);add(env,100,g);
  root.add(obj,env);root.updateMatrixWorld(true);
  return{titel:'Schrott-Dreirad',datei:'dreirad',groesse:17.6,objekt:obj,umgebung:env,umgebungSichtbar:c=>c.position.y>.3,root,axes:[[V(-3.6,1,0),V(3.6,1,0)],[ax(-1.6),ax(1.6)]]};
}});
