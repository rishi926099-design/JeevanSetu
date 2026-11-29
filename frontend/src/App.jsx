import { Link } from "react-router-dom";
import { useState } from "react";

import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  FileHeart,
  Heart,
  HeartPulse,
  Hospital,
  LockKeyhole,
  Menu,
  Moon,
  MessageCircle,
  Plus,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Sun,
  Users,
  X,
  Globe2,
} from "lucide-react";
import "./App.css";
const features = [
  {
    icon: FileHeart,
    title: "Electronic Health Records",
    description: "Access organized patient histories, diagnoses, reports and clinical information in one connected place.",
    tag: "Connected records",
  },
  {
    icon: ArrowUpRight,
    title: "Smart Patient Referrals",
    description: "Make patient referrals easier with a coordinated exchange between doctors and hospitals.",
    tag: "Easy referrals",
  },
  {
    icon: CalendarDays,
    title: "Appointment Management",
    description: "Manage appointments, schedules and patient visits with a clear and organized workflow.",
    tag: "Better scheduling",
  },
  {
    icon: ClipboardList,
    title: "Digital Prescriptions",
    description: "Keep prescription information accessible and organized alongside patient medical records.",
    tag: "Digital workflow",
  },
  {
    icon: ShieldCheck,
    title: "Consent & Privacy",
    description: "Support consent-aware access to patient information and responsible healthcare data handling.",
    tag: "Privacy focused",
  },
  {
    icon: Activity,
    title: "Healthcare Insights",
    description: "Bring useful operational information together to support better coordination and visibility.",
    tag: "Clear insights",
  },
];

const roles = [
  {
    icon: HeartPulse,
    title: "For Patients",
    description: "Stay connected with your health information, appointments and medical reports.",
    color: "mint",
  },
  {
    icon: Stethoscope,
    title: "For Doctors",
    description: "Access patient records, manage consultations and coordinate referrals.",
    color: "blue",
  },
  {
    icon: Hospital,
    title: "For Hospitals",
    description: "Coordinate departments, doctors, patients and hospital operations.",
    color: "purple",
  },
];

const testimonials = [
  {
    quote: "A connected healthcare experience can make it easier for patients and providers to stay informed and coordinated.",
    name: "Patient Experience",
    role: "Our platform vision",
    initials: "PE",
  },
  {
    quote: "Organized records and smoother referrals can help healthcare teams spend less time searching and more time coordinating care.",
    name: "Clinical Workflow",
    role: "Our platform vision",
    initials: "CW",
  },
  {
    quote: "Bringing hospitals, doctors and patients onto one platform is a meaningful step towards connected healthcare.",
    name: "Connected Care",
    role: "Our platform vision",
    initials: "CC",
  },
];

const faqs = [
  {
    question: "What is JeevanSetu?",
    answer: "JeevanSetu is a healthcare management platform concept designed to connect patients, doctors and hospitals through organized medical records, appointments and referral workflows.",
  },
  {
    question: "Who can use the platform?",
    answer: "The platform is designed around different user roles, including patients, doctors, hospitals and administrators. Each role will have its own relevant dashboard and access permissions.",
  },
  {
    question: "Can patients access their medical records?",
    answer: "The platform is designed to support access to patient medical information, subject to authentication, permissions and applicable consent requirements.",
  },
  {
    question: "How does the referral workflow work?",
    answer: "The referral module is intended to help authorized healthcare professionals coordinate patient referrals between doctors and hospitals.",
  },
  {
    question: "Is patient information secure?",
    answer: "JeevanSetu is being designed with privacy and access control in mind. Actual security depends on the implemented backend controls, deployment and operational practices.",
  },
];

