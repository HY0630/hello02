(function () {
  'use strict';

  var STORAGE_KEY = 'team-launch-checklist:v1';

  var DEFAULT_SECTIONS = [
    {
      id: 'planning',
      title: 'Planning',
      description: 'Define the launch, the audience, and who owns what.',
      tasks: [
        'Confirm launch date and timezone',
        'Write one-line launch goal and success metrics',
        'Identify target audience and key segments',
        'Assign owners for each workstream',
        'Agree on scope: what ships and what waits',
        'Book kickoff and go/no-go meetings'
      ]
    },
    {
      id: 'content',
      title: 'Content',
      description: 'Everything customers will read, see, or click.',
      tasks: [
        'Draft announcement blog post',
        'Write release notes and changelog entry',
        'Prepare social posts and images',
        'Update product docs and help center',
        'Draft customer email and in-app message',
        'Record or edit demo video / screenshots'
      ]
    },
    {
      id: 'approvals',
      title: 'Approvals',
      description: 'Sign-offs needed before anything goes public.',
      tasks: [
        'Product sign-off on scope and messaging',
        'Legal / compliance review',
        'Brand and design review',
        'Security and privacy review',
        'Support team briefed and ready',
        'Exec go/no-go decision recorded'
      ]
    },
    {
      id: 'launch-day',
      title: 'Launch Day',
      description: 'The run-of-show and the first hours after shipping.',
      tasks: [
        'Deploy release / flip feature flag',
        'Verify production smoke tests pass',
        'Publish blog post and docs',
        'Send customer email and post to social',
        'Monitor dashboards, errors, and support queue',
        'Post launch summary in team channel'
      ]
    }
  ];

  var state = load();

  var sectionsEl = document.getElementById('sections');
  var progressFill = document.getElementById('progress-fill');
  var progressLabel = document.getElementById('progress-label');

  function defaultState() {
    return DEFAULT_SECTIONS.map(function (section) {
      return {
        id: section.id,
        title: section.title,
        description: section.description,
        tasks: section.tasks.map(function (text, i) {
          return { id: section.id + '-' + i, text: text, done: false };
        })
      };
    });
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) return defaultState();
      return parsed;
    } catch (err) {
      return defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      /* storage unavailable (e.g. private mode); app still works in-memory */
    }
  }

  function uid(sectionId) {
    return sectionId + '-' + Date.now() + '-' + Math.round(Math.random() * 1000);
  }

  function render() {
    sectionsEl.textContent = '';

    state.forEach(function (section) {
      var done = section.tasks.filter(function (t) { return t.done; }).length;

      var card = document.createElement('section');
      card.className = 'section';

      var head = document.createElement('div');
      head.className = 'section-head';

      var h2 = document.createElement('h2');
      h2.textContent = section.title;

      var count = document.createElement('span');
      count.className = 'section-count';
      count.textContent = done + ' / ' + section.tasks.length;

      head.appendChild(h2);
      head.appendChild(count);
      card.appendChild(head);

      var desc = document.createElement('p');
      desc.className = 'section-desc';
      desc.textContent = section.description;
      card.appendChild(desc);

      var list = document.createElement('ul');
      list.className = 'tasks';

      section.tasks.forEach(function (task) {
        var li = document.createElement('li');
        li.className = 'task' + (task.done ? ' done' : '');

        var box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = !!task.done;
        box.id = 'chk-' + task.id;
        box.addEventListener('change', function () {
          task.done = box.checked;
          save();
          render();
        });

        var label = document.createElement('label');
        label.setAttribute('for', box.id);
        label.textContent = task.text;

        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'remove-btn';
        remove.title = 'Remove task';
        remove.setAttribute('aria-label', 'Remove task: ' + task.text);
        remove.textContent = '\u00d7';
        remove.addEventListener('click', function () {
          section.tasks = section.tasks.filter(function (t) { return t.id !== task.id; });
          save();
          render();
        });

        li.appendChild(box);
        li.appendChild(label);
        li.appendChild(remove);
        list.appendChild(li);
      });

      card.appendChild(list);

      var form = document.createElement('form');
      form.className = 'add-row';

      var input = document.createElement('input');
      input.type = 'text';
      input.placeholder = 'Add a task to ' + section.title + '\u2026';
      input.setAttribute('aria-label', 'Add a task to ' + section.title);

      var addBtn = document.createElement('button');
      addBtn.type = 'submit';
      addBtn.textContent = 'Add';

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var text = input.value.trim();
        if (!text) return;
        section.tasks.push({ id: uid(section.id), text: text, done: false });
        save();
        render();
      });

      form.appendChild(input);
      form.appendChild(addBtn);
      card.appendChild(form);

      sectionsEl.appendChild(card);
    });

    renderProgress();
  }

  function renderProgress() {
    var all = state.reduce(function (acc, s) { return acc.concat(s.tasks); }, []);
    var done = all.filter(function (t) { return t.done; }).length;
    var pct = all.length ? Math.round((done / all.length) * 100) : 0;
    progressFill.style.width = pct + '%';
    progressLabel.textContent = done + ' of ' + all.length + ' complete (' + pct + '%)';
  }

  document.getElementById('export-btn').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'launch-checklist.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });

  document.getElementById('reset-btn').addEventListener('click', function () {
    if (!window.confirm('Reset the checklist to the default tasks? This clears your progress.')) return;
    state = defaultState();
    save();
    render();
  });

  render();
})();
