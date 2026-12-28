import { useQueryClient } from '@tanstack/react-query';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { zmienCel } from '@/data/goals';
import type { PolaCelu } from '@/domain/cel';
import { usePostep } from '@/logic/usePostep';
import { S } from '@/ui/strings.pl';
import { GoalForm } from '@/ui/components/GoalForm';

export default function EditGoalScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { postep } = usePostep();
  const queryClient = useQueryClient();
  const cel = postep?.cele.find((c) => c.goal_id === id);
  // Zapamiętane przy pierwszym odczycie, żeby odświeżenie w tle nie nadpisało wpisanego tekstu.
  const [initial, setInitial] = useState<PolaCelu | null>(null);
  if (cel && !initial) {
    setInitial({
      name: cel.name,
      description: cel.description ?? '',
      reminder: cel.reminder_time?.slice(0, 5) ?? '',
    });
  }

  if (initial)
    return (
      <GoalForm
        title={S.EDIT_GOAL_TITLE}
        saveTitle={S.SAVE_CHANGES}
        discardTitle={S.DISCARD_EDIT_TITLE}
        initial={initial}
        onSave={async (pola) => {
          await zmienCel(id, pola);
          void queryClient.invalidateQueries({ queryKey: ['postep'] });
        }}
      />
    );
  return postep ? <Redirect href="/" /> : null;
}
