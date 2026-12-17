# ADR-0005: Không dùng thư viện quản lý state hay điều hướng

Ngày: 14/12/2026. Trạng thái: đã áp dụng.

## Quyết định
State ở `useState` trong `useAppData`, `useNavigation` và trong từng feature; truyền xuống bằng props.

## Lý do
Bốn khối dữ liệu, năm tab, một màn chi tiết. Giữ tab luôn mount cũng làm sẵn việc giữ trạng thái.

## Xem lại khi
Có điều hướng lồng nhiều tầng, deep link, hoặc nhiều màn cùng ghi một dữ liệu theo cách khó theo dõi.
