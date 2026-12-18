'use strict';
const $ = selector => document.querySelector(selector);
const main = $('#main');
const byId = id => papers.find(p => p.id === id);
const clean = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pages = {
  home:['Home','首页'], news:['News','动态'], publications:['Publications','论文'],
  research:['Research','研究项目'], fundings:['Fundings','科研资助'], openings:['Openings','加入我们']
};
let zh = false;
try { zh = localStorage.getItem('cg-lang') === 'zh'; } catch {}
const t = (en,cn) => zh ? cn : en;
const loc = pair => pair[+zh];
const names = {
  back:'<path d="m15 5-7 7 7 7"/>',
  outward:'<path d="M4 20 20 4M5 4h15v15"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  students:'<path d="M2 21v-2a6 6 0 0 1 12 0v2M16 13a5.5 5.5 0 0 1 6 5.5V21"/><circle cx="8" cy="7" r="4"/><path d="M16 3.3a4 4 0 0 1 0 7.4"/>',
  // GitHub Octicons, mark-github-16. See assets/octicons-license.txt.
  code:'<path fill="currentColor" stroke="none" transform="scale(1.5)" d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/>',
  mail:'<rect x="2" y="4.5" width="20" height="15" rx="2.4"/><path d="m3 6 9 7 9-7"/>',
  scholar:'<path fill="currentColor" stroke="none" d="M12 1 0 10l4.4 3.3a8 8 0 0 1 15.2 0L24 10z"/><circle cx="12" cy="16" r="6.6" fill="currentColor" stroke="none"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>',
  paper:'<path d="M14 2H5v20h14V7l-5-5Z"/><path d="M14 2v6h5m-10 5h6m-6 4h6"/>',
  pdf:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  project:'<path d="M2 7V5a1 1 0 0 1 1-1h6l3 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zM2 10h20"/>',
  cite:'<path fill="currentColor" stroke="none" d="M10.3 4C5 4.6 2 8.4 2 14.3q0 5.2 4.3 5.2c5.2 0 5.2-8-.2-8 0-2.3 1.8-4 4.2-4.8zm11.3 0c-5.3.6-8.3 4.4-8.3 10.3q0 5.2 4.3 5.2c5.2 0 5.2-8-.2-8 0-2.3 1.8-4 4.2-4.8z"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16.2 16.2 5 5"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  play:'<path d="m7 4 13 8-13 8Z" fill="currentColor"/>',
};
const icon = key => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">${names[key]}</svg>`;
const external = (url,text,cl='') => `<a class="${cl}" href="${clean(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`;

function nav(active) {
  document.documentElement.lang = t('en','zh-CN');
  $('#nav').innerHTML = Object.entries(pages).map(([id,pair]) =>
    `<a href="#${id}" ${active === id ? 'aria-current="page"' : ''}>${loc(pair)}</a>`).join('');
  $('#nav').setAttribute('aria-label',t('Main navigation','主导航'));
  $('#en').setAttribute('aria-pressed',!zh);
  $('#zh').setAttribute('aria-pressed',zh);
  $('#skip').textContent = t('Skip to content','直接阅读正文');
  $('#footer').innerHTML = `<div><a class="footer-name" href="#home">${t('Chao Guo','郭超')}</a>
    <p>${loc(profile.affiliation)}</p></div>`;
}
function sectionHeading(text,href,more) {
  return `<div class="section-heading"><h2>${text}</h2><a class="text-action" href="#${href}">${more}</a></div>`;
}
function newsList(data, showOmission=false) {
  const month = new Intl.DateTimeFormat(t('en-US','zh-CN'),{year:'numeric',month:'short',timeZone:'UTC'});
  return `<ol class="news">${data.map(([date,target,en,cn],i) => {
    const paper = byId(target);
    const [start,label,end] = t(en,cn).split(/\[|\]/);
    const formatted = month.format(new Date(date+'-01T00:00:00Z'));
    const stamp = data[i-1]?.[0] === date ? `<span class="sr-only">${formatted}</span>` : formatted;
    const tail = paper?.code ? end.replace('{code}',external(paper.code,t('Code','代码'))) : end;
    const omission = showOmission && i===data.length-1
      ? `<span class="news-ellipsis" role="img" aria-label="${t('Earlier news omitted','更早的动态已省略')}">…</span>` : '';
    return `<li><time datetime="${date}">${stamp}</time><div>${start}${external(paper?.url || target,label)}${tail}${omission}</div></li>`;
  }).join('')}</ol>`;
}

