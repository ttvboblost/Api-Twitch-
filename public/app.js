const pages=[...document.querySelectorAll(".page")],nav=[...document.querySelectorAll("[data-page]")],modal=document.getElementById("authModal");
let authMode="login",currentUser=null;
const $=id=>document.getElementById(id);
function showPage(id){pages.forEach(p=>p.classList.toggle("show",p.id===id));nav.forEach(n=>n.classList.toggle("active",n.dataset.page===id));$("crumb").textContent=({dashboard:"Dashboard",api:"Minha API",integrations:"Integrações",history:"Histórico de clips",settings:"Configurações",about:"Sobre",privacy:"Privacidade",security:"Segurança"})[id]||"Dashboard";$("sidebar").classList.remove("open");observeReveal();}
nav.forEach(n=>n.addEventListener("click",()=>showPage(n.dataset.page)));
$("menu").onclick=()=>$("sidebar").classList.toggle("open");
function notice(message,error=false){const el=$("authNotice");el.textContent=message;el.classList.add("show");el.style.color=error?"#ff8b8b":"#8ee0b2";}
function openAuth(mode="login") {authMode=mode;$("modalTitle").textContent=mode==="login"?"Entrar na sua conta":"Criar sua conta";$("authSubmit").textContent=mode==="login"?"Entrar":"Criar conta";$("authSwitch").textContent=mode==="login"?"Criar uma conta":"Já tenho uma conta";$("authNotice").classList.remove("show");modal.classList.add("open");}
async function api(url,options={}){const response=await fetch(url,{credentials:"same-origin",...options,headers:{"Content-Type":"application/json",...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok){const detail=data.details?.fieldErrors;const fields=detail?Object.entries(detail).flatMap(([field,errors])=>(errors||[]).map(message=>field+": "+message)).join(" · "):"";throw new Error(data.message||fields||data.error||"Não foi possível concluir.");}return data;}
async function refresh(){
 let data;
 try{data=await api("/api/me");}catch{currentUser=null;$("loginTop").hidden=false;$("logoutTop").hidden=true;$("accountStatus").innerHTML='<i class="dot"></i> Desconectado';return;}
 currentUser=data.user;$("loginTop").hidden=true;$("logoutTop").hidden=false;$("accountStatus").innerHTML='<i class="dot"></i> '+currentUser.email;
 try{const twitch=await api("/api/auth/status");const connected=twitch.connected;document.querySelectorAll("#connectTop,#connectEmpty").forEach(b=>{b.textContent=connected?"Twitch conectada ✓":"Conectar Twitch ↗";b.disabled=false;});const status=$("dashboard").querySelector(".metric[style]");if(status)status.textContent=connected?"Conectada":"Não conectada";}catch(e){console.warn("Não foi possível carregar status Twitch:",e);}
 await loadHistory();
}
$("loginTop").onclick=()=>openAuth("login");
$("connectTop").onclick=$("connectEmpty").onclick=()=>{if(!currentUser)return openAuth();location.href="/auth/twitch";};
$("closeModal").onclick=()=>modal.classList.remove("open");
modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.remove("open");});
$("authSwitch").onclick=()=>openAuth(authMode==="login"?"register":"login");
$("authSubmit").onclick=async()=>{
 const email=$("authEmail").value.trim(),password=$("authPassword").value;
 if(!email||!password){notice("Informe seu e-mail e sua senha.",true);return;}
 try{
  const result=await api(authMode==="login"?"/api/login":"/api/register",{method:"POST",body:JSON.stringify({email,password})});
  if(authMode==="register"&&!result.user){notice("O servidor não confirmou a criação da conta. Tente novamente.",true);return;}
  modal.classList.remove("open");await refresh();
  if(!currentUser){openAuth("login");notice("A conta foi enviada, mas a sessão não foi iniciada. Entre com o mesmo e-mail e senha.",true);}
 }catch(e){notice(e.message==="email_already_registered"?"Este e-mail já possui cadastro. Entre na sua conta.":e.message,true);}
};
$("logoutTop").onclick=async()=>{try{await api("/api/logout",{method:"POST"});currentUser=null;await refresh();}catch(e){alert(e.message);}};
async function loadHistory(){try{const {clips}=await api("/api/clips");const area=$("historyArea");area.className="";area.innerHTML=clips.length?clips.map(c=>'<div class="service"><div><b>'+escapeHtml(c.twitch_clip_id)+'</b><div class="sub">'+new Date(c.created_at).toLocaleString("pt-BR")+'</div></div><a target="_blank" rel="noopener" href="https://clips.twitch.tv/'+encodeURIComponent(c.twitch_clip_id)+'">Abrir clip ↗</a></div>').join(""):'Nenhum clip registrado ainda.';}catch(e){$("historyArea").textContent=e.message;}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
if(new URLSearchParams(location.search).get("twitch")==="connected"){history.replaceState({}, "", "/");}
refresh();

document.querySelectorAll(".bot-key").forEach(button=>button.addEventListener("click",async()=>{
 const bot=button.dataset.bot, target=$("bot-"+bot);
 if(!currentUser){openAuth();return;}
 if(button.disabled)return;
 button.disabled=true;button.textContent="Gerando...";
 try{
  const twitch=await api("/api/auth/status");
  if(!twitch.connected){
   target.innerHTML='<p class="sub">Conecte sua conta Twitch antes de gerar a API deste bot. <a href="/auth/twitch">Conectar Twitch ↗</a></p>';
   button.textContent="Twitch não conectada";
   return;
  }
  const result=await api("/api/keys/reset",{method:"POST",body:JSON.stringify({label:"Integração "+bot})});
  await loadKeys();
  const url=location.origin+"/api/clips/create?key="+encodeURIComponent(result.key);
  target.innerHTML='<p class="sub"><b>Chave renovada.</b> A URL anterior foi invalidada. A nova URL fica oculta até você revelar.</p><div class="field"><label>URL privada para o '+escapeHtml(bot)+'</label><input readonly class="bot-url" value="••••••••••••••••••••••••••••"></div><button class="btn reveal-url">Mostrar URL</button> <button class="btn copy-url">Copiar URL</button>';
  let urlVisible=false;target.querySelector(".reveal-url").onclick=()=>{urlVisible=!urlVisible;target.querySelector(".bot-url").value=urlVisible?url:"••••••••••••••••••••••••••••";target.querySelector(".reveal-url").textContent=urlVisible?"Ocultar URL":"Mostrar URL";};
  target.querySelector(".copy-url").onclick=()=>navigator.clipboard.writeText(url).then(()=>alert("URL copiada."));
  const command=document.createElement("div");command.className="code";
  const actualCommand=bot==="Wizebot"?"$urlcall("+url+",0,0)":"$(urlfetch "+url+")";
  command.textContent="••••••••••••••••••••••••••••••••";
  target.appendChild(command);
  const revealCommand=document.createElement("button");revealCommand.className="btn";revealCommand.textContent="Mostrar comando";let commandVisible=false;revealCommand.onclick=()=>{commandVisible=!commandVisible;command.textContent=commandVisible?actualCommand:"••••••••••••••••••••••••••••••••";revealCommand.textContent=commandVisible?"Ocultar comando":"Mostrar comando";};target.appendChild(revealCommand);
  const copyCommand=document.createElement("button");copyCommand.className="btn";copyCommand.textContent="Copiar comando";copyCommand.onclick=()=>navigator.clipboard.writeText(actualCommand).then(()=>alert("Comando copiado."));target.appendChild(copyCommand);
  if(bot==="Wizebot"){
   const note=document.createElement("p");note.className="sub";note.textContent="No WizeBot, coloque o texto acima na resposta do comando personalizado. O tag $urlcall executa a URL e exibe o retorno.";target.appendChild(note);
  }
  button.textContent="Resetar API / gerar nova URL";
 }catch(e){alert(e.message);button.textContent="Tentar novamente";}
 finally{button.disabled=false;}
}));


// Instalação PWA: não intercepta APIs nem guarda respostas privadas em cache.
let deferredInstallPrompt=null;
const installButton=$("installApp");
window.addEventListener("beforeinstallprompt",event=>{
 event.preventDefault();
 deferredInstallPrompt=event;
 if(installButton)installButton.hidden=false;
});
window.addEventListener("appinstalled",()=>{
 deferredInstallPrompt=null;
 if(installButton)installButton.hidden=true;
});
if(installButton)installButton.addEventListener("click",async()=>{
 if(!deferredInstallPrompt){
  alert("Para instalar: abra o menu do navegador e escolha 'Instalar aplicativo' ou 'Adicionar à tela inicial'.");
  return;
 }
 deferredInstallPrompt.prompt();
 await deferredInstallPrompt.userChoice;
 deferredInstallPrompt=null;
 installButton.hidden=true;
});
if("serviceWorker" in navigator && location.protocol==="https:"){
 window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(error=>console.warn("PWA indisponível:",error)));
}


