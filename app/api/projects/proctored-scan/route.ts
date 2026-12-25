import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

interface QuestionNode {
  id: number;
  gateNumber: number;
  gateTitle: string;
  questionNumberInGate: number;
  filePath: string;
  lineRange: string;
  codeSnippet: string;
  prompt: string;
  expectedConcepts: string[];
  difficulty: 'Medium' | 'Hard' | 'Extreme';
  timeLimitSec: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const repoUrl = body.repo_url || 'https://github.com/fastapi/full-stack-fastapi-template';
    const githubToken = body.github_token || '';

    // Generate unique session ID
    const sessionId = `DEF-PROCTORED-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    // 20 High-Complexity Questions across the 4 Architectural Gates
    const questions: QuestionNode[] = [
      // =====================================================================
      // GATE 1: ARCHITECTURE & API DESIGN (Questions 1 - 5)
      // =====================================================================
      {
        id: 1,
        gateNumber: 1,
        gateTitle: 'Architecture & API Design',
        questionNumberInGate: 1,
        filePath: 'backend/app/api/routes/login.py',
        lineRange: 'Lines 40-58',
        codeSnippet: `@router.post("/login/access-token")
def login_access_token(
    session: SessionDep,
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()]
) -> Token:
    """OAuth2 compatible token login, get an access token for future requests"""
    user = crud.authenticate(
        session=session, email=form_data.username, password=form_data.password
    )
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    elif not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return Token(
        access_token=security.create_access_token(
            user.id, expires_delta=access_token_expires
        )
    )`,
        prompt: 'In `login_access_token`, walk through how your dependency injection `SessionDep` guarantees connection teardown if `crud.authenticate` raises an unhandled database exception before returning.',
        expectedConcepts: ['Context manager', 'Generator yield', 'FastAPI Depends', 'Session rollback', 'Connection pool leak prevention'],
        difficulty: 'Medium',
        timeLimitSec: 90,
      },
      {
        id: 2,
        gateNumber: 1,
        gateTitle: 'Architecture & API Design',
        questionNumberInGate: 2,
        filePath: 'backend/app/models.py',
        lineRange: 'Lines 12-34',
        codeSnippet: `class UserBase(SQLModel):
    email: EmailStr = Field(unique=True, index=True, max_length=255)
    is_active: bool = True
    is_superuser: bool = False
    full_name: str | None = Field(default=None, max_length=255)

class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=40)

class UserRegister(SQLModel):
    email: EmailStr = Field(max_length=255)
    password: str = Field(min_length=8, max_length=40)
    full_name: str | None = Field(default=None, max_length=255)`,
        prompt: 'Why did you separate `UserCreate` from `UserRegister` instead of inheriting `UserBase` directly in both? How does this prevent mass-assignment privilege escalation on `is_superuser`?',
        expectedConcepts: ['Mass assignment vulnerability', 'Pydantic schema partitioning', 'Field inheritance', 'Privilege escalation defense'],
        difficulty: 'Medium',
        timeLimitSec: 90,
      },
      {
        id: 3,
        gateNumber: 1,
        gateTitle: 'Architecture & API Design',
        questionNumberInGate: 3,
        filePath: 'backend/app/main.py',
        lineRange: 'Lines 22-42',
        codeSnippet: `app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    generate_unique_id_function=custom_generate_unique_id,
)

if settings.all_cors_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.all_cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )`,
        prompt: 'When `allow_credentials=True` is enabled in CORS, why can `allow_origins` NEVER be set to `["*"]` in production, and how does your validator in `settings.all_cors_origins` enforce this at startup?',
        expectedConcepts: ['CORS specification', 'Credentialed requests', 'Wildcard origin restriction', 'Preflight validation', 'Settings validator'],
        difficulty: 'Hard',
        timeLimitSec: 90,
      },
      {
        id: 4,
        gateNumber: 1,
        gateTitle: 'Architecture & API Design',
        questionNumberInGate: 4,
        filePath: 'backend/app/core/config.py',
        lineRange: 'Lines 45-68',
        codeSnippet: `class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", env_ignore_empty=True, extra="ignore"
    )
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = Field(default_factory=lambda: secrets.token_urlsafe(32))
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8
    ENVIRONMENT: Literal["local", "staging", "production"] = "local"`,
        prompt: 'If `SECRET_KEY` uses `secrets.token_urlsafe(32)` as a fallback factory, what disaster occurs across a multi-worker Gunicorn or horizontal container restart if the environment variable is omitted?',
        expectedConcepts: ['Multi-worker JWT invalidation', 'Stateless session breakage', 'Ephemeral key re-generation', 'Production environment validation'],
        difficulty: 'Hard',
        timeLimitSec: 90,
      },
      {
        id: 5,
        gateNumber: 1,
        gateTitle: 'Architecture & API Design',
        questionNumberInGate: 5,
        filePath: 'backend/app/api/routes/utils.py',
        lineRange: 'Lines 18-36',
        codeSnippet: `@router.post("/test-email/", status_code=201)
