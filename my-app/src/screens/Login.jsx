
import { auth } from '../firebase.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { useState } from 'react';
import Field from '../components/Field.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login({ onContinue, onAuthStart }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};

    if (!email.trim())
      e.email = 'اكتب بريدك الإلكتروني للمتابعة.';
    else if (!EMAIL_RE.test(email.trim()))
      e.email = 'البريد غير صحيح، مثال: name@email.com';

    if (!password)
      e.password = 'اكتب الرمز السري للمتابعة.';
    else if (password.length < 6)
      e.password = 'الرمز السري يجب ألا يقل عن ٦ خانات.';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const go = async (role) => {
    if (busy || !validate()) return;

    onAuthStart();
    setBusy(true);
    setAuthError('');

    try {
      const action = signup
        ? createUserWithEmailAndPassword
        : signInWithEmailAndPassword;

      await action(auth, email.trim(), password);

      onContinue(role);

    } catch (error) {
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

  return (
    <main className="screen">
      <h1 className="page-title page-title--hero">
        على وين؟
      </h1>

      <h2 className="center">
        {signup ? 'إنشاء حساب' : 'تسجيل الدخول'}
      </h2>

      <form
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
          autoComplete={
            signup ? 'new-password' : 'current-password'
          }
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

      <div className="role-buttons">
        <button
          className="role-btn role-btn--user"
          disabled={busy}
          onClick={() => go('user')}
        >
          {busy
            ? 'جاري التحميل...'
            : signup
            ? 'إنشاء حساب'
            : 'الاستمرار'}
          <br />
          كمستخدم
        </button>

        <button
          className="role-btn role-btn--owner"
          disabled={busy}
          onClick={() => go('owner')}
        >
          {busy
            ? 'جاري التحميل...'
            : signup
            ? 'إنشاء حساب'
            : 'الاستمرار'}
          <br />
          كصاحب فعالية
        </button>
      </div>

      <div className="social" aria-label="تواصل معنا">
        <span>@Ala_wein1</span>
        <span>+966 556767671</span>
      </div>

      <p className="copyright">
        © 2026 جميع الحقوق محفوظة لعلامة "على وين" التجارية
      </p>
    </main>
  );
}
