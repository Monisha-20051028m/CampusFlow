# CampusFlow Setup Instructions

You have successfully generated the foundational code for CampusFlow.

## Prerequisites
1. Create a Supabase Project. Create two tables:
   - `students`: columns `id`, `name`, `email` (unique), `phone`, `created_at`
   - `tasks`: columns `id`, `title`, `description`, `deadline`, `student_id` (foreign key)
   - `notices`: columns `id`, `text`, `created_at`
2. Disable Row Level Security (RLS) on these tables temporarily for the demo, or set them up appropriately.
3. Configure your n8n (Cloud or local) with 3 Webhook nodes. See the provided `n8n_webhooks_guide.md` artifact for payload structures.
4. Set up Twilio Sandbox for WhatsApp and authenticate Google Calendar in your n8n instance.

## Configure Environment Variables

1. Open `backend/.env`
2. Replace the placeholders with your actual keys:

```ini
PORT=5000
SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
N8N_WEBHOOK_URL_REGISTER=https://your-n8n.com/webhook/register
N8N_WEBHOOK_URL_TASK=https://your-n8n.com/webhook/task
N8N_WEBHOOK_URL_BROADCAST=https://your-n8n.com/webhook/broadcast
```

## Running the Application

Open two separate terminal windows:

**Terminal 1 (Backend):**
```bash
cd backend
npm install
node server.js
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm install
npm run dev
```

Then, open `http://localhost:5173` in your browser.
