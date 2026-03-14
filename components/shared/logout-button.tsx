'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

export function LogoutButton() {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error('Failed to logout');
      return;
    }

    toast.success('Logged out');
    router.replace('/login');
  };

  return (
    <Button variant="outline" size="sm" type="button" onClick={logout} aria-label="Logout">
      <LogOut className="mr-1.5 h-4 w-4" /> Logout
    </Button>
  );
}
