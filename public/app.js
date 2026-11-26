const pages=[...document.querySelectorAll(".page")],nav=[...document.querySelectorAll("[data-page]")],modal=document.getElementById("authModal");
let authMode="login",currentUser=null;
const $=id=>document.getElementById(id);
const appShell=document.querySelector(".app"),publicHome=$("publicHome");
const supportedLocales=["pt-BR","en","es","zh-CN","zh-TW","fr","de","it","ja","ko","ru","ar","hi"];
const localeAliases={"pt":"pt-BR","zh":"zh-CN"};
function detectLocale(){const candidates=[...(navigator.languages||[]),navigator.language||"pt-BR"];for(const raw of candidates){const value=String(raw);if(supportedLocales.includes(value))return value;const base=value.split("-")[0];if(localeAliases[base])return localeAliases[base];const match=supportedLocales.find(x=>x.toLowerCase()===base.toLowerCase());if(match)return match;}return "pt-BR";}
const translations={
"en":{"Configurações":"Settings","Preferências":"Preferences","Aparência e tema":"Appearance & theme","Aparência base":"Base appearance","Padrão do dispositivo":"Device default","Claro":"Light","Escuro":"Dark","Idioma / Language":"Language","Idioma da interface":"Interface language","Entrar":"Sign in","Criar conta":"Create account","Sair":"Sign out","Sobre":"About","Privacidade":"Privacy","Segurança":"Security","Recursos":"Features","Início":"Home","Meu painel ↗":"My dashboard ↗","Conectar Twitch ↗":"Connect Twitch ↗","Histórico de clips":"Clip history","Integrações":"Integrations","Dashboard":"Dashboard","Central de clips":"Clip center","Conectada":"Connected","Não conectada":"Not connected"},
"es":{"Configurações":"Configuración","Preferências":"Preferencias","Aparência e tema":"Apariencia y tema","Aparência base":"Apariencia base","Padrão do dispositivo":"Predeterminado del dispositivo","Claro":"Claro","Escuro":"Oscuro","Idioma / Language":"Idioma","Idioma da interface":"Idioma de la interfaz","Entrar":"Iniciar sesión","Criar conta":"Crear cuenta","Sair":"Cerrar sesión","Sobre":"Acerca de","Privacidade":"Privacidad","Segurança":"Seguridad","Recursos":"Funciones","Início":"Inicio","Meu painel ↗":"Mi panel ↗","Histórico de clips":"Historial de clips","Integrações":"Integraciones"},
"zh-CN":{"Configurações":"设置","Preferências":"偏好设置","Aparência e tema":"外观与主题","Aparência base":"基础外观","Padrão do dispositivo":"跟随设备","Claro":"浅色","Escuro":"深色","Idioma / Language":"语言","Idioma da interface":"界面语言","Entrar":"登录","Criar conta":"创建账户","Sair":"退出","Sobre":"关于","Privacidade":"隐私","Segurança":"安全","Recursos":"功能","Início":"首页","Meu painel ↗":"我的控制台 ↗","Histórico de clips":"剪辑历史","Integrações":"集成"},
"zh-TW":{"Configurações":"設定","Preferências":"偏好設定","Aparência e tema":"外觀與主題","Aparência base":"基本外觀","Padrão do dispositivo":"跟隨裝置","Claro":"淺色","Escuro":"深色","Idioma / Language":"語言","Idioma da interface":"介面語言","Entrar":"登入","Criar conta":"建立帳戶","Sair":"登出","Sobre":"關於","Privacidade":"隱私","Segurança":"安全","Recursos":"功能","Início":"首頁","Meu painel ↗":"我的控制台 ↗","Histórico de clips":"剪輯紀錄","Integrações":"整合"},
"fr":{"Configurações":"Paramètres","Preferências":"Préférences","Aparência e tema":"Apparence et thème","Aparência base":"Apparence de base","Padrão do dispositivo":"Par défaut de l’appareil","Claro":"Clair","Escuro":"Sombre","Idioma / Language":"Langue","Idioma da interface":"Langue de l’interface","Entrar":"Connexion","Criar conta":"Créer un compte","Sair":"Déconnexion","Sobre":"À propos","Privacidade":"Confidentialité","Segurança":"Sécurité","Recursos":"Fonctionnalités","Início":"Accueil","Meu painel ↗":"Mon tableau de bord ↗","Histórico de clips":"Historique des clips","Integrações":"Intégrations"},
"de":{"Configurações":"Einstellungen","Preferências":"Präferenzen","Aparência e tema":"Darstellung und Design","Aparência base":"Grunddarstellung","Padrão do dispositivo":"Gerätestandard","Claro":"Hell","Escuro":"Dunkel","Idioma / Language":"Sprache","Idioma da interface":"Oberflächensprache","Entrar":"Anmelden","Criar conta":"Konto erstellen","Sair":"Abmelden","Sobre":"Über uns","Privacidade":"Datenschutz","Segurança":"Sicherheit","Recursos":"Funktionen","Início":"Startseite","Meu painel ↗":"Mein Dashboard ↗","Histórico de clips":"Clip-Verlauf","Integrações":"Integrationen"},
"it":{"Configurações":"Impostazioni","Preferências":"Preferenze","Aparência e tema":"Aspetto e tema","Aparência base":"Aspetto base","Padrão do dispositivo":"Predefinito del dispositivo","Claro":"Chiaro","Escuro":"Scuro","Idioma / Language":"Lingua","Idioma da interface":"Lingua dell’interfaccia","Entrar":"Accedi","Criar conta":"Crea account","Sair":"Esci","Sobre":"Informazioni","Privacidade":"Privacy","Segurança":"Sicurezza","Recursos":"Funzionalità","Início":"Home","Meu painel ↗":"La mia dashboard ↗","Histórico de clips":"Cronologia clip","Integrações":"Integrazioni"},
"ja":{"Configurações":"設定","Preferências":"環境設定","Aparência e tema":"外観とテーマ","Aparência base":"基本テーマ","Padrão do dispositivo":"端末の設定に従う","Claro":"ライト","Escuro":"ダーク","Idioma / Language":"言語","Idioma da interface":"表示言語","Entrar":"ログイン","Criar conta":"アカウント作成","Sair":"ログアウト","Sobre":"概要","Privacidade":"プライバシー","Segurança":"セキュリティ","Recursos":"機能","Início":"ホーム","Meu painel ↗":"マイダッシュボード ↗","Histórico de clips":"クリップ履歴","Integrações":"連携"},
"ko":{"Configurações":"설정","Preferências":"환경설정","Aparência e tema":"모양 및 테마","Aparência base":"기본 모양","Padrão do dispositivo":"기기 기본값","Claro":"라이트","Escuro":"다크","Idioma / Language":"언어","Idioma da interface":"인터페이스 언어","Entrar":"로그인","Criar conta":"계정 만들기","Sair":"로그아웃","Sobre":"소개","Privacidade":"개인정보","Segurança":"보안","Recursos":"기능","Início":"홈","Meu painel ↗":"내 대시보드 ↗","Histórico de clips":"클립 기록","Integrações":"연동"},
"ru":{"Configurações":"Настройки","Preferências":"Параметры","Aparência e tema":"Внешний вид и тема","Aparência base":"Основной вид","Padrão do dispositivo":"Как на устройстве","Claro":"Светлая","Escuro":"Тёмная","Idioma / Language":"Язык","Idioma da interface":"Язык интерфейса","Entrar":"Войти","Criar conta":"Создать аккаунт","Sair":"Выйти","Sobre":"О проекте","Privacidade":"Конфиденциальность","Segurança":"Безопасность","Recursos":"Возможности","Início":"Главная","Meu painel ↗":"Моя панель ↗","Histórico de clips":"История клипов","Integrações":"Интеграции"},
"ar":{"Configurações":"الإعدادات","Preferências":"التفضيلات","Aparência e tema":"المظهر والسمة","Aparência base":"المظهر الأساسي","Padrão do dispositivo":"إعداد الجهاز","Claro":"فاتح","Escuro":"داكن","Idioma / Language":"اللغة","Idioma da interface":"لغة الواجهة","Entrar":"تسجيل الدخول","Criar conta":"إنشاء حساب","Sair":"تسجيل الخروج","Sobre":"حول","Privacidade":"الخصوصية","Segurança":"الأمان","Recursos":"الميزات","Início":"الرئيسية","Meu painel ↗":"لوحة التحكم ↗","Histórico de clips":"سجل المقاطع","Integrações":"التكاملات"},
"hi":{"Configurações":"सेटिंग्स","Preferências":"प्राथमिकताएँ","Aparência e tema":"रूप और थीम","Aparência base":"मूल रूप","Padrão do dispositivo":"डिवाइस डिफ़ॉल्ट","Claro":"हल्का","Escuro":"गहरा","Idioma / Language":"भाषा","Idioma da interface":"इंटरफ़ेस भाषा","Entrar":"लॉग इन","Criar conta":"खाता बनाएँ","Sair":"लॉग आउट","Sobre":"परिचय","Privacidade":"गोपनीयता","Segurança":"सुरक्षा","Recursos":"विशेषताएँ","Início":"होम","Meu painel ↗":"मेरा डैशबोर्ड ↗","Histórico de clips":"क्लिप इतिहास","Integrações":"इंटीग्रेशन"}
};
let activeLocale="pt-BR";
const originalTextNodes=new WeakMap();
function applyLanguage(locale){
 activeLocale=supportedLocales.includes(locale)?locale:"pt-BR";
 document.documentElement.lang=activeLocale;
 document.documentElement.dir=activeLocale==="ar"?"rtl":"ltr";
 const dictionary=translations[activeLocale]||{};
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){if(!originalTextNodes.has(node))originalTextNodes.set(node,node.nodeValue);const original=originalTextNodes.get(node);const raw=original.trim();node.nodeValue=dictionary[raw]?original.replace(raw,dictionary[raw]):original;}
 const selector=$("languageSelect");if(selector)selector.value=activeLocale;
 try{localStorage.setItem("bob-lost-clips-locale",activeLocale);}catch{}
}

