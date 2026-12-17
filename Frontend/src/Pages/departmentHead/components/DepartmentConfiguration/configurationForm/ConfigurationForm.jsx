
import {
  AlertCircle,
  ClipboardList,
  ListChecks,
  Plus,
  RefreshCw,
  Send,
  Trash2,
} from "lucide-react";

import styles from "./ConfigurationForm.module.css";

const ConfigurationForm = ({
  formData,
  requirements,
  periods,
  department,
  periodError,
  formError,
  submitting,
  onInputChange,
  onAddRequirement,
  onUpdateRequirement,
  onRemoveRequirement,
  onSubmit,
  onCancel,
}) => {
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      {formError && (
        <div className={styles.formError}>
          <AlertCircle size={18} />
          <span>{formError}</span>
        </div>
      )}

      <div className={styles.formSectionTitle}>
        <ClipboardList size={19} />
        <h3>Configuration Details</h3>
      </div>

      <div className={styles.formGrid}>
        <div className={styles.formGroup}>
          <label htmlFor="selectionPeriodId">
            Selection Period <span>*</span>
          </label>

          <select
            id="selectionPeriodId"
            name="selectionPeriodId"
            value={formData.selectionPeriodId}
            onChange={onInputChange}
            required
            disabled={periods.length === 0}
          >
            <option value="">Select selection period</option>

            {periods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.name}
                {period.academicYear?.name
                  ? ` - ${period.academicYear.name}`
                  : ""}
                {period.status ? ` (${period.status})` : ""}
              </option>
            ))}
          </select>

          {periodError && <small>{periodError}</small>}
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="departmentName">Department</label>

          <input
            id="departmentName"
            value={department?.name || ""}
            readOnly
            placeholder="Assigned department"
          />

          <small>
            Retrieved from your active department assignment.
          </small>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="proposedCapacity">
            Proposed Capacity <span>*</span>
          </label>

          <input
            id="proposedCapacity"
            name="proposedCapacity"
            type="number"
            min="1"
            step="1"
            placeholder="Example: 100"
            value={formData.proposedCapacity}
            onChange={onInputChange}
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="femaleQuotaPercentage">
            Female Quota Percentage <span>*</span>
          </label>

          <input
            id="femaleQuotaPercentage"
            name="femaleQuotaPercentage"
            type="number"
            min="0"
            max="100"
            step="0.01"
            placeholder="Example: 30"
            value={formData.femaleQuotaPercentage}
            onChange={onInputChange}
            required
          />

          <small>Enter a value between 0 and 100.</small>
        </div>
      </div>

      <div className={styles.requirementsHeader}>
        <div>
          <h3>Eligibility Requirements</h3>
          <p>
            Add additional qualification requirements if needed.
            This section is optional.
          </p>
        </div>

        <button
          type="button"
          className={styles.addRequirementButton}
          onClick={onAddRequirement}
        >
          <Plus size={16} />
          Add Requirement
        </button>
      </div>

      {requirements.length === 0 && (
        <div className={styles.emptyRequirements}>
          <ListChecks size={24} />
          <p>No additional eligibility requirements.</p>
          <span>
            You can create the configuration without adding requirements.
          </span>
        </div>
      )}

      {requirements.map((requirement, index) => (
        <div className={styles.requirementCard} key={index}>
          <div className={styles.requirementCardHeader}>
            <h4>Requirement {index + 1}</h4>

            <button
              type="button"
              className={styles.removeRequirementButton}
              onClick={() => onRemoveRequirement(index)}
            >
              <Trash2 size={17} />
              Remove
            </button>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>
                Requirement Group <span>*</span>
              </label>
              <input
                value={requirement.requirementGroup}
                onChange={(event) =>
                  onUpdateRequirement(
                    index,
                    "requirementGroup",
                    event.target.value
                  )
                }
                placeholder="Example: HEALTH_SCIENCE"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>
                Qualification Type <span>*</span>
              </label>
              <input
                value={requirement.qualificationType}
                onChange={(event) =>
                  onUpdateRequirement(
                    index,
                    "qualificationType",
                    event.target.value
                  )
                }
                placeholder="Example: DIPLOMA"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>
                Field of Study <span>*</span>
              </label>
              <input
                value={requirement.fieldOfStudy}
                onChange={(event) =>
                  onUpdateRequirement(
                    index,
                    "fieldOfStudy",
                    event.target.value
                  )
                }
                placeholder="Example: Nursing"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>
                Matching Rule <span>*</span>
              </label>
              <input
                value={requirement.matchingRule}
                onChange={(event) =>
                  onUpdateRequirement(
                    index,
                    "matchingRule",
                    event.target.value
                  )
                }
                placeholder="Example: RELATED"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Description</label>
              <textarea
                rows="3"
                value={requirement.description}
                onChange={(event) =>
                  onUpdateRequirement(
                    index,
                    "description",
                    event.target.value
                  )
                }
                placeholder="Explain the eligibility requirement..."
              />
            </div>

            <div className={styles.mandatoryControl}>
              <label>
                <input
                  type="checkbox"
                  checked={requirement.isMandatory}
                  onChange={(event) =>
                    onUpdateRequirement(
                      index,
                      "isMandatory",
                      event.target.checked
                    )
                  }
                />
                This requirement is mandatory
              </label>
            </div>
          </div>
        </div>
      ))}

      <div className={styles.formActions}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>

        <button
          type="submit"
          className={styles.submitButton}
          disabled={
            submitting ||
            !department?.id ||
            periods.length === 0
          }
        >
          {submitting ? (
            <>
              <RefreshCw size={17} className={styles.spinner} />
              Creating...
            </>
          ) : (
            <>
              <Send size={17} />
              Create Configuration
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default ConfigurationForm;
