const URL_='https://yjlqnolejmzorzcmbwse.supabase.co', KEY='sb_publishable_hg0scnzFT0el5SKcvcVMYg_d65SLofQ';
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S=null;try{S=JSON.parse(localStorage.getItem('sesion'))}catch(e){}
const guardar=()=>{try{localStorage.setItem('sesion',JSON.stringify(S))}catch(e){}};
async function auth(tipo,body){const r=await fetch(URL_+'/auth/v1/token?grant_type='+tipo,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const j=await r.json();if(!r.ok)throw new Error('Usuario o clave no coinciden');S={token:j.access_token,refresh:j.refresh_token,vence:Date.now()+(j.expires_in-60)*1000,uid:j.user.id};guardar()}
async function api(ruta,op={}){if(Date.now()>S.vence)await auth('refresh_token',{refresh_token:S.refresh});
 const r=await fetch(URL_+ruta,{...op,headers:{apikey:KEY,Authorization:'Bearer '+S.token,...(op.body instanceof Blob?{}:{'Content-Type':'application/json'}),...op.headers}});
 if(!r.ok)throw new Error('Error '+r.status);const t=await r.text();return t?JSON.parse(t):null}
// devuelve las filas tocadas: si no toco ninguna, no se guardo
async function escribir(q,metodo,datos){const r=await api('/rest/v1/'+q,{method:metodo,headers:{Prefer:'return=representation'},body:datos&&JSON.stringify(datos)});if(!r||!r.length)throw new Error('No se guardó');return r}
const aviso=(t,tipo='')=>{$('av').textContent=t;$('av').className='ver '+tipo;clearTimeout(aviso.t);aviso.t=setTimeout(()=>$('av').className=tipo,2600)};
const intento=f=>async e=>{const b=e&&e.currentTarget;if(b&&b.tagName==='BUTTON')b.disabled=true;try{await f(e)}catch(x){aviso(x.message==='Failed to fetch'?'Sin conexión, no se guardó':x.message,'mal')}finally{if(b&&b.tagName==='BUTTON')b.disabled=false}};
const campo=(id,n,v,area)=>'<label class="f">'+n+(area?'<textarea id="'+id+'" rows="'+area+'">'+esc(v)+'</textarea>':'<input id="'+id+'" value="'+esc(v)+'">')+'</label>';
const val=id=>$(id).value.trim();
const hoySV=()=>new Date(Date.now()-6*3600e3).toISOString().slice(0,10);
const fechaC=f=>new Date(f+'T12:00').toLocaleDateString('es-SV',{day:'numeric',month:'short',year:'numeric'});
const bandera=d=>'<img alt="" src="'+BAND[d-1]+'">';

// cambios sin guardar: se pregunta antes de salir
let sucio=false;
const salir=()=>!sucio||confirm('Tenés cambios sin guardar. ¿Salir sin guardarlos?');
addEventListener('beforeunload',e=>{if(sucio){e.preventDefault();e.returnValue=''}});
function marcar(v){sucio=v;const p=$('est');if(p){p.textContent=v?'Cambios sin guardar':'Todo guardado';p.className=v?'sucio':''}}
function pinta(h){$('v').innerHTML=h;scrollTo(0,0)}
const pie=(txt,extra='')=>'<div class="guardar"><p id="est">Todo guardado</p><button class="btn p" id="g">'+txt+'</button></div>'+extra;

/* ---------- dias ---------- */
let DIAS=[],ANIMOS=[];
const cargarDias=async()=>DIAS=await api('/rest/v1/dias?select=*&order=dia');
async function dias(){await cargarDias();rejilla()}
function rejilla(){sucio=false;const h=hoySV();
 if(!DIAS.length)return pinta('<p class="vacio">No hay días cargados</p>');
 pinta('<div><h2>Los 31 destinos</h2><p class="ayuda">Tocá un día para editar lo que ella va a leer</p><div class="dias">'+DIAS.map(d=>'<button data-d="'+d.dia+'" class="'+(d.fecha===h?'hoy':d.fecha<h?'paso':'')+'">'+bandera(d.dia)+d.dia+'<small>'+esc(d.pais)+'</small></button>').join('')+'</div></div>');
 $('v').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>editorDia(+b.dataset.d))}
