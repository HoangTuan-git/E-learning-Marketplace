export function formatPrice(price: number): string {
    return `${(price || 0).toLocaleString("vi-VN")}đ`;
}