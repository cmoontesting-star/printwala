import fs from "fs";
import path from "path";
import crypto from "crypto";
import { cookies } from "next/headers";

const getDbPath = () => path.join(process.cwd(), "src", "data", "db.json");

// Read from JSON database
export const readDb = () => {
  const filePath = getDbPath();
  try {
    if (!fs.existsSync(filePath)) {
      return { products: [], categories: [], users: [], sessions: [] };
    }
    const data = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(data);
    return {
      products: parsed.products || [],
      categories: parsed.categories || [],
      users: parsed.users || [],
      sessions: parsed.sessions || []
    };
  } catch (error) {
    console.error("Error reading database:", error);
    return { products: [], categories: [], users: [], sessions: [] };
  }
};

// Write to JSON database
export const writeDb = (data) => {
  const filePath = getDbPath();
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error("Error writing database:", error);
    return false;
  }
};

// Hash password with salt
export const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return { salt, hash };
};

// Verify hashed password
export const verifyPassword = (password, salt, originalHash) => {
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return hash === originalHash;
};

// Helper to resolve currently logged-in user from session cookie
export const getSessionUser = async () => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("session-token")?.value;
    if (!token) return null;

    const db = readDb();
    const activeSession = db.sessions.find(
      (s) => s.token === token && new Date(s.expiresAt) > new Date()
    );
    if (!activeSession) return null;

    const user = db.users.find((u) => u.id === activeSession.userId);
    if (!user) return null;

    // Return user without password fields
    const { passwordHash, passwordSalt, ...safeUser } = user;
    return safeUser;
  } catch (error) {
    console.error("Error checking session user:", error);
    return null;
  }
};
