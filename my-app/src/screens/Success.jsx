export default function Success({ onBack }) {
  return (
    <main className="screen">
      <section className="success" role="status">
        <h2 className="page-title" style={{ marginBottom: 0 }}>تم إرسال الطلب بنجاح!</h2>
        <p>وهو الآن قيد المراجعة.</p>
        <p style={{ fontWeight: 700 }}>التحديثات على الطلب ستصلك عبر البريد الإلكتروني</p>
        <div className="success__icon" aria-hidden="true">📩</div>
        <button className="btn btn--green" style={{ minWidth: 200 }} onClick={onBack}>
          رجوع
        </button>
      </section>
    </main>
  );
}