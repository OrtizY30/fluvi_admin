"use client";

import { useRef, useState, type MouseEvent } from "react";

export interface DailyPoint {
  date: string;
  ingresos: number;
  egresos: number;
  mermas: number;
}

// Paleta validada para daltonismo (tokens chart-income / chart-expense en globals.css). No cambiar.
const INCOME = "var(--color-chart-income)";
const EXPENSE = "var(--color-chart-expense)";

const WIDTH = 800;
const HEIGHT = 280;
const PAD = { top: 16, right: 84, bottom: 32, left: 88 };

/**
 * Gráfico "Desempeño diario": Ingresos (línea sólida + área 8%) vs Egresos (gastos + mermas, línea punteada).
 * SVG propio, sin librerías. Tooltip con crosshair al pasar el mouse.
 */
export default function DailyPerformanceChart({
  data,
  format,
  formatDay,
}: {
  data: DailyPoint[];
  format: (v: number) => string;
  formatDay: (date: string) => string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-ink-secondary">
        No hay datos para graficar en este período.
      </div>
    );
  }

  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const baseY = PAD.top + innerH;

  const expenseOf = (d: DailyPoint) => d.egresos + d.mermas;
  const maxVal = Math.max(...data.map((d) => Math.max(d.ingresos, expenseOf(d))), 1000);

  const xAt = (i: number) => PAD.left + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const yAt = (v: number) => baseY - (v / maxVal) * innerH;

  const incomePath = data.map((d, i) => `${i === 0 ? "M" : "L"}${xAt(i)},${yAt(d.ingresos)}`).join(" ");
  const expensePath = data.map((d, i) => `${i === 0 ? "M" : "L"}${xAt(i)},${yAt(expenseOf(d))}`).join(" ");
  const incomeArea = `${incomePath} L${xAt(data.length - 1)},${baseY} L${xAt(0)},${baseY} Z`;

  const last = data.length - 1;
  let incLabelY = yAt(data[last].ingresos);
  let expLabelY = yAt(expenseOf(data[last]));
  // Evita que las etiquetas directas se encimen
  if (Math.abs(incLabelY - expLabelY) < 14) {
    if (incLabelY <= expLabelY) {
      incLabelY -= 7;
      expLabelY += 7;
    } else {
      incLabelY += 7;
      expLabelY -= 7;
    }
  }

  const step = data.length > 10 ? Math.ceil(data.length / 6) : 1;

  const handleMove = (e: MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * WIDTH;
    if (data.length === 1) return setHover(0);
    const idx = Math.round(((x - PAD.left) / innerW) * (data.length - 1));
    setHover(Math.min(Math.max(idx, 0), last));
  };

  const hovered = hover !== null ? data[hover] : null;
  const hoverLeftPct = hover !== null ? (xAt(hover) / WIDTH) * 100 : 0;

  return (
    <div className="w-full overflow-x-auto custom-scroll">
      <div className="relative min-w-[640px]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          onMouseMove={handleMove}
          onMouseLeave={() => setHover(null)}
          role="img"
          aria-label="Gráfico de ingresos y egresos diarios"
        >
          {/* Grilla y eje Y */}
          {[0, 0.25, 0.5, 0.75, 1].map((r) => {
            const y = baseY - r * innerH;
            return (
              <g key={r}>
                <line x1={PAD.left} x2={PAD.left + innerW} y1={y} y2={y} stroke="var(--color-line)" strokeWidth={1} />
                <text x={PAD.left - 8} y={y + 4} textAnchor="end" fontSize={11} fill="var(--color-ink-secondary)">
                  {format(r * maxVal)}
                </text>
              </g>
            );
          })}

          {/* Eje X */}
          {data.map((d, i) =>
            i % step === 0 || i === last ? (
              <text
                key={d.date + i}
                x={xAt(i)}
                y={baseY + 20}
                textAnchor="middle"
                fontSize={11}
                fill="var(--color-ink-secondary)"
              >
                {formatDay(d.date)}
              </text>
            ) : null,
          )}

          {/* Series */}
          <path d={incomeArea} fill={INCOME} fillOpacity={0.08} />
          <path d={incomePath} fill="none" stroke={INCOME} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <path
            d={expensePath}
            fill="none"
            stroke={EXPENSE}
            strokeWidth={2}
            strokeDasharray="6 4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Etiquetas directas al final de cada línea */}
          <circle cx={xAt(last)} cy={yAt(data[last].ingresos)} r={3.5} fill={INCOME} />
          <circle cx={xAt(last)} cy={yAt(expenseOf(data[last]))} r={3.5} fill={EXPENSE} />
          <text x={xAt(last) + 8} y={incLabelY + 4} fontSize={11} fontWeight={700} fill={INCOME}>
            Ingresos
          </text>
          <text x={xAt(last) + 8} y={expLabelY + 4} fontSize={11} fontWeight={700} fill={EXPENSE}>
            Egresos
          </text>

          {/* Crosshair */}
          {hover !== null && hovered && (
            <g pointerEvents="none">
              <line
                x1={xAt(hover)}
                x2={xAt(hover)}
                y1={PAD.top}
                y2={baseY}
                stroke="var(--color-ink-secondary)"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
              <circle cx={xAt(hover)} cy={yAt(hovered.ingresos)} r={4.5} fill={INCOME} stroke="#fff" strokeWidth={2} />
              <circle cx={xAt(hover)} cy={yAt(expenseOf(hovered))} r={4.5} fill={EXPENSE} stroke="#fff" strokeWidth={2} />
            </g>
          )}
        </svg>

        {hovered && (
          <div
            className="pointer-events-none absolute top-2 z-10 rounded-sm bg-ink px-3 py-2 text-xs text-white shadow-overlay"
            style={{
              left: `${hoverLeftPct}%`,
              transform: hoverLeftPct > 60 ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
            }}
          >
            <p className="mb-1 font-bold">{formatDay(hovered.date)}</p>
            <p className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="inline-block h-0.5 w-3 rounded-full bg-chart-income" />
              Ingresos: <span className="font-bold">{format(hovered.ingresos)}</span>
            </p>
            <p className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="inline-block h-0 w-3 border-t-2 border-dashed border-chart-expense" />
              Egresos: <span className="font-bold">{format(expenseOf(hovered))}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
