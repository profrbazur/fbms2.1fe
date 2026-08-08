import { useCallback, useEffect, useState } from 'react';
import { fetchDepartments } from '../api/departmentsApi.js';

/**
 * Powers the department filter (Super Admin) and the department select
 * in the Personnel form. Super Admin sees every active department;
 * Department Head/Personnel get only their own (the backend always
 * scopes non-admins regardless of query params).
 */
export function useActiveDepartments() {
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(
    () =>
      fetchDepartments({ isActive: 'true' })
        .then((response) => setDepartments(response.data.data.departments))
        .catch(() => setDepartments([]))
        .finally(() => setIsLoading(false)),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  return { departments, isLoading, reload: load };
}
