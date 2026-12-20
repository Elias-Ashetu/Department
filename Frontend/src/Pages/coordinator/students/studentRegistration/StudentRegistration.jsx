import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { getRegions } from "../../../../services/coordinator/coordinatorServices";

import StudentForm from
  "../../components/studentRegistration/studentForm/StudentForm";

import "./StudentRegistration.css";

const initialFormData = {
  studentId: "",
  fullName: "",
  gender: "",
  enrollmentYear: new Date().getFullYear(),
  regionId: "",
};

const StudentRegistration = () => {
  const navigate = useNavigate();

  // =========================
  // Form State
  // =========================

  const [formData, setFormData] = useState(initialFormData);

  // =========================
  // Region State
  // =========================

  const [regions, setRegions] = useState([]);
  const [loadingRegions, setLoadingRegions] = useState(true);

  // =========================
  // Fetch Available Regions
  // =========================

  useEffect(() => {
    let isMounted = true;

    const fetchRegions = async () => {
      try {
        const result = await getRegions({
          isActive: true,
        });

        if (isMounted) {
          setRegions(result || []);
        }
      } catch (error) {
        if (isMounted) {
          console.error("Failed to load regions:", error);
        }
      } finally {
        if (isMounted) {
          setLoadingRegions(false);
        }
      }
    };

    fetchRegions();

    return () => {
      isMounted = false;
    };
  }, []);

  // =========================
  // Navigation
  // =========================

  const handleCancel = () => {
    navigate("/coordinator/students");
  };

  // =========================
  // Render
  // =========================

  return (
    <div className="create-student-page">

      {/* Page Header */}
      <div className="create-student-header">
        <div className="create-student-heading">

          <button
            type="button"
            className="back-btn"
            onClick={handleCancel}
          >
            <ArrowLeft size={18} />
            Back to Students
          </button>

          <div>
            <h1>Register New Student</h1>

            <p>
              Enter the student's official information to create
              a student profile and account.
            </p>
          </div>

        </div>
      </div>

      {/* Student Registration Form */}
      <StudentForm
        formData={formData}
        setFormData={setFormData}
        regions={regions}
        loadingRegions={loadingRegions}
        handleCancel={handleCancel}
      />

    </div>
  );
};

export default StudentRegistration;