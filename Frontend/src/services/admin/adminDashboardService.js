
const API_URL = "https://department-selection-backend.onrender.com/api/admin/dashboard";

// GET: Retrieve admin dashboard statistics
export const getAdminDashboard = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to fetch dashboard statistics."
    );
  }

  return result;
};
