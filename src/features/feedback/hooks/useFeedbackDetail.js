import { useCallback, useEffect, useState } from 'react';
import { fetchFeedbackDetail } from '../api/feedbackApi.js';

/**
 * Loads a single feedback session's full detail (session + answers) on
 * demand — used by FeedbackDetailsDrawer, which only needs this data
 * once a row's "View Details" action opens it. Follows the same
 * enabled-fetch/status-derived-isLoading pattern as
 * features/surveys/hooks/useSurveyQuestions.js: every setState call
 * happens inside a .then/.catch callback, never synchronously in the
 * effect body.
 */
export function useFeedbackDetail(id) {
  const [feedbackSession, setFeedbackSession] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [status, setStatus] = useState('idle');

  const load = useCallback(() => {
    if (!id) return Promise.resolve();

    return fetchFeedbackDetail(id)
      .then((response) => {
        setFeedbackSession(response.data.data.feedbackSession);
        setAnswers(response.data.data.answers);
        setStatus('loaded');
      })
      .catch(() => setStatus('error'));
  }, [id]);

  useEffect(() => {
    if (id) {
      load();
    }
  }, [id, load]);

  const isLoading = Boolean(id) && status !== 'loaded' && status !== 'error';

  return {
    feedbackSession: id ? feedbackSession : null,
    answers: id ? answers : [],
    isLoading,
    error: id && status === 'error' ? true : null,
  };
}
