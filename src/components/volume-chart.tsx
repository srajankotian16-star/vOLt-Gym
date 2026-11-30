import { formatNumber } from "@/lib/date";
import type { WeekVolume } from "@/lib/types";

export function VolumeChart({ data, height = 176 }: { data: WeekVolume[]; height?: number }) {
  const max = Math.max(...data.map((week) => week.volume), 1);
  const total = data.reduce((sum, week) => sum + week.volume, 0);

  return (
    <div>
      <div className="mb-5 flex items-baseline justify-between">
        <p className="text-[11px] uppercase tracking-[0.16em] text-smoke">Total load</p>
        <p className="font-display text-sm font-semibold text-white">
          {formatNumber(total)} <span className="text-[11px] font-normal text-smoke">kg</span>
        </p>
      </div>

      <div className="relative flex items-end gap-1.5 sm:gap-2.5" style={{ height }}>
        <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-white/[0.06]" />
        <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-white/[0.04]" />

        {data.map((week, index) => {
          const percent = week.volume === 0 ? 2 : Math.max(5, (week.volume / max) * 100);
          const isCurrent = index === data.length - 1;

          return (
            <div key={week.start} className="group relative flex h-full flex-1 items-end">
              <div
                className={`w-full rounded-t-md transition-all duration-300 ${
                  isCurrent
                    ? "bg-volt"
                    : "bg-white/[0.12] group-hover:bg-volt/50"
                }`}
                style={{ height: `${percent}%` }}
              />
              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-coal px-2 py-1 text-[10px] text-white shadow-xl group-hover:block">
                {formatNumber(week.volume)} kg · {week.sessions} session
                {week.sessions === 1 ? "" : "s"}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex gap-1.5 sm:gap-2.5">
        {data.map((week, index) => {
          const hideOnMobile =
            data.length > 8 && index % 2 === 1 && index !== data.length - 1;
          return (
            <span
              key={week.start}
              className={`flex-1 whitespace-nowrap text-center text-[9px] uppercase tracking-wide ${
                index === data.length - 1 ? "text-volt" : "text-white/25"
              } ${hideOnMobile ? "hidden sm:block" : ""}`}
            >
              {week.label === "This wk" ? "Now" : week.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
