import request from 'supertest';
import app from '../app';
import prisma from '../config/prisma';

describe('Retell Webhook', () => {
  let tenantId: string;
  const mockAgentId = 'agent_12345';

  beforeAll(async () => {
    // Clean up DB
    await prisma.lead.deleteMany();
    await prisma.slot.deleteMany();
    await prisma.user.deleteMany();
    await prisma.tenant.deleteMany();

    // Create a tenant with a specific agent ID
    const tenant = await prisma.tenant.create({
      data: {
        businessName: 'Webhook Test Biz',
        retellApiKey: 'key_123',
        retellAgentId: mockAgentId,
      }
    });
    tenantId = tenant.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should process a call_ended webhook and create a lead', async () => {
    const payload = {
      event: 'call_ended',
      call: {
        call_id: 'call_abc_123',
        from_number: '+1234567890',
        agent_id: mockAgentId,
        call_analysis: {
          user_name: 'Jane Webhook',
          user_email: 'jane@webhook.com',
          user_intent: 'Wants to book a demo',
          appointment_booked: true,
          appointment_time: new Date().toISOString()
        }
      }
    };

    const res = await request(app)
      .post('/api/webhooks/retell')
      .send(payload);

    expect(res.statusCode).toEqual(200);
    expect(res.body.received).toBe(true);

    // Verify lead was created in DB
    const lead = await prisma.lead.findFirst({
      where: { callId: 'call_abc_123' }
    });

    expect(lead).toBeDefined();
    expect(lead?.name).toEqual('Jane Webhook');
    expect(lead?.tenantId).toEqual(tenantId);
    expect(lead?.status).toEqual('booked');
  });

  it('should ignore webhooks with unknown agent_id', async () => {
    const payload = {
      event: 'call_ended',
      call: {
        call_id: 'call_unknown',
        agent_id: 'wrong_agent',
      }
    };

    const res = await request(app)
      .post('/api/webhooks/retell')
      .send(payload);

    expect(res.statusCode).toEqual(200);
    
    const lead = await prisma.lead.findFirst({
      where: { callId: 'call_unknown' }
    });
    expect(lead).toBeNull();
  });
});
