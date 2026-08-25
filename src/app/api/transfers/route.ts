import { NextRequest, NextResponse } from 'next/server';
import { createTransfer, seedSampleDemo } from '@/lib/storage';
import { validateTransferFiles } from '@/lib/file-utils';
import { CreateTransferPayload } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body: CreateTransferPayload = await req.json();

    if (!body.files || !Array.isArray(body.files) || body.files.length === 0) {
      return NextResponse.json(
        { error: 'Please provide at least one file to transfer.' },
        { status: 400 }
      );
    }

    // Validate size and constraints
    const validation = validateTransferFiles(body.files);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const transfer = await createTransfer({
      files: body.files,
      expiresIn: body.expiresIn || '1-week',
      password: body.password,
    });

    return NextResponse.json({
      id: transfer.id,
      fileCount: transfer.fileCount,
      totalSize: transfer.totalSize,
      expiresIn: transfer.expiresIn,
      expiresAt: transfer.expiresAt,
      hasPassword: transfer.hasPassword,
    });
  } catch (error: any) {
    console.error('Error creating transfer:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  const sampleId = seedSampleDemo();
  return NextResponse.json({
    status: 'ok',
    service: 'WireTransfer API',
    sampleTransferId: sampleId,
  });
}

