const storeKey='mirador-v2',initial=[4,3,1,0,5,2],correct=[2,0,3,5,1,4]
let chapter=1,unlocked=false,started=false,film=[...initial],selected=-1,view=0,stack=[],timer=0,hints=0,tries=0,ends=[],storage=true
try{let v=JSON.parse(localStorage.getItem(storeKey));if(v){chapter=v.chapter;cut=new Set(v.cut);film=v.film;attempts=v.attempts;hints=v.hints;unlocked=v.unlocked;started=v.started;tries=v.tries;ends=v.ends}}catch{storage=false}
function save(){try{localStorage.setItem(storeKey,JSON.stringify({chapter,cut:[...cut],film,attempts,hints,unlocked,started,tries,ends}))}catch{storage=false}}
function useHint(){hints++;save()}
let master,beat=0
function score(){
 if(!sound)return
 try{
 ctx??=new AudioContext();ctx.resume()
 if(master){master.gain.setTargetAtTime(.32,ctx.currentTime,.25);return}
 master=ctx.createGain();master.gain.value=.32;master.connect(ctx.destination)
 let buff=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),d=buff.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.13
 let rain=ctx.createBufferSource(),filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1500;rain.buffer=buff;rain.loop=true;rain.connect(filter).connect(master);rain.start()
 function note(hz,dur,gain,delay=0){
 let o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+delay;o.frequency.value=hz;o.connect(v).connect(master);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(gain,t+.09);v.gain.exponentialRampToValueAtTime(.0001,t+dur);o.start(t);o.stop(t+dur)}
 function piano(){if(!sound||document.hidden)return;let root=[73.42,58.27,65.41,55][Math.floor(beat/4)%4],tune=[440,0,349.23,329.63,293.66,0,220,261.63,329.63,0,392,349.23,277.18,0,220,0][beat%16]
 if(beat%4===0){note(root,6,.29);note(root*1.5,5,.1,.18)}
 if(tune){note(tune,3,.15);note(tune*2,1.4,.035,.02);note(tune,2,.046,.42)}beat++}
 piano();setInterval(piano,1050)
 }catch{sound=false}
}
function toggleAudio(){sound=!sound;if(sound)score();else if(master)master.gain.setTargetAtTime(0,ctx.currentTime,.05);audio();$('#amb').innerHTML=icon(sound?'vol':'mute')+(sound?'Silenciar':'Activar sonido')}
for(let i=0;i<95;i++){let e=document.createElement('i');e.style.cssText='left:'+Math.random()*116+'%;animation-duration:'+(Math.random()*.6+.57)+'s;animation-delay:-'+Math.random()*3+'s;opacity:'+Math.random()*.83;$('.rain').append(e)}
function menu(){pause();stopFilm();dlg.close();$('main').hidden=true;$('#home').hidden=false;$('#begin').innerHTML=icon('play')+(started?'Continuar':'Empezar partida');scrollTo(0,0)}
function begin(){if(!sound&&!audioChosen)toggleAudio();openCase(chapter)}
let audioChosen=false;$('#amb').onclick=()=>{audioChosen=true;toggleAudio()};$('#amb').innerHTML=icon('mute')+'Activar sonido'
function chapters(){
 modal('Capítulos','<button class="box chapter" onclick="openCase(1)"><i>01</i>El collar desaparecido<span>'+(unlocked?'Resuelto':'12 s')+'</span></button><button class="box chapter" '+(!unlocked?'disabled':'')+' onclick="openCase(2)"><i>02</i>El negativo<span>'+(!unlocked?'Bloqueado':ends.length+'/2 finales')+'</span></button><p>'+(!unlocked?'Identifica a quien robó el collar para abrir la habitación 606.':'Puedes volver al segundo capítulo para explorar otra decisión.')+'</p>'+(started?'<button class="box" onclick="restart()">Nueva partida</button>':'')+(!$('main').hidden?'<button class="box" onclick="menu()">Menú principal</button>':'')+'<p>'+ (storage?'El progreso se guarda en este navegador.':'El progreso solo durará esta sesión.')+'</p>','Volver')}
