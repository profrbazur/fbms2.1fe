function SkeletonTable({ rows = 5, columns = 4 }) {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-outline-variant">
      <div className="h-10 bg-surface-container-low" />
      <div className="divide-y divide-outline-variant">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="flex gap-4 px-4 py-3">
            {Array.from({ length: columns }).map((__, colIndex) => (
              <div
                key={colIndex}
                className="h-3 flex-1 rounded bg-surface-container-high"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default SkeletonTable;
