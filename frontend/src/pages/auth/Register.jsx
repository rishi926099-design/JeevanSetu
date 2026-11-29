
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  
  ArrowLeft,
  ArrowRight,
  Check,
  
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  HeartPulse,
  Hospital,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  Stethoscope,
  UserRound,
  
  Sparkles,
  Building2,
} from "lucide-react";

const slides = [
  {
    icon: HeartPulse,
    eyebrow: "CONNECTED HEALTHCARE",
    title: "Your healthcare journey, all in one place.",
    description:
      "Keep your medical records organized and stay connected with healthcare professionals.",
    points: ["Centralized medical records", "Secure patient access", "Connected care experience"],
    number: "01",
  },
  {
    icon: ShieldCheck,
    eyebrow: "SECURITY FIRST",
    title: "Your health information deserves protection.",
    description:
      "A secure healthcare experience designed around privacy, authorization and patient consent.",
    points: ["Protected account access", "Consent-based sharing", "Secure authentication"],
    number: "02",
  },
  {
    icon: Stethoscope,
    eyebrow: "BETTER CARE",
    title: "Bringing patients and providers closer.",
    description:
      "Connect patients, doctors and hospitals through one healthcare ecosystem.",
    points: ["Doctor connectivity", "Healthcare coordination", "Better continuity of care"],
    number: "03",
  },
];

const roles = [
  { id: "Patient", icon: UserRound, description: "Manage your health" },
  { id: "Doctor", icon: Stethoscope, description: "Provide patient care" },
  { id: "Hospital", icon: Hospital, description: "Manage healthcare services" },
];

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  dateOfBirth: "",
  gender: "",
  licenseNumber: "",
  specialization: "",
  hospitalName: "",
  registrationNumber: "",
  terms: false,
};

