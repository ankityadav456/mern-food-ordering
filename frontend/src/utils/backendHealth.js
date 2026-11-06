/**
 * Backend availability and health check utility.
 * Handles checking Render backend status during cold starts.
 */

const getBackendUrl = () => {
  return import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
};

/**
 * Pings the backend health endpoint with a timeout.
 * Returns { ok: boolean, status?: number, latency?: number, error?: string }
 */
export const checkBackendHealth = async (timeoutMs = 7000) => {
  const backendUrl = getBackendUrl();
  const startTime = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // 1. Try dedicated /api/health endpoint
    const response = await fetch(`${backendUrl}/api/health`, {
      method: "GET",
      headers: {
        Accept: "application/json, text/plain, */*",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeoutId);
    const latency = Date.now() - startTime;

    if (response.ok) {
      return { ok: true, status: response.status, latency };
    }

    // 2. If /api/health returns 404, fall back to root /
    if (response.status === 404) {
      const fallbackController = new AbortController();
      const fallbackTimeoutId = setTimeout(() => fallbackController.abort(), 4000);
      try {
        const rootRes = await fetch(`${backendUrl}/`, {
          method: "GET",
          signal: fallbackController.signal,
          cache: "no-store",
        });
        clearTimeout(fallbackTimeoutId);
        if (rootRes.ok) {
          return { ok: true, status: rootRes.status, latency: Date.now() - startTime };
        }
      } catch {
        clearTimeout(fallbackTimeoutId);
      }
    }

    return {
      ok: false,
      status: response.status,
      latency,
      error: `Server responded with status ${response.status}`,
    };
  } catch (err) {
    clearTimeout(timeoutId);
    const latency = Date.now() - startTime;
    const isTimeout = err.name === "AbortError";

    return {
      ok: false,
      status: null,
      latency,
      error: isTimeout ? "Request timed out" : err.message || "Network error",
      isTimeout,
    };
  }
};

/**
 * Session storage helpers to avoid redundant cold-start waits
 * during active user sessions (Render sleeps after 15 min of inactivity).
 */
const WARM_STORAGE_KEY = "yumigo_backend_ready";
const WARM_TIMESTAMP_KEY = "yumigo_backend_ready_at";
const WARM_TTL_MS = 10 * 60 * 1000; // 10 minutes

export const markBackendAsReady = () => {
  try {
    sessionStorage.setItem(WARM_STORAGE_KEY, "true");
    sessionStorage.setItem(WARM_TIMESTAMP_KEY, Date.now().toString());
  } catch {
    // Ignore storage quota / private mode errors
  }
};

export const isBackendKnownReady = () => {
  try {
    const isReady = sessionStorage.getItem(WARM_STORAGE_KEY) === "true";
    const readyAt = parseInt(sessionStorage.getItem(WARM_TIMESTAMP_KEY) || "0", 10);
    if (isReady && Date.now() - readyAt < WARM_TTL_MS) {
      return true;
    }
  } catch {
    // Ignore
  }
  return false;
};

export const clearBackendReadyState = () => {
  try {
    sessionStorage.removeItem(WARM_STORAGE_KEY);
    sessionStorage.removeItem(WARM_TIMESTAMP_KEY);
  } catch {
    // Ignore
  }
};
