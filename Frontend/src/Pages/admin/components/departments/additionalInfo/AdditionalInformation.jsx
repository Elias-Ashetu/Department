
import styles from "./AdditionalInformation.module.css";

export default function AdditionalInformation({ formData, onChange }) {
  const fields = [
    {
      name: "description",
      label: "Description",
      placeholder: "Describe the department and its academic focus...",
      rows: 4,
    },
    {
      name: "vision",
      label: "Vision",
      placeholder: "What is the long-term vision of this department?",
      rows: 3,
    },
    {
      name: "mission",
      label: "Mission",
      placeholder: "Describe the department's mission and purpose...",
      rows: 3,
    },
    {
      name: "objectives",
      label: "Objectives",
      placeholder: "Outline the department's main objectives...",
      rows: 4,
    },
  ];

  return (
    <section className={styles.formSection}>
      {/* Section heading */}
      <div className={styles.sectionHeader}>
        <h3>Additional Information</h3>
        <p>
          Provide additional details about the department.
          All fields in this section are optional.
        </p>
      </div>

      {/* Additional information fields */}
      <div className={styles.additionalGrid}>
        {fields.map((field) => (
          <div
            className={styles.formGroup}
            key={field.name}
          >
            <label htmlFor={field.name}>
              {field.label}
              <span className={styles.optional}>Optional</span>
            </label>

            <textarea
              id={field.name}
              name={field.name}
              rows={field.rows}
              placeholder={field.placeholder}
              value={formData[field.name] || ""}
              onChange={onChange}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
