
import { useEffect, useState } from "react";

import { getRegionById } from "../../../../../services/admin/regionService.js";

import styles from "./RegionDetails.module.css";

function RegionDetails({ regionId, onBack }) {
  const [region, setRegion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRegionDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getRegionById(regionId);
        setRegion(result.data);
      } catch (err) {
        console.error("Fetch region details error:", err);
        setError(err.message || "Unable to load region details.");
      } finally {
        setLoading(false);
      }
    };

    if (regionId) {
      fetchRegionDetails();
    }
  }, [regionId]);

  if (loading) {
    return (
      <div className={styles.message}>
        Loading region details...
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.message}>
        <p>{error}</p>
        <button type="button" onClick={onBack}>
          Back to Regions
        </button>
      </div>
    );
  }

  if (!region) {
    return (
      <div className={styles.message}>
        Region not found.
      </div>
    );
  }

  return (
    <div className={styles.detailsContainer}>
      <div className={styles.header}>
        <div>
          <h2>Region Details</h2>
          <p>View region information and development classification.</p>
        </div>

        <button
          type="button"
          className={styles.backButton}
          onClick={onBack}
        >
          Back to Regions
        </button>
      </div>

      <div className={styles.infoCard}>
        <h3>Region Information</h3>

        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span>Region Name</span>
            <strong>{region.name}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Region Code</span>
            <strong>{region.code}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Developing Region</span>
            <strong>
              {region.isDevelopingRegion ? "Yes" : "No"}
            </strong>
          </div>

          <div className={styles.infoItem}>
            <span>Status</span>

            <strong
              className={
                region.isActive
                  ? styles.activeStatus
                  : styles.inactiveStatus
              }
            >
              {region.isActive ? "Active" : "Inactive"}
            </strong>
          </div>

          <div className={styles.infoItem}>
            <span>Region ID</span>
            <strong>{region.id}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegionDetails;
