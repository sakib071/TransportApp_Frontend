import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { errorMessage } from "../../api/client";
import PasswordInput from "../../components/login/passwordField";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const showToast = useToast();

  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("rider");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }
    if (mode === "register" && (!name.trim() || password.length < 8)) {
      setError(
        !name.trim()
          ? "Enter a display name."
          : "Password must be at least 8 characters.",
      );
      return;
    }
    setBusy(true);
    try {
      const user =
        mode === "login"
          ? await login(email.trim(), password)
          : await register({
            name: name.trim(),
            email: email.trim(),
            password,
            role,
          });
      showToast(`Welcome, ${user.name}.`);
      const dest = location.state?.from?.pathname || "/feed";
      navigate(dest, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
        <div className="sub">
          {mode === "login"
            ? "Log in to report issues and track your history."
            : "Takes a few seconds — no confirmation email needed for this build."}
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <div className="field">
              <label htmlFor="name">Display name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex Rahman"
                maxLength={40}
              />
            </div>
          )}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="field ">
            <label htmlFor="password">Password</label>
            <div className="relative flex items-center">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "At least 8 characters" : "••••••••"}
                className="w-full rounded-xl h-10 border-2 border-red-500 pl-[10px] text-sm"
              />
              <span
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer input-icon"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

          </div>

          {/* <PasswordInput password={password} setPassword={setPassword} mode={mode} /> */}

          {/* {mode === 'register' && (
            <div className="field">
              <label>I'm registering as</label>
              <div className="role-pick">
                <div className={`role-opt ${role === 'rider' ? 'selected' : ''}`} onClick={() => setRole('rider')}>
                  <div className="ic">🧍</div><div className="t">Rider</div><div className="d">Report &amp; track issues</div>
                </div>
                <div className={`role-opt ${role === 'staff' ? 'selected' : ''}`} onClick={() => setRole('staff')}>
                  <div className="ic">🛡️</div><div className="t">Staff</div><div className="d">Review &amp; manage</div>
                </div>
              </div>
            </div>
          )} */}

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={busy}
          >
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Log in"
                : "Create account"}
          </button>
        </form>

        <div className="auth-switch">
          {mode === "login" ? (
            <>
              New here?{" "}
              <button
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
              >
                Log in
              </button>
            </>
          )}
        </div>

        {mode === "register" && (
          <div className="auth-note">
            Staff accounts would normally be provisioned by the transit
            authority — this build lets you pick either role directly for demo
            purposes.
          </div>
        )}
      </div>
    </div>
  );
}
