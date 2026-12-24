export default function About({ onStart }) {
  return (
    <main className="screen">
      <h2 className="page-title">مين نحنا؟</h2>

      <section className="about-box" aria-label="تعريف بالتطبيق">
        <p>
          <strong>"على وين؟"</strong> منصة تجمع لك أفضل الأماكن والأنشطة الترفيهية في مكان واحد،
          عشان تختار طلعتك بسهولة! تدخل ميزانيتك وموقعك ووقتك ونوع النشاط اللي تحبه، ونقترح لك
          خيارات تناسبك مع الأسعار والمسافات والتقييمات، بدون ما تدور وتقارن بين عشر تطبيقات.
        </p>
        <p>
          <strong>على وين؟</strong> — طلعتك صارت أسهل 🚀
        </p>
      </section>

      <button className="btn btn--blue btn--block" onClick={onStart}>
        ابدأ الآن
      </button>

      <div className="social">
        <span>@Ala_wein1</span>
        <span>+966 556767671</span>
      </div>
      <p className="copyright">© 2026 جميع الحقوق محفوظة لعلامة "على وين" التجارية</p>
    </main>
  );
}