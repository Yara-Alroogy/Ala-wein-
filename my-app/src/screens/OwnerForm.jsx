import { useState } from 'react';
import Field from '../components/Field.jsx';

export default function OwnerForm({ onSubmit }) {
  const [form, setForm] = useState({ name: '', company: '', desc: '', mapsUrl: '', price: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'اكتب اسم الفعالية.';
    if (!form.company.trim()) e.company = 'اكتب اسم الشركة المسؤولة.';
    if (form.desc.trim().length < 20) e.desc = 'الوصف قصير، اكتب ٢٠ حرفاً على الأقل.';
    if (!/^https?:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(form.mapsUrl.trim()))
      e.mapsUrl = 'الصق رابط الموقع من Google Maps.';
    if (form.price === '' || Number(form.price) < 0 || Number.isNaN(Number(form.price)))
      e.price = 'اكتب السعر بالأرقام (اكتب 0 إذا كانت مجانية).';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSending(true);
    setTimeout(onSubmit, 900);
  };

  return (
    <main className="screen">
      <h2 className="page-title" style={{ fontSize: 22 }}>الرجاء كتابة بيانات الفعالية كاملة</h2>
      <p className="hint-red">كل الحقول مطلوبة ويتم مراجعتها قبل نشر الفعالية</p>

      <form onSubmit={submit} noValidate>
        <Field label="اسم الفعالية" placeholder="اسم الفعالية..." value={form.name} onChange={set('name')} error={errors.name} />
        <Field label="الشركة المسؤولة عن الفعالية" placeholder="الشركة المسؤولة عن الفعالية..." value={form.company} onChange={set('company')} error={errors.company} />
        <Field label="وصف الفعالية" multiline placeholder="وصف الفعالية..." value={form.desc} onChange={set('desc')} error={errors.desc} />
        <Field
          label="موقع الفعالية"
          type="url"
          dir="ltr"
          placeholder="https://maps.google.com/..."
          help="الرجاء وضع الموقع من Google Maps"
          value={form.mapsUrl}
          onChange={set('mapsUrl')}
          error={errors.mapsUrl}
        />
        <Field
          label="سعر الفعالية (بالريال السعودي)"
          type="number"
          inputMode="numeric"
          min="0"
          placeholder="سعر الفعالية (بالريال السعودي)..."
          value={form.price}
          onChange={set('price')}
          error={errors.price}
        />

        <button className="btn btn--green btn--block" type="submit" disabled={sending}>
          {sending ? <span className="spinner" aria-label="جاري الإرسال" /> : 'إضافة الفعالية'}
        </button>
      </form>

      <p className="muted center" style={{ marginTop: 14 }}>
        *سيتم التواصل مع البريد الإلكتروني المسجّل عند مراجعة الطلب
      </p>
    </main>
  );
}