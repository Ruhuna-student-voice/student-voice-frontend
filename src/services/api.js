/*// axios is a tool to send requests to the backend
import axios from 'axios';

// TEMP: true = use fake AI answers (no backend needed). Set to false when Laravel is ready
const USE_MOCK_AI = true;

// Create one axios object with the backend address
const api = axios.create({
  // Use the address from .env, or localhost if it is missing
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
});

// Ask Laravel to send an OTP email
export const sendOtp = (data) => api.post('/otp/send', data);
// Ask Laravel to check the OTP
export const verifyOtp = (data) => api.post('/otp/verify', data);

// ---------- FAKE AI (only for testing the UI) ----------

// Words that hint at each category
const KEYWORDS = {
  'Campus Facilities & Hostels': ['hostel', 'water', 'washroom', 'room', 'canteen', 'leak', 'electricity'],
  'Academic & Examinations': ['exam', 'marks', 'result', 'lecturer', 'grade', 'assignment', 'paper'],
  'Financial & Fees': ['fee', 'payment', 'scholarship', 'bursary', 'refund', 'mahapola'],
  'Harassment & Discipline': ['harass', 'ragging', 'bully', 'threat', 'abuse', 'discipline'],
  'Library & IT Services': ['library', 'wifi', 'internet', 'lms', 'computer', 'portal'],
};

// Pick a category by counting matching words
const mockCategory = (description) => {
  // Lower case text so matching is easy
  const text = description.toLowerCase();
  // Start with "Other" and a score of 0
  let best = 'Other';
  let bestScore = 0;
  // Check every category
  Object.entries(KEYWORDS).forEach(([cat, words]) => {
    // Count how many of its words appear in the text
    const score = words.filter((w) => text.includes(w)).length;
    // Keep the category with the highest score
    if (score > bestScore) { best = cat; bestScore = score; }
  });
  // Wait 1 second to look like a real AI call, then return the answer
  return new Promise((res) => setTimeout(() => res({ data: { category: best } }), 1000));
};

// Make a short title and summary from the description
const mockSummary = (description) => {
  // Remove extra spaces
  const clean = description.replace(/\s+/g, ' ').trim();
  // Title = first 8 words
  const title = clean.split(' ').slice(0, 8).join(' ');
  // Summary = first 180 characters
  const summary = clean.length > 180 ? clean.slice(0, 180) + '...' : clean;
  // Wait 1 second, then return the answer
  return new Promise((res) => setTimeout(() => res({ data: { title, summary } }), 1000));
};

// Ask AI to pick a category (real backend or fake)
export const suggestCategory = (description) =>
  USE_MOCK_AI ? mockCategory(description) : api.post('/ai/suggest-category', { description });

// Ask AI to make a title and summary (real backend or fake)
export const summarizeCase = (description) =>
  USE_MOCK_AI ? mockSummary(description) : api.post('/ai/summarize', { description });

// Send a chat message to the chatbot
export const chatbot = (message) => api.post('/ai/chat', { message });



// Send the final case (with file) to Laravel (real backend or fake)
export const submitCase = (formData) => {
  // TEMP: fake submit so the UI can be tested without Laravel
  if (USE_MOCK_AI) {
    // Make a fake reference number like "GRV-2026-48213"
    const ref = `GRV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    // Wait 1 second to look like a real request, then return the answer
    return new Promise((res) => setTimeout(() => res({ data: { reference: ref } }), 1000));
  }
  // Real request: formData can hold a file, so we set this header
  return api.post('/cases', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};*/

// axios is a tool to send requests to the backend
import axios from 'axios';

// Create one axios object with the backend address
const api = axios.create({
  // Use the address from .env (VITE_API_URL), or localhost if it is missing
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  // Tell Laravel we want JSON back (so errors come as JSON, not as a web page)
  headers: { Accept: 'application/json' },
});

// BEFORE every request: add the token (if we have one) so Laravel knows who the student is
api.interceptors.request.use((config) => {
  // the token was saved in the OTP page after the code was correct
  const token = sessionStorage.getItem('sv_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AFTER every response:
api.interceptors.response.use(
  // success: give the pages only the data (so the pages can write res.token, res.reference ...)
  (res) => res.data,
  // error: turn it into a normal Error with a message the page can show
  (err) => {
    const data = err.response?.data;
    // Laravel sends validation errors like { errors: { field: ['message'] } }, take the first message
    const firstError = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
    // use the validation message, else the normal message, else a "server is down" message
    const message = firstError || data?.message || 'Cannot reach the server. Please try again.';
    return Promise.reject(new Error(message));
  }
);

// ---------- Step 1 + 2: OTP ----------
// Ask Laravel to send an OTP email
export const sendCode = (data) => api.post('/verify/send', data);
// Ask Laravel to check the OTP (the answer has the token)
export const checkCode = (data) => api.post('/verify/check', data);

// ---------- Step 3: AI summary ----------
// Ask the AI for a short summary of the case. Answer: { summary }
export const summarizeCase = (description) => api.post('/ai/summarize', { description });

// ---------- Step 4: submit ----------
// Send the final case (with files) to Laravel. Answer: { reference, qr }
// formData holds files, and axios sets the multipart header by itself
export const submitCase = (formData) => api.post('/cases', formData);