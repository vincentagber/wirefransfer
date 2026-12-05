import { NextRequest, NextResponse } from 'next/server';
import { getStoredTransfer, getStoredTransferMetadata, isPersistentTransferStorageConfigured } from '@/lib/r2-transfer-store';
import { verifyPassword } from '@/lib/crypto';

interface Params {
  params: {
    id: string;
  };
}

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const { id } = params;

    if (!isPersistentTransferStorageConfigured()) {
      return NextResponse.json(
        { error: 'Storage is not configured.' },
        { status: 503 }
      );
    }

    const metadata = await getStoredTransferMetadata(id);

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

    if (!isPersistentTransferStorageConfigured()) {
      return NextResponse.json(
        { error: 'Storage is not configured.' },
        { status: 503 }
      );
    }

    const stored = await getStoredTransfer(id);
    if (!stored) {
      return NextResponse.json(
        { valid: false, error: 'Transfer not found.' },
        { status: 404 }
      );
    }

    if (stored.transfer.status !== 'complete') {
      return NextResponse.json(
        { valid: false, error: 'Transfer is not ready yet.' },
        { status: 409 }
      );
    }

    if (new Date(stored.transfer.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { valid: false, error: 'Transfer has expired.' },
        { status: 410 }
      );
    }

    if (!stored.transfer.password_hash) {
      return NextResponse.json({ valid: true });
    }

    if (typeof password !== 'string' || !password.trim()) {
      return NextResponse.json(
        { valid: false, error: 'Password required to unlock this transfer.' },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, stored.transfer.password_hash);
    return valid
      ? NextResponse.json({ valid: true })
      : NextResponse.json(
          { valid: false, error: 'Incorrect password. Please try again.' },
          { status: 401 }
        );
  } catch (error: any) {
    console.error('Error verifying transfer password:', error);
    return NextResponse.json(
      { valid: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
