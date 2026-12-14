import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { needsApiKey } from './src/ai/provider';
import { analyzeMeal, estimateDish } from './src/analyze';
import { haptic } from './src/haptic';
import { errorText, LangContext, strings } from './src/i18n';
import { Icon, type IconName } from './src/icons';
import { takePhoto, type Photo } from './src/image';
import { dayKey, newId, renameDish, renameSuggestions, scaleDish, normName, totals } from './src/logic';
import { Capture, type Job } from './src/screens/Capture';
import { Label } from './src/screens/Label';
import { MealScreen } from './src/screens/MealScreen';
import { Settings } from './src/screens/Settings';
import { Today } from './src/screens/Today';
import { Train } from './src/screens/Train';
import type { BodyEntry } from './src/body';
import { Backup } from './src/screens/Backup';
import { Body } from './src/screens/Body';
import { getApiKey } from './src/secret';
import { DEFAULT_SETTINGS, loadBody, loadMeals, loadSettings, loadTraining, saveBody, saveMeals, saveSettings, saveTraining } from './src/storage';
import { EMPTY_TRAINING, type Training } from './src/training';
import { fontFiles, ThemeContext, themes } from './src/theme';
import type { Dish, Meal, Settings as SettingsType } from './src/types';
import { Button, Notice } from './src/ui';

type Tab = 'today' | 'capture' | 'label' | 'train' | 'settings';

const TABS: [Tab, IconName][] = [
  ['today', 'dial'],
  ['capture', 'camera'],
  ['label', 'scan'],
  ['train', 'dumbbell'],
  ['settings', 'sliders'],
];

export default function App() {
  return (
    <SafeAreaProvider>
      <Shell />
    </SafeAreaProvider>
  );
}

