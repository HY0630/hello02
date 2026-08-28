(function () {
  "use strict";

  var STORAGE_KEY = "team-launch-checklist:v1";

  var DEFAULT_SECTIONS = [
    {
      id: "planning",
      title: "Planning",
      desc: "Scope, dates, and owners agreed before work starts.",
      items: [
        "Define launch goal and success metrics",
        "Confirm launch date and freeze deadline",
        "Assign owner for each workstream",
        "List target audiences and channels",
        "Identify risks and rollback plan"
      ]
    },
    {
      id: "content",
      title: "Content",
      desc: "Everything the audience will read, see, or click.",
      items: [
        "Draft announcement post",
        "Write release notes / changelog",
        "Prepare screenshots and demo video",
        "Update docs and help center articles",
        "Draft customer email and social copy"
      ]
    },
    {
      id: "approvals",
      title: "Approvals",
      desc: "Sign-offs required before anything goes public.",
      items: [
        "Product sign-off on scope",
        "Legal and brand review of copy",
        "Security and privacy review complete",
        "Support team briefed and ready",
        "Final go/no-go decision recorded"
      ]
    },
    {
      id: "launch-day",
      title: "Launch Day",
      desc: "The run of show for shipping day.",
      items: [
        "Deploy release / flip feature flag",
        "Verify production smoke tests pass",
        "Publish announcement and social posts",
        "Notify customers and internal teams",
        "Monitor metrics and error rates",
        "Post-launch retro scheduled"
      ]
    }
  ];

  var board = document.getElementById("board");
  var overallBar = document.getElementById("overall-bar");
  var overallLabel = document.getElementById("overall-label");
  var state = load();

  function makeId() {
    return "i" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function defaultState() {
    return DEFAULT_SECTIONS.map(function (section) {
      return {
        id: section.id,
        title: section.title,
        desc: section.desc,
        items: section.items.map(function (text) {
          return { id: makeId(), text: text, done: false };
        })
      };
    });
  }

  function isValidState(value) {
    return (
      Array.isArray(value) &&
      value.length > 0 &&
      value.every(function (section) {
        return (
          section &&
          typeof section.title === "string" &&
          Array.isArray(section.items) &&
          section.items.every(function (item) {
            return item && typeof item.text === "string";
          })
        );
      })
    );
  }

  function normalize(value) {
    return value.map(function (section) {
      return {
        id: section.id || makeId(),
        title: section.title,
        desc: typeof section.desc === "string" ? section.desc : "",
        items: section.items.map(function (item) {
          return { id: item.id || makeId(), text: item.text, done: !!item.done };
        })
      };
    });
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      return isValidState(parsed) ? normalize(parsed) : defaultState();
    } catch (err) {
      return defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      /* storage unavailable (e.g. private mode) — app still works in memory */
    }
  }

  function findSection(id) {
    for (var i = 0; i < state.length; i++) {
      if (state[i].id === id) return state[i];
    }
    return null;
  }

  function render() {
    board.textContent = "";
    state.forEach(function (section) {
      board.appendChild(renderSection(section));
    });
    renderOverall();
  }

  function renderSection(section) {
    var done = section.items.filter(function (i) { return i.done; }).length;

    var card = document.createElement("section");
    card.className = "section";

    var head = document.createElement("header");
    var h2 = document.createElement("h2");
    h2.textContent = section.title;
    var count = document.createElement("span");
    count.className = "count";
    count.textContent = done + "/" + section.items.length;
    head.appendChild(h2);
    head.appendChild(count);
    card.appendChild(head);

    if (section.desc) {
      var desc = document.createElement("p");
      desc.className = "desc";
      desc.textContent = section.desc;
      card.appendChild(desc);
    }

    var list = document.createElement("ul");
    list.className = "items";
    section.items.forEach(function (item) {
      list.appendChild(renderItem(section, item));
    });
    card.appendChild(list);

    card.appendChild(renderAddForm(section));
    return card;
  }

  function renderItem(section, item) {
    var li = document.createElement("li");
    if (item.done) li.className = "done";

    var box = document.createElement("input");
    box.type = "checkbox";
    box.checked = item.done;
    box.id = section.id + "-" + item.id;
    box.addEventListener("change", function () {
      item.done = box.checked;
      save();
      render();
    });

    var label = document.createElement("label");
    label.htmlFor = box.id;
    label.textContent = item.text;

    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove";
    remove.title = "Remove task";
    remove.setAttribute("aria-label", "Remove " + item.text);
    remove.textContent = "\u00d7";
    remove.addEventListener("click", function () {
      section.items = section.items.filter(function (i) { return i.id !== item.id; });
      save();
      render();
    });

    li.appendChild(box);
    li.appendChild(label);
    li.appendChild(remove);
    return li;
  }

  function renderAddForm(section) {
    var form = document.createElement("form");
    form.className = "add-form";

    var input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Add a task\u2026";
    input.setAttribute("aria-label", "Add a task to " + section.title);

    var submit = document.createElement("button");
    submit.type = "submit";
    submit.textContent = "Add";

    form.appendChild(input);
    form.appendChild(submit);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      var target = findSection(section.id);
      if (!target) return;
      target.items.push({ id: makeId(), text: text, done: false });
      save();
      render();
      var next = document.querySelector('[aria-label="Add a task to ' + section.title + '"]');
      if (next) next.focus();
    });

    return form;
  }

  function renderOverall() {
    var total = 0;
    var done = 0;
    state.forEach(function (section) {
      total += section.items.length;
      done += section.items.filter(function (i) { return i.done; }).length;
    });
    var pct = total ? Math.round((done / total) * 100) : 0;
    overallBar.style.width = pct + "%";
    overallLabel.textContent = done + " of " + total + " complete (" + pct + "%)";
  }

  document.getElementById("export-btn").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "launch-checklist.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });

  var fileInput = document.getElementById("import-file");

  document.getElementById("import-btn").addEventListener("click", function () {
    fileInput.click();
  });

  fileInput.addEventListener("change", function () {
    var file = fileInput.files && fileInput.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result));
        if (!isValidState(parsed)) throw new Error("bad shape");
        state = normalize(parsed);
        save();
        render();
      } catch (err) {
        window.alert("That file isn't a valid checklist export.");
      }
      fileInput.value = "";
    };
    reader.readAsText(file);
  });

  document.getElementById("reset-btn").addEventListener("click", function () {
    if (!window.confirm("Reset the checklist to its default tasks?")) return;
    state = defaultState();
    save();
    render();
  });

  render();
})();
