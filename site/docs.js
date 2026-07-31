const toast=document.querySelector('.toast');let toastTimer;
document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{const text=button.parentElement.querySelector('code').innerText;try{await navigator.clipboard.writeText(text);toast.textContent='已复制到剪贴板';}catch{toast.textContent='复制失败，请手动选择';}toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1600)}));
const links=[...document.querySelectorAll('.docs-sidebar a')];
const sections=links.map(link=>document.querySelector(link.hash)).filter(Boolean);
const observer=new IntersectionObserver(entries=>{const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];if(!visible)return;links.forEach(link=>link.classList.toggle('active',link.hash===`#${visible.target.id}`));},{rootMargin:'-15% 0px -72% 0px'});
sections.forEach(section=>observer.observe(section));