function Shell() {
  const [fontsLoaded, fontError] = useFonts(fontFiles);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>('today');
  const [meals, setMeals] = useState<Meal[]>([]);
  const [settings, setSettings] = useState<SettingsType>(DEFAULT_SETTINGS);
  const [training, setTraining] = useState<Training>(EMPTY_TRAINING);
  const [body, setBody] = useState<BodyEntry[]>([]);
  const [bodyOpen, setBodyOpen] = useState(false);
  /** Tăng sau mỗi lần khôi phục để các màn hình đọc lại dữ liệu. */
  const [restores, setRestores] = useState(0);
  const [restored, setRestored] = useState(false);
  /** Mục tiêu bị đổi từ màn khác thì Cài đặt phải đọc lại các ô nhập. */
  const [retargets, setRetargets] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [busy, setBusy] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [job, setJob] = useState<Job | null>(null);
  const [pickError, setPickError] = useState('');
  const [toast, setToast] = useState<{ kind: 'recognized' | 'deleted'; count?: number; run: () => void } | null>(null);
  const [hasKey, setHasKey] = useState(true);
  const [storageFailed, setStorageFailed] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  // Bản mới nhất cho các việc chạy bất đồng bộ.
  const latest = useRef({ meals, settings, tab, openId });
  latest.current = { meals, settings, tab, openId };
  const jobId = useRef<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  // Chỉ khi đọc được dữ liệu cũ thì mới cho lưu (ready), tránh ghi đè.
  function load() {
    setLoadFailed(false);
    Promise.all([loadMeals(), loadSettings(), loadTraining(), loadBody()])
      .then(([m, s, tr, b]) => {
        setBody(b);
        setMeals(m);
        setSettings(s);
        setTraining(tr);
        setReady(true);
      })
      .catch(() => setLoadFailed(true));
  }

  useEffect(() => {
    if (ready) saveMeals(meals).then((ok) => setStorageFailed(!ok));
  }, [meals, ready]);

  useEffect(() => {
    if (ready) saveTraining(training).then((ok) => setStorageFailed(!ok));
  }, [training, ready]);

  useEffect(() => {
    if (ready) saveBody(body).then((ok) => setStorageFailed(!ok));
  }, [body, ready]);

  useEffect(() => {
    if (needsApiKey) getApiKey().then((k) => setHasKey(Boolean(k)));
  }, [tab]);

  const system = useColorScheme();
  const mode = settings.theme ?? 'dark';
  const theme = themes[mode === 'system' ? (system === 'light' ? 'light' : 'dark') : mode];
  const { c, text, scheme } = theme;
  const lang = settings.lang === 'en' ? 'en' : 'vi';
  const t = strings[lang];
  useEffect(() => {
    if (Platform.OS === 'web') document.documentElement.lang = lang;
  }, [lang]);

  // Bản web: nền quanh khung app đổi theo giao diện.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.body.style.backgroundColor = c.bg;
    document.documentElement.style.colorScheme = scheme;
  }, [c.bg, scheme]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  const patchDish = useCallback((mealId: string, dishId: string, patch: (d: Dish) => Dish) => {
    setMeals((all) => all.map((m) => (m.id === mealId ? { ...m, dishes: m.dishes.map((d) => (d.id === dishId ? patch(d) : d)) } : m)));
  }, []);

  async function recalculate(mealId: string, dish: Dish) {
    setError('');
    setBusy((b) => [...b, dish.id]);
    try {
      const estimate = await estimateDish(dish.name, dish.method, dish.grams, latest.current.settings);
      patchDish(mealId, dish.id, (current) => {
        // Trong lúc chờ mà bạn đổi tên lần nữa thì bỏ kết quả cũ.
        if (normName(current.name) !== normName(dish.name) || current.method !== dish.method || !current.stale) return current;
        const fresh: Dish = { ...current, ...estimate, ...dish.manual, grams: dish.grams, stale: false, manual: undefined };
        return scaleDish(fresh, current.grams);
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'estimate_failed');
    } finally {
      setBusy((b) => b.filter((_, i) => i !== b.indexOf(dish.id)));
    }
  }

  function saveDish(mealId: string, dish: Dish, needsRecalculation: boolean) {
    setMeals((all) =>
      all.map((m) => {
        if (m.id !== mealId) return m;
        const exists = m.dishes.some((d) => d.id === dish.id);
        return { ...m, dishes: exists ? m.dishes.map((d) => (d.id === dish.id ? dish : d)) : [...m.dishes, dish] };
      }),
    );
    if (needsRecalculation) recalculate(mealId, dish);
  }

  function rename(mealId: string, dish: Dish, name: string) {
    const next = renameDish(dish, name, latest.current.meals);
    haptic.select();
    saveDish(mealId, next, Boolean(next.stale));
  }

  function openMeal(id: string) {
    setError('');
    setToast(null);
    setTab('today');
    setBodyOpen(false);
    setOpenId(id);
  }

  async function analyze(photo: Photo) {
    const id = newId();
    jobId.current = id;
    setJob({ id, photo, status: 'busy', startedAt: Date.now() });
    try {
      const dishes = await analyzeMeal(photo, latest.current.meals, latest.current.settings);
      if (jobId.current !== id) return; // đã hủy hoặc chụp ảnh khác
      if (!dishes.length) return setJob({ id, photo, status: 'empty', startedAt: Date.now() });
      const meal: Meal = { id: newId(), createdAt: Date.now(), thumb: photo.thumb, dishes };
      setMeals((all) => [meal, ...all]);
      setJob(null);
      haptic.success();
      // Đang chờ ở màn chụp thì mở kết quả; đang làm việc khác thì chỉ báo, không giật màn hình.
      const now = latest.current;
      if (now.tab === 'capture' && !now.openId) {
        openMeal(meal.id);
      } else {
        setToast({ kind: 'recognized', count: dishes.length, run: () => openMeal(meal.id) });
      }
    } catch (e) {
      if (jobId.current !== id) return;
      haptic.error();
      setJob({ id, photo, status: 'error', error: e instanceof Error ? e.message : 'unknown', startedAt: Date.now() });
    }
  }

  async function pick(source: 'camera' | 'library') {
    haptic.tap();
    if (needsApiKey && !hasKey) return go('settings');
    setPickError('');
    try {
      // Không chờ gì trước takePhoto: trên web camera phải mở ngay trong cú chạm.
      const photo = await takePhoto(source);
      if (photo) await analyze(photo);
    } catch (e) {
      setPickError(e instanceof Error ? e.message : 'photo_failed');
    }
  }

  function discard() {
    jobId.current = null;
    setJob(null);
  }

  function addManually() {
    if (!job) return;
    const meal: Meal = { id: newId(), createdAt: Date.now(), thumb: job.photo.thumb, dishes: [] };
    setMeals((all) => [meal, ...all]);
    discard();
    openMeal(meal.id);
  }

  function deleteMeal(meal: Meal) {
    haptic.warning();
    setMeals((all) => all.filter((m) => m.id !== meal.id));
    setOpenId(null);
    setToast({
      kind: 'deleted',
      run: () => setMeals((all) => [...all, meal].sort((a, b) => b.createdAt - a.createdAt)),
    });
  }

  function go(next: Tab) {
    setTab(next);
    setOpenId(null);
    setBodyOpen(false);
    setRestored(false);
  }

  function changeSettings(next: SettingsType) {
    setSettings(next);
    saveSettings(next).then((ok) => setStorageFailed(!ok));
  }

  if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: c.bg }} />;

  const open = meals.find((m) => m.id === openId);
  const today = meals.filter((m) => dayKey(m.createdAt) === dayKey(Date.now()));
  const eaten = totals(today.flatMap((m) => m.dishes));
  const before = totals(open ? meals.filter((m) => dayKey(m.createdAt) === dayKey(open.createdAt) && m.createdAt < open.createdAt).flatMap((m) => m.dishes) : []);

  const notices =
    (needsApiKey && !hasKey) || job ? (
      <>
        {needsApiKey && !hasKey ? (
          <View style={{ gap: 8 }}>
            <Notice>{t.app.noKey}</Notice>
            <Button label={t.app.enterKey} onPress={() => go('settings')} />
          </View>
        ) : null}
        {job ? <Button label={job.status === 'busy' ? t.app.seeProgress : t.app.photoNeedsYou} kind="ghost" onPress={() => go('capture')} /> : null}
      </>
    ) : null;

  return (
    <LangContext.Provider value={lang}>
    <ThemeContext.Provider value={theme}>
      {/* Màn kết quả cho ảnh tràn lên thanh trạng thái. */}
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={open ? ['left', 'right'] : ['top', 'left', 'right']}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        {storageFailed ? <Notice tone="bad">{t.app.saveFailed}</Notice> : null}
        {loadFailed ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: 16, gap: 12 }}>
            <Notice tone="bad">{t.app.loadFailed}</Notice>
            <Button label={t.app.retry} onPress={load} />
          </View>
        ) : !ready ? (
          <ActivityIndicator style={{ flex: 1 }} color={c.text} />
        ) : (
          <View style={{ flex: 1 }}>
            {open ? (
              <MealScreen
                key={open.id}
                meal={open}
                before={before}
                kcalTarget={settings.kcalTarget}
                proteinTarget={settings.proteinTarget}
                busy={busy}
                error={error}
                suggest={(dish) => renameSuggestions(dish, meals)}
                onSaveDish={(dish, again) => saveDish(open.id, dish, again)}
                onRename={(dish, name) => rename(open.id, dish, name)}
                onRetry={(dish) => recalculate(open.id, dish)}
                onDelete={() => deleteMeal(open)}
                onDone={() => setOpenId(null)}
              />
            ) : null}
            {!open && tab === 'today' && bodyOpen ? <Body entries={body} settings={settings} onChange={setBody} onSettings={(next) => {
              changeSettings(next);
              setRetargets((n) => n + 1);
            }} onBack={() => setBodyOpen(false)} /> : null}
            {/* Các tab được giữ nguyên để không mất ảnh nhãn đang làm dở khi chuyển tab. */}
            <View style={[styles.page, (Boolean(open) || tab !== 'today' || bodyOpen) && styles.hidden]}>
              <Today
                meals={meals}
                settings={settings}
                body={body}
                top={notices}
                onOpen={openMeal}
                onSettings={() => go('settings')}
                onBody={() => setBodyOpen(true)}
                onAdd={(meal) => setMeals((all) => [meal, ...all])}
              />
            </View>
            <View style={[styles.page, (Boolean(open) || tab !== 'capture') && styles.hidden]}>
              <Capture
                job={job}
                error={pickError}
                left={{ kcal: settings.kcalTarget - eaten.kcal, protein: settings.proteinTarget - eaten.protein }}
                onPick={pick}
                onRetry={() => job && analyze(job.photo)}
                onDiscard={discard}
                onManual={addManually}
              />
            </View>
            <View style={[styles.page, (Boolean(open) || tab !== 'label') && styles.hidden]}>
              <Label
                settings={settings}
                eatenToday={eaten.kcal}
                onAdd={(meal) => {
                  setMeals((all) => [meal, ...all]);
                  setTab('today');
                }}
              />
            </View>
            <View style={[styles.page, (Boolean(open) || tab !== 'train') && styles.hidden]}>
              <Train key={restores} training={training} settings={settings} onChange={setTraining} />
            </View>
            <View style={[styles.page, (Boolean(open) || tab !== 'settings') && styles.hidden]}>
              <Settings
                key={`${restores}-${retargets}`}
                settings={settings}
                onChange={changeSettings}
                extra={
                  <Backup
                    data={{ meals, settings, training, body }}
                    restored={restored}
                    onRestore={(next) => {
                      setMeals(next.meals);
                      changeSettings(next.settings);
                      setTraining(next.training);
                      setBody(next.body);
                      setRestores((n) => n + 1);
                      setRestored(true);
                    }}
                  />
                }
              />
            </View>
            {toast ? (
              <View style={[styles.toast, { backgroundColor: c.raised, borderColor: c.line }]}>
                <Text style={[text.bold, { flex: 1 }]}>{toast.kind === 'deleted' ? t.app.mealDeleted : t.app.recognized(toast.count ?? 0)}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    toast.run();
                    setToast(null);
                  }}
                  style={styles.toastAction}
                >
                  <Text style={[text.bold, { textDecorationLine: 'underline' }]}>{toast.kind === 'deleted' ? t.app.undo : t.app.view}</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        )}
        <SafeAreaView edges={['bottom']} style={{ backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.line }}>
          <View style={styles.tabs} accessibilityRole="tablist">
            {TABS.map(([key, icon]) => {
              const on = tab === key;
              const label = t.tabs[key];
              return (
                <Pressable
                  key={key}
                  accessibilityRole="tab"
                  accessibilityLabel={label}
                  accessibilityState={{ selected: on }}
                  onPress={() => {
                    haptic.select();
                    go(key);
                  }}
                  style={styles.tab}
                >
                  {on ? <View style={[styles.mark, { backgroundColor: c.text }]} /> : null}
                  {key === 'capture' && job?.status === 'busy' ? <ActivityIndicator size="small" color={c.text} style={{ height: 24 }} /> : <Icon name={icon} tint={on ? c.text : c.muted} stroke={on ? 2 : 1.6} />}
                  <Text style={[text.caption, on && { color: c.text, fontFamily: 'BodyBold' }]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        </SafeAreaView>
      </SafeAreaView>
    </ThemeContext.Provider>
    </LangContext.Provider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  hidden: { display: 'none' },
  tabs: { flexDirection: 'row' },
  tab: { flex: 1, height: 54, alignItems: 'center', justifyContent: 'center', gap: 2, paddingTop: 4 },
  mark: { position: 'absolute', top: -1, width: 32, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  toast: { position: 'absolute', left: 12, right: 12, bottom: 88, minHeight: 56, borderRadius: 16, borderWidth: 1, paddingLeft: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  toastAction: { minHeight: 54, paddingHorizontal: 16, justifyContent: 'center' },
});
