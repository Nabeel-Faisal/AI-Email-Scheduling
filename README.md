# AI Email Scheduler System

A complete, lightweight AI-powered email scheduling system with an elegant admin dashboard.

## ✨ Features

- **AI Message Improvement** - OpenAI enhances emails professionally
- **Auto Subject Generation** - AI generates subjects if not provided
- **Email Scheduling** - Schedule emails for future delivery
- **Admin Dashboard** - Modern, responsive SaaS-style UI
- **Real-time Updates** - Auto-refresh every 10 seconds
- **Email Status Tracking** - Pending, Sent, Failed status
- **Simple Storage** - Uses JSON file (no database needed)
- **Automatic Sending** - Scheduler runs every 30 seconds

## 🚀 Quick Start

### Installation

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

### Configuration

Edit `.env` file with your credentials:

```
OPENAI_API_KEY=sk-proj-...
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
PORT=3000
```

**Email Setup (Gmail):**
1. Enable 2-Factor Authentication on Gmail
2. Generate App-Specific Password
3. Use that password in `.env` as `EMAIL_PASSWORD`

### Run

```bash
node app.js
```

Visit **http://localhost:3000** in your browser.

## 📁 Project Structure

```
ai-emailer/
├── app.js                 # Express server + scheduler
├── package.json           # Dependencies
├── .env.example          # Environment template
├── emails.json           # Email data storage
└── public/
    ├── index.html        # Admin dashboard
    ├── style.css         # SaaS design styling
    └── script.js         # Client-side logic
```

## 🎯 How It Works

### 1. Schedule Email
- Admin fills form (recipient, message, schedule time)
- AI improves message professionally
- AI generates subject if empty
- Email saved to `emails.json`

### 2. Automatic Sending
- Scheduler checks every 30 seconds
- Sends emails when scheduled time arrives
- Updates status (Pending → Sent/Failed)

### 3. Dashboard
- View all scheduled emails
- See real-time status updates
- Delete scheduled emails
- Monitor statistics

## 🔌 API Endpoints

### GET `/api/emails`
List all scheduled emails

```bash
curl http://localhost:3000/api/emails
```

### POST `/api/schedule`
Schedule new email

```bash
curl -X POST http://localhost:3000/api/schedule \
  -H "Content-Type: application/json" \
  -d '{
    "recipientEmail": "user@example.com",
    "subject": "Optional subject",
    "message": "Email message",
    "scheduleTime": "2024-12-25T10:00:00"
  }'
```

### DELETE `/api/email/:id`
Delete scheduled email

```bash
curl -X DELETE http://localhost:3000/api/email/12345
```

## 🧠 AI Features

- **Message Enhancement**: Uses GPT-4 mini to improve professionalism
- **Subject Generation**: Auto-generates if left empty
- **Intelligent Processing**: Runs during scheduling, not at send time

## 📊 Status Codes

- **Pending** - Waiting to be sent
- **Sent** - Successfully delivered
- **Failed** - Error during sending

## 🎨 UI Features

- Clean SaaS dashboard design
- Responsive mobile-friendly layout
- Real-time status updates
- Success/error notifications
- Professional color scheme
- Smooth animations

## ⚙️ Tech Stack

- **Backend**: Node.js + Express
- **Email**: Nodemailer
- **AI**: OpenAI API (GPT-4 mini)
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **Storage**: JSON file

## 📝 Email Fields

### Required
- **Recipient Email** - Valid email address
- **Message** - Email body (will be AI-improved)
- **Schedule Time** - Future datetime

### Optional
- **Subject** - Will be AI-generated if empty

## 🔔 Notifications

### Success
- Email scheduled successfully
- Auto-hides after 4 seconds

### Errors
- Invalid email format
- Missing required fields
- Schedule time in the past
- API failures
- Email sending errors

## 🛠️ Troubleshooting

### "Email service not configured"
- Check `.env` file has EMAIL_USER and EMAIL_PASSWORD
- Verify Gmail app password is set correctly

### "Invalid email address"
- Use proper format: `user@example.com`

### "Schedule time must be in the future"
- Select a datetime after current time

### Emails not sending
- Check email/password in `.env`
- Verify recipient email is correct
- Check server logs for errors

## 📦 Dependencies

```json
{
  "express": "^4.18.2",
  "nodemailer": "^6.9.7",
  "openai": "^4.28.0",
  "dotenv": "^16.3.1"
}
```

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [Nodemailer Guide](https://nodemailer.com/)
- [OpenAI API](https://platform.openai.com/docs)

## ⚠️ Important Notes

- Keep `.env` file secure (don't commit to version control)
- Gmail requires App-Specific Password (not regular password)
- Scheduler runs every 30 seconds
- Dashboard refreshes every 10 seconds
- Maximum message length enforced by OpenAI

## 📄 License

MIT
