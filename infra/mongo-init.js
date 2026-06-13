db = db.getSiblingDB("portfolio_manager");

// User accounts (email is unique).
db.users.createIndex({ email: 1 }, { unique: true });

// Fast lookup of latest portfolio snapshot per user.
db.portfolio_snapshots.createIndex({ user_id: 1, snapshot_date: -1 });
