import { SidebarProvider } from '../contexts/SidebarContext.jsx';
import Sidebar from '../components/layout/Sidebar.jsx';
import MainContent from './MainContent.jsx';

/**
 * The reusable application shell: Sidebar + TopBar + routed content +
 * Footer. Every future page is rendered through this exactly once.
 */
function AppLayout() {
  return (
    <SidebarProvider>
      <div className="min-h-screen bg-background">
        <Sidebar />
        <MainContent />
      </div>
    </SidebarProvider>
  );
}

export default AppLayout;
