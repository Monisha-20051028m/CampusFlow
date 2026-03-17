import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FileText, Calendar, Send, User, Bell, CheckCircle2, Loader2, Sparkles, Smartphone } from 'lucide-react';
import { registerStudent, addTaskDeadline, summarizeNotice } from './lib/api';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'sonner';

function App() {
  const [registeredEmail, setRegisteredEmail] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  
  const [taskMessage, setTaskMessage] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');

  const { register: regForm, handleSubmit: handleRegSubmit, reset: resetReg } = useForm();
  const { register: taskForm, handleSubmit: handleTaskSubmit, reset: resetTask } = useForm();
  const { register: noticeForm, handleSubmit: handleNoticeSubmit, reset: resetNotice } = useForm();

  // Animation variants
  const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
  const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.2 } } };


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
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100">
      <Toaster theme="light" position="top-right" toastOptions={{
          style: { background: '#fff', border: '1px solid #e2e8f0', color: '#0f172a', borderRadius: '1rem', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }
      }} />
      
      {/* Sleek Minimal Navigation Bar */}
      <motion.nav 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-xl border-b border-slate-200/60"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-sm shadow-indigo-200">
                <Sparkles className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              CampusFlow
            </h1>
          </div>
          
          <AnimatePresence>
            {registeredEmail && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 transition-colors cursor-pointer hover:bg-slate-200"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-sm font-medium text-slate-700">Connected</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.nav>

      {/* Clean, Bright Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden flex flex-col items-center justify-center text-center px-6">
        <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-indigo-50/50 to-transparent -z-10" />
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium border border-indigo-100">
                <Sparkles className="w-4 h-4" />
                Workflow Automation Platform
            </span>
        </motion.div>
        
        <motion.h2 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-slate-900 max-w-4xl mb-6"
        >
            The smartest way to handle college prep.
        </motion.h2>
        
        <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="text-lg md:text-xl text-slate-600 max-w-2xl font-light mb-10 leading-relaxed"
        >
            Instantly parse messy notices into human-readable summaries. Inject deadlines straight into Google Calendar. Completely automated via n8n.
        </motion.p>

        {!registeredEmail && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                 <Button onClick={() => document.getElementById('register-section').scrollIntoView({ behavior: 'smooth' })} 
                         className="h-14 px-8 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 text-lg font-medium transition-all hover:scale-105 active:scale-95">
                     Connect Your Ecosystem
                 </Button>
            </motion.div>
        )}
      </section>

      {/* Main App Grid - Clean Bento Style */}
      <motion.main 
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto px-6 pb-32"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* Context/Setup Card */}
            <AnimatePresence mode="wait">
              {!registeredEmail && (
                <motion.div 
                    id="register-section"
                    variants={fadeIn} 
                    exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.3 } }}
                    className="lg:col-span-1 md:col-span-2 row-span-1"
                >
                    <Card className="h-full bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden hover:shadow-md transition-shadow">
                        <CardHeader className="p-8 pb-4">
                            <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 mb-4 text-slate-700">
                                <User className="w-6 h-6" />
                            </div>
                            <CardTitle className="text-2xl font-bold text-slate-900">1. Setup Profile</CardTitle>
                            <CardDescription className="text-slate-500 text-base mt-2">Link your credentials to allow Twilio and Google Calendar integration.</CardDescription>
                        </CardHeader>
                        <CardContent className="px-8 pb-8">
                            <form onSubmit={handleRegSubmit(onRegister)} className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label className="text-slate-700 font-medium ml-1">Full Name</Label>
                                    <Input placeholder="John Doe" {...regForm("name", { required: true })} 
                                        className="bg-slate-50 border-slate-200 text-slate-900 focus-visible:ring-indigo-500 focus-visible:bg-white h-12 rounded-xl transition-colors" />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-slate-700 font-medium ml-1">Email <span className="text-slate-400 font-normal">(for Calendar)</span></Label>
                                    <Input type="email" placeholder="john@university.edu" {...regForm("email", { required: true })} 
                                        className="bg-slate-50 border-slate-200 text-slate-900 focus-visible:ring-indigo-500 focus-visible:bg-white h-12 rounded-xl transition-colors" />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-slate-700 font-medium ml-1">Phone <span className="text-slate-400 font-normal">(for Twilio)</span></Label>
                                    <div className="relative">
                                        <Smartphone className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                                        <Input type="tel" placeholder="+1 (555) 000-0000" {...regForm("phone", { required: true })} 
                                            className="pl-12 bg-slate-50 border-slate-200 text-slate-900 focus-visible:ring-indigo-500 focus-visible:bg-white h-12 rounded-xl transition-colors" />
                                    </div>
                                </div>
                                <Button type="submit" disabled={isRegistering} 
                                        className="w-full h-12 mt-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-sm font-medium transition-all">
                                    {isRegistering ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify & Connect"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Feature 1: AI Parsing */}
            <motion.div variants={fadeIn} className={`lg:col-span-1 md:col-span-1 row-span-1 ${!registeredEmail ? 'opacity-40 grayscale-[50%] pointer-events-none' : ''} transition-all duration-500`}>
                <Card className="h-full bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden hover:border-indigo-200 hover:shadow-md transition-all group group-hover:bg-indigo-50/30">
                    <CardHeader className="p-8 pb-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center border border-indigo-100 mb-4 text-indigo-600 transition-colors">
                            <Sparkles className="w-6 h-6" />
                        </div>
                        <CardTitle className="text-2xl font-bold text-slate-900">Notice Decoder</CardTitle>
                        <CardDescription className="text-slate-500 text-base mt-2">Dump confusing mass-emails here. We extract the actionable info.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-8 pb-8 flex flex-col h-[calc(100%-11rem)]">
                        <form onSubmit={handleNoticeSubmit(onSummarize)} className="flex flex-col h-full gap-5">
                            <Textarea placeholder="Paste raw text here..." 
                                    {...noticeForm("noticeText", { required: true })}
                                    className="flex-grow bg-slate-50 border-slate-200 text-slate-900 focus-visible:ring-indigo-500 focus-visible:bg-white min-h-[140px] resize-none rounded-2xl transition-colors p-4" />
                            <Button type="submit" disabled={isSummarizing || !registeredEmail} 
                                    className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm font-medium transition-all shrink-0">
                                {isSummarizing ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-4 h-4 mr-2" /> Extract & Alert</>}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Feature 2: Task Sync */}
            <motion.div variants={fadeIn} className={`lg:col-span-2 md:col-span-2 row-span-1 ${!registeredEmail ? 'opacity-40 grayscale-[50%] pointer-events-none' : ''} transition-all duration-500`}>
                <Card className="h-full bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden hover:border-slate-300 hover:shadow-md transition-all relative">
                    <div className="absolute top-0 right-0 p-32 bg-slate-100/50 rounded-full blur-3xl pointer-events-none -z-10" />
                    <CardHeader className="p-8 pb-4">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center border border-slate-200 mb-4 text-slate-700">
                            <Calendar className="w-6 h-6" />
                        </div>
                        <CardTitle className="text-2xl font-bold text-slate-900">Calendar Injection</CardTitle>
                        <CardDescription className="text-slate-500 text-base mt-2">Log assignments once. We orchestrate the Google Calendar event creation and Twilio reminders.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-8 pb-8">
                        <form onSubmit={handleTaskSubmit(onAddTask)} className="space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-1.5">
                                    <Label className="text-slate-700 font-medium ml-1">Event Title</Label>
                                    <Input placeholder="E.g. Final Report Submission" {...taskForm("title", { required: true })} 
                                        className="bg-slate-50 border-slate-200 text-slate-900 focus-visible:ring-indigo-500 focus-visible:bg-white h-12 rounded-xl transition-colors" />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-slate-700 font-medium ml-1">Due Date & Time</Label>
                                    <Input type="datetime-local" {...taskForm("deadline", { required: true })} 
                                        className="bg-slate-50 border-slate-200 text-slate-900 focus-visible:ring-indigo-500 focus-visible:bg-white h-12 rounded-xl transition-colors" />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-slate-700 font-medium ml-1">Context / Guidelines</Label>
                                <Textarea placeholder="Review chapters 7-9 before submitting..." {...taskForm("description")} 
                                        className="bg-slate-50 border-slate-200 text-slate-900 focus-visible:ring-indigo-500 focus-visible:bg-white min-h-[100px] resize-none rounded-2xl transition-colors p-4" />
                            </div>
                            <div className="flex justify-end pt-2">
                                <Button type="submit" disabled={isAddingTask || !registeredEmail} 
                                        className="h-12 px-8 bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-sm font-medium transition-all group">
                                    {isAddingTask ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Bell className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform" />}
                                    {isAddingTask ? 'Processing...' : 'Push to Automations'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </motion.div>

        </div>
      </motion.main>
      
      {/* Light Clean Footer */}
      <footer className="border-t border-slate-200 bg-white py-10 px-6 mt-auto">
         <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm">
             <div className="font-semibold text-slate-900 mb-4 md:mb-0">
                CampusFlow © 2026
             </div>
             <div className="flex items-center gap-6">
                 <span>Architecture:</span>
                 <span className="font-medium text-slate-700">React Client</span>
                 <span className="font-medium text-slate-700">Node/Supabase Backend</span>
                 <span className="font-medium text-slate-700">n8n Controller</span>
             </div>
         </div>
      </footer>
    </div>
  );
}

export default App;
