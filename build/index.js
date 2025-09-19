"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.server = void 0;
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const zod_1 = __importDefault(require("zod"));
const schema_1 = require("./db/schema/schema");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const db_1 = require("./db");
const drizzle_orm_1 = require("drizzle-orm");
exports.server = new mcp_js_1.McpServer({
    name: "AppointmentBooking",
    version: "0.1.0",
    capabilities: {
        resources: {},
        tools: {},
    },
});
exports.server.tool("search_doctors", "Search Doctors by Name, Department, Location", {
    name: zod_1.default.string().optional(),
    department: zod_1.default.string().optional(),
    location: zod_1.default.string().optional(),
}, async ({ name, department, location }) => {
    try {
        const filters = [];
        if (name)
            filters.push((0, drizzle_orm_1.ilike)(schema_1.doctor.name, name));
        if (department)
            filters.push((0, drizzle_orm_1.eq)(schema_1.doctor.department, department));
        if (location)
            filters.push((0, drizzle_orm_1.eq)(schema_1.doctor.location, location));
        const doctors = await db_1.db
            .select()
            .from(schema_1.doctor)
            .where((0, drizzle_orm_1.and)(...filters));
        if (!doctors) {
            return {
                content: [
                    {
                        type: "text",
                        text: "No doctors found matching the specified criteria.",
                    },
                ],
            };
        }
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(schema_1.doctor),
                },
            ],
        };
    }
    catch (error) {
        console.error("Error searching doctors:", error);
        return {
            content: [
                {
                    type: "text",
                    text: "An error occurred while searching for doctors. Please try again.",
                },
            ],
        };
    }
});
exports.server.tool("insert_patient", "Insert Patient by Name, Department, Location", {
    name: zod_1.default.string(),
    phoneNumber: zod_1.default.string(),
    email: zod_1.default.string(),
    age: zod_1.default.number().min(0),
    gender: zod_1.default.enum(["Male", "Female", "Others"]),
    visitType: zod_1.default.enum(["OPD", "IPD"]),
}, async ({ name, phoneNumber, email, age, gender, visitType }) => {
    try {
        const randomId = "PAT_" + Math.floor(1000 + Math.random() * 9000);
        const patients = await db_1.db.insert(schema_1.patient).values({
            id: randomId,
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
                    text: `Inserted patient matching your criteria.`,
                },
            ],
        };
    }
    catch (error) {
        console.error("Error inserting patient:", error);
        return {
            content: [
                {
                    type: "text",
                    text: "An error occurred while inserting the patient. Please try again.",
                },
            ],
        };
    }
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await exports.server.connect(transport);
    console.error("Appointment MCP Server running!!!!!");
}
main().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
});
