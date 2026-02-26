const express = require('express');
const app = express();
app.use(express.json());

// db
const users = [];
const otps = {}; 

const findUser = (identifier) => users.find(u => u.email === identifier || u.phone === identifier);


app.post('/api/auth/signup', (req, res) => {
    const { email, phone, password, referralCode } = req.body;

    if (!password || (!email && !phone)) {
        return res.status(400).json({ message: "Email or Phone and Password are required." });
    }

    if (findUser(email || phone)) {
        return res.status(409).json({ message: "User already exists with this email/phone." });
    }

    const newUser = {
        id: Date.now().toString(),
        email,
        phone,
        password, 
        referralCode: referralCode || null,
        isVerified: false,
        createdAt: new Date()
    };

    users.push(newUser);

    const identifier = email || phone;
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60000); 

    otps[identifier] = { code: otpCode, expiresAt };
    console.log(`[SIGNUP OTP] To: ${identifier} | OTP: ${otpCode}`);

    res.status(201).json({
        message: "Signup successful. Please verify your account with the OTP sent to you.",
        identifier: identifier
    });
});


app.post('/api/auth/verify', (req, res) => {
    const { identifier, otp } = req.body;
    const storedOtp = otps[identifier];
    
    if (!storedOtp) {
        return res.status(404).json({ message: "No OTP found for this user." });
    }

    if (new Date() > storedOtp.expiresAt) {
        delete otps[identifier];
        return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    if (storedOtp.code !== otp) {
        return res.status(401).json({ message: "Invalid OTP code." });
    }

    const user = findUser(identifier);
    if (user) {
        user.isVerified = true;
        delete otps[identifier]; // Clean up
        return res.status(200).json({ message: "Account verified successfully!", user });
    }

    res.status(404).json({ message: "User not found." });
});


app.post('/api/auth/resend-otp', (req, res) => {
    const { identifier } = req.body;
    const user = findUser(identifier);

    if (!user) {
        return res.status(404).json({ message: "User not found. Please sign up first." });
    }

    if (user.isVerified) {
        return res.status(400).json({ message: "This account is already verified." });
    }

   
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60000);

    otps[identifier] = { code: otpCode, expiresAt };
    console.log(`[RESEND OTP] To: ${identifier} | OTP: ${otpCode}`);

    res.status(200).json({ message: "A new OTP has been generated and sent." });
}); 

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Chuks Kitchen User API running on http://localhost:${PORT}`);
    console.log(`Endpoints:`);
    console.log(`- POST /api/auth/signup`);
    console.log(`- POST /api/auth/verify`);
    console.log(`- POST /api/auth/resend-otp`);
});