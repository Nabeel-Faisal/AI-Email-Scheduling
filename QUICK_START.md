# ⚡ QUICK START GUIDE

## 🚀 GET STARTED IN 30 SECONDS

### Already Running? 
Yes! Just open your browser:

```
👉 http://localhost:3000
```

---

## 📋 3-STEP TUTORIAL

### Step 1️⃣: Open Dashboard
```
Open your browser → http://localhost:3000
```

### Step 2️⃣: Fill Email Form
```
Recipient Email:  your-email@example.com
Subject:          (Leave empty - AI will generate)
Message:          Hello! This is my message
Schedule Time:    Select a time in the future
```

### Step 3️⃣: Click Schedule
```
Click "Schedule Email" button
✅ Email appears in table as "Pending"
⏳ Scheduler will send automatically at scheduled time
```

---

## 🎯 WHAT HAPPENS NEXT

1. **You Schedule Email** → System saves it
2. **AI Processes** → Improves message & generates subject
3. **Dashboard Shows** → Email appears as "Pending"
4. **Scheduler Runs** → Every 30 seconds, checks for due emails
5. **Automatic Send** → When time arrives, sends via Ethereal
6. **Status Updates** → Dashboard changes to "Sent" ✅

---

## 🧪 TEST IMMEDIATELY

Try this:
1. Email: `test@example.com`
2. Message: `Hi! Testing the system`
3. Time: 5 minutes from now
4. Click Schedule
5. Wait 5 minutes → Status becomes "Sent"
6. Check: https://ethereal.email/messages

---

## 📱 FEATURES AT A GLANCE

| Feature | Status |
|---------|--------|
| Schedule Emails | ✅ |
| AI Message Improvement | ✅ |
| Auto Subject Generation | ✅ |
| Real-time Dashboard | ✅ |
| Automatic Sending | ✅ |
| Status Tracking | ✅ |
| Delete Emails | ✅ |
| Mobile Responsive | ✅ |

---

## 🔗 USEFUL LINKS

| Purpose | URL |
|---------|-----|
| Dashboard | http://localhost:3000 |
| API Endpoints | http://localhost:3000/api |
| Get All Emails | http://localhost:3000/api/emails |
| View Test Emails | https://ethereal.email/messages |

---

## ⚙️ SERVER COMMANDS

```bash
# Check server is running
lsof -i :3000

# View logs
tail server.log

# Restart server
pkill -f "node.*app.js"
node app.js

# Clear all emails
echo "[]" > emails.json
```

---

## 🛠️ API EXAMPLES

### Schedule Email (Terminal)
```bash
curl -X POST http://localhost:3000/api/schedule \
  -H "Content-Type: application/json" \
  -d '{
    "recipientEmail": "user@example.com",
    "subject": "",
    "message": "Hello world",
    "scheduleTime": "2026-05-03T18:00:00"
  }'
```

### Get All Emails
```bash
curl http://localhost:3000/api/emails | jq
```

### Delete Email
```bash
curl -X DELETE http://localhost:3000/api/email/{EMAIL_ID}
```

---

## ❓ FAQ

**Q: Where are emails sent?**
A: To Ethereal Email service. View at: https://ethereal.email/messages

**Q: Will it send real emails?**
A: Currently using Ethereal (test service). Can be configured for Gmail/SendGrid.

**Q: How often does scheduler run?**
A: Every 30 seconds

**Q: Dashboard refresh rate?**
A: Every 10 seconds (auto-refresh)

**Q: Can I delete emails?**
A: Yes! Click Delete button in the table

**Q: How many emails can I schedule?**
A: Unlimited (system scales)

---

## 📞 SUPPORT

If something doesn't work:
1. Check server is running: `lsof -i :3000`
2. Refresh browser: `Cmd+Shift+R`
3. Check logs: `tail server.log`
4. Restart server: `node app.js`

---

## 🎉 THAT'S IT!

You now have a fully functional **AI Email Scheduler** running locally!

Enjoy! 🚀