function showPublicHome(){if(appShell)appShell.hidden=true;if(publicHome)publicHome.hidden=false;window.scrollTo({top:0,behavior:"smooth"});requestAnimationFrame(observeReveal);}
function showAppShell(){if(publicHome)publicHome.hidden=true;if(appShell)appShell.hidden=false;}
function showPage(id){showAppShell();window.scrollTo({top:0,behavior:"instant"});pages.forEach(p=>p.classList.toggle("show",p.id===id));nav.forEach(n=>n.classList.toggle("active",n.dataset.page===id));$("crumb").textContent=({dashboard:"Dashboard",api:"Minha API",integrations:"Integrações",history:"Histórico de clips",settings:"Configurações",about:"Sobre",privacy:"Privacidade",security:"Segurança"})[id]||"Dashboard";$("sidebar").classList.remove("open");requestAnimationFrame(observeReveal);if(id==="integrations"&&currentUser)loadBotApis();}
nav.forEach(n=>n.addEventListener("click",()=>showPage(n.dataset.page)));
$("menu").onclick=()=>$("sidebar").classList.toggle("open");
function notice(message,error=false){const el=$("authNotice");el.textContent=message;el.classList.add("show");el.style.color=error?"#ff8b8b":"#8ee0b2";}
function openAuth(mode="login") {authMode=mode;$("modalTitle").textContent=mode==="login"?"Bem-vindo de volta.":"Crie sua conta.";$("authDescription").textContent=mode==="login"?"Acesse sua conta para continuar.":"Comece a configurar sua Twitch e suas integrações.";$("authSubmit").textContent=mode==="login"?"Entrar na minha conta":"Criar minha conta";$("authSwitch").innerHTML=mode==="login"?"Ainda não tem conta? <b>Criar conta</b>":"Já tem uma conta? <b>Entrar</b>";$("authPassword").autocomplete=mode==="login"?"current-password":"new-password";$("authPassword").placeholder=mode==="login"?"Digite sua senha":"Mínimo de 10 caracteres";$("passwordHint").textContent=mode==="login"?"Use sua senha cadastrada para entrar.":"Sua senha deve ter pelo menos 10 caracteres.";$("authPassword").type="password";$("togglePassword").textContent="Mostrar";$("togglePassword").setAttribute("aria-label","Mostrar senha");$("authNotice").classList.remove("show");modal.classList.add("open");setTimeout(()=>$("authEmail").focus(),80);}
async function api(url,options={}){const response=await fetch(url,{credentials:"same-origin",...options,headers:{"Content-Type":"application/json",...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok){const detail=data.details?.fieldErrors;const fields=detail?Object.entries(detail).flatMap(([field,errors])=>(errors||[]).map(message=>field+": "+message)).join(" · "):"";throw new Error(data.message||fields||data.error||"Não foi possível concluir.");}return data;}
async function refresh(){
 let data;
 try{data=await api("/api/me");}catch{currentUser=null;$("loginTop").hidden=false;$("logoutTop").hidden=true;$("accountStatus").innerHTML='<i class="dot"></i> Desconectado';$("publicDashboard").hidden=true;$("publicLogout").hidden=true;$("publicLogin").hidden=false;$("publicRegister").hidden=false;showPublicHome();return;}
 currentUser=data.user;const preferredLocale=currentUser.locale||localStorage.getItem("bob-lost-clips-locale")||detectLocale();applyLanguage(preferredLocale);if(!currentUser.locale){api("/api/preferences",{method:"PUT",body:JSON.stringify({locale:preferredLocale})}).then(()=>{currentUser.locale=preferredLocale;}).catch(()=>{});}showPublicHome();$("loginTop").hidden=true;$("logoutTop").hidden=false;$("accountStatus").innerHTML='<i class="dot"></i> '+currentUser.email;const dash=$("publicDashboard"),out=$("publicLogout");if(dash)dash.hidden=false;if(out)out.hidden=false;$("publicLogin").hidden=true;$("publicRegister").hidden=true;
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
async function loadHistory(){try{const {clips}=await api("/api/clips");const area=$("historyArea");area.className="";area.innerHTML=clips.length?clips.map(c=>'<div class="service"><div><b>'+escapeHtml(c.display_name||c.twitch_clip_id)+'</b><div class="sub">'+escapeHtml(c.twitch_clip_id)+' · '+new Date(c.created_at).toLocaleString("pt-BR")+'</div></div><a target="_blank" rel="noopener" href="https://clips.twitch.tv/'+encodeURIComponent(c.twitch_clip_id)+'">Abrir clip ↗</a></div>').join(""):'Nenhum clip registrado ainda.';}catch(e){$("historyArea").textContent=e.message;}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
if(new URLSearchParams(location.search).get("twitch")==="connected"){history.replaceState({}, "", "/");}
refresh();

const botApiLabels={Nightbot:"Integração Nightbot",StreamElements:"Integração StreamElements",Wizebot:"Integração Wizebot"};
function botApiLine(bot,key){
 const endpoint=bot==="Nightbot"?"/api/clips/nightbot":bot==="StreamElements"?"/api/clips/streamelements":"/api/clips/create?integration=wizebot";
 const separator=endpoint.includes("?")?"&":"?";
 const url=location.origin+endpoint+separator+"key="+encodeURIComponent(key);
 return bot==="Wizebot"?"$urlcall("+url+",0,0)":bot==="Nightbot"?"$(urlfetch "+url+")":"$(customapi "+url+")";
}
function renderBotApi(bot,record){
 const target=$("bot-"+bot),button=document.querySelector('.bot-key[data-bot="'+bot+'"]');
 if(!target||!button)return;
 if(!record){
  target.innerHTML='<p class="sub">Nenhuma API criada para esta integração. Criar a API não altera as outras integrações.</p>';
  button.textContent="Criar API";
  return;
 }
 const legacy=Boolean(record.legacy),hidden=Boolean(record.is_hidden),hasSecret=Boolean(record.key)&&!hidden;
 const preview=legacy?"Chave antiga ativa · "+(record.key_prefix||"blc_")+"••••••":hidden?"••••••••••••••••":"";
 target.innerHTML='<p class="sub"><b>'+(legacy?"API antiga preservada.":hidden?"API criada e oculta.":"API pronta e visível.")+'</b> '+(legacy?"Esta chave continua válida, mas a versão anterior não guardou o valor recuperável. Ela não foi substituída.":"Sua chave fica salva de forma criptografada e pode ser exibida ou ocultada quando você decidir.")+'</p><div class="field"><label>Comando completo da API</label><input readonly class="bot-api-line" aria-label="Comando completo da API"></div><div class="api-key-actions"><button class="btn primary copy-api-line" '+(hasSecret?"":"disabled")+'>Copiar API completa</button><button class="btn toggle-api-visibility" '+(legacy?"disabled":"")+'>'+(legacy?"Valor indisponível":hidden?"Mostrar API":"Ocultar API")+'</button><button class="btn rotate-api-key">Substituir chave</button></div>';
 const field=target.querySelector(".bot-api-line");
 field.value=hasSecret?botApiLine(bot,record.key):preview;
 const copy=target.querySelector(".copy-api-line");
 copy.onclick=()=>navigator.clipboard.writeText(field.value).then(()=>alert("Comando da API copiado."));
 const toggle=target.querySelector(".toggle-api-visibility");
 toggle.onclick=async()=>{
  if(legacy)return;
  toggle.disabled=true;
  try{
   await api("/api/keys/"+encodeURIComponent(record.id)+"/visibility",{method:"PATCH",body:JSON.stringify({hidden:!hidden})});
   await loadBotApis();
  }catch(e){alert(e.message);toggle.disabled=false;}
 };
 target.querySelector(".rotate-api-key").onclick=async()=>{
  const accepted=confirm("Substituir a chave desta integração? A chave atual será invalidada e o comando salvo no bot precisará ser atualizado. As outras integrações não serão alteradas.");
  if(!accepted)return;
  const rotate=target.querySelector(".rotate-api-key");rotate.disabled=true;rotate.textContent="Substituindo...";
  try{
   await api("/api/keys/reset",{method:"POST",body:JSON.stringify({label:botApiLabels[bot]})});
   await loadBotApis();
  }catch(e){alert(e.message);rotate.disabled=false;rotate.textContent="Substituir chave";}
 };
 button.textContent=legacy?"Chave antiga preservada":hidden?"API oculta":"API disponível";
}
async function loadBotApis(){
 if(!currentUser)return;
 try{
  const {keys}=await api("/api/keys");
  for(const bot of Object.keys(botApiLabels)){
   const record=keys.filter(item=>item.label===botApiLabels[bot]).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at))[0]||null;
   renderBotApi(bot,record);
  }
 }catch(e){
  for(const bot of Object.keys(botApiLabels)){
   const target=$("bot-"+bot);if(target)target.textContent="Não foi possível carregar o estado da API: "+e.message;
  }
 }
}
document.querySelectorAll(".bot-key").forEach(button=>button.addEventListener("click",async()=>{
 const bot=button.dataset.bot,target=$("bot-"+button.dataset.bot);
 if(!currentUser){openAuth();return;}
 if(button.disabled)return;
 button.disabled=true;button.textContent="Verificando...";
 try{
  await api("/api/keys/ensure",{method:"POST",body:JSON.stringify({label:botApiLabels[bot]})});
  await loadBotApis();
 }catch(e){if(target)target.textContent=e.message;button.textContent="Tentar novamente";}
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
  fixed("labor","Dia do Trabalhador","🛠️",[4,30],[5,2],"#254c65"),
  {name:"mothers",label:"Dia das Mães",emoji:"🌷",start:addDays(nthWeekday(year,5,0,2),-1),end:addDays(nthWeekday(year,5,0,2),1),color:"#7a3458"},
  fixed("valentines","Dia dos Namorados","❤️",[6,10],[6,13],"#702c4b"),
  fixed("saojoao","São João e Festas Juninas","🔥",[6,19],[6,25],"#78451e"),
  {name:"fathers",label:"Dia dos Pais",emoji:"👔",start:addDays(nthWeekday(year,8,0,2),-1),end:addDays(nthWeekday(year,8,0,2),1),color:"#24506a"},
  fixed("halloween","Halloween","🎃",[10,25],[10,31],"#633b19"),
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
const languageSelect=$("languageSelect");
if(languageSelect){
 languageSelect.addEventListener("change",async()=>{
  const locale=languageSelect.value;applyLanguage(locale);
  if(currentUser){try{await api("/api/preferences",{method:"PUT",body:JSON.stringify({locale})});currentUser.locale=locale;}catch(e){console.error("Não foi possível salvar o idioma:",e);}}
 });
}
if(!currentUser)applyLanguage(localStorage.getItem("bob-lost-clips-locale")||detectLocale());

observeReveal();
