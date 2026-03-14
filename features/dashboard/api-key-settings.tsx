'use client';

import { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const SALT = 'fintab-api-vault-v1';

type Provider = 'openai' | 'anthropic' | 'google';

interface StoredVault {
  provider: Provider;
  iv: number[];
  ciphertext: number[];
  updatedAt: string;
}

async function deriveKey(userId: string) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(userId), 'PBKDF2', false, ['deriveKey']);

  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: enc.encode(SALT), iterations: 120000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

async function encryptValue(userId: string, value: string) {
  const key = await deriveKey(userId);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(value);
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return { iv: Array.from(iv), ciphertext: Array.from(new Uint8Array(encrypted)) };
}

async function decryptValue(userId: string, iv: number[], ciphertext: number[]) {
  const key = await deriveKey(userId);
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(iv) },
    key,
    new Uint8Array(ciphertext),
  );
  return new TextDecoder().decode(decrypted);
}

export function ApiKeySettings({ userId }: { userId: string }) {
  const [provider, setProvider] = useState<Provider>('openai');
  const [apiKey, setApiKey] = useState('');
  const [show, setShow] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const storageKey = useMemo(() => `api-vault:${userId}`, [userId]);

  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw) as StoredVault;
      setProvider(parsed.provider);
      setUpdatedAt(parsed.updatedAt);
      decryptValue(userId, parsed.iv, parsed.ciphertext)
        .then((value) => setApiKey(value))
        .catch(() => setApiKey(''));
    } catch {
      setApiKey('');
    }
  }, [storageKey, userId]);

  const saveVault = async () => {
    if (!apiKey.trim()) {
      toast.error('Enter an API key first.');
      return;
    }

    try {
      const encrypted = await encryptValue(userId, apiKey.trim());
      const payload: StoredVault = {
        provider,
        iv: encrypted.iv,
        ciphertext: encrypted.ciphertext,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(storageKey, JSON.stringify(payload));
      setUpdatedAt(payload.updatedAt);
      toast.success('API key stored in encrypted local vault');
    } catch {
      toast.error('Unable to store API key');
    }
  };

  const clearVault = () => {
    localStorage.removeItem(storageKey);
    setApiKey('');
    setUpdatedAt(null);
    toast.success('API key removed');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><KeyRound className="h-4 w-4 text-primary" /> AI Provider API Keys</CardTitle>
        <CardDescription>Provider selection with encrypted local vault storage for user-managed infrastructure credentials.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="provider">Provider</Label>
            <select
              id="provider"
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={provider}
              onChange={(e) => setProvider(e.target.value as Provider)}
            >
              <option value="openai">OpenAI</option>
              <option value="anthropic">Anthropic</option>
              <option value="google">Google AI</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="api-key">API key</Label>
            <div className="relative">
              <Input
                id="api-key"
                type={show ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
              />
              <button
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground hover:text-foreground"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Hide key' : 'Show key'}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border/70 bg-muted/20 p-3 text-xs text-muted-foreground">
          <p className="inline-flex items-center gap-1"><LockKeyhole className="h-3.5 w-3.5 text-primary" /> Stored using client-side AES-GCM encryption tied to your user identity.</p>
          {updatedAt ? <p className="mt-1 inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-success" /> Last updated: {new Date(updatedAt).toLocaleString('en-IN')}</p> : null}
        </div>

        <div className="flex gap-2">
          <Button type="button" onClick={saveVault}>Save Key</Button>
          <Button type="button" variant="outline" onClick={clearVault}>Remove Key</Button>
        </div>
      </CardContent>
    </Card>
  );
}

