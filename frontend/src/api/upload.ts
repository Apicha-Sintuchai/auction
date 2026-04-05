import axios from 'axios';

// ใช้ axios ตรงๆ (ไม่ set Content-Type เพื่อให้ browser ใส่ boundary อัตโนมัติ)
export const uploadApi = {
  uploadProductImage: (productId: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return axios.post<{ id: string; imageUrl: string; productId: string }>(
      `/api/products/${productId}/images`,
      form,
      { withCredentials: true }
    );
  },

  deleteProductImage: (productId: string, imageId: string) =>
    axios.delete(`/api/products/${productId}/images/${imageId}`, { withCredentials: true }),
};
