const examples={
showcase:{filename:'示例 · 言麦展示台.yx',image:'assets/showcase.png',alt:'言序与言麦展示台真实 SwiftUI 截图',caption:'言麦展示台 · 真实 SwiftUI 输出',code:`定 主界面 为 界面.垂直（【
    主标题，
    界面.文本（「用中文对象，构建真正原生的麦金塔应用。」），
    界面.水平（【语言介绍，界面介绍】），
    能力一览
】）.设间距（16）.内边距（28）；

定 主窗口 为 界面.窗口（「言序与言麦」，主界面）
    .尺寸（860，650）
    .最小尺寸（820，620）；

定 应用 为 界面.应用（「言麦展示台」）
    .添窗口（主窗口）；`},
workbench:{filename:'示例 · 项目工作台.yx',image:'assets/workbench.png',alt:'言麦项目工作台真实 SwiftUI 截图',caption:'项目工作台 · 真实 SwiftUI 输出',code:`定 根 为 界面.分栏（
    项目列表，
    任务列表，
    详情
）；

定 主窗口 为 界面.窗口（「言麦项目工作台」，根）
    .尺寸（1180，760）
    .最小尺寸（820，520）；

定 应用 为 界面.应用（「言麦项目工作台」）
    .设文档型（真）
    .设设置（设置）
    .添窗口（主窗口）
    .添菜单（文件菜单）
    .添菜单（构建菜单）；`},
menubar:{filename:'示例 · 菜单栏工具.yx',image:'assets/menubar.png',alt:'言麦菜单栏工具真实 SwiftUI 截图',caption:'菜单栏工具 · 真实 SwiftUI 输出',code:`定 菜单内容 为 界面.垂直（【
    界面.标题（「言麦菜单栏工具」），
    搜索输入，
    启用开关，
    强度滑块，
    模式选择，
    界面.按钮（「退出」，退出动作）
】）.设间距（12）；

定 应用 为 界面.应用（「言麦菜单栏工具」）
    .添状态（搜索状态）
    .添状态（启用状态）
    .添状态（强度状态）
    .添菜单栏项目（状态项目）
    .当事件（处理事件）；`}};
const output=document.querySelector('#code-output');
const filename=document.querySelector('#code-filename');
const preview=document.querySelector('#code-preview');
const caption=document.querySelector('#code-caption');
const escapeHTML=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function highlight(code){return escapeHTML(code).replace(/（「([^」]*)」）/g,'（<span class="tok-string">「$1」</span>）').replace(/「([^」]*)」/g,'<span class="tok-string">「$1」</span>').replace(/\b(引|为|定|法|则|若|等于|终|真|假)\b/g,'<span class="tok-key">$1</span>').replace(/([\p{Script=Han}]+)(?=（)/gu,'<span class="tok-call">$1</span>')}
function showCode(name){const example=examples[name];output.innerHTML=highlight(example.code);filename.textContent=example.filename;preview.src=example.image;preview.alt=example.alt;caption.textContent=example.caption;document.querySelectorAll('[data-code]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.code===name)))}
showCode('showcase');
document.querySelectorAll('[data-code]').forEach(b=>b.addEventListener('click',()=>showCode(b.dataset.code)));
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const nav=document.querySelector('.nav-wrap');addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>28),{passive:true});
const toast=document.querySelector('.toast');let toastTimer;
async function copy(text){try{await navigator.clipboard.writeText(text);toast.textContent='已复制到剪贴板';}catch{toast.textContent='复制失败，请手动选择';}toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1800)}
document.querySelector('.copy-code').addEventListener('click',()=>{const active=document.querySelector('[data-code][aria-selected=true]');copy(examples[active.dataset.code].code)});
document.querySelector('.copy-install').addEventListener('click',()=>copy(document.querySelector('.install code').textContent));
document.querySelector('.demo-toggle').addEventListener('click',e=>e.currentTarget.classList.toggle('off'));
