import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import nuaLogoAnimation from '../assets/NUA-Video.mp4';
import nuaLogo from '../assets/logo.png';
import { STATIC_IMAGES, INITIAL_UPCOMING_EVENTS, INITIAL_PAST_EVENTS, INITIAL_EXCO, getApiBaseUrl, fetchWithTimeout, sortEventsNewestFirst } from '../data/staticData';
import { usePageMeta } from '../hooks/usePageMeta';

// Helper to provide distinctive styling for top-tier Executive roles
function getRoleBadgeStyle(role = '') {
  const r = role.toLowerCase();
  if (r.includes('president') || r.includes('secretary') || r.includes('treasurer')) {
    return 'bg-amber-50 text-amber-900 border-amber-200/80 font-black';
  }
  return 'bg-emerald-50 text-emerald-900 border-emerald-200 font-bold';
}

function parseEventDate(dateStr) {
  if (!dateStr || dateStr.toLowerCase().includes('tba')) {
    return { month: 'TBA', day: '—' };
  }
  const parts = dateStr.trim().split(/[\s,]+/);
  if (parts.length >= 2) {
    const month = parts[0].substring(0, 3).toUpperCase();
    const day = parts[1].replace(/[^0-9-]/g, '') || '—';
    return { month, day };
  }
  return { month: 'EVT', day: '—' };
}

