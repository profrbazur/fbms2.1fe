import axiosClient from '../../../services/axiosClient.js';

/**
 * Bulk-deletes/re-upserts up to ~3,000 FeedbackSession records (and their
 * answers) against a shared Atlas free-tier cluster — unlike every other
 * request in this app, this can genuinely take longer than axiosClient's
 * 15s default timeout (services/axiosClient.js), so it gets its own,
 * longer per-request override rather than raising the timeout globally.
 */
export function reloadCanonicalDataset() {
  // `data` must be `undefined`, not `null` — axios serializes a `null`
  // body as the JSON literal `null`, which express.json()'s default
  // strict mode rejects with 400 (it only accepts a top-level object or
  // array). Omitting the body entirely (as every other no-payload POST
  // in this project already does, e.g. regenerateActivationToken) avoids
  // sending a body/Content-Type at all.
  return axiosClient.post('/developer-portal/reload-canonical-dataset', undefined, { timeout: 60000 });
}
