
import { Search } from "lucide-react";
import styles from "./Usersearch.module.css";

export default function UserSearch({ search, setSearch }) {
  return (
    <div className={styles.searchBox}>
      <Search className={styles.searchIcon} />

      <input
        type="search"
        placeholder="Search by name, email, or username..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search users"
      />
    </div>
  );
}
