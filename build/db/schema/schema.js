"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appointment = exports.slots = exports.doctor = exports.patient = exports.VISIT_TYPE = exports.GENDER_ENUM = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
exports.GENDER_ENUM = (0, pg_core_1.pgEnum)("GENDER_ENUM", ["Male", "Female", "Others"]);
exports.VISIT_TYPE = (0, pg_core_1.pgEnum)("VISIT_TYPE", ["OPD", "IPD"]);
exports.patient = (0, pg_core_1.pgTable)("patient", {
    id: (0, pg_core_1.text)("id").primaryKey().notNull(),
    name: (0, pg_core_1.text)("name").notNull(),
    phoneNumber: (0, pg_core_1.text)("phone_number").notNull(),
    email: (0, pg_core_1.text)("email"),
    age: (0, pg_core_1.integer)("age"),
    gender: (0, exports.GENDER_ENUM)("gender"),
    visitType: (0, exports.VISIT_TYPE)("visit_type"),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
    updatedAt: (0, pg_core_1.timestamp)("updated_at"),
});
exports.doctor = (0, pg_core_1.pgTable)("doctor", {
    id: (0, pg_core_1.text)("id").primaryKey().notNull(),
    name: (0, pg_core_1.text)("name").notNull(),
    designation: (0, pg_core_1.text)("designation").notNull(),
    speciality: (0, pg_core_1.text)("speciality").notNull(),
    location: (0, pg_core_1.text)("location").notNull(),
    department: (0, pg_core_1.text)("department").notNull(),
    consultationFee: (0, pg_core_1.integer)("consultation_fee").notNull(),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
    updatedAt: (0, pg_core_1.timestamp)("updated_at"),
});
exports.slots = (0, pg_core_1.pgTable)("slots", {
    id: (0, pg_core_1.text)("id").primaryKey().notNull(),
    doctorId: (0, pg_core_1.text)("doctor_id")
        .references(() => exports.doctor.id)
        .notNull(),
    date: (0, pg_core_1.date)("date").notNull(),
    startTime: (0, pg_core_1.text)("start_time").notNull(),
    endTime: (0, pg_core_1.text)("end_time").notNull(),
    isAvailable: (0, pg_core_1.boolean)("is_available").notNull().default(true),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
    updatedAt: (0, pg_core_1.timestamp)("updated_at"),
});
exports.appointment = (0, pg_core_1.pgTable)("appointment", {
    id: (0, pg_core_1.text)("id").primaryKey().notNull(),
    patientId: (0, pg_core_1.text)("patient_id")
        .references(() => exports.patient.id)
        .notNull(),
    doctorId: (0, pg_core_1.text)("doctor_id")
        .references(() => exports.doctor.id)
        .notNull(),
    slotId: (0, pg_core_1.text)("slot_id")
        .references(() => exports.slots.id)
        .notNull(),
    paymentStatus: (0, pg_core_1.boolean)("payment_status").notNull().default(false),
});
