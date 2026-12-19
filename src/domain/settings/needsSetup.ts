import { DEFAULT_SETTINGS, type Settings } from './settings.ts';

/** Chưa có hồ sơ và số vẫn là mặc định: calo đang hiện chỉ là số mẫu, chưa tính cho người dùng. */
export const needsGoalSetup = (s: Settings) => !s.profile && s.kcalTarget === DEFAULT_SETTINGS.kcalTarget && s.proteinTarget === DEFAULT_SETTINGS.proteinTarget;
