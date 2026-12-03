import React, { useState, useEffect } from 'react';
import { DEFAULT_SITE_SETTINGS, getApiBaseUrl, fetchWithTimeout } from '../data/staticData';
import { usePageMeta } from '../hooks/usePageMeta';

export function ContactPage() {
  usePageMeta(
    'NUA | Contact Us — Inquiries & Partnerships',
    'Contact the Nuwara Eliya Undergraduate Association (NUA) for educational seminars, membership, or community partnerships.'
  );
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [sendingState, setSendingState] = useState('idle'); // 'idle' | 'sending' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('Please fill out all fields before submitting.');
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    const API_BASE = getApiBaseUrl();
    fetchWithTimeout(`${API_BASE}/settings`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setSettings((prev) => ({
            ...prev,
            email: data.data.email || prev.email,
            phone: data.data.phone || prev.phone,
            address: data.data.address || prev.address,
            facebook_url: data.data.facebook_url || prev.facebook_url,
            instagram_url: data.data.instagram_url || prev.instagram_url,
            linkedin_url: data.data.linkedin_url || prev.linkedin_url,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      setErrorMessage('Please fill out all fields before submitting.');
      setSendingState('error');
      setTimeout(() => setSendingState('idle'), 4000);
      return;
    }

    setSendingState('sending');
    try {
      const API_BASE = getApiBaseUrl();
      const res = await fetchWithTimeout(
        `${API_BASE}/contact`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formState),
        },
        8000
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to send message. Please try again.');
      }
      setSendingState('success');
      setFormState({ name: '', email: '', message: '' });
      setTimeout(() => setSendingState('idle'), 5000);
    } catch (err) {
      setErrorMessage(
        err.name === 'AbortError'
          ? 'Request timed out. Please try again or email us directly.'
          : err.message || 'Unable to send message right now.'
      );
      setSendingState('error');
      setTimeout(() => setSendingState('idle'), 5000);
    }
  };

  return (
    <div className="pt-24 pb-20 bg-stone-50 min-h-screen">
      {/* Page Header */}
      <div className="bg-emerald-950 text-white py-16 px-6 mb-12">
        <div className="max-w-4xl mx-auto text-center">
          <span className="text-xs uppercase font-bold tracking-widest text-emerald-400 bg-emerald-900/60 px-4 py-1.5 rounded-full border border-emerald-700/50">
            Reach Out
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-4 mb-4">Contact & Support</h1>
          <p className="text-stone-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Have questions about joining the association, organizing a seminar in your school, or partnering on community projects? Send us a message.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Direct Info Cards */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-stone-200 rounded-3xl p-8 shadow-sm">
              <h2 className="text-xl font-bold text-emerald-950 mb-6 flex items-center space-x-2 pb-3 border-b border-stone-100">
                <svg className="w-5 h-5 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <span>Association Desk</span>
              </h2>

              <div className="space-y-5 text-sm sm:text-base">
                <div>
                  <span className="block text-[10px] uppercase font-bold text-emerald-800 tracking-wider mb-1">
                    President / Secretariat
                  </span>
                  <p className="text-stone-800 leading-relaxed font-semibold">
                    President,<br />
                    Nuwara Eliya Undergraduate Association (NUA),<br />
                    <span className="text-stone-500 font-normal">{settings.address}</span>
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-100">
                  <span className="block text-[10px] uppercase font-bold text-emerald-800 tracking-wider mb-1">
                    Direct Contact Hotline
                  </span>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="text-stone-800 font-mono font-medium hover:text-emerald-800 transition-colors"
                  >
                    {settings.phone}
                  </a>
                </div>

                <div className="pt-4 border-t border-stone-100">
                  <span className="block text-[10px] uppercase font-bold text-emerald-800 tracking-wider mb-1">
                    Official Inquiry Email
                  </span>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-stone-800 font-mono text-sm hover:text-emerald-800 hover:underline transition-all block break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Social Media Link Grid */}
            <div className="bg-white border border-stone-200 rounded-3xl p-8 shadow-sm">
              <h3 className="text-xl font-bold text-emerald-950 mb-6">Social Channels</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 bg-stone-50 hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 rounded-2xl group transition-all"
                >
                  <div className="text-emerald-800 group-hover:scale-110 transition-transform mb-2 flex justify-center">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z" />
                    </svg>
                  </div>
                  <span className="block text-xs font-semibold text-stone-700">Facebook</span>
                </a>

                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 bg-stone-50 hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 rounded-2xl group transition-all"
                >
                  <div className="text-emerald-800 group-hover:scale-110 transition-transform mb-2 flex justify-center">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                    </svg>
                  </div>
                  <span className="block text-xs font-semibold text-stone-700">Instagram</span>
                </a>

                <a
                  href={settings.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 bg-stone-50 hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 rounded-2xl group transition-all"
                >
                  <div className="text-emerald-800 group-hover:scale-110 transition-transform mb-2 flex justify-center">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                  </div>
                  <span className="block text-xs font-semibold text-stone-700">LinkedIn</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Secure Message Form */}
          <div className="lg:col-span-7 bg-white text-stone-900 rounded-3xl p-8 sm:p-12 shadow-sm border border-stone-200">
            <h2 className="text-2xl font-extrabold text-emerald-950 mb-2">
              Send Us a Message
            </h2>
            <p className="text-stone-500 text-sm mb-8 leading-relaxed">
              Fill out the form below. Our secretarial team will review and reply within 24–48 hours.
            </p>

            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Your Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={150}
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full bg-stone-50 border border-stone-300 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 rounded-xl p-3.5 text-sm focus:outline-none transition-all"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={200}
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full bg-stone-50 border border-stone-300 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 rounded-xl p-3.5 text-sm focus:outline-none transition-all"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Detailed Inquiry or Feedback
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  maxLength={3000}
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="Tell us how we can help or how you'd like to collaborate..."
                  className="w-full bg-stone-50 border border-stone-300 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 rounded-xl p-3.5 text-sm focus:outline-none transition-all resize-none"
                />
              </div>

              {/* Feedback banners */}
              {sendingState === 'sending' && (
                <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl flex items-center space-x-3 text-sm animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-emerald-700 animate-ping" />
                  <span>Transmitting message...</span>
                </div>
              )}

              {sendingState === 'success' && (
                <div className="p-4 bg-emerald-100 text-emerald-950 border border-emerald-300 rounded-xl flex items-center space-x-3 text-sm">
                  <svg className="w-5 h-5 text-emerald-700 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Thank you! Your message has been received by the NUA Secretarial Panel.</span>
                </div>
              )}

              {sendingState === 'error' && (
                <div className="p-4 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl flex items-center space-x-3 text-sm">
                  <svg className="w-5 h-5 text-rose-700 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={sendingState === 'sending'}
                className="w-full bg-emerald-900 hover:bg-emerald-800 text-white font-bold p-3.5 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 text-sm"
              >
                {sendingState === 'sending' ? 'Sending...' : 'Transmit Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
