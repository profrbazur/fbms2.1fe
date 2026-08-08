import Input from '../../../components/ui/Input.jsx';
import Button from '../../../components/ui/Button.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import { MIN_MULTIPLE_CHOICE_OPTIONS } from '../constants/index.js';

/**
 * Add / remove / reorder options for a `multiple_choice` question.
 * Reordering swaps array positions rather than using drag-and-drop, so
 * it stays fully keyboard-operable with no extra dependency.
 */
function QuestionOptionsEditor({ options, onChange, disabled }) {
  function updateOption(index, value) {
    const next = [...options];
    next[index] = value;
    onChange(next);
  }

  function addOption() {
    onChange([...options, '']);
  }

  function removeOption(index) {
    onChange(options.filter((_, i) => i !== index));
  }

  function moveOption(index, direction) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= options.length) return;

    const next = [...options];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    onChange(next);
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
        Options
      </label>
      <div className="space-y-2">
        {options.map((option, index) => (
          // Options are positional and freely reordered with no stable
          // id of their own, so the array index is the correct key here.
          <div key={index} className="flex items-center gap-2">
            <Input
              aria-label={`Option ${index + 1}`}
              value={option}
              onChange={(e) => updateOption(index, e.target.value)}
              disabled={disabled}
              placeholder={`Option ${index + 1}`}
            />
            <button
              type="button"
              onClick={() => moveOption(index, -1)}
              disabled={disabled || index === 0}
              aria-label={`Move option ${index + 1} up`}
              className="rounded p-1 text-on-surface-variant hover:bg-surface-container-high disabled:opacity-30"
            >
              <Icon name="arrow_upward" className="text-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => moveOption(index, 1)}
              disabled={disabled || index === options.length - 1}
              aria-label={`Move option ${index + 1} down`}
              className="rounded p-1 text-on-surface-variant hover:bg-surface-container-high disabled:opacity-30"
            >
              <Icon name="arrow_downward" className="text-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => removeOption(index)}
              disabled={disabled || options.length <= MIN_MULTIPLE_CHOICE_OPTIONS}
              aria-label={`Remove option ${index + 1}`}
              className="rounded p-1 text-error hover:bg-error-container/30 disabled:opacity-30"
            >
              <Icon name="delete" className="text-[18px]" />
            </button>
          </div>
        ))}
      </div>
      <Button type="button" variant="outline" size="sm" onClick={addOption} disabled={disabled}>
        <Icon name="add" /> Add Option
      </Button>
      {options.length < MIN_MULTIPLE_CHOICE_OPTIONS && (
        <p className="text-xs text-error">At least {MIN_MULTIPLE_CHOICE_OPTIONS} options are required.</p>
      )}
    </div>
  );
}

export default QuestionOptionsEditor;
