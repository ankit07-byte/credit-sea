import mongoose, { Document, Schema } from 'mongoose';

interface IAddress {
  line1?: string;
  line2?: string;
  line3?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

interface IAccount {
  bank: string;
  accountNumber: string;
  accountType: string;
  accountTypeCode: string;
  portfolioType?: string;
  openedOn?: Date;
  closedOn?: Date;
  creditLimit?: number;
  currentBalance: number;
  amountPastDue: number;
  accountStatus?: string;
  accountStatusCode?: string;
  paymentRating?: string;
  paymentHistory?: string;
  addresses: IAddress[];
}

interface IBasic {
  name: string;
  mobile?: string;
  pan?: string;
  dateOfBirth?: string;
  creditScore?: number;
}

interface ISummary {
  totalAccounts: number;
  activeAccounts: number;
  closedAccounts: number;
  defaultAccounts: number;
  currentBalanceTotal: number;
  securedAmount: number;
  unsecuredAmount: number;
  last7DaysEnquiries: number;
}

export interface IReport extends Document {
  userId: mongoose.Types.ObjectId;
  basic: IBasic;
  summary: ISummary;
  accounts: IAccount[];
  sourceReportNumber?: string;
  reportDate?: string;
  reportTime?: string;
  rawXml: string;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<IAddress>(
  {
    line1: { type: String },
    line2: { type: String },
    line3: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
  },
  { _id: false }
);

const accountSchema = new Schema<IAccount>(
  {
    bank: { type: String, required: true },
    accountNumber: { type: String, required: true },
    accountType: { type: String, required: true },
    accountTypeCode: { type: String, required: true },
    portfolioType: { type: String },
    openedOn: { type: Date },
    closedOn: { type: Date },
    creditLimit: { type: Number },
    currentBalance: { type: Number, default: 0 },
    amountPastDue: { type: Number, default: 0 },
    accountStatus: { type: String },
    accountStatusCode: { type: String },
    paymentRating: { type: String },
    paymentHistory: { type: String },
    addresses: [addressSchema],
  },
  { _id: false }
);

const basicSchema = new Schema<IBasic>(
  {
    name: { type: String, required: true },
    mobile: { type: String },
    pan: { type: String, index: true },
    dateOfBirth: { type: String },
    creditScore: { type: Number },
  },
  { _id: false }
);

const summarySchema = new Schema<ISummary>(
  {
    totalAccounts: { type: Number, default: 0 },
    activeAccounts: { type: Number, default: 0 },
    closedAccounts: { type: Number, default: 0 },
    defaultAccounts: { type: Number, default: 0 },
    currentBalanceTotal: { type: Number, default: 0 },
    securedAmount: { type: Number, default: 0 },
    unsecuredAmount: { type: Number, default: 0 },
    last7DaysEnquiries: { type: Number, default: 0 },
  },
  { _id: false }
);

const reportSchema = new Schema<IReport>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    basic: {
      type: basicSchema,
      required: true,
    },
    summary: {
      type: summarySchema,
      required: true,
    },
    accounts: [accountSchema],
    sourceReportNumber: { type: String },
    reportDate: { type: String },
    reportTime: { type: String },
    rawXml: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries
reportSchema.index({ userId: 1, createdAt: -1 });
reportSchema.index({ 'basic.pan': 1, userId: 1 });

export const Report = mongoose.model<IReport>('Report', reportSchema);

