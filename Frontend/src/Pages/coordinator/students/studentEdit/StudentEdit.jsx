
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  UserRound,
  GraduationCap,
  Mail,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import {
  getStudentById,
  getRegions,
  updateStudent,
} from "../../../../services/coordinator/coordinatorServices";

import "./StudentEdit.css";

const initialFormData = {
  name: "",
  gender: "",
  universityStudentId: "",
  enrollmentYear: "",
  regionId: "",
  email: "",
  emailType: "",
};

function StudentEditPage() {
  const { universityStudentId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialFormData);
  const [regions, setRegions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch student and regions
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [student, regionsData] = await Promise.all([
          getStudentById(universityStudentId),
          getRegions(),
        ]);

        if (!isMounted) return;

        setRegions(regionsData);

        setFormData({
          name: student.user?.name || "",
          gender: student.gender || "",
          universityStudentId: student.universityStudentId || "",
          enrollmentYear: student.enrollmentYear || "",
          regionId: student.region?.id || "",
          email: student.user?.email || "",
          emailType: student.emailType || "",
        });
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load student information.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [universityStudentId]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Submit form
  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      gender: formData.gender,
      regionId: formData.regionId,
      enrollmentYear: Number(formData.enrollmentYear),
      emailType: formData.emailType,
    };

    await updateStudent(universityStudentId, payload);

    setSuccess("Student information updated successfully.");
  } catch (err) {
    setError(err.message || "Failed to update student information.");
  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return (
      <div className="student-edit-page student-edit-loading">
        <LoaderCircle className="loading-spinner" size={28} />
        <p>Loading student information...</p>
      </div>
    );
  }

  if (error && !formData.universityStudentId) {
    return (
      <div className="student-edit-page">
        <div className="student-edit-error">
          <p>{error}</p>
          <Link to="/coordinator/students" className="student-edit-back">
            <ArrowLeft size={16} />
            Back to Students
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="student-edit-page">
      {/* Header */}
      <div className="student-edit-header">
        <div>
          <Link
            to={`/coordinator/students/${encodeURIComponent(universityStudentId)}`}
            className="student-edit-back"
          >
            <ArrowLeft size={16} />
            Back to Student Details
          </Link>

          <h1>Edit Student</h1>
          <p>Update student information and registration details.</p>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="student-edit-error">
          {error}
        </div>
      )}

      {success && (
        <div className="student-edit-success">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="student-edit-form">
        {/* Personal Information */}
        <section className="student-edit-section">
          <div className="student-edit-section-heading">
            <div className="student-edit-section-icon">
              <UserRound size={20} />
            </div>

            <div>
              <h2>Personal Information</h2>
              <p>Basic information about the student.</p>
            </div>
          </div>

          <div className="student-edit-grid">
            <div className="student-edit-field">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter student's full name"
                required
              />
            </div>

            <div className="student-edit-field">
              <label htmlFor="gender">Gender</label>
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
          </div>
        </section>

        {/* Student Information */}
        <section className="student-edit-section">
          <div className="student-edit-section-heading">
            <div className="student-edit-section-icon">
              <GraduationCap size={20} />
            </div>

            <div>
              <h2>Student Information</h2>
              <p>University identification and enrollment details.</p>
            </div>
          </div>

          <div className="student-edit-grid">
            <div className="student-edit-field">
              <label htmlFor="universityStudentId">
                University Student ID
              </label>

              <input
                id="universityStudentId"
                name="universityStudentId"
                type="text"
                value={formData.universityStudentId}
                readOnly
              />

              <small>Official student ID cannot be changed here.</small>
            </div>

            <div className="student-edit-field">
              <label htmlFor="enrollmentYear">Enrollment Year</label>
              <input
                id="enrollmentYear"
                name="enrollmentYear"
                type="number"
                min="2000"
                value={formData.enrollmentYear}
                onChange={handleChange}
                required
              />
            </div>

            <div className="student-edit-field">
              <label htmlFor="regionId">Region</label>
              <select
                id="regionId"
                name="regionId"
                value={formData.regionId}
                onChange={handleChange}
                required
              >
                <option value="">Select region</option>

                {regions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="student-edit-section">
          <div className="student-edit-section-heading">
            <div className="student-edit-section-icon">
              <Mail size={20} />
            </div>

            <div>
              <h2>Contact Information</h2>
              <p>Student email and contact details.</p>
            </div>
          </div>

          <div className="student-edit-grid">
            <div className="student-edit-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
              />
            </div>

            <div className="student-edit-field">
              <label htmlFor="emailType">Email Type</label>
              <select
                id="emailType"
                name="emailType"
                value={formData.emailType}
                onChange={handleChange}
              >
                <option value="">Select email type</option>
                <option value="UNIVERSITY">University</option>
                <option value="PERSONAL">Personal</option>
              </select>
            </div>
          </div>
        </section>

        

        {/* Actions */}
        <div className="student-edit-actions">
          <Link
            to={`/coordinator/students/${encodeURIComponent(universityStudentId)}`}
            className="student-edit-cancel-btn"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="student-edit-save-btn"
            disabled={saving}
          >
            {saving ? (
              <>
                <LoaderCircle size={17} className="loading-spinner" />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default StudentEditPage;
