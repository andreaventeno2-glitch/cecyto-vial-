const app = document.getElementById("app");
const notice = document.getElementById("notice");
let currentUser = null, currentRole = "user", chartInstance = null, quizIndex = 0, quizAnswers = [];

const pages = [
 ["inicio","Inicio"],["institucional","Información institucional"],["reglamento","Reglamento de tránsito"],
 ["infracciones","Búsqueda de infracciones"],["detalle-infraccion","Detalle de infracción"],["concientizacion","Concientización vial"],
 ["estadisticas","Estadísticas e impacto"],["login","Iniciar sesión"],["recuperar","Recuperar acceso"],
 ["panel-usuario","Panel de usuario"],["cuestionarios","Cuestionarios"],["resultado","Resultado de evaluación"],
 ["historial","Historial personal"],["perfil","Perfil de usuario"],["panel-admin","Panel administrador"],
 ["gestionar-reglamento","Gestionar reglamento"],["gestionar-infracciones","Gestionar infracciones"],["gestionar-preguntas","Gestionar preguntas"],
 ["editar-contenido","Editar contenido"],["usuarios","Gestión de usuarios"],["reportes","Reportes / estadísticas admin"],
 ["ayuda","Ayuda y contacto"],["acceso-denegado","Aviso de acceso denegado"],["no-encontrada","Página no encontrada"]
];

const sampleRules = [
 {title:"Uso del cinturón de seguridad",category:"Seguridad",summary:"Utiliza siempre el cinturón de seguridad y verifica que las personas pasajeras también lo lleven."},
 {title:"Respeto a los límites de velocidad",category:"Velocidad",summary:"Adapta tu velocidad a los señalamientos, al camino y a las condiciones del entorno."},
 {title:"No utilizar el celular al conducir",category:"Distracciones",summary:"Evita manipular el teléfono mientras conduces. Mantén la atención en el camino."},
 {title:"Respeto al peatón",category:"Convivencia",summary:"Cede el paso en zonas peatonales y mantén una distancia segura."}
];

const sampleInfractions = [
 {title:"Exceso de velocidad",category:"Velocidad",description:"Conducir por encima del límite señalado aumenta el riesgo de incidentes. Consulta el reglamento vigente para conocer la disposición aplicable."},
 {title:"Uso del teléfono al conducir",category:"Distracciones",description:"Manipular el teléfono reduce la atención al entorno. Evita distracciones y consulta la norma vigente."},
 {title:"No respetar señalamientos",category:"Señalización",description:"Los señalamientos organizan la circulación y ayudan a prevenir conflictos viales."},
 {title:"No utilizar cinturón de seguridad",category:"Seguridad",description:"El cinturón es una medida básica de protección para conductores y pasajeros."}
];

const quiz = [
 {q:"¿Qué debes hacer antes de iniciar un viaje?",a:["Revisar que todo esté bien y colocarte el cinturón","Usar el teléfono","Acelerar inmediatamente"],correct:0,why:"Preparar el vehículo y utilizar el cinturón ayuda a realizar un viaje más seguro."},
 {q:"¿Cómo debes actuar ante un señalamiento de alto?",a:["Ignorarlo si no hay autos","Detenerte por completo y continuar cuando sea seguro","Aumentar la velocidad"],correct:1,why:"Los señalamientos deben respetarse para cuidar a todas las personas usuarias de la vía."},
 {q:"¿Qué es lo más seguro respecto al celular al conducir?",a:["Leer mensajes en los semáforos","Usarlo solo con una mano","No manipularlo mientras conduces"],correct:2,why:"Evitar el teléfono reduce las distracciones."}
];

