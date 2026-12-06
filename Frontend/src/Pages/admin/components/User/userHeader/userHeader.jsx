
import { UserPlus } from "lucide-react";
import styles from "./userHeader.module.css";

export default function UserHeader({ onCreateUser }) {
  return (
    <div className={styles.header}>
      <div className={styles.headerText}>
        <h1>User Management</h1>
        <p>Create, search, and manage university user accounts.</p>
      </div>

      <button
        type="button"
        onClick={onCreateUser}
        className={styles.addButton}
      >
        <UserPlus size={18} />
        <span>Create User</span>
      </button>
    </div>
  );
}
