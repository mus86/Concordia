import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { CAMPUS_IMAGES } from '../../data/defaultData';
import { signInWithGoogle } from '../../lib/firebase';
import { submitInquiry } from '../../services/collegeService';
import type { Branch, SiteConfig } from '../../types/college';

interface AdmissionsPageProps {
  config: SiteConfig;
  branches: Branch[];
  firebaseUser: User | null;
}

export function AdmissionsPage({ config, branches, firebaseUser }: AdmissionsPageProps) {
  const [formTab, setFormTab] = useState<'admission_application' | 'contact'>('admission_application');
  const [applicantName, setApplicantName] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(firebaseUser?.email || '');
  const [year, setYear] = useState('1st Year');
  const [program, setProgram] = useState('F.Sc Pre-Medical');
  const [matricMarks, setMatricMarks] = useState('');
  const [branch, setBranch] = useState(branches[0]?.name || 'Concordia College Sahiwal (Flagship Campus)');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (firebaseUser?.email && !email) {
      setEmail(firebaseUser.email);
    }
  }, [firebaseUser, email]);

  const handleOneTimeGoogleSignIn = async () => {
    setErrorMsg(null);
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!firebaseUser) {
      setErrorMsg('Please sign in once with Google first before submitting your application or inquiry.');
      return;
    }
    if (applicantName.trim().length < 2 || phone.trim().length < 6) {
      setErrorMsg('Please enter your full name and a valid contact phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const refId = await submitInquiry({
        type: formTab,
        applicantName,
        guardianName,
        phone,
        email: email || firebaseUser.email || '',
        program: formTab === 'admission_application' ? program : 'General Inquiry',
        year: formTab === 'admission_application' ? year : '',
        matricMarks,
        branch,
        message,
      });
      setSubmittedRef(refId);
      setApplicantName('');
      setGuardianName('');
      setPhone('');
      setEmail('');
      setMatricMarks('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = `https://wa.me/${config.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Assalam-o-Alaikum, I would like admission information for Concordia College Sahiwal.',
  )}`;

  return (
    <div className="bg-concordia-canvas text-[#111827]">
      <section className="border-b border-[#EAE3DA] bg-concordia-hero-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-lg border border-[#EAE3DA] bg-white px-3 py-1.5 shadow-2xs">
              <img
                src={CAMPUS_IMAGES.logo}
                alt="Concordia College Logo"
                className="h-6 w-auto object-contain"
              />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D94E1F]">
              Admissions &amp; Inquiries · Powered by Zelqavi Web Studio
            </p>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#111827] sm:text-5xl">
            Apply to Concordia College Sahiwal
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
            {config.admissionStatus}. Complete the online student application or send a direct inquiry to our Sahiwal admissions office.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: Crisp White Application Form */}
          <div className="rounded-2xl border border-[#EAE3DA] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <div className="inline-flex rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] p-1">
              <button
                type="button"
                onClick={() => {
                  setFormTab('admission_application');
                  setSubmittedRef(null);
                }}
                className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  formTab === 'admission_application'
                    ? 'bg-[#D94E1F] text-white'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                Student Admission Form
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormTab('contact');
                  setSubmittedRef(null);
                }}
                className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  formTab === 'contact'
                    ? 'bg-[#D94E1F] text-white'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                Contact &amp; Inquiry Form
              </button>
            </div>

            {submittedRef && (
              <div className="mt-6 flex items-start gap-3 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold">Submission Received Successfully</p>
                  <p className="mt-1 text-xs text-emerald-800">
                    Reference ID: <span className="font-mono font-bold">{submittedRef}</span>. Our Sahiwal Admissions Counselor will contact you shortly.
                  </p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="mt-6 rounded-lg border border-red-300 bg-red-50 p-3.5 text-xs font-medium text-red-700">
                {errorMsg}
              </div>
            )}

            {!firebaseUser ? (
              <div className="mt-6 rounded-xl border border-[#D94E1F]/30 bg-[#FFF4EE] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B83B14]">
                  One-Time Login Required to Apply
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#7C2D12]">
                  Please sign in once with Google before sending an admission application or inquiry. After signing in once, you can browse the entire website and submit admissions freely (private classrooms and website edits remain locked unless you sign in with a Student ID or Staff/Admin ID).
                </p>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleOneTimeGoogleSignIn}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#D94E1F] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#B83B14] disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {authBusy ? 'Signing In...' : 'Sign In Once with Google to Continue'}
                </button>
              </div>
            ) : (
              <div className="mt-6 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
                <span>
                  Signed in once as <span className="font-semibold">{firebaseUser.displayName || firebaseUser.email}</span> — ready to apply.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    {formTab === 'admission_application' ? 'Student Full Name *' : 'Your Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="e.g., Muhammad Hamza"
                    className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                  />
                </div>

                {formTab === 'admission_application' ? (
                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">
                      Father / Guardian Name
                    </label>
                    <input
                      type="text"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="e.g., Tariq Javed"
                      className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 0000000"
                    className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    {formTab === 'admission_application' ? 'Preferred Branch' : 'Campus Branch'}
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {formTab === 'admission_application' && (
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                  />
                </div>
              )}

              {formTab === 'admission_application' && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">Class / Year</label>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                    >
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">Academic Stream</label>
                    <select
                      value={program}
                      onChange={(e) => setProgram(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                    >
                      <option value="F.Sc Pre-Medical">F.Sc Pre-Medical</option>
                      <option value="F.Sc Pre-Engineering">F.Sc Pre-Engineering</option>
                      <option value="ICS (Computer Science)">ICS (Computer Science)</option>
                      <option value="I.Com">I.Com</option>
                      <option value="F.A Humanities">F.A Humanities</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">
                      Matric Marks / %
                    </label>
                    <input
                      type="text"
                      value={matricMarks}
                      onChange={(e) => setMatricMarks(e.target.value)}
                      placeholder="e.g., 1045 / 1200"
                      className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  {formTab === 'admission_application'
                    ? 'Previous School & Additional Notes'
                    : 'Your Message / Question'}
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question, previous school details, or scholarship inquiry..."
                  className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !firebaseUser}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D94E1F] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B83B14] disabled:cursor-not-allowed disabled:opacity-55"
              >
                <Send className="h-4 w-4" />
                {!firebaseUser
                  ? 'Sign In Above to Submit'
                  : submitting
                  ? 'Submitting...'
                  : formTab === 'admission_application'
                  ? 'Submit Admission Application'
                  : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Right: Contact & Merit Tiers */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl bg-gradient-to-br from-[#D94E1F] via-[#B83B14] to-[#8C2D0E] p-6 text-white shadow-md">
              <p className="text-xs font-semibold uppercase tracking-widest text-orange-100">
                Sahiwal Admissions Desk
              </p>
              <h2 className="mt-2 font-display text-xl font-bold text-white">
                Direct Campus Contact
              </h2>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                  <div>
                    <p className="text-xs text-orange-100">Address</p>
                    <p className="font-medium text-white">{config.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                  <div>
                    <p className="text-xs text-orange-100">Phone</p>
                    <p className="font-mono font-bold tabular-nums text-white">{config.contactPhone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                  <div>
                    <p className="text-xs text-orange-100">Email</p>
                    <p className="text-white">{config.contactEmail}</p>
                  </div>
                </div>
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-bold text-[#B83B14] shadow-sm transition-colors hover:bg-orange-50"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp Admissions
              </a>
            </div>

            <div className="rounded-2xl border border-[#EAE3DA] bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D94E1F]">
                Merit Scholarships
              </p>
              <h3 className="mt-2 font-display text-lg font-bold text-[#111827]">
                2026 Fee Waiver Tiers
              </h3>
              <dl className="mt-4 divide-y divide-[#EAE3DA] text-xs">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#4B5563]">90% &amp; Above (Matriculation)</dt>
                  <dd className="font-mono font-bold text-[#D94E1F]">100% Tuition Waiver</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#4B5563]">85% – 89.9%</dt>
                  <dd className="font-mono font-bold text-[#B83B14]">50% Tuition Waiver</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#4B5563]">80% – 84.9%</dt>
                  <dd className="font-mono font-bold text-[#9A3412]">25% Tuition Waiver</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#4B5563]">Kinship / Alumni Sibling</dt>
                  <dd className="font-mono font-bold text-[#374151]">15% Fee Concession</dd>
                </div>
              </dl>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white">
              <div className="border-b border-[#EAE3DA] px-4 py-2.5 text-xs font-semibold text-[#111827]">
                Sahiwal Campus Map (76 Pakpattan Road)
              </div>
              <iframe
                title="Concordia College Sahiwal Google Map"
                src="https://maps.google.com/maps?q=Concordia+College+Sahiwal+76+Pakpattan+Road&t=&z=14&ie=UTF8&iwloc=&output=embed"
                className="h-52 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
