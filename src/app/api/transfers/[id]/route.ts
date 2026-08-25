import { NextRequest, NextResponse } from 'next/server';
import { getTransferMetadata, checkTransferPassword } from '@/lib/storage';

interface Params {
  params: {
    id: string;
  };
}

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const { id } = params;
    const metadata = getTransferMetadata(id);

    if (!metadata) {
      return NextResponse.json(
        { error: 'Transfer session not found or has expired.' },
        { status: 404 }
      );
    }

    return NextResponse.json(metadata);
  } catch (error: any) {
    console.error('Error fetching transfer metadata:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const { id } = params;
    const body = await req.json();
    const password = body.password;

    const result = await checkTransferPassword(id, password);
    if (!result.valid) {
      return NextResponse.json(
        { valid: false, error: result.error || 'Invalid password' },
        { status: 401 }
      );
    }

    return NextResponse.json({ valid: true });
  } catch (error: any) {
    console.error('Error verifying transfer password:', error);
    return NextResponse.json(
      { valid: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

