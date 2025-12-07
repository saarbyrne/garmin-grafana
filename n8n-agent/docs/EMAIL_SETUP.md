# Email SMTP Setup Guide for n8n

Complete guide to configuring email credentials in n8n without SSL errors.

---

## Gmail SMTP Configuration

### Step 1: Get App-Specific Password

1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. If you don't see this option:
   - Go to [myaccount.google.com/security](https://myaccount.google.com/security)
   - Enable **2-Step Verification** first
   - Then return to app passwords page
3. Click **Select app** → **Mail**
4. Click **Select device** → **Other (Custom name)**
5. Type: `n8n workflow`
6. Click **Generate**
7. **Copy the 16-character password** (example: `abcd efgh ijkl mnop`)
8. Remove spaces: `abcdefghijklmnop`

### Step 2: Create SMTP Credential in n8n

1. In n8n, click **Credentials** (top right)
2. Click **Add Credential**
3. Search for **SMTP** → Select it
4. Fill in **EXACTLY** as follows:

```
Name: Gmail SMTP
Host: smtp.gmail.com
Port: 587
Security: STARTTLS
User: your_email@gmail.com
Password: [paste your 16-character app password]
From Email: your_email@gmail.com
```

**CRITICAL SETTINGS**:
- ✅ Port **MUST** be `587` (NOT 465)
- ✅ Security **MUST** be `STARTTLS` (NOT SSL/TLS)
- ✅ Use app password (NOT your regular Gmail password)

5. Click **Save**

### Step 3: Test the Connection

In n8n, add a simple test workflow:
1. Add **Manual Trigger** node
2. Add **Send Email** node
3. Select your SMTP credential
4. Set To: `your_email@gmail.com`
5. Subject: `Test`
6. Message: `This is a test`
7. Click **Execute Workflow**
8. Check your inbox!

---

## Common SMTP Configurations

### Gmail
```
Host: smtp.gmail.com
Port: 587
Security: STARTTLS
User: your_email@gmail.com
Password: [app password]
```

### Outlook / Office 365
```
Host: smtp-mail.outlook.com
Port: 587
Security: STARTTLS
User: your_email@outlook.com
Password: [your password]
```

### Yahoo Mail
```
Host: smtp.mail.yahoo.com
Port: 587
Security: STARTTLS
User: your_email@yahoo.com
Password: [app password]
```

### Custom SMTP Server
```
Host: mail.yourdomain.com
Port: 587 (or 465 for SSL)
Security: STARTTLS (or SSL if port 465)
User: your_email@yourdomain.com
Password: [your password]
```

---

## Troubleshooting SSL/TLS Errors

### Error: "wrong version number"

**Problem**: Using SSL on a STARTTLS port or vice versa

**Fix**:
- If Port 587: Use **STARTTLS**
- If Port 465: Use **SSL/TLS**
- If Port 25: Use **None** (unencrypted - not recommended)

### Error: "Connection timeout"

**Possible causes**:
1. Firewall blocking port 587
2. VPN interfering
3. ISP blocking SMTP

**Fix**:
- Try port 465 with SSL/TLS
- Disable VPN temporarily
- Check firewall settings

### Error: "Authentication failed"

**Causes**:
1. Wrong password (not using app password)
2. 2FA not enabled on Google account
3. "Less secure app access" disabled

**Fix**:
1. Use app-specific password (NOT regular password)
2. Enable 2FA on Google account
3. Generate new app password

### Error: "self signed certificate"

**Problem**: n8n can't verify SSL certificate

**Fix**: In SMTP credential settings:
- Enable "Ignore SSL Issues" option (if available)
- Or use port 587 with STARTTLS instead

---

## n8n Email Send Node Configuration

After credential is set up, configure the **Send Email** node:

```javascript
// In your workflow's "Send Email Report" node:

Credentials: [Select your Gmail SMTP credential]
From Email: {{ $env.EMAIL_FROM }}  // or hardcode: your_email@gmail.com
To Email: {{ $env.EMAIL_TO }}      // or hardcode: recipient@gmail.com
Subject: {{ $json.subject }}
Email Format: HTML
Message: {{ $json.htmlBody }}
```

**Using Environment Variables** (recommended):

In n8n Settings → Variables:
```
EMAIL_FROM=your_email@gmail.com
EMAIL_TO=your_email@gmail.com
```

Or hardcode directly in the node.

---

## Security Best Practices

### ✅ DO:
- Use app-specific passwords
- Use STARTTLS when possible (port 587)
- Store credentials in n8n credential manager
- Use environment variables for email addresses
- Enable 2FA on email account

### ❌ DON'T:
- Use your regular email password in n8n
- Hardcode passwords in workflow JSON
- Share n8n credentials
- Disable SSL entirely (port 25 unencrypted)
- Commit credentials to git

---

## Alternative: Using Gmail API

If SMTP doesn't work, you can use Gmail API instead:

1. In n8n, use **Gmail** node instead of **Send Email**
2. Authenticate with OAuth2
3. More reliable but requires Google Cloud setup

**When to use Gmail API**:
- SMTP keeps failing
- Need better deliverability
- Want to avoid app passwords
- Need advanced features (labels, threads, etc.)

---

## Testing Your Configuration

### Quick Test Workflow

```json
{
  "nodes": [
    {
      "name": "Manual Trigger",
      "type": "n8n-nodes-base.manualTrigger"
    },
    {
      "name": "Send Test Email",
      "type": "n8n-nodes-base.emailSend",
      "parameters": {
        "fromEmail": "your_email@gmail.com",
        "toEmail": "your_email@gmail.com",
        "subject": "n8n SMTP Test",
        "text": "If you receive this, SMTP is working correctly!"
      },
      "credentials": {
        "smtp": {
          "id": "YOUR_CREDENTIAL_ID",
          "name": "Gmail SMTP"
        }
      }
    }
  ]
}
```

1. Import this test workflow
2. Select your SMTP credential
3. Execute
4. Check inbox

If you receive the email: ✅ **SMTP is configured correctly!**

---

## Port Reference

| Port | Security | When to Use |
|------|----------|-------------|
| 25   | None     | ❌ Never (deprecated, insecure) |
| 465  | SSL/TLS  | ✅ Legacy secure SMTP |
| 587  | STARTTLS | ✅ Modern secure SMTP (recommended) |
| 2525 | STARTTLS | ✅ Alternative (some providers) |

**Recommended**: Port 587 with STARTTLS

---

## Summary

**For Gmail in n8n**:
1. ✅ Get app password from Google
2. ✅ Use port 587
3. ✅ Select STARTTLS security
4. ✅ Paste app password (remove spaces)
5. ✅ Test with simple email

**If still getting SSL errors**:
- Double-check port is 587 (not 465)
- Ensure STARTTLS is selected (not SSL/TLS)
- Try creating a fresh credential
- Test outside n8n with a mail client

---

**Need help?** Check the [n8n SMTP documentation](https://docs.n8n.io/integrations/builtin/credentials/smtp/) for more details.
