/**
 * Base URL of the backend API.
 *
 * This value is intentionally client-readable (it ships in the bundle) and is NOT a
 * secret. Configure it per environment with the CRA-prefixed `REACT_APP_API_BASE_URL`
 * variable. No API keys or credentials must ever be placed in client config.
 */
export const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL ?? 'http://localhost:3010';
