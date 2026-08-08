import StatusErrorPage from './StatusErrorPage.jsx';

function UnauthorizedPage() {
  return (
    <StatusErrorPage
      code={401}
      icon="lock"
      title="Sign In Required"
      description="You need to sign in to view this page."
    />
  );
}

export default UnauthorizedPage;
