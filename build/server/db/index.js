"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Appointment = exports.Slot = exports.Doctor = exports.Patient = void 0;
exports.getDb = getDb;
const mongoose_1 = __importDefault(require("mongoose"));
const mongodb_1 = require("mongodb");
const uri = process.env.MONGO_URI;
let client;
async function getDb() {
    if (!client) {
        client = new mongodb_1.MongoClient(uri);
        await client
            .connect()
            .then(() => {
            console.log("Successfullt Connected to MongoDB");
        })
            .catch((err) => {
            console.log("Error Connecting to MongoDB", err);
        });
    }
    return client.db(process.env.MONGO_DB || "celerihealth");
}
const patientSchema = new mongoose_1.default.Schema({
    name: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    email: { type: String },
    age: { type: Number, min: 0 },
    gender: { type: String, enum: ["Male", "Female", "Other"] },
    visitType: { type: String, enum: ["OPD", "IPD"], required: true },
}, { timestamps: true });
exports.Patient = mongoose_1.default.model("Patient", patientSchema);
const doctorSchema = new mongoose_1.default.Schema({
    name: { type: String, required: true },
    designation: { type: String, required: true },
    speciality: { type: String, required: true },
    location: { type: String, required: true },
    department: { type: String, required: true },
    consultationFee: { type: Number, required: true },
}, { timestamps: true });
exports.Doctor = mongoose_1.default.model("Doctor", doctorSchema);
const slotSchema = new mongoose_1.default.Schema({
    doctorId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Doctor",
        required: true,
    },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    isAvailable: { type: Boolean, default: true },
}, { timestamps: true });
exports.Slot = mongoose_1.default.model("Slot", slotSchema);
const appointmentSchema = new mongoose_1.default.Schema({
    patientId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Patient",
        required: true,
    },
    doctorId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Doctor",
        required: true,
    },
    scheduledTime: {
        type: Date,
        required: true,
    },
    paymentStatus: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });
exports.Appointment = mongoose_1.default.model("Appointment", appointmentSchema);
