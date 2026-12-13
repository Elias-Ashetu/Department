// Backend base URL
// Remove trailing slash to avoid double slashes in API URLs.
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

// ==========================================
// Reusable API Response Handler
// ==========================================

async function handleResponse(response, errorMessage) {
  let result = {};

  try {
    result = await response.json();
  } catch {
    result = {};
  }



  if (!response.ok || result.success === false) {
    throw new Error(result.message || errorMessage);
  }

  return result;
}





