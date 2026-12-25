import os
import sys
from reportlab.lib.pagesizes import landscape, letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.pdfgen import canvas

# Page dimensions: 11 x 8.5 inches landscape (792 x 612 pt)
PAGE_WIDTH = 792
PAGE_HEIGHT = 612

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, total_pages):
        self.saveState()
        # Deep space dark background
        self.setFillColor(colors.HexColor('#0B0F19'))
        self.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, fill=1, stroke=0)

        # Header accent rule
        self.setStrokeColor(colors.HexColor('#25314D'))
        self.setLineWidth(1)
        self.line(40, PAGE_HEIGHT - 45, PAGE_WIDTH - 40, PAGE_HEIGHT - 45)

        # Footer accent rule
        self.line(40, 38, PAGE_WIDTH - 40, 38)

        # Footer text
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(colors.HexColor('#64748B'))
        self.drawString(40, 24, "SATURN.AI  |  AI CAREER ENGINEERING PLATFORM  •  COMPLETE PLATFORM PRESENTATION")
        
        page_str = f"SLIDE {self._pageNumber} OF {total_pages}"
        self.drawRightString(PAGE_WIDTH - 40, 24, page_str)
        self.restoreState()


def build_full_platform_pdf(filename):
    doc = SimpleDocTemplate(
        filename,
        pagesize=(PAGE_WIDTH, PAGE_HEIGHT),
        leftMargin=40,
        rightMargin=40,
        topMargin=55,
        bottomMargin=48
    )

    styles = getSampleStyleSheet()

    style_tag = ParagraphStyle(
        'SlideTag',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9.5,
        textColor=colors.HexColor('#3B82F6'),
        spaceAfter=3,
        textTransform='uppercase'
    )

    style_title = ParagraphStyle(
        'SlideTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=20,
        textColor=colors.HexColor('#F8FAFC'),
        spaceAfter=4
    )

    style_subtitle = ParagraphStyle(
        'SlideSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        textColor=colors.HexColor('#94A3B8'),
        spaceAfter=12
    )

    style_card_title = ParagraphStyle(
        'CardTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11.5,
        textColor=colors.HexColor('#60A5FA'),
        spaceAfter=3
    )

    style_card_badge = ParagraphStyle(
        'CardBadge',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=7.5,
        textColor=colors.HexColor('#38BDF8'),
        spaceAfter=5
    )

    style_body = ParagraphStyle(
        'CardBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        textColor=colors.HexColor('#E2E8F0'),
        leading=12,
        spaceAfter=4
    )

    style_speaker_label = ParagraphStyle(
        'SpeakerLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        textColor=colors.HexColor('#A855F7'),
        spaceAfter=2
    )

    style_speaker_text = ParagraphStyle(
        'SpeakerText',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=8,
        textColor=colors.HexColor('#CBD5E1'),
        leading=10.5
    )

    story = []

    # 14 Full-Project Slides: (tag, title, subtitle, cards, speaker_notes)
    # card = (title, badge, [points])
    slides = [
        # SLIDE 1: TITLE SLIDE
        (
            "Complete Platform Architecture",
            "Saturn.ai — Autonomous AI Career Engineering Platform",
            "Next-Gen Developer Studio • Live Tech Radar • Startup Launchpad • Biometric Proctored Defense",
            [
                (
                    "Platform Vision",
                    "AUTONOMOUS CAREER SUITE",
                    [
                        "An all-in-one ecosystem transforming software engineers from learners into Verified Principal Architects.",
                        "Unifies real-time industry intelligence, hands-on coding studio, and biometric anti-cheat defense.",
                        "Built with Next.js 14, Tailwind CSS, MediaPipe Vision, Web Audio API, Monaco Editor, and Python FastAPI."
                    ]
                ),
                (
                    "Lead Developer & Presenter",
                    "CORE SYSTEM ARCHITECT",
                    [
                        "Presenter: Geeta Wadhwa",
                        "Role: Principal AI Architect & Systems Engineer",
                        "Platform: Saturn.ai (AI Career Engineering Platform v2.4)",
                        "Key Achievements: Biometric Red Eye Proctor, AST Repo Scanner, Live Radar & Launchpad."
                    ]
                )
            ],
            "Good morning evaluators. Today I am presenting Saturn.ai, a complete AI Career Engineering Platform designed to guide developers from coding practice to verifiable enterprise readiness. Instead of fragmented tools like LeetCode, HackerRank, and job boards, Saturn.ai combines daily coding, breaking tech intelligence, startup incubation, and biometric project defense into one unified platform."
        ),

        # SLIDE 2: THE PROBLEM SATURN.AI SOLVES
        (
            "The Industry Dilemma",
            "The Problem: The Fragmented & Untrusted Tech Ecosystem",
            "Why existing developer platforms and traditional technical hiring are failing",
            [
                (
                    "Fragmented Learning Tools",
                    "DISCONNECTED STACK",
                    [
                        "Engineers jump between LeetCode for DSA, GitHub for projects, and Medium for tech news.",
                        "Zero correlation between algorithmic puzzle solving and production systems engineering.",
                        "No unified metric tracking a developer's true career velocity and consistency."
                    ]
                ),
                (
                    "Resume Inflation & Ghostwriting",
                    "HIRING TRUST CRISIS",
                    [
                        "With AI tools, anyone can clone repositories and generate synthetic portfolio code.",
                        "Candidates use ChatGPT on secondary screens during remote technical interviews.",
                        "Hiring teams waste 20+ hours per candidate trying to verify if code was actually written by them."
                    ]
                ),
                (
                    "The Saturn.ai Breakthrough",
                    "FULL ECOSYSTEM TRUTH",
                    [
                        "An all-in-one platform integrating practice, industry radar, and startup incubation.",
                        "Patent-worthy Proctored Defense verifying code ownership via AST syntax parsing.",
                        "Cryptographic SHA-256 badges replacing unverified paper resumes with mathematical proof."
                    ]
                )
            ],
            "Today's software engineering ecosystem is broken in two ways: First, developers must juggle four different tools that don't talk to each other. Second, hiring managers no longer trust GitHub repositories because of AI plagiarism. Saturn.ai fixes this by providing the entire journey—from daily practice to cryptographic skill verification."
        ),

        # SLIDE 3: PLATFORM ECOSYSTEM MAP
        (
            "Core Ecosystem",
            "The Saturn.ai Ecosystem: 6 Interconnected Pillars",
            "A seamless architectural loop taking engineers from intelligence to verified credential",
            [
                (
                    "1. Coding Studio",
                    "MONACO & TERMINAL",
                    [
                        "Dual-mode IDE: DSA algorithm practice + full-stack repository explorer.",
                        "Embedded real-time terminal and AI copilot assistant."
                    ]
                ),
                (
                    "2. Live Tech Radar",
                    "BREAKING FEED",
                    [
                        "Curated streams on AI/ML, Infra, and Frameworks.",
                        "5-minute micro-challenges tied to real news."
                    ]
                ),
                (
                    "3. Startup Launchpad",
                    "VENTURE INCUBATOR",
                    [
                        "YC-style system architecture blueprints.",
                        "Production boilerplates & investor readiness guides."
                    ]
                ),
                (
                    "4. Proctored Defense",
                    "BIOMETRIC GUARDIAN",
                    [
                        "MediaPipe Red Eye iris gaze tracking.",
                        "20-question AST code defense & 2-strike system."
                    ]
                )
            ],
            "Saturn.ai is structured around six core pillars: The Coding Studio with Monaco editor, the Live Tech Radar with 5-minute micro-challenges, the Startup Launchpad for budding founders, the Jobs & Readiness engine, Platform Intelligence Analytics, and our flagship Biometric Proctored Defense."
        ),

        # SLIDE 4: CODING STUDIO & WORKSPACE
        (
            "Pillar 1: Developer Studio",
            "Interactive Workspace & AI Career Engineering Studio",
            "Professional-grade Monaco editor with dual practice modes and embedded terminal",
            [
                (
                    "DSA Practice Mode",
                    "ALGORITHM ENGINE",
                    [
                        "Comprehensive curated library of data structures & algorithms challenges.",
                        "Automated test case runner evaluating time and space complexity in real time.",
                        "Instant syntax diagnostics, error traces, and multi-language support."
                    ]
                ),
                (
                    "Full-Stack Project Mode",
                    "SYSTEMS DEVELOPMENT",
                    [
                        "Multi-file repository workspace with file tree navigation.",
                        "Integrated Linux-style interactive bash terminal for live command execution.",
                        "Builds full-stack applications with database models and REST endpoints."
                    ]
                ),
                (
                    "AI Career Copilot",
                    "CONTEXTUAL MENTOR",
                    [
                        "Side terminal AI assistant offering hint-driven architectural guidance.",
                        "Refuses to give away direct solutions: forces deep candidate comprehension.",
                        "Voice command input option using Web Speech recognition."
                    ]
                )
            ],
            "Let's look at the Workspace. Engineers can toggle between DSA Practice Mode and Full-Stack Project Mode. It features the industry-standard Monaco editor with an embedded terminal. Our built-in AI Copilot acts as a senior staff engineer, offering intelligent hints and code reviews without giving away the answers."
        ),

        # SLIDE 5: LIVE TECH RADAR & 5-MIN MICRO-CHALLENGES
        (
            "Pillar 2: Industry Intelligence",
            "Live Tech Radar & 5-Minute Micro-Challenges",
            "Bridging the gap between breaking engineering breakthroughs and muscle memory",
            [
                (
                    "Curated Real-Time Feed",
                    "4 TECHNICAL SHIFTS",
                    [
                        "AI/ML & Agents: OpenAI Strict Structured Outputs, Gemini API updates.",
                        "System Design & Infra: Redis 8.0 Sliding Window Bloom Filters.",
                        "Framework Releases: Next.js 15 React 19 Server Actions security scopes.",
                        "GitHub Trending: High-velocity open source repositories and tools."
                    ]
                ),
                (
                    "5-Minute Micro-Challenges",
                    "INSTANT HANDS-ON DRILLS",
                    [
                        "Converts any breaking tech news into a bite-sized 5-minute coding challenge.",
                        "Automatically pre-populates the Monaco editor with relevant boilerplate code.",
                        "5-minute countdown timer enforces rapid problem-solving cadence."
                    ]
                ),
                (
                    "Market Relevance Index",
                    "CAREER ALIGNMENT",
                    [
                        "Calculates personal Skill Alignment percentage (e.g. 92% High Relevance).",
                        "Ensures engineers are never studying outdated frameworks or legacy patterns."
                    ]
                )
            ],
            "Engineers often struggle to keep up with fast-moving tech news. Our Live Tech Radar streams the latest breakthroughs from OpenAI, Redis, and Next.js. With one click, developers can launch a 5-minute hands-on Micro-Challenge that immediately loads the relevant code into the studio with a timer."
        ),

        # SLIDE 6: JOBS & READINESS ENGINE
        (
            "Pillar 3: Career Mobility",
            "Jobs & Readiness Engine: From Practice to Placement",
            "Automated skill benchmarking against FAANG and tier-1 startup engineering bars",
            [
                (
                    "Skill Alignment Tracker",
                    "MARKET MATCHING",
                    [
                        "Evaluates candidate strengths across Systems, Concurrency, DB, and Cloud.",
                        "Maps current code fluency to active job openings at Stripe, Meta, and OpenAI.",
                        "Eliminates guesswork: shows exact percentage readiness for Staff / Senior roles."
                    ]
                ),
                (
                    "Architectural Blind Spot Detector",
                    "GAP ANALYSIS",
                    [
                        "Pinpoints specific weaknesses (e.g. distributed transactions or Redis locking).",
                        "Generates targeted study pathways and coding drills to close identified gaps.",
                        "Replaces generic resume coaching with hard engineering metrics."
                    ]
                ),
                (
                    "Verified Candidate Pipeline",
                    "RECRUITER VISIBILITY",
                    [
                        "Directly surfaces top candidates to hiring managers with cryptographic proofs.",
                        "Bypasses standard recruiter resume filters directly to final engineering rounds."
                    ]
                )
            ],
            "Our Jobs & Readiness Engine acts as an automated career coach. It analyzes what a developer writes and scores their market readiness. If a candidate is weak in database keyset pagination or distributed locking, Saturn.ai highlights the exact blind spot and recommends targeted drills."
        ),

        # SLIDE 7: STARTUP LAUNCHPAD
        (
            "Pillar 4: Venture Incubation",
            "Startup Launchpad: Turning Engineers into Founders",
            "YC-style architectural blueprints and rapid prototype incubation suite",
            [
                (
                    "Vetted Startup Blueprints",
                    "FOUNDER ARCHITECTURE",
                    [
                        "Curated library of high-impact startup ideas with complete technical designs.",
                        "Provides production-grade full-stack architectures (FastAPI, Next.js, Postgres, Redis).",
                        "Includes database entity relationship schemas and API route specifications."
                    ]
                ),
                (
                    "Investor Pitch Readiness",
                    "COMMERCIAL RIGOR",
                    [
                        "Guides engineers through technical TAM estimation, unit economics, and security invariants.",
                        "Generates technical executive summaries ready for VC due diligence and accelerators."
                    ]
                ),
                (
                    "One-Click Prototype Scaffold",
                    "SPEED TO MARKET",
                    [
                        "Exports starter codebases directly into the candidate workspace.",
                        "Enables building an MVP from zero to live deployment in under 48 hours."
                    ]
                )
            ],
            "For ambitious engineers who want to build their own companies, Saturn.ai provides the Startup Launchpad. It includes YC-style architectural blueprints, database schemas, and investor pitch rubrics, letting engineers prototype and scaffold a startup MVP in under 48 hours."
        ),

        # SLIDE 8: INTELLIGENCE ANALYTICS & HABIT MASTERY
        (
            "Pillar 5: Platform Analytics",
            "Intelligence Analytics & The Saturn Level Score (SLS)",
            "Gamified habit mastery, productivity tracking, and long-term career momentum",
            [
                (
                    "Saturn Level Score (SLS)",
                    "COMPREHENSIVE RATING",
                    [
                        "Unified engineering metric (e.g. SLS: 885) synthesizing code complexity, velocity, and defense accuracy.",
                        "Acts like an engineering FICO score trusted by leading tech companies."
                    ]
                ),
                (
                    "Productivity & Streak Tracker",
                    "CONSISTENCY ENGINE",
                    [
                        "Tracks active streaks (e.g. 12-Day Streak) to build enduring daily habits.",
                        "Live platform productivity score (e.g. 68%) dynamically adjusted based on integrity."
                    ]
                ),
                (
                    "Cosmic UI & Solar Visualizer",
                    "INTERACTIVE DESIGN",
                    [
                        "Rotating 3D Earth and cosmic Saturn particle background.",
                        "Luminous white cards emitting soft light glow with alabaster console chassis."
                    ]
                )
            ],
            "Saturn.ai gamifies developer growth through the Saturn Level Score, currently at 885, a 12-day coding streak tracker, and live productivity scoring. Our interface uses a custom cosmic aesthetic with a rotating 3D Earth and luminous white light-emitting cards."
        ),

        # SLIDE 9: PROCTORED AI DEFENSE & COMPUTER VISION
        (
            "Pillar 6: Biometric Defense",
            "Proctored AI Defense: Biometric 'Red Eye' Computer Vision",
            "Browser-native eye-gaze tracking running 100% on-device via WebAssembly",
            [
                (
                    "Real Laptop Camera Integration",
                    "ZERO DOWNLOADS",
                    [
                        "Requests real webcam stream (navigator.mediaDevices.getUserMedia) immediately.",
                        "Separates audio and video channels so microphone restrictions never block video.",
                        "Mirrored selfie camera correction (-scale-x-100) ensures natural candidate eye contact."
                    ]
                ),
                (
                    "Red Eye Laser Reticles",
                    "PUPIL LASER HUD",
                    [
                        "MediaPipe FaceMesh maps iris centers (Landmarks 468 & 473) in real-time.",
                        "Overlays pulsing red target rings (#EF4444) and coordinates [L_PUPIL, R_PUPIL].",
                        "Projects a vertical trajectory laser beam down into the Monaco code viewer."
                    ]
                ),
                (
                    "Gaze Deflection Interceptor",
                    "GAZE BOUNDS CHECK",
                    [
                        "Monitors head yaw (> 22°) and pitch (> 18°) in three dimensions.",
                        "If candidate looks away for > 3.5s, reticles turn crimson (#FF0033) and timer pauses."
                    ]
                )
            ],
            "Now to our flagship feature: The Proctored AI Defense. We run MediaPipe FaceMesh inside Chrome WebAssembly to track the candidate's irises with glowing red laser reticles. If they look away from the code editor for more than 3.5 seconds, the reticles pulse crimson and the question timer pauses instantly."
        ),

        # SLIDE 10: 6 RESTRICTIONS & 2-STRIKE DISQUALIFICATION
        (
            "Security Protocol",
            "The 6 Multi-Layer Restrictions & 2-Strike Disqualification",
            "A fair, automated enforcement system with platform productivity penalties",
            [
                (
                    "6 Security Restrictions",
                    "TOTAL INTEGRITY",
                    [
                        "1. Multiple Faces: Flags background helpers.",
                        "2. Gaze Deflection: Flags off-screen notes.",
                        "3. Voice Detection: Flags whispers/calling.",
                        "4. Tab Switching: Intercepts leaving tab.",
                        "5. Clipboard Guard: Blocks paste > 25 chars.",
                        "6. Robotic Typing: Detects bots (< 12ms/key)."
                    ]
                ),
                (
                    "Strike 1: Warning Notice",
                    "1 STRIKE REMAINING",
                    [
                        "Amber warning modal freezes the interview.",
                        "Explicitly warns candidate: Next infraction terminates session immediately.",
                        "Candidate must click acknowledgment to resume."
                    ]
                ),
                (
                    "Strike 2: Termination Screen",
                    "RED SCREEN OF DEATH",
                    [
                        "Full red sign: DEFENSE TERMINATED.",
                        "Candidate removed from interview room.",
                        "-2.0% platform productivity penalty applied.",
                        "24-hour lockout clock (23h : 59m : 59s)."
                    ]
                )
            ],
            "We enforce six strict proctoring restrictions: multiple faces, gaze deflection, voice, tab switching, clipboard pasting, and robotic typing. We use a fair 2-Strike rule: Strike 1 is a warning modal. If repeated, Strike 2 triggers an immediate full red termination screen, deducts 2% from their platform productivity, and locks them out for 24 hours."
        ),

        # SLIDE 11: AST SYNTAX ANALYSIS & 4 DEFENSE GATES
        (
            "AST Code Anchors",
            "AST Code Anchoring & The 4 Architectural Gates",
            "20 technical defense questions tied directly to candidate repository syntax trees",
            [
                (
                    "Gate 1: Architecture & APIs",
                    "QUESTIONS 1-5",
                    [
                        "FastAPI route handler patterns & dependency injection.",
                        "Pydantic schema validation vs ORM decoupling.",
                        "Service boundary contracts & error boundaries."
                    ]
                ),
                (
                    "Gate 2: Security & Auth",
                    "QUESTIONS 6-10",
                    [
                        "JWT expiration, signing & token revocation lists.",
                        "Bcrypt salt generation & timing attack mitigation.",
                        "Role-based access control (RBAC) middleware."
                    ]
                ),
                (
                    "Gate 3: Database & Keyset",
                    "QUESTIONS 11-15",
                    [
                        "SQLAlchemy connection pool session management.",
                        "Alembic migration reversibility & zero downtime.",
                        "Keyset pagination performance vs offset overhead."
                    ]
                ),
                (
                    "Gate 4: Concurrency & Races",
                    "QUESTIONS 16-20",
                    [
                        "AsyncIO event loop non-blocking async handlers.",
                        "Distributed locking using Redis Redlock algorithm.",
                        "Atomic database transaction rollback integrity."
                    ]
                )
            ],
            "The candidate defends their code across 4 Architectural Gates of 5 questions each: Architecture, Security, Database, and Concurrency. Our AST parser extracts their exact function line numbers and shows them in Monaco, asking deep questions on why they built it that way."
        ),

        # SLIDE 12: CRYPTOGRAPHIC VERIFICATION & BADGE
        (
            "Proof of Skill",
            "Cryptographic Verification & The Principal Architect Badge",
            "Replacing unverified resumes with tamper-proof SHA-256 mathematical proof",
            [
                (
                    "LLM Systems Rubric",
                    "EVALUATION ENGINE",
                    [
                        "Backend grades all 20 answers using an LLM rubric specialized in systems engineering.",
                        "Verifies keyword density across 26+ architectural concepts (rollback, idempotency, etc.).",
                        "Telemetry deductions: -5% per gaze loss, -15% per multi-face event.",
                        "Passing Bar: Final score >= 85% and violations <= 2."
                    ]
                ),
                (
                    "Verified Architect Badge",
                    "SHA-256 DIGITAL SIGNATURE",
                    [
                        "Unique serial number generated: SAT-VER-PRO-9942.",
                        "Cryptographic SHA-256 hash mathematically seals candidate name, repo, and score.",
                        "Displays 4-gate clearance metrics: Gate 1: 96%, Gate 2: 92%, Gate 3: 88%, Gate 4: 90%.",
                        "Permanently attached to candidate profile as verifiable proof for recruiters."
                    ]
                )
            ],
            "When a candidate scores 85% or higher with two or fewer infractions, our backend computes a SHA-256 cryptographic signature and issues the Verified Saturn Principal Architect Badge. This gives recruiters mathematical proof that the candidate understands their code."
        ),

        # SLIDE 13: LIVE DEMO WALKTHROUGH
        (
            "Demonstration Script",
            "Tomorrow's Complete Live Presentation Walkthrough",
            "Step-by-step presentation script to showcase the entire platform seamlessly",
            [
                (
                    "1. Dashboard & Radar",
                    "PLATFORM TOUR",
                    [
                        "Show Dashboard: SLS score 885, 12-day streak, productivity at 68%.",
                        "Click 'Live Tech Radar': show OpenAI/Redis news & 5-minute Micro-Challenge."
                    ]
                ),
                (
                    "2. Launchpad & Studio",
                    "VENTURE & CODE",
                    [
                        "Click 'Startup Launchpad': show YC-style blueprints and system templates.",
                        "Click 'Workspace': toggle DSA Practice & Full-Stack Monaco editor."
                    ]
                ),
                (
                    "3. Proctored Defense",
                    "DEFENSE DEMO",
                    [
                        "Click 'Verify Project Defense →': show real webcam and red eye reticles.",
                        "Trigger Strike 1 (look away for 4s), then Strike 2 (tab switch).",
                        "Show RED SCREEN, -2% penalty, and the SHA-256 verified badge."
                    ]
                )
            ],
            "For our demo: First, I show the Dashboard, SLS score, and Live Tech Radar. Second, I open the Coding Studio and Startup Launchpad. Third, I launch the Proctored Defense, show the real camera with red eye tracking, demonstrate the Strike 1 warning, trigger Strike 2 to show the red termination screen and -2% penalty, and finally show the cryptographic badge."
        ),

        # SLIDE 14: CONCLUSION & BUSINESS IMPACT
        (
            "Conclusion & Impact",
            "Conclusion: The Future of Autonomous Career Engineering",
            "Transforming developer growth and technical hiring with meritocracy and truth",
            [
                (
                    "For Software Engineers",
                    "ACCELERATED GROWTH",
                    [
                        "Unified hub for practice, breaking tech trends, and venture creation.",
                        "Meritocratic proof of skill that cuts through resume noise and recruiter bias.",
                        "Authentic confidence backed by real code defense."
                    ]
                ),
                (
                    "For Tech Employers",
                    "ZERO-FRAUD HIRING",
                    [
                        "Eliminates 100% of ghostwritten code and AI copy-paste cheating.",
                        "Saves 20+ senior engineering interview hours per qualified candidate.",
                        "Instant candidate verification with tamper-proof cryptographic badges."
                    ]
                ),
                (
                    "Thank You & Q&A",
                    "OPEN FOR QUESTIONS",
                    [
                        "Saturn.ai — AI Career Engineering Platform.",
                        "Presenter: Geeta Wadhwa.",
                        "Thank you for your time. Happy to take questions!"
                    ]
                )
            ],
            "In conclusion, Saturn.ai bridges the gap between daily coding and verified career placement. It gives developers a full career studio and gives employers fraud-free cryptographic proof of skill. Thank you for your time, and I am now excited to answer any questions."
        )
    ]

    for slide_idx, (tag, title, subtitle, cards, notes) in enumerate(slides):
        story.append(Paragraph(tag, style_tag))
        story.append(Paragraph(title, style_title))
        story.append(Paragraph(subtitle, style_subtitle))

        # Build Card Table
        num_cards = len(cards)
        col_width = (PAGE_WIDTH - 80) / num_cards

        card_flowables = []
        for c_title, c_badge, c_points in cards:
            c_content = [
                Paragraph(c_title, style_card_title),
                Paragraph(f"[{c_badge}]", style_card_badge),
                Spacer(1, 3)
            ]
            for pt in c_points:
                c_content.append(Paragraph(f"•  {pt}", style_body))
            card_flowables.append(c_content)

        # Wrap each card in an inner Table for card styling
        table_cells = []
        for cf in card_flowables:
            inner_table = Table([[cf]], colWidths=[col_width - 8])
            inner_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#131A2A')),
                ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#25314D')),
                ('ROUNDEDCORNERS', [5, 5, 5, 5]),
                ('TOPPADDING', (0, 0), (-1, -1), 8),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
                ('LEFTPADDING', (0, 0), (-1, -1), 8),
                ('RIGHTPADDING', (0, 0), (-1, -1), 8),
            ]))
            table_cells.append(inner_table)

        row_table = Table([table_cells], colWidths=[col_width] * num_cards)
        row_table.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('LEFTPADDING', (0, 0), (-1, -1), 2),
            ('RIGHTPADDING', (0, 0), (-1, -1), 2),
            ('TOPPADDING', (0, 0), (-1, -1), 0),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
        ]))
        story.append(row_table)

        story.append(Spacer(1, 10))

        # Presenter Notes Box at the bottom of the slide
        notes_content = [
            Paragraph("PRESENTER SCRIPT (SAY THIS OUT LOUD):", style_speaker_label),
            Paragraph(f'"{notes}"', style_speaker_text)
        ]
        notes_table = Table([[notes_content]], colWidths=[PAGE_WIDTH - 80])
        notes_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#101524')),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#312E81')),
            ('ROUNDEDCORNERS', [4, 4, 4, 4]),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('LEFTPADDING', (0, 0), (-1, -1), 8),
            ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ]))
        story.append(notes_table)

        if slide_idx < len(slides) - 1:
            story.append(PageBreak())

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Full Platform PDF built successfully: {filename}")


if __name__ == "__main__":
    os.makedirs("public/downloads", exist_ok=True)
    out_public = os.path.abspath("public/downloads/SaturnAI_Full_Platform_Presentation.pdf")
    out_root = os.path.abspath("SaturnAI_Full_Platform_Presentation.pdf")
    out_primary_public = os.path.abspath("public/downloads/SaturnAI_Project_Defense_Presentation.pdf")
    out_primary_root = os.path.abspath("SaturnAI_Project_Defense_Presentation.pdf")

    build_full_platform_pdf(out_root)
    build_full_platform_pdf(out_public)
    build_full_platform_pdf(out_primary_root)
    build_full_platform_pdf(out_primary_public)
