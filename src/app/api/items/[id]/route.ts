import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
/*
import { auth } from '@/lib/auth';

export async function GET(_req: Request, ctx: { params: Promise<{ name_or_id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { name_or_id } = await ctx.params;
  const item = await prisma.pokemons.findMany({
    where: { OR: [
        { name: name_or_id },
        { id: Number( name_or_id )}
    ]},
    select: { id: true, name: true, url: true, height: true, weight: true },
  });

  if (!item) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json(item);
}
*/