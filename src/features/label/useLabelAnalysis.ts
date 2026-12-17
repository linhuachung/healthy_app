// Trạng thái của tab Quét nhãn: ảnh đang gom, kết quả, số gram đã ăn.
import { useState } from 'react';
import type { LabelResult } from '../../domain/label/types.ts';
import type { Settings } from '../../domain/settings/settings.ts';
import type { Photo, PhotoOrigin } from '../../services/ports.ts';
import { useServices } from '../../services/ServicesContext';

export function useLabelAnalysis(settings: Settings) {
  const { ai, photos: camera, products, haptics } = useServices();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [result, setResult] = useState<LabelResult | null>(null);
  const [eaten, setEaten] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [skipped, setSkipped] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [fromBarcode, setFromBarcode] = useState(false);

  function reset(next: Photo[] = []) {
    setPhotos(next);
    setResult(null);
    setEaten('');
    setError('');
    setSkipped(0);
    setFromBarcode(false);
  }

  async function add(source: PhotoOrigin) {
    setError('');
    try {
      const photo = await camera.take(source);
      if (!photo) return;
      // Đã có kết quả thì ảnh mới là của sản phẩm mới.
      reset(result ? [photo] : [...photos, photo].slice(0, 3));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'photo_failed');
    }
  }

  async function analyze() {
    setBusy(true);
    setError('');
    try {
      const { label, skipped: left } = await ai.analyzeLabel(photos, settings);
      setSkipped(left);
      setResult(label);
      haptics.success();
    } catch (e) {
      haptics.error();
      setError(e instanceof Error ? e.message : 'unknown');
    } finally {
      setBusy(false);
    }
  }

  async function scanned(code: string) {
    setScanning(false);
    reset();
    setBusy(true);
    try {
      const label = await ai.analyzeProduct(await products.lookup(code), settings);
      setResult(label);
      setFromBarcode(true);
      haptics.success();
    } catch (e) {
      haptics.error();
      setError(e instanceof Error ? e.message : 'unknown');
    } finally {
      setBusy(false);
    }
  }

  return { photos, result, eaten, setEaten, busy, error, skipped, scanning, setScanning, fromBarcode, reset, add, analyze, scanned };
}
