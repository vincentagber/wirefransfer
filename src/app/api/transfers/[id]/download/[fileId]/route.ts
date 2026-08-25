import { NextRequest, NextResponse } from 'next/server';
import { getTransferFile, checkTransferPassword } from '@/lib/storage';

interface Params {
  params: {
    id: string;
    fileId: string;
  };
}

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const { id, fileId } = params;
    const searchParams = req.nextUrl.searchParams;
    const password = searchParams.get('pwd') || undefined;

    // Verify password if protected
    const pwdCheck = await checkTransferPassword(id, password);
    if (!pwdCheck.valid) {
      return NextResponse.json(
        { error: pwdCheck.error || 'Password required or incorrect' },
        { status: 401 }
      );
    }

    const fileResult = getTransferFile(id, fileId);
    if (!fileResult) {
      return NextResponse.json(
        { error: 'File not found or transfer expired' },
        { status: 404 }
      );
    }

    const { file } = fileResult;

    // Convert Buffer to Uint8Array for Next Response
    const fileBytes = new Uint8Array(file.buffer);

    return new NextResponse(fileBytes, {
      status: 200,
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(file.name)}"`,
        'Content-Length': fileBytes.length.toString(),
      },
    });
  } catch (error: any) {
    console.error('Error downloading file:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

