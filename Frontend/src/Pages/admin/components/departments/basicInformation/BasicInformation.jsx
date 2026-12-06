
import { useEffect, useState } from "react";

import {
  getCampuses,
  getCampusById,
} from "../../../../../services/admin/departmentService.js";

import styles from "./BasicInformation.module.css";

export default function BasicInformation({ formData, onChange }) {
  // ============================================
  // CAMPUS STATE
  // ============================================

  const [campuses, setCampuses] = useState([]);
  const [loadingCampuses, setLoadingCampuses] = useState(false);
  const [campusError, setCampusError] = useState("");

  // ============================================
  // SCHOOL STATE
  // ============================================

  const [schools, setSchools] = useState([]);
  const [loadingSchools, setLoadingSchools] = useState(false);
  const [schoolError, setSchoolError] = useState("");

  // ============================================
  // FETCH CAMPUSES
  // ============================================

  useEffect(() => {
    let active = true;

    const fetchCampuses = async () => {
      try {
        setLoadingCampuses(true);
        setCampusError("");

        const data = await getCampuses();

        if (active) {
          setCampuses(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (active) {
          setCampusError(
            error.message || "Unable to load campuses."
          );
        }
      } finally {
        if (active) {
          setLoadingCampuses(false);
        }
      }
    };

    fetchCampuses();

    return () => {
      active = false;
    };
  }, []);

  // ============================================
  // FETCH SCHOOLS WHEN CAMPUS CHANGES
  // ============================================

  useEffect(() => {
    let active = true;

    const fetchSchools = async () => {
      if (!formData.campusId) {
        setSchools([]);
        setSchoolError("");
        return;
      }

      try {
        setLoadingSchools(true);
        setSchoolError("");
        setSchools([]);

        const campus = await getCampusById(formData.campusId);

        if (active) {
          setSchools(
            Array.isArray(campus?.schools)
              ? campus.schools
              : []
          );
        }
      } catch (error) {
        if (active) {
          setSchoolError(
            error.message || "Unable to load schools."
          );
        }
      } finally {
        if (active) {
          setLoadingSchools(false);
        }
      }
    };

    fetchSchools();

    return () => {
      active = false;
    };
  }, [formData.campusId]);

  // ============================================
  // HANDLE CAMPUS CHANGE
  // ============================================

  const handleCampusChange = (e) => {
    const { name, value } = e.target;

    // Clear previously selected school
    onChange({
      target: {
        name: "schoolId",
        value: "",
      },
    });

    // Update selected campus
    onChange({
      target: {
        name,
        value,
      },
    });
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <section className={styles.formSection}>

      {/* Section heading */}
      <div className={styles.sectionHeader}>
        <h3>Basic Information</h3>
        <p>
          Provide the department name, code, campus, and school.
        </p>
      </div>

      <div className={styles.formGrid}>

        {/* Department Code */}
        <div className={styles.formGroup}>
          <label htmlFor="code">
            Department Code <span>*</span>
          </label>

          <input
            type="text"
            id="code"
            name="code"
            placeholder="e.g. CS"
            value={formData.code}
            onChange={onChange}
            required
          />
        </div>

        {/* Department Name */}
        <div className={styles.formGroup}>
          <label htmlFor="name">
            Department Name <span>*</span>
          </label>

          <input
            type="text"
            id="name"
            name="name"
            placeholder="e.g. Computer Science"
            value={formData.name}
            onChange={onChange}
            required
          />
        </div>

        {/* Campus Selection */}
        <div className={styles.formGroup}>
          <label htmlFor="campusId">
            Campus <span>*</span>
          </label>

          <select
            id="campusId"
            name="campusId"
            value={formData.campusId}
            onChange={handleCampusChange}
            required
            disabled={loadingCampuses || campuses.length === 0}
          >
            <option value="">
              {loadingCampuses
                ? "Loading campuses..."
                : campuses.length === 0
                  ? "No campuses available"
                  : "Select Campus"}
            </option>

            {campuses.map((campus) => (
              <option key={campus.id} value={campus.id}>
                {campus.name} ({campus.code})
              </option>
            ))}
          </select>

          {campusError && (
            <p className={styles.fieldError} role="alert">
              {campusError}
            </p>
          )}
        </div>

        {/* School Selection */}
        <div className={styles.formGroup}>
          <label htmlFor="schoolId">
            School <span>*</span>
          </label>

          <select
            id="schoolId"
            name="schoolId"
            value={formData.schoolId}
            onChange={onChange}
            required
            disabled={
              !formData.campusId ||
              loadingSchools ||
              schools.length === 0
            }
          >
            <option value="">
              {!formData.campusId
                ? "Select campus first"
                : loadingSchools
                  ? "Loading schools..."
                  : schools.length === 0
                    ? "No schools available"
                    : "Select School"}
            </option>

            {schools.map((school) => (
              <option key={school.id} value={school.id}>
                {school.name} ({school.code})
              </option>
            ))}
          </select>

          {schoolError && (
            <p className={styles.fieldError} role="alert">
              {schoolError}
            </p>
          )}
        </div>

      </div>
    </section>
  );
}
