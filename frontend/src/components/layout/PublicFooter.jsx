import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';
import { DEFAULT_SITE_SETTINGS, getApiBaseUrl, fetchWithTimeout } from '../../data/staticData';

export function PublicFooter() {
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
            youtube_url: data.data.youtube_url || prev.youtube_url,
          }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="bg-emerald-950 border-t border-emerald-900/60 text-stone-400 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10 pb-10 border-b border-emerald-900/60">
          {/* Col 1: Branding */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-white overflow-hidden flex items-center justify-center shadow-md">
                <img src={logo} alt="NUA Logo" width={40} height={40} className="w-full h-full object-contain p-1" />
              </div>
              <div>
                <span className="block font-bold text-white text-lg">NUA</span>
                <span className="block text-[10px] uppercase tracking-widest text-emerald-400 font-semibold">
                  Nuwara Eliya Undergraduate Association
                </span>
              </div>
            </div>
            <p className="text-stone-300 text-sm max-w-sm leading-relaxed">
              Empowering Upcountry society and inspiring Nuwara Eliya through education, community guidance, and professional youth leadership.
            </p>
            <p className="text-emerald-400 text-xs font-semibold tracking-wider">
              Learn. Understand.. Teach...
            </p>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="text-xs uppercase font-bold tracking-widest text-emerald-300 mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">About Us</Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-white transition-colors">Events & Forums</Link>
              </li>
              <li>
                <Link to="/committee" className="hover:text-white transition-colors">Councils & Reps</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Social & Connect */}
          <div>
            <h4 className="text-xs uppercase font-bold tracking-widest text-emerald-300 mb-4">Connect With Us</h4>
            <div className="flex flex-col space-y-2 text-sm">
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors flex items-center space-x-2"
              >
                <span>Facebook</span>
              </a>
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors flex items-center space-x-2"
              >
                <span>Instagram</span>
              </a>
              <a
                href={settings.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors flex items-center space-x-2"
              >
                <span>LinkedIn</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="text-stone-300 hover:text-white transition-colors text-xs pt-1 truncate"
              >
                {settings.email}
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-stone-400 gap-4">
          <p className="text-center sm:text-left">
            &copy; 2026 Nuwara Eliya Undergraduate Association (NUA). All Rights Reserved.
          </p>
          <div className="flex items-center space-x-4">
            <Link
              to="/admin/login"
              className="text-emerald-400 hover:text-emerald-200 transition-colors font-medium hover:underline inline-flex items-center space-x-1"
            >
              <span>🔒 Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
