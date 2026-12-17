// Đọc bước chân và cân nặng từ Apple Health / Health Connect.
import { useState, type Dispatch, type SetStateAction } from 'react';
import { mergeWeights, type BodyEntry } from '../../domain/body/body.ts';
import type { DaySteps } from '../../services/ports.ts';
import { useServices } from '../../services/ServicesContext';
import { syncHealth } from './syncHealth.ts';

export function useHealthSync(onChange: Dispatch<SetStateAction<BodyEntry[]>>) {
  const { health } = useServices();
  const [steps, setSteps] = useState<DaySteps[] | null>(null);
  const [error, setError] = useState('');

  async function sync() {
    setError('');
    const result = await syncHealth(health);
    if (result.steps) setSteps(result.steps);
    const weights = result.weights;
    if (weights) onChange((all) => mergeWeights(all, weights));
    setError(result.error);
  }

  return { steps, error, sync };
}
