const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const db = require('../data/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// ─── Client Config API ──────────────────────────────────────────────

// Get client config by slug
app.get('/api/client/:slug', (req, res) => {
  const client = db.prepare('SELECT * FROM clients WHERE slug = ?').get(req.params.slug);
  if (!client) return res.status(404).json({ error: 'Client not found' });
  client.config = JSON.parse(client.config || '{}');
  res.json(client);
});

// Get knowledge base for a client
app.get('/api/client/:slug/knowledge', (req, res) => {
  const client = db.prepare('SELECT id FROM clients WHERE slug = ?').get(req.params.slug);
  if (!client) return res.status(404).json({ error: 'Client not found' });
  const kb = db.prepare('SELECT id, question, answer FROM knowledge_base WHERE client_id = ?').all(client.id);
  res.json(kb);
});

// ─── Chat / Conversation API ────────────────────────────────────────

// Start or get a conversation
app.post('/api/conversation/start', (req, res) => {
  const { clientSlug, visitorId } = req.body;
  if (!clientSlug || !visitorId) {
    return res.status(400).json({ error: 'clientSlug and visitorId required' });
  }
  const client = db.prepare('SELECT * FROM clients WHERE slug = ?').get(clientSlug);
  if (!client) return res.status(404).json({ error: 'Client not found' });

  // Check for existing active conversation
  let conv = db.prepare(
    "SELECT * FROM conversations WHERE client_id = ? AND visitor_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1"
  ).get(client.id, visitorId);

  if (!conv) {
    const config = JSON.parse(client.config || '{}');
    const welcomeMsg = config.welcomeMessage || 'Hello! How can I help you today?';
    const initialMessages = [{ role: 'assistant', content: welcomeMsg, timestamp: new Date().toISOString() }];
    conv = {
      id: uuidv4(),
      client_id: client.id,
      visitor_id: visitorId,
      messages: JSON.stringify(initialMessages),
      context: JSON.stringify({ step: 'welcome' }),
      status: 'active'
    };
    db.prepare(
      'INSERT INTO conversations (id, client_id, visitor_id, messages, context, status) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(conv.id, conv.client_id, conv.visitor_id, conv.messages, conv.context, conv.status);
  }

  const config = JSON.parse(client.config || '{}');
  res.json({
    conversationId: conv.id,
    messages: JSON.parse(conv.messages),
    context: JSON.parse(conv.context),
    config
  });
});

// Send a message (the AI engine)
app.post('/api/conversation/message', (req, res) => {
  const { conversationId, message } = req.body;
  if (!conversationId || !message) {
    return res.status(400).json({ error: 'conversationId and message required' });
  }

  const conv = db.prepare('SELECT * FROM conversations WHERE id = ?').get(conversationId);
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });

  const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(conv.client_id);
  const config = JSON.parse(client.config || '{}');
  const kb = db.prepare('SELECT question, answer FROM knowledge_base WHERE client_id = ?').all(client.id);
  const messages = JSON.parse(conv.messages);
  const context = JSON.parse(conv.context);

  // Add user message
  messages.push({ role: 'user', content: message, timestamp: new Date().toISOString() });

  // Process message through our conversation engine
  const response = processConversation(message, messages, context, config, kb, conv);

  // Add bot response
  messages.push({ role: 'assistant', content: response.text, timestamp: new Date().toISOString() });

  // Update conversation
  db.prepare(
    `UPDATE conversations SET messages = ?, context = ?, status = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(JSON.stringify(messages), JSON.stringify(context), context.step === 'done' ? 'completed' : 'active', conversationId);

  // If a lead was captured, save it
  if (response.leadData) {
    const existingLead = db.prepare(
      'SELECT id FROM leads WHERE client_id = ? AND visitor_id = ?'
    ).get(client.id, conv.visitor_id);
    if (!existingLead) {
      const leadId = uuidv4();
      db.prepare(
        'INSERT INTO leads (id, client_id, visitor_id, name, phone, email, service_interest, needs, urgency) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(leadId, client.id, conv.visitor_id, response.leadData.name || null, response.leadData.phone || null,
        response.leadData.email || null, response.leadData.service_interest || null,
        response.leadData.needs || null, response.leadData.urgency || null);
      response.leadId = leadId;
    }
  }

  // If an appointment was booked, save it
  if (response.appointmentData) {
    const aptId = uuidv4();
    db.prepare(
      'INSERT INTO appointments (id, client_id, visitor_id, name, email, phone, service, preferred_date, preferred_time, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(aptId, client.id, conv.visitor_id, response.appointmentData.name || null,
      response.appointmentData.email || null, response.appointmentData.phone || null,
      response.appointmentData.service || null, response.appointmentData.date || null,
      response.appointmentData.time || null, response.appointmentData.notes || null);
    response.appointmentId = aptId;
  }

  res.json({
    reply: response.text,
    context,
    conversationCompleted: context.step === 'done',
    leadCaptured: !!response.leadData,
    appointmentBooked: !!response.appointmentData
  });
});

// ─── Conversation Engine ────────────────────────────────────────────

function processConversation(message, messages, context, config, kb, conv) {
  const step = context.step || 'welcome';
  let text = '';
  let leadData = null;
  let appointmentData = null;

  // Initialize collected data if not present
  if (!context.collected) context.collected = {};

  switch (step) {
    case 'welcome':
      // Welcome message already sent at conversation start
      // Transition to asking what the user wants
      text = '';  // Will be filled by the actual response logic
      context.step = 'ask_intent';
      // Process the user's message with the new step
      return processConversation(message, messages, context, config, kb, conv);

    case 'ask_intent': {
      const lower = message.toLowerCase();
      if (lower.includes('book') || lower.includes('appointment') || lower.includes('schedule') || lower.includes('meeting')) {
        text = 'I\'d be happy to help you book an appointment! Let me get your details.';
        context.step = 'collect_name';
        context.bookingFlow = true;
      } else if (lower.includes('price') || lower.includes('cost') || lower.includes('pricing') || lower.includes('how much')) {
        text = 'Great question! Our AI agents start at $2,000 setup + $50/month, and websites start at $500 + $25/month. Would you like to book a consultation to discuss your needs?';
        context.step = 'qualify_interest';
      } else if (lower.includes('help') || lower.includes('question') || lower.includes('support') || lower.includes('info')) {
        text = 'I\'m here to help! What would you like to know? If you\'d like, I can also help you book an appointment or share more about our services.';
        context.step = 'qualify_interest';
      } else {
        // General inquiry - try knowledge base
        const kbMatch = kb.find(k => lower.includes(k.question.toLowerCase().substring(0, 10)));
        if (kbMatch) {
          text = kbMatch.answer;
          context.step = 'qualify_interest';
        } else {
          text = 'Thanks for reaching out! Would you like to learn more about our AI agents, book a free consultation, or do you have a specific question?';
          context.step = 'qualify_interest';
        }
      }
      break;
    }

    case 'qualify_interest': {
      const lower = message.toLowerCase();
      if (lower.includes('book') || lower.includes('yes') || lower.includes('appointment') || lower.includes('consultation')) {
        text = 'Excellent! Let\'s get you scheduled. First, what\'s your name?';
        context.step = 'collect_name';
        context.bookingFlow = true;
      } else {
        // Check Knowledge Base even in this step to allow breaking out of the loop
        const kbMatch = kb.find(k => lower.includes(k.question.toLowerCase().substring(0, 10)));
        if (kbMatch) {
          text = kbMatch.answer + '\n\nWould you like to book a consultation as well?';
          // Stay in qualify_interest or transition based on match? 
          // For now, stay in qualify_interest so they can still say "yes" to the consultation.
        } else {
          text = 'Would you like me to book a free consultation call with our team? We can discuss how our AI agents can help your business. Just say "yes" to get started!';
        }
        context.step = 'qualify_interest';
      }
      break;
    }

    case 'collect_name':
      context.collected.name = message.trim();
      if (config.askPhone !== false) {
        text = `Great to meet you, ${context.collected.name}! What\'s your phone number?`;
        context.step = 'collect_phone';
      } else if (config.askEmail !== false) {
        text = `Thanks, ${context.collected.name}! What\'s your email address?`;
        context.step = 'collect_email';
      } else {
        text = `Thanks, ${context.collected.name}! What service are you interested in?`;
        context.step = 'collect_service';
      }
      break;

    case 'collect_phone':
      context.collected.phone = message.trim();
      if (config.askEmail !== false) {
        text = `Got it! And what\'s your email address?`;
        context.step = 'collect_email';
      } else {
        text = `Thanks! What service are you interested in?`;
        context.step = 'collect_service';
      }
      break;

    case 'collect_email':
      context.collected.email = message.trim();
      text = 'Perfect! What service are you looking for? (AI Agent, Website, or Both)';
      context.step = 'collect_service';
      break;

    case 'collect_service':
      context.collected.service_interest = message.trim();
      if (config.askNeeds !== false) {
        text = 'Tell me a bit about what you need — any specific features or goals?';
        context.step = 'collect_needs';
      } else {
        text = 'Great! When would you like to schedule your appointment? Please tell me a preferred date and time.';
        context.step = 'collect_datetime';
      }
      break;

    case 'collect_needs':
      context.collected.needs = message.trim();
      if (config.askUrgency !== false) {
        text = 'How urgent is this for you? (Immediate / This week / This month / Just exploring)';
        context.step = 'collect_urgency';
      } else {
        text = 'Great! When would you like to schedule? Please tell me a preferred date and time.';
        context.step = 'collect_datetime';
      }
      break;

    case 'collect_urgency':
      context.collected.urgency = message.trim();
      // Lead is complete - save it
      leadData = {
        name: context.collected.name,
        phone: context.collected.phone,
        email: context.collected.email,
        service_interest: context.collected.service_interest,
        needs: context.collected.needs,
        urgency: context.collected.urgency
      };
      if (context.bookingFlow) {
        text = `Thanks for all the info, ${context.collected.name}! We've noted your interest in ${context.collected.service_interest}. Now, when would you like to schedule? Please give me a preferred date and time.`;
        context.step = 'collect_datetime';
      } else {
        text = `Thanks, ${context.collected.name}! I've saved your information. Our team will reach out to you soon at ${context.collected.email || context.collected.phone}. Is there anything else I can help with?`;
        context.step = 'done';
      }
      break;

    case 'collect_datetime': {
      // Parse date/time from message or use as-is
      context.collected.preferred_date = message.trim();
      text = `Got it! Any special notes or requests for the appointment?`;
      context.step = 'collect_appointment_notes';
      break;
    }

    case 'collect_appointment_notes':
      appointmentData = {
        name: context.collected.name,
        email: context.collected.email,
        phone: context.collected.phone,
        service: context.collected.service_interest,
        date: context.collected.preferred_date,
        time: context.collected.preferred_time,
        notes: message.trim()
      };
      text = `Wonderful! Your appointment has been booked for ${context.collected.preferred_date}. We'll send a confirmation to ${context.collected.email || 'your phone'}. Looking forward to speaking with you, ${context.collected.name}! Is there anything else I can help with?`;
      context.step = 'done';
      break;

    case 'done':
      text = 'Thanks for chatting! Feel free to come back anytime. If you need help, just say "hello" to start a new conversation.';
      break;

    default:
      text = 'How can I help you today?';
      context.step = 'ask_intent';
  }

  return { text, leadData, appointmentData };
}

