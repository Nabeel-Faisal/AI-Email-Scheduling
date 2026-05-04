// ===== DOM ELEMENTS =====
const emailForm = document.getElementById('emailForm');
const emailInput = document.getElementById('email');
const subjectInput = document.getElementById('subject');
const messageInput = document.getElementById('message');
const scheduleTimeInput = document.getElementById('scheduleTime');
const submitBtn = document.getElementById('submitBtn');
const processingText = document.getElementById('processingText');
const successMessage = document.getElementById('successMessage');
const errorMessage = document.getElementById('errorMessage');
const emailsList = document.getElementById('emailsList');
const refreshBtn = document.getElementById('refreshBtn');
const lastUpdated = document.getElementById('lastUpdated');

// Status counters
const totalCount = document.getElementById('totalCount');
const pendingCount = document.getElementById('pendingCount');
const sentCount = document.getElementById('sentCount');
const failedCount = document.getElementById('failedCount');

// ===== UTILITY FUNCTIONS =====

// Format date time
function formatDateTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// Set minimum datetime to now
function setMinDateTime() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    scheduleTimeInput.min = now.toISOString().slice(0, 16);
}

// Show success message
function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.classList.remove('hidden');
    setTimeout(() => {
        successMessage.classList.add('hidden');
    }, 4000);
}

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    setTimeout(() => {
        errorMessage.classList.add('hidden');
    }, 4000);
}

// Update last updated time
function updateLastUpdated() {
    const now = new Date();
    lastUpdated.textContent = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// ===== API CALLS =====

// Fetch all emails
async function fetchEmails() {
    try {
        const response = await fetch('/api/emails');
        if (!response.ok) throw new Error('Failed to fetch emails');
        return await response.json();
    } catch (err) {
        console.error('Error fetching emails:', err);
        showError('Failed to load emails');
        return [];
    }
}

// Schedule new email
async function scheduleEmail(data) {
    try {
        submitBtn.disabled = true;
        processingText.classList.remove('hidden');

        const response = await fetch('/api/schedule', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Failed to schedule email');
        }

        showSuccess('✓ Email scheduled successfully!');
        emailForm.reset();
        setMinDateTime();
        await loadEmails();
        return true;
    } catch (err) {
        console.error('Error scheduling email:', err);
        showError('✗ ' + err.message);
        return false;
    } finally {
        submitBtn.disabled = false;
        processingText.classList.add('hidden');
    }
}

// Delete email
async function deleteEmail(id) {
    if (!confirm('Are you sure you want to delete this scheduled email?')) {
        return;
    }

    try {
        const response = await fetch(`/api/email/${id}`, { method: 'DELETE' });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Failed to delete email');
        }

        showSuccess('✓ Email deleted successfully');
        await loadEmails();
    } catch (err) {
        console.error('Error deleting email:', err);
        showError('✗ Failed to delete email');
    }
}

// ===== UI RENDERING =====

// Render emails table
function renderEmails(emails) {
    if (emails.length === 0) {
        emailsList.innerHTML = '<tr class="empty-row"><td colspan="6">No scheduled emails yet</td></tr>';
        return;
    }

    emailsList.innerHTML = emails.map(email => `
        <tr>
            <td>
                <a href="mailto:${email.recipientEmail}" class="email-link">
                    ${email.recipientEmail}
                </a>
            </td>
            <td><strong>${email.subject}</strong></td>
            <td>
                <div class="schedule-time">${formatDateTime(email.scheduleTime)}</div>
            </td>
            <td>
                <span class="status-badge ${email.status.toLowerCase()}">
                    ${email.status}
                </span>
            </td>
            <td>
                <div class="message-preview" title="${email.message}">
                    ${email.message}
                </div>
            </td>
            <td>
                <button class="btn btn-danger" onclick="deleteEmail('${email.id}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Update status counters
function updateStatusCounts(emails) {
    const total = emails.length;
    const pending = emails.filter(e => e.status === 'Pending').length;
    const sent = emails.filter(e => e.status === 'Sent').length;
    const failed = emails.filter(e => e.status === 'Failed').length;

    totalCount.textContent = total;
    pendingCount.textContent = pending;
    sentCount.textContent = sent;
    failedCount.textContent = failed;
}

// Load and display emails
async function loadEmails() {
    const emails = await fetchEmails();
    renderEmails(emails);
    updateStatusCounts(emails);
    updateLastUpdated();
}

// ===== EVENT LISTENERS =====

// Form submission
emailForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const subject = subjectInput.value.trim();
    const message = messageInput.value.trim();
    const scheduleTime = scheduleTimeInput.value;

    // Validation
    if (!email) {
        showError('Please enter recipient email');
        return;
    }

    if (!message) {
        showError('Please enter email message');
        return;
    }

    if (!scheduleTime) {
        showError('Please select schedule time');
        return;
    }

    // Schedule email
    await scheduleEmail({
        recipientEmail: email,
        subject: subject || '',
        message: message,
        scheduleTime: scheduleTime
    });
});

// Refresh button
refreshBtn.addEventListener('click', async () => {
    refreshBtn.disabled = true;
    refreshBtn.classList.add('loading');
    await loadEmails();
    refreshBtn.disabled = false;
    refreshBtn.classList.remove('loading');
});

// ===== INITIALIZATION =====

document.addEventListener('DOMContentLoaded', () => {
    // Set minimum datetime
    setMinDateTime();

    // Load emails on page load
    loadEmails();

    // Auto-refresh every 10 seconds
    setInterval(loadEmails, 10000);

    console.log('✓ AI Email Scheduler Dashboard Loaded');
});