const CAMPOS=['texto','nota','pais','codigo','idioma','frase','pronun'];
function editorDia(n){const d=DIAS.find(x=>x.dia===n);
 pinta('<div class="editor"><div class="barra"><button id="vol">‹ Todos</button><b>'+n+' de enero</b><span><button id="ant" aria-label="Día anterior"'+(n===1?' disabled':'')+'>‹</button> <button id="sig" aria-label="Día siguiente"'+(n===31?' disabled':'')+'>›</button></span></div>'
 +'<div class="previa">'+bandera(n)+'<b id="pf"></b><span id="pp"></span><p id="pt"></p></div>'
 +campo('texto','Tu mensaje',d.texto,9)+'<span class="cont" id="cn"></span>'+campo('nota','Dato curioso (opcional)',d.nota,3)
 +'<details><summary>Datos del destino</summary>'+campo('pais','País',d.pais)+campo('frase','Cómo se escribe "te amo"',d.frase)+campo('pronun','Cómo se pronuncia',d.pronun)+campo('idioma','Idioma',d.idioma)+campo('codigo','Código de aeropuerto',d.codigo)+'<p class="ayuda">La bandera va fija según el número de día</p></details>'
 +pie('Guardar día')+'</div>');
 const previa=()=>{$('pf').textContent=val('frase');$('pp').textContent=val('pais')+' · '+val('idioma');$('pt').textContent=val('texto');$('cn').textContent=val('texto').length+' letras'};
 previa();marcar(false);CAMPOS.forEach(k=>$(k).oninput=()=>{previa();marcar(true)});
 $('vol').onclick=()=>{if(salir())rejilla()};$('ant').onclick=()=>{if(salir())editorDia(n-1)};$('sig').onclick=()=>{if(salir())editorDia(n+1)};
 $('g').onclick=intento(async()=>{if(!val('texto')||!val('frase')||!val('pais'))return aviso('El mensaje, el país y el te amo no pueden quedar vacíos','mal');
  const o={};CAMPOS.forEach(k=>o[k]=val(k)||(k==='nota'?null:''));const r=await escribir('dias?dia=eq.'+n,'PATCH',o);Object.assign(d,r[0]);marcar(false);aviso('Día '+n+' guardado','ok')})}

/* ---------- cartas ---------- */
const cargarCartas=async()=>ANIMOS=await api('/rest/v1/animos?select=*&order=orden');
async function cartas(){await cargarCartas();lista()}
const grupos=()=>[...new Set(ANIMOS.map(a=>a.grupo))];
function lista(){sucio=false;
 pinta('<div class="lista"><h2>Cartas de "¿Cómo estás?"</h2><p class="ayuda">Cada carta puede tener varios mensajes, se van turnando</p><button class="fila" id="anio"><span>Carta de Año Nuevo<small>La primera que ella lee</small></span><i>›</i></button><button class="btn am" id="nueva">+ Carta nueva</button>'
 +grupos().map(g=>'<p class="grupo">'+esc(g)+'</p>'+ANIMOS.filter(a=>a.grupo===g).map(a=>'<button class="fila" data-o="'+a.orden+'"><span>'+esc(a.titulo)+'<small>'+a.textos.length+(a.textos.length===1?' mensaje':' mensajes')+(a.libre?', siempre abierta':'')+'</small></span><i>›</i></button>').join('')).join('')+'</div>');
 $('nueva').onclick=()=>editorCarta(null);$('anio').onclick=intento(editorAnio);$('v').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>editorCarta(ANIMOS.find(a=>a.orden===+b.dataset.o)))}
async function editorAnio(){let L;try{L=await api('/rest/v1/textos?select=*')}catch(e){return aviso('Primero corré carta.sql en Supabase','mal')}
 const T={};L.forEach(x=>T[x.clave]=x.valor);
 pinta('<div><div class="barra"><button id="vol">‹ Cartas</button><b>Carta de Año Nuevo</b><span></span></div><p class="ayuda">Dejá una línea en blanco para separar párrafos. La firma y el aviso de abajo se ponen solos</p>'
 +campo('ct','Título',T.carta_titulo||'Feliz año, bonita...')+campo('cc','Carta',T.carta||'',16)+pie('Guardar carta','')+'</div>');
 marcar(false);['ct','cc'].forEach(i=>$(i).oninput=()=>marcar(true));$('vol').onclick=()=>{if(salir())lista()};
 $('g').onclick=intento(async()=>{if(!val('ct')||!val('cc'))return aviso('Falta el título o la carta','mal');
  const r=await api('/rest/v1/textos',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify([{clave:'carta_titulo',valor:val('ct')},{clave:'carta',valor:val('cc')}])});
  if(!r||!r.length)return aviso('No se guardó','mal');marcar(false);aviso('Carta guardada','ok')})}