const mascot = `<svg class="cecyto" viewBox="0 0 330 360" role="img" aria-label="CECYTO, mascota leopardo de CECYTO Vial">
<ellipse cx="165" cy="337" rx="88" ry="12" fill="#d8c2d8"/>
<path d="M89 250 Q165 205 241 250 L262 326 Q165 344 68 326Z" fill="#5eaa78" stroke="#397454" stroke-width="7"/>
<path d="M109 259 Q165 230 221 259" fill="none" stroke="#8bc99b" stroke-width="6"/>
<text x="165" y="300" text-anchor="middle" font-size="20" font-weight="900" fill="white">CECyTEM</text>
<path d="M83 96 Q48 31 112 48 L137 77 M247 96 Q282 31 218 48 L193 77" fill="#f6c36e" stroke="#805b42" stroke-width="7"/>
<ellipse cx="165" cy="139" rx="91" ry="88" fill="#f6c36e" stroke="#805b42" stroke-width="7"/>
<path d="M146 67 L165 87 L184 67" fill="#805b42"/>
<path d="M93 116 l24 7 -13 22 -21 -9z M237 116 l-24 7 13 22 21 -9z" fill="#805b42"/>
<path d="M77 162 l26 5 -9 20 -23 -8z M253 162 l-26 5 9 20 23 -8z" fill="#805b42"/>
<ellipse cx="132" cy="145" rx="10" ry="15" fill="#493d4e"/>
<ellipse cx="198" cy="145" rx="10" ry="15" fill="#493d4e"/>
<ellipse cx="165" cy="180" rx="29" ry="21" fill="#fff1df"/>
<path d="M154 174 Q165 160 176 174 Q165 190 154 174" fill="#805b42"/>
<path d="M165 190 Q150 207 137 194 M165 190 Q180 207 193 194" fill="none" stroke="#805b42" stroke-width="4" stroke-linecap="round"/>
</svg>`;

function showNotice(message,isError=false){
 notice.textContent=message;
 notice.className="notice show"+(isError?" error":"");
 setTimeout(()=>notice.className="notice",4500);
}

function pageTitle(title,sub=""){
 return `<div class="page-title"><span class="eyebrow">CECYTO Vial · Villa Victoria</span><h1>${title}</h1>${sub?`<p>${sub}</p>`:""}</div>`;
}

function card(icon,title,desc,extra="",tint=""){
 return `<article class="card-soft ${tint}"><div class="icon-bubble">${icon}</div><h3>${title}</h3><p>${desc}</p>${extra}</article>`;
}

function go(id){
 if(!pages.some(p=>p[0]===id))id="no-encontrada";
 if(["panel-admin","gestionar-reglamento","gestionar-infracciones","gestionar-preguntas","editar-contenido","usuarios","reportes"].includes(id)&&(!currentUser||currentRole!=="admin"))id="acceso-denegado";
 if(["panel-usuario","cuestionarios","resultado","historial","perfil"].includes(id)&&!currentUser)id="login";
 render(id);
 document.getElementById("mainNav").classList.remove("open");
 window.scrollTo({top:0,behavior:"smooth"});
}

