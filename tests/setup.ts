// Minimal, valid env so lib/config/env.ts's zod validation passes in tests
// that import modules depending on it (token/session services). Tests never
// actually connect to this DATABASE_URL.
process.env.DATABASE_URL ??= "postgres://test:test@localhost:5432/ai_marketing_platform_test";
process.env.JWT_ACCESS_SECRET ??= "test-secret-test-secret-test-secret-test-secret";
process.env.JWT_ACCESS_TTL ??= "15m";
process.env.JWT_REFRESH_TTL ??= "30d";
process.env.NODE_ENV ??= "test";
