
import styles from "./AllocationStatCard.module.css";

function AllocationStatCard({ title, value, icon: Icon, color }) {
  return (
    <div className={styles.card}>
      <div className={`${styles.icon} ${styles[color]}`}>
        <Icon size={21} />
      </div>

      <div>
        <p>{title}</p>
        <h3>{value}</h3>
      </div>
    </div>
  );
}

export default AllocationStatCard;
