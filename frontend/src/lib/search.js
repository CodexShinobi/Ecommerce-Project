// Every word must appear somewhere in the product's name, category or text.
export const searchProducts = (products, query) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const rank = ({ name }) =>
    words.every((word) => name.toLowerCase().includes(word)) ? 0 : 1;

  return products
    .filter((product) => {
      const text =
        `${product.name} ${product.category} ${product.subCategory} ${product.description}`.toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => rank(a) - rank(b));
};
