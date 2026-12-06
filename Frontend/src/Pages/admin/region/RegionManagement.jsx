
import { useCallback, useEffect, useState } from "react";

import {
  getRegions,
  createRegion,
  updateRegion,
  updateRegionStatus,
} from "../../../services/admin/regionService.js";

import RegionList from "../components/region/regionList/RegionList.jsx";
import RegionForm from "../components/region/reginForm/RegionForm.jsx";
import RegionDetails from "../components/region/regionDetail/RegionDetails.jsx";

import styles from "./RegionManagement.module.css";

function RegionManagement() {
  const [regions, setRegions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingRegion, setEditingRegion] = useState(null);
  const [selectedRegionId, setSelectedRegionId] = useState(null);

  // Fetch all regions
  const fetchRegions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getRegions();

      setRegions(result.data?.regions || []);
    } catch (err) {
      console.error("Fetch regions error:", err);
      setError(err.message || "Unable to load regions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRegions();
  }, [fetchRegions]);

  // Create region
  const handleCreate = async (regionData) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const result = await createRegion(regionData);

      setSuccess(result.message || "Region created successfully.");

      setShowForm(false);
      setEditingRegion(null);

      await fetchRegions();
    } catch (err) {
      console.error("Create region error:", err);
      setError(err.message || "Unable to create region.");
      throw err;
    } finally {
      setSaving(false);
    }
  };

  // Update region
  const handleUpdate = async (regionData) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const result = await updateRegion(editingRegion.id, regionData);

      setSuccess(result.message || "Region updated successfully.");

      setShowForm(false);
      setEditingRegion(null);

      await fetchRegions();
    } catch (err) {
      console.error("Update region error:", err);
      setError(err.message || "Unable to update region.");
      throw err;
    } finally {
      setSaving(false);
    }
  };

  // Open create form
  const handleOpenCreate = () => {
    setEditingRegion(null);
    setShowForm(true);
    setSuccess("");
    setError("");
  };

  // Open edit form
  const handleEdit = (region) => {
    setEditingRegion(region);
    setShowForm(true);
    setSuccess("");
    setError("");
  };

  // Activate or deactivate region
  const handleToggleStatus = async (region) => {
    try {
      setStatusUpdatingId(region.id);
      setError("");
      setSuccess("");

      const result = await updateRegionStatus(
        region.id,
        !region.isActive
      );

      setSuccess(
        result.message || "Region status updated successfully."
      );

      await fetchRegions();
    } catch (err) {
      console.error("Update region status error:", err);
      setError(err.message || "Unable to update region status.");
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // View region details
  const handleView = (region) => {
    setSelectedRegionId(region.id);
    setShowForm(false);
    setEditingRegion(null);
    setError("");
    setSuccess("");
  };

  // Return to region list
  const handleBack = () => {
    setSelectedRegionId(null);
  };

  // Cancel form
  const handleCancelForm = () => {
    setShowForm(false);
    setEditingRegion(null);
    setError("");
  };

  return (
    <div className={styles.regionManagement}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Region Management</h1>
          <p>Manage regions and their development classifications.</p>
        </div>

        {!selectedRegionId && (
          <button
            type="button"
            className={styles.createButton}
            onClick={handleOpenCreate}
          >
            + Create Region
          </button>
        )}
      </div>

      {success && (
        <div className={styles.successMessage}>
          {success}
        </div>
      )}

      {error && (
        <div className={styles.errorMessage}>
          {error}
          <button type="button" onClick={fetchRegions}>
            Retry
          </button>
        </div>
      )}

      {selectedRegionId ? (
        <RegionDetails
          regionId={selectedRegionId}
          onBack={handleBack}
        />
      ) : showForm ? (
        <RegionForm
          initialData={editingRegion}
          onSubmit={editingRegion ? handleUpdate : handleCreate}
          onCancel={handleCancelForm}
          saving={saving}
        />
      ) : (
        <RegionList
          regions={regions}
          loading={loading}
          onView={handleView}
          onEdit={handleEdit}
          onToggleStatus={handleToggleStatus}
          statusUpdatingId={statusUpdatingId}
        />
      )}
    </div>
  );
}

export default RegionManagement;
