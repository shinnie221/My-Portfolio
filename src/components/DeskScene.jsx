import { Children, cloneElement } from "react";
import { motion } from "framer-motion";

// One clickable object on the desk. The outer <g> carries the hover wiggle
// (CSS transform), so any SVG transform for placement goes on an inner <g>.
// Only the drawing gets the pencil filter; the animated hotspot stays crisp
// (and cheap — a filtered group repaints whenever anything inside animates).
function Item({ id, label, onOpen, onHover, dot, children }) {
  const open = () => onOpen(id);
  return (
    <g
      className="desk-item"
      role="button"
      tabIndex={0}
      aria-label={`Open ${label}`}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      }}
      onMouseEnter={() => onHover(label)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(label)}
      onBlur={() => onHover(null)}
    >
      <g className="sketch">{children}</g>
      <circle className="hotspot-ring" cx={dot[0]} cy={dot[1]} r="9" />
      <circle className="hotspot" cx={dot[0]} cy={dot[1]} r="6" />
    </g>
  );
}

// Colour that doesn't quite line up with its outline, like a coloured-pencil
// fill done in a hurry: paper underlay, nudged colour, then the bare outline.
function Smudge({ children }) {
  const shape = Children.only(children);
  return (
    <>
      {cloneElement(shape, { className: "base" })}
      {cloneElement(shape, { className: `${shape.props.className} smudge` })}
      {cloneElement(shape, { className: "ln" })}
    </>
  );
}

const windowClouds = (
  <g clipPath="url(#window-clip)">
    <motion.g
      animate={{ x: [0, 40, 0] }}
      transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
    >
      <path className="ln" d="M132 120 C128 110 138 104 146 107 C148 96 162 92 169 100 C174 92 190 94 191 106 C200 103 208 112 204 120 M122 120 H214" />
      <path className="ln" d="M232 200 C228 190 238 184 246 187 C248 176 262 172 269 180 C274 172 290 174 291 186 C300 183 308 192 304 200 M222 200 H318" />
    </motion.g>
  </g>
);

