
import { useCallback, useEffect, useState } from "react";

import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Plus,
  RefreshCw,
} from "lucide-react";

import { authClient } from "../../../lib/auth-client";

import {
  getMyDepartmentConfiguration,
  createDepartmentConfiguration,
  getMyAssignedDepartment,
} from "../../../services/departmentHead/departmentConfigurationService";

import { getSelectionPeriods } from "../../../services/scientificDirector/selectionPeriodService";

import ConfigurationForm from
  "../components/DepartmentConfiguration/configurationForm/ConfigurationForm";

import ConfigurationSummary from
  "../components/DepartmentConfiguration/configurationSummary/ConfigurationSummary";

import styles from "./DepartmentConfiguration.module.css";

const extractList = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.selectionPeriods)) return data.selectionPeriods;

  return [];
};

const createEmptyRequirement = () => ({
  requirementGroup: "",
  qualificationType: "",
  fieldOfStudy: "",
  matchingRule: "",
  isMandatory: true,
  description: "",
});

const DepartmentConfiguration = ({ initialView = "overview" }) => {
  const {
    data: session,
    isPending: sessionLoading,
  } = authClient.useSession();

  const userId = session?.user?.id;

  // General configuration
  const [configuration, setConfiguration] = useState(null);
  const [configurationLoading, setConfigurationLoading] = useState(true);
  const [configurationError, setConfigurationError] = useState("");

  // Department and selection periods
  const [department, setDepartment] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [departmentError, setDepartmentError] = useState("");
  const [periodError, setPeriodError] = useState("");

  // Create form
  const [showCreateForm, setShowCreateForm] = useState(
    initialView === "create"
  );

  const [formData, setFormData] = useState({
    selectionPeriodId: "",
    proposedCapacity: "",
    femaleQuotaPercentage: "",
  });

  const [requirements, setRequirements] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Update form visibility when route changes
  useEffect(() => {
    setShowCreateForm(initialView === "create");

    if (initialView === "create") {
      setFormError("");
    }
  }, [initialView]);

  // Load general configuration
  const loadConfiguration = useCallback(async () => {
    try {
      setConfigurationLoading(true);
      setConfigurationError("");

      const response = await getMyDepartmentConfiguration();

      if (!response?.success || !response?.data) {
        throw new Error(
          response?.message ||
          "Department configuration could not be retrieved."
        );
      }

      setConfiguration(response.data);
    } catch (error) {
      console.error("GENERAL CONFIGURATION ERROR:", error);

      setConfiguration(null);
      setConfigurationError(
        error.message || "Unable to load department configuration."
      );
    } finally {
      setConfigurationLoading(false);
    }
  }, []);

  // Load assigned department and selection periods
  const loadFormData = useCallback(async () => {
    if (!userId) {
      setDepartment(null);
      setPeriods([]);

      setDepartmentError(
        "Unable to identify the logged-in Department Head."
      );

      setInitialLoading(false);
      return;
    }

    setInitialLoading(true);
    setDepartmentError("");
    setPeriodError("");

    try {
      const response = await getMyAssignedDepartment();

      if (!response?.success || !response?.data?.id) {
        throw new Error(
          response?.message ||
          "Your assigned department could not be retrieved."
        );
      }

      setDepartment(response.data);
    } catch (error) {
      console.error("DEPARTMENT HEAD API ERROR:", error);

      setDepartment(null);
      setDepartmentError(
        error.message || "Unable to retrieve your assigned department."
      );
    }

    try {
      const response = await getSelectionPeriods({
        page: 1,
        limit: 100,
      });

      if (response?.success === false) {
        throw new Error(
          response.message || "Unable to retrieve selection periods."
        );
      }

      const selectionPeriods = extractList(response);

      setPeriods(selectionPeriods);

      if (selectionPeriods.length === 0) {
        setPeriodError("No selection periods were found.");
      }
    } catch (error) {
      console.error("SELECTION PERIOD API ERROR:", error);

      setPeriods([]);
      setPeriodError(
        error.message || "Unable to load selection periods."
      );
    } finally {
      setInitialLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (sessionLoading) return;

    loadConfiguration();
    loadFormData();
  }, [sessionLoading, loadConfiguration, loadFormData]);

  // Form input
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
    setSuccessMessage("");
  };

  // Requirements
  const addRequirement = () => {
    setRequirements((previous) => [
      ...previous,
      createEmptyRequirement(),
    ]);
  };

  const updateRequirement = (index, field, value) => {
    setRequirements((previous) =>
      previous.map((item, currentIndex) =>
        currentIndex === index
          ? { ...item, [field]: value }
          : item
      )
    );

    setFormError("");
  };

  const removeRequirement = (index) => {
    setRequirements((previous) =>
      previous.filter((_, currentIndex) => currentIndex !== index)
    );
  };

  const resetForm = () => {
    setFormData({
      selectionPeriodId: "",
      proposedCapacity: "",
      femaleQuotaPercentage: "",
    });

    setRequirements([]);
    setFormError("");
  };

  // Create configuration
  const handleCreateConfiguration = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    if (!department?.id) {
      setFormError(
        "Your assigned department is unavailable. Please refresh the page."
      );
      return;
    }

    if (!formData.selectionPeriodId) {
      setFormError("Please select a selection period.");
      return;
    }

    const capacity = Number(formData.proposedCapacity);
    const femaleQuota = Number(formData.femaleQuotaPercentage);

    if (!Number.isInteger(capacity) || capacity <= 0) {
      setFormError(
        "Proposed capacity must be a positive whole number."
      );
      return;
    }

    if (
      formData.femaleQuotaPercentage === "" ||
      !Number.isFinite(femaleQuota) ||
      femaleQuota < 0 ||
      femaleQuota > 100
    ) {
      setFormError("Female quota must be between 0 and 100.");
      return;
    }

    for (let index = 0; index < requirements.length; index++) {
      const item = requirements[index];

      if (
        !item.requirementGroup.trim() ||
        !item.qualificationType.trim() ||
        !item.fieldOfStudy.trim() ||
        !item.matchingRule.trim()
      ) {
        setFormError(
          `Please complete all required fields in requirement ${index + 1}.`
        );
        return;
      }
    }

    const payload = {
      selectionPeriodId: formData.selectionPeriodId,
      departmentId: department.id,
      proposedCapacity: capacity,
      femaleQuotaPercentage: femaleQuota,
      requirements: requirements.map((item) => ({
        requirementGroup: item.requirementGroup.trim(),
        qualificationType: item.qualificationType.trim(),
        fieldOfStudy: item.fieldOfStudy.trim(),
        matchingRule: item.matchingRule.trim(),
        isMandatory: item.isMandatory,
        description: item.description.trim(),
      })),
    };

    try {
      setSubmitting(true);

      const response = await createDepartmentConfiguration(payload);

      if (response?.success === false) {
        throw new Error(
          response.message || "Configuration creation failed."
        );
      }

      setSuccessMessage(
        response?.message ||
        "Department configuration created successfully."
      );

      resetForm();
      setShowCreateForm(false);

      await loadConfiguration();
    } catch (error) {
      console.error("CREATE CONFIGURATION ERROR:", error);

      if (error.status === 409) {
        setFormError(
          "A configuration already exists for this department and selection period."
        );
      } else if (error.status === 403) {
        setFormError(
          "You do not have permission to create this configuration."
        );
      } else if (error.status === 400) {
        setFormError(
          error.message || "The submitted information is invalid."
        );
      } else {
        setFormError(
          error.message || "Unable to create configuration."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Initial loading
  if (sessionLoading || initialLoading) {
    return (
      <div className={styles.stateContainer}>
        <RefreshCw size={25} className={styles.spinner} />
        <p>Loading department configuration...</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>

      {/* Department Error */}
      {departmentError && (
        <div className={styles.departmentError}>
          <AlertCircle size={18} />
          <span>{departmentError}</span>

          <button type="button" onClick={loadFormData}>
            Try Again
          </button>
        </div>
      )}

      {/* Assigned Department */}
      <section className={styles.departmentSection}>
        <div className={styles.departmentIcon}>
          <Building2 size={23} />
        </div>

        <div className={styles.departmentInfo}>
          <span>YOUR ASSIGNED DEPARTMENT</span>

          <h2>
            {department?.name || "Department not available"}
          </h2>

          <p>
            Department Code: {department?.code || "Not available"}
          </p>
        </div>
      </section>

      {/* Success Message */}
      {successMessage && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={19} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Create Configuration */}
      <section className={styles.createSection}>
        <div className={styles.createHeader}>
          <div>
            <h2>Create Department Configuration</h2>

            <p>
              Propose department capacity and eligibility requirements
              for a selection period.
            </p>
          </div>

          <button
            type="button"
            className={styles.createButton}
            onClick={() => {
              setShowCreateForm((previous) => !previous);
              setFormError("");
            }}
          >
            <Plus size={17} />
            {showCreateForm ? "Close Form" : "Create Configuration"}
          </button>
        </div>

        {showCreateForm && (
          <ConfigurationForm
            formData={formData}
            requirements={requirements}
            periods={periods}
            department={department}
            periodError={periodError}
            formError={formError}
            submitting={submitting}
            onInputChange={handleInputChange}
            onAddRequirement={addRequirement}
            onUpdateRequirement={updateRequirement}
            onRemoveRequirement={removeRequirement}
            onSubmit={handleCreateConfiguration}
            onCancel={() => {
              resetForm();
              setShowCreateForm(false);
            }}
          />
        )}
      </section>

      {/* Configuration Summary */}
      <ConfigurationSummary
        configuration={configuration}
        loading={configurationLoading}
        error={configurationError}
        onRefresh={loadConfiguration}
      />
    </div>
  );
};

export default DepartmentConfiguration;
