const examples={
window:`引「包:yanmai」为 言麦；

定 欢迎 为 言麦.标题（「欢迎来到言麦」）；
定 开始 为 言麦.动作（「app.start」）；

定 内容 为 言麦.垂直（【
    欢迎，
    言麦.文本（「言序正在驱动这扇原生窗口。」），
    言麦.按钮（「开始创造」，开始）
】）.间距（16）.修饰（言麦.内边距（28））；

定 程序 为 言麦.应用（「灵感」）
    .添窗口（言麦.窗口（「灵感」，内容））；

言麦.运行（程序）；`,
menubar:`引「包:yanmai」为 言麦；

定 在线 为 言麦.布尔状态（「service.online」，真）；
定 内容 为 言麦.垂直（【
    言麦.标题（「服务在线」），
    言麦.绑定开关（「sync」，「自动同步」，在线.绑定（）），
    言麦.按钮（「立即刷新」，「service.refresh」）
】）.间距（12）.修饰（言麦.内边距（16））；

定 程序 为 言麦.应用（「状态中心」）
    .设程序坞图标（假）
    .添状态（在线）
    .添菜单栏项目（言麦.菜单栏项目（
        「status」，「waveform.path.ecg」，「状态中心」，内容
    ）.尺寸（320，240））；

言麦.运行（程序）；`,
state:`引「包:yanmai」为 言麦；

定 次数 为 言麦.数值状态（「counter.value」，0）；
定 增加 为 言麦.动作（「counter.increment」）；

定 程序 为 言麦.应用（「计数器」）
    .添状态（次数）
    .添窗口（言麦.窗口（「计数器」，言麦.垂直（【
        言麦.绑定文本（次数.绑定（）），
        言麦.按钮（「+1」，增加）
    】）））
    .当事件（法（事件）则
        若 事件.名称 等于 增加.名称 则
            次数.增加（1）；
        终
    终）；

言麦.运行（程序）；`};
const output=document.querySelector('#code-output');
const escapeHTML=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function highlight(code){return escapeHTML(code).replace(/（「([^」]*)」）/g,'（<span class="tok-string">「$1」</span>）').replace(/「([^」]*)」/g,'<span class="tok-string">「$1」</span>').replace(/\b(引|为|定|法|则|若|等于|终|真|假)\b/g,'<span class="tok-key">$1</span>').replace(/([\p{Script=Han}]+)(?=（)/gu,'<span class="tok-call">$1</span>')}
function showCode(name){output.innerHTML=highlight(examples[name]);document.querySelectorAll('[data-code]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.code===name)))}
showCode('window');
document.querySelectorAll('[data-code]').forEach(b=>b.addEventListener('click',()=>showCode(b.dataset.code)));
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const nav=document.querySelector('.nav-wrap');addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>28),{passive:true});
const toast=document.querySelector('.toast');let toastTimer;
async function copy(text){try{await navigator.clipboard.writeText(text);toast.textContent='已复制到剪贴板';}catch{toast.textContent='复制失败，请手动选择';}toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1800)}
document.querySelector('.copy-code').addEventListener('click',()=>{const active=document.querySelector('[data-code][aria-selected=true]');copy(examples[active.dataset.code])});
document.querySelector('.copy-install').addEventListener('click',()=>copy(document.querySelector('.install code').textContent));
document.querySelector('.demo-toggle').addEventListener('click',e=>e.currentTarget.classList.toggle('off'));
const tilt=document.querySelector('[data-tilt]');if(matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){document.querySelector('.hero-visual').addEventListener('pointermove',e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tilt.style.transform=`rotateY(${x*7-4}deg) rotateX(${-y*5+2}deg) translateY(${y*4}px)`});document.querySelector('.hero-visual').addEventListener('pointerleave',()=>tilt.style.transform='rotateY(-4deg) rotateX(2deg)')}