export default function Register() {
  const [role, setRole] = useState("Patient");
  const [slide, setSlide] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const updateForm = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const changeRole = (newRole) => {
    setRole(newRole);
  };

  const nextSlide = () => {
    setSlide((current) => (current + 1) % slides.length);
  };

  const previousSlide = () => {
    setSlide((current) => (current - 1 + slides.length) % slides.length);
  };

  const validateForm = () => {
    if (!form.fullName.trim()) {
      toast.error("Please enter your full name.");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error("Enter a valid email address.");
      return false;
    }

    if (!/^\+[1-9]\d{7,14}$/.test(form.phone)) {
      toast.error("Enter your mobile number with country code.");
      return false;
    }

    if (form.password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return false;
    }

    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match.");
      return false;
    }

    if (role === "Patient" && (!form.dateOfBirth || !form.gender)) {
      toast.error("Please complete your patient details.");
      return false;
    }

    if (role === "Doctor" && (!form.licenseNumber || !form.specialization)) {
      toast.error("Please complete your professional details.");
      return false;
    }

    if (role === "Hospital" && (!form.hospitalName || !form.registrationNumber)) {
      toast.error("Please complete your hospital details.");
      return false;
    }

    if (!form.terms) {
      toast.error("Please accept the Terms and Privacy Policy.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      // Backend registration API will be connected in the next step.
      toast.success("Registration form validated successfully!");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400";

  const fieldClass =
    "flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-cyan-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-cyan-600/10";

  const PasswordField = ({
    label,
    name,
    value,
    visible,
    toggle,
    placeholder,
  }) => (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <div className={fieldClass}>
        <LockKeyhole size={18} className="text-slate-400" />
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={updateForm}
          placeholder={placeholder}
          autoComplete={name === "password" ? "new-password" : "new-password"}
          className={inputClass}
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={`Toggle ${label}`}
          className="text-slate-400 hover:text-cyan-700"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#f5f8fc] p-3 sm:p-5 lg:p-8">
      <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[28px] bg-white shadow-xl shadow-slate-200/70 lg:min-h-[850px] lg:grid-cols-[0.9fr_1.1fr]">

        {/* Dynamic carousel */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#073b66] via-[#075985] to-[#0891b2] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
          <div className="absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full border border-white/10" />
          <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full border border-white/10" />

          <a href="/" className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <HeartPulse size={27} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">JeevanSetu</h1>
              <p className="text-xs text-cyan-100">Healthcare Connected</p>
            </div>
          </a>

          <div className="relative z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.45 }}
              >
                {(() => {
                  const item = slides[slide];
                  const Icon = item.icon;

                  return (
                    <div className="max-w-lg">
                      <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
                        <Icon size={34} className="text-cyan-200" />
                      </div>

                      <p className="mb-4 text-xs font-bold tracking-[0.25em] text-cyan-200">
                        {item.eyebrow}
                      </p>

                      <h2 className="text-4xl font-bold leading-tight xl:text-5xl">
                        {item.title}
                      </h2>

                      <p className="mt-6 max-w-md text-sm leading-7 text-cyan-50/80">
                        {item.description}
                      </p>

                      <div className="mt-9 space-y-4">
                        {item.points.map((point) => (
                          <div key={point} className="flex items-center gap-3">
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-300/20">
                              <Check size={14} className="text-cyan-200" />
                            </div>
                            <span className="text-sm text-cyan-50">{point}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </motion.div>
            </AnimatePresence>

            <div className="mt-14 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {slides.map((item, index) => (
                  <button
                    key={item.number}
                    type="button"
                    onClick={() => setSlide(index)}
                    aria-label={`Show slide ${index + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      slide === index ? "w-10 bg-cyan-200" : "w-5 bg-white/30"
                    }`}
                  />
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={previousSlide}
                  className="rounded-full border border-white/20 p-2 hover:bg-white/10"
                  aria-label="Previous slide"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  className="rounded-full border border-white/20 p-2 hover:bg-white/10"
                  aria-label="Next slide"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs text-cyan-100/70">
            <span>© {new Date().getFullYear()} JeevanSetu</span>
            <span>Care • Connect • Continue</span>
          </div>
        </section>

        {/* Registration form */}
        <section className="px-5 py-8 sm:px-10 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-xl">
            <a
              href="/"
              className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-cyan-700"
            >
              <ArrowLeft size={17} />
              Back to home
            </a>

            <div className="mb-7">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                <Sparkles size={25} />
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Create your account
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Join JeevanSetu and experience connected healthcare.
              </p>
            </div>

            {/* Role selection */}
            <div className="mb-7">
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                I want to register as
              </label>

              <div className="grid grid-cols-3 gap-2">
                {roles.map((item) => {
                  const Icon = item.icon;
                  const active = role === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => changeRole(item.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        active
                          ? "border-cyan-600 bg-cyan-50 text-cyan-800 ring-2 ring-cyan-600/10"
                          : "border-slate-200 bg-white text-slate-500 hover:border-cyan-300"
                      }`}
                    >
                      <Icon size={21} className="mb-2" />
                      <p className="text-sm font-bold">{item.id}</p>
                      <p className="mt-1 text-[10px] leading-4 opacity-75">
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Common fields */}
              <div>
                <label htmlFor="fullName" className="mb-2 block text-sm font-semibold text-slate-700">
                  Full name
                </label>
                <div className={fieldClass}>
                  <UserRound size={18} className="text-slate-400" />
                  <input
                    id="fullName"
                    name="fullName"
                    value={form.fullName}
                    onChange={updateForm}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">
                    Email address
                  </label>
                  <div className={fieldClass}>
                    <Mail size={18} className="text-slate-400" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={updateForm}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-slate-700">
                    Mobile number
                  </label>
                  <div className={fieldClass}>
                    <Phone size={18} className="text-slate-400" />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={updateForm}
                      placeholder="+919876543210"
                      autoComplete="tel"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic role fields */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={role}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-5"
                >
                  {role === "Patient" && (
                    <>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="dateOfBirth" className="mb-2 block text-sm font-semibold text-slate-700">
                            Date of birth
                          </label>
                          <input
                            id="dateOfBirth"
                            name="dateOfBirth"
                            type="date"
                            value={form.dateOfBirth}
                            onChange={updateForm}
                            max={new Date().toISOString().split("T")[0]}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-600"
                          />
                        </div>

                        <div>
                          <label htmlFor="gender" className="mb-2 block text-sm font-semibold text-slate-700">
                            Gender
                          </label>
                          <select
                            id="gender"
                            name="gender"
                            value={form.gender}
                            onChange={updateForm}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-600"
                          >
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                            <option value="Prefer not to say">Prefer not to say</option>
                          </select>
                        </div>
                      </div>
                    </>
                  )}

                  {role === "Doctor" && (
                    <>
                      <div>
                        <label htmlFor="licenseNumber" className="mb-2 block text-sm font-semibold text-slate-700">
                          Medical registration / license number
                        </label>
                        <div className={fieldClass}>
                          <ShieldCheck size={18} className="text-slate-400" />
                          <input
                            id="licenseNumber"
                            name="licenseNumber"
                            value={form.licenseNumber}
                            onChange={updateForm}
                            placeholder="Enter registration number"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="specialization" className="mb-2 block text-sm font-semibold text-slate-700">
                          Specialization
                        </label>
                        <select
                          id="specialization"
                          name="specialization"
                          value={form.specialization}
                          onChange={updateForm}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-600"
                        >
                          <option value="">Select specialization</option>
                          <option value="General Physician">General Physician</option>
                          <option value="Cardiology">Cardiology</option>
                          <option value="Dermatology">Dermatology</option>
                          <option value="Neurology">Neurology</option>
                          <option value="Orthopedics">Orthopedics</option>
                          <option value="Pediatrics">Pediatrics</option>
                          <option value="Gynecology">Gynecology</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </>
                  )}

                  {role === "Hospital" && (
                    <>
                      <div>
                        <label htmlFor="hospitalName" className="mb-2 block text-sm font-semibold text-slate-700">
                          Hospital / Organization name
                        </label>
                        <div className={fieldClass}>
                          <Building2 size={18} className="text-slate-400" />
                          <input
                            id="hospitalName"
                            name="hospitalName"
                            value={form.hospitalName}
                            onChange={updateForm}
                            placeholder="Enter hospital name"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="registrationNumber" className="mb-2 block text-sm font-semibold text-slate-700">
                          Hospital registration number
                        </label>
                        <div className={fieldClass}>
                          <ShieldCheck size={18} className="text-slate-400" />
                          <input
                            id="registrationNumber"
                            name="registrationNumber"
                            value={form.registrationNumber}
                            onChange={updateForm}
                            placeholder="Enter official registration number"
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Password fields */}
              <div className="grid gap-5 sm:grid-cols-2">
                <PasswordField
                  label="Password"
                  name="password"
                  value={form.password}
                  visible={showPassword}
                  toggle={() => setShowPassword(!showPassword)}
                  placeholder="Minimum 8 characters"
                />

                <PasswordField
                  label="Confirm password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  visible={showConfirmPassword}
                  toggle={() => setShowConfirmPassword(!showConfirmPassword)}
                  placeholder="Re-enter password"
                />
              </div>

              {/* Terms */}
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  name="terms"
                  checked={form.terms}
                  onChange={updateForm}
                  className="mt-1 h-4 w-4 accent-cyan-700"
                />
                <span className="text-xs leading-5 text-slate-500">
                  I agree to the{" "}
                  <a href="/terms" className="font-semibold text-cyan-700 hover:underline">
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a href="/privacy" className="font-semibold text-cyan-700 hover:underline">
                    Privacy Policy
                  </a>.
                </span>
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#087eaa] to-[#075985] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-700/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Please wait..." : "Create your account"}
                {!loading && (
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                )}
              </button>
            </form>

            <div className="my-6 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={17} className="text-emerald-600" />
              Your information is handled securely.
            </div>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <a href="/login" className="font-semibold text-cyan-700 hover:text-cyan-900">
                Sign in
              </a>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
