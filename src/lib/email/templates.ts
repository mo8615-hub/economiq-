const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function resetEmail({ name, link, minutes }: { name: string; link: string; minutes: number }) {
  const text = [
    `Hi ${name},`,
    '',
    'Someone asked to reset the password for your ECONOMIQ account. If that was you, open this link to choose a new password:',
    '',
    link,
    '',
    `The link works once and expires in ${minutes} minutes.`,
    "If you didn't ask for this, you can ignore this email. Your password won't change.",
    '',
    'ECONOMIQ',
  ].join('\n');
  const html = `<!doctype html><html><body style="margin:0;background:#05060a;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#e6e8ef">
<div style="max-width:480px;margin:0 auto;padding:32px 24px">
  <p style="font-weight:600;letter-spacing:.2em;font-size:13px;color:#fff;margin:0 0 24px">ECONOMIQ</p>
  <p style="margin:0 0 16px">Hi ${esc(name)},</p>
  <p style="margin:0 0 24px;line-height:1.6">Someone asked to reset the password for your ECONOMIQ account. If that was you, choose a new password:</p>
  <p style="margin:0 0 24px"><a href="${esc(link)}" style="display:inline-block;background:#7552fb;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600">Reset my password</a></p>
  <p style="margin:0 0 8px;font-size:13px;color:#9aa3bb;line-height:1.6">The link works once and expires in ${minutes} minutes. If you didn&#39;t ask for this, ignore this email. Your password won&#39;t change.</p>
  <p style="margin:24px 0 0;font-size:12px;color:#7e88a4;word-break:break-all">${esc(link)}</p>
</div></body></html>`;
  return { subject: 'Reset your ECONOMIQ password', text, html };
}
