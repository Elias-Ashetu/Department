const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");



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




export async function updateStudentStatus(universityStudentId, isActive) {
  const url = `${API_URL}/api/students/${encodeURIComponent(
    universityStudentId
  )}/status`;

  const res = await fetch(url, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ isActive }),
  });

  const result = await handleResponse(
    res,
    "Failed to update student account status"
  );

  return result.data ?? result;
}
