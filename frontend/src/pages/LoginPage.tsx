import { ArrowRight, Eye, EyeOff, Lock, Mail, Shield, User } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthSplitLayout from "../components/AuthSplitLayout";
import { useAuth } from "../context/AuthContext";

const REMEMBERED_EMAIL_KEY = "stagepass_remembered_email";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [loginRole, setLoginRole] = useState<"user" | "admin">("user");
  const [email, setEmail] = useState(() => localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() =>
    Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY))
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRoleSwitch = (role: "user" | "admin") => {
    setLoginRole(role);
    setError(null);
    if (role === "admin") {
      setEmail("admin@eventbook.local");
      setPassword("Admin@12345");
    } else if (email === "admin@eventbook.local") {
      setEmail(localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? "");
      setPassword("");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim());
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout topActionLabel="Need an account? Sign up" topActionTo="/register">
      <div className="mb-5">
        <h1 className="text-[26px] font-bold leading-8 tracking-[-0.4px] text-[#191C1A] sm:text-[28px]">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-[#404943]">
          Sign in to access your tickets, book events, and manage bookings.
        </p>
      </div>

      {/* Quick Demo Credentials Info */}
      <div className="mb-5 rounded-[6px] border border-[#DBE5DD] bg-[#F2F4F0] p-3.5">
        <p className="mb-1.5 text-xs font-semibold text-[#191C1A]">
          Quick Test Account (Admin):
        </p>
        <p className="tabular-mono break-all rounded-[4px] border border-[#BFC9C1] bg-white px-2.5 py-1.5 text-[11px] text-[#404943]">
          Admin: admin@eventbook.local (pwd: Admin@12345)
        </p>
      </div>

      {/* Login As Toggle */}
      <div className="mb-4">
        <span className="mb-1.5 block text-xs font-semibold text-[#404943]">Login as</span>
        <div className="grid grid-cols-2 gap-1.5 rounded-[4px] border border-[#BFC9C1] bg-[#F2F4F0] p-1">
          <button
            type="button"
            aria-pressed={loginRole === "user"}
            onClick={() => handleRoleSwitch("user")}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[4px] px-3 text-xs font-semibold transition-colors duration-120 ${
              loginRole === "user"
                ? "bg-[#00462D] text-white"
                : "text-[#404943] hover:text-[#191C1A]"
            }`}
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            User
          </button>
          <button
            type="button"
            aria-pressed={loginRole === "admin"}
            onClick={() => handleRoleSwitch("admin")}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[4px] px-3 text-xs font-semibold transition-colors duration-120 ${
              loginRole === "admin"
                ? "bg-[#00462D] text-white"
                : "text-[#404943] hover:text-[#191C1A]"
            }`}
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Admin
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-[4px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-3 py-2.5 text-sm text-[#93000A]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="mb-1 block text-xs font-semibold text-[#404943]">
            Email address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#707973]"
              aria-hidden="true"
            />
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-[4px] border border-[#BFC9C1] bg-white py-2.5 pr-3.5 pl-9 text-sm text-[#191C1A] placeholder:text-[#707973] transition duration-120 ease-out focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1 block text-xs font-semibold text-[#404943]"
          >
            Password
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#707973]"
              aria-hidden="true"
            />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-[4px] border border-[#BFC9C1] bg-white py-2.5 pr-10 pl-9 text-sm text-[#191C1A] placeholder:text-[#707973] transition duration-120 ease-out focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-[4px] p-1 text-[#707973] hover:bg-[#ECEFEA] hover:text-[#191C1A]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-[#404943]">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded-[4px] border-[#BFC9C1] text-[#00462D] focus:ring-[#00462D]"
          />
          Remember me on this device
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-[#00462D] px-4 py-2.5 text-sm font-semibold text-white transition duration-120 ease-out hover:bg-[#1F5E43] disabled:opacity-60"
        >
          <span>{submitting ? "Signing in..." : "Sign in to Stagepass"}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      <div className="mt-5 space-y-2 border-t border-[#ECEFEA] pt-4 text-center">
        <p className="text-sm text-[#404943]">
          New here?{" "}
          <Link to="/register" className="font-semibold text-[#00462D] hover:text-[#1F5E43]">
            Create an account
          </Link>
        </p>
        <p className="tabular-mono text-[11px] text-[#707973]">
          Auth Endpoint: POST /api/auth/login · JWT Token Protected
        </p>
      </div>
    </AuthSplitLayout>
  );
}
