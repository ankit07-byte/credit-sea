import * as fs from 'fs';
import * as path from 'path';
import { parseXml } from '../../src/utils/xml.utils';
import { extractReport } from '../../src/services/extraction.service';

describe('Extraction Service', () => {
  let xmlJson: any;
  let extracted: any;
  
  beforeAll(() => {
    // Load and parse the XML fixture
    const xmlPath = path.join(__dirname, '../fixtures/Sagar_Ugle1.xml');
    const xmlString = fs.readFileSync(xmlPath, 'utf-8');
    xmlJson = parseXml(xmlString);
    extracted = extractReport(xmlJson);
  });
  
  describe('Basic Details', () => {
    it('should extract correct name', () => {
      expect(extracted.basic.name).toBe('SAGAR UGLE');
    });
    
    it('should extract correct mobile', () => {
      expect(extracted.basic.mobile).toBe('9819137672');
    });
    
    it('should extract correct PAN', () => {
      expect(extracted.basic.pan).toBe('AOZPB0247S');
    });
    
    it('should extract date of birth', () => {
      expect(extracted.basic.dateOfBirth).toBe('1982-03-22T00:00:00.000Z');
    });
    
    it('should extract credit score', () => {
      expect(extracted.basic.creditScore).toBe(719);
    });
  });
  
  
  describe('Summary', () => {
    it('should extract total accounts', () => {
      expect(extracted.summary.totalAccounts).toBe(4);
    });
    
    it('should extract active accounts', () => {
      expect(extracted.summary.activeAccounts).toBe(3);
    });
    
    it('should extract closed accounts', () => {
      expect(extracted.summary.closedAccounts).toBe(1);
    });
    
    it('should extract default accounts', () => {
      expect(extracted.summary.defaultAccounts).toBe(0);
    });
    
    it('should extract current balance total', () => {
      expect(extracted.summary.currentBalanceTotal).toBe(245000);
    });
    
    it('should extract secured amount', () => {
      expect(extracted.summary.securedAmount).toBe(85000);
    });
    
    it('should extract unsecured amount', () => {
      expect(extracted.summary.unsecuredAmount).toBe(160000);
    });
    
    it('should extract last 7 days enquiries (combined)', () => {
      expect(extracted.summary.last7DaysEnquiries).toBe(0);
    });
  });
  
  describe('Accounts', () => {
    it('should extract 4 accounts', () => {
      expect(extracted.accounts).toHaveLength(4);
    });
    
    it('should map account type "10" to "Credit Card"', () => {
      const creditCardAccounts = extracted.accounts.filter(
        (acc: any) => acc.accountTypeCode === '10'
      );
      expect(creditCardAccounts.length).toBeGreaterThan(0);
      expect(creditCardAccounts[0].accountType).toBe('Credit Card');
    });
    
    it('should map account type "51" to "Loan - Personal"', () => {
      const personalLoanAccounts = extracted.accounts.filter(
        (acc: any) => acc.accountTypeCode === '51'
      );
      expect(personalLoanAccounts.length).toBeGreaterThan(0);
      expect(personalLoanAccounts[0].accountType).toBe('Loan - Personal');
    });
    
    it('should map account type "52" to "Loan - Other"', () => {
      const otherLoanAccounts = extracted.accounts.filter(
        (acc: any) => acc.accountTypeCode === '52'
      );
      expect(otherLoanAccounts.length).toBeGreaterThan(0);
      expect(otherLoanAccounts[0].accountType).toBe('Loan - Other');
    });
    
    it('should trim bank names', () => {
      extracted.accounts.forEach((acc: any) => {
        expect(acc.bank).toBe('icicibank');
      });
    });
    
    it('should extract account numbers', () => {
      const accountNumbers = extracted.accounts.map((acc: any) => acc.accountNumber);
      expect(accountNumbers).toContain('ICIVB20994');
      expect(accountNumbers).toContain('ICICI8131308');
      expect(accountNumbers).toContain('ICICI8131306');
      expect(accountNumbers).toContain('ICICI8131307');
    });
    
    it('should extract current balances', () => {
      const account1 = extracted.accounts.find((acc: any) => acc.accountNumber === 'ICIVB20994');
      expect(account1.currentBalance).toBe(80000);
    });
    
    it('should extract amounts past due', () => {
      const account1 = extracted.accounts.find((acc: any) => acc.accountNumber === 'ICIVB20994');
      expect(account1.amountPastDue).toBe(4000);
    });
    
    it('should parse open dates', () => {
      const account1 = extracted.accounts.find((acc: any) => acc.accountNumber === 'ICIVB20994');
      expect(account1.openedOn).toBe('1998-12-13T00:00:00.000Z');
    });
    
    it('should parse close dates for closed accounts', () => {
      const closedAccount = extracted.accounts.find(
        (acc: any) => acc.accountNumber === 'ICICI8131308'
      );
      expect(closedAccount.closedOn).toBe('2019-01-10T00:00:00.000Z');
    });
    
    it('should extract addresses', () => {
      const account1 = extracted.accounts.find((acc: any) => acc.accountNumber === 'ICIVB20994');
      expect(account1.addresses).toHaveLength(1);
      expect(account1.addresses[0].line1).toBe('ANANDI VIHAR');
      expect(account1.addresses[0].line2).toBe('DEHU ROAD');
      expect(account1.addresses[0].city).toBe('PUNE');
    });
  });
  
  describe('Report Metadata', () => {
    it('should extract report number', () => {
      expect(extracted.sourceReportNumber).toBe('1595504758919');
    });
    
    it('should extract report date', () => {
      expect(extracted.reportDate).toBe('20200723');
    });
    
    it('should extract report time', () => {
      expect(extracted.reportTime).toBe('171559');
    });
  });
  
  describe('Snapshot', () => {
    it('should match snapshot', () => {
      expect(extracted).toMatchSnapshot();
    });
  });
});

