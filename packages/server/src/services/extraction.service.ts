import { getPath, normalizeValue, parseDate } from '../utils/xml.utils';

// Account type mapping
const accountTypeMap: Record<string, string> = {
  '10': 'Credit Card',
  '51': 'Loan - Personal',
  '52': 'Loan - Other',
};

function getAccountTypeName(code: string): string {
  return accountTypeMap[code] || `Account Type ${code}`;
}

export interface ExtractedBasic {
  name: string;
  mobile?: string;
  pan?: string;
  dateOfBirth?: string;
  creditScore?: number;
}

export interface ExtractedSummary {
  totalAccounts: number;
  activeAccounts: number;
  closedAccounts: number;
  defaultAccounts: number;
  currentBalanceTotal: number;
  securedAmount: number;
  unsecuredAmount: number;
  last7DaysEnquiries: number;
}

export interface ExtractedAccount {
  bank: string;
  accountNumber: string;
  accountType: string;
  accountTypeCode: string;
  portfolioType?: string;
  openedOn?: string;
  closedOn?: string;
  creditLimit?: number;
  currentBalance: number;
  amountPastDue: number;
  accountStatus?: string;
  accountStatusCode?: string;
  paymentRating?: string;
  paymentHistory?: string;
  addresses: Array<{
    line1?: string;
    line2?: string;
    line3?: string;
    city?: string;
    state?: string;
    pincode?: string;
  }>;
}

export interface ExtractedReport {
  basic: ExtractedBasic;
  summary: ExtractedSummary;
  accounts: ExtractedAccount[];
  sourceReportNumber?: string;
  reportDate?: string;
  reportTime?: string;
  score?: number;
}

/**
 * Extract credit report data from parsed XML JSON
 * @param xmlJson Parsed XML as JSON object
 * @returns Extracted report data
 */
