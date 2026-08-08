function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-outline-variant bg-surface-container-lowest p-6">
      <div className="mb-4 h-3 w-1/2 rounded bg-surface-container-high" />
      <div className="h-8 w-1/3 rounded bg-surface-container-high" />
    </div>
  );
}

export default SkeletonCard;
