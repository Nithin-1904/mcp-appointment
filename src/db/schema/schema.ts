import {
  text,
  pgEnum,
  date,
  timestamp,
  boolean,
  integer,
  pgTable,
} from "drizzle-orm/pg-core";

export const GENDER_ENUM = pgEnum("GENDER_ENUM", ["Male", "Female", "Others"]);
export const VISIT_TYPE = pgEnum("VISIT_TYPE", ["OPD", "IPD"]);
export const patient = pgTable("patient", {
  id: text("id").primaryKey().notNull(),
  name: text("name").notNull(),
  phoneNumber: text("phone_number").notNull(),
  email: text("email"),
  age: integer("age"),
  gender: GENDER_ENUM("gender"),
  visitType: VISIT_TYPE("visit_type"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

export const doctor = pgTable("doctor", {
  id: text("id").primaryKey().notNull(),
  name: text("name").notNull(),
  designation: text("designation").notNull(),
  speciality: text("speciality").notNull(),
  location: text("location").notNull(),
  department: text("department").notNull(),
  consultationFee: integer("consultation_fee").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

export const slots = pgTable("slots", {
  id: text("id").primaryKey().notNull(),
  doctorId: text("doctor_id")
    .references(() => doctor.id)
    .notNull(),
  date: date("date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  isAvailable: boolean("is_available").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

export const appointment = pgTable("appointment", {
  id: text("id").primaryKey().notNull(),
  patientId: text("patient_id")
    .references(() => patient.id)
    .notNull(),
  doctorId: text("doctor_id")
    .references(() => doctor.id)
    .notNull(),
  slotId: text("slot_id")
    .references(() => slots.id)
    .notNull(),
  paymentStatus: boolean("payment_status").notNull().default(false),
});
