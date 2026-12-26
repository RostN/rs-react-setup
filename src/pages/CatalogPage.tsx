import { ProductCard } from '../components/ProductCard';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchProducts } from '../store/productsSlice';
import { selectProducts, selectProductsError, selectProductsStatus } from '../store/selectors';

export function CatalogPage() {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProducts);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);

  return (
    <section aria-labelledby="catalog-heading">
      <h2 id="catalog-heading" className="page-heading">
        Products
      </h2>

      {status === 'loading' && <output className="status-message">Loading products...</output>}

      {status === 'failed' && (
        <div role="alert" className="error-box">
          <p>Error loading products: {error}</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void dispatch(fetchProducts())}
          >
            Retry
          </button>
        </div>
      )}

      {status === 'succeeded' && (
        <ul className="products-grid">
          {products.map((product) => (
            <li key={product.id} className="products-grid-item">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
