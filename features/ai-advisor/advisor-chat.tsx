'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Check,
  CircleAlert,
  ListChecks,
  Pencil,
  PiggyBank,
  SendHorizontal,
  ShieldCheck,
  Sparkles,
  Trash2,
  WandSparkles,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AdvisorPayload {
  summary?: string;
  riskAnalysis?: string;
  improvementTips?: string[];
  savingsPlan?: string;
}

const SUGGESTED_PROMPTS = [
  'How can I optimize my monthly budget without reducing investments?',
  'What is the fastest path to improve my score by 30 points?',
  'Create a 90-day savings plan based on my current trends.',
  'How should I rebalance goals if my expenses rise next quarter?',
] as const;

function parseAdvisorPayload(content: string): AdvisorPayload | null {
  try {
    const parsed = JSON.parse(content) as AdvisorPayload;
    if (!parsed || typeof parsed !== 'object') return null;

    const hasKnownField =
      typeof parsed.summary === 'string' ||
      typeof parsed.riskAnalysis === 'string' ||
      Array.isArray(parsed.improvementTips) ||
      typeof parsed.savingsPlan === 'string';

    return hasKnownField ? parsed : null;
  } catch {
    return null;
  }
}

function AssistantStructuredCard({ payload }: { payload: AdvisorPayload }) {
  return (
    <div className="mt-2 space-y-2.5 text-sm leading-6">
      {payload.summary ? (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
          <p className="mb-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Summary
          </p>
          <p>{payload.summary}</p>
        </div>
      ) : null}

      {payload.riskAnalysis ? (
        <div className="rounded-lg border border-warning/20 bg-warning/10 p-3">
          <p className="mb-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-warning">
            <CircleAlert className="h-3.5 w-3.5" /> Risk Analysis
          </p>
          <p>{payload.riskAnalysis}</p>
        </div>
      ) : null}

      {Array.isArray(payload.improvementTips) && payload.improvementTips.length > 0 ? (
        <div className="rounded-lg border border-success/20 bg-success/10 p-3">
          <p className="mb-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-success">
            <ListChecks className="h-3.5 w-3.5" /> Improvement Tips
          </p>
          <ul className="list-disc space-y-1 pl-5">
            {payload.improvementTips.map((tip, idx) => (
              <li key={`${tip}-${idx}`}>{tip}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {payload.savingsPlan ? (
        <div className="rounded-lg border border-border/70 bg-background/70 p-3">
          <p className="mb-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
            <PiggyBank className="h-3.5 w-3.5" /> Savings Plan
          </p>
          <p>{payload.savingsPlan}</p>
        </div>
      ) : null}
    </div>
  );
}

function AssistantMessage({ content }: { content: string }) {
  const payload = useMemo(() => parseAdvisorPayload(content), [content]);

  if (!payload) {
    return <p className="mt-1 whitespace-pre-wrap text-sm leading-6">{content}</p>;
  }

  return <AssistantStructuredCard payload={payload} />;
}

export function AdvisorChat({ initialMessages }: { initialMessages: Message[] }) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const ask = async (input?: string) => {
    const currentQuestion = (input ?? question).trim();
    if (!currentQuestion) return;

    if (!input) setQuestion('');
    setLoading(true);
    setMessages((prev) => [...prev, { role: 'user', content: currentQuestion }]);

    const res = await fetch('/api/ai/advisor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: currentQuestion }),
    });

    setLoading(false);

    if (!res.ok) {
      toast.error('AI request failed');
      return;
    }

    const data = await res.json();
    setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
  };

  const beginEdit = (index: number) => {
    const target = messages[index];
    if (!target || target.role !== 'user') return;
    setEditingIndex(index);
    setEditingValue(target.content);
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditingValue('');
  };

  const saveEdit = () => {
    if (editingIndex === null) return;
    const next = editingValue.trim();
    if (!next) {
      toast.error('Message cannot be empty');
      return;
    }

    setMessages((prev) => prev.map((message, idx) => (idx === editingIndex ? { ...message, content: next } : message)));
    cancelEdit();
    toast.success('Message updated');
  };

  const deleteMessage = (index: number) => {
    setMessages((prev) => prev.filter((_, idx) => idx !== index));
    if (editingIndex === index) cancelEdit();
    toast.success('Message deleted');
  };

  return (
    <Card className="overflow-hidden border-border/70">
      <CardHeader className="bg-gradient-to-r from-primary/10 via-background to-accent/10 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="inline-flex items-center gap-2">
              <WandSparkles className="h-4 w-4 text-primary" /> AI Financial Advisor
            </CardTitle>
            <CardDescription>Context-aware money intelligence, goal coaching, and risk-aware suggestions.</CardDescription>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-success/20 bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
            <ShieldCheck className="h-3.5 w-3.5" /> Secure Session
          </span>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div ref={scrollRef} className="max-h-[560px] min-h-[420px] space-y-4 overflow-y-auto px-4 py-4 md:px-6">
          {messages.length === 0 ? (
            <div className="grid gap-4">
              <div className="rounded-xl border border-dashed border-border p-6 text-center">
                <p className="text-sm font-medium">Ask anything about your financial trajectory</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Advisor responses combine credit posture, risk pressure, savings behavior, and goal progress.
                </p>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="rounded-lg border border-border/80 bg-muted/20 px-3 py-2 text-left text-sm transition hover:border-primary/35 hover:bg-primary/5"
                    onClick={() => ask(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <motion.div
                key={`${message.role}-${index}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={message.role === 'user' ? 'group ml-auto max-w-[88%]' : 'group max-w-[88%]'}
              >
                <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <span className={message.role === 'user' ? 'text-primary' : 'text-foreground'}>
                    {message.role === 'user' ? 'You' : 'Advisor'}
                  </span>

                  <div className="flex items-center gap-1 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
                    {message.role === 'user' ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => beginEdit(index)}
                        aria-label="Edit message"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-destructive hover:text-destructive"
                      onClick={() => deleteMessage(index)}
                      aria-label="Delete message"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div
                  className={
                    message.role === 'user'
                      ? 'rounded-2xl rounded-tr-md bg-primary px-4 py-3 text-primary-foreground shadow-card'
                      : 'rounded-2xl rounded-tl-md border border-border/70 bg-muted/35 px-4 py-3'
                  }
                >
                  {editingIndex === index ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editingValue}
                        rows={3}
                        onChange={(e) => setEditingValue(e.target.value)}
                        className="min-h-[84px] resize-none rounded-xl border-primary/35 bg-background text-foreground"
                        aria-label="Edit message content"
                      />
                      <div className="flex justify-end gap-2">
                        <Button type="button" size="sm" variant="outline" onClick={cancelEdit}>
                          <X className="mr-1 h-3.5 w-3.5" /> Cancel
                        </Button>
                        <Button type="button" size="sm" onClick={saveEdit}>
                          <Check className="mr-1 h-3.5 w-3.5" /> Save
                        </Button>
                      </div>
                    </div>
                  ) : message.role === 'assistant' ? (
                    <AssistantMessage content={message.content} />
                  ) : (
                    <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>
                  )}
                </div>
              </motion.div>
            ))
          )}

          {loading ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-[82%] rounded-2xl rounded-tl-md border border-border/70 bg-muted/35 px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" style={{ animationDelay: '120ms' }} />
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" style={{ animationDelay: '240ms' }} />
                Advisor is thinking
              </div>
            </motion.div>
          ) : null}
        </div>

        <div className="border-t border-border/70 bg-background/85 px-4 py-4 backdrop-blur md:px-6">
          <div className="mb-2 flex flex-wrap gap-2">
            {SUGGESTED_PROMPTS.slice(0, 3).map((prompt) => (
              <button
                key={`chip-${prompt}`}
                type="button"
                className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition hover:border-primary/35 hover:text-foreground"
                onClick={() => setQuestion(prompt)}
              >
                {prompt.length > 48 ? `${prompt.slice(0, 48)}...` : prompt}
              </button>
            ))}
          </div>

          <div className="flex items-end gap-2">
            <Textarea
              rows={3}
              placeholder="Ask for a weekly savings strategy, risk mitigation plan, or credit recovery roadmap..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  ask();
                }
              }}
              className="min-h-[84px] resize-none rounded-xl"
              aria-label="Ask AI advisor"
            />
            <Button className="h-11 px-4" onClick={() => ask()} disabled={loading || !question.trim()}>
              <SendHorizontal className="mr-1.5 h-4 w-4" /> {loading ? 'Thinking...' : 'Send'}
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Press Enter to send, Shift + Enter for a new line.</p>
        </div>
      </CardContent>
    </Card>
  );
}
