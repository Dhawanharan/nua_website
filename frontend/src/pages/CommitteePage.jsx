import React, { useState, useEffect } from 'react';
import { STATIC_IMAGES, INITIAL_EXCO, INITIAL_REPS, getApiBaseUrl } from '../data/staticData';

export function CommitteePage() {
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'exco' | 'reps'
  const [searchQuery, setSearchQuery] = useState('');

  const [excoList, setExcoList] = useState(INITIAL_EXCO);
  const [repsList, setRepsList] = useState(INITIAL_REPS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const API_BASE = getApiBaseUrl();
    fetch(`${API_BASE}/committee`)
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
      {/* Page Header */}
      <div className="bg-emerald-950 text-white py-16 px-6 mb-12">
        <div className="max-w-7xl mx-auto text-center">
          <span className="text-xs uppercase font-bold tracking-widest text-emerald-400 bg-emerald-900/60 px-4 py-1.5 rounded-full border border-emerald-700/50">
            Official Leadership
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-4 mb-4">Councils & Representatives</h1>
          <p className="text-stone-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Meet the democratically elected central Executive Committee and dedicated Sector Area Representatives serving across the Nuwara Eliya district.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between bg-white p-4 rounded-2xl mb-12 border border-stone-200 gap-4 shadow-sm">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {[
              { id: 'all', label: `All Officers (${excoList.length + repsList.length})` },
              { id: 'exco', label: `Executive Committee (${excoList.length})` },
              { id: 'reps', label: `Area Representatives (${repsList.length})` },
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

          {/* Search */}
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search by name, role, area, university..."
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
            <p>Loading council members...</p>
          </div>
        ) : (
          <div className="space-y-16">
            {/* 1. EXECUTIVE COMMITTEE */}
            {(activeTab === 'all' || activeTab === 'exco') && (
              <div>
                <div className="border-b border-stone-200 pb-4 mb-8 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950">
                      Executive Committee 2025/2026
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 mt-1">
                      Directing district strategy, educational operations, and institutional growth.
                    </p>
                  </div>
                  <span className="text-xs font-semibold bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full">
                    {filteredExCo.length} Members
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
                        className="bg-white border border-stone-200/90 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group"
                      >
                        <div className="relative aspect-square overflow-hidden bg-stone-100">
                          <img
                            src={member.img}
                            alt={member.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                            <span className="text-[10px] text-emerald-300 uppercase tracking-wider font-bold">
                              NUA Executive Body
                            </span>
                          </div>
                        </div>

                        <div className="p-5">
                          <span className="inline-block bg-emerald-50 text-emerald-900 font-bold px-2.5 py-0.5 rounded text-[10px] uppercase tracking-wider mb-2">
                            {member.role}
                          </span>
                          <h3 className="font-extrabold text-stone-900 group-hover:text-emerald-900 transition-colors line-clamp-1">
                            {member.name}
                          </h3>
                          <p className="text-xs text-stone-500 mt-1 leading-relaxed line-clamp-2 min-h-[2.5rem]">
                            {member.university}
                          </p>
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
                <div className="border-b border-stone-200 pb-4 mb-8 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950">
                      Area Representatives (10 Divisions)
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 mt-1">
                      Connecting remote estates, towns, and communities with academic opportunities and seminars.
                    </p>
                  </div>
                  <span className="text-xs font-semibold bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full">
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
                        className="bg-emerald-950 text-white border border-emerald-900 rounded-2xl p-6 flex items-center space-x-5 shadow hover:shadow-xl transition-all duration-300 group"
                      >
                        <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-emerald-900">
                          <img
                            src={rep.img}
                            alt={rep.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                          />
                        </div>

                        <div className="overflow-hidden">
                          <div className="inline-flex items-center space-x-1 bg-emerald-900 text-emerald-300 text-[10px] font-extrabold tracking-wider uppercase px-2.5 py-0.5 rounded-full mb-1 border border-emerald-700/50">
                            <svg className="w-3 h-3 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            <span>{rep.division}</span>
                          </div>

                          <h4 className="font-extrabold text-base sm:text-lg text-white group-hover:text-emerald-300 transition-colors truncate">
                            {rep.name}
                          </h4>

                          <p className="text-xs text-stone-300 leading-relaxed truncate mt-1">
                            {rep.university}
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
