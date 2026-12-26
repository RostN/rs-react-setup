import { decrementQuantity, incrementQuantity, removeFromCart } from '../store/cartSlice';
import { useAppDispatch } from '../store/hooks';
import type { CartProductDetail } from '../types/shop';

interface CartItemRowProps {
  item: CartProductDetail;
}

export function CartItemRow({ item }: CartItemRowProps) {
  const dispatch = useAppDispatch();

  return (
    <li className="cart-item">
      <img src={item.image} alt={item.title} className="cart-item-image" />
      <div className="cart-item-info">
        <h3 className="cart-item-title">{item.title}</h3>
        <p className="cart-item-price">${item.price.toFixed(2)} each</p>
      </div>

      <div className="cart-item-controls">
        <button
          type="button"
          className="qty-btn"
          onClick={() => dispatch(decrementQuantity(item.id))}
          aria-label={`Decrease quantity of ${item.title}`}
        >
          -
        </button>
        <span className="qty-value">{item.quantity}</span>
        <button
          type="button"
          className="qty-btn"
          onClick={() => dispatch(incrementQuantity(item.id))}
          aria-label={`Increase quantity of ${item.title}`}
        >
          +
        </button>
      </div>

      <p className="cart-item-subtotal">${item.subtotal.toFixed(2)}</p>

      <button
        type="button"
        className="btn-danger"
        onClick={() => dispatch(removeFromCart(item.id))}
        aria-label={`Remove ${item.title} from cart`}
      >
        Remove
      </button>
    </li>
  );
}