export function extractReport(xmlJson: any): ExtractedReport {
  const root = xmlJson.INProfileResponse || xmlJson;
  
  // Extract basic details
  const currentApplicant = getPath(root, 'Current_Application.Current_Application_Details.Current_Applicant_Details', {});
  
  // Get name from CAIS_Holder_Details (preferred) or Current_Applicant_Details
  let name = '';
  const caisAccounts = getPath(root, 'CAIS_Account.CAIS_Account_DETAILS', []);
  const accountsArray = Array.isArray(caisAccounts) ? caisAccounts : [caisAccounts];
  
  if (accountsArray.length > 0) {
    const firstAccountHolder = getPath(accountsArray[0], 'CAIS_Holder_Details', {});
    const firstName = normalizeValue(firstAccountHolder.First_Name_Non_Normalized);
    const surname = normalizeValue(firstAccountHolder.Surname_Non_Normalized);
    
    if (firstName && surname) {
      name = `${surname} ${firstName}`;
    } else if (surname) {
      name = surname;
    } else if (firstName) {
      name = firstName;
    }
  }
  
  // Fallback to Current_Applicant_Details
  if (!name) {
    const firstName = normalizeValue(currentApplicant.First_Name);
    const lastName = normalizeValue(currentApplicant.Last_Name);
    if (firstName && lastName) {
      name = `${lastName} ${firstName}`;
    } else {
      name = firstName || lastName || 'Unknown';
    }
  }
  
  const mobile = normalizeValue(currentApplicant.MobilePhoneNumber);
  
  // Get PAN and DOB from first account holder details
  let pan = null;
  let dateOfBirth = null;
  
  if (accountsArray.length > 0) {
    const firstAccountHolder = getPath(accountsArray[0], 'CAIS_Holder_Details', {});
    pan = normalizeValue(firstAccountHolder.Income_TAX_PAN);
    const dob = normalizeValue(firstAccountHolder.Date_of_birth);
    dateOfBirth = parseDate(dob);
  }
  
  // Extract credit score
  const score = getPath(root, 'SCORE.BureauScore', null);
  
  // Extract summary
  const caisSummary = getPath(root, 'CAIS_Account.CAIS_Summary.Credit_Account', {});
  const totalAccounts = Number(caisSummary.CreditAccountTotal || 0);
  const activeAccounts = Number(caisSummary.CreditAccountActive || 0);
  const closedAccounts = Number(caisSummary.CreditAccountClosed || 0);
  const defaultAccounts = Number(caisSummary.CreditAccountDefault || 0);
  
  const balances = getPath(root, 'CAIS_Account.CAIS_Summary.Total_Outstanding_Balance', {});
  const currentBalanceTotal = Number(balances.Outstanding_Balance_All || 0);
  const securedAmount = Number(balances.Outstanding_Balance_Secured || 0);
  const unsecuredAmount = Number(balances.Outstanding_Balance_UnSecured || 0);
  
  // Calculate last 7 days enquiries (combine both sources)
  const totalCapsLast7 = Number(getPath(root, 'TotalCAPS_Summary.TotalCAPSLast7Days', 0));
  const capsLast7 = Number(getPath(root, 'CAPS.CAPS_Summary.CAPSLast7Days', 0));
  const last7DaysEnquiries = totalCapsLast7 + capsLast7;
  
  // Extract accounts
  const accounts: ExtractedAccount[] = [];
  
  for (const accountDetail of accountsArray) {
    const bankName = normalizeValue(accountDetail.Subscriber_Name) || 'Unknown Bank';
    const accountNumber = normalizeValue(accountDetail.Account_Number) || '';
    const accountTypeCode = normalizeValue(accountDetail.Account_Type) || '';
    const accountType = getAccountTypeName(accountTypeCode);
    const portfolioType = normalizeValue(accountDetail.Portfolio_Type);
    
    const openDate = normalizeValue(accountDetail.Open_Date);
    const closeDate = normalizeValue(accountDetail.Date_Closed);
    
    const creditLimit = accountDetail.Credit_Limit_Amount ? Number(accountDetail.Credit_Limit_Amount) : undefined;
    const currentBalance = Number(accountDetail.Current_Balance || 0);
    const amountPastDue = Number(accountDetail.Amount_Past_Due || 0);
    
    const accountStatusCode = normalizeValue(accountDetail.Account_Status);
    const paymentRating = normalizeValue(accountDetail.Payment_Rating);
    const paymentHistory = normalizeValue(accountDetail.Payment_History_Profile);
    
    // Extract addresses
    const addressDetails = getPath(accountDetail, 'CAIS_Holder_Address_Details', {});
    const addresses = [];
    
    if (addressDetails && typeof addressDetails === 'object') {
      const addressArray = Array.isArray(addressDetails) ? addressDetails : [addressDetails];
      
      for (const addr of addressArray) {
        const line1 = normalizeValue(addr.First_Line_Of_Address_non_normalized);
        const line2 = normalizeValue(addr.Second_Line_Of_Address_non_normalized);
        const line3 = normalizeValue(addr.Third_Line_Of_Address_non_normalized);
        const city = normalizeValue(addr.City_non_normalized);
        const state = normalizeValue(addr.State_non_normalized);
        const pincode = normalizeValue(addr.ZIP_Postal_Code_non_normalized);
        
        if (line1 || line2 || line3 || city || state || pincode) {
          addresses.push({ line1, line2, line3, city, state, pincode });
        }
      }
    }
    
    accounts.push({
      bank: bankName.trim(),
      accountNumber,
      accountType,
      accountTypeCode,
      portfolioType,
      openedOn: parseDate(openDate) || undefined,
      closedOn: parseDate(closeDate) || undefined,
      creditLimit,
      currentBalance,
      amountPastDue,
      accountStatus: accountStatusCode ? `Status ${accountStatusCode}` : undefined,
      accountStatusCode,
      paymentRating,
      paymentHistory,
      addresses,
    });
  }
  
  // Extract report metadata
  const reportNumber = normalizeValue(getPath(root, 'CreditProfileHeader.ReportNumber', null));
  const reportDate = normalizeValue(getPath(root, 'CreditProfileHeader.ReportDate', null));
  const reportTime = normalizeValue(getPath(root, 'CreditProfileHeader.ReportTime', null));
  
  return {
    basic: {
      name: name.trim(),
      mobile,
      pan,
      dateOfBirth,
      creditScore: score,
    },
    summary: {
      totalAccounts,
      activeAccounts,
      closedAccounts,
      defaultAccounts,
      currentBalanceTotal,
      securedAmount,
      unsecuredAmount,
      last7DaysEnquiries,
    },
    accounts,
    sourceReportNumber: reportNumber,
    reportDate,
    reportTime,
    score,
  };
}

