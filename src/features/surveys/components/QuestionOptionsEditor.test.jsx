import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuestionOptionsEditor from './QuestionOptionsEditor.jsx';

describe('QuestionOptionsEditor', () => {
  it('renders one input per option', () => {
    render(<QuestionOptionsEditor options={['A', 'B', 'C']} onChange={vi.fn()} />);

    expect(screen.getByLabelText('Option 1')).toHaveValue('A');
    expect(screen.getByLabelText('Option 2')).toHaveValue('B');
    expect(screen.getByLabelText('Option 3')).toHaveValue('C');
  });

  it('adds a new empty option', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<QuestionOptionsEditor options={['A', 'B']} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: /add option/i }));

    expect(onChange).toHaveBeenCalledWith(['A', 'B', '']);
  });

  it('removes an option', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<QuestionOptionsEditor options={['A', 'B', 'C']} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: /remove option 2/i }));

    expect(onChange).toHaveBeenCalledWith(['A', 'C']);
  });

  it('disables removal below the minimum option count', () => {
    render(<QuestionOptionsEditor options={['A', 'B']} onChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: /remove option 1/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /remove option 2/i })).toBeDisabled();
  });

  it('reorders an option upward', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<QuestionOptionsEditor options={['A', 'B', 'C']} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: /move option 2 up/i }));

    expect(onChange).toHaveBeenCalledWith(['B', 'A', 'C']);
  });

  it('reorders an option downward', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<QuestionOptionsEditor options={['A', 'B', 'C']} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: /move option 2 down/i }));

    expect(onChange).toHaveBeenCalledWith(['A', 'C', 'B']);
  });

  it('disables moving the first option up and the last option down', () => {
    render(<QuestionOptionsEditor options={['A', 'B', 'C']} onChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: /move option 1 up/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /move option 3 down/i })).toBeDisabled();
  });

  it('shows a warning when below the minimum option count', () => {
    render(<QuestionOptionsEditor options={['A']} onChange={vi.fn()} />);

    expect(screen.getByText(/at least 2 options are required/i)).toBeInTheDocument();
  });
});
