
import { useEffect, useState } from "react";

import {
  getCampuses,
  getSchools,
} from "../../../../../services/admin/departmentService.js";

import styles from "./BasicInformation.module.css";

export default function BasicInformation({ formData, onChange }) {
  const [campuses, setCampuses] = useState([]);
  const [schools, setSchools] = useState([]);

  const [loadingCampuses, setLoadingCampuses] = useState(false);
  const [loadingSchools, setLoadingSchools] = useState(false);

  const [campusError, setCampusError] = useState("");
  const [schoolError, setSchoolError] = useState("");

  // Fetch all campuses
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
          setCampusError(error.message || "Unable to load campuses.");
        }
      } finally {
        if (active) setLoadingCampuses(false);
      }
    };

    fetchCampuses();

    return () => {
      active = false;
    };
  }, []);

  // Fetch all schools independently of campus selection
  useEffect(() => {
    let active = true;

    const fetchSchools = async () => {
      try {
        setLoadingSchools(true);
        setSchoolError("");

        const data = await getSchools();

        if (active) {
          setSchools(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (active) {
          setSchoolError(error.message || "Unable to load schools.");
        }
      } finally {
        if (active) setLoadingSchools(false);
      }
    };

    fetchSchools();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className={styles.formSection}>
      <div className={styles.sectionHeader}>
        <h3>Basic Information</h3>
        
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
            onChange={onChange}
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
            disabled={loadingSchools || schools.length === 0}
          >
            <option value="">
              {loadingSchools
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
