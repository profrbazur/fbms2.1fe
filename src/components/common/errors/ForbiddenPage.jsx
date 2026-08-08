import StatusErrorPage from './StatusErrorPage.jsx';

function ForbiddenPage() {
  return (
    <StatusErrorPage
      code={403}
      icon="block"
      title="Access Denied"
      description="Your account does not have permission to view this page."
    />
  );
}

export default ForbiddenPage;