function home() {
  return `<section class="hero frame" aria-labelledby="home-title">
    <div class="hero-copy">
      <h1 id="home-title">${t('Chao Guo','郭超')}</h1>
      <p class="affiliation"><strong>${loc(profile.role)}</strong><br>${external(profile.institute,loc(profile.affiliation))}</p>
      <p class="hero-summary">${loc(profile.biography)}</p>
      <div class="contact-options">
        <div class="profile-links">
          <button type="button" id="email-toggle" aria-expanded="false" aria-controls="email-panel">${icon('mail')}${t('Email','邮箱')}</button>
          ${external(profile.scholar,icon('scholar')+t('Google Scholar','谷歌学术'))}
          <a href="#openings">${icon('students')}${t('Openings','招生')}</a>
        </div>
        <div id="email-panel" hidden>
          <span dir="ltr">${profile.email}</span>
          <div>
            <button type="button" id="copy-email" class="action" aria-live="polite">${icon('copy')}${t('Copy address','复制邮箱')}</button>
            <a class="action" href="mailto:${profile.email}">${icon('mail')}${t('Write email','写邮件')}</a>
          </div>
        </div>
      </div>
    </div>
    <figure class="hero-figure">
      <a class="hero-image" href="#research/painting" aria-label="${loc(projects.painting.title)}">
        <img src="assets/painting.webp" width="1440" height="1080" alt="${t('A blue robot arm painting an abstract canvas','蓝色机械臂在画布上绘制抽象画')}" fetchpriority="high">
      </a>
    </figure>
  </section>
  <section class="frame section-inner home-news">
    ${sectionHeading(t('Latest News','最新动态'),'news',t('All news','全部动态'))}
    ${newsList(updates.slice(0,3))}
  </section>
  <section class="home-research"><div class="frame section-inner">
    ${sectionHeading(t('Selected research','精选研究'),'research',t('All projects','全部项目'))}
    <div class="featured-projects">
      ${Object.entries(projects).slice(0,3).map(([id,p])=>`<article class="featured-project">
        <a class="featured-project-link" href="#research/${id}">
          <img src="${p.image}" alt="" width="640" height="400" loading="lazy">
          <div class="featured-project-copy">
            <p class="project-topic">${loc(p.topic)}</p>
            <h3>${loc(p.featuredTitle||p.title)}</h3>
          </div>
        </a></article>`).join('')}
    </div>
  </div></section>
  <section class="frame section-inner selected">
    ${sectionHeading(t('Selected Publications','精选论文'),'publications',t('All publications','全部论文'))}
    ${legend()}
    ${profile.featured.map(byId).map(paperRow).join('')}
  </section>`;
}
function newsPage() {
  const years = [...new Set(updates.map(u=>u[0].slice(0,4)))];
  return `<h1 class="page-title">${loc(pages.news)}</h1>${years.map((y,i)=>
    `<section class="annual"><h2>${y}</h2>${newsList(updates.filter(u=>u[0].startsWith(y)),i===years.length-1)}</section>`).join('')}`;
}
function fundingsPage() {
  const year = value => {
    const yyyy = value.slice(0,4);
    return `<time datetime="${yyyy}">${yyyy}</time>`;
  };
  return `<h1 class="page-title">${loc(pages.fundings)}</h1>
    <p class="funding-intro">${loc(funding.intro)}</p>
    <section class="grant-section">
      <h2>${t('Selected grants','代表性项目')}</h2>
      <ol class="grants">${funding.grants.filter(g=>zh || !g.zhOnly).map(g=>`<li>
        <div class="grant-dates">${year(g.start)}–${year(g.end)}</div>
        <div class="grant-about"><h3>${loc(g.title)}</h3><p>${loc(g.funder)}</p></div>
        ${g.role ? `<span class="grant-role">${loc(funding.roles[g.role])}</span>` : ''}
      </li>`).join('')}</ol>
    </section>
    <section class="industry"><h2>${t('Industry collaborations','企业合作')}</h2><p>${loc(funding.industry)}</p></section>`;
}

function openings() {
  return `<section class="frame interior">
    <header class="interior-heading">
      <h1>${t('Openings','加入我们')}</h1>
      <p>${t('We are looking for self-motivated PhD students, master’s students, and undergraduates to join our research team.',
        '欢迎对我们研究方向感兴趣的博士、硕士、本科、实习生加入。希望你有较强的主观能动性，认真负责。<span class="experience-note">有科研基础者优先。</span><strong class="internship-invite">欢迎自我驱动力强的同学申请科研实习！</strong>')}</p>
    </header>
    <div class="openings-layout">
      <div class="openings-list">
        <article class="opening">
          <h2>${t('Graduate research','研究生培养')}</h2>
          <p>${t('For prospective master’s and PhD students interested in LLM agents, reasoning for long-horizon tasks or embodied AI.','面向有意攻读硕士或博士学位，对大模型智能体、长程任务推理、具身智能等方向感兴趣的同学。')}</p>
        </article>
        <article class="opening">
          <h2>${t('Research internships','科研实习')}</h2>
          <p>${t('We welcome undergraduates interested in research on LLM agents, long-horizon reasoning, narrative reasoning and generation, or robotic painting.','欢迎希望参与大模型智能体、长程任务推理、剧情推理与生成、机器人绘画等科研工作的本科生。')}</p>
        </article>
        <article class="opening">
          <h2>${t('Research collaboration','科研合作')}</h2>
          <p>${t('I welcome collaborations on research questions of shared interest.','欢迎围绕共同关心的研究问题开展合作。')}</p>
        </article>
      </div>
      <aside class="contact-panel">
        <h2>${t('Get in touch','联系我')}</h2>
        <p>${t('Please introduce yourself, attach your CV or examples of your research, and tell me which topics interest you.','请附上简短的自我介绍、简历或科研成果，并说明你感兴趣的研究方向。')}</p>
        <a class="button primary" href="mailto:${profile.email}?subject=Research%20inquiry">${icon('mail')}${profile.email}</a>
        <a class="text-action" href="#research">${t('Explore research projects','浏览研究项目')}</a>
      </aside>
    </div>
  </section>`;
}

