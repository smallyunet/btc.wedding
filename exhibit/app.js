const $ = (id) => document.getElementById(id),
  all = (q) => [...document.querySelectorAll(q)];
const today = () => new Date().toISOString().slice(0, 10);
const fmt = (x) => new Intl.NumberFormat("en-US").format(x);
const pad = (i) => String(i).padStart(2, "0");
const hex = (n) => n.toString(16).padStart(8, "0");
let halo = 0,
  id = 0,
  mode = "intro",
  index = 0,
  duration = 20,
  block = genesis,
  seed = hash(block.hash),
  note = "",
  pending = 0,
  lookup,
  geometryNow,
  renderer,
  canvas = $("art"),
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
  seal = -9;
let time = 0,
  then = 0,
  mouse = [0, 0],
  tilt = [0, 0],
  idle,
  frame = 0;
const mobile = matchMedia("(max-width:760px)");
function fallback() {
  renderer = null;
  const node = document.createElement("canvas");
  node.id = "art";
  canvas.replaceWith(node);
  canvas = node;
  if (geometryNow) paintFlat();
}
function paintFlat() {
  canvas.width = canvas.height = mobile.matches ? 1100 : 1750;
  flat(canvas.getContext("2d"), canvas.width, geometryNow);
}
try {
  renderer = makeRenderer(canvas);
  canvas.onwebglcontextlost = (e) => {
    e.preventDefault();
    fallback();
  };
} catch {
  fallback();
}
function paint() {
  if (!renderer || !geometryNow) return;
  let w = Math.min(
    2000,
    Math.ceil(
      canvas.clientWidth * Math.min(2.5, Math.max(1.65, devicePixelRatio)),
    ),
  );
  if (w && canvas.width !== w) canvas.width = canvas.height = w;
  renderer.paint(time, ...tilt, time - seal > 2 ? -1 : (time - seal) / 2);
}
function animate(t) {
  frame = 0;
  if (paused || !renderer || document.hidden) return;
  if (t - then >= (mobile.matches ? 39 : 32)) {
    time += Math.min(0.065, (t - then) / 1000);
    then = t;
    tilt = tilt.map((v, i) => v + (mouse[i] - v) * 0.065);
    paint();
  }
  frame = requestAnimationFrame(animate);
}
function motion() {
  cancelAnimationFrame(frame);
  $("pause").textContent = paused ? "Resume motion" : "Pause motion";
  $("skip").textContent = paused ? "Motion off" : "Skip motion";
  if (paused) {
    seal = -9;
    document.body.classList.remove("sealing");
    paint();
  } else frame = requestAnimationFrame(animate);
}
document.addEventListener("visibilitychange", motion);
$("pause").onclick = $("skip").onclick = () => {
  paused = !paused;
  motion();
};
new ResizeObserver(paint).observe($("stage"));
function wake() {
  clearTimeout(idle);
  document.body.classList.remove("idle");
  if (!paused && mode === "intro")
    idle = setTimeout(() => document.body.classList.add("idle"), 8500);
}
for (let k of ["pointermove", "pointerdown", "keydown", "focusin"])
  document.addEventListener(k, wake);
let down = null,
  swiped = false;
$("stage").onpointermove = (e) => {
  const r = canvas.getBoundingClientRect();
  mouse = [
    ((e.clientX - r.left) / r.width) * 2 - 1,
    ((e.clientY - r.top) / r.height) * 2 - 1,
  ];
};
$("stage").onpointerleave = () => (mouse = [0, 0]);
$("stage").onpointerdown = (e) => {
  down = e.clientX;
  swiped = false;
};
$("stage").onpointerup = (e) => {
  if (down !== null && abs(e.clientX - down) > 50 && mode === "intro") {
    swiped = true;
    choose(id + (down > e.clientX ? 1 : -1));
  }
  down = null;
};
function immerse(on) {
  document.body.classList.toggle("immersive", on);
  $("leave").hidden = !on;
  $("stage").setAttribute(
    "aria-label",
    on ? "Exit artwork view" : "View artwork only",
  );
  if (on) $("leave").focus();
  else $("stage").focus();
}
$("stage").onclick = (e) => {
  if (!swiped || !e.detail) immerse($("leave").hidden);
  swiped = false;
};
$("leave").onclick = () => immerse(false);
document.addEventListener("keydown", (e) => {
  if ($("modal").open || e.target.tagName === "INPUT") return;
  if (e.key === "Escape" && !$("leave").hidden) immerse(false);
  if (
    ["intro", "result"].includes(mode) &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  )
    choose(id + (e.key === "ArrowRight" ? 1 : -1));
});
$("rail").innerHTML =
  '<span class="micro"></span>' +
  works.map(([name]) => '<button aria-label="' + name + '"></button>').join("");