def test_email(
    email_to: EmailStr,
    current_user: CurrentUser,
) -> Message:
    """Test emails."""
    email_data = generate_test_email(email_to=email_to)
    send_email(
        email_to=email_to,
        subject=email_data.subject,
        html_content=email_data.html_content,
    )
    return Message(message="Test email sent")`,
        prompt: '`send_email` is executed synchronously within the HTTP handler. What happens to FastAPI worker thread pool saturation under 200 concurrent requests, and how would you refactor this to Celery or `BackgroundTasks`?',
        expectedConcepts: ['Thread pool starvation', 'Event loop blocking', 'I/O latency', 'BackgroundTasks', 'Message broker queue'],
        difficulty: 'Medium',
        timeLimitSec: 90,
      },

      // =====================================================================
      // GATE 2: SECURITY & AUTHENTICATION (Questions 6 - 10)
      // =====================================================================
      {
        id: 6,
        gateNumber: 2,
        gateTitle: 'Security & Authentication',
        questionNumberInGate: 1,
        filePath: 'backend/app/core/security.py',
        lineRange: 'Lines 28-48',
        codeSnippet: `def create_access_token(subject: str | Any, expires_delta: timedelta) -> str:
    expire = datetime.now(timezone.utc) + expires_delta
    to_encode = {"exp": expire, "sub": str(subject)}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str) -> str | None:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
        token_data = TokenPayload(**payload)
    except (InvalidTokenError, ValidationError):
        return None
    return token_data.sub`,
        prompt: 'In `verify_token`, how does your JWT decode handle Algorithm Confusion attacks (e.g. attacker changing header to "none" or public key HMAC swap)? Explain how the `algorithms=[ALGORITHM]` parameter prevents this.',
        expectedConcepts: ['Algorithm confusion attack', 'None algorithm exploit', 'HMAC vs RSA key mismatch', 'Strict algorithm enforcement'],
        difficulty: 'Hard',
        timeLimitSec: 90,
      },
      {
        id: 7,
        gateNumber: 2,
        gateTitle: 'Security & Authentication',
        questionNumberInGate: 2,
        filePath: 'backend/app/core/security.py',
        lineRange: 'Lines 50-65',
        codeSnippet: `pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)`,
        prompt: 'Bcrypt has a maximum password length limit of 72 bytes. How does your password ingestion pipeline handle a user inputting a 200-character passphrase without silently truncating it or causing a Denial of Service?',
        expectedConcepts: ['Bcrypt 72-byte truncation', 'SHA-256 pre-hashing', 'Passphrase normalization', 'Length validation guardrail'],
        difficulty: 'Hard',
        timeLimitSec: 90,
      },
      {
        id: 8,
        gateNumber: 2,
        gateTitle: 'Security & Authentication',
        questionNumberInGate: 3,
        filePath: 'backend/app/api/deps.py',
        lineRange: 'Lines 24-46',
        codeSnippet: `def get_current_user(session: SessionDep, token: TokenDep) -> User:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[security.ALGORITHM])
        token_data = TokenPayload(**payload)
    except (InvalidTokenError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Could not validate credentials",
        )
    user = session.get(User, token_data.sub)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return user`,
        prompt: 'If a user password is changed or an account is compromised, what mechanism in your architecture invalidates existing valid JWT tokens before their expiration timestamp?',
        expectedConcepts: ['JWT blacklist in Redis', 'Token revocation list', 'Token version / password epoch in DB', 'Distributed cache check'],
        difficulty: 'Hard',
        timeLimitSec: 90,
      },
      {
        id: 9,
        gateNumber: 2,
        gateTitle: 'Security & Authentication',
        questionNumberInGate: 4,
        filePath: 'backend/app/api/routes/users.py',
        lineRange: 'Lines 65-88',
        codeSnippet: `@router.patch("/{user_id}", response_model=UserPublic)
