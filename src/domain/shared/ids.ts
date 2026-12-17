// Tạo id đủ riêng biệt cho bữa, món, buổi tập.
let counter = 0;
export const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
