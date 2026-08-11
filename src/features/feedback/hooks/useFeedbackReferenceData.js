import { useEffect, useState } from 'react';
import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchLocations } from '../api/locationsApi.js';
import { fetchSurveysList } from '../api/surveysApi.js';
import { fetchTabletsList } from '../api/tabletsApi.js';
import { fetchServiceTypesList } from '../api/serviceTypesApi.js';

function toMap(items) {
  return Object.fromEntries(items.map((item) => [item._id, item]));
}

/**
 * FeedbackSession stores raw ids (surveyId/tabletId/locationId/
 * departmentId), not populated documents — matching this project's
 * established convention (see SurveysPage's departmentNameById) of
 * resolving cross-references client-side from each resource's own
 * already-tested, role-scoped list endpoint, rather than adding ad hoc
 * populate() calls to the read-only Feedback endpoints. All four lists
 * are Master Data (small, not paginated-feedback-volume), so a single
 * limit=100 fetch of each is sufficient for Version 1.
 */
export function useFeedbackReferenceData() {
  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [surveys, setSurveys] = useState([]);
  const [tablets, setTablets] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchDepartments({ isActive: 'true' }),
      fetchLocations({ limit: 100 }),
      fetchSurveysList({ limit: 100 }),
      fetchTabletsList({ limit: 100 }),
      fetchServiceTypesList({ limit: 100 }),
    ])
      .then(([departmentsRes, locationsRes, surveysRes, tabletsRes, serviceTypesRes]) => {
        setDepartments(departmentsRes.data.data.departments);
        setLocations(locationsRes.data.data.locations);
        setSurveys(surveysRes.data.data.surveys);
        setTablets(tabletsRes.data.data.tablets);
        setServiceTypes(serviceTypesRes.data.data.serviceTypes);
      })
      .catch(() => {
        setDepartments([]);
        setLocations([]);
        setSurveys([]);
        setTablets([]);
        setServiceTypes([]);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return {
    departments,
    locations,
    surveys,
    tablets,
    serviceTypes,
    departmentById: toMap(departments),
    locationById: toMap(locations),
    surveyById: toMap(surveys),
    tabletById: toMap(tablets),
    serviceTypeById: toMap(serviceTypes),
    isLoading,
  };
}
