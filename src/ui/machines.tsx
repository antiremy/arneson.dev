import type { ReactNode } from "react";
import { gpus } from "../data/homelab";

// Front elevations of the homelab. All three share one height and scale, and
// stand on a floor line that runs off both edges of the page (Layout clips it).
const HEIGHT = 392;

export function Drawing(props: {
  width: number;
  label: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={`0 0 ${props.width} ${HEIGHT}`}
      role="img"
      aria-label={props.label}
      fill="none"
      strokeWidth="1.5"
      className="stroke-ink block w-full overflow-visible"
    >
      <path d="M-3000 391H4000" />
      {props.children}
    </svg>
  );
}

export function NetworkDrawing() {
  return (
    <Drawing
      width={376}
      label="Two in-wall access points cabled down to a 24-port switch, with a gateway and a small N100 box on top of it"
    >
      <path
        d="M150 159V353M276 159V353"
        strokeWidth="3"
        className="stroke-mark"
      />
      {[113, 239].map((x) => (
        <g key={x}>
          <rect
            x={x}
            y="40"
            width="74"
            height="119"
            rx="7"
            className="fill-ground"
          />
          <circle cx={x + 37} cy="84" r="13" />
        </g>
      ))}
      <rect
        x="20"
        y="315"
        width="102"
        height="38"
        rx="4"
        className="fill-ground"
      />
      <path d="M32 334h12M50 334h12" strokeWidth="7" />
      <circle cx="106" cy="334" r="4" />
      <rect
        x="195"
        y="327"
        width="181"
        height="26"
        rx="4"
        className="fill-ground"
      />
      <path d="M212 340h84" strokeWidth="9" strokeDasharray="12 6" />
      <path d="M330 340h32" strokeWidth="9" strokeDasharray="13 6" />
      <rect
        x="0.75"
        y="353"
        width="374.5"
        height="37"
        rx="3"
        className="fill-ground"
      />
      <rect x="14" y="362" width="24" height="19" rx="2" />
      <path d="M72 365h210M72 378h210" strokeWidth="8" strokeDasharray="12 6" />
      <path d="M322 371.5h36" strokeWidth="10" strokeDasharray="15 6" />
    </Drawing>
  );
}

const CARD_SIZES = {
  large: { width: 48, height: 136, fins: 3 },
  medium: { width: 44, height: 124, fins: 3 },
  small: { width: 36, height: 106, fins: 2 },
};
const SHELF = { center: 183, width: 306, y: 218 };

function layOutCards() {
  const sizes = gpus.map(({ size }) => CARD_SIZES[size]);
  const total = sizes.reduce((sum, { width }) => sum + width, 0);
  const gap = Math.min(
    20,
    (SHELF.width - total) / Math.max(1, gpus.length - 1),
  );
  let x = SHELF.center - (total + gap * (gpus.length - 1)) / 2;

  return sizes.map((size) => {
    const card = { ...size, x };
    x += size.width + gap;
    return card;
  });
}

const cards = layOutCards();

export function LocalAiDrawing() {
  return (
    <Drawing
      width={366}
      label={`An open frame holding ${gpus.length} graphics cards above an EPYC board with eight sticks of memory`}
    >
      <rect
        x="0.75"
        y="31"
        width="364.5"
        height="359"
        className="fill-ground"
      />
      <rect x="12" y="43" width="342" height="335" />
      <path d="M12 226h342M12 238h342" />
      {cards.map(({ x, width, height, fins }, i) => (
        <g key={i}>
          <rect
            x={x}
            y={SHELF.y - height}
            width={width}
            height={height}
            className="fill-mark stroke-mark"
          />
          {Array.from({ length: fins }, (_, fin) => (
            <path
              key={fin}
              d={`M${x + (width * (fin + 1)) / (fins + 1)} ${SHELF.y - height + 12}v${height - 24}`}
              className="stroke-ground"
            />
          ))}
          <path d={`M${x + 7} 222h${width - 14}`} strokeWidth="5" />
        </g>
      ))}
      <rect x="60" y="254" width="206" height="112" />
      <rect x="124" y="266" width="78" height="88" />
      <circle cx="163" cy="310" r="33" />
      <circle cx="163" cy="310" r="9" />
      <path d="M76 310h35M215 310h35" strokeWidth="84" strokeDasharray="5 5" />
      <rect x="284" y="296" width="58" height="70" />
      <path d="M294 310h38M294 320h38M294 330h38M294 340h38M294 350h38" />
    </Drawing>
  );
}

const CAGES = 3;
const BAYS_PER_CAGE = 4;
const CAGE_WIDTH = 92;

function DriveBay({ x }: { x: number }) {
  return (
    <g>
      <rect x={x} y="260" width="18" height="102" className="fill-tint" />
      <circle cx={x + 9} cy="248" r="2.5" className="fill-mark stroke-none" />
      <rect x={x + 5} y="267" width="8" height="13" />
    </g>
  );
}

export function StorageDrawing() {
  return (
    <Drawing
      width={366}
      label={`A wide rack server with ${CAGES * BAYS_PER_CAGE} upright drive bays, all full`}
    >
      <path d="M34 214L92 92H274L332 214" className="fill-ground" />
      <rect
        x="0.75"
        y="214"
        width="364.5"
        height="176"
        className="fill-ground"
      />
      {[19, 347].map((x) =>
        [234, 370].map((y) => <circle key={`${x} ${y}`} cx={x} cy={y} r="4" />),
      )}
      {Array.from({ length: CAGES }, (_, cage) => {
        const x = 36 + cage * CAGE_WIDTH;
        return (
          <g key={cage}>
            <rect x={x} y="236" width={CAGE_WIDTH} height="132" />
            {Array.from({ length: BAYS_PER_CAGE }, (_, bay) => (
              <DriveBay key={bay} x={x + 5.5 + bay * 21} />
            ))}
          </g>
        );
      })}
      <path d="M330 264v20M330 330v20" strokeWidth="6" strokeDasharray="8 4" />
      <path d="M330 296v22" strokeWidth="3" strokeDasharray="3 5" />
    </Drawing>
  );
}
