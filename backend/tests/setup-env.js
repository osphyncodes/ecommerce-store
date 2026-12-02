process.env.JWT_SECRET = "test-secret-for-local-jest-suite";
process.env.DB_DIALECT = "sqlite";
process.env.DB_STORAGE = ":memory:";
process.env.NODE_ENV = "test";
