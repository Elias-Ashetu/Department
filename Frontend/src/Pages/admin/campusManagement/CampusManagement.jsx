import { useCallback, useEffect, useState } from "react";

import {
  getCampuses,
  createCampus,
  updateCampus,
} from "../../../services/admin/campusService.js";

import CampusList from "../components/campus/campusList/CampusList.jsx";
import CampusForm from "../components/campus/campusForm/CampusForm.jsx";
import CampusDetails from "../components/campus/campusDetail/CampusDetail.jsx";

import styles from "./CampusManagement.module.css";

function CampusManagement() {
  const [campuses, setCampuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedCampusId, setSelectedCampusId] = useState(null);
  const [editingCampus, setEditingCampus] = useState(null);
  const fetchCampuses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getCampuses();
      setCampuses(result.data || []);
    } catch (err) {
      console.error("Fetch campuses error:", err);
      setError(err.message || "Unable to load campuses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCampuses();
  }, [fetchCampuses]);

  const handleCreate = async (campusData) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const result = await createCampus(campusData);

      setSuccess(result.message || "Campus created successfully.");
      setShowForm(false);

      await fetchCampuses();
    } catch (err) {
      console.error("Create campus error:", err);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const handleView = (campus) => {
    setSelectedCampusId(campus.id);
  };

  const handleEdit = (campus) => {
    setEditingCampus(campus);
    setShowForm(true);
    setSuccess("");
  };

  const handleUpdate = async (campusData) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const result = await updateCampus(editingCampus.id, campusData);

      setSuccess(result.message || "Campus updated successfully.");

      setEditingCampus(null);
      setShowForm(false);

      await fetchCampuses();
    } catch (err) {
      console.error("Update campus error:", err);
      throw err;
    } finally {
      setSaving(false);
    }
  };
  const handleBack = () => {
    setSelectedCampusId(null);
  };

  return (
    <div className={styles.campusManagement}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Campus Management</h1>
          <p>Manage university campuses and their departments.</p>
        </div>

        {!selectedCampusId && (
          <button
            type="button"
            className={styles.createButton}
            onClick={() => {
              setShowForm((prev) => !prev);
              setSuccess("");
            }}
          >
            {showForm ? "Close Form" : "+ Create Campus"}
          </button>
        )}
      </div>

      {success && <div className={styles.successMessage}>{success}</div>}

      {error && (
        <div className={styles.errorMessage}>
          {error}
          <button type="button" onClick={fetchCampuses}>
            Retry
          </button>
        </div>
      )}

      {selectedCampusId ? (
        <CampusDetails campusId={selectedCampusId} onBack={handleBack} />
      ) : showForm ? (
        <CampusForm
          initialData={editingCampus}
          onSubmit={editingCampus ? handleUpdate : handleCreate}
          onCancel={() => {
            setShowForm(false);
            setEditingCampus(null);
          }}
          saving={saving}
        />
      ) : (
        <CampusList
          campuses={campuses}
          loading={loading}
          onView={handleView}
          onEdit={handleEdit}
        />
      )}
    </div>
  );
}

export default CampusManagement;
