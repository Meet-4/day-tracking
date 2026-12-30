import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const expenses = await prisma.expense.findMany({ orderBy: { date: 'desc' } });
  return NextResponse.json(expenses);
}

export async function POST(request: Request) {
  const { amount, category, date } = await request.json();
  let user = await prisma.user.findFirst();
  if (!user) user = await prisma.user.create({ data: { email: 'dummy@test.com', password: 'pwd', name: 'Test' } });

  const expense = await prisma.expense.create({
    data: { amount: parseFloat(amount), category, date: date ? new Date(date) : new Date(), userId: user.id }
  });
  return NextResponse.json(expense);
}
