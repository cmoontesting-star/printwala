import mongoose from "mongoose";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null, usingFallback: false };
}

// ─── Local JSON Fallback ───────────────────────────────────────────────────────

const dbPath = join(process.cwd(), "src", "data", "db.json");

function readDb() {
  try {
    if (!existsSync(dbPath)) {
      return { products: [], categories: [], users: [], sessions: [], orders: [] };
    }
    const data = JSON.parse(readFileSync(dbPath, "utf8"));
    if (!data.orders) data.orders = [];
    return data;
  } catch {
    return { products: [], categories: [], users: [], sessions: [], orders: [] };
  }
}

function writeDb(data) {
  try {
    const dir = join(process.cwd(), "src", "data");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Local DB write failed:", err);
  }
}

function newId(prefix) {
  return prefix + "_" + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

// Fallback model implementations (plain objects mimicking Mongoose API)
export const LocalModels = {
  Product: {
    find: async (query = {}, options = {}) => {
      const db = readDb();
      let res = db.products || [];
      if (query.category) {
        res = res.filter(p => p.category?.toLowerCase() === query.category.toLowerCase());
      }
      // Sort by createdAt descending by default
      res = [...res].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.map(p => ({ ...p, _id: p._id || newId("p") }));
    },
    findOne: async (query = {}) => {
      const db = readDb();
      const list = (db.products || []).map(p => ({ ...p, _id: p._id || newId("p") }));
      if (query._id) return list.find(p => p._id === query._id) || null;
      return null;
    },
    countDocuments: async () => (readDb().products || []).length,
    create: async (data) => {
      const db = readDb();
      if (!db.products) db.products = [];
      const doc = { _id: newId("p"), ...data, createdAt: new Date(), updatedAt: new Date() };
      db.products.push(doc);
      writeDb(db);
      return doc;
    },
    insertMany: async (docs) => {
      const db = readDb();
      if (!db.products) db.products = [];
      const created = docs.map(d => ({ _id: newId("p"), ...d, createdAt: new Date(), updatedAt: new Date() }));
      db.products.push(...created);
      writeDb(db);
      return created;
    },
    findByIdAndDelete: async (id) => {
      const db = readDb();
      if (!db.products) return null;
      const idx = db.products.findIndex(p => p._id === id);
      if (idx === -1) return null;
      const [deleted] = db.products.splice(idx, 1);
      writeDb(db);
      return deleted;
    },
    findByIdAndUpdate: async (id, data, options = {}) => {
      const db = readDb();
      if (!db.products) return null;
      const idx = db.products.findIndex(p => p._id === id);
      if (idx === -1) return null;
      db.products[idx] = { ...db.products[idx], ...data, updatedAt: new Date() };
      writeDb(db);
      return db.products[idx];
    }
  },

  Category: {
    find: async (query = {}) => {
      const db = readDb();
      const res = (db.categories || []).map(c => ({ ...c, _id: c._id || newId("c") }));
      // Sort alphabetically by name
      return res.sort((a, b) => a.name.localeCompare(b.name));
    },
    findOne: async (query = {}) => {
      const db = readDb();
      const list = (db.categories || []).map(c => ({ ...c, _id: c._id || newId("c") }));
      if (query.name?.$regex) return list.find(c => query.name.$regex.test(c.name)) || null;
      if (query.name) return list.find(c => c.name?.toLowerCase() === query.name.toLowerCase()) || null;
      return null;
    },
    countDocuments: async () => (readDb().categories || []).length,
    create: async (data) => {
      const db = readDb();
      if (!db.categories) db.categories = [];
      const doc = { _id: newId("c"), ...data, createdAt: new Date(), updatedAt: new Date() };
      db.categories.push(doc);
      writeDb(db);
      return doc;
    },
    insertMany: async (docs) => {
      const db = readDb();
      if (!db.categories) db.categories = [];
      const created = docs.map(d => ({ _id: newId("c"), ...d, createdAt: new Date(), updatedAt: new Date() }));
      db.categories.push(...created);
      writeDb(db);
      return created;
    },
    findByIdAndDelete: async (id) => {
      const db = readDb();
      if (!db.categories) return null;
      const idx = db.categories.findIndex(c => c._id === id);
      if (idx === -1) return null;
      const [deleted] = db.categories.splice(idx, 1);
      writeDb(db);
      return deleted;
    },
    findByIdAndUpdate: async (id, data, options = {}) => {
      const db = readDb();
      if (!db.categories) return null;
      const idx = db.categories.findIndex(c => c._id === id);
      if (idx === -1) return null;
      db.categories[idx] = { ...db.categories[idx], ...data, updatedAt: new Date() };
      writeDb(db);
      return db.categories[idx];
    }
  },

  Design: {
    find: async (query = {}) => {
      const db = readDb();
      const res = (db.designs || []).map(d => ({ ...d, _id: d._id || newId("d") }));
      return res;
    },
    findOne: async (query = {}) => {
      const db = readDb();
      const list = (db.designs || []).map(d => ({ ...d, _id: d._id || newId("d") }));
      if (query._id) return list.find(d => d._id === query._id) || null;
      return null;
    },
    countDocuments: async () => (readDb().designs || []).length,
    create: async (data) => {
      const db = readDb();
      if (!db.designs) db.designs = [];
      const doc = { _id: newId("d"), ...data, createdAt: new Date(), updatedAt: new Date() };
      db.designs.push(doc);
      writeDb(db);
      return doc;
    },
    findByIdAndDelete: async (id) => {
      const db = readDb();
      if (!db.designs) return null;
      const idx = db.designs.findIndex(d => d._id === id);
      if (idx === -1) return null;
      const [deleted] = db.designs.splice(idx, 1);
      writeDb(db);
      return deleted;
    }
  },

  User: {
    findOne: async (query = {}) => {
      const db = readDb();
      const list = db.users || [];
      if (query.email) return list.find(u => u.email?.toLowerCase() === query.email.toLowerCase()) || null;
      if (query._id) return list.find(u => u._id === query._id) || null;
      return null;
    },
    findById: async (id) => {
      const db = readDb();
      const list = db.users || [];
      return list.find(u => u._id === String(id)) || null;
    },
    countDocuments: async () => (readDb().users || []).length,
    create: async (data) => {
      const db = readDb();
      if (!db.users) db.users = [];
      const doc = { _id: newId("u"), ...data, createdAt: new Date(), updatedAt: new Date() };
      db.users.push(doc);
      writeDb(db);
      return doc;
    }
  },

  Session: {
    findOne: async (query = {}) => {
      const db = readDb();
      const list = db.sessions || [];
      if (query.token) return list.find(s => s.token === query.token) || null;
      return null;
    },
    create: async (data) => {
      const db = readDb();
      if (!db.sessions) db.sessions = [];
      const doc = { _id: newId("s"), ...data, createdAt: new Date(), updatedAt: new Date() };
      db.sessions.push(doc);
      writeDb(db);
      return doc;
    },
    deleteOne: async (query = {}) => {
      const db = readDb();
      if (!db.sessions) return { deletedCount: 0 };
      const idx = db.sessions.findIndex(s => s.token === query.token);
      if (idx === -1) return { deletedCount: 0 };
      db.sessions.splice(idx, 1);
      writeDb(db);
      return { deletedCount: 1 };
    }
  },

  Order: {
    find: async (query = {}) => {
      const db = readDb();
      let res = db.orders || [];
      // Sort by createdAt descending by default
      res = [...res].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.map(o => ({ ...o, _id: o._id || newId("o") }));
    },
    findById: async (id) => {
      const db = readDb();
      const list = (db.orders || []).map(o => ({ ...o, _id: o._id || newId("o") }));
      return list.find(o => o._id === id) || null;
    },
    create: async (data) => {
      const db = readDb();
      if (!db.orders) db.orders = [];
      const doc = { _id: newId("o"), ...data, createdAt: new Date(), updatedAt: new Date() };
      db.orders.push(doc);
      writeDb(db);
      return doc;
    },
    findByIdAndDelete: async (id) => {
      const db = readDb();
      if (!db.orders) return null;
      const idx = db.orders.findIndex(o => o._id === id);
      if (idx === -1) return null;
      const [deleted] = db.orders.splice(idx, 1);
      writeDb(db);
      return deleted;
    },
    findByIdAndUpdate: async (id, data, options = {}) => {
      const db = readDb();
      if (!db.orders) return null;
      const idx = db.orders.findIndex(o => o._id === id);
      if (idx === -1) return null;
      db.orders[idx] = { ...db.orders[idx], ...data, updatedAt: new Date() };
      writeDb(db);
      return db.orders[idx];
    }
  }
};

// ─── Seed local DB if empty ────────────────────────────────────────────────────

async function seedLocalDb() {
  const db = readDb();
  let changed = false;

  if (!db.categories || db.categories.length === 0) {
    db.categories = [
      { _id: newId("c"), name: "T-Shirts", colorClass: "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white", borderClass: "hover:border-blue-500 hover:shadow-blue-50/50", createdAt: new Date(), updatedAt: new Date() },
      { _id: newId("c"), name: "Hoodies", colorClass: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white", borderClass: "hover:border-emerald-500 hover:shadow-emerald-50/50", createdAt: new Date(), updatedAt: new Date() },
      { _id: newId("c"), name: "Mugs", colorClass: "bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white", borderClass: "hover:border-amber-500 hover:shadow-amber-50/50", createdAt: new Date(), updatedAt: new Date() },
      { _id: newId("c"), name: "Bags", colorClass: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white", borderClass: "hover:border-indigo-500 hover:shadow-indigo-50/50", createdAt: new Date(), updatedAt: new Date() }
    ];
    changed = true;
  }

  if (!db.products || db.products.length === 0) {
    const cats = db.categories;
    db.products = [
      { _id: newId("p"), name: "Black Round Neck T-Shirt", price: 499, image: "/assets/tshirt2.jpg", category: "T-Shirts", description: "High-quality, durable round neck cotton T-shirt.", createdAt: new Date(), updatedAt: new Date() },
      { _id: newId("p"), name: "Custom Printed Hoodie", price: 999, image: "/assets/hoodie.jpg", category: "Hoodies", description: "Warm and cozy premium printed hoodie.", createdAt: new Date(), updatedAt: new Date() },
      { _id: newId("p"), name: "Custom Ceramic Coffee Mug", price: 299, image: "/assets/tshirt1.png", category: "Mugs", description: "Premium quality printed ceramic coffee mug.", createdAt: new Date(), updatedAt: new Date() },
    ];
    changed = true;
  }

  if (!db.users || db.users.length === 0) {
    db.users = [
      { _id: newId("u"), name: "Admin", email: "admin@printwala.com", passwordSalt: "63da3e4e1b888fdf968641356f936720", passwordHash: "fdba332f3f16236118b61d35d894da26f7038c988d793db37473820ca43e88a9b02dae8bcc05a84e930a6a7b6afcfefbb97a0db5a58493f2d49eb8d2bac88cbf", role: "admin", createdAt: new Date(), updatedAt: new Date() }
    ];
    changed = true;
  }

  if (!db.designs || db.designs.length === 0) {
    db.designs = [
      { _id: newId("d"), name: "Lightning Bolt", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png", createdAt: new Date(), updatedAt: new Date() },
      { _id: newId("d"), name: "Flame Mascot", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png", createdAt: new Date(), updatedAt: new Date() },
      { _id: newId("d"), name: "Streetwear Skull", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png", createdAt: new Date(), updatedAt: new Date() },
      { _id: newId("d"), name: "Retro Badge", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png", createdAt: new Date(), updatedAt: new Date() }
    ];
    changed = true;
  }

  if (changed) writeDb(db);
}

// ─── Connection ────────────────────────────────────────────────────────────────

export async function dbConnect() {
  // If already using fallback, return immediately
  if (cached.usingFallback) {
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    }).then(async (mongooseInstance) => {
      console.log("\x1b[32m%s\x1b[0m", "✅ MongoDB Atlas connected successfully");
      await seedMongoDb(mongooseInstance);
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    cached.usingFallback = true;
    console.error("\x1b[31m%s\x1b[0m", "❌ MongoDB connection failed — using local JSON fallback");
    console.error("   Reason:", e.message);
    await seedLocalDb();
  }

  return cached.conn;
}

// Check if we should use local models
export function isUsingFallback() {
  return cached.usingFallback === true;
}

// ─── MongoDB seed ──────────────────────────────────────────────────────────────

async function seedMongoDb(mongooseInstance) {
  try {
    const Product = mongooseInstance.models.Product || mongooseInstance.model("Product", new mongooseInstance.Schema({
      name: String, price: Number, image: String, category: String, description: String
    }, { timestamps: true }));

    const Category = mongooseInstance.models.Category || mongooseInstance.model("Category", new mongooseInstance.Schema({
      name: String, colorClass: String, borderClass: String, svgIcon: String
    }, { timestamps: true }));

    const User = mongooseInstance.models.User || mongooseInstance.model("User", new mongooseInstance.Schema({
      name: String, email: String, passwordSalt: String, passwordHash: String, role: String
    }, { timestamps: true }));

    const Design = mongooseInstance.models.Design || mongooseInstance.model("Design", new mongooseInstance.Schema({
      name: String, image: String
    }, { timestamps: true }));

    const catCount = await Category.countDocuments();
    if (catCount === 0) {
      console.log("Seeding default categories...");
      await Category.insertMany([
        { name: "T-Shirts", colorClass: "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white", borderClass: "hover:border-blue-500 hover:shadow-blue-50/50" },
        { name: "Hoodies", colorClass: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white", borderClass: "hover:border-emerald-500 hover:shadow-emerald-50/50" },
        { name: "Mugs", colorClass: "bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white", borderClass: "hover:border-amber-500 hover:shadow-amber-50/50" },
        { name: "Bags", colorClass: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white", borderClass: "hover:border-indigo-500 hover:shadow-indigo-50/50" }
      ]);
    }

    const prodCount = await Product.countDocuments();
    if (prodCount === 0) {
      console.log("Seeding default products...");
      await Product.insertMany([
        { name: "Black Round Neck T-Shirt", price: 499, image: "/assets/tshirt2.jpg", category: "T-Shirts", description: "High-quality, durable round neck cotton T-shirt." },
        { name: "Custom Printed Hoodie", price: 999, image: "/assets/hoodie.jpg", category: "Hoodies", description: "Warm and cozy premium printed hoodie." },
        { name: "Custom Ceramic Coffee Mug", price: 299, image: "/assets/tshirt1.png", category: "Mugs", description: "Premium quality printed ceramic coffee mug." },
      ]);
    }

    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log("Seeding default admin user...");
      await User.create({
        name: "Admin",
        email: "admin@printwala.com",
        passwordSalt: "63da3e4e1b888fdf968641356f936720",
        passwordHash: "fdba332f3f16236118b61d35d894da26f7038c988d793db37473820ca43e88a9b02dae8bcc05a84e930a6a7b6afcfefbb97a0db5a58493f2d49eb8d2bac88cbf",
        role: "admin"
      });
    }

    const designCount = await Design.countDocuments();
    if (designCount === 0) {
      console.log("Seeding default designs...");
      await Design.insertMany([
        { name: "Lightning Bolt", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png" },
        { name: "Flame Mascot", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png" },
        { name: "Streetwear Skull", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png" },
        { name: "Retro Badge", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png" }
      ]);
    }
  } catch (err) {
    console.error("MongoDB seed error:", err);
  }
}
