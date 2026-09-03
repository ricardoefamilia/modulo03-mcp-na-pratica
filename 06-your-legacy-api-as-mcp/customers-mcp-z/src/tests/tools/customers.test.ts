import { describe, it, after, before } from 'node:test'
import assert from 'node:assert';
import { createTestClient } from '../helpers.ts';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { type Customer, type CreatedCustomer } from '../../domain/customer.ts';

type CustomersLisResult = { structuredContent: { customers: Customer[] } };
type CreateCustomerResult = { structuredContent: CreatedCustomer };
type CustomerGetResult = { structuredContent: { customer: Customer | null } };

describe('Customers MCP Suite', () => {
    let client: Client;
    before(async () => {
        client = await createTestClient();
    });
    after(async () => {
        await client.close();
    });

    it('should list all customers', async () => {
        const result = await client.callTool({
            name: 'list_customers',
            arguments: {}
        }) as unknown as CustomersLisResult;
        assert.ok(
            Array.isArray(result.structuredContent.customers),
            'Should return an array of customers'
        );
        assert.ok(
            result.structuredContent.customers.length > 0,
            'Should return at least one customer'
        );
    });

    it('should create a customer', async () => {
        const customer = {
            name: 'Anakin Skywalker',
            phone: '+1234567890'
        }
        const result = await client.callTool({
            name: 'create_customer',
            arguments: customer
        }) as unknown as CreateCustomerResult;
        assert.ok(result.structuredContent.id !== undefined,
            'Should contain id'
        );
        assert.deepStrictEqual(
            result.structuredContent.message,
            `user ${customer.name} created!`
        );
    });

    it('should get a customer by name', async () => {
        const customer = {
            name: 'Miguel Angel',
            phone: '+573178901234'
        }

        await client.callTool({
            name: 'create_customer',
            arguments: customer
        });

        const result = await client.callTool({
            name: 'get_customer',
            arguments: {
                name: 'Mig',
            }
        }) as unknown as CustomerGetResult;

        assert.ok(result.structuredContent.customer !== null,
            'Should find a customer'
        );
        assert.ok(result.structuredContent.customer?._id !== undefined,
            'Should contain id'
        );
        assert.deepStrictEqual(
            result.structuredContent.customer?.name,
            customer.name
        );
    });
})
