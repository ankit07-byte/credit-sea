import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

export interface Report {
  _id: string;
  basic: {
    name: string;
    mobile?: string;
    pan?: string;
    dateOfBirth?: string;
    creditScore?: number;
  };
  summary: {
    totalAccounts: number;
    activeAccounts: number;
    closedAccounts: number;
    defaultAccounts: number;
    currentBalanceTotal: number;
    securedAmount: number;
    unsecuredAmount: number;
    last7DaysEnquiries: number;
  };
  accounts: Account[];
  sourceReportNumber?: string;
  reportDate?: string;
  reportTime?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Account {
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
  addresses: Address[];
}

export interface Address {
  line1?: string;
  line2?: string;
  line3?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

const fetchReport = async (id: string): Promise<Report> => {
  const response = await api.get<{ success: boolean; data: { report: Report } }>(
    `/api/reports/${id}`
  );
  return response.data.data.report;
};

export const useReport = (id: string | undefined) => {
  return useQuery<Report>({
    queryKey: ['report', id],
    queryFn: () => fetchReport(id!),
    enabled: !!id,
  });
};

const fetchReports = async (pan?: string): Promise<Report[]> => {
  const params = pan ? { pan } : {};
  const response = await api.get<{ success: boolean; data: { reports: Report[] } }>(
    '/api/reports',
    { params }
  );
  return response.data.data.reports;
};

export const useReports = (pan?: string) => {
  return useQuery<Report[]>({
    queryKey: ['reports', pan],
    queryFn: () => fetchReports(pan),
  });
};