export function HomePage() {
  usePageMeta(
    'NUA | Home — Nuwara Eliya Undergraduate Association',
    'Empowering Upcountry society and inspiring Nuwara Eliya through student-led education, career guidance, and community leadership.'
  );
  const [upcomingEvents, setUpcomingEvents] = useState(() => sortEventsNewestFirst(INITIAL_UPCOMING_EVENTS));
  const [pastEvents, setPastEvents] = useState(() => sortEventsNewestFirst(INITIAL_PAST_EVENTS));
  const [exco, setExco] = useState(INITIAL_EXCO);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const visionVideoRef = useRef(null);

  const handleVideoPlay = () => {
    const video = visionVideoRef.current;
    if (!video) return;
    if (video.ended) {
      video.currentTime = 0;
    }
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
    setIsVideoPlaying(true);
  };

  const handleVideoPause = () => {
    const video = visionVideoRef.current;
    if (!video) return;
    video.pause();
    setIsVideoPlaying(false);
  };

  const handleVideoToggle = () => {
    if (isVideoPlaying) {
      handleVideoPause();
    } else {
      handleVideoPlay();
    }
  };

  useEffect(() => {
    const API_BASE = getApiBaseUrl();

    // Fetch Events dynamically
    fetchWithTimeout(`${API_BASE}/events`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data && data.data.length > 0) {
          const past = data.data
            .filter((e) => e.category !== 'upcoming')
            .map((e) => ({
              id: e.id,
              title: e.title,
              desc: e.description,
              date: e.date,
              location: e.location,
              image: e.image_url || STATIC_IMAGES.past[0],
            }));
          const upcoming = data.data
            .filter((e) => e.category === 'upcoming')
            .map((e) => ({
              id: e.id,
              title: e.title,
              desc: e.description,
              date: e.date,
              location: e.location,
              image: e.image_url || STATIC_IMAGES.upcoming[0],
            }));
          if (past.length > 0) setPastEvents(sortEventsNewestFirst(past));
          if (upcoming.length > 0) setUpcomingEvents(sortEventsNewestFirst(upcoming));
        }
      })
      .catch(() => {});

    // Fetch Committee dynamically
    fetchWithTimeout(`${API_BASE}/committee`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data && data.data.length > 0) {
          const fetchedExco = data.data
            .filter((m) => m.category === 'exco')
            .map((m) => ({
              name: m.name,
              role: m.role,
              university: m.university || 'Undergraduate',
              img: m.image_url || STATIC_IMAGES.profiles[0],
            }));
          if (fetchedExco.length > 0) setExco(fetchedExco);
        }
      })
      .catch(() => {});
  }, []);

  const featuredUpcoming = upcomingEvents[0] || INITIAL_UPCOMING_EVENTS[0];
  const recentPast = pastEvents.slice(0, 3);
  const excoPreview = exco.slice(0, 5);

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-emerald-950">
        {/* Backdrop Image with layered dark gradients */}
        <div
          className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-30 transform scale-105"
          style={{ backgroundImage: `url(${STATIC_IMAGES.heroBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950 via-emerald-950/40 to-emerald-950" />

        {/* Ambient Mist Blurs */}
        <div className="absolute top-1/4 left-1/10 w-44 h-44 bg-emerald-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/10 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />

        <div className="relative max-w-5xl mx-auto px-6 text-center text-white pt-28 pb-14 z-10 flex flex-col items-center">
          {/* Mottos & Purpose Pill Badge */}
          <div className="inline-flex items-center space-x-2 bg-emerald-900/60 border border-emerald-500/30 rounded-full px-4 py-1.5 mb-6 shadow-inner backdrop-blur-md">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-200">
              Learn. Understand.. Teach...
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 max-w-4xl text-white drop-shadow-md leading-[1.12]">
            Nuwara Eliya Undergraduate{' '}
            <span className="bg-gradient-to-r from-emerald-300 via-emerald-100 to-white bg-clip-text text-transparent">
              Association
            </span>
          </h1>

          <p className="text-stone-300 text-base sm:text-xl max-w-2xl mb-10 leading-relaxed font-light drop-shadow">
            Empowering Upcountry society and inspiring Nuwara Eliya through student-led education, community mentorship, and professional leadership.
          </p>

          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-5">
            <Link
              to="/about"
              className="bg-white hover:bg-stone-100 text-emerald-950 font-bold px-8 py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center space-x-2"
            >
              <span>Explore Our Story</span>
              <svg className="w-5 h-5 text-emerald-950" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
            <Link
              to="/events"
              className="bg-emerald-900/50 hover:bg-emerald-800/50 border border-emerald-500/40 text-white font-bold px-8 py-3.5 rounded-xl shadow transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center space-x-2"
            >
              <span>View All Events</span>
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
            </Link>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 w-full max-w-4xl">
            {[
              { label: 'Active Members', val: '100+' },
              { label: 'Universities', val: '10+' },
              { label: 'Divisional Sectors', val: '10' },
              { label: 'Community Projects', val: '15+' },
            ].map((stat, i) => (
              <div key={i} className="bg-emerald-950/70 border border-emerald-900/60 p-4 rounded-2xl backdrop-blur-md shadow-sm">
                <div className="text-2xl sm:text-3xl font-bold text-white mb-1">{stat.val}</div>
                <div className="text-xs text-emerald-300/80 uppercase tracking-widest font-semibold">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VISION & MISSION TEASER */}
      <section className="py-20 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-10">
            <span className="text-xs uppercase font-bold tracking-widest text-emerald-700">Identity & Purpose</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-emerald-950 mt-1">
              Vision & Purpose
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Side: Vision Statement */}
            <div className="lg:col-span-7 bg-emerald-950 text-white p-8 sm:p-12 rounded-3xl shadow-xl relative overflow-hidden flex flex-col justify-center">
              <div className="absolute top-0 left-0 w-2.5 h-full bg-emerald-400" />
              <p className="text-2xl sm:text-3xl font-serif italic tracking-wide leading-relaxed text-emerald-100 relative z-10">
                "Empowering Upcountry Society"
              </p>
              <p className="mt-4 text-stone-300 text-sm sm:text-base max-w-xl leading-relaxed relative z-10">
                By nurturing educational potential, enhancing standard learning resources, and establishing professional leadership frameworks for our youth.
              </p>
              <div className="mt-7 relative z-10">
                <Link
                  to="/about"
                  className="inline-flex items-center space-x-2 text-emerald-300 hover:text-white font-semibold text-sm transition-colors"
                >
                  <span>Read Full Mission & Founding Story</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>

            {/* Right Side: Interactive Hover Logo Animation Video */}
            <div
              role="button"
              tabIndex={0}
              aria-label={isVideoPlaying ? 'Pause NUA logo animation' : 'Play NUA logo animation'}
              onMouseEnter={handleVideoPlay}
              onMouseLeave={handleVideoPause}
              onClick={handleVideoToggle}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleVideoToggle();
                }
              }}
              className="lg:col-span-5 relative aspect-video lg:aspect-auto min-h-[250px] rounded-3xl overflow-hidden bg-stone-950 shadow-xl border border-emerald-900/20 cursor-pointer group select-none focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <video
                ref={visionVideoRef}
                src={nuaLogoAnimation}
                muted
                loop
                playsInline
                preload="metadata"
                controlsList="nodownload noplaybackrate"
                disablePictureInPicture
                onContextMenu={(e) => e.preventDefault()}
                className="w-full h-full object-cover pointer-events-none"
              />

              {/* Idle / Paused Overlay */}
              <div
                className={`absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/55 to-emerald-950/40 flex flex-col items-center justify-center p-6 text-center transition-opacity duration-300 ${
                  isVideoPlaying ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-white/95 p-2 shadow-lg mb-3 group-hover:scale-105 transition-transform">
                  <img src={nuaLogo} alt="NUA Emblem" className="w-full h-full object-contain" />
                </div>
                <span className="inline-flex items-center space-x-2 bg-emerald-900/80 border border-emerald-400/30 text-emerald-100 text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full backdrop-blur-sm">
                  <svg className="w-3.5 h-3.5 text-emerald-300" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  <span>Hover or Tap to Play</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED EVENT SPOTLIGHT */}
      <section className="py-16 bg-stone-50 border-t border-stone-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-stone-200">
            <div>
              <span className="text-xs uppercase font-bold tracking-widest text-emerald-700">Spotlight</span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-emerald-950 mt-1">Upcoming Event</h2>
            </div>
            <Link
              to="/events"
              className="mt-4 md:mt-0 text-sm font-bold text-emerald-900 hover:text-emerald-700 flex items-center space-x-1"
            >
              <span>Explore all events archive</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-white shadow-xl border border-stone-100">
            <div className="flex flex-col md:flex-row min-h-[380px]">
              <div className="w-full md:w-1/2 relative h-64 md:h-auto overflow-hidden">
                <img
                  src={featuredUpcoming.image}
                  alt={featuredUpcoming.title}
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={500}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 bg-emerald-950/80 text-emerald-300 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-sm border border-emerald-500/20">
                  Featured Gathering
                </div>
              </div>

              <div className="w-full md:w-1/2 p-8 sm:p-12 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-3 text-emerald-800 text-sm font-bold mb-4">
                    <span className="bg-emerald-100 text-emerald-950 px-3 py-1 rounded-md text-xs tracking-wider uppercase font-semibold">
                      {featuredUpcoming.date || 'Scheduled'}
                    </span>
                    <span className="text-stone-400">•</span>
                    <span className="text-xs text-stone-600">{featuredUpcoming.location || 'Nuwara Eliya'}</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mb-4 leading-tight">
                    {featuredUpcoming.title}
                  </h3>

                  <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-6">
                    {featuredUpcoming.desc}
                  </p>
                </div>

                <div className="flex items-center space-x-4 pt-6 border-t border-stone-100">
                  <Link
                    to="/contact"
                    className="bg-emerald-900 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl transition-all shadow-md text-sm"
                  >
                    Register / Inquire
                  </Link>
                  <Link
                    to="/events"
                    className="text-emerald-900 hover:text-emerald-700 font-bold text-sm hover:underline"
                  >
                    View All Events &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RECENT INITIATIVES HIGHLIGHT */}
      <section className="py-20 bg-white border-t border-stone-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs uppercase font-bold tracking-widest text-emerald-700">Milestones</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-emerald-950 mt-1">Recent Community Actions</h2>
              <p className="text-stone-600 text-sm mt-2">Seminars, workshops, and environmental programs led across schools in the district.</p>
            </div>
            <Link
              to="/events"
              className="mt-4 md:mt-0 inline-flex items-center space-x-2 text-emerald-900 hover:text-emerald-700 font-bold text-sm hover:underline"
            >
              <span>See all {pastEvents.length} events</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {recentPast.map((ev) => {
              const stamp = parseEventDate(ev.date);
              return (
                <div
                  key={ev.id}
                  className="bg-stone-50 border border-stone-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col group transform hover:-translate-y-1"
                >
                  <div className="relative h-48 overflow-hidden bg-stone-200">
                    <img
                      src={ev.image}
                      alt={ev.title}
                      loading="lazy"
                      decoding="async"
                      width={600}
                      height={384}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {/* Editorial stamp */}
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md rounded-xl shadow-md border border-stone-100 px-2 py-1 text-center min-w-[42px]">
                      <span className="block text-[8px] font-black tracking-widest text-emerald-800 uppercase leading-none">
                        {stamp.month}
                      </span>
                      <span className="block text-base font-black text-stone-900 leading-tight">
                        {stamp.day}
                      </span>
                    </div>

                    <div className="absolute bottom-3 right-3 bg-emerald-950/80 text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded backdrop-blur-sm">
                      {ev.date}
                    </div>
                  </div>
                  <div className="p-6 flex flex-col flex-grow justify-between">
                    <div>
                      <h3 className="font-extrabold text-base text-emerald-950 mb-2 line-clamp-1 group-hover:text-emerald-700 transition-colors">
                        {ev.title}
                      </h3>
                      <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed mb-4">{ev.desc}</p>
                    </div>
                    <div className="pt-3 border-t border-stone-200/60 flex items-center justify-between text-xs text-stone-500">
                      <span className="truncate max-w-[200px]">{ev.location}</span>
                      <span className="text-emerald-800 font-bold">Details &rarr;</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LEADERSHIP COUNCIL PREVIEW */}
      <section className="py-20 bg-stone-50 border-t border-stone-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase font-bold tracking-widest text-emerald-700">Governance</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-emerald-950 mt-1 mb-3">Executive Council</h2>
            <p className="text-stone-600 text-sm">Undergraduate students leading strategy, projects, and district representation.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
            {excoPreview.map((member, idx) => (
              <div
                key={idx}
                className="bg-white border border-stone-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center flex flex-col justify-between"
              >
                <div className="relative aspect-square overflow-hidden bg-stone-100">
                  <img
                    src={member.img}
                    alt={member.name}
                    loading="lazy"
                    decoding="async"
                    width={400}
                    height={400}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <span
                    className={`inline-block border px-2 py-0.5 rounded text-[10px] uppercase tracking-wider mb-1 ${getRoleBadgeStyle(
                      member.role
                    )}`}
                  >
                    {member.role}
                  </span>
                  <h4 className="font-extrabold text-sm text-stone-900 truncate">{member.name}</h4>
                  <p className="text-[11px] text-stone-500 truncate mt-1 flex items-center justify-center space-x-1">
                    <span className="opacity-70">🏛️</span>
                    <span className="truncate">{member.university}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link
              to="/committee"
              className="inline-flex items-center space-x-2 bg-emerald-950 hover:bg-emerald-900 text-white font-bold px-7 py-3 rounded-xl shadow-md transition-all text-sm"
            >
              <span>View All 11 ExCo & 10 Area Representatives</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="py-20 bg-emerald-950 text-white text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto px-6 relative z-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">Join the Movement</h2>
          <p className="text-stone-300 text-sm sm:text-base mb-8 leading-relaxed font-light">
            Are you an undergraduate from the Nuwara Eliya district or an organization looking to partner with our educational seminars? Connect with us today.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/contact"
              className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-8 py-3.5 rounded-xl shadow-lg transition-all"
            >
              Get in Touch
            </Link>
            <Link
              to="/about"
              className="bg-emerald-900/60 hover:bg-emerald-800/80 border border-emerald-700/60 text-white font-bold px-8 py-3.5 rounded-xl transition-all"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
