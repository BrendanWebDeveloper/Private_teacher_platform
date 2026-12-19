import bcrypt from "bcryptjs";

const COST = 12;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, COST);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * A real hash to compare against when the email doesn't exist, so a failed
 * login takes the same time whether or not the account exists.
 */
export const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", COST);
