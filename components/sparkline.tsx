import type { PricePoint } from "@/lib/types";

interface Props {
  data: PricePoint[];
  id: string;
  w?: number;
  h?: number;
  positive?: boolean;
  className?: string;
}

export function Sparkline({ data, id, w = 120, h = 40, positive = true, className }: Props) {
  if (data.length < 2) return null;
  const values = data.map((d) => d.p);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 3;

  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * (w - pad * 2) + pad;
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return [x, y] as const;
  });

  const line = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${(w - pad).toFixed(1)} ${h} L${pad} ${h} Z`;
  const color = positive ? "#2DE3A0" : "#F4697B";
  const gid = `sp-${id}`;
  const last = pts[pts.length - 1];

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.25" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={last[0]} cy={last[1]} r="2.4" fill={color} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