// Carrossel da seção Sobre.
(()=>{
 const track=$("galleryTrack"),dots=[...document.querySelectorAll("#galleryDots button")];
 if(!track)return;
 let index=0;
 const render=()=>{track.style.transform="translateX(-"+(index*100)+"%)";dots.forEach((dot,i)=>dot.classList.toggle("active",i===index));};
 $("galleryPrev").addEventListener("click",()=>{index=(index+2)%3;render();});
 $("galleryNext").addEventListener("click",()=>{index=(index+1)%3;render();});
 dots.forEach((dot,i)=>dot.addEventListener("click",()=>{index=i;render();}));
 let startX=0;
 track.addEventListener("touchstart",e=>{startX=e.touches[0].clientX;},{passive:true});
 track.addEventListener("touchend",e=>{const delta=e.changedTouches[0].clientX-startX;if(Math.abs(delta)>45){index=(index+(delta<0?1:2))%3;render();}},{passive:true});
})();

// Scroll Reveal acessível e respeitando a preferência por movimento reduzido.
let revealObserver=null;
function observeReveal(){
 const targets=document.querySelectorAll(".page.show .reveal-on-scroll");
 if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){targets.forEach(el=>el.classList.add("revealed"));return;}
 if(!("IntersectionObserver" in window)){targets.forEach(el=>el.classList.add("revealed"));return;}
 if(!revealObserver)revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("revealed");revealObserver.unobserve(entry.target);}}),{threshold:.12});
 targets.forEach(el=>revealObserver.observe(el));
}
observeReveal();
