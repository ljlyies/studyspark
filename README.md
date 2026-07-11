# StudySpark — static site (GitHub Pages)

This is your "FA Project" site with the Python/Flask backend removed and the
AI tutor chat pointed at n8n instead. Plain HTML/CSS/JS, no build step.

**What changed from your original project:**
- `script.js` no longer calls `http://localhost:5000/api/tutor` (that was
  your Flask backend, which GitHub Pages can't run). It now calls
  `N8N_WEBHOOK_URL` from `config.js` directly from the browser.
- Added `config.js` — the one file you edit with your real webhook URL.
- `app.py`, `requirements.txt`, `.venv`, and `.env` are **not included** here
  — they belonged to the old Flask backend and aren't needed anymore. Do not
  upload your old `.env` to GitHub; it has real API keys in it.
- `contact.js` and `resources.js` were untouched — they don't call any
  backend, so nothing to change there.

## Deploy to GitHub Pages

1. Create a repo on GitHub (or reuse `study-spark-ai` if you want to replace
   what's there).
2. Use **"uploading an existing file"** on the repo page, and drag in every
   file in this folder — `index.html`, `about.html`, `choose-path.html`,
   `tutor.html`, `study-resources.html`, `contact.html`, `styles.css`,
   `script.js`, `resources.js`, `contact.js`, `config.js` — all at once, then
   **Commit changes**.
3. **Settings → Pages → Build and deployment → Source** → "Deploy from a
   branch" → branch `main`, folder `/ (root)` → **Save**.
4. Your live URL shows up on that same Pages screen after ~1–2 minutes.

## Wiring up n8n

Open `config.js` and paste in your n8n **Production** webhook URL:
```js
const N8N_WEBHOOK_URL = 'https://your-n8n-instance.com/webhook/study-tutor';
```

### What your n8n workflow receives
When a student asks something on the tutor page, it POSTs this JSON:
```json
{
  "question": "what the student typed",
  "subject": "Programming | Business | Mathematics | Science | English | Cybersecurity",
  "documents": [ { "name": "...", "content": "..." } ],
  "intent": "general"
}
```
`documents` comes from anything the student has saved to `localStorage` on
this device — it'll usually be an empty array unless you build that upload
feature out further.

### What your n8n workflow must return
The chat reads `response` from the JSON reply (matching your original
Flask backend's shape), but also accepts `reply`, `output`, or `text` if
that's easier for your AI node to produce:
```json
{ "response": "the tutor's answer here" }
```

### Building the workflow itself
Same shape as before:
1. **Webhook** node — POST, path like `study-tutor`, Respond = "Using
   Respond to Webhook Node". Set **Allowed Origins (CORS)** to your GitHub
   Pages URL once you're ready to publish.
2. A **Switch** (or **IF**) node on `{{ $json.body.subject }}` if you want
   different system prompts per subject — or skip this and just pass the
   subject straight into one shared prompt.
3. An **AI Agent** node (OpenAI/Anthropic/Gemini credential — you already
   have API keys for a couple of these from the old `.env`). System prompt
   idea:
   ```
   You are a patient tutor for {{ $json.body.subject }}. The student asked:
   {{ $json.body.question }}. Explain clearly and check their intent
   ({{ $json.body.intent }}) — if it's "detailed" go deeper, if "example"
   lead with a worked example.
   ```
4. **Respond to Webhook** node, body:
   ```json
   { "response": "{{ $json.output }}" }
   ```
   (check your AI node's actual output field name — might be `text` instead
   of `output`)
5. Toggle **Publish**/Active on, copy the **Production URL**, paste into
   `config.js`, commit, done.

### Optional: shared-secret header
Same idea as before — add an **IF** node after the Webhook checking
`{{ $json.headers['x-chat-secret'] }}` equals a string you make up, and set
`CHAT_SHARED_SECRET` in `config.js` to match. Filters out drive-by bots
hitting your public URL.

## Local preview
```
python3 -m http.server 8000
```
then visit `http://localhost:8000`.
