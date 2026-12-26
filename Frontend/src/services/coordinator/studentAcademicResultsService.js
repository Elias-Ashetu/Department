
const API_URL = import.meta.env.VITE_API_URL;

const BASE_URL = `${API_URL}/api/student-academic-records`;

const handleResponse = async (response) => {
  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || result.success === false) {
    const message =
      typeof result === "string"
        ? result
        : result.message || "Something went wrong.";

    throw new Error(message);
  }

  return result;
};

/**
 * Get paginated student academic records.
 *
 * Supported filters:
 * page, limit, universityStudentId,
 * academicYearId, semester, search
 */
export const getStudentAcademicRecords = async (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  const query = params.toString();
  const url = query ? `${BASE_URL}?${query}` : BASE_URL;

  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  return handleResponse(response);
};

/**
 * Get one student academic record by ID.
 */
export const getStudentAcademicRecordById = async (id) => {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  return handleResponse(response);
};

/**
 * Create a student academic record.
 *
 * Payload:
 * {
 *   universityStudentId,
 *   academicYearId,
 *   semester,
 *   semesterGPA
 * }
 */
export const createStudentAcademicRecord = async (recordData) => {
  const response = await fetch(BASE_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(recordData),
  });

  return handleResponse(response);
};

/**
 * Correct an existing semester GPA.
 *
 * Payload:
 * {
 *   semesterGPA,
 *   reason
 * }
 */
export const updateStudentAcademicRecord = async (id, updateData) => {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(updateData),
  });

  return handleResponse(response);
};

/**
 * Get correction history for one academic record.
 */
export const getAcademicRecordCorrections = async (id) => {
  const response = await fetch(`${BASE_URL}/${id}/corrections`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  return handleResponse(response);
};
