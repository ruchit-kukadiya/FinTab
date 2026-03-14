'use client';

import { useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function IdentityUploader() {
  const [docType, setDocType] = useState<'pan' | 'aadhaar' | 'selfie'>('pan');
  const [loading, setLoading] = useState(false);

  const upload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setLoading(true);

    const res = await fetch('/api/identity', {
      method: 'POST',
      body: formData,
    });

    setLoading(false);

    if (!res.ok) {
      toast.error('Upload failed');
      return;
    }

    toast.success('Document uploaded successfully');
    window.location.reload();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Identity Verification</CardTitle>
        <CardDescription>Upload PAN, Aadhaar, and Selfie for verification simulation.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={upload} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="documentType">Document type</Label>
            <select
              id="documentType"
              name="documentType"
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={docType}
              onChange={(e) => setDocType(e.target.value as 'pan' | 'aadhaar' | 'selfie')}
            >
              <option value="pan">PAN</option>
              <option value="aadhaar">Aadhaar</option>
              <option value="selfie">Selfie</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="document">Document file</Label>
            <Input id="document" name="document" type="file" required aria-label="Upload identity document" />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <LoaderCircle className="h-4 w-4 animate-spin" /> Uploading...
              </span>
            ) : (
              'Upload'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
