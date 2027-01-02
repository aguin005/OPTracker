import { useEffect, useMemo, useRef, useState } from "react";
import Books from "./components/Books";
import Cloth from "./components/Cloth";
import Confirm from "./components/Confirm";
import Count from "./components/Count";
import Episodes from "./components/Episodes";
import Flag from "./components/Flag";
import Hero from "./components/Hero";
import Linger from "./components/Linger";
import SetPlace from "./components/SetPlace";
import Tabs from "./components/Tabs";
import Toast from "./components/Toast";
import Triumph from "./components/Triumph";
import { ARCS, FLAG_STEPS, TOTAL_EPISODES, TOTAL_OMNIBUS, arcEpisodes, arcOf, bountyFor, count, flagStepFor, lastEpisode, nextStop, plural, rankFor } from "./data";
import { prefersReducedMotion, useAddress } from "./hooks";
import { byNumber, canUseStorage, downloadBackup, emptyData, readBackupFile, useSavedData } from "./storage";

// How long a message stays, longer when there's something to answer.
const TOAST_MS = { plain: 4000, action: 8000 };

const VIEWS = [
  { id: "", icon: "home", name: "Home" },
  { id: "episodes", icon: "episodes", name: "Episodes" },
  { id: "books", icon: "books", name: "Books" },
  { id: "flag", icon: "flag", name: "Flag" },
];

// Only episodes that belong to the arc count, whatever a backup says. An arc
// that hasn't changed keeps its list, so that nothing is drawn again for it.
const counted = new WeakMap();
const NONE = [];
function episodesIn(arc, watched) {
  if (!counted.has(watched)) counted.set(watched, watched.filter((n) => n >= arc.start && n <= lastEpisode(arc)));
  return counted.get(watched);
}
const episodesSeen = (watchedByArc) => Object.fromEntries(ARCS.map((arc) => [arc.id, episodesIn(arc, watchedByArc[arc.id] ?? NONE)]));

