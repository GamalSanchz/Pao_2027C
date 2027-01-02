// Calendario 2027: conectado a Supabase (la clave publishable es publica a proposito)
const URL_='https://yjlqnolejmzorzcmbwse.supabase.co', KEY='sb_publishable_hg0scnzFT0el5SKcvcVMYg_d65SLofQ';
const META=Date.parse('2027-01-01T00:00:00-06:00');
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hoySV=()=>new Date(Date.now()-6*3600e3).toISOString().slice(0,10);
const guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const leerL=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};

/* ---------- sesion y datos ---------- */
let S=leerL('sesion'), rol=null, hoy=0, DIAS=[], ANIMOS=[], FOTOS=[], seen=new Set(), timers=[];
async function auth(tipo,body){const r=await fetch(URL_+'/auth/v1/token?grant_type='+tipo,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const j=await r.json();if(!r.ok){const e=new Error(j.error_description||j.msg||'No se pudo entrar');e.status=r.status;throw e}
 S={token:j.access_token,refresh:j.refresh_token,vence:Date.now()+(j.expires_in-60)*1000,uid:j.user.id};guardar('sesion',S)}
async function api(ruta,op={}){if(Date.now()>S.vence)await auth('refresh_token',{refresh_token:S.refresh});
 const r=await fetch(URL_+ruta,{...op,headers:{apikey:KEY,Authorization:'Bearer '+S.token,...(op.body instanceof Blob?{}:{'Content-Type':'application/json'}),...op.headers}});
 if(!r.ok)throw new Error('Error '+r.status+' '+await r.text());const t=await r.text();return t?JSON.parse(t):null}
const tabla=q=>api('/rest/v1/'+q);
const anotar=(tipo,detalle)=>{if(rol!=='ella')return Promise.resolve();return api('/rest/v1/eventos',{method:'POST',body:JSON.stringify({tipo,detalle:String(detalle)})}).catch(()=>{})};

/* ---------- actividad ---------- */
const instalada=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const esIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
function dispositivo(){const u=navigator.userAgent,v=(u.match(/OS (\d+)_/)||u.match(/Android (\d+)/)||[])[1];
 const t=/iPhone/.test(u)?'iPhone':esIOS()?'iPad':/Android/.test(u)?'Android':'compu';
 return t+(v&&t!=='compu'?' ('+(t==='Android'?'Android ':'iOS ')+v+')':'')+', '+(instalada()?'app instalada':'navegador')}
// una entrada nueva si pasaron 30 minutos desde la ultima
function ingreso(){if(rol!=='ella')return;const u=+leerL('ingreso'+S.uid)||0;if(Date.now()-u<18e5)return;guardar('ingreso'+S.uid,Date.now());anotar('ingreso',dispositivo())}
const vistas=new Set();
const unaVez=(tipo,detalle)=>{const k=tipo+detalle+hoySV();if(vistas.has(k))return;vistas.add(k);anotar(tipo,detalle)};

/* ---------- ventana ---------- */
const later=(f,ms)=>timers.push(setTimeout(f,ms));
function toast(t){$('av').textContent=t;$('av').className='ver';clearTimeout(toast.t);toast.t=setTimeout(()=>$('av').className='',2600)}
function show(h){timers.forEach(clearTimeout);timers=[];$('a').innerHTML=h;document.querySelectorAll('.cuerpo>*').forEach((x,i)=>x.style.setProperty('--i',Math.min(i,8)));$('o').classList.add('on');$('a').scrollTop=0;document.body.style.overflow='hidden'}
if(window.speechSynthesis)speechSynthesis.getVoices();
function close_(){timers.forEach(clearTimeout);timers=[];$('o').classList.remove('on');document.body.style.overflow='';if(window.speechSynthesis)speechSynthesis.cancel()}
const hoja=(izq,der,cuerpo)=>'<div class="top"><span>'+esc(izq)+'</span><span>'+esc(der)+'</span></div><div class="cuerpo">'+cuerpo+'</div>';
const PL='M21 16v-2l-8-5V3.500a1.500 1.500 0 0 0-3 0V9l-8 5v2l8-2.500V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500z';
const plane=(s='')=>'<svg viewBox="0 0 24 24" '+s+'><path transform="rotate(90 11.500 12)" d="'+PL+'"/></svg>';
const ruta=(a,b,pa,pb)=>'<div><div class="ruta"><span>'+esc(a)+'</span><em>'+plane()+'</em><span>'+esc(b)+'</span></div><div class="lab"><span>'+esc(pa)+'</span><span>'+esc(pb)+'</span></div></div>';
function flap(el,final,delay=0){const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ';let n=0;later(()=>{const t=setInterval(()=>{el.classList.remove('fl');void el.offsetWidth;el.classList.add('fl');if(++n>7){clearInterval(t);el.textContent=final}else el.textContent=A[Math.random()*26|0]},75)},delay)}
function fly(c,done){const o=document.createElement('div');o.id='fly';o.innerHTML=[12,26,71,84].map((y,i)=>'<i class="nube" style="top:'+y+'%;animation-delay:-'+i*.55+'s"></i>').join('')+'<span>Volando a</span><h5>'+esc(c.pais)+'</h5><svg viewBox="0 0 390 220"><path d="M45 170 Q195 0 345 110" fill="none" stroke="#ffffff40" stroke-width="2" stroke-dasharray="4 7"/><path id="tr" d="M45 170 Q195 0 345 110" fill="none" stroke="#ffcd00" stroke-width="3" stroke-linecap="round"/><circle cx="45" cy="170" r="6" fill="#ffcd00"/><circle cx="345" cy="110" r="6" fill="#fffdf6"/><text x="45" y="200" fill="#fffdf6" text-anchor="middle" font-size="15">SAL</text><text x="345" y="142" fill="#fffdf6" text-anchor="middle" font-size="15">'+esc(c.codigo)+'</text><g id="av1">'+plane('x="-19" y="-19" width="38" height="38" fill="#fffdf6"')+'</g></svg>';
 document.body.append(o);const p=o.querySelector('#tr'),L=p.getTotalLength(),av=o.querySelector('#av1');p.style.strokeDasharray=L;let t0,end=false;
 const fin=()=>{if(end)return;end=true;o.classList.add('out');done();setTimeout(()=>o.remove(),400)};o.onclick=fin;
 const step=t=>{if(end)return;t0??=t;let k=Math.min(1,(t-t0)/1700);k=k<.5?2*k*k:1-2*(1-k)*(1-k);const a=p.getPointAtLength(L*k),b=p.getPointAtLength(Math.min(L,L*k+2)),z=p.getPointAtLength(Math.max(0,L*k-2));p.style.strokeDashoffset=L*(1-k);av.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-z.y,b.x-z.x)*180/Math.PI})`);k<1?requestAnimationFrame(step):setTimeout(fin,300)};requestAnimationFrame(step)}

/* ---------- viaje ---------- */
const MSJ='TENEMOS UN LUGAR BONITO POR CONOCER', SL=[...MSJ.replace(/ /g,'')], ORD=Array.from({length:30},(_,i)=>(i*7+3)%30);
const dia=d=>DIAS.find(x=>x.dia===d);
const nn=d=>String(d).padStart(2,'0');
function calendar(anim){const g=$('g');g.innerHTML='<i></i>'.repeat(4);
 for(let d=1;d<=31;d++){const c=dia(d),b=document.createElement('button');b.className=(!c?'lock':d===hoy?'hoy':seen.has(d)?'seen':'nuevo');
  b.innerHTML=(c?'<img alt="" src="'+BAND[d-1]+'">':'')+'<span>'+d+'</span>';
  b.setAttribute('aria-label','Día '+d+(c?', '+c.pais:', todavía cerrado'));
  b.onclick=()=>{if(!c){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return toast('El destino del '+d+' todavía no sale...')}openDay(d)};
  if(anim){b.classList.add('flipin');b.style.animationDelay=d*22+'ms';setTimeout(()=>{b.classList.remove('flipin');b.style.animationDelay=''},1300)}g.append(b)}
 $('cuenta').textContent=seen.size+' de 31';
 const c=dia(hoy),n=$('nx');n.hidden=!c;
 if(c){const v=seen.has(hoy);n.innerHTML='<div class="h"><span>Vuelo TA-'+nn(hoy)+'</span><span>'+(v?'Aterrizado':'Abordando')+'</span></div><div class="r">'+ruta('SAL',c.codigo,'El Salvador',c.pais)+'</div><div class="corte"></div><div class="f"><span class="barras"></span><span class="ir">'+(v?'Volver a leer':'Abrir el de hoy')+'</span></div>';n.onclick=()=>openDay(hoy)}
 pasaporte()}
function pasaporte(){const got=new Set([...seen].filter(d=>d<31).map(d=>ORD[d-1]));let k=0;
 $('pp').innerHTML='<p>'+(got.size>=30||seen.has(31)?'Mensaje completo':'Cada destino te da una letra, llevás '+got.size+' de 30')+'</p><div class="words">'+MSJ.split(' ').map(w=>'<div>'+[...w].map(c=>{const i=k++;return '<i>'+(got.has(i)||seen.has(31)?c:'')+'</i>'}).join('')+'</div>').join('')+'</div>'}
function openDay(d){const c=dia(d);if(!seen.has(d)){seen.add(d);anotar('dia',d);guardar('vistos'+S.uid,[...seen])}else unaVez('releer',d);calendar();fly(c,()=>boleto(d,c))}
function boleto(d,c){const fs=FOTOS.filter(f=>f.ruta&&f.fecha===c.fecha);
 show(hoja('Vuelo TA-'+nn(d),d+' de enero',ruta('SAL',c.codigo,'El Salvador',c.pais)
 +'<div class="destino"><img alt="Bandera de '+esc(c.pais)+'" src="'+BAND[d-1]+'"><span class="sello">SAL<b>'+nn(d)+'</b>ENE 27</span></div>'
 +'<div class="amor" lang="'+esc(c.lang)+'" dir="auto">'+esc(c.frase)+'</div><div class="flaps" id="fp"></div><p class="como">Así se dice en '+esc(c.idioma)+'</p>'
 +'<button class="b" id="say"><span class="ondas"><u></u><u></u><u></u></span>Escuchar</button>'
 +'<p class="txt">'+esc(c.texto)+'</p><p class="firma">Gamaliel</p>'
 +(c.nota?'<p class="dato"><b>Dato:</b> '+esc(c.nota)+'</p>':'')
 +fs.map(f=>'<div><img class="foto" alt="" src="'+f.src+'"><p class="como">'+esc(f.frase)+'</p></div>').join('')
 +(d<31?'<div class="letra"><span>Tu letra para el pasaporte</span><i>'+SL[ORD[d-1]]+'</i></div>':'<div class="final"><b>BOLETO FINAL</b><p>Ya juntaste todas las letras... y este último boleto va sin fecha y sin destino, es solo una invitación, cuando tengás ganas lo platicamos y vemos a dónde, sin apuro, que con ir con vos ya estoy bien jajaja</p></div>')));
 (c.pronun||'').toUpperCase().split(' ').forEach((w,k)=>{const row=document.createElement('div');$('fp').append(row);[...w].forEach((ch,i)=>{const e=document.createElement('i');row.append(e);flap(e,ch,300+k*220+i*50)})});
 $('say').onclick=()=>{const b=$('say'),off=()=>b.classList.remove('sonando'),ss=window.speechSynthesis;unaVez('voz',d);
  if(!ss)return toast('Este cel no puede leerlo');
  // en iPhone speak() tiene que ir directo en el toque, sin esperar nada antes
  const u=new SpeechSynthesisUtterance(c.frase),base=c.lang.slice(0,2).toLowerCase();
  const v=ss.getVoices().filter(v=>v.lang.slice(0,2).toLowerCase()===base);u.lang=c.lang;u.rate=.8;u.volume=1;
  const igual=v.find(x=>x.lang.replace('_','-').toLowerCase()===c.lang.toLowerCase())||v[0];if(igual)u.voice=igual;
  let sono=false;b.classList.add('sonando');u.onstart=()=>{sono=true};u.onend=off;u.onerror=off;
  ss.cancel();ss.resume();ss.speak(u);b.u=u;
  setTimeout(()=>{if(!sono&&b.isConnected){off();toast('No sonó: quitá el modo silencio, subí el volumen y tocá otra vez')}},2500)}}

/* ---------- como estas ---------- */
const ESPERA=4*3600e3,MAXDIA=3;let est;
function estado(){const k='animo'+S.uid;est=leerL(k);if(!est||est.d!==hoySV())est={d:hoySV(),abiertas:{},n:0,ultima:0,uso:(est&&est.uso)||{}}}
const falta=()=>Math.max(0,est.ultima+ESPERA-Date.now());
const reloj=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const aviso=()=>est.n>=MAXDIA?'Ya abriste las 3 de hoy, mañana vienen mensajes nuevos':falta()?'Próximo vuelo en '+reloj(falta()):est.n?'Ya podés abrir otra, te quedan '+(MAXDIA-est.n)+' hoy':'Podés abrir 3 al día, con 4 horas entre una y otra';
function openMood(a){show('<div class="aereo"></div><div class="cuerpo"><p class="como" style="margin-top:22px">Abrime cuando</p><h2 style="text-align:center;color:var(--vino)">'+esc(a.titulo)+'</h2><p class="txt">'+esc(a.textos[est.abiertas[a.orden]%a.textos.length])+'</p><p class="firma">Gamaliel</p><button class="b f" id="avi">Avisarle a Gamaliel</button><label class="b">Tomarme una foto ahora<input type="file" accept="image/*" capture="user" id="mc" hidden></label><label class="b">Mandarme una de mi galería<input type="file" accept="image/*" id="mf" hidden></label><a class="b" style="display:block;text-align:center;text-decoration:none;color:var(--tinta);border:0;font-weight:400" target="_blank" rel="noopener" href="https://wa.me/?text=Te%20mando%20una%20foto">Mejor por WhatsApp</a></div>');
 $('avi').onclick=async e=>{const b=e.currentTarget;b.disabled=true;await anotar('aviso',a.titulo);b.textContent='Le quedó anotado';toast('Escribile también, por si tarda en verlo')};
 $('mc').onchange=$('mf').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;toast('Subiendo tu foto...');if(await subir(f,hoySV(),'Tu carita')){close_();toast('Foto guardada en el álbum')}}}
const ico=p=>'<svg viewBox="0 0 24 24">'+p+'</svg>';
const bonito=s=>s.charAt(0)+s.slice(1).toLowerCase();
const nube=(x,y,k,c)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path class="nb" fill="'+c+'" d="M10 30a10 10 0 0 1 2-20 15 15 0 0 1 28-3 12 12 0 0 1 4 23z"/></g>';
const CIELOS={
 CIELO:['#3f9be8','#bfe6ff','<g class="sol"><path stroke="#ffcd00" stroke-width="4" stroke-linecap="round" d="M62 14v9M62 63v9M33 43h9M82 43h9M42 23l6 6M76 57l6 6M42 63l6-6M76 29l6-6"/></g><circle cx="62" cy="43" r="14" fill="#ffcd00"/>'+nube(4,86,1.1,'#fff')+nube(56,100,.9,'#ffffffcc')],
 DÍAS:['#56627e','#aab4c9',nube(12,24,1.3,'#e4e8f1')+nube(46,52,1.2,'#c3cadb')+nube(0,80,1.5,'#f1f3f8')+'<path class="llu" stroke="#dbe6ff" stroke-width="2.5" stroke-linecap="round" d="M30 72l-4 10M52 78l-4 10M72 90l-4 10"/>'],
 UN:['#5a3f8f','#ffb27a','<circle cx="50" cy="112" r="30" fill="#ffe08a"/><g class="sube"><path stroke="#fff" stroke-width="2" stroke-dasharray="3 5" fill="none" d="M8 98Q34 88 52 62"/><path fill="#fff" transform="translate(44 30) scale(1.5) rotate(45 12 12)" d="'+PL+'"/></g>'+nube(52,92,.9,'#ffffffaa')],
 NIVEL:['#141a33','#47507a','<path class="rayo" fill="#ffcd00" d="M55 46L38 82h12l-6 30 26-44H57l9-22z"/>'+nube(8,16,1.5,'#2b3252')+nube(42,26,1.2,'#3a4266')]};
const clave=g=>CIELOS[g.split(' ')[0]]?g.split(' ')[0]:'UN';
const ventana=g=>{const[c1,c2,dib]=CIELOS[clave(g)],id='c'+clave(g);return '<svg viewBox="0 0 100 130" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient><clipPath id="r'+id+'"><rect x="10" y="10" width="80" height="110" rx="38"/></clipPath></defs><rect x="1" y="1" width="98" height="128" rx="46" fill="#e9ebf2"/><rect x="6" y="6" width="88" height="118" rx="42" fill="#b9bfd1"/><g clip-path="url(#r'+id+')"><rect width="100" height="130" fill="url(#'+id+')"/>'+dib+'<path d="M18 30Q26 16 40 14" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/></g></svg>'};
let cielo='';
function moods(){estado();const g=$('moods');$('reloj').textContent=aviso();[...$('pases').children].forEach((x,i)=>x.className=i<MAXDIA-est.n?'':'usado');
 const grupos=[...new Set(ANIMOS.map(a=>a.grupo))];if(!grupos.includes(cielo))cielo='';
 g.innerHTML='<div class="vents">'+grupos.map((n,i)=>'<button data-g="'+i+'" class="'+(n===cielo?'on':'')+'" aria-pressed="'+(n===cielo)+'">'+ventana(n)+'<span>'+esc(bonito(n))+'</span></button>').join('')+'</div><div class="tags" id="tags">'+(cielo?'':'<p class="mira">Asomate a la ventanilla que se parezca a tu día</p>')+'</div>';
 g.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{cielo=grupos[+b.dataset.g];moods();$('tags').classList.add('llegan');$('tags').scrollIntoView({behavior:'smooth',block:'nearest'})});
 if(!cielo)return;const cerrado=est.n>=MAXDIA||falta()>0;
 ANIMOS.filter(a=>a.grupo===cielo).forEach((a,j)=>{const b=document.createElement('button'),ya=a.orden in est.abiertas;
  b.className='tag'+(ya?' mine':cerrado&&!a.libre?' off':'');b.style.setProperty('--i',j);
  b.style.setProperty('--c',clave(cielo)==='NIVEL'?['#ffd45c','#ff9a3c','#ff4d5e','#8e93a8'][j%4]:{CIELO:'#ffcd00',DÍAS:'#8fa8e8',UN:'#ff9d76'}[clave(cielo)]);
  b.innerHTML='<i></i><span><b>'+esc(a.titulo)+'</b><small>'+(ya?'Ya la abriste, tocá para releer':a.libre?'Siempre abierta':cerrado?'En espera':'Lista para abrir')+'</small></span><em>'+nn(j+1)+'</em>';
  const abrir=()=>{est.abiertas[a.orden]=est.uso[a.orden]||0;est.uso[a.orden]=(est.uso[a.orden]||0)+1;if(!a.libre){est.n++;est.ultima=Date.now()}guardar('animo'+S.uid,est);anotar('animo',a.titulo);moods();openMood(a)};
  b.onclick=()=>{if(a.orden in est.abiertas)return openMood(a);if(a.libre)return abrir();if(est.n>=MAXDIA||falta())return toast(aviso());
   show('<div class="aereo"></div><div class="cuerpo"><h2 style="margin-top:22px">¿Es esta?</h2><p class="txt">'+esc(a.titulo)+'\nLa siguiente se abre en 4 horas</p><button class="b f" id="si">Sí, abrila</button><button class="b t" id="x">Mejor no</button></div>');$('x').onclick=close_;$('si').onclick=abrir};
  $('tags').append(b)})}
let esperando=false;setInterval(()=>{if(!est||$('v2').hidden)return;const f=falta()>0;if(esperando&&!f)moods();else $('reloj').textContent=aviso();esperando=f},1000);

/* ---------- album ---------- */
const fecha=f=>new Date(f+'T12:00').toLocaleDateString('es-SV',{day:'numeric',month:'short',year:'numeric'});
async function cargarFotos(){const L=await tabla('fotos?select=*&order=fecha.asc,id.asc');
 const P=L.filter(f=>f.ruta).map(f=>f.ruta);
 if(P.length){const s=await api('/storage/v1/object/sign/fotos',{method:'POST',body:JSON.stringify({expiresIn:86400,paths:P})});L.forEach(f=>{const x=s.find(y=>y.path===f.ruta);f.src=x&&x.signedURL?URL_+'/storage/v1'+x.signedURL:''})}
 FOTOS=L;const n=$('nos');n.innerHTML=L.length?'':'<div class="vacio">'+ico('<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="4"/><path d="M8 6l1.500-2h5L16 6"/>')+'Todavía no hay fotos aquí, la primera puede ser la de hoy</div>';
 grupos_().forEach(g=>{const e=document.createElement('figure'),m=g.fotos[0];
  e.innerHTML=(m?'<div class="marco"><img src="'+m.src+'" alt="" loading="lazy">'+(g.fotos.length>1?'<span class="mas">Ver más ('+g.fotos.length+')</span>':'')+'</div>':'<div class="pend">Foto pendiente</div>')+'<b>'+esc(g.cu)+'</b><figcaption>'+esc(g.frase)+'</figcaption>'+(g.fecha<'2099'?'<label class="sumar">+ más fotos de este día<input type="file" accept="image/*" multiple hidden></label>':'');
  const l=e.querySelector('label');if(l){l.onclick=ev=>ev.stopPropagation();l.lastChild.onchange=ev=>{const a=[...ev.target.files];if(a.length)nuevoRecuerdo(a,g.fecha);ev.target.value=''}}
  if(m)e.onclick=()=>galeria(g,0);n.append(e)})}
// un recuerdo por fecha, la primera foto es la principal
function grupos_(){const G=new Map();FOTOS.forEach(f=>{let g=G.get(f.fecha);if(!g)G.set(f.fecha,g={fecha:f.fecha,cu:'',frase:'',fotos:[]});g.cu=g.cu||f.etiqueta||'';g.frase=g.frase||f.frase||'';if(f.ruta)g.fotos.push(f)});
 return [...G.values()].map(g=>(g.cu=g.cu||fecha(g.fecha),g))}
function galeria(g,k){const F=g.fotos,uno=F.length<2;
 show(hoja('Recuerdo',g.cu,'<div class="visor"><img id="gi" alt="">'+(uno?'':'<button class="fl izq" aria-label="Foto anterior">‹</button><button class="fl der" aria-label="Foto siguiente">›</button><span id="gn"></span>')+'</div><p class="txt" id="gf" style="text-align:center"></p>'+(uno?'':'<div class="tira">'+F.map((f,i)=>'<button data-i="'+i+'" aria-label="Foto '+(i+1)+'"><img alt="" src="'+f.src+'"></button>').join('')+'</div>')));
 const v=$('gi').parentNode,pon=i=>{k=(i+F.length)%F.length;$('gi').src=F[k].src;$('gf').textContent=F[k].frase||g.frase;if(uno)return;$('gn').textContent=(k+1)+' de '+F.length;$('a').querySelectorAll('.tira button').forEach((b,j)=>b.className=j===k?'on':'')};
 if(!uno){v.querySelector('.izq').onclick=()=>pon(k-1);v.querySelector('.der').onclick=()=>pon(k+1);$('a').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>pon(+b.dataset.i));
  let x0=null;v.ontouchstart=e=>x0=e.touches[0].clientX;v.ontouchend=e=>{const d=e.changedTouches[0].clientX-x0;if(x0!==null&&Math.abs(d)>45)pon(k+(d<0?1:-1));x0=null}}
 pon(k)}
const reducir=f=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(ok,'image/jpeg',.8)};im.onerror=no;im.src=URL.createObjectURL(f)});
async function subir(file,fecha,frase,callado){try{const ruta=S.uid+'/'+Date.now()+'.jpg';await api('/storage/v1/object/fotos/'+ruta,{method:'POST',body:await reducir(file),headers:{'Content-Type':'image/jpeg'}});
 await api('/rest/v1/fotos',{method:'POST',body:JSON.stringify({fecha,frase,ruta})});if(!callado)await anotar('foto',frase);await cargarFotos();return true}catch(e){toast('No se pudo subir la foto, probá otra vez');return false}}
function nuevoRecuerdo(files,dia_){const cola=[...files],n=cola.length,u=URL.createObjectURL(cola[0]);show(hoja('Álbum',n>1?n+' fotos':'Nuevo recuerdo','<img class="foto" alt="Vista previa" style="max-height:260px;object-fit:contain" src="'+u+'"><label class="campo">Fecha<input id="fd" type="date" value="'+(dia_||hoySV())+'"></label><label class="campo">Frase<input id="ft" maxlength="80" placeholder="Ese día que..."></label><button class="b f" id="ok">Guardar recuerdo</button>'));
 $('ok').onclick=async()=>{const b=$('ok'),d=$('fd').value||hoySV(),t=$('ft').value;b.disabled=true;
  while(cola.length){b.textContent='Subiendo '+(n-cola.length+1)+' de '+n+'...';if(!await subir(cola[0],d,cola.length===n?t:'',cola.length!==n)){b.disabled=false;b.textContent='Guardar recuerdo';return}cola.shift()}
  close_();toast('Recuerdo guardado')}}

/* ---------- pestañas ---------- */
function tab(n){for(const i of [1,2,3]){$('v'+i).hidden=i!==n;$('n'+i).className=i===n?'on':''}
 $('menu').style.setProperty('--t',n-1);scrollTo(0,0);if(n===2)moods();if(n>1&&!$('guia'))unaVez('vio',n===2?'¿Cómo estás?':'Álbum');if(n===3)cargarFotos().catch(()=>toast('No pude cargar el álbum'));
 const v=$('v'+n);[...v.children].forEach((x,i)=>x.style.setProperty('--i',Math.min(i,8)));v.classList.remove('entra');void v.offsetWidth;v.classList.add('entra');clearTimeout(tab.t);tab.t=setTimeout(()=>v.classList.remove('entra'),1000)}

/* ---------- recorrido guiado ---------- */
const PASOS=[
 [1,'#nx','Tu vuelo de hoy','Aquí sale el destino del día, tocalo y te digo te amo en ese idioma, podés escucharlo también'],
 [1,'#g','Tu recorrido','Cada día se desbloquea uno nuevo a medianoche, y los que ya pasaron los podés volver a leer cuando querás'],
 [1,'#pp','Tu pasaporte','Cada destino que abrís te deja una letra, entre todas forman algo que te quiero decir... sin trampa jajaja'],
 [2,'.vents button:nth-child(-n+2)','¿Cómo estás?','Asomate a la ventanilla que se parezca a tu día, podés abrir 3 cartas al día con 4 horas entre una y otra, menos las que dicen "siempre abierta"'],
 [3,'#v3 .b','Nuestro álbum','Guardá aquí los recuerdos, con su fecha y una frase, los vamos juntando de a poco']];
function tour(fin){if($('guia'))return;close_();const g=document.createElement('div');g.id='guia';g.setAttribute('role','dialog');g.setAttribute('aria-modal','true');
 g.innerHTML='<div class="foco"></div><div class="globo"></div>';document.body.append(g);document.body.style.overflow='hidden';
 let i=0;const foco=g.firstChild,globo=g.lastChild;
 const salir=()=>{unaVez('guia',i>=PASOS.length-1?'completo':'saltado');removeEventListener('resize',pon);g.remove();document.body.style.overflow='';guardar('guia'+S.uid,1);tab(1);if(fin)fin()};
 // el primero que exista: si hoy no hay pase (fuera de enero) se salta ese paso
 const pon=()=>{const[t,sel]=PASOS[i],els=[...document.querySelectorAll(sel)];if(!els.length)return;
  els[0].scrollIntoView({block:els[0].offsetHeight>innerHeight*.45?'start':'center',behavior:'instant'});
  const R=els.map(e=>e.getBoundingClientRect()),x=Math.min(...R.map(r=>r.left))-8,y=Math.min(...R.map(r=>r.top))-8,w=Math.max(...R.map(r=>r.right))-x+8,h=Math.max(...R.map(r=>r.bottom))-y+8;
  Object.assign(foco.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  const arriba=y+h/2>innerHeight/2;globo.style.top=arriba?'calc(16px + env(safe-area-inset-top))':'auto';globo.style.bottom=arriba?'auto':'calc(16px + env(safe-area-inset-bottom))'};
 const paso=()=>{const[t,sel,tit,txt]=PASOS[i];tab(t);$('v'+t).classList.remove('entra');
  globo.innerHTML='<div class="puntos">'+PASOS.map((_,k)=>'<u class="'+(k===i?'on':'')+'"></u>').join('')+'</div><h4>'+tit+'</h4><p>'+txt+'</p><div class="fila"><button id="salta">Saltar</button><button class="sig" id="sigue">'+(i===PASOS.length-1?'Listo':'Siguiente')+'</button></div>';
  $('salta').onclick=salir;$('sigue').onclick=()=>{do{i++}while(i<PASOS.length&&PASOS[i][1]==='#nx'&&$('nx').hidden);i<PASOS.length?paso():salir()};pon();$('sigue').focus({preventScroll:true})};
 if($('nx').hidden)i=1;addEventListener('resize',pon);paso()}

/* ---------- entrada ---------- */
const pre=h=>{$('pre').hidden=false;$('pre').innerHTML=h};
function login(msg=''){pre('<form class="letter" id="fl"><div class="aereo"></div><div class="in">'+plane('class="avion-login"')+'<h2>Abordaje</h2><p class="av" style="margin-top:4px">Este viaje tiene una sola pasajera</p><label class="campo">Usuario<input id="u" type="text" autocapitalize="none" autocorrect="off" autocomplete="username" required></label><label class="campo">Clave<input id="p" type="password" autocomplete="current-password" required></label><p class="error" id="er" role="alert">'+esc(msg)+'</p><button class="b f">Entrar</button></div></form>');
 $('fl').onsubmit=async e=>{e.preventDefault();$('er').textContent='Revisando tu boleto...';try{await auth('password',{email:((v=>v.includes('@')?v:v+'@calendar.com')($('u').value.trim().toLowerCase())),password:$('p').value});await entrar()}catch(x){$('er').textContent=x.status===400?'Usuario o clave no coinciden':'No hay conexión, probá otra vez'}}}
let reg;
function contador(){clearInterval(reg);pre('<div class="wait"><h2>Tu primer vuelo sale en</h2><div id="cu"></div><div class="pista">'+plane()+'</div><p class="rule">Todavía no se puede abordar, esperá a que sea año nuevo...</p></div>');
 const run=()=>{const r=META-Date.now();if(r<=0){clearInterval(reg);const ir=()=>entrar().catch(()=>setTimeout(ir,3000));ir();return}const s=Math.floor(r/1000);$('cu').innerHTML=[[s/86400,'días'],[s/3600%24,'horas'],[s/60%60,'min'],[s%60,'seg']].map(([v,n])=>'<div>'+nn(Math.floor(v)).split('').map(c=>'<i>'+c+'</i>').join('')+'<span>'+n+'</span></div>').join('')};
 reg=setInterval(run,1000);run()}
async function carta(){let T={};try{(await tabla('textos?select=clave,valor')).forEach(x=>T[x.clave]=x.valor)}catch(e){}
 const titulo=T.carta_titulo?esc(T.carta_titulo):'Feliz año, bonita...',cuerpo=T.carta?T.carta.split(/\n\s*\n/).map(p=>'<p>'+esc(p.trim()).replace(/\n/g,'<br>')+'</p>').join(''):null;pre('<div class="letter"><div class="aereo"></div><div class="in"><h2>'+titulo+'</h2>'+(cuerpo||'<p>Antes de que despegue el primer vuelo quiero dejarte unos deseos, que este año te trate con cariño, que lo que andás buscando se te vaya dando, que en tu casa y con tu gente haya más ratos tranquilos que pleitos, que te riás mucho, de preferencia conmigo jajaja</p><p>Deseo que te veás como yo te veo, que no se te olvide lo que valés cuando te salga un día feo, y que si algo pesa me lo contés, no tenés que poder sola</p><p>Y yo, pues quiero seguir aquí, conociéndote, así que te armé un viaje, un destino por día, subí que ya estamos abordando</p>')+'<p class="firma">Gamaliel</p><p class="av">Ojo, cuándo entrás y desde qué tipo de cel, lo que abrís, lo que tocás aquí y las fotos que subás queda guardado y a Gamaliel le llega el aviso</p><button class="b f" id="go">Abordar mi primer vuelo</button></div></div>');
 $('go').onclick=()=>{guardar('carta2'+S.uid,1);listo();if(!leerL('guia'+S.uid))tour(()=>{if(dia(1))openDay(1)})}}
function listo(){$('pre').hidden=true;tab(1);calendar(true)}
let cargado='';
async function entrar(){const r=await tabla('roles?select=rol');rol=r[0]&&r[0].rol;if(!rol){S=null;guardar('sesion',null);return login('Este usuario no tiene boleto')}
 ingreso();
 if(rol==='ella'&&Date.now()<META)return contador();
 [DIAS,ANIMOS]=await Promise.all([tabla('dias?select=*&order=dia'),tabla('animos?select=*&order=orden')]);
 const f=hoySV();cargado=f;hoy=rol==='admin'?31:f>='2027-02-01'?31:+f.slice(8);
 const ev=await tabla('eventos?select=detalle&tipo=eq.dia&user_id=eq.'+S.uid);seen=new Set([...(leerL('vistos'+S.uid)||[]),...ev.map(e=>+e.detalle)]);
 await cargarFotos().catch(()=>{});
 if(rol==='admin'){$('adm').hidden=false;$('adm').onclick=()=>location.href='admin.html'}
 if(rol==='ella'&&!leerL('carta2'+S.uid))return carta();listo();if(rol==='ella'&&!leerL('guia'+S.uid))tour()}

const tick=()=>{$('ck').textContent=new Date().toLocaleTimeString('es-SV',{hour:'2-digit',minute:'2-digit',hour12:false});
 // cuenta regresiva al siguiente destino (medianoche de El Salvador)
 const h=hoySV();if(!cargado||h<'2027-01-01'||h>='2027-01-31'){$('pro').textContent='';return}
 const s=Math.floor((Date.parse(h+'T00:00:00-06:00')+864e5-Date.now())/1000);$('pro').innerHTML='Próximo destino en <b>'+Math.floor(s/3600)+' h '+Math.floor(s/60)%60+' min</b>'};
tick();setInterval(()=>{tick();nuevoDia()},5000);
// en iPhone la app queda viva en segundo plano: al cambiar de fecha hay que volver a pedir los datos
function nuevoDia(){if(cargado&&hoySV()!==cargado){cargado='';close_();entrar().catch(()=>{cargado='x'})}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();nuevoDia();if(S)ingreso()}});
for(const i of [1,2,3])$('n'+i).onclick=()=>tab(i);
$('ayuda').onclick=()=>tour();$('micarta').onclick=()=>carta();$('fuera').onclick=()=>{if(confirm('¿Cerrar sesión? Vas a necesitar tu usuario y clave para volver')){try{localStorage.removeItem('sesion')}catch(e){}location.reload()}};$('cerrar').onclick=close_;$('o').onclick=e=>{if(e.target===$('o'))close_()};
$('rec').onchange=e=>{const a=[...e.target.files];if(a.length)nuevoRecuerdo(a);e.target.value=''};
let instalador=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalador=e;const b=$('inst');if(b)b.hidden=false});
const compartir='<svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
function invitar(seguir){pre('<div class="letter"><div class="aereo"></div><div class="in"><img class="icono" src="icon-192.png" alt=""><h2>Instalame primero</h2><p>Así te queda en tu inicio como una app, a pantalla completa</p>'
 +(esIOS()?'<ol class="pasos"><li>En Safari tocá <b>Compartir</b> '+compartir+' (si no lo ves, está en los tres puntitos)</li><li>Elegí <b>Agregar a inicio</b></li><li>Tocá <b>Agregar</b> y abrila desde el ícono nuevo</li></ol><p class="av">Si abriste el link desde WhatsApp o Instagram, abrilo primero en Safari</p>'
 :'<ol class="pasos"><li>Abrí el menú de tu navegador (los tres puntitos)</li><li>Elegí <b>Instalar app</b> o <b>Agregar a pantalla principal</b></li><li>Abrila desde el ícono nuevo</li></ol>')
 +'<button class="b f" id="inst"'+(instalador?'':' hidden')+'>Instalar ahora</button><button class="b t" id="sin">Seguir en el navegador</button></div></div>');
 $('inst').onclick=async()=>{if(!instalador)return;instalador.prompt();const r=await instalador.userChoice;instalador=null;if(r.outcome==='accepted')toast('Listo, abrila desde el ícono nuevo');$('inst').hidden=true};
 $('sin').onclick=()=>{try{sessionStorage.setItem('sinInstalar',1)}catch(e){}$('pre').hidden=true;seguir()}}
function arrancar(){if(!S)login();else entrar().catch(e=>{if(e.status===400||/Error 40[13]/.test(e.message)){S=null;login('Volvé a entrar')}else pre('<div class="wait"><p>No hay conexión, probá otra vez</p><button class="b f" onclick="location.reload()">Reintentar</button></div>')})}
const saltada=()=>{try{return sessionStorage.getItem('sinInstalar')}catch(e){return 0}};
if(!instalada()&&!saltada()&&(esIOS()||/Android/.test(navigator.userAgent)))invitar(arrancar);else arrancar();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
