function PageTitle({ title, description }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold text-primary">{title}</h1>
      {description && (
        <p className="mt-1 text-sm text-on-surface-variant">{description}</p>
      )}
    </div>
  );
}

export default PageTitle;
