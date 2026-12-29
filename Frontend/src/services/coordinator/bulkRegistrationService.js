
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

export async function uploadStudentImport(file) {
  if (!file) {
    throw new Error("Please select a file.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("File size must not exceed 10 MB.");
  }

  const extension = file.name.split(".").pop().toLowerCase();

  if (!["csv", "xlsx"].includes(extension)) {
    throw new Error("Only CSV and XLSX files are supported.");
  }

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/api/imports/students`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const result = await handleResponse(
    response,
    "Failed to upload student registration file."
  );

  // Support either a direct batch object or a nested batch object.
  const batch =
    result.data?.batch ??
    result.data?.importBatch ??
    result.data;

  if (!batch?.id) {
    console.error("Student import upload response:", result);

    throw new Error(
      "The upload request succeeded, but the server response did not contain an import batch ID."
    );
  }

  return batch;
}

export async function getStudentImportBatches() {
  const response = await fetch(`${API_URL}/api/imports`, {
    method: "GET",
    credentials: "include",
  });

  const result = await handleResponse(
    response,
    "Failed to retrieve import history."
  );

  const batches = Array.isArray(result.data) ? result.data : [];

  return batches.filter((batch) => batch.importType === "STUDENT");
}

export async function getStudentImportBatch(batchId) {
  const response = await fetch(
    `${API_URL}/api/imports/${encodeURIComponent(batchId)}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const result = await handleResponse(
    response,
    "Failed to retrieve import batch."
  );

  return result.data;
}

export async function getStudentImportRows(batchId) {
  const allRows = [];
  const seenIds = new Set();

  let currentPage = 1;
  let totalPages = 1;

  do {
    const response = await fetch(
      `${API_URL}/api/imports/${encodeURIComponent(batchId)}/rows?page=${currentPage}&pageSize=10`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const result = await handleResponse(
      response,
      "Failed to retrieve import rows."
    );

    const pageRows = Array.isArray(result.data) ? result.data : [];

    const newRows = pageRows.filter((row) => {
      if (!row.id || seenIds.has(row.id)) return false;

      seenIds.add(row.id);
      return true;
    });

    allRows.push(...newRows);

    if (pageRows.length === 0 || newRows.length === 0) {
      break;
    }

    totalPages = result.pagination?.totalPages || 1;
    currentPage += 1;
  } while (currentPage <= totalPages);

  return allRows;
}

export async function setStudentImportDecision(batchId, rowId, decision) {
  if (!["UPDATE", "SKIP"].includes(decision)) {
    throw new Error("Invalid import decision.");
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
    "Failed to save student import decision."
  );

  return result.data;
}

export async function processStudentImport(batchId) {
  const response = await fetch(
    `${API_URL}/api/imports/${encodeURIComponent(batchId)}/process`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  const result = await handleResponse(
    response,
    "Failed to process student import."
  );

  return result.data;
}