def update_user(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    user_id: uuid.UUID,
    user_in: UserUpdate,
) -> Any:
    """Update a user."""
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not current_user.is_superuser and (current_user.id != user_id):
        raise HTTPException(
            status_code=403, detail="The user doesn't have enough privileges"
        )
    user_data = user_in.model_dump(exclude_unset=True)
    extra_data = {}
    if "password" in user_data:
        password = user_data["password"]
        hashed_password = security.get_password_hash(password)
        extra_data["hashed_password"] = hashed_password
    user.sqlmodel_update(user_data, update=extra_data)
    session.add(user)
    session.commit()
    session.refresh(user)
    return user`,
        prompt: 'In `update_user`, how do you prevent an Insecure Direct Object Reference (IDOR) if a standard user tries to update another user\'s `is_superuser` status by sending it in the `user_in` payload?',
        expectedConcepts: ['IDOR prevention', 'Role-based field exclusion', 'Superuser check invariant', 'Pydantic field authorization'],
        difficulty: 'Medium',
        timeLimitSec: 90,
      },
      {
        id: 10,
        gateNumber: 2,
        gateTitle: 'Security & Authentication',
        questionNumberInGate: 5,
        filePath: 'backend/app/core/security.py',
        lineRange: 'Lines 70-89',
        codeSnippet: `def generate_password_reset_token(email: str) -> str:
    delta = timedelta(hours=settings.EMAIL_RESET_TOKEN_EXPIRE_HOURS)
    now = datetime.now(timezone.utc)
    expires = now + delta
    exp = expires.timestamp()
    encoded_jwt = jwt.encode(
        {"exp": exp, "nbf": now, "sub": email},
        settings.SECRET_KEY,
        algorithm=ALGORITHM,
    )
    return encoded_jwt`,
        prompt: 'A reset token uses `email` as `sub`. If a user initiates a password reset and then immediately changes their email, can this old token still be used? What is the cryptographic fix?',
        expectedConcepts: ['Token replay prevention', 'Binding token to hashed password salt', 'Single-use cryptographic nonce', 'Stateful invalidation'],
        difficulty: 'Extreme',
        timeLimitSec: 90,
      },

      // =====================================================================
      // GATE 3: DATA INTEGRITY & DATABASE PERFORMANCE (Questions 11 - 15)
      // =====================================================================
      {
        id: 11,
        gateNumber: 3,
        gateTitle: 'Data Integrity & Database Performance',
        questionNumberInGate: 1,
        filePath: 'backend/app/core/db.py',
        lineRange: 'Lines 15-32',
        codeSnippet: `engine = create_engine(
    str(settings.SQLALCHEMY_DATABASE_URI),
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
)

def init_db(session: Session) -> None:
    user = session.exec(
        select(User).where(User.email == settings.FIRST_SUPERUSER)
    ).first()
    if not user:
        user_in = UserCreate(
            email=settings.FIRST_SUPERUSER,
            password=settings.FIRST_SUPERUSER_PASSWORD,
            is_superuser=True,
        )
        user = crud.create_user(session=session, user_create=user_in)`,
        prompt: 'What does `pool_pre_ping=True` do under the hood when communicating with PostgreSQL across a stateful connection pool? How does it prevent `OperationalError: SSL SYSCALL error: EOF detected` on idle connections?',
        expectedConcepts: ['Pessimistic disconnect handling', 'SELECT 1 ping', 'Recycling dead sockets', 'PostgreSQL idle timeout'],
        difficulty: 'Medium',
        timeLimitSec: 90,
      },
      {
        id: 12,
        gateNumber: 3,
        gateTitle: 'Data Integrity & Database Performance',
        questionNumberInGate: 2,
        filePath: 'backend/app/api/deps.py',
        lineRange: 'Lines 12-25',
        codeSnippet: `def get_db() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session`,
        prompt: 'If an uncaught exception occurs in a route handler, does the `with Session(engine)` block automatically trigger `session.rollback()` or does the transaction remain uncommitted in the pool? Prove your answer.',
        expectedConcepts: ['SQLAlchemy session context manager', 'Automatic transaction rollback on exception', 'Connection return to pool', 'Dirty session state'],
        difficulty: 'Hard',
        timeLimitSec: 90,
      },
      {
        id: 13,
        gateNumber: 3,
        gateTitle: 'Data Integrity & Database Performance',
        questionNumberInGate: 3,
        filePath: 'backend/app/api/routes/items.py',
        lineRange: 'Lines 32-52',
        codeSnippet: `@router.get("/", response_model=ItemsPublic)
