import { useEffect, useState } from 'react';
import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchLocations } from '../api/locationsApi.js';
import { fetchSurveysList } from '../api/surveysApi.js';

/**
 * Powers the Department/Location/Survey filter dropdowns. Mirrors
 * features/live-monitoring/hooks/useLiveMonitoringReferenceData.js — small
 * Master Data lists fetched once with limit=100, not paginated.
 */
export function useReportsReferenceData() {
  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [surveys, setSurveys] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchDepartments({ isActive: 'true' }),
      fetchLocations({ limit: 100 }),
      fetchSurveysList({ limit: 100 }),
    ])
      .then(([departmentsRes, locationsRes, surveysRes]) => {
        setDepartments(departmentsRes.data.data.departments);
        setLocations(locationsRes.data.data.locations);
        setSurveys(surveysRes.data.data.surveys);
      })
      .catch(() => {
        setDepartments([]);
        setLocations([]);
        setSurveys([]);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return { departments, locations, surveys, isLoading };
}
