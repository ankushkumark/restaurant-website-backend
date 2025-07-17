const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const User = require('./models/User');
const Booking = require('./models/Booking'); // ✅ Add this line
const nodemailer = require('nodemailer');



dotenv.config();
const app = express();

app.use(cors({
  origin: '*', // OR specify your Netlify frontend origin if you want to restrict it
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

app.post('/signup', async (req, res) => {
  const { name, email, password, dob, gender } = req.body;
  try {
    const user = new User({ name, email, password, dob, gender });
    await user.save();
    res.send("Signup successful");
  } catch (error) {
    res.status(500).send("Error saving user");
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.send("Wrong email or password");
    }

    if (user.password === password) {
      return res.send("Login successful");
    } else {
      return res.send("Wrong email or password");
    }
  } catch (error) {
    return res.status(500).send("Server error");
  }
});


app.post('/book-table', async (req, res) => {
  const { name, phone, persons, date, time, message } = req.body;

  try {
    // 1. Save in MongoDB
    const booking = new Booking({ name, phone, persons, date, time, message });
    await booking.save();

    // 2. Send email to your inbox
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,     // your email
        pass: process.env.EMAIL_PASS      // your app password (not normal password)
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: 'New Table Booking',
      text: `New reservation:\n\nName: ${name}\nPhone: ${phone}\nPeople: ${persons}\nDate: ${date}\nTime: ${time}\nMessage: ${message}`
    };

    await transporter.sendMail(mailOptions);

    res.send("Your table has been booked. Our team will contact you in 10 minutes.");
  } catch (error) {
    console.error(error);
    res.status(500).send("Booking failed. Try again.");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
