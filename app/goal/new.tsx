import { useQueryClient } from '@tanstack/react-query';
import { uuid } from 'expo';
import { useState } from 'react';

import { dodajCel } from '@/data/goals';
import { dobaLokalna } from '@/domain/doba';
import { useSession } from '@/logic/SessionContext';
import { S } from '@/ui/strings.pl';
import { GoalForm } from '@/ui/components/GoalForm';

const PUSTE = { name: '', description: '', reminder: '' };

export default function NewGoalScreen() {
  const userId = useSession().session?.user.id;
  const queryClient = useQueryClient();
  const [id] = useState(() => uuid.v4()); // jedno id na ekran: ponowienie zapisu nie dubluje celu

  return (
    <GoalForm
      title={S.NEW_GOAL_TITLE}
      saveTitle={S.SAVE_GOAL}
      discardTitle={S.DISCARD_NEW_TITLE}
      hint={S.NEW_GOAL_HINT}
      initial={PUSTE}
      onSave={async (pola) => {
        await dodajCel(userId!, id, pola, dobaLokalna());
        void queryClient.invalidateQueries({ queryKey: ['postep'] }); // bez await: nieudany odczyt to nie nieudany zapis
      }}
    />
  );
}
