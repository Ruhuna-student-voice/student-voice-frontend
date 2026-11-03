const BASE = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api";

async function request(path, options = {}) {
  const token = sessionStorage.getItem("sv_token");
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.errors ? Object.values(data.errors).flat()[0] : data.message;
    throw new Error(msg || "Something went wrong");
  }
  return data;
}

const json = (body) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const sendCode = (p) => request("/verify/send", json(p));
export const checkCode = (p) => request("/verify/check", json(p));
export const submitCase = (formData) =>
  request("/complaints", { method: "POST", body: formData }); // FormData ekata Content-Type danna epa