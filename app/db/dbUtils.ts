import type { User } from "@/app/common/interface";

const INITIAL_USERS: User[] = [
  {
    name: "Harshit",
    userId: 1,
    phonenumber: "9415093948",
    isPrePaid: true,
  },
  {
    name: "Puja",
    userId: 2,
    phonenumber: "9451280412",
    isPrePaid: false,
  },
];

const globalForUsers = globalThis as typeof globalThis & {
  __planSwitcherUsers?: User[];
};

function getUsersStore(): User[] {
  if (!globalForUsers.__planSwitcherUsers) {
    globalForUsers.__planSwitcherUsers = INITIAL_USERS.map((user) => ({
      ...user,
    }));
  }
  return globalForUsers.__planSwitcherUsers;
}

export async function readUsers(): Promise<User[]> {
  return getUsersStore().map((user) => ({ ...user }));
}

export async function switchUserPlanById(
  userId: number,
  targetIsPrePaid?: boolean,
): Promise<User | null> {
  const users = getUsersStore();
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

  return { ...users[index] };
}

export async function getUserById(userId: number): Promise<User | null> {
  const users = getUsersStore();
  const user = users.find((u) => u.userId === userId);
  return user ? { ...user } : null;
}

export async function getAllUsers(): Promise<User[]> {
  return await readUsers();
}
