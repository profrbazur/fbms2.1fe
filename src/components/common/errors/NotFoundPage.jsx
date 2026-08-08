import StatusErrorPage from './StatusErrorPage.jsx';

function NotFoundPage() {
  return (
    <StatusErrorPage
      code={404}
      icon="search_off"
      title="Page Not Found"
      description="The page you're looking for doesn't exist or may have been moved."
    />
  );
}

export default NotFoundPage;
