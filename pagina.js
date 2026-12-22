/* Jocul. Sacul pornește greu: o lovitură rară abia îl mișcă. Loviturile dese îl „încălzesc”, devine ușor și fiecare aduce mai mult.
   Punctele câștigate nu se pierd. Reducerea vine când are și 5 puncte, și emailul, în orice ordine. */
const joc=window.joc=(function(){
  const $=i=>document.getElementById(i),TINTA=5;
  let k=0,p=0,ultima=0,lovituri=0,email=false,castigat=false,mers=false,kv=0;
  const linistit=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ian=()=>document.body.dataset.luna==='ian';
  function spune(){
    const mai=TINTA-Math.floor(p+1e-6);
    $('stare').textContent=castigat?'K.O.! Reducerea e a ta':!lovituri?'Lovește sacul':k<.3?'E greu. Mai repede!':k<.7?'Începe să cedeze':'Acum merge! Nu te opri';
    $('mai').textContent=castigat?(email?'Ți-o trimitem pe email':'Lasă emailul și ți-o trimitem'):!lovituri?TINTA+' puncte și ai reducerea':mai===1?'Încă un punct până la reducere':'Încă '+mai+' puncte până la reducere';
    [...$('trepte').children].forEach((t,j)=>{const u=Math.max(0,Math.min(1,p-j));t.style.setProperty('--u',u);t.classList.toggle('plin',u>.999)});
  }
  function plus(x,y,cat){
    if(linistit)return;document.querySelectorAll('.plus').forEach(e=>e.remove());const r=$('sus').getBoundingClientRect(),e=document.createElement('span');e.className='plus';e.setAttribute('aria-hidden','true');e.textContent=cat;
    e.style.left=(x-r.left)+'px';e.style.top=(y-r.top)+'px';$('sus').append(e);setTimeout(()=>e.remove(),800);
  }
  function lovit(hx,hy,x,y){
    const t=performance.now();if(t-ultima<45)return;
    if(!ian()){ultima=t;window.sac&&sac.lovitura(hx,hy,.8);return}
    ultima=t;lovituri++;k=Math.min(1,k+.06);
    const inainte=Math.floor(p+1e-6);
    if(!castigat)p=Math.min(TINTA,p+.13+.23*k*k);
    const acum=Math.floor(p+1e-6);
    window.sac&&(sac.stare(p/TINTA,k),sac.lovitura(hx,hy,k));
    navigator.userActivation?.hasBeenActive&&navigator.vibrate?.(10+k*16);
    if(acum>inainte){
      $('puncte').textContent=acum;$('anunt').textContent=acum+' din '+TINTA+' puncte';
      const l=$('lov');l.classList.remove('salt');void l.offsetWidth;l.classList.add('salt');
      if(x===undefined){const r=$('loc-sac').getBoundingClientRect();x=r.left+r.width/2+(Math.random()-.5)*90;y=r.top+r.height*.5}
      plus(x,y,acum);if(acum>=TINTA)castig();
    }
    spune();porneste();
  }
  function castig(){castigat=true;$('lov').classList.add('castig');window.sac&&sac.castig();navigator.userActivation?.hasBeenActive&&navigator.vibrate?.([40,40,90]);$('anunt').textContent=TINTA+' din '+TINTA+' puncte. Ai câștigat reducerea.';arata();
    if(!email){$('f1').classList.add('atentie');setTimeout(()=>$('f1').classList.remove('atentie'),2100)}}
  /* cât timp nu lovești, sacul se face la loc greu */
  function porneste(){if(mers)return;mers=true;let v=performance.now();requestAnimationFrame(function pas(t){
    const dt=Math.min(.1,Math.max(0,(t-v)/1000));v=t;if(t-ultima>160)k=Math.max(0,k-.38*dt);
    const kr=Math.round(k*12)/12;if(kr!==kv)$('lov').style.setProperty('--k',kv=kr);window.sac&&sac.stare(p/TINTA,k);if(t-ultima>400)spune();
    if(k>0)requestAnimationFrame(pas);else mers=false})}
  function card(id,dupa){let d=$(id);if(!d){d=document.createElement('div');d.id=id;d.className='gata ian';d.tabIndex=-1;dupa.after(d)}
    d.innerHTML=(castigat?'<h3>Reducerea e a ta</h3><p>Ți-o trimitem pe email, împreună cu oferta de început.</p><p><span class="gol">Valoarea reducerii: de stabilit</span></p>'
      :'<h3>Ești pe listă</h3><p>Îți trimitem oferta de început înainte să deschidem. Fă 5 puncte la sac și primești și reducerea.</p>'+'<p class="la-sac"><a href="#sus">Lovește sacul</a></p>')
      +'<p class="mic">Aceasta e o propunere: datele nu au fost trimise și nici salvate.</p>';return d}
  function arata(){
    $('f1').hidden=$('f2').hidden=email;
    $('promis').hidden=$('txt2').hidden=email;
    if(email){card('gata1',$('f1'));card('gata2',$('f2'))}else{$('gata1')?.remove();$('gata2')?.remove()}
    $('promis').innerHTML=castigat?'<b>Ai câștigat reducerea.</b> Scrie emailul și ți-o trimitem, cu tot cu ofertă.':'Lasă emailul și primești oferta de început. <b>Fă 5 puncte la sac și ai și o reducere.</b>';
    $('txt2').textContent=castigat?'Ai câștigat reducerea. Scrie emailul și ți-o trimitem, împreună cu oferta de început.':'Lasă-ne emailul și primești oferta de început înainte să deschidem.';
    const c=castigat?'Trimite-mi reducerea':'Trimite-mi oferta';
    document.querySelectorAll('#f1 .cta,#f2 .cta').forEach(b=>b.textContent=c);
    dispatchEvent(new Event('joc'));
    $('cta-jos').textContent=email&&!castigat?'Câștigă reducerea':email?'Reducerea e a ta':c;
    spune();
  }
  /* duce omul la formularul lunii, cu tastatura deschisă */
  function laFormular(){const f=$(ian()?'f1':'f3'),c=f.hidden?document.querySelector('.erou .gata.'+(ian()?'ian':'feb')):f;if(!c)return;c.scrollIntoView({block:'center'});if(!f.hidden)f.querySelector('input').focus({preventScroll:true})}
  $('jos').querySelector('a').addEventListener('click',e=>{if(ian()&&email&&!castigat)return;e.preventDefault();laFormular()});
  $('lov').addEventListener('click',()=>castigat&&!email&&performance.now()-ultima>900?laFormular():lovit());
  [...$('trepte').children].forEach((t,j)=>{t.style.setProperty('--h',9+j*2.7+'px');t.style.setProperty('--j',j)});
  arata();
  /* Pe sac, degetul lovește: pagina stă pe loc chiar dacă degetul alunecă sau lovești cu două degete.
     Doar o tragere lungă, când nu ești în mijlocul unei serii, derulează pagina. */
  const cv=$('scena'),DERUL=48;let peSac=false,ser=0,tS=0,y0=0,yA=0,tA=0,vit=0,trage=false;
  const serie=()=>{const t=performance.now();ser=t-tS<900?ser+1:1;tS=t;peSac=true};
  const muta=(top,behavior)=>scrollBy({top,behavior});
  cv.addEventListener('pointerdown',()=>{if(!trage)peSac=false},true);
  cv.addEventListener('touchstart',e=>{if(!peSac)return;if(e.cancelable)e.preventDefault();y0=yA=e.touches[0].clientY;tA=e.timeStamp;vit=0;trage=false},{passive:false});
  cv.addEventListener('touchmove',e=>{
    if(!peSac)return;if(e.cancelable)e.preventDefault();const y=e.touches[0].clientY;
    if(!trage){if(ser>1||e.touches.length>1||Math.abs(y-y0)<DERUL)return;trage=true;yA=y;tA=e.timeStamp;return}
    const d=yA-y;vit=d/Math.max(1,e.timeStamp-tA);yA=y;tA=e.timeStamp;muta(d,'instant')},{passive:false});
  const gata=e=>{if(e.touches.length)return;if(trage){ser=0;if(Math.abs(vit)>.2)muta(Math.max(-900,Math.min(900,vit*320)),'smooth')}peSac=trage=false};
  cv.addEventListener('touchend',gata);cv.addEventListener('touchcancel',gata);
  /* până vine sacul 3D, loviturile pe poză se pun la fel */
  cv.addEventListener('pointerdown',e=>{
    if(window.sac)return;const z=$('loc-sac').getBoundingClientRect(),dx=(e.clientX-z.left-z.width/2)/z.height,dy=(e.clientY-z.top-z.height/2)/z.height;
    if(Math.abs(dx)>.18||dy<-.38||dy>.44)return;serie();lovit(dx/.17,-dy*3,e.clientX,e.clientY);
    const i=$('sac-poza');i.classList.remove('lovita');void i.offsetWidth;i.classList.add('lovita')});
  return{lovit,serie,liber:()=>email&&ian(),gata:()=>email&&castigat&&ian(),pregatit(){window.sac.stare(p/TINTA,k)},
    areEmail(f){email=true;arata();$(f.id==='f1'?'gata1':'gata2').focus({preventScroll:true});window.sac&&sac.lovitura(undefined,undefined,.9)},
    deLaCapat(){k=p=lovituri=0;email=castigat=false;$('puncte').textContent=0;$('anunt').textContent='';$('lov').classList.remove('castig','salt');$('lov').style.setProperty('--k',kv=0);arata();window.sac&&sac.stare(0,0)}};
})();

