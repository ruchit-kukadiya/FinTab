import { AdvisorChat } from '@/features/ai-advisor/advisor-chat';
import { getCurrentUser } from '@/lib/auth';
import { ConversationRepository } from '@/services/repositories/conversation-repository';

export default async function AIAdvisorPage() {
  const { user, supabase } = await getCurrentUser();
  const repo = new ConversationRepository(supabase);
  const { data } = await repo.listByUserId(user.id, 8);

  const initialMessages =
    data
      ?.reverse()
      .flatMap((entry) => [
        { role: 'user' as const, content: entry.question },
        { role: 'assistant' as const, content: entry.response },
      ]) ?? [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">AI Advisor Workspace</h1>
        <p className="text-sm text-muted-foreground">Modern financial copilot experience with structured guidance and conversational planning.</p>
      </div>
      <AdvisorChat initialMessages={initialMessages} />
    </div>
  );
}
