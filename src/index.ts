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
      if (name) filters.push(ilike(doctor.name, name));
      if (department) filters.push(eq(doctor.department, department));
      if (location) filters.push(eq(doctor.location, location));

      const doctors = await db
        .select()
        .from(doctor)
        .where(and(...filters));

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
            text: JSON.stringify(doctor, null, 2),
          },
        ],
      };
    } catch (error) {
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
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Appointment MCP Server running!!!!!");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
