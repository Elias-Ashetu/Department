
import { useEffect, useState } from "react";

import {
  Search,
  MapPin,
  GraduationCap,
  Building2,
  Eye,
} from "lucide-react";

import { getSchools } from "../../../../../services/admin/schoolService.js";

import styles from "./DepartmentList.module.css";

function DepartmentList({
  departments,
  loading,
  error,
  onViewDetails,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCampus, setSelectedCampus] = useState("all");
  const [selectedSchool, setSelectedSchool] = useState("all");

  const [schools, setSchools] = useState([]);
  const [loadingSchools, setLoadingSchools] = useState(false);
  const [schoolError, setSchoolError] = useState("");

  // ============================================
  // FETCH ALL SCHOOLS
  // ============================================

  useEffect(() => {
    let active = true;

    const fetchSchools = async () => {
      try {
        setLoadingSchools(true);
        setSchoolError("");

        const result = await getSchools({
          page: 1,
          limit: 100,
        });

        if (active) {
          setSchools(
            Array.isArray(result.data) ? result.data : []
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
  }, []);

  // ============================================
  // GET UNIQUE CAMPUSES
  // ============================================

  const campuses = [
    ...new Map(
      departments
        .map((department) => {
          const id = department.campusId || department.campus?.id;
          const name =
            department.campus?.name || department.campusName;

          return id && name ? [id, { id, name }] : null;
        })
        .filter(Boolean)
    ).values(),
  ];

  // ============================================
  // FILTER DEPARTMENTS
  // ============================================

  const filteredDepartments = departments.filter((department) => {
    const search = searchTerm.toLowerCase().trim();

    const campusId =
      department.campusId || department.campus?.id;

    const schoolId =
      department.schoolId || department.school?.id;

    const searchableFields = [
      department.name,
      department.code,
      department.campus?.name,
      department.campusName,
      department.school?.name,
      department.schoolName,
    ];

    const matchesSearch = searchableFields.some((field) =>
      String(field || "").toLowerCase().includes(search)
    );

    const matchesCampus =
      selectedCampus === "all" ||
      campusId === selectedCampus;

    const matchesSchool =
      selectedSchool === "all" ||
      schoolId === selectedSchool;

    return matchesSearch && matchesCampus && matchesSchool;
  });

  // ============================================
  // HANDLE CAMPUS CHANGE
  // ============================================

  const handleCampusChange = (e) => {
    setSelectedCampus(e.target.value);
    setSelectedSchool("all");
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (loading) {
    return (
      <div className={styles.message}>
        Loading departments...
      </div>
    );
  }

  // ============================================
  // ERROR STATE
  // ============================================

  if (error) {
    return (
      <div className={styles.error}>
        {error}
      </div>
    );
  }

  // ============================================
  // EMPTY STATE
  // ============================================

  if (!departments.length) {
    return (
      <div className={styles.emptyState}>
        <Building2 size={32} />
        <h3>No departments found</h3>
        <p>Create your first department to get started.</p>
      </div>
    );
  }

  return (
    <div className={styles.departmentList}>
      {/* SEARCH AND FILTER SECTION */}

      <div className={styles.filterCard}>
        <div className={styles.filterHeader}>
          <div className={styles.filterTitle}>
            <Building2 size={19} />
            <h3>Find Departments</h3>
          </div>

          <p>
            Search and filter departments by campus or school.
          </p>
        </div>

        <div className={styles.filterContainer}>
          {/* Search Input */}

          <div className={styles.searchGroup}>
            <label htmlFor="department-search">
              Search Departments
            </label>

            <div className={styles.inputWrapper}>
              <Search size={17} />

              <input
                id="department-search"
                type="search"
                placeholder="Search by name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </div>

          {/* Campus Filter */}

          <div className={styles.filterGroup}>
            <label htmlFor="campus-filter">
              <MapPin size={15} />
              Campus
            </label>

            <select
              id="campus-filter"
              value={selectedCampus}
              onChange={handleCampusChange}
              className={styles.filterSelect}
            >
              <option value="all">All Campuses</option>

              {campuses.map((campus) => (
                <option key={campus.id} value={campus.id}>
                  {campus.name}
                </option>
              ))}
            </select>
          </div>

          {/* School Filter */}

          <div className={styles.filterGroup}>
            <label htmlFor="school-filter">
              <GraduationCap size={16} />
              School
            </label>

            <select
              id="school-filter"
              value={selectedSchool}
              onChange={(e) => setSelectedSchool(e.target.value)}
              className={styles.filterSelect}
              disabled={loadingSchools || schools.length === 0}
            >
              <option value="all">
                {loadingSchools
                  ? "Loading schools..."
                  : schools.length === 0
                    ? "No schools available"
                    : "All Schools"}
              </option>

              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.name}
                </option>
              ))}
            </select>

            {schoolError && (
              <p className={styles.error} role="alert">
                {schoolError}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* RESULT COUNT */}

      <div className={styles.resultCount}>
        <span>
          Showing <strong>{filteredDepartments.length}</strong> of{" "}
          <strong>{departments.length}</strong> departments
        </span>
      </div>

      {/* DEPARTMENT TABLE */}

      {filteredDepartments.length === 0 ? (
        <div className={styles.emptyState}>
          <Search size={30} />
          <h3>No matching departments</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <div className={styles.tableCard}>
          <div className={styles.tableWrapper}>
            <table className={styles.departmentTable}>
              <thead>
                <tr>
                  <th>Department Code</th>
                  <th>Department Name</th>
                  <th>Campus</th>
                  <th>School</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredDepartments.map((department) => (
                  <tr key={department.id}>
                    <td>
                      <span className={styles.departmentCode}>
                        {department.code || "-"}
                      </span>
                    </td>

                    <td className={styles.departmentName}>
                      {department.name || "-"}
                    </td>

                    <td>
                      {department.campus?.name ||
                        department.campusName ||
                        "-"}
                    </td>

                    <td>
                      {department.school?.name ||
                        department.schoolName ||
                        "-"}
                    </td>

                    <td>
                      <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() => onViewDetails(department.id)}
                        aria-label={`View ${department.name} details`}
                      >
                        <Eye size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default DepartmentList;
