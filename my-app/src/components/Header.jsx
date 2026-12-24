
export default function Header({
  canGoBack,
  onBack,
  favoritesCount,
  onOpenFavorites,
  onLogout
}) {
  return (
    <header className="app-header">

      <div className="app-header__actions">
        {canGoBack && (
          <button
            className="icon-btn"
            onClick={onBack}
            aria-label="رجوع للشاشة السابقة"
          >
            ➜
          </button>
        )}

        <h1 className="app-header__title">
          على وين؟
        </h1>
      </div>

      <button
        className="logout-btn"
        onClick={onLogout}
      >
        تسجيل الخروج
      </button>

      <button
        className="icon-btn icon-btn--heart"
        onClick={onOpenFavorites}
        aria-label={`مفضلاتك، عددها ${favoritesCount}`}
      >
        ♥

        {favoritesCount > 0 && (
          <span className="badge">
            {favoritesCount}
          </span>
        )}
      </button>

    </header>
  );
}
