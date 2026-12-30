// Browser host for the widget in native/: the same Blood code as the desktop app, compiled to
// WebAssembly, drawn to a canvas. The FX_* bits match native/widget.blood.
const DESIGN_W = 521;
const DESIGN_H = 580;
const FX = { PUSH: 1, RELEASE: 2, ALARM: 4, SESSION: 8, CLOSE: 16, MINIMIZE: 32, DRAG: 64, HUSH: 128 };
const SESSIONS_KEY = "sessionsCount";
const WIDGET_BYTES = 1024;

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
  wasm.tw_init(widget);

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
    if (fx & FX.PUSH) audio.play("push-down");
    if (fx & FX.RELEASE) audio.play("release");
    if (fx & FX.ALARM) audio.play("alarm");
    if (fx & (FX.HUSH | FX.CLOSE)) audio.stop();
    if (fx & FX.SESSION) {
      const s = wasm.tw_finished(widget) / 1000;
      sessions = addSession({ hours: Math.floor(s / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 });
    }
    // A web page has no window to close, so the widget leaves and comes back.
    if (fx & (FX.CLOSE | FX.MINIMIZE)) {
      root.dataset.gone = fx & FX.CLOSE ? "closed" : "minimized";
      setTimeout(() => {
        if (fx & FX.CLOSE) wasm.tw_init(widget);
        delete root.dataset.gone;
        wake();
      }, 900);
    }
  };

  let timer = 0;
  let frame = 0;
  const loop = () => {
    frame = 0;
    if (document.hidden) {
      apply(wasm.tw_tick(widget, Date.now()));
      timer = window.setTimeout(loop, 500);
      return;
    }
    resize();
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
    // Only a mouse can drag it: a finger there scrolls the page.
    if (fx & FX.DRAG && e.pointerType === "mouse") {
      drag = { x: e.clientX - offset.x, y: e.clientY - offset.y };
      canvas.setPointerCapture(e.pointerId);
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
      apply(wasm.tw_click(widget, Number(b.dataset.button), Date.now()) | FX.PUSH);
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
  const load = (c, name) => {
    let buffer = cache.get(name);
    if (!buffer) {
      buffer = fetch(`${dir}/${name}.ogg`).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b));
      cache.set(name, buffer);
    }
    return buffer;
  };
  return {
    // Browsers allow sound only after a click, which is when the first one plays.
    async play(name) {
      try {
        ctx ??= new AudioContext();
        const source = ctx.createBufferSource();
        source.buffer = await load(ctx, name);
        source.connect(ctx.destination);
        source.start();
        if (name === "alarm") playing = source;
      } catch (e) {
        console.warn("timer preview: no sound", e);
      }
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
