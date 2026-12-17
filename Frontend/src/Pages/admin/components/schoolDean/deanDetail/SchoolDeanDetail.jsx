
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  MapPin,
  RefreshCw,
  UserCheck,
  AlertCircle,
} from "lucide-react";

import { getSchoolDeanById } from "../../../../../services/admin/schoolService.js";

import styles from "./SchoolDeanDetail.module.css";

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

function SchoolDeanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [dean, setDean] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDeanDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getSchoolDeanById(id);

      if (!result.data) {
        throw new Error("Dean information was not returned.");
      }

      setDean(result.data);
    } catch (error) {
      setError(error.message || "Failed to fetch dean details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDeanDetails();
  }, [fetchDeanDetails]);

  if (loading) {
    return (
      <div className={styles.loading}>
        <RefreshCw className={styles.spinner} size={22} />
        <p>Loading dean information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorState}>
        <AlertCircle size={22} />
        <p>{error}</p>
        <button onClick={fetchDeanDetails}>Try Again</button>
        <button onClick={() => navigate("/admin/school-deans")}>
          Back to Deans
        </button>
      </div>
    );
  }

  if (!dean) return null;

  const employee = dean.employeeProfile;
  const assignments = dean.schoolDeanAssignments || [];

  const activeAssignment = assignments.find(
    (assignment) => assignment.status === "ACTIVE"
  );

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <button
          className={styles.backButton}
          onClick={() => navigate("/admin/school-deans")}
        >
          <ArrowLeft size={18} />
          Back to Dean Management
        </button>

        <div className={styles.headerContent}>
          <div>
            <h1>Dean Details</h1>
            <p>View dean profile and school assignment information.</p>
          </div>

          {!activeAssignment && dean.isActive && (
            <button
              className={styles.assignButton}
              onClick={() => navigate(`/admin/school-deans/${id}/assign`)}
            >
              <UserCheck size={18} />
              Assign School Dean
            </button>
          )}
        </div>
      </div>

      {/* Profile */}
      <section className={styles.profileSection}>
        <div className={styles.avatar}>
          <UserRound size={32} />
        </div>

        <div className={styles.profileInfo}>
          <h2>{dean.name}</h2>
          <p>{employee?.jobTitle || "Dean"}</p>
          <span
            className={
              dean.isActive ? styles.activeBadge : styles.inactiveBadge
            }
          >
            {dean.isActive ? "Active Account" : "Inactive Account"}
          </span>
        </div>
      </section>

      {/* Personal Information */}
      <section className={styles.section}>
        <h3>
          <UserRound size={19} />
          Personal Information
        </h3>

        <div className={styles.infoGrid}>
          <InfoItem icon={<UserRound />} label="Full Name" value={dean.name} />
          <InfoItem icon={<Mail />} label="Email" value={dean.email} />
          <InfoItem icon={<UserRound />} label="Username" value={dean.username} />
          <InfoItem
            icon={<CalendarDays />}
            label="Account Created"
            value={formatDate(dean.createdAt)}
          />
        </div>
      </section>

      {/* Employee Information */}
      <section className={styles.section}>
        <h3>
          <BriefcaseBusiness size={19} />
          Employee Information
        </h3>

        {employee ? (
          <div className={styles.infoGrid}>
            <InfoItem
              icon={<BriefcaseBusiness />}
              label="Employee ID"
              value={employee.employeeId}
            />
            <InfoItem
              icon={<Phone />}
              label="Phone"
              value={employee.phone}
            />
            <InfoItem
              icon={<BriefcaseBusiness />}
              label="Job Title"
              value={employee.jobTitle}
            />
            <InfoItem
              icon={<MapPin />}
              label="Office"
              value={employee.office}
            />
          </div>
        ) : (
          <p className={styles.emptyMessage}>
            No employee profile information available.
          </p>
        )}
      </section>

      {/* School Assignment */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3>
            <Building2 size={19} />
            School Assignment
          </h3>

          <span className={styles.countBadge}>
            {assignments.length} {assignments.length === 1 ? "Assignment" : "Assignments"}
          </span>
        </div>

        {assignments.length > 0 ? (
          <div className={styles.assignmentList}>
            {assignments.map((assignment) => (
              <div key={assignment.id} className={styles.assignmentItem}>
                <div className={styles.assignmentTop}>
                  <div>
                    <h4>{assignment.school?.name || "Unknown School"}</h4>
                    <p>{assignment.school?.code || "No school code"}</p>
                  </div>

                  <span
                    className={
                      assignment.status === "ACTIVE"
                        ? styles.activeBadge
                        : styles.inactiveBadge
                    }
                  >
                    {assignment.status}
                  </span>
                </div>

                <div className={styles.assignmentDetails}>
                  <InfoItem
                    icon={<BriefcaseBusiness />}
                    label="Assignment Type"
                    value={assignment.assignmentType}
                  />

                  <InfoItem
                    icon={<CalendarDays />}
                    label="Start Date"
                    value={formatDate(assignment.startDate)}
                  />

                  <InfoItem
                    icon={<CalendarDays />}
                    label="End Date"
                    value={formatDate(assignment.endDate)}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <Building2 size={28} />
            <p>No school assignment found for this dean.</p>

            {dean.isActive && (
              <button
                onClick={() => navigate(`/admin/school-deans/${id}/assign`)}
              >
                Assign School Dean
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div className={styles.infoItem}>
      <div className={styles.infoIcon}>{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value || "Not available"}</strong>
      </div>
    </div>
  );
}

export default SchoolDeanDetail;
