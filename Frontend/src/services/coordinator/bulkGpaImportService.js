
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

async function handleResponse(response, fallbackMessage) {
  let result = {};

  try {
    result = await response.json();
  } catch {
    result = {};
  }

  if (!response.ok || result.success === false) {
    throw new Error(result.message || fallbackMessage);
  }

  return result;
}

// Upload semester GPA file
export async function uploadGpaImport(file, academicYearId, semester) {
  if (!file) throw new Error("Please select a file.");
  if (!academicYearId) throw new Error("Please select an academic year.");
  if (!semester) throw new Error("Please select a semester.");

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("File size must not exceed 10 MB.");
  }

  const extension = file.name.split(".").pop().toLowerCase();

  if (!["csv", "xlsx"].includes(extension)) {
    throw new Error("Only CSV and XLSX files are supported.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("academicYearId", academicYearId);
  formData.append("semester", semester);

  const response = await fetch(`${API_URL}/api/imports/semester-gpa`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const result = await handleResponse(
    response,
    "Failed to upload semester GPA file."
  );

  return result.data;
}

// Get all import batches and keep GPA imports only
export async function getGpaImportBatches() {
  const response = await fetch(`${API_URL}/api/imports`, {
    credentials: "include",
  });

  const result = await handleResponse(
    response,
    "Failed to retrieve GPA import history."
  );

  const batches = Array.isArray(result.data) ? result.data : [];

  return batches.filter(
    (batch) => batch.importType === "SEMESTER_GPA"
  );
}

// Get one GPA import batch
export async function getGpaImportBatch(batchId) {
  const response = await fetch(
    `${API_URL}/api/imports/${encodeURIComponent(batchId)}`,
    { credentials: "include" }
  );

  const result = await handleResponse(
    response,
    "Failed to retrieve GPA import batch."
  );

  return result.data;
}

// Get rows belonging to a GPA import batch
export async function getGpaImportRows(batchId) {
  const response = await fetch(
    `${API_URL}/api/imports/${encodeURIComponent(batchId)}/rows`,
    { credentials: "include" }
  );

  const result = await handleResponse(
    response,
    "Failed to retrieve GPA import rows."
  );

  return Array.isArray(result.data) ? result.data : [];
}

// Set UPDATE or SKIP decision
export async function setGpaImportDecision(batchId, rowId, decision) {
  if (!["UPDATE", "SKIP"].includes(decision)) {
    throw new Error("Invalid GPA import decision.");
  }

  const response = await fetch(
    `${API_URL}/api/imports/${encodeURIComponent(batchId)}/rows/${encodeURIComponent(rowId)}/decision`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ decision }),
    }
  );

  const result = await handleResponse(
    response,
    "Failed to save GPA import decision."
  );

  return result.data;
}

// Process GPA import
export async function processGpaImport(batchId) {
  const response = await fetch(
    `${API_URL}/api/imports/${encodeURIComponent(batchId)}/process`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  const result = await handleResponse(
    response,
    "Failed to process GPA import."
  );

  return result.data;
}
