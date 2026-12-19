import { needsGoalSetup } from '../domain/settings/needsSetup.ts';
import type { Settings } from '../domain/settings/settings.ts';
import { useT } from '../i18n/LangContext';
import { Button, Notice } from '../ui/components';

/** Dải nhắc đầu Nhật ký: buổi tập còn dở, và mục tiêu vẫn là số mẫu. */
export function DiaryNotices({ settings, workoutOpen, onGoal, onWorkout }: { settings: Settings; workoutOpen: boolean; onGoal: () => void; onWorkout: () => void }) {
  const t = useT();
  return (
    <>
      {workoutOpen ? (
        <>
          <Notice tone="ok">{t.app.workoutNotice}</Notice>
          <Button label={t.app.workoutAction} onPress={onWorkout} />
        </>
      ) : null}
      {needsGoalSetup(settings) ? (
        <>
          <Notice>{t.app.goalNotice(t.fmt(settings.kcalTarget), t.fmt(settings.proteinTarget))}</Notice>
          <Button label={t.app.goalAction} kind="ghost" onPress={onGoal} />
        </>
      ) : null}
    </>
  );
}
