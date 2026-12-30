// Stahlelefant aus Rohren und Blech. Maße aus vier Fotos zurückgerechnet.
// x längs (Rüssel bei -x), y oben (Boden bei y=0), linke Seite bei +z.
(self.MODELLE??=[]).push({id:'elefant',name:'Stahlelefant',beschreibung:'Zeichnung des Stahlelefanten, drehbar',start:'Rüsselseite',format:'quer',
  blatt:(w,h)=>w<h?1.12*h/w:w>h?.8:1.12,
  ansichten:{'Rüsselseite':[-22,10,16],'Von schräg oben':[-28,34,16.5],'Andere Seite':[190,34,16.5],'Von hinten':[78,42,20.5],'Linke Seite':[0,0,16],'Rechte Seite':[180,0,16],'Von vorne':[-90,4,12],'Von oben':[0,88,17],'Isometrie':[-45,35,16]},
  bauBlick:[-28,24],
  anleitung:[['Rumpf',1,[[1]]],['Kopf',1,[['20-22',-1.6,.3,0]]],['Ohr',2,[[24,-1,2,2.2],[25,-1,2,-2.2]]],['Rüssel',1,[['30-43',-3.1,.3,0,{p:[[-2.95,2.8,0]]}]]],['Stoßzahn',2,[['44 45',-2.6,-.5,1.5],['46 47',-2.6,-.5,-1.5]]],
    ['Rohrbogen',4,[[2,0,0,1.1],[5,0,0,1.1,{still:1}],[8,0,0,-1.1],[11,0,0,-1.1,{still:1}]]],['Fußrohr',4,[['3 4',0,-1,1.1],['6 7',0,-1,1.1],['9 10',0,-1,-1.1,{still:1}],['12 13',0,-1,-1.1,{still:1}]]],['Schwanz',1,[[48,1.3,.4,0]]]],
  bau(T){
  const {V,add,rohr,umriss,abstand,blech}=HILFE(T),PI=Math.PI,root=new T.Group(),obj=new T.Group(),env=new T.Group();
  // Rumpf: Rohr mit gewölbten Böden
  const R=.73,BY=1.88,kap=.62,x0=-2.4,x1=2.02,prof=[];
  for(let i=0;i<=20;i++){const a=i/20*PI/2;prof.push([R*Math.sin(a),x0+kap*(1-Math.cos(a))])}
  for(let i=20;i>=0;i--){const a=i/20*PI/2;prof.push([R*Math.sin(a),x1-kap*(1-Math.cos(a))])}
  const b=new T.LatheGeometry(prof.map(([r,y])=>new T.Vector2(Math.max(r,1e-4),y)),72);b.rotateZ(-PI/2);b.translate(0,BY,0);add(obj,1,b);
  // Beine: Rohrbögen aus dem Rumpf, darunter ein angeschweißtes gerades Stück
  let id=2;const r=.42,M=.8,B=1.07;
  for(const s of[1,-1])for(const x of[-1.72,.78]){
    const p=[];for(let i=0;i<=8;i++){const a=PI/2*(1-i/8);p.push([V(x,M+B*Math.sin(a),s*(.39+B*Math.cos(a))),r])}
    add(obj,id++,rohr(p,40,56));
    const g=new T.CylinderGeometry(r,r,M,56);g.translate(x,M/2,s*(.39+B));add(obj,id++,g);
    const n=new T.TorusGeometry(r,.022,8,56);n.rotateX(PI/2);n.translate(x,M,s*(.39+B));add(obj,id++,n)}
  // Kopf: liegende Trommel mit Augenloch
  const HX=-2.63,HY=2.74,HR=.64,HB=.56;const k=new T.CylinderGeometry(HR,HR,2*HB,72);k.rotateX(PI/2);k.translate(HX,HY,0);add(obj,20,k);
  for(const s of[1,-1]){const a=new T.CylinderGeometry(.05,.05,.02,32);a.rotateX(PI/2);a.translate(-2.56,2.73,s*(HB+.005));add(obj,s>0?21:22,a)}
  // Ohren: ausgeschnittene, leicht gewölbte Bleche, Umriss aus allen vier Fotos gemittelt
  const O=V(-2.25,2.88,.55),S=V(.4689,-.3728,.8007),Q=V(.3513,.9105,.2182),NN=V(-.8104,.179,.5579);
  const U=umriss([[0,.33],[.12,.55],[.3,.85],[.58,1.15],[.9,1.32],[1.2,1.34],[1.5,1.2],[1.68,.93],[1.74,.65],[1.88,.38],[2.03,.08],[2.04,-.25],[1.9,-.6],[1.65,-.83],[1.37,-.86],[1.13,-.66],[.88,-.47],[.6,-.41],[.3,-.39],[.05,-.3]]);
  for(const s of[1,-1])add(obj,s>0?24:25,blech({F:abstand(U),u:[-.1,2.15],v:[-1,1.45],nu:80,nv:86,d:.035,
    pos:(a,c)=>{const p=O.clone().addScaledVector(S,a).addScaledVector(Q,c).addScaledVector(NN,.01*a*a+.107*c*c-.086*a*c);p.z*=s;return p}}));
  // Rüssel: oben mit einzelnen Drahtringen, unten eng umwickelt
  const T0=[[-2.95,2.86,.39],[-3.45,2.92,.4],[-3.93,2.78,.37],[-4.24,2.42,.33],[-4.34,2.0,.325],[-4.44,1.67,.31],[-4.67,1.32,.295],[-4.96,1.1,.26],[-5.35,1.04,.225],[-5.62,1.06,.21]].map(([x,y,q])=>[V(x,y,0),q]);
  const ab=.47,N=17;
  add(obj,30,rohr(T0,420,48,(q,t)=>t<ab?q:q*(.95+.09*Math.sqrt(Math.abs(Math.sin((t-ab)/(1-ab)*N*PI))))));
  const c=new T.CatmullRomCurve3(T0.map(p=>p[0]),false,'centripetal');
  for(let i=0;i<9;i++){const t=.05+i*.047,q=T0[Math.round(t*9)][1],g=new T.TorusGeometry(q+.012,.022,8,56);
    const m=new T.Matrix4().lookAt(V(0,0,0),c.getTangent(t),V(0,0,1)).multiply(new T.Matrix4().makeRotationY((i%2?1:-1)*.07));g.applyMatrix4(m);const p=c.getPoint(t);g.translate(p.x,p.y,p.z);add(obj,31+i,g)}
  // Rüsselspitze: zwei rohe Lippen
  add(obj,42,rohr([[V(-5.55,1.07,0),.2],[V(-5.75,1.11,0),.25],[V(-5.95,1.2,0),.19],[V(-6.2,1.22,0),.07]],30,28));
  add(obj,43,rohr([[V(-5.6,.98,0),.2],[V(-5.8,.95,0),.19],[V(-6.0,.9,0),.12],[V(-6.12,.86,0),.05]],30,28));
  // Stoßzähne in kurzen Hülsen
  for(const s of[1,-1]){const a=V(-3.0,2.7,s*.4),e=V(-4.32,2.39,s*.5),l=(t)=>a.clone().lerp(e,t);
    add(obj,s>0?44:46,rohr([[l(0),.13],[l(.15),.13],[l(.28),.13]],12,36));add(obj,s>0?45:47,rohr([[l(.2),.095],[l(.5),.1],[l(.8),.085],[l(.93),.05],[l(1),.006]],40,32))}
  // Schwanz: kleiner gedrehter Stummel
  add(obj,48,rohr([[V(1.68,2.38,0),.05],[V(1.84,2.44,.0),.055],[V(1.98,2.4,.02),.07],[V(2.05,2.3,.0),.075],[V(2.08,2.2,-.02),.03]],30,24));
  // Boden und die Felsplatte vor dem Rüssel
  const w=(pts,h,y)=>{const s=new T.Shape(umriss(pts,90).map(p=>new T.Vector2(p[0],-p[1]))),g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-PI/2);g.translate(0,y,0);return g};
  add(env,100,w([[3.6,-1.5],[3.7,1.4],[2.2,3],[-1.2,3.1],[-4,2.7],[-4.4,0],[-4,-2.6],[-1,-3],[2,-2.9]],.12,-.12));
  add(env,101,w([[-4.9,-1.9],[-4.7,-.4],[-4.95,1.1],[-5.6,2.1],[-7.1,1.9],[-7.7,.4],[-7.3,-1.4],[-6.1,-2.2]],.7,-.12));
  root.add(obj,env);root.updateMatrixWorld(true);
  return{titel:'Stahlelefant',datei:'elefant',groesse:9.6,objekt:obj,umgebung:env,umgebungSichtbar:c=>c.position.y>.3,root,
    axes:[[V(-3.2,BY,0),V(3,BY,0)],[V(HX,HY,-1.5),V(HX,HY,1.5)]]};
}});
