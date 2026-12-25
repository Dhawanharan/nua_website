import teaEstate from '../assets/tea_estate.webp';
import ev01 from '../assets/past_events/ev-01.webp';
import ev02 from '../assets/past_events/ev-02.webp';
import ev03 from '../assets/past_events/ev-03.webp';
import ev04 from '../assets/past_events/ev-04.webp';
import ev05 from '../assets/past_events/ev-05.webp';
import ev06 from '../assets/past_events/ev-06.webp';
import ev07 from '../assets/past_events/ev-07.webp';
import ev08 from '../assets/past_events/ev-08.webp';
import ev09 from '../assets/past_events/ev-09.webp';
import ev10 from '../assets/past_events/ev-10.webp';
import ev11 from '../assets/past_events/ev-11.webp';
import ev12 from '../assets/past_events/ev-12.webp';
import ev13 from '../assets/past_events/ev-13.webp';
import ev14 from '../assets/past_events/ev-14.webp';
import ev15 from '../assets/past_events/ev-15.webp';

import president from '../assets/comitee_pics/president.webp';
import vice_president from '../assets/comitee_pics/vicepresident.webp';
import as_treasurer from '../assets/comitee_pics/ass-treasurer.webp';
import coeditor from '../assets/comitee_pics/coeditor.webp';
import editor from '../assets/comitee_pics/editor.webp';
import evntmanage from '../assets/comitee_pics/eventmanage.webp';
import secretary from '../assets/comitee_pics/secretary.webp';
import smcordinator from '../assets/comitee_pics/smcordinator.webp';
import treasurer from '../assets/comitee_pics/treasurer.webp';
import vicesec from '../assets/comitee_pics/vice-sec.webp';
import cosocial from '../assets/comitee_pics/co-social.webp';

import bogawanthalawa from '../assets/area_rep/bogawanthalawa.webp';
import dayagama from '../assets/area_rep/dayagama.webp';
import dickoya from '../assets/area_rep/dickoya.webp';
import hatton from '../assets/area_rep/hatton.webp';
import kotagala from '../assets/area_rep/kotagala.webp';
import maskeliya from '../assets/area_rep/maskeliya.webp';
import talawakele from '../assets/area_rep/talawakale.webp';
import watawala from '../assets/area_rep/watawala.webp';
import norwood from '../assets/area_rep/norwood.webp';
import nuwaraeliya from '../assets/area_rep/nuwaraeliya.webp';

export const STATIC_IMAGES = {
  heroBg: teaEstate,
  upcoming: [
    "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&q=80&w=800",
  ],
  past: [
    "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=800",
  ],
  profiles: [
    president,
    vice_president,
  ]
};

export const INITIAL_UPCOMING_EVENTS = [
  {
    id: 1,
    title: "No Upcoming Events",
    desc: "Stay tuned to get updates!",
    date: "TBA",
    location: "Nuwara Eliya District",
    image: STATIC_IMAGES.upcoming[1]
  }
];

export const INITIAL_PAST_EVENTS = [
  {
    id: 1,
    title: "Awareness Program for O/L Students",
    desc: "An intensive 3-day program fostering synergy, professional ethics, and organizational management for students.",
    date: "May 15, 2024",
    location: "Holy Trinity College (National School), Nuwara Eliya",
    image: ev01
  },
  {
    id: 2,
    title: "University Enrollment Guidance Program",
    desc: "Providing instructions and guidance on applying to universities.",
    date: "June 15, 2024",
    location: "Zoom (Online)",
    image: ev02
  },
  {
    id: 3,
    title: "University Course Selection",
    desc: "Assisting students with university applications and course selection.",
    date: "June 21, 2024",
    location: "Shakthi Education Centre, Hatton",
    image: ev03
  },
  {
    id: 4,
    title: "LinkedIn Awareness Program",
    desc: "Discussing the importance of LinkedIn and how to use it effectively.",
    date: "June 26, 2024",
    location: "Zoom (Online)",
    image: ev04
  },
  {
    id: 5,
    title: "Webinar for A/L Students",
    desc: "In-depth subject revision for English, Tamil, Arts, and Political Science.",
    date: "October 17-20, 2024",
    location: "Zoom (Online)",
    image: ev05
  },
  {
    id: 6,
    title: "CyberHour",
    desc: "Empowering and educating people about online safety, cybersecurity, and digital awareness.",
    date: "February 08, 2025",
    location: "Zoom (Online)",
    image: ev06
  },
  {
    id: 7,
    title: "CV Preparation Workshop",
    desc: "A workshop to help students prepare professional CVs.",
    date: "February 09, 2025",
    location: "Zoom (Online)",
    image: ev07
  },
  {
    id: 8,
    title: "Empower Her: International Women's Day Celebration",
    desc: "A virtual event organized by the Nuwara Eliya Undergraduate Association to celebrate International Women's Day.",
    date: "March 08, 2025",
    location: "Zoom (Online)",
    image: ev08
  },
  {
    id: 9,
    title: "Thalir Vasantham",
    desc: "Thalir Vasantham - Sinhala and Tamil New Year Celebration.",
    date: "April 15, 2025",
    location: "Shri Muththu Vinayagar Devasthanam, Cultural Hall, Kotagala",
    image: ev09
  },
  {
    id: 10,
    title: "Olikkanal 2025",
    desc: "A special event dedicated to celebrating the Vesak festival.",
    date: "May 10, 2025",
    location: "CP/HZ/Ganesha Vidyalayam, Rozella",
    image: ev10
  },
  {
    id: 11,
    title: "Career Guidance Program",
    desc: "Providing career guidance and counseling for O/L students.",
    date: "October 12, 2025",
    location: "CP/HZ/Ganesha Vidyalayam, Rozella",
    image: ev11
  },
  {
    id: 12,
    title: "Tree Planting Campaign",
    desc: "A student-led environmental protection and tree planting campaign, encouraging young minds to take responsibility and act for the betterment of our environment.",
    date: "November 06, 2025",
    location: "CP/HZ/Agraoya Tamil Vidyalayam",
    image: ev12
  },
  {
    id: 13,
    title: "மௌனத்தின் வயது 203",
    desc: "மலையகத் தியாகிகள் தினத்தை அனுஷ்டிக்கும் முகமாக நுவரெலியா இளங்கலை பட்டதாரிகள் சங்கத்தால் ஏற்பாடு செய்யப்பட்டுள்ள சிந்தனைப் பகிர்வு.",
    date: "January 14, 2026",
    location: "Zoom (Online)",
    image: ev13
  },
  {
    id: 14,
    title: "We Are the Children of the Universe",
    desc: "Celebrating the strength, dignity, and equality of women on International Women’s Day.",
    date: "March 08, 2026",
    location: "Zoom (Online)",
    image: ev14
  },
  {
    id: 15,
    title: "GCE O/L Seminar 2026",
    desc: "Learn Today; Lead Tomorrow-Science and maths seminar for O/L Students.",
    date: "July , 2026",
    location: "Wellington T.M.V",
    image: ev15
  }
];

