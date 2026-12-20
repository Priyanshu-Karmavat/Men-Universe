
export const adaptProduct = (product) => ({
  ...product,
  id: product._id,
  image: product.images?.[0] || "",
  inStock: product.stock > 0,
  colors: product.colors || [],
  sizes: product.sizes || [],
});

export const adaptProducts = (products = []) =>
  products.map(adaptProduct);
