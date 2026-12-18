
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { authClient } from "../../../lib/auth-client.js";
import { ROLES } from "../../../roles/roles.js";

import styles from "./Login.module.css";
import Logo from "../../../assets/images/Logo.jpeg";

function Login() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const DASHBOARD_ROUTES = {
    [ROLES.ADMIN]: "/admin/dashboard",
    [ROLES.DEAN]: "/dean/dashboard",
    [ROLES.COORDINATOR]: "/coordinator/dashboard",
    [ROLES.DEPARTMENT_HEAD]: "/department-head/dashboard",
    [ROLES.SCIENTIFIC_DIRECTOR]: "/scientific-director/dashboard",
    [ROLES.STUDENT]: "/student/dashboard",
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const loginIdentifier = identifier.trim();

      // Detect whether the user entered an email or username.
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        loginIdentifier
      );

      // Use the appropriate Better Auth login method.
      const result = isEmail
        ? await authClient.signIn.email({
            email: loginIdentifier,
            password,
            rememberMe,
          })
        : await authClient.signIn.username({
            username: loginIdentifier,
            password,
            rememberMe,
          });

      if (result.error) {
        throw new Error(
          result.error.message ||
            "Invalid email/username or password."
        );
      }

      // Retrieve authenticated user session.
      const sessionResult = await authClient.getSession();

      if (sessionResult.error || !sessionResult.data?.user) {
        throw new Error("Unable to retrieve your session.");
      }

      const user = sessionResult.data.user;
      const role = user.role;
      const dashboardPath = DASHBOARD_ROUTES[role];

      // Check whether the user has an available dashboard.
      if (!dashboardPath) {
        await authClient.signOut();

        throw new Error(
          "Your account does not have an available dashboard. Please contact the administrator."
        );
      }

      // Navigate to the appropriate dashboard.
      navigate(dashboardPath, { replace: true });
    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginOverlay}></div>

      <div className={styles.loginModal}>
        {/* LEFT BRANDING SECTION */}
        <section className={styles.loginBrand}>
          <div className={styles.universityBrand}>
            <img
              src={Logo}
              alt="Wollega University Logo"
              className={styles.universityLogo}
            />

            <div className={styles.universityInfoCard}>
              <h3>Wollega University</h3>
              <span>DEPARTMENT SELECTION SYSTEM</span>
            </div>
          </div>

          <div className={styles.brandMessage}>
            <span className={styles.brandTagline}>
              STUDENT SUCCESS STARTS HERE
            </span>

            <h1>
              One secure portal.
              <br />
              Every important
              <br />
              choice.
            </h1>

            <p>
              Access your personalized selection workspace
              and take the next step in your engineering journey.
            </p>
          </div>

          <div className={styles.brandFooter}>
            <p>
              "Education is the foundation on which we build
              our future."
            </p>

            <strong>Wollega University</strong>
          </div>
        </section>

        {/* RIGHT LOGIN SECTION */}
        <section className={styles.loginFormPanel}>
          <button
            type="button"
            className={styles.loginClose}
            onClick={() => navigate("/")}
            aria-label="Close login"
          >
            ×
          </button>

          <div className={styles.loginContent}>
            <div className={styles.loginIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                width="23"
                height="23"
              >
                <rect x="5" y="10" width="14" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
            </div>

            <h2>Welcome back</h2>

            <p className={styles.loginSubtitle}>
              Sign in to continue to your university portal.
            </p>

            <form onSubmit={handleLogin}>
              {/* EMAIL OR USERNAME FIELD */}
              <div className={styles.formGroup}>
                <label htmlFor="identifier">
                  University email or username
                </label>

                <div className={styles.inputWrapper}>
                  <svg viewBox="0 0 24 24">
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="14"
                      rx="2"
                    />
                    <path d="m3 7 9 6 9-6" />
                  </svg>

                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    placeholder="Enter your university email or username"
                    value={identifier}
                    onChange={(e) =>
                      setIdentifier(e.target.value)
                    }
                    autoComplete="username"
                    autoCapitalize="none"
                    required
                  />
                </div>
              </div>

              {/* PASSWORD FIELD */}
              <div className={styles.formGroup}>
                <label htmlFor="password">Password</label>

                <div className={styles.inputWrapper}>
                  <svg viewBox="0 0 24 24">
                    <rect
                      x="4"
                      y="10"
                      width="16"
                      height="11"
                      rx="2"
                    />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  </svg>

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className={styles.showPassword}
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* REMEMBER ME AND FORGOT PASSWORD */}
              <div className={styles.loginOptions}>
                <label className={styles.rememberOption}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) =>
                      setRememberMe(e.target.checked)
                    }
                  />

                  <span>Remember me</span>
                </label>

                <Link to="/forgot-password">
                  Forgot password?
                </Link>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <p className={styles.loginError} role="alert">
                  {error}
                </p>
              )}

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                className={styles.loginSubmit}
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign in to portal"}

                {!loading && <span>→</span>}
              </button>
            </form>

            {/* SECURITY MESSAGE */}
            <div className={styles.loginSecurity}>
              <svg viewBox="0 0 24 24">
                <path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6l-7-3Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>

              <span>Secure university authentication</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;
