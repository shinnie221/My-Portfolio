import { useRef, useState } from "react";
import { motion } from "framer-motion";

const canDrag =
  typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

// Scattered polaroids that can be dragged around and brought to the front.
// Each photo: { src, caption, x, y, w, rotate, square?, cutout? } — x/y/w in %.
export default function PhotoCollage({ photos }) {
  const boardRef = useRef(null);
  const [stack, setStack] = useState(() => photos.map((_, i) => i));
  const raise = (i) => setStack((s) => [...s.filter((n) => n !== i), i]);

  return (
    <div className="collage" ref={boardRef}>
      <p className="collage-hint">{canDrag ? "(drag us around!)" : "(my camera roll)"}</p>
      {photos.map((p, i) => (
        <motion.figure
          key={p.src}
          className={p.cutout ? "cutout" : `polaroid${p.square ? " square" : ""}`}
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, zIndex: stack.indexOf(i) + 1 }}
          initial={{ opacity: 0, y: 30, rotate: 0 }}
          animate={{ opacity: 1, y: 0, rotate: p.rotate }}
          transition={{ type: "spring", stiffness: 140, damping: 14, delay: 0.2 + i * 0.07 }}
          drag={canDrag}
          dragConstraints={boardRef}
          dragElastic={0.15}
          whileHover={canDrag ? { scale: 1.04 } : undefined}
          whileDrag={{ scale: 1.08, rotate: 0 }}
          onPointerDown={() => raise(i)}
        >
          <img src={p.src} alt={p.caption} draggable={false} />
          {!p.cutout && <figcaption className="display">{p.caption}</figcaption>}
        </motion.figure>
      ))}
    </div>
  );
}