function render(id="inicio"){
 if(chartInstance){chartInstance.destroy();chartInstance=null}

 const content={
 inicio:()=>`${`<section class="hero"><div><span class="eyebrow">Villa Victoria · Estado de México</span><h1>Conduce con cuidado,<br><span>llega con tranquilidad.</span></h1><p class="lead">Aprende sobre seguridad vial, conoce el reglamento y descubre cómo podemos hacer de nuestras calles un lugar más seguro.</p><div class="actions"><button class="btn-primary-soft" data-page="reglamento">Conocer el reglamento</button><button class="btn-soft" data-page="concientizacion">Quiero aprender</button></div></div><div class="hero-art">${mascot}<div class="speech">¡Hola! Soy CECYTO 🐆<br><small>¡Vamos a aprender juntos!</small></div></div></section>`}
 <div class="section-head"><div><h2>Explora CECYTO Vial</h2><p>Información clara para tomar mejores decisiones en el camino.</p></div></div>
 <div class="grid-3">${card("📘","Reglamento vial","Consulta recomendaciones y documentos de referencia.","<button class='btn-outline-soft mt-3' data-page='reglamento'>Consultar</button>","tint-mint")}${card("🛑","Infracciones","Conoce conductas de riesgo y consulta la normativa aplicable.","<button class='btn-outline-soft mt-3' data-page='infracciones'>Ver infracciones</button>","tint-pink")}${card("💗","Concientización","Aprende hábitos que ayudan a cuidar a peatones y conductores.","<button class='btn-outline-soft mt-3' data-page='concientizacion'>Aprender</button>","tint-lilac")}</div>
 <div class="notice-box mt-4">🌷 Recuerda: la información legal debe verificarse en el reglamento vigente y en fuentes oficiales del Estado de México.</div>`,

 institucional:()=>`${pageTitle("Información institucional","Conoce el propósito educativo de este proyecto.")}<div class="grid-2"><article class="card-soft tint-mint"><div class="icon-bubble">🏫</div><h3>CECYTO Vial</h3><p>Plataforma educativa desarrollada para fomentar una cultura de conducción responsable en Villa Victoria, Estado de México.</p></article><article class="card-soft tint-pink"><div class="icon-bubble">🎓</div><h3>Proyecto escolar</h3><p>Construye Aplicaciones Web · CECyTEM · 5.º semestre · Grupo 502.</p></article></div><div class="card-soft mt-3"><h3>Objetivo</h3><p>Divulgar información vial, facilitar la consulta del reglamento y ofrecer actividades de aprendizaje para reforzar la prevención y la responsabilidad al transitar.</p><p class="mt-3"><b>Fuentes institucionales:</b> <a href="https://cecytem.edomex.gob.mx/" target="_blank" rel="noopener">CECyTEM</a> · <a href="https://ssedomex.gob.mx/" target="_blank" rel="noopener">Secretaría de Seguridad del Estado de México</a> · <a href="https://edomex.gob.mx/" target="_blank" rel="noopener">Gobierno del Estado de México</a>.</p></div>`,

 reglamento:()=>`${pageTitle("Reglamento de tránsito","Busca información almacenada y consulta las fuentes oficiales.")}<div class="card-soft"><div class="searchbar"><input id="ruleSearch" class="form-control" placeholder="Buscar palabra clave..."><button class="btn-primary-soft" id="ruleSearchBtn">Buscar</button></div><div id="rulesList">${sampleRules.map((r,i)=>`<div class="list-row"><div><span class="pill">${r.category}</span><strong>${r.title}</strong><small>${r.summary}</small></div><button class="btn-outline-soft" data-detail-rule="${i}">Ver detalle</button></div>`).join("")}</div><div class="notice-box mt-3">La información resumida es educativa. Para conocer artículos, sanciones y montos, consulta el documento oficial vigente aplicable a Villa Victoria.</div><p class="mt-3 mb-0"><a target="_blank" rel="noopener" href="https://ssedomex.gob.mx/">Consultar Secretaría de Seguridad del Estado de México ↗</a></p></div>`,

 infracciones:()=>`${pageTitle("Búsqueda de infracciones","Encuentra temas de prevención y abre su ficha informativa.")}<div class="card-soft"><div class="searchbar"><input id="infSearch" class="form-control" placeholder="Buscar infracción o categoría..."><button class="btn-primary-soft" id="infSearchBtn">Buscar</button></div><div id="infractionsList">${sampleInfractions.map((x,i)=>`<div class="list-row"><div><span class="pill">${x.category}</span><strong>${x.title}</strong><small>${x.description}</small></div><button class="btn-outline-soft" data-detail-inf="${i}">Ver ficha</button></div>`).join("")}</div></div>`,

 "detalle-infraccion":()=>`${pageTitle("Detalle de infracción","Información general para promover una movilidad segura.")}<div class="card-soft"><span class="pill" id="detailCategory">Prevención</span><h2 id="detailTitle" class="mt-3">Conduce con atención</h2><p id="detailDescription" class="lead">Selecciona una infracción desde el apartado de búsqueda para consultar su información.</p><div class="notice-box mt-3">Consulta siempre la versión vigente del reglamento y confirma la disposición aplicable con una fuente oficial.</div><button class="btn-outline-soft mt-3" data-page="infracciones">← Volver a infracciones</button></div>`,

 concientizacion:()=>`${pageTitle("Concientización vial","Pequeñas decisiones pueden ayudar a prevenir situaciones de riesgo.")}<div class="grid-3"><article class="card-soft image-card"><img src="https://images.unsplash.com/photo-150652lee7182-7c7b6c2c7c7b?auto=format&fit=crop&w=900&q=80" alt="Camino y movilidad" onerror="this.style.display='none'"><div class="card-body"><h3>Respeta los señalamientos</h3><p>Observa las señales y adapta tu conducta a las condiciones del camino.</p></div></article><article class="card-soft image-card"><img src="https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=80" alt="Tránsito en la ciudad" onerror="this.style.display='none'"><div class="card-body"><h3>Evita distracciones</h3><p>Mantén la atención en la conducción y evita manipular el teléfono.</p></div></article><article class="card-soft image-card"><img src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80" alt="Transporte público" onerror="this.style.display='none'"><div class="card-body"><h3>Cuida a los demás</h3><p>Respeta a peatones, ciclistas, pasajeros y demás personas usuarias de la vía.</p></div></article></div><div class="card-soft mt-3 tint-pink"><h3>Un compromiso compartido</h3><p>La seguridad vial depende de decisiones responsables, respeto y atención. Comparte estos hábitos con tu familia y comunidad.</p></div>`,

 estadisticas:()=>`${pageTitle("Estadísticas e impacto","Visualización de datos históricos cuando exista una fuente verificable.")}<div class="grid-3"><div class="stat"><strong>—</strong><span>Incidentes registrados</span></div><div class="stat" style="background:var(--pink2)"><strong>—</strong><span>Faltas viales</span></div><div class="stat" style="background:#f4effa"><strong>Villa Victoria</strong><span>Ámbito del proyecto</span></div></div><div class="card-soft mt-3"><h3>Datos por periodo</h3><div class="chart-wrap"><canvas id="statsChart" aria-label="Gráfica de estadísticas"></canvas></div><p class="form-text">No se muestran cifras inventadas. Los datos deberán ser capturados desde una fuente oficial e indicar periodo y procedencia.</p></div>`,

 login:()=>`${pageTitle("Iniciar sesión","Accede a tu espacio de aprendizaje.")}<div class="card-soft form-card"><form id="loginForm"><label class="form-label">Correo electrónico</label><input class="form-control mb-3" type="email" name="email" required placeholder="tucorreo@ejemplo.com"><label class="form-label">Contraseña</label><input class="form-control mb-3" type="password" name="password" required placeholder="Tu contraseña"><button class="btn-primary-soft w-100" type="submit">Ingresar</button></form><div class="d-flex justify-content-between flex-wrap gap-2 mt-3"><a href="#" data-page="recuperar">¿Olvidaste tu contraseña?</a><a href="#" data-page="login" id="showRegister">Crear cuenta</a></div><p class="form-text mt-3">La cuenta se administra mediante Supabase Authentication.</p></div>`,

 recuperar:()=>`${pageTitle("Recuperar acceso","Te enviaremos un enlace para restablecer tu contraseña.")}<div class="card-soft form-card"><form id="recoverForm"><label class="form-label">Correo electrónico</label><input class="form-control mb-3" type="email" name="email" required placeholder="tucorreo@ejemplo.com"><button class="btn-primary-soft w-100">Enviar enlace</button></form><button class="btn-outline-soft mt-3" data-page="login">Volver a iniciar sesión</button></div>`,

 "panel-usuario":()=>`${pageTitle("¡Hola!","Este es tu espacio para aprender y consultar tu avance.")}<div class="grid-3">${card("📘","Consultar reglamento","Revisa información vial y recomendaciones.","<button class='btn-outline-soft mt-3' data-page='reglamento'>Abrir</button>","tint-mint")}${card("📝","Realizar evaluación","Pon a prueba lo que has aprendido.","<button class='btn-outline-soft mt-3' data-page='cuestionarios'>Comenzar</button>","tint-pink")}${card("📈","Mi historial","Consulta tus evaluaciones anteriores.","<button class='btn-outline-soft mt-3' data-page='historial'>Ver historial</button>","tint-lilac")}</div><div class="card-soft mt-3"><h3>Tu cuenta</h3><p id="userEmail"></p><button class="btn-outline-soft mt-2" data-page="perfil">Ver perfil</button></div>`,

 cuestionarios:()=>`${pageTitle("Cuestionarios","Responde las preguntas para reforzar tus conocimientos viales.")}<div class="card-soft" id="quizBox"><div class="d-flex justify-content-between"><span class="pill" id="quizCounter">Pregunta 1 de ${quiz.length}</span><span class="form-text">Evaluación educativa</span></div><div class="progress-track mt-3"><div class="progress-fill" id="quizProgress" style="width:0%"></div></div><h2 class="mt-4" id="quizQuestion"></h2><div id="quizOptions"></div><button class="btn-primary-soft mt-3" id="quizNext">Siguiente</button></div>`,

 resultado:()=>`${pageTitle("Resultado de evaluación","Este resultado corresponde a tu último intento.")}<div class="card-soft text-center"><div class="icon-bubble mx-auto">🏆</div><h2 id="resultScore">¡Buen trabajo!</h2><p id="resultText" class="lead mx-auto">Terminaste la evaluación.</p><div class="actions justify-content-center"><button class="btn-primary-soft" data-page="cuestionarios">Intentar de nuevo</button><button class="btn-outline-soft" data-page="historial">Ver historial</button></div></div>`,

 historial:()=>`${pageTitle("Historial personal","Tus resultados guardados en esta sesión y en tu cuenta cuando esté configurada la tabla.")}<div class="card-soft"><div id="historyList" class="empty-state">Todavía no hay evaluaciones registradas.</div></div>`,

 perfil:()=>`${pageTitle("Perfil de usuario","Información de tu cuenta.")}<div class="card-soft form-card"><div class="icon-bubble mx-auto">👤</div><h2 class="text-center">Mi perfil</h2><p class="text-center" id="profileEmail"></p><p class="text-center"><span class="pill" id="profileRole">Usuario</span></p><button class="btn-outline-soft w-100 mt-3" id="logoutBtn">Cerrar sesión</button></div>`,

 "panel-admin":()=>`${pageTitle("Panel administrador","Administra los contenidos y revisa la actividad del sistema.")}<div class="grid-3">${card("📘","Reglamento","Agregar o revisar información normativa.","<button class='btn-outline-soft mt-3' data-page='gestionar-reglamento'>Gestionar</button>","tint-mint")}${card("🚦","Infracciones","Gestionar fichas informativas.","<button class='btn-outline-soft mt-3' data-page='gestionar-infracciones'>Gestionar</button>","tint-pink")}${card("❔","Preguntas","Administrar preguntas de evaluación.","<button class='btn-outline-soft mt-3' data-page='gestionar-preguntas'>Gestionar</button>","tint-lilac")}${card("✏️","Contenido","Editar avisos y materiales.","<button class='btn-outline-soft mt-3' data-page='editar-contenido'>Editar</button>","tint-yellow")}${card("👥","Usuarios","Consultar perfiles registrados.","<button class='btn-outline-soft mt-3' data-page='usuarios'>Ver usuarios</button>","tint-blue")}${card("📊","Reportes","Revisar estadísticas y evaluaciones.","<button class='btn-outline-soft mt-3' data-page='reportes'>Abrir reportes</button>","tint-mint")}</div>`,

 "gestionar-reglamento":()=>adminFormPage("Gestionar reglamento","regulations",["title","category","summary"],["Título","Categoría","Descripción o resumen"]),
 "gestionar-infracciones":()=>adminFormPage("Gestionar infracciones","infractions",["title","category","description"],["Nombre","Categoría","Descripción"]),
 "gestionar-preguntas":()=>adminFormPage("Gestionar preguntas","quiz_questions",["question","option_a","option_b","option_c","correct_option"],["Pregunta","Opción A","Opción B","Opción C","Respuesta correcta (A, B o C)"]),

 "editar-contenido":()=>`${pageTitle("Editar contenido","Área para administrar avisos y textos del sitio.")}<div class="card-soft"><form id="contentForm"><label class="form-label">Título del aviso</label><input name="title" class="form-control mb-3" required><label class="form-label">Contenido</label><textarea name="body" class="form-control mb-3" rows="4" required></textarea><button class="btn-primary-soft">Guardar contenido</button></form><p class="form-text mt-3">El contenido se guardará en la tabla regulations como entrada de tipo Aviso si tu tabla tiene esos campos. Si tu esquema es diferente, se mostrará el error para ajustar la tabla.</p></div>`,

 usuarios:()=>`${pageTitle("Gestión de usuarios","Consulta los perfiles registrados en el sistema.")}<div class="card-soft"><button class="btn-primary-soft mb-3" id="loadUsers">Cargar usuarios</button><div id="usersTable" class="empty-state">Presiona “Cargar usuarios” para consultar los perfiles permitidos.</div></div>`,

 reportes:()=>`${pageTitle("Reportes / estadísticas admin","Revisa resultados y datos que hayan sido registrados.")}<div class="card-soft"><h3>Resumen de actividad</h3><div class="chart-wrap"><canvas id="adminChart"></canvas></div><button class="btn-primary-soft" id="loadReports">Actualizar reportes</button><div id="reportText" class="form-text mt-2">Las cifras se mostrarán cuando existan registros en Supabase.</div></div>`,

 ayuda:()=>`${pageTitle("Ayuda y contacto","¿Tienes dudas sobre cómo utilizar la plataforma?") }<div class="grid-2"><div class="card-soft tint-mint"><div class="icon-bubble">🧭</div><h3>¿Cómo navegar?</h3><p>Utiliza el menú para consultar el reglamento, revisar infracciones, aprender sobre prevención y realizar cuestionarios.</p></div><div class="card-soft tint-pink"><div class="icon-bubble">🔐</div><h3>¿Problemas con tu cuenta?</h3><p>Entra a Iniciar sesión y utiliza la opción “Recuperar acceso”.</p></div></div><div class="card-soft mt-3"><h3>Enviar un mensaje</h3><form id="helpForm"><input class="form-control mb-3" name="name" placeholder="Tu nombre" required><input class="form-control mb-3" name="email" type="email" placeholder="Tu correo" required><textarea class="form-control mb-3" name="message" rows="3" placeholder="Escribe tu duda" required></textarea><button class="btn-primary-soft">Preparar mensaje</button></form></div>`,

 "acceso-denegado":()=>`${pageTitle("Acceso denegado","Esta sección requiere permisos de administrador.")}<div class="danger-box text-center"><div class="icon-bubble mx-auto">🔒</div><h2>No tienes permiso para entrar</h2><p>Inicia sesión con una cuenta autorizada o regresa a una sección pública.</p><div class="actions justify-content-center"><button class="btn-primary-soft" data-page="login">Iniciar sesión</button><button class="btn-outline-soft" data-page="inicio">Ir al inicio</button></div></div>`,

 "no-encontrada":()=>`${pageTitle("Página no encontrada","No encontramos la sección que buscas.")}<div class="card-soft text-center"><div class="icon-bubble mx-auto">🧭</div><h2>¡Ups! Esta página no existe.</h2><p>Puede que el enlace esté incompleto o que la página se haya movido.</p><button class="btn-primary-soft mt-3" data-page="inicio">Volver al inicio</button></div>`
 };

 app.innerHTML=(content[id]||content["no-encontrada"])();
 bindPage(id);
}

