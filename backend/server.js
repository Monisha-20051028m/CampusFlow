require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const supabase = require('./supabase');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware - ORDER MATTERS
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`\n[${timestamp}] ${req.method} ${req.path}`);
  if (Object.keys(req.body).length > 0) {
    console.log('Body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

// Webhook URLs
const N8N_REGISTER_WEBHOOK = process.env.N8N_WEBHOOK_URL_REGISTER;
const N8N_TASK_WEBHOOK = process.env.N8N_WEBHOOK_URL_TASK;

// ✅ HEALTH CHECK
app.get('/api/health', (req, res) => {
  res.json({ status: 'CampusFlow Backend Running', timestamp: new Date().toISOString() });
});

// ✅ DEMO REGISTRATION (no DB required)
app.post('/api/demo/register', (req, res) => {
  const { name, email, phone } = req.body;
  
  if (!name || !email || !phone) {
    return res.status(400).json({ error: 'Missing required fields: name, email, phone' });
  }
  
  console.log(`[DEMO] Registering: ${name} (${email})`);
  
  res.json({
    success: true,
    user: {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      phone,
      created_at: new Date().toISOString()
    },
    message: 'Demo registration successful (data not persisted)'
  });
});

// ✅ REGISTER STUDENT
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    
    if (!name || !email || !phone) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing fields', 
        required: ['name', 'email', 'phone'] 
      });
    }

    console.log(`[REGISTER] Inserting student: ${email}`);
    
    const { data: user, error } = await supabase
      .from('students')
      .insert([{ name, email, phone }])
      .select()
      .single();

    if (error) {
      console.error(`[REGISTER] Supabase error: ${error.message} (code: ${error.code})`);
      
      // Duplicate email
      if (error.code === '23505') {
        return res.status(400).json({ 
          success: false,
          error: 'Email already registered',
          details: error.message
        });
      }
      
      throw error;
    }

    console.log(`[REGISTER] Success: ${user.id}`);

    // Trigger n8n webhook if configured
    if (N8N_REGISTER_WEBHOOK) {
      axios.post(N8N_REGISTER_WEBHOOK, { name, email, phone }).catch(err => 
        console.log(`[WEBHOOK] Register webhook failed: ${err.message}`)
      );
    }

    res.json({ 
      success: true, 
      user,
      message: 'Student registered successfully'
    });
  } catch (error) {
    console.error(`[REGISTER] Error: ${error.message}`);
    res.status(500).json({ 
      success: false,
      error: 'Registration failed',
      details: error.message 
    });
  }
});

// ✅ ADD TASK DEADLINE
app.post('/api/tasks', async (req, res) => {
  try {
    const { title, description, deadline, studentEmail } = req.body;
    
    if (!title || !deadline || !studentEmail) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing fields', 
        required: ['title', 'deadline', 'studentEmail'] 
      });
    }

    console.log(`[TASK] Adding task: ${title}`);

    // Get student ID from email
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id')
      .eq('email', studentEmail)
      .single();

    if (studentError || !student) {
      return res.status(404).json({ 
        success: false,
        error: 'Student not found',
        details: `Email: ${studentEmail}`
      });
    }

    // Insert task
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .insert([{ 
        title, 
        description, 
        deadline, 
        student_id: student.id 
      }])
      .select()
      .single();

    if (taskError) {
      throw taskError;
    }

    console.log(`[TASK] Success: ${task.id}`);

    // Trigger n8n webhook if configured
    if (N8N_TASK_WEBHOOK) {
      axios.post(N8N_TASK_WEBHOOK, { 
        title, 
        deadline, 
        studentEmail 
      }).catch(err => 
        console.log(`[WEBHOOK] Task webhook failed: ${err.message}`)
      );
    }

    res.json({ 
      success: true, 
      task,
      message: 'Task added successfully'
    });
  } catch (error) {
    console.error(`[TASK] Error: ${error.message}`);
    res.status(500).json({ 
      success: false,
      error: 'Task creation failed',
      details: error.message 
    });
  }
});

// ✅ SUMMARIZE NOTICE
app.post('/api/summarize', async (req, res) => {
  try {
    const { noticeText } = req.body;
    
    if (!noticeText) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing noticeText'
      });
    }

    console.log(`[NOTICE] Summarizing notice (${noticeText.length} chars)`);

    // For demo: just return a mock summary
    const summary = noticeText.length > 100 
      ? noticeText.substring(0, 100) + '...' 
      : noticeText;

    // Store notice in Supabase
    const { data: notice, error } = await supabase
      .from('notices')
      .insert([{ content: noticeText, summary }])
      .select()
      .single();

    if (error) {
      console.error(`[NOTICE] Supabase error: ${error.message}`);
      throw error;
    }

    console.log(`[NOTICE] Success: ${notice.id}`);

    res.json({ 
      success: true, 
      notice,
      summary,
      message: 'Notice broadcast'
    });
  } catch (error) {
    console.error(`[NOTICE] Error: ${error.message}`);
    res.status(500).json({ 
      success: false,
      error: 'Notice processing failed',
      details: error.message 
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found', path: req.path });
});

// Start server
app.listen(PORT, () => {
  const msg = `
╔═══════════════════════════════════════╗
║  🎓  CampusFlow Backend Running       ║
║  PORT: ${PORT}                           ║
║  ENV: ${process.env.NODE_ENV || 'development'}                        ║
╚═══════════════════════════════════════╝
`;
  console.log(msg);
  console.log('[READY] Listening for requests...\n');
});
