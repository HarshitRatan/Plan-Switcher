import fs from "fs/promises";
import path from "path";
import type { User } from "@/app/common/interface";

const filePath = path.join(process.cwd(), "app", "db", "db.json");

export async function readUsers(): Promise<User[]> {
  console.log("FilePath :: ", filePath);
  const fileData = await fs.readFile(filePath, "utf-8");
  return JSON.parse(fileData) as User[];
}

export async function switchUserPlanById(
  userId: number,
  targetIsPrePaid?: boolean,
): Promise<User | null> {
  const users = await readUsers();
  const index = users.findIndex((u) => u.userId === userId);

  if (index === -1) {
    return null;
  }

  users[index] = {
    ...users[index],
    isPrePaid:
      typeof targetIsPrePaid === "boolean"
        ? targetIsPrePaid
        : !users[index].isPrePaid,
  };

  await fs.writeFile(filePath, JSON.stringify(users, null, 2), "utf-8");
  return users[index];
}

export async function getUserById(userId: number): Promise<User | null> {
  const users = await readUsers();
  console.log("Users :: ", users);
  const user = users.find((u) => u.userId === userId);
  return user || null;
}

export async function getAllUsers(): Promise<User[]> {
  return await readUsers();
}
