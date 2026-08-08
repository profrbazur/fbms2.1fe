import axiosClient from '../../../services/axiosClient.js';

export function fetchSurveysList(params = {}) {
  return axiosClient.get('/surveys', { params });
}

export function fetchSurvey(id) {
  return axiosClient.get(`/surveys/${id}`);
}

export function createSurvey(payload) {
  return axiosClient.post('/surveys', payload);
}

export function updateSurvey(id, payload) {
  return axiosClient.patch(`/surveys/${id}`, payload);
}

export function publishSurvey(id) {
  return axiosClient.post(`/surveys/${id}/publish`);
}

export function unpublishSurvey(id) {
  return axiosClient.post(`/surveys/${id}/unpublish`);
}

export function archiveSurvey(id) {
  return axiosClient.post(`/surveys/${id}/archive`);
}

export function fetchSurveyQuestions(surveyId) {
  return axiosClient.get(`/surveys/${surveyId}/questions`);
}

export function createSurveyQuestion(surveyId, payload) {
  return axiosClient.post(`/surveys/${surveyId}/questions`, payload);
}

export function updateQuestion(id, payload) {
  return axiosClient.patch(`/questions/${id}`, payload);
}
