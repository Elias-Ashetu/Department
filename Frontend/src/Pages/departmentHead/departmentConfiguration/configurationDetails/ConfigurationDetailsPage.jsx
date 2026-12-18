
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";

import {
  getMyDepartmentConfigurations,
} from "../../../../services/departmentHead/departmentConfigurationService";

import ConfigurationSummary from "../../components/DepartmentConfiguration/configurationSummary/ConfigurationSummary";

import styles from "./ConfigurationDetailsPage.module.css";

// Extract configurations from different possible API response structures
const extractConfigurations = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.data)) return response.data;

  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  if (Array.isArray(response?.data?.items)) {
    return response.data.items;
  }

  if (Array.isArray(response?.data?.results)) {
    return response.data.results;
  }

  if (Array.isArray(response?.items)) return response.items;

  if (Array.isArray(response?.results)) return response.results;

  return [];
};

const ConfigurationDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [configuration, setConfiguration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchConfiguration = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyDepartmentConfigurations();
        console.log("res: ", response)

      const configurations = extractConfigurations(response);
      const selectedConfiguration = configurations.find(
        (item) => String(item.id) === String(id)
      );

      if (!selectedConfiguration) {
        throw new Error("Configuration not found.");
      }

      setConfiguration(selectedConfiguration);
    } catch (err) {
      setConfiguration(null);
      setError(
        err.message || "Unable to load configuration details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchConfiguration();
  }, [fetchConfiguration]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate("/department-head/department-configurations")}
        >
          <ArrowLeft size={17} />
          <span>Back to Configurations</span>
        </button>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={fetchConfiguration}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? styles.spinning : ""}
          />
          <span>Refresh</span>
        </button>
      </div>

      <div className={styles.pageHeading}>
        <h1>Configuration Details</h1>
        <p>
          View the complete information about your department
          configuration.
        </p>
      </div>

      <ConfigurationSummary
        configuration={configuration}
        loading={loading}
        error={error}
        onRefresh={fetchConfiguration}
      />
    </div>
  );
};

export default ConfigurationDetailsPage;
