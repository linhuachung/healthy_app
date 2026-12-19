// Khung app: ghép dữ liệu, điều hướng và các feature. Không chứa nghiệp vụ.
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { renameSuggestions } from '../domain/meals/learning.ts';
import { dayTotals, removeMeal, restoreMeal, totalsBefore } from '../domain/meals/meals.ts';
import type { Meal } from '../domain/meals/types.ts';
import { BodyScreen } from '../features/body';
import { CaptureScreen, useCaptureJob } from '../features/capture';
import { MealScreen, TodayScreen, useMealEditing } from '../features/diary';
import { LabelScreen } from '../features/label';
import { latest as latestMeasure } from '../domain/body/body.ts';
import { BackupCard, SettingsScreen } from '../features/settings';
import { TrainScreen } from '../features/training';
import { LangContext } from '../i18n/LangContext';
import { useServices } from '../services/ServicesContext';
import { Button, Notice } from '../ui/components';
import { useNow } from '../ui/hooks/useNow';
import { ThemeContext } from '../ui/theme';
import { DiaryNotices } from './DiaryNotices';
import { Notices } from './Notices';
import { TabBar } from './TabBar';
import { useAndroidBack } from './useAndroidBack';
import { Toast, useToastTimeout, type ToastData } from './Toast';
import { useAppData } from './useAppData';
import { useAppearance } from './useAppearance';
import { useNavigation } from './useNavigation';

