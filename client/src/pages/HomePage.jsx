import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Mouse,
  Rocket,
  ShieldCheck,
  Star,
} from 'lucide-react';
import PublicHeader from '../components/PublicHeader';
import PublicFooter from '../components/PublicFooter';
import PublicSupportChat from '../components/PublicSupportChat';
import { HOME_FEATURE_IMAGE, HOME_HERO_SLIDES, getCourseHeroImage } from '../data/images';
import api from '../lib/api';

const formatTrainingDate = (value) => {
  const date = new Date(String(value || '').slice(0, 10) + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return 'Date to be confirmed';
  return date.toLocaleDateString('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const REVIEWS = [
  {
    quote:
      'The depth of technical knowledge provided during the engineering workshop was unparalleled. Aeroconsult sets the bar for aviation training in West Africa.',
    name: 'John O.',
    role: 'Maintenance Engineer',
  },
  {
    quote:
      'Professionalism at its peak. The instructors are real-world experts who bring practical scenarios into the classroom. Highly recommended for any professional.',
    name: 'Sarah A.',
    role: 'Operations Manager',
  },
  {
    quote:
      'Getting my SMS certification here was a career-defining move. The facilities and the curriculum are perfectly aligned with NCAA and ICAO standards.',
    name: 'Ibrahim K.',
    role: 'Safety Officer',
  },
];

function RevealSection({ className = '', children }) {
  const [isVisible, setIsVisible] = useState(false);
  const [node, setNode] = useState(null);

  useEffect(() => {
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return (
    <div
      ref={setNode}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [progress, setProgress] = useState(1);
  const [upcomingCourses, setUpcomingCourses] = useState([]);
  const [upcomingCoursesLoading, setUpcomingCoursesLoading] = useState(true);
  const [upcomingCoursePage, setUpcomingCoursePage] = useState(0);

  useEffect(() => {
    const durationMs = 7000;
    const tickMs = 70;
    const progressStep = (100 * tickMs) / durationMs;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
              setActiveSlide((slide) => (slide + 1) % HOME_HERO_SLIDES.length);
          return 1;
        }
        return Math.min(100, prev + progressStep);
      });
    }, tickMs);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    api.get('/api/calendar/public/events')
      .then((response) => {
        const events = Array.isArray(response.data?.data) ? response.data.data : [];
        setUpcomingCourses(events.filter((event) =>
          String(event.category || '').toLowerCase() === 'course' && Boolean(event.course_slug)
        ).slice(0, 3));
      })
      .catch(() => setUpcomingCourses([]))
      .finally(() => setUpcomingCoursesLoading(false));
  }, []);

  const heroStyle = useMemo(
    () => ({ backgroundImage: `url(${HOME_HERO_SLIDES[activeSlide]})` }),
    [activeSlide]
  );
  const upcomingCoursePages = Math.ceil(upcomingCourses.length / 3);
  const displayedUpcomingCourses = upcomingCourses.slice(upcomingCoursePage * 3, upcomingCoursePage * 3 + 3);

  useEffect(() => {
    if (upcomingCoursePage >= upcomingCoursePages && upcomingCoursePages > 0) {
      setUpcomingCoursePage(upcomingCoursePages - 1);
    }
  }, [upcomingCoursePage, upcomingCoursePages]);

  return (
    <div className="bg-white text-[#2B2A4C]">
      <PublicHeader />

      <section className="relative min-h-screen overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-1000"
          style={heroStyle}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#2B2A4C]/70 via-[#2B2A4C]/55 to-[#2B2A4C]/80"
          aria-hidden="true"
        />

        <div className="container-max relative z-10 flex min-h-screen items-center justify-center px-6 pt-28 pb-24 lg:px-12">
          <div className="relative z-20 mx-auto flex max-w-4xl flex-col items-center gap-8 px-4 text-center">
            <h1 className="font-display text-5xl font-extrabold tracking-tight text-white drop-shadow-lg md:text-7xl">
              Welcome to
              <br />
              <span
                className="text-[#2095D3]"
                style={{ WebkitTextStroke: '0.4px rgba(255, 255, 255, 0.75)', textShadow: '0 0 0.8px rgba(255, 255, 255, 0.25)' }}
              >
                Aeroconsult Ltd.
              </span>
            </h1>
            <p className="max-w-2xl text-base font-light leading-relaxed tracking-wide text-white/90 sm:text-lg md:text-xl lg:text-2xl">
              Pioneering Excellence in Aviation Technical Consultancy & Professional Training.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-4">
              <Link
                to="/register"
                className="bg-[#2095D3] px-10 py-4 text-sm font-bold uppercase tracking-widest text-white transition-all hover:scale-105 hover:bg-[#1A7BB1]"
              >
                Register Now
              </Link>
              <Link
                to="/courses"
                className="border-2 border-white px-10 py-4 text-sm font-bold uppercase tracking-widest text-white transition-all hover:scale-105 hover:bg-white hover:text-[#2B2A4C]"
              >
                View Courses
              </Link>
            </div>
          </div>

          <div className="absolute bottom-14 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-white/75">
            <Mouse className="animate-scroll-bounce h-8 w-8" />
            <span className="text-xs font-semibold tracking-[0.35em]">SCROLL</span>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 w-full bg-white/20">
          <div
            className="h-full bg-[#2095D3] transition-[width] duration-75"
            style={{ width: `${progress}%` }}
            aria-label="Hero slide progress"
          />
        </div>
      </section>

      <section className="bg-white py-32 px-container-padding">
        <RevealSection className="mx-auto grid max-w-7xl items-center gap-20 lg:grid-cols-2">
          <div className="space-y-8">
            <h2 className="font-display text-4xl font-black leading-tight text-brand-deep md:text-5xl">
              Welcome to <br /> Aeroconsult Ltd.
            </h2>
            <p className="text-lg font-light leading-relaxed text-slate-600">
              We are a leading specialist aviation technical consultancy firm in Nigeria offering services in operations, engineering and management consulting to aviation and allied industries.
            </p>
            <p className="text-base font-light leading-relaxed text-slate-600">
              Based in Lagos, we provide aviation training in Lagos, including cabin crew and flight dispatcher training, aviation safety training in Nigeria, and aircraft maintenance training.
            </p>
            <div className="border-l-8 border-brand-primary bg-slate-50 p-5 shadow-sm sm:p-8">
              <p className="text-base font-semibold italic text-brand-deep sm:text-xl">
                "Approved by the Nigerian Civil Aviation Authority (NCAA) as an Approved Training Organisation (ATO) with Approval No: ATO/AA/002."
              </p>
            </div>
          </div>
          <div className="group relative hidden lg:block">
            <div className="absolute -inset-4 bg-brand-accent/20 transition-colors group-hover:bg-brand-accent/30" />
            <img
              src={HOME_FEATURE_IMAGE}
              alt="Aviation professionals in a modern training hangar"
              className="relative h-[500px] w-full object-cover grayscale transition-all duration-700 hover:grayscale-0 shadow-2xl"
            />
          </div>
        </RevealSection>
      </section>

      <section className="bg-brand-deep py-12 text-white md:py-24">
        <RevealSection className="mx-auto grid max-w-7xl gap-4 bg-white/10 px-4 sm:px-6 md:grid-cols-2 md:gap-px md:px-8">
          <article className="group bg-brand-deep px-5 py-5 transition-colors hover:bg-slate-900 sm:px-8 sm:py-10 md:p-16">
            <Eye className="mb-3 h-8 w-8 text-brand-accent sm:mb-6 sm:h-12 sm:w-12" />
            <h3 className="mb-2 text-xl font-bold tracking-tight sm:mb-6 sm:text-3xl">Our Vision</h3>
            <p className="text-sm leading-relaxed text-white/70 transition-colors group-hover:text-white sm:text-lg">
              To be a world-class aviation service provider and training organization, being one of the best in Africa.
            </p>
          </article>
          <article className="group bg-brand-deep px-5 py-5 transition-colors hover:bg-slate-900 sm:border-l sm:border-white/10 sm:px-8 sm:py-10 md:p-16">
            <Rocket className="mb-3 h-8 w-8 text-brand-accent sm:mb-6 sm:h-12 sm:w-12" />
            <h3 className="mb-2 text-xl font-bold tracking-tight sm:mb-6 sm:text-3xl">Our Mission</h3>
            <p className="text-sm leading-relaxed text-white/70 transition-colors group-hover:text-white sm:text-lg">
              Pulling together the highest level of Aviation resources to sustain professional standards and professionalism in the entire Aviation Industry through training, promoting safety and quality for excellent services and global best practices.
            </p>
          </article>
        </RevealSection>
      </section>

      <section className="bg-slate-50 py-32 px-8">
        <RevealSection className="mx-auto max-w-7xl">
          <div className="mb-16 flex items-end justify-between">
            <div>
              <h2 className="mb-4 text-2xl font-black text-brand-deep sm:text-4xl">
                Upcoming Training
              </h2>
              <div className="h-1 w-24 bg-brand-primary" />
            </div>
            <Link
              to="/courses"
              className="flex items-center gap-2 font-bold text-brand-primary transition-all hover:gap-4"
            >
              View All Courses <ArrowRight className="h-5 w-5" />
            </Link>
          </div>

          {upcomingCoursesLoading && <p className="py-10 text-center text-sm text-slate-500">Loading upcoming course dates…</p>}
          {!upcomingCoursesLoading && upcomingCourses.length === 0 && (
            <p className="rounded-xl border border-slate-100 bg-white px-6 py-10 text-center text-sm text-slate-500">
              No upcoming course dates are scheduled at the moment. Please check the training calendar again soon.
            </p>
          )}
          {!upcomingCoursesLoading && upcomingCourses.length > 0 && (
          <>
            {upcomingCoursePages > 1 && (
              <div className="mb-6 flex items-center justify-end gap-3">
                <p className="mr-auto text-sm font-medium text-slate-500">
                  Showing {upcomingCoursePage * 3 + 1}–{Math.min((upcomingCoursePage + 1) * 3, upcomingCourses.length)} of {upcomingCourses.length} upcoming course dates
                </p>
                <button
                  type="button"
                  onClick={() => setUpcomingCoursePage((page) => Math.max(0, page - 1))}
                  disabled={upcomingCoursePage === 0}
                  aria-label="Show previous upcoming courses"
                  className="rounded-full border border-slate-200 p-2 text-[#2B2A4C] transition hover:border-[#2095D3] hover:text-[#2095D3] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setUpcomingCoursePage((page) => Math.min(upcomingCoursePages - 1, page + 1))}
                  disabled={upcomingCoursePage === upcomingCoursePages - 1}
                  aria-label="Show more upcoming courses"
                  className="rounded-full border border-slate-200 p-2 text-[#2B2A4C] transition hover:border-[#2095D3] hover:text-[#2095D3] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          <div className="grid gap-8 md:grid-cols-3">
            {displayedUpcomingCourses.map((event, index) => (
              <Link
                key={event.id}
                to={`/courses/${event.course_slug}`}
                className="group block overflow-hidden rounded-none border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:shadow-2xl"
              >
                <div className="relative h-64 overflow-hidden rounded-none">
                  <img
                    src={getCourseHeroImage({
                      slug: event.course_slug,
                      title: event.course_title || event.title,
                    }, index)}
                    alt={event.course_title || event.title}
                    className="h-full w-full rounded-none object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-4 top-4 bg-[#2095D3] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                    Upcoming Course
                  </div>
                </div>
                <div className="p-8">
                  <h4 className="mb-4 line-clamp-2 text-xl font-bold text-brand-deep">{event.course_title || event.title}</h4>
                  <p className="mb-6 line-clamp-3 text-sm leading-relaxed text-slate-500">
                    {event.course_description || event.description || 'Course details are available on the course page.'}
                  </p>
                  <div className="flex items-center justify-between gap-3 border-t border-slate-50 pt-6">
                    <span className="flex items-center gap-2 text-sm font-bold text-brand-primary"><CalendarDays className="h-4 w-4" />{formatTrainingDate(event.event_date)}</span>
                    <ArrowRight className="h-5 w-5 text-slate-300 transition-colors group-hover:text-brand-primary" />
                  </div>
                  {event.course_duration && <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-500"><Clock3 className="h-4 w-4" />{event.course_duration}</p>}
                </div>
              </Link>
            ))}
          </div>
          </>
          )}
        </RevealSection>
      </section>

      <section className="relative overflow-hidden py-14 md:py-32">
        <div className="absolute inset-0 origin-right translate-y-20 skew-y-3 bg-brand-primary opacity-5" />
        <RevealSection className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 md:px-8">
          <ShieldCheck className="mx-auto mb-4 h-10 w-10 text-brand-primary sm:mb-8 sm:h-16 sm:w-16" />
          <h2 className="mb-4 text-2xl font-black uppercase tracking-tight text-brand-deep sm:mb-10 sm:text-4xl">
            Quality Policy
          </h2>
          <p className="mx-auto max-w-3xl text-sm font-light italic leading-relaxed text-slate-700 sm:text-lg md:text-2xl">
            "Aeroconsult Limited is committed to the delivery of high-quality products in its air transport consultancy, aviation training and our related business endeavours, that meet the needs and expectations of our customers by leveraging on relevant regulations and standards. We will continually strive to improve the quality of our delivered products as well as processes we use to fulfill those obligations."
          </p>
          <div className="mt-6 hidden items-center justify-center gap-4 sm:mt-12 sm:flex">
            <div className="h-px w-12 bg-brand-primary" />
            <span className="text-xs font-bold uppercase tracking-widest text-brand-deep">Certified Standards</span>
            <div className="h-px w-12 bg-brand-primary" />
          </div>
        </RevealSection>
      </section>

      <section className="px-8 py-32">
        <RevealSection className="mx-auto max-w-7xl">
          <div className="mb-20 text-center">
            <h2 className="mb-4 text-2xl font-black text-brand-deep sm:text-4xl">
              Student Testimonials
            </h2>
            <p className="hidden text-xs font-bold uppercase tracking-widest text-slate-500 sm:block">
              Voices of Success
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {REVIEWS.map((review) => (
              <article
                key={review.name}
                className="relative rounded-3xl border border-slate-100 bg-white p-6 italic text-slate-600 shadow-sm sm:p-10"
              >
                <span className="absolute -top-6 left-10 text-6xl text-brand-accent/30">"</span>
                <p>{review.quote}</p>
                <div className="mt-6 flex items-center gap-4 not-italic sm:mt-8">
                  <div className="h-12 w-12 rounded-full bg-brand-accent/20" />
                  <div>
                    <p className="font-bold text-brand-deep">{review.name}</p>
                    <p className="text-xs text-slate-400">{review.role}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1 text-brand-primary not-italic">
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                </div>
              </article>
            ))}
          </div>
        </RevealSection>
      </section>

      <PublicFooter />
      <PublicSupportChat />
    </div>
  );
}

export default HomePage;
