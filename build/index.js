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
            filters.push((0, drizzle_orm_1.ilike)(schema_1.doctor.name, `%${name}%`));
        if (department)
            filters.push((0, drizzle_orm_1.eq)(schema_1.doctor.department, department));
        if (location)
            filters.push((0, drizzle_orm_1.eq)(schema_1.doctor.location, location));
        const whereQuery = filters.length > 0 ? (0, drizzle_orm_1.and)(...filters) : undefined;
        const data = await db_1.db.select().from(schema_1.doctor).where(whereQuery);
        if (data.length === 0) {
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
                    text: JSON.stringify(data, null, 2),
                },
            ],
        };
    }
    catch (error) {
        // Log errors to stderr to avoid interfering with MCP protocol
        process.stderr.write(`Error searching doctors: ${error}\n`);
        // Return a more detailed error message for debugging
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
            content: [
                {
                    type: "text",
                    text: `Database error: ${errorMessage}. Please check your database connection and configuration.`,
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
        // Log errors to stderr to avoid interfering with MCP protocol
        process.stderr.write(`Error inserting patient: ${error}\n`);
        // Return a more detailed error message for debugging
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
            content: [
                {
                    type: "text",
                    text: `Database error: ${errorMessage}. Please check your database connection and configuration.`,
                },
            ],
        };
    }
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await exports.server.connect(transport);
    // MCP server is now running and ready to handle requests
}
main().catch((error) => {
    // Log fatal errors to stderr only
    process.stderr.write(`Fatal error in main(): ${error}\n`);
    process.exit(1);
});
