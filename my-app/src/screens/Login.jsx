import { auth } from '../firebase.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { useCallback, useState } from 'react';
import Field from '../components/Field.jsx';
import useErrorStreak from '../hooks/useErrorStreak.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LOGIN_CONTRAST_LIMIT = 3; // consecutive failed attempts before high contrast turns on

export default function Login({ onContinue, onAuthStart, onGuest, onFriction, onHighContrast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [errors, setErrors] = useState({});
  const [showAllRoles, setShowAllRoles] = useState(false);

  // Error sensor: two failed attempts in a row => help + fewer options
  const onTrip = useCallback(
    () => onFriction?.('Repeated input errors', 'Login', 'Help message shown and options reduced'),
    [onFriction]
  );
  const streak = useErrorStreak(2, onTrip);
  // Accessibility sensor: 3 failed attempts in a row => automatic high contrast
  const onContrastTrip = useCallback(() => onHighContrast?.(), [onHighContrast]);
  const contrastStreak = useErrorStreak(LOGIN_CONTRAST_LIMIT, onContrastTrip);
  const simplified = streak.tripped && !showAllRoles;

  const validate = () => {
    const e = {};

    if (!email.trim()) e.email = 'اكتب بريدك الإلكتروني للمتابعة.';
    else if (!EMAIL_RE.test(email.trim())) e.email = 'البريد غير صحيح، مثال: name@email.com';

    if (!password) e.password = 'اكتب الرمز السري للمتابعة.';
    else if (password.length < 6) e.password = 'الرمز السري يجب ألا يقل عن ٦ خانات.';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const go = async (role) => {
    if (busy) return;
    if (!validate()) {
      streak.recordError();
      contrastStreak.recordError();
      return;
    }

    onAuthStart();
    setBusy(true);
    setAuthError('');

    try {
      const action = signup ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
      await action(auth, email.trim(), password);
      streak.recordSuccess();
      contrastStreak.recordSuccess();
      onContinue(role);
    } catch (error) {
      streak.recordError();
      contrastStreak.recordError();
      setAuthError(
        error.code === 'auth/email-already-in-use'
          ? 'البريد مسجل بالفعل.'
          : error.code === 'auth/weak-password'
          ? 'اختر كلمة مرور أقوى.'
          : 'تعذر الدخول. تحقق من البيانات والاتصال وحاول مجدداً.'
      );
    } finally {
      setBusy(false);
    }
  };

  const label = (verb) => (busy ? 'جاري التحميل...' : signup ? 'إنشاء حساب' : verb);

  return (
    <main className="screen">
      <h1 className="page-title page-title--hero">على وين؟</h1>

      {/* Section 1: signing in with an account */}
      <section className="login-section" aria-labelledby="account-title">
        <h2 id="account-title" className="login-section__title">
          {signup ? 'إنشاء حساب' : 'تسجيل الدخول بحسابك'}
        </h2>

        <form
          id="login-form"
          onSubmit={(e) => {
            e.preventDefault();
            go('user');
          }}
          noValidate
        >
          <Field
            label="الإيميل"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="الإيميل..."
            value={email}
            onChange={setEmail}
            error={errors.email}
          />

          <Field
            label="الرمز السري"
            type="password"
            autoComplete={signup ? 'new-password' : 'current-password'}
            placeholder="الرمز السري..."
            value={password}
            onChange={setPassword}
            error={errors.password}
          />

          <p className="center muted">
            {signup ? 'لديك حساب؟' : 'ليس لديك حساب؟'}{' '}
            <button
              type="button"
              className="link-btn"
              disabled={busy}
              onClick={() => {
                setSignup(!signup);
                setErrors({});
                setAuthError('');
                setPassword('');
              }}
            >
              {signup ? 'تسجيل الدخول' : 'سجّل'}
            </button>
          </p>
        </form>

        {authError && (
          <p role="alert" className="field__error">
            {authError}
          </p>
        )}

        {/* Adaptive help: shown after repeated input errors */}
        {streak.tripped && (
          <div className="adaptive-guidance" role="status">
            واجهت صعوبة؟ تأكد أن البريد بالشكل name@email.com وأن الرمز السري ٦ خانات أو أكثر.
            يمكنك أيضاً التصفح كضيف بدون حساب.
          </div>
        )}

        <div className={`role-buttons${simplified ? ' role-buttons--single' : ''}`}>
          <button
            type="submit"
            form="login-form"
            className={`role-btn role-btn--user${simplified ? ' adaptive-highlight' : ''}`}
            disabled={busy}
          >
            {label('الاستمرار')}
            <br />
            كمستخدم
          </button>

          {!simplified && (
            <button type="button" className="role-btn role-btn--owner" disabled={busy} onClick={() => go('owner')}>
              {label('الاستمرار')}
              <br />
              كصاحب فعالية
            </button>
          )}
        </div>

        {simplified && (
          <button
            type="button"
            className="link-btn"
            aria-expanded="false"
            onClick={() => setShowAllRoles(true)}
          >
            عرض كل الخيارات (صاحب فعالية)
          </button>
        )}
      </section>

      {/* Section 2: browsing as a guest, visually separate from the account */}
      <div className="or-divider" aria-hidden="true">
        <span>أو</span>
      </div>

      <section className="login-section login-section--guest" aria-labelledby="guest-title">
        <h2 id="guest-title" className="login-section__title">بدون حساب</h2>
        <button type="button" className="btn btn--outline btn--block" onClick={onGuest}>
          👀 تصفّح كضيف
        </button>
        <p className="field__help center">
          ادخل وجرّب التطبيق بدون تسجيل، وسجّل لاحقاً متى ما حبيت.
        </p>
      </section>

      <div className="social" aria-label="تواصل معنا">
        <span>@Ala_wein1</span>
        <span>+966 556767671</span>
      </div>

      <p className="copyright">© 2026 جميع الحقوق محفوظة لعلامة "على وين" التجارية</p>
    </main>
  );
}
