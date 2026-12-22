/* Sacul de box din prima zonă: desenat pe loc cu three.js, fără poze generate. */
(async function(){
  const cv=document.getElementById('scena'),loc=document.getElementById('loc-sac');
  /* fără 3D rămâne poza sacului, iar jocul merge la fel */
  const fara=()=>{},rasufla=()=>new Promise(r=>setTimeout(r));
  if(!window.THREE)return fara();
  let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return fara()}
  const linistit=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const logo=new Image();logo.src='img/logo.webp?v=0c13b8d5';
  await Promise.all([logo.decode().catch(()=>{}),document.fonts.load('400 100px "Bebas Neue"','GORILA').catch(()=>{})]);

  R.setClearColor(0,0);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.92;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.1,60);

  /* reflexiile din piele: tuburi de lumină albe și vișinii */
  const env=new THREE.Scene();
  const tub=(x,y,z,w,h,c,p)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(p),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
  tub(-5,1,3.2,.7,7,0xfff2ee,9);tub(5,0,-.6,1.5,8,0xff1c50,14);tub(-4.5,0,-3,1.4,8,0xff1c50,9);tub(0,6,2,5,1,0xffffff,4);tub(3.4,-1,6,.25,5,0xffd9de,2.2);
  const reflexii=()=>{const pm=new THREE.PMREMGenerator(R);sc.environment=pm.fromScene(env,.015).texture;pm.dispose()};reflexii();

  /* pielea sacului */
  const H=2.35,RA=.5,W=2048,Hc=1536,pan=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
  await rasufla();
  const [c1,g]=pan(W,Hc);
  g.fillStyle='#17100f';g.fillRect(0,0,W,Hc);
  g.fillStyle='#74091f';g.fillRect(0,96,W,150);g.fillRect(0,Hc-210,W,96);
  const lw=430,lh=lw*529/536;g.drawImage(logo,W/2-lw/2,350,lw,lh);
  g.fillStyle='#F4F1EE';g.textAlign='center';g.textBaseline='alphabetic';
  g.font='400 190px "Bebas Neue"';g.fillText('GORILLA',W/2,960);
  g.font='400 137px "Bebas Neue"';g.fillText('FIGHT CLUB',W/2,1080);
  /* urme de uzură */
  g.globalCompositeOperation='multiply';
  for(let i=0;i<260;i++){g.fillStyle='rgba(20,10,10,'+Math.random()*.22+')';g.beginPath();g.ellipse(Math.random()*W,300+Math.random()*900,4+Math.random()*50,2+Math.random()*10,Math.random()*3,0,7);g.fill()}
  g.globalCompositeOperation='source-over';
  const [cn,gn]=pan(256,256);gn.fillStyle='#808080';gn.fillRect(0,0,256,256);
  for(let i=0;i<5200;i++){const k=90+Math.random()*90|0;gn.fillStyle='rgba('+k+','+k+','+k+',.5)';gn.beginPath();gn.arc(Math.random()*256,Math.random()*256,.8+Math.random()*2.4,0,7);gn.fill()}
  await rasufla();
  const [c2,b]=pan(W,Hc);b.fillStyle=b.createPattern(cn,'repeat');b.fillRect(0,0,W,Hc);
  for(const y of[96,246,Hc-210,Hc-114]){b.fillStyle='#000';b.fillRect(0,y-3,W,7);b.fillStyle='#fff';for(let x=0;x<W;x+=22){b.fillRect(x,y-15,13,4);b.fillRect(x,y+13,13,4)}}
  const tx=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
  const harta=tx(c1);harta.encoding=THREE.sRGBEncoding;
  const u={uHit:{value:new THREE.Vector3(0,0,.5)},uDent:{value:0}};
  const piele=new THREE.MeshPhysicalMaterial({map:harta,bumpMap:tx(c2),bumpScale:.006,roughness:.43,metalness:0,clearcoat:.35,clearcoatRoughness:.35,envMapIntensity:1});
  piele.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='uniform vec3 uHit;uniform float uDent;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat dd=distance(position,uHit);transformed-=normalize(vec3(position.x,0.,position.z)+1e-5)*uDent*exp(-dd*dd*9.);')};
  const pr=[];pr.push(new THREE.Vector2(.001,-H/2));
  for(let i=0;i<=10;i++){const a=i/10*Math.PI/2;pr.push(new THREE.Vector2(RA-.09+Math.sin(a)*.09,-H/2+.09-Math.cos(a)*.09))}
  for(let i=1;i<60;i++){const t=i/60,y=-H/2+.09+t*(H-.18);pr.push(new THREE.Vector2(RA+Math.sin(t*Math.PI)*.022-(t>.86?(t-.86)*.12:0),y))}
  for(let i=0;i<=10;i++){const a=i/10*Math.PI/2;pr.push(new THREE.Vector2(RA-.107+Math.cos(a)*.09,H/2-.09+Math.sin(a)*.09))}
  pr.push(new THREE.Vector2(.001,H/2));
  const geo=new THREE.LatheGeometry(pr,96),po=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<po.count;i++)uv.setY(i,(po.getY(i)+H/2)/H);
  const sac=new THREE.Mesh(geo,piele);sac.rotation.y=Math.PI;

  /* lanțul */
  const PIV=2.75,L=PIV-(-.18),pend=new THREE.Group(),corp=new THREE.Group();pend.position.y=PIV;corp.position.y=-L;corp.add(sac);pend.add(corp);
  const lume=new THREE.Group();lume.add(pend);sc.add(lume);
  const otel=new THREE.MeshStandardMaterial({color:0xa9a3a4,metalness:1,roughness:.28,envMapIntensity:1.3});
  const za=new THREE.TorusGeometry(.036,.0105,8,18);za.scale(1,1.45,1);
  const lant=(a,z)=>{const d=z.clone().sub(a),n=Math.round(d.length()/.077);for(let i=0;i<n;i++){const m=new THREE.Mesh(za,otel);m.position.copy(a).addScaledVector(d,(i+.5)/n);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());m.rotateY(i%2?Math.PI/2:0);corp.add(m)}};
  const nod=new THREE.Vector3(0,H/2+.5,0);
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;lant(new THREE.Vector3(Math.cos(a)*.4,H/2-.01,Math.sin(a)*.4),nod)}
  lant(nod,new THREE.Vector3(0,L+1,0));
  const inel=new THREE.Mesh(new THREE.TorusGeometry(.07,.017,10,28),otel);inel.position.copy(nod);corp.add(inel);

  /* lumini */
  const sus=new THREE.SpotLight(0xfff0ea,3.2,14,.5,.8,1.2);sus.position.set(-1.1,4.6,3.6);sus.target.position.set(0,-.2,0);
  const dr=new THREE.PointLight(0xff1744,3,9,1.6),st=new THREE.PointLight(0xc4123f,2,9,1.6);dr.position.set(1.7,.3,-.5);st.position.set(-1.8,-.4,-.7);
  lume.add(sus,sus.target,dr,st);

  await rasufla();
  /* hexagonul de neon din spate */
  /* lumina se adună peste ce e în spate, fără să acopere titlul de sub canvas */
  const ADUNA={blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor};
  const lumina=s=>{s.fragmentShader=s.fragmentShader.replace('#include <premultiplied_alpha_fragment>','gl_FragColor.rgb*=gl_FragColor.a;gl_FragColor.a=min(1.,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)));')};
  const plan=(w,h,c,z)=>{const hr=tx(c);hr.encoding=THREE.sRGBEncoding;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:hr,transparent:true,...ADUNA,depthWrite:false,toneMapped:false}));m.material.onBeforeCompile=lumina;m.position.z=z;return m};
  const [ch,q]=pan(1024,1024);q.lineJoin='round';
  const hex=(r)=>{q.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;q[i?'lineTo':'moveTo'](512+Math.cos(a)*r,512+Math.sin(a)*r)}q.closePath()};
  const gr=q.createRadialGradient(512,512,0,512,512,512);gr.addColorStop(0,'rgba(129,18,37,.62)');gr.addColorStop(.55,'rgba(110,10,34,.24)');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(0,0,1024,1024);
  for(const[bl,lw2,co]of[[110,16,'rgba(200,14,60,.5)'],[50,13,'rgba(230,24,72,.7)'],[18,10,'#ff2a5c'],[4,4,'#ff9db3']]){q.shadowBlur=bl;q.shadowColor='#e01648';q.strokeStyle=co;q.lineWidth=lw2;hex(318);q.stroke()}
  const neon=plan(5.1,5.1,ch,-1.5);neon.position.y=-.14;neon.scale.setScalar(.94);lume.add(neon);
  /* hexagonul se aprinde de sus, în sensul acelor de ceas, pe măsură ce aduni puncte */
  const uP={value:1.02};
  neon.material.customProgramCacheKey=()=>'neon';
  neon.material.onBeforeCompile=s=>{lumina(s);/* neonul rămâne mereu în spate, chiar când sacul se leagănă până la el */s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z=gl_Position.w*.9999;');s.uniforms.uP=uP;s.fragmentShader='uniform float uP;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec2 cc=vUv-.5;float an=atan(cc.x,cc.y)/6.2831853;an=an<0.?an+1.:an;float aprins=mix(.2,1.,1.-smoothstep(uP-.006,uP+.006,an)),plin=.3+.7*clamp(uP,0.,1.);diffuseColor.rgb*=mix(plin,aprins,smoothstep(.2,.25,max(abs(cc.x),max(abs(cc.x*.5+cc.y*.866),abs(cc.x*.5-cc.y*.866)))));')};
  /* conul de lumină */
  const [cc,k]=pan(256,512);const im=k.createImageData(256,512);
  for(let y=0;y<512;y++)for(let x=0;x<256;x++){const t=y/511,w=.1+t*.36,d=Math.abs(x/255-.5)/w,a=Math.max(0,1-d*d)*(1-t)*64+(Math.random()-.5)*3,i=(y*256+x)*4;im.data[i]=a;im.data[i+1]=a*.82;im.data[i+2]=a*.84;im.data[i+3]=255}
  k.putImageData(im,0,0);const con=plan(3.8,4.4,cc,.62);con.position.y=.7;con.material.depthTest=false;/* altfel taie sacul când se leagănă */lume.add(con);
  /* praful */
  const N=150,pp=new Float32Array(N*3),pv=[];for(let i=0;i<N;i++){pp.set([(Math.random()-.5)*3.4,(Math.random()-.5)*4,(Math.random()-.5)*2.2],i*3);pv.push([0,0,0])}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));
  const praf=new THREE.Points(pg,new THREE.PointsMaterial({color:0xffc9d2,size:.014,transparent:true,opacity:.55,depthWrite:false}));lume.add(praf);

  /* scântei și unda de șoc de la lovitură */
  const M=220,sp=new Float32Array(M*3).fill(99),sv=Array.from({length:M},()=>[0,0,0,0]);let si=0;
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
  const scantei=new THREE.Points(sg,new THREE.PointsMaterial({color:0xff5a7d,size:.034,transparent:true,...ADUNA,depthWrite:false}));scantei.material.onBeforeCompile=lumina;scantei.frustumCulled=false;lume.add(scantei);
  function arunca(x,y,z,cate,f){for(let i=0;i<cate;i++){const j=si++%M,a=Math.random()*6.283,r=(.3+Math.random())*f;sp.set([x,y,z],j*3);sv[j]=[Math.cos(a)*r,Math.sin(a)*r+.5*f,(Math.random()*.9)*f,.5+Math.random()*.6]}}
  const [cu,qu]=pan(256,256);qu.strokeStyle='#ff6d8d';qu.shadowColor='#ff2a5c';qu.shadowBlur=18;qu.lineWidth=7;qu.beginPath();qu.arc(128,128,96,0,7);qu.stroke();
  const unda=plan(1,1,cu,.8);unda.material.opacity=0;unda.material.depthTest=false;lume.add(unda);

  /* marginile scenei se topesc direct în desen: o mască CSS peste canvas ar încetini Safari la fiecare cadru */
  const margini={value:new THREE.Vector4(-2,-1,.78,1)};
  const topire=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{m:margini},transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcAlphaFactor,
    vertexShader:'varying float y;void main(){y=.5-position.y*.5;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform vec4 m;varying float y;void main(){gl_FragColor=vec4(0.,0.,0.,clamp((y-m.x)/(m.y-m.x),0.,1.)*clamp((m.w-y)/(m.w-m.z),0.,1.));}'}));
  topire.frustumCulled=false;topire.renderOrder=999;sc.add(topire);

  /* sacul se așază în locul rezervat lui în pagină (#loc-sac), oricât de mare e ecranul */
  let finete=Math.min(devicePixelRatio,2),marime='';
  function masoara(){
    const w=cv.clientWidth,h=cv.clientHeight,zona=loc.clientHeight,m=[w,h,zona,finete].join();if(!w||!zona||m===marime)return false;marime=m;
    R.setPixelRatio(finete);R.setSize(w,h,false);
    const px=zona/3.02,vh=h/px;cam.aspect=w/h;cam.position.set(0,0,vh/2/Math.tan(12*Math.PI/180));cam.updateProjectionMatrix();
    baza=(h/2-loc.offsetTop-zona/2)/px-.08;lume.position.set(0,baza,0);
    const cap=parseFloat(getComputedStyle(loc.parentNode).getPropertyValue('--cap'))||0;margini.value.set(...(cap?[(cap-6)/h,(cap+26)/h,.85,1]:[-2,-1,.78,1]));return true;
  }
  let baza=0,renuntat=false;
  let ax=0,az=0,ay=0,vx=0,vz=0,vy=0,dent=0,fl=0,cald=0,tinta=-.01,tremur=0,und=0,start=0;
  masoara();new ResizeObserver(()=>{if(!renuntat&&masoara())deseneaza()}).observe(loc.parentNode);/* redimensionarea golește canvasul, deci redesenăm pe loc */

  /* k = cât de „ușor” a devenit sacul, de la 0 (greu) la 1 */
  function lovitura(hx,hy,k){
    if(linistit){deseneaza();return}
    const p=.1+k*.5;
    /* pleacă mai ales în spate și revine; lateral și în jurul lui abia se mișcă */
    vx=Math.min(1.1,vx+.95*p);vz-=hx*.4*p;vy+=hx*1.1*p;dent=.05+.1*Math.min(1,k);fl=Math.min(1.5,.2+k*.9);tremur=Math.max(0,k-.5)*.03;
    unda.position.set(hx*.45,hy-.18,.8);und=1;
    arunca(hx*.45,hy-.18,.55,4+Math.round(k*16),.7+k*1.5);
    for(let i=0;i<N;i++){const dx=pp[i*3]-hx*.5,dy=pp[i*3+1]-hy,d=Math.hypot(dx,dy)+.25,f=.5*p/d;pv[i][0]+=dx/d*f;pv[i][1]+=dy/d*f;pv[i][2]+=.25*f}
  }
  const rc=new THREE.Raycaster();
  function raza(e){const r=cv.getBoundingClientRect();rc.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);return rc.intersectObject(sac)[0]}
  window.sac={
    lovitura(hx,hy,k){if(hx===undefined){hx=(Math.random()-.5)*.5;hy=.1;u.uHit.value.set(-hx*RA,.1,-Math.sqrt(1-hx*hx)*RA)}lovitura(hx,hy,k)},
    stare(prog,k){tinta=prog>=1?1.02:prog-.01;cald=k;if(linistit){uP.value=tinta;deseneaza()}},
    aprinde(){start=performance.now();uP.value=1.02;lovitura(.15,0,.5)},
    castig(){fl=2.4;tremur=.06;if(!linistit){vx=1.3;for(let i=0;i<4;i++)arunca((Math.random()-.5)*2,(Math.random()-.5)*2,.4,50,2.6)}}
  };
  /* pointerdown, nu click: prinde și loviturile foarte dese, și două degete */
  cv.addEventListener('pointerdown',e=>{if(renuntat)return;const h=raza(e);if(!h||!window.joc)return;const p=sac.worldToLocal(h.point.clone());u.uHit.value.copy(p);joc.serie();joc.lovit(-p.x/RA,p.y,e.clientX,e.clientY)});
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')cv.style.cursor=raza(e)?'pointer':'default'});

  function deseneaza(ap=1){
    const lum=.55+.45*Math.max(0,Math.min(1,uP.value));
    pend.rotation.set(ax,0,az);corp.rotation.y=ay;u.uDent.value=dent;
    neon.material.opacity=ap*(.9+fl*.4);dr.intensity=ap*(1.9*lum+cald*1.2+fl*6);st.intensity=ap*(1.3*lum+cald*.8+fl*4);piele.envMapIntensity=.2+ap*(.45*lum+fl*.4);sus.intensity=1.2+ap*2;
    unda.material.opacity=und*(.35+cald*.6);unda.scale.setScalar(.35+(1-und)*(1+cald));
    lume.position.set((Math.random()-.5)*tremur,baza+(Math.random()-.5)*tremur,0);
    R.render(sc,cam);
  }
  /* telefonul poate lua memoria grafică paginii cât timp ești în altă aplicație: se vede poza, apoi sacul revine */
  let pierdut=false;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();pierdut=true;document.body.classList.remove('are3d')});
  cv.addEventListener('webglcontextrestored',()=>{if(renuntat)return;pierdut=false;reflexii();marime='';masoara();deseneaza();document.body.classList.add('are3d')});
  /* primul cadru e exact ca în poză, ca schimbul să nu se vadă */
  uP.value=-.01;window.joc&&joc.pregatit();deseneaza();document.body.classList.add('are3d');
  if(linistit)return;
  let vazut=true,ult=performance.now();new IntersectionObserver(e=>vazut=e[0].isIntersecting).observe(cv);
  /* apoi neonul se aprinde și sacul primește prima lovitură */
  uP.value=1.02;start=performance.now()+120;lovitura(.25,0,.5);
  let rar=0,cadre=0,suma=0,greu=0,greuMs=0,ante=ult;
  requestAnimationFrame(function pas(t){
    /* un telefon care nu duce 3D-ul (peste o secundă de cadre foarte lente la rând) rămâne cu poza sacului; jocul merge la fel */
    const d=t-ante;ante=t;if(vazut&&!document.hidden&&d>120&&d<4000){greuMs+=d;if(++greu>=3&&greuMs>1000){renuntat=true;window.sac=undefined;document.body.classList.remove('are3d');return}}else greu=greuMs=0;
    requestAnimationFrame(pas);
    /* când sacul stă, desenăm mai rar; pe un telefon lent scădem finețea, ca mișcarea să rămână lină */
    const sta=Math.abs(vx)+Math.abs(vz)+Math.abs(vy)<.01&&fl<.01&&Math.abs(tinta-uP.value)<.01;if(sta&&(rar=!rar))return;
    if(!sta&&t-ult<200){suma+=t-ult;if(++cadre===40){if(suma/40>24&&finete>1.5){finete=1.5;masoara()}cadre=suma=0}}
    const dt=Math.min(.033,Math.max(0,(t-ult)/1000));ult=t;if(!vazut||pierdut||document.hidden)return;
    /* sacul greu se oprește repede, sacul ușor se leagănă mult */
    const am=3-1.7*cald;
    vx+=(-8.5*ax-am*vx)*dt;vz+=(-8.5*az-am*vz)*dt;vy+=(-3.2*ay-am*vy)*dt;
    ax=Math.max(-.2,Math.min(.36,ax+vx*dt));az=Math.max(-.09,Math.min(.09,az+vz*dt));ay=Math.max(-.4,Math.min(.4,ay+vy*dt));
    dent*=Math.exp(-dt*7);fl*=Math.exp(-dt*3.4);tremur*=Math.exp(-dt*9);und*=Math.exp(-dt*6);
    const s=(t-start)/1000;if(s>1.1)uP.value+=(tinta-uP.value)*(1-Math.exp(-dt*(tinta<uP.value?3.2:11)));
    for(let i=0;i<N;i++){const v=pv[i];for(let j=0;j<3;j++){pp[i*3+j]+=v[j]*dt;v[j]*=.965}pp[i*3+1]-=.03*dt;if(pp[i*3+1]<-2)pp[i*3+1]=2}
    for(let i=0;i<M;i++){const v=sv[i];if(v[3]<=0)continue;v[3]-=dt;v[1]-=3.4*dt;for(let j=0;j<3;j++)sp[i*3+j]+=v[j]*dt;if(v[3]<=0)sp[i*3]=99}
    pg.attributes.position.needsUpdate=sg.attributes.position.needsUpdate=true;
    deseneaza(s<.12?.35:s<.2?1:s<.32?.4:s<.42?1:s<.5?.6:1);/* neonul pâlpâie o dată la pornire */
  });
})();