// ─── Direct Lead Capture API ────────────────────────────────────────
// Capture lead from a web form
app.post('/api/leads/capture', (req, res) => {
  const { clientSlug, name, email, phone, service_interest, needs } = req.body;
  if (!clientSlug) return res.status(400).json({ error: 'clientSlug is required' });
  
  const client = db.prepare('SELECT id FROM clients WHERE slug = ?').get(clientSlug);
  if (!client) return res.status(404).json({ error: 'Client not found' });

  const leadId = uuidv4();
  db.prepare(
    'INSERT INTO leads (id, client_id, name, email, phone, service_interest, needs) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(leadId, client.id, name || null, email || null, phone || null, service_interest || null, needs || null);

  res.json({ success: true, leadId });
});

// ─── Admin API ──────────────────────────────────────────────────────

// Get leads for a client
app.get('/api/admin/:slug/leads', (req, res) => {
  const client = db.prepare('SELECT id FROM clients WHERE slug = ?').get(req.params.slug);
  if (!client) return res.status(404).json({ error: 'Client not found' });
  const leads = db.prepare('SELECT * FROM leads WHERE client_id = ? ORDER BY created_at DESC').all(client.id);
  res.json(leads);
});

// Get appointments for a client
app.get('/api/admin/:slug/appointments', (req, res) => {
  const client = db.prepare('SELECT id FROM clients WHERE slug = ?').get(req.params.slug);
  if (!client) return res.status(404).json({ error: 'Client not found' });
  const appointments = db.prepare('SELECT * FROM appointments WHERE client_id = ? ORDER BY created_at DESC').all(client.id);
  res.json(appointments);
});

// Update client config
app.put('/api/admin/:slug/config', (req, res) => {
  const client = db.prepare('SELECT id FROM clients WHERE slug = ?').get(req.params.slug);
  if (!client) return res.status(404).json({ error: 'Client not found' });
  db.prepare('UPDATE clients SET config = ? WHERE id = ?').run(JSON.stringify(req.body), client.id);
  res.json({ success: true });
});

// Add knowledge base entry
app.post('/api/admin/:slug/knowledge', (req, res) => {
  const client = db.prepare('SELECT id FROM clients WHERE slug = ?').get(req.params.slug);
  if (!client) return res.status(404).json({ error: 'Client not found' });
  const { question, answer } = req.body;
  if (!question || !answer) return res.status(400).json({ error: 'question and answer required' });
  const result = db.prepare('INSERT INTO knowledge_base (client_id, question, answer) VALUES (?, ?, ?)').run(client.id, question, answer);
  res.json({ id: result.lastInsertRowid, question, answer });
});

// Delete knowledge base entry
app.delete('/api/admin/:slug/knowledge/:id', (req, res) => {
  const client = db.prepare('SELECT id FROM clients WHERE slug = ?').get(req.params.slug);
  if (!client) return res.status(404).json({ error: 'Client not found' });
  db.prepare('DELETE FROM knowledge_base WHERE id = ? AND client_id = ?').run(req.params.id, client.id);
  res.json({ success: true });
});

// ─── Server Start ───────────────────────────────────────────────────

app.listen(PORT, '0.0.0.0', () => {
  console.log(`J&J Agency AI Agent server running on port ${PORT}`);
});
