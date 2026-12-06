
import {
  Users,
  GraduationCap,
  ClipboardList,
  Building2,
  Network,
  ShieldCheck,
} from "lucide-react";

import styles from "./RoleFilter.module.css";

const roles = [
  { label: "All", value: "", icon: Users },
  { label: "Dean", value: "DEAN", icon: GraduationCap },
  {
    label: "Coordinator",
    value: "COORDINATOR",
    icon: ClipboardList,
  },
  {
    label: "Department Head",
    value: "DEPARTMENT_HEAD",
    icon: Building2,
  },
  {
    label: "Scientific Directorate",
    value: "SCIENTIFIC_DIRECTOR",
    icon: Network,
  },
  { label: "Admin", value: "ADMIN", icon: ShieldCheck },
];

export default function RoleFilter({
  selectedRole,
  onRoleChange,
}) {
  return (
    <div className={styles.section}>
      <div className={styles.heading}>
        <Users size={18} />
        <h3>Filter by Role</h3>
      </div>

      <div className={styles.buttons}>
        {roles.map((role) => {
          const Icon = role.icon;
          const isActive = selectedRole === role.value;

          return (
            <button
              key={role.value || "ALL"}
              type="button"
              className={
                isActive
                  ? `${styles.button} ${styles.active}`
                  : styles.button
              }
              onClick={() => onRoleChange(role.value)}
            >
              <Icon size={16} />
              <span>{role.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
