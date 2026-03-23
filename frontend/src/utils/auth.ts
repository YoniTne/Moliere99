export async function fetchUserSession() {
  try {
    const apiUrl = import.meta.env.PUBLIC_API_URL || "http://192.168.1.194:6543";
    const res = await fetch(`${apiUrl}/api/me`, { credentials: "include" });
    if (res.ok) {
      const session = await res.json();
      return session.user ?? null;
    }
    return null;
  } catch {
    return null;
  }
}
