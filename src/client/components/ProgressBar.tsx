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
      className="flex flex-col gap-1 min-w-[140px]"
      aria-label={`Packing progress: ${packedCount} of ${totalItems} items, ${filledCells} of ${totalCells} spaces`}
    >
      <div className="flex items-center justify-between text-[11px] font-bold text-[#2D3548]">
        <span>
          Items {packedCount}/{totalItems}
        </span>
        <span>
          {filledCells}/{totalCells} cells
        </span>
      </div>
      <div className="h-3 w-full bg-[#E6D7BE] border-2 border-[#2D3548] p-0.5">
        <div
          className="h-full bg-[#A9CDBE] transition-all duration-150"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