function restart(){modal('¿Volver al principio?','<p>Se reiniciarán ambos puzles. Conservarás los finales descubiertos.</p><button class="box" onclick="dlg.close()">Cancelar</button>','Reiniciar la historia','fresh()')}
function fresh(){chapter=1;unlocked=false;film=[...initial];stack=[];hints=tries=0;reset();openCase(1)}
function openCase(n){
 if(n===2&&!unlocked)return
 stopFilm();dlg.close();playing=false;chapter=n;started=true;$('#home').hidden=true;$('main').hidden=false;$('#part1').hidden=n!==1;$('#part2').hidden=n!==2;$('.case').textContent=n===1?'Caso 01  /  Hotel Mirador':'Caso 02  /  Habitación 606'
 if(n===1){render();if(!pos&&!cut.size)$('#feedback').textContent='Pulsa el título de un recuerdo para examinarlo y usa las tijeras para cortarlo.'}
 else{selected=-1;view=0;renderFilm()}
 save();scrollTo(0,0)
}
const shots=['El teléfono','La bobina','El proyector','Los pasos','El bolso','El perfume']
const phrases=['«Suite 606. Tiene doce segundos». Al otro lado, alguien colgó.','La tapa de la lata gira. En el borde de la película hay una fecha de hace diez años.','Una película doméstica ilumina la pared. Una niña mira a cámara desde el vestíbulo.','Unos tacones cruzan el pasillo. El ruido se detiene delante de la suite.','Una mano enguantada guarda el negativo. Abajo, todo el mundo busca el collar.','Un frasco se vuelca sobre el tocador. El olor a violetas invade la habitación.']
const testimony=[['Félix','El proyector se encendió justo antes de sonar el teléfono.'],['Adela','Entre la llamada y el perfume solo oí los pasos, en ese orden.'],['Luis','El perfume se derramó antes de abrir la lata. La bobina pasó directamente al bolso.']]
$('#w2').innerHTML=testimony.map(([n,s],i)=>'<button onclick="witness('+i+')"><i class="pic other" style="'+bg(i+6)+'"></i><span><b>'+n+'</b>'+s+'</span></button>').join('')
function witness(i){stopFilm();selected=-1;renderFilm();$('#frame').style=bg(i+6);$('#fcap').textContent='«'+testimony[i][1]+'»';$('#fcam').textContent=testimony[i][0];$('#fclock').textContent='Testimonio';tone(i)}
function stopFilm(){clearInterval(timer);timer=0;$('#preview').textContent='Ver secuencia';$('#frame').classList.remove('playing')}
function renderFilm(msg){
 let id=film[view];$('#frame').style=bg(id);$('#fcam').textContent=shots[id];
 $('#fclock').textContent='00:00:'+String(view*2).padStart(2,'0')
 $('#fcap').innerHTML='<small>Plano 0'+(view+1)+'</small>'+phrases[id]
 $('#status').textContent='0'+(view+1)+' / 06'
 $('#undo2').disabled=!stack.length
 $('#guide').textContent=msg||(selected===-1?'Selecciona dos planos para intercambiarlos. Los tres testimonios te dan el orden.':'Has elegido «'+shots[film[selected]]+'». Toca otro plano para intercambiarlos.')
 $('#timeline').innerHTML=film.map((x,j)=>'<button class="shot '+(selected===j?'picked':view===j?'current':'')+'" onclick="pick('+j+')"><div class="pic other" style="'+bg(x)+'"></div><small>0'+(j+1)+'</small><span>'+shots[x]+'</span></button>').join('')
 if(timer){$('#frame').classList.remove('playing');void $('#frame').offsetWidth;$('#frame').classList.add('playing');tone(id)}
}
function browse(d){stopFilm();selected=-1;view=(view+d+6)%6;renderFilm()}
function pick(j){
 stopFilm();tone(film[j]);view=j
 if(selected===-1)selected=j
 else{if(j!==selected){stack.push([...film]);[film[j],film[selected]]=[film[selected],film[j]];save()}selected=-1}
 renderFilm()
}
function undo2(){if(stack.length){stopFilm();film=stack.pop();selected=-1;renderFilm();save()}}
function runFilm(){if(timer){stopFilm();return}selected=-1;view=0;$('#preview').textContent='Pausar';timer=setInterval(()=>{if(view===5){stopFilm();return}view++;renderFilm()},2600);renderFilm()}
function hint2(){useHint();let j=film.findIndex((x,i)=>x!==correct[i]);modal('Pista de continuidad','<p>'+(j<0?'El orden encaja. Comprueba el montaje.':'En la posición '+(j+1)+' debería ir «'+shots[correct[j]]+'».')+'</p>','Volver')}
function checkOrder(){stopFilm();selected=-1;tries++;save()
 let at=i=>film.indexOf(i),fail=at(2)+1!==at(0)?0:at(0)+1!==at(3)||at(3)+1!==at(5)?1:at(5)>at(1)||at(1)+1!==at(4)?2:-1
 if(fail!==-1){tone(9);renderFilm('Hay una contradicción. Revisa lo que dijo '+testimony[fail][0]+'.');return}
 tone(8);renderFilm('La secuencia encaja.');modal('La niña de la película','<div class="story pic other" style="'+bg(2)+'"></div><p>El último fotograma muestra al dueño del Mirador cerrando la salida de emergencia la noche del incendio de 1958. Culparon al padre de Nora, el antiguo botones.</p><p>La niña de la película es la única testigo. Hoy trabaja aquí bajo otro nombre. El periódico exige el negativo íntegro. Nora te pide que cortes el rostro de la niña.</p><button class="box" onclick="ending(0)">Publicar la película íntegra</button><button class="box" onclick="ending(1)">Cortar el rostro de la testigo</button>','Volver a la sala')}
