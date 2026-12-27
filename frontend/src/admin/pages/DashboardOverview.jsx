import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DocumentTemplates } from '../components/DocumentTemplates';
import {
  CalendarDays,
  Users,
  MapPin,
  Plus,
  ExternalLink,
  Clock,
  Sparkles,
} from 'lucide-react';

export const DashboardOverview = () => {
  const { user, isSuperAdmin, apiBase } = useAuth();
  const [stats, setStats] = useState({
    events: 0,
    upcomingEvents: 0,
    exco: 0,
    reps: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const [eventsRes, committeeRes] = await Promise.all([
          fetch(`${apiBase}/events`),
          fetch(`${apiBase}/committee`),
        ]);

        const eventsData = await eventsRes.json();
        const committeeData = await committeeRes.json();

        const allEvents = eventsData.data || [];
        const allMembers = committeeData.data || [];

        const past = allEvents.filter((e) => e.category !== 'upcoming');
        const upcoming = allEvents.filter((e) => e.category === 'upcoming');
        const excoList = allMembers.filter((m) => m.category === 'exco');
        const repList = allMembers.filter((m) => m.category === 'rep');

        setStats({
          events: past.length,
          upcomingEvents: upcoming.length,
          exco: excoList.length,
          reps: repList.length,
        });
      } catch (err) {
        console.error('Failed to fetch overview data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, [apiBase]);

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border border-emerald-800/40 p-6 md:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>NUA Admin Console</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {user?.name || 'Administrator'}!
            </h1>
            <p className="text-sm text-slate-300 max-w-xl">
              You are logged in as{' '}
              <strong className="text-emerald-400">{user?.committee_role || 'Executive'}</strong> with{' '}
              <strong className={isSuperAdmin ? 'text-amber-400' : 'text-emerald-400'}>
                {isSuperAdmin ? 'Super Admin' : 'Admin'}
              </strong>{' '}
              privileges. Manage events, committee profiles, and association documents from here.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/events"
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New Event</span>
            </Link>
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700 text-white font-medium px-4 py-2.5 rounded-xl border border-slate-700 transition-colors text-sm"
            >
              <ExternalLink className="w-4 h-4 text-slate-400" />
              <span>Live Site</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Past Events */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Past Events
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CalendarDays className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{loading ? '...' : stats.events}</div>
          <p className="text-xs text-slate-500 mt-1">Activities & workshops</p>
        </div>

        {/* Upcoming Events */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Upcoming Events
            </span>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{loading ? '...' : stats.upcomingEvents}</div>
          <p className="text-xs text-slate-500 mt-1">Scheduled next</p>
        </div>

        {/* Exco Members */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Executive Committee
            </span>
            <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{loading ? '...' : stats.exco}</div>
          <p className="text-xs text-slate-500 mt-1">President, Secretary, etc.</p>
        </div>

        {/* Area Reps */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Area Reps
            </span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <MapPin className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{loading ? '...' : stats.reps}</div>
          <p className="text-xs text-slate-500 mt-1">Regional delegates</p>
        </div>
      </div>

      {/* Reports, Budgets & Proposals Workspace */}
      <DocumentTemplates />
    </div>
  );
};
