// "الرئيسية" ترجع لواجهة التفضيلات
const ITEMS = [
  { id: 'preferences', icon: '🏠', label: 'الرئيسية' },
  { id: 'home-activities', icon: '✨', label: 'أنشطة البيت' },
  { id: 'about', icon: '👤', label: 'من نحن' },
];

export default function BottomNav({ activeId, onNavigate }) {
  return (
    <nav className="bottom-nav" aria-label="التنقل الرئيسي">
      {ITEMS.map((item) => (
        <button
          key={item.id}
          className="bottom-nav__btn"
          onClick={() => onNavigate(item.id)}
          aria-current={activeId === item.id ? 'page' : undefined}
        >
          <span aria-hidden="true" style={{ fontSize: 26, marginTop: 0 }}>{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}