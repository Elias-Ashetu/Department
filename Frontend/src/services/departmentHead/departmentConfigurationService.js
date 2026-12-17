
const API_URL = import.meta.env.VITE_API_URL;

// ============================================
// REUSABLE API REQUEST FUNCTION
// ============================================

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    credentials: "include",
    cache: "no-store",
    ...options,
    headers: {
      ...(options.body && {
        "Content-Type": "application/json",
      }),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      result.message || "Something went wrong. Please try again."
    );

    error.status = response.status;
    error.errors = result.errors || null;

    throw error;
  }

  return result;
}

// ============================================
// QUERY STRING BUILDER
// ============================================

function buildQueryString(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, String(value));
    }
  });

  const queryString = query.toString();

  return queryString ? `?${queryString}` : "";
}

// ============================================
// VALIDATION HELPERS
// ============================================

function validateConfigurationId(id) {
  if (!id) {
    throw new Error("Configuration ID is required.");
  }
}

function validateProposalData(data = {}) {
  if (!data.selectionPeriodId) {
    throw new Error("Please select a selection period.");
  }

  if (!data.departmentId) {
    throw new Error("Department ID is required.");
  }

  const proposedCapacity = Number(data.proposedCapacity);
  const femaleQuotaPercentage = Number(data.femaleQuotaPercentage);

  if (!Number.isInteger(proposedCapacity) || proposedCapacity <= 0) {
    throw new Error("Proposed capacity must be a positive whole number.");
  }

  if (
    !Number.isFinite(femaleQuotaPercentage) ||
    femaleQuotaPercentage < 0 ||
    femaleQuotaPercentage > 100
  ) {
    throw new Error("Female quota must be between 0 and 100.");
  }

  if (
    data.requirements !== undefined &&
    !Array.isArray(data.requirements)
  ) {
    throw new Error("Requirements must be an array.");
  }

  const requirements = (data.requirements || []).map((item, index) => {
    if (!item || typeof item !== "object") {
      throw new Error(`Requirement ${index + 1} is invalid.`);
    }

    const requirementGroup = item.requirementGroup?.trim();
    const qualificationType = item.qualificationType?.trim();
    const fieldOfStudy = item.fieldOfStudy?.trim();
    const matchingRule = item.matchingRule?.trim();

    if (!requirementGroup) {
      throw new Error(`Requirement ${index + 1}: group is required.`);
    }

    if (!qualificationType) {
      throw new Error(
        `Requirement ${index + 1}: qualification type is required.`
      );
    }

    if (!fieldOfStudy) {
      throw new Error(
        `Requirement ${index + 1}: field of study is required.`
      );
    }

    if (!matchingRule) {
      throw new Error(
        `Requirement ${index + 1}: matching rule is required.`
      );
    }

    return {
      requirementGroup,
      qualificationType,
      fieldOfStudy,
      matchingRule,
      isMandatory: item.isMandatory === true,
      description: item.description?.trim() || "",
    };
  });

  return {
    proposedCapacity,
    femaleQuotaPercentage,
    requirements,
  };
}

// ============================================
// GET MY ASSIGNED DEPARTMENT
// Department Head only
// GET /api/departments/my
// ============================================

export async function getMyAssignedDepartment() {
  return apiRequest("/api/departments/my");
}

// ============================================
// GET DEPARTMENT BY ID
// GET /api/departments/:id
// ============================================

export async function getDepartmentById(id) {
  if (!id) {
    throw new Error("Department ID is required.");
  }

  return apiRequest(
    `/api/departments/${encodeURIComponent(id)}`
  );
}

// ============================================
// GET ALL MY DEPARTMENT CONFIGURATIONS
// Retrieves all configurations belonging to the
// ============================================


/**
 * GET MY DEPARTMENT CONFIGURATIONS
 * GET /api/department-selection-configs/my
 */
export async function getMyDepartmentConfigurations() {
  return apiRequest("/api/department-selection-configs/my");
}

/**
 * BACKWARD COMPATIBILITY
 */