function editorCarta(a){const nueva=!a;a=a||{grupo:grupos()[0]||'CIELO DESPEJADO',titulo:'',textos:[''],libre:false};
 pinta('<div><div class="barra"><button id="vol">‹ Cartas</button><b>'+(nueva?'Carta nueva':'Editar carta')+'</b><span></span></div>'
 +campo('ti','Título que ella ve',a.titulo)+'<label class="f">Sección<select id="gr">'+(grupos().length?grupos():[a.grupo]).map(g=>'<option'+(g===a.grupo?' selected':'')+'>'+esc(g)+'</option>').join('')+'</select></label>'
 +'<label class="check"><input type="checkbox" id="li"'+(a.libre?' checked':'')+'><span>Siempre abierta, sin esperar turno</span></label><div id="ms"></div><button class="btn" id="mas">+ Otro mensaje</button>'
 +pie('Guardar carta',nueva?'':'<button class="btn x" id="del">Borrar esta carta</button>')+'</div>');
 const textos=()=>[...$('ms').querySelectorAll('textarea')].map(t=>t.value);
 const msjs=l=>{$('ms').innerHTML=l.map((t,i)=>'<div class="msj"><header><span>Mensaje '+(i+1)+'</span>'+(l.length>1?'<button data-q="'+i+'">Quitar</button>':'')+'</header><textarea rows="5" aria-label="Mensaje '+(i+1)+'">'+esc(t)+'</textarea></div>').join('');
  $('ms').querySelectorAll('textarea').forEach(t=>t.oninput=()=>marcar(true));
  $('ms').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{if(!confirm('¿Quitar este mensaje?'))return;const x=textos();x.splice(+b.dataset.q,1);msjs(x);marcar(true)})};
 msjs(a.textos);marcar(false);['ti','gr','li'].forEach(i=>$(i).oninput=()=>marcar(true));
 $('mas').onclick=()=>{msjs([...textos(),'']);marcar(true);$('ms').querySelector('.msj:last-child textarea').focus()};
 $('vol').onclick=()=>{if(salir())lista()};
 $('g').onclick=intento(async()=>{const d={grupo:val('gr'),titulo:val('ti'),libre:$('li').checked,textos:textos().map(t=>t.trim()).filter(Boolean)};
  if(!d.titulo||!d.textos.length)return aviso('Falta el título o el mensaje','mal');
  if(nueva){d.orden=Math.max(0,...ANIMOS.map(x=>x.orden))+1;await escribir('animos','POST',d)}else await escribir('animos?orden=eq.'+a.orden,'PATCH',d);
  sucio=false;await cartas();aviso('Carta guardada','ok')});
 if(!nueva)$('del').onclick=intento(async()=>{if(!confirm('¿Borrar "'+a.titulo+'"? No se puede deshacer'))return;await escribir('animos?orden=eq.'+a.orden,'DELETE');sucio=false;await cartas();aviso('Carta borrada','ok')})}

