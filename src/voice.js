import { BASE, staffHeaders } from "./api";
export async function voice(path, data) {
  const res = await fetch(BASE + "/voice/" + path, {
    method: data ? "POST" : "GET",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(path === "assist"
        ? { Authorization: "Bearer " + sessionStorage.sv_token }
        : staffHeaders()),
    },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw Error(json.message || "Please sign in again.");
  return json;
}
