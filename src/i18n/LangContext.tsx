import { createContext, useContext } from 'react';
import { strings, type Lang } from './index.ts';

export const LangContext = createContext<Lang>('vi');
export const useT = () => strings[useContext(LangContext)];