export function Shell() {
  const { ai, haptics } = useServices();
  // Kết nối AI ngay khi mở app, người dùng không phải nhập gì.
  useEffect(() => void ai.connect(), [ai]);
  const app = useAppData();
  const nav = useNavigation();
  const { meals, settings, training, body } = app.data;
  const { theme, lang, t } = useAppearance(settings);
  const { c, scheme } = theme;
  const { tab, openId, bodyOpen } = nav;
  const [toast, setToast] = useState<ToastData | null>(null);
  useToastTimeout(toast, () => setToast(null));
  const trainBack = useRef<(() => void) | null>(null);
  useAndroidBack(nav, trainBack);

  // Bản mới nhất cho các việc chạy bất đồng bộ.
  const latest = useRef({ meals, settings, tab, openId });
  latest.current = { meals, settings, tab, openId };
  const getLatest = () => latest.current;

  const editing = useMealEditing(app.setMeals, getLatest);

  function openMeal(id: string) {
    editing.clearError();
    setToast(null);
    nav.showMeal(id);
  }

  const addMeal = (meal: Meal) => app.setMeals((all) => [meal, ...all]);

  const capture = useCaptureJob({
    getContext: getLatest,
    onMeal: addMeal,
    onRecognized: (meal) => {
      // Đang chờ ở màn chụp thì mở kết quả; đang làm việc khác thì chỉ báo, không giật màn hình.
      const now = latest.current;
      if (now.tab === 'capture' && !now.openId) openMeal(meal.id);
      else setToast({ kind: 'recognized', count: meal.dishes.length, run: () => openMeal(meal.id) });
    },
    onManual: (meal) => openMeal(meal.id),
  });
  const { job } = capture;

  function deleteMeal(meal: Meal) {
    haptics.warning();
    app.setMeals((all) => removeMeal(all, meal.id));
    nav.closeMeal();
    setToast({ kind: 'deleted', run: () => app.setMeals((all) => restoreMeal(all, meal)) });
  }

  // Vẽ lại mỗi phút và khi mở lại app, để "còn lại hôm nay" không giữ số của hôm qua.
  useNow(60_000, { refreshOnForeground: true });
  const open = meals.find((m) => m.id === openId);
  const eaten = dayTotals(meals, Date.now());
  const notices = (
    <>
      {job ? <Notices job={job.status} onJob={() => nav.go('capture')} /> : null}
      <DiaryNotices settings={settings} workoutOpen={Boolean(training.active)} onGoal={() => nav.go('settings')} onWorkout={() => nav.go('train')} />
    </>
  );
  const page = (shown: boolean) => [styles.page, (Boolean(open) || !shown) && styles.hidden];

  return (
    <LangContext.Provider value={lang}>
      <ThemeContext.Provider value={theme}>
        {/* Màn kết quả cho ảnh tràn lên thanh trạng thái. */}
        <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={open ? ['left', 'right'] : ['top', 'left', 'right']}>
          <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} />
          {app.storageFailed ? <Notice tone="bad">{t.app.saveFailed}</Notice> : null}
          {app.loadFailed ? (
            <View style={{ flex: 1, justifyContent: 'center', padding: 16, gap: 12 }}>
              <Notice tone="bad">{t.app.loadFailed}</Notice>
              <Button label={t.app.retry} onPress={app.load} />
            </View>
          ) : !app.ready ? (
            <ActivityIndicator style={{ flex: 1 }} color={c.text} />
          ) : (
            // Android vẽ tràn viền nên bàn phím không tự đẩy nội dung; iOS đã có automaticallyAdjustKeyboardInsets.
            <KeyboardAvoidingView behavior="padding" enabled={Platform.OS === 'android'} style={{ flex: 1 }}>
              {open ? (
                <MealScreen
                  key={open.id}
                  meal={open}
                  before={totalsBefore(meals, open)}
                  kcalTarget={settings.kcalTarget}
                  proteinTarget={settings.proteinTarget}
                  busy={editing.busy}
                  error={editing.error}
                  suggest={(dish) => renameSuggestions(dish, meals)}
                  onSaveDish={(dish, again) => editing.saveDish(open.id, dish, again)}
                  onRename={(dish, name) => editing.rename(open.id, dish, name)}
                  onRetry={(dish) => editing.recalculate(open.id, dish)}
                  onDelete={() => deleteMeal(open)}
                  onDone={nav.closeMeal}
                />
              ) : null}
              {!open && tab === 'today' && bodyOpen ? (
                <BodyScreen entries={body} settings={settings} onChange={app.setBody} onSettings={app.retarget} onBack={() => nav.setBodyOpen(false)} />
              ) : null}
              {/* Các tab được giữ nguyên để không mất ảnh nhãn đang làm dở khi chuyển tab. */}
              <View style={page(tab === 'today' && !bodyOpen)}>
                <TodayScreen meals={meals} settings={settings} body={body} top={notices} onOpen={openMeal} onSettings={() => nav.go('settings')} onBody={() => nav.setBodyOpen(true)} onAdd={addMeal} />
              </View>
              <View style={page(tab === 'capture')}>
                <CaptureScreen
                  job={job}
                  error={capture.pickError}
                  left={{ kcal: settings.kcalTarget - eaten.kcal, protein: settings.proteinTarget - eaten.protein }}
                  onPick={capture.pick}
                  onRetry={capture.retry}
                  onDiscard={capture.discard}
                  onManual={capture.addManually}
                />
              </View>
              <View style={page(tab === 'label')}>
                <LabelScreen
                  settings={settings}
                  eatenToday={eaten.kcal}
                  onAdd={(meal) => {
                    addMeal(meal);
                    nav.setTab('today');
                  }}
                />
              </View>
              <View style={page(tab === 'train')}>
                <TrainScreen key={app.restores} training={training} settings={settings} onChange={app.setTraining} backRef={trainBack} />
              </View>
              <View style={page(tab === 'settings')}>
                <SettingsScreen
                  key={`${app.restores}-${app.retargets}`}
                  settings={settings}
                  weightHint={latestMeasure(body, 'weightKg')}
                  onChange={app.changeSettings}
                  extra={
                    <BackupCard
                      data={app.data}
                      restored={nav.restored}
                      onRestore={(next) => {
                        app.restore(next);
                        nav.setRestored(true);
                      }}
                    />
                  }
                />
              </View>
              {toast ? <Toast toast={toast} onClose={() => setToast(null)} /> : null}
            </KeyboardAvoidingView>
          )}
          <TabBar tab={tab} busy={job?.status === 'busy'} onSelect={nav.go} />
        </SafeAreaView>
      </ThemeContext.Provider>
    </LangContext.Provider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  hidden: { display: 'none' },
});
