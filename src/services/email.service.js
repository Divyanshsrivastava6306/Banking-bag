const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Your Name" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

    async function sendRegistrationEmail(userEmail, name){
    const subject = 'Welcome to Banking Bag';
    const text = `Hello ${name}, \n\n Best wishes for you as you entered in the Banking-Bag system`;
    const html = `<p> Hello ${name}, </p><p> Thank you for using this</p>`

    await sendEmail(userEmail, subject, text, html);
 }

  async function sendTransactionEmail(userEmail, name, ammount, transactionType){
    const subject = 'Transaction Alert';
    const text = `Hello ${name}, \n\n Your account has been ${transactionType} with amount ${ammount}`;
    const html = `<p> Hello ${name}, </p><p> Your account has been ${transactionType} with amount ${ammount}</p>`

    await sendEmail(userEmail, subject, text, html);
  }

  async function sendTransactionRevarsalEmail(userEmail, name, ammount, transactionType){
    const subject = 'Transaction Reversal Alert';
    const text = `Hello ${name}, \n\n Your account has been ${transactionType} with amount ${ammount}`;
    const html = `<p> Hello ${name}, </p><p> Your account has been ${transactionType} with amount ${ammount}</p>` 

    await sendEmail(userEmail, subject, text, html);
  }

 module.exports = {
    sendRegistrationEmail,
    sendTransactionEmail,
    sendTransactionRevarsalEmail
 }