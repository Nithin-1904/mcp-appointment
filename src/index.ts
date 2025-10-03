import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import z from "zod";
import { doctor, patient } from "./db/schema/schema";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { db } from "./db";
import { and, eq, ilike, or } from "drizzle-orm";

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
    name: z.string().optional(),
    department: z.string().optional(),
    location: z.string().optional(),
  },
  async ({ name, department, location }) => {
    try {
      const filters = [];
      if (name) filters.push(ilike(doctor.name, `%${name}%`));
      if (department) filters.push(eq(doctor.department, department));
      if (location) filters.push(eq(doctor.location, location));

      const whereQuery = filters.length > 0 ? and(...filters) : undefined;

      const data = await db.select().from(doctor).where(whereQuery);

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
    } catch (error) {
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
    gender: z.enum(["Male", "Female", "Others"]),
    visitType: z.enum(["OPD", "IPD"]),
  },
  async ({ name, phoneNumber, email, age, gender, visitType }) => {
    try {
      const randomId = "PAT_" + Math.floor(1000 + Math.random() * 9000);
      const patients = await db.insert(patient).values({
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
    } catch (error) {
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
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // MCP server is now running and ready to handle requests
}

main().catch((error) => {
  // Log fatal errors to stderr only
  process.stderr.write(`Fatal error in main(): ${error}\n`);
  process.exit(1);
});
