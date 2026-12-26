import { addToCart } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { Product } from '../types/shop';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();
  const quantityInCart = useAppSelector(
    (state) => state.cart.items.find((item) => item.productId === product.id)?.quantity ?? 0,
  );

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.title} className="product-image" loading="lazy" />
      </div>
      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <h2 className="product-title">{product.title}</h2>
        <p className="product-price">${product.price.toFixed(2)}</p>
        <div className="product-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => dispatch(addToCart(product.id))}
          >
            Add to cart
          </button>
          {quantityInCart > 0 && <span className="in-cart-badge">In cart: {quantityInCart}</span>}
        </div>
      </div>
    </article>
  );
}
