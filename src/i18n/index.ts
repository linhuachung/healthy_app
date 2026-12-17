// Cửa vào của i18n, không dính React (test bằng node được).
import type { LangChoice } from '../domain/settings/settings.ts';
import { en } from './en.ts';
import { vi, type Strings } from './vi.ts';

export type { Strings };
export type Lang = LangChoice;

export const strings: Record<Lang, Strings> = { vi, en };

/** Lỗi trong app là mã (vd. "timeout"); mã lạ thì là thông báo sẵn có, giữ nguyên. */
export const errorText = (t: Strings, code: string) => t.errors[code] ?? code;
