/** Small single-instance deployment; no environment-variable proliferation. */
export const DATABASE_POLICY = Object.freeze({
  connectTimeoutMS: 5_000, serverSelectionTimeoutMS: 5_000, socketTimeoutMS: 5_000,
  waitQueueTimeoutMS: 2_000, maxPoolSize: 10, minPoolSize: 0,
  startupMilliseconds: 15_000, operationMilliseconds: 5_000,
  transactionMilliseconds: 10_000, cleanupMilliseconds: 2_000,
  maxCommitTimeMS: 2_000, readinessFreshMilliseconds: 15_000,
  monitorMilliseconds: 5_000,
});