async function copyText(value,btn) {
  let ok = false;
  try { await navigator.clipboard.writeText(value); ok = true; }
  catch {
    const el = document.createElement('textarea');
    el.value = value; el.style.position = 'fixed'; el.style.opacity = '0';
    (btn.closest('dialog') || document.body).append(el); el.select();
    try { ok = document.execCommand('copy'); } catch {}
    el.remove(); btn.focus();
  }
  const previous = btn.innerHTML;
  btn.textContent = ok ? t('Copied','已复制') : t('Please copy manually','请手动复制');
  btn.disabled = true;
  setTimeout(()=>{btn.innerHTML = previous; btn.disabled = false;},1700);
}

function route(keepScroll=false) {
  const [path,query] = location.hash.slice(1).replace(/^\/|\/$/g,'').split('?');
  const [first,slug] = path.split('/');
  const page = Object.hasOwn(pages,first) || (first==='project' && byId(slug)) ? first : 'home';
  const id = Object.keys(projects).find(k=>projects[k].slug===slug || k===slug);
  const paper = page==='project' && byId(slug);
  const detail = page==='research' && id;
  const title = paper ? paper.title : detail ? loc(projects[id].title) : loc(pages[page]);
  document.title = page==='home' ? t('Chao Guo | Academic Homepage','郭超 | 学术主页') : title+' | Chao Guo';
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  nav(paper?'publications':page);
  main.className = page==='home' || page==='openings' ? '' : 'frame page';
  if(paper) main.innerHTML=paperProject(paper);
  else if(page==='publications') showPublications(query);
  else if(page==='news') main.innerHTML = newsPage();
  else if(page==='home') main.innerHTML = home();
  else if(page==='fundings') main.innerHTML = fundingsPage();
  else if(page==='openings') main.innerHTML = openings();
  else if(page==='research') {
    main.innerHTML = detail ? projectPage(id) : researchPage();
  }
  if(!keepScroll) {main.focus({preventScroll:true}); window.scrollTo(0,0);}
}
function setLanguage(useChinese) {
  if(zh===useChinese)return;
  zh=useChinese;
  try {localStorage.setItem('cg-lang',t('en','zh'));} catch {}
  route(true);
}
$('#en').onclick=()=>setLanguage(false);
$('#zh').onclick=()=>setLanguage(true);
$('#skip').onclick=e=>{e.preventDefault();main.focus();};
function toggleEmail(visible) {
  const panel=$('#email-panel');
  const toggle=$('#email-toggle');
  if(!panel || !toggle) return;
  panel.hidden=!visible;
  toggle.setAttribute('aria-expanded',String(visible));
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#email-panel:not([hidden])')) {
    toggleEmail(false);
    $('#email-toggle').focus();
  }
});
document.addEventListener('focusin',e=>{
  if(!e.target.closest('.contact-options') && $('#email-panel:not([hidden])')) toggleEmail(false);
});
document.addEventListener('click',e=>{
  if(e.target.closest('#email-toggle')) return toggleEmail($('#email-panel').hidden);
  const copy=e.target.closest('#copy-email');
  if(copy) return copyText(profile.email,copy);
  if(!e.target.closest('#email-panel')) toggleEmail(false);
  const cite=e.target.closest('[data-cite]');
  if(cite) citation(byId(cite.dataset.cite));
  const figure=e.target.closest('[data-figure]');
  if(figure) showFigure(byId(figure.dataset.figure));
  const link=e.target.closest('a');
  if(link && link.hash && link.hash===location.hash && link.getAttribute('href').startsWith('#')) {
    e.preventDefault(); window.scrollTo(0,0);main.focus({preventScroll:true});
  }
});
window.addEventListener('hashchange',()=>route());
window.addEventListener('DOMContentLoaded',()=>route(true));
