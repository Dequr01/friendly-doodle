import request from 'supertest';
import app from '../app';
import prisma from '../config/prisma';

describe('Leads and Slots Endpoints', () => {
  let token: string;
  let tenantId: string;

  beforeAll(async () => {
    await prisma.lead.deleteMany();
    await prisma.slot.deleteMany();
    await prisma.user.deleteMany();
    await prisma.tenant.deleteMany();

    // Register a user to get a token
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'leaduser',
        password: 'password123',
        businessName: 'Lead Business',
      });
    token = res.body.token;
    tenantId = res.body.user.tenantId;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create a new lead', async () => {
    const res = await request(app)
      .post('/api/leads')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'John Doe',
        phone: '1234567890',
        email: 'john@example.com',
        intent: 'Buying a car',
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.name).toEqual('John Doe');
    expect(res.body.tenantId).toEqual(tenantId);
  });

  it('should get all leads for the tenant', async () => {
    const res = await request(app)
      .get('/api/leads')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].name).toEqual('John Doe');
  });

  it('should create a slot', async () => {
    const date = new Date();
    const res = await request(app)
      .post('/api/slots')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: date.toISOString(),
        time: date.toISOString(),
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.tenantId).toEqual(tenantId);
  });

  it('should get slots', async () => {
    const res = await request(app)
      .get('/api/slots')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBeGreaterThan(0);
  });
});
