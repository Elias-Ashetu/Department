
import { useState } from "react";
import { Building2, Users } from "lucide-react";

import Department from "./department/Department.jsx";
import DepartmentHead from "./departmentHead/DepartmentHead.jsx";

import styles from "./DepartmentManagement.module.css";

function DepartmentManagement() {
  const [activeTab, setActiveTab] = useState("departments");

  return (
    <div className={styles.departmentManagement}>

      {/* Page Header */}
      <div className={styles.pageHeader}>
        <h1>Department Management</h1>
        <p>
          Manage university departments and Department Head assignments.
        </p>
      </div>

      {/* Management Navigation Buttons */}
      <div className={styles.navigation}>
        <button
          type="button"
          className={
            activeTab === "departments"
              ? `${styles.navButton} ${styles.activeButton}`
              : styles.navButton
          }
          onClick={() => setActiveTab("departments")}
          aria-pressed={activeTab === "departments"}
        >
          <Building2 size={18} />
          <span>Departments</span>
        </button>

        <button
          type="button"
          className={
            activeTab === "heads"
              ? `${styles.navButton} ${styles.activeButton}`
              : styles.navButton
          }
          onClick={() => setActiveTab("heads")}
          aria-pressed={activeTab === "heads"}
        >
          <Users size={18} />
          <span>Department Heads</span>
        </button>
      </div>

      {/* Active Section */}
      <div className={styles.tabContent}>
        {activeTab === "departments" && <Department />}
        {activeTab === "heads" && <DepartmentHead />}
      </div>

    </div>
  );
}

export default DepartmentManagement;
