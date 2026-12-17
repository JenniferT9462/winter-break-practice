// Adds a Copy button to every code block.
document.querySelectorAll(".code").forEach((wrap) => {
  const pre = wrap.querySelector("pre");
  if (!pre) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "copy";
  btn.textContent = "Copy";
  btn.addEventListener("click", () => {
    const text = pre.innerText;
    const done = (label) => {
      btn.textContent = label;
      setTimeout(() => {
        btn.textContent = "Copy";
      }, 1400);
    };
    const selectIt = () => {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      done("Selected");
    };
    try {
      navigator.clipboard.writeText(text).then(() => done("Copied"), selectIt);
    } catch (e) {
      selectIt();
    }
  });
  wrap.appendChild(btn);
});

// ---------- Progress ----------
// Saved in this browser only. Looks like: { "node.html": ["start", "what-it-is"] }
const PROGRESS_KEY = "prometheus-progress";

function getProgress() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {};
  } catch (error) {
    return {};
  }
}

function markDone(lessonName, stepId) {
  const progress = getProgress();
  const steps = progress[lessonName] || [];
  if (!steps.includes(stepId)) {
    steps.push(stepId);
  }
  progress[lessonName] = steps;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch (error) {
    // Storage is blocked, so progress can't be saved.
  }
}

// ---------- Home page: Start, Keep going or Finished ----------
function showHomeProgress() {
  const progress = getProgress();
  document.querySelectorAll(".row").forEach((row) => {
    const done = (progress[row.dataset.lesson] || []).length;
    const total = Number(row.dataset.steps);
    let text = "Start";
    if (done >= total) {
      text = "✓ Finished";
    } else if (done > 0) {
      text = "Keep going";
    }
    row.querySelector(".row-go").textContent = text;
  });
}
showHomeProgress();
// Runs again when someone uses the browser's Back button.
window.addEventListener("pageshow", showHomeProgress);

// ---------- Lesson pages: show one step at a time ----------
const lesson = document.querySelector(".lesson");

