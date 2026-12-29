// Kunststoffstuhl. Maße aus fünf Fotos zurückgerechnet, Sitzbreite = 4 Einheiten.
// y oben (Boden bei y=0), Vorderkante bei +z, spiegelgleich in x. Alles hat Nummer 1, weil es ein Guss ist.
(self.MODELLE??=[]).push({id:'stuhl',name:'Kunststoffstuhl',beschreibung:'Zeichnung des Kunststoffstuhls, drehbar',start:'Von vorne rechts',format:'hoch',
  blatt:(w,h)=>w<h?h/w:w>h?1.12:1.05,
  ansichten:{'Von vorne rechts':[31,20,15.3],'Von der Seite':[-72,22,15.3],'Von oben rechts':[66,58,14.1],'Von hinten rechts':[131,16,15.3],'Von hinten':[195,12,15.3],'Frontal':[0,0,15.3],'Seite':[90,0,15.3],'Von oben':[0,88,11.3],'Isometrie':[45,35,15.3],'Von unten':[40,-35,15.3]},
  bau(T){
  const {V,lerp,add,kurve,umriss,abstand,blech}=HILFE(T),root=new T.Group(),obj=new T.Group(),env=new T.Group();
  // Sitz und Lehne: ein Profil in der Mitte [z,y], nach Bogenlänge v
  const P=[[2.1,4.40],[1.9,4.47],[1.2,4.45],[.3,4.38],[-.7,4.35],[-1.5,4.38],[-2.0,4.5],[-2.33,4.85],[-2.5,5.4],[-2.72,6],[-2.86,7],[-2.93,8],[-2.93,8.8],[-2.92,9.1]];
  let L=0;const tab=P.map((p,i)=>{if(i)L+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);return[L,...p]}),prof=kurve(tab);
  const vy=y=>{let a=tab[5][0],b=L;for(let i=0;i<40;i++){const m=(a+b)/2;prof(m)[1]<y?a=m:b=m}return a},v0=tab[1][0];
  // Profil am Seitenrand (x=2) zu denselben Stützstellen; dazwischen quadratisch gemischt
  const S=[[2.1,4.40],[1.9,4.47],[1.35,4.5],[.7,4.5],[.1,4.49],[-.45,4.51],[-.85,4.64],[-1.08,4.96],[-1.3,5.4],[-1.66,6],[-2.11,7],[-2.49,8],[-2.73,8.8],[-2.76,9.1]],seite=kurve(S.map((p,i)=>[tab[i][0],...p]));
  const schale=(x,v)=>{const m=prof(v),r=seite(v),k=x*x/4;return V(x,lerp(m[1],r[1],k),lerp(m[0],r[0],k))};
  const halb=[[0,v0],[1.55,v0],[1.88,v0+.06],[2.0,v0+.3],[2.02,v0+1.2],[2.0,v0+2.6],[1.98,vy(4.6)],[1.98,vy(5.3)],[2.02,vy(6)],[2.05,vy(7)],[2.0,vy(7.55)],[1.87,vy(8)],[1.6,vy(8.35)],[1.2,vy(8.58)],[.65,vy(8.72)],[0,vy(8.77)]];
  const rand=abstand(umriss([...halb,...halb.slice(1,-1).reverse().map(([x,v])=>[-x,v])],320));
  const loch=abstand(umriss([[1.05,vy(7.12)],[1.35,vy(7.02)],[1.55,vy(6.7)],[1.64,vy(6.2)],[1.64,vy(5.6)],[1.55,vy(5.1)],[1.3,vy(4.65)],[1.0,vy(4.47)],[.72,vy(4.6)],[.55,vy(5.1)],[.48,vy(5.6)],[.42,vy(6.2)],[.47,vy(6.75)],[.7,vy(7.04)]],160));
  add(obj,1,blech({pos:schale,F:(x,v)=>Math.min(rand(x,v),-loch(Math.abs(x),v)),u:[-2.2,2.2],v:[v0-.05,L],nu:132,nv:230,d:.09}));
  // Zarge mit Beinen, je Hälfte ein Blech rundum: Stützstellen [oben x,z  unten x,z], von vorne Mitte bis zum hinteren Bein
  const K=[[0,1.9,0,2.32],[1,1.9,1.15,2.32],[1.6,1.9,1.88,2.3],[1.88,1.83,2.22,2.2],[1.99,1.62,2.36,1.92],[2.01,1,2.36,1.3],[2.0,0,2.2,-.1],[1.98,-.72,2.0,-1.6],[1.88,-1.02,1.82,-2.5],[1.6,-1.3,1.6,-2.8],[1.2,-1.6,1.2,-2.93],[.95,-1.84,.99,-3.02],[.84,-2.28,.9,-3.48]];
  let A=0;const kt=K.map((p,i)=>{if(i){const q=K[i-1];A+=(Math.hypot(p[0]-q[0],p[1]-q[1])+Math.hypot(p[2]-q[2],p[3]-q[3]))/2}return[A,...p]}),um=kurve(kt),at=i=>kt[i][0];
  const ober=kurve([4.44,4.44,4.44,4.44,4.44,4.45,4.46,4.5,4.6,4.57,4.54,4.52,4.5].map((y,i)=>[at(i),y]));
  const smax=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25};
  const vorn=(at(1)+at(2)*3)/4,F=(a,y)=>{const n=y/4.4,b1=Math.min(a-vorn+.12*n,at(5)-.12-a+.15*n),b2=Math.min(a-at(7)-.45+.35*n,A-.012-a);
    const s=smax(smax(y-3.78,b1,.75),b2,1.1);
    return Math.min(s,A-.012-a,y-.02,ober(a)[0]-y)};
  const zarge=s=>(a,y)=>{const [x,z,X,Z]=um(Math.abs(a)),t=1-y/4.41;return V(s*Math.sign(a||1)*lerp(x,X,t),y,lerp(z,Z,t))};
  for(const s of[1,-1]){
    add(obj,1,blech({pos:zarge(s),F,u:[-.03,A],v:[0,5],nu:170,nv:130,d:.08}));
    // Fußplatten
    for(const [a,b] of[[vorn,at(5)-.12],[at(7)+.45,A-.01]]){const q=[];for(let i=0;i<=24;i++){const p=um(lerp(a,b,i/24));q.push(new T.Vector2(s*p[2],-p[3]))}
      const g=new T.ExtrudeGeometry(new T.Shape(q),{depth:.07,bevelEnabled:false});g.rotateX(-Math.PI/2);add(obj,1,g)}}
  // hintere Zarge zwischen den Beinen
  add(obj,1,blech({pos:(x,y)=>V(x,y,-1.9-.12*(4.5-y)),F:(x,y)=>Math.min(.9-Math.abs(x),4.62-y,y-3.86-.35*(x/.9)**4*-1),u:[-1,1],v:[3.3,4.8],nu:40,nv:40,d:.08}));
  const g=new T.CylinderGeometry(5.2,5.2,.1,96);g.translate(0,-.05,-.4);add(env,100,g);
  root.add(obj,env);root.updateMatrixWorld(true);
  return{titel:'Kunststoffstuhl',datei:'stuhl',groesse:10.4,objekt:obj,umgebung:env,umgebungSichtbar:c=>c.position.y>.3,root,axes:[[V(0,-.6,-.5),V(0,9.7,-.5)]]};
}});
