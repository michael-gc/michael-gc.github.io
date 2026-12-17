'use strict';
function legend() {
  return `<div class="legend"><span><sup>*</sup> ${t('Co-first author','共同第一作者')}</span><span><sup>#</sup> ${t('Corresponding author','通信作者')}</span></div>`;
}
function authors(p) {
  return p.authors.map(name=>{
    const who=name==='Chao Guo'?`<strong>${clean(name)}</strong>`:clean(name);
    const equal=p.equal?.includes(name)?`<sup title="${t('Co-first author','共同第一作者')}">*</sup>`:'';
    const contact=p.corresponding?.includes(name)?`<sup title="${t('Corresponding author','通信作者')}">#</sup>`:'';
    return `<span>${who}${equal}${contact}</span>`;
  }).join(', ');
}
function keywords(p) {
  const primary = areasOf(p)[0];
  const labels = p.keywords.map(k=>zh && keywordsZh[k] || k);
  if(p.keywordTopic) labels.unshift(localTerm(p.keywordTopic));
  else if(primary) labels.unshift(loc(researchAreas[primary]));
  return labels.map(clean).join(' · ');
}
function paperLinks(p){
  return p.code ? external(p.code,icon('code')+t('Code','代码'),'action') : '';
}
function sourceOf(p) {
  if(p.illustration)return t('Method illustration based on the paper abstract','根据论文摘要绘制的方法示意图');
  if(p.id==='learn-few')return t('AI-generated illustration of the method','AI 生成的方法示意图');
  if(p.id==='adaptive-painting')return t('Four paintings by the robot','机器人绘画作品');
  const source=(p.figureUrl || p.id==='dramaturge')?t('Author preprint','作者预印本'):t('Paper','论文原图');
  const label = /–\d/.test(p.figure) ? 'Figs.' : 'Fig.';
  return t(`${source}, ${label} ${p.figure}`,`${source} · 图 ${p.figure}`);
}
function figureCaption(p) {
  let label = sourceOf(p);
  if(p.id==='social') label += ' · Ni et al. (2026) · ' + external('https://creativecommons.org/licenses/by-nc-nd/4.0/','CC BY-NC-ND 4.0');
  return label;
}
function thumbnail(p) {
  // Fit each panel independently when cropping the composite would cut through a face or label.
  if(p.id==='adaptive-painting') return `<span class="painting-grid">${['blue','cat','dog','roulin'].map(name=>
    `<img src="assets/${name}-sm.webp" loading="lazy" alt="">`).join('')}</span>`;
  const [w,h] = p.imageSize;
  const img = `<img src="${p.image}" loading="lazy" width="${w}" height="${h}" alt="">`;
  return p.id==='sora' ? `<span class="worlds">${img.repeat(3)}</span>` : img;
}
function paperRow(p) {
  return `<article class="paper" id="paper-${p.id}">
    <button class="thumb" data-figure="${p.id}" aria-label="${t('Enlarge figure for','放大配图')} ${clean(p.title)}" title="${sourceOf(p)}" aria-haspopup="dialog">
      ${thumbnail(p)}
    </button>
    <div class="paper-info">
      <h3 lang="en">${external(p.url,clean(p.title))}</h3>
      <p class="authors" lang="en">${authors(p)}</p>
      <div class="venue"><span>${clean(p.venue)} ${p.year}</span><span class="type">${localTerm(p.type)}</span></div>
      <div class="resources">
        <div class="paper-actions">
          ${external(p.url,icon('paper')+t('Paper','论文'))}
          <button type="button" disabled>${icon('project')}${t('Project','项目')}</button>
          ${paperLinks(p)}
          <button data-cite="${p.id}" aria-haspopup="dialog">${icon('cite')}${t('Cite','引用')}</button>
        </div>
        <span class="keywords">${keywords(p)}</span>
      </div>
    </div>
  </article>`;
}
function paperProject(p) {
  const from = new URLSearchParams(location.hash.split('?')[1]).get('from');
  const back = from?.startsWith('publications?') ? from : 'publications';
  const resource = p.resource ? external(p.resource,({dramaturge:'arXiv','adaptive-painting':'IEEE Spectrum'})[p.id]||'Project','action'):'';
  return `<article class="paper-detail">
    <a class="back" href="#${clean(back)}">${icon('back')}${loc(pages.publications)}</a>
    <h1 lang="en">${clean(p.title)}</h1><p class="authors">${authors(p)}</p>
    <div class="venue">${clean(p.venue)} ${p.year}</div>${legend()}
    <div class="paper-overview"><figure>
      <button data-figure="${p.id}" aria-haspopup="dialog" aria-label="${t('Enlarge figure','放大配图')}"><img src="${p.image}" alt=""></button>
      <figcaption>${figureCaption(p)}</figcaption>
    </figure>
    <div><h2>${t('Overview','研究概述')}</h2>
      <p>${clean(zh && summaryZh[p.id] || p.summary)}</p>
      <p class="keywords">${keywords(p)}</p>
      <div class="project-links">${external(p.url,icon('paper')+t('Paper','论文'),'action')}
        ${paperLinks(p)}<button class="action" data-cite="${p.id}">${icon('cite')}${t('Cite','引用')}</button>${resource}</div>
      ${p.project ? `<div class="project-links related"><a class="action" href="#research/${p.project}">${loc(projects[p.project].title)}</a>${demoLink(p.project)}</div>` : ''}
    </div></div></article>`;
}
function showFigure(p){
  const dialog=$('#figure-view');
  dialog.innerHTML=`<div class="cite-top"><h2 id="figure-title">${figureCaption(p)}</h2>
    <button id="figure-close" aria-label="${t('Close','关闭')}">${icon('close')}</button></div>
    <img src="${p.image}" alt="${clean(p.title)}">
    <p>${external(p.figureUrl || (p.id==='dramaturge'?p.resource:p.url),clean(p.title))}</p>`;
  $('#figure-close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
  dialog.showModal();
}
const localTerm = x => (zh && topicsZh[x]) || x;
const years = [...new Set(papers.map(p=>String(p.year)))].sort().reverse();
const types = [...new Set(papers.map(p=>p.type))];
const topics = ['Art Understanding','LLM Agents','LLM Reasoning','Parallel Art','Robotic Painting','Narrative&Story Generation'];
const researchKeys = Object.keys(researchAreas);
function areasOf(p) {
  return p.research || [p.project];
}
function inResearch(p,area) {
  return areasOf(p).includes(area);
}
const normalize = s=>s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const index = papers.map(p => ({p, words: normalize([p.title,...p.authors,'郭超',p.venue,p.type,topicsZh[p.type],p.year,p.doi,...areasOf(p).flatMap(id=>researchAreas[id]),...p.topics,...p.topics.map(k=>topicsZh[k]),p.booktitle,...p.keywords,...p.keywords.map(k=>keywordsZh[k]),p.summary,summaryZh[p.id],p.id].join(' '))}));
function matching(filter) {
  const keywords = normalize(filter.q||'').split(' ');
  return index.filter(({p,words})=>
    (!filter.research || inResearch(p,filter.research)) &&
    (!filter.year || filter.year===String(p.year)) &&
    (!filter.topic || p.topics.includes(filter.topic)) &&
    (!filter.type || p.type===filter.type) &&
    keywords.every(word=>words.includes(word))
  ).map(item=>item.p);
}
function showPublications(query) {
  const params = new URLSearchParams(query);
  const initial = (key,list)=>list.includes(params.get(key)) ? params.get(key) : '';
  if(params.get('research')==='art' && !params.has('topic')) params.set('topic','Art Understanding');
  if(params.get('topic')==='Story Generation') params.set('topic','Narrative&Story Generation');
  const filter = {year:initial('year',years),research:initial('research',researchKeys),topic:initial('topic',topics),type:initial('type',types),q:params.get('q')||''};
  const choose=(key,label,values,all)=>`<div class="select-wrap"><label for="${key}">${label}</label>
    <select id="${key}"><option value="">${all}</option>${values.map(x=>`<option ${filter[key]===x?'selected':''} value="${clean(x)}">${clean(localTerm(x))}</option>`).join('')}</select>${icon('down')}</div>`;
  main.innerHTML=`<h1 class="page-title">${t('Selected Publications','代表论文')}</h1>
    <div class="filters" role="search">
      <div class="search-wrap"><label for="search">${t('Keyword search','关键词搜索')}</label>${icon('search')}
        <input id="search" type="search" value="${clean(filter.q)}" placeholder="${t('Title, author, venue, keyword…','标题、作者、期刊或关键词…')}" autocomplete="off"></div>
      ${choose('topic',t('Topics','研究主题'),topics,t('All topics','全部主题'))}
      ${choose('type',t('Publication Types','发表类型'),types,t('All types','全部类型'))}
      <div class="year-picker research-picker" role="group" aria-label="${t('Filter by research','按研究方向筛选')}">
        <button data-research="">${t('All research','全部方向')}</button>
        ${researchKeys.map(id=>`<button data-research="${id}">${clean(loc(researchAreas[id]))}</button>`).join('')}
      </div>
      <div class="year-picker" role="group" aria-label="${t('Filter by year','按年份筛选')}">
        ${['',...years].map(year=>`<button data-year="${year}">${year||t('All years','全部年份')}</button>`).join('')}
      </div>
    </div>
    <div class="found"><span id="count" role="status"></span><button id="reset" class="action">${t('Reset all','全部重置')}</button></div>
    <div id="results"></div>`;
  function refresh(updateURL=true) {
    if(updateURL) {
      const q=new URLSearchParams(Object.entries(filter).filter(([,v])=>v)).toString();
      history.replaceState(null,'','#publications'+(q?'?'+q:''));
    }
    const result = matching(filter);
    for(const key of ['year','research']) {
      for(const btn of main.querySelectorAll('[data-'+key+']')) btn.setAttribute('aria-pressed',String(btn.dataset[key]===filter[key]));
    }
    $('#reset').classList.toggle('inactive',!Object.values(filter).some(Boolean));
    $('#count').textContent=t(`${result.length} of ${papers.length} publications`,`共 ${papers.length} 篇，显示 ${result.length} 篇`);
    $('#results').innerHTML = result.length ? years.filter(y=>result.some(p=>String(p.year)===y)).map((year,i)=>{
      const set=result.filter(p=>String(p.year)===year);
      return set.length ? `<section class="paper-group"><div class="year-top"><h2>${year} <small>${set.length}</small></h2>${i===0?legend():''}</div>${set.map(paperRow).join('')}</section>`:'';
    }).join('') : `<div class="empty"><h2>${t('No matching publications','未找到匹配的论文')}</h2><p>${t('Try fewer keywords or adjust the filters.','试着减少关键词，或调整筛选条件。')}</p><button class="primary" id="clear">${t('Show all publications','查看全部论文')}</button></div>`;
    if($('#clear')) $('#clear').onclick=reset;
  }
  function reset() {
    filter.q = filter.type = filter.topic = filter.year = filter.research = '';
    $('#search').value = $('#type').value = $('#topic').value = '';
    refresh();
    $('#search').focus({preventScroll:true});
  }
  $('#search').oninput=e=>{filter.q=e.target.value;refresh();};
  for(const key of ['topic','type']) $('#'+key).onchange=e=>{filter[key]=e.target.value;refresh();};
  for(const key of ['year','research']) {
    for(const btn of main.querySelectorAll('[data-'+key+']')) {
      btn.onclick=()=>{filter[key]=btn.dataset[key];refresh();};
    }
  }
  $('#reset').onclick=reset;
  refresh(false);
}
function bibtex(p) {
  const kind = {Journal:'article',Conference:'inproceedings',Preprint:'misc'}[p.type] || 'misc';
  const fields = {title:'{'+p.title+'}',author:p.authors.join(' and ')};
  if(kind==='misc') Object.assign(fields,{eprint:p.venue.split(':')[1],archivePrefix:'arXiv'});
  else fields[kind==='article'?'journal':'booktitle']=p.booktitle||p.venue;
  Object.assign(fields,{year:p.year,volume:p.volume,number:p.number,pages:p.pages,eid:p.article,doi:p.doi,url:p.url});
  const key = p.authors[0].split(' ').pop().replace(/\W/g,'')+p.year+p.id.replace(/-/g,'');
  return '@'+kind+'{'+key+',\n'+Object.entries(fields).filter(([,v])=>v).map(([k,v])=>'  '+k+' = {'+String(v).replace(/([&%_#])/g,'\\$1')+'}').join(',\n')+'\n}';
}
function citation(p) {
  const dialog=$('#citation'), text=bibtex(p);
  dialog.innerHTML=`<div class="cite-top"><h2 id="cite-heading">BibTeX</h2><button aria-label="${t('Close','关闭')}" id="close">${icon('close')}</button></div>
    <pre tabindex="0">${clean(text)}</pre>
    <div class="cite-actions"><button class="primary" id="copy">${icon('copy')}${t('Copy BibTeX','复制 BibTeX')}</button>
    <a class="action" download="${p.id}.bib" href="data:application/x-bibtex;charset=utf-8,${encodeURIComponent(text)}">${icon('pdf')}${t('Download .bib','下载 .bib')}</a></div>`;
  $('#close').onclick=()=>dialog.close();
  $('#copy').onclick=e=>copyText(text,e.currentTarget);
  dialog.onclick=e=>{if(e.target===dialog) {
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  }};
  dialog.showModal();
}