function setUpLesson() {
  const lessonName = lesson.dataset.lesson;
  const steps = [...lesson.querySelectorAll(".step")];

  // Build the side list and the buttons.
  const side = document.createElement("nav");
  side.className = "step-list";
  side.setAttribute("aria-label", "Steps in this lesson");
  const sideTitle = document.createElement("h2");
  sideTitle.textContent = "Steps";
  const list = document.createElement("ol");
  side.append(sideTitle, list);

  const main = document.createElement("div");
  main.append(...steps);

  steps.forEach((step, index) => {
    const link = document.createElement("a");
    link.href = `#${step.id}`;
    const item = document.createElement("li");
    item.append(link);
    list.append(item);

    const kind = document.createElement("p");
    kind.className = "kind";
    kind.textContent = `Step ${index + 1} of ${steps.length}`;
    step.prepend(kind);
  });

  const back = document.createElement("button");
  back.type = "button";
  back.className = "btn";
  back.textContent = "Back";
  const next = document.createElement("button");
  next.type = "button";
  next.className = "btn main";
  const buttons = document.createElement("div");
  buttons.className = "step-nav";
  buttons.append(back, next);
  main.append(buttons);

  const grid = document.createElement("div");
  grid.className = "lesson-grid";
  grid.append(side, main);
  lesson.append(grid);

  // The address decides which step shows, like node.html#try-it
  function currentIndex() {
    const index = steps.findIndex((step) => `#${step.id}` === location.hash);
    if (index !== -1) return index;
    // No step in the address: open the first step that isn't done.
    const done = getProgress()[lessonName] || [];
    const firstLeft = steps.findIndex((step) => !done.includes(step.id));
    return firstLeft === -1 ? 0 : firstLeft;
  }

  function showStep() {
    const current = currentIndex();
    const done = getProgress()[lessonName] || [];

    steps.forEach((step, index) => {
      const isDone = done.includes(step.id);
      const isCurrent = index === current;
      step.hidden = !isCurrent;

      const link = list.children[index].firstElementChild;
      link.textContent = `${isDone ? "✓" : index + 1 + "."} ${stepTitle(step)}`;
      if (isCurrent) {
        link.setAttribute("aria-current", "step");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    back.hidden = current === 0;
    const isLast = current === steps.length - 1;
    next.textContent = isLast ? "Finish" : "Next";
  }

  back.addEventListener("click", () => {
    location.hash = steps[currentIndex() - 1].id;
  });

  next.addEventListener("click", () => {
    const current = currentIndex();
    markDone(lessonName, steps[current].id);
    if (current === steps.length - 1) {
      location.href = "index.html";
    } else {
      location.hash = steps[current + 1].id;
    }
  });

  window.addEventListener("hashchange", () => {
    showStep();
    window.scrollTo(0, 0);
  });
  showStep();
}

function stepTitle(step) {
  return step.querySelector("h1")
    ? "Start"
    : step.querySelector("h2").textContent;
}

if (lesson) {
  setUpLesson();
}

// ---------- Quiz: click an answer ----------
document.querySelectorAll(".quiz").forEach((quiz) => {
  const choices = [...quiz.querySelectorAll(".choice")];
  const result = quiz.querySelector(".result");
  const why = quiz.querySelector(".why");
  choices.forEach((choice, index) => {
    choice.addEventListener("click", () => {
      const isRight = index === Number(quiz.dataset.answer);
      result.textContent = isRight
        ? `✓ Yes: ${choice.textContent}`
        : `Not "${choice.textContent}" Try another one.`;
      why.hidden = !isRight;
    });
  });
});

// ---------- Puzzle: put the lines in order ----------
// The HTML has the lines in the right order. This mixes them up.
document.querySelectorAll(".puzzle").forEach((puzzle) => {
  const getLines = () =>
    [...puzzle.children].map((li) => li.querySelector("code").textContent);
  const answer = getLines().join("\n");

  [...puzzle.children].forEach((li) => {
    ["Up", "Down"].forEach((direction) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "move";
      button.textContent = direction;
      button.setAttribute(
        "aria-label",
        `Move ${direction.toLowerCase()}: ${li.querySelector("code").textContent.trim()}`,
      );
      button.addEventListener("click", () => {
        if (direction === "Up") {
          li.previousElementSibling.before(li);
        } else {
          li.nextElementSibling.after(li);
        }
        result.textContent = "";
        updateButtons();
        button.focus();
      });
      li.append(button);
    });
  });

  const check = document.createElement("button");
  check.type = "button";
  check.className = "btn";
  check.textContent = "Check";
  const result = document.createElement("p");
  result.className = "result";
  result.setAttribute("role", "status");
  puzzle.after(check, result);

  // You can't move the first line up or the last line down.
  function updateButtons() {
    [...puzzle.children].forEach((li) => {
      const [up, down] = li.querySelectorAll(".move");
      up.disabled = !li.previousElementSibling;
      down.disabled = !li.nextElementSibling;
    });
  }

  check.addEventListener("click", () => {
    const lines = getLines();
    if (lines.join("\n") === answer) {
      result.textContent = "✓ That's it! Every line is in the right place.";
      return;
    }
    const right = answer.split("\n");
    const count = lines.filter((line, index) => line === right[index]).length;
    result.textContent = `Not yet. ${count} of ${lines.length} lines are in the right place.`;
  });

  do {
    [...puzzle.children]
      .sort(() => Math.random() - 0.5)
      .forEach((li) => puzzle.append(li));
  } while (getLines().join("\n") === answer);
  updateButtons();
});

// ---------- Save the code students type ----------
// Saved in this browser only. Looks like: { "dom.html#count-the-clicks": "const button = ..." }
const CODE_KEY = "prometheus-code";

function getSavedCode() {
  try {
    return JSON.parse(localStorage.getItem(CODE_KEY)) || {};
  } catch (error) {
    return {};
  }
}

function saveCode(name, code) {
  const saved = getSavedCode();
  saved[name] = code;
  try {
    localStorage.setItem(CODE_KEY, JSON.stringify(saved));
  } catch (error) {
    // Storage is blocked, so the code can't be saved.
  }
}

document.querySelectorAll(".editor").forEach((editor) => {
  const name = `${lesson.dataset.lesson}#${editor.closest(".step").id}`;
  const starter = editor.defaultValue;
  const saved = getSavedCode()[name];
  editor.value = saved === undefined ? starter : saved;
  editor.addEventListener("input", () => saveCode(name, editor.value));

  const box = editor.closest(".try, .live");
  const startOver = document.createElement("button");
  startOver.type = "button";
  startOver.className = "btn start-over";
  startOver.textContent = "Start over";
  startOver.addEventListener("click", () => {
    if (!confirm("Erase your code and start this one over?")) return;
    editor.value = starter;
    saveCode(name, starter);
    box.querySelector(".result").textContent = "";
    editor.focus();
  });
  box.querySelector(".check").after(startOver);
});

// ---------- Spot misspelled words, like textContext ----------
const KNOWN_WORDS = [
  "textContent",
  "innerHTML",
  "addEventListener",
  "querySelector",
  "querySelectorAll",
  "getElementById",
  "createElement",
  "append",
  "appendChild",
  "classList",
  "forEach",
  "filter",
  "reduce",
  "length",
  "value",
  "includes",
  "toggle",
  "stringify",
  "parse",
];

// Counts how many letters you have to change to turn one word into the other.
function lettersApart(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const swap = row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      next.push(Math.min(swap, row[j] + 1, next[j - 1] + 1));
    }
    row = next;
  }
  return row[b.length];
}