function SectionHeading({ eyebrow, title, description, center = true }) {
  return (
    <div className={`section-heading ${center ? "center" : ""}`}>
      <span className="eyebrow"><Sparkles size={14} /> {eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function DashboardPreview() {
  return (
    <div className="dashboard-window">
      <div className="window-topbar">
        <div className="window-dots"><i /><i /><i /></div>
        <span>JeevanSetu Workspace</span>
        <div className="window-status"><span /> Connected</div>
      </div>

      <div className="preview-layout">
        <aside className="preview-sidebar">
          <div className="preview-brand"><HeartPulse size={19} /> <b>JeevanSetu</b></div>
          <div className="preview-nav active"><Activity size={15} /> Overview</div>
          <div className="preview-nav"><Users size={15} /> Patients</div>
          <div className="preview-nav"><CalendarDays size={15} /> Appointments</div>
          <div className="preview-nav"><FileHeart size={15} /> Records</div>
          <div className="preview-nav"><ArrowUpRight size={15} /> Referrals</div>
          <div className="preview-help">Your care, connected.</div>
        </aside>

        <div className="preview-content">
          <div className="preview-welcome">
            <div>
              <span>WORKSPACE OVERVIEW</span>
              <h3>Welcome to your health hub</h3>
              <p>A connected view of healthcare activity.</p>
            </div>
            <div className="preview-avatar">JS</div>
          </div>

          <div className="preview-stats">
            <div className="preview-stat">
              <span><Users size={15} /></span>
              <small>Patient records</small>
              <strong>Organized</strong>
              <em>In one place</em>
            </div>
            <div className="preview-stat">
              <span><CalendarDays size={15} /></span>
              <small>Appointments</small>
              <strong>Managed</strong>
              <em>Clear scheduling</em>
            </div>
            <div className="preview-stat">
              <span><ShieldCheck size={15} /></span>
              <small>Data access</small>
              <strong>Controlled</strong>
              <em>Permission aware</em>
            </div>
          </div>

          <div className="preview-lower">
            <div className="preview-chart">
              <div className="preview-card-title">
                <b>Care coordination</b><span>Platform overview</span>
              </div>
              <div className="chart-bars">
                {[35, 55, 43, 76, 58, 88, 66, 96, 72, 82, 62, 91].map((h, i) => (
                  <div key={i} style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className="chart-labels"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Dec</span></div>
            </div>
            <div className="preview-activity">
              <b>Platform modules</b>
              {["Medical records", "Appointments", "Referrals"].map((item, i) => (
                <div className="activity-row" key={item}>
                  <span className={`activity-icon a${i}`}><Check size={13} /></span>
                  <span>{item}</span>
                  <ChevronRight size={14} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [featureIndex, setFeatureIndex] = useState(0);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  const nextFeatures = () => setFeatureIndex((prev) => (prev + 1) % features.length);
  const prevFeatures = () => setFeatureIndex((prev) => (prev - 1 + features.length) % features.length);
  const nextTestimonial = () => setTestimonialIndex((prev) => (prev + 1) % testimonials.length);
  const prevTestimonial = () => setTestimonialIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  const visibleFeatures = [0, 1, 2].map((offset) => features[(featureIndex + offset) % features.length]);
  const currentTestimonial = testimonials[testimonialIndex];

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className={`app-shell ${dark ? "dark-theme" : ""}`}>
      <div className="announcement">
        <span className="announcement-dot" />
        Building a more connected healthcare experience
        <a href="#about">Discover our vision <ArrowUpRight size={13} /></a>
      </div>

      <header className="site-header">
        <nav className="navbar container">
          <a className="brand" href="#home" onClick={closeMobile}>
            <span className="brand-symbol"><HeartPulse size={23} /></span>
            <span>Jeevan<span>Setu</span><small>CONNECTED HEALTHCARE</small></span>
          </a>

          <div className={`nav-links ${mobileOpen ? "nav-open" : ""}`}>
            <a href="#home" onClick={closeMobile}>Home</a>
            <a href="#features" onClick={closeMobile}>Features</a>
            <a href="#how-it-works" onClick={closeMobile}>How it works</a>
            <a href="#about" onClick={closeMobile}>About us</a>
            <a href="#faq" onClick={closeMobile}>FAQs</a>
            <div className="mobile-actions">
  <Link
    className="button button-outline"
    to="/login"
    onClick={closeMobile}
  >
    Login
  </Link>

  <Link
    className="button button-primary"
    to="/register"
    onClick={closeMobile}
  >
    Register <ArrowUpRight size={16} />
  </Link>

            </div>
          </div>

          <div className="nav-actions">
            <button className="theme-toggle" onClick={() => setDark(!dark)} aria-label="Toggle color theme">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
           <Link className="nav-contact" to="/login">
  Login
</Link>

<Link className="button button-primary nav-cta" to="/register">
  Register <ArrowUpRight size={16} />
</Link>
            <button className="menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
              {mobileOpen ? <X /> : <Menu />}
            </button>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-glow glow-one" />
          <div className="hero-glow glow-two" />
          <div className="container hero-grid">
            <motion.div className="hero-copy"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}>
              <div className="hero-badge"><span><Heart size={13} fill="currentColor" /></span> A bridge to better healthcare</div>
              <h1>Healthcare that connects. <span>Care that matters.</span></h1>
              <p className="hero-description">
                Bringing patients, doctors and hospitals closer through connected medical records, smarter referrals and simpler healthcare coordination.
              </p>
              <div className="hero-buttons">
                <a className="button button-primary button-large" href="#features">Explore the platform <ArrowUpRight size={18} /></a>
                <a className="button button-soft button-large" href="#how-it-works"><span className="play-icon">▶</span> How it works</a>
              </div>
              <div className="hero-trust">
                <div className="trust-icons"><span><HeartPulse /></span><span><Stethoscope /></span><span><Hospital /></span></div>
                <div><b>One connected ecosystem</b><small>Patients · Doctors · Hospitals</small></div>
              </div>
            </motion.div>

            <motion.div className="hero-visual"
              initial={{ opacity: 0, x: 35 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}>
              <div className="visual-orbit orbit-one" />
              <div className="visual-orbit orbit-two" />
              <div className="floating-note note-top"><span><ShieldCheck size={17} /></span><div><b>Privacy-aware</b><small>Designed around consent</small></div></div>
              <DashboardPreview />
              <div className="floating-note note-bottom"><span><Activity size={17} /></span><div><b>Connected care</b><small>Information in one place</small></div></div>
            </motion.div>
          </div>
          <div className="hero-bottom container">
            <span>DESIGNED FOR CONNECTED CARE</span>
            <div><span><Hospital size={16} /> Hospitals</span><span><Stethoscope size={16} /> Doctors</span><span><HeartPulse size={16} /> Patients</span><span><ShieldCheck size={16} /> Administrators</span></div>
          </div>
        </section>

        <section className="intro-strip">
          <div className="container intro-inner">
            <span className="intro-mark"><Sparkles size={20} /></span>
            <p>Healthcare information should move with the patient — <b>not get lost between systems.</b></p>
            <a href="#about">Our vision <ArrowRight size={16} /></a>
          </div>
        </section>

        <section className="section features-section" id="features">
          <div className="container">
            <SectionHeading eyebrow="THE JEEVANSETU PLATFORM" title={<>Everything connected. <span>Care simplified.</span></>} description="A thoughtfully connected set of tools designed to support better coordination across the healthcare journey." />
            <div className="carousel-toolbar">
              <span><b>Platform capabilities</b><small>Explore what brings healthcare together</small></span>
              <div className="carousel-controls">
                <button onClick={prevFeatures} aria-label="Previous features"><ArrowLeft /></button>
                <button onClick={nextFeatures} aria-label="Next features"><ArrowRight /></button>
              </div>
            </div>
            <div className="feature-grid">
              <AnimatePresence mode="popLayout">
                {visibleFeatures.map((feature, i) => {
                  const Icon = feature.icon;
                  return (
                    <motion.article className="feature-card" key={feature.title}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.3, delay: i * 0.06 }}>
                      <div className="feature-icon"><Icon size={23} /></div>
                      <span className="feature-tag">{feature.tag}</span>
                      <h3>{feature.title}</h3>
                      <p>{feature.description}</p>
                      <a href="#how-it-works" aria-label={`Learn about ${feature.title}`}><ArrowUpRight size={19} /></a>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
            <div className="carousel-progress">
              <div><span style={{ width: `${((featureIndex + 1) / features.length) * 100}%` }} /></div>
              <small>{String(featureIndex + 1).padStart(2, "0")} / {String(features.length).padStart(2, "0")}</small>
            </div>
          </div>
        </section>

        <section className="section how-section" id="how-it-works">
          <div className="container how-grid">
            <div className="how-copy">
              <SectionHeading center={false} eyebrow="A SIMPLE JOURNEY" title={<>Connected care, <span>made simpler.</span></>} description="A coordinated experience that helps healthcare participants work together through a clear and organized process." />
              <a className="button button-primary" href="#contact">Explore JeevanSetu <ArrowUpRight size={16} /></a>
            </div>
            <div className="steps-list">
              <div className="step-item">
                <span className="step-number">01</span>
                <div className="step-icon"><Users /></div>
                <div><h3>Connect</h3><p>Patients, doctors and hospitals access their relevant platform workspace.</p></div>
              </div>
              <div className="step-line" />
              <div className="step-item">
                <span className="step-number">02</span>
                <div className="step-icon"><FileHeart /></div>
                <div><h3>Coordinate</h3><p>Organize records, appointments and referrals through connected workflows.</p></div>
              </div>
              <div className="step-line" />
              <div className="step-item">
                <span className="step-number">03</span>
                <div className="step-icon"><HeartPulse /></div>
                <div><h3>Stay informed</h3><p>Keep relevant healthcare information accessible to authorized participants.</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="section roles-section" id="about">
          <div className="container">
            <SectionHeading eyebrow="BUILT FOR EVERYONE" title={<>One platform. <span>Many connections.</span></>} description="Different healthcare roles, one shared goal: a more connected care experience." />
            <div className="roles-grid">
              {roles.map((role, i) => {
                const Icon = role.icon;
                return (
                  <motion.article className={`role-card ${role.color}`} key={role.title}
                    whileHover={{ y: -7 }} transition={{ duration: 0.2 }}>
                    <div className="role-top"><span className="role-icon"><Icon size={25} /></span><span className="role-index">0{i + 1}</span></div>
                    <h3>{role.title}</h3>
                    <p>{role.description}</p>
                    <a href="#contact">Discover more <ArrowUpRight size={16} /></a>
                    <div className="role-decoration"><Icon size={100} /></div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section privacy-section">
          <div className="container privacy-panel">
            <div className="privacy-art">
              <div className="privacy-circle circle-large"><ShieldCheck size={72} /></div>
              <div className="privacy-circle circle-small"><LockKeyhole size={23} /></div>
              <div className="privacy-spark spark-a">✳</div>
              <div className="privacy-spark spark-b">✦</div>
            </div>
            <div className="privacy-copy">
              <span className="eyebrow"><ShieldCheck size={14} /> PRIVACY BY DESIGN</span>
              <h2>Trust is at the heart of <span>connected healthcare.</span></h2>
              <p>Healthcare information deserves thoughtful protection. JeevanSetu is designed around controlled access, consent-aware workflows and responsible handling of patient information.</p>
              <div className="privacy-points">
                <span><Check size={16} /> Role-based access approach</span>
                <span><Check size={16} /> Consent-aware workflows</span>
                <span><Check size={16} /> Organized health information</span>
              </div>
              <a href="#faq" className="text-link">Learn about the platform <ArrowRight size={16} /></a>
            </div>
          </div>
        </section>

        <section className="section testimonial-section">
          <div className="container testimonial-container">
            <SectionHeading eyebrow="THE VISION" title={<>Better connections. <span>Better experiences.</span></>} description="The idea behind JeevanSetu is simple: make healthcare coordination feel more connected." />
            <div className="testimonial-card">
              <div className="quote-symbol"><Quote size={30} /></div>
              <AnimatePresence mode="wait">
                <motion.div key={testimonialIndex} className="testimonial-content"
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
                  <div className="stars"><Star /><Star /><Star /><Star /><Star /></div>
                  <blockquote>“{currentTestimonial.quote}”</blockquote>
                  <div className="testimonial-person">
                    <span className="testimonial-avatar">{currentTestimonial.initials}</span>
                    <div><b>{currentTestimonial.name}</b><small>{currentTestimonial.role}</small></div>
                  </div>
                </motion.div>
              </AnimatePresence>
              <div className="testimonial-controls">
                <button onClick={prevTestimonial} aria-label="Previous testimonial"><ArrowLeft /></button>
                <span>0{testimonialIndex + 1} <i /> 0{testimonials.length}</span>
                <button onClick={nextTestimonial} aria-label="Next testimonial"><ArrowRight /></button>
              </div>
            </div>
            <p className="testimonial-note">These are platform vision statements, not customer reviews.</p>
          </div>
        </section>

        <section className="section faq-section" id="faq">
          <div className="container faq-grid">
            <div>
              <SectionHeading center={false} eyebrow="GOT QUESTIONS?" title={<>A little more <span>about us.</span></>} description="Curious about how JeevanSetu brings healthcare participants together? Start here." />
              <div className="faq-help"><MessageCircle size={19} /><span>Still curious?<a href="#contact"> Talk to our team</a></span></div>
            </div>
            <div className="faq-list">
              {faqs.map((faq, i) => (
                <div className={`faq-item ${openFaq === i ? "faq-active" : ""}`} key={faq.question}>
                  <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                    <span>{faq.question}</span>
                    <span className="faq-plus">{openFaq === i ? <X size={17} /> : <Plus size={18} />}</span>
                  </button>
                  <AnimatePresence initial={false}>
                    {openFaq === i && (
                      <motion.div className="faq-answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}>
                        <p>{faq.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-section" id="contact">
          <div className="container cta-panel">
            <div className="cta-decoration cta-deco-one" />
            <div className="cta-decoration cta-deco-two" />
            <span className="cta-label"><HeartPulse size={15} /> THE FUTURE OF CONNECTED CARE</span>
            <h2>Let's make healthcare <span>more connected.</span></h2>
            <p>Discover a more organized way for patients, doctors and hospitals to work together.</p>
            <div className="cta-actions">
              <a href="mailto:contact@jeevansetu.example" className="button button-white">Get in touch <ArrowUpRight size={17} /></a>
              <a href="#home" className="button button-cta-outline">Back to top <ArrowUpRight size={16} /></a>
            </div>
            <small className="cta-footnote">JeevanSetu · Connected healthcare, thoughtfully designed.</small>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-brand">
            <a className="brand" href="#home"><span className="brand-symbol"><HeartPulse size={23} /></span><span>Jeevan<span>Setu</span><small>CONNECTED HEALTHCARE</small></span></a>
            <p>Bringing healthcare participants closer through connected information and coordinated care workflows.</p>
            <div className="footer-social"><a href="#contact" aria-label="Contact"><MessageCircle /></a><a href="#features" aria-label="Features"><Globe2 /></a></div>
          </div>
          <div className="footer-column"><b>Platform</b><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="#about">Who it's for</a></div>
          <div className="footer-column"><b>Explore</b><a href="#faq">FAQs</a><a href="#about">Our vision</a><a href="#contact">Contact</a></div>
          <div className="footer-column"><b>Get in touch</b><span>Have a question?</span><a href="mailto:contact@jeevansetu.example">Contact our team <ArrowUpRight size={14} /></a></div>
        </div>
        <div className="container footer-bottom"><span>© {new Date().getFullYear()} JeevanSetu. All rights reserved.</span><span>Designed for connected healthcare <Heart size={13} fill="currentColor" /></span></div>
      </footer>
    </div>
  );
}

export default App;