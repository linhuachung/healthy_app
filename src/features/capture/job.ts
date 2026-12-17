import type { Photo } from '../../services/ports.ts';

/** Một lượt phân tích ảnh; do khung app giữ để chuyển tab không mất. */
export interface Job {
  id: string;
  photo: Photo;
  status: 'busy' | 'error' | 'empty';
  error?: string;
  startedAt: number;
}
