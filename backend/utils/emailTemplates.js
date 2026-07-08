const wrapper = (title, bodyHtml) => `
  <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #232838;">
    <div style="background: #1E2A4C; padding: 20px 24px; border-radius: 10px 10px 0 0;">
      <span style="color: #1D9A8E; font-weight: 800; font-size: 14px;">HR</span>
      <span style="color: #ffffff; font-weight: 700; margin-left: 8px;">Presidio People</span>
    </div>
    <div style="border: 1px solid #E3E6EC; border-top: none; border-radius: 0 0 10px 10px; padding: 24px;">
      <h2 style="margin-top: 0; color: #1E2A4C;">${title}</h2>
      ${bodyHtml}
    </div>
    <p style="font-size: 12px; color: #6B7280; margin-top: 16px;">
      This is an automated message from the HR Management System. Please do not reply to this email.
    </p>
  </div>
`;

exports.welcomeEmail = ({ name, email, tempPassword }) =>
  wrapper(
    `Welcome aboard, ${name}!`,
    `
      <p>Your HR account has been created. Here are your login details:</p>
      <p>
        <strong>Email:</strong> ${email}<br/>
        ${tempPassword ? `<strong>Temporary password:</strong> ${tempPassword}<br/>` : ''}
      </p>
      ${tempPassword ? '<p>Please log in and change your password as soon as possible.</p>' : ''}
      <p>You can now view your dashboard, apply for leave, and track your attendance.</p>
    `
  );

exports.leaveAppliedEmail = ({ employeeName, leaveType, startDate, endDate, reason }) =>
  wrapper(
    'New leave request submitted',
    `
      <p><strong>${employeeName}</strong> has submitted a new leave request:</p>
      <p>
        <strong>Type:</strong> ${leaveType}<br/>
        <strong>From:</strong> ${new Date(startDate).toLocaleDateString()}<br/>
        <strong>To:</strong> ${new Date(endDate).toLocaleDateString()}<br/>
        <strong>Reason:</strong> ${reason}
      </p>
      <p>Please review it from the Leave Requests page.</p>
    `
  );

exports.leaveReviewedEmail = ({ employeeName, status, leaveType, startDate, endDate, reviewComment }) =>
  wrapper(
    `Your leave request was ${status}`,
    `
      <p>Hi ${employeeName},</p>
      <p>Your <strong>${leaveType}</strong> leave request from
        <strong>${new Date(startDate).toLocaleDateString()}</strong> to
        <strong>${new Date(endDate).toLocaleDateString()}</strong>
        has been <strong style="color: ${status === 'approved' ? '#1D8348' : '#C0392B'};">${status}</strong>.
      </p>
      ${reviewComment ? `<p><strong>Comment:</strong> ${reviewComment}</p>` : ''}
    `
  );
