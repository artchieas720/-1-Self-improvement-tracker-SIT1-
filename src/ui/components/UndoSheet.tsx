import { Text, View } from 'react-native';

import { type Doba, mozeCofnac } from '@/domain/doba';
import { policz, type Postep, ustawZaliczenie } from '@/domain/postep';
import type { ZmianaWpisu } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { Sheet } from '@/ui/components/Sheet';
import { pkt } from '@/ui/format';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

type Props = {
  /** Wpis do cofnięcia (`done: false`). Wpis z zamkniętej doby pokazuje arkusz 09a. */
  zmiana: ZmianaWpisu;
  postep: Postep;
  dzis: Doba;
  onConfirm: (zmiana: ZmianaWpisu) => void;
  onClose: () => void;
};

/** Cofnięcie wykonania z porównaniem przed → po (ICK 07a) albo 09a dla starszego wpisu (F10 kryt. 2–3). */
export function UndoSheet({ zmiana, postep, dzis, onConfirm, onClose }: Props) {
  const { color, text } = useTheme();

  if (!mozeCofnac(zmiana.dzis, dzis)) {
    return (
      <Sheet title={S.UNDO_CLOSED_TITLE} onClose={onClose}>
        <Text style={[text.body, { color: color.text, textAlign: 'center' }]}>
          {S.UNDO_CLOSED_BODY}
        </Text>
        <Button title={S.ACTION_UNDERSTOOD} onPress={onClose} />
      </Sheet>
    );
  }

  const przed = policz(postep, dzis);
  const po = policz(ustawZaliczenie(postep, zmiana.goalId, dzis, false), dzis);
  const wskaznikW = (w: typeof przed) =>
    pkt(w.cele.find((c) => c.goal_id === zmiana.goalId)?.wskaznik ?? 100);
  return (
    <Sheet title={S.UNDO_TITLE} onClose={onClose}>
      <Text style={[text.label, { color: color.text, textAlign: 'center' }]}>{zmiana.name}</Text>
      {[
        [S.METRIC_GOAL, wskaznikW(przed), wskaznikW(po)],
        [S.METRIC_OVERALL, pkt(przed.ogolny), pkt(po.ogolny)],
        [S.METRIC_SATURATION, `${przed.kolory}%`, `${po.kolory}%`],
      ].map(([nazwa, wczesniej, potem]) => (
        <View
          key={nazwa}
          accessible
          style={{ flexDirection: 'row', justifyContent: 'space-between' }}
        >
          <Text style={[text.body, { color: color.textSecondary }]}>{nazwa}</Text>
          <Text style={[text.label, { color: color.text }]}>{`${wczesniej} → ${potem}`}</Text>
        </View>
      ))}
      <Text style={[text.caption, { color: color.textSecondary, textAlign: 'center' }]}>
        {S.UNDO_BODY}
      </Text>
      <Button
        title={S.ACTION_UNDO_TODAY}
        onPress={() => {
          onClose();
          onConfirm(zmiana);
        }}
      />
      <Button variant="text" color={color.text} title={S.ACTION_KEEP} onPress={onClose} />
    </Sheet>
  );
}
