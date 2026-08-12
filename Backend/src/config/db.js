import mongoose from "mongoose";

const DEFAULT_DB_NAME = "buyytech";

const withDatabaseName = (uri, dbName) => {
  const trimmedUri = String(uri || "").trim();
  const selectedDb = String(dbName || DEFAULT_DB_NAME).trim() || DEFAULT_DB_NAME;

  if (!trimmedUri) return "";

  const queryIndex = trimmedUri.indexOf("?");
  const baseUri = queryIndex >= 0 ? trimmedUri.slice(0, queryIndex) : trimmedUri;
  const query = queryIndex >= 0 ? trimmedUri.slice(queryIndex) : "";
  const slashIndex = baseUri.lastIndexOf("/");

  if (slashIndex <= baseUri.indexOf("//") + 1) {
    return `${baseUri}/${selectedDb}${query}`;
  }

  return `${baseUri.slice(0, slashIndex + 1)}${selectedDb}${query}`;
};

const resolveExistingDatabaseName = async (uri, requestedName) => {
  const client = new mongoose.mongo.MongoClient(withDatabaseName(uri, "admin"));
  try {
    await client.connect();
    const result = await client.db().admin().listDatabases({ nameOnly: true });
    const existing = result.databases.find(
      (database) => database.name.toLowerCase() === requestedName.toLowerCase()
    );
    return existing?.name || requestedName;
  } catch {
    return requestedName;
  } finally {
    await client.close().catch(() => undefined);
  }
};

const connectDB = async () => {
  const rawMongoUri = String(process.env.LIVE_MONGO_URI || "").trim();
  const requestedDbName = String(process.env.MONGO_DB_NAME || DEFAULT_DB_NAME).trim() || DEFAULT_DB_NAME;

  if (!rawMongoUri) {
    throw new Error("LIVE_MONGO_URI is required. Set it to mongodb://127.0.0.1:27017/buyytech for local development.");
  }

  const dbName = await resolveExistingDatabaseName(rawMongoUri, requestedDbName);
  const mongoUri = withDatabaseName(rawMongoUri, dbName);
  const connection = await mongoose.connect(mongoUri, { dbName });
  console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
};

export default connectDB;
