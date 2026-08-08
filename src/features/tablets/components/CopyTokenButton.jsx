import { useState } from 'react';
import Icon from '../../../components/ui/Icon.jsx';
import { cn } from '../../../utils/cn.js';

/**
 * Copies an activation token to the clipboard and shows brief inline
 * feedback. Used both on the Tablets table row and inside
 * RegenerateTokenDialog's result step.
 */
function CopyTokenButton({ token, label }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={label || `Copy activation token ${token}`}
      className={cn(
        'inline-flex items-center gap-1 rounded-md p-1.5 text-on-surface-variant hover:bg-surface-container-high',
        copied && 'text-tertiary-container',
      )}
    >
      <Icon name={copied ? 'check' : 'content_copy'} className="text-[18px]" />
      {copied && <span className="text-xs font-semibold">Copied</span>}
    </button>
  );
}

export default CopyTokenButton;
