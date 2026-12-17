// Toàn bộ dữ liệu người dùng: đọc lúc mở app, tự lưu khi đổi, khôi phục từ bản sao lưu.
import { useCallback, useEffect, useState } from 'react';
import type { AppData } from '../domain/backup/backup.ts';
import type { BodyEntry } from '../domain/body/body.ts';
import type { Meal } from '../domain/meals/types.ts';
import { anySaveFailed, NO_FAILURES, withSaveResult, type StoredKind } from '../domain/shared/saveFailures.ts';
import { DEFAULT_SETTINGS, type Settings } from '../domain/settings/settings.ts';
import { EMPTY_TRAINING, type Training } from '../domain/training/types.ts';
import { useServices } from '../services/ServicesContext';

export function useAppData() {
  const { repository } = useServices();
  const [ready, setReady] = useState(false);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [training, setTraining] = useState<Training>(EMPTY_TRAINING);
  const [body, setBody] = useState<BodyEntry[]>([]);
  const [failures, setFailures] = useState(NO_FAILURES);
  // Cờ lỗi riêng từng loại: chỉ tắt khi chính loại đó lưu lại được.
  const saved = useCallback((kind: StoredKind) => (ok: boolean) => setFailures((all) => withSaveResult(all, kind, ok)), []);
  const storageFailed = anySaveFailed(failures);
  const [loadFailed, setLoadFailed] = useState(false);
  /** Tăng sau mỗi lần khôi phục để các màn hình đọc lại dữ liệu. */
  const [restores, setRestores] = useState(0);
  /** Mục tiêu bị đổi từ màn khác thì Cài đặt phải đọc lại các ô nhập. */
  const [retargets, setRetargets] = useState(0);

  // Chỉ khi đọc được dữ liệu cũ thì mới cho lưu (ready), tránh ghi đè.
  const load = useCallback(() => {
    setLoadFailed(false);
    Promise.all([repository.loadMeals(), repository.loadSettings(), repository.loadTraining(), repository.loadBody()])
      .then(([m, s, tr, b]) => {
        setBody(b);
        setMeals(m);
        setSettings(s);
        setTraining(tr);
        setReady(true);
      })
      .catch(() => setLoadFailed(true));
  }, [repository]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (ready) repository.saveMeals(meals).then(saved('meals'));
  }, [repository, meals, ready, saved]);

  useEffect(() => {
    if (ready) repository.saveTraining(training).then(saved('training'));
  }, [repository, training, ready, saved]);

  useEffect(() => {
    if (ready) repository.saveBody(body).then(saved('body'));
  }, [repository, body, ready, saved]);

  function changeSettings(next: Settings) {
    setSettings(next);
    repository.saveSettings(next).then(saved('settings'));
  }

  function retarget(next: Settings) {
    changeSettings(next);
    setRetargets((n) => n + 1);
  }

  function restore(next: AppData) {
    setMeals(next.meals);
    changeSettings(next.settings);
    // Bản sao lưu không chứa buổi đang tập: giữ buổi đang dở trên máy.
    setTraining((all) => ({ ...next.training, active: all.active }));
    setBody(next.body);
    setRestores((n) => n + 1);
  }

  const data: AppData = { meals, settings, training, body };

  return { ready, loadFailed, storageFailed, load, data, setMeals, setTraining, setBody, changeSettings, retarget, restore, restores, retargets };
}