all("#rail button").forEach((b, i) => (b.onclick = () => choose(i)));
document.querySelector(".prev").onclick = () => choose(id - 1);
document.querySelector(".next").onclick = () => choose(id + 1);
function choose(i) {
  if (mode === "shared") return;
  id = (i + 5) % 5;
  if (mode === "result") {
    personalise();
    $("names").textContent = names();
  } else {
    seed = hash(block.hash);
    render();
  }
}
const names = () =>
  [$("person").value.trim(), id === 4 ? $("partner").value.trim() : ""]
    .filter(Boolean)
    .join(" & ");
const term = () =>
  duration ? duration + (duration === 1 ? " year" : " years") : "Forever";
const caption = () =>
  "$" +
  fmt(+$("amount").value) +
  " monthly  ·  " +
  term() +
  "  ·  " +
  $("date").value;
function render() {
  let [name, phrase, col, description] = works[id];
  document.documentElement.style.setProperty("--accent", col);
  $("caption").textContent = name;
  $("note").textContent = description;
  document.querySelector("h1").textContent = phrase;
  document.querySelector("#rail span").textContent = pad(id + 1) + " / 05";
  all("#rail button").forEach((b, i) =>
    b.setAttribute("aria-pressed", i === id),
  );
  $("source").textContent = "Block " + fmt(block.height) + " ↗";
  $("origin").textContent =
    (note ? note + " " : "") +
    (mode === "shared" ? "Shared source · " : "") +
    (block.height === 0 ? "Genesis block" : "Block " + fmt(block.height)) +
    " · " +
    block.date +
    " UTC";
  $("serial").textContent = name + " / v1 · " + hex(seed);
  $("digest").textContent = block.hash;
  $("explorer").href = "https://mempool.space/block/" + block.hash;
  $("stamp").textContent =
    ["wizard", "result"].includes(mode) && [0, 3].includes(id)
      ? names()
          .split(/\s+/)
          .filter((n) => n !== "&")
          .slice(0, 3)
          .map((n) => Array.from(n)[0])
          .join("")
      : "";
  geometryNow = geometry(id, seed, Math.floor(block.height / 210000), halo);
  if (renderer) {
    renderer.upload(geometryNow, seed);
    paint();
  } else paintFlat();
  if (audioOn) soundtrack();
}
function screen(next) {
  mode = next;
  for (let k of ["intro", "wizard", "result", "shared"])
    $(k).hidden = k !== mode;
  $("rail").style.visibility = ["wizard", "shared"].includes(next)
    ? "hidden"
    : "";
  all(".side").forEach((b) => (b.hidden = next === "shared"));
  document.body.classList.toggle("editing", next === "wizard");
  document.body.classList.toggle(
    "finished",
    next === "result" || next === "shared",
  );
  document.body.classList.remove("sealing");
  wake();
  window.scrollTo(0, 0);
}
function gallery() {
  halo = 0;
  pending++;
  lookup?.abort();
  history.replaceState(null, "", location.pathname);
  block = genesis;
  note = "";
  screen("intro");
  choose(id);
}
$("brand").onclick = gallery;
$("date").value = today();
function personalise() {
  halo = Number($("reserve").value);
  seed = hash(
    JSON.stringify([
      block.hash,
      names(),
      $("date").value,
      Number($("amount").value),
      duration,
      ...(halo ? [halo] : []),
    ]),
  );
  render();
}
let debounce;
function page(i) {
  clearTimeout(debounce);
  index = i;
  all(".page").forEach((el, j) => {
    el.hidden = j !== i;
    el.querySelectorAll("input").forEach((f) => (f.disabled = j !== i));
  });
  $("partner").hidden = id !== 4;
  $("step").textContent = pad(i + 1) + " / 05";
  $("forward").textContent = i === 4 ? "I do" : "Continue →";
  $("forward").disabled = false;
  $("review").textContent = caption();
  $("back").textContent = i === 0 ? "Gallery" : "Back";
  dateInfo();
  if (i === 0) personalise();
  if (i === 0 && !mobile.matches) $("person").focus();
  else $("forward").focus({ preventScroll: true });
}
function create() {
  if (mode === "shared") gallery();
  screen("wizard");
  page(0);
}
$("create").onclick = $("edit").onclick = $("new").onclick = create;
$("back").onclick = () => {
  pending++;
  lookup?.abort();
  if (index === 0) gallery();
  else page(index - 1);
};
function dateInfo() {
  let d = $("date").value;
  $("dateNote").textContent =
    d > today()
      ? "Future promise · Genesis will supply the seed."
      : d === genesis.date || d === halving.date
        ? "Historical block stored locally."
        : "We send only the date to mempool.space to find a block. Genesis is the fallback.";
}
$("wizard").oninput = (e) => {
  if (e.target === $("date")) dateInfo();
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    if (mode === "wizard") personalise();
  }, 260);
};
for (let y of [1, 5, 10, 20, 0]) {
  let b = document.createElement("button");
  b.type = "button";
  b.textContent = y ? y + (y === 1 ? " year" : " years") : "Forever";
  b.setAttribute("aria-pressed", y === duration);
  b.onclick = () => {
    duration = y;
    all("#choices button").forEach((el) =>
      el.setAttribute("aria-pressed", el === b),
    );
    personalise();
  };
  $("choices").append(b);
}
function validBlock(b) {
  return (
    b &&
    Number.isSafeInteger(b.height) &&
    b.height >= 0 &&
    b.height < 1e8 &&
    typeof b.hash === "string" &&
    /^0{8}[a-f0-9]{56}$/.test(b.hash) &&
    typeof b.date === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(b.date) &&
    b.date >= genesis.date &&
    b.date <= today()
  );
}
const cache = new Map([
  [genesis.date, genesis],
  [halving.date, halving],
]);
async function resolveDate(d) {
  if (cache.has(d)) return cache.get(d);
  if (d > today()) return null;
  lookup = new AbortController();
  const timer = setTimeout(() => lookup.abort(), 4500);
  try {
    const stamp = Date.parse(d + "T12:00:00Z") / 1000;
    const res = await fetch(
      "https://mempool.space/api/v1/mining/blocks/timestamp/" + stamp,
      { signal: lookup.signal, referrerPolicy: "no-referrer" },
    );
    if (!res.ok) return null;
    const { height, hash, timestamp } = await res.json();
    const b = {
      height,
      hash,
      date: new Date(timestamp).toISOString().slice(0, 10),
    };
    if (!validBlock(b) || b.date !== d) return null;
    cache.set(d, b);
    return b;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
$("wizard").onsubmit = async (e) => {
  e.preventDefault();
  if ($("forward").disabled) return;
  const input = [$("person"), $("date"), $("amount")][index];
  if (input && !input.value.trim()) {
    input.focus();
    input.setCustomValidity("Please fill in this field.");
    input.reportValidity();
    input.oninput = () => input.setCustomValidity("");
    return;
  }
  if (index === 1) {
    const d = input.value,
      token = ++pending;
    $("forward").disabled = true;
    $("forward").textContent = "Finding block…";
    let b = await resolveDate(d);
    if (token !== pending) return;
    if (input.value !== d) {
      page(1);
      return;
    }
    block = b || genesis;
    note = b
      ? ""
      : d > today()
        ? "Future date · using Genesis."
        : "No matching block found · using Genesis.";
  }
  if (index < 4) {
    personalise();
    page(index + 1);
    return;
  }
  screen("result");
  $("names").textContent = names();
  $("promise").textContent = caption() + (note ? " · " + note : "");
  if (!paused) {
    seal = time;
    document.body.classList.add("sealing");
  }
  $("export").focus({ preventScroll: true });
};
function openPanel(k) {
  all("article").forEach((el) => (el.hidden = el.id !== k));
  $("modal").showModal();
}
$("about").onclick = () => openPanel("notes");
$("source").onclick = () => openPanel("record");
$("close").onclick = () => $("modal").close();
$("export").onclick = $("saveShared").onclick = () => {
  document.querySelector("[data-format=certificate]").hidden =
    mode === "shared";
  $("notice").textContent = "PNG · rendered on your device";
  openPanel("downloads");
};
$("share").onclick = () => {
  $("url").value =
    location.origin +
    location.pathname +
    "#v1/" +
    [id, hex(seed), block.height, block.date, block.hash, halo].join("/");
  $("copy").textContent = "Copy link";
  openPanel("sharing");
};
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("url").value);
    $("copy").textContent = "Copied ✓";
  } catch {
    $("url").select();
    $("copy").textContent = "Select and copy";
  }
};
function route() {
  pending++;
  lookup?.abort();
  halo = 0;
  let [ver, k, n, h, date, digest, rings] = location.hash.slice(1).split("/");
  const b = { height: Number(h), date, hash: digest };
  if (
    ver === "v1" &&
    /^[0-4]$/.test(k) &&
    /^[0-9a-f]{8}$/.test(n) &&
    validBlock(b)
  ) {
    halo = /^[123]$/.test(rings) ? Number(rings) : 0;
    id = Number(k);
    seed = parseInt(n, 16);
    block = b;
    note = "Unverified reference from link.";
    screen("shared");
  } else {
    block = genesis;
    seed = hash(genesis.hash);
    note = "";
    screen("intro");
  }
  render();
}
window.addEventListener("hashchange", route);
let audio,
  audioOn = false,
  group;
