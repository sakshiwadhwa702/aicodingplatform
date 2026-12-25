'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Rocket,
  ShieldCheck,
  Mail,
  Copy,
  Check,
  ExternalLink,
  Users,
  Award,
  Sparkles,
  FileText,
  Download,
  Send,
  Lock,
  Unlock,
  CheckCircle2,
  Building,
  Briefcase
} from 'lucide-react';

export default function StartupLaunchpadView() {
  const [slsScore] = useState(885); // Elite builder unlocked!
  const [activeTab, setActiveTab] = useState<'email' | 'yc' | 'india' | 'cofounder'>('email');

  // VC Cold Email Generator State
  const [investorName, setInvestorName] = useState('Sequoia India / Peak XV');
  const [oneLiner, setOneLiner] = useState('Real-time distributed AI caching engine reducing LLM inference latency by 4x');
  const [stage, setStage] = useState('Pre-Seed');
  const [attachVerifiedBadge, setAttachVerifiedBadge] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // YC Reviewer State
  const [ycQuestion, setYcQuestion] = useState('What are you making?');
  const [ycDraft, setYcDraft] = useState('We are building an ultra-fast in-memory cache layer for generative AI apps that cuts token costs in half using semantic hash matching.');
  const [ycCritique, setYcCritique] = useState<string | null>(null);
  const [isCritiquing, setIsCritiquing] = useState(false);

  // YC Questions list
  const ycQuestions = [
    'What are you making?',
    'How do you know people want this?',
    'What is your unfair technical advantage?'
  ];

  const handleGenerateCritique = () => {
    setIsCritiquing(true);
    setTimeout(() => {
      setIsCritiquing(false);
      setYcCritique(
        'YC Rubric Score: 92/100 (Strong & Direct)\n\n• Key Strength: Zero buzzwords; directly links semantic hash matching to token cost reduction.\n• Recommended Sharpening: Quantify early traction—e.g., "Tested on 12,000 queries in our benchmark lab, achieving 42ms p99 latency with 99.1% verified keystroke authenticity."'
      );
    }, 800);
  };

  const generatedEmailBody = `Subject: ${stage} Pitch: ${oneLiner.slice(0, 50)}... (Verified Saturn.ai Builder)

Hi ${investorName.split(' ')[0]} Team,

I'm Geeta, founder of Saturn Distributed Cache. We are building ${oneLiner.toLowerCase()}.

Rather than sending a slide deck, I am attaching our verifiable technical proof-of-work:
• Saturn Logic Score (SLS): ${slsScore} (Top 5% globally among verified engineers)
• Keystroke Authenticity: 98.4% Human Flow (verified non-AI code injection)
• Cryptographic AST Defense Badge: https://saturn.ai/verify/project/SAT-VER-8942X

In our verified architecture defense, our Redis + LRU eviction model sustained 100k simulated queries/sec with zero race-condition duplicates.

Are you open for a quick 10-minute technical sync next Tuesday?

Best regards,
Geeta Wadhwa
Founder & Full-Stack Architect
https://saturn.ai/verify/geeta-wadhwa`;

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(generatedEmailBody);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* SLS Gatekeeper Banner */}
      <div className="p-5 sm:p-6 rounded-3xl luminous-white-card flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#10B981] text-white flex items-center justify-center shadow-md shadow-[#10B981]/25">
            <Unlock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-[#10B981] bg-[#ECFDF5] px-2 py-0.5 rounded-full border border-[#A7F3D0] uppercase font-mono">
                SLS &ge; 800 Gatekeeper Unlocked
              </span>
              <span className="text-xs font-mono font-bold text-[#0F172A]">SLS: {slsScore}</span>
            </div>
            <h1 className="text-lg font-extrabold text-[#0F172A] mt-0.5">
              ELITE BUILDER LAUNCHPAD & FOUNDER HUB
            </h1>
            <p className="text-xs text-[#475569]">
              Direct investor cold-emailing, Y Combinator studio, Startup India SISFS grant roadmaps, and co-founder matching.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold bg-[#F8FAFC] border border-slate-200/80 px-3 py-1.5 rounded-xl text-[#6F52E6]">
            Top 5% Engineering Pool
          </span>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="flex items-center gap-2 bg-[#F8FAFC] p-1.5 rounded-2xl border border-slate-200/80 text-xs font-semibold w-fit shadow-xs">
        <button
          onClick={() => setActiveTab('email')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'email' ? 'luminous-white-pill text-[#0F172A]' : 'text-[#64748B]'
          }`}
        >
          VC & Angel Outreach
        </button>
        <button
          onClick={() => setActiveTab('yc')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'yc' ? 'luminous-white-pill text-[#0F172A]' : 'text-[#64748B]'
          }`}
        >
          Y Combinator Studio
        </button>
        <button
          onClick={() => setActiveTab('india')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'india' ? 'luminous-white-pill text-[#0F172A]' : 'text-[#64748B]'
          }`}
        >
          Startup India (SISFS ₹50L)
        </button>
        <button
          onClick={() => setActiveTab('cofounder')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'cofounder' ? 'luminous-white-pill text-[#0F172A]' : 'text-[#64748B]'
          }`}
        >
          Co-Founder Squad
        </button>
      </div>

      {/* TAB A: VC COLD EMAIL GENERATOR */}
      {activeTab === 'email' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 luminous-white-card rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#6F52E6]" />
              <span>Configure Pitch Parameters</span>
            </h3>

            <div>
              <label className="text-[10px] font-bold text-[#0F172A] uppercase block mb-1">Target Firm / Partner Name</label>
              <input
                type="text"
                value={investorName}
                onChange={(e) => setInvestorName(e.target.value)}
                className="w-full text-xs p-2 rounded-xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] text-[#0F172A]"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-[#0F172A] uppercase block mb-1">Startup One-Liner</label>
              <textarea
                value={oneLiner}
                onChange={(e) => setOneLiner(e.target.value)}
                rows={2}
                className="w-full text-xs p-2 rounded-xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] text-[#0F172A]"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-[#0F172A] uppercase block mb-1">Fundraising Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full text-xs p-2 rounded-xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] text-[#0F172A]"
              >
                <option value="Pre-Seed">Pre-Seed ($250k - $750k)</option>
                <option value="Angel">Angel Syndicate ($50k - $200k)</option>
                <option value="Government Grant">Non-Dilutive Grant (₹50 Lakhs)</option>
              </select>
            </div>

            <div className="p-3 rounded-xl bg-[#F5FBF7] border border-[#A7F3D0] text-xs space-y-1">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={attachVerifiedBadge}
                  onChange={(e) => setAttachVerifiedBadge(e.target.checked)}
                  className="rounded text-[#10B981]"
                />
                <span>Attach Verified Project Badge (SAT-VER-8942X)</span>
              </label>
              <p className="text-[10px] text-[#475569] pl-5">
                Embeds verifiable AST defense proof directly into the pitch for 3x higher response rates.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 luminous-white-card rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-[rgba(241,245,249,0.85)] mb-3">
                <span className="text-xs font-bold text-[#0F172A]">Generated Zero-Fluff Proof Pitch</span>
                <span className="text-[10px] text-[#10B981] font-mono font-bold">100% Signal • No Resume Padding</span>
              </div>
              <pre className="text-xs font-mono text-[#334155] whitespace-pre-wrap leading-relaxed p-3 rounded-xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)]">
                {generatedEmailBody}
              </pre>
            </div>

            <div className="flex items-center gap-3 pt-4">
              <button
                onClick={handleCopyEmail}
                className="flex-1 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
              >
                {copiedEmail ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedEmail ? 'Copied to Clipboard!' : 'Copy Cold Email'}</span>
              </button>
              <a
                href={`mailto:?subject=${encodeURIComponent(oneLiner)}&body=${encodeURIComponent(generatedEmailBody)}`}
                className="py-2 px-4 rounded-xl bg-[rgba(255,255,255,0.7)] hover:bg-[rgba(241,245,249,0.85)] border border-[rgba(226,232,240,0.85)] text-xs font-bold text-[#0F172A] flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#6F52E6]" />
                <span>Open in Mail Client</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* TAB B: Y COMBINATOR APPLICATION STUDIO */}
      {activeTab === 'yc' && (
        <div className="bg-white rounded-2xl border border-[rgba(226,232,240,0.85)] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[rgba(241,245,249,0.85)]">
            <div>
              <h3 className="text-xs font-bold text-[#0F172A]">YC Application Studio & AI Critique</h3>
              <p className="text-[10px] text-[#64748B]">Grounded in your verified code metrics and architecture</p>
            </div>
            <span className="text-[10px] font-bold text-[#D97706] bg-[#FEF3C7] px-2 py-0.5 rounded-full border border-[#FDE68A]">
              YC S26 / W27 Batch
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {ycQuestions.map((q) => (
              <button
                key={q}
                onClick={() => setYcQuestion(q)}
                className={`p-2.5 rounded-xl text-left text-xs font-semibold border transition-all ${
                  ycQuestion === q
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-[rgba(255,255,255,0.7)] text-[#475569] border-[rgba(226,232,240,0.85)] hover:bg-[rgba(241,245,249,0.85)]'
                }`}
              >
                {q}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-[#0F172A] block">Your Draft Answer (Aim for &lt; 50 Words)</label>
            <textarea
              value={ycDraft}
              onChange={(e) => setYcDraft(e.target.value)}
              rows={3}
              className="w-full text-xs p-3 rounded-xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] text-[#0F172A] font-sans"
            />
          </div>

          <button
            onClick={handleGenerateCritique}
            disabled={isCritiquing}
            className="py-2 px-4 rounded-xl bg-[#6F52E6] hover:bg-[#5E42D4] text-white text-xs font-bold transition-all flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isCritiquing ? 'Evaluating against YC Rubric...' : 'Review with Dot.ai Pitch Critic'}</span>
          </button>

          {ycCritique && (
            <div className="p-4 rounded-2xl bg-[#F2EFFE] border border-[#DDD5FA] text-xs font-sans text-[#35227A] whitespace-pre-wrap leading-relaxed">
              {ycCritique}
            </div>
          )}
        </div>
      )}

      {/* TAB C: STARTUP INDIA SISFS GRANT */}
      {activeTab === 'india' && (
        <div className="bg-white rounded-2xl border border-[rgba(226,232,240,0.85)] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[rgba(241,245,249,0.85)]">
            <div>
              <h3 className="text-xs font-bold text-[#0F172A]">Startup India Seed Fund Scheme (SISFS ₹50 Lakhs) Roadmap</h3>
              <p className="text-[10px] text-[#64748B]">Official DPIIT compliance & technical architecture dossier</p>
            </div>
            <span className="text-[10px] font-bold text-[#10B981] bg-[#ECFDF5] px-2 py-0.5 rounded-full border border-[#A7F3D0]">
              Govt. Grants
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {[
              { title: '1. DPIIT Startup Recognition', status: 'Eligible', desc: 'Private Limited or LLP incorporation certificate with innovation statement.' },
              { title: '2. SISFS Incubator Seed Grant (₹20 Lakhs Prototype / ₹50 Lakhs Scale)', status: 'Ready to File', desc: 'Supported incubators: IIT Madras, IIM Bangalore, T-Hub.' },
              { title: '3. Provisional Software Patent Checklist', status: 'Template Available', desc: 'Method & system claims for sliding window semantic hash cache.' },
              { title: '4. Verified Architecture Brief (Saturn Dossier)', status: 'Verified', desc: 'Auto-compiled PDF containing your verified AST defense and code benchmarks.' }
            ].map((step, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#0F172A]">{step.title}</div>
                  <div className="text-[11px] text-[#475569] mt-0.5">{step.desc}</div>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-[rgba(226,232,240,0.85)] text-[#10B981]">
                  {step.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB D: CO-FOUNDER MATCHING */}
      {activeTab === 'cofounder' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'Arjun Mehta', role: 'Full-Stack & Frontend Lead', sls: 890, skills: 'React, Three.js, Next.js', complementary: '94% Match (Pairs with your Redis/Backend)' },
            { name: 'Priya Sharma', role: 'ML Ops & PyTorch Engineer', sls: 865, skills: 'vLLM, TensorRT, FastAPI', complementary: '91% Match (Pairs with your System Design)' },
            { name: 'Kabir Verma', role: 'Systems & Distributed Infra', sls: 910, skills: 'Rust, Raft Consensus, gRPC', complementary: '89% Match (High-Scale Core Architecture)' }
          ].map((mate, idx) => (
            <div key={idx} className="bg-white border border-[rgba(226,232,240,0.85)] rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#0F172A]">{mate.name}</span>
                  <span className="text-[10px] font-mono font-bold text-[#6F52E6] bg-[#F2EFFE] px-2 py-0.5 rounded">
                    SLS {mate.sls}
                  </span>
                </div>
                <div className="text-[11px] text-[#475569] font-medium">{mate.role}</div>
                <div className="text-[10px] text-[#64748B] font-mono mt-1">Stack: {mate.skills}</div>
                <div className="p-2 mt-2 rounded-lg bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] text-[10px] text-[#15803D] font-semibold">
                  {mate.complementary}
                </div>
              </div>

              <button className="w-full py-1.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold">
                Request Technical Sync
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

