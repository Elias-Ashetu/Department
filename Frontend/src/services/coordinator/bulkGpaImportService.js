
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

// Validate batch ID before making API requests.
function validateBatchId(batchId) {
  if (
    typeof batchId !== "string" ||
    !batchId.trim() ||
    batchId === "undefined" ||
    batchId === "null"
  ) {
    throw new Error(
      "Invalid import batch ID. Please check the import history."
    );
  }

  return encodeURIComponent(batchId.trim());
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

  const response = await fetch(
    `${API_URL}/api/imports/semester-gpa`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
    }
  );

  const result = await handleResponse(
    response,
    "Failed to upload semester GPA file."
  );

  return result.data;
}

// Get all import batches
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
  const id = validateBatchId(batchId);

  const response = await fetch(`${API_URL}/api/imports/${id}`, {
    credentials: "include",
  });

  const result = await handleResponse(
    response,
    "Failed to retrieve GPA import batch."
  );

  return result.data;
}

// Get ALL rows belonging to a GPA import batch
export async function getGpaImportRows(batchId) {
  const id = validateBatchId(batchId);

  const allRows = [];
  let currentPage = 1;
  let totalPages = 1;

  do {
    const url = new URL(
      `${API_URL}/api/imports/${id}/rows`
    );

    url.searchParams.set("page", currentPage);
    url.searchParams.set("pageSize", 10);

    const response = await fetch(url.toString(), {
      credentials: "include",
    });

    const result = await handleResponse(
      response,
      `Failed to retrieve GPA import rows on page ${currentPage}.`
    );

    const pageRows = Array.isArray(result.data)
      ? result.data
      : [];

    allRows.push(...pageRows);

    totalPages = Number(result.pagination?.totalPages) || 1;

    currentPage += 1;
  } while (currentPage <= totalPages);

  console.log(
    `GPA import rows loaded: ${allRows.length} records`
  );

  return allRows;
}

// Set UPDATE or SKIP decision
export async function setGpaImportDecision(batchId, rowId, decision) {
  const id = validateBatchId(batchId);

  if (!rowId || rowId === "undefined" || rowId === "null") {
    throw new Error("Invalid import row ID.");
  }

  if (!["UPDATE", "SKIP"].includes(decision)) {
    throw new Error("Invalid GPA import decision.");
  }

  const response = await fetch(
    `${API_URL}/api/imports/${id}/rows/${encodeURIComponent(rowId)}/decision`,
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
  const id = validateBatchId(batchId);

  const response = await fetch(
    `${API_URL}/api/imports/${id}/process`,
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
