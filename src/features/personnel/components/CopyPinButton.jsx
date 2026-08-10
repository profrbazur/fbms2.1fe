import { useState } from 'react';
import Icon from '../../../components/ui/Icon.jsx';
import { cn } from '../../../utils/cn.js';

/**
 * V2.4 — copies a freshly-generated Staff PIN to the clipboard, mirroring
 * tablets/components/CopyTokenButton.jsx exactly (same interaction, same
 * 2-second "Copied" feedback). Used only inside RegeneratePinDialog's
 * result step — the PIN is never displayed anywhere else.
 */
function CopyPinButton({ pin, label }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(pin);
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
      aria-label={label || `Copy Staff PIN ${pin}`}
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

export default CopyPinButton;
