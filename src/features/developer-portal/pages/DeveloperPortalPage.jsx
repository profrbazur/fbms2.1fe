import PageTitle from '../../../components/common/PageTitle.jsx';
import { useAuth } from '../../../hooks/useAuth.js';
import ReloadCanonicalDatasetCard from '../components/ReloadCanonicalDatasetCard.jsx';
import ApiExplorerCard from '../components/ApiExplorerCard.jsx';
import {
  IntroductionSection,
  OverviewSection,
  SystemArchitectureSection,
} from '../content/IntroductionSections.jsx';
import {
  AuthenticationSection,
  DeviceActivationFlowSection,
  TabletAuthenticationSection,
} from '../content/AuthSections.jsx';
import {
  HeartbeatSection,
  ConfigurationRetrievalSection,
  SurveyRetrievalSection,
  DynamicQuestionRenderingSection,
} from '../content/OperationsSections.jsx';
import {
  FeedbackSubmissionSection,
  SynchronizationFlowSection,
  CommonErrorResponsesSection,
} from '../content/FeedbackSections.jsx';
import {
  ApiEndpointsSection,
  SampleRequestSection,
  SampleResponseSection,
} from '../content/ApiReferenceSections.jsx';
import {
  CompleteMobileWorkflowSection,
  DevelopmentChecklistSection,
} from '../content/WorkflowSections.jsx';
import {
  TroubleshootingSection,
  BestPracticesSection,
  FaqSection,
  ReferenceLinksSection,
} from '../content/SupportSections.jsx';

const TABLE_OF_CONTENTS = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'overview', label: 'Overview of FBMS' },
  { id: 'system-architecture', label: 'System Architecture' },
  { id: 'authentication', label: 'Authentication' },
  { id: 'device-activation-flow', label: 'Device Activation Flow' },
  { id: 'tablet-authentication', label: 'Tablet Authentication' },
  { id: 'heartbeat', label: 'Heartbeat' },
  { id: 'configuration-retrieval', label: 'Configuration Retrieval' },
  { id: 'survey-retrieval', label: 'Survey Retrieval' },
  { id: 'dynamic-question-rendering', label: 'Dynamic Question Rendering' },
  { id: 'feedback-submission', label: 'Feedback Submission' },
  { id: 'synchronization-flow', label: 'Synchronization Flow' },
  { id: 'common-error-responses', label: 'Common Error Responses' },
  { id: 'api-endpoints', label: 'API Endpoints' },
  { id: 'sample-request', label: 'Sample Request' },
  { id: 'sample-response', label: 'Sample Response' },
  { id: 'complete-mobile-workflow', label: 'Complete Mobile Workflow' },
  { id: 'development-checklist', label: 'Development Checklist' },
  { id: 'troubleshooting', label: 'Troubleshooting' },
  { id: 'best-practices', label: 'Best Practices' },
  { id: 'faq', label: 'Frequently Asked Questions' },
  { id: 'reference-links', label: 'Reference Links' },
];

/**
 * P9.2 — Developer Portal. Two independent halves on one page:
 *
 * 1. Reload Canonical Dataset (super_admin only — rendered conditionally
 *    here; the backend's own authorizeRoles('super_admin') on
 *    POST /api/v1/developer-portal/reload-canonical-dataset remains the
 *    authoritative enforcement point regardless, matching this project's
 *    established client-side-hide/server-side-enforce pattern).
 * 2. The documentation itself — read-only for every authenticated role,
 *    so any Mobile Development student with an Admin Web login (any of
 *    the 9 seeded accounts) can read it, not only Super Admin.
 */
function DeveloperPortalPage() {
  const { user } = useAuth();
  const canReload = user?.role === 'super_admin';

  return (
    <div>
      <PageTitle
        title="Developer Portal"
        description="Everything a Mobile Development student needs to build an Android app against FBMS — no instructor assistance required."
      />

      {canReload && <ReloadCanonicalDatasetCard />}

      <ApiExplorerCard />

      <nav aria-label="On this page" className="mb-8 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <p className="mb-2 text-sm font-semibold text-on-surface">On this page</p>
        <ol className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {TABLE_OF_CONTENTS.map((entry) => (
            <li key={entry.id}>
              <a href={`#${entry.id}`} className="text-primary underline-offset-2 hover:underline">
                {entry.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-6">
        <IntroductionSection />
        <OverviewSection />
        <SystemArchitectureSection />
        <AuthenticationSection />
        <DeviceActivationFlowSection />
        <TabletAuthenticationSection />
        <HeartbeatSection />
        <ConfigurationRetrievalSection />
        <SurveyRetrievalSection />
        <DynamicQuestionRenderingSection />
        <FeedbackSubmissionSection />
        <SynchronizationFlowSection />
        <CommonErrorResponsesSection />
        <ApiEndpointsSection />
        <SampleRequestSection />
        <SampleResponseSection />
        <CompleteMobileWorkflowSection />
        <DevelopmentChecklistSection />
        <TroubleshootingSection />
        <BestPracticesSection />
        <FaqSection />
        <ReferenceLinksSection />
      </div>
    </div>
  );
}

export default DeveloperPortalPage;
