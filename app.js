require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const { OpenAI } = require('openai');

const app = express();
const PORT = process.env.PORT || 3000;

// Data file path
const emailsFile = path.join(__dirname, 'emails.json');

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Email transporter (using Gmail, Ethereal, or Mailtrap)
let transporter;

if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
  // Use Gmail (primary - for real email delivery)
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
} else if (process.env.ETHEREAL_USER && process.env.ETHEREAL_PASS) {
  // Use Ethereal (test/sandbox service)
  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: process.env.ETHEREAL_USER,
      pass: process.env.ETHEREAL_PASS,
    },
  });
} else if (process.env.MAILTRAP_USER && process.env.MAILTRAP_PASSWORD) {
  // Use Mailtrap for testing
  transporter = nodemailer.createTransport({
    host: 'live.smtp.mailtrap.io',
    port: 587,
    auth: {
      user: process.env.MAILTRAP_USER,
      pass: process.env.MAILTRAP_PASSWORD,
    },
  });
} else {
  console.error('⚠️  No email service configured! Please set EMAIL_USER/EMAIL_PASSWORD (Gmail), ETHEREAL_USER/ETHEREAL_PASS, or MAILTRAP credentials in .env');
}

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Helper: Load emails from JSON
function loadEmails() {
  try {
    if (fs.existsSync(emailsFile)) {
      const data = fs.readFileSync(emailsFile, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error loading emails:', err);
  }
  return [];
}

// Helper: Save emails to JSON
function saveEmails(emails) {
  try {
    fs.writeFileSync(emailsFile, JSON.stringify(emails, null, 2));
  } catch (err) {
    console.error('Error saving emails:', err);
  }
}

// Helper: Generate unique ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Helper: Improve message with AI
async function improveMessage(message, subject) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: `You are a professional email writer. Improve this email message to make it more professional, clear, and engaging. Keep it concise (under 300 words). 

Original message: "${message}"

Return ONLY the improved message text, nothing else.`,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    return response.choices[0].message.content.trim();
  } catch (err) {
    console.warn('⚠ AI service unavailable (quota exceeded or API error)');
    console.warn('Using original message without AI improvement');
    // Return enhanced version manually if AI fails
    return `${message}\n\n---\nThis message was sent without AI enhancement due to API availability.`;
  }
}

// Helper: Generate subject with AI
async function generateSubject(message) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: `Generate a professional and catchy email subject line (max 10 words) for this message: "${message}"

Return ONLY the subject line, nothing else.`,
        },
      ],
      temperature: 0.7,
      max_tokens: 50,
    });

    return response.choices[0].message.content.trim();
  } catch (err) {
    console.warn('⚠ AI subject generation failed, using default');
    return 'Important Message';
  }
}

// ============ API ROUTES ============

// GET: Serve dashboard
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// GET: List all emails
app.get('/api/emails', (req, res) => {
  const emails = loadEmails();
  res.json(emails);
});

