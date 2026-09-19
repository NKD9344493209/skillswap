// runs before each test file: test env + secrets that don't need a real .env
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
// tests use a throwaway database; mongodb-memory-server works too if you prefer
process.env.MONGO_URI_TEST = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/skillswap_test';