function adminFormPage(title,table,fields,labels){
 return `${pageTitle(title,"Solo el administrador puede guardar cambios.")}<div class="card-soft"><form class="admin-data-form" data-table="${table}" data-fields="${fields.join(",")}">${fields.map((f,i)=>`<label class="form-label">${labels[i]}</label><input class="form-control mb-3" name="${f}" ${i===fields.length-1&&f==="correct_option"?'placeholder="A, B o C"':''} required>`).join("")}<button class="btn-primary-soft">Guardar</button></form><div class="form-text mt-3">La operación necesita que la tabla correspondiente exista y que las políticas RLS permitan al administrador escribir.</div></div>`;
}

function bindPage(id){
 document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();go(el.dataset.page)}));

 document.querySelectorAll("[data-detail-inf]").forEach(el=>el.addEventListener("click",()=>{
  const x=sampleInfractions[+el.dataset.detailInf];
  go("detalle-infraccion");
  setTimeout(()=>{
   document.getElementById("detailTitle").textContent=x.title;
   document.getElementById("detailCategory").textContent=x.category;
   document.getElementById("detailDescription").textContent=x.description;
  },0);
 }));

 document.querySelectorAll("[data-detail-rule]").forEach(el=>el.addEventListener("click",()=>{
  const x=sampleRules[+el.dataset.detailRule];
  go("detalle-infraccion");
  setTimeout(()=>{
   document.getElementById("detailTitle").textContent=x.title;
   document.getElementById("detailCategory").textContent=x.category;
   document.getElementById("detailDescription").textContent=x.summary;
  },0);
 }));

 if(id==="login"){
  document.getElementById("loginForm").addEventListener("submit",login);
  document.getElementById("showRegister").addEventListener("click",e=>{
   e.preventDefault();
   showRegisterForm();
  });
 }

 if(id==="recuperar")document.getElementById("recoverForm").addEventListener("submit",recover);
 if(id==="cuestionarios")startQuiz();
 if(id==="historial")renderHistory();

 if(id==="perfil"){
  document.getElementById("profileEmail").textContent=currentUser?.email||"";
  document.getElementById("profileRole").textContent=currentRole==="admin"?"Administrador":"Usuario";
  document.getElementById("logoutBtn").onclick=logout;
 }

 if(id==="panel-usuario")document.getElementById("userEmail").textContent=currentUser?.email||"Sesión iniciada";
 if(id==="estadisticas")drawChart("statsChart");

 if(id==="reportes"){
  drawChart("adminChart");
  document.getElementById("loadReports").onclick=loadReports;
 }

 if(id==="usuarios")document.getElementById("loadUsers").onclick=loadUsers;

 document.querySelectorAll(".admin-data-form").forEach(f=>f.addEventListener("submit",saveAdminData));

 if(id==="editar-contenido")document.getElementById("contentForm").addEventListener("submit",saveContent);

 if(id==="ayuda")document.getElementById("helpForm").addEventListener("submit",e=>{
  e.preventDefault();
  showNotice("Formulario preparado. Configura un servicio de correo si deseas enviar mensajes automáticamente.");
 });

 if(id==="reglamento")document.getElementById("ruleSearchBtn").onclick=()=>filterList("ruleSearch","rulesList");
 if(id==="infracciones")document.getElementById("infSearchBtn").onclick=()=>filterList("infSearch","infractionsList");
}

