import { useEffect, useState } from 'react';
import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchLocations } from '../api/locationsApi.js';
import { fetchTabletsList } from '../api/tabletsApi.js';

function toMap(items) {
  return Object.fromEntries(items.map((item) => [item._id, item]));
}

/**
 * ServiceSession stores raw ids (departmentId/buildingId/locationId/
 * tabletId) — only personnelId is populated server-side. Resolves the
 * rest client-side from each resource's own already-tested, role-scoped
 * list endpoint, mirroring feedback/hooks/useFeedbackReferenceData.js
 * exactly.
 */
export function useServiceSessionReferenceData() {
  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [tablets, setTablets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchDepartments({ isActive: 'true' }),
      fetchLocations({ limit: 100 }),
      fetchTabletsList({ limit: 100 }),
    ])
      .then(([departmentsRes, locationsRes, tabletsRes]) => {
        setDepartments(departmentsRes.data.data.departments);
        setLocations(locationsRes.data.data.locations);
        setTablets(tabletsRes.data.data.tablets);
      })
      .catch(() => {
        setDepartments([]);
        setLocations([]);
        setTablets([]);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return {
    departments,
    locations,
    tablets,
    departmentById: toMap(departments),
    locationById: toMap(locations),
    tabletById: toMap(tablets),
    isLoading,
  };
}
