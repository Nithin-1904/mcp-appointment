import mongoose from "mongoose";

import { MongoClient } from "mongodb";

const uri = process.env.MONGO_URI!;
let client: MongoClient;

export async function getDb() {
  if (!client) {
    client = new MongoClient(uri);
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
const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    email: { type: String },
    age: { type: Number, min: 0 },
    gender: { type: String, enum: ["Male", "Female", "Other"] },
    visitType: { type: String, enum: ["OPD", "IPD"], required: true },
  },
  { timestamps: true }
);
export const Patient = mongoose.model("Patient", patientSchema);

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    designation: { type: String, required: true },
    speciality: { type: String, required: true },
    location: { type: String, required: true },
    department: { type: String, required: true },
    consultationFee: { type: Number, required: true },
  },
  { timestamps: true }
);
export const Doctor = mongoose.model("Doctor", doctorSchema);

const slotSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);
export const Slot = mongoose.model("Slot", slotSchema);

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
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
  },
  { timestamps: true }
);
export const Appointment = mongoose.model("Appointment", appointmentSchema);
