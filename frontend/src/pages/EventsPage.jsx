import React, { useState, useEffect, useRef } from 'react';
import { STATIC_IMAGES, INITIAL_UPCOMING_EVENTS, INITIAL_PAST_EVENTS, getApiBaseUrl, fetchWithTimeout, sortEventsNewestFirst } from '../data/staticData';
import { usePageMeta } from '../hooks/usePageMeta';

// Helper to parse dates into Month & Day for the editorial stamp
function parseEventDate(dateStr) {
  if (!dateStr || dateStr.toLowerCase().includes('tba')) {
    return { month: 'TBA', day: '—', full: dateStr || 'To be announced' };
  }
  // Try matching standard patterns like "May 15, 2024", "October 17-20, 2024", "July , 2026"
  const parts = dateStr.trim().split(/[\s,]+/);
  if (parts.length >= 2) {
    const month = parts[0].substring(0, 3).toUpperCase();
    const day = parts[1].replace(/[^0-9-]/g, '') || '—';
    return { month, day, full: dateStr };
  }
  return { month: 'EVENT', day: '—', full: dateStr };
}

// Categorization helper for badge icons
function getEventBadge(title = '') {
  const t = title.toLowerCase();
  if (t.includes('webinar') || t.includes('online') || t.includes('cyber')) {
    return { label: 'Webinar', icon: '🌐', color: 'bg-sky-50 text-sky-800 border-sky-200' };
  }
  if (t.includes('seminar') || t.includes('guidance') || t.includes('course') || t.includes('o/l') || t.includes('a/l')) {
    return { label: 'Academic Seminar', icon: '🎓', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
  }
  if (t.includes('tree') || t.includes('environmental') || t.includes('nature')) {
    return { label: 'Environmental', icon: '🌱', color: 'bg-teal-50 text-teal-800 border-teal-200' };
  }
  if (t.includes('women') || t.includes('vasantham') || t.includes('vesak') || t.includes('day') || t.includes('celebration')) {
    return { label: 'Cultural & Social', icon: '✨', color: 'bg-amber-50 text-amber-900 border-amber-200' };
  }
  return { label: 'Initiative', icon: '📌', color: 'bg-stone-50 text-stone-700 border-stone-200' };
}

export function EventsPage() {
  usePageMeta(
    'NUA | Events — Seminars, Workshops & Community Initiatives',
    'Browse upcoming gatherings and past educational seminars hosted by the Nuwara Eliya Undergraduate Association.'
  );

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'upcoming' | 'past'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const closeBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const [upcomingEvents, setUpcomingEvents] = useState(() => sortEventsNewestFirst(INITIAL_UPCOMING_EVENTS));
  const [pastEvents, setPastEvents] = useState(() => sortEventsNewestFirst(INITIAL_PAST_EVENTS));
  const [loading, setLoading] = useState(true);

  const openModal = (ev, triggerEl) => {
    lastTriggerRef.current = triggerEl || document.activeElement;
    setSelectedEvent(ev);
  };

  const closeModal = () => {
    setSelectedEvent(null);
    if (lastTriggerRef.current && typeof lastTriggerRef.current.focus === 'function') {
      lastTriggerRef.current.focus();
    }
  };

  useEffect(() => {
    if (!selectedEvent) return undefined;
    if (closeBtnRef.current) {
      closeBtnRef.current.focus();
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEvent]);

  useEffect(() => {
    const API_BASE = getApiBaseUrl();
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
              category: 'past',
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
              category: 'upcoming',
            }));
          if (past.length > 0) setPastEvents(sortEventsNewestFirst(past));
          if (upcoming.length > 0) setUpcomingEvents(sortEventsNewestFirst(upcoming));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const combinedEvents = [
    ...upcomingEvents.map((e) => ({ ...e, type: 'upcoming' })),
    ...pastEvents.map((e) => ({ ...e, type: 'past' })),
  ];

  const filteredEvents = combinedEvents.filter((ev) => {
    const matchesTab = activeTab === 'all' || ev.type === activeTab;
    const matchesSearch =
      ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ev.desc && ev.desc.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (ev.location && ev.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (ev.date && ev.date.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTab && matchesSearch;
  });

  return (
    <div className="pt-24 pb-20 bg-stone-50 min-h-screen">
      {/* Page Header */}
      <div className="bg-emerald-950 text-white py-16 px-6 mb-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient opacity-10" />
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center space-x-2 bg-emerald-900/60 border border-emerald-700/50 rounded-full px-4 py-1.5 mb-3 shadow-inner">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
            <span className="text-xs uppercase font-bold tracking-widest text-emerald-300">
              Impact Archive & Schedule
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2 mb-4 tracking-tight">
            Events & Community Initiatives
          </h1>
          <p className="text-stone-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-light">
            Explore ongoing educational crash courses, career guidance sessions, and environmental campaigns orchestrating real progress across the Nuwara Eliya district.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        {/* Controls Bar: Filter Tabs & Search */}
        <div className="flex flex-col md:flex-row items-center justify-between bg-white p-4 rounded-2xl mb-10 border border-stone-200/90 gap-4 shadow-sm">
          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {[
              { id: 'all', label: 'All Initiatives', count: combinedEvents.length },
              { id: 'upcoming', label: 'Upcoming', count: upcomingEvents.length },
              { id: 'past', label: 'Past Milestones', count: pastEvents.length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchQuery('');
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'bg-emerald-950 text-white shadow-md'
                    : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    activeTab === tab.id
                      ? 'bg-emerald-800 text-emerald-100'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search by topic, school, region..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-stone-400 hover:text-stone-600"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="text-center py-20 text-stone-500">
            <div className="w-8 h-8 border-4 border-emerald-900 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm font-medium">Fetching event records...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-stone-500 border border-stone-200">
            <svg className="w-12 h-12 text-stone-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="font-semibold text-stone-700">No events matched your search.</p>
            <p className="text-xs text-stone-400 mt-1">Try another keyword or switch category filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map((ev) => {
              const stamp = parseEventDate(ev.date);
              const badge = getEventBadge(ev.title);

              return (
                <div
                  key={`${ev.type}-${ev.id}`}
                  role="button"
                  tabIndex={0}
                  onClick={(e) => openModal(ev, e.currentTarget)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openModal(ev, e.currentTarget);
                    }
                  }}
                  className="bg-white border border-stone-200/90 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer group transform hover:-translate-y-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  {/* Event Image Container with Inspo-inspired Stamp & Type Badge */}
                  <div className="relative h-60 overflow-hidden bg-stone-100">
                    <img
                      src={ev.image}
                      alt={ev.title}
                      loading="lazy"
                      decoding="async"
                      width={600}
                      height={400}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Editorial Calendar Stamp (Top Left) */}
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-stone-100 p-2 text-center min-w-[50px] transform group-hover:scale-105 transition-transform">
                      <span className="block text-[9px] font-black tracking-widest text-emerald-800 uppercase leading-none">
                        {stamp.month}
                      </span>
                      <span className="block text-lg font-black text-stone-900 leading-tight">
                        {stamp.day}
                      </span>
                    </div>

                    {/* Status Pill (Top Right) */}
                    <div className="absolute top-3 right-3">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full backdrop-blur-md shadow-sm border ${
                          ev.type === 'upcoming'
                            ? 'bg-emerald-600 text-white border-emerald-400/40 animate-pulse'
                            : 'bg-emerald-950/85 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {ev.type === 'upcoming' ? '• Scheduled' : 'Archived'}
                      </span>
                    </div>

                    {/* Gradient Overlay for Text Readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  {/* Card Body */}
                  <div className="p-6 flex flex-col flex-grow justify-between">
                    <div>
                      {/* Category Pill Tag */}
                      <div className="mb-2.5">
                        <span
                          className={`inline-flex items-center space-x-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${badge.color}`}
                        >
                          <span>{badge.icon}</span>
                          <span>{badge.label}</span>
                        </span>
                      </div>

                      <h3 className="font-extrabold text-lg text-emerald-950 mb-2.5 group-hover:text-emerald-700 transition-colors line-clamp-2 leading-snug">
                        {ev.title}
                      </h3>

                      <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed mb-4">
                        {ev.desc}
                      </p>
                    </div>

                    {/* Card Footer */}
                    <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                      <span className="flex items-center space-x-1.5 truncate max-w-[200px]">
                        <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        <span className="truncate">{ev.location || 'Location details inside'}</span>
                      </span>
                      <span className="text-emerald-900 font-bold group-hover:translate-x-1 transition-transform inline-flex items-center space-x-1 shrink-0">
                        <span>Read</span>
                        <span>&rarr;</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* EVENT DETAIL MODAL */}
      {selectedEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Image */}
            <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-stone-900">
              <img
                src={selectedEvent.image}
                alt={selectedEvent.title}
                className="w-full h-full object-cover"
              />
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeModal}
                className="absolute top-4 right-4 w-9 h-9 bg-black/60 hover:bg-black text-white rounded-full flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-white"
                aria-label="Close modal"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-4">
                <span
                  className={`text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full ${
                    selectedEvent.type === 'upcoming'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-950 text-emerald-300'
                  }`}
                >
                  {selectedEvent.type === 'upcoming' ? 'Upcoming Event' : 'Archived Milestone'}
                </span>
              </div>
            </div>

            {/* Modal Details */}
            <div className="p-8">
              <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 mb-3">
                {selectedEvent.date && (
                  <span className="bg-emerald-50 text-emerald-950 border border-emerald-200 font-semibold px-3 py-1 rounded-md">
                    📅 {selectedEvent.date}
                  </span>
                )}
                {selectedEvent.location && (
                  <span className="bg-stone-100 text-stone-800 font-semibold px-3 py-1 rounded-md">
                    📍 {selectedEvent.location}
                  </span>
                )}
              </div>

              <h2 id="event-modal-title" className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mb-4 leading-tight">
                {selectedEvent.title}
              </h2>

              <p className="text-stone-700 text-sm sm:text-base leading-relaxed whitespace-pre-line mb-8">
                {selectedEvent.desc}
              </p>

              <div className="pt-6 border-t border-stone-200 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl text-sm transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
