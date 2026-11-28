(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const grid = $('#task-grid');
  const search = $('#task-search');
  const dialog = $('#task-dialog');
  const video = $('#task-video');
  const state = {tasks: [], suite: 'all', query: '', current: null, opener: null};
  const suiteCopy = {
    all: ['Two ways to understand a task', 'Object tasks change what to pick up. Spatial tasks change where to find it.', 'OBJECT + SPATIAL'],
    object: ['Recognize the object. Keep the goal.', 'Find the specified grocery item among distractors, then place it inside the basket.', '10 OBJECT TASKS'],
    spatial: ['Read the relationship. Find the bowl.', 'Use the instruction’s spatial clues to find the black bowl, then place it on the plate.', '10 SPATIAL TASKS']
  };
  const titleCase = value => value[0].toUpperCase() + value.slice(1);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
  const time = seconds => `${Math.floor(Math.ceil(seconds) / 60)}:${String(Math.ceil(seconds) % 60).padStart(2, '0')}`;
  const number = task => String(task.taskId).padStart(2, '0');
  const normalize = text => text.toLocaleLowerCase('en').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  function matches() {
    const words = normalize(state.query).split(' ').filter(Boolean);
    return state.tasks.filter(task => (state.suite === 'all' || task.suite === state.suite) && words.every(word => normalize([task.suite, task.title, task.instruction, task.explanation, task.focus, task.id].join(' ')).includes(word)));
  }
  function card(task) {
    const title = escape(task.title);
    return `<article class="task-card" id="${task.id}"><button class="card-media" data-task="${task.id}" aria-label="Play ${titleCase(task.suite)} task ${number(task)}: ${title}"><img src="${task.poster}" alt="Workspace and wrist views for ${title.toLowerCase()}" width="512" height="256" loading="lazy" decoding="async"><span class="card-play"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1 11 6 2 11Z" fill="currentColor"/></svg> Watch task</span><span class="duration">${time(task.duration)}</span></button><div class="card-body"><div class="card-topline"><span class="suite-tag ${task.suite}">${titleCase(task.suite)}</span><span class="task-number">TASK ${number(task)}</span></div><h3>${title}</h3><p class="card-instruction">${escape(task.instruction)}</p><p class="card-explanation">${escape(task.explanation)}</p><div class="card-footer"><span class="focus-tag">${escape(task.focus)}</span><button class="view-task" data-task="${task.id}" aria-label="Explore ${title}">Explore task ↗</button></div></div></article>`;
  }
  function render() {
    const tasks = matches();
    grid.innerHTML = tasks.map(card).join('');
    grid.setAttribute('aria-busy', 'false');
    $('#results-count').innerHTML = `Showing <strong>${tasks.length}</strong> of ${state.tasks.length} tasks`;
    $('#empty-state').hidden = tasks.length > 0 || state.tasks.length === 0;
    document.querySelectorAll('[data-suite]').forEach(button => {
      const active = button.dataset.suite === state.suite;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const [title, description, label] = suiteCopy[state.suite];
    $('#suite-title').textContent = title;
    $('#suite-description').textContent = description;
    $('#intro-label').textContent = label;
    updateUrl();
  }
  function updateUrl() {
    const url = new URL(location.href);
    ['suite', 'q', 'task'].forEach(key => url.searchParams.delete(key));
    if (state.suite !== 'all') url.searchParams.set('suite', state.suite);
    if (state.query.trim()) url.searchParams.set('q', state.query.trim());
    if (state.current) url.searchParams.set('task', state.current.id);
    history.replaceState(null, '', url);
  }
  function showTask(task, opener, play = true) {
    if (!task) return;
    const wasOpen = dialog.open;
    state.current = task;
    if (!wasOpen) state.opener = opener || document.activeElement;
    video.pause();
    video.poster = task.poster;
    video.src = task.video;
    video.setAttribute('aria-label', `${task.title}: workspace and wrist camera views`);
    video.load();
    $('#dialog-id').textContent = `LIBERO / ${task.suite.toUpperCase()} / TASK ${number(task)}`;
    $('#dialog-title').textContent = task.title;
    $('#dialog-instruction').textContent = task.instruction;
    $('#dialog-explanation').textContent = task.explanation;
    $('#dialog-target').textContent = task.target;
    $('#dialog-destination').textContent = task.destination;
    $('#dialog-suite').className = `suite-tag ${task.suite}`;
    $('#dialog-suite').textContent = titleCase(task.suite);
    $('#playback-error').hidden = true;
    $('#video-direct').href = task.video;
    const list = matches();
    const index = list.findIndex(item => item.id === task.id);
    $('#dialog-position').textContent = index < 0 ? `TASK ${number(task)}` : `${String(index + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
    $('#previous-task').disabled = index <= 0;
    $('#next-task').disabled = index < 0 || index >= list.length - 1;
    if (!wasOpen) {
      dialog.showModal();
      document.body.classList.add('dialog-open');
      $('#close-dialog').focus();
    }
    dialog.scrollTop = 0;
    updateUrl();
    // Playback only starts after an explicit visitor gesture, including task navigation.
    if (play) video.play().catch(error => {
      if (error.name !== 'AbortError' && error.name !== 'NotAllowedError') $('#playback-error').hidden = false;
    });
  }
  function moveTask(offset) {
    const list = matches();
    const index = list.findIndex(task => task.id === state.current?.id);
    if (index >= 0 && list[index + offset]) showTask(list[index + offset]);
  }
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    state.current = null;
    document.body.classList.remove('dialog-open');
    updateUrl();
    if (state.opener?.isConnected) state.opener.focus({preventScroll: true});
  });
  $('#close-dialog').addEventListener('click', () => dialog.close());
  let backdropDown = false;
  const outside = event => { const rect = dialog.getBoundingClientRect(); return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom; };
  dialog.addEventListener('pointerdown', event => { backdropDown = outside(event); });
  dialog.addEventListener('click', event => { if (backdropDown && outside(event)) dialog.close(); backdropDown = false; });
  video.addEventListener('error', () => { if (state.current && video.getAttribute('src')) $('#playback-error').hidden = false; });
  grid.addEventListener('click', event => { const button = event.target.closest('[data-task]'); if (button) showTask(state.tasks.find(task => task.id === button.dataset.task), button); });
  document.querySelectorAll('[data-suite]').forEach(button => button.addEventListener('click', () => { state.suite = button.dataset.suite; render(); }));
  search.addEventListener('input', () => { state.query = search.value; render(); });
  $('#reset-filters').addEventListener('click', () => { state.suite = 'all'; state.query = ''; search.value = ''; render(); search.focus(); });
  $('#previous-task').addEventListener('click', () => moveTask(-1));
  $('#next-task').addEventListener('click', () => moveTask(1));
  $('#featured').addEventListener('click', event => showTask(state.tasks.find(task => task.id === 'spatial-00'), event.currentTarget));
  $('#back-to-top').addEventListener('click', event => { event.preventDefault(); window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}); });
  document.addEventListener('keydown', event => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.target.isContentEditable;
    if (event.key === '/' && !typing && !dialog.open) { event.preventDefault(); search.focus(); }
    if (dialog.open && !typing && event.target !== video) {
      if (event.key === 'ArrowLeft') { event.preventDefault(); moveTask(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); moveTask(1); }
    }
  });
  async function load() {
    $('#load-error').hidden = true;
    grid.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch('data/tasks.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const tasks = await response.json();
      if (!Array.isArray(tasks) || tasks.length === 0) throw new Error('Task collection is empty');
      state.tasks = tasks;
      const params = new URLSearchParams(location.search);
      const requestedTask = params.get('task');
      state.suite = Object.hasOwn(suiteCopy, params.get('suite')) ? params.get('suite') : 'all';
      state.query = params.get('q') || '';
      search.value = state.query;
      render();
      $('#featured').disabled = false;
      // A shared task link opens the dialog without starting playback.
      const selected = tasks.find(task => task.id === requestedTask);
      if (selected) {
        showTask(selected, null, false);
      }
    } catch (error) {
      $('#load-error').hidden = false;
      $('#results-count').textContent = 'Task collection unavailable';
      grid.setAttribute('aria-busy', 'false');
      console.error('Could not load tasks', error);
    }
  }
  $('#retry-load').addEventListener('click', load);
  load();
})();
