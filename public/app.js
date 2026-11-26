
const pages=[...document.querySelectorAll('.page')], nav=[...document.querySelectorAll('[data-page]')], modal=document.getElementById('authModal');
function showPage(id){pages.forEach(p=>p.classList.toggle('show',p.id===id));nav.forEach(n=>n.classList.toggle('active',n.dataset.page===id));document.getElementById('crumb').textContent=({dashboard:'Dashboard',api:'Minha API',integrations:'Integrações',history:'Histórico de clips',settings:'Configurações'})[id];document.getElementById('sidebar').classList.remove('open')}
nav.forEach(n=>n.addEventListener('click',()=>showPage(n.dataset.page)));
document.getElementById('menu').onclick=()=>document.getElementById('sidebar').classList.toggle('open');
['loginTop','connectTop','connectEmpty'].forEach(id=>document.getElementById(id).onclick=()=>modal.classList.add('open'));
document.getElementById('closeModal').onclick=()=>modal.classList.remove('open');
modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.remove('open')});
document.getElementById('authSubmit').onclick=()=>document.getElementById('authNotice').classList.add('show');