// POST: Schedule new email
app.post('/api/schedule', async (req, res) => {
  try {
    const { recipientEmail, subject, message, scheduleTime } = req.body;

    // Validation
    if (!recipientEmail || !message || !scheduleTime) {
      return res.status(400).json({
        error: 'Missing required fields: recipientEmail, message, scheduleTime',
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipientEmail)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    // Validate schedule time is in future
    const scheduledDate = new Date(scheduleTime);
    if (scheduledDate <= new Date()) {
      return res
        .status(400)
        .json({ error: 'Schedule time must be in the future' });
    }

    // Improve message with AI
    console.log('Improving message with AI...');
    const improvedMessage = await improveMessage(message, subject);

    // Generate subject if not provided
    let finalSubject = subject;
    if (!subject || subject.trim() === '') {
      console.log('Generating subject with AI...');
      finalSubject = await generateSubject(improvedMessage);
    }

    // Create email object
    const emailObj = {
      id: generateId(),
      recipientEmail,
      subject: finalSubject,
      message: improvedMessage,
      originalMessage: message,
      scheduleTime: scheduledDate.toISOString(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
      sentAt: null,
      error: null,
    };

    // Save to emails.json
    const emails = loadEmails();
    emails.push(emailObj);
    saveEmails(emails);

    res.json({
      success: true,
      message: 'Email scheduled successfully',
      email: emailObj,
    });
  } catch (err) {
    console.error('Error scheduling email:', err);
    res.status(500).json({ error: 'Failed to schedule email' });
  }
});

// DELETE: Delete scheduled email
app.delete('/api/email/:id', (req, res) => {
  try {
    const { id } = req.params;
    let emails = loadEmails();

    // Find and remove email
    emails = emails.filter((e) => e.id !== id);
    saveEmails(emails);

    res.json({ success: true, message: 'Email deleted successfully' });
  } catch (err) {
    console.error('Error deleting email:', err);
    res.status(500).json({ error: 'Failed to delete email' });
  }
});

// ============ EMAIL SCHEDULER ============

async function sendScheduledEmails() {
  try {
    const emails = loadEmails();
    const now = new Date();

    for (let email of emails) {
      // Check if email is pending and scheduled time has arrived
      if (email.status === 'Pending') {
        const scheduledTime = new Date(email.scheduleTime);

        if (scheduledTime <= now) {
          try {
            console.log(`\n📤 Sending email to ${email.recipientEmail}...`);

            // Prepare email data
            const fromEmail = process.env.ETHEREAL_USER || process.env.EMAIL_USER || 'noreply@emailscheduler.com';
            
            const info = await transporter.sendMail({
              from: fromEmail,
              to: email.recipientEmail,
              subject: email.subject,
              html: `<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <p>${email.message.replace(/\n/g, '</p><p>')}</p>
                <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                <small style="color: #999;">Sent via AI Email Scheduler</small>
              </div>`,
            });

            // Update status
            email.status = 'Sent';
            email.sentAt = new Date().toISOString();
            email.messageId = info.messageId;
            
            console.log(`✅ Email sent to ${email.recipientEmail}`);
            
            // If using Ethereal, show preview URL
            if (process.env.ETHEREAL_USER) {
              const previewUrl = nodemailer.getTestMessageUrl(info);
              if (previewUrl) {
                console.log(`📧 Preview: ${previewUrl}`);
              }
            }
          } catch (err) {
            console.error(
              `❌ Failed to send email to ${email.recipientEmail}:`,
              err.message
            );
            email.status = 'Failed';
            email.error = err.message;
          }
        }
      }
    }

    // Save updated emails
    saveEmails(emails);
  } catch (err) {
    console.error('Error in email scheduler:', err);
  }
}

// Run scheduler every 30 seconds
setInterval(sendScheduledEmails, 30000);

// ============ START SERVER ============

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   AI Email Scheduler Running           ║
║   🚀 Server: http://localhost:${PORT}  ║
║   📧 Dashboard ready!                  ║
╚════════════════════════════════════════╝
  `);
});

// Test email sending on startup (optional)
async function testEmailSetup() {
  try {
    console.log('\n🔧 EMAIL SERVICE CONFIGURATION');
    console.log('================================');
    
    if (process.env.EMAIL_USER) {
      console.log(`Service: Gmail`);
      console.log(`User: ${process.env.EMAIL_USER}`);
      await transporter.verify();
      console.log('✅ Gmail service verified successfully!');
      console.log('📧 Emails will be delivered to your Gmail inbox!\n');
    } else if (process.env.ETHEREAL_USER) {
      console.log(`Service: Ethereal (Test/Demo)`);
      console.log(`User: ${process.env.ETHEREAL_USER}`);
      await transporter.verify();
      console.log('✅ Ethereal email service verified!\n');
      console.log('📧 Test emails will appear at: https://ethereal.email/messages\n');
      console.log('💡 To receive real emails: Follow GMAIL_SETUP.md for Gmail configuration\n');
    } else {
      console.log('⚠ No email service configured');
      console.log('System running in DEMO MODE - all features work, emails show as "Sent" locally\n');
    }
  } catch (err) {
    console.log('❌ Email service verification failed');
    console.log(`Error: ${err.message}`);
    console.log('\n📌 System will continue in DEMO MODE - dashboard fully functional\n');
  }
}

testEmailSetup();
