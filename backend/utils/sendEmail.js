const transporter = require('../config/mail');

const sendEmail = async ({ to, subject, html }) => {
  try {
    const mailOptions = {
      from: `"SkillSync Team" <${process.env.EMAIL_USER || 'lokeshdudala996@gmail.com'}>`,
      to,
      subject,
      html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email notification successfully sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`Nodemailer dispatcher error for recipient ${to}:`, error);
    throw error;
  }
};

// Common HTML header and footer layout
const getTemplate = (title, content) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${title}</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f8fafc;
            margin: 0;
            padding: 0;
            color: #1e293b;
          }
          .container {
            max-width: 600px;
            margin: 30px auto;
            background-color: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            border: 1px solid #e2e8f0;
          }
          .header {
            background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%);
            padding: 30px 20px;
            text-align: center;
          }
          .header h1 {
            color: #ffffff;
            margin: 0;
            font-size: 28px;
            font-weight: 800;
            letter-spacing: -0.5px;
          }
          .content {
            padding: 40px 30px;
            line-height: 1.6;
          }
          .content p {
            margin: 0 0 16px;
            font-size: 15px;
            color: #334155;
          }
          .btn {
            display: inline-block;
            background-color: #8b5cf6;
            color: #ffffff !important;
            text-decoration: none;
            padding: 12px 28px;
            font-weight: 600;
            border-radius: 8px;
            margin: 20px 0;
            font-size: 14px;
            text-align: center;
          }
          .btn:hover {
            background-color: #7c3aed;
          }
          .footer {
            background-color: #f1f5f9;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
          }
          .footer a {
            color: #8b5cf6;
            text-decoration: none;
          }
          .detail-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
          }
          .detail-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
            font-size: 14px;
          }
          .detail-row:last-child {
            margin-bottom: 0;
          }
          .detail-label {
            font-weight: 600;
            color: #475569;
          }
          .detail-value {
            color: #0f172a;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>SkillSync</h1>
          </div>
          <div class="content">
            ${content}
          </div>
          <div class="footer">
            <p>You received this email because you are registered with SkillSync.</p>
            <p>© ${new Date().getFullYear()} SkillSync Corp. Delhi, India.</p>
          </div>
        </div>
      </body>
    </html>
  `;
};

// 1. Send Welcome Email
const sendWelcomeEmail = async (to, name, role) => {
  const content = `
    <p>Dear ${name},</p>
    <p>Welcome to <strong>SkillSync</strong>! Your registration as a <strong>${role}</strong> was successful.</p>
    <p>We are excited to help you sync your skills with top job listings and recruiter networks. Please log in to complete your profile, customize your skills registry, or list your company details.</p>
    
    <div class="detail-box">
      <div class="detail-row">
        <span class="detail-label">Registered Name:</span>
        <span class="detail-value">${name}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Registered Email:</span>
        <span class="detail-value">${to}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Registered Role:</span>
        <span class="detail-value">${role}</span>
      </div>
    </div>

    <center>
      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" class="btn">Access SkillSync Dashboard</a>
    </center>
    <p>Best regards,<br>The SkillSync Team</p>
  `;
  return sendEmail({
    to,
    subject: 'Welcome to SkillSync',
    html: getTemplate('Welcome to SkillSync', content)
  });
};

// 2. Send Recruiter Account Created (by Admin)
const sendRecruiterCreatedEmail = async (to, name, tempPassword) => {
  const content = `
    <p>Dear ${name},</p>
    <p>An administrator has successfully created a Recruiter account for you on <strong>SkillSync</strong>.</p>
    <p>Please use the credentials below to log in. <strong>You will be required to change your password immediately after your first login</strong> for security purposes.</p>
    
    <div class="detail-box">
      <div class="detail-row">
        <span class="detail-label">Recruiter Name:</span>
        <span class="detail-value">${name}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Login Email:</span>
        <span class="detail-value">${to}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Temporary Password:</span>
        <span class="detail-value" style="font-family: monospace; font-weight: 700; color: #7c3aed; background: #ede9fe; padding: 2px 6px; border-radius: 4px;">${tempPassword}</span>
      </div>
    </div>

    <center>
      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" class="btn">Login & Reset Password</a>
    </center>
    <p>Best regards,<br>The SkillSync Admin Team</p>
  `;
  return sendEmail({
    to,
    subject: 'Recruiter Account Created Successfully',
    html: getTemplate('Recruiter Account Created', content)
  });
};

// 3. Send Job Application Submitted Confirmation
const sendApplicationSubmittedEmail = async (to, name, jobTitle, companyName) => {
  const content = `
    <p>Dear ${name},</p>
    <p>Your job application has been submitted successfully to <strong>${companyName}</strong>.</p>
    <p>The recruiter is reviewing applications and will update your status as evaluations proceed.</p>
    
    <div class="detail-box">
      <div class="detail-row">
        <span class="detail-label">Candidate Name:</span>
        <span class="detail-value">${name}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Applied Position:</span>
        <span class="detail-value">${jobTitle}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Company Name:</span>
        <span class="detail-value">${companyName}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Application Date:</span>
        <span class="detail-value">${new Date().toLocaleDateString()}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Status:</span>
        <span class="detail-value" style="color: #d97706; font-weight: bold;">Pending Review</span>
      </div>
    </div>

    <center>
      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/applications" class="btn">Track Application Status</a>
    </center>
    <p>Best regards,<br>The SkillSync Recruitment Desk</p>
  `;
  return sendEmail({
    to,
    subject: 'Application Submitted Successfully',
    html: getTemplate('Application Submitted', content)
  });
};

// 4. Send Application Accepted
const sendApplicationAcceptedEmail = async (to, name, jobTitle, companyName) => {
  const content = `
    <p>Dear ${name},</p>
    <h2 style="color: #10b981; font-weight: 700; margin: 0 0 16px;">Congratulations! 🎉</h2>
    <p>We are thrilled to inform you that your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been <strong>Accepted</strong> by the recruitment board!</p>
    <p>The recruiter will contact you shortly regarding the next interview steps, paperwork, or onboarding processes. You can also view details and contact info on the dashboard.</p>
    
    <div class="detail-box" style="border-left: 4px solid #10b981;">
      <div class="detail-row">
        <span class="detail-label">Job Title:</span>
        <span class="detail-value">${jobTitle}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Company:</span>
        <span class="detail-value">${companyName}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Current Status:</span>
        <span class="detail-value" style="color: #10b981; font-weight: bold;">Accepted</span>
      </div>
    </div>

    <center>
      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/applications" class="btn" style="background-color: #10b981;">Go to Applications</a>
    </center>
    <p>Best of luck!<br>The ${companyName} Recruiting Team</p>
  `;
  return sendEmail({
    to,
    subject: 'Congratulations! Your Application Has Been Accepted',
    html: getTemplate('Application Accepted', content)
  });
};

// 5. Send Application Rejected
const sendApplicationRejectedEmail = async (to, name, jobTitle, companyName) => {
  const content = `
    <p>Dear ${name},</p>
    <p>Thank you for your interest in the <strong>${jobTitle}</strong> position at <strong>${companyName}</strong>. We appreciate you taking the time to apply and interview with us.</p>
    <p>After careful review of all submissions, we regret to inform you that we have decided to move forward with other candidates whose qualifications closely match our current requirements.</p>
    <p>We encourage you to check our portal frequently for new listings, as additional positions matching your skills are published daily.</p>
    
    <div class="detail-box" style="border-left: 4px solid #ef4444;">
      <div class="detail-row">
        <span class="detail-label">Job Title:</span>
        <span class="detail-value">${jobTitle}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Company:</span>
        <span class="detail-value">${companyName}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Status:</span>
        <span class="detail-value" style="color: #ef4444; font-weight: bold;">Rejected</span>
      </div>
    </div>

    <p>We wish you the very best in your job hunt and career endeavors.</p>
    <p>Best regards,<br>The ${companyName} Recruiting Team</p>
  `;
  return sendEmail({
    to,
    subject: 'Application Status Update',
    html: getTemplate('Application Status Update', content)
  });
};

module.exports = {
  sendWelcomeEmail,
  sendRecruiterCreatedEmail,
  sendApplicationSubmittedEmail,
  sendApplicationAcceptedEmail,
  sendApplicationRejectedEmail
};
