"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { REGISTER } from "@/graphql/mutations";
import { setToken } from "@/lib/auth";
import { RegisterInput } from "@/types";
import { Package, Eye, EyeOff } from "lucide-react";
import client from "@/lib/apollo-client";

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="mt-1 text-xs text-[oklch(0.68_0.18_27)]">{msg}</p>;
}

type FormErrors = Partial<Record<keyof RegisterInput, string>>;

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<RegisterInput>({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [register, { loading }] = useMutation<{ register: string }, { input: RegisterInput }>(REGISTER, {
    onCompleted: async (data) => {
      setToken(data.register);
      await client.resetStore();
      router.push("/dashboard");
    },
    onError: (error) => {
      toast.error(error.message || "Registration failed.");
    },
  });

  const validate = () => {
    const errs: FormErrors = {};
    if (!form.fullName.trim()) {
      errs.fullName = "Full name is required";
    } else if (form.fullName.trim().split(/\s+/).length < 2) {
      errs.fullName = "Enter first and last name";
    } else if (!/^[A-Za-z\s'\-]+$/.test(form.fullName)) {
      errs.fullName = "Only Latin letters are allowed";
    }
    if (!form.username.trim()) errs.username = "Username is required";
    else if (form.username.length < 3) errs.username = "At least 3 characters";
    if (!form.email) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email";
    if (!form.password) errs.password = "Password is required";
    else if (form.password.length < 8) errs.password = "Minimum 8 characters";
    else if (!/^[A-Za-z0-9!@#$%^&*()\-_=+\[\]{};:'",.<>/?\\|`~]+$/.test(form.password)) {
      errs.password = "Only Latin letters, digits, and standard special characters";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await register({ variables: { input: form } });
  };

  const field = (key: keyof RegisterInput) => ({
    value: form[key] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm(p => ({ ...p, [key]: e.target.value }));
      setErrors(p => ({ ...p, [key]: undefined }));
    },
  });

  const inputClass = (hasError: boolean) =>
    `w-full rounded border bg-input/30 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)]${hasError ? " border-[oklch(0.58_0.22_27)]" : " border-input"}`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-[420px]">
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
          <h1 className="mb-1 text-xl font-semibold text-foreground">Create account</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Your account will be reviewed before you can log shipments
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-[13px] font-medium text-foreground">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                placeholder="Ivan Petrov"
                className={inputClass(!!errors.fullName)}
                {...field("fullName")}
              />
              <FieldError msg={errors.fullName} />
            </div>

            {/* Username */}
            <div>
              <label htmlFor="username" className="mb-1.5 block text-[13px] font-medium text-foreground">
                Username
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                placeholder="ivanpetrov"
                className={inputClass(!!errors.username)}
                {...field("username")}
              />
              <FieldError msg={errors.username} />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-medium text-foreground">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                className={inputClass(!!errors.email)}
                {...field("email")}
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
                  autoComplete="new-password"
                  placeholder="min. 8 characters"
                  className={inputClass(!!errors.password)}
                  {...field("password")}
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
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)] transition-opacity hover:opacity-80">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
