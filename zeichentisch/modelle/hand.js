// Das Modell. Lokale Achsen der Hand: u = quer (zum Zeigefinger), v = zu den Fingern, w = Handrücken.
// Knöchellinie bei v=0, Handbreite 4 Einheiten. Welt: Wand bei z=0, y oben, +z zur Straße.
(self.MODELLE??=[]).push({id:'hand',name:'Hand mit Dose',beschreibung:'Zeichnung der Holzhand, drehbar',start:'Von rechts unten',format:'hoch',
  blatt:(w,h)=>w<h?h/w:w>h?1.22:1, // Zoomfaktor je Blattformat
  ansichten:{'Von rechts unten':[38,-34,16.5],'Straßenseite':[78,-24,16],'Frontal':[0,0,17],'Seite':[90,0,16],'Andere Seite':[-90,0,16],'Handfläche':[-52,14,16],'Von oben':[0,88,15],'Isometrie':[45,35,15],'Froschblick':[20,-65,15]}, // Winkel links/rechts, oben/unten, Bildgröße
  // Finger entlang ihrer eigenen Richtung auseinanderziehen, h rechnet Handachsen (u,v,w) in Weltachsen um
  anleitung:(()=>{const g=Math.PI/180,s=Math.sin(46*g),k=Math.cos(46*g),q=Math.sin(28*g),c=Math.cos(28*g),h=(u,v,w)=>[q*u+c*w,k*c*u+s*v-k*q*w,-s*c*u+k*v+s*q*w],F=[],D=[];
    [[[-8,14,72],2],[[-6,24,84],0],[[-3,34,88],-4],[[0,40,84],-9]].forEach(([W,sp],f)=>{const p=[(1.5-f)*.55,0,0];W.forEach((w,i)=>{const a=w*g,b=sp*g,e=1.15;p[0]+=e*Math.sin(b)*Math.cos(a);p[1]+=e*Math.cos(b)*Math.cos(a);p[2]-=e*Math.sin(a);F.push([3+f*3+i,...h(...p),{still:i!==1||f%3!==0}])})});
    {const p=[0,0,0];[[.64,.62,-.46],[.2,.88,-.42],[-.1,.58,-.81]].forEach((d,i)=>{d.forEach((v,j)=>p[j]+=v*1.3);D.push([15+i,...h(...p),{still:i!==1}])})}
    return[['Handfläche',1,[[1]]],['Unterarm',1,[[2,...h(0,-2,0)]]],['Fingerglied',12,F],['Daumenglied',3,D],['Dose',1,[['18-24',...h(-7.2,-4.5,0)]]]]})(),
  bau(T){
  const V=(x,y,z)=>new T.Vector3(x,y,z), root=new T.Group(), hand=new T.Group(), facade=new T.Group();
  let id=1;
  const add=(g,geo,o={})=>{const m=new T.Mesh(geo);m.userData={id:id++,wood:0,map:null,flat:0,...o};g.add(m);return m};
  const ELEV=46*Math.PI/180, ROLL=28*Math.PI/180, WALL=9.6, REAR=-5.3;
  const lerp=(a,b,t)=>a+(b-a)*t, spow=(x,p)=>Math.sign(x)*Math.abs(x)**p;
  const curve=(pts,x)=>{ // weiche Interpolation über Stützstellen
    let i=0;while(i<pts.length-2&&x>pts[i+1][0])i++;
    const t=Math.min(1,Math.max(0,(x-pts[i][0])/(pts[i+1][0]-pts[i][0]))),p=k=>pts[Math.min(pts.length-1,Math.max(0,k))][1];
    const a=p(i-1),b=p(i),c=p(i+1),d=p(i+2);
    return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)};
  // Haut aus Ringen, Enden geschlossen
  const loft=(rings,n)=>{
    const pos=[],idx=[];rings.forEach(r=>r.forEach(p=>pos.push(p.x,p.y,p.z)));
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
    for(const [k,flip] of [[0,0],[rings.length-1,1]]){
      const c=V(0,0,0),s=pos.length/3;rings[k].forEach(p=>c.add(p));c.divideScalar(n);
      rings[k].forEach(p=>pos.push(p.x,p.y,p.z));pos.push(c.x,c.y,c.z);
      for(let j=0;j<n;j++){const a=s+j,b=s+(j+1)%n;flip?idx.push(a,b,s+n):idx.push(b,a,s+n)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g};
  const N=72, ring=(hw,ht,ex,v)=>Array.from({length:N},(_,j)=>{const a=-j/N*2*Math.PI,u=hw*spow(Math.cos(a),2/ex);const w=ht*spow(Math.sin(a),2/ex);return V(u,typeof v==='function'?v(u,w):v,w)});
  // Handfläche
  const W=[[-5.2,1.0],[-4.4,1.32],[-3.2,1.76],[-1.8,2.04],[-.6,2.06],[0,1.96]],H=[[-5.2,.84],[-3.6,1.0],[-1.6,.95],[0,.74]];
  const rings=[];for(let i=0;i<=44;i++){const v=lerp(-5.2,0,i/44),e=Math.min(1,Math.min(v+5.2,-v)/.22),k=1-.13*(1-Math.sqrt(1-(1-e)**2));rings.push(ring(curve(W,v)*k,curve(H,v)*k,2.9,v))}
  add(hand,loft(rings,N),{wood:1});
  // Unterarm, schräg von der Wand geschnitten
  const arm=[];for(let i=0;i<=30;i++){const s=i/30,hw=lerp(.95,1.85,s**.9),ht=lerp(.8,1.5,s**.9);arm.unshift(ring(hw,ht,2.2,(u,w)=>lerp(REAR,-WALL+(u*Math.cos(ROLL)-w*Math.sin(ROLL))*Math.tan(ELEV),s)))}
  add(hand,loft(arm,N),{wood:1});
  // Fingerglied: vorn rund, hinten gefast
  const along=(geo,a,b)=>{const d=b.clone().sub(a);geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));geo.translate(a.x,a.y,a.z);return geo};
  const seg=(a,b,r0,r1,tip)=>{
    const L=a.distanceTo(b),p=[new T.Vector2(0,.05),new T.Vector2(r0*.86,.05),new T.Vector2(r0*.97,.12),new T.Vector2(r0,.24)],h=tip?r1*1.05:r1*.5;
    for(let i=1;i<6;i++)p.push(new T.Vector2(lerp(r0,r1,i/6)+.03*Math.sin(i/6*Math.PI),lerp(.24,L-h,i/6)));
    for(let i=0;i<=12;i++){const t=i/12*Math.PI/2;p.push(new T.Vector2(Math.max(0,r1*Math.cos(t)**(tip?.9:.7)),L-h+h*Math.sin(t)))}
    add(hand,along(new T.LatheGeometry(p,40),a,b),{wood:1})};
  // [u, Längen, Winkel zur Handebene, Spreizung]
  [[1.5,[1.9,2.0,1.5],[-8,14,72],2],[.5,[2.0,2.1,1.55],[-6,24,84],0],[-.5,[1.85,1.95,1.45],[-3,34,88],-4],[-1.5,[1.6,1.7,1.3],[0,40,84],-9]]
  .forEach(([u,len,ang,sp],f)=>{let p=V(u,0,0);const r=f==3?.45:.5,s=sp*Math.PI/180;
    len.forEach((l,i)=>{const a=ang[i]*Math.PI/180,q=p.clone().add(V(Math.sin(s)*Math.cos(a),Math.cos(s)*Math.cos(a),-Math.sin(a)).multiplyScalar(l));
      seg(p,q,r-i*.015,r-.015-i*.015,i==2);p=q})});
  // Daumen
  const th=[V(1.35,-3.5,-.55),V(2.75,-2.15,-1.55),V(3.25,-.05,-2.55),V(3.05,1.1,-4.15)];
  seg(th[0],th[1],.62,.56);seg(th[1],th[2],.54,.5);seg(th[2],th[3],.5,.47,true);
  // Dose
  const can=new T.Group(),R=1.8,HL=3.4,P=a=>a.map(([r,y])=>new T.Vector2(r,y)),tilt=32*Math.PI/180;
  add(can,new T.LatheGeometry(P([[1.36,-HL+.03],[1.36,-HL],[1.5,-HL],[1.53,-HL+.12],[1.72,-HL+.42]]),72),{can:1});
  add(can,new T.LatheGeometry(P([[1.72,-HL+.42],[R,-HL+.62],[R,0],[R,HL-1.25]]),72),{can:1});
  add(can,new T.LatheGeometry(P([[R,HL-1.25],[1.52,HL-.3]]),72),{can:1});
  add(can,new T.LatheGeometry(P([[1.52,HL-.3],[1.62,HL-.24],[1.62,HL-.02],[1.56,HL],[1.46,HL],[1.42,HL-.14],[0,HL-.14]]),72),{can:1});
  const lines=['TRY','SOMETHING','NEW'],c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,512,512);x.fillStyle='#000';x.font='700 76px monospace';x.textAlign='center';lines.forEach((l,i)=>x.fillText(l,256,196+i*84));
  const map=new T.CanvasTexture(c);map.anisotropy=8;
  const base=new T.CircleGeometry(1.36,64);base.rotateX(Math.PI/2);base.translate(0,-HL+.06,0);add(can,base,{can:1,map});
  const tab=new T.TorusGeometry(.3,.1,12,32);tab.scale(.8,1.25,.6);tab.rotateX(Math.PI/2);tab.translate(0,HL-.06,.15);add(can,tab,{can:1});
  const hole=new T.CylinderGeometry(.42,.42,.03,32);hole.translate(0,HL-.13,-.75);add(can,hole,{can:1});
  can.rotation.z=-(Math.PI/2-tilt); // Achse: u·cos + v·sin
  can.position.set(.2,1.3,-2.72);
  hand.add(can);
  const s=Math.sin(ELEV),k=Math.cos(ELEV),cr=Math.cos(ROLL),sr=Math.sin(ROLL);
  hand.applyMatrix4(new T.Matrix4().makeBasis(V(sr,k*cr,-s*cr),V(0,s,k),V(cr,-k*sr,s*sr)).setPosition(0,WALL*s,WALL*k));
  root.add(hand);
  // Fassade: Pfeiler zwischen zwei Fenstern
  id=100;
  const box=(x0,x1,y0,y1,z0,z1,o)=>{const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);add(facade,g,o)};
  const sh=new T.Shape([[-9.5,-4.5],[9.5,-4.5],[9.5,16],[-9.5,16]].map(p=>new T.Vector2(...p)));
  const wins=[[-8.6,-2.6],[2.9,8.6]],y0=1.4,y1=11.4;
  wins.forEach(([a,b])=>sh.holes.push(new T.Path([[a,y0],[a,y1],[b,y1],[b,y0]].map(p=>new T.Vector2(...p)))));
  const wall=new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false});wall.translate(0,0,-1);add(facade,wall);
  wins.forEach(([a,b])=>{const m=(a+b)/2;
    box(a,b,y0,y1,-.95,-.85,{glass:1});
    box(m-.12,m+.12,y0,y1,-.85,-.55);box(a,b,7.2,7.45,-.85,-.5);
    box(a-.35,b+.35,y1,y1+.75,-.1,.55);box(a-.55,b+.55,y1+.75,y1+1.0,-.1,.85);
    box(a-.3,b+.3,y0-.5,y0,-.1,.5)});
  root.add(facade);root.updateMatrixWorld(true);
  const loc=(u,v,w)=>V(u,v,w).applyMatrix4(hand.matrixWorld),cl=(t)=>loc(.2+Math.cos(tilt)*t,1.3+Math.sin(tilt)*t,-2.72);
  return{titel:'Hand mit Dose',schluessel:'hand-v1',datei:'hand',groesse:16,
    objekt:hand,umgebung:facade,umgebungSichtbar:c=>c.position.z>.2, // von hinten gibt die Wand den Blick frei
    root,axes:[[loc(0,-WALL-1.2,0),loc(0,6.6,0)],[cl(-5),cl(5)]]};
}});