// Only used after a check fails. Looks at words that come after a dot.
function spellingTip(code) {
  const words = [...code.matchAll(/\.([A-Za-z]+)/g)].map((match) => match[1]);
  for (const word of words) {
    if (KNOWN_WORDS.includes(word)) continue;
    const meant = KNOWN_WORDS.find((known) => {
      const allowed = known.length >= 9 ? 2 : 1;
      return (
        known.toLowerCase() === word.toLowerCase() ||
        lettersApart(word, known) <= allowed ||
        (known === "length" && word === "lenght")
      );
    });
    if (meant)
      return ` Check your spelling: you wrote ${word}. Did you mean ${meant}?`;
  }
  return "";
}

// ---------- Challenges: run the student's code and check it ----------
// The code runs in a Worker, so an endless loop can't freeze the page.
const WORKER_CODE = `
  self.onmessage = async (event) => {
    const { code, tests } = event.data;
    try {
      const calls = tests.map((test) => "() => (" + test.call + ")").join(",");
      const run = new Function(code + "\\n;return [" + calls + "];")();
      const answers = [];
      for (const call of run) {
        answers.push(JSON.stringify(await call()));
      }
      self.postMessage({ answers });
    } catch (error) {
      self.postMessage({ error: error.name + ": " + error.message });
    }
  };
`;

function runCode(code, tests) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(
      new Blob([WORKER_CODE], { type: "text/javascript" }),
    );
    const worker = new Worker(url);
    const finish = (answer) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(answer);
    };
    const timer = setTimeout(
      () => finish({ error: "Your code never stopped. Check your loop." }),
      2000,
    );
    worker.onmessage = (event) => finish(event.data);
    worker.onerror = () => finish({ error: "The code could not run." });
    worker.postMessage({ code, tests });
  });
}

