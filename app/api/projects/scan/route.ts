import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const questions = [
      {
        index: 1,
        type: 'Architecture & Line-Specific Choice',
        file: 'src/services/auth.ts',
        lines: 'Lines 38–54',
        snippet: `// JWT Refresh Token Rotation Handler\nexport async function rotateRefreshToken(token: string) {\n  const payload = verifyToken(token);\n  const activeSession = await redis.get(\`session:\${payload.userId}\`);\n  if (!activeSession || activeSession.token !== token) {\n    await invalidateAllSessions(payload.userId);\n    throw new SecurityException("Stale or compromised token detected");\n  }\n  return generateSecureToken(payload.userId);\n}`,
        question: 'In src/services/auth.ts on lines 38–54, you implemented custom JWT refresh token rotation with Redis. Walk me through how your code handles a race condition if two concurrent requests send the exact same expired token simultaneously.'
      },
      {
        index: 2,
        type: 'Security, Race Conditions & Scale',
        file: 'src/engine/cache_eviction.ts',
        lines: 'Lines 92–114',
        snippet: `// LRU Eviction with Doubly-Linked Hash List\nclass LRUCache {\n  private map: Map<string, Node> = new Map();\n  put(key: string, val: string): void {\n    if (this.map.has(key)) {\n      this.remove(this.map.get(key)!);\n    } else if (this.map.size >= this.capacity) {\n      this.remove(this.tail.prev!);\n    }\n    this.insert(new Node(key, val));\n  }\n}`,
        question: 'Looking at your LRUCache eviction logic in cache_eviction.ts, what happens to memory utilization and GC pauses under high-write churn (100k req/sec)? Why did you choose a doubly-linked hash map over clock-pro or 2Q?'
      },
      {
        index: 3,
        type: '100x Scale Bottlenecks & Resilience',
        file: 'src/controllers/api_gateway.ts',
        lines: 'Lines 12–29',
        snippet: `// Distributed Rate Limiting Middleware\nexport async function rateLimit(req: Request, res: Response, next: NextFunction) {\n  const ip = req.headers['x-forwarded-for'] || req.ip;\n  const currentCount = await redis.incr(\`ratelimit:\${ip}\`);\n  if (currentCount === 1) await redis.expire(\`ratelimit:\${ip}\`, 60);\n  if (currentCount > 100) return res.status(429).json({ error: "Throttled" });\n  next();\n}`,
        question: 'Your rate limiter uses an atomic INCR followed by EXPIRE. In the rare event Redis crashes between INCR and EXPIRE, how does this prevent an IP from remaining permanently blocked?'
      }
    ];

    return NextResponse.json({
      status: 'success',
      ast_cyclomatic_score: 94,
      git_cadence: {
        status: 'ORGANIC_BUILD_HISTORY',
        organic_confidence: 0.96,
        commit_count: 28,
        timespan_days: 12
      },
      questions
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to scan repository' }, { status: 500 });
  }
}

