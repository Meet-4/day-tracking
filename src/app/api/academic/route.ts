import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const events = await prisma.academicEvent.findMany({ orderBy: { date: 'asc' } });
  return NextResponse.json(events);
}

export async function POST(request: Request) {
  const { title, type, date } = await request.json();
  let user = await prisma.user.findFirst();
  if (!user) user = await prisma.user.create({ data: { email: 'dummy@test.com', password: 'pwd', name: 'Test' } });

  const event = await prisma.academicEvent.create({
    data: { title, type, date: new Date(date), userId: user.id }
  });
  return NextResponse.json(event);
}
