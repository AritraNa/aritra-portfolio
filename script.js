document.documentElement.classList.remove('no-js');
const tabs = [...document.querySelectorAll('.system-tab')];
const panels = [...document.querySelectorAll('.system-panel')];
panels.forEach((panel, index) => { panel.hidden = index !== 0; });

function activateTab(tab, focus = false) {
  tabs.forEach((item) => {
    const selected = item === tab;
    item.classList.toggle('is-active', selected);
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
  });
  panels.forEach((panel) => { panel.hidden = panel.id !== tab.getAttribute('aria-controls'); });
  document.dispatchEvent(new CustomEvent('system-focus-change', { detail: { index: tabs.indexOf(tab) } }));
  if (focus) tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (event) => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    activateTab(tabs[next], true);
  });
});

const filters = [...document.querySelectorAll('.filter')];
const projects = [...document.querySelectorAll('.project')];
const status = document.getElementById('filter-status');
filters.forEach((filter) => filter.addEventListener('click', () => {
  const category = filter.dataset.filter;
  filters.forEach((item) => {
    const active = item === filter;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  let visible = 0;
  projects.forEach((project) => {
    const show = category === 'all' || project.dataset.category === category;
    project.hidden = !show;
    if (show) visible++;
  });
  status.textContent = `${visible} ${visible === 1 ? 'project' : 'projects'} shown`;
  const firstVisible = projects.find((project) => !project.hidden);
  if (firstVisible) selectProject(projects.indexOf(firstVisible));
}));

const projectModels = [
  { stages: [
    { name: 'Documents', label: 'Documents / input', detail: 'PDFs, Office files, web pages, and spreadsheets become searchable sources.' },
    { name: 'Retrieval', label: 'Retrieval / context', detail: 'Neo4j and vector search bring relevant source material into the answer flow.' },
    { name: 'Answers', label: 'Answers / output', detail: 'LangGraph produces source-grounded answers with citations and policy comparison.' }
  ] },
  { stages: [
    { name: 'Access', label: 'Access / roles', detail: 'Role-based access supports the enterprise learning workflow.' },
    { name: 'Classes', label: 'Classes / live', detail: 'Live classes are part of the K12 Schools learning experience.' },
    { name: 'Records', label: 'Records / outcomes', detail: 'Report cards and payment checkout complete the platform flow.' }
  ] },
  { stages: [
    { name: 'Matching', label: 'Matching / tutors', detail: 'The platform connects learners with tutors.' },
    { name: 'Availability', label: 'Availability / cache', detail: 'Redis-cached availability helps handle peak booking demand.' },
    { name: 'Booking', label: 'Booking / APIs', detail: 'Scheduling APIs coordinate the booking workflow.' }
  ] },
  { stages: [
    { name: 'Classes', label: 'Classes / live', detail: 'Modular services support live classes.' },
    { name: 'Coursework', label: 'Coursework / tasks', detail: 'Assignments and interactive courseware carry the learning workflow.' },
    { name: 'Updates', label: 'Updates / notices', detail: 'Announcements keep learners informed.' }
  ] }
];
const scanner = document.querySelector('.project-scanner');
const scannerNodes = [...document.querySelectorAll('.scanner-node')];
const inspectButtons = [...document.querySelectorAll('.project-inspect')];
let activeProject = 0;
function selectStage(index) {
  const stage = projectModels[activeProject].stages[index];
  scannerNodes.forEach((node, current) => {
    node.classList.toggle('is-active', current === index);
    node.setAttribute('aria-pressed', String(current === index));
  });
  document.getElementById('scanner-stage').textContent = stage.label;
  document.getElementById('scanner-detail').textContent = stage.detail;
}

function selectProject(index) {
  activeProject = index;
  const model = projectModels[index];
  projects.forEach((project, current) => project.classList.toggle('is-inspected', current === index));
  inspectButtons.forEach((button, current) => button.setAttribute('aria-pressed', String(current === index)));
  document.getElementById('scanner-index').textContent = `${String(index + 1).padStart(2, '0')} / 04`;
  document.getElementById('scanner-title').textContent = projects[index].querySelector('h3').textContent;
  scannerNodes.forEach((node, current) => { node.querySelector('strong').textContent = model.stages[current].name; });
  scanner.classList.remove('scanner-flash');
  void scanner.offsetWidth;
  scanner.classList.add('scanner-flash');
  selectStage(0);
}

projects.forEach((project, index) => {
  project.addEventListener('mouseenter', () => selectProject(index));
  project.addEventListener('focusin', () => selectProject(index));
  inspectButtons[index].addEventListener('click', (event) => {
    selectProject(index);
    if (event.detail && window.matchMedia('(max-width: 60rem)').matches) scanner.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
});
scannerNodes.forEach((node, index) => {
  node.addEventListener('mouseenter', () => selectStage(index));
  node.addEventListener('focus', () => selectStage(index));
  node.addEventListener('click', () => selectStage(index));
});
selectProject(0);

const stackLayers = [...document.querySelectorAll('.stack-layer')];
stackLayers.forEach((layer) => layer.addEventListener('toggle', () => {
  if (layer.open) stackLayers.forEach((other) => { if (other !== layer) other.open = false; });
}));

const crtToggle = document.getElementById('crt-toggle');
crtToggle.addEventListener('click', () => {
  const on = document.body.classList.toggle('crt-on');
  crtToggle.setAttribute('aria-pressed', String(on));
  crtToggle.textContent = `CRT ${on ? 'on' : 'off'}`;
});

const progress = document.querySelector('.scroll-progress');
let progressFrame = 0;
function updateProgress() {
  progressFrame = 0;
  const length = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = length > 0 ? window.scrollY / length : 0;
  progress.style.transform = `scaleX(${Math.max(0, Math.min(1, fraction))})`;
}
window.addEventListener('scroll', () => {
  if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
}, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();
