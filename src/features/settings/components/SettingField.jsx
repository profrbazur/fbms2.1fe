function SettingField({ label, htmlFor, error, description, className = '', children }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
        {label}
      </label>
      {children}
      {description && !error && <p className="mt-1 text-xs text-on-surface-variant">{description}</p>}
      {error && (
        <p className="mt-1 text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default SettingField;