function showRegisterForm(){
 const box=document.querySelector(".form-card");
 box.innerHTML=`<h2 class="text-center">Crear cuenta</h2><form id="registerForm"><label class="form-label">Correo electrónico</label><input class="form-control mb-3" name="email" type="email" required><label class="form-label">Contraseña (mínimo 6 caracteres)</label><input class="form-control mb-3" name="password" type="password" minlength="6" required><button class="btn-primary-soft w-100">Registrarme</button></form><button class="btn-outline-soft mt-3" id="backLogin">Volver</button>`;
 document.getElementById("registerForm").onsubmit=register;
 document.getElementById("backLogin").onclick=()=>go("login");
}

async function login(e){
 e.preventDefault();
 if(!supabaseClient)return showNotice("Primero configura las claves de Supabase en supabase.js.",true);
 const f=new FormData(e.target);
 const {data,error}=await supabaseClient.auth.signInWithPassword({email:f.get("email"),password:f.get("password")});
 if(error)return showNotice(error.message,true);
 currentUser=data.user;
 await loadRole();
 showNotice("¡Sesión iniciada correctamente!");
 go(currentRole==="admin"?"panel-admin":"panel-usuario");
}

async function register(e){
 e.preventDefault();
 if(!supabaseClient)return showNotice("Configura Supabase antes de crear cuentas.",true);
 const f=new FormData(e.target);
 const {data,error}=await supabaseClient.auth.signUp({email:f.get("email"),password:f.get("password")});
 if(error)return showNotice(error.message,true);
 showNotice(data.session?"Cuenta creada. Ya puedes entrar.":"Cuenta creada. Revisa tu correo para confirmar el registro.");
 go("login");
}

