import StatusErrorPage from './StatusErrorPage.jsx';

function ServerErrorPage() {
  return (
    <StatusErrorPage
      code={500}
      icon="error"
      title="Something Went Wrong"
      description="An unexpected error occurred. Please try again or contact support if the problem continues."
    />
  );
}

export default ServerErrorPage;
