"use strict";
const $ = (id) => document.getElementById(id),
  all = (q) => [...document.querySelectorAll(q)],
  val = (id) => $(id).value,
  num = (id) => Number(val(id)),
  on = (id, f) => $(id).addEventListener("click", f),
  put = (id, v) => ($(id).textContent = v);
const clock = (s) =>
  Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function download(name, data, type = "text/plain;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function copy(s) {
  try {
    await navigator.clipboard.writeText(s);
    notice("Copied");
  } catch {
    prompt("Copy this text", s);
  }
}
function notice(s) {
  let t = document.createElement("div");
  t.setAttribute("role", "status");
  t.style =
    "position:fixed;bottom:20px;left:5%;max-width:90%;background:#17242b;color:white;padding:12px 18px;border-radius:8px;z-index:10";
  t.textContent = s;
  document.body.append(t);
  setTimeout(() => t.remove(), 3200);
}
function tabs(cb = () => {}) {
  all("[data-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        all("[data-tab]").forEach((x) =>
          x.setAttribute("aria-pressed", x === b),
        );
        all("[data-panel]").forEach(
          (x) =>
            (x.hidden = !x.dataset.panel.split(" ").includes(b.dataset.tab)),
        );
        cb(b.dataset.tab);
      }),
  );
  all("[data-tab]")[0].click();
}
function read(id, fn) {
  $(id).onchange = async () => {
    let f = $(id).files[0];
    if (!f) return;
    $(id).value = "";
    if (f.size > 500000)
      return notice("Choose a text file smaller than 500 KB.");
    try {
      fn(await f.text());
    } catch {
      notice("Could not read the file.");
    }
  };
}
const d = $("draft"),
  seg = (g) =>
    Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: g }) : null,
  w = seg("word"),
  ch = seg("grapheme"),
  sent = seg("sentence");