// `data` is everything saved in this browser (see storage.js), and every
// change goes through `setData`, which writes it back to localStorage.
export default function App() {
  const [data, setData, kept] = useSavedData();
  const [address, goTo] = useAddress();
  const [folded, setFolded] = useState(false); // every arc closed, by hand
  const [jump, setJump] = useState(() => {
    if (address === "episodes") return { toPlace: true };
    return ARCS.some(({ id }) => id === address) ? { arcId: address } : null;
  });
  const [placing, setPlacing] = useState(null); // { start, preview } while the dialog is open
  const [asking, setAsking] = useState(null); // a question for the Confirm dialog
  const [triumph, setTriumph] = useState(null);
  const [call, setCall] = useState(null); // the message on the Den Den Mushi
  const [recalls, setRecalls] = useState(0); // how often Home was tapped on Home
  const [canSave] = useState(canUseStorage);
  const backupInput = useRef(null);
  const byHand = useRef(false); // the last change was a tap, not an import or another tab
  const previous = useRef(null);
  const calls = useRef(0);
  const undoAll = useRef(null); // what to say about a cleared arc, once its flag is down
  const saved = useRef(data); // the data on screen, for undoing the next change
  useEffect(() => {
    saved.current = data;
  }, [data]);

  const seen = useMemo(() => episodesSeen(data.watchedByArc), [data.watchedByArc]);
  const owned = data.ownedOmnibus.filter((n) => n <= TOTAL_OMNIBUS);
  const all = ARCS.flatMap((arc) => seen[arc.id]);
  const overall = (all.length / TOTAL_EPISODES + owned.length / TOTAL_OMNIBUS) / 2;
  const next = nextStop(seen);
  const rank = rankFor(overall);
  const bounty = bountyFor(overall);

  const linkedArc = ARCS.find(({ id }) => id === address);
  const openArc = linkedArc?.id ?? (folded ? null : next.arc.id);
  const view = VIEWS.some(({ id }) => id === address) ? address : linkedArc ? "episodes" : "";

  // A finished arc, a full shelf or the whole voyage sets off a celebration.
  const tally = ARCS.map((arc) => seen[arc.id].length).join();
  const shelved = owned.length;
  useEffect(() => {
    const before = previous.current;
    const now = { counts: tally.split(",").map(Number), shelved, overall };
    previous.current = now;
    const earned = byHand.current;
    byHand.current = false;
    if (!before || !earned) return;
    // A pull can run through more than one arc, and the last one's flag goes up.
    const cleared = ARCS.findLast((arc, i) => before.counts[i] < arc.episodes && now.counts[i] >= arc.episodes);
    if (overall >= 1 && before.overall < 1) setTriumph({ kind: "voyage" });
    else if (cleared) setTriumph({ kind: "arc", arcId: cleared.id });
    else if (shelved >= TOTAL_OMNIBUS && before.shelved < TOTAL_OMNIBUS) setTriumph({ kind: "shelf" });
    else return;
    setCall(null);
  }, [tally, shelved, overall]);

  useEffect(() => {
    if (!call) return undefined;
    const timer = setTimeout(() => setCall(null), call.action ? TOAST_MS.action : TOAST_MS.plain);
    return () => clearTimeout(timer);
  }, [call]);

  function tell(text, action, onAnswer) {
    calls.current += 1;
    setCall({ id: calls.current, text, action, onAnswer });
  }

  // For anything bigger than a tap: says what happened, and offers the way back.
  function tellWithUndo(text, before = saved.current) {
    tell(text, "Undo", () => {
      setData(before);
      setCall(null);
    });
  }

  // `change` gets each of these arcs with a set of its watched episodes to
  // edit. Only something you did by hand in one go can set off a celebration.
  function editEpisodes(arcs, change, { celebrate = true } = {}) {
    byHand.current = celebrate;
    undoAll.current = null;
    setData((prev) => {
      const watchedByArc = { ...prev.watchedByArc };
      for (const arc of arcs) {
        const episodes = new Set(watchedByArc[arc.id]);
        change(episodes, arc);
        watchedByArc[arc.id] = [...episodes].sort(byNumber);
      }
      return { ...prev, watchedByArc };
    });
  }

  const markUpTo = (last) =>
    editEpisodes(ARCS.filter((arc) => arc.start <= last), (episodes, arc) => arcEpisodes(arc).forEach((n) => n <= last && episodes.add(n)), { celebrate: false });

  // Your next episode, or as many as you've pulled out of the button.
  function markNext(numbers) {
    const before = saved.current;
    const [first, last] = [numbers[0], numbers.at(-1)];
    editEpisodes(ARCS.filter((arc) => arc.start <= last && lastEpisode(arc) >= first), (episodes, arc) => {
      numbers.forEach((n) => n >= arc.start && n <= lastEpisode(arc) && episodes.add(n));
    });
    const offerUndo = () => tellWithUndo(first === last ? `Episode ${first} watched.` : `Episodes ${first} to ${last} watched.`, before);
    offerUndo();
    // If that clears an arc its flag goes up first, and there's an Undo after it.
    undoAll.current = offerUndo;
  }

  // One episode, or the few in a row that a quick drag passed over. Over the first
  // screen the message has less room.
  function setEpisodes(numbers, value, { brief = false } = {}) {
    editEpisodes([arcOf(numbers[0])], (episodes) => numbers.forEach((n) => (value ? episodes.add(n) : episodes.delete(n))));
    const n = Math.min(...numbers);
    // Jumped ahead? Offer to fill in everything before it.
    const missed = value ? n - 1 - all.filter((episode) => episode < n).length : 0;
    if (missed > 0 && !all.includes(n - 1)) {
      tell(`Episode ${n} watched.`, brief ? `Mark ${count(missed)} before it` : `Mark the ${plural(missed, "episode")} before it`, () => {
        markUpTo(n);
        tellWithUndo(`Watched up to episode ${n}.`);
      });
    } else setCall(null);
  }

  function setWholeArc(arc, value) {
    const before = saved.current;
    editEpisodes([arc], (episodes) => arcEpisodes(arc).forEach((n) => (value ? episodes.add(n) : episodes.delete(n))));
    // Marking one raises its flag, so the way back is offered after that.
    if (value) undoAll.current = () => tellWithUndo(`${arc.name} marked.`, before);
    else tellWithUndo(`${arc.name} unmarked.`);
  }

  // Your place is the last episode before the first gap. Moving it forward
  // fills in what's missing, and moving it back unmarks everything after it.
  const place = (next.episode ?? TOTAL_EPISODES + 1) - 1;
  const changeForPlace = (last) =>
    last >= place ? last - all.filter((n) => n <= last).length : -all.filter((n) => n > last).length;

  function savePlace(last) {
    if (last >= place) markUpTo(last);
    else editEpisodes(ARCS, (episodes) => episodes.forEach((n) => n > last && episodes.delete(n)), { celebrate: false });
    setPlacing(null);
    tellWithUndo(last ? `Watched up to episode ${last}.` : "Back to the very start.");
  }

  function setOmnibus(numbers, value) {
    byHand.current = true;
    undoAll.current = null;
    setData((prev) => {
      const shelf = new Set(prev.ownedOmnibus);
      numbers.forEach((n) => (value ? shelf.add(n) : shelf.delete(n)));
      return { ...prev, ownedOmnibus: [...shelf].sort(byNumber) };
    });
    // An older message's Undo would take this book back as well.
    setCall(null);
  }

  // `shelf` is the arc whose books to bring into view.
  function openView(id, shelf) {
    if (id === view && !shelf) {
      if (!id) setRecalls(recalls + 1);
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "instant" : "smooth" });
      return;
    }
    setFolded(false);
    goTo(id);
    window.scrollTo(0, 0);
    setJump(id === "episodes" ? { toPlace: true } : shelf ? { shelf } : null);
  }

  // A link to an arc, or the forward button, while the app is already open. The
  // app's own ways of changing the address never set this off.
  useEffect(() => {
    function onLink() {
      const id = window.location.hash.slice(1);
      if (ARCS.some((arc) => arc.id === id)) setJump({ arcId: id });
    }
    window.addEventListener("hashchange", onLink);
    return () => window.removeEventListener("hashchange", onLink);
  }, []);

  function toggleArc(id) {
    setFolded(id === null);
    goTo(id ?? "episodes");
  }

  function jumpToArc(id) {
    toggleArc(id);
    setJump({ arcId: id });
  }

  // The list has moved on to the next arc by now, so take the page along.
  function closeTriumph() {
    if (!triumph) return;
    setTriumph(null);
    undoAll.current?.();
    undoAll.current = null;
    if (triumph.kind === "arc" && address === "episodes" && openArc) setJump({ arcId: openArc });
  }

  function exportBackup() {
    downloadBackup(data).catch((err) => {
      console.error("Couldn't export the backup", err);
      tell("The backup couldn't be saved. Try again.");
    });
  }

  async function handleBackupPicked(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const backup = await readBackupFile(file);
      const episodes = Object.values(episodesSeen(backup.watchedByArc)).flat().length;
      setAsking({
        title: "Replace your progress with this backup?",
        note: `The backup has ${plural(episodes, "episode")} and ${plural(backup.ownedOmnibus.length, "omnibus volume")}. It replaces everything saved here now.`,
        action: "Replace",
        onConfirm: () => {
          setData(backup);
          tellWithUndo("Backup loaded.");
        },
      });
    } catch (err) {
      tell(err.message);
    }
  }

  function startOver() {
    setAsking({
      title: "Erase everything and start over?",
      note: `This clears ${plural(all.length, "episode")} and ${plural(shelved, "omnibus volume")} from this browser. Export a backup first if you might want them back.`,
      action: "Erase everything",
      onConfirm: () => {
        setData(emptyData());
        tellWithUndo("Everything erased.");
      },
    });
  }

  const heads = {
    episodes: { title: "Episodes", stat: <><b><Count value={all.length} /></b> of {count(TOTAL_EPISODES)} watched</>, hint: "Tap an episode to mark it, or hold and drag to mark a run." },
    books: { title: "Books", stat: <><b><Count value={shelved} /></b> of {TOTAL_OMNIBUS} on your shelf</>, hint: "Tap the omnibus books you own. The numbers are the manga volumes inside." },
    flag: { title: "Your flag", stat: <><b>{flagStepFor(overall)}</b> of {FLAG_STEPS.length} steps drawn</>, hint: rank.at < 1 ? `You're ${Math.floor(overall * 100)}% of the way. Every episode and omnibus brings the next step closer.` : "Finished, straw hat and all." },
  };
  const shown = view || "episodes";

  return (
    <div className="app" data-view={view || "home"}>
      {!canSave && (
        <p className="warning" role="alert">
          This browser is blocking site storage, so your progress will be lost when you close this page. Allow site data for
          this page to keep it.
        </p>
      )}

      {canSave && !kept && (
        <p className="warning" role="alert">
          Your last change couldn&apos;t be saved, because this browser&apos;s storage is full or blocked. Export a backup
          from the Flag view to keep it.
        </p>
      )}

      <Hero
        seen={seen}
        next={next}
        place={placing?.preview ?? null}
        rank={rank}
        bounty={bounty}
        complete={overall >= 1}
        away={view !== ""}
        busy={Boolean(placing || asking || triumph || call)}
        recalls={recalls}
        onMark={markNext}
        onSet={(numbers, value) => setEpisodes(numbers, value, { brief: true })}
        onSetAll={setWholeArc}
        onOpenArc={jumpToArc}
        onPlace={(start) => setPlacing({ start, preview: start })}
        onOpen={openView}
      />

      <Tabs views={VIEWS} view={view} onOpen={openView} />

      <main className="panel">
        <div className="head">
          <h2>{heads[shown].title}</h2>
          <p className="head-stat">{heads[shown].stat}</p>
          <p className="head-hint">{heads[shown].hint}</p>
          <Cloth />
        </div>
        {shown === "episodes" && (
          <Episodes seen={seen} next={next} openArc={openArc} jump={jump} onOpenArc={toggleArc} onSet={setEpisodes} onSetAll={setWholeArc} onOpenBooks={(arcId) => openView("books", arcId)} />
        )}
        {shown === "books" && <Books owned={owned} jump={jump} onSet={setOmnibus} />}
        {shown === "flag" && (
          <Flag
            overall={overall}
            rank={rank}
            bounty={bounty}
            onSetPlace={() => setPlacing({ start: null, preview: null })}
            onExport={exportBackup}
            onImport={() => backupInput.current?.click()}
            onStartOver={startOver}
          />
        )}
      </main>

      <Toast call={call} onAnswer={() => call?.onAnswer()} onClose={() => setCall(null)} />

      <Linger ms={200}>
        {placing && (
          <SetPlace
            start={placing.start}
            changeFor={changeForPlace}
            onChange={(preview) => setPlacing((old) => old && { ...old, preview })}
            onSave={savePlace}
            onClose={() => setPlacing(null)}
          />
        )}
      </Linger>
      <Linger ms={200}>
        {asking && (
          <Confirm
            {...asking}
            onConfirm={() => {
              asking.onConfirm();
              setAsking(null);
            }}
            onClose={() => setAsking(null)}
          />
        )}
      </Linger>
      <Linger ms={440}>
        {triumph && <Triumph key={`${triumph.kind}-${triumph.arcId}`} {...triumph} next={next} onClose={closeTriumph} />}
      </Linger>

      <input ref={backupInput} type="file" accept="application/json,.json" hidden onChange={handleBackupPicked} />
    </div>
  );
}
