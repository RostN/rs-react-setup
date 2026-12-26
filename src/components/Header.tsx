import { NavLink } from 'react-router';
import { useTheme } from '../context/ThemeContext';
import { useAppSelector } from '../store/hooks';
import { selectCartTotalCount, selectCartTotalPrice } from '../store/selectors';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const totalCount = useAppSelector(selectCartTotalCount);
  const totalPrice = useAppSelector(selectCartTotalPrice);

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand-group">
          <h1 className="app-title">Mini-shop</h1>
          <nav aria-label="Main navigation" className="main-nav">
            <NavLink to="/" end className="nav-link">
              Catalog
            </NavLink>
            <NavLink to="/cart" className="nav-link">
              Cart ({totalCount})
            </NavLink>
          </nav>
        </div>

        <div className="header-controls">
          <aside aria-label="Cart summary" className="cart-summary">
            <span>Items: {totalCount}</span>
            <span>Total: ${totalPrice.toFixed(2)}</span>
          </aside>

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            {theme === 'light' ? 'Dark theme' : 'Light theme'}
          </button>
        </div>
      </div>
    </header>
  );
}