function ending(i){if(!ends.includes(i))ends.push(i);save();tone(i?7:4)
modal(i?'Fuera de campo':'Primera plana','<div class="story pic '+(i?'other':'')+'" style="'+bg(i?1:6)+'"></div><p>'+(i?'El periódico rechaza la copia. A la mañana siguiente llega al juzgado un sobre con la película recortada y una declaración firmada. La testigo ha elegido contar su propia historia.':'La portada absuelve al padre de Nora. Los fotógrafos esperan en la puerta de la testigo antes del amanecer. En recepción queda un sobre con su uniforme y una nota. «Esta vez también decidieron por mí».')+'</p><p>Finales descubiertos · '+ends.length+'/2<br>Acusaciones · '+attempts+' &nbsp; Pistas pedidas · '+hints+'</p><button class="box" onclick="checkOrder()">Cambiar mi decisión</button><button class="box" onclick="restart()">Nueva partida</button>','Menú principal','menu()');dlg.className='end'}
$('#help').onclick=()=>chapter===1?help1():modal('Reconstruye la película','<p>Selecciona un plano y después otro para intercambiar sus posiciones. Puedes pulsar en los retratos para releer cada testimonio.</p><p>Cuando los seis planos estén en orden, comprueba el montaje para decidir el destino del negativo.</p>','Volver')
document.addEventListener('keydown',e=>{if(dlg.open||$('main').hidden||e.target.matches('button,input')||e.repeat)return
 if(e.code==='Space'){e.preventDefault();chapter===1?toggle():runFilm()}
 if(chapter===2&&['ArrowLeft','ArrowRight'].includes(e.key))browse(e.key==='ArrowLeft'?-1:1)})
onresize=draw;audio();menu()
