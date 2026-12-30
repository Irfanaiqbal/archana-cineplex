import { useEffect, useState, Component, ReactNode } from "react";
import dynamic from "next/dynamic";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import {
  RotateCcw,
  Heart,
  Columns2,
  Minus,
  Plus,
  ChevronDown,
  Box,
  Grid2x2,
} from "lucide-react";
import { rooms, Seat, T } from "../data/cinema";
const Software = dynamic(() => import("./Software"), { ssr: false });
const Scene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => <p role="status">Loading 3D…</p>,
});
class Boundary extends Component<
  { fail: () => void; children: ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}
export default function Explorer({
  initial,
  t,
  show,
  reduced,
}: {
  initial: number;
  t: T;
  show: string;
  reduced: boolean;
}) {
  const [i, I] = useState(initial - 1),
    [mode, M] = useState(show ? "map" : "scene"),
    [ok, O] = useState<boolean | null>(null),
    [selected, S] = useState<Seat>(),
    [hover, H] = useState<Seat>(),
    [first, A] = useState<Seat>(),
    [saved, V] = useState<string[]>([]),
    [reset, R] = useState(0),
    [storage, W] = useState(true);
  const r = rooms[i],
    compare = first && selected,
    active = hover || selected;
  function fail() {
    O(false);
  }
  useEffect(() => {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      O(!!gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      fail();
    }
    try {
      const items = JSON.parse(localStorage.archanaSeats || "[]");
      if (Array.isArray(items)) V(items);
    } catch {
      W(false);
    }
  }, []);
  function clear() {
    S(undefined);
    H(undefined);
    A(undefined);
    R((x) => x + 1);
  }
  function choose(s: Seat) {
    if (s === first) return;
    H(undefined);
    S(s);
    M("scene");
  }
  function pref(s: Seat) {
    return r.source + ":" + s.id;
  }
  function save(s: Seat) {
    let k = pref(s),
      next = saved.includes(k) ? saved.filter((x) => x !== k) : [...saved, k];
    V(next);
    try {
      localStorage.archanaSeats = JSON.stringify(next);
    } catch {
      W(false);
    }
  }
  function position(s: Seat) {
    return [
      s.side ? t("Side", "വശം") : t("Centre", "മധ്യം"),
      [t("Front", "മുൻഭാഗം"), t("Middle", "നടുക്ക്"), t("Rear", "പിന്നിൽ")][s.band],
    ].join(" · ");
  }
  const favorites = r.seats.filter((s) => saved.includes(pref(s)));
  const name = t("Screen", "സ്ക്രീൻ");
  return (
    <div className="explorer">
      <h3>{t("Seat explorer", "സീറ്റ് കാഴ്ച")}</h3>
      {show ? (
        <p>
          {t("Demo", "മാതൃക")} · {show}
        </p>
      ) : (
        <div className="choices">
          {rooms.map((a, j) => (
            <button
              key={j}
              aria-pressed={i === j}
              onClick={() => {
                clear();
                I(j);
              }}
            >
              {name} {j + 1}
              {a.provisional ? "*" : ""}
            </button>
          ))}
        </div>
      )}
      <div className="split">
        <p>
          {name} {i + 1}
          {r.provisional ? "*" : ""} · {r.format} · {r.seats.length}{" "}
          {t("mapped seats", "സീറ്റുകൾ")}
        </p>
        <div className="choices">
          <button
            aria-pressed={mode === "map" && !selected}
            onClick={() => {
              if (selected) A(undefined);
              S(undefined);
              M("map");
              H(undefined);
            }}
          >
            <Grid2x2 />
            2D
          </button>
          <button
            aria-pressed={mode === "scene"}
            onClick={() => {
              M("scene");
              H(undefined);
            }}
          >
            <Box />
            3D
          </button>
          <button
            aria-label="Reset camera"
            title="Reset camera"
            onClick={clear}
          >
            <RotateCcw />
          </button>
          {!selected && (
            <label className="finder">
              <select
                value=""
                aria-label={t("Find a seat", "സീറ്റ് തിരയുക")}
                onChange={(e) => {
                  const s = r.seats.find((a) => a.id === e.target.value);
                  if (s) choose(s);
                }}
              >
                <option value="">{t("Find seat", "സീറ്റ്")}</option>
                {r.seats.map((s) => (
                  <option key={s.id} disabled={s === first}>
                    {s.id}
                  </option>
                ))}
              </select>
              <ChevronDown />
            </label>
          )}
        </div>
      </div>
      <div className={"stage " + (compare ? "two" : "")}>
        {mode === "map" ? (
          <TransformWrapper
            key={i + "-" + reset}
            maxScale={6}
            doubleClick={{ disabled: true }}
          >
            {({ zoomIn, zoomOut }) => (
              <>
                <div className="zoom">
                  <button aria-label="Zoom in" onClick={() => zoomIn()}>
                    <Plus />
                  </button>
                  <button aria-label="Zoom out" onClick={() => zoomOut()}>
                    <Minus />
                  </button>
                </div>
                <TransformComponent
                  wrapperStyle={{ width: "100%", height: "100%" }}
                  contentStyle={{ width: "100%", height: "100%" }}
                >
                  <div
                    className="map"
                    style={{
                      gridTemplateColumns: "repeat(" + r.cols + ",1fr)",
                      width: "min(90%, " + r.cols * 34 + "px)",
                      maxWidth: "calc(39svh * " + r.cols / (r.n + 1) + ")",
                    }}
                  >
                    {r.seats.map((s) => (
                      <button
                        key={s.id}
                        aria-label={s.id}
                        disabled={s === first}
                        className={
                          first === s
                            ? "picked"
                            : saved.includes(pref(s))
                              ? "fav"
                              : ""
                        }
                        style={{ gridColumn: s.col, gridRow: s.j + 1 }}
                        onMouseEnter={() => H(s)}
                        onMouseLeave={() => H(undefined)}
                        onFocus={() => H(s)}
                        onBlur={() => H(undefined)}
                        onClick={() => choose(s)}
                      >
                        {s.col === r.seats.find((a) => a.j === s.j)?.col && (
                          <small>{s.id[0]}</small>
                        )}
                        {s.id.slice(2)}
                      </button>
                    ))}
                    <div className="line">{name}</div>
                  </div>
                </TransformComponent>
              </>
            )}
          </TransformWrapper>
        ) : ok === null ? (
          <p>Loading…</p>
        ) : !ok ? (
          <Software
            key={i + "-" + reset}
            r={r}
            selected={selected}
            first={first}
            hover={H}
            choose={choose}
            reduced={reduced}
            fail={fail}
          />
        ) : (
          <Boundary fail={fail}>
            <Scene
              key={i + "-" + reset}
              r={r}
              selected={selected}
              first={first}
              hover={H}
              choose={choose}
              reduced={reduced}
              fail={fail}
            />
          </Boundary>
        )}
        {compare && (
          <>
            <b className="tag">{first.id}</b>
            <b className="tag second">{selected.id}</b>
          </>
        )}
      </div>
      {ok === false && mode === "scene" && (
        <p>
          {t(
            "Software 3D · WebGL unavailable.",
            "സോഫ്റ്റ്‌വെയർ 3D · WebGL ലഭ്യമല്ല.",
          )}
        </p>
      )}
      <div className="split status">
        <div aria-live="polite">
          {first && (
            <b>
              {first.id} · {position(first)} /{" "}
            </b>
          )}
          {active ? (
            <>
              <b>{active.id}</b> · {position(active)}
            </>
          ) : first ? (
            t("Choose a second seat", "രണ്ടാമത്തെ സീറ്റ് തിരഞ്ഞെടുക്കുക")
          ) : mode === "scene" ? (
            t(
              "Drag to orbit · Right-drag to pan · Scroll or pinch to zoom · Pick a seat",
              "വലിച്ച് തിരിക്കുക · രണ്ട് വിരലുകൾ ഉപയോഗിച്ച് നീക്കുക അല്ലെങ്കിൽ സൂം ചെയ്യുക · സീറ്റ് തിരഞ്ഞെടുക്കുക",
            )
          ) : (
            t(
              "Pinch or use + to zoom. Select a seat to preview.",
              "സൂം ചെയ്യാൻ + ഉപയോഗിക്കുക. സീറ്റ് തിരഞ്ഞെടുക്കുക.",
            )
          )}
        </div>
        <div className="choices">
          {selected && (
            <>
              <button
                aria-label="Save seat"
                aria-pressed={saved.includes(pref(selected))}
                onClick={() => save(selected)}
              >
                <Heart />
                {saved.includes(pref(selected))
                  ? t("Saved", "സേവ് ചെയ്തു")
                  : t("Save", "സേവ്")}
              </button>
              <button
                onClick={() => {
                  A(selected);
                  S(undefined);
                  M("map");
                }}
              >
                <Columns2 />
                {t("Compare", "താരതമ്യം")}
              </button>
            </>
          )}
          {(first || selected) && (
            <button
              onClick={() => {
                clear();
                M("map");
              }}
            >
              {t("Exit seat view", "തിരികെ")}
            </button>
          )}
        </div>
      </div>
      {!selected && (
        <>
          <div className="choices picks">
            <span title="Based on centrality, angle and distance">
              {t("Recommended", "നിർദേശങ്ങൾ")}
            </span>
            {r.best
              .filter((s) => s !== first)
              .map((s) => (
                <button key={s.id} onClick={() => choose(s)}>
                  {s.id}
                </button>
              ))}
          </div>
          {!!favorites.length && (
            <div className="choices picks">
              <Heart />
              {favorites
                .filter((s) => s !== first)
                .map((s) => (
                  <button key={s.id} onClick={() => choose(s)}>
                    {s.id}
                  </button>
                ))}
            </div>
          )}
        </>
      )}
      <p>
        {t(
          "Estimated seat-view preview. Room dimensions and elevations are approximate.",
          "ഏകദേശ കാഴ്ച. അളവുകളും ഉയരവും സ്ഥിരീകരിച്ചിട്ടില്ല.",
        )}{" "}
        {r.provisional &&
          t("* Provisional screen number.", "* താൽക്കാലിക നമ്പർ.")}{" "}
        {!storage && t("Storage unavailable.", "സേവ് ചെയ്യാനായില്ല.")}
      </p>
    </div>
  );
}
