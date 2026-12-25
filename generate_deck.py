import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

def create_full_presentation():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    BG_DARK = RGBColor(11, 15, 25)         # Deep Navy #0B0F19
    CARD_BG = RGBColor(19, 26, 42)         # Card Navy #131A2A
    CARD_BORDER = RGBColor(37, 49, 77)     # Slate Border #25314D
    ACCENT_BLUE = RGBColor(59, 130, 246)   # #3B82F6
    ACCENT_PURPLE = RGBColor(168, 85, 247) # #A855F7
    ACCENT_RED = RGBColor(239, 68, 68)     # #EF4444 (Red Proctor)
    ACCENT_GREEN = RGBColor(16, 185, 129)  # #10B981 (Success / Verification)
    ACCENT_AMBER = RGBColor(245, 158, 11)  # #F59E0B (Warning)
    TEXT_LIGHT = RGBColor(248, 250, 252)   # #F8FAFC
    TEXT_MUTED = RGBColor(148, 163, 184)   # #94A3B8

    blank_layout = prs.slide_layouts[6]

    def set_slide_background(slide, color):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
        bg.fill.solid()
        bg.fill.fore_color.rgb = color
        bg.line.fill.background()
        return bg

    def add_header(slide, tag_text, title_text, tag_color=ACCENT_BLUE):
        tag_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.7), Inches(0.35))
        tf_tag = tag_box.text_frame
        tf_tag.word_wrap = True
        p_tag = tf_tag.paragraphs[0]
        p_tag.text = tag_text.upper()
        p_tag.font.size = Pt(11)
        p_tag.font.bold = True
        p_tag.font.color.rgb = tag_color
        p_tag.font.name = "Arial"

        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.75), Inches(11.7), Inches(0.75))
        tf_title = title_box.text_frame
        tf_title.word_wrap = True
        p_title = tf_title.paragraphs[0]
        p_title.text = title_text
        p_title.font.size = Pt(26)
        p_title.font.bold = True
        p_title.font.color.rgb = TEXT_LIGHT
        p_title.font.name = "Arial"

    def add_card(slide, left, top, width, height, title, items, badge_text=None, accent_color=ACCENT_BLUE):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = CARD_BG
        card.line.color.rgb = CARD_BORDER
        card.line.width = Pt(1.5)

        pad_x = Inches(0.25)
        pad_y = Inches(0.2)
        tb = slide.shapes.add_textbox(left + pad_x, top + pad_y, width - (pad_x * 2), height - (pad_y * 2))
        tf = tb.text_frame
        tf.word_wrap = True

        p_header = tf.paragraphs[0]
        if badge_text:
            p_header.text = f"[{badge_text}] {title}"
        else:
            p_header.text = title
        p_header.font.size = Pt(16)
        p_header.font.bold = True
        p_header.font.color.rgb = accent_color
        p_header.font.name = "Arial"
        p_header.space_after = Pt(8)

        for item in items:
            p = tf.add_paragraph()
            p.text = f"•  {item}"
            p.font.size = Pt(12)
            p.font.color.rgb = TEXT_LIGHT
            p.font.name = "Arial"
            p.space_after = Pt(6)

    # =========================================================================
    # SLIDE 1: TITLE SLIDE
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_slide_background(s1, BG_DARK)
    glow = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.5), Inches(1.1), Inches(10.33), Inches(5.3))
    glow.fill.solid()
    glow.fill.fore_color.rgb = RGBColor(16, 22, 38)
    glow.line.color.rgb = ACCENT_BLUE
    glow.line.width = Pt(2)

    tb = s1.shapes.add_textbox(Inches(2.0), Inches(1.6), Inches(9.33), Inches(4.3))
    tf = tb.text_frame
    tf.word_wrap = True
    p0 = tf.paragraphs[0]
    p0.text = "SATURN.AI  |  AI CAREER ENGINEERING PLATFORM"
    p0.alignment = PP_ALIGN.CENTER
    p0.font.size = Pt(14)
    p0.font.bold = True
    p0.font.color.rgb = ACCENT_BLUE
    p0.space_after = Pt(12)

    p1 = tf.add_paragraph()
    p1.text = "Complete Platform Architecture & Technical Defense"
    p1.alignment = PP_ALIGN.CENTER
    p1.font.size = Pt(34)
    p1.font.bold = True
    p1.font.color.rgb = TEXT_LIGHT
    p1.space_after = Pt(10)

    p2 = tf.add_paragraph()
    p2.text = "Developer Studio  •  Live Tech Radar  •  Startup Launchpad  •  Biometric Proctored Defense"
    p2.alignment = PP_ALIGN.CENTER
    p2.font.size = Pt(15)
    p2.font.color.rgb = TEXT_MUTED
    p2.space_after = Pt(24)

    p3 = tf.add_paragraph()
    p3.text = "Presenter: Geeta Wadhwa   |   Tech Stack: Next.js 14 • MediaPipe • Monaco • FastAPI • Cryptography"
    p3.alignment = PP_ALIGN.CENTER
    p3.font.size = Pt(13)
    p3.font.bold = True
    p3.font.color.rgb = ACCENT_GREEN

    # =========================================================================
    # SLIDE 2: THE PROBLEM (WHY SATURN.AI EXISTS)
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_slide_background(s2, BG_DARK)
    add_header(s2, "The Industry Dilemma", "The Problem: The Fragmented & Untrusted Tech Ecosystem", ACCENT_RED)
    add_card(s2, Inches(0.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "Fragmented Tools",
             ["Engineers juggle LeetCode, GitHub, and Medium with zero unifying thread.",
              "Algorithmic puzzles do not translate to production systems engineering.",
              "No single metric measures a developer's real engineering velocity."],
             "DISCONNECTED", ACCENT_AMBER)
    add_card(s2, Inches(4.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "Resume Inflation",
             ["With generative AI, candidates clone repositories and claim full authorship.",
              "Interviewees use ChatGPT on secondary monitors during live screens.",
              "Hiring managers spend 20+ hours per candidate trying to verify authenticity."],
             "TRUST CRISIS", ACCENT_RED)
    add_card(s2, Inches(8.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "The Saturn.ai Solution",
             ["All-in-one ecosystem: Daily Practice, Breaking Radar, and Venture Launchpad.",
              "Proctored Defense with browser-native MediaPipe red eye tracking.",
              "Cryptographic SHA-256 badges proving genuine code ownership to recruiters."],
             "THE CURE", ACCENT_GREEN)

    # =========================================================================
    # SLIDE 3: PLATFORM ECOSYSTEM MAP (6 PILLARS)
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_slide_background(s3, BG_DARK)
    add_header(s3, "Core Architecture", "The Saturn.ai Ecosystem: 6 Interconnected Pillars", ACCENT_BLUE)
    pillars = [
        ("Pillar 1", "Developer Studio", ["Monaco Code Editor", "DSA Practice Mode", "Full-Stack Repo Mode", "Interactive Terminal"], ACCENT_BLUE),
        ("Pillar 2", "Live Tech Radar", ["Breaking Tech Stream", "OpenAI / Redis / Next.js", "5-Min Micro-Challenges", "Market Relevance Index"], ACCENT_PURPLE),
        ("Pillar 3", "Jobs & Readiness", ["Skill Alignment Index", "Market Gap Analysis", "Blind Spot Detection", "Verified Candidate Match"], ACCENT_GREEN),
        ("Pillar 4", "Startup Launchpad", ["YC-Style Blueprints", "Full-Stack Templates", "Pitch Deck Criteria", "48-Hour MVP Scaffolder"], ACCENT_AMBER),
        ("Pillar 5", "Platform Analytics", ["Saturn Level Score (885)", "Productivity Score (68%)", "12-Day Streak Engine", "Cosmic UI & 3D Earth"], ACCENT_BLUE),
        ("Pillar 6", "Biometric Defense", ["Real Camera Eye Proctor", "MediaPipe Iris Reticles", "2-Strike Disqualification", "SHA-256 Verified Badge"], ACCENT_RED),
    ]
    for i, (tag, title, items, color) in enumerate(pillars):
        row = i // 3
        col = i % 3
        add_card(s3, Inches(0.8 + col * 3.95), Inches(1.8 + row * 2.65), Inches(3.75), Inches(2.45), title, items, tag, color)

    # =========================================================================
    # SLIDE 4: CODING STUDIO & WORKSPACE
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_slide_background(s4, BG_DARK)
    add_header(s4, "Pillar 1: Developer Studio", "Interactive Workspace & AI Career Engineering Studio", ACCENT_BLUE)
    add_card(s4, Inches(0.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "DSA Practice Mode",
             ["Curated collection of fundamental data structures & algorithms.",
              "Automated test case runner checking time & space complexity.",
              "Instant compiler feedback, syntax diagnostics, and test results."],
             "ALGORITHMS", ACCENT_BLUE)
    add_card(s4, Inches(4.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "Full-Stack Repo Mode",
             ["Multi-file repository explorer with full directory tree navigation.",
              "Integrated Linux-style interactive bash terminal for live execution.",
              "Production models, migration scripts, and REST route debugging."],
             "SYSTEMS", ACCENT_PURPLE)
    add_card(s4, Inches(8.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "AI Career Copilot",
             ["Context-aware AI copilot operating inside the side console.",
              "Gives architectural hints without leaking direct code answers.",
              "Speech-to-text dictation allows voice-driven technical brainstorming."],
             "AI MENTOR", ACCENT_GREEN)

    # =========================================================================
    # SLIDE 5: LIVE TECH RADAR & MICRO-CHALLENGES
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    set_slide_background(s5, BG_DARK)
    add_header(s5, "Pillar 2: Industry Radar", "Live Tech Radar & 5-Minute Micro-Challenges", ACCENT_PURPLE)
    add_card(s5, Inches(0.8), Inches(1.8), Inches(5.6), Inches(5.2),
             "Real-Time Curated Intelligence Stream",
             ["AI/ML & Agents: OpenAI Strict Structured Outputs, Gemini Live API.",
              "System Design & Infra: Redis 8.0 Sliding Window Bloom Filters.",
              "Framework Releases: Next.js 15 React 19 Server Actions scopes.",
              "GitHub Trending: High-velocity open source repositories and tools.",
              "Keeps candidates ahead of bleeding-edge enterprise standards."],
             "4 SHIFTS", ACCENT_PURPLE)
    add_card(s5, Inches(6.8), Inches(1.8), Inches(5.6), Inches(5.2),
             "Hands-On 5-Minute Micro-Challenges",
             ["Converts any breaking tech news into a 5-minute hands-on challenge.",
              "One click loads pre-configured boilerplate directly into Monaco editor.",
              "Enforces rapid problem-solving under a real-time countdown timer.",
              "Calculates candidate Market Relevance Match (92% Alignment).",
              "Bridges the gap between reading tech news and building muscle memory."],
             "PRACTICE LOOP", ACCENT_AMBER)

    # =========================================================================
    # SLIDE 6: JOBS & READINESS ENGINE
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_slide_background(s6, BG_DARK)
    add_header(s6, "Pillar 3: Career Mobility", "Jobs & Readiness Engine: Benchmarking against Tier-1 Bars", ACCENT_GREEN)
    add_card(s6, Inches(0.8), Inches(1.8), Inches(5.6), Inches(5.2),
             "Automated Market Alignment Index",
             ["Maps candidate code fluency to real openings at Stripe, Meta, and OpenAI.",
              "Evaluates competence across Systems, Concurrency, DB, and Security.",
              "Displays clear match ratings: 92% High Relevance alignment.",
              "Eliminates subjective resume reviews with objective engineering data."],
             "BENCHMARKING", ACCENT_GREEN)
    add_card(s6, Inches(6.8), Inches(1.8), Inches(5.6), Inches(5.2),
             "Architectural Blind Spot Detection",
             ["Pinpoints specific engineering gaps (e.g. Redis locks or keyset pagination).",
              "Auto-generates custom learning paths and coding drills to patch weaknesses.",
              "Prepares developers for rigorous Staff and Principal Architect interviews.",
              "Directly connects qualified candidates to hiring managers with proof."],
             "GAP ANALYSIS", ACCENT_BLUE)

    # =========================================================================
    # SLIDE 7: STARTUP LAUNCHPAD
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    set_slide_background(s7, BG_DARK)
    add_header(s7, "Pillar 4: Venture Incubation", "Startup Launchpad: Turning Engineers into Founders", ACCENT_AMBER)
    add_card(s7, Inches(0.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "YC-Style Blueprints",
             ["Curated library of high-impact startup ideas with complete technical designs.",
              "Production architectures using FastAPI, Next.js, PostgreSQL, and Redis.",
              "Includes database entity relationship schemas and API endpoints."],
             "ARCHITECTURE", ACCENT_BLUE)
    add_card(s7, Inches(4.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "Investor Pitch Criteria",
             ["Guides engineers through technical TAM, unit economics, and security.",
              "Generates executive engineering summaries ready for venture diligence.",
              "Prepares founders for technical accelerator interviews."],
             "COMMERCIAL", ACCENT_AMBER)
    add_card(s7, Inches(8.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "48-Hour MVP Scaffolding",
             ["One-click code export loads starter codebases directly into workspace.",
              "Eliminates boilerplate setup so founders build core features immediately.",
              "Fastest bridge from engineering idea to deployed live prototype."],
             "RAPID BUILD", ACCENT_GREEN)

    # =========================================================================
    # SLIDE 8: INTELLIGENCE ANALYTICS & HABIT MASTERY
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    set_slide_background(s8, BG_DARK)
    add_header(s8, "Pillar 5: Platform Analytics", "Intelligence Analytics & The Saturn Level Score (SLS)", ACCENT_BLUE)
    add_card(s8, Inches(0.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "Saturn Level Score (SLS)",
             ["Unified rating (SLS: 885) combining code quality, defense, and speed.",
              "Acts like a developer FICO score trusted by top technology firms.",
              "Reflects true capability beyond years of experience on a resume."],
             "RATING: 885", ACCENT_BLUE)
    add_card(s8, Inches(4.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "Consistency & Streaks",
             ["Active 12-Day Streak counter building lasting daily coding habits.",
              "Dynamic platform productivity rating (68%) sensitive to proctor integrity.",
              "Automatic penalty deduction (-2%) if proctoring rules are violated."],
             "PRODUCTIVITY", ACCENT_GREEN)
    add_card(s8, Inches(8.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "Cosmic Visual Theme",
             ["High-end cosmic design with rotating 3D Earth and Saturn particle field.",
              "Luminous white cards emitting soft light glow with alabaster stage chassis.",
              "Inspires engineers with an immersive space exploration aesthetic."],
             "COSMIC UI", ACCENT_PURPLE)

    # =========================================================================
    # SLIDE 9: PROCTORED AI DEFENSE & RED EYE PROCTOR
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    set_slide_background(s9, BG_DARK)
    add_header(s9, "Pillar 6: Biometric Defense", "Proctored AI Defense: Real-Time 'Red Eye' Computer Vision", ACCENT_RED)
    add_card(s9, Inches(0.8), Inches(1.8), Inches(5.6), Inches(5.2),
             "Iris Pupil Laser Reticle Engine",
             ["Browser-native MediaPipe FaceMesh tracks pupil irises (Landmarks 468 & 473).",
              "Canvas HUD overlays glowing red pupil laser cores (#EF4444) and pulsing target rings.",
              "Dynamic HUD displays real-time coordinates [L_PUPIL, R_PUPIL] and 3D head angles.",
              "Projects vertical trajectory laser beam down into the Monaco code viewer.",
              "Zero software downloads: runs 100% locally on-device inside WebAssembly."],
             "BIOMETRIC HUD", ACCENT_RED)
    add_card(s9, Inches(6.8), Inches(1.8), Inches(5.6), Inches(5.2),
             "Gaze Deflection Interceptor",
             ["Monitors head yaw (> 22°) and pitch (> 18°) in real time.",
              "If candidate looks away for > 3.5 seconds, reticle pulses sharp crimson (#FF0033).",
              "Status flips to GAZE DEFLECTED and pauses the 90-second question timer.",
              "Candidate cannot read off-screen notes or ChatGPT prompts on paused time.",
              "Logs exact infraction timestamps directly to candidate telemetry."],
             "GAZE LOCK", ACCENT_AMBER)

    # =========================================================================
    # SLIDE 10: 6 RESTRICTIONS & 2-STRIKE DISQUALIFICATION
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_slide_background(s10, BG_DARK)
    add_header(s10, "Security Protocol", "The 6 Multi-Layer Restrictions & 2-Strike Disqualification", ACCENT_RED)
    add_card(s10, Inches(0.8), Inches(1.8), Inches(5.6), Inches(5.2),
             "6 Comprehensive Restrictions",
             ["1. Multiple Faces: MediaPipe detects if a 2nd person enters webcam frame.",
              "2. Gaze Deflection: Intercepts looking away from screen for > 3.5 seconds.",
              "3. Voice Detection: Web Audio API analyser flags whispers or talking.",
              "4. Tab Switching: Page Visibility API intercepts switching browser tabs.",
              "5. Clipboard Guard: Blocks instant pasting of text (> 25 characters).",
              "6. Robotic Typing: Detects bot or script typing cadence (< 12ms/key)."],
             "6 RESTRICTIONS", ACCENT_PURPLE)
    add_card(s10, Inches(6.8), Inches(1.8), Inches(5.6), Inches(5.2),
             "The 2-Strike Automated Enforcement",
             ["STRIKE 1 WARNING: Amber popup halts test. Explains that the next violation terminates test, reduces productivity by 2%, and locks out for 24h. Candidate must acknowledge.",
              "STRIKE 2 TERMINATION: Session instantly ends. Full red sign: 'DEFENSE TERMINATED & DEFENSE LOCKED'. Candidate expelled from room.",
              "AUTOMATIC PENALTY: Platform productivity score penalized by -2.0%.",
              "24-HOUR LOCKOUT: Cooldown countdown clock (23h : 59m : 59s). Buttons turn red: 'Defense Locked'."],
             "2-STRIKE SYSTEM", ACCENT_RED)

    # =========================================================================
    # SLIDE 11: AST SYNTAX ANALYSIS & 4 DEFENSE GATES
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    set_slide_background(s11, BG_DARK)
    add_header(s11, "AST Code Anchors", "AST Code Anchoring & The 4 Architectural Gates (20 Qs)", ACCENT_BLUE)
    gates = [
        ("Gate 1 (Q1-Q5)", "Architecture & APIs", ["FastAPI route patterns", "Dependency Injection lifecycles", "Pydantic schema validation", "Service layer contracts"], ACCENT_BLUE),
        ("Gate 2 (Q6-Q10)", "Security & Auth", ["JWT access token revocation", "Bcrypt salt invariants & timing", "Role-Based Access Control", "CSRF & injection defense"], ACCENT_PURPLE),
        ("Gate 3 (Q11-Q15)", "DB & Keyset Scaling", ["SQLAlchemy session leak audit", "Alembic migration reversibility", "B-Tree composite index design", "Keyset pagination vs OFFSET"], ACCENT_AMBER),
        ("Gate 4 (Q16-Q20)", "Concurrency & Races", ["AsyncIO event loop blocking", "Distributed Redis Redlock", "Atomic transaction rollbacks", "Idempotency key invariants"], ACCENT_GREEN),
    ]
    for i, (gate_tag, title, items, color) in enumerate(gates):
        add_card(s11, Inches(0.8 + i * 2.95), Inches(1.8), Inches(2.8), Inches(5.2), title, items, gate_tag, color)

    # =========================================================================
    # SLIDE 12: CRYPTOGRAPHIC VERIFICATION & BADGE
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    set_slide_background(s12, BG_DARK)
    add_header(s12, "Proof of Skill", "Cryptographic Verification & The Principal Architect Badge", ACCENT_GREEN)
    add_card(s12, Inches(0.8), Inches(1.8), Inches(5.6), Inches(5.2),
             "LLM Systems Engineering Rubric",
             ["FastAPI backend evaluates all 20 answers using an LLM rubric for systems engineering.",
              "Checks keyword density across 26+ architectural concepts (context manager, idempotency, etc.).",
              "Telemetry deductions applied: -5% per gaze violation, -15% per multi-face event.",
              "Passing Threshold: Final weighted score >= 85% AND total infractions <= 2.",
              "Returns actionable architectural blind spots if candidate fails."],
             "SCORING ENGINE", ACCENT_BLUE)
    add_card(s12, Inches(6.8), Inches(1.8), Inches(5.6), Inches(5.2),
             "Verified Saturn Principal Architect Badge",
             ["Issues unique serial number: e.g. SAT-VER-PRO-9942.",
              "Generates SHA-256 digital signature mathematically binding session and repository.",
              "Displays 4-gate clearance metrics: Gate 1: 96%, Gate 2: 92%, Gate 3: 88%, Gate 4: 90%.",
              "Permanently pinned to candidate profile as verifiable career proof for recruiters.",
              "Eliminates ghostwritten code and guarantees authentic engineering mastery."],
             "SHA-256 PROOF", ACCENT_GREEN)

    # =========================================================================
    # SLIDE 13: LIVE DEMO WALKTHROUGH
    # =========================================================================
    s13 = prs.slides.add_slide(blank_layout)
    set_slide_background(s13, BG_DARK)
    add_header(s13, "Presentation Script", "Tomorrow's Complete Live Presentation Walkthrough", ACCENT_BLUE)
    demo_steps = [
        ("Step 1: Dashboard Tour", "Show Dashboard overview: SLS score 885, 12-day streak, productivity at 68%, and cosmic 3D Earth.", ACCENT_BLUE),
        ("Step 2: Radar & Launchpad", "Show Live Tech Radar news (OpenAI/Redis) & click Startup Launchpad to display YC-style blueprints.", ACCENT_PURPLE),
        ("Step 3: Studio & Terminal", "Show Monaco editor workspace, toggle DSA Practice vs Full-Stack Repo mode, and run terminal commands.", ACCENT_AMBER),
        ("Step 4: Proctored Defense", "Click 'Verify Project Defense →'. Point to live webcam with glowing Red Eye laser reticles tracking pupils.", ACCENT_RED),
        ("Step 5: Strikes & Badge", "Trigger Strike 1 (warning modal), then Strike 2 (red termination & -2% penalty), and show verified badge.", ACCENT_GREEN),
    ]
    for i, (title, desc, color) in enumerate(demo_steps):
        add_card(s13, Inches(0.8 + i * 2.36), Inches(1.8), Inches(2.25), Inches(5.2), title, [desc], f"STEP {i+1}", color)

    # =========================================================================
    # SLIDE 14: CONCLUSION & BUSINESS IMPACT
    # =========================================================================
    s14 = prs.slides.add_slide(blank_layout)
    set_slide_background(s14, BG_DARK)
    add_header(s14, "Conclusion & Impact", "The Future of Autonomous Career Engineering", ACCENT_GREEN)
    add_card(s14, Inches(0.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "For Software Engineers",
             ["Unified hub for daily practice, breaking tech trends, and venture incubation.",
              "Meritocratic proof of skill that cuts through resume noise and recruiter bias.",
              "Deep, verified confidence backed by real architectural code defense."],
             "DEVELOPER IMPACT", ACCENT_BLUE)
    add_card(s14, Inches(4.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "For Tech Employers",
             ["Eliminates 100% of ghostwritten code and AI copy-paste cheating.",
              "Saves 20+ senior engineering interview hours per qualified candidate.",
              "Instant candidate verification with tamper-proof cryptographic badges."],
             "EMPLOYER VALUE", ACCENT_PURPLE)
    add_card(s14, Inches(8.8), Inches(1.8), Inches(3.6), Inches(5.2),
             "Thank You & Q&A",
             ["Saturn.ai — AI Career Engineering Platform.",
              "Presenter: Geeta Wadhwa.",
              "Principal AI Architect & Systems Engineer.",
              "Thank you for your time! Open for questions."],
             "OPEN FOR Q&A", ACCENT_GREEN)

    os.makedirs("public/downloads", exist_ok=True)
    out_public = os.path.abspath("public/downloads/SaturnAI_Full_Platform_Presentation.pptx")
    out_root = os.path.abspath("SaturnAI_Full_Platform_Presentation.pptx")
    out_primary_public = os.path.abspath("public/downloads/SaturnAI_Project_Defense_Presentation.pptx")
    out_primary_root = os.path.abspath("SaturnAI_Project_Defense_Presentation.pptx")

    prs.save(out_root)
    prs.save(out_public)
    prs.save(out_primary_root)
    prs.save(out_primary_public)
    print("Full Platform PowerPoint Presentation saved successfully to all targets.")

if __name__ == "__main__":
    create_full_presentation()
