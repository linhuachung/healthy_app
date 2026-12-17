// So tên món: không phân biệt hoa thường, dấu dạng tổ hợp hay dựng sẵn, khoảng trắng thừa.
export const normName = (s: string) => s.normalize('NFC').toLocaleLowerCase('vi').replace(/\s+/g, ' ').trim();
