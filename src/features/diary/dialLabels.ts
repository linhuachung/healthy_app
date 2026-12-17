// Chỗ đặt nhãn giờ trong đồng hồ calo (tọa độ của hình 440 x 292), tách riêng để test được.

const CX = 220;
/** Dải dọc mà số lớn giữa đồng hồ chiếm: nhãn giờ (dài tới 52 đơn vị, "10:43 PM") không được đặt vào đây. */
// Số tới 3 chữ số dùng cỡ 80 nên cao hơn, đỉnh chữ lên tới khoảng 126.
const NUMBER_TOP = 112;
const NUMBER_BOTTOM = 195;
/** Chỗ ngay trên số lớn, đủ thụt vào để không chạm cung trong. */
const ABOVE_Y = 110;
const ABOVE_REACH = 76;
const WIDTH = 52;
const HEIGHT = 16;

export type DialLabel = { id: string; x: number; y: number };

/** Bán kính đặt nhãn ở góc `deg`: ở hai bên nhãn nằm ngang nên phải thụt vào để cung trong (r = 120) không cắt chữ. */
export const labelRadius = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return Math.min(99, 116 - (WIDTH / 2) * Math.abs(Math.cos(a)) - (HEIGHT / 2) * Math.abs(Math.sin(a)));
};

/** Đẩy nhãn đè số lớn lên phía trên số; nhãn nào sau đó đè nhãn đứng trước thì bỏ. */
export function placeDialLabels<T extends DialLabel>(labels: T[]): T[] {
  const kept: T[] = [];
  for (const label of labels) {
    const inBand = label.y > NUMBER_TOP && label.y < NUMBER_BOTTOM;
    const next = inBand ? { ...label, x: Math.min(CX + ABOVE_REACH, Math.max(CX - ABOVE_REACH, label.x)), y: ABOVE_Y } : label;
    if (!kept.some((k) => Math.abs(k.x - next.x) < WIDTH && Math.abs(k.y - next.y) < HEIGHT)) kept.push(next);
  }
  return kept;
}
