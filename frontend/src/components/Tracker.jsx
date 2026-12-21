import { useEffect, useRef, useState } from "react";
import { lettering } from "../art";
import { ARCS, TOTAL_EPISODES, TOTAL_OMNIBUS, arcEpisodes, arcOf, nextStop, rankFor } from "../data";
import { prefersReducedMotion, useHash, useScrollingDown } from "../hooks";
import { byNumber, canUseStorage, downloadBackup, emptyData, readBackupFile } from "../storage";
import ArcPages from "./ArcPages";
import ArcView from "./ArcView";
import CatchUp from "./CatchUp";
import Chart from "./Chart";
import Cover from "./Cover";
import Menu from "./Menu";
import Narration from "./Narration";
import Shelf from "./Shelf";
import Spread from "./Spread";

// How long after a tap a newly finished arc still counts as "you just did
// that", so imports and changes from other tabs don't set off celebrations.
const CELEBRATION_WINDOW_MS = 1500;

// `data` is everything saved in this browser (see storage.js), and every
// change goes through `setData`, which writes it back to localStorage.
export default function Tracker({ data, setData }) {
  const [hash, openArc, closeArc] = useHash();
  const [panel, setPanel] = useState(null); // "menu" or "catch-up"
  const [spread, setSpread] = useState(null);
  const [canSave] = useState(canUseStorage);
  const tucked = useScrollingDown();
  const backupInput = useRef(null);
  const lastEditAt = useRef(-Infinity);
  const previous = useRef(null);

  // Only episodes that belong to the arc count, whatever a backup says.
  const seen = Object.fromEntries(
    ARCS.map((arc) => [arc.id, (data.watchedByArc[arc.id] ?? []).filter((n) => n >= arc.start && n < arc.start + arc.episodes)])
  );
  const owned = data.ownedOmnibus.filter((n) => n <= TOTAL_OMNIBUS);
  const watched = ARCS.reduce((sum, arc) => sum + seen[arc.id].length, 0);
  const shelved = owned.length;
  const overall = (watched / TOTAL_EPISODES + shelved / TOTAL_OMNIBUS) / 2;
  const next = nextStop(seen);
  const shownArc = ARCS.find((arc) => arc.id === hash) ?? null;

  // A finished arc, a full shelf or the whole voyage earns a colour spread.
  const tally = ARCS.map((arc) => seen[arc.id].length).join();
  useEffect(() => {
    const before = previous.current;
    const now = { counts: tally.split(",").map(Number), shelved, overall };
    previous.current = now;
    if (!before || performance.now() - lastEditAt.current > CELEBRATION_WINDOW_MS) return;
    const cleared = ARCS.find((arc, i) => before.counts[i] < arc.episodes && now.counts[i] >= arc.episodes);
    if (overall >= 1 && before.overall < 1) setSpread({ kind: "voyage", arcId: "elbaf" });
    else if (cleared) setSpread({ kind: "arc", arcId: cleared.id });
    else if (shelved >= TOTAL_OMNIBUS && before.shelved < TOTAL_OMNIBUS) setSpread({ kind: "shelf" });
  }, [tally, shelved, overall]);

  // Every change to the log goes through here. `change` gets a set of the
  // arc's watched episodes to edit.
  function editEpisodes(arcIds, change) {
    lastEditAt.current = performance.now();
    setData((prev) => {
      const watchedByArc = { ...prev.watchedByArc };
      for (const id of arcIds) {
        const episodes = new Set(watchedByArc[id]);
        change(episodes, ARCS.find((arc) => arc.id === id));
        watchedByArc[id] = [...episodes].sort(byNumber);
      }
      return { ...prev, watchedByArc };
    });
  }

  function setEpisode(episode, value) {
    editEpisodes([arcOf(episode).id], (episodes) => (value ? episodes.add(episode) : episodes.delete(episode)));
  }

  function setWholeArc(arc, value) {
    editEpisodes([arc.id], (episodes) => arcEpisodes(arc).forEach((n) => (value ? episodes.add(n) : episodes.delete(n))));
  }

  // "I've seen everything up to episode 540."
  function catchUpTo(last) {
    const reached = ARCS.filter((arc) => arc.start <= last);
    editEpisodes(reached.map((arc) => arc.id), (episodes, arc) => arcEpisodes(arc).forEach((n) => n <= last && episodes.add(n)));
    lastEditAt.current = -Infinity; // catching up isn't finishing an arc just now
    setPanel(null);
  }

  function setOmnibus(number, value) {
    lastEditAt.current = performance.now();
    setData((prev) => {
      const shelf = new Set(prev.ownedOmnibus);
      if (value) shelf.add(number);
      else shelf.delete(number);
      return { ...prev, ownedOmnibus: [...shelf].sort(byNumber) };
    });
  }

  function goTo(sectionId) {
    setPanel(null);
    // The menu gives focus back to its button as it closes, so wait for that.
    requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    });
  }

  function exportBackup() {
    downloadBackup(data).catch((err) => {
      console.error("Couldn't export the backup", err);
      window.alert("The backup couldn't be saved. Please try again.");
    });
  }

  async function handleBackupPicked(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const backup = await readBackupFile(file);
      if (!window.confirm("Replace everything tracked in this browser with this backup?")) return;
      setData(backup);
      setPanel(null);
    } catch (err) {
      window.alert(err.message);
    }
  }

  function startOver() {
    const confirmed = window.confirm(
      "This erases every episode and omnibus tracked in this browser, and it can't be undone. " +
        "Export a backup first if you might want them back.\n\nErase everything and start over?"
    );
    if (!confirmed) return;
    setData(emptyData());
    setPanel(null);
  }

  return (
    <>
      <button type="button" className={`ribbon ${tucked ? "ribbon-tucked" : ""}`} aria-haspopup="dialog" onClick={() => setPanel("menu")}>
        Menu
      </button>

      <main>
        <Cover next={next} watched={watched} onMark={setEpisode} onOpenArc={openArc} onCatchUp={() => setPanel("catch-up")} />
        {!canSave && (
          <p className="warning" role="alert">
            This browser is blocking site storage, so your progress will be lost when you close this page. Allow site data
            for this page to keep it.
          </p>
        )}
        <Narration watched={watched} shelved={shelved} overall={overall} rank={rankFor(overall)} />
        <Chart seen={seen} next={next} onOpenArc={openArc} />
        <ArcPages seen={seen} next={next} onOpenArc={openArc} />
        <Shelf owned={owned} onSet={setOmnibus} />
      </main>

      <footer className="fin">
        <img src={lettering("tsuzuku")} alt="To be continued" width="230" height="100" loading="lazy" />
        <p>Progress saves by itself in this browser. Export a backup from the menu to keep a copy or move it to another device.</p>
        <p>Unofficial fan-made tracker. One Piece is created by Eiichiro Oda. All the art here is original.</p>
      </footer>

      {shownArc && (
        <ArcView arc={shownArc} seen={seen[shownArc.id]} upNext={next.episode} onSet={setEpisode} onSetAll={setWholeArc} onGoTo={openArc} onClose={closeArc} />
      )}
      {panel === "menu" && (
        <Menu
          onClose={() => setPanel(null)}
          onGoTo={goTo}
          onCatchUp={() => setPanel("catch-up")}
          onExport={exportBackup}
          onImport={() => backupInput.current?.click()}
          onStartOver={startOver}
        />
      )}
      {panel === "catch-up" && <CatchUp from={next.episode} onSave={catchUpTo} onClose={() => setPanel(null)} />}
      {spread && <Spread key={`${spread.kind}-${spread.arcId}`} {...spread} next={next} onClose={() => setSpread(null)} />}

      <input ref={backupInput} type="file" accept="application/json,.json" hidden onChange={handleBackupPicked} />
    </>
  );
}
