// Gemeinsame Bausteine für die Modelle. H=HILFE(T) liefert die Helfer, T ist THREE.
self.HILFE=T=>{
  const V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t;
  const add=(g,id,geo,o={})=>{const m=new T.Mesh(geo);m.userData={id,wood:0,map:null,glass:0,can:0,...o};g.add(m);return m};
  const box=(g,id,x0,x1,y0,y1,z0,z1,o)=>{const b=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);b.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return add(g,id,b,o)};
  // weiche Kurve durch Stützstellen [[t,a,b,..],..], gibt [a,b,..] zurück
  const kurve=pts=>x=>{let i=0;while(i<pts.length-2&&x>pts[i+1][0])i++;
    const A=pts[i],B=pts[i+1],h=B[0]-A[0],t=Math.min(1,Math.max(0,(x-A[0])/h)),P=pts[i-1],N=pts[i+2];
    return A.slice(1).map((a,k)=>{k++;const b=B[k],ma=P?(b-P[k])/(B[0]-P[0])*h:b-a,mb=N?(N[k]-a)/(N[0]-A[0])*h:b-a,u=t*t,w=u*t;
      return(2*w-3*u+1)*a+(w-2*u+t)*ma+(3*u-2*w)*b+(w-u)*mb})};
  // Rohr entlang von Punkten [Vector3, Radius], Enden geschlossen; rad(i,t) kann den Radius verändern
  const rohr=(pts,n,seg=48,rad)=>{
    const c=new T.CatmullRomCurve3(pts.map(p=>p[0]),false,'centripetal'),fr=c.computeFrenetFrames(n,false),r=kurve(pts.map((p,i)=>[i/(pts.length-1),p[1]])),R=[];
    for(let i=0;i<=n;i++){const t=i/n,o=c.getPoint(t),q=rad?rad(r(t)[0],t):r(t)[0];
      // Querschnitt senkrecht zur Kurve bei gleichem Parameter t
      const tg=c.getTangent(t),b=Math.abs(tg.z)<.9?V(0,0,1):V(0,1,0),x=b.clone().cross(tg).normalize(),y=tg.clone().cross(x);
      R.push(Array.from({length:seg},(_,j)=>{const a=j/seg*2*Math.PI;return o.clone().addScaledVector(x,Math.cos(a)*q).addScaledVector(y,Math.sin(a)*q)}))}
    return loft(R,seg)};
  const loft=(rings,n)=>{
    const pos=[],idx=[];rings.forEach(r=>r.forEach(p=>pos.push(p.x,p.y,p.z)));
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
    for(const [k,flip] of [[0,0],[rings.length-1,1]]){
      const c=V(0,0,0),s=pos.length/3;rings[k].forEach(p=>c.add(p));c.divideScalar(n);
      rings[k].forEach(p=>pos.push(p.x,p.y,p.z));pos.push(c.x,c.y,c.z);
      for(let j=0;j<n;j++){const a=s+j,b=s+(j+1)%n;flip?idx.push(a,b,s+n):idx.push(b,a,s+n)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx);g.computeVertexNormals();return g};
  // geschlossener weicher Umriss und Abstand dazu, innen positiv
  const umriss=(pts,n=160)=>new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0)),true,'centripetal').getPoints(n).map(p=>[p.x,p.y]);
  const abstand=U=>(x,y)=>{let d=1e9,s=-1;for(let i=0,j=U.length-1;i<U.length;j=i++){const [ax,ay]=U[j],[bx,by]=U[i],X=bx-ax,Y=by-ay,l=X*X+Y*Y||1e-12,t=Math.min(1,Math.max(0,((x-ax)*X+(y-ay)*Y)/l));
    d=Math.min(d,(x-ax-t*X)**2+(y-ay-t*Y)**2);if(ay>y!==by>y&&x<X*(y-ay)/Y+ax)s=-s}return s*Math.sqrt(d)};
  // Dünnes Blech: Fläche pos(u,v), sichtbar wo F(u,v)>0, Dicke d, mit Kante ringsum
  const blech=({pos,F,u,v,nu,nv,d})=>{
    const P=[],N=[],e=1e-3,h=(a,b)=>{const p=pos(a,b),n=pos(a+e,b).sub(pos(a-e,b)).cross(pos(a,b+e).sub(pos(a,b-e))).normalize();return{p,n}};
    const memo=new Map(),pt=(a,b)=>{const k=a.toFixed(5)+','+b.toFixed(5);let q=memo.get(k);if(!q)memo.set(k,q=h(a,b));return q};
    const tri=(a,b,c,na,nb,nc)=>{const x=b.clone().sub(a).cross(c.clone().sub(a));if(x.dot(na)<0){[b,c]=[c,b];[nb,nc]=[nc,nb]}for(const p of[a,b,c])P.push(p.x,p.y,p.z);for(const n of[na,nb,nc])N.push(n.x,n.y,n.z)};
    const U=i=>lerp(u[0],u[1],i/nu),W=j=>lerp(v[0],v[1],j/nv),f=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)f.push(F(U(i),W(j)));
    const off=(q,s)=>q.p.clone().addScaledVector(q.n,s*d/2);
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[U(a),W(b),f[b*(nu+1)+a]]);
      for(const t of[[c[0],c[1],c[2]],[c[0],c[2],c[3]]]){const o=[],cut=[];
        t.forEach((a,k)=>{const b=t[(k+1)%3];if(a[2]>0)o.push(a);if(a[2]>0!==b[2]>0){const s=a[2]/(a[2]-b[2]),m=[lerp(a[0],b[0],s),lerp(a[1],b[1],s)];o.push(m);cut.push(m)}});
        if(o.length<3)continue;const q=o.map(a=>pt(a[0],a[1]));
        for(let k=2;k<q.length;k++)for(const s of[1,-1]){const n=q.map(x=>x.n.clone().multiplyScalar(s));tri(off(q[0],s),off(q[k-1],s),off(q[k],s),n[0],n[k-1],n[k])}
        if(cut.length===2){const [a,b]=cut.map(m=>pt(...m)),mi=q.reduce((x,y)=>x.add(y.p),V(0,0,0)).divideScalar(q.length),r=b.p.clone().sub(a.p).cross(a.n).normalize();
          if(r.dot(a.p.clone().sub(mi))<0)r.negate();tri(off(a,1),off(b,1),off(a,-1),r,r,r);tri(off(b,1),off(b,-1),off(a,-1),r,r,r)}}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));return g};
  return{V,lerp,add,box,kurve,rohr,loft,umriss,abstand,blech}};
