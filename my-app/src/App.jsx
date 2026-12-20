import { useCallback, useState } from 'react';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import Toast from './components/Toast.jsx';
import useLocalStorage from './hooks/useLocalStorage.js';
import { ACTIVITIES } from './data.js';

import Login from './screens/Login.jsx';
import About from './screens/About.jsx';
import OwnerForm from './screens/OwnerForm.jsx';
import Success from './screens/Success.jsx';
import Preferences from './screens/Preferences.jsx';
import Results from './screens/Results.jsx';
import Detail from './screens/Detail.jsx';
import Favorites from './screens/Favorites.jsx';
import HomeActivities from './screens/HomeActivities.jsx';
import HomeActivityDetail from './screens/HomeActivityDetail.jsx';

// الشاشات التي تظهر فيها لوحة التنقل السفلية
const WITH_NAV = [
  'about',
  'preferences',
  'results',
  'detail',
  'favorites',
  'home-activities',
  'home-activity-detail',
];

// أي زر في الشريط السفلي يُضاء لكل شاشة
const NAV_ACTIVE = {
  preferences: 'preferences',
  results: 'preferences',
  detail: 'preferences',
  favorites: 'preferences',
  about: 'about',
  'home-activities': 'home-activities',
  'home-activity-detail': 'home-activities',
};

export default function App() {
  // سجل التنقل: يسمح بالرجوع دائماً (Nielsen: التحكم والحرية للمستخدم)
  const [stack, setStack] = useState([{ name: 'login' }]);
  const [favorites, setFavorites] = useLocalStorage('ala-wein:favorites', []);
  const [prefs, setPrefs] = useLocalStorage('ala-wein:prefs', { budget: 100, hours: 3, distance: 10 });
  const [category, setCategory] = useState(null);
  const [toast, setToast] = useState(null);

  const current = stack[stack.length - 1];
  const push = (name, params = {}) => setStack((s) => [...s, { name, ...params }]);
  const reset = (name, params = {}) => setStack([{ name, ...params }]);
  const back = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const closeToast = useCallback(() => setToast(null), []);

  const nameOf = (id) => ACTIVITIES.find((a) => a.id === id)?.name ?? '';

  const toggleFav = (id) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter((f) => f !== id));
      setToast({
        message: `تمت إزالة ${nameOf(id)} من المفضلة`,
        actionLabel: 'تراجع',
        onAction: () => setFavorites((f) => [...f, id]),
      });
    } else {
      setFavorites([...favorites, id]);
      setToast({ message: `تمت إضافة ${nameOf(id)} إلى مفضلاتك 💗` });
    }
  };

  const renderScreen = () => {
    switch (current.name) {
      case 'login':
        // بعد تسجيل الدخول → واجهة التفضيلات مباشرة
        return (
          <Login
            onGoogle={() => reset('preferences')}
            onGuest={() => reset('preferences')}
            onContinue={(role) => (role === 'owner' ? push('owner') : reset('preferences'))}
          />
        );
      case 'about':
        return <About onStart={() => push('preferences')} />;
      case 'owner':
        return <OwnerForm onSubmit={() => push('success')} />;
      case 'success':
        return <Success onBack={() => reset('login')} />;
      case 'preferences':
        return <Preferences prefs={prefs} onChange={setPrefs} onSearch={() => push('results')} />;
      case 'results':
        return (
          <Results
            prefs={prefs}
            category={category}
            onCategory={setCategory}
            favorites={favorites}
            onToggleFav={toggleFav}
            onOpen={(id) => push('detail', { id })}
            onHomeActivities={() => push('home-activities')}
            onEditPrefs={() => push('preferences')}
          />
        );
      case 'detail':
        return (
          <Detail
            id={current.id}
            isFav={favorites.includes(current.id)}
            onToggleFav={toggleFav}
            onDiscoverOthers={() => reset('results')}
          />
        );
      case 'favorites':
        return (
          <Favorites
            favorites={favorites}
            onOpen={(id) => push('detail', { id })}
            onRemove={toggleFav}
            onAdd={() => reset('results')}
          />
        );
      case 'home-activities':
        // زر "ابدأ!" → شاشة ما يحتاجه النشاط المختار
        return <HomeActivities onStart={(id) => push('home-activity-detail', { id })} />;
      case 'home-activity-detail':
        return <HomeActivityDetail id={current.id} onDone={back} />;
      default:
        return null;
    }
  };

  const showHeader = current.name !== 'login';

  return (
    <div className={`phone ${current.name === 'preferences' ? 'phone--focus' : ''}`}>
      {showHeader && (
        <Header
          canGoBack={stack.length > 1}
          onBack={back}
          favoritesCount={favorites.length}
          onOpenFavorites={() => current.name !== 'favorites' && push('favorites')}
        />
      )}

      {renderScreen()}

      {WITH_NAV.includes(current.name) && (
        <BottomNav activeId={NAV_ACTIVE[current.name]} onNavigate={(id) => reset(id)} />
      )}
      {toast && <Toast {...toast} onClose={closeToast} />}
    </div>
  );
}
