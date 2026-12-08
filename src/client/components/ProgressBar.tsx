type ProgressBarProps = {
  readonly packedCount: number;
  readonly totalItems: number;
  readonly filledCells: number;
  readonly totalCells: number;
};

export const ProgressBar = ({
  packedCount,
  totalItems,
  filledCells,
  totalCells,
}: ProgressBarProps) => {
  const pct = totalCells > 0 ? Math.round((filledCells / totalCells) * 100) : 0;

  return (
    <div
      className="flex flex-col gap-0.5 min-w-[104px] sm:min-w-[136px]"
      aria-label={`Packing progress: ${packedCount} of ${totalItems} cats packed, ${pct}% of crate filled`}
    >
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#FAF0DC] tabular-nums leading-none">
        <span>
          {packedCount}/{totalItems} cats
        </span>
        <span className="text-[#E8D7BC]">{pct}%</span>
      </div>
      <div className="h-2.5 w-full bg-[#221813] border-2 border-[#1A110C] p-0.5">
        <div
          className="h-full bg-[#F4B856] transition-transform duration-150 origin-left"
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </div>
    </div>
  );
};
