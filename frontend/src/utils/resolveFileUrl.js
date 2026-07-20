// Candidate photos are stored as relative paths like "/uploads/photos/xxx.jpg".
// In dev, Vite proxies that straight to the backend. In production, if the
// frontend is deployed separately (e.g. Vercel) from the backend (e.g.
// Render), we need to prefix the backend's origin explicitly.
const API_URL = import.meta.env.VITE_API_URL || "/api";
const BACKEND_ORIGIN = API_URL.replace(/\/api\/?$/, "");

export const resolveFileUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${BACKEND_ORIGIN}${path}`;
};
