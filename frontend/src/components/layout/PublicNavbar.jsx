import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logo from '../../assets/logo.png';

export function PublicNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu whenever location changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Events', path: '/events' },
    { name: 'Committee', path: '/committee' },
    { name: 'Contact', path: '/contact' },
  ];

  const isHome = location.pathname === '/';

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled || !isHome
          ? 'bg-emerald-950/95 shadow-lg backdrop-blur-md py-3 border-b border-emerald-800/30'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Brand / Logo */}
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-11 h-11 rounded-xl bg-white overflow-hidden flex items-center justify-center shadow-lg border border-emerald-500/30 group-hover:scale-105 transition-all">
            <img src={logo} alt="NUA Logo" className="w-full h-full object-contain p-1" />
          </div>
          <div>
            <span className="block font-bold text-lg tracking-wider text-white">NUA</span>
            <span className="block text-[10px] uppercase tracking-widest text-emerald-400 font-semibold">
              Nuwara Eliya Undergraduate Association
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-7 text-sm font-medium">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `transition-colors duration-200 py-1 border-b-2 font-medium ${
                  isActive
                    ? 'text-white border-emerald-400 font-semibold'
                    : 'text-stone-200 border-transparent hover:text-white hover:border-emerald-500/50'
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}

          <Link
            to="/contact"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-2 rounded-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 shadow-md text-sm"
          >
            Join Association
          </Link>
        </nav>

        {/* Mobile Menu Toggle Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-white p-2 rounded-lg bg-emerald-900/40 border border-emerald-700/50 hover:bg-emerald-800/60 focus:outline-none"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-emerald-950 border-t border-emerald-900 px-6 py-6 absolute top-full left-0 w-full shadow-2xl space-y-4 animate-fadeIn">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block text-base py-2.5 font-medium border-b border-emerald-900/60 ${
                  isActive ? 'text-emerald-300 font-bold' : 'text-emerald-100 hover:text-white'
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}

          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block bg-emerald-700 text-center text-white py-2.5 rounded-lg font-semibold shadow hover:bg-emerald-600 transition-colors"
          >
            Join Association
          </Link>

          <Link
            to="/admin/login"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-emerald-300 hover:text-white text-base py-2 font-semibold border-t border-emerald-900/60"
          >
            🔒 Admin Portal Login
          </Link>
        </div>
      )}
    </header>
  );
}
