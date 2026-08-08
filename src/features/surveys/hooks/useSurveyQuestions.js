import { useCallback, useEffect, useState } from 'react';
import { fetchSurveyQuestions } from '../api/surveysApi.js';

/**
 * Fetches a survey's questions only while `surveyId` is present — a
 * brand-new, not-yet-created survey (create mode, before the first
 * "Create Survey" save) has no id yet and therefore no questions to
 * load. Follows the same enabled-fetch pattern as
 * personnel/hooks/useLinkableUsers.js: every setState call happens
 * inside a .then/.catch callback, never synchronously in the effect
 * body.
 */
export function useSurveyQuestions(surveyId) {
  const [questions, setQuestions] = useState([]);
  const [status, setStatus] = useState('idle');

  const load = useCallback(() => {
    if (!surveyId) return Promise.resolve();

    return fetchSurveyQuestions(surveyId)
      .then((response) => {
        setQuestions(response.data.data.questions);
        setStatus('loaded');
      })
      .catch(() => setStatus('error'));
  }, [surveyId]);

  useEffect(() => {
    if (surveyId) {
      load();
    }
  }, [surveyId, load]);

  const isLoading = Boolean(surveyId) && status !== 'loaded' && status !== 'error';

  return { questions, isLoading, reload: load };
}
