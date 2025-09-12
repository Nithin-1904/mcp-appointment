"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.server = void 0;
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const zod_1 = __importDefault(require("zod"));
const db_1 = require("./server/db");
const mongoose_1 = __importDefault(require("mongoose"));
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
exports.server = new mcp_js_1.McpServer({
    name: "AppointmentBooking",
    version: "0.1.0",
    capabilities: {
        resources: {},
        tools: {},
    },
});
exports.server.tool("search_doctors", "Search Doctors by Name, Department, Location", {
    query: zod_1.default.string().optional(),
    department: zod_1.default.string().optional(),
    location: zod_1.default.string().optional(),
}, async ({ query, department, location }) => {
    await mongoose_1.default.connect(`${process.env.MONGO_URI}/celerihealth`);
    const filters = {};
    if (query)
        filters.name = { $regex: query, $options: "i" };
    if (department)
        filters.department = department;
    if (location)
        filters.location = location;
    const doctors = await db_1.Doctor.find(filters);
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
});
exports.server.tool("insert_patient", "Insert Patient by Name, Department, Location", {
    name: zod_1.default.string(),
    phoneNumber: zod_1.default.string(),
    email: zod_1.default.string(),
    age: zod_1.default.number().min(0),
    gender: zod_1.default.enum(["Male", "Female", "Other"]),
    visitType: zod_1.default.enum(["OPD", "IPD"]),
}, async ({ name, phoneNumber, email, age, gender, visitType }) => {
    await mongoose_1.default.connect(`${process.env.MONGO_URI}/celerihealth`);
    const doctors = await db_1.Patient.create({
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
});
exports.server.tool("create_patient", "Create New Patient", {
    name: zod_1.default.string(),
    phoneNumber: zod_1.default.string(),
    email: zod_1.default.string().optional(),
    age: zod_1.default.number().optional(),
    gender: zod_1.default.enum(["Male", "Female", "Other"]),
    visitType: zod_1.default.enum(["OPD", "IPD"]),
}, async ({ name, phoneNumber, email, age, gender, visitType }) => {
    await mongoose_1.default.connect(`${process.env.MONGO_URI}/celerihealth`);
    const patient = new db_1.Patient({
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
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await exports.server.connect(transport);
    console.error("Appointment MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
});
