import type { NextRequest } from 'next/server';
import { app } from '@/server/app';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = (req: NextRequest) => app.fetch(req);
export const POST = (req: NextRequest) => app.fetch(req);
