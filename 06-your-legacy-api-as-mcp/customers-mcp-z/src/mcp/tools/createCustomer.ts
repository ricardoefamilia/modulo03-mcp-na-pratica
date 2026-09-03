import { type McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CustomerService } from "../../application/customerService.ts";
import { CustomerSchema } from "../../domain/customer.ts";
import { z } from "zod";

export function registerCreateCustomerTool(
    server: McpServer,
    service: CustomerService
): void {
    server.registerTool(
        "create_customer",
        {
            description: "Create a new customer",
            inputSchema: {
                name: z.string().describe('Full name of the customer'),
                phone: z.string().describe('Phone number of the customer'),
            },
            outputSchema: {
                message: z.string().describe('Confirmation message'),
                id: z.string().describe('MongoDB ObjectID of newly created customer'),
            },
        },
        async ({ name, phone }) => {
            try {
                const customer = await service.createCustomer({ name, phone });
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(customer),
                        }
                    ],
                    structuredContent: customer,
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