
import styles from "./SchoolPagination.module.css";

function SchoolPagination({ pagination, onPageChange }) {
  const { page, totalPages, total } = pagination;

  return (
    <div className={styles.pagination}>
      <p>
        Page {page} of {totalPages} ({total} schools)
      </p>

      <div className={styles.paginationButtons}>
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default SchoolPagination;
