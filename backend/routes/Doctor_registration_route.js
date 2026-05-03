const express = require('express');
const router = express.Router();
const Doctor_Schema = require('../models/Doctor_registration_Schema');

router.post('/doctor_registration', async (req, res) => {
    const name = req.body.name;
    const exp = req.body.exp;
    const sp = req.body.sp;
    const aform = req.body.aform;
    const atill = req.body.atill;
    const Degrees = req.body.Degrees;
    const location = req.body.location; // new field
    const exists = await Doctor_Schema.findOne({ name: name });
    if (!exists) {
        try {
            await Doctor_Schema.create({ name, exp, sp, aform, atill, Degrees, location });
            res.json({ message: "Doctor registered successfully!" });
        } catch (err) {
            res.status(500).json({ error: "Doctor Registration failed", details: err.message });
        }
    }
    else {
        res.status(409).json({ error: "Conflict" });
    }
});

router.post('/doctor_login', async (req, res) => {
    const name = req.body.name;
    try {
        const doctor = await Doctor_Schema.findOne({ name: name });
        if (doctor) {
            res.json({ message: "Doctor login successful", doctor });
        } else {
            res.status(401).json({ error: "Doctor not found" });
        }
    } catch (err) {
        res.status(500).json({ error: "Login failed" });
    }
});

router.get('/doctors', async (req, res) => {
    try {
        const doctors = await Doctor_Schema.find({});
        res.json(doctors);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch doctors" });
    }
});

router.post('/doctor_partner', async (req, res) => {
    const { doctorName, partnerName } = req.body;
    try {
        const doctor = await Doctor_Schema.findOne({ name: doctorName });
        const partner = await Doctor_Schema.findOne({ name: partnerName });
        if (!doctor || !partner) return res.status(404).json({ error: "Doctor not found" });

        const isPartner = doctor.trustedPartners && doctor.trustedPartners.includes(partnerName);
        const requestSent = doctor.partnerRequestsSent && doctor.partnerRequestsSent.includes(partnerName);
        
        if (isPartner) {
            // Remove partnership
            await Doctor_Schema.findOneAndUpdate({ name: doctorName }, { $pull: { trustedPartners: partnerName } });
            await Doctor_Schema.findOneAndUpdate({ name: partnerName }, { $pull: { trustedPartners: doctorName } });
            res.json({ message: "Partnership removed" });
        } else if (requestSent) {
            // Cancel request
            await Doctor_Schema.findOneAndUpdate({ name: doctorName }, { $pull: { partnerRequestsSent: partnerName } });
            await Doctor_Schema.findOneAndUpdate({ name: partnerName }, { $pull: { partnerRequestsReceived: doctorName } });
            res.json({ message: "Request cancelled" });
        } else {
            // Send request
            await Doctor_Schema.findOneAndUpdate({ name: doctorName }, { $addToSet: { partnerRequestsSent: partnerName } });
            await Doctor_Schema.findOneAndUpdate({ name: partnerName }, { $addToSet: { partnerRequestsReceived: doctorName } });
            res.json({ message: "Request sent" });
        }
    } catch (err) {
        res.status(500).json({ error: "Failed to update partner" });
    }
});

router.post('/doctor_partner_respond', async (req, res) => {
    const { doctorName, requesterName, action } = req.body; // action: 'accept' | 'reject'
    try {
        // Always remove the pending request
        await Doctor_Schema.findOneAndUpdate({ name: doctorName }, { $pull: { partnerRequestsReceived: requesterName } });
        await Doctor_Schema.findOneAndUpdate({ name: requesterName }, { $pull: { partnerRequestsSent: doctorName } });

        if (action === 'accept') {
            await Doctor_Schema.findOneAndUpdate({ name: doctorName }, { $addToSet: { trustedPartners: requesterName } });
            await Doctor_Schema.findOneAndUpdate({ name: requesterName }, { $addToSet: { trustedPartners: doctorName } });
            res.json({ message: "Request accepted!" });
        } else {
            res.json({ message: "Request rejected" });
        }
    } catch (err) {
        res.status(500).json({ error: "Failed to respond to request" });
    }
});

module.exports = router;