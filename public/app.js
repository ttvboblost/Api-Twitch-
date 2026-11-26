const pages=[...document.querySelectorAll(".page")],nav=[...document.querySelectorAll("[data-page]")],modal=document.getElementById("authModal");
let authMode="login",currentUser=null;
const $=id=>document.getElementById(id);
const appShell=document.querySelector(".app"),publicHome=$("publicHome");
function showPublicHome(){if(appShell)appShell.hidden=true;if(publicHome)publicHome.hidden=false;window.scrollTo({top:0,behavior:"smooth"});requestAnimationFrame(observeReveal);}
function showAppShell(){if(publicHome)publicHome.hidden=true;if(appShell)appShell.hidden=false;}
function showPage(id){showAppShell();window.scrollTo({top:0,behavior:"instant"});pages.forEach(p=>p.classList.toggle("show",p.id===id));nav.forEach(n=>n.classList.toggle("active",n.dataset.page===id));$("crumb").textContent=({dashboard:"Dashboard",api:"Minha API",integrations:"Integrações",history:"Histórico de clips",settings:"Configurações",about:"Sobre",privacy:"Privacidade",security:"Segurança"})[id]||"Dashboard";$("sidebar").classList.remove("open");requestAnimationFrame(observeReveal);}
nav.forEach(n=>n.addEventListener("click",()=>showPage(n.dataset.page)));
$("menu").onclick=()=>$("sidebar").classList.toggle("open");
function notice(message,error=false){const el=$("authNotice");el.textContent=message;el.classList.add("show");el.style.color=error?"#ff8b8b":"#8ee0b2";}
function openAuth(mode="login") {authMode=mode;$("modalTitle").textContent=mode==="login"?"Bem-vindo de volta.":"Crie sua conta.";$("authDescription").textContent=mode==="login"?"Acesse sua conta para continuar.":"Comece a configurar sua Twitch e suas integrações.";$("authSubmit").textContent=mode==="login"?"Entrar na minha conta":"Criar minha conta";$("authSwitch").innerHTML=mode==="login"?"Ainda não tem conta? <b>Criar conta</b>":"Já tem uma conta? <b>Entrar</b>";$("authPassword").autocomplete=mode==="login"?"current-password":"new-password";$("authPassword").placeholder=mode==="login"?"Digite sua senha":"Mínimo de 10 caracteres";$("passwordHint").textContent=mode==="login"?"Use sua senha cadastrada para entrar.":"Sua senha deve ter pelo menos 10 caracteres.";$("authPassword").type="password";$("togglePassword").textContent="Mostrar";$("togglePassword").setAttribute("aria-label","Mostrar senha");$("authNotice").classList.remove("show");modal.classList.add("open");setTimeout(()=>$("authEmail").focus(),80);}
async function api(url,options={}){const response=await fetch(url,{credentials:"same-origin",...options,headers:{"Content-Type":"application/json",...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok){const detail=data.details?.fieldErrors;const fields=detail?Object.entries(detail).flatMap(([field,errors])=>(errors||[]).map(message=>field+": "+message)).join(" · "):"";throw new Error(data.message||fields||data.error||"Não foi possível concluir.");}return data;}
async function refresh(){
 let data;
 try{data=await api("/api/me");}catch{currentUser=null;$("loginTop").hidden=false;$("logoutTop").hidden=true;$("accountStatus").innerHTML='<i class="dot"></i> Desconectado';$("publicDashboard").hidden=true;$("publicLogout").hidden=true;$("publicLogin").hidden=false;$("publicRegister").hidden=false;showPublicHome();return;}
 currentUser=data.user;showPublicHome();$("loginTop").hidden=true;$("logoutTop").hidden=false;$("accountStatus").innerHTML='<i class="dot"></i> '+currentUser.email;const dash=$("publicDashboard"),out=$("publicLogout");if(dash)dash.hidden=false;if(out)out.hidden=false;$("publicLogin").hidden=true;$("publicRegister").hidden=true;
 try{const twitch=await api("/api/auth/status");const connected=twitch.connected;document.querySelectorAll("#connectTop,#connectEmpty").forEach(b=>{b.textContent=connected?"Twitch conectada ✓":"Conectar Twitch ↗";b.disabled=false;});const status=$("dashboard").querySelector(".metric[style]");if(status)status.textContent=connected?"Conectada":"Não conectada";}catch(e){console.warn("Não foi possível carregar status Twitch:",e);}
 await loadHistory();
}
$("loginTop").onclick=()=>openAuth("login");
$("publicDashboard").onclick=()=>showPage("dashboard");
$("publicLogout").onclick=()=>$("logoutTop").click();
$("backHome").onclick=()=>currentUser?showPage("dashboard"):showPublicHome();
["publicLogin","heroLogin"].forEach(id=>$(id).onclick=()=>openAuth("login"));
["publicRegister","heroRegister","howRegister","bottomRegister"].forEach(id=>$(id).onclick=()=>openAuth("register"));
document.querySelectorAll("[data-public-page]").forEach(button=>button.addEventListener("click",()=>showPage(button.dataset.publicPage)));
document.querySelectorAll("[data-auth-page]").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();modal.classList.remove("open");showPage(link.dataset.authPage);}));
$("togglePassword").onclick=()=>{const field=$("authPassword"),visible=field.type==="password";field.type=visible?"text":"password";$("togglePassword").textContent=visible?"Ocultar":"Mostrar";$("togglePassword").setAttribute("aria-label",visible?"Ocultar senha":"Mostrar senha");};
document.querySelectorAll("[data-public-scroll]").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();$(link.dataset.publicScroll).scrollIntoView({behavior:"smooth"});}));
$("connectTop").onclick=$("connectEmpty").onclick=()=>{if(!currentUser)return openAuth();location.href="/auth/twitch";};
$("closeModal").onclick=()=>modal.classList.remove("open");
modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.remove("open");});
document.addEventListener("keydown",e=>{if(e.key==="Escape")modal.classList.remove("open");});
$("authSwitch").onclick=()=>openAuth(authMode==="login"?"register":"login");
$("authSubmit").onclick=async()=>{
 const email=$("authEmail").value.trim(),password=$("authPassword").value;
 if(!email||!password){notice("Informe seu e-mail e sua senha.",true);return;}
 if(authMode==="register"&&password.length<10){notice("Sua senha precisa ter pelo menos 10 caracteres.",true);return;}
 $("authSubmit").disabled=true;$("authSubmit").textContent=authMode==="login"?"Entrando...":"Criando conta...";
 try{
  const result=await api(authMode==="login"?"/api/login":"/api/register",{method:"POST",body:JSON.stringify({email,password})});
  if(authMode==="register"&&!result.user){notice("O servidor não confirmou a criação da conta. Tente novamente.",true);return;}
  modal.classList.remove("open");await refresh();
  if(!currentUser){openAuth("login");notice("A conta foi enviada, mas a sessão não foi iniciada. Entre com o mesmo e-mail e senha.",true);}
 }catch(e){notice(e.message==="email_already_registered"?"Este e-mail já possui cadastro. Entre na sua conta.":e.message,true);}
 finally{$("authSubmit").disabled=false;$("authSubmit").textContent=authMode==="login"?"Entrar na minha conta":"Criar minha conta";}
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
 let startX=null;
 track.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;startX=e.clientX;});
 track.addEventListener("pointerup",e=>{if(startX===null)return;const delta=e.clientX-startX;startX=null;if(Math.abs(delta)>38){index=(index+(delta<0?1:2))%3;render();}});
 track.addEventListener("pointercancel",()=>{startX=null;});
})();

