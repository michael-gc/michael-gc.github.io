'use strict';
function art(id) {
  return `<img class="illustration" src="${projects[id].image}" width="1536" height="1024" alt="" loading="lazy">`;
}
function demoLink(id,cl='action'){
  const label=icon('play')+t('Try demo','体验 Demo');
  return `<button type="button" class="${cl} demo-disabled" disabled>${label}</button>`;
}
function experienceCard(item) {
  const localized = Array.isArray(item.title);
  const title = clean(localized ? loc(item.title) : item.title);
  const coverAndTitle = `<div class="experience-cover">
    <img class="illustration" src="${clean(item.image)}" width="1672" height="941" alt="" loading="lazy">
    ${item.url ? '' : `<span class="experience-status">${t('Opening Soon','即将开放')}</span>`}
  </div>
  <h3${localized ? '' : ' lang="en"'}><span>${title}</span>${item.url ? icon('outward') : ''}</h3>`;
  return `<article class="project">
    ${item.url ? external(item.url, coverAndTitle, 'experience-link') : coverAndTitle}
    <p>${clean(loc(item.description))}</p>
  </article>`;
}
function researchPage() {
  return `<h1 class="page-title">${loc(pages.research)}</h1>
    <div class="project-grid">${Object.entries(projects).map(([id,p])=>`<article class="project">
      <a href="#research/${id}">${art(id)}<h2>${loc(p.title)}</h2></a>
      <p>${loc(p.brief)}</p>
      <div class="project-links"><a class="action" href="#research/${id}">${icon('project')}${t('Project details','项目介绍')}</a>${demoLink(id)}</div>
    </article>`).join('')}</div>
    <section class="project-experience home-section" aria-labelledby="experience-title">
      <h2 id="experience-title">${t('Try Our Projects','体验我们的项目')}</h2>
      <div class="project-grid">${experiences.map(experienceCard).join('')}</div>
      <p>${t('More projects coming soon','其他项目即将上线')}</p>
    </section>`;
}
function projectPage(id) {
  const p = projects[id];
  const related = papers.filter(p=>p.project===id || inResearch(p,id));
  return `<a class="back" href="#research">${icon('back')}${t('All projects','全部项目')}</a>
    <article class="project-top"><div><h1>${loc(p.title)}</h1>
      <p class="lead">${loc(p.brief)}</p><p>${loc(p.overview)}</p>
      <div class="project-links">${demoLink(id,'primary')}
        ${p.coverage?external(p.coverage,t('IEEE Spectrum article','IEEE Spectrum 专访'),'action'):''}
      </div></div>${art(id)}
    </article>
    ${related.length ? `<section class="home-section section-inner">${sectionHeading(t('Related Publications','相关论文'),'publications',t('All publications','全部论文'))}
      ${legend()}${related.map(paperRow).join('')}</section>` : ''}
    <section class="home-section section-inner"><h2>${t('More projects','其他项目')}</h2><div class="mini-projects others">
    ${Object.entries(projects).filter(([key])=>key!==id).map(([k,o])=>`<a href="#research/${k}">${art(k)}${loc(o.title)}</a>`).join('')}</div></section>`;
}
