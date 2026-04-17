'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Terminal, Code2, BookOpen, Zap, Shield, Database, Sparkles, Clock, Cpu } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    num: '01',
    title: 'Intelligent Pattern Matching',
    description: 'Your error is scanned against 23 curated patterns built from real-world debugging scenarios. Regex analysis and trigger-phrase detection ensure precise identification — even for cryptic stack traces.',
    icon: Zap,
    color: '#818cf8',
  },
  {
    num: '02',
    title: 'Root Cause Analysis',
    description: 'Go beyond surface-level messages. ErrorLens traces your error back to its origin with confidence scoring and severity classification, so you know exactly what went wrong and how critical it is.',
    icon: Shield,
    color: '#a78bfa',
  },
  {
    num: '03',
    title: 'Actionable Fix Suggestions',
    description: 'Get copy-paste ready code fixes, step-by-step debugging walkthroughs, and contextual explanations tailored to your specific framework — no more guessing or scouring Stack Overflow.',
    icon: Code2,
    color: '#67e8f9',
  },
  {
    num: '04',
    title: 'Persistent Session History',
    description: 'Every analysis is automatically saved and searchable. Filter by framework, severity, or status. Build your own knowledge base of solved problems over time.',
    icon: Database,
    color: '#34d399',
  },
  {
    num: '05',
    title: 'Optional AI Enhancement',
    description: 'Connect a local Ollama instance for richer, context-aware explanations powered by LLMs. The core engine works perfectly without it — AI just adds extra depth when available.',
    icon: Sparkles,
    color: '#f472b6',
  },
  {
    num: '06',
    title: 'Zero Configuration Required',
    description: 'No API keys. No cloud dependencies. No sign-up. ErrorLens runs entirely in your browser and on your local server. Open it, paste your error, and get answers immediately.',
    icon: Cpu,
    color: '#fbbf24',
  },
];

const steps = [
  {
    num: '01',
    title: 'Paste Your Error',
    description: 'Copy the error message, stack trace, or console output from your terminal, browser dev tools, or CI/CD logs. ErrorLens accepts any format.',
    icon: Terminal,
    gradient: 'from-indigo-500/20 to-purple-500/20',
  },
  {
    num: '02',
    title: 'Select Your Framework',
    description: 'Choose from React, Next.js, Node.js, TypeScript, or generic JavaScript. Framework context helps ErrorLens deliver more precise, relevant diagnoses.',
    icon: Code2,
    gradient: 'from-purple-500/20 to-cyan-500/20',
  },
  {
    num: '03',
    title: 'Get Your Diagnosis',
    description: 'Instantly receive a structured breakdown: root cause identification, detailed explanation, numbered fix steps, code suggestions, and links to learn more.',
    icon: BookOpen,
    gradient: 'from-cyan-500/20 to-emerald-500/20',
  },
];

const stats = [
  { value: '23+', label: 'Error Patterns' },
  { value: '5', label: 'Frameworks' },
  { value: '<2s', label: 'Analysis Time' },
  { value: '100%', label: 'Local & Private' },
];

