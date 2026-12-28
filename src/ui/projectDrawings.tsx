import { Drawing } from "./machines";

const FRAMES = [0.75, 122.25, 243.75];
const FRAME_WIDTH = 121.5;

export function WardrobeDrawing() {
  return (
    <Drawing
      width={366}
      label="A wardrobe with three sections: hanging clothes, shelves with drawers, and a closed door"
    >
      {FRAMES.map((x) => (
        <rect
          key={x}
          x={x}
          y="24"
          width={FRAME_WIDTH}
          height="366"
          className="fill-ground"
        />
      ))}
      <path d="M0.75 376H365.25" />

      <path d="M12 58H111" strokeWidth="3" />
      {[22, 42, 62, 82].map((x, i) => (
        <g key={x}>
          <path d={`M${x + 8} 58v12`} />
          <path
            d={`M${x} 80L${x + 8} 70L${x + 16} 80V${[196, 176, 210, 184][i]}H${x}Z`}
            className={i % 2 ? "fill-tint" : "fill-mark stroke-mark"}
          />
        </g>
      ))}
      <path d="M0.75 300H122.25" />
      <rect x="16" y="340" width="40" height="36" className="fill-tint" />
      <rect x="64" y="350" width="44" height="26" className="fill-tint" />

      <path d="M122.25 88H243.75M122.25 152H243.75M122.25 216H243.75" />
      <rect x="136" y="70" width="60" height="9" className="fill-tint" />
      <rect x="136" y="79" width="66" height="9" className="fill-tint" />
      <path
        d="M140 152v-38M150 152v-44M160 152v-34M170 152v-42"
        strokeWidth="7"
        className="stroke-mark"
      />
      <rect x="138" y="186" width="42" height="30" className="fill-tint" />
      <rect x="188" y="194" width="42" height="22" className="fill-tint" />
      {[216, 256, 296, 336].map((y) => (
        <g key={y}>
          <rect
            x="130"
            y={y + 6}
            width="106"
            height="32"
            className="fill-tint"
          />
          <path d={`M173 ${y + 16}h20`} strokeWidth="4" />
        </g>
      ))}

      <rect x="249" y="30" width="111" height="340" />
      <path d="M260 186v44" strokeWidth="5" className="stroke-mark" />
    </Drawing>
  );
}

const PINS = [162, 182, 202, 222, 242];

export function MacMiniDrawing() {
  return (
    <Drawing
      width={366}
      label="A Mac mini on the floor, wired up to a large T2 chip above it"
    >
      <path d="M183 210V320" strokeWidth="3" className="stroke-mark" />
      {PINS.map((pin) => (
        <path
          key={pin}
          d={`M${pin - 19} 64v14M${pin - 19} 210v14M96 ${pin - 58}h14M256 ${pin - 58}h14`}
          strokeWidth="6"
        />
      ))}
      <rect
        x="110"
        y="78"
        width="146"
        height="132"
        rx="6"
        className="fill-mark stroke-mark"
      />
      <text
        x="183"
        y="163"
        textAnchor="middle"
        className="fill-ground stroke-none text-[52px] font-bold"
      >
        T2
      </text>
      <rect
        x="28"
        y="320"
        width="310"
        height="62"
        rx="12"
        className="fill-ground"
      />
      <path d="M58 382h250v8H58z" className="fill-ink" />
      <circle cx="60" cy="351" r="9" />
      <rect x="86" y="341" width="34" height="20" rx="2" />
      {[134, 154, 174, 194].map((x) => (
        <rect key={x} x={x} y="342" width="8" height="18" rx="4" />
      ))}
      <rect x="216" y="344" width="34" height="14" rx="2" />
      <path d="M264 346h20M264 356h20" strokeWidth="6" />
      <circle cx="308" cy="351" r="5" />
    </Drawing>
  );
}