export const INITIAL_EXCO = [
  { name: "Puvanalogini", role: "President", university: "University of Colombo", img: president },
  { name: "Viyanujan", role: "Vice President", university: "University of Ruhuna", img: vice_president },
  { name: "Dhinesh", role: "Secretary", university: "University of Jaffna", img: secretary },
  { name: "Ishalini", role: "Vice Secretary", university: "Eastern University", img: vicesec },
  { name: "Sadhurshika", role: "Treasurer", university: "University of Kelaniya", img: treasurer },
  { name: "Kugapriya", role: "Assistant Treasurer", university: "University of Ruhuna", img: as_treasurer },
  { name: "Saravanapriyan", role: "Social Media Coordinator", university: "Uva Wellassa University", img: smcordinator },
  { name: "Dhawanharan", role: "Co-Social Media Coordinator", university: "Eastern University", img: cosocial },
  { name: "Dharmika", role: "Editor", university: "University of Peradeniya", img: editor },
  { name: "Lakshika", role: "Co-Editor", university: "Uva Wellassa University", img: coeditor },
  { name: "Nimalini", role: "Project Coordinator", university: "Sabaragamuwa University", img: evntmanage }
];

export const INITIAL_REPS = [
  { name: "Sadhana", division: "Kotagala", university: "University of Jaffna", img: kotagala },
  { name: "Dhayalini", division: "Hatton", university: "University of Jaffna", img: hatton },
  { name: "Pramya", division: "Dickoya", university: "Eastern University", img: dickoya },
  { name: "Dhanushk", division: "Norwood", university: "University of Sri Jayewardenepura", img: norwood },
  { name: "Kavishan", division: "Talawakale", university: "University of Jaffna", img: talawakele },
  { name: "Pavithra", division: "Nuwara Eliya", university: "Sabaragamuwa University", img: nuwaraeliya },
  { name: "Baskaran", division: "Watawala", university: "Eastern University", img: watawala },
  { name: "Thiruselvam", division: "Bogawanthalawa", university: "University of Jaffna", img: bogawanthalawa },
  { name: "Babithra", division: "Dayagama", university: "Vavuniya University", img: dayagama },
  { name: "Loshanya", division: "Maskeliya", university: "University of Jaffna", img: maskeliya }
];

// Parse human-readable event dates (e.g., "May 15, 2024", "October 17-20, 2024", "July , 2026")
export function getEventTimestamp(event) {
  const raw = (event?.date || '').trim();
  if (raw && !raw.toLowerCase().includes('tba')) {
    // Normalize ranges ("October 17-20, 2024" -> "October 17, 2024") and missing day ("July , 2026" -> "July 1, 2026")
    const normalized = raw
      .replace(/(\d+)-\d+/, '$1')
      .replace(/([a-zA-Z]+)\s*,\s*(\d{4})/, '$1 1, $2')
      .replace(/\s+/g, ' ')
      .trim();
    const parsed = Date.parse(normalized);
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (event?.created_at) {
    const created = Date.parse(event.created_at);
    if (!Number.isNaN(created)) return created;
  }
  return 0;
}

// Sort events from newest to oldest (tie-break by id descending)
export function sortEventsNewestFirst(events = []) {
  return [...events].sort((a, b) => {
    const diff = getEventTimestamp(b) - getEventTimestamp(a);
    if (diff !== 0) return diff;
    return (Number(b.id) || 0) - (Number(a.id) || 0);
  });
}

// Helper to get normalized API base url
export function getApiBaseUrl() {
  let rawUrl = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').trim().replace(/\/+$/, '');
  return rawUrl.endsWith('/api') ? rawUrl : `${rawUrl}/api`;
}

// Fetch with AbortController timeout so cold-starting backends fall back cleanly
export async function fetchWithTimeout(url, options = {}, timeoutMs = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

export const DEFAULT_SITE_SETTINGS = {
  email: 'nuwaraeliya.ug.association@gmail.com',
  phone: '+94 76 163 2817',
  address: 'Nuwara Eliya District, Sri Lanka',
  facebook_url: 'https://web.facebook.com/profile.php?id=61581709840490',
  instagram_url: 'https://www.instagram.com/nuwaraeliya_undergraduate/',
  linkedin_url: 'https://www.linkedin.com/company/nuwara-eliya-undergraduate-association/',
  youtube_url: '',
};
