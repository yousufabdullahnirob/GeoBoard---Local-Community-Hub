
// A simple localStorage-based auth service for demonstration.
// In a real app, this would be an API call to a backend.

export interface User {
  email: string;
}

const USERS_KEY = 'geoboard_users';
const CURRENT_USER_KEY = 'geoboard_current_user';

// In a real app, do NOT store passwords in plaintext. This is for demo purposes only.
interface StoredUser extends User {
  password_plaintext: string;
}

function getUsers(): StoredUser[] {
  try {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
  } catch (error) {
    console.error("Failed to parse users from localStorage", error);
    return [];
  }
}

function saveUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function signup(email: string, password: string): Promise<{ user?: User; error?: string }> {
  // Simulate network delay
  await new Promise(res => setTimeout(res, 500));
  
  if (!email || !password) {
    return { error: "Email and password are required." };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters long." };
  }

  const users = getUsers();
  const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (existingUser) {
    return { error: "An account with this email already exists." };
  }

  const newUser: StoredUser = { email, password_plaintext: password };
  users.push(newUser);
  saveUsers(users);

  sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
  return { user: { email: newUser.email } };
}

export async function login(email: string, password: string): Promise<{ user?: User; error?: string }> {
  // Simulate network delay
  await new Promise(res => setTimeout(res, 500));

  const users = getUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user || user.password_plaintext !== password) {
    return { error: "Invalid email or password." };
  }
  
  sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  return { user: { email: user.email } };
}

export function logout(): void {
  sessionStorage.removeItem(CURRENT_USER_KEY);
}

export function getCurrentUser(): User | null {
  try {
    const userJson = sessionStorage.getItem(CURRENT_USER_KEY);
    if (!userJson) return null;
    const storedUser: StoredUser = JSON.parse(userJson);
    return { email: storedUser.email };
  } catch (error) {
    console.error("Failed to parse current user from sessionStorage", error);
    return null;
  }
}
