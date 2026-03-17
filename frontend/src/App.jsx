import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FileText, Calendar, Send, User, Bell, CheckCircle2, Loader2, Sparkles, Smartphone } from 'lucide-react';
import { registerStudent, addTaskDeadline, summarizeNotice } from './lib/api';
import { Toaster, toast } from 'sonner';

function App() {
  const [registeredEmail, setRegisteredEmail] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);

  const { register: regForm, handleSubmit: handleRegSubmit, reset: resetReg } = useForm();
  const { register: taskForm, handleSubmit: handleTaskSubmit, reset: resetTask } = useForm();
  const { register: noticeForm, handleSubmit: handleNoticeSubmit, reset: resetNotice } = useForm();

  const onRegister = async (data) => {
    setIsRegistering(true);
    try {
      await registerStudent(data);
      setRegisteredEmail(data.email);
      resetReg();
      toast.success('Registration successful!', { description: 'Connected to n8n, Twilio, & Google Calendar.' });
    } catch (err) {
      console.error(err);
      toast.error('Registration failed.', { description: 'Please check the backend connection.' });
    } finally {
      setIsRegistering(false);
    }
  };

  const onAddTask = async (data) => {
    if (!registeredEmail) {
      toast.warning('Not registered', { description: 'Please register first or check your email.' });
      return;
    }
    setIsAddingTask(true);
    try {
      await addTaskDeadline({ ...data, studentEmail: registeredEmail });
      toast.success('Task Added!', { description: 'WhatsApp & Calendar event triggered via n8n.' });
      resetTask();
    } catch (err) {
      toast.error('Failed to add task.', { description: 'Please try again later.' });
    } finally {
      setIsAddingTask(false);
    }
  };

  const onSummarize = async (data) => {
    setIsSummarizing(true);
    try {
      await summarizeNotice(data.noticeText);
      toast.success('Notice Sent!', { description: 'AI is summarizing and broadcasting via WhatsApp.' });
      resetNotice();
    } catch (err) {
      toast.error('Broadcast failed.', { description: 'Could not send notice to the backend.' });
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="app">
      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(10, 10, 15, 0.94)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: '#f8fafc',
            borderRadius: '1rem',
            boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
          },
        }}
      />

      <header className="navbar">
        <div className="navbar__brand">
          <span>Campus</span>
          <span>Flow</span>
        </div>

        <nav className="navbar__nav">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#actions">Actions</a>
          <a href="#about">About</a>
        </nav>

        <div className="navbar__actions">
          {registeredEmail ? (
            <div className="status">
              <span className="status__dot" />
              Connected
            </div>
          ) : (
            <button
              className="btn btn--primary"
              onClick={() => document.getElementById('register-section')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Get Started
            </button>
          )}
        </div>
      </header>

      <main>
        <section id="home" className="section hero" aria-label="Hero section">
          <div className="hero__inner">
            <h1 className="hero__title">Your campus life. Automated.</h1>
            <p className="hero__subtitle">
              Create reminders, broadcast notices, and sync events without lifting a finger — all from a slick, Netflix‑style dashboard.
            </p>

            <div className="hero__actions">
              <button
                className="btn btn--primary"
                onClick={() => document.getElementById('actions')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Explore Actions
              </button>
              <button
                className="btn btn--secondary"
                onClick={() => document.getElementById('register-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Connect Account
              </button>
            </div>

            <div className="hero__panel">
              <div className="panel__header">
                <div>
                  <h2 className="panel__title">Fast Workflow Overview</h2>
                  <p className="panel__description">Quickly access the actions you need most and keep campus communications in sync.</p>
                </div>
                <div className="panel__meta">Instant access</div>
              </div>
            </div>
          </div>
        </section>

        <section id="actions" className="section section--dark" aria-label="Actions">
          <div className="hero__inner">
            <h2 className="hero__title">Quick Actions</h2>
            <p className="hero__subtitle">Jump straight into the workflows you use most — all designed to feel like a streaming dashboard.</p>

            <div className="card-row">
              <div className="card">
                <div className="card__header">
                  <div>
                    <div className="card__title">Connect Account</div>
                    <div className="card__meta">Step 1</div>
                  </div>
                  <User className="icon" />
                </div>

                <p className="card__description">
                  Authorize your email and phone to start syncing from Google Calendar and WhatsApp (Twilio).
                </p>

                <form onSubmit={handleRegSubmit(onRegister)} className="form-grid">
                  <div>
                    <label className="label">Name</label>
                    <input
                      {...regForm('name', { required: true })}
                      className="input"
                      placeholder="Jane Doe"
                    />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input
                      type="email"
                      {...regForm('email', { required: true })}
                      className="input"
                      placeholder="you@school.edu"
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="label">Phone</label>
                    <div style={{ position: 'relative' }}>
                      <Smartphone
                        style={{ position: 'absolute', top: '14px', left: '12px', opacity: 0.5 }}
                        className="icon"
                      />
                      <input
                        type="tel"
                        {...regForm('phone', { required: true })}
                        className="input"
                        placeholder="+1 (555) 555-5555"
                        style={{ paddingLeft: '38px' }}
                      />
                    </div>
                  </div>

                  <button className="btn btn--primary" type="submit" disabled={isRegistering}>
                    {isRegistering ? <Loader2 className="icon" /> : 'Connect & Continue'}
                  </button>
                </form>
              </div>

              <div className={`card ${!registeredEmail ? 'card--disabled' : ''}`}>
                <div className="card__header">
                  <div>
                    <div className="card__title">Add a Task</div>
                    <div className="card__meta">Step 2</div>
                  </div>
                  <Calendar className="icon" />
                </div>

                <p className="card__description">
                  Create a task and send calendar events + WhatsApp reminders automatically.
                </p>

                <form onSubmit={handleTaskSubmit(onAddTask)} className="form-grid">
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="label">Title</label>
                    <input
                      {...taskForm('title', { required: true })}
                      className="input"
                      placeholder="Final report due"
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="label">Deadline</label>
                    <input
                      type="datetime-local"
                      {...taskForm('deadline', { required: true })}
                      className="input"
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="label">Notes</label>
                    <textarea
                      {...taskForm('description')}
                      className="textarea"
                      placeholder="Add any context..."
                    />
                  </div>

                  <button className="btn btn--primary" type="submit" disabled={!registeredEmail || isAddingTask}>
                    {isAddingTask ? <Loader2 className="icon" /> : 'Send to Automations'}
                  </button>
                </form>
              </div>

              <div className={`card ${!registeredEmail ? 'card--disabled' : ''}`}>
                <div className="card__header">
                  <div>
                    <div className="card__title">Summarize Notice</div>
                    <div className="card__meta">Step 3</div>
                  </div>
                  <FileText className="icon" />
                </div>

                <p className="card__description">
                  Paste a long notice and broadcast a short summary to all students.
                </p>

                <form onSubmit={handleNoticeSubmit(onSummarize)} className="form-grid">
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="label">Notice text</label>
                    <textarea
                      {...noticeForm('noticeText', { required: true })}
                      className="textarea"
                      placeholder="Paste notice text..."
                    />
                  </div>

                  <button className="btn btn--primary" type="submit" disabled={!registeredEmail || isSummarizing}>
                    {isSummarizing ? <Loader2 className="icon" /> : 'Send Broadcast'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="section" aria-label="Features">
          <div className="hero__inner">
            <h2 className="hero__title">Why CampusFlow?</h2>
            <p className="hero__subtitle">A Netflix‑style dashboard designed for the routine workflows students and admins care about most.</p>

            <div className="card-row">
              <div className="card">
                <div className="card__header">
                  <div>
                    <div className="card__title">Automated Reminders</div>
                    <div className="card__meta">Always on</div>
                  </div>
                  <CheckCircle2 className="icon" />
                </div>
                <p className="card__description">
                  Never miss a deadline again. We notify students via WhatsApp and keep their calendars in sync.
                </p>
              </div>
              <div className="card">
                <div className="card__header">
                  <div>
                    <div className="card__title">One-click Workflows</div>
                    <div className="card__meta">Streamlined</div>
                  </div>
                  <Sparkles className="icon" />
                </div>
                <p className="card__description">
                  Trigger multi-step automation (calendar + messages + summaries) with a single form submission.
                </p>
              </div>
              <div className="card">
                <div className="card__header">
                  <div>
                    <div className="card__title">Clear Notices</div>
                    <div className="card__meta">Instantly</div>
                  </div>
                  <Send className="icon" />
                </div>
                <p className="card__description">
                  Convert long announcements into digestible messages recipients will actually read.
                </p>
              </div>
            </div>
          </div>
        </section>

        <footer className="footer">
          <div className="footer__inner">
            <div className="footer__brand">CampusFlow</div>
            <div className="footer__links">
              <span>React + Vite</span>
              <span>Supabase backend</span>
              <span>n8n + Twilio</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
