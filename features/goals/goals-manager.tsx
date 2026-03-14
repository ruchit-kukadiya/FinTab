'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarClock,
  CircleAlert,
  GaugeCircle,
  Pencil,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn, formatCurrency } from '@/utils';

interface Goal {
  id: string;
  goal_type: string;
  target_amount: number;
  current_amount: number;
  deadline: string;
}

type GoalFormState = {
  goalType: string;
  targetAmount: string;
  currentAmount: string;
  deadline: string;
};

const defaultForm: GoalFormState = {
  goalType: '',
  targetAmount: '',
  currentAmount: '0',
  deadline: '',
};

function GoalRing({ percent }: { percent: number }) {
  const value = Math.max(0, Math.min(100, percent));
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - value / 100);

  return (
    <div className="relative h-16 w-16">
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
        <circle cx="32" cy="32" r={radius} stroke="rgba(148,163,184,0.28)" strokeWidth="7" fill="none" />
        <motion.circle
          cx="32"
          cy="32"
          r={radius}
          stroke="#3B5BFF"
          strokeWidth="7"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-[11px] font-semibold">{value}%</span>
    </div>
  );
}

export function GoalsManager({ initialGoals }: { initialGoals: Goal[] }) {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [formState, setFormState] = useState<GoalFormState>(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [busyGoalId, setBusyGoalId] = useState<string | null>(null);

  const enrichedGoals = useMemo(() => {
    return goals
      .map((goal) => {
        const pct = Math.min(100, Math.round((goal.current_amount / Math.max(1, goal.target_amount)) * 100));
        const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        const targetDaily = Math.max(0, (goal.target_amount - goal.current_amount) / Math.max(daysLeft, 1));
        const health: 'strong' | 'watch' | 'risk' = pct >= 70 ? 'strong' : daysLeft < 45 && pct < 50 ? 'risk' : 'watch';
        const feasible = targetDaily <= 1800;
        return { ...goal, pct, daysLeft, targetDaily, health, feasible };
      })
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  }, [goals]);

  const feasibleGoals = enrichedGoals.filter((goal) => goal.feasible).length;
  const goalHealthAverage =
    enrichedGoals.length > 0 ? Math.round(enrichedGoals.reduce((acc, goal) => acc + goal.pct, 0) / enrichedGoals.length) : 0;

  const openCreateModal = () => {
    setEditingGoalId(null);
    setFormState(defaultForm);
    setGoalModalOpen(true);
  };

  const openEditModal = (goal: Goal) => {
    setEditingGoalId(goal.id);
    setFormState({
      goalType: goal.goal_type,
      targetAmount: String(goal.target_amount),
      currentAmount: String(goal.current_amount),
      deadline: goal.deadline.slice(0, 10),
    });
    setGoalModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setGoalModalOpen(false);
    setEditingGoalId(null);
    setFormState(defaultForm);
  };

  const validateForm = () => {
    const goalType = formState.goalType.trim();
    const targetAmount = Number(formState.targetAmount);
    const currentAmount = Number(formState.currentAmount);

    if (goalType.length < 2) {
      toast.error('Goal name should be at least 2 characters');
      return false;
    }

    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      toast.error('Target amount must be greater than 0');
      return false;
    }

    if (!Number.isFinite(currentAmount) || currentAmount < 0) {
      toast.error('Current amount cannot be negative');
      return false;
    }

    if (!formState.deadline) {
      toast.error('Please choose a deadline');
      return false;
    }

    return true;
  };

  const submitGoal = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);

    const payload = {
      goalType: formState.goalType.trim(),
      targetAmount: Number(formState.targetAmount),
      currentAmount: Number(formState.currentAmount),
      deadline: formState.deadline,
    };

    const isEdit = Boolean(editingGoalId);
    const endpoint = isEdit ? `/api/goals/${editingGoalId}` : '/api/goals';
    const method = isEdit ? 'PATCH' : 'POST';

    const res = await fetch(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setSubmitting(false);

    if (!res.ok) {
      toast.error(isEdit ? 'Unable to update goal' : 'Unable to create goal');
      return;
    }

    const data = await res.json();

    if (isEdit) {
      setGoals((prev) => prev.map((goal) => (goal.id === editingGoalId ? data.goal : goal)));
      toast.success('Goal updated');
    } else {
      setGoals((prev) => [...prev, data.goal]);
      toast.success('Goal created');
    }

    closeModal();
  };

  const deleteGoal = async (goalId: string) => {
    const selectedGoal = goals.find((goal) => goal.id === goalId);
    if (!selectedGoal) return;

    const confirmed = window.confirm(`Delete goal "${selectedGoal.goal_type}"? This action cannot be undone.`);
    if (!confirmed) return;

    setBusyGoalId(goalId);
    const res = await fetch(`/api/goals/${goalId}`, { method: 'DELETE' });
    setBusyGoalId(null);

    if (!res.ok) {
      toast.error('Unable to delete goal');
      return;
    }

    setGoals((prev) => prev.filter((goal) => goal.id !== goalId));
    toast.success('Goal deleted');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle>Goals Control Center</CardTitle>
              <CardDescription>Clear goal planning with edit/delete controls and AI feasibility guidance.</CardDescription>
            </div>
            <Button type="button" onClick={openCreateModal}>
              <Plus className="mr-1.5 h-4 w-4" /> Create Goal
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {enrichedGoals.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <Target className="mx-auto h-8 w-8 text-primary" />
              <p className="mt-3 text-sm font-medium">No goals yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Create your first goal to unlock timeline and feasibility insights.</p>
              <Button type="button" className="mt-4" onClick={openCreateModal}>Create First Goal</Button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-border/70 bg-primary/5 p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Goal health score</p>
                  <p className="mt-2 text-3xl font-semibold text-primary">{goalHealthAverage}%</p>
                </div>
                <div className="rounded-xl border border-border/70 bg-success/10 p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Feasible goals</p>
                  <p className="mt-2 text-3xl font-semibold">{feasibleGoals}/{enrichedGoals.length}</p>
                </div>
                <div className="rounded-xl border border-border/70 bg-muted/25 p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">AI feasibility signal</p>
                  <p className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    <Sparkles className="h-4 w-4" />
                    {feasibleGoals >= Math.ceil(enrichedGoals.length * 0.6) ? 'Healthy trajectory' : 'Needs timeline rebalance'}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-8">
                  {enrichedGoals.map((goal, index) => (
                    <motion.div
                      key={goal.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                      className="rounded-xl border border-border/80 bg-background/85 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-base font-semibold">{goal.goal_type}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {formatCurrency(goal.current_amount)} of {formatCurrency(goal.target_amount)}
                          </p>
                        </div>
                        <GoalRing percent={goal.pct} />
                      </div>

                      <div className="mt-3 h-2 rounded-full bg-muted">
                        <motion.div
                          className="h-2 rounded-full bg-primary"
                          initial={{ width: 0 }}
                          animate={{ width: `${goal.pct}%` }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                        />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Badge variant={goal.health === 'strong' ? 'success' : goal.health === 'watch' ? 'warning' : 'danger'}>
                          {goal.health === 'strong' ? 'Strong' : goal.health === 'watch' ? 'Watch' : 'At risk'}
                        </Badge>
                        <Badge variant={goal.feasible ? 'success' : 'warning'}>{goal.feasible ? 'Feasible' : 'Aggressive'}</Badge>
                        <Badge variant="default">{goal.daysLeft} days left</Badge>
                      </div>

                      <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                        <p className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-muted/20 px-2.5 py-1.5">
                          <Wallet className="h-3.5 w-3.5 text-primary" />
                          Daily target {formatCurrency(Math.round(goal.targetDaily))}
                        </p>
                        <p className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-muted/20 px-2.5 py-1.5">
                          <CalendarClock className="h-3.5 w-3.5 text-primary" />
                          Due {new Date(goal.deadline).toLocaleDateString('en-IN')}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => openEditModal(goal)}>
                          <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteGoal(goal.id)}
                          disabled={busyGoalId === goal.id}
                        >
                          <Trash2 className="mr-1.5 h-3.5 w-3.5" /> {busyGoalId === goal.id ? 'Deleting...' : 'Delete'}
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="space-y-3 rounded-xl border border-border/70 bg-muted/15 p-4 lg:col-span-4">
                  <p className="text-sm font-semibold">Timeline insights</p>
                  {enrichedGoals.map((goal) => (
                    <div key={`${goal.id}-timeline`} className="rounded-lg border border-border/60 bg-background/80 p-3">
                      <p className="text-sm font-medium">{goal.goal_type}</p>
                      <p className="mt-1 text-xs text-muted-foreground">Due {new Date(goal.deadline).toLocaleDateString('en-IN')}</p>
                    </div>
                  ))}
                  <p className="inline-flex gap-2 rounded-lg border border-success/30 bg-success/10 p-2.5 text-xs text-muted-foreground">
                    <GaugeCircle className="mt-0.5 h-4 w-4 text-success" /> Keep nearest-deadline goals above 60% progress.
                  </p>
                  <p className="inline-flex gap-2 rounded-lg border border-warning/30 bg-warning/10 p-2.5 text-xs text-muted-foreground">
                    <CircleAlert className="mt-0.5 h-4 w-4 text-warning" /> Extend deadline or raise contribution if feasibility is low.
                  </p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AnimatePresence>
        {goalModalOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={editingGoalId ? 'Edit goal modal' : 'Create goal modal'}
          >
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} className="w-full max-w-2xl">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>{editingGoalId ? 'Edit Goal' : 'Create Goal'}</CardTitle>
                      <CardDescription>Use clear numbers to keep timeline analysis accurate.</CardDescription>
                    </div>
                    <Button type="button" variant="ghost" size="icon" onClick={closeModal} aria-label="Close goal modal" disabled={submitting}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <form onSubmit={submitGoal} className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="goalType">Goal name</Label>
                      <Input
                        id="goalType"
                        name="goalType"
                        placeholder="Emergency fund"
                        value={formState.goalType}
                        onChange={(e) => setFormState((prev) => ({ ...prev, goalType: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="targetAmount">Target amount (INR)</Label>
                      <Input
                        id="targetAmount"
                        name="targetAmount"
                        type="number"
                        min={1}
                        placeholder="250000"
                        value={formState.targetAmount}
                        onChange={(e) => setFormState((prev) => ({ ...prev, targetAmount: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="currentAmount">Current amount (INR)</Label>
                      <Input
                        id="currentAmount"
                        name="currentAmount"
                        type="number"
                        min={0}
                        placeholder="50000"
                        value={formState.currentAmount}
                        onChange={(e) => setFormState((prev) => ({ ...prev, currentAmount: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="deadline">Deadline</Label>
                      <Input
                        id="deadline"
                        name="deadline"
                        type="date"
                        value={formState.deadline}
                        onChange={(e) => setFormState((prev) => ({ ...prev, deadline: e.target.value }))}
                        className={cn('max-w-[260px]')}
                        required
                      />
                    </div>

                    <div className="md:col-span-2 flex items-center gap-2">
                      <Button type="submit" disabled={submitting}>
                        {submitting ? (editingGoalId ? 'Saving...' : 'Creating...') : editingGoalId ? 'Save Changes' : 'Create Goal'}
                      </Button>
                      <Button type="button" variant="outline" onClick={closeModal} disabled={submitting}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
