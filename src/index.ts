import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import z from "zod";
import { Doctor, Patient } from "./server/db";
import mongoose from "mongoose";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

export const server = new McpServer({
  name: "AppointmentBooking",
  version: "0.1.0",
  capabilities: {
    resources: {},
    tools: {},
  },
});

server.tool(
  "search_doctors",
  "Search Doctors by Name, Department, Location",
  {
    query: z.string().optional(),
    department: z.string().optional(),
    location: z.string().optional(),
  },
  async ({ query, department, location }) => {
    await mongoose.connect(`${process.env.MONGO_URI}/celerihealth`);
    const filters: any = {};
    if (query) filters.name = { $regex: query, $options: "i" };
    if (department) filters.department = department;
    if (location) filters.location = location;

    const doctors = await Doctor.find(filters);

    return {
      content: [
        {
          type: "text",
          text: `Found ${doctors.length} doctors matching your criteria.`,
        },
        {
          type: "text",
          text: JSON.stringify(doctors, null, 2),
        },
      ],
    };
  }
);

server.tool(
  "insert_patient",
  "Insert Patient by Name, Department, Location",
  {
    name: z.string(),
    phoneNumber: z.string(),
    email: z.string(),
    age: z.number().min(0),
    gender: z.enum(["Male", "Female", "Other"]),
    visitType: z.enum(["OPD", "IPD"]),
  },
  async ({ name, phoneNumber, email, age, gender, visitType }) => {
    await mongoose.connect(`${process.env.MONGO_URI}/celerihealth`);

    const doctors = await Patient.create({
      name: name,
      phoneNumber: phoneNumber,
      email: email,
      age: age,
      gender: gender,
      visitType: visitType,
    });

    return {
      content: [
        {
          type: "text",
          text: `Inserted patient doctors matching your criteria.`,
        },
        {
          type: "text",
          text: JSON.stringify(doctors, null, 2),
        },
      ],
    };
  }
);

server.tool(
  "create_patient",
  "Create New Patient",
  {
    name: z.string(),
    phoneNumber: z.string(),
    email: z.string().optional(),
    age: z.number().optional(),
    gender: z.enum(["Male", "Female", "Other"]),
    visitType: z.enum(["OPD", "IPD"]),
  },
  async ({ name, phoneNumber, email, age, gender, visitType }) => {
    await mongoose.connect(`${process.env.MONGO_URI}/celerihealth`);
    const patient = new Patient({
      name: name,
      email: email,
      age: age,
      gender: gender,
      phoneNumber: phoneNumber,
      visitType: visitType,
    });

    const result = await patient.save();

    return {
      content: [
        {
          type: "text",
          text: `Patient created successfully with ID: ${result._id}`,
        },
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Appointment MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
