import { type McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CustomerService } from "../../application/customerService.ts";
import { CustomerQuerySchema, CustomerSchema, type CustomerQuery } from "../../domain/customer.ts";
import { z } from "zod";

export function registerGetCustomerTool(
    server: McpServer,
    service: CustomerService
): void {
    server.registerTool(
        "get_customer",
        {
            description: "Find a customer by _id, name or phone number",
            inputSchema: CustomerQuerySchema,
            outputSchema: {
                customer: CustomerSchema.nullable()
                  .describe('Customer details if found, null if not found, otherwise null'),
            },
        },
        async (query: CustomerQuery) => {
            try {
                const customer = await service.findCustomer(query);
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(customer),
                        }
                    ],
                    structuredContent: {customer: customer ?? null},
                }
            } catch (error) {
                return {
                    isError: true,
                    content: [
                        {
                            type: 'text',
                            text: `Error listing customers: ${error instanceof Error ? error.message : String(error)}`,
                        },
                    ],
                };
            }
        }
    )
}