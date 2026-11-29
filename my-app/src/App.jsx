
import { auth, db } from './firebase.js';

import {
  onAuthStateChanged,
  signOut
} from 'firebase/auth';

import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc
} from 'firebase/firestore';

import {
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react';

import Header from './components/header.jsx';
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


// Screens containing the bottom navigation bar

const WITH_NAV = [
  'about',
  'preferences',
  'results',
  'detail',
  'favorites',
  'home-activities',
  'home-activity-detail',
];


// Active navigation button for each screen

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

  const [stack, setStack] = useState([
    { name: 'login' }
  ]);

  const loginInProgress = useRef(false);

  // Firebase authentication state

  const [account, setAccount] = useState(undefined);

  // Favorites database state

  const [favoriteState, setFavoriteState] = useState({
    uid: null,
    ids: [],
    ready: false
  });

  const favorites =
    favoriteState.uid === account?.uid
      ? favoriteState.ids
      : [];

  const [saving, setSaving] = useState(false);

  const [prefs, setPrefs] = useLocalStorage(
    'ala-wein:prefs',
    {
      budget: 100,
      hours: 3,
      distance: 10
    }
  );

  const [category, setCategory] = useState(null);
  const [toast, setToast] = useState(null);


// Detect and restore the logged-in account

useEffect(() => {
  return onAuthStateChanged(auth, (user) => {
    setAccount(user);

    if (user && !loginInProgress.current) {
      setStack([{ name: 'preferences' }]);
    }
  });
}, []);


  // Retrieve favorites belonging to the current account

  useEffect(() => {

    if (!account) {
      setFavoriteState({
        uid: null,
        ids: [],
        ready: false
      });

      return;
    }

    const uid = account.uid;

    return onSnapshot(
      collection(db, 'users', uid, 'favorites'),

      (snapshot) => {
        setFavoriteState({
          uid,
          ids: snapshot.docs.map((d) => d.id),
          ready: true
        });
      },

      () => {
        setToast({
          message: 'تعذر تحميل المفضلة. حاول مجدداً.'
        });
      }
    );

  }, [account]);


  // Reset the interface when the user logs out

  useEffect(() => {

    if (account === null) {
      loginInProgress.current = false;

      setStack([{ name: 'login' }]);
      setToast(null);
      setCategory(null);
    }

  }, [account]);


  // Navigation functions

  const current = stack[stack.length - 1];

  const push = (name, params = {}) =>
    setStack((s) => [...s, { name, ...params }]);

  const reset = (name, params = {}) =>
    setStack([{ name, ...params }]);

  const back = () =>
    setStack((s) =>
      s.length > 1 ? s.slice(0, -1) : s
    );

  const closeToast = useCallback(
    () => setToast(null),
    []
  );

  const nameOf = (id) =>
    ACTIVITIES.find((a) => a.id === id)?.name ?? '';


  // Add or remove favorites in Firebase Firestore

  const toggleFav = async (id) => {

    if (
      !account ||
      auth.currentUser?.uid !== account.uid ||
      saving ||
      !favoriteState.ready ||
      favoriteState.uid !== account.uid
    ) {
      return;
    }

    setSaving(true);

    const ref = doc(
      db,
      'users',
      account.uid,
      'favorites',
      id
    );

    const removing = favorites.includes(id);

    try {

      if (removing) {
        await deleteDoc(ref);
      } else {
        await setDoc(ref, {
          activityId: id
        });
      }

      setToast({
        message: removing
          ? `تمت إزالة ${nameOf(id)} من المفضلة`
          : `تمت إضافة ${nameOf(id)} إلى مفضلاتك 💗`
      });

    } catch (error) {

      console.error('Firestore error:', error);

      setToast({
        message: 'تعذر حفظ التغيير. حاول مجدداً.'
      });

    } finally {
      setSaving(false);
    }
  };


  // Firebase logout

  const logout = async () => {

    try {

      await signOut(auth);
      reset('login');

    } catch (error) {

      setToast({
        message: 'تعذر تسجيل الخروج.'
      });

    }
  };


  // Render application screens

  const renderScreen = () => {

    switch (current.name) {

      case 'login':
        return (
          <Login
            onAuthStart={() => {
              loginInProgress.current = true;
            }}
            onContinue={(role) =>
              role === 'owner'
                ? push('owner')
                : reset('preferences')
            }
          />
        );

      case 'about':
        return (
          <About
            onStart={() => push('preferences')}
          />
        );

      case 'owner':
        return (
          <OwnerForm
            onSubmit={() => push('success')}
          />
        );

      case 'success':
        return (
          <Success
            onBack={() => reset('preferences')}
          />
        );

      case 'preferences':
        return (
          <Preferences
            prefs={prefs}
            onChange={setPrefs}
            onSearch={() => push('results')}
          />
        );

      case 'results':
        return (
          <Results
            prefs={prefs}
            category={category}
            onCategory={setCategory}
            favorites={favorites}
            onToggleFav={toggleFav}
            onOpen={(id) => push('detail', { id })}
            onHomeActivities={() =>
              push('home-activities')
            }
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
        return (
          <HomeActivities
            onStart={(id) =>
              push('home-activity-detail', { id })
            }
          />
        );

      case 'home-activity-detail':
        return (
          <HomeActivityDetail
            id={current.id}
            onDone={back}
          />
        );

      default:
        return null;
    }
  };


  // Wait for Firebase authentication

  if (account === undefined) {
    return (
      <div className="phone">
        <p role="status">جاري التحميل...</p>
      </div>
    );
  }


  
// Prevent unauthenticated access

if (!account && current.name !== 'login') {
  return (
    <div className="phone">
      <p role="status">جاري تسجيل الخروج...</p>
    </div>
  );
}

const showHeader = current.name !== 'login';

return (
  <div className="phone">

    {showHeader && (
      <Header
        canGoBack={stack.length > 1}
        onBack={back}
        favoritesCount={favorites.length}
        onLogout={logout}
        onOpenFavorites={() =>
          current.name !== 'favorites' &&
          push('favorites')
        }
      />
    )}

    {renderScreen()}

    {WITH_NAV.includes(current.name) && (
      <BottomNav
        activeId={NAV_ACTIVE[current.name]}
        onNavigate={(id) => reset(id)}
      />
    )}

    {toast && (
      <Toast
        {...toast}
        onClose={closeToast}
      />
    )}

  </div>
);
}
