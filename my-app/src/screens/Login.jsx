import { useState } from 'react';
import Field from '../components/Field.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login({ onContinue, onGoogle, onGuest }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'اكتب بريدك الإلكتروني للمتابعة.';
    else if (!EMAIL_RE.test(email)) e.email = 'البريد غير صحيح، مثال: name@email.com';
    if (!password) e.password = 'اكتب الرمز السري للمتابعة.';
    else if (password.length < 6) e.password = 'الرمز السري يجب ألا يقل عن ٦ خانات.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const go = (role) => {
    if (validate()) onContinue(role);
  };

  return (
    <main className="screen">
      <h1 className="page-title page-title--hero">على وين؟</h1>

      {/* القسم الأول: الدخول بحساب */}
      <section className="login-section" aria-labelledby="account-title">
        <h2 id="account-title" className="login-section__title">تسجيل الدخول بحسابك</h2>

        <button className="google-btn" onClick={onGoogle}>
          <span aria-hidden="true">🇬</span>
          تسجيل الدخول عن طريق Google
        </button>

        <p className="divider-text">أو بالبريد الإلكتروني</p>

        <form onSubmit={(e) => e.preventDefault()} noValidate>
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
            autoComplete="current-password"
            placeholder="الرمز السري..."
            value={password}
            onChange={setPassword}
            error={errors.password}
          />
          <p className="center muted">
            ليس لديك حساب؟{' '}
            <button type="button" className="link-btn" onClick={() => validate() && onContinue('user')}>
              سجّل
            </button>
          </p>
        </form>

        <div className="role-buttons">
          <button className="role-btn role-btn--user" onClick={() => go('user')}>
            الاستمرار<br />كمستخدم
          </button>
          <button className="role-btn role-btn--owner" onClick={() => go('owner')}>
            الاستمرار<br />كصاحب فعالية
          </button>
        </div>
      </section>

      {/* القسم الثاني: التصفح كضيف — منفصل بصرياً عن الحساب */}
      <div className="or-divider" aria-hidden="true"><span>أو</span></div>

      <section className="login-section login-section--guest" aria-labelledby="guest-title">
        <h2 id="guest-title" className="login-section__title">بدون حساب</h2>
        <button className="btn btn--outline btn--block" onClick={onGuest}>
          👀 تصفّح كضيف
        </button>
        <p className="field__help center">ادخل وجرّب التطبيق بدون تسجيل، وسجّل لاحقاً متى ما حبيت.</p>
      </section>

      <div className="social" aria-label="تواصل معنا">
        <span>@Ala_wein1</span>
        <span>+966 556767671</span>
      </div>
      <p className="copyright">© 2026 جميع الحقوق محفوظة لعلامة "على وين" التجارية</p>
    </main>
  );
}
