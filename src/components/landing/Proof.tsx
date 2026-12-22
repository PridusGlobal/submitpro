import s from "./landing.module.css";
import { CountUp, Reveal } from "./motion";

// Customer logos and quotes go here once real agencies agree to be named.
// Keep these empty until then: the section hides itself and nothing made-up is ever shown.
export const CUSTOMER_LOGOS: { name: string; src: string }[] = [];
export const TESTIMONIALS: { quote: string; name: string; role: string }[] = [];

export default function Proof() {
  return (
    <div className={s.proof}>
      <Reveal className={s.founder}>
        <div className={s.founderMark} aria-hidden="true">NM</div>
        <blockquote>
          &ldquo;I&apos;ve spent 15 years recruiting for US clients. The submittal was always the part I dreaded: important,
          repetitive and never quite consistent. I built SubmitPro to do that part properly, and to flag gaps instead of
          hiding them.&rdquo;
        </blockquote>
        <p className={s.founderName}>
          <strong>Nithin Maganahalli</strong>, founder. Recruiting across the US, UK, India and Dubai.
        </p>
      </Reveal>

      <div className={s.stats}>
        <Reveal className={s.stat} delay={0.05}>
          <b>
            <CountUp to={15} suffix="+" />
          </b>
          <span>years of US staffing behind the format</span>
        </Reveal>
        <Reveal className={s.stat} delay={0.12}>
          <b>
            ~<CountUp to={30} suffix="s" />
          </b>
          <span>from resume and JD to a finished submittal</span>
        </Reveal>
        <Reveal className={s.stat} delay={0.19}>
          <b>
            <CountUp to={10} />
          </b>
          <span>free submittals to try it, no card</span>
        </Reveal>
      </div>

      {CUSTOMER_LOGOS.length > 0 && (
        <div className={s.logos} aria-label="Agencies using SubmitPro">
          {CUSTOMER_LOGOS.map((l) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={l.name} src={l.src} alt={l.name} height={28} />
          ))}
        </div>
      )}
      {TESTIMONIALS.length > 0 && (
        <div className={s.quotes}>
          {TESTIMONIALS.map((t) => (
            <figure key={t.name}>
              <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption>
                <strong>{t.name}</strong>, {t.role}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