async function recover(e){
 e.preventDefault();
 if(!supabaseClient)return showNotice("Configura Supabase primero.",true);
 const email=new FormData(e.target).get("email");
 const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
 if(error)return showNotice(error.message,true);
 showNotice("Si el correo existe, recibirás instrucciones para recuperar el acceso.");
}

async function loadRole(){
 currentRole="user";
 if(!supabaseClient||!currentUser)return;
 const {data}=await supabaseClient.from("profiles").select("role").eq("id",currentUser.id).maybeSingle();
 if(data?.role==="admin")currentRole="admin";
}

async function logout(){
 if(supabaseClient)await supabaseClient.auth.signOut();
 currentUser=null;
 currentRole="user";
 showNotice("Has cerrado sesión.");
 go("inicio");
}

function startQuiz(){
 quizIndex=0;
 quizAnswers=[];
 showQuestion();
}

function showQuestion(){
 const q=quiz[quizIndex];
 document.getElementById("quizCounter").textContent=`Pregunta ${quizIndex+1} de ${quiz.length}`;
 document.getElementById("quizProgress").style.width=`${quizIndex/quiz.length*100}%`;
 document.getElementById("quizQuestion").textContent=q.q;
 document.getElementById("quizOptions").innerHTML=q.a.map((a,i)=>`<button class="quiz-option ${quizAnswers[quizIndex]===i?"selected":""}" data-answer="${i}">${String.fromCharCode(65+i)}. ${a}</button>`).join("");
 document.querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>{
  quizAnswers[quizIndex]=+b.dataset.answer;
  showQuestion();
 });
 document.getElementById("quizNext").textContent=quizIndex===quiz.length-1?"Terminar evaluación":"Siguiente";
 document.getElementById("quizNext").onclick=nextQuestion;
}

