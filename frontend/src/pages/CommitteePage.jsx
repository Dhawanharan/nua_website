import React, { useState, useEffect } from 'react';
import { STATIC_IMAGES, INITIAL_EXCO, INITIAL_REPS, getApiBaseUrl, fetchWithTimeout } from '../data/staticData';
import { usePageMeta } from '../hooks/usePageMeta';

// Helper to provide distinctive styling for top-tier Executive roles
function getRoleBadgeStyle(role = '') {
  const r = role.toLowerCase();
  if (r.includes('president') || r.includes('secretary') || r.includes('treasurer')) {
    return 'bg-amber-50 text-amber-900 border-amber-200/80 font-black shadow-xs';
  }
  return 'bg-emerald-50 text-emerald-900 border-emerald-200 font-bold';
}

export function CommitteePage() {
  usePageMeta(
    'NUA | Committee — Executive Council & Area Representatives',
    'Meet the elected Executive Committee and 10 Sector Area Representatives of the Nuwara Eliya Undergraduate Association.'
  );
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'exco' | 'reps'
  const [searchQuery, setSearchQuery] = useState('');

  const [excoList, setExcoList] = useState(INITIAL_EXCO);
  const [repsList, setRepsList] = useState(INITIAL_REPS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const API_BASE = getApiBaseUrl();
    fetchWithTimeout(`${API_BASE}/committee`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data && data.data.length > 0) {
          const exco = data.data
            .filter((m) => m.category === 'exco')
            .map((m) => ({
              name: m.name,
              role: m.role,
              university: m.university || 'Undergraduate',
              img: m.image_url || STATIC_IMAGES.profiles[0],
            }));
          const reps = data.data
            .filter((m) => m.category === 'rep')
            .map((m) => ({
              name: m.name,
              division: m.area || 'Representative',
              university: m.university || 'Undergraduate',
              img: m.image_url || INITIAL_REPS[0].img,
            }));
          if (exco.length > 0) setExcoList(exco);
          if (reps.length > 0) setRepsList(reps);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredExCo = excoList.filter(
    (member) =>
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.university.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredReps = repsList.filter(
    (rep) =>
      rep.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (rep.division && rep.division.toLowerCase().includes(searchQuery.toLowerCase())) ||
      rep.university.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="pt-24 pb-20 bg-stone-50 min-h-screen">
      {/* Page Header with Atmospheric Hero Gradient */}
      <div className="bg-emerald-950 text-white py-16 px-6 mb-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient opacity-10" />
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center space-x-2 bg-emerald-900/60 border border-emerald-700/50 rounded-full px-4 py-1.5 mb-3 shadow-inner">
            <span className="w-2 h-2 bg-emerald-400 rounded-full" />
            <span className="text-xs uppercase font-bold tracking-widest text-emerald-300">
              Official Leadership & Governance
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2 mb-4 tracking-tight">
            Executive Council & Area Representatives
          </h1>
          <p className="text-stone-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-light">
            Meet the democratically elected central Executive Committee and dedicated Sector Area Representatives leading university mentorship throughout the 10 divisional secretariats.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between bg-white p-4 rounded-2xl mb-12 border border-stone-200/90 gap-4 shadow-sm">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {[
              { id: 'all', label: 'All Officers', count: excoList.length + repsList.length },
              { id: 'exco', label: 'Executive Committee', count: excoList.length },
              { id: 'reps', label: 'Area Representatives', count: repsList.length },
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

          {/* Search */}
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search by name, role, division, university..."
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

        {loading ? (
          <div className="text-center py-20 text-stone-500">
            <div className="w-8 h-8 border-4 border-emerald-900 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm font-medium">Loading council members...</p>
          </div>
        ) : (
          <div className="space-y-16">
            {/* 1. EXECUTIVE COMMITTEE */}
            {(activeTab === 'all' || activeTab === 'exco') && (
              <div>
                <div className="border-b border-stone-200 pb-4 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 flex items-center space-x-2">
                      <span>Executive Committee 2025/2026</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 mt-1">
                      Directing district strategy, project operations, and university access initiatives.
                    </p>
                  </div>
                  <span className="text-xs font-bold bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full self-start sm:self-auto">
                    {filteredExCo.length} Elected Officers
                  </span>
                </div>

                {filteredExCo.length === 0 ? (
                  <div className="text-center py-10 text-stone-500 bg-white rounded-2xl border border-stone-200">
                    No committee members matched your search.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredExCo.map((member, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-stone-200/90 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1.5 group flex flex-col justify-between"
                      >
                        {/* Member Photo Grid Block with modern overlay effects */}
                        <div className="relative aspect-square overflow-hidden bg-stone-100">
                          <img
                            src={member.img}
                            alt={member.name}
                            loading="lazy"
                            decoding="async"
                            width={400}
                            height={400}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                            <span className="text-[10px] text-emerald-300 uppercase tracking-wider font-bold">
                              NUA Executive Council
                            </span>
                          </div>
                        </div>

                        {/* Text Block content */}
                        <div className="p-5 flex flex-col flex-grow justify-between">
                          <div>
                            <span
                              className={`inline-block border px-2.5 py-0.5 rounded-md text-[10px] uppercase tracking-wider mb-2 ${getRoleBadgeStyle(
                                member.role
                              )}`}
                            >
                              {member.role}
                            </span>
                            <h3 className="font-extrabold text-stone-900 group-hover:text-emerald-900 transition-colors line-clamp-1 text-base">
                              {member.name}
                            </h3>
                          </div>

                          <div className="pt-3 mt-3 border-t border-stone-100 flex items-center space-x-1.5 text-xs text-stone-600">
                            <svg className="w-3.5 h-3.5 text-emerald-700 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 7l-9-5 9-5 9 5-9 5z" />
                            </svg>
                            <span className="truncate font-medium">{member.university}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 2. AREA REPRESENTATIVES */}
            {(activeTab === 'all' || activeTab === 'reps') && (
              <div>
                <div className="border-b border-stone-200 pb-4 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950">
                      Area Representatives (10 Divisions)
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 mt-1">
                      Connecting remote estates, towns, and communities with academic opportunities and seminars.
                    </p>
                  </div>
                  <span className="text-xs font-bold bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full self-start sm:self-auto">
                    {filteredReps.length} Representatives
                  </span>
                </div>

                {filteredReps.length === 0 ? (
                  <div className="text-center py-10 text-stone-500 bg-white rounded-2xl border border-stone-200">
                    No representatives matched your search.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredReps.map((rep, idx) => (
                      <div
                        key={idx}
                        className="bg-emerald-950 text-white border border-emerald-900 rounded-2xl p-6 flex items-center space-x-5 shadow hover:shadow-xl transition-all duration-300 group transform hover:-translate-y-1"
                      >
                        <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-emerald-900 border border-emerald-800">
                          <img
                            src={rep.img}
                            alt={rep.name}
                            loading="lazy"
                            decoding="async"
                            width={160}
                            height={160}
                            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                          />
                        </div>

                        <div className="overflow-hidden flex-grow">
                          <div className="inline-flex items-center space-x-1.5 bg-emerald-900 text-emerald-300 text-[10px] font-extrabold tracking-wider uppercase px-2.5 py-0.5 rounded-full mb-1.5 border border-emerald-700/60">
                            <svg className="w-3 h-3 inline text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            <span>{rep.division} Sector</span>
                          </div>

                          <h4 className="font-extrabold text-base sm:text-lg text-white group-hover:text-emerald-300 transition-colors truncate">
                            {rep.name}
                          </h4>

                          <p className="text-xs text-stone-300 leading-relaxed truncate mt-1 flex items-center space-x-1">
                            <span className="opacity-70">🏛️</span>
                            <span className="truncate">{rep.university}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
