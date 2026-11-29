
import { useState } from "react";
import { Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,

  
  
  RefreshCw,
} from "lucide-react";

const methods = [
  { id: "password", label: "Password", icon: LockKeyhole },
  { label: "Google", icon: Globe },
  { id: "mobile", label: "Mobile OTP", icon: Phone },
  { id: "email", label: "Email OTP", icon: Mail },
];

export default function Login() {
  const [method, setMethod] = useState("password");
  const [screen, setScreen] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
    phone: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });

 const updateForm = (e) => {
  const { name, value } = e.target;

  setForm((prevForm) => ({
    ...prevForm,
    [name]: value,
  }));
};

  const validEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handlePasswordLogin = (e) => {
    e.preventDefault();

    if (!validEmail(form.email) || !form.password) {
      toast.error("Enter a valid email and password.");
      return;
    }

    toast("Backend login integration is the next step.");
  };

  const handleGoogleLogin = () => {
    toast("Google OAuth will be connected to your backend.");
  };

  const handleSendOtp = () => {
    if (
      method === "mobile" &&
      !/^\+[1-9]\d{7,14}$/.test(form.phone)
    ) {
      toast.error("Enter your phone with country code, e.g. +919876543210");
      return;
    }

    if (method === "email" && !validEmail(form.email)) {
      toast.error("Enter a valid email address.");
      return;
    }

    setOtpSent(true);
    toast.success("OTP screen ready. SMS/email integration is next.");
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(form.otp)) {
      toast.error("Enter a valid 6-digit OTP.");
      return;
    }

    toast("OTP verification will be connected to the backend.");
  };

  const handleForgotPassword = () => {
    setScreen("forgot");
    setOtpSent(false);
    setForm({ ...form, otp: "" });
  };

  const handleResetPassword = (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(form.otp)) {
      toast.error("Enter your 6-digit verification OTP.");
      return;
    }

    if (form.newPassword.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    toast("Password reset backend integration is next.");
  };

  const resetMethod = (value) => {
    setMethod(value);
    setOtpSent(false);
    setForm({ ...form, otp: "" });

    if (value === "google") {
      handleGoogleLogin();
    }
  };

  const inputClass =
    "w-full bg-transparent px-3 py-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400";

  const fieldClass =
    "flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-cyan-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-cyan-600/10";

  return (
    <main className="min-h-screen bg-[#f5f8fc] p-3 sm:p-6 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl overflow-hidden rounded-[28px] bg-white shadow-xl shadow-slate-200/70 lg:grid-cols-2">

        {/* Brand Section */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#073b66] via-[#075985] to-[#0891b2] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -bottom-40 -left-32 h-[450px] w-[450px] rounded-full border border-white/10" />

          <a href="/" className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <HeartPulse size={27} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">JeevanSetu</h1>
              <p className="text-xs text-cyan-100">
                Healthcare Connected
              </p>
            </div>
          </a>

          <div className="relative z-10 max-w-lg">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm">
              <ShieldCheck size={17} />
              Secure healthcare access
            </div>

            <h2 className="text-4xl font-bold leading-tight xl:text-5xl">
              Your health deserves
              <span className="text-cyan-200">
                {" "}connected care.
              </span>
            </h2>

            <p className="mt-6 max-w-md leading-7 text-cyan-50/80">
              Access your medical records, connect with healthcare
              professionals and manage your healthcare journey in one place.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-3">
              {[
                ["Secure Records", "Your health information"],
                ["Connected Care", "Patients and providers"],
              ].map(([title, description]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
                >
                  <CheckCircle2
                    className="mb-3 text-cyan-200"
                    size={22}
                  />
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-xs text-cyan-100">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-xs text-cyan-100/70">
            © {new Date().getFullYear()} JeevanSetu. All rights reserved.
          </p>
        </section>

        {/* Login Section */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
          >
            <a
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-cyan-700"
            >
              <ArrowLeft size={17} />
              Back to home
            </a>

            <div className="mb-7">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700">
                {screen === "forgot" ? (
                  <LockKeyhole size={27} />
                ) : (
                  <Activity size={27} />
                )}
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                {screen === "forgot"
                  ? "Reset your password"
                  : "Welcome back!"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {screen === "forgot"
                  ? "Verify your registered email or mobile number to recover your account."
                  : "Sign in securely to continue to your JeevanSetu account."}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {screen === "login" ? (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <div className="mb-6 grid grid-cols-4 gap-2">
                    {methods.map((item) => {
                      const Icon = item.icon;
                      const active = method === item.id;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => resetMethod(item.id)}
                          className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-xl border text-[11px] font-semibold transition ${
                            active
                              ? "border-cyan-600 bg-cyan-50 text-cyan-800 shadow-sm"
                              : "border-slate-200 bg-white text-slate-500 hover:border-cyan-300 hover:bg-cyan-50/50"
                          }`}
                        >
                          <Icon size={20} />
                          {item.label}
                        </button>
                      );
                    })}
                  </div>

                  {method === "password" && (
                    <form
                      onSubmit={handlePasswordLogin}
                      className="space-y-5"
                    >
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Email address
                        </label>

                        <div className={fieldClass}>
                          <Mail size={19} className="text-slate-400" />
                          <input
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={updateForm}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <label className="text-sm font-semibold text-slate-700">
                            Password
                          </label>

                          <button
                            type="button"
                            onClick={handleForgotPassword}
                            className="text-xs font-semibold text-cyan-700 hover:text-cyan-900"
                          >
                            Forgot password?
                          </button>
                        </div>

                        <div className={fieldClass}>
                          <LockKeyhole
                            size={19}
                            className="text-slate-400"
                          />
                          <input
                            name="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={updateForm}
                            className={inputClass}
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowPassword(!showPassword)
                            }
                            aria-label="Toggle password visibility"
                            className="text-slate-400 hover:text-cyan-700"
                          >
                            {showPassword ? (
                              <EyeOff size={19} />
                            ) : (
                              <Eye size={19} />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#087eaa] to-[#075985] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-700/20 transition hover:-translate-y-0.5"
                      >
                        Sign in
                        <ArrowRight
                          size={18}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </button>
                    </form>
                  )}

                  {(method === "mobile" || method === "email") && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        otpSent
                          ? handleVerifyOtp(e)
                          : handleSendOtp();
                      }}
                      className="space-y-5"
                    >
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          {method === "mobile"
                            ? "Mobile number"
                            : "Email address"}
                        </label>

                        <div className={fieldClass}>
                          {method === "mobile" ? (
                            <Phone size={19} className="text-slate-400" />
                          ) : (
                            <Mail size={19} className="text-slate-400" />
                          )}

                          <input
                            name={
                              method === "mobile" ? "phone" : "email"
                            }
                            type={
                              method === "mobile" ? "tel" : "email"
                            }
                            placeholder={
                              method === "mobile"
                                ? "+919876543210"
                                : "you@example.com"
                            }
                            value={
                              method === "mobile"
                                ? form.phone
                                : form.email
                            }
                            onChange={updateForm}
                            disabled={otpSent}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      {otpSent && (
                        <div>
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Enter 6-digit OTP
                          </label>

                          <input
                            name="otp"
                            inputMode="numeric"
                            maxLength={6}
                            placeholder="• • • • • •"
                            value={form.otp}
                            onChange={updateForm}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-center text-xl tracking-[0.5em] outline-none focus:border-cyan-600 focus:ring-4 focus:ring-cyan-600/10"
                          />

                          <button
                            type="button"
                            onClick={handleSendOtp}
                            className="mt-3 flex items-center gap-2 text-xs font-semibold text-cyan-700"
                          >
                            <RefreshCw size={14} />
                            Resend OTP
                          </button>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#087eaa] to-[#075985] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-700/20 transition hover:-translate-y-0.5"
                      >
                        {otpSent ? "Verify OTP" : "Send OTP"}
                        <ArrowRight size={18} />
                      </button>

                      {otpSent && (
                        <button
                          type="button"
                          onClick={() => {
                            setOtpSent(false);
                            setForm({ ...form, otp: "" });
                          }}
                          className="w-full text-sm text-slate-500 hover:text-cyan-700"
                        >
                          Change{" "}
                          {method === "mobile"
                            ? "mobile number"
                            : "email"}
                        </button>
                      )}
                    </form>
                  )}

                  {method === "google" && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center">
                      <Chrome
                        size={30}
                        className="mx-auto mb-3 text-slate-700"
                      />
                      <p className="text-sm font-semibold text-slate-800">
                        Continue with Google
                      </p>
                      <p className="mt-2 text-xs leading-5 text-slate-500">
                        Google account authentication will be connected
                        securely through the backend.
                      </p>

                      <button
                        type="button"
                        onClick={handleGoogleLogin}
                        className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Chrome size={19} />
                        Continue with Google
                      </button>
                    </div>
                  )}

                  <div className="my-7 flex items-center gap-4">
                    <div className="h-px flex-1 bg-slate-200" />
                    <span className="text-[10px] font-medium tracking-widest text-slate-400">
                      SECURE ACCESS
                    </span>
                    <div className="h-px flex-1 bg-slate-200" />
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                    <ShieldCheck
                      size={17}
                      className="text-emerald-600"
                    />
                    Your information is protected.
                  </div>

                  <p className="mt-7 text-center text-sm text-slate-500">
                    Don't have an account?{" "}
                    <a
                      href="/register"
                      className="font-semibold text-cyan-700 hover:text-cyan-900"
                    >
                      Create account
                    </a>
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="forgot"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <div className="mb-5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMethod("email");
                        setOtpSent(false);
                      }}
                      className={`rounded-xl border p-3 text-sm font-semibold ${
                        method === "email"
                          ? "border-cyan-600 bg-cyan-50 text-cyan-800"
                          : "border-slate-200 text-slate-500"
                      }`}
                    >
                      <Mail size={18} className="mx-auto mb-1" />
                      Email OTP
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMethod("mobile");
                        setOtpSent(false);
                      }}
                      className={`rounded-xl border p-3 text-sm font-semibold ${
                        method === "mobile"
                          ? "border-cyan-600 bg-cyan-50 text-cyan-800"
                          : "border-slate-200 text-slate-500"
                      }`}
                    >
                      <Phone size={18} className="mx-auto mb-1" />
                      Mobile OTP
                    </button>
                  </div>

                  {!otpSent ? (
                    <div className="space-y-5">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          {method === "mobile"
                            ? "Registered mobile number"
                            : "Registered email"}
                        </label>

                        <div className={fieldClass}>
                          {method === "mobile" ? (
                            <Phone size={19} className="text-slate-400" />
                          ) : (
                            <Mail size={19} className="text-slate-400" />
                          )}

                          <input
                            name={
                              method === "mobile" ? "phone" : "email"
                            }
                            type={
                              method === "mobile" ? "tel" : "email"
                            }
                            placeholder={
                              method === "mobile"
                                ? "+919876543210"
                                : "you@example.com"
                            }
                            value={
                              method === "mobile"
                                ? form.phone
                                : form.email
                            }
                            onChange={updateForm}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleSendOtp}
                        className="w-full rounded-xl bg-gradient-to-r from-[#087eaa] to-[#075985] px-5 py-3.5 text-sm font-semibold text-white"
                      >
                        Send verification OTP
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleResetPassword}
                      className="space-y-4"
                    >
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Verification OTP
                        </label>
                        <input
                          name="otp"
                          inputMode="numeric"
                          maxLength={6}
                          value={form.otp}
                          onChange={updateForm}
                          placeholder="Enter 6-digit OTP"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center tracking-[0.4em] outline-none focus:border-cyan-600"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          New password
                        </label>
                        <input
                          name="newPassword"
                          type="password"
                          value={form.newPassword}
                          onChange={updateForm}
                          placeholder="Minimum 8 characters"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-cyan-600"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Confirm new password
                        </label>
                        <input
                          name="confirmPassword"
                          type="password"
                          value={form.confirmPassword}
                          onChange={updateForm}
                          placeholder="Re-enter new password"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-cyan-600"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full rounded-xl bg-gradient-to-r from-[#087eaa] to-[#075985] px-5 py-3.5 text-sm font-semibold text-white"
                      >
                        Reset password
                      </button>
                    </form>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setScreen("login");
                      setOtpSent(false);
                    }}
                    className="mt-6 flex w-full items-center justify-center gap-2 text-sm font-semibold text-cyan-700 hover:text-cyan-900"
                  >
                    <ArrowLeft size={16} />
                    Back to login
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <p className="mt-8 text-center text-xs leading-5 text-slate-400">
              By continuing, you agree to our Terms of Service and
              Privacy Policy.
            </p>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
