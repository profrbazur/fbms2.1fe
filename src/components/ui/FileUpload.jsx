import { useRef } from 'react';
import Button from './Button.jsx';
import Icon from './Icon.jsx';
import { cn } from '../../utils/cn.js';

/**
 * Generic image-upload control (P8.0's first real file-upload consumer —
 * Settings' logo). Shared rather than feature-local: a preview thumbnail
 * (or a placeholder icon when none is set yet), a "Replace"/"Upload"
 * button, and a hint line for the caller's own accepted-types/size copy.
 * Selecting a file does not upload it itself — `onSelectFile` hands the
 * raw `File` back to the caller, which decides when/how to submit it
 * (Settings uploads immediately; a future consumer could defer to a
 * larger form submit instead).
 */
function FileUpload({
  previewUrl,
  previewAlt = 'Preview',
  accept = 'image/*',
  hint,
  isUploading = false,
  disabled = false,
  onSelectFile,
  className = '',
}) {
  const inputRef = useRef(null);

  function handleChange(event) {
    const file = event.target.files?.[0];
    // Reset the input so selecting the same filename twice in a row
    // still fires a change event.
    event.target.value = '';
    if (file) onSelectFile(file);
  }

  return (
    <div className={cn('flex items-center gap-4', className)}>
      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-outline-variant bg-surface-container-high">
        {previewUrl ? (
          <img src={previewUrl} alt={previewAlt} className="h-full w-full object-contain" />
        ) : (
          <Icon name="image" className="text-3xl text-outline-variant" />
        )}
      </div>
      <div className="space-y-2">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || isUploading}
        >
          {isUploading ? 'Uploading…' : previewUrl ? 'Replace Logo' : 'Upload Logo'}
        </Button>
        {hint && <p className="text-xs text-on-surface-variant">{hint}</p>}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={handleChange}
          disabled={disabled || isUploading}
          aria-label="Upload logo"
        />
      </div>
    </div>
  );
}

export default FileUpload;
