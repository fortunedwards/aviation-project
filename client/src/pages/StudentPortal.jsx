import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle, ArrowRight, BookOpen, CalendarDays, CheckCircle2,
  Clock3, Download, FileText, MapPin, MessageSquareMore, Wallet,
} from 'lucide-react';
import api from '../lib/api';
import { openSquadPaymentModal } from '../lib/squadco';
import ChatWidget from '../components/ChatWidget';
import SideNavBar from '../components/SideNavBar';
import TopNavBar from '../components/TopNavBar';
import { usePopup } from '../components/context/PopupProvider';

const dashboardGradient = 'bg-[radial-gradient(circle_at_top_left,rgba(32,149,211,0.16),transparent_32%),linear-gradient(180deg,#f8fcff_0%,#eef7fd_100%)]';
const formatCurrency = (value) => '₦' + Number(value || 0).toLocaleString('en-NG', { maximumFractionDigits: 2 });
const formatDate = (value, options = { day: 'numeric', month: 'long', year: 'numeric' }) => {
  if (!value) return 'To be confirmed';
  const date = new Date(String(value).slice(0, 10) + 'T00:00:00');
  return Number.isNaN(date.getTime()) ? 'To be confirmed' : date.toLocaleDateString('en-NG', options);
};
const displayName = (profile) => [profile?.surname, profile?.other_names].filter(Boolean).join(' ').trim() || 'Student';
const admissionTone = (status) => {
  const value = String(status || '').toLowerCase();
  if (['approved', 'enrolled'].includes(value)) return 'bg-emerald-100 text-emerald-700';
  if (['rejected', 'declined'].includes(value)) return 'bg-rose-100 text-rose-700';
  return 'bg-sky-100 text-sky-700';
};

const MetricCard = ({ icon: Icon, label, value, tone = 'sky' }) => (
  <article className="rounded-[24px] border border-sky-100/90 bg-white p-5 shadow-[0_20px_40px_rgba(24,56,88,0.06)]">
    <div className="flex items-center justify-between"><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">{label}</p><span className={`rounded-xl p-2 ${tone === 'emerald' ? 'bg-emerald-50 text-emerald-600' : tone === 'amber' ? 'bg-amber-50 text-amber-600' : 'bg-sky-50 text-[#2095D3]'}`}><Icon size={16} /></span></div>
    <p className="mt-4 text-2xl font-black tracking-tight text-[#191839]">{value}</p>
  </article>
);

