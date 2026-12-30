import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const sessions = await prisma.focusSession.findMany({ orderBy: { date: 'desc' } });
  return NextResponse.json(sessions);
}

export async function POST(request: Request) {
  const { duration } = await request.json();
  let user = await prisma.user.findFirst();
  if (!user) user = await prisma.user.create({ data: { email: 'dummy@test.com', password: 'pwd', name: 'Test' } });

  const session = await prisma.focusSession.create({
    data: { duration: parseInt(duration), userId: user.id }
  });
  return NextResponse.json(session);
}
