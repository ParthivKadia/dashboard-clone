// import api from "@/lib/axios";

import api from "./axios";

interface GetProductsParams {
  username: string;
  page?: number;
  pageSize?: number;
  category?: string;
  featured?: boolean;
}

export const productService = {

  // Get all products
  getProducts: async ({
    username,
    page = 1,
    pageSize = 10,
    category,
    featured,
  }: GetProductsParams) => {

    const res = await api.get(`/v1/stores/${username}/products`, {
      params: {
        page,
        pageSize,
        category,
        featured,
      },
    });

    return res.data;
  },

  // Get product by slug
  getProductBySlug: async (username: string, slug: string) => {
    const res = await api.get(`/v1/stores/${username}/products/${slug}`);
    return res.data;
  },

  // Create product
  createProduct: async (username: string, data: any) => {
    const res = await api.post(`/v1/stores/${username}/products`, data);
    return res.data;
  },

  // Update product
  updateProduct: async (username: string, slug: string, data: any) => {
    const res = await api.put(`/v1/stores/${username}/products/${slug}`, data);
    return res.data;
  },

  // Delete product
  deleteProduct: async (username: string, slug: string) => {
    const res = await api.delete(`/v1/stores/${username}/products/${slug}`);
    return res.data;
  },
};