export async function fetchUserSession() {
  try {
    const res = await fetch("http://localhost:6543/api/me", { credentials: "include" });
    if (res.ok) {
      const session = await res.json();
      return session.user ?? null;
    }
    return null;
  } catch {
    return null;
  }
}