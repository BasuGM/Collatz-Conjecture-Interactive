export function ChartFallback({ label = "Drawing the trajectory…" }: { label?: string }) {
  return (
    <div className="flex h-72 items-center justify-center rounded-md border border-line bg-black/30 text-sm text-zinc-400 sm:h-[440px] lg:h-[520px]">
      {label}
    </div>
  );
}