async function nextQuestion(){
 if(quizAnswers[quizIndex]===undefined)return showNotice("Selecciona una respuesta para continuar.",true);

 if(quizIndex<quiz.length-1){
  quizIndex++;
  showQuestion();
  return;
 }

 const score=quiz.reduce((s,q,i)=>s+(quizAnswers[i]===q.correct?1:0),0);
 const result={score,total:quiz.length,date:new Date().toLocaleString("es-MX")};
 const h=JSON.parse(localStorage.getItem("cecytoHistory")||"[]");
 h.unshift(result);
 localStorage.setItem("cecytoHistory",JSON.stringify(h));

 if(supabaseClient&&currentUser){
  const {error}=await supabaseClient.from("quiz_attempts").insert({
   user_id:currentUser.id,
   score,
   total_questions:quiz.length
  });
  if(error)console.warn("No se guardó en quiz_attempts:",error.message);
 }

 go("resultado");
 document.getElementById("resultScore").textContent=`Obtuviste ${score} de ${quiz.length}`;
 document.getElementById("resultText").textContent=score===quiz.length?"¡Excelente! Respondiste todas correctamente.":"¡Gracias por participar! Repasa los temas y vuelve a intentarlo.";
}

function renderHistory(){
 const h=JSON.parse(localStorage.getItem("cecytoHistory")||"[]");
 document.getElementById("historyList").innerHTML=h.length
 ?h.map(x=>`<div class="list-row"><div><strong>${x.score} de ${x.total} respuestas correctas</strong><small>${x.date}</small></div><span class="pill">Completado</span></div>`).join("")
 :"Todavía no hay evaluaciones registradas.";
}