export async function getMyDepartmentConfiguration() {
  return getMyDepartmentConfigurations();
}

// ============================================
// CREATE DEPARTMENT CONFIGURATION PROPOSAL
// POST /api/department-selection-configs
// ============================================

export async function createDepartmentConfiguration(data = {}) {
  const {
    proposedCapacity,
    femaleQuotaPercentage,
    requirements,
  } = validateProposalData(data);

  return apiRequest("/api/department-selection-configs", {
    method: "POST",
    body: JSON.stringify({
      selectionPeriodId: data.selectionPeriodId,
      departmentId: data.departmentId,
      proposedCapacity,
      femaleQuotaPercentage,
      requirements,
    }),
  });
}

// ============================================
// UPDATE CONFIGURATION PROPOSAL
// PATCH /api/department-selection-configs/:id
// ============================================

export async function updateDepartmentConfiguration(id, data = {}) {
  validateConfigurationId(id);

  const proposedCapacity = Number(data.proposedCapacity);
  const femaleQuotaPercentage = Number(data.femaleQuotaPercentage);

  if (!Number.isInteger(proposedCapacity) || proposedCapacity <= 0) {
    throw new Error("Proposed capacity must be a positive whole number.");
  }

  if (
    !Number.isFinite(femaleQuotaPercentage) ||
    femaleQuotaPercentage < 0 ||
    femaleQuotaPercentage > 100
  ) {
    throw new Error("Female quota must be between 0 and 100.");
  }

  return apiRequest(
    `/api/department-selection-configs/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        proposedCapacity,
        femaleQuotaPercentage,
        reason: data.reason,
      }),
    }
  );
}

// ============================================
// SUBMIT CONFIGURATION FOR DEAN REVIEW
// PATCH /api/department-selection-configs/:id/submit
// ============================================

export async function submitDepartmentConfiguration(id) {
  validateConfigurationId(id);

  return apiRequest(
    `/api/department-selection-configs/${encodeURIComponent(id)}/submit`,
    {
      method: "PATCH",
    }
  );
}

// ============================================
// ADD ELIGIBILITY REQUIREMENTS
// POST /api/department-selection-configs/:id/requirements
// ============================================

export async function addConfigurationRequirements(id, requirements) {
  validateConfigurationId(id);

  if (!Array.isArray(requirements) || requirements.length === 0) {
    throw new Error("Please provide at least one requirement.");
  }

  return apiRequest(
    `/api/department-selection-configs/${encodeURIComponent(id)}/requirements`,
    {
      method: "POST",
      body: JSON.stringify({ requirements }),
    }
  );
}

// ============================================
// UPDATE ELIGIBILITY REQUIREMENT
// PATCH /api/department-selection-configs/:id/requirements/:requirementId
// ============================================

export async function updateConfigurationRequirement(
  id,
  requirementId,
  data
) {
  validateConfigurationId(id);

  if (!requirementId) {
    throw new Error("Requirement ID is required.");
  }

  return apiRequest(
    `/api/department-selection-configs/${encodeURIComponent(id)}/requirements/${encodeURIComponent(requirementId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
}

// ============================================
// DELETE ELIGIBILITY REQUIREMENT
// DELETE /api/department-selection-configs/:id/requirements/:requirementId
// ============================================

export async function deleteConfigurationRequirement(id, requirementId) {
  validateConfigurationId(id);

  if (!requirementId) {
    throw new Error("Requirement ID is required.");
  }

  return apiRequest(
    `/api/department-selection-configs/${encodeURIComponent(id)}/requirements/${encodeURIComponent(requirementId)}`,
    {
      method: "DELETE",
    }
  );
}

// ============================================
// GET CONFIGURATION REVISION HISTORY
// GET /api/department-selection-configs/:id/revisions
// ============================================

export async function getDepartmentConfigurationRevisions(id) {
  validateConfigurationId(id);

  return apiRequest(
    `/api/department-selection-configs/${encodeURIComponent(id)}/revisions`
  );
}
