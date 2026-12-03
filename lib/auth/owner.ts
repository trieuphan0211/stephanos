// "Giấy chứng nhận" owner. Chỉ hàm requireOwner() (GĐ3, sau khi kiểm tra session GitHub ở server)
// mới được tạo giá trị này. Các hàm đọc dữ liệu private bắt buộc nhận nó làm tham số,
// nên route public KHÔNG THỂ vô tình gọi nhánh owner (lỗi biên dịch).
declare const ownerBrand: unique symbol
export type OwnerSession = { readonly [ownerBrand]: true; readonly userId: string }

export type ViewerArg = 'public' | OwnerSession
