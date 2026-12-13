import { Navigate, useLocation } from "react-router-dom";

/**
 * ProtectedRoute - Component to protect routes that require authentication
 * @param {Object} props
 * @param {React.Component} props.children - The component to render if authenticated
 * @param {string} props.userType - Type of user: 'customer', 'staff', or 'admin'
 * @param {string} props.redirectTo - Path to redirect if not authenticated (default: based on userType)
 */
function ProtectedRoute({ children, userType = "customer", redirectTo = null }) {
  const location = useLocation();
  
  // Determine which localStorage key and redirect path to use
  let storageKey;
  let defaultRedirect;
  
  switch (userType) {
    case "customer":
      storageKey = "customer";
      defaultRedirect = "/customerlogin";
      break;
    case "staff":
      storageKey = "staff";
      defaultRedirect = "/stafflogin";
      break;
    case "admin":
      storageKey = "admin";
      defaultRedirect = "/Admincheck";
      break;
    default:
      storageKey = "customer";
      defaultRedirect = "/customerlogin";
  }
  
  const redirectPath = redirectTo || defaultRedirect;
  const userSession = localStorage.getItem(storageKey);
  
  // Check if user is logged in
  let isAuthenticated = false;
  
  if (userSession && userSession.trim() !== "" && userSession !== "null") {
    try {
      const user = JSON.parse(userSession);
      
      // Validate based on user type
      if (userType === "customer") {
        isAuthenticated = user && user.Email && user.Email.trim() !== "";
      } else if (userType === "staff") {
        isAuthenticated = user && (user._id || user.id || user.Email);
      } else if (userType === "admin") {
        isAuthenticated = user && (user.email || user.Email);
      }
      
      // If invalid data, clear it
      if (!isAuthenticated) {
        localStorage.removeItem(storageKey);
      }
    } catch (e) {
      // Invalid JSON, clear it
      localStorage.removeItem(storageKey);
    }
  }
  
  // If authenticated, render the protected component
  // Otherwise, redirect to login page with the intended destination
  if (isAuthenticated) {
    return children;
  } else {
    return <Navigate to={redirectPath} state={{ from: location.pathname }} replace />;
  }
}

export default ProtectedRoute;