document.querySelectorAll(".try").forEach((box) => {
  const editor = box.querySelector(".editor");
  const result = box.querySelector(".result");
  const tests = JSON.parse(box.dataset.tests);
  const setup = box.dataset.setup || "";

  box.querySelector(".check").addEventListener("click", async () => {
    result.textContent = "Checking...";
    const { answers, error } = await runCode(
      `${setup}\n${editor.value}`,
      tests,
    );
    if (error && error.includes("of undefined")) {
      result.textContent =
        "Not yet. Your code tried to use something that is undefined. Did you forget return?" +
        spellingTip(editor.value);
      return;
    }
    if (error) {
      result.textContent = `Your code has an error. ${error.replace(/\.?$/, ".")}${spellingTip(editor.value)}`;
      return;
    }
    const wrong = tests.findIndex(
      (test, index) => answers[index] !== JSON.stringify(test.want),
    );
    if (wrong === -1) {
      result.textContent = "✓ It works! Click Next.";
    } else if (answers[wrong] === undefined) {
      result.textContent =
        "Not yet. Your function did not give anything back. Did you use return?";
    } else {
      result.textContent = `Not yet. ${tests[wrong].call} should give back ${tests[wrong].show}. Yours gave back ${answers[wrong]}.`;
    }
    if (wrong !== -1) result.textContent += spellingTip(editor.value);
  });
});

// ---------- Page challenges: run the student's code on a small page ----------
// The small page is a sandboxed iframe, so it can't touch this site.
function buildPage(live, studentCode, withChecks) {
  // "<" is written as \u003c so the code can't end the script tag early.
  const data = JSON.stringify({ ...live, studentCode, withChecks }).replace(
    /</g,
    "\\u003c",
  );
  return `<!doctype html><html><head><meta charset="utf-8">
<style>body{font:16px/1.5 system-ui,sans-serif;margin:16px;color:#1e293b}button,input{font:inherit}</style></head><body><script>
const live = ${data};
const answer = { error: "", say: "" };
try {
  const style = document.createElement("style");
  style.textContent = live.css + (live.mode === "css" ? live.studentCode : "");
  document.head.append(style);
  document.body.innerHTML = live.mode === "html" ? live.studentCode : live.page;
  if (live.mode === "js") new Function(live.studentCode)();
  if (live.withChecks) {
    const failed = live.checks.find((check) => !new Function("return (" + check.test + ")")());
    if (failed) answer.say = failed.say;
  }
} catch (error) {
  answer.error = error.name + ": " + error.message;
}
if (live.withChecks) parent.postMessage(answer, "*");
<\/script></body></html>`;
}

// Checks run on a hidden copy, so the page the student sees stays fresh.
function checkPage(live, studentCode) {
  return new Promise((resolve) => {
    const copy = document.createElement("iframe");
    copy.setAttribute("sandbox", "allow-scripts");
    copy.setAttribute("aria-hidden", "true");
    copy.tabIndex = -1;
    copy.style.cssText = "position:fixed;left:-9999px;width:640px;height:400px";
    const finish = (answer) => {
      clearTimeout(timer);
      window.removeEventListener("message", listen);
      copy.remove();
      resolve(answer);
    };
    const listen = (event) => {
      if (event.source === copy.contentWindow) finish(event.data);
    };
    const timer = setTimeout(
      () => finish({ error: "The page took too long.", say: "" }),
      4000,
    );
    window.addEventListener("message", listen);
    copy.srcdoc = buildPage(live, studentCode, true);
    document.body.append(copy);
  });
}

document.querySelectorAll(".live").forEach((box) => {
  const live = JSON.parse(box.dataset.live);
  const editor = box.querySelector(".editor");
  const result = box.querySelector(".result");
  const preview = box.querySelector(".preview");
  preview.srcdoc = buildPage(
    live,
    live.mode === "js" ? "" : editor.value,
    false,
  );

  box.querySelector(".check").addEventListener("click", async () => {
    result.textContent = "Checking...";
    preview.srcdoc = buildPage(live, editor.value, false);
    const { error, say } = await checkPage(live, editor.value);
    if (error) {
      result.textContent = `Your code has an error. ${error.replace(/\.?$/, ".")}${spellingTip(editor.value)}`;
    } else if (say) {
      result.textContent = `Not yet. ${say}${spellingTip(editor.value)}`;
    } else {
      result.textContent = "✓ It works! Click Next.";
    }
  });
});
