import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext.jsx';

/**
 * Wraps a component with the real AuthProvider (so its actual session
 * logic runs) and a MemoryRouter. Tests mock the network layer
 * (features/auth/authApi.js), not AuthProvider itself, so this stays a
 * genuine integration of context + component.
 */
export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>,
  );
}
