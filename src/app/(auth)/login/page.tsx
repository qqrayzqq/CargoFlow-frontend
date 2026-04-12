"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { LOGIN } from "@/graphql/mutations";
import { setToken } from "@/lib/auth";
import { LoginInput } from "@/types";
import { Package, Eye, EyeOff } from "lucide-react";
import client from "@/lib/apollo-client";

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="mt-1 text-xs text-[oklch(0.68_0.18_27)]">{msg}</p>;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const [login, { loading }] = useMutation<{ login: string }, { input: LoginInput }>(LOGIN, {
    onCompleted: async (data) => {
      setToken(data.login);
      await client.resetStore();
      router.push("/dashboard");
    },
    onError: (error) => {
      toast.error(error.message || "Invalid credentials.");
    },
  });

  const validate = () => {
    const errs: typeof errors = {};
    if (!email) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Enter a valid email";
    if (!password) errs.password = "Password is required";
    else if (password.length < 8) errs.password = "Minimum 8 characters";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await login({ variables: { input: { email, password } } });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-[400px]">
        {/* Logo */}
        <Link href="/tracking" className="mb-8 flex flex-col items-center gap-2 transition-opacity hover:opacity-75">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[oklch(0.22_0.038_192)]">
            <Package className="h-5 w-5 text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)]" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)]">
            CargoFlow
          </span>
        </Link>

        {/* Card */}
        <div className="rounded-lg border border-border bg-card p-8 shadow-lg">
          <h1 className="mb-1 text-xl font-semibold text-foreground">Sign in</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Enter your work email and password
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-medium text-foreground">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: undefined })); }}
                className="w-full rounded border border-input bg-input/30 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none ring-0 transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)]"
                placeholder="name@company.com"
                style={{ borderColor: errors.email ? "oklch(0.58 0.22 27)" : undefined }}
              />
              <FieldError msg={errors.email} />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="mb-1.5 block text-[13px] font-medium text-foreground">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: undefined })); }}
                  className="w-full rounded border border-input bg-input/30 px-3 py-2 pr-10 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)]"
                  placeholder="••••••••"
                  style={{ borderColor: errors.password ? "oklch(0.58 0.22 27)" : undefined }}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <FieldError msg={errors.password} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-teal mt-2 w-full rounded py-2 text-sm font-semibold transition-colors disabled:opacity-50"
              style={{
                background: "var(--teal-btn)",
                color: "var(--teal-btn-fg)",
              }}
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          No account?{" "}
          <Link href="/register" className="font-medium text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)] transition-opacity hover:opacity-80">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
