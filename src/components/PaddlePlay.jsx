import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

// Object sizes stay comfortable while the court fills the panel.
const PADDLE_W = 0.44;
const PADDLE_ASPECT = 470 / 220; // height / width of the paddle cut-out
const BALL_D = 0.17;
// Hit areas on the paddle, as fractions of its box (measured from the image).
const FACE = { x0: 0, x1: 1, y0: 0, y1: 0.587 };
const HANDLE = { x0: 0.305, x1: 0.677, y0: 0.587, y1: 1 };

const GRAVITY = 2.6; // court widths / s²
const MAX_SPEED = 4.5; // court widths / s
const BOUNCE = 0.72;
const HIT = 0.85;

// Closest point on a rect to (x, y).
function closest(rect, x, y) {
  return [Math.max(rect.l, Math.min(x, rect.r)), Math.max(rect.t, Math.min(y, rect.b))];
}

// A little pickleball court: drag the paddle into the ball to hit it,
// or grab the ball and throw it. Physics runs in a rAF loop on refs only.
export default function PaddlePlay({ paddle, ball }) {
  const reduceMotion = useReducedMotion();
  const courtRef = useRef(null);
  const paddleRef = useRef(null);
  const ballRef = useRef(null);

  useEffect(() => {
    const court = courtRef.current;
    const paddleEl = paddleRef.current;
    const ballEl = ballRef.current;

    let W = court.clientWidth;
    let H = court.clientHeight;
    let size = Math.min(480, W, H * 0.65);
    // Positions are in px: paddle = top-left of its box, ball = centre.
    // Start centered in the empty right half on desktop.
    const paddleWidth = size * PADDLE_W;
    const paddleHeight = paddleWidth * PADDLE_ASPECT;
    const p = {
      x: W * (W > 720 ? 0.75 : 0.7) - paddleWidth / 2,
      y: W > 720 ? (H - paddleHeight) / 2 : H - paddleHeight - 20,
      tx: 0, ty: 0, vx: 0, vy: 0, tilt: 0,
    };
    p.tx = p.x;
    p.ty = p.y;
    const r = (size * BALL_D) / 2;
    const b = { x: W * 0.22, y: reduceMotion ? H - r : H * 0.25, vx: 0, vy: 0, spin: 0, r };
    let drag = null; // { what: "paddle" | "ball", ox, oy, lastX, lastY, lastT }

    const paddleRects = () => {
      const w = size * PADDLE_W;
      const h = w * PADDLE_ASPECT;
      return [FACE, HANDLE].map((f) => ({
        l: p.x + f.x0 * w,
        r: p.x + f.x1 * w,
        t: p.y + f.y0 * h,
        b: p.y + f.y1 * h,
      }));
    };

    const render = () => {
      paddleEl.style.width = `${size * PADDLE_W}px`;
      ballEl.style.width = `${size * BALL_D}px`;
      paddleEl.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.tilt}deg)`;
      ballEl.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${b.spin}deg)`;
    };

    const resize = () => {
      const nw = court.clientWidth;
      const nh = court.clientHeight;
      if (!nw || !nh) return;
      const sx = nw / W;
      const sy = nh / H;
      size = Math.min(480, nw, nh * 0.65);
      const w = size * PADDLE_W;
      const h = w * PADDLE_ASPECT;
      p.x = Math.max(-w * 0.2, Math.min(nw - w * 0.8, p.x * sx));
      p.y = Math.max(-h * 0.1, Math.min(nh - h * 0.4, p.y * sy));
      p.tx = p.x; p.ty = p.y;
      b.r = (size * BALL_D) / 2;
      b.x = Math.max(b.r, Math.min(nw - b.r, b.x * sx));
      b.y = Math.max(b.r, Math.min(nh - b.r, b.y * sy));
      W = nw;
      H = nh;
      render();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(court);

    // ---------- pointer handling ----------
    const local = (e) => {
      const box = court.getBoundingClientRect();
      return [e.clientX - box.left, e.clientY - box.top];
    };

    const down = (what) => (e) => {
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // pointer already gone; the drag still works while over the element
      }
      const [x, y] = local(e);
      const ox = what === "paddle" ? x - p.x : x - b.x;
      const oy = what === "paddle" ? y - p.y : y - b.y;
      drag = { what, ox, oy, lastX: x, lastY: y, lastT: performance.now(), vx: 0, vy: 0 };
      e.currentTarget.classList.add("grabbing");
    };

    const move = (e) => {
      if (!drag) return;
      const [x, y] = local(e);
      const now = performance.now();
      const dt = Math.max((now - drag.lastT) / 1000, 1 / 240);
      // smoothed pointer velocity, used for throws and paddle hits
      drag.vx = 0.6 * ((x - drag.lastX) / dt) + 0.4 * drag.vx;
      drag.vy = 0.6 * ((y - drag.lastY) / dt) + 0.4 * drag.vy;
      drag.lastX = x;
      drag.lastY = y;
      drag.lastT = now;
      if (drag.what === "paddle") {
        const w = size * PADDLE_W;
        const h = w * PADDLE_ASPECT;
        // the paddle may sink below the court line (clipped) so its face can
        // reach a ball resting on the floor
        p.tx = Math.max(-w * 0.2, Math.min(W - w * 0.8, x - drag.ox));
        p.ty = Math.max(-h * 0.1, Math.min(H - h * 0.4, y - drag.oy));
      } else {
        b.x = Math.max(b.r, Math.min(W - b.r, x - drag.ox));
        b.y = Math.max(b.r, Math.min(H - b.r, y - drag.oy));
        b.vx = drag.vx;
        b.vy = drag.vy;
      }
    };

    const up = (e) => {
      if (!drag) return;
      e.currentTarget.classList.remove("grabbing");
      // held still before letting go → drop, don't throw
      if (drag.what === "ball" && performance.now() - drag.lastT > 60) {
        b.vx = 0;
        b.vy = 0;
      }
      drag = null;
    };

    const listeners = [
      [paddleEl, "pointerdown", down("paddle")],
      [ballEl, "pointerdown", down("ball")],
      ...[paddleEl, ballEl].flatMap((el) => [
        [el, "pointermove", move],
        [el, "pointerup", up],
        [el, "pointercancel", up],
      ]),
    ];
    listeners.forEach(([el, ev, fn]) => el.addEventListener(ev, fn));

    // ---------- physics ----------
    const maxV = () => MAX_SPEED * size;

    const collidePaddle = (pvx, pvy) => {
      for (const rect of paddleRects()) {
        const [cx, cy] = closest(rect, b.x, b.y);
        let nx = b.x - cx;
        let ny = b.y - cy;
        const d = Math.hypot(nx, ny);
        if (d >= b.r) continue;
        if (d === 0) {
          // centre inside the rect: push out the short way
          nx = b.x < (rect.l + rect.r) / 2 ? -1 : 1;
          ny = 0;
        } else {
          nx /= d;
          ny /= d;
        }
        b.x = cx + nx * b.r;
        b.y = cy + ny * b.r;
        const rel = (b.vx - pvx) * nx + (b.vy - pvy) * ny;
        if (rel < 0) {
          b.vx -= (1 + HIT) * rel * nx;
          b.vy -= (1 + HIT) * rel * ny;
        }
      }
    };

    // Ball squeezed between the paddle and a wall: pop it out over the paddle.
    const unpin = () => {
      for (const rect of paddleRects()) {
        const [cx, cy] = closest(rect, b.x, b.y);
        if (Math.hypot(b.x - cx, b.y - cy) >= b.r - 0.5) continue;
        if (rect.t - b.r >= b.r) {
          b.y = rect.t - b.r;
          b.vy = -Math.abs(b.vy) - 0.6 * size;
        } else {
          b.y = Math.min(H - b.r, rect.b + b.r);
          b.vy = Math.abs(b.vy);
        }
      }
    };

    const walls = () => {
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * BOUNCE; }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * BOUNCE; }
      if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * BOUNCE; }
      if (b.y > H - b.r) {
        b.y = H - b.r;
        b.vy = Math.abs(b.vy) > 40 ? -Math.abs(b.vy) * BOUNCE : 0;
      }
    };

    let raf;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;

      // paddle velocity comes from the pointer; it settles when the pointer stops
      const dragging = drag?.what;
      const stale = !drag || now - drag.lastT > 60;
      const pvx = dragging === "paddle" && !stale ? drag.vx : 0;
      const pvy = dragging === "paddle" && !stale ? drag.vy : 0;
      p.vx = pvx;
      p.vy = pvy;
      p.tilt += (Math.max(-14, Math.min(14, pvx * 0.012)) - p.tilt) * 0.2;

      if (dragging !== "ball") {
        b.vy += GRAVITY * size * dt;
        const s = Math.hypot(b.vx, b.vy);
        if (s > maxV()) { b.vx *= maxV() / s; b.vy *= maxV() / s; }
        if (b.y >= H - b.r - 0.5) b.vx *= 1 - 2.2 * dt; // rolling friction
      }

      // substeps so a fast swing can't pass straight through the ball
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const travel = Math.max(Math.hypot(dx, dy), Math.hypot(b.vx, b.vy) * dt);
      const n = Math.min(12, Math.max(1, Math.ceil(travel / (b.r * 0.4))));
      for (let i = 0; i < n; i++) {
        p.x += dx / n;
        p.y += dy / n;
        if (dragging !== "ball") {
          b.x += (b.vx * dt) / n;
          b.y += (b.vy * dt) / n;
        }
        collidePaddle(pvx, pvy);
        walls();
        unpin();
      }
      b.spin += ((b.vx * dt) / b.r) * (180 / Math.PI);

      render();
      raf = requestAnimationFrame(step);
    };
    render();
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      listeners.forEach(([el, ev, fn]) => el.removeEventListener(ev, fn));
    };
  }, [reduceMotion]);

  return (
    <div className="court" ref={courtRef}>
      <img
        ref={paddleRef}
        className="court-paddle"
        src={paddle}
        alt="Pickleball paddle — drag it to hit the ball"
        draggable={false}
      />
      <img
        ref={ballRef}
        className="court-ball"
        src={ball}
        alt="Pickleball — drag and throw it"
        draggable={false}
      />
    </div>
  );
}
