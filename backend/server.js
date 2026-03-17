require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const supabase = require('./supabase');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Webhook URLs
const N8N_REGISTER_WEBHOOK = process.env.N8N_WEBHOOK_URL_REGISTER;
const N8N_TASK_WEBHOOK = process.env.N8N_WEBHOOK_URL_TASK;
const N8N_BROADCAST_WEBHOOK = process.env.N8N_WEBHOOK_URL_BROADCAST;

app.get('/api/health', (req, res) => res.send('CampusFlow Backend Running'));

// 1. Register Student
app.post('/api/register', async (req, res) => {
  const { name, email, phone } = req.body;
  if (!name || !email || !phone) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // 1. Store in Supabase
    const { data: user, error } = await supabase
      .from('students')
      .insert([{ name, email, phone }])
      .select()
      .single();

    if (error) throw error;

    // 2. Trigger n8n webhook for Registration Confirmation WhatsApp
    if (N8N_REGISTER_WEBHOOK) {
        try {
          await axios.post(N8N_REGISTER_WEBHOOK, {
            name,
            email,
            phone,
            action: 'register_welcome'
          });
        } catch (webhookError) {
          console.error("Failed to trigger registration webhook:", webhookError.message);
          // Let it pass, user is registered
        }
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: 'Registration failed', details: error.message });
  }
});

// 2. Add Deadline / Task
app.post('/api/tasks', async (req, res) => {
  const { title, description, deadline, studentEmail } = req.body;
  if (!title || !deadline || !studentEmail) {
    return res.status(400).json({ error: 'Missing required fields (title, deadline, studentEmail)' });
  }

  try {
    // Fetch student info needed for WhatsApp and Calendar
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('*')
      .eq('email', studentEmail)
      .single();

    if (studentError) {
        throw new Error("Student not found. Please register first.");
    }

    // 1. Store Task in Supabase
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .insert([{ title, description, deadline, student_id: student.id }])
      .select()
      .single();

    if (taskError) throw taskError;

    // 2. Trigger n8n webhook for Google Calendar & WhatsApp Reminder
    if (N8N_TASK_WEBHOOK) {
        try {
            await axios.post(N8N_TASK_WEBHOOK, {
                taskId: task.id,
                title,
                description,
                deadline,
                studentInfo: {
                    name: student.name,
                    email: student.email,
                    phone: student.phone
                }
            });
        } catch (webhookError) {
            console.error("Failed to trigger task webhook:", webhookError.message);
        }
    }

    res.json({ success: true, task });
  } catch (error) {
    console.error("Task creation error:", error);
    res.status(500).json({ error: 'Failed to create task', details: error.message });
  }
});

// 3. Summarize Notice & Broadcast
app.post('/api/summarize', async (req, res) => {
  const { noticeText } = req.body;
  if (!noticeText) {
    return res.status(400).json({ error: 'Missing noticeText' });
  }

  // We rely entirely on n8n to connect to the AI model and broadcast it.
  // We simply pass the notice text to the n8n webhook workflow.
  try {
      if (!N8N_BROADCAST_WEBHOOK) {
         return res.status(500).json({ error: 'N8N Broadcast Webhook URL not configured in .env' });
      }

      // 1. Store notice in Supabase
      const { data: notice, error: noticeError } = await supabase
        .from('notices')
        .insert([{ text: noticeText }])
        .select()
        .single();
      
      if (noticeError) {
          console.warn("Notice Supabase Insert Failed, continuing to broadcast", noticeError);
      }

      // 2. Trigger n8n webhook
      const webhookResponse = await axios.post(N8N_BROADCAST_WEBHOOK, {
        noticeText,
        noticeId: notice?.id || 'unknown'
      });

      res.json({ 
          success: true, 
          message: 'Notice broadcast triggered',
          webhook_response: webhookResponse.data 
      });

  } catch (error) {
     console.error("Summarize error:", error);
     res.status(500).json({ error: 'Summarization broadcast failed', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
