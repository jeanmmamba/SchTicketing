const functions = require("firebase-functions");
const nodemailer = require("nodemailer");
const cors = require("cors")({ origin: true });

// Gmail transport
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "your-email@gmail.com", // replace with your Gmail
    pass: "your-app-password" // use Gmail App Password, not your real password
  }
});

// Send email function
exports.sendEmail = functions.https.onRequest((req, res) => {
  cors(req, res, () => {
    if (req.method !== "POST") {
      return res.status(405).send("Method Not Allowed");
    }

    const { to, subject, message } = req.body;

    const mailOptions = {
      from: "your-email@gmail.com",
      to,
      subject,
      text: message
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("Error sending email:", error);
        return res.status(500).send(error.toString());
      }
      return res.status(200).send("Email sent: " + info.response);
    });
  });
});