async function saveAdminData(e){
 e.preventDefault();
 if(!supabaseClient)return showNotice("Configura Supabase primero.",true);
 const form=e.target,table=form.dataset.table,fields=form.dataset.fields.split(","),fd=new FormData(form),row={};
 fields.forEach(k=>row[k]=fd.get(k));
 if(table==="quiz_questions")row.correct_option=String(row.correct_option).trim().toUpperCase();
 const {error}=await supabaseClient.from(table).insert(row);
 if(error)return showNotice("No se pudo guardar: "+error.message,true);
 form.reset();
 showNotice("Registro guardado en Supabase.");
}

async function saveContent(e){
 e.preventDefault();
 if(!supabaseClient)return showNotice("Configura Supabase primero.",true);
 const f=new FormData(e.target);
 const {error}=await supabaseClient.from("regulations").insert({
  title:f.get("title"),
  category:"Aviso",
  summary:f.get("body")
 });
 if(error)return showNotice("No se pudo guardar: "+error.message,true);
 e.target.reset();
 showNotice("Contenido guardado.");
}

async function loadUsers(){
 if(!supabaseClient)return showNotice("Configura Supabase primero.",true);
 const {data,error}=await supabaseClient.from("profiles").select("id,email,role").limit(50);
 if(error)return showNotice(error.message,true);
 document.getElementById("usersTable").innerHTML=`<div class="table-wrap"><table><thead><tr><th>Correo</th><th>Rol</th></tr></thead><tbody>${(data||[]).map(u=>`<tr><td>${u.email||"—"}</td><td>${u.role||"user"}</td></tr>`).join("")}</tbody></table></div>`;
}

async function loadReports(){
 if(!supabaseClient)return showNotice("Configura Supabase primero.",true);
 const {data,error}=await supabaseClient.from("quiz_attempts").select("score,total_questions").limit(100);
 if(error)return showNotice(error.message,true);
 document.getElementById("reportText").textContent=`Registros consultados: ${data.length}. Los datos deben interpretarse con su periodo y contexto.`;
}

function drawChart(id){
 const el=document.getElementById(id);
 if(!el||!window.Chart)return;
 chartInstance=new Chart(el,{
  type:"bar",
  data:{
   labels:["Ene","Feb","Mar","Abr","May"],
   datasets:[{
    label:"Registros verificados",
    data:[0,0,0,0,0],
    backgroundColor:["#a9d8b9","#f4cfe1","#cdb8e4","#f7df9e","#b9d7ed"],
    borderRadius:10
   }]
  },
  options:{
   responsive:true,
   maintainAspectRatio:false,
   plugins:{legend:{display:false}},
   scales:{y:{beginAtZero:true,ticks:{precision:0}}}
  }
 });
}

function filterList(inputId,listId){
 const q=document.getElementById(inputId).value.toLowerCase();
 document.querySelectorAll(`#${listId} .list-row`).forEach(row=>{
  row.style.display=row.textContent.toLowerCase().includes(q)?"flex":"none";
 });
}

document.addEventListener("click",e=>{
 const a=e.target.closest("[data-page]");
 if(a&&a.tagName==="A")e.preventDefault();
});

document.getElementById("menuToggle").onclick=()=>document.getElementById("mainNav").classList.toggle("open");

document.getElementById("mainNav").addEventListener("click",e=>{
 const a=e.target.closest("[data-page]");
 if(a){
  e.preventDefault();
  go(a.dataset.page);
 }
});

if(supabaseClient){
 supabaseClient.auth.getSession().then(async({data})=>{
  if(data.session){
   currentUser=data.session.user;
   await loadRole();
  }
 });
}

render("inicio");