// Motorrad aus Schrottteilen. Maße aus sechs Fotos zurückgerechnet, Radstand etwa 8,2 Einheiten.
// Fahrtrichtung -x, y oben (Boden bei y=0), linke Seite bei +z.
(self.MODELLE??=[]).push({id:'motorrad',name:'Schrott-Motorrad',beschreibung:'Zeichnung des Motorrads aus Schrottteilen, drehbar',start:'Von vorne links',format:'quer',
  blatt:(w,h)=>w<h?h/w:1,
  ansichten:{'Von vorne links':[-34,18,14.2],'Von links':[2,6,12.4],'Von hinten links':[52,24,15.2],'Von rechts vorne':[208,26,14.2],'Von hinten':[96,16,15.5],'Von vorne':[-90,10,15.5],'Seite':[0,0,12.1],'Von oben':[0,88,10.3],'Isometrie':[-45,35,14.7],'Von unten':[-35,-32,13.4]},
  anleitung:[['Vorderrad',1,[['1 2',-2.6,-1.4,0]]],['Hinterrad',1,[['3 4 59',3,-.4,0]]],['Gabel',1,[['5-17',-1.7,.5,0,{p:[[-2.1,3.2,0]]}]]],['Lenker',2,[['31',-.6,3,.7],['32',-.6,3,-.7]]],['Tank mit Lenkkopf',1,[['18-27',0,1.7,0]]],['Verbindungsrohr',1,[[30,.7,1.5,0]]],
    ['Sitz',1,[['65 66 70',.5,3.1,0]]],['Heckplatte',1,[['67-69',2.6,2.3,0]]],['Federbein',2,[['47 49',1,.7,1.9],['48 50',1,.7,-1.9]]],['Rahmen',1,[['33-46 57 58']]],['Motorattrappe',1,[['51-56 60-64',0,-2.3,0]]]],
  bau(T){
  const {V,lerp,add,rohr,loft}=HILFE(T),root=new T.Group(),obj=new T.Group(),env=new T.Group(),Y=V(0,1,0);
  const kante=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
  // Geometrie, die entlang y um den Ursprung liegt, an Punkt p in Richtung d stellen; vorn = Richtung der alten x-Achse
  const stell=(g,p,d,vorn)=>{const y=d.clone().normalize(),z=(vorn||V(0,0,1)).clone(),q=new T.Matrix4();
    if(Math.abs(y.dot(z))>.95)z.set(1,0,0);z.addScaledVector(y,-y.dot(z)).normalize();q.makeBasis(y.clone().cross(z),y,z).setPosition(p);g.applyMatrix4(q);return g};
  const stab=(id,a,b,r,r2=r,seg=40)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r,d.length(),seg);return add(obj,id,stell(seg<9?kante(g):g,a.clone().add(b).multiplyScalar(.5),d))};
  const ei=(id,p,x,y,z)=>{const g=new T.SphereGeometry(1,48,32);g.scale(x,y,z);g.translate(p.x,p.y,p.z);return add(obj,id,g)};
  const dreh=(id,prof,p,d)=>add(obj,id,stell(new T.LatheGeometry(prof.map(q=>new T.Vector2(q[0],q[1])),72),p,d));
  const platte=(form,t)=>{const g=new T.ExtrudeGeometry(form,{depth:t,bevelEnabled:false,curveSegments:24});g.translate(0,0,-t/2);return g};
  const form=p=>new T.Shape(p.map(q=>new T.Vector2(q[0],q[1])));
  // Schraubenfeder von a nach b
  const feder=(id,a,b,R,r,n)=>{const d=b.clone().sub(a),L=d.length(),y=d.normalize(),x=V(0,0,1).addScaledVector(y,-y.z).normalize(),z=x.clone().cross(y);
    class W extends T.Curve{getPoint(t){const w=t*n*2*Math.PI;return a.clone().addScaledVector(y,t*L).addScaledVector(x,Math.cos(w)*R).addScaledVector(z,Math.sin(w)*R)}}
    add(obj,id,new T.TubeGeometry(new W(),n*28,r,10,false));for(const t of[0,1]){const p=new W().getPoint(t);ei(id,p,r,r,r)}};
  // Rad: Kranzprofil [r,z], fünf Speichen ab Winkel w0
  const rad=(id,c,prof,ri,hw,w0,sb,st,nabe,nb)=>{const Z=V(0,0,1);dreh(id,[...prof,prof[0]],c,Z);
    dreh(id+1,[[0,-nb],[nabe*.9,-nb],[nabe,-nb+.04],[nabe,nb-.04],[nabe*.9,nb],[0,nb]],c,Z);
    for(let i=0;i<5;i++){const w=(w0+i*72)*Math.PI/180,R=[];
      for(let k=0;k<=10;k++){const t=k/10,q=lerp(nabe*.8,ri+.03,t),f=1+.55*Math.pow(Math.abs(2*t-1),3);
        R.push(Array.from({length:32},(_,j)=>{const a=j/32*2*Math.PI,p=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.55)*sb*f,s=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.55)*st;
          return V(c.x+Math.cos(w)*q-Math.sin(w)*p,c.y+Math.sin(w)*q+Math.cos(w)*p,c.z+s)}))}
      add(obj,id+1,loft(R,32))}};
  const m=-.03;
  // Vorderrad: flacher Laufkranz
  const vr=V(-4,.72,m),hr=V(4.23,1.21,.03);
  rad(1,vr,[[.84,-.3],[.95,-.3],[.98,-.27],[.98,.27],[.95,.3],[.84,.3],[.87,0]],.86,.3,11,.09,.09,.2,.33);
  // Hinterrad: runder Wulst
  rad(3,hr,Array.from({length:40},(_,i)=>{const a=i/40*2*Math.PI,c=Math.cos(a),s=Math.sin(a);return[1.15+(c>0?.19:.12)*Math.sign(c)*Math.pow(Math.abs(c),.8),.31*s]}),1.04,.3,20,.12,.12,.24,.36);
  // Gabel. u zeigt die Holme hinauf, n quer dazu nach hinten
  const u=V(.607,.795,0),n=V(.795,-.607,0),g=(s,q,z)=>V(-4,.72,z).addScaledVector(u,s).addScaledVector(n,q);
  for(const [s,i] of[[1,0],[-1,1]]){const z=m+s*.5;
    // Gabelblech: oben schmal, um die Achse rund
    const pts=[[-.16,1.32],[.18,1.32],[.27,1.0],[.27,.45]];for(let k=0;k<=20;k++){const a=.25-k/20*Math.PI*1.1;pts.push([Math.cos(a)*.29,Math.sin(a)*.3])}pts.push([-.3,.25],[-.29,.6]);
    const b=platte(form(pts),.09),q=new T.Matrix4().makeBasis(n,u,V(0,0,-1)).setPosition(-4,.72,z);b.applyMatrix4(q);if(q.determinant()<0)for(let k=0,a=b.attributes.position,t=b.attributes.normal;k<a.count;k+=3)for(const o of[a,t])for(const c of[0,1,2]){const v=o.array[k*3+c+3];o.array[k*3+c+3]=o.array[k*3+c+6];o.array[k*3+c+6]=v}
    add(obj,5+i,b);
    stab(7+i,V(-4,.72,z-s*.05),V(-4,.72,z+s*.1),.14,.14);stab(7+i,V(-4,.72,z+s*.09),V(-4,.72,z+s*.14),.08,.07);
    stab(9+i,g(1.2,0,z),g(3.0,0,z),.12);feder(11+i,g(1.28,0,z),g(2.93,0,z),.18,.038,12);
    // Mutter, darüber der Holm bis zur Klemme
    stab(13+i,g(2.93,0,z),g(3.3,0,z),.25,.25,6);dreh(13+i,[[0,0],[.21,0],[.15,.08],[0,.08]],g(3.3,0,z),u);
    stab(15+i,g(3.3,0,z),g(4.5,0,z),.105,.105);dreh(17,[[0,-.12],[.13,-.12],[.17,-.05],[.17,.05],[.13,.12],[0,.12]],g(4.45,0,z),u)}
  stab(8,V(-4,.72,m-.46),V(-4,.72,m+.46),.1);
  // Klemmsteg zwischen den Holmen
  {const f=new T.Shape();f.absarc(0,.5,.17,0,Math.PI,false);f.absarc(0,-.5,.17,Math.PI,2*Math.PI,false);const b=platte(f,.09);b.applyMatrix4(new T.Matrix4().makeBasis(n,V(0,0,-1),u).setPosition(g(4.45,0,m)));add(obj,17,b)}
  // Lenkkopf: Hülse, große Mutter, Kuppe
  stab(18,g(2.85,0,m),g(3.42,0,m),.25);stab(18,g(3.12,0,m-.45),g(3.12,0,m+.45),.13);
  stab(19,g(3.42,.02,m),g(3.7,.02,m),.4,.4,6);dreh(20,[[0,0],[.3,0],[.3,.07],[.27,.12],[.2,.2],[.1,.25],[0,.26]],g(3.7,.02,m),u);
  // Lasche vom Lenkkopf zum Tank mit Stift, darunter Halter und Muttern
  const quer=(id,s0,s1,q0,q1,h)=>{const b=new T.BoxGeometry(q1-q0,s1-s0,2*h);b.applyMatrix4(new T.Matrix4().makeBasis(n,u,V(0,0,-1).negate().multiplyScalar(-1)).setPosition(g((s0+s1)/2,(q0+q1)/2,m)));return add(obj,id,b)};
  quer(21,3.42,3.72,.2,.78,.27);stab(22,g(3.6,.62,m),g(3.95,.62,m),.1,.1,6);
  {const b=platte(form([[-1.58,3.2],[-1.46,2.9],[-1.42,2.6],[-1.45,2.34],[-1.25,2.2],[-1.12,2.6],[-1.15,3.08]]),.3);b.translate(0,0,m);add(obj,23,b)}
  stab(24,V(-1.5,2.4,m+.12),V(-1.16,2.44,m+.12),.14,.14,6);stab(25,V(-1.38,2.12,m-.05),V(-1.1,2.16,m-.05),.17,.17,6);
  // Tank: Querschnitte [oben x,y,halb  Mitte x,y,halb  unten x,y,halb]
  {const S=[[-1.17,3.09,.39,-1.3,2.82,.45,-1.14,1.98,.68],[-1.1,3.06,.385,-1.18,2.75,.46,-1.02,1.97,.67],[-.66,2.86,.36,-.72,2.5,.44,-.8,2.05,.6],[-.1,2.55,.31,-.14,2.3,.37,-.2,2.0,.46],[.32,2.29,.25,.3,2.12,.3,.28,1.94,.37],[.7,2.42,.31,.67,2.16,.34,.62,1.88,.36],[.93,2.31,.33,.88,2.08,.35,.82,1.85,.36]];
    const R=[];for(let i=0;i<S.length-1;i++)for(let k=0;k<8;k++){const a=S[i].map((v,j)=>lerp(v,S[i+1][j],k/8));R.push(a)}R.push(S.at(-1));
    const rg=R.map(a=>[V(a[0],a[1],m+a[2]),V(a[3],a[4],m+a[5]),V(a[6],a[7],m+a[8]),V(a[6],a[7],m-a[8]),V(a[3],a[4],m-a[5]),V(a[0],a[1],m-a[2])]);
    add(obj,26,kante(loft(rg,6)));
    // drei flache Stufen auf dem Tank
    const d=V(.876,-.482,0),o=V(.482,.876,0);[.92,.74,.56].forEach((l,i)=>{const b=new T.BoxGeometry(l,.035,.6);b.applyMatrix4(new T.Matrix4().makeBasis(d,o,V(0,0,1)).setPosition(V(-1.15,3.085,m).addScaledVector(d,l/2+.02).addScaledVector(o,.012+i*.035)));add(obj,27,b)})}
  // Rohr vom Tank unter dem Sitz durch zur Heckplatte
  stab(30,V(.8,2.1,m),V(4.98,3.31,.08),.1);
  // Lenker: verdrehter Vierkant
  const lenker=(id,P)=>{const c=new T.CatmullRomCurve3(P.map(p=>V(...p)),false,'centripetal'),N=260,L=c.getLength(),R=[],e=c.getTangent(0);let x=V(0,0,1).addScaledVector(e,-e.z).normalize();
    for(let i=0;i<=N;i++){const t=i/N,o=c.getPointAt(t),y=c.getTangentAt(t);x=x.addScaledVector(y,-x.dot(y)).normalize();const z=x.clone().cross(y),w=t*L/1.9*2*Math.PI*.75,q=.165*(t<.03?.75+t*8:t>.93?1-(t-.93)*2:1);
      R.push([0,1,2,3].map(k=>{const a=w+k*Math.PI/2+.78;return o.clone().addScaledVector(x,Math.cos(a)*q).addScaledVector(z,Math.sin(a)*q)}))}
    add(obj,id,kante(loft(R,4)))};
  lenker(31,[[-1.29,4.26,.46],[-.79,4.75,.41],[-.35,5.12,.42],[.14,5.46,.46],[.61,5.41,.53],[.87,4.96,.56],[.8,4.4,.56],[.69,3.94,.56]]);
  lenker(32,[[-1.29,4.26,-.53],[-.74,5.02,-.32],[-.17,5.58,-.28],[.45,5.79,-.38],[.8,5.03,-.74],[.74,4.17,-.94]]);
  // Unterzug: zwei Seiten, je Strebe zum Tank, Fußknoten, Stange nach hinten, Zapfen
  for(const [s,i] of[[1,0],[-1,1]]){const z=q=>m+s*q;
    stab(33+i,V(-.38,2.05,z(.36)),V(.1,.55,z(1.3)),.12,.12);ei(35+i,V(.14,.44,z(1.33)),.36,.19,.21);
    stab(37+i,V(.2,.45,z(1.3)),V(2.62,.6,z(.4)),.15,.12);ei(39+i,V(2.66,.6,z(.36)),.34,.18,.18);
    stab(41+i,V(.62,.03,z(1.2)),V(.5,.9,z(1.12)),.14,.13);ei(41+i,V(.5,.9,z(1.12)),.13,.13,.13);
    // Bogen als Schutzblech und Schwinge zum Hinterrad
    add(obj,43+i,rohr([[V(2.6,.6,z(.36)),.12],[V(2.63,1.3,z(.36)),.12],[V(2.85,1.93,z(.36)),.12],[V(3.22,2.4,z(.33)),.12],[V(3.75,2.72,z(.24)),.12],[V(4.1,2.9,z(.14)),.12]],60,32));
    stab(45+i,V(2.7,1.02,z(.36)),V(4.24,1.24,z(.72)),.11);
    // Federbein
    const a=V(3.78,3.42,z(.76)),b=V(4.27,1.24,z(.79));stab(47+i,a,b,.17);feder(49+i,a.clone().lerp(b,.03),b.clone().lerp(a,.02),.205,.052,19);stab(47+i,b.clone().lerp(a,-.03),b.clone().lerp(a,.05),.2);
    // Kugel mit geschlitztem Bolzenkopf
    const k=V(.43,1.1,z(.76)),d=V(.03,.95,s*.5).normalize(),p=t=>k.clone().addScaledVector(d,t);
    ei(51+i,k,.38,.38,.38);stab(53+i,p(.3),p(.62),.21,.25);stab(55+i,p(.6),p(.86),.27,.28);
    const qx=V(1,0,0).addScaledVector(d,-d.x).normalize(),qz=qx.clone().cross(d);
    for(const h of[1,-1]){const f=new T.Shape(),w=Math.asin(.1/.28);f.absarc(0,0,.28,w,Math.PI-w,false);const b=platte(f,.2);b.applyMatrix4(new T.Matrix4().makeBasis(qx.clone().multiplyScalar(h),qz.clone().multiplyScalar(-h),d).setPosition(p(.96)));
      if(qx.clone().cross(qz.clone().negate()).dot(d)<0)for(let c=0;c<b.attributes.position.count;c+=3)for(const o of[b.attributes.position,b.attributes.normal])for(const e of[0,1,2]){const v=o.array[c*3+e+3];o.array[c*3+e+3]=o.array[c*3+e+6];o.array[c*3+e+6]=v}
      add(obj,55+i,b)}}
  stab(57,V(.14,.46,m-1.3),V(.14,.46,m+1.3),.15);stab(58,V(2.66,.6,m-.4),V(2.66,.6,m+.4),.12);stab(59,V(4.23,1.22,m-.75),V(4.23,1.22,m+.75),.1);
  stab(60,V(.43,1.1,m-.7),V(.43,1.1,m+.7),.24);ei(61,V(.06,1.32,m),.37,.36,.36);stab(62,V(.06,1.55,m),V(.02,2.03,m),.19);
  // senkrechtes Tretstück in der Mitte
  ei(63,V(2.21,.57,m+.05),.16,.62,.24);stab(64,V(2.21,.58,m),V(2.66,.6,m),.1);
  // Sitz: Trägerkopf als Schale, Umriss [x,z] in Sitzebene
  {const A=[[3.63,1.77],[3.12,1.78],[2.69,1.75],[2.39,1.65],[2.2,1.45],[2.05,1.0],[1.94,.5],[1.9,0],[1.92,-.5],[1.99,-1],[2.08,-1.32],[2.28,-1.54],[2.75,-1.67],[3.2,-1.68],[3.61,-1.6]],
    I=[[3.33,1.47],[2.67,1.49],[2.41,1.34],[2.28,.97],[2.19,.47],[2.17,-.17],[2.24,-.87],[2.36,-1.32],[2.52,-1.48],[2.85,-1.53],[3.29,-1.53]];
    // geschlossener Linienzug, von M aus unter festen Winkeln abgetastet
    const M=[2.8,0],W=[];for(const [x,z] of[A[0],A.at(-1),I[0],I.at(-1)])W.push(Math.atan2(z-M[1],x-M[0]));for(let k=0;k<220;k++)W.push(-Math.PI+k/220*2*Math.PI);W.sort((a,b)=>a-b);
    const weich=(P)=>{const c=new T.CatmullRomCurve3(P.map(p=>V(p[0],0,p[1])),false,'centripetal').getPoints(200);return c.map(p=>[p.x,p.z])};
    const strahl=P=>W.map(w=>{const dx=Math.cos(w),dz=Math.sin(w);let b=0;for(let i=0,j=P.length-1;i<P.length;j=i++){const ex=P[i][0]-P[j][0],ez=P[i][1]-P[j][1],D=dx*ez-dz*ex;if(Math.abs(D)<1e-12)continue;const rx=P[j][0]-M[0],rz=P[j][1]-M[1],t=(rx*ez-rz*ex)/D,s=(rx*dz-rz*dx)/D;if(t>0&&s>=-1e-6&&s<=1+1e-6)b=Math.max(b,t)}return b});
    const ra=strahl(weich(A)),ri=strahl(weich(I)),hoch=(x,z,h)=>V(x-.234*h,(2.94+.234*x-.06*z)/.97+.97*h,z+.06*h);
    // hinten (gerade Kante) bleibt die Außenwand senkrecht, sonst läuft sie rund nach unten ein
    const ring=(r,h,aus=0,b=0)=>W.map((w,k)=>{const h2=typeof h==='function'?h(W[k]):h,q=lerp(ri[k],ra[k],r)+aus,x=M[0]+Math.cos(w)*q,z=M[1]+Math.sin(w)*q;return hoch(b?Math.min(x,3.62):x,z,h2)});
    const hinten=w=>Math.abs(w)<Math.atan2(1.7,.83)?1:0,R=[];
    R.push(ring(0,-.32,-.22),ring(0,-.3,-.12),ring(0,-.2,-.05),ring(0,-.03,0),ring(.08,0));
    R.push(ring(.5,.015),ring(.85,0),ring(1,-.05,0,1));
    for(const [t,o] of[[.12,.025],[.2,.03],[.28,.015],[.36,-.04],[.42,-.12],[.45,-.25]])R.push(W.map((w,k)=>{const a=hinten(w),q=ra[k]+(a?(t>.2?-.3-(t-.28)*.6:0):o),x=M[0]+Math.cos(w)*q,z=M[1]+Math.sin(w)*q;return hoch(x,z,a?-Math.min(t,.2)-Math.max(0,t-.28)*.9:-t)}));
    // Mulde und Rand getrennt, damit die Innenkante als Linie erscheint
    const nn=W.length,mu=loft(R.slice(0,4),nn),ra2=loft(R.slice(3),nn),k=(R.length-4)*nn*6,ix=[...ra2.index.array];
    mu.setIndex([...mu.index.array].slice(0,-3*nn));ra2.setIndex([...ix.slice(0,k),...ix.slice(k+3*nn)]);add(obj,70,mu);add(obj,65,ra2);
    // Laschen vom Sitz zu den Federbeinen
    for(const s of[1,-1]){const b=platte(form([[-.23,0],[.23,0],[.17,-.36],[-.17,-.36]]),.2);b.applyMatrix4(new T.Matrix4().makeBasis(V(0,0,-1),V(-.2,.98,0),V(.98,.2,0)).setPosition(V(3.62,3.74-s*.045,m+s*.78)));add(obj,66,b)}}
  // Heckplatte mit Zahnrad und Winkelleiste
  {const d=V(.2,-.98,0),o=V(.98,.2,0),k=V(4.98,3.39,-.04),mat=(a,b)=>new T.Matrix4().makeBasis(V(0,0,-1),d.clone().negate(),o.clone().negate()).setPosition(k.clone().addScaledVector(d,a).addScaledVector(o,b));
    const bx=(id,w,h,t,a,b)=>{const g=new T.BoxGeometry(w,h,t);g.applyMatrix4(mat(a,b));add(obj,id,g)};
    bx(67,.96,.82,.1,.41,0);bx(68,1.24,.2,.34,.84,.12);
    const f=new T.Shape(),N=11;for(let i=0;i<N*4;i++){const a=(i+.5)/(N*4)*2*Math.PI,r=i%4<2?.2:.13;i?f.lineTo(Math.cos(a)*r,Math.sin(a)*r):f.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
    const z=platte(f,.24);z.applyMatrix4(mat(.27,.16));add(obj,69,z)}
  const b=new T.CylinderGeometry(6.4,6.4,.1,128);b.scale(1,1,.55);b.translate(.4,-.05,0);add(env,100,b);
  root.add(obj,env);root.updateMatrixWorld(true);
  return{titel:'Schrott-Motorrad',datei:'motorrad',groesse:12.4,objekt:obj,umgebung:env,umgebungSichtbar:c=>c.position.y>.3,root,axes:[[V(-4,.72,-1.1),V(-4,.72,1.1)],[V(4.23,1.21,-1.5),V(4.23,1.21,1.5)]]};
}});
