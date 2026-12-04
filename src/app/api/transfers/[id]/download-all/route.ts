import { NextRequest, NextResponse } from 'next/server';
import { getAllTransferFiles, checkTransferPassword, getTransferMetadata } from '@/lib/storage';
import JSZip from 'jszip';
import { getStoredTransfer, isPersistentTransferStorageConfigured } from '@/lib/r2-transfer-store';

interface Params {
  params: {
    id: string;
  };
}

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const { id } = params;
    const searchParams = req.nextUrl.searchParams;
    const password = searchParams.get('pwd') || undefined;

    if (isPersistentTransferStorageConfigured()) {
      const stored = await getStoredTransfer(id);
      if (stored) {
        return NextResponse.json(
          { error: 'Download files individually for this large-file transfer.' },
          { status: 501 }
        );
      }
    }

    // Verify password
    const pwdCheck = await checkTransferPassword(id, password);
    if (!pwdCheck.valid) {
      return NextResponse.json(
        { error: pwdCheck.error || 'Password required or incorrect' },
        { status: 401 }
      );
    }

    const files = getAllTransferFiles(id);
    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'Transfer not found, empty, or expired' },
        { status: 404 }
      );
    }

    // Create ZIP using JSZip
    const zip = new JSZip();

    for (const file of files) {
      zip.file(file.name, file.buffer);
    }

    const zipBuffer = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    const zipBytes = new Uint8Array(zipBuffer);

    return new NextResponse(zipBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="WireTransfer_${id}.zip"`,
        'Content-Length': zipBytes.length.toString(),
      },
    });
  } catch (error: any) {
    console.error('Error generating transfer ZIP:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error while generating archive' },
      { status: 500 }
    );
  }
}

