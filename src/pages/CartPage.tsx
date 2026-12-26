import { Link } from 'react-router';
import { CartItemRow } from '../components/CartItemRow';
import { useAppSelector } from '../store/hooks';
import {
  selectCartDetailedItems,
  selectCartItems,
  selectCartTotalCount,
  selectCartTotalPrice,
  selectProductsStatus,
} from '../store/selectors';

export function CartPage() {
  const rawCartItems = useAppSelector(selectCartItems);
  const detailedItems = useAppSelector(selectCartDetailedItems);
  const totalCount = useAppSelector(selectCartTotalCount);
  const totalPrice = useAppSelector(selectCartTotalPrice);
  const productsStatus = useAppSelector(selectProductsStatus);

  return (
    <section aria-labelledby="cart-heading">
      <h2 id="cart-heading" className="page-heading">
        Shopping Cart
      </h2>

      {rawCartItems.length === 0 ? (
        <div className="empty-cart">
          <p>Your cart is empty.</p>
          <Link to="/" className="btn-primary">
            Browse catalog
          </Link>
        </div>
      ) : productsStatus === 'loading' && detailedItems.length === 0 ? (
        <output className="status-message">Loading cart details...</output>
      ) : (
        <>
          <ul className="cart-list">
            {detailedItems.map((item) => (
              <CartItemRow key={item.id} item={item} />
            ))}
          </ul>

          <div className="cart-footer">
            <p className="cart-totals">
              Total items: <strong>{totalCount}</strong> · Total price:{' '}
              <strong>${totalPrice.toFixed(2)}</strong>
            </p>
          </div>
        </>
      )}
    </section>
  );
}
