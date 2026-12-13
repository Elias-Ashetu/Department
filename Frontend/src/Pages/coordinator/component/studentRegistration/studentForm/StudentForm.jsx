import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createStudent } from "../../../../../services/coordinator/coordinatorServices";
import { UserPlus, Info, User, ShieldCheck } from "lucide-react"
import "./StudentForm.css";

      
const CreateStudentForm = ({ 
    formData,
    setFormData,
    regions,
    loadingRegions,
    handleCancel
}) => {
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "enrollmentYear" ? value : value,
    }));

    setError("");
  };

  // Submit student information
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.studentId?.trim() ||
      !formData.fullName?.trim() ||
      !formData.gender ||
      !formData.enrollmentYear ||
      !formData.regionId
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (formData.email && !formData.emailType) {
      setError("Please select an email type.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        universityStudentId: formData.studentId?.trim(),
        name: formData.fullName?.trim(),
        gender: formData.gender,
        enrollmentYear: Number(formData.enrollmentYear),
        regionId: formData.regionId,
      };

      console.log(payload)

      await createStudent(payload);

      navigate("/coordinator/students");
    } catch (err) {
      console.error("Failed to create student:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to create student. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  
  return (
    <form className="create-student-form" onSubmit={handleSubmit}>
      {/* Personal Information */}
      <section className="form-section">
        <div className="form-section-header">
          <div className="form-section-icon">
            <User size={20} />
          </div>

          <div>
            <h2>Personal Information</h2>
            <p>Enter the student's official university information.</p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="studentId">
              University Student ID <span>*</span>
            </label>

            <input
              id="studentId"
              name="studentId"
              type="text"
              placeholder="e.g. WU/1234/16"
              value={formData.studentId}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="fullName">
              Full Name <span>*</span>
            </label>

            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Enter student's full name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="gender">
              Gender <span>*</span>
            </label>

            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
            >
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="enrollmentYear">
              Enrollment Year <span>*</span>
            </label>

            <input
              id="enrollmentYear"
              name="enrollmentYear"
              type="number"
              min="2000"
              max="2100"
              placeholder="e.g. 2024"
              value={formData.enrollmentYear}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="regionId">
              Region <span>*</span>
            </label>

            <select
              id="regionId"
              name="regionId"
              value={formData.regionId}
              onChange={handleChange}
              disabled={loadingRegions}
              required
            >
              <option value="">
                {loadingRegions ? "Loading regions..." : "Select region"}
              </option>

              {regions.map((region) => (
                <option key={region.id} value={region.id}>
                  {region.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

     

      {/* Account Creation Information */}
      <section className="account-info-section">
        <div className="account-info-header">
          <div className="account-info-icon">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2>Automatic Account Generation</h2>
            <p>
              The system will automatically create the student's login
              credentials.
            </p>
          </div>
        </div>

        <div className="account-info-content">
          <div className="account-info-item">
            <span className="info-number">1</span>
            <p>
              <strong>Username:</strong> The University Student ID will be used
              as the username.
            </p>
          </div>

          <div className="account-info-item">
            <span className="info-number">2</span>
            <p>
              <strong>Temporary Password:</strong> The system automatically
              generates a random temporary password.
            </p>
          </div>

          <div className="account-info-item">
            <span className="info-number">3</span>
            <p>
              <strong>First Login:</strong> The student must change the
              temporary password during their first login.
            </p>
          </div>

          <div className="account-info-item">
            <span className="info-number">4</span>
            <p>
              <strong>Account Activation:</strong> The Coordinator verifies the
              student's identity and privately provides the temporary password
              in person.
            </p>
          </div>
        </div>

        <div className="account-info-notice">
          <Info size={18} />
          <p>
            The Coordinator cannot choose or retrieve the generated temporary
            password after it has been issued.
          </p>
        </div>
      </section>

      {/* Error Message */}
      {error && (
        <div className="form-error-message" role="alert">
          {error}
        </div>
      )}

      {/* Form Actions */}
      <div className="form-actions">
        <button
          type="button"
          className="cancel-form-btn"
          onClick={handleCancel}
          disabled={submitting}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="submit-student-btn"
          disabled={submitting}
        >
          <UserPlus size={18} />
          {submitting ? "Creating Student..." : "Create Student Account"}
        </button>
      </div>
    </form>
  );
};

export default CreateStudentForm;
