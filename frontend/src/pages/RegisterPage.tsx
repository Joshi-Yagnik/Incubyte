import { Ticket } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAF6] p-4 sm:p-6">
      <div className="w-full max-w-md rounded-[6px] border border-[#BFC9C1] bg-white p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-[4px] bg-[#00462D] text-white">
            <Ticket className="h-5 w-5" />
          </span>
          <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.4px] text-[#191C1A]">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-[#404943]">
            Join Stagepass to discover and book upcoming events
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
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Doe"
              className="w-full rounded-[4px] border border-[#BFC9C1] bg-white px-3.5 py-2.5 text-sm text-[#191C1A] placeholder:text-[#707973] transition duration-120 ease-out focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-[#404943]">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@example.com"
              className="w-full rounded-[4px] border border-[#BFC9C1] bg-white px-3.5 py-2.5 text-sm text-[#191C1A] placeholder:text-[#707973] transition duration-120 ease-out focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="mb-1 block text-xs font-semibold text-[#404943]"
            >
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-[4px] border border-[#BFC9C1] bg-white px-3.5 py-2.5 text-sm text-[#191C1A] placeholder:text-[#707973] transition duration-120 ease-out focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-[4px] bg-[#00462D] px-4 py-2.5 text-sm font-semibold text-white transition duration-120 ease-out hover:bg-[#1F5E43] disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-6 border-t border-[#ECEFEA] pt-4 text-center text-sm text-[#404943]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#00462D] hover:text-[#1F5E43]">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