/* ---------- actividad ---------- */
let EV=[],filtro='';
async function actividad(){[EV]=await Promise.all([api('/rest/v1/eventos?select=*&order=creado.desc&limit=500'),cargarDias()]);feed()}
function feed(){const T={ingreso:'Entró desde',releer:'Volvió a leer',voz:'Escuchó',vio:'Miró',guia:'Vio el recorrido:',dia:'Abrió',animo:'Eligió',aviso:'Pide que la busqués:',foto:'Subió una foto:'},L=EV.filter(e=>!filtro||e.tipo===filtro);
 const det=e=>{if(!['dia','releer','voz'].includes(e.tipo))return esc(e.detalle);const d=DIAS.find(x=>x.dia===+e.detalle);return 'el día '+esc(e.detalle)+(d?', '+esc(d.pais):'')};
 let ult='';
 pinta('<div><h2>Actividad de ella</h2><p class="ayuda">'+(()=>{const u=EV.find(e=>e.tipo==='ingreso');return u?'Última entrada: '+new Date(u.creado).toLocaleString('es-SV',{dateStyle:'medium',timeStyle:'short'})+', '+esc(u.detalle):'Todavía no ha entrado'})()+'</p><div class="cifras"><div><b>'+new Set(EV.filter(e=>e.tipo==='dia').map(e=>e.detalle)).size+'</b><span>días abiertos</span></div><div><b>'+EV.filter(e=>e.tipo==='animo').length+'</b><span>cartas elegidas</span></div><div><b>'+EV.filter(e=>e.tipo==='aviso').length+'</b><span>veces te llamó</span></div></div>'
 +'<div class="chips">'+[['','Todo'],['ingreso','Entradas'],['aviso','Te llama'],['animo','Ánimo'],['dia','Días'],['foto','Fotos']].map(([k,n])=>'<button data-f="'+k+'" class="'+(k===filtro?'on':'')+'">'+n+'</button>').join('')+'</div>'
 +(L.map(e=>{const f=new Date(e.creado),dd=f.toLocaleDateString('es-SV',{weekday:'long',day:'numeric',month:'long'}),cab=dd!==ult?'<p class="grupo">'+esc(ult=dd)+'</p>':'';
  return cab+'<div class="ev'+(e.tipo==='aviso'?' urg':'')+'"><time>'+f.toLocaleTimeString('es-SV',{hour:'numeric',minute:'2-digit'})+'</time><span>'+(T[e.tipo]||esc(e.tipo))+' '+det(e)+'</span></div>'}).join('')||'<p class="vacio">Todavía nada por aquí</p>')
 +'<button class="btn" id="rec">Actualizar</button></div>');
 $('v').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filtro=b.dataset.f;feed()});$('rec').onclick=intento(async()=>{await actividad();aviso('Actualizado','ok')})}

