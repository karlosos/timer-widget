// Browser host for the widget in native/: the same Blood code as the desktop app, compiled to
// WebAssembly, drawn to a canvas. The FX_* bits match native/widget.blood.
const DESIGN_W = 521;
const DESIGN_H = 580;
const FX = { PUSH: 1, RELEASE: 2, ALARM: 4, SESSION: 8, CLOSE: 16, MINIMIZE: 32, DRAG: 64, HUSH: 128, OPTIONS: 256 };
const SESSIONS_KEY = "sessionsCount";
const OPTIONS_KEY = "timerOptions";
// The order tw_option and tw_set_options use.
const OPTIONS = ["track", "minutes", "dots", "sound", "volume"];
const WIDGET_BYTES = 1024;
// Seconds; CLICK_GAP_MS in native/widget.blood.
const CLICK_GAP = 0.15;

async function startPreview(root) {
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const bytes = await (await fetch(root.dataset.wasm)).arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes);
  const wasm = instance.exports;
  wasm.__wasm_call_ctors();

  const alloc = (size) => {
    const ptr = wasm.blood_alloc(size, 16) >>> 0;
    if (!ptr) throw new Error("timer preview: out of memory");
    return ptr;
  };
  const widget = alloc(WIDGET_BYTES);
  const start = () => {
    wasm.tw_init(widget);
    const saved = loadOptions();
    if (saved) wasm.tw_set_options(widget, ...OPTIONS.map((name) => Number(saved[name])));
  };
  const options = () => Object.fromEntries(OPTIONS.map((name, i) => [name, wasm.tw_option(widget, i)]));
  start();

  let scale = 0;
  let base = 0;
  let px = 0;
  let count = 0;
  const resize = () => {
    const next = (canvas.clientWidth * window.devicePixelRatio) / DESIGN_W;
    if (!next || next === scale) return;
    if (count) {
      wasm.blood_free(base, count * 4);
      wasm.blood_free(px, count * 4);
    }
    scale = Math.fround(next);
    canvas.width = Math.ceil(Math.fround(DESIGN_W * scale));
    canvas.height = Math.ceil(Math.fround(DESIGN_H * scale));
    count = canvas.width * canvas.height;
    base = alloc(count * 4);
    px = alloc(count * 4);
    wasm.tw_base(base, count, scale);
  };

  let sessions = loadToday();
  const draw = () => {
    const now = new Date();
    const clock = ((now.getHours() * 60 + now.getMinutes()) * 60 + now.getSeconds()) * 1000;
    wasm.tw_draw(widget, +now, clock, sessions.length, base, count, px, count, scale);
    const image = new Uint8ClampedArray(wasm.memory.buffer, px, count * 4);
    ctx.putImageData(new ImageData(image, canvas.width, canvas.height), 0, 0);
  };

  const audio = sounds(root.dataset.sounds);
  const apply = (fx) => {
    const { sound, volume } = options();
    if (sound) {
      if (fx & FX.PUSH) audio.play("push-down", volume);
      if (fx & FX.RELEASE) audio.play("release", volume);
      if (fx & FX.ALARM) audio.play("alarm", volume);
    }
    if (fx & FX.OPTIONS) {
      saveOptions(options());
      announce();
    }
    if (fx & (FX.HUSH | FX.CLOSE)) audio.stop();
    if (fx & FX.SESSION) {
      const s = wasm.tw_finished(widget) / 1000;
      sessions = addSession({ hours: Math.floor(s / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 });
    }
    // A web page has no window to close, so the widget leaves and comes back.
    if (fx & (FX.CLOSE | FX.MINIMIZE)) {
      root.dataset.gone = fx & FX.CLOSE ? "closed" : "minimized";
      setTimeout(() => {
        if (fx & FX.CLOSE) start();
        delete root.dataset.gone;
        wake();
      }, 900);
    }
  };

  // The options' controls exist for keyboards and screen readers only while they are open.
  const controls = root.querySelectorAll("[data-option]");
  const status = root.querySelector("[role=status]");
  const announce = () => {
    const o = options();
    status.textContent =
      `Count sessions ${o.track ? "on" : "off"}, shortest session ${o.minutes} min, dots per day ${o.dots}, ` +
      `sound ${o.sound ? "on" : "off"}, volume ${o.volume}%`;
  };
  const syncControls = () => {
    const open = !!wasm.tw_options_open(widget);
    if (controls[0].hidden !== open) return;
    controls.forEach((b) => (b.hidden = !open));
    if (open) announce();
    else status.textContent = "";
  };

  let timer = 0;
  let frame = 0;
  const loop = () => {
    frame = 0;
    if (document.hidden) {
      apply(wasm.tw_tick(widget, Date.now()));
      timer = window.setTimeout(loop, wasm.tw_wait(widget, Date.now()));
      return;
    }
    resize();
    syncControls();
    apply(wasm.tw_tick(widget, Date.now()));
    draw();
    const wait = wasm.tw_wait(widget, Date.now());
    if (wait <= 16) frame = requestAnimationFrame(loop);
    else timer = window.setTimeout(loop, wait);
  };
  const wake = () => {
    clearTimeout(timer);
    if (!frame) frame = requestAnimationFrame(loop);
  };

  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) * DESIGN_W) / r.width, ((e.clientY - r.top) * DESIGN_H) / r.height];
  };
  let drag = null;
  let offset = { x: 0, y: 0 };
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const fx = wasm.tw_down(widget, ...at(e), Date.now());
    if (e.pointerType === "mouse") {
      // Hears the release outside the canvas too, as fingers always do.
      canvas.setPointerCapture(e.pointerId);
      // Only a mouse can drag it: a finger there scrolls the page.
      if (fx & FX.DRAG) drag = { x: e.clientX - offset.x, y: e.clientY - offset.y };
    }
    apply(fx);
    wake();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drag) {
      offset = { x: e.clientX - drag.x, y: e.clientY - drag.y };
      root.style.translate = `${offset.x}px ${offset.y}px`;
      return;
    }
    apply(wasm.tw_move(widget, ...at(e), Date.now()));
    wake();
  });
  canvas.addEventListener("pointerup", (e) => {
    if (drag) {
      drag = null;
      return;
    }
    let fx = wasm.tw_up(widget, ...at(e), Date.now());
    if (e.pointerType !== "mouse") fx |= wasm.tw_leave(widget, Date.now());
    apply(fx);
    wake();
  });
  for (const name of ["pointerleave", "pointercancel"]) {
    canvas.addEventListener(name, () => {
      drag = null;
      apply(wasm.tw_leave(widget, Date.now()));
      wake();
    });
  }
  // Real buttons under the canvas's drawn ones, for keyboards and screen readers.
  root.querySelectorAll("button[data-button]").forEach((b) => {
    b.addEventListener("click", () => {
      const id = Number(b.dataset.button);
      apply(wasm.tw_click(widget, id, Date.now()) | (id < 7 ? FX.PUSH : 0));
      wake();
    });
  });
  window.addEventListener("resize", () => {
    // Back to its place, or a narrower page could leave it out of reach.
    offset = { x: 0, y: 0 };
    root.style.translate = "";
    wake();
  });
  document.addEventListener("visibilitychange", wake);
  loop();
  root.dataset.ready = "";
}

