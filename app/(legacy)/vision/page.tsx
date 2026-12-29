"use client";
import {headersForAI} from "../../../lib/client"
import { useEffect, useState, useRef } from "react";
import {
  PanelsTopLeft,
  Map,
  ChartNoAxesColumn,
  Sparkles,
  Download,
  Plus,
  Mountain,
  BriefcaseBusiness,
  Plane,
  Activity,
  House,
  Heart,
  ArrowUpRight,
  ArrowRight,
  X,
  Check,
  Send,
  ChevronDown,
} from "lucide-react";
import { areas, months, phases, pictures, roadmap, sample, Goal } from "./data";
const tabs = ["Vision board", "Roadmap", "Progress", "Future Self"];
const icons = [PanelsTopLeft, Map, ChartNoAxesColumn, Sparkles];
const symbols = [Mountain, BriefcaseBusiness, Plane, Activity, House, Heart];
const blank: Goal = {
  title: "",
  why: "",
  area: 0,
  photo: pictures[0],
  actions: [],
  done: [],
};
const percent = (g: Goal) => Math.round((g.done.length / 12) * 100) + "%";
async function ai(kind: string, input: string) {
  const r = await fetch("/api/ai", {
    method: "POST",
    headers: await headersForAI(),
    body: JSON.stringify({ kind, input }),
  });
  const d = await r.json();
  if (!r.ok) throw Error(d.error);
  return d.result;
}
async function renderPhoto(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
async function download(goals: Goal[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 180 + Math.ceil(goals.length / 2) * 510;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#faf9f4";
  c.fillRect(0, 0, 1440, canvas.height);
  c.fillStyle = "#163f35";
  c.font = "60px Georgia";
  c.fillText("My vision board   /   2027", 40, 105);
  for (const [i, g] of goals.entries()) {
    const img = await renderPhoto(g.photo),
      x = 40 + (i % 2) * 690,
      y = 150 + Math.floor(i / 2) * 510,
      s = Math.max(670 / img.width, 490 / img.height);
    c.save();
    c.beginPath();
    c.roundRect(x, y, 670, 490, 24);
    c.clip();
    c.drawImage(
      img,
      x + (670 - img.width * s) / 2,
      y + (490 - img.height * s) / 2,
      img.width * s,
      img.height * s,
    );
    const grad = c.createLinearGradient(0, y + 190, 0, y + 490);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(1, "#000d");
    c.fillStyle = grad;
    c.fillRect(x, y, 670, 490);
    c.fillStyle = "white";
    c.font = "19px sans-serif";
    c.fillText(
      areas[g.area].toUpperCase() + "   /   " + percent(g),
      x + 32,
      y + 385,
    );
    c.font = "43px Georgia";
    c.fillText(g.title, x + 32, y + 445, 610);
    c.restore();
  }
  const link = document.createElement("a");
  link.download = "Future-OS-2027.png";
  link.href = canvas.toDataURL();
  if (link.href === "data:,") throw Error("Board too large to export.");
  link.click();
}
export default function Page() {
  const [personal, personalize] = useState(false);
  const [goals, set] = useState(sample),
    [ready, init] = useState(false),
    [live, enable] = useState(false),
    [demo, mode] = useState(true);
  const [tab, select] = useState(0),
    [index, focusGoal] = useState(0),
    [panel, open] = useState(""),
    [draft, edit] = useState(blank),
    [busy, load] = useState(""),
    [error, warn] = useState(""),
    [storage, issue] = useState("");
  const [question, ask] = useState(""),
    [messages, chat] = useState<string[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try {
      const mine = localStorage.getItem("workspace") === "personal";
      restore(mine);
    } catch {
      issue("Could not restore your board.");
    }
    init(true);
    fetch("/api/ai")
      .then((r) => r.json())
      .then((d) => enable(d.enabled))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(
          personal ? "personal27" : "future27",
          JSON.stringify(goals),
        );
        localStorage.setItem("workspace", personal ? "personal" : "demo");
        issue("");
      } catch {
        issue("Storage unavailable or full. Changes are only in this tab.");
      }
  }, [ready, goals, personal]);
  useEffect(() => {
    warn("");
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  const goal = goals[index],
    total = goals.reduce((a, g) => a + g.done.length, 0);
  function restore(mine: boolean) {
    const saved = localStorage.getItem(mine ? "personal27" : "future27");
    const list: Goal[] = saved ? JSON.parse(saved) : mine ? [] : sample;
    set(list);
    personalize(mine);
    focusGoal(0);
    go(0);
    if (mine && !list.length) {
      edit(blank);
      open("New goal");
    }
  }
  function go(n: number) {
    ask("");
    chat([]);
    select(n);
    open("");
    warn("");
  }
  function change(g: Goal) {
    set(goals.map((item, i) => (i === index ? g : item)));
  }
  async function run(label: string, fn: () => Promise<void>) {
    load(label);
    warn("");
    try {
      await fn();
    } catch (e) {
      warn(e instanceof Error ? e.message : "Please try again.");
    } finally {
      load("");
    }
  }
  function save() {
    run("Building your roadmap…", async () => {
      const title = draft.title.trim();
      if (!title) throw Error("Enter a goal.");
      const actions = draft.actions.length
        ? draft.actions
        : demo
          ? roadmap(title)
          : await ai("plan", title + " — " + draft.why);
      const result = { ...draft, title, actions };
      if (panel === "New goal") {
        focusGoal(goals.length);
        set([...goals, result]);
      } else change(result);
      go(1);
    });
  }
  function send() {
    if (!question.trim()) return;
    run("Reflecting…", async () => {
      const next = goal.actions.find((_, i) => !goal.done.includes(i));
      const answer = demo
        ? next
          ? (/stuck|hard|overwhelm|fear/i.test(question)
              ? "Make it smaller. Spend just five minutes on this today: "
              : /why|motivat/i.test(question)
                ? "Remember your reason: " + goal.why + " Start with this: "
                : "Looking back, the turning point was making time for “" +
                  goal.title +
                  "”. Schedule 25 minutes this week for one step: ") + next
          : "You finished all twelve steps. Write down what you learned and celebrate with someone who helped."
        : await ai(
            "chat",
            JSON.stringify({
              goal: goal.title,
              why: goal.why,
              progress: percent(goal),
              next,
              history: messages.slice(-4).map((x) => x.slice(0, 700)),
              question,
            }),
          );
      chat([...messages, question, answer]);
      ask("");
    });
  }
  const feedback = (
    <div aria-live="polite">
      {busy && <p className="animate-pulse">{busy}</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
  return (
    <>
      <header inert={!!busy}>
        <div className="wrap flex items-center justify-between">
          <button className="brand" onClick={() => go(0)}>
            <svg width="34" height="34" viewBox="-20 -20 40 40" aria-hidden>
              {Array.from({ length: 24 }, (_, i) => (
                <path
                  key={i}
                  transform={"rotate(" + i * 15 + ")"}
                  d="M0 -7V-19"
                  stroke="currentColor"
                  strokeWidth="2.3"
                />
              ))}
            </svg>
            Future OS
          </button>
          <nav>
            {tabs.map((t, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={t}
                  aria-current={tab === i ? "page" : undefined}
                  onClick={() => go(i)}
                >
                  <Icon />
                  {t}
                </button>
              );
            })}
          </nav>
          <button className="mode" onClick={() => open("Workspace")}>
            <i />
            {demo ? "Demo mode" : "AI mode"}
            <ChevronDown />
          </button>
        </div>
      </header>
      {!panel && <div className="wrap">{feedback}</div>}
      <main className="wrap" inert={!!busy}>
        <div className="heading flex justify-between items-end flex-wrap gap-4">
          <div>
            <div className="eyebrow">
              {personal ? "PERSONAL" : "FUTURE OS"} &nbsp;/&nbsp; 2027
            </div>
            <h1>{tab ? tabs[tab] : "My vision board"}</h1>
          </div>
          <div className="flex gap-3">
            {!tab && (
              <button
                className="btn"
                disabled={!goals.length || !!busy}
                onClick={() => run("Exporting…", () => download(goals))}
              >
                <Download />
                Export
              </button>
            )}
            <button
              className="btn dark"
              onClick={() => {
                edit(blank);
                open("New goal");
              }}
            >
              <Plus />
              Add goal
            </button>
          </div>
        </div>
        {storage && <p role="alert">{storage}</p>}
        {!goals.length ? (
          <section>
            Start with one thing you want to achieve by December 2027. Choose
            Add goal to begin.
          </section>
        ) : !tab ? (
          <div className="board">
            {goals.map((g, i) => {
              const Icon = symbols[g.area];
              return (
                <button
                  className="tile"
                  key={i}
                  onClick={() => {
                    focusGoal(i);
                    go(1);
                  }}
                >
                  <img src={g.photo} alt="" />
                  <span className="flex justify-between items-center">
                    <span className="tag">
                      <Icon />
                      {areas[g.area]}
                    </span>
                    <ArrowUpRight />
                  </span>
                  <span>
                    <strong>{g.title}</strong>
                    <span className="meter">
                      <span>
                        <b style={{ width: percent(g) }} />
                      </span>
                      {percent(g)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : tab === 2 ? (
          <section>
            <h2>{Math.round((total / (12 * goals.length)) * 100)}% complete</h2>
            <p>
              {total} of {goals.length * 12} monthly actions completed across{" "}
              {goals.length} goals
            </p>
            {goals.map((g, i) => (
              <button
                key={i}
                className="row"
                onClick={() => {
                  focusGoal(i);
                  go(1);
                }}
              >
                {g.title}
                <span className="meter">
                  <span>
                    <b style={{ width: percent(g) }} />
                  </span>
                  {percent(g)}
                </span>
                <ArrowUpRight />
              </button>
            ))}
          </section>
        ) : (
          <>
            <div className="flex gap-2 flex-wrap mb-5">
              {goals.map((g, i) => (
                <button
                  className={"btn " + (index === i ? "dark" : "")}
                  key={i}
                  onClick={() => {
                    focusGoal(i);
                    ask("");
                    chat([]);
                  }}
                >
                  {g.title}
                </button>
              ))}
            </div>
            {tab === 1 ? (
              <>
                <section className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <small>DECEMBER 2027 · {percent(goal)} COMPLETE</small>
                    <h2>{goal.title}</h2>
                    {goal.why}
                  </div>
                  <button
                    className="btn"
                    onClick={() => {
                      edit(goal);
                      open("Edit goal");
                    }}
                  >
                    Edit goal
                  </button>
                </section>
                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  {phases.map((phase, q) => (
                    <section key={q}>
                      <small>
                        Q{q + 1} · {months[q * 3]} – {months[q * 3 + 2]}
                      </small>
                      <h2>{phase}</h2>
                      {goal.actions.map(
                        (a, i) =>
                          Math.floor(i / 3) === q && (
                            <label className="row" key={i}>
                              <input
                                type="checkbox"
                                checked={goal.done.includes(i)}
                                onChange={(e) =>
                                  change({
                                    ...goal,
                                    done: e.target.checked
                                      ? [...goal.done, i]
                                      : goal.done.filter((x) => x !== i),
                                  })
                                }
                              />
                              <b>{months[i]}</b>
                              {a}
                            </label>
                          ),
                      )}
                    </section>
                  ))}
                </div>
              </>
            ) : (
              <section className="chat">
                <small>
                  DECEMBER 2027 · {demo ? "SCRIPTED DEMO" : "OPENAI"}
                </small>
                <h2>What’s on your mind?</h2>
                <div aria-live="polite">
                  {messages.map((m, i) => (
                    <p key={i}>
                      <b>{i % 2 ? "Future Self" : "You"}</b> · {m}
                    </p>
                  ))}
                </div>
                <div className="flex gap-2 flex-wrap">
                  {["Where do I start?", "I feel stuck", "Remind me why"].map(
                    (x) => (
                      <button key={x} className="btn" onClick={() => ask(x)}>
                        {x}
                      </button>
                    ),
                  )}
                </div>
                <form
                  className="flex gap-3 mt-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    send();
                  }}
                >
                  <input
                    aria-label="Message"
                    placeholder="Ask your future self…"
                    value={question}
                    maxLength={600}
                    onChange={(e) => ask(e.target.value)}
                  />
                  <button
                    disabled={!!busy}
                    className="btn dark"
                    aria-label="Send"
                  >
                    <Send />
                  </button>
                </form>
              </section>
            )}
          </>
        )}
        {!tab && goal && (
          <aside>
            <Sparkles />
            <div>
              <small>FROM YOUR FUTURE SELF</small>
              <h2>
                “The life you imagined is built in the small things you do
                today.”
              </h2>
            </div>
            <button className="btn" onClick={() => go(3)}>
              Talk to Future Self <ArrowRight />
            </button>
          </aside>
        )}
      </main>
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) open("");
        }}
      >
        <div className="flex justify-between">
          <h2>{panel}</h2>
          <button disabled={!!busy} aria-label="Close" onClick={() => open("")}>
            <X />
          </button>
        </div>
        {panel === "Workspace" ? (
          <>
            <button
              className="btn"
              onClick={() => {
                try {
                  restore(!personal);
                } catch {
                  warn("Unable to load workspace.");
                }
              }}
            >
              {personal ? "Open sample board" : "Open personal board"}
              <ArrowRight />
            </button>
            <p>
              Demo mode uses local photos, planning templates and scripted
              replies. All saved goals stay in this browser.
            </p>
            <p>
              {live
                ? "AI mode sends your goal details and chat to OpenAI. Generation may incur charges."
                : "Set OPENAI_API_KEY on the server to enable AI mode."}
            </p>
            <button
              disabled={!live}
              className="btn dark"
              onClick={() => {
                mode(!demo);
                chat([]);
                open("");
              }}
            >
              Switch to {demo ? "AI" : "demo"} mode
            </button>
          </>
        ) : panel === "Delete goal" ? (
          <button
            className="btn dark"
            onClick={() => {
              set(goals.filter((_, i) => i !== index));
              focusGoal(0);
              go(0);
            }}
          >
            Confirm deletion of {goal?.title}
          </button>
        ) : (
          <fieldset disabled={!!busy}>
            <label>
              By December 2027, I want to
              <input
                maxLength={52}
                placeholder="Write my first book"
                value={draft.title}
                onChange={(e) => edit({ ...draft, title: e.target.value })}
              />
            </label>
            <label>
              Why it matters
              <input
                maxLength={240}
                value={draft.why}
                placeholder="Share my story with others"
                onChange={(e) => edit({ ...draft, why: e.target.value })}
              />
            </label>
            <label>
              Life area
              <select
                value={draft.area}
                onChange={(e) =>
                  edit({
                    ...draft,
                    area: +e.target.value,
                    photo: pictures[+e.target.value],
                  })
                }
              >
                {areas.map((a, i) => (
                  <option key={a} value={i}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex gap-2 my-4">
              {[...new Set([...pictures, draft.photo])].map((p, i) => (
                <button
                  key={i}
                  aria-label={"Photo " + (i + 1)}
                  aria-pressed={draft.photo === p}
                  onClick={() => edit({ ...draft, photo: p })}
                >
                  <img
                    alt=""
                    className="rounded-lg object-cover w-full h-16"
                    src={p}
                  />
                </button>
              ))}
            </div>
            {!demo && (
              <button
                className="btn"
                disabled={!draft.title.trim()}
                onClick={() =>
                  run("Generating image…", async () => {
                    const img = await renderPhoto(
                      "data:image/png;base64," +
                        (await ai("image", draft.title + " " + draft.why)),
                    );
                    const c = document.createElement("canvas");
                    c.width = c.height = 900;
                    c.getContext("2d")!.drawImage(img, 0, 0, 900, 900);
                    edit({ ...draft, photo: c.toDataURL("image/jpeg", 0.82) });
                  })
                }
              >
                <Sparkles />
                Generate image
              </button>
            )}
            {draft.actions.length > 0 ? (
              <details>
                <summary>Edit monthly actions</summary>
                {draft.actions.map((a, i) => (
                  <label key={i}>
                    {months[i]}
                    <input
                      value={a}
                      onChange={(e) =>
                        edit({
                          ...draft,
                          actions: draft.actions.map((x, j) =>
                            i === j ? e.target.value : x,
                          ),
                        })
                      }
                    />
                  </label>
                ))}
              </details>
            ) : (
              <p>
                {demo
                  ? "Start with an editable 12-month template."
                  : "OpenAI will plan backwards from your goal."}
              </p>
            )}
            <div className="flex justify-between mt-5">
              <button
                className="btn dark"
                disabled={draft.actions.some((x) => !x.trim())}
                onClick={save}
              >
                <Check />
                {draft.actions.length ? "Save changes" : "Create goal"}
              </button>
              {draft.actions.length > 0 && (
                <button onClick={() => open("Delete goal")}>Delete</button>
              )}
            </div>
          </fieldset>
        )}
        {panel && feedback}
      </dialog>
    </>
  );
}
