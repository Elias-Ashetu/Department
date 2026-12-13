
import "./StudentStatCard.css";

const StudentStatCard = ({ stat }) => {
  const Icon = stat.icon;

  return (
    <div className="student-stat-card">
      <div className="student-stat-icon">
        <Icon size={22} strokeWidth={2} />
      </div>

      <div className="student-stat-content">
        <p className="student-stat-label">{stat.label}</p>
        <h3 className="student-stat-value">{stat.value}</h3>
      </div>
    </div>
  );
};

export default StudentStatCard;
