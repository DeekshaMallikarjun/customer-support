export interface Message {
  id: string;
  body: string;
  timestamp: string;
  isFromCustomer: boolean;
  customerId: string;
}

export interface Customer {
  id: string;
  lastMessageAt: string;
  messages: Message[];
  name?: string;
  email?: string;
  loanStatus?: string;
  loanAmount?: number;
  urgencyScore: number;
}

export interface CannedResponse {
  id: string;
  title: string;
  content: string;
}

export interface Record {
  'User ID': string;
  'Timestamp (UTC)': string;
  'Message Body': string;
}
