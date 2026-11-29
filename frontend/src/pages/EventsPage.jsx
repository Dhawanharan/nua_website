import React, { useState, useEffect } from 'react';
import { STATIC_IMAGES, INITIAL_UPCOMING_EVENTS, INITIAL_PAST_EVENTS, getApiBaseUrl } from '../data/staticData';

export function EventsPage() {
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'upcoming' | 'past'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [upcomingEvents, setUpcomingEvents] = useState(INITIAL_UPCOMING_EVENTS);
  const [pastEvents, setPastEvents] = useState(INITIAL_PAST_EVENTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const API_BASE = getApiBaseUrl();
    fetch(`${API_BASE}/events`)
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
              category: 'past'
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
              category: 'upcoming'
            }));
          if (past.length > 0) setPastEvents(past);
          if (upcoming.length > 0) setUpcomingEvents(upcoming);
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
      <div className="bg-emerald-950 text-white py-16 px-6 mb-12">
        <div className="max-w-7xl mx-auto text-center">
          <span className="text-xs uppercase font-bold tracking-widest text-emerald-400 bg-emerald-900/60 px-4 py-1.5 rounded-full border border-emerald-700/50">
            Archive & Schedule
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-4 mb-4">Events & Initiatives</h1>
          <p className="text-stone-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Explore past milestone seminars, educational awareness workshops, and upcoming community gatherings hosted by NUA across the Nuwara Eliya district.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        {/* Controls Bar: Filter Tabs & Search */}
        <div className="flex flex-col md:flex-row items-center justify-between bg-white p-4 rounded-2xl mb-10 border border-stone-200 gap-4 shadow-sm">
          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {[
              { id: 'all', label: `All Events (${combinedEvents.length})` },
              { id: 'upcoming', label: `Upcoming (${upcomingEvents.length})` },
              { id: 'past', label: `Past Initiatives (${pastEvents.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchQuery('');
                }}
                className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-emerald-950 text-white shadow-md'
                    : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200'
                }`}
              >
                {tab.label}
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
              placeholder="Search by title, location, date..."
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
            <p>Loading events...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-stone-500 border border-stone-200">
            <svg className="w-12 h-12 text-stone-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="font-semibold text-stone-700">No events matched your search.</p>
            <p className="text-xs text-stone-400 mt-1">Try another keyword or change your category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map((ev) => (
              <div
                key={`${ev.type}-${ev.id}`}
                onClick={() => setSelectedEvent(ev)}
                className="bg-white border border-stone-200/90 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer group transform hover:-translate-y-1"
              >
                {/* Event Image */}
                <div className="relative h-56 overflow-hidden bg-stone-100">
                  <img
                    src={ev.image}
                    alt={ev.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full backdrop-blur-sm shadow ${
                        ev.type === 'upcoming'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/20'
                      }`}
                    >
                      {ev.type === 'upcoming' ? 'Upcoming' : 'Archived'}
                    </span>
                  </div>
                  {ev.date && (
                    <div className="absolute bottom-3 right-3 bg-stone-900/80 text-stone-200 text-[10px] font-semibold px-2.5 py-1 rounded backdrop-blur-sm">
                      {ev.date}
                    </div>
                  )}
                </div>

                {/* Event Card Content */}
                <div className="p-6 flex flex-col flex-grow justify-between">
                  <div>
                    <h3 className="font-extrabold text-lg text-emerald-950 mb-2 group-hover:text-emerald-700 transition-colors line-clamp-2">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed mb-4">
                      {ev.desc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                    <span className="flex items-center space-x-1 truncate max-w-[200px]">
                      <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      <span className="truncate">{ev.location || 'Location details inside'}</span>
                    </span>
                    <span className="text-emerald-800 font-bold hover:underline shrink-0">
                      Details &rarr;
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* EVENT DETAIL MODAL */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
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
                onClick={() => setSelectedEvent(null)}
                className="absolute top-4 right-4 w-9 h-9 bg-black/60 hover:bg-black text-white rounded-full flex items-center justify-center transition-all"
                aria-label="Close modal"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-4">
                <span
                  className={`text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full ${
                    selectedEvent.type === 'upcoming' ? 'bg-emerald-600 text-white' : 'bg-emerald-950 text-emerald-300'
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
                  <span className="bg-stone-100 text-stone-800 font-semibold px-2.5 py-1 rounded">
                    📅 {selectedEvent.date}
                  </span>
                )}
                {selectedEvent.location && (
                  <span className="bg-stone-100 text-stone-800 font-semibold px-2.5 py-1 rounded">
                    📍 {selectedEvent.location}
                  </span>
                )}
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mb-4">
                {selectedEvent.title}
              </h2>

              <p className="text-stone-700 text-sm sm:text-base leading-relaxed whitespace-pre-line mb-8">
                {selectedEvent.desc}
              </p>

              <div className="pt-6 border-t border-stone-200 flex justify-end space-x-3">
                <button
                  onClick={() => setSelectedEvent(null)}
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
