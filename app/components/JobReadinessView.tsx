'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Send,
  Building,
  MapPin,
  DollarSign,
  Sparkles,
  Info,
  Check,
  Search,
  Filter,
  Lock,
  Share2,
  FileCode2,
  Clock
} from 'lucide-react';

export default function JobReadinessView() {
  const [roleFilter, setRoleFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [appliedJobs, setAppliedJobs] = useState<number[]>([]);
  const [showPublicModal, setShowPublicModal] = useState(false);
  const [publicModalTab, setPublicModalTab] = useState<'projects' | 'audit' | 'contact'>('projects');

  // Job postings dataset
  const jobListings = [
    {
      id: 1,
      company: 'Razorpay',
      role: 'Full-Stack Systems Engineer (Cache & Payments)',
      location: 'Bangalore, India (Hybrid)',
      salary: '₹28L - ₹38L + ESOPs',
      type: 'Full-Stack',
      matchPct: 94,
      matchReason: 'Your SLS Hash Mapping & LRU cache defense directly match their high-throughput settlement engine requirements.',
      logoBg: 'bg-[#0C2340] text-white',
      tags: ['Redis', 'TypeScript', 'PostgreSQL', 'Distributed Systems']
    },
    {
      id: 2,
      company: 'Sarvam.ai',
      role: 'AI/ML Infrastructure Engineer',
      location: 'Remote / Bangalore',
      salary: '₹32L - ₹45L',
      type: 'AI/ML Engineer',
      matchPct: 91,
      matchReason: 'Your 98.4% keystroke authenticity and Python NLP/Deep Learning milestone track place you in the top 6% of applicants.',
      logoBg: 'bg-[#6F52E6] text-white',
      tags: ['PyTorch', 'vLLM', 'FastAPI', 'Inference Optimization']
    },
    {
      id: 3,
      company: 'Postman',
      role: 'Backend API Architect',
      location: 'Bangalore / SF (Remote)',
      salary: '₹35L - ₹50L',
      type: 'Backend',
      matchPct: 88,
      matchReason: 'Your rate limiting & JWT session rotation AST defense proves line-level mastery for API gateway services.',
      logoBg: 'bg-[#FF6C37] text-white',
      tags: ['Go / Node.js', 'Distributed Caching', 'Microservices', 'Redis']
    }
  ];

  const handleApply = (id: number) => {
    setAppliedJobs((prev) => [...prev, id]);
  };

  const filteredJobs = jobListings.filter((job) => {
    if (roleFilter !== 'All' && job.type !== roleFilter) return false;
    if (locationFilter !== 'All' && !job.location.includes(locationFilter)) return false;
    return true;
  });

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* 1. Job Readiness Score Dashboard Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Readiness Circular Ring & Formula */}
        <div className="lg:col-span-8 luminous-white-card rounded-3xl p-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            {/* Circular Gauge */}
            <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-[rgba(241,245,249,0.85)]"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[#10B981]"
                  strokeDasharray="87, 100"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-lg font-black text-[#0F172A] font-mono leading-none">87%</span>
                <span className="text-[8px] font-bold text-[#10B981] block">HIGH</span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold text-[#0F172A]">Job Readiness: 87% (Direct Recruiter Routing)</h2>
                <span className="text-[10px] font-bold text-[#15803D] bg-[#ECFDF5] px-2 py-0.5 rounded-full border border-[#A7F3D0]">
                  Top 5% Engineering Pool
                </span>
              </div>
              <p className="text-xs text-[#475569] mt-0.5">
                Qualified for 1-click verified applications bypassing resume screening algorithms.
              </p>

              {/* Transparent Score Formula Breakdown */}
              <div className="flex items-center gap-3 mt-2 text-[10px] font-mono text-[#64748B] flex-wrap">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#6F52E6]" />
                  40% SLS (885/1000)
                </span>
                <span>+</span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                  30% Verified Project Badges (91%)
                </span>
                <span>+</span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#0284C7]" />
                  30% Keystroke Authenticity (98.4%)
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowPublicModal(true)}
            className="py-2 px-3.5 rounded-xl bg-[rgba(255,255,255,0.7)] hover:bg-[rgba(241,245,249,0.85)] text-[#0F172A] border border-[rgba(226,232,240,0.85)] text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5 text-[#6F52E6]" />
            <span>Preview Public Recruiter Profile</span>
          </button>
        </div>

        {/* Verification Status Card */}
        <div className="lg:col-span-4 luminous-white-card rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              Saturn Direct Gateway
            </span>
            <span className="text-[10px] font-mono font-bold text-[#10B981] bg-[#ECFDF5] px-2 py-0.5 rounded-full">
              Verified
            </span>
          </div>

          <p className="text-[11px] text-[#475569] leading-relaxed my-2">
            Employers on Saturn receive cryptographic proof of your AST defense, live typing cadence, and code ownership.
          </p>

          <div className="text-[10px] font-mono text-[#64748B] bg-[rgba(255,255,255,0.7)] p-2 rounded-xl border border-[rgba(226,232,240,0.85)] flex items-center justify-between">
            <span>Audit Hash: SAT-VER-8942X</span>
            <span className="text-[#10B981] font-bold">✓ Non-AI Plagiarized</span>
          </div>
        </div>
      </div>

      {/* 2. Filter & Job Feed */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#0F172A]">Filter Roles:</span>
          {['All', 'Full-Stack', 'AI/ML Engineer', 'Backend'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                roleFilter === r ? 'bg-[#0F172A] text-white' : 'bg-white border border-[rgba(226,232,240,0.85)] text-[#475569]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#64748B]">Location:</span>
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="bg-white border border-[rgba(226,232,240,0.85)] rounded-xl px-2.5 py-1 text-xs text-[#0F172A]"
          >
            <option value="All">All Locations</option>
            <option value="Bangalore">Bangalore</option>
            <option value="Remote">Remote</option>
          </select>
        </div>
      </div>

      {/* Job Card Grid */}
      <div className="space-y-3">
        {filteredJobs.map((job) => {
          const isApplied = appliedJobs.includes(job.id);
          return (
            <div
              key={job.id}
              className="luminous-white-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs ${job.logoBg}`}>
                    {job.company[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[#0F172A]">{job.role}</h3>
                      <span className="text-[10px] font-bold text-[#10B981] bg-[#ECFDF5] px-2 py-0.5 rounded-full border border-[#A7F3D0]">
                        {job.matchPct}% Saturn Match
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#64748B] mt-0.5 font-medium">
                      <span>{job.company}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-[#64748B]" />{job.location}</span>
                      <span>•</span>
                      <span className="font-mono text-[#0F172A] font-semibold">{job.salary}</span>
                    </div>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] text-[11px] text-[#334155] flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#6F52E6] flex-shrink-0" />
                  <span>{job.matchReason}</span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {job.tags.map((t) => (
                    <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[rgba(241,245,249,0.85)] text-[#475569] border border-[rgba(226,232,240,0.85)]">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex-shrink-0">
                <button
                  onClick={() => handleApply(job.id)}
                  disabled={isApplied}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm ${
                    isApplied
                      ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0]'
                      : 'bg-[#0F172A] hover:bg-[#1E293B] text-white'
                  }`}
                >
                  {isApplied ? <Check className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
                  <span>{isApplied ? 'Application Transmitted' : '⚡ Direct Apply with Saturn Verified Profile'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Public Recruiter Verification Modal (/verify/[username]) */}
      <AnimatePresence>
        {showPublicModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-3xl bg-white rounded-3xl border border-[rgba(226,232,240,0.85)] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Header */}
              <div className="px-6 py-4 bg-[rgba(255,255,255,0.7)] border-b border-[rgba(226,232,240,0.85)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#6F52E6] to-[#EADCCF] text-white flex items-center justify-center font-bold text-xs ring-2 ring-white">
                    GW
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[#0F172A]">Geeta Wadhwa</h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] font-bold">
                        VERIFIED CANDIDATE
                      </span>
                    </div>
                    <p className="text-[10px] text-[#64748B] font-mono">
                      saturn.ai/verify/geeta-wadhwa • BBA (CMA) + AI Engineering
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPublicModal(false)}
                  className="p-1 rounded-full text-[#64748B] hover:bg-[rgba(241,245,249,0.85)]"
                >
                  ✕
                </button>
              </div>

              {/* Verified Metrics Banner */}
              <div className="p-6 bg-white space-y-4 overflow-y-auto">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-2xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)]">
                    <div className="text-xl font-mono font-black text-[#0F172A]">885 PTS</div>
                    <div className="text-[10px] text-[#10B981] font-bold uppercase mt-0.5">SLS Score (Top 8%)</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)]">
                    <div className="text-xl font-mono font-black text-[#0F172A]">98.4%</div>
                    <div className="text-[10px] text-[#6F52E6] font-bold uppercase mt-0.5">Keystroke Authenticity</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)]">
                    <div className="text-xl font-mono font-black text-[#0F172A]">1 Cryptographic</div>
                    <div className="text-[10px] text-[#D97706] font-bold uppercase mt-0.5">Verified Badges</div>
                  </div>
                </div>

                {/* Proof Tabs */}
                <div className="flex items-center gap-2 border-b border-[rgba(226,232,240,0.85)] text-xs font-semibold">
                  <button
                    onClick={() => setPublicModalTab('projects')}
                    className={`py-2 px-3 border-b-2 transition-all ${
                      publicModalTab === 'projects' ? 'border-[#6F52E6] text-[#6F52E6]' : 'border-transparent text-[#64748B]'
                    }`}
                  >
                    Verified Projects & AST Defense
                  </button>
                  <button
                    onClick={() => setPublicModalTab('audit')}
                    className={`py-2 px-3 border-b-2 transition-all ${
                      publicModalTab === 'audit' ? 'border-[#6F52E6] text-[#6F52E6]' : 'border-transparent text-[#64748B]'
                    }`}
                  >
                    Behavioral & Proctoring Audit Trail
                  </button>
                  <button
                    onClick={() => setPublicModalTab('contact')}
                    className={`py-2 px-3 border-b-2 transition-all ${
                      publicModalTab === 'contact' ? 'border-[#6F52E6] text-[#6F52E6]' : 'border-transparent text-[#64748B]'
                    }`}
                  >
                    Direct Recruiter Contact
                  </button>
                </div>

                {publicModalTab === 'projects' && (
                  <div className="p-4 rounded-2xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold text-[#0F172A]">
                      <span>Project: Distributed Cache Engine (Redis + LRU)</span>
                      <span className="font-mono text-[10px] text-[#10B981]">SHA-256: SAT-VER-8942X</span>
                    </div>
                    <p className="text-[#475569] text-[11px]">
                      Verified via 3-question adaptive AI cross-examination on race condition mitigation and memory management under 100k QPS.
                    </p>
                    <div className="text-[10px] font-mono text-[#64748B] pt-1">
                      Lines Audited: src/services/auth.ts (38-54), src/engine/cache_eviction.ts (92-114)
                    </div>
                  </div>
                )}

                {publicModalTab === 'audit' && (
                  <div className="p-4 rounded-2xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] space-y-2 text-xs font-mono text-[#475569]">
                    <div className="flex justify-between">
                      <span>Average Typing Cadence:</span>
                      <strong className="text-[#0F172A]">135ms flight time (Organic Human Flow)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Proctor Integrity Violations:</span>
                      <strong className="text-[#10B981]">0 Suspicious Injections</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Focus Retention (Gaze & Tab):</span>
                      <strong className="text-[#0F172A]">99.2% in-bounds editor time</strong>
                    </div>
                  </div>
                )}

                {publicModalTab === 'contact' && (
                  <div className="p-4 rounded-2xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] space-y-3 text-xs">
                    <p className="text-[#475569]">
                      Connect directly with Geeta Wadhwa for engineering roles or technical syncs:
                    </p>
                    <input
                      type="email"
                      placeholder="Your work email (e.g. recruiter@company.com)"
                      className="w-full text-xs p-2 rounded-xl bg-white border border-[rgba(226,232,240,0.85)] text-[#0F172A]"
                    />
                    <textarea
                      placeholder="Brief role description or interview request details..."
                      rows={2}
                      className="w-full text-xs p-2 rounded-xl bg-white border border-[rgba(226,232,240,0.85)] text-[#0F172A]"
                    />
                    <button className="py-2 px-4 rounded-xl bg-[#0F172A] text-white font-bold text-xs">
                      Send Direct Recruiter Message
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

