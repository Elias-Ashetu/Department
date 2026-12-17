
import {
  AlertCircle,
  Building2,
  CalendarDays,
  GraduationCap,
  Percent,
  RefreshCw,
  Settings,
  Users,
} from "lucide-react";

import ConfigurationStatusBadge from
  "../configurationStatusBadge/ConfigurationStatusBadge";

import styles from "./ConfigurationSummary.module.css";

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString();
};

// Extract the latest configuration proposal
const getLatestConfiguration = (configuration) => {
  if (!configuration) return null;

  if (Array.isArray(configuration)) {
    return configuration[0] || null;
  }

  if (Array.isArray(configuration.data)) {
    return configuration.data[0] || null;
  }

  return configuration;
};

const ConfigurationSummary = ({
  configuration,
  loading,
  error,
  onRefresh,
}) => {
  const currentConfiguration =
    getLatestConfiguration(configuration);

  const settings = [
    {
      label: "Proposed Capacity",
      value:
        currentConfiguration?.proposedCapacity ?? "Not set",
      description: "Proposed student capacity for this department",
      icon: Users,
    },
    {
      label: "Female Quota",
      value:
        currentConfiguration?.femaleQuotaPercentage != null
          ? `${currentConfiguration.femaleQuotaPercentage}%`
          : "Not set",
      description: "Proposed female student quota",
      icon: Percent,
    },
  ];

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div>
          <h2>My Department Configuration</h2>
          <p>
            Your latest department selection configuration proposal.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={onRefresh}
          disabled={loading}
        >
          <RefreshCw
            size={15}
            className={loading ? styles.spinner : ""}
          />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className={styles.inlineState}>
          <RefreshCw size={20} className={styles.spinner} />
          <span>Loading configuration...</span>
        </div>
      ) : error ? (
        <div className={styles.inlineState}>
          <AlertCircle size={20} />
          <div>
            <strong>Configuration unavailable</strong>
            <p>{error}</p>
          </div>
        </div>
      ) : !currentConfiguration ? (
        <div className={styles.inlineState}>
          <Settings size={21} />
          <div>
            <strong>No configuration proposal found</strong>
            <p>
              Create a department configuration proposal for an
              available selection period.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Configuration Status */}
          <div className={styles.statusSection}>
            <div className={styles.statusContent}>
              <span>Configuration Status</span>

              <div className={styles.statusValue}>
                <h2>
                  {currentConfiguration.status || "Unknown"}
                </h2>
              </div>

              <p>
                Current status of your latest configuration proposal.
              </p>
            </div>

            <ConfigurationStatusBadge
              status={currentConfiguration.status}
            />
          </div>

          {/* Configuration Settings */}
          <div className={styles.settingsGrid}>
            {settings.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  className={styles.settingCard}
                  key={item.label}
                >
                  <div className={styles.settingIcon}>
                    <Icon size={22} />
                  </div>

                  <div className={styles.settingInfo}>
                    <span>{item.label}</span>
                    <h2>{item.value}</h2>
                    <p>{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Configuration Information */}
          <div className={styles.informationGrid}>
            <div className={styles.informationItem}>
              <Building2 size={19} />

              <div>
                <span>Department ID</span>
                <strong>
                  {currentConfiguration.departmentId ||
                    "Not available"}
                </strong>
              </div>
            </div>

            <div className={styles.informationItem}>
              <Settings size={19} />

              <div>
                <span>Configuration ID</span>
                <strong>
                  {currentConfiguration.id || "Not available"}
                </strong>
              </div>
            </div>

            <div className={styles.informationItem}>
              <GraduationCap size={19} />

              <div>
                <span>Selection Period</span>
                <strong>
                  {currentConfiguration.selectionPeriod?.name ||
                    currentConfiguration.selectionPeriodName ||
                    currentConfiguration.selectionPeriodId ||
                    "Not available"}
                </strong>
              </div>
            </div>

            <div className={styles.informationItem}>
              <CalendarDays size={19} />

              <div>
                <span>Created At</span>
                <strong>
                  {formatDate(currentConfiguration.createdAt)}
                </strong>
              </div>
            </div>

            <div className={styles.informationItem}>
              <CalendarDays size={19} />

              <div>
                <span>Last Updated</span>
                <strong>
                  {formatDate(currentConfiguration.updatedAt)}
                </strong>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default ConfigurationSummary;
