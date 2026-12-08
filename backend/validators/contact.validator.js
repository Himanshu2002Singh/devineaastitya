import { email, phone, text } from './fields.js';

export const contactInput = body => ({
  name: text(body.name, 'Full name', { max: 120 }),
  email: email(body.email),
  phone: phone(body.phone, 'Phone', { required: false }),
  subject: text(body.subject, 'Subject', { max: 190, required: false }),
  message: text(body.message, 'Message', { max: 5000 }),
});
