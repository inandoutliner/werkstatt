// Schrott-Bausteine für die Kiwis. K=KIWITEILE(T,obj) liefert die Helfer, Teile landen in obj.
self.KIWITEILE=(T,obj)=>{
  const H=HILFE(T),{V,lerp,add,loft,rohr}=H,PI=Math.PI;
  const kante=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
  // Geometrie entlang y an Punkt p in Richtung d stellen, vorn = Richtung der alten z-Achse
  const stell=(g,p,d,vorn)=>{const y=d.clone().normalize(),z=(vorn||V(0,0,1)).clone();if(Math.abs(y.dot(z))>.95)z.set(1,0,0);z.addScaledVector(y,-y.dot(z)).normalize();
    g.applyMatrix4(new T.Matrix4().makeBasis(y.clone().cross(z),y,z).setPosition(p));return g};
  const stab=(id,a,b,r,r2=r,seg=36)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r,d.length(),seg);return add(obj,id,stell(seg<9?kante(g):g,a.clone().add(b).multiplyScalar(.5),d))};
  const kugel=(id,p,r,x=1,y=1,z=1)=>{const g=new T.SphereGeometry(r,48,32);g.scale(x,y,z);g.translate(p.x,p.y,p.z);return add(obj,id,g)};
  const dreh=(id,prof,p,d,seg=72)=>add(obj,id,stell(new T.LatheGeometry(prof.map(q=>new T.Vector2(Math.max(q[0],1e-4),q[1])),seg),p,d));
  const ring=(id,p,d,R,r)=>{const g=new T.TorusGeometry(R,r,10,72);g.rotateX(PI/2);return add(obj,id,stell(g,p,d))};
  // Platte aus einem Umriss in der Ebene x,y (Shape), Dicke t um die Mitte, dann in die Lage x,y (Vektoren) an p
  const platte=(id,form,t,p,x,y,o)=>{const g=new T.ExtrudeGeometry(form,{depth:t,bevelEnabled:false,curveSegments:28});g.translate(0,0,-t/2);g.applyMatrix4(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)).setPosition(p));return add(obj,id,g,o)};
  const feder=(id,a,b,R,r,n)=>{const d=b.clone().sub(a),L=d.length(),y=d.normalize(),x=V(0,0,1).addScaledVector(y,-y.z).normalize(),z=x.clone().cross(y);
    class W extends T.Curve{getPoint(t){const w=t*n*2*PI,q=typeof R==='function'?R(t):R;return a.clone().addScaledVector(y,t*L).addScaledVector(x,Math.cos(w)*q).addScaledVector(z,Math.sin(w)*q)}}
    add(obj,id,new T.TubeGeometry(new W(),n*28,r,10,false));for(const t of[0,1])kugel(id,new W().getPoint(t),r)};
  // verdrehter Vierkant entlang Punkten [Vector3, halbe Diagonale]
  // jede Seite ist eine eigene, fein geteilte Fläche: innen glatt, nur an den vier Kanten scharf
  const vierkant=(id,P,wind)=>{const c=new T.CatmullRomCurve3(P.map(p=>p[0]),false,'centripetal'),N=240,R=[],f=H.kurve(P.map((p,i)=>[i/(P.length-1),p[1]])),e=c.getTangent(0);let x=V(0,0,1).addScaledVector(e,-e.z).normalize();
    for(let i=0;i<=N;i++){const t=i/N,o=c.getPoint(t),y=c.getTangent(t);x=x.addScaledVector(y,-x.dot(y)).normalize();const z=x.clone().cross(y),w=t*wind*2*PI,q=f(t)[0];
      R.push([0,1,2,3,4].map(k=>{const a=w+k*PI/2+PI/4;return o.clone().addScaledVector(x,Math.cos(a)*q).addScaledVector(z,Math.sin(a)*q)}))}
    for(let k=0;k<4;k++){const M=10,pos=[],idx=[];R.forEach(r=>{for(let j=0;j<=M;j++){const v=r[k].clone().lerp(r[k+1],j/M);pos.push(v.x,v.y,v.z)}});
      for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j;idx.push(a,a+1,a+M+1,a+1,a+M+2,a+M+1)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx);g.computeVertexNormals();add(obj,id,g)}};
  const zahnrad=(R,N,loch=0,h=.16)=>{const s=new T.Shape();for(let i=0;i<N*4;i++){const a=(i+.5)/(N*4)*2*PI,r=i%4<2?R:R*(1-h);i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
    if(loch){const l=new T.Path();l.absarc(0,0,loch,0,2*PI,true);s.holes.push(l)}return s};
  const boden=(env,x,rx,rz)=>{const b=new T.CylinderGeometry(1,1,.12,128);b.scale(rx,1,rz);b.translate(x,-.06,0);add(env,100,b)};
  return{...H,PI,kante,stell,stab,kugel,dreh,ring,platte,feder,vierkant,zahnrad,boden}};
