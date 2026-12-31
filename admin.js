const URL_='https://yjlqnolejmzorzcmbwse.supabase.co', KEY='sb_publishable_hg0scnzFT0el5SKcvcVMYg_d65SLofQ';
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S=null;try{S=JSON.parse(localStorage.getItem('sesion'))}catch(e){}
const guardar=()=>{try{localStorage.setItem('sesion',JSON.stringify(S))}catch(e){}};
async function auth(tipo,body){const r=await fetch(URL_+'/auth/v1/token?grant_type='+tipo,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const j=await r.json();if(!r.ok)throw new Error('Usuario o clave no coinciden');S={token:j.access_token,refresh:j.refresh_token,vence:Date.now()+(j.expires_in-60)*1000,uid:j.user.id};guardar()}
async function api(ruta,op={}){if(Date.now()>S.vence)await auth('refresh_token',{refresh_token:S.refresh});
 const r=await fetch(URL_+ruta,{...op,headers:{apikey:KEY,Authorization:'Bearer '+S.token,'Content-Type':'application/json',...op.headers}});
 if(!r.ok)throw new Error('Error '+r.status);const t=await r.text();return t?JSON.parse(t):null}
// devuelve las filas tocadas: si no toco ninguna, no se guardo
async function escribir(q,metodo,datos){const r=await api('/rest/v1/'+q,{method:metodo,headers:{Prefer:'return=representation'},body:datos&&JSON.stringify(datos)});if(!r||!r.length)throw new Error('No se guardó');return r}
const aviso=t=>{$('av').textContent=t;$('av').className='ver';clearTimeout(aviso.t);aviso.t=setTimeout(()=>$('av').className='',2500)};
const intento=f=>async()=>{try{await f()}catch(e){aviso(e.message)}};
const campo=(id,n,v,area)=>'<label>'+n+(area?'<textarea id="'+id+'" rows="'+area+'">'+esc(v)+'</textarea>':'<input id="'+id+'" value="'+esc(v)+'">')+'</label>';
const val=id=>$(id).value.trim();

let DIAS=[],ANIMOS=[],sel=1,carta=null;
async function dias(){DIAS=await api('/rest/v1/dias?select=*&order=dia');pintaDia()}
function pintaDia(){const d=DIAS.find(x=>x.dia===sel);if(!d){$('v').innerHTML='<p>No hay días cargados</p>';return}
 $('v').innerHTML='<label>Día<select id="s">'+DIAS.map(x=>'<option value="'+x.dia+'"'+(x.dia===sel?' selected':'')+'>'+x.dia+' enero · '+esc(x.pais)+'</option>').join('')+'</select></label>'
 +campo('texto','Tu mensaje',d.texto,10)+campo('nota','Dato (opcional)',d.nota,3)+campo('pais','País',d.pais)+campo('codigo','Código de vuelo',d.codigo)+campo('idioma','Idioma',d.idioma)+campo('frase','Te amo',d.frase)+campo('pronun','Cómo se pronuncia',d.pronun)+'<button class="p" id="g">Guardar día</button>';
 $('s').onchange=e=>{sel=+e.target.value;pintaDia()};
 $('g').onclick=intento(async()=>{const n={};['texto','nota','pais','codigo','idioma','frase','pronun'].forEach(k=>n[k]=val(k)||null);const r=await escribir('dias?dia=eq.'+sel,'PATCH',n);Object.assign(d,r[0]);aviso('Día '+sel+' guardado')})}
async function cartas(){ANIMOS=await api('/rest/v1/animos?select=*&order=orden');pintaCarta()}
function pintaCarta(){const nueva=carta==='nueva',a=nueva?{grupo:ANIMOS[0]?.grupo,titulo:'',textos:[],libre:false}:ANIMOS.find(x=>x.orden===carta)||ANIMOS[0];if(!a)return;if(!nueva)carta=a.orden;
 const grupos=[...new Set(ANIMOS.map(x=>x.grupo))];
 $('v').innerHTML='<label>Carta<select id="s">'+ANIMOS.map(x=>'<option value="'+x.orden+'"'+(x.orden===carta?' selected':'')+'>'+esc(x.titulo)+'</option>').join('')+'<option value="nueva"'+(nueva?' selected':'')+'>+ Carta nueva</option></select></label>'
 +'<label>Sección<select id="gr">'+grupos.map(g=>'<option'+(g===a.grupo?' selected':'')+'>'+esc(g)+'</option>').join('')+'</select></label>'+campo('ti','Título del botón',a.titulo)
 +campo('tx','Mensajes (dejá una línea en blanco entre uno y otro)',a.textos.join('\n\n'),14)+'<label class="c"><input type="checkbox" id="li"'+(a.libre?' checked':'')+'> Siempre abierta, sin esperar turno</label><button class="p" id="g">Guardar carta</button>'+(nueva?'':'<button id="del">Borrar esta carta</button>');
 $('s').onchange=e=>{carta=e.target.value==='nueva'?'nueva':+e.target.value;pintaCarta()};
 $('g').onclick=intento(async()=>{const d={grupo:val('gr'),titulo:val('ti'),libre:$('li').checked,textos:val('tx').split(/\n\s*\n/).map(t=>t.trim()).filter(Boolean)};if(!d.titulo||!d.textos.length)return aviso('Falta el título o el mensaje');
  if(nueva){d.orden=Math.max(0,...ANIMOS.map(x=>x.orden))+1;await escribir('animos','POST',d);carta=d.orden}else await escribir('animos?orden=eq.'+carta,'PATCH',d);await cartas();aviso('Carta guardada')});
 if(!nueva)$('del').onclick=intento(async()=>{if(!confirm('¿Borrar "'+a.titulo+'"? No se puede deshacer'))return;await escribir('animos?orden=eq.'+a.orden,'DELETE');carta=null;await cartas();aviso('Carta borrada')})}
async function actividad(){const L=await api('/rest/v1/eventos?select=*&order=creado.desc&limit=200'),T={dia:'Abrió el día',animo:'Eligió',aviso:'Pide que la busqués',foto:'Subió foto'};
 $('v').innerHTML=L.map(e=>'<p class="ev'+(e.tipo==='aviso'?' urg':'')+'"><small>'+new Date(e.creado).toLocaleString('es-SV',{dateStyle:'medium',timeStyle:'short'})+'</small>'+(T[e.tipo]||esc(e.tipo))+' '+esc(e.detalle)+'</p>').join('')||'<p>Todavía nada</p>'}
async function fotos(){const L=await api('/rest/v1/fotos?select=*&order=fecha.desc');
 const s=L.length?await api('/storage/v1/object/sign/fotos',{method:'POST',body:JSON.stringify({expiresIn:3600,paths:L.map(f=>f.ruta)})}):[];
 $('v').innerHTML='<p>Las fotos nuevas se suben desde el álbum de la app</p>'+L.map(f=>{const x=s.find(y=>y.path===f.ruta);return '<figure><img alt="" src="'+(x&&x.signedURL?URL_+'/storage/v1'+x.signedURL:'')+'"><figcaption><b>'+esc(f.fecha)+'</b> '+esc(f.frase)+'</figcaption><button data-id="'+f.id+'">Quitar del álbum</button></figure>'}).join('');
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=intento(async()=>{if(!confirm('¿Quitar esta foto del álbum?'))return;await escribir('fotos?id=eq.'+b.dataset.id,'DELETE');await fotos()}))}

const VISTAS={dias,cartas,actividad,fotos};
function ir(n){document.querySelectorAll('nav button').forEach(b=>b.className=b.dataset.v===n?'on':'');$('v').innerHTML='<p>Cargando...</p>';intento(VISTAS[n])()}
function login(m=''){$('nav').hidden=true;$('v').innerHTML='<form id="f"><label>Tu correo<input id="u" type="email" required></label><label>Clave<input id="c" type="password" required></label><p>'+esc(m)+'</p><button class="p">Entrar</button></form>';
 $('f').onsubmit=async e=>{e.preventDefault();try{await auth('password',{email:val('u'),password:$('c').value});entrar()}catch(x){login(x.message)}}}
async function entrar(){try{const r=await api('/rest/v1/roles?select=rol');if(r[0]?.rol!=='admin')return login('Este panel es solo para el admin');$('nav').hidden=false;ir('dias')}catch(e){login('Entrá de nuevo')}}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>ir(b.dataset.v));
S?entrar():login();
