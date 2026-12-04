import { NextRequest, NextResponse } from 'next/server';
import { getTransferFile, checkTransferPassword } from '@/lib/storage';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { verifyPassword } from '@/lib/crypto';
import { getR2Bucket, getR2Client } from '@/lib/r2';
import { getStoredTransfer, isPersistentTransferStorageConfigured } from '@/lib/r2-transfer-store';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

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

    if (isPersistentTransferStorageConfigured()) {
      const stored = await getStoredTransfer(id);
      if (stored) {
        if (stored.transfer.status !== 'complete') {
          return NextResponse.json({ error: 'Transfer is not ready yet.' }, { status: 409 });
        }
        if (new Date(stored.transfer.expires_at).getTime() < Date.now()) {
          return NextResponse.json({ error: 'Transfer has expired.' }, { status: 410 });
        }
        if (
          stored.transfer.password_hash &&
          (!password || !(await verifyPassword(password, stored.transfer.password_hash)))
        ) {
          return NextResponse.json({ error: 'Password required or incorrect.' }, { status: 401 });
        }

        const file = stored.files.find((candidate) => candidate.id === fileId);
        if (!file || file.status !== 'complete') {
          return NextResponse.json({ error: 'File not found.' }, { status: 404 });
        }

        const supabase = createSupabaseAdminClient();
        const { data: counted, error: countError } = await supabase.rpc(
          'record_transfer_download',
          { p_transfer_id: id }
        );
        if (countError) throw countError;
        if (!counted) {
          return NextResponse.json({ error: 'Transfer has expired.' }, { status: 410 });
        }

        const safeAsciiName = file.name.replace(/[^\x20-\x7E]|["\\\r\n]/g, '_');
        const encodedName = encodeURIComponent(file.name).replace(/['()*]/g, (character) =>
          `%${character.charCodeAt(0).toString(16).toUpperCase()}`
        );
        const downloadUrl = await getSignedUrl(
          getR2Client(),
          new GetObjectCommand({
            Bucket: getR2Bucket(),
            Key: file.object_key,
            ResponseContentType: file.content_type,
            ResponseContentDisposition: `attachment; filename="${safeAsciiName}"; filename*=UTF-8''${encodedName}`,
          }),
          { expiresIn: 15 * 60 }
        );
        return NextResponse.redirect(downloadUrl);
      }
    }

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

