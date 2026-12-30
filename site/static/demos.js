// Plays the page's display pictures. Each one is a function from the milliseconds since it came on
// screen to what it shows, so there is no state to keep. The HTML holds the still version, which
// stays for people who ask for reduced motion.
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const WORK = 25 * MINUTE;

const pad = (n) => String(n).padStart(2, "0");
const between = (t, start, length) => Math.min(Math.max((t - start) / length, 0), 1);
// The app's arrow and alarm: on for half of every second.
const blink = (t) => t % SECOND < 500;

function show(root, ms, { arrow = true, lit = true } = {}) {
  const s = Math.floor(ms / SECOND);
  setText(root.querySelector("[data-time]"), `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}`);
  setText(root.querySelector("[data-seconds]"), pad(s % 60));
  root.querySelector("[data-arrow]").style.opacity = arrow ? 1 : 0;
  root.querySelector("[data-digits]").style.opacity = lit ? 1 : 0;
}

function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

// Runs `from` milliseconds down to zero in `length`, slow at both ends.
function rush(from, t, start, length) {
  const p = between(t, start, length);
  return from * (1 - p * p * (3 - 2 * p));
}

const demos = {
  // Five presses of 5 M, a few real seconds, then a rush to the alarm.
  down(root, elapsed) {
    const t = elapsed % 13600;
    if (t < 3000) {
      const presses = Math.min(Math.floor(t / 400), 5);
      show(root, presses * 5 * MINUTE);
    } else if (t < 7000) {
      show(root, WORK - (t - 3000), { arrow: blink(t) });
    } else {
      const left = rush(WORK - 4000, t, 7000, 2600);
      show(root, left, { arrow: left > 0, lit: left > 0 || blink(t - 9600) });
    }
  },
  up(root, elapsed) {
    show(root, 3 * MINUTE + 12 * SECOND + elapsed, { arrow: blink(elapsed) });
  },
  clock(root) {
    const now = new Date();
    show(root, ((now.getHours() * 60 + now.getMinutes()) * 60 + now.getSeconds()) * SECOND, { arrow: false });
  },
  // Every countdown that reaches zero fills a dot. The sixth goes past the goal, then a new day
  // clears them all.
  dots(root, elapsed) {
    const cycle = 4000;
    const round = Math.floor(elapsed / cycle);
    const t = elapsed % cycle;
    const left = rush(WORK, t, 600, 1700);
    const step = (round + 3) % 7;
    const done = step === 6 ? (t < 600 ? 6 : 0) : step + (left > 0 ? 0 : 1);
    if (step === 6) show(root, t < 600 ? 0 : WORK, { arrow: false });
    else show(root, left, { arrow: left > 0, lit: left > 0 || blink(t - 2300) });
    fill(root.querySelector("[data-dots]"), done);
  },
};

function fill(row, done) {
  while (row.children.length < Math.max(done, 5)) row.append(document.createElement("i"));
  while (row.children.length > Math.max(done, 5)) row.lastElementChild.remove();
  [...row.children].forEach((dot, i) => dot.classList.toggle("open", i >= done));
}

const still = matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll("[data-demo]").forEach((root) => {
  const first = root.innerHTML;
  const play = demos[root.dataset.demo];
  let visible = false;
  let frame = 0;
  const update = () => {
    cancelAnimationFrame(frame);
    root.toggleAttribute("data-playing", visible && !still.matches);
    if (still.matches) root.innerHTML = first;
    if (!visible || still.matches) return;
    const started = performance.now();
    const step = (now) => {
      play(root, Math.max(now - started, 0));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(root);
  still.addEventListener("change", update);
});