const StudentPortal = ({ setUser }) => {
  const popup = usePopup();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [paymentStarting, setPaymentStarting] = useState(false);
  const [error, setError] = useState('');
  const token = localStorage.getItem('token');
  const user = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
  }, []);

  const loadProfile = async () => {
    try {
      setError('');
      const response = await api.get('/api/students/profile', { headers: { Authorization: 'Bearer ' + token } });
      setProfile(response.data?.data || null);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Unable to load your student records.');
      if ([401, 403].includes(err.response?.status)) {
        localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); navigate('/login');
      }
    } finally { setLoading(false); }
  };

  useEffect(() => { loadProfile(); }, []);

  const handleLogout = async () => {
    try { if (token) await api.post('/api/auth/logout', {}, { headers: { Authorization: 'Bearer ' + token } }); } catch (err) { console.error('Student logout audit error:', err.message); }
    localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); navigate('/login');
  };

  const handlePayment = async () => {
    if (Number(profile?.course_fee || 0) <= 0) {
      popup.warning('Your tuition fee has not been assigned yet. Please contact the admissions office.', { title: 'Tuition Fee Unavailable' });
      return;
    }
    setPaymentStarting(true);
    try {
      const response = await api.post('/api/payments/initialize', {}, { headers: { Authorization: 'Bearer ' + token } });
      const reference = response.data?.reference;
      if (!reference) throw new Error('The payment service did not return a payment reference.');
      await openSquadPaymentModal({
        email: profile.email, amount: Number(profile.course_fee), reference, customerName: displayName(profile),
        onSuccess: () => navigate('/payment-success?transaction_ref=' + encodeURIComponent(reference)),
        onClose: () => popup.info('Payment was not completed. You can try again when you are ready.', { title: 'Payment Cancelled' }),
      });
    } catch (err) {
      popup.error(err.response?.data?.error || err.message || 'Unable to start tuition payment.', { title: 'Payment Could Not Start' });
    } finally { setPaymentStarting(false); }
  };

  if (loading) return <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50"><div className="h-12 w-12 animate-spin rounded-full border-4 border-[#2095D3] border-t-transparent" /><p className="mt-5 text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Loading student records</p></div>;

  const paymentPaid = String(profile?.payment_status || '').toLowerCase() === 'paid';
  const hasUpcomingDate = Boolean(profile?.next_event_date);

  return (
    <div className="flex min-h-screen bg-slate-50 text-[#2B2A4C]">
      <SideNavBar role="Student" activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout} />
      <TopNavBar role="Student" userName={displayName(profile)} notificationCount={profile?.instructor_remarks ? 1 : 0} onNotificationsClick={() => setActiveTab('dashboard')} />
      <main className="min-w-0 flex-1 px-6 pb-6 pt-24 md:px-8 md:pb-8 md:pt-28">
        {error && <div className="mb-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700"><AlertCircle size={19} />{error}</div>}

        {activeTab === 'dashboard' && (
          <div className={`w-full rounded-[36px] p-4 sm:p-6 lg:p-8 ${dashboardGradient}`}>
            <div className="mx-auto max-w-[1500px] space-y-8">
              <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div><p className="text-[11px] font-bold uppercase tracking-[0.32em] text-[#45A1D6]">Student Dashboard</p><h1 className="mt-4 text-4xl font-black tracking-tight text-[#191839] sm:text-5xl">Welcome, {profile?.surname || 'Student'}</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500">Your admission, selected programme, payment status, and latest academy updates.</p></div>
                <span className={`inline-flex w-fit rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] ${admissionTone(profile?.admission_status)}`}>{profile?.admission_status || 'Pending'} admission</span>
              </header>

              <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard icon={BookOpen} label="Selected Course" value={profile?.course_name || 'Not assigned'} />
                <MetricCard icon={Wallet} label="Tuition Fee" value={formatCurrency(profile?.course_fee)} tone="amber" />
                <MetricCard icon={paymentPaid ? CheckCircle2 : Wallet} label="Payment Status" value={paymentPaid ? 'Paid' : 'Outstanding'} tone={paymentPaid ? 'emerald' : 'amber'} />
                <MetricCard icon={CalendarDays} label="Next Course Date" value={hasUpcomingDate ? formatDate(profile.next_event_date, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not scheduled'} />
              </section>

              <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
                <article className="rounded-[32px] border border-sky-100/90 bg-white p-6 shadow-[0_28px_70px_rgba(24,56,88,0.08)]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#45A1D6]">Programme Summary</p>
                  <h2 className="mt-4 text-2xl font-black text-[#191839]">{profile?.course_name || 'Course not assigned'}</h2>
                  <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">{profile?.course_description || 'Course information will appear once your selected programme is available in the course catalog.'}</p>
                  <div className="mt-6 grid gap-4 border-t border-sky-100 pt-6 sm:grid-cols-3">
                    <div><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Duration</p><p className="mt-2 text-sm font-bold text-slate-700">{profile?.course_duration || 'To be confirmed'}</p></div>
                    <div><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Application ID</p><p className="mt-2 break-all text-sm font-bold text-slate-700">{profile?.application_id || '—'}</p></div>
                    <div><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Submitted</p><p className="mt-2 text-sm font-bold text-slate-700">{formatDate(profile?.submitted_at)}</p></div>
                  </div>
                  <button type="button" onClick={() => setActiveTab('course')} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2095D3] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1785be]">View Course Details <ArrowRight size={16} /></button>
                </article>

                <article className="rounded-[32px] bg-[#2B2A4C] p-6 text-white shadow-[0_28px_70px_rgba(24,56,88,0.18)]">
                  <div className="flex items-center gap-3 text-[#99D2F2]"><Wallet size={20} /><p className="text-[11px] font-bold uppercase tracking-[0.2em]">Financial Clearance</p></div>
                  <p className="mt-7 text-4xl font-black">{paymentPaid ? 'Cleared' : formatCurrency(profile?.course_fee)}</p>
                  <p className="mt-3 text-sm leading-6 text-white/70">{paymentPaid ? 'Your payment has been recorded in the student database.' : 'Complete payment to secure your training place.'}</p>
                  {!paymentPaid && <button type="button" onClick={handlePayment} disabled={paymentStarting} className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2095D3] px-5 py-4 text-sm font-black transition hover:bg-[#1785be] disabled:cursor-not-allowed disabled:opacity-60">{paymentStarting ? 'Opening payment…' : 'Pay Tuition'}<ArrowRight size={17} /></button>}
                </article>
              </section>

              <section className="grid gap-6 xl:grid-cols-2">
                <article className="rounded-[32px] border border-sky-100/90 bg-white p-6 shadow-[0_28px_70px_rgba(24,56,88,0.08)]">
                  <div className="flex items-center gap-3"><CalendarDays className="text-[#2095D3]" size={19} /><p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#45A1D6]">Upcoming Course Date</p></div>
                  {hasUpcomingDate ? <div className="mt-5 rounded-2xl border border-sky-100 bg-slate-50 p-5"><p className="text-xl font-black text-[#191839]">{formatDate(profile.next_event_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p><p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><Clock3 size={15} />{profile.next_event_start_time || 'Time to be confirmed'}{profile.next_event_end_time ? ' – ' + profile.next_event_end_time : ''}</p>{profile.next_event_location && <p className="mt-2 flex items-center gap-2 text-sm text-slate-600"><MapPin size={15} />{profile.next_event_location}</p>}</div> : <p className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-5 text-sm leading-6 text-slate-500">No upcoming event for your selected course is currently in the calendar database.</p>}
                </article>
                <article className="rounded-[32px] border border-sky-100/90 bg-white p-6 shadow-[0_28px_70px_rgba(24,56,88,0.08)]">
                  <div className="flex items-center gap-3"><MessageSquareMore className="text-[#2095D3]" size={19} /><p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#45A1D6]">Admissions Update</p></div>
                  <p className="mt-5 rounded-2xl border border-sky-100 bg-slate-50 p-5 text-sm leading-7 text-slate-700">{profile?.instructor_remarks || 'No admissions remarks have been added to your application yet.'}</p>
                  {profile?.reviewed_at && <p className="mt-3 text-xs font-semibold text-slate-400">Last updated: {formatDate(profile.reviewed_at)}</p>}
                </article>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'course' && (
          <section className={`w-full rounded-[36px] p-4 sm:p-6 lg:p-8 ${dashboardGradient}`}>
            <div className="mx-auto max-w-[1500px]">
              <header className="mb-8"><p className="text-[11px] font-bold uppercase tracking-[0.32em] text-[#45A1D6]">Student Course Workspace</p><h1 className="mt-4 text-4xl font-black tracking-tight text-[#191839] sm:text-5xl">Course Details</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500">Details from the selected course record in the course database.</p></header>
              <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                <article className="rounded-[32px] border border-sky-100/90 bg-white p-6 shadow-[0_28px_70px_rgba(24,56,88,0.08)] sm:p-8">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#45A1D6]">{profile?.course_category || 'Training Programme'}</p>
                  <h2 className="mt-3 text-3xl font-black tracking-tight text-[#191839]">{profile?.course_name || 'Course not assigned'}</h2>
                  <p className="mt-6 text-sm leading-7 text-slate-600">{profile?.course_description || 'A course description has not been entered in the database yet.'}</p>
                  <div className="mt-8 border-t border-sky-100 pt-6"><p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#45A1D6]">Course Outline</p>
                    {Array.isArray(profile?.course_outline) && profile.course_outline.length > 0 ? <ul className="mt-4 grid gap-3 md:grid-cols-2">{profile.course_outline.map((item, index) => <li key={index} className="flex gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700"><CheckCircle2 className="mt-0.5 shrink-0 text-[#2095D3]" size={17} />{item}</li>)}</ul> : <p className="mt-4 text-sm text-slate-500">The course outline has not been added to the database yet.</p>}
                  </div>
                </article>
                <aside className="rounded-[32px] border border-sky-100/90 bg-white p-6 shadow-[0_28px_70px_rgba(24,56,88,0.08)]"><p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#45A1D6]">Programme Summary</p><div className="mt-6 space-y-5">
                  <div><p className="text-xs font-bold uppercase tracking-widest text-slate-400">Duration</p><p className="mt-2 text-lg font-black text-[#191839]">{profile?.course_duration || 'To be confirmed'}</p></div>
                  <div><p className="text-xs font-bold uppercase tracking-widest text-slate-400">Course Fee</p><p className="mt-2 text-lg font-black text-[#191839]">{formatCurrency(profile?.course_catalog_fee || profile?.course_fee)}</p></div>
                  <div><p className="text-xs font-bold uppercase tracking-widest text-slate-400">Registration Fee</p><p className="mt-2 text-lg font-black text-[#191839]">{formatCurrency(profile?.form_fee)}</p></div>
                  <div className="border-t border-sky-100 pt-5"><p className="text-xs font-bold uppercase tracking-widest text-slate-400">Upcoming Course Date</p><p className="mt-2 text-sm font-bold text-[#191839]">{formatDate(profile?.next_event_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
                </div></aside>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'documents' && <section className={`w-full rounded-[36px] p-4 sm:p-6 lg:p-8 ${dashboardGradient}`}><div className="mx-auto max-w-[1500px]"><header className="mb-8"><p className="text-[11px] font-bold uppercase tracking-[0.32em] text-[#45A1D6]">Student Records</p><h1 className="mt-4 text-4xl font-black tracking-tight text-[#191839] sm:text-5xl">Application Documents</h1><p className="mt-4 text-sm text-slate-500">Documents attached to your application record.</p></header><div className="grid gap-6 md:grid-cols-2">{[{ title: 'Passport Photograph', url: profile?.passport_url, icon: FileText }, { title: 'Supporting Certificate', url: profile?.certificate_url, icon: Download }].map(({ title, url, icon: Icon }) => <article key={title} className="rounded-[32px] border border-sky-100/90 bg-white p-6 shadow-[0_28px_70px_rgba(24,56,88,0.08)]"><Icon className="text-[#2095D3]" size={28} /><h2 className="mt-5 text-xl font-black text-[#191839]">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{url ? 'This document is saved on your application record.' : 'No document was supplied for this item.'}</p>{url && <a href={url} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2095D3] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1785be]">Open Document <ArrowRight size={16} /></a>}</article>)}</div></div></section>}
      </main>
      <ChatWidget user={{ ...user, ...profile, id: profile?.student_user_id || user?.id }} />
    </div>
  );
};

export default StudentPortal;
