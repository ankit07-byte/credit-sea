import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import * as fs from 'fs';
import * as path from 'path';
import app from '../../src/index';

let mongoServer: MongoMemoryServer;
let authToken: string;
let userId: string;

beforeAll(async () => {
  // Start in-memory MongoDB
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('API Integration Tests', () => {
  describe('Authentication', () => {
    it('should register a new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
          name: 'Test User',
        });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('test@example.com');
      expect(response.body.data.token).toBeDefined();
      
      userId = response.body.data.user.id;
      authToken = response.body.data.token;
    });
    
    it('should not register duplicate user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
          name: 'Test User',
        });
      
      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });
    
    it('should login existing user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeDefined();
    });
    
    it('should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword',
        });
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
    
    it('should get current user with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('test@example.com');
    });
    
    it('should reject request without token', async () => {
      const response = await request(app).get('/api/auth/me');
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('File Upload', () => {
    let reportId: string;
    
    it('should reject upload without authentication', async () => {
      const response = await request(app)
        .post('/api/upload')
        .attach('file', Buffer.from('<xml></xml>'), 'test.xml');
      
      expect(response.status).toBe(401);
    });
    
    it('should reject non-XML files', async () => {
      const response = await request(app)
        .post('/api/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', Buffer.from('test content'), 'test.txt');
      
      expect(response.status).toBe(400);
    });
    
    it('should upload and process valid XML file', async () => {
      const xmlPath = path.join(__dirname, '../fixtures/Sagar_Ugle1.xml');
      const xmlBuffer = fs.readFileSync(xmlPath);
      
      const response = await request(app)
        .post('/api/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', xmlBuffer, 'Sagar_Ugle1.xml');
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.reportId).toBeDefined();
      expect(response.body.data.creditScore).toBe(719);
      
      reportId = response.body.data.reportId;
    });
    
    it('should get report by ID', async () => {
      const response = await request(app)
        .get(`/api/reports/${reportId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.report.basic.name).toBe('SAGAR UGLE');
      expect(response.body.data.report.basic.mobile).toBe('9819137672');
      expect(response.body.data.report.basic.pan).toBe('AOZPB0247S');
      expect(response.body.data.report.basic.creditScore).toBe(719);
      expect(response.body.data.report.summary.totalAccounts).toBe(4);
      expect(response.body.data.report.summary.activeAccounts).toBe(3);
      expect(response.body.data.report.summary.closedAccounts).toBe(1);
    });
    
    it('should get all accounts for a report', async () => {
      const response = await request(app)
        .get(`/api/reports/${reportId}/accounts`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.accounts).toHaveLength(4);
    });
    
    it('should filter credit cards only', async () => {
      const response = await request(app)
        .get(`/api/reports/${reportId}/accounts?type=credit-card`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      const creditCards = response.body.data.accounts;
      expect(creditCards.length).toBeGreaterThan(0);
      creditCards.forEach((acc: any) => {
        expect(acc.accountTypeCode).toBe('10');
      });
    });
    
    it('should filter active accounts only', async () => {
      const response = await request(app)
        .get(`/api/reports/${reportId}/accounts?active=true`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      const activeAccounts = response.body.data.accounts;
      activeAccounts.forEach((acc: any) => {
        expect(acc.closedOn).toBeNull();
        expect(acc.accountStatusCode).not.toBe('13');
      });
    });
    
    it('should list reports', async () => {
      const response = await request(app)
        .get('/api/reports')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.reports.length).toBeGreaterThan(0);
    });
    
    it('should filter reports by PAN', async () => {
      const response = await request(app)
        .get('/api/reports?pan=AOZPB0247S')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.reports[0].basic.pan).toBe('AOZPB0247S');
    });
    
    it('should download report as JSON', async () => {
      const response = await request(app)
        .get(`/api/reports/${reportId}/download`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toMatch(/json/);
      expect(response.body.reportId).toBe(reportId);
      expect(response.body.basic).toBeDefined();
      expect(response.body.summary).toBeDefined();
      expect(response.body.accounts).toBeDefined();
    });
  });
});

