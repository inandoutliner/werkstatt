// Armlehnstuhl aus Stahlrohr und Schichtholz. Maße aus fünf Fotos zurückgerechnet, Sitzbreite = 4,36 Einheiten.
// y oben (Boden bei y=0), Vorderkante bei +z, spiegelgleich in x.
(self.MODELLE??=[]).push({id:'armlehnstuhl',name:'Armlehnstuhl',beschreibung:'Zeichnung des Armlehnstuhls aus Stahlrohr und Schichtholz, drehbar',start:'Von vorne rechts',format:'hoch',
  blatt:(w,h)=>w<h?h/w:w>h?1.12:1.05,
  ansichten:{'Von vorne rechts':[35,22,15.3],'Von der Seite':[82,16,15.3],'Von vorne oben':[0,52,15.3],'Von hinten rechts':[140,16,15.3],'Von hinten':[184,6,15.3],'Frontal':[0,0,15.3],'Seite':[90,0,15.3],'Von oben':[0,88,13],'Isometrie':[45,35,15.3],'Von unten':[150,-35,15.3]},
  anleitung:[['Rückenlehne',1,[['8-11',0,4,0,{p:[[-1.3,6.3,-1.6],[1.3,6.3,-1.6]]}]]],['Sitz',1,[[7,0,3.4,.3,{p:[[-1.2,4.2,.3],[1.2,4.2,.3]]}]]],['Gestell',1,[['1 4']]],
    ['Hinterbein',2,[[2,2.4,0,0,{p:[[1.02,3.76,.27]]}],[3,-2.4,0,0,{p:[[-1.02,3.76,.27]]}]]],['Bügel mit Strebe',1,[['5 6',0,0,-3.4,{p:[[0,3.98,-.72]]}]]]],
  bau(T){
  const {V,lerp,add,kurve,rohr,umriss,abstand,blech}=HILFE(T),root=new T.Group(),obj=new T.Group(),env=new T.Group(),q=.115;
  const spiegel=(l,s)=>l.map(([x,y,z,r])=>[V(s*x,y,z),r]);
  // Gestell: ein Rohr vom rechten Vorderfuß über die Armlehnen hinter der Lehne herum zum linken, Füße verjüngt
  const R=1.87,LZ=y=>-2.158-.344*(y-5.71),ZM=LZ(6.3)+R,ra=R+.085+q,bogen=(g,y)=>[ra*Math.sin(g*Math.PI/180),y,ZM-ra*Math.cos(g*Math.PI/180),q];
  const halb=[[2.29,0,1.99,.072],[2.305,.6,1.96,.09],[2.32,1.52,1.93,q],[2.34,3.18,1.94,q],[2.35,4.63,1.92,q],[2.37,5.2,1.88,q],[2.38,5.64,1.8,q],[2.38,5.95,1.57,q],[2.37,6.1,1.13,q],[2.32,6.14,.35,q],[2.21,6.18,-.35,q],bogen(76,6.21),bogen(58,6.24),bogen(38,6.27),bogen(19,6.3)];
  add(obj,1,rohr([...spiegel(halb,1),[V(...bogen(0,6.3)),q],...spiegel([...halb].reverse(),-1)],420,40));
  // Hinterbeine, laufen unter dem Sitz bis zur vorderen Querstange (vorderer Teil geschätzt)
  const quer=(id,a,b,r)=>add(obj,id,rohr([[V(...a),r],[V(...a).lerp(V(...b),.5),r],[V(...b),r]],8,32));
  for(const s of[1,-1]){
    add(obj,s>0?2:3,rohr(spiegel([[1.6,0,-2.43,.12],[1.56,1.03,-2.31,.12],[1.47,2.18,-1.86,.12],[1.24,3.28,-.77,.12],[1.02,3.76,.27,.12],[.9,3.96,1.1,.12],[.86,3.98,1.86,.12]],s),120,40));
  }
  quer(4,[-2.3,3.98,1.9],[2.3,3.98,1.9],.1);
  // hinterer Bügel, sitzt auf den Hinterbeinen und trägt den Sitz
  const bg=[[1.2,3.36,-.66,.06],[1.19,3.75,-.71,.06],[1.17,3.92,-.72,.06],[1.08,3.98,-.72,.06],[.5,3.98,-.72,.06]];
  add(obj,5,rohr([...spiegel(bg,1),...spiegel([...bg].reverse(),-1)],160,28));
  // Strebe vom Bügel zur Lehne, mit Lasche und Schraube
  add(obj,6,rohr([[0,3.88,-.72],[0,3.82,-1.2],[0,3.82,-1.5],[0,3.95,-1.88],[0,4.34,-2.27],[0,4.95,-2.47],[0,5.55,-2.43],[0,5.88,-2.35]].map(p=>[V(...p),.062]),120,28));
  // Maserung läuft im Objektraum entlang y: Geometrie drehen, Mesh zurückdrehen
  const maser=(m,ax)=>{const w=ax==='x'?-Math.PI/2:Math.PI/2;m.geometry[ax==='x'?'rotateX':'rotateZ'](w);m.rotation[ax]=-w};
  // Sitz: Schichtholz, vorne nach unten gerollt, in der Mitte leicht gemuldet. Profil [z,y] nach Bogenlänge
  const pr=[[2.09,3.55],[2.12,3.72],[2.13,3.92],[2.09,4.08],[1.97,4.18],[1.75,4.215],[1.3,4.21],[.4,4.195],[-.7,4.18],[-1.8,4.17]];
  let L=0;const tab=pr.map((p,i)=>{if(i)L+=Math.hypot(p[0]-pr[i-1][0],p[1]-pr[i-1][1]);return[L,...p]}),prof=kurve(tab);
  const vz=z=>{let a=tab[4][0],b=L;for(let i=0;i<40;i++){const m=(a+b)/2;prof(m)[0]>z?a=m:b=m}return a},v0=tab[0][0]+.17;
  const mulde=(x,z)=>.13*Math.exp(-(((x/1.15)**2+((z+.1)/1.05)**2)**1.5));
  const sh=[[0,v0],[1.2,v0],[1.72,v0+.05],[2.0,v0+.17],[2.14,v0+.36],[2.18,tab[4][0]],[2.185,vz(1.4)],[2.17,vz(.9)],[2.07,vz(0)],[1.88,vz(-.55)],[1.55,vz(-1.03)],[1.05,vz(-1.42)],[.52,vz(-1.63)],[0,vz(-1.69)]];
  const rund=h=>abstand(umriss([...h,...h.slice(1,-1).reverse().map(([x,v])=>[-x,v])],360)),sr=rund(sh);
  maser(add(obj,7,blech({pos:(x,v)=>{const [z,y]=prof(v);return V(x,y-mulde(x,z)-.055,z)},F:sr,u:[-2.3,2.3],v:[0,L],nu:120,nv:130,d:.11}),{wood:1}),'x');
  // Lehne: Schichtholz als Zylinderbogen (Radius R), nach hinten geneigt. Umriss in Bogenmaß und Höhe
  const lh=[[0,7.06],[.45,7.04],[.85,6.97],[1.13,6.84],[1.29,6.62],[1.31,6.35],[1.18,6.09],[.95,5.9],[.6,5.78],[.3,5.73],[0,5.71]].map(([a,y])=>[a*R,y]);
  const lr=rund(lh);
  maser(add(obj,8,blech({pos:(u,y)=>V(R*Math.sin(u/R),y,LZ(y)+R*(1-Math.cos(u/R))),F:lr,u:[-2.6,2.6],v:[5.6,7.1],nu:150,nv:60,d:.17}),{wood:1}),'z');
  // Schraubenlöcher in der Lehne, Lasche und Mutter hinten
  const flaeche=(a,y,ab,id,r,h)=>{const g=new T.CylinderGeometry(r,r,h,28);g.rotateX(Math.PI/2);g.rotateX(.33);g.rotateY(-a);const n=V(Math.sin(a),0,-Math.cos(a));g.translate(R*Math.sin(a)+n.x*ab,y,LZ(y)+R*(1-Math.cos(a))+n.z*ab);add(obj,id,g)};
  flaeche(.63,6.27,-.085,9,.05,.03);flaeche(-.63,6.27,-.085,9,.05,.03);flaeche(0,6.06,-.085,9,.04,.03);
  flaeche(0,6.03,.165,11,.05,.06);
  const la=new T.BoxGeometry(.18,.5,.05);la.rotateX(.33);la.translate(0,6.07,LZ(6.07)-.12);add(obj,10,la);
  const g=new T.CylinderGeometry(3.7,3.7,.1,96);g.translate(0,-.05,-.2);add(env,100,g);
  root.add(obj,env);root.updateMatrixWorld(true);
  return{titel:'Armlehnstuhl',datei:'armlehnstuhl',groesse:9,objekt:obj,umgebung:env,umgebungSichtbar:c=>c.position.y>.3,root,axes:[[V(0,-.6,-.3),V(0,7.8,-.3)]]};
}});
