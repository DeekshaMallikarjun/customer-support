import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { Record } from '@/types';

const prisma = new PrismaClient();

async function main() {
  const agentEmail = process.env.AGENT_EMAIL;
  const agentPassword = process.env.AGENT_PASSWORD;

  const csvFilePath = path.join(process.cwd(), 'public', 'GeneralistRails_Project_MessageData.csv');
  const fileContent = fs.readFileSync(csvFilePath, { encoding: 'utf-8' });

  const records = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
  }) as Record[];

  console.log(`Parsed ${records.length} records from CSV.`);

  const defaultAgent = await prisma.user.upsert({
    where: { email: agentEmail },
    update: {},
    create: {
      email: agentEmail,
      password: agentPassword,
      name: 'Branch Agent',
      role: 'agent',
    },
  });
  console.log('Default agent created:', defaultAgent.email);

  const cannedResponses = [
    { title: 'Greeting', content: 'Hi there! How can I help you today?' },
    { title: 'Loan Approval', content: 'Your loan is currently under review. We will notify you once a decision is made.' },
    { title: 'Disbursement', content: 'Funds are typically disbursed within 24 hours of approval.' },
    { title: 'Update Info', content: 'You can update your information in the Profile section of your mobile app.' },
    { title: 'Closing', content: 'Is there anything else I can help you with today? If not, have a great day!' },
  ];

  for (const response of cannedResponses) {
    const hexString = Buffer.from(response.title).toString('hex');
    const objectId = hexString.length >= 24 ? hexString.substring(0, 24) : hexString.padEnd(24, '0');

    await prisma.cannedResponse.upsert({
      where: { id: objectId },
      update: response,
      create: {
        ...response,
        id: objectId,
      }
    });
  }
  console.log('Canned responses seeded.');

  const getUrgencyScore = (text: string) => {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('urgent') || lowerText.includes('immediately') || lowerText.includes('disburse')) return 2;
    if (lowerText.includes('loan') || lowerText.includes('approval') || lowerText.includes('money')) return 1;
    return 0;
  };

  for (const record of records as Record[]) {
    const userId = record['User ID'];
    const timestamp = new Date(record['Timestamp (UTC)']);
    const body = record['Message Body'];
    const urgency = getUrgencyScore(body);

    const randomLoanAmount = Math.floor(Math.random() * 5000) + 500;
    const loanStatuses = ['Active', 'Pending', 'Closed', 'Rejected'];
    const randomStatus = loanStatuses[Math.floor(Math.random() * loanStatuses.length)];
    const names = ['Alice', 'Bob', 'Charlie', 'David', 'Eva', 'Frank', 'Grace', 'Henry'];
    const randomName = `${names[Math.floor(Math.random() * names.length)]} ${userId.substring(0, 4)}`;

    const customer = await prisma.customer.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        lastMessageAt: timestamp,
        name: randomName,
        email: `user${userId}@example.com`,
        loanAmount: randomLoanAmount,
        loanStatus: randomStatus,
        urgencyScore: urgency,
      },
    });

    if (timestamp > customer.lastMessageAt) {
      await prisma.customer.update({
        where: { id: userId },
        data: {
          lastMessageAt: timestamp,
          urgencyScore: urgency
        },
      });
    }

    const existingMessage = await prisma.message.findFirst({
      where: {
        body,
        timestamp,
        customerId: userId,
      },
    });

    if (!existingMessage) {
      await prisma.message.create({
        data: {
          body,
          timestamp,
          isFromCustomer: true,
          customerId: userId,
        },
      });
    }
  }

  console.log('Seeding completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