function fade() {
  if (!group) return;
  group.out.gain.setTargetAtTime(0, audio.currentTime, 0.18);
  group.osc.forEach((o) => o.stop(audio.currentTime + 1));
  group = null;
}
function soundtrack() {
  fade();
  const out = audio.createGain(),
    osc = [],
    r = random(seed);
  const delay = audio.createDelay(2),
    echo = audio.createGain(),
    filter = audio.createBiquadFilter();
  delay.delayTime.value = 0.36 + id * 0.08;
  echo.gain.value = 0.24;
  filter.frequency.value = [850, 1600, 2200, 270, 1180][id];
  filter.connect(out);
  filter.connect(delay).connect(echo).connect(delay);
  echo.connect(out);
  out.connect(audio.destination);
  out.gain.value = 0;
  out.gain.setTargetAtTime(0.08, audio.currentTime, 0.65);
  group = { out, osc };
  const chord = [
    [110, 165, 220, 277, 330],
    [98, 147, 294, 440, 659],
    [196, 294, 392, 587, 784],
    [55, 82, 110, 165],
    [130.81, 196, 261.63, 329.63, 392, 493.88],
  ][id];
  chord.forEach((f, i) => {
    const o = audio.createOscillator(),
      v = audio.createGain(),
      l = audio.createOscillator(),
      depth = audio.createGain();
    o.type = id === 0 && i === 0 ? "triangle" : "sine";
    o.frequency.value = f + r() * 0.26;
    l.frequency.value = 0.025 + r() * 0.09 + (id === 2 ? 0.18 : 0);
    v.gain.value = 0.38 / (i + 1);
    depth.gain.value = v.gain.value * 0.93;
    l.connect(depth).connect(v.gain);
    o.connect(v).connect(filter);
    o.start();
    l.start();
    osc.push(o, l);
  });
  osc[0].onended = () => {
    out.disconnect();
    echo.disconnect();
    delay.disconnect();
  };
}
$("sound").onclick = async () => {
  try {
    audio ??= new AudioContext();
    await audio.resume();
    audioOn = !audioOn;
    if (audioOn) soundtrack();
    else fade();
    $("sound").setAttribute("aria-pressed", audioOn);
    document.querySelector("#sound span").textContent = audioOn
      ? "Sound on"
      : "Sound off";
  } catch {
    $("sound").textContent = "Unavailable";
  }
};
route();
motion();
function printArt(kind) {
  const certificate = kind === "certificate",
    wall = kind === "wall",
    w = wall ? 1440 : certificate ? 2400 : 3000,
    h = wall ? 3200 : 3000;
  let a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  let c = a.getContext("2d");
  c.fillStyle = "#090909";
  c.fillRect(0, 0, w, h);
  const size = certificate ? 2040 : w;
  c.save();
  c.translate((w - size) / 2, wall ? 1010 : certificate ? 342 : 0);
  flat(c, size, geometryNow);
  c.restore();
  if (!certificate) return a;
  const gold = works[id][2];
  c.strokeStyle = gold + "66";
  c.lineWidth = 2;
  c.strokeRect(80, 80, w - 160, h - 160);
  function text(
    str,
    y,
    font,
    color = "#e8e4dc",
    align = "center",
    x = w / 2,
    max = 2000,
  ) {
    c.fillStyle = color;
    c.font = font;
    c.textAlign = align;
    c.fillText(str, x, y, max);
  }
  text("btc.wedding", 250, "86px Cormorant");
  text(
    works[id][0].toUpperCase() + "     /     " + hex(seed).toUpperCase(),
    345,
    "30px Plex",
    gold,
  );
  text(names(), 2500, "italic 142px Cormorant, serif");
  text(caption(), 2620, "48px Instrument");
  text(
    "BLOCK " + fmt(block.height) + "   /   " + block.date + " UTC",
    2820,
    "29px Plex",
    gold,
    "left",
    170,
  );
  text(
    "EDITION   " + pad(id + 1) + "   /   V1",
    2820,
    "29px Plex",
    gold,
    "right",
    w - 170,
  );
  return a;
}
all("[data-format]").forEach(
  (b) =>
    (b.onclick = async () => {
      const kind = b.dataset.format;
      $("notice").textContent = "Preparing your print…";
      const buttons = all("[data-format]");
      buttons.forEach((el) => (el.disabled = true));
      try {
        await document.fonts.ready;
        const name = works[id][0] + "-" + kind + "-" + hex(seed) + ".png";
        const blob = await new Promise((resolve) =>
          printArt(kind).toBlob(resolve),
        );
        if (!blob) throw Error();
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        $("notice").textContent = "PNG ready · " + name;
      } catch {
        $("notice").textContent = "Unable to render the PNG. Please retry.";
      } finally {
        buttons.forEach((el) => (el.disabled = false));
      }
    }),
);