// Scroll Reveal acessível e respeitando a preferência por movimento reduzido.
let revealObserver=null;
function observeReveal(){
 const targets=document.querySelectorAll(".page.show .reveal-on-scroll, #publicHome:not([hidden]) .reveal-on-scroll");
 if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){targets.forEach(el=>el.classList.add("revealed"));return;}
 if(!("IntersectionObserver" in window)){targets.forEach(el=>el.classList.add("revealed"));return;}
 if(!revealObserver)revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("revealed");revealObserver.unobserve(entry.target);}}),{root:null,threshold:.04,rootMargin:"0px 0px -24px 0px"});
 targets.forEach(el=>{if(!el.classList.contains("revealed"))revealObserver.observe(el);});
}

// Aparência base escolhida pelo usuário; temas comemorativos são automáticos e temporários.
const themeSelect=$("themeSelect"),themeDescription=$("themeDescription"),seasonStatus=$("seasonStatus");
const themePreferenceKey="bob-lost-clips-theme";
const pad2=n=>String(n).padStart(2,"0");
const localDate=(year,month,day)=>new Date(year,month-1,day);
const easterSunday=year=>{
 const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3);
 const h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
 const month=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1;
 return localDate(year,month,day);
};
const addDays=(date,days)=>{const result=new Date(date);result.setDate(result.getDate()+days);return result;};
const nthWeekday=(year,month,weekday,nth)=>{
 const first=localDate(year,month,1);
 return localDate(year,month,1+((7+weekday-first.getDay())%7)+(nth-1)*7);
};
const seasonalCalendar=year=>{
 const easter=easterSunday(year),carnivalSaturday=addDays(easter,-50),carnivalTuesday=addDays(easter,-47);
 const corpus=addDays(easter,60);
 const day=(date)=>date.getDate(),month=(date)=>date.getMonth()+1;
 const fixed=(name,label,emoji,start,end,color)=>({name,label,emoji,start:localDate(year,start[0],start[1]),end:localDate(year,end[0],end[1]),color});
 return [
  fixed("newyear","Ano Novo","🎆",[1,1],[1,3],"#18345b"),
  {name:"carnival",label:"Carnaval",emoji:"🎭",start:carnivalSaturday,end:carnivalTuesday,color:"#50216f"},
  {name:"easter",label:"Páscoa",emoji:"🐣",start:addDays(easter,-2),end:easter,color:"#554080"},
  fixed("tiradentes","Tiradentes","🇧🇷",[4,19],[4,22],"#174c38"),
  fixed("labor","Dia do Trabalhador","🛠️",[4,30],[5,2],"#254c65"),
  {name:"mothers",label:"Dia das Mães",emoji:"🌷",start:addDays(nthWeekday(year,5,0,2),-1),end:addDays(nthWeekday(year,5,0,2),1),color:"#7a3458"},
  {name:"corpus",label:"Corpus Christi",emoji:"✨",start:addDays(corpus,-1),end:addDays(corpus,1),color:"#51427d"},
  fixed("valentines","Dia dos Namorados","❤️",[6,10],[6,13],"#702c4b"),
  fixed("saojoao","São João e Festas Juninas","🔥",[6,19],[6,25],"#78451e"),
  {name:"fathers",label:"Dia dos Pais",emoji:"👔",start:addDays(nthWeekday(year,8,0,2),-1),end:addDays(nthWeekday(year,8,0,2),1),color:"#24506a"},
  fixed("halloween","Halloween","🎃",[10,25],[10,31],"#633b19"),
  fixed("republic","Proclamação da República","🇧🇷",[11,14],[11,16],"#174c38"),
  fixed("christmas","Natal","🎄",[12,1],[12,25],"#16452e"),
  {name:"newyear",label:"Ano Novo",emoji:"🎆",start:localDate(year,12,26),end:localDate(year+1,1,3),color:"#18345b"}
 ];
};
function activeSeason(now=new Date()){
 const today=localDate(now.getFullYear(),now.getMonth()+1,now.getDate()).getTime();
 for(const year of [now.getFullYear()-1,now.getFullYear(),now.getFullYear()+1]){
  const season=seasonalCalendar(year).find(item=>today>=item.start.getTime()&&today<=item.end.getTime());
  if(season)return season;
 }
 return null;
}
let savedTheme="system";
try{savedTheme=localStorage.getItem(themePreferenceKey)||"system";}catch{}
if(!["system","light","dark"].includes(savedTheme))savedTheme="system";
function applyTheme(){
 const season=activeSeason();
 const deviceLight=window.matchMedia?.("(prefers-color-scheme: light)").matches;
 const base=savedTheme==="system"?(deviceLight?"light":"dark"):savedTheme;
 const active=season?.name||base;
 document.documentElement.dataset.theme=active;
 if(themeSelect)themeSelect.value=savedTheme;
 if(themeDescription){
  themeDescription.textContent=season
   ? season.emoji+" "+season.label+" está ativo automaticamente até "+season.end.toLocaleDateString("pt-BR")+". Depois, o tema escolhido em Aparência base volta sozinho."
   : "Nenhuma edição comemorativa ativa agora. A próxima edição entra automaticamente pelo calendário.";
 }
 if(seasonStatus){seasonStatus.dataset.active=season?"true":"false";}
 const meta=document.querySelector('meta[name="theme-color"]');
 if(meta)meta.content=active==="light"?"#f3f6fb":season?.color||"#0b1020";
}
if(themeSelect)themeSelect.addEventListener("change",()=>{
 savedTheme=themeSelect.value;
 try{localStorage.setItem(themePreferenceKey,savedTheme);}catch{}
 applyTheme();
});
const publicTheme=$("publicTheme");
if(publicTheme)publicTheme.addEventListener("click",()=>{
 const choices=["system","light","dark"];
 savedTheme=choices[(choices.indexOf(savedTheme)+1)%choices.length];
 try{localStorage.setItem(themePreferenceKey,savedTheme);}catch{}
 applyTheme();
});
window.matchMedia?.("(prefers-color-scheme: light)").addEventListener?.("change",()=>{if(savedTheme==="system")applyTheme();});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)applyTheme();});
applyTheme();

observeReveal();