function words(s) {
  return w
    ? Array.from(
        (function* () {
          for (const x of w.segment(s)) if (x.isWordLike) yield x.segment;
        })(),
      )
    : s.match(/[\p{L}\p{N}]+/gu) || [];
}
function count(s) {
  let n = 0;
  for (const x of ch ? ch.segment(s) : s) n++;
  return n;
}
function line(id, a, b) {
  let p = document.createElement("div"),
    v = document.createElement("b");
  p.className = "line";
  v.textContent = b;
  p.append(a, v);
  $(id).append(p);
}
let last, mode, delay;
try {
  if (localStorage.draft) {
    d.value = localStorage.draft;
    $("keep").checked = true;
  }
} catch {}
function update() {
  let s = d.value;
  if ($("refs").checked)
    s = s.split(/^[ \t]*(?:#+\s*)?(references|bibliography)[ \t]*$/im)[0];
  if ($("heads").checked) s = s.replace(/^#{1,6}[ \t].*$/gm, "");
  const list = words(s),
    n = list.length,
    paras = s.split(/\n\s*\n/).filter((p) => p.trim()),
    pace = Math.max(1, num("pace")),
    pause = Math.max(0, num("pause")),
    time = (n * 60) / pace + Math.max(0, paras.length - 1) * pause;
  put("words", n);
  put("chars", count(s));
  put("stats", "");
  let sentences = sent
    ? [...sent.segment(s)].map((x) => x.segment).filter((x) => x.trim())
    : s.split(/[.!?]+/).filter((x) => x.trim());
  let lengths = sentences.map((x) => words(x).length),
    longest = lengths.reduce((m, x, i) => (x > lengths[m] ? i : m), 0);
  put("lengths", "");
  line(
    "lengths",
    "Average words",
    lengths.length ? (n / lengths.length).toFixed(1) : 0,
  );
  line("lengths", "Over 25 words", lengths.filter((x) => x > 25).length);
  line("lengths", "Longest", lengths[longest] || 0);
  put(
    "longest",
    lengths.length
      ? "Sentence " + (longest + 1) + " · " + sentences[longest].slice(0, 160)
      : "",
  );
  line("stats", "Without spaces", count(s.replace(/\s/g, "")));
  line("stats", "Sentences", sentences.length);
  line("stats", "Paragraphs", paras.length);
  line("stats", "Reading · 230 wpm", clock(Math.ceil((n * 60) / 230)));
  line("stats", "Speaking · " + pace + " wpm", clock(Math.ceil(time)));
  const goal = Math.max(1, num("goal"));
  $("progress").max = goal;
  $("progress").value = n;
  put(
    "left",
    n >= goal ? n - goal + " words over goal" : goal - n + " words to go",
  );
  let m = new Map(),
    l = num("phrase"),
    a = list.map((x) => x.toLowerCase());
  for (let i = 0; i <= n - l; i++) {
    let t = a.slice(i, i + l).join(" ");
    m.set(t, (m.get(t) || 0) + 1);
  }
  put("keywords", "");
  for (let [key, v] of [...m].sort((a, b) => b[1] - a[1]).slice(0, 10))
    line(
      "keywords",
      key,
      v + " · " + ((100 * v) / (n - l + 1)).toFixed(1) + "%",
    );
  let elapsed = 0,
    j = 0,
    overflow = "";
  outer: for (let p of paras) {
    for (let t of words(p)) {
      j++;
      elapsed += 60 / pace;
      if (elapsed > num("target") + 0.00001) {
        overflow = "Over time at word " + j + " “" + t + "”";
        break outer;
      }
    }
    elapsed += pause;
  }
  put("over", overflow || "Within your target.");
  if (mode === "diff") {
    put("diff", "");
    const changes = Diff.diffWordsWithSpace(d.value, val("second"), {
      timeout: 150,
      maxEditLength: 1500,
    });
    if (!changes) put("changes", "Compare shorter sections.");
    else {
      let add = 0,
        del = 0;
      for (let x of changes) {
        let el = document.createElement(
          x.added ? "ins" : x.removed ? "del" : "span",
        );
        el.textContent = x.value;
        $("diff").append(el);
        if (x.added) add += words(x.value).length;
        if (x.removed) del += words(x.value).length;
      }
      put("changes", add + " words added · " + del + " removed");
    }
  }
  try {
    if ($("keep").checked) localStorage.draft = d.value;
    else localStorage.removeItem("draft");
  } catch {
    if ($("keep").checked) notice("Local saving is unavailable.");
  }
  selection();
}
function selection() {
  let t = d.value.slice(d.selectionStart, d.selectionEnd);
  put(
    "selection",
    t ? words(t).length + " words · " + count(t) + " characters selected" : "",
  );
}
document.addEventListener("selectionchange", selection);
$("keep").onchange = update;
window.addEventListener("pagehide", () => {
  if ($("keep").checked)
    try {
      localStorage.draft = d.value;
    } catch {}
});
$("tool").oninput = () => {
  clearTimeout(delay);
  delay = setTimeout(update, 120);
};
function set(t) {
  last = d.value;
  d.value = t;
  update();
}
on("undo", () => {
  if (last !== undefined) set(last);
});
on("open", () => $("file").click());
read("file", set);
on("copy", () => copy(d.value));
on("paste", async () => {
  try {
    set(await navigator.clipboard.readText());
  } catch {
    notice("Click inside the draft and paste with your keyboard.");
  }
});
on("clear", () => set(""));
on("save", () => download("draft.txt", d.value));
on("sample", () =>
  set(
    "# The last ferry\n\nWhen the last ferry slipped away from the pier, a boy on the upper deck held up a yellow glove. His sister raised its twin from the shore.\n\nThey kept their hands raised until the ferry passed the lighthouse.\n\nReferences\nField notes, Friday.",
  ),
);
on("swap", () => {
  if (val("find")) set(d.value.split(val("find")).join(val("replace")));
});
$("edit").onchange = (e) => {
  let s = d.value,
    i = e.target.selectedIndex;
  if (i)
    set(
      [
        null,
        () => s.toUpperCase(),
        () => s.toLowerCase(),
        () => s.trim().replace(/[ \t]+/g, " "),
        () => [...new Set(s.split("\n"))].join("\n"),
        () => s.split("\n").sort().join("\n"),
      ][i](),
    );
  e.target.selectedIndex = 0;
};
let timer;
on("rehearse", () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
    put("rehearse", "Start rehearsal");
  } else {
    let start = Date.now();
    put("watch", "0:00");
    put("rehearse", "Stop");
    timer = setInterval(
      () => put("watch", clock((Date.now() - start) / 1000)),
      200,
    );
  }
});
tabs((t) => {
  mode = t;
  update();
});