export default function Landing() {
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero animations
      gsap.from('.hero-badge', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
      });

      gsap.from('.hero-title', {
        y: 80,
        opacity: 0,
        duration: 1.2,
        delay: 0.15,
        ease: 'power3.out',
      });

      gsap.from('.hero-subtitle', {
        y: 40,
        opacity: 0,
        duration: 1,
        delay: 0.35,
        ease: 'power3.out',
      });

      gsap.from('.hero-cta', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        delay: 0.55,
        ease: 'power3.out',
      });

      gsap.from('.hero-tags', {
        y: 20,
        opacity: 0,
        duration: 0.8,
        delay: 0.7,
        ease: 'power3.out',
      });

      // Stats counter animation
      gsap.from('.stat-item', {
        y: 40,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        delay: 0.9,
        ease: 'power2.out',
      });

      // Feature items stagger on scroll
      gsap.utils.toArray<HTMLElement>('.feature-item').forEach((el, i) => {
        gsap.from(el, {
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            end: 'top 60%',
            toggleActions: 'play none none reverse',
          },
          y: 50,
          opacity: 0,
          duration: 0.7,
          delay: i * 0.08,
          ease: 'power2.out',
        });
      });

      // Features heading
      gsap.from('.features-heading', {
        scrollTrigger: {
          trigger: '.features-heading',
          start: 'top 85%',
        },
        y: 60,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
      });

      // Steps section
      gsap.from('.steps-heading', {
        scrollTrigger: {
          trigger: '.steps-heading',
          start: 'top 85%',
        },
        y: 60,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
      });

      gsap.utils.toArray<HTMLElement>('.step-card').forEach((el, i) => {
        gsap.from(el, {
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
          },
          x: i % 2 === 0 ? -60 : 60,
          opacity: 0,
          duration: 0.8,
          delay: i * 0.15,
          ease: 'power2.out',
        });
      });

      // Bottom CTA
      gsap.from('.bottom-cta', {
        scrollTrigger: {
          trigger: '.bottom-cta',
          start: 'top 90%',
        },
        scale: 0.95,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.out',
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="relative">
      {/* ── Hero ────────────────────────────────────── */}
      <section ref={heroRef} className="relative overflow-hidden">
        {/* Animated background mesh */}
        <div className="hero-bg-mesh" />
        <div className="dot-pattern absolute inset-0 z-[1]" />

        <div className="relative z-10 mx-auto max-w-5xl px-6 pt-24 pb-20 sm:pt-32 sm:pb-28">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="hero-badge mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-xs font-medium text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Open Source Debugging Assistant
              </span>
            </div>

            <h1 className="hero-title text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] mb-6">
              <span className="text-white">Debug Smarter,</span>
              <br />
              <span className="gradient-text">Ship Faster.</span>
            </h1>

            <p className="hero-subtitle text-lg sm:text-xl text-[#8892b0] max-w-xl mb-10 leading-relaxed">
              Paste your error message or stack trace and get a structured diagnosis with root cause analysis, step-by-step fix instructions, and ready-to-use code suggestions — all without an API key.
            </p>

            <div className="hero-cta flex flex-col sm:flex-row items-start gap-4">
              <Link
                href="/analyze"
                className="btn-gradient inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold rounded-lg shadow-lg shadow-indigo-500/25"
              >
                <span>Analyze an Error</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/history"
                className="inline-flex items-center gap-2 border border-[#1e2340] text-[#8892b0] px-7 py-3.5 text-sm font-semibold rounded-lg hover:text-white hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all"
              >
                View History
              </Link>
            </div>

            <div className="hero-tags mt-12 flex items-center gap-3 text-xs">
              {[
                { name: 'React', color: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/5' },
                { name: 'Next.js', color: 'border-purple-500/30 text-purple-400 bg-purple-500/5' },
                { name: 'Node.js', color: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' },
                { name: 'TypeScript', color: 'border-blue-500/30 text-blue-400 bg-blue-500/5' },
              ].map((fw) => (
                <span
                  key={fw.name}
                  className={`px-3 py-1.5 border rounded-md font-medium ${fw.color}`}
                >
                  {fw.name}
                </span>
              ))}
            </div>
          </div>

          {/* Stats bar */}
          <div className="mt-20 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="stat-item text-center sm:text-left">
                <div className="text-2xl sm:text-3xl font-extrabold gradient-text mb-1">
                  {stat.value}
                </div>
                <div className="text-xs text-[#8892b0] font-medium uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Divider ──────────────────────────────────── */}
      <div className="divider" />

      {/* ── Features ──────────────────────────────── */}
      <section ref={featuresRef} className="relative">
        <div className="mx-auto max-w-5xl px-6 py-24 sm:py-32">
          <div className="features-heading mb-16 text-center">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-400 mb-3">
              Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-4">
              Everything You Need to
              <br />
              <span className="gradient-text">Squash Bugs Fast</span>
            </h2>
            <p className="text-[#8892b0] text-lg max-w-2xl mx-auto">
              A focused, privacy-first debugging assistant that works out of the box. No setup, no cloud, no subscriptions — just answers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.num}
                  className="feature-item feature-card-glow p-6 sm:p-8 border border-[#1e2340] rounded-xl bg-[#0b0d14]/60 transition-all duration-300"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${feature.color}15`, border: `1px solid ${feature.color}30` }}
                  >
                    <Icon className="h-5 w-5" style={{ color: feature.color }} />
                  </div>
                  <span className="text-[10px] font-bold tracking-widest mb-3 block" style={{ color: feature.color }}>
                    {feature.num}
                  </span>
                  <h3 className="text-base font-bold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-[#8892b0] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Divider ──────────────────────────────────── */}
      <div className="divider" />

      {/* ── How It Works ──────────────────────────── */}
      <section ref={stepsRef} className="relative">
        <div className="mx-auto max-w-5xl px-6 py-24 sm:py-32">
          <div className="steps-heading mb-16 text-center">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-purple-400 mb-3">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-4">
              From Error to Fix,
              <br />
              <span className="gradient-text-warm">In Three Simple Steps</span>
            </h2>
            <p className="text-[#8892b0] text-lg max-w-2xl mx-auto">
              Debugging shouldn&rsquo;t take hours. ErrorLens distills the process into three fast, intuitive steps.
            </p>
          </div>

          <div className="space-y-5">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className={`step-card flex items-start gap-6 p-6 sm:p-8 border border-[#1e2340] rounded-xl bg-gradient-to-r ${step.gradient} backdrop-blur-sm hover:border-indigo-500/30 transition-all duration-300 group`}
                >
                  <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center group-hover:bg-indigo-500/20 group-hover:border-indigo-500/40 transition-all">
                    <Icon className="h-6 w-6 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-indigo-400 tracking-widest block mb-1.5">
                      STEP {step.num}
                    </span>
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-100 transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#8892b0] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                  {idx < steps.length - 1 && (
                    <div className="hidden lg:block absolute -bottom-3 left-1/2 w-px h-6 bg-gradient-to-b from-indigo-500/30 to-transparent" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Divider ──────────────────────────────────── */}
      <div className="divider" />

      {/* ── CTA ───────────────────────────────────── */}
      <section ref={ctaRef} className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 via-transparent to-transparent" />

        <div className="relative z-10 mx-auto max-w-5xl px-6 py-24 sm:py-32">
          <div className="bottom-cta text-center">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-xs font-medium text-emerald-300 mb-6">
              <Clock className="h-3.5 w-3.5" />
              Takes less than 2 seconds
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-5">
              Ready to Stop Guessing
              <br />
              <span className="gradient-text">and Start Fixing?</span>
            </h2>
            <p className="text-[#8892b0] mb-10 text-lg max-w-lg mx-auto">
              Paste your error, get a clear diagnosis with actionable steps and code suggestions. No sign-up, no API keys, no cost.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/analyze"
                className="btn-gradient inline-flex items-center gap-2 px-8 py-4 text-sm font-bold rounded-lg shadow-lg shadow-indigo-500/25"
              >
                <span>Try It Now — It&rsquo;s Free</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/history"
                className="inline-flex items-center gap-2 border border-[#1e2340] text-[#8892b0] px-8 py-4 text-sm font-semibold rounded-lg hover:text-white hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all"
              >
                Browse Past Analyses
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────── */}
      <div className="divider" />
      <footer className="py-10">
        <div className="mx-auto max-w-5xl px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-sm font-bold text-white">
              Error<span className="gradient-text">Lens</span>
            </span>
            <p className="text-xs text-[#8892b0]">
              Built for developers who debug with purpose. Open source & privacy-first.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
