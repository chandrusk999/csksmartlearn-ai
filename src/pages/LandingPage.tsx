import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  Languages,
  Layers,
  Lock,
  Menu,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BrandLogo } from '../components/BrandLogo';
import { LanguageSelector } from '../components/LanguageSelector';
import { SafeImage } from '../components/SafeImage';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../i18n/translations';
import { resolvePublicAssetUrl } from '../services/firebasePublicStorage';

const HERO_IMG = resolvePublicAssetUrl('/assets/aistudio/Joyful_Classroom_Learning_Together_72770411.jpg');
const TEACHER_IMG = resolvePublicAssetUrl('/assets/aistudio/Bright_Classroom_Learning_Workspace_d3164abc.jpg');
const STUDENT_IMG = resolvePublicAssetUrl('/assets/aistudio/Learning_Together_with_Bright_Ideas_37ec7463.jpg');
const EDUCATOR_IMG = resolvePublicAssetUrl('/assets/aistudio/WhatsApp_Image_2026-08-09_at_15.05.43_6a1adbae.jpeg');

export function LandingPage() {
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Bar: Clean 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-lg"
          >
            <BrandLogo size="md" />
          </Link>

          {/* Zone 2: Primary Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
            aria-label="Primary navigation"
          >
            <a
              href="#home"
              className="hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0"
            >
              {t(translations.nav.home)}
            </a>
            <a
              href="#about"
              className="hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0"
            >
              {t(translations.nav.about)}
            </a>
            <Link
              to="/learn"
              className="hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0"
            >
              {t(translations.nav.studentLearning)}
            </Link>
            <Link
              to="/login"
              className="text-blue-700 font-semibold hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0"
            >
              {t(translations.nav.teacherLogin)}
            </Link>
          </nav>

          {/* Zone 3: Language Selector + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block">
              <LanguageSelector compact />
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-1 text-sm font-medium text-slate-700">
              <a
                href="#home"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl hover:bg-blue-50 hover:text-[#0B1F3A]"
              >
                {t(translations.nav.home)}
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl hover:bg-blue-50 hover:text-[#0B1F3A]"
              >
                {t(translations.nav.about)}
              </a>
              <Link
                to="/learn"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl hover:bg-blue-50 hover:text-[#0B1F3A]"
              >
                {t(translations.nav.studentLearning)}
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-[#0B1F3A] text-white font-semibold"
              >
                {t(translations.nav.teacherLogin)}
              </Link>
            </nav>
            <div className="pt-2 border-t border-slate-100 sm:hidden">
              <LanguageSelector />
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="home"
          className="relative overflow-hidden bg-gradient-to-b from-[#EFF6FF] via-[#F8FAFC] to-[#F8FAFC] pt-10 pb-16 lg:pt-16 lg:pb-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Copy Column */}
              <motion.div
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                className="lg:col-span-6 space-y-6"
              >
                <p className="font-display text-lg sm:text-xl lg:text-[1.35rem] font-extrabold text-[#082F6B] leading-snug tracking-tight">
                  Karnataka Bilingual School Teacher Studio and Student Learning Hub
                </p>

                <h1 className="font-display font-extrabold text-[#0B1F3A] text-4xl sm:text-5xl lg:text-[3.35rem] leading-[1.1] tracking-tight">
                  {t(translations.hero.title)}
                </h1>

                <p className="text-base sm:text-lg font-bold text-[#0B3C7D] leading-relaxed max-w-xl">
                  {t(translations.hero.subtitle)}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to="/learn"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors shadow-xs whitespace-nowrap shrink-0"
                  >
                    <span className="font-bold">{t(translations.hero.studentCardBtn)}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.8} />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#0B1F3A] border border-slate-200 text-sm font-bold hover:border-blue-300 hover:bg-blue-50/50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Lock className="w-4 h-4 text-blue-700" strokeWidth={2.5} />
                    <span className="font-bold">{t(translations.hero.teacherCardBtn)}</span>
                  </Link>
                </div>
              </motion.div>

              {/* Right Illustration Column */}
              <motion.div
                initial={false}
                animate={{ opacity: 1, scale: 1 }}
                className="lg:col-span-6"
              >
                <div className="rounded-3xl overflow-hidden border border-blue-100 bg-white shadow-lg shadow-blue-950/5">
                  <SafeImage
                    src={HERO_IMG}
                    alt="Indian primary school teacher guiding students with interactive digital tablet and textbooks"
                    fallbackTitle="SMART LEARN AI"
                    className="w-full h-auto aspect-[5/3] object-cover object-center block"
                  />
                </div>
              </motion.div>
            </div>

            {/* Two Separate Portal Cards */}
            <div className="mt-14 lg:mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {/* CARD 1: TEACHER STUDIO */}
              <motion.article
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                className="group relative min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] bg-white text-[#0B1F3A] rounded-3xl overflow-hidden border border-blue-100 shadow-lg shadow-blue-950/5 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <SafeImage
                  src={TEACHER_IMG}
                  alt="Bright classroom learning workspace with tablet, books, colored pencils, and globe"
                  fallbackTitle="Teacher Studio"
                  className="absolute inset-0 w-full h-full object-cover object-bottom group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-white/92 via-white/62 to-transparent"
                />

                <div className="relative z-10 p-7 sm:p-8 flex flex-col">
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-200/80 text-blue-700 flex items-center justify-center backdrop-blur-xs">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-blue-800/90 bg-white/80 backdrop-blur-xs px-3 py-1 rounded-full border border-blue-100">
                      Authorised School Admin Only
                    </span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-[1.75rem] font-extrabold text-[#0B1F3A] tracking-tight mb-2.5">
                    {t(translations.hero.teacherCardTitle)}
                  </h2>

                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-md mb-6">
                    {t(translations.hero.teacherCardDesc)}
                  </p>

                  <div>
                    <Link
                      to="/login"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm whitespace-nowrap"
                    >
                      <span className="font-bold">{t(translations.hero.teacherCardBtn)}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={2.8} />
                    </Link>
                  </div>
                </div>
              </motion.article>

              {/* CARD 2: STUDENT LEARNING HUB */}
              <motion.article
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                className="group relative min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] bg-white text-[#0B1F3A] rounded-3xl overflow-hidden border border-sky-100 shadow-lg shadow-sky-950/5 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <SafeImage
                  src={STUDENT_IMG}
                  alt="Smiling children learning together on a tablet with books, globe, and rocket"
                  fallbackTitle="Student Learning Hub"
                  className="absolute inset-0 w-full h-full object-cover object-bottom group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-white/92 via-sky-50/58 to-transparent"
                />

                <div className="relative z-10 p-7 sm:p-8 flex flex-col">
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-200/80 text-blue-700 flex items-center justify-center backdrop-blur-xs">
                      <Compass className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 bg-white/80 backdrop-blur-xs px-3 py-1 rounded-full border border-sky-100">
                      Registered Students Only · Classes 1–8
                    </span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-[1.75rem] font-extrabold text-[#0B1F3A] tracking-tight mb-2.5">
                    {t(translations.hero.studentCardTitle)}
                  </h2>

                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-md mb-6">
                    {t(translations.hero.studentCardDesc)}
                  </p>

                  <div>
                    <Link
                      to="/learn"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0B1F3A] text-white text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm whitespace-nowrap"
                    >
                      <span className="font-bold">{t(translations.hero.studentCardBtn)}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={2.8} />
                    </Link>
                  </div>
                </div>
              </motion.article>
            </div>
          </div>
        </section>

        {/* Meet the Educator Behind SMART LEARN AI Section */}
        <section id="about" className="py-16 lg:py-24 bg-white border-t border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Compact Profile Card: Name/School Left + Small Photo Right + Full-Width Bio */}
            <div className="rounded-3xl border border-blue-100/90 bg-white p-6 sm:p-8 lg:p-10 shadow-[0_14px_38px_rgba(11,31,58,0.05)] space-y-6">
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-5 sm:gap-8 pb-6 border-b border-blue-100/80">
                <div className="flex-1 min-w-0 space-y-1.5">
                  <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] text-[#1B5FB0]">
                    Meet the Educator Behind SMART LEARN AI
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B1F3A] tracking-tight leading-tight">
                    Shree Chandrashekhar Nayak
                  </h2>
                  <p className="text-sm sm:text-base font-bold text-[#0B3C7D]">
                    Assistant Teacher (English and Maths)
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-slate-600">
                    Government Higher Primary School, Dehalli
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-500 pt-0.5">
                    State Awardee – 2018 · Awarded by the Government of Karnataka, Department of Science and Technology
                  </p>
                </div>

                <div className="w-28 sm:w-32 md:w-36 aspect-[4/5] shrink-0 rounded-2xl overflow-hidden border border-blue-100 bg-slate-50 shadow-sm ring-4 ring-[#F0F7FF] self-start sm:self-center">
                  <SafeImage
                    src={EDUCATOR_IMG}
                    alt="Shree Chandrashekhar Nayak — Assistant Teacher (English and Maths), Government Higher Primary School, Dehalli"
                    fallbackTitle="Shree Chandrashekhar Nayak"
                    className="w-full h-full object-cover object-top block"
                  />
                </div>
              </div>

              {/* Full-Width Introduction & Vision */}
              <div className="w-full space-y-3.5 text-sm sm:text-base text-slate-700 leading-relaxed">
                <p className="font-semibold text-[#0B1F3A]">
                  An enthusiastic educator dedicated to transforming classroom learning through creativity, innovation, and technology.
                </p>
                <p>
                  With a strong passion for science, technology, and education, I strive to create meaningful learning experiences that encourage curiosity, creativity, critical thinking, and independent learning among children.
                </p>
                <p>
                  I believe that every child deserves access to engaging, inclusive, and quality education. Through SMART LEARN AI, my vision is to make digital learning more interactive, accessible, and effective for students from Classes 1 to 8, with a special focus on bilingual learning in Kannada and English.
                </p>
              </div>
            </div>

            {/* Original 3 Platform Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4 border-t border-slate-100">
              <div className="space-y-3 pt-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {t(translations.about.pillar1Title)}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t(translations.about.pillar1Desc)}
                </p>
              </div>

              <div className="space-y-3 pt-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Languages className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {t(translations.about.pillar2Title)}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t(translations.about.pillar2Desc)}
                </p>
              </div>

              <div className="space-y-3 pt-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {t(translations.about.pillar3Title)}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t(translations.about.pillar3Desc)}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Clean Footer */}
      <footer className="bg-[#0B1F3A] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <BrandLogo variant="dark" size="sm" />
            <p className="text-xs font-bold text-slate-300">
              {t(translations.brand.tagline)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-bold text-slate-200">
            <a href="#home" className="font-bold hover:text-white transition-colors">
              {t(translations.nav.home)}
            </a>
            <a href="#about" className="font-bold hover:text-white transition-colors">
              {t(translations.nav.about)}
            </a>
            <Link to="/learn" className="font-bold hover:text-white transition-colors inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span className="font-bold">{t(translations.nav.studentLearning)}</span>
            </Link>
            <Link to="/login" className="font-bold hover:text-white transition-colors">
              {t(translations.nav.teacherLogin)}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