export default function DeskScene({ items, onOpen, onHover }) {
  const props = (id, dot) => ({
    id,
    dot,
    label: items.find((it) => it.id === id).label,
    onOpen,
    onHover,
  });

  return (
    <svg
      className="desk-scene"
      viewBox="40 40 960 600"
      role="group"
      aria-label="An illustrated desk — each object opens a section"
    >
      <defs>
        <clipPath id="window-clip">
          <rect x="112" y="62" width="226" height="186" rx="7" />
        </clipPath>
        {/* Pencil line: two differently-wobbled copies of the drawing, the
            second nudged and faint so every stroke looks gone over twice.
            Also used by the hero clouds (see .cloud in App.css). */}
        <filter id="pencil" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="1" seed="3" result="noiseA" />
          <feDisplacementMap in="SourceGraphic" in2="noiseA" scale="4" xChannelSelector="R" yChannelSelector="G" result="lineA" />
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="1" seed="11" result="noiseB" />
          <feDisplacementMap in="SourceGraphic" in2="noiseB" scale="5" xChannelSelector="R" yChannelSelector="G" result="lineB" />
          <feOffset in="lineB" dx="1.4" dy="-1" result="lineBShift" />
          <feComponentTransfer in="lineBShift" result="ghost">
            <feFuncA type="linear" slope="0.35" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="ghost" />
            <feMergeNode in="lineA" />
          </feMerge>
        </filter>
      </defs>

      {/* ---------- wall: window (decoration) ---------- */}
      <g className="sketch">
        <rect className="pp" x="110" y="60" width="230" height="190" rx="8" />
        {windowClouds}
        <path className="ln" d="M225 60 V250 M110 155 H340" />
        <rect className="pp" x="96" y="250" width="258" height="14" rx="4" />
        <path className="ln hatch" d="M104 268 L112 260 M116 268 L124 260 M128 268 L136 260" />
        {/* little cactus on the sill */}
        <path className="pp" d="M300 250 L296 230 H326 L322 250 Z" />
        <Smudge>
          <path className="soft" d="M304 230 V206 Q311 196 318 206 V230 Z" />
        </Smudge>
        <path className="ln" d="M304 216 H298 V206 M318 220 H324 V212" />
      </g>

      {/* ---------- wall: photo frame → about ---------- */}
      <Item {...props("about", [512, 92])}>
        <path className="ln" d="M455 58 L404 86 M455 58 L506 86" />
        <circle className="ink" cx="455" cy="57" r="4" />
        <rect className="pp" x="392" y="84" width="126" height="156" rx="4" />
        <Smudge>
          <rect className="soft" x="404" y="96" width="102" height="132" rx="2" />
        </Smudge>
        <path className="ink" d="M418 116 C413 111 415 106 418 109 C421 106 423 111 418 116 Z" />
        <path className="caramel-dot" d="M494 112 C490 108 491 104 494 106 C497 104 498 108 494 112 Z" />

        {/* portrait: long wavy brown hair, centre part, dark button-up cardigan */}
        <path className="caramel" d="M455 117 C440 117 430 128 430 146 C430 158 422 166 426 178 C430 190 418 198 422 210 C424 218 418 222 420 227 H490 C492 222 486 218 488 210 C492 198 480 190 484 178 C488 166 480 158 480 146 C480 128 470 117 455 117 Z" />
        <path className="ink" d="M418 227 C418 198 432 184 455 184 C478 184 492 198 492 227 Z" />
        {[196, 206, 216].map((y) => (
          <circle key={y} className="paper-fill" cx="455" cy={y} r="1.8" />
        ))}
        <path className="pp" d="M449 164 V184 Q455 190 461 184 V164 Z" />
        <path className="ln necklace" d="M450 176 Q455 183 460 176" />
        <ellipse className="pp" cx="455" cy="150" rx="17" ry="20" />
        {/* front strands start under the fringe so their tops don't show */}
        <path className="caramel" d="M440 143 C430 152 438 166 432 180 C426 194 440 204 432 216 C430 222 434 225 436 227 H448 C444 218 450 210 444 198 C440 188 448 178 442 164 C440 156 442 148 441 145 Z" />
        <path className="caramel" d="M470 143 C480 152 472 166 478 180 C484 194 470 204 478 216 C480 222 476 225 474 227 H462 C466 218 460 210 466 198 C470 188 462 178 468 164 C470 156 468 148 469 145 Z" />
        <path className="caramel" d="M438 148 C436 128 446 120 455 122 C464 120 474 128 472 148 C468 138 462 132 456 130 Q455 134 454 130 C448 132 442 138 438 148 Z" />
        <path className="ln thin" d="M427 196 C431 204 425 212 428 222 M483 196 C479 204 485 212 482 222" />
        <path className="ln thin" d="M444 144 Q448 142 452 144 M458 144 Q462 142 466 144" />
        <ellipse className="ink" cx="448" cy="153" rx="2.8" ry="3.4" />
        <ellipse className="ink" cx="462" cy="153" rx="2.8" ry="3.4" />
        <circle className="paper-fill" cx="449" cy="151.8" r="1" />
        <circle className="paper-fill" cx="463" cy="151.8" r="1" />
        <ellipse className="cheek" cx="445" cy="160" rx="3" ry="1.8" />
        <ellipse className="cheek" cx="465" cy="160" rx="3" ry="1.8" />
        <path className="lips" d="M452 164.5 Q455 163 458 164.5 Q455 167.5 452 164.5 Z" />
        {/* redraw the photo edge the portrait sits on */}
        <path className="ln" d="M404 228 H506" />
        <path className="ln hatch" d="M522 204 L528 194 M522 218 L528 208 M522 232 L528 222" />
      </Item>

      {/* ---------- wall: shelf ---------- */}
      <g className="sketch">
        <path className="ln thick" d="M600 256 H905" />
        <path className="ln" d="M636 258 V284 L664 258 M869 258 V284 L841 258" />
        <path className="ln hatch" d="M680 264 L688 258 M692 264 L700 258 M704 264 L712 258 M808 264 L816 258 M820 264 L828 258" />

        {/* plant (decoration) */}
        <path className="pp" d="M832 214 C820 180 796 176 784 170 C806 166 828 184 832 214 Z" />
        <path className="pp" d="M836 214 C842 176 864 162 882 160 C870 176 852 190 836 214 Z" />
        <path className="pp" d="M834 214 C830 186 836 160 846 146 C850 168 844 192 834 214 Z" />
        <path className="ln hatch" d="M812 186 L818 180 M822 194 L828 188 M852 190 L858 184 M862 180 L868 174" />
        <path className="pp" d="M800 256 L792 214 H876 L868 256 Z" />
        <path className="ln" d="M796 228 H872" />
        <path className="ln hatch" d="M852 250 L860 236 M860 252 L866 240" />
      </g>

      {/* ---------- shelf: cookie jar and cookie → cookies ---------- */}
      <Item {...props("cookies", [714, 158])}>
        <path className="pp" d="M650 166 Q640 174 640 188 V242 Q640 256 654 256 H708 Q722 256 722 242 V188 Q722 174 712 166 Z" />
        <Smudge>
          <rect className="soft" x="646" y="150" width="70" height="16" rx="5" />
        </Smudge>
        <path className="ln" d="M672 150 V144 Q681 136 690 144 V150" />
        {[[661, 195], [697, 199], [662, 232], [697, 232]].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle className="caramel" cx={x} cy={y} r="15" />
            <circle className="ink" cx={x - 5} cy={y - 4} r="2.5" />
            <circle className="ink" cx={x + 6} cy={y - 1} r="2" />
            <circle className="ink" cx={x - 1} cy={y + 7} r="2.5" />
          </g>
        ))}
        <path className="ln thin" d="M646 177 V235" />
        <ellipse className="pp" cx="752" cy="251" rx="30" ry="5" />
        <Smudge>
          <circle className="caramel" cx="752" cy="229" r="23" />
        </Smudge>
        <path className="ink" d="M740 216 L746 218 L743 224 L738 222 Z M759 216 L765 220 L762 225 L756 222 Z M749 233 L755 232 L757 239 L750 241 Z" />
        <circle className="ink" cx="738" cy="234" r="2" />
        <circle className="ink" cx="765" cy="234" r="2.5" />
      </Item>

      {/* ---------- desk ---------- */}
      <g className="sketch">
        <rect className="pp" x="110" y="464" width="22" height="168" rx="3" />
        <rect className="pp" x="868" y="464" width="22" height="168" rx="3" />
        <path className="ln hatch" d="M114 486 L128 472 M114 500 L128 486 M872 486 L886 472 M872 500 L886 486" />
        <rect className="pp" x="600" y="464" width="250" height="92" rx="4" />
        <path className="ln" d="M600 510 H850" />
        <path className="ln thick" d="M712 487 H738 M712 533 H738" />
        <path className="ln hatch" d="M606 476 L616 468 M606 490 L622 476 M606 504 L628 486 M808 504 L844 476 M826 504 L844 490" />
        <rect className="pp" x="80" y="440" width="840" height="24" rx="5" />
        <path className="ln" d="M46 632 H994" />
        <path className="ln hatch" d="M60 640 L68 632 M76 640 L84 632 M960 640 L968 632 M976 640 L984 632" />
      </g>

      {/* ---------- desk: yarn basket → crochet ---------- */}
      <Item {...props("crochet", [296, 352])}>
        <path className="ln thick" d="M232 384 L286 318" />
        <circle className="ink" cx="287" cy="317" r="4" />
        <Smudge>
          <circle className="soft" cx="190" cy="372" r="28" />
        </Smudge>
        <path className="ln thin" d="M168 360 Q190 382 214 362 M164 376 Q190 398 216 380 M176 348 Q204 358 210 392" />
        <Smudge>
          <circle className="caramel" cx="250" cy="364" r="32" />
        </Smudge>
        <path className="ln thin" d="M222 352 Q250 374 280 354 M220 370 Q250 392 282 372 M236 336 Q264 350 270 392" />
        <path className="pp" d="M150 380 H300 L288 437 Q287 440 283 440 H167 Q163 440 162 437 Z" />
        <path className="ln thin" d="M154 398 H296 M157 413 H293 M160 428 H290" />
        <path className="ln thin" d="M180 380 V440 M210 380 V440 M240 380 V440 M270 380 V440" />
        <path className="ln" d="M298 392 C322 400 312 430 344 438" />
      </Item>

      {/* ---------- desk: laptop → projects ---------- */}
      <Item {...props("projects", [598, 298])}>
        <rect className="pp" x="395" y="290" width="210" height="140" rx="10" />
        <rect className="ink" x="410" y="304" width="180" height="112" rx="4" />
        <rect className="code" x="424" y="320" width="54" height="7" rx="3.5" />
        <rect className="code dim" x="438" y="336" width="88" height="7" rx="3.5" />
        <rect className="code dim" x="438" y="352" width="64" height="7" rx="3.5" />
        <rect className="code accent" x="452" y="368" width="96" height="7" rx="3.5" />
        <rect className="code dim" x="438" y="384" width="40" height="7" rx="3.5" />
        <rect className="code cursor" x="424" y="398" width="12" height="9" rx="1" />
        <path className="pp" d="M372 428 H628 L644 440 H356 Z" />
        <path className="ln thin" d="M480 434 H520" />
        <path className="ln hatch" d="M610 300 L616 292 M610 316 L618 306 M610 332 L618 322" />
      </Item>

      {/* ---------- desk: latte → coffee ---------- */}
      <Item {...props("coffee", [740, 368])}>
        <path className="ln thin steam s1" d="M676 366 C668 354 684 346 676 334" />
        <path className="ln thin steam s2" d="M690 362 C682 348 698 340 690 324" />
        <path className="ln thin steam s3" d="M704 366 C696 354 712 346 704 334" />
        <ellipse className="pp" cx="690" cy="436" rx="52" ry="6" />
        <path className="ln" d="M722 390 C750 386 750 422 718 420" />
        <path className="pp" d="M654 378 H726 L718 424 Q716 433 706 433 H674 Q664 433 662 424 Z" />
        <Smudge>
          <ellipse className="caramel" cx="690" cy="379" rx="36" ry="6" />
        </Smudge>
        <path className="paper-fill" d="M690 384 C682 378 684 374 690 377 C696 374 698 378 690 384 Z" />
        <path className="ln thin" d="M666 400 H714" />
        <path className="ln hatch" d="M708 406 L702 416 M714 406 L706 422 M716 416 L710 428" />
      </Item>

      {/* ---------- desk: letters → contact ---------- */}
      <Item {...props("contact", [856, 360])}>
        <g transform="rotate(-8 806 390)">
          <rect className="pp" x="768" y="362" width="78" height="54" rx="3" />
          <path className="ln" d="M768 364 L807 392 L846 364" />
        </g>
        <g transform="rotate(7 820 396)">
          <rect className="pp" x="782" y="372" width="76" height="50" rx="3" />
          <path className="ln" d="M782 374 L820 400 L858 374" />
          <Smudge>
            <path className="soft" d="M820 410 C810 402 812 394 820 399 C828 394 830 402 820 410 Z" />
          </Smudge>
        </g>
        <path className="pp" d="M760 408 H866 V440 H760 Z" />
        <path className="ln thin" d="M774 424 H852" />
        <path className="ln hatch" d="M846 436 L856 426 M856 436 L864 428" />
      </Item>

      {/* ---------- floor: paddle + ball → pickleball ---------- */}
      <Item {...props("pickleball", [944, 446])}>
        <circle className="pp" cx="850" cy="616" r="15" />
        <circle className="ink" cx="843" cy="610" r="2.6" />
        <circle className="ink" cx="856" cy="608" r="2.6" />
        <circle className="ink" cx="852" cy="621" r="2.6" />
        <circle className="ink" cx="840" cy="622" r="2" />
        <circle className="ink" cx="861" cy="619" r="2" />
        <g transform="rotate(-12 950 632)">
          <rect className="pp" x="938" y="556" width="24" height="76" rx="6" />
          <path className="ln thin" d="M938 572 L962 564 M938 588 L962 580 M938 604 L962 596 M938 620 L962 612" />
          <rect className="pp" x="910" y="430" width="80" height="132" rx="30" />
          {[
            [930, 460], [956, 452], [972, 478], [940, 492], [924, 520],
            [962, 510], [948, 540], [976, 534], [932, 470], [966, 462],
          ].map(([x, y], i) => (
            <circle key={i} className={i % 3 ? "ink" : "caramel-dot"} cx={x} cy={y} r={i % 2 ? 2.2 : 3} />
          ))}
          <path className="ln hatch" d="M980 520 L988 510 M978 536 L988 524 M972 550 L984 538" />
        </g>
      </Item>
    </svg>
  );
}
