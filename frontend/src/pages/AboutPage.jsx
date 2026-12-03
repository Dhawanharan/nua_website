import React from 'react';
import { Link } from 'react-router-dom';
import { STATIC_IMAGES } from '../data/staticData';
import { usePageMeta } from '../hooks/usePageMeta';

export function AboutPage() {
  usePageMeta(
    'NUA | About Us — Founding Story & Mission',
    'Learn about the Nuwara Eliya Undergraduate Association (NUA), founded in 2024 to elevate education and youth leadership across the upcountry.'
  );
  return (
    <div className="pt-24 pb-20 bg-stone-50 min-h-screen">
      {/* Page Header */}
      <div className="bg-emerald-950 text-white py-16 px-6 mb-12 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-overlay"
          style={{ backgroundImage: `url(${STATIC_IMAGES.heroBg})` }}
        />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <span className="text-xs uppercase font-bold tracking-widest text-emerald-400 bg-emerald-900/60 px-4 py-1.5 rounded-full border border-emerald-700/50">
            About Our Association
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-4 mb-4">Empowering Upcountry Society</h1>
          <p className="text-stone-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-light">
            Founded in 2024, the Nuwara Eliya Undergraduate Association (NUA) unites university students across Sri Lanka to inspire and guide students in the hill country.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 space-y-16">
        {/* Core Vision & Mission */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white p-8 sm:p-10 rounded-3xl border border-stone-200 shadow-sm relative overflow-hidden">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-900 flex items-center justify-center rounded-2xl font-extrabold text-xl mb-6">
              🎯
            </div>
            <h2 className="text-2xl font-extrabold text-emerald-950 mb-4">Our Vision</h2>
            <p className="text-stone-700 text-base leading-relaxed italic font-serif">
              "Empowering Upcountry Society"
            </p>
            <p className="text-stone-600 text-sm leading-relaxed mt-4">
              To build a forward-looking, intellectually empowered, and resilient community in the Nuwara Eliya district where every student has equitable access to university education, professional mentorship, and career growth.
            </p>
          </div>

          <div className="bg-white p-8 sm:p-10 rounded-3xl border border-stone-200 shadow-sm relative overflow-hidden">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-900 flex items-center justify-center rounded-2xl font-extrabold text-xl mb-6">
              🌱
            </div>
            <h2 className="text-2xl font-extrabold text-emerald-950 mb-4">Our Motto</h2>
            <p className="text-stone-700 text-base leading-relaxed font-semibold text-emerald-900">
              "Learn. Understand.. Teach..."
            </p>
            <p className="text-stone-600 text-sm leading-relaxed mt-4">
              We believe knowledge is only meaningful when passed forward. Every undergraduate member commits to learning deeply, understanding community realities, and returning to teach and elevate the upcoming generation.
            </p>
          </div>
        </div>

        {/* Founding Story */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-stone-200 shadow-sm">
          <span className="text-xs uppercase font-bold tracking-widest text-emerald-700">Origins</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1 mb-6">
            The Story Behind NUA
          </h2>
          <div className="space-y-4 text-stone-700 text-sm sm:text-base leading-relaxed">
            <p>
              Students from the Nuwara Eliya district who gain admission to national state universities often conquer unique socio-economic hurdles. While celebrating their achievements, these undergraduates recognized an urgent need: thousands of bright O/L and A/L students in tea estate schools, rural villages, and town academies lacked career guidance, modern study resources, and university awareness.
            </p>
            <p>
              In 2024, undergraduate leaders from across the premier universities of Sri Lanka—including University of Colombo, Peradeniya, Ruhuna, Jaffna, Kelaniya, Eastern, and Uva Wellassa—came together to form the <strong>Nuwara Eliya Undergraduate Association (NUA)</strong>.
            </p>
            <p>
              Within two years, NUA has organized dozens of district-wide seminars, G.C.E. O/L revision crash courses, CV writing workshops, International Women's Day forums, and environmental green campaigns.
            </p>
          </div>
        </div>

        {/* Strategic Pillars */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase font-bold tracking-widest text-emerald-700">What We Do</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">Our Three Pillars</h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            <div className="bg-white p-7 rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 bg-emerald-900 text-white flex items-center justify-center rounded-xl font-bold mb-4">
                01
              </div>
              <h3 className="font-extrabold text-lg text-emerald-950 mb-2">Education Support</h3>
              <p className="text-stone-600 text-sm leading-relaxed">
                Conducting O/L and A/L revision seminars, subject guidance, donating study materials, and offering continuous guidance maps to secondary schools.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 bg-emerald-900 text-white flex items-center justify-center rounded-xl font-bold mb-4">
                02
              </div>
              <h3 className="font-extrabold text-lg text-emerald-950 mb-2">Cultural Unity</h3>
              <p className="text-stone-600 text-sm leading-relaxed">
                Fostering inter-regional youth solidarity, celebrating cultural heritage, and bringing together youth across all 10 divisional secretariats.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 bg-emerald-900 text-white flex items-center justify-center rounded-xl font-bold mb-4">
                03
              </div>
              <h3 className="font-extrabold text-lg text-emerald-950 mb-2">Welfare & Mentorship</h3>
              <p className="text-stone-600 text-sm leading-relaxed">
                Organizing tree plantation drives, digital literacy webinars, professional career guidance, and student welfare support systems.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="bg-emerald-950 rounded-3xl p-8 sm:p-12 text-white text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold mb-3">Partner with NUA</h2>
          <p className="text-stone-300 text-sm sm:text-base max-w-xl mx-auto mb-6 leading-relaxed">
            Whether you are an undergraduate willing to mentor or an institution interested in supporting upcountry education, we welcome your collaboration.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/contact"
              className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-8 py-3 rounded-xl transition-all shadow text-sm"
            >
              Get in Touch
            </Link>
            <Link
              to="/committee"
              className="bg-emerald-900/60 hover:bg-emerald-800 text-white font-bold px-8 py-3 rounded-xl border border-emerald-700/60 transition-all text-sm"
            >
              Meet Our Council
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
