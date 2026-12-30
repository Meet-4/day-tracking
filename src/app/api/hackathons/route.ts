import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const hackathons = await prisma.hackathon.findMany({ orderBy: { startDate: 'asc' } });
  return NextResponse.json(hackathons);
}

export async function POST(request: Request) {
  const { name, startDate, endDate } = await request.json();
  let user = await prisma.user.findFirst();
  if (!user) user = await prisma.user.create({ data: { email: 'dummy@test.com', password: 'pwd', name: 'Test' } });

  const hackathon = await prisma.hackathon.create({
    data: { name, startDate: new Date(startDate), endDate: new Date(endDate), userId: user.id }
  });
  return NextResponse.json(hackathon);
}
