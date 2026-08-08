import { Outlet } from 'react-router-dom';
import { useSidebar } from '../hooks/useSidebar.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { sidebarWidth } from '../config/theme.js';
import TopBar from '../components/layout/TopBar.jsx';
import Footer from '../components/layout/Footer.jsx';
import ContentContainer from './ContentContainer.jsx';

/**
 * Everything to the right of the Sidebar: TopBar, scrollable routed
 * content, and Footer. Margin-left tracks the Sidebar's current width.
 */
function MainContent() {
  const { collapsed } = useSidebar();
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  const marginLeft = isDesktop
    ? collapsed
      ? sidebarWidth.collapsed
      : sidebarWidth.expanded
    : 0;

  return (
    <div
      style={{ marginLeft }}
      className="flex min-h-screen flex-col transition-[margin-left] duration-200"
    >
      <TopBar />
      <main className="flex-1">
        <ContentContainer>
          <Outlet />
        </ContentContainer>
      </main>
      <Footer />
    </div>
  );
}

export default MainContent;