/* luna afișată + formularele. Versiunea de propunere nu trimite și nu salvează nimic. */
(function(){
  const $=i=>document.getElementById(i);
  function luna(l){
    document.body.dataset.luna=l;
    $('b-ian').setAttribute('aria-pressed',l==='ian');
    $('b-feb').setAttribute('aria-pressed',l==='feb');
    dispatchEvent(new Event('joc'));
  }
  $('b-ian').onclick=()=>{luna('ian');history.replaceState(null,'','#ianuarie');scrollTo(0,0);joc.deLaCapat();window.sac&&sac.aprinde()};
  $('b-feb').onclick=()=>{luna('feb');history.replaceState(null,'','#februarie');scrollTo(0,0);window.sac&&sac.aprinde()};
  if(location.hash==='#februarie')luna('feb');
  addEventListener('hashchange',()=>{if(/^#(ianuarie|februarie)$/.test(location.hash)){luna(location.hash==='#februarie'?'feb':'ian');scrollTo(0,0);window.sac&&sac.aprinde()}});

  function verifica(f){
    const e=f.elements,er=[];
    const pune=(c,bun,txt)=>{c.setAttribute('aria-invalid',!bun);if(!bun)er.push([c,txt])};
    if(e.email)pune(e.email,/^\S+@\S+\.\S{2,}$/.test(e.email.value.trim()),'Scrie adresa completă, de exemplu nume@gmail.com.');
    if(e.nume)pune(e.nume,e.nume.value.trim().length>1,'Scrie-ți numele.');
    if(e.telefon)pune(e.telefon,e.telefon.value.replace(/\D/g,'').length>=10,'Scrie numărul de telefon complet, cu 10 cifre.');
    pune(e.acord,e.acord.checked,'Bifează acordul, altfel nu avem voie să te contactăm.');
    return er;
  }
  document.querySelectorAll('form').forEach(f=>{
    const g=f.querySelector('.gres');
    f.addEventListener('submit',ev=>{
      ev.preventDefault();
      const er=verifica(f);
      g.hidden=!er.length;g.textContent=er.map(x=>x[1]).join(' ');
      if(er.length){er[0][0].focus();return}
      /* La construcția finală: aici pleacă emailul în listă și se numără conversia Google Ads, doar cu acordul pentru cookie-uri. */
      if(f.id==='f3'){
        const d=document.createElement('div');d.className='gata feb';d.tabIndex=-1;
        d.innerHTML='<h3>Am primit cererea</h3><p>Te contactăm ca să stabilim ora clasei de probă.</p><p class="mic">Aceasta e o propunere: datele nu au fost trimise și nici salvate.</p>';
        f.reset();f.after(d);f.hidden=true;d.focus({preventScroll:true});window.sac&&sac.lovitura(0,.1,1);return;
      }
      f.reset();joc.areEmail(f);
    });
    f.addEventListener('input',()=>{if(!g.hidden){const er=verifica(f);g.hidden=!er.length;g.textContent=er.map(x=>x[1]).join(' ')}});
  });

  const v={sus:true,final:false,f1:false,f3:false};
  /* butonul fix: ascuns când formularul e pe ecran, cât joacă după email și după ce are tot */
  const bara=()=>$('jos').classList.toggle('on',!v.f1&&!v.f3&&!v.final&&!joc.gata()&&!(joc.liber()&&v.sus));
  addEventListener('joc',bara);
  const io=new IntersectionObserver(es=>{es.forEach(x=>v[x.target.id]=x.isIntersecting);bara()},{rootMargin:'0px 0px -60px'});
  ['sus','f1','f3'].forEach(i=>io.observe($(i)));io.observe($('final'));
})();

/* sacul 3D se încarcă ultimul, după ce pagina e deja pe ecran */
(function(){
  /* fără placă grafică, 3D-ul ar bloca pagina: rămâne poza sacului și nu mai descărcăm nimic în plus */
  const g=document.createElement('canvas').getContext('webgl',{failIfMajorPerformanceCaveat:true});if(!g)return;g.getExtension('WEBGL_lose_context')?.loseContext();
  const ia=(src,dupa)=>{const s=document.createElement('script');s.src=src;s.onload=dupa||null;document.body.append(s)};
  const incepe=()=>ia('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',()=>ia('sac.js?v=0e9657d4'));
  [['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','script'],['sac.js?v=0e9657d4','script'],['img/logo.webp?v=0c13b8d5','image']].forEach(([h,t])=>{const l=document.createElement('link');l.rel='preload';l.as=t;l.href=h;l.fetchPriority='low';document.head.append(l)});
  document.readyState==='complete'?incepe():addEventListener('load',incepe);
})();
