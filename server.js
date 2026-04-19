const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors()); 
app.use(express.json());

// --- 1. TLS & AUTH OPTIMIZED CONNECTION ---
// Isme humne tls=true aur authSource=admin add kiya hai security bypass ke liye
const dbURI = "mongodb://admin:eduvibe123@cluster0-shard-00-00.vchgern.mongodb.net:27017,cluster0-shard-00-01.vchgern.mongodb.net:27017,cluster0-shard-00-02.vchgern.mongodb.net:27017/eduvibe?ssl=true&replicaSet=atlas-vchgern-shard-0&authSource=admin&retryWrites=true&w=majority&tls=true";

mongoose.connect(dbURI)
.then(() => {
    console.log("-----------------------------------------");
    console.log("🚀 CLOUD DATABASE CONNECTED SUCCESSFULLY!");
    console.log("-----------------------------------------");
})
.catch(err => {
    console.log("❌ CONNECTION ERROR:", err.message);
    console.log("Tip: Agar ye fail ho raha hai, toh ye 100% ISP Port Blocking hai.");
});

// --- 2. DATA SCHEMA ---
const studentSchema = new mongoose.Schema({
    rollNo: { type: String, required: true, unique: true },
    stream: { type: String, default: "BCA" },
    year: { type: String, default: "3rd Year" },
    progress: { type: Map, of: Number, default: {} }
});

const Student = mongoose.model('Student', studentSchema);

// --- 3. API ROUTES ---
app.post('/api/login', async (req, res) => {
    try {
        const { rollNo, stream, year } = req.body;
        let student = await Student.findOne({ rollNo: rollNo.toString() });
        if (!student) {
            student = new Student({ rollNo: rollNo.toString(), stream, year });
            await student.save();
        }
        res.status(200).json(student);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/update-progress', async (req, res) => {
    try {
        const { rollNo, subjectId, percentage } = req.body;
        const student = await Student.findOne({ rollNo: rollNo.toString() });
        if (student) {
            student.progress.set(subjectId.toString(), percentage);
            await student.save();
            res.json({ success: true });
        } else {
            res.status(404).json({ message: "Not found" });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on Cloud Port: ${PORT}`);
    
});