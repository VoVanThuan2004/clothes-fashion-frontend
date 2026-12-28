"use client";

import { Eye, EyeOff } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

export type LoginFormValues = {
  email: string;
  password: string;
};

type LoginModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit?: (values: LoginFormValues) => void | Promise<void>;
};

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-6 w-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

export function LoginModal({ open, onClose, onSubmit }: LoginModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Partial<LoginFormValues>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose, open]);

  if (!open) return null;

  const validate = () => {
    const nextErrors: Partial<LoginFormValues> = {};
    if (!email.trim()) nextErrors.email = "Vui lòng nhập email.";
    else if (!/^\S+@\S+\.\S+$/.test(email))
      nextErrors.email = "Email không hợp lệ.";
    if (!password) nextErrors.password = "Vui lòng nhập mật khẩu.";
    else if (password.length < 6)
      nextErrors.password = "Mật khẩu cần ít nhất 6 ký tự.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await onSubmit?.({ email: email.trim(), password });
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Đăng nhập thất bại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-ink/55 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="w-full max-w-[440px] rounded-card bg-surface p-6 shadow-[0_16px_36px_rgba(17,17,17,0.18)] sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-modal-title"
      >
        <div className="mb-7 flex items-start justify-between gap-4">
          <div>
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-control bg-primary text-ink shadow-sticker">
              <UserIcon />
            </div>
            <h2
              id="login-modal-title"
              className="font-display text-2xl font-extrabold tracking-tight"
            >
              Đăng nhập VT Shop
            </h2>
            <p className="mt-2 text-sm leading-6 text-text-muted">
              Chào mừng bạn quay lại. Đăng nhập để tiếp tục mua sắm.
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng cửa sổ đăng nhập"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition hover:bg-primary/20"
          >
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="login-email"
              className="mb-2 block font-display text-sm font-bold"
            >
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              className="w-full rounded-control border border-black/15 bg-surface px-4 py-3 text-sm transition placeholder:text-text-muted/60 focus:border-ink focus:outline-none focus:ring-4 focus:ring-primary/40"
            />
            {errors.email && (
              <p
                id="login-email-error"
                className="mt-2 text-xs font-medium text-red-700"
              >
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="login-password"
                className="font-display text-sm font-bold"
              >
                Mật khẩu
              </label>
            </div>

            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Nhập mật khẩu"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
                className="w-full rounded-control border border-black/15 bg-surface py-3 pl-4 pr-12 text-sm transition placeholder:text-text-muted/60 focus:border-ink focus:outline-none focus:ring-4 focus:ring-primary/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                aria-controls="login-password"
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-control text-text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                {showPassword ? (
                  <EyeOff className="size-5" aria-hidden="true" />
                ) : (
                  <Eye className="size-5" aria-hidden="true" />
                )}
              </button>
            </div>

            {errors.password && (
              <p
                id="login-password-error"
                className="mt-2 text-xs font-medium text-red-700"
              >
                {errors.password}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <a
              href="#forgot-password"
              className="font-display text-xs font-bold text-primary-dark underline-offset-2 hover:underline"
            >
              Quên mật khẩu?
            </a>
          </div>

          {submitError && (
            <p
              role="alert"
              className="rounded-control bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
            >
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-control bg-primary px-5 py-3.5 font-display text-sm font-bold text-ink shadow-sticker transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#111111] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Đang xử lý..." : "Đăng nhập"}
          </button>
        </form>
      </section>
    </div>
  );
}
