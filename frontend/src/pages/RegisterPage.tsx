import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthSplitLayout from "../components/AuthSplitLayout";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout topActionLabel="Back to sign in" topActionTo="/login">
      <div className="mb-6">
        <h1 className="text-[26px] font-bold leading-8 tracking-[-0.4px] text-[#191C1A] sm:text-[28px]">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-[#404943]">
          Join Stagepass to book upcoming events and unlock single-use QR entry passes.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-[4px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-3 py-2.5 text-sm text-[#93000A]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-[#404943]">
            Full name
          </label>
          <div className="relative">
            <User
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#707973]"
              aria-hidden="true"
            />
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Doe"
              className="w-full rounded-[4px] border border-[#BFC9C1] bg-white py-2.5 pr-3.5 pl-9 text-sm text-[#191C1A] placeholder:text-[#707973] transition duration-120 ease-out focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-[#404943]">
            Email address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#707973]"
              aria-hidden="true"
            />
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@example.com"
              className="w-full rounded-[4px] border border-[#BFC9C1] bg-white py-2.5 pr-3.5 pl-9 text-sm text-[#191C1A] placeholder:text-[#707973] transition duration-120 ease-out focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-password" className="mb-1 block text-xs font-semibold text-[#404943]">
            Password
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#707973]"
              aria-hidden="true"
            />
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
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

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-[#00462D] px-4 py-2.5 text-sm font-semibold text-white transition duration-120 ease-out hover:bg-[#1F5E43] disabled:opacity-60"
        >
          <span>{submitting ? "Creating account..." : "Register"}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      <div className="mt-5 space-y-2 border-t border-[#ECEFEA] pt-4 text-center">
        <p className="text-sm text-[#404943]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#00462D] hover:text-[#1F5E43]">
            Sign in
          </Link>
        </p>
        <p className="tabular-mono text-[11px] text-[#707973]">
          Auth Endpoint: POST /api/auth/register · JWT Token Protected
        </p>
      </div>
    </AuthSplitLayout>
  );
}
