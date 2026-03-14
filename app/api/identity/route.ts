import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { identityUploadSchema } from '@/lib/validations/schemas';

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const formData = await request.formData();
    const file = formData.get('document');
    const documentType = formData.get('documentType');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Document file is required' }, { status: 400 });
    }

    const parsed = identityUploadSchema.parse({ documentType });
    const ext = file.name.split('.').pop() ?? 'bin';
    const filePath = `${user.id}/${parsed.documentType}-${randomUUID()}.${ext}`;

    const uploadResult = await supabase.storage.from('identity-documents').upload(filePath, file, {
      upsert: false,
      contentType: file.type,
    });

    if (uploadResult.error) {
      return NextResponse.json({ error: uploadResult.error.message }, { status: 400 });
    }

    const publicUrl = supabase.storage.from('identity-documents').getPublicUrl(filePath).data.publicUrl;

    const insertResult = await supabase.from('identity_documents').insert({
      user_id: user.id,
      document_type: parsed.documentType,
      file_url: publicUrl,
      verification_status: 'pending',
    });

    if (insertResult.error) {
      return NextResponse.json({ error: insertResult.error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, fileUrl: publicUrl });
  } catch {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
