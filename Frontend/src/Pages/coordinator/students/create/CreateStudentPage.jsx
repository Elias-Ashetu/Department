
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getRegions } from "../../../../services/services"; 
import "./CreateStudentPage.css";
import CreateStudentForm from "./CreateStudentForm";

const initialFormData = {
  studentId: "",
  fullName: "",
  gender: "",
  enrollmentYear: new Date().getFullYear(),
  regionId: "",
};

const CreateStudentPage = () => {
  const navigate = useNavigate();
  

  const [formData, setFormData] = useState(initialFormData);
  const [regions, setRegions] = useState([]);
  const [loadingRegions, setLoadingRegions] = useState(true);
  

  // Fetch available regions
  useEffect(() => {
    let isMounted = true;

    const fetchRegions = async () => {
      try {
        const result = await getRegions({ isActive: true });
        console.log("region: ", result)
        if (isMounted) {
          setRegions(result || []);
        }
      } catch (err) {
        console.error("Failed to load regions:", err);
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


  const handleCancel = () => {
    navigate("/coordinator/students");
  };
  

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

      {/* Form */}
      <CreateStudentForm 
        formData={formData} 
        setFormData={setFormData}
        regions={regions}
        loadingRegions={loadingRegions}
        handleCancel={handleCancel}
      />

      
    </div>
  );
};

export default CreateStudentPage;