function sounds(dir) {
  let ctx;
  let playing;
  const cache = new Map();
  let pushedAt = -1;
  const load = (c, name) => {
    let buffer = cache.get(name);
    if (!buffer) {
      buffer = fetch(`${dir}/${name}.ogg`).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b));
      cache.set(name, buffer);
    }
    return buffer;
  };
  // One after another, so sounds start in order even while the first ones still load.
  let queue = Promise.resolve();
  const start = async (name, volume) => {
    ctx ??= new AudioContext();
    const buffer = await load(ctx, name);
    if (ctx.state !== "running") await ctx.resume();
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = volume / 100;
    source.connect(gain).connect(ctx.destination);
    // The first click also wakes the audio, which can make its two sounds ready together.
    const at = name === "release" ? Math.max(ctx.currentTime, pushedAt + CLICK_GAP) : ctx.currentTime;
    if (name === "push-down") pushedAt = at;
    source.start(at);
    if (name === "alarm") playing = source;
  };
  return {
    // Browsers allow sound only after a click, which is when the first one plays.
    play(name, volume) {
      queue = queue.then(() => start(name, volume)).catch((e) => console.warn("timer preview: no sound", e));
    },
    /** Cuts the alarm short. */
    stop() {
      playing?.stop();
      playing = undefined;
    },
  };
}

const today = () => new Date().toISOString().slice(0, 10);

function loadAll() {
  try {
    return JSON.parse(localStorage.getItem(SESSIONS_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function loadOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(OPTIONS_KEY));
    return saved && OPTIONS.every((name) => Number.isInteger(saved[name]) && saved[name] >= 0) ? saved : null;
  } catch {
    return null;
  }
}

function saveOptions(options) {
  try {
    localStorage.setItem(OPTIONS_KEY, JSON.stringify(options));
  } catch {
    // Private windows may refuse storage; the options still work until the page closes.
  }
}

function loadToday() {
  const list = loadAll()[today()];
  return Array.isArray(list) ? list : [];
}

function addSession(countdown) {
  const list = [...loadToday(), { datetime: new Date().toISOString(), countdown }];
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify({ ...loadAll(), [today()]: list }));
  } catch {
    // Private windows may refuse storage; the dot still shows until the page closes.
  }
  return list;
}

document.querySelectorAll(".preview").forEach((root) => {
  startPreview(root).catch((e) => {
    console.error(e);
    root.querySelector(".failed").hidden = false;
  });
});
