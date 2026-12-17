// Kiểm tra quyền Health Connect đã cấp. Thuần TypeScript, không dính thư viện native nên test bằng node được.
type Grant = { accessType: string; recordType: string };

/** Quyền đọc loại dữ liệu này đã được cấp thật chưa. */
export const canRead = (granted: readonly Grant[], recordType: string) => granted.some((g) => g.accessType === 'read' && g.recordType === recordType);

/** Chỉ cấp quyền ghi, hoặc không cấp gì, thì không đọc được gì để hiện. */
export const canReadAnything = (granted: readonly Grant[]) => canRead(granted, 'Steps') || canRead(granted, 'Weight');