/* ---------- fotos ---------- */
const reducir=f=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(ok,'image/jpeg',.8)};im.onerror=()=>no(new Error('No pude leer esa imagen'));im.src=URL.createObjectURL(f)});
async function fotos(){const L=await api('/rest/v1/fotos?select=*&order=fecha.asc,id.asc');
 const P=L.filter(f=>f.ruta).map(f=>f.ruta),s=P.length?await api('/storage/v1/object/sign/fotos',{method:'POST',body:JSON.stringify({expiresIn:3600,paths:P})}):[];
 const src=f=>{const x=s.find(y=>y.path===f.ruta);return x&&x.signedURL?URL_+'/storage/v1'+x.signedURL:''};
 pinta('<div><h2>Recuerdos</h2><p class="ayuda">Los cambios de frase y fecha se guardan solos. Si la fecha es un día de enero, la foto también sale en ese destino</p>'+campo('fr','Frase del recuerdo nuevo','')+'<label class="f">Fecha<input type="date" id="fe" value="'+hoySV()+'"></label><label class="btn am">Elegir foto y agregar<input type="file" accept="image/*" multiple id="ar" hidden></label>'
 +(L.length?'<div class="fotos">'+L.map(f=>'<figure data-id="'+f.id+'">'+(f.ruta?'<img alt="Ver completa" data-ver src="'+src(f)+'">':'<div class="pend">Foto pendiente</div>')+(f.etiqueta?'<b>'+esc(f.etiqueta)+'</b>':'')+'<input data-k="frase" aria-label="Frase" value="'+esc(f.frase||'')+'"><input data-k="fecha" aria-label="Fecha" type="date" value="'+f.fecha+'"><label class="mini">'+(f.ruta?'Cambiar foto':'Poner foto')+'<input type="file" accept="image/*" data-a="poner" hidden></label>'+(f.fecha<'2099'?'<label class="mini">+ más fotos de este día<input type="file" accept="image/*" multiple data-a="otro" hidden></label>':'')+(f.ruta&&L.find(x=>x.ruta&&x.fecha===f.fecha)!==f?'<button data-a="principal">Hacer principal</button>':(f.ruta&&L.filter(x=>x.ruta&&x.fecha===f.fecha).length>1?'<b>Foto principal</b>':''))+'<button data-a="quitar">Quitar</button></figure>').join('')+'</div>':'<p class="vacio" style="margin-top:16px">Todavía no hay recuerdos</p>')+'</div>');
 const subirA=async a=>{aviso('Subiendo...');const ruta=S.uid+'/'+Date.now()+'.jpg';await api('/storage/v1/object/fotos/'+ruta,{method:'POST',body:await reducir(a),headers:{'Content-Type':'image/jpeg'}});return ruta};
 const varias=async(A,fecha,frase)=>{for(const[i,a]of A.entries()){const ruta=await subirA(a);await escribir('fotos','POST',{fecha,frase:i?'':frase,ruta})}await fotos();aviso(A.length>1?'Fotos agregadas':'Foto agregada','ok')};
 $('ar').onchange=intento(async()=>{const A=[...$('ar').files];if(A.length)await varias(A,$('fe').value||hoySV(),val('fr'))});
 $('v').querySelectorAll('figure[data-id]').forEach(g=>{const f=L.find(x=>x.id==g.dataset.id);
  g.querySelectorAll('[data-k]').forEach(i=>i.onchange=intento(async()=>{if(i.dataset.k==='fecha'&&!i.value)return;await escribir('fotos?id=eq.'+f.id,'PATCH',{[i.dataset.k]:i.value});f[i.dataset.k]=i.value;aviso('Guardado','ok')}));
  g.querySelectorAll('input[type=file]').forEach(i=>i.onchange=intento(async()=>{const A=[...i.files];if(!A.length)return;if(i.dataset.a==='otro')return varias(A,f.fecha,'');const ruta=await subirA(A[0]);
   await escribir('fotos?id=eq.'+f.id,'PATCH',{ruta});await fotos();aviso('Foto guardada','ok')}));
  const v=g.querySelector('[data-ver]');if(v)v.onclick=()=>{const d=document.createElement('dialog');d.className='verfoto';d.innerHTML='<img alt="" src="'+v.src+'"><p>Tocá para cerrar</p>';d.onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal()};
  const pr=g.querySelector('[data-a=principal]');if(pr)pr.onclick=intento(async()=>{const m=L.find(x=>x.ruta&&x.fecha===f.fecha);await escribir('fotos?id=eq.'+m.id,'PATCH',{ruta:f.ruta});await escribir('fotos?id=eq.'+f.id,'PATCH',{ruta:m.ruta});await fotos();aviso('Ahora es la principal','ok')});
  g.querySelector('[data-a=quitar]').onclick=intento(async()=>{if(!confirm('¿Quitar este recuerdo del álbum?'))return;await escribir('fotos?id=eq.'+f.id,'DELETE');await fotos();aviso('Recuerdo quitado','ok')})})}

/* ---------- entrada ---------- */
const VISTAS={dias,cartas,actividad,fotos};
function ir(n){document.querySelectorAll('nav button').forEach(b=>b.className=b.dataset.v===n?'on':'');pinta('<p class="ayuda">Cargando...</p>');intento(VISTAS[n])()}
function login(m=''){$('nav').hidden=true;pinta('<form id="f"><h2>Entrar al panel</h2><p class="ayuda">Solo para vos</p><label class="f">Tu correo<input id="u" type="email" autocapitalize="none" autocomplete="username" required></label><label class="f">Clave<input id="c" type="password" autocomplete="current-password" required></label><p class="ayuda" role="alert" style="color:#b0233f">'+esc(m)+'</p><button class="btn p">Entrar</button></form>');
 $('f').onsubmit=async e=>{e.preventDefault();try{await auth('password',{email:val('u'),password:$('c').value});entrar()}catch(x){login(x.message)}}}
async function entrar(){try{const r=await api('/rest/v1/roles?select=rol');if(r[0]?.rol!=='admin')return login('Este panel es solo para el admin');$('nav').hidden=false;$('fuera').hidden=false;ir('dias')}catch(e){login('Entrá de nuevo')}}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{if(salir()){sucio=false;ir(b.dataset.v)}});
const falta=Math.ceil((Date.parse('2027-01-01T00:00:00-06:00')-Date.now())/36e5);
$('hoy').textContent=falta>0?'Faltan '+falta+' horas para el primer vuelo':'Hoy es '+fechaC(hoySV());
S?entrar():login();
$('fuera').onclick=()=>{if(salir()&&confirm('¿Cerrar sesión?')){sucio=false;try{localStorage.removeItem('sesion')}catch(e){}location.reload()}};
