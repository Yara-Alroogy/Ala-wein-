import { auth, db } from './firebase.js';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, doc, onSnapshot, setDoc, deleteDoc } from 'firebase/firestore';
import { useCallback, useEffect, useRef, useState } from 'react';

import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import Toast from './components/Toast.jsx';
import useLocalStorage from './hooks/useLocalStorage.js';
import useAdaptiveUX from './hooks/useAdaptiveUX.js';
import { ACTIVITIES } from './data.js';

import Login from './screens/Login.jsx';
import About from './screens/About.jsx';
import OwnerForm from './screens/OwnerForm.jsx';
import Success from './screens/Success.jsx';
import Preferences from './screens/Preferences.jsx';
import Results, { getMatches } from './screens/Results.jsx';
import Detail from './screens/Detail.jsx';
import Favorites from './screens/Favorites.jsx';
import HomeActivities from './screens/HomeActivities.jsx';
import HomeActivityDetail from './screens/HomeActivityDetail.jsx';

// Screens that show the bottom navigation bar
const WITH_NAV = [
  'about',
  'preferences',
  'results',
  'detail',
  'favorites',
  'home-activities',
  'home-activity-detail',
];

// Which bottom-nav button is highlighted for each screen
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
  // Navigation history: the back button always works (Nielsen: user control and freedom)
  const [stack, setStack] = useState([{ name: 'login' }]);
  const loginInProgress = useRef(false);

  // Firebase authentication state (undefined = still loading, null = signed out)
  const [account, setAccount] = useState(undefined);

  // Guest browsing: no account, favorites kept only on this device
  const [guest, setGuest] = useState(false);
  const [guestFavs, setGuestFavs] = useLocalStorage('ala-wein:guest-favorites', []);

  // Favorites stored in Firestore for the signed-in account
  const [favoriteState, setFavoriteState] = useState({ uid: null, ids: [], ready: false });
  const [saving, setSaving] = useState(false);

  const favorites = account
    ? favoriteState.uid === account.uid
      ? favoriteState.ids
      : []
    : guestFavs;

  const [prefs, setPrefs] = useLocalStorage('ala-wein:prefs', {
    budget: 100,
    hours: 3,
    distance: 10,
  });
  const [category, setCategory] = useState(null);
  const [toast, setToast] = useState(null);

  // Adaptive UX: friction log, search-failure sensor and high-contrast state
  const adaptive = useAdaptiveUX();

  // Detect and restore the signed-in account
  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setAccount(user);
      if (user) {
        setGuest(false);
        if (!loginInProgress.current) setStack([{ name: 'preferences' }]);
      }
    });
  }, []);

  // Subscribe to the favorites of the current account
  useEffect(() => {
    if (!account) {
      setFavoriteState({ uid: null, ids: [], ready: false });
      return;
    }

    const uid = account.uid;

    return onSnapshot(
      collection(db, 'users', uid, 'favorites'),
      (snapshot) => {
        setFavoriteState({ uid, ids: snapshot.docs.map((d) => d.id), ready: true });
      },
      () => setToast({ message: 'تعذر تحميل المفضلة. حاول مجدداً.' })
    );
  }, [account]);

  // Reset the interface when the user signs out
  useEffect(() => {
    if (account === null) {
      loginInProgress.current = false;
      setStack([{ name: 'login' }]);
      setToast(null);
      setCategory(null);
    }
  }, [account]);

  const current = stack[stack.length - 1];
  const push = (name, params = {}) => setStack((s) => [...s, { name, ...params }]);
  const reset = (name, params = {}) => setStack([{ name, ...params }]);
  const back = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const closeToast = useCallback(() => setToast(null), []);

  const nameOf = (id) => ACTIVITIES.find((a) => a.id === id)?.name ?? '';

  // Add or remove a favorite (Firestore for accounts, localStorage for guests)
  const toggleFav = async (id) => {
    const removing = favorites.includes(id);

    if (!account) {
      if (!guest) return;
      setGuestFavs(removing ? guestFavs.filter((f) => f !== id) : [...guestFavs, id]);
      setToast(
        removing
          ? {
              message: `تمت إزالة ${nameOf(id)} من المفضلة`,
              actionLabel: 'تراجع',
              onAction: () => setGuestFavs((f) => [...f, id]),
            }
          : { message: `تمت إضافة ${nameOf(id)} إلى مفضلاتك 💗` }
      );
      return;
    }

    if (
      auth.currentUser?.uid !== account.uid ||
      saving ||
      !favoriteState.ready ||
      favoriteState.uid !== account.uid
    ) {
      return;
    }

    setSaving(true);
    const ref = doc(db, 'users', account.uid, 'favorites', id);

    try {
      if (removing) await deleteDoc(ref);
      else await setDoc(ref, { activityId: id });

      setToast({
        message: removing
          ? `تمت إزالة ${nameOf(id)} من المفضلة`
          : `تمت إضافة ${nameOf(id)} إلى مفضلاتك 💗`,
      });
    } catch (error) {
      console.error('Firestore error:', error);
      setToast({ message: 'تعذر حفظ التغيير. حاول مجدداً.' });
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    try {
      if (account) await signOut(auth);
      setGuest(false);
      reset('login');
    } catch (error) {
      setToast({ message: 'تعذر تسجيل الخروج.' });
    }
  };

  const renderScreen = () => {
    switch (current.name) {
      case 'login':
        return (
          <Login
            onAuthStart={() => {
              loginInProgress.current = true;
            }}
            onGuest={() => {
              setGuest(true);
              reset('preferences');
            }}
            onFriction={adaptive.log}
            onHighContrast={() => {
              adaptive.setContrast(true);
              adaptive.log('Accessibility', 'Login', 'High contrast enabled after 3 failed login attempts');
            }}
            onContinue={(role) => (role === 'owner' ? push('owner') : reset('preferences'))}
          />
        );
      case 'about':
        return <About onStart={() => push('preferences')} />;
      case 'owner':
        return <OwnerForm onSubmit={() => push('success')} />;
      case 'success':
        return <Success onBack={() => reset('preferences')} />;
      case 'preferences':
        return (
          <Preferences
            prefs={prefs}
            onChange={setPrefs}
            onFriction={adaptive.log}
            onSearch={() => {
              adaptive.recordSearch(getMatches(prefs, category));
              push('results');
            }}
          />
        );
      case 'results':
        return (
          <Results
            prefs={prefs}
            category={category}
            onCategory={(next) => {
              setCategory(next);
              adaptive.recordSearch(getMatches(prefs, next));
            }}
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
        return <HomeActivities onStart={(id) => push('home-activity-detail', { id })} />;
      case 'home-activity-detail':
        return <HomeActivityDetail id={current.id} onDone={back} />;
      default:
        return null;
    }
  };

  // Wait for Firebase to report the sign-in state
  if (account === undefined) {
    return (
      <div className="phone">
        <p role="status">جاري التحميل...</p>
      </div>
    );
  }

  // Block the app screens for visitors who are neither signed in nor guests
  if (!account && !guest && current.name !== 'login') {
    return (
      <div className="phone">
        <p role="status">جاري تسجيل الخروج...</p>
      </div>
    );
  }

  const showHeader = current.name !== 'login';

  return (
    <div
      className={`phone${current.name === 'preferences' ? ' phone--focus' : ''}${
        adaptive.contrast ? ' high-contrast' : ''
      }`}
    >
      {showHeader && (
        <Header
          canGoBack={stack.length > 1}
          onBack={back}
          favoritesCount={favorites.length}
          onLogout={logout}
          onOpenFavorites={() => current.name !== 'favorites' && push('favorites')}
        />
      )}

      {showHeader && (
        <div className="adaptive-tools">
          {/* Manual accessibility contrast toggle (also switched on automatically) */}
          <button
            className="btn btn--blue-soft"
            aria-pressed={adaptive.contrast}
            onClick={() => adaptive.setContrast((v) => !v)}
          >
            التباين العالي: {adaptive.contrast ? 'مفعّل' : 'غير مفعّل'}
          </button>

          {/* Real-time friction log */}
          <details>
            <summary>سجل صعوبات الاستخدام</summary>

            <button onClick={() => adaptive.setLogs([])}>مسح السجل</button>

            <ul>
              {adaptive.logs.map((entry, i) => (
                <li key={i}>
                  {entry.time} — {entry.type} — {entry.task} — {entry.response}
                </li>
              ))}
            </ul>
          </details>
        </div>
      )}

      {renderScreen()}

      {WITH_NAV.includes(current.name) && (
        <BottomNav activeId={NAV_ACTIVE[current.name]} onNavigate={(id) => reset(id)} />
      )}

      {toast && <Toast {...toast} onClose={closeToast} />}
    </div>
  );
}