def read_items(
    session: SessionDep, current_user: CurrentUser, skip: int = 0, limit: int = 100
) -> Any:
    """Retrieve items."""
    if current_user.is_superuser:
        count_statement = select(func.count()).select_from(Item)
        count = session.exec(count_statement).one()
        statement = select(Item).offset(skip).limit(limit)
        items = session.exec(statement).all()
    else:
        count_statement = (
            select(func.count())
            .select_from(Item)
            .where(Item.owner_id == current_user.id)
        )
        count = session.exec(count_statement).one()
        statement = (
            select(Item)
            .where(Item.owner_id == current_user.id)
            .offset(skip)
            .limit(limit)
        )
        items = session.exec(statement).all()
    return ItemsPublic(data=items, count=count)`,
        prompt: 'Offset-based pagination (`offset(skip).limit(limit)`) degrades to O(N) full table scans when `skip > 50,000`. How would you rewrite this to Keyset / Cursor-based pagination on `(created_at, id)`?',
        expectedConcepts: ['Offset pagination degradation', 'Keyset pagination', 'Cursor-based indexing', 'Index seek vs full table scan'],
        difficulty: 'Hard',
        timeLimitSec: 90,
      },
      {
        id: 14,
        gateNumber: 3,
        gateTitle: 'Data Integrity & Database Performance',
        questionNumberInGate: 4,
        filePath: 'backend/app/models.py',
        lineRange: 'Lines 45-65',
        codeSnippet: `class Item(ItemBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    title: str = Field(max_length=255)
    owner_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE"
    )
    owner: User | None = Relationship(back_populates="items")`,
        prompt: 'Using random `UUID4` as clustered primary keys causes B-Tree index fragmentation and write amplification in PostgreSQL. Why would `UUIDv7` or ULID be structurally superior for write-heavy tables?',
        expectedConcepts: ['UUID4 random fragmentation', 'UUIDv7 time-ordered locality', 'B-Tree page splits', 'WAL write amplification'],
        difficulty: 'Extreme',
        timeLimitSec: 90,
      },
      {
        id: 15,
        gateNumber: 3,
        gateTitle: 'Data Integrity & Database Performance',
        questionNumberInGate: 5,
        filePath: 'backend/app/alembic/versions/1a3b2c_initial.py',
        lineRange: 'Lines 25-45',
        codeSnippet: `def upgrade() -> None:
    op.create_table(
        'user',
        sa.Column('email', sqlmodel.sql.sqltypes.AutoString(length=255), nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=False),
        sa.Column('is_superuser', sa.Boolean(), nullable=False),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_user_email'), 'user', ['email'], unique=True)`,
        prompt: 'In PostgreSQL, running `CREATE UNIQUE INDEX` locks writes on table `user`. How must Alembic migrations in zero-downtime environments execute this using `CONCURRENTLY` outside an active transaction block?',
        expectedConcepts: ['Zero-downtime migration', 'CREATE INDEX CONCURRENTLY', 'Autocommit transaction block', 'Exclusive table locks'],
        difficulty: 'Hard',
        timeLimitSec: 90,
      },

      // =====================================================================
      // GATE 4: CONCURRENCY, EDGE CASES & SCALABILITY (Questions 16 - 20)
      // =====================================================================
      {
        id: 16,
        gateNumber: 4,
        gateTitle: 'Concurrency, Edge Cases & Scalability',
        questionNumberInGate: 1,
        filePath: 'backend/app/services/billing.py',
        lineRange: 'Lines 50-75',
        codeSnippet: `def deduct_credits(session: Session, user_id: uuid.UUID, amount: int) -> bool:
    user = session.get(User, user_id)
    if user.credits < amount:
        return False
    user.credits -= amount
    session.add(user)
    session.commit()
    return True`,
        prompt: 'Two concurrent API requests call `deduct_credits` with `amount=10` when `user.credits=10`. Both read 10 simultaneously, deduct, and commit, leaving user at 0 instead of rejecting the second request. How do you fix this with `SELECT ... FOR UPDATE` or optimistic concurrency?',
        expectedConcepts: ['Race condition', 'Pessimistic row locking', 'SELECT FOR UPDATE', 'Optimistic concurrency versioning', 'Atomic SQL update'],
        difficulty: 'Extreme',
        timeLimitSec: 90,
      },
      {
        id: 17,
        gateNumber: 4,
        gateTitle: 'Concurrency, Edge Cases & Scalability',
        questionNumberInGate: 2,
        filePath: 'backend/app/middleware/rate_limit.py',
        lineRange: 'Lines 22-48',
        codeSnippet: `async def check_rate_limit(redis: Redis, client_ip: str, limit: int = 60, window: int = 60) -> bool:
    key = f"rate_limit:{client_ip}"
    current = await redis.get(key)
    if current and int(current) >= limit:
        return False
    async with redis.pipeline(transaction=True) as pipe:
        pipe.incr(key)
        pipe.expire(key, window)
        await pipe.execute()
    return True`,
        prompt: 'The fixed window rate-limiter allows a burst of 2x the limit at window boundaries (e.g. 60 requests at 0:59 and 60 requests at 1:00). How do you implement a Sliding Window Log with Redis ZSET or Token Bucket algorithm?',
        expectedConcepts: ['Sliding window rate limit', 'Redis ZSET timestamps', 'Atomic Lua script', 'Token bucket algorithm'],
        difficulty: 'Hard',
        timeLimitSec: 90,
      },
      {
        id: 18,
        gateNumber: 4,
        gateTitle: 'Concurrency, Edge Cases & Scalability',
        questionNumberInGate: 3,
        filePath: 'backend/app/api/routes/webhooks.py',
        lineRange: 'Lines 25-50',
        codeSnippet: `@router.post("/stripe")
async def stripe_webhook(request: Request, session: SessionDep):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    event = stripe.Webhook.construct_event(
        payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
    )
    if event.type == "checkout.session.completed":
        handle_checkout(session, event.data.object)
    return {"status": "success"}`,
        prompt: 'Payment webhooks can be retried multiple times by third-party gateways. Walk me through your idempotency key storage pattern that prevents double fulfillment if two identical webhook payloads arrive 50ms apart.',
        expectedConcepts: ['Idempotency key table', 'Unique constraint on event ID', 'Distributed Redis lock with TTL', 'At-least-once delivery'],
        difficulty: 'Hard',
        timeLimitSec: 90,
      },
      {
        id: 19,
        gateNumber: 4,
        gateTitle: 'Concurrency, Edge Cases & Scalability',
        questionNumberInGate: 4,
        filePath: 'backend/app/main.py',
        lineRange: 'Lines 95-120',
        codeSnippet: `@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Trace logged to telemetry."},
    )`,
        prompt: 'Why should database internal error messages and stack traces NEVER be returned in production `JSONResponse` bodies, and how does your telemetry masking scrub sensitive DB connection strings or PII?',
        expectedConcepts: ['Information leakage / CWE-209', 'OWASP API Security Top 10', 'PII sanitization', 'Structured JSON logging with correlation IDs'],
        difficulty: 'Medium',
        timeLimitSec: 90,
      },
      {
        id: 20,
        gateNumber: 4,
        gateTitle: 'Concurrency, Edge Cases & Scalability',
        questionNumberInGate: 5,
        filePath: 'backend/app/core/celery_app.py',
        lineRange: 'Lines 10-35',
        codeSnippet: `celery_app = Celery("worker", broker=settings.REDIS_URL, backend=settings.REDIS_URL)

celery_app.conf.task_routes = {"app.worker.test_celery": "main-queue"}
celery_app.conf.task_acks_late = True
celery_app.conf.worker_prefetch_multiplier = 1`,
        prompt: 'Explain why `task_acks_late = True` combined with `worker_prefetch_multiplier = 1` is critical when running long-running computer vision or AST-parsing tasks in containerized workers that can be killed by OOM or autoscaling.',
        expectedConcepts: ['Graceful task rescheduling', 'Worker prefetch starvation', 'Late acknowledgements', 'SIGKILL / OOM resilience'],
        difficulty: 'Extreme',
        timeLimitSec: 90,
      },
    ];

    // Mock git audit metrics
    const gitAudit = {
      repository: repoUrl,
      defaultBranch: 'main',
      totalCommits: 148,
      uniqueAuthors: 3,
      topAuthor: 'tiangolo',
      organicCommitCadence: '99.4% Organic (Verified via timestamp and entropy delta)',
      zeroDeltaPasteAnomaly: '0.00% (Clean code writing progression)',
      scannedFilesCount: 42,
      languages: {
        Python: '64.2%',
        TypeScript: '31.5%',
        Docker: '4.3%',
      },
    };

    return NextResponse.json({
      status: 'success',
      session_id: sessionId,
      repo_url: repoUrl,
      git_audit: gitAudit,
      total_questions: questions.length,
      gates: [
        { gateNumber: 1, title: 'Architecture & API Design', questionCount: 5 },
        { gateNumber: 2, title: 'Security & Authentication', questionCount: 5 },
        { gateNumber: 3, title: 'Data Integrity & Database Performance', questionCount: 5 },
        { gateNumber: 4, title: 'Concurrency, Edge Cases & Scalability', questionCount: 5 },
      ],
      questions: questions,
    });
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Failed to scan repository AST' },
      { status: 500 }
    );
  }
}

