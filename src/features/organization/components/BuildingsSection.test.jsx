import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BuildingsSection from './BuildingsSection.jsx';

vi.mock('../api/buildingsApi.js', () => ({
  fetchBuildings: vi.fn(),
  fetchBuilding: vi.fn(),
  createBuilding: vi.fn(),
  updateBuilding: vi.fn(),
}));

import {
  fetchBuildings,
  createBuilding,
  updateBuilding,
} from '../api/buildingsApi.js';

const BUILDINGS = [
  { _id: 'b1', name: 'Taft Campus', code: 'TAFT', description: 'Main campus', isActive: true },
  { _id: 'b2', name: 'Design + Arts Campus', code: 'DAC', description: '', isActive: true },
];

beforeEach(() => {
  vi.clearAllMocks();
  fetchBuildings.mockResolvedValue({ data: { data: { buildings: BUILDINGS } } });
});

describe('BuildingsSection', () => {
  it('renders building rows with name, code, and status', async () => {
    render(<BuildingsSection canManage={false} />);

    expect(await screen.findByText('Taft Campus')).toBeInTheDocument();
    expect(screen.getByText('TAFT')).toBeInTheDocument();
    expect(screen.getAllByText('Active')).toHaveLength(2);
  });

  it('shows an empty state with no results', async () => {
    fetchBuildings.mockResolvedValue({ data: { data: { buildings: [] } } });

    render(<BuildingsSection canManage />);

    expect(await screen.findByText(/no buildings have been created yet/i)).toBeInTheDocument();
  });

  it('shows validation feedback when creating with missing fields', async () => {
    const user = userEvent.setup();
    render(<BuildingsSection canManage />);

    await user.click(await screen.findByRole('button', { name: /add building/i }));
    await user.click(screen.getByRole('button', { name: /save building/i }));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/code is required/i)).toBeInTheDocument();
    expect(createBuilding).not.toHaveBeenCalled();
  });

  it('shows a server-side duplicate-code error', async () => {
    const user = userEvent.setup();
    render(<BuildingsSection canManage />);

    await user.click(await screen.findByRole('button', { name: /add building/i }));
    await user.type(screen.getByLabelText(/^building name$/i), 'Taft Duplicate');
    await user.type(screen.getByLabelText(/^building code$/i), 'TAFT2');

    createBuilding.mockRejectedValueOnce({
      response: { data: { message: 'A building with that code already exists.' } },
    });

    await user.click(screen.getByRole('button', { name: /save building/i }));

    expect(
      await screen.findByText(/a building with that code already exists/i),
    ).toBeInTheDocument();
  });

  it('requires confirmation before deactivating a building', async () => {
    const user = userEvent.setup();
    render(<BuildingsSection canManage />);

    await screen.findByText('Taft Campus');
    await user.click(screen.getByRole('button', { name: /deactivate taft campus/i }));

    expect(await screen.findByText(/deactivate building\?/i)).toBeInTheDocument();
    expect(updateBuilding).not.toHaveBeenCalled();

    updateBuilding.mockResolvedValueOnce({
      data: { data: { building: { ...BUILDINGS[0], isActive: false } } },
    });

    await user.click(screen.getByRole('button', { name: /^deactivate$/i }));

    expect(updateBuilding).toHaveBeenCalledWith('b1', { isActive: false });
  });

  it('does not render management controls for a read-only role', async () => {
    render(<BuildingsSection canManage={false} />);

    await screen.findByText('Taft Campus');
    expect(screen.queryByRole('button', { name: /add building/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit taft campus/i })).not.toBeInTheDocument();
  });
});
