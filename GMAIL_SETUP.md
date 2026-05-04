# Setup Gmail for Real Email Delivery

The system is currently using **Ethereal** (test service). To receive emails at your real Gmail account, follow these steps:

## Step 1: Enable 2-Factor Authentication on Gmail

1. Go to: https://myaccount.google.com/
2. Click **Security** (left sidebar)
3. Scroll down to "2-Step Verification"
4. Click **2-Step Verification**
5. Follow the prompts to enable it

## Step 2: Create an App Password

1. Go to: https://myaccount.google.com/
2. Click **Security** (left sidebar)
3. Scroll down to "App passwords"
4. Select: **Mail** and **Windows Computer** (or your device)
5. Click **Generate**
6. Google will show you a 16-character password
7. **COPY THIS PASSWORD** - you'll need it next

Example app password: `abcd efgh ijkl mnop`

## Step 3: Update Your .env File

Open `/Users/nabeelfaisal/Desktop/ai emailer/.env`

Find these lines:
```
# (Optional) Gmail - uncomment if you have app-specific password
# EMAIL_USER=Info.nabeel.faisal@gmail.com
# EMAIL_PASSWORD=your-app-password
```

Replace with your details:
```
# Gmail Configuration
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=abcd efgh ijkl mnop
```

**Example:**
```
EMAIL_USER=info.nabeel.faisal@gmail.com
EMAIL_PASSWORD=abcd efgh ijkl mnop
```

## Step 4: Update app.js to Use Gmail

Replace the Ethereal configuration with Gmail configuration in `app.js`.

### Find this section (around line 20):
```javascript
// ETHEREAL (Test Service)
let transporter = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  port: 587,
  auth: {
    user: process.env.ETHEREAL_USER,
    pass: process.env.ETHEREAL_PASS,
  },
});
```

### Replace with this:
```javascript
// GMAIL Configuration
let transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});
```

## Step 5: Restart the Server

Kill the current server and restart:
```bash
# Press Ctrl+C to stop current server

# Then restart:
node app.js
```

## Step 6: Test It!

1. Open: http://localhost:3000
2. Schedule an email to your Gmail account: `info.nabeel.faisal@gmail.com`
3. Set time to 1 minute from now
4. Click **Schedule Email**
5. Wait 1 minute
6. **Check your Gmail inbox** - email should appear!

---

## ⚠️ Important Notes

**DO NOT:**
- Share your app password
- Commit .env file to Git
- Use your actual Gmail password (always use app password)

**SECURITY:**
- App passwords work only on this computer
- You can revoke it anytime from Gmail Security settings
- It's safer than your main Gmail password

---

## Troubleshooting

### "Authentication failed"
- Check you copied the app password correctly (16 characters)
- Make sure 2-Factor authentication is enabled
- Try regenerating the app password

### "Email not received"
- Check spam folder
- Check your email address is correct
- Check server logs: `tail -f server.log`
- Make sure scheduled time is in the future

### "SSL certificate error"
- This is normal, Gmail requires secure connection
- Should work fine with the Gmail configuration above

---

## After Setup Works

You can now:
- Send unlimited emails to real Gmail accounts
- Receive actual emails in your inbox
- Use the dashboard with real email addresses
- Keep using the same system - just different email provider

---

## Reverting to Ethereal (Optional)

If you want to go back to Ethereal:
- Comment out Gmail lines in .env
- Uncomment Ethereal lines in .env  
- Change app.js back to Ethereal config
- Restart server

