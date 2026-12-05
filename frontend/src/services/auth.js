/**
 * Local Authentication Store & Validation Service
 */

const STORAGE_KEY_USER = 'agrivision_auth_user';
const STORAGE_KEY_USERS_DB = 'agrivision_registered_users';

export function validateEmail(email) {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).toLowerCase());
}

export function validatePassword(password) {
  return typeof password === 'string' && password.trim().length >= 8;
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCurrentUser(user) {
  try {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  } catch {
    // ignore
  }
}

export function clearCurrentUser() {
  try {
    localStorage.removeItem(STORAGE_KEY_USER);
  } catch {
    // ignore
  }
}

export async function loginUser(email, password) {
  if (!validateEmail(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!validatePassword(password)) {
    throw new Error('Password must be at least 8 characters long.');
  }

  // Check registered users or authenticate
  const users = getStoredUsers();
  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  const userProfile = {
    id: existing ? existing.id : `usr-${Date.now()}`,
    name: existing ? existing.name : email.split('@')[0],
    email: email.toLowerCase(),
    signedInAt: new Date().toISOString(),
  };

  saveCurrentUser(userProfile);
  return userProfile;
}

export async function registerUser(name, email, password) {
  if (!name || name.trim().length < 2) {
    throw new Error('Please provide your full name (at least 2 characters).');
  }
  if (!validateEmail(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!validatePassword(password)) {
    throw new Error('Password must be at least 8 characters long.');
  }

  const users = getStoredUsers();
  const existingIndex = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase());

  const newUser = {
    id: `usr-${Date.now()}`,
    name: name.trim(),
    email: email.toLowerCase(),
    signedInAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    users[existingIndex] = newUser;
  } else {
    users.push(newUser);
  }

  try {
    localStorage.setItem(STORAGE_KEY_USERS_DB, JSON.stringify(users));
  } catch {
    // ignore
  }

  saveCurrentUser(newUser);
  return newUser;
}

export function loginDemoUser() {
  const demo = {
    id: 'usr-demo-agri',
    name: 'Ramesh Patel',
    email: 'ramesh.farmer@agrivision.ai',
    signedInAt: new Date().toISOString(),
    isDemo: true,
  };
  saveCurrentUser(demo);
  return demo;
}

function getStoredUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USERS_DB);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
