"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import { UPDATE_USER } from "@/graphql/mutations";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { UpdateUserInput } from "@/types";
import { toast } from "react-hot-toast";
import { removeToken, setToken } from "@/lib/auth";
import client from "@/lib/apollo-client";
import { Eye, EyeOff, LogOut, Mail, AtSign, ShieldCheck } from "lucide-react";

const INPUT_CLASS =
  "w-full rounded border border-input bg-input/30 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)] disabled:opacity-50";

const ROLE_LABELS: Record<string, string> = {
  SHIPPER: "Shipper",
  MANAGER: "Manager",
  ADMIN: "Administrator",
};

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, refetch } = useCurrentUser();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName ?? "",
        username: user.username ?? "",
        email: user.email ?? "",
        password: "",
      });
    }
  }, [user]);

  const [updateUser, { loading: saving }] = useMutation<
    { updateUser: string },
    { input: UpdateUserInput }
  >(UPDATE_USER, {
    onCompleted: data => {
      if (data.updateUser) setToken(data.updateUser);
      toast.success("Profile updated");
      refetch();
    },
    onError: e => toast.error(e.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Only send fields that actually changed vs the original user values
    const input: UpdateUserInput = {};
    if (form.fullName !== (user?.fullName ?? "")) input.fullName = form.fullName;
    if (form.email !== (user?.email ?? ""))       input.email    = form.email;
    if (form.username !== (user?.username ?? "")) input.username = form.username;
    if (form.password)                            input.password = form.password;

    if (Object.keys(input).length === 0) {
      toast("No changes to save", { icon: "·" });
      return;
    }
    updateUser({ variables: { input } });
  };

  const handleLogout = async () => {
    removeToken();
    await client.clearStore();
    router.push("/login");
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-44 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  const initials = user?.fullName
    ? user.fullName.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Profile</h1>
          <p className="text-sm text-muted-foreground">Update your name, email, username, or password</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:border-[oklch(0.40_0.14_27)] hover:text-[oklch(0.68_0.18_27)]"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-[1fr_1.45fr]">
        {/* ── Left: account info ── */}
        <div className="flex flex-col gap-4">
          {/* Avatar + name */}
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex flex-col items-center gap-3 text-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold"
                style={{ background: "var(--teal-surface)", color: "var(--teal-surface-fg)" }}
              >
                {initials}
              </div>
              <div>
                <p className="text-base font-semibold text-foreground">{user?.fullName}</p>
                <span
                  className="mt-1 inline-block rounded px-2 py-0.5 text-[11px] font-semibold uppercase tracking-widest"
                  style={{ background: "var(--teal-surface)", color: "var(--teal-surface-fg)" }}
                >
                  {ROLE_LABELS[user?.role ?? ""] ?? user?.role}
                </span>
              </div>
            </div>
          </div>

          {/* Info rows */}
          <div className="rounded-lg border border-border bg-card divide-y divide-border">
            <div className="flex items-center gap-3 px-4 py-3.5">
              <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Email</p>
                <p className="truncate text-sm text-foreground">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-3.5">
              <AtSign className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Username</p>
                <p className="truncate text-sm text-foreground">{user?.username}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-3.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Account status</p>
                <p className="text-sm text-foreground">{user?.isActive ? "Active" : "Inactive"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right: edit form ── */}
        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <p className="text-sm font-semibold text-foreground">Edit information</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Leave a field unchanged to keep its current value.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-foreground">Full name</label>
              <input className={INPUT_CLASS} value={form.fullName} onChange={set("fullName")} />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-foreground">Email</label>
              <input type="email" className={INPUT_CLASS} value={form.email} onChange={set("email")} />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-foreground">Username</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 select-none text-sm text-muted-foreground">@</span>
                <input className={`${INPUT_CLASS} pl-7`} value={form.username} onChange={set("username")} />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-foreground">
                New password{" "}
                <span className="font-normal text-muted-foreground">(leave blank to keep current)</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className={`${INPUT_CLASS} pr-10`}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set("password")}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setShowPassword(v => !v)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={saving}
                className="btn-teal w-full rounded py-2.5 text-sm font-semibold transition-colors disabled:opacity-50"
                style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
