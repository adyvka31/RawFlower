import { STORAGE_PATHS } from '@/config/collections';
import { slugify } from '@/lib/format';
import { triggerStorefrontRevalidate } from '@/lib/revalidateClient';
import { uploadFile } from '@/lib/storage';
import { isNonEmpty, isPositiveNumber } from '@/lib/validators';
import {
  ColorModel,
  CustomItemModel,
  ProductModel,
  type ActionResult,
  type CreateProductInput,
  type CustomItem,
  type PaperColor,
  type Product,
  type UpdateProductInput,
} from '@/models';

interface ProductFilter {
  categoryId?: string;
  search?: string;
}

interface ProductDetailData {
  product: Product;
  availableColors: PaperColor[];
  additionalOptions: CustomItem[];
}

export const ProductController = {
  async listProducts(filter?: ProductFilter): Promise<ActionResult<Product[]>> {
    try {
      const products = filter?.categoryId
        ? await ProductModel.findByCategory(filter.categoryId)
        : await ProductModel.findAll();

      const term = filter?.search?.trim().toLowerCase();
      const filtered = term
        ? products.filter(
            (p) =>
              p.name.toLowerCase().includes(term) ||
              p.description.toLowerCase().includes(term)
          )
        : products;

      return { success: true, data: filtered };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load products',
      };
    }
  },

  async getProductDetail(id: string): Promise<ActionResult<ProductDetailData>> {
    try {
      const product = await ProductModel.findById(id);
      if (!product) {
        return { success: false, error: 'Product not found.' };
      }

      const [allColors, allAdditionals] = await Promise.all([
        ColorModel.findAll(),
        CustomItemModel.findByType('additional'),
      ]);

      const availableColors = allColors.filter((c) =>
        product.availableColorIds.includes(c.id)
      );
      const additionalOptions = allAdditionals.filter((item) =>
        product.additionalOptionIds.includes(item.id)
      );

      return {
        success: true,
        data: { product, availableColors, additionalOptions },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load product detail',
      };
    }
  },

  async createProduct(
    input: Omit<CreateProductInput, 'slug'> & { slug?: string },
    imageFiles?: File[]
  ): Promise<ActionResult<Product>> {
    if (!isNonEmpty(input.name)) {
      return { success: false, error: 'Product name is required.' };
    }
    if (!isPositiveNumber(input.price)) {
      return { success: false, error: 'Product price must be 0 or greater.' };
    }

    try {
      const uploadedUrls = imageFiles?.length
        ? await Promise.all(
            imageFiles.map((file) => uploadFile(STORAGE_PATHS.PRODUCTS, file))
          )
        : [];

      const created = await ProductModel.create({
        ...input,
        slug: input.slug?.trim() || slugify(input.name),
        images: [...(input.images ?? []), ...uploadedUrls],
      });

      triggerStorefrontRevalidate();
      return { success: true, data: created };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create product',
      };
    }
  },

  async updateProduct(
    id: string,
    input: UpdateProductInput,
    imageFiles?: File[]
  ): Promise<ActionResult> {
    try {
      const uploadedUrls = imageFiles?.length
        ? await Promise.all(
            imageFiles.map((file) => uploadFile(STORAGE_PATHS.PRODUCTS, file))
          )
        : [];

      const nextImages =
        uploadedUrls.length > 0
          ? [...(input.images ?? []), ...uploadedUrls]
          : input.images;

      await ProductModel.update(id, {
        ...input,
        ...(input.name && !input.slug ? { slug: slugify(input.name) } : {}),
        ...(nextImages ? { images: nextImages } : {}),
      });

      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update product',
      };
    }
  },

  async deleteProduct(id: string): Promise<ActionResult> {
    try {
      await ProductModel.remove(id);
      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete product',
      };
    }
  },
};
