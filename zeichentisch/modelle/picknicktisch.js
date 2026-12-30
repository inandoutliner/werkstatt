// Picknicktisch mit angebauten Bänken. Maße aus sechs Fotos zurückgerechnet, unten in Metern bei 77 cm Tischbreite, S = Einheiten je Meter.
// x quer, y oben (Betonplatte bei y=0), z längs. Spiegelgleich in x und z, wie das Original.
(self.MODELLE??=[]).push({id:'picknicktisch',name:'Picknicktisch',beschreibung:'Zeichnung des Picknicktischs, drehbar',start:'Von vorne rechts',format:'quer',
  blatt:(w,h)=>w<h?1.12*h/w:w>h?.95:1.05,
  ansichten:{'Von vorne rechts':[30,13,15],'Von oben links':[-33,42,17.5],'Von der Bank':[62,38,16.5],'Froschblick':[-32,-9,14.5],'Unter der Bank':[42,-14,14.5],'Frontal':[0,0,13],'Seite':[90,0,14.5],'Von oben':[90,88,15],'Isometrie':[45,35,17],'Von unten':[60,-50,16]},
  bauBlick:[36,20],
  anleitung:[['Tischbohle',4,[[1,-1.1,2.7,0],[2,-.4,2.7,0],[3,.4,2.7,0],[4,1.1,2.7,0]]],
    ['Sitzbohle',2,[[5,-1.6,.9,0,{p:[[-2.41,1.75,3.1],[-2.41,1.75,-3.1]]}],[6,1.6,.9,0,{p:[[2.41,1.75,3.1],[2.41,1.75,-3.1]]}]]],
    ['Querholz',2,[[7,0,1,1.3],[9,0,1,-1.3]]],['Mittelholz',1,[[8,0,1.2,0]]],['Bankträger',2,[[10,0,0,1.3],[11,0,0,-1.3]]],
    ['Bein',4,[[12],[13],[14],[15]]],['Strebe',2,[[16,0,.45,0],[17,0,.45,0]]],
    ['Bankkonsole',4,[18,19,20,21].map(i=>[i,0,0,i<20?2.3:-2.3])],['Stahlwinkel',4,[22,23,24,25].map(i=>[i,0,0,i<24?-.7:.7])],
    ['Schraube',20,[1,-1].flatMap(s=>[0,1,2,3,4,5,6,7,8,9].map(i=>[(s>0?30:40)+i,0,i<2?1:0,s*(i<8?2.3:.9),{still:i!==0&&i!==4&&i!==8}]))]],
  bau(T){
  const {V}=HILFE(T),S=4,root=new T.Group(),obj=new T.Group(),env=new T.Group();
  const mesh=(g,id,geo,o={})=>{const m=new T.Mesh(geo);m.userData={id,wood:0,map:null,glass:0,can:0,...o};g.add(m);return m};
  // Brett: Umriss p [[u,v],..] in der Ebene U,W, Faserrichtung f, ab o entlang der Normalen d dick. Lokal läuft die Faser längs y.
  const brett=(id,p,U,W,f,o,d,opt={wood:1},g=obj)=>{const l=Math.hypot(...f),a=f[0]/l,b=f[1]/l,N=U.clone().cross(W);
    const geo=new T.ExtrudeGeometry(new T.Shape(p.map(([u,v])=>new T.Vector2((u*b-v*a)*S,(u*a+v*b)*S))),{depth:d*S,bevelEnabled:false});
    const y=U.clone().multiplyScalar(a).addScaledVector(W,b),x=U.clone().multiplyScalar(b).addScaledVector(W,-a),m=mesh(g,id,geo,opt);
    m.applyMatrix4(new T.Matrix4().makeBasis(x,y,N).setPosition(N.multiplyScalar(o*S)));return m};
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),re=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
  const H=.722,U0=.682,HB=.434,B0=.395,ZB=.622,D=.039,ZL=ZB-D,ZI=ZL-D,YC=.591,UM=.641;
  // Tischbohlen und Sitzbohlen, von oben gesehen (Ebene z,x hat y als Normale)
  [.98,.975,.978,.981].forEach((l,i)=>{const a=-.385+i*.1925;brett(1+i,re(-l,l,a+.003,a+.1895),Z,X,[1,0],U0,H-U0)});
  brett(5,re(-.976,.976,-.694,-.511),Z,X,[1,0],B0,HB-B0);brett(6,re(-.976,.976,.511,.694),Z,X,[1,0],B0,HB-B0);
  // Querhölzer unter der Platte und Bankträger, Enden unten abgeschrägt
  const holz=(w,o,m,u,s)=>[[-w+s,u],[w-s,u],[w,m],[w,o],[-w,o],[-w,m]];
  [ZL,-ZB].forEach((z,i)=>brett(7+i*2,holz(.354,U0,.638,YC,.05),X,Y,[1,0],z,D));
  brett(8,holz(.354,U0,.667,UM,.03),X,Y,[1,0],-.025,.05); // mittleres Querholz ist eine schmale Latte
  [ZL,-ZB].forEach((z,i)=>brett(10+i,holz(.677,B0,.3,.253,.047),X,Y,[1,0],z,D));
  // Beine: innere und äußere Kante als Geraden, oben an der Mitte und unten an der Spitze senkrecht gekappt
  const xi=y=>.345-.291*y/YC,xa=y=>.557-.298*y/YC,T0=.533,yT=(.557-T0)*YC/.298;
  [ZI,-ZL].forEach((z,k)=>[-1,1].forEach((s,j)=>{const p=[[xi(0),0],[T0,0],[T0,yT],[xa(U0),U0],[xi(U0),U0]].map(([x,y])=>[s*x,y]);if(s<0)p.reverse();brett(12+k*2+j,p,X,Y,[-s*.49,1],z,D)}));
  // Streben von der Mitte des Bankträgers hinauf zum mittleren Querholz, dort ausgeklinkt
  const st=[[ZL,.244],[ZL,.351],[ZL-(U0-.351)/.617,U0],[.0255,U0],[.0255,UM],[.001,UM],[.001,.603]];
  // Bankkonsolen: tragen den Überstand der Sitzbohle
  const ko=[[ZB,.255],[.665,.255],[.814,.34],[.814,B0],[ZB,B0]];
  const spiegel=(p,s)=>s>0?p:p.map(([a,b])=>[-a,b]).reverse();
  [1,-1].forEach((s,k)=>{brett(16+k,spiegel(st,s),Z,Y,[-s,.617],-D/2,D);
    [-1,1].forEach((q,j)=>brett(18+k*2+j,spiegel(ko,s),Z,Y,[1,0],-(q>0?.599:-.563),D))});
  // Stahlwinkel innen an den Füßen
  [1,-1].forEach((s,k)=>[-1,1].forEach((q,j)=>brett(22+k*2+j,spiegel([[ZI,0],[ZI,.075],[ZI-.005,.075],[ZI-.005,.005],[ZI-.05,.005],[ZI-.05,0]],s),Z,Y,[0,1],-(q*.436)-.025,.05,{can:1})));
  // Schlossschrauben mit Scheibe und Mutter, Schraubenkopf außen
  const dreh=(p,n=40)=>new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r*S,y*S)),n).rotateX(Math.PI/2);
  const schraube=(id,x,y,s,za,zi,mutter)=>{const g=new T.Group();
    mesh(g,id,dreh([[.0055,zi-.016],[.0055,za],[.0135,za],[.0125,za+.004],[.008,za+.007],[0,za+.008]]),{can:1});mesh(g,id,dreh([[0,zi-.016],[.0055,zi-.016]]),{can:1});
    if(mutter){mesh(g,id,dreh([[.0055,zi-.003],[.017,zi-.003],[.017,zi],[.0055,zi]]),{can:1});mesh(g,id,dreh([[0,zi-.013],[.012,zi-.013],[.012,zi-.003]],6),{can:1})}
    g.position.set(x*S,y*S,0);if(s<0)g.rotation.y=Math.PI;obj.add(g)};
  for(const s of[1,-1]){const o=s>0?30:40;[-1,1].forEach((q,j)=>{schraube(o+j,q*.139,.641,s,ZB,ZI,1);schraube(o+2+j,q*.334,.362,s,ZB,ZI,1);schraube(o+4+j,q*.255,.296,s,ZB,ZI,1);schraube(o+8+j,q*.438,.033,s,ZL,ZI-.005,1)});
    schraube(o+6,0,.356,s,ZB,ZL-.04,0);schraube(o+7,0,.292,s,ZB,ZL-.04,0)}
  // Betonplatte
  brett(100,re(-1.12,1.12,-.86,.86),Z,X,[1,0],-.06,.06,{},env);
  root.add(obj,env);root.updateMatrixWorld(true);
  return{titel:'Picknicktisch',schluessel:'picknicktisch-v1',datei:'picknicktisch',groesse:10.6,objekt:obj,umgebung:env,umgebungSichtbar:c=>c.position.y>.2,root,
    axes:[[V(0,0,-5),V(0,0,5)],[V(0,-.3,ZB*S),V(0,3.4,ZB*S)]]};
}});
