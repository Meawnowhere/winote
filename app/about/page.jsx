"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function AboutPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <main className="about-page" dir={isAr ? "rtl" : "ltr"}>
      <section className="about-hero">
        <div className="about-hero-copy">
          <p className="catalog-eyebrow">
            {isAr ? "هذه وينوت" : "This is Winote"}
          </p>
          <h1 className="font-heading">
            {isAr
              ? "لأن أفكارك تستحق أكثر من ورقة عابرة."
              : "Because your thoughts deserve more than a passing page."}
          </h1>
          <p>
            {isAr
              ? "نصنع في الجزائر دفاتر وفواصل ومخططات ترافق ما نكتبه فعلاً: قائمة قبل يوم طويل، أو جملة لا نريد نسيانها."
              : "We make notebooks, bookmarks and planners in Algeria for what you actually write: a list before a long day, a line you do not want to lose."}
          </p>
        </div>
        <div className="about-hero-image">
          <Image
            src="/images/p1.jpg"
            alt={
              isAr
                ? "مجموعة من قرطاسية وينوت"
                : "A selection of Winote stationery"
            }
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            style={{ objectFit: "cover" }}
          />
        </div>
      </section>

      <section className="about-intro section-pad">
        <p className="about-intro-lead font-heading">
          {isAr
            ? "بدأت وينوت من حب بسيط للورق، ومن رغبة في أن تبدو الأشياء اليومية أقرب إلينا."
            : "Winote began with a love of paper and a wish to make everyday things feel more personal."}
        </p>
        <div className="about-intro-copy">
          <p>
            {isAr
              ? "لا نصمم للرفوف المثالية. نصمم للحقيبة الممتلئة، وللصفحات التي تحمل شخبطة وخطة وحلماً في الوقت نفسه."
              : "We do not design for perfect shelves. We design for full bags and pages that hold a scribble, a plan and a dream at once."}
          </p>
        </div>
      </section>

      <section className="about-objects section-pad">
        <div className="about-objects-heading">
          <p className="catalog-eyebrow">
            {isAr ? "أشياء لها معنى" : "Objects with a purpose"}
          </p>
          <h2 className="font-heading">
            {isAr
              ? "لكل قطعة مكان في يومك."
              : "A place in your day for every piece."}
          </h2>
        </div>
        <div className="about-object-list">
          <article>
            <span className="about-object-number">01</span>
            <div>
              <h3 className="font-heading">
                {isAr ? "الدفتر" : "The notebook"}
              </h3>
              <p>
                {isAr
                  ? "مساحة خاصة للأفكار قبل أن تصبح واضحة، وللتفاصيل التي لا يعرف قيمتها سواك."
                  : "A private place for ideas before they are clear, and details whose value only you understand."}
              </p>
            </div>
          </article>
          <article>
            <span className="about-object-number">02</span>
            <div>
              <h3 className="font-heading">
                {isAr ? "المخطط" : "The planner"}
              </h3>
              <p>
                {isAr
                  ? "ليس لملء كل خانة، بل لرؤية يومك بوضوح وترك مساحة لنفسك."
                  : "Not to fill every box, but to see your day clearly and leave a little room for yourself."}
              </p>
            </div>
          </article>
          <article>
            <span className="about-object-number">03</span>
            <div>
              <h3 className="font-heading">
                {isAr ? "الفاصل" : "The bookmark"}
              </h3>
              <p>
                {isAr
                  ? "علامة صغيرة تقول: توقفت هنا، وهذه الحكاية ما زالت تنتظرني."
                  : "A small marker that says: I stopped here, and this story is still waiting for me."}
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="about-cta">
        <p className="catalog-eyebrow">
          {isAr ? "من صفحتنا إلى صفحتك" : "From our page to yours"}
        </p>
        <h2 className="font-heading">
          {isAr
            ? "اختر القطعة التي سترافق قصتك القادمة."
            : "Choose the piece that will follow your next story."}
        </h2>
        <Link href="/collections">
          {isAr ? "اكتشف المجموعات" : "Discover the collections"}{" "}
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
