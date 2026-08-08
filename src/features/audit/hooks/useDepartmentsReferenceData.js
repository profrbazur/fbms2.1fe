import { useEffect, useState } from 'react';
import { fetchDepartments } from '../api/departmentsApi.js';

function toMap(items) {
  return Object.fromEntries(items.map((item) => [item._id, item]));
}

/**
 * Powers the department filter dropdown and the table/drawer's
 * department-name lookup — AuditLog stores a raw departmentId, not a
 * populated document, matching this project's established
 * client-resolves-references convention (see
 * useFeedbackReferenceData.js).
 */
export function useDepartmentsReferenceData() {
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDepartments()
      .then((response) => setDepartments(response.data.data.departments))
      .catch(() => setDepartments([]))
      .finally(() => setIsLoading(false));
  }, []);

  return { departments, departmentById: toMap(departments), isLoading };
}
