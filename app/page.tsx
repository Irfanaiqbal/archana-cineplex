"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Ticket,
  MapPin,
  Box,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Globe,
  Search,
  Popcorn,
  ParkingSquare,
  Utensils,
  Phone,
  Accessibility,
  Expand,
  Clapperboard,
  ChevronDown,
  Navigation,
} from "lucide-react";
import { photos, captions, rooms, venue, T } from "../data/cinema";
import { films, Film } from "../data/films";
import Explorer from "./Explorer";
function Logo() {
  return (
    <a href="#home" className="logo" aria-label="Archana Cineplex">
      <svg viewBox="0 0 52 46" width="48" fill="currentColor">
        <path d="M0 44 21 2h7L7 44zm12 0L30 8l18 36h-8L30 23 20 44zm13 0 5-11 5 11z" />
      </svg>
      <span>
        ARCHANA<small>CINEPLEX</small>
      </span>
    </a>
  );
}
function Modal({
  children,
  close,
  label,
}: {
  children: React.ReactNode;
  close: () => void;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <article>
        <button className="round close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </article>
    </dialog>
  );
}
function useBooking() {
  const [link, setLink] = useState(venue.booking + "20261230");
  useEffect(() => {
    setLink(book());
  }, []);
  return link;
}
function book() {
  return (
    venue.booking +
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
      .format(new Date())
      .replaceAll("-", "")
  );
}
function Booking({ t }: { t: T }) {
  return (
    <a
      className="btn gold"
      href={useBooking()}
      onClick={(e) => (e.currentTarget.href = book())}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Ticket />
      {t("Book on BookMyShow", "BookMyShow വഴി ബുക്ക് ചെയ്യുക")}
    </a>
  );
}
function Arrows({ move, t }: { move: (x: number) => void; t: T }) {
  return (
    <div className="row">
      <button
        className="round"
        aria-label={t("Previous image", "മുൻ ചിത്രം")}
        onClick={() => move(-1)}
      >
        <ChevronLeft />
      </button>
      <button
        className="round"
        aria-label={t("Next image", "അടുത്ത ചിത്രം")}
        onClick={() => move(1)}
      >
        <ChevronRight />
      </button>
    </div>
  );
}
function date(d: string, l: number) {
  return new Date(d + "T12:00:00+05:30").toLocaleDateString(
    l ? "ml-IN" : "en-GB",
    { day: "numeric", month: "short", timeZone: "Asia/Kolkata" },
  );
}
export default function Home() {
  const link = useBooking();
  const [l, L] = useState(0),
    [slide, S] = useState(0),
    [light, G] = useState(-1),
    [menu, M] = useState(false),
    [scroll, H] = useState(false),
    [access, A] = useState(false),
    [reduce, R] = useState(false),
    [large, Z] = useState(false);
  const [soon, U] = useState(false),
    [query, Q] = useState(""),
    [day, D] = useState(""),
    [lang, B] = useState(""),
    [format, F] = useState(""),
    [film, P] = useState<Film>(),
    [screen, E] = useState(0),
    [show, J] = useState("");
  const t: T = (en, ml) => (l ? ml : en);
  useEffect(() => {
    const update = () => H(window.scrollY > 50);
    update();
    window.addEventListener("scroll", update);
    R(matchMedia("(prefers-reduced-motion: reduce)").matches);
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    document.documentElement.lang = l ? "ml" : "en";
    document.documentElement.className =
      (reduce ? "still " : "") + (large ? "large" : "");
  }, [reduce, large, l]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") M(false);
      if (light >= 0 && ["ArrowLeft", "ArrowRight"].includes(e.key))
        G((light + (e.key === "ArrowLeft" ? 4 : 1)) % 5);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [light]);
  const links = [
    ["movies", t("Movies", "സിനിമകൾ")],
    ["screens", t("Our Screens", "സ്ക്രീനുകൾ")],
    ["gallery", t("Gallery", "ഗാലറി")],
    ["visit", t("Visit Us", "സന്ദർശിക്കുക")],
  ];
  const list = films.filter((f) => !!f.soon === soon),
    days = [...new Set(list.flatMap((f) => f.shows.map((s) => s.date)))].sort();
  const results = list.filter(
    (f) =>
      (!lang || f.lang === lang) &&
      (!format || f.format === format) &&
      (!day || f.shows.some((s) => s.date === day)) &&
      f.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function clear() {
    Q("");
    D("");
    B("");
    F("");
  }
  function open(n: number, desc = "") {
    J(desc);
    E(n);
  }
  const swipe = useRef(0);
  const swipeProps = (move: (x: number) => void) => ({
    onTouchStart: (e: React.TouchEvent) => {
      swipe.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const dx = swipe.current - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 60) move(Math.sign(dx));
    },
  });
  const move = (x: number) => S((slide + x + 5) % 5),
    galleryMove = (x: number) => G((light + x + 5) % 5);
  const demo = <span className="demo">{t("Demo schedule", "മാതൃകാ ഷോകൾ")}</span>;
  const language = (
    <button
      className="language"
      onClick={() => {
        L(1 - l);
        M(false);
      }}
    >
      <Globe />
      {t("മലയാളം", "English")}
    </button>
  );
  return (
    <>
      <header className={scroll || menu ? "solid" : ""}>
        <Logo />
        <nav className={menu ? "visible" : ""}>
          {links.map(([id, title]) => (
            <a key={id} href={"#" + id} onClick={() => M(false)}>
              {title}
            </a>
          ))}
          {language}
          <button
            aria-label="Accessibility"
            onClick={() => {
              M(false);
              A(true);
            }}
          >
            <Accessibility />
          </button>
        </nav>
        <div className="actions">
          {language}
          <a
            className="btn gold"
            href={link}
            onClick={(e) => (e.currentTarget.href = book())}
            target="_blank"
            rel="noopener noreferrer"
            title="BookMyShow"
          >
            <Ticket />
            {t("Book Tickets", "ടിക്കറ്റ് ബുക്കിങ്")}
          </a>
          <button
            className="menu"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => M(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main onClick={() => M(false)}>
        <section id="home" {...swipeProps(move)}>
          <img
            key={slide}
            className="back"
            src={photos[slide]}
            alt={captions[slide][l]}
            fetchPriority="high"
          />
          <div className="shade" />
          <div className="hero">
            <a href="#visit" className="place">
              <MapPin />
              {t("Payyanur, Kerala", "പയ്യന്നൂർ, കേരളം")}
            </a>
            <h1>{t("Archana Cineplex", "അർച്ചന സിനിപ്ലക്സ്")}</h1>
            <div className="features">
              <span>4K Dolby Atmos</span>
              <i /> <span>RGB Laser</span>
              <i />
              <span>{t("4 Screens", "4 സ്ക്രീനുകൾ")}</span>
            </div>
            <div className="heroBtns">
              <a href="#movies" className="btn gold">
                <Clapperboard />
                {t("Now Showing", "ഇപ്പോൾ പ്രദർശനം")}
              </a>
              <button className="btn outline" onClick={() => open(1)}>
                <Box />
                {t("3D Seat Explorer", "3D സീറ്റ് കാഴ്ച")}
              </button>
            </div>
          </div>
          <div className="base">
            <div className="row">
              <Arrows move={move} t={t} />
              <div className="counter">
                0{slide + 1}
                <span>
                  <b style={{ width: (slide + 1) * 20 + "%" }} />
                </span>
                05
              </div>
            </div>
            <a href="#movies" className="down">
              {t("Scroll to explore", "താഴേക്ക്")}
              <ChevronDown />
            </a>
            <div className="thumbs">
              {photos.map((src, i) => (
                <button
                  key={src}
                  aria-label={captions[i][l]}
                  aria-pressed={slide === i}
                  onClick={() => S(i)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          </div>
        </section>
        <section id="movies" className="wrap">
          <div className="split">
            <div className="tabs">
              {[
                t("Now Showing", "ഇപ്പോൾ പ്രദർശനം"),
                t("Coming Soon", "ഉടൻ വരുന്നു"),
              ].map((x, i) => (
                <button
                  key={i}
                  aria-pressed={+soon === i}
                  onClick={() => {
                    U(!!i);
                    clear();
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
            {demo}
          </div>
          <div className="filters">
            <label>
              <Search />
              <input
                type="search"
                placeholder={t("Search movies", "സിനിമ തിരയുക")}
                aria-label="Search movies"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
            </label>
            {[days, [...new Set(list.map((f) => f.lang))], ["2D", "3D"]].map(
              (arr, i) => {
                let name = [
                  t("All dates", "തീയതി"),
                  t("Language", "ഭാഷ"),
                  t("Format", "ഫോർമാറ്റ്"),
                ][i];
                return (
                  <label key={i}>
                    <select
                      aria-label={name}
                      value={[day, lang, format][i]}
                      onChange={(e) => [D, B, F][i](e.target.value)}
                    >
                      <option value="">{name}</option>
                      {arr.map((x) => (
                        <option value={x} key={x}>
                          {i ? x : date(x, l)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown />
                  </label>
                );
              },
            )}
          </div>
          <div className="posters">
            {results.map((f) => (
              <button className="film" key={f.title} onClick={() => P(f)}>
                <div>
                  <img src={f.poster} loading="lazy" alt="" />
                </div>
                <h3>{f.title}</h3>
                {f.lang} · {f.genre[l]} · {f.format}
                <br />
                {f.duration} · {f.rating}
                <strong>
                  {[...new Set(f.shows.map((s) => date(s.date, l)))].join(
                    "  /  ",
                  )}
                </strong>
              </button>
            ))}
          </div>
          {!results.length && (
            <p>
              {t("No matching films.", "സിനിമകളില്ല.")}{" "}
              <button className="accent" onClick={clear}>
                {t("Clear filters", "ഫിൽട്ടറുകൾ ഒഴിവാക്കുക")}
              </button>
            </p>
          )}
          <p>
            {t(
              "Sample films and times only. Check BookMyShow for current listings, prices and availability.",
              "മാതൃകാ സിനിമകളും സമയങ്ങളും മാത്രം. നിലവിലെ ഷോകളും നിരക്കുകളും BookMyShow ൽ പരിശോധിക്കുക.",
            )}
          </p>
        </section>
        <section id="screens" className="wrap screens">
          <div>
            <h2>{t("Our screens", "സ്ക്രീനുകൾ")}</h2>
            <p>
              {t(
                "Pick an auditorium to explore in 3D. Try a seat or compare the view from two rows.",
                "3D കാഴ്ചയ്ക്കായി സ്ക്രീൻ തിരഞ്ഞെടുക്കുക. രണ്ട് സീറ്റുകളിൽ നിന്നുള്ള കാഴ്ചകൾ താരതമ്യം ചെയ്യാം.",
              )}
            </p>
            {rooms.map((r) => (
              <button key={r.number} onClick={() => open(r.number)}>
                <b>
                  {t("Screen", "സ്ക്രീൻ")} {r.number}
                  {r.provisional ? "*" : ""}
                </b>
                <span>{r.format}</span>
                <Box />
              </button>
            ))}
            <p>
              {t(
                "* Screen numbers 2 and 3 are provisional. Seat views are estimates.",
                "* 2, 3 നമ്പറുകൾ താൽക്കാലികമാണ്. കാഴ്ചകൾ ഏകദേശമാണ്.",
              )}
            </p>
          </div>
          <img src={photos[2]} loading="lazy" alt={captions[2][l]} />
        </section>
        <section className="wrap tech">
          {[
            [
              "4K Dolby Atmos",
              "Fine detail on screen and sound that moves overhead in Screen 1.",
              "സ്ക്രീൻ ഒന്നിൽ സൂക്ഷ്മ ദൃശ്യങ്ങളും മുകളിൽ നിന്നുള്ള ശബ്ദവും.",
            ],
            [
              "2K RGB Laser",
              "Red, green and blue lasers bring colour to Screens 2 and 3.",
              "ചുവപ്പ്, പച്ച, നീല ലേസറുകൾ സ്ക്രീൻ 2, 3 എന്നിവയിൽ.",
            ],
            [
              "Dolby 7.1",
              "Surround sound with 2K projection in Screen 4.",
              "സ്ക്രീൻ നാലിൽ 2K പ്രൊജക്ഷനും സറൗണ്ട് ശബ്ദവും.",
            ],
            [
              "3D",
              "Selected screenings only. Look for the 3D label when booking.",
              "തിരഞ്ഞെടുത്ത ഷോകൾക്ക് മാത്രം. ബുക്കിങ്ങിൽ 3D ലേബൽ നോക്കുക.",
            ],
          ].map(([title, en, ml]) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{t(en, ml)}</p>
            </div>
          ))}
        </section>
        <section className="wrap" id="gallery">
          <h2>{t("Inside Archana", "അർച്ചനയിൽ")}</h2>
          <div className="gallery">
            {[3, 1, 0, 2, 4].map((i) => (
              <motion.button
                key={i}
                onClick={() => G(i)}
                whileInView={{ opacity: 1 }}
                initial={{ opacity: 0.75 }}
                viewport={{ once: true }}
              >
                <img loading="lazy" src={photos[i]} alt={captions[i][l]} />
                <Expand />
              </motion.button>
            ))}
          </div>
        </section>
        <section className="wrap visit" id="visit">
          <img src={photos[4]} alt={captions[4][l]} loading="lazy" />
          <div>
            <h2>{t("Plan your visit", "സന്ദർശനം")}</h2>
            <div className="fac">
              <span>
                <Popcorn />
                {t("Snacks & drinks", "ലഘുഭക്ഷണം")}
              </span>
              <span>
                <Utensils />
                {t("Food court", "ഫുഡ് കോർട്ട്")}
              </span>
              <span>
                <ParkingSquare />
                {t("Parking", "പാർക്കിംഗ്")}
              </span>
            </div>
            <p>
              {venue.address[l]}
              <br />
              {t("Near Mukunda Hospital", "മുകുന്ദ ആശുപത്രിക്ക് സമീപം")}
            </p>
            <a
              className="language"
              href={"tel:" + venue.phone.replaceAll(" ", "")}
            >
              <Phone />
              {venue.phone}
            </a>
            <a
              className="btn gold"
              target="_blank"
              rel="noopener noreferrer"
              href={venue.directions}
            >
              <Navigation />
              {t("Get directions", "വഴി കാണുക")}
            </a>
          </div>
        </section>
      </main>
      <footer>
        <Logo />
        <button onClick={() => A(true)}>
          <Accessibility />
          {t("Accessibility", "പ്രവേശനക്ഷമത")}
        </button>
        <Booking t={t} />
      </footer>
      {access && (
        <Modal label="Accessibility" close={() => A(false)}>
          <div className="settings">
            <h3>{t("Accessibility", "പ്രവേശനക്ഷമത")}</h3>
            <label>
              <input
                type="checkbox"
                checked={reduce}
                onChange={() => R(!reduce)}
              />
              {t("Reduce motion", "ചലനം കുറയ്ക്കുക")}
            </label>
            <label>
              <input
                type="checkbox"
                checked={large}
                onChange={() => Z(!large)}
              />
              {t("Large text", "വലിയ അക്ഷരങ്ങൾ")}
            </label>
          </div>
        </Modal>
      )}
      {light >= 0 && (
        <Modal label="Gallery" close={() => G(-1)}>
          <div className="light" {...swipeProps(galleryMove)}>
            <img key={light} src={photos[light]} alt={captions[light][l]} />
            <div className="split">
              {captions[light][l]}
              <Arrows t={t} move={galleryMove} />
            </div>
          </div>
        </Modal>
      )}
      {film && !screen && (
        <Modal label={film.title} close={() => P(undefined)}>
          <div className="details">
            <img src={film.poster} alt="" />
            <div>
              {demo}
              <h2>{film.title}</h2>
              {film.lang} · {film.genre[l]} · {film.duration} · {film.rating} ·{" "}
              {film.format}
              <p>{film.story[l]}</p>
              {t("Cast", "അഭിനേതാക്കൾ")} · {film.cast}
              <h3>{t("Preview seats", "സീറ്റ് കാഴ്ച")} · IST</h3>
              {film.shows
                .filter((s) => !day || s.date === day)
                .map((s) => {
                  const r = rooms[s.screen - 1],
                    desc = [
                      film.title,
                      date(s.date, l),
                      s.time + " IST",
                      film.lang,
                      film.format,
                    ].join(" · ");
                  return (
                    <button
                      className="show"
                      key={desc + s.screen}
                      onClick={() => open(s.screen, desc)}
                    >
                      <b>
                        {date(s.date, l)} · {s.time} IST
                      </b>
                      <span>
                        {t("Screen", "സ്ക്രീൻ")} {s.screen}
                        {r.provisional ? "*" : ""} · {r.format}
                        {r.provisional
                          ? t(" · Audio pending", " · ശബ്ദം സ്ഥിരീകരിച്ചിട്ടില്ല")
                          : ""}{" "}
                        · {film.lang} {film.format}
                        {s.price ? " · ₹" + s.price : ""}
                      </span>
                      <Box />
                    </button>
                  );
                })}
              <p>
                {t(
                  "Demo only. * Screen assignment provisional, audio unconfirmed. Book real shows externally.",
                  "മാതൃക മാത്രം. * സ്ക്രീനും ശബ്ദവും സ്ഥിരീകരിച്ചിട്ടില്ല. യഥാർഥ ഷോകൾക്ക് BookMyShow സന്ദർശിക്കുക.",
                )}
              </p>
              <Booking t={t} />
            </div>
          </div>
        </Modal>
      )}
      {!!screen && (
        <Modal label="Seat explorer" close={() => E(0)}>
          <Explorer initial={screen} t={t} show={show} reduced={reduce} />
        </Modal>
      )}
    </>
  );
}
