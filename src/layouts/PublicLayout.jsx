import { Outlet } from 'react-router-dom';
import Footer from '../components/layout/Footer.jsx';

/**
 * Layout for unauthenticated routes (Login, future password-reset
 * flows). No Sidebar/TopBar.
 */
function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex flex-1 items-center justify-center p-4">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default PublicLayout;
