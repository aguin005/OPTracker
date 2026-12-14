import { useEffect, useRef, useState } from "react";
import { ARCS, TOTAL_EPISODES, TOTAL_OMNIBUS, arcEpisodes, arcNumber, nextStop, rankFor } from "../data";
import { burst, celebrate, pop } from "../effects";
import { useReducedMotion } from "../hooks";
import { byNumber, canUseStorage, downloadBackup, emptyData, readBackupFile } from "../storage";
import ArcBoard from "./ArcBoard";
import ArcSheet from "./ArcSheet";
import CompassMenu from "./CompassMenu";
import Cover from "./Cover";
import { Narration, SectionHead, Sfx, SfxNote, Splat } from "./manga";
import MangaShelf from "./MangaShelf";
import { JollyRoger } from "./Scenery";
import VoyageMap from "./VoyageMap";

// How long after a tap a newly finished arc still counts as "you just did
// that", so imports and changes from other tabs don't set off celebrations.
const CELEBRATION_WINDOW_MS = 1500;

// On phones the page has 10px side margins (see .page-x), which panels that
// bleed off the page run across.
const PHONE_MARGIN = 10;

// `data` is everything saved in this browser (see storage.js), and every
// change goes through `setData`, which writes it back to localStorage.
export default function OnePieceTracker({ data, setData }) {
  const { watchedByArc, ownedOmnibus } = data;
  const reduced = useReducedMotion();

  const [openArcId, setOpenArcId] = useState(null);
  const [canSave] = useState(canUseStorage);
  const backupInput = useRef(null);
  const lastEditAt = useRef(-Infinity);
  const previous = useRef(null);

  const episodesWatched = ARCS.reduce((sum, arc) => sum + (watchedByArc[arc.id]?.length ?? 0), 0);
  const omnibusCount = ownedOmnibus.filter((n) => n <= TOTAL_OMNIBUS).length;
  const animeProgress = episodesWatched / TOTAL_EPISODES;
  const mangaProgress = omnibusCount / TOTAL_OMNIBUS;
  const overall = (animeProgress + mangaProgress) / 2;
  const rank = rankFor(overall);
  const openArc = ARCS.find((arc) => arc.id === openArcId) ?? null;
  const next = nextStop(watchedByArc);

  useEffect(() => {
    const counts = Object.fromEntries(ARCS.map((arc) => [arc.id, watchedByArc[arc.id]?.length ?? 0]));
    const before = previous.current;
    previous.current = { counts, omnibusCount, overall };
    if (!before || performance.now() - lastEditAt.current > CELEBRATION_WINDOW_MS) return;

    if (overall >= 1 && before.overall < 1) {
      celebrate({ heading: "Voyage complete!!", name: "King of the Pirates", note: "Every episode and every omnibus" });
      return;
    }
    const cleared = ARCS.find((arc) => before.counts[arc.id] < arc.episodes && counts[arc.id] >= arc.episodes);
    if (cleared) {
      const n = cleared.episodes;
      celebrate({ heading: "Arc cleared!!", name: cleared.name, note: `Arc ${arcNumber(ARCS.indexOf(cleared))}, ${n} of ${n} episodes watched` });
    } else if (omnibusCount >= TOTAL_OMNIBUS && before.omnibusCount < TOTAL_OMNIBUS) {
      celebrate({ heading: "Shelf complete!!", name: `${TOTAL_OMNIBUS} omnibus`, note: "Every volume is on the shelf" });
    }
  }, [watchedByArc, omnibusCount, overall]);

  function markEdited() {
    lastEditAt.current = performance.now();
  }

  function setEpisodeWatched(arcId, episodeNumber, watched) {
    markEdited();
    setData((prev) => {
      const current = prev.watchedByArc[arcId] || [];
      if (current.includes(episodeNumber) === watched) return prev;
      const next = watched
        ? [...current, episodeNumber].sort(byNumber)
        : current.filter((n) => n !== episodeNumber);
      return { ...prev, watchedByArc: { ...prev.watchedByArc, [arcId]: next } };
    });
  }

  // Called by the episode grid for taps, drags, and keyboard presses alike.
  // Marking one bursts it like a hit, except while a drag paints a run.
  function paintEpisode(arc, episodeNumber, watched, element, inRun = false) {
    setEpisodeWatched(arc.id, episodeNumber, watched);
    pop(element);
    if (watched && !inRun) burst(element);
  }

  function markArc(arc, watched, element) {
    markEdited();
    const next = watched ? arcEpisodes(arc) : [];
    setData((prev) => ({ ...prev, watchedByArc: { ...prev.watchedByArc, [arc.id]: next } }));
    if (watched) burst(element);
  }

  function toggleOmnibus(omnibusNumber, element) {
    markEdited();
    const owning = !ownedOmnibus.includes(omnibusNumber);
    setData((prev) => {
      const owned = prev.ownedOmnibus.includes(omnibusNumber);
      const next = owned
        ? prev.ownedOmnibus.filter((n) => n !== omnibusNumber)
        : [...prev.ownedOmnibus, omnibusNumber].sort(byNumber);
      return { ...prev, ownedOmnibus: next };
    });
    pop(element, 1.12);
    if (owning) burst(element);
  }

  function sailTo(sectionId) {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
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
    } catch (err) {
      window.alert(err.message);
    }
  }

  function startOver() {
    const confirmed = window.confirm(
      "This erases every episode and omnibus tracked in this browser, and it can't be undone. " +
        "Export a backup first if you might want them back.\n\nErase everything and start over?"
    );
    if (confirmed) setData(emptyData());
  }

  return (
    <div className="page min-h-svh">
      <CompassMenu
        onSailTo={sailTo}
        onExport={exportBackup}
        onImport={() => backupInput.current?.click()}
        onStartOver={startOver}
      />

      <main className="page-x safe-bottom mx-auto max-w-5xl pt-[10px] sm:pt-6">
        <Cover
          episodesWatched={episodesWatched}
          omnibusCount={omnibusCount}
          overall={overall}
          rank={rank}
          next={next}
          onOpenArc={setOpenArcId}
        />

        {!canSave && (
          <Narration className="narration-warning mt-6">
            This browser is blocking site storage, so your progress will be lost when you close this page. Allow site
            data for this page to keep it.
          </Narration>
        )}

        <section id="voyage" aria-labelledby="voyage-title" className="mt-14 scroll-mt-6 sm:mt-20">
          <SectionHead
            id="voyage-title"
            kicker={`${ARCS.length} islands, ${ARCS[0].short} to ${ARCS[ARCS.length - 1].short}`}
            title="The Voyage"
            kanji="航路"
            note="Tap an island to open its log. The burst marks your next stop."
          />
          <VoyageMap watchedByArc={watchedByArc} next={next} onSelectArc={setOpenArcId} />
        </section>

        <section id="arcs" aria-labelledby="arcs-title" className="mt-14 scroll-mt-6 sm:mt-20">
          <SectionHead
            id="arcs-title"
            kicker={`${ARCS.length} arcs, ${TOTAL_EPISODES} episodes`}
            title="Anime Log"
            kanji="全編"
            note="Tap an arc to open its episodes."
          />
          <ArcBoard watchedByArc={watchedByArc} nextIndex={next.allClear ? -1 : next.index} bleed={PHONE_MARGIN} onOpenArc={setOpenArcId} />
        </section>

        <section id="shelf" aria-labelledby="shelf-title" className="mt-14 scroll-mt-6 sm:mt-20">
          <SectionHead
            id="shelf-title"
            kicker={`${TOTAL_OMNIBUS} omnibus, ${omnibusCount} on the shelf`}
            title="Manga Log"
            kanji="本棚"
            note="Tap a spine to put that omnibus on your shelf."
          />
          <MangaShelf ownedOmnibus={ownedOmnibus} onToggle={toggleOmnibus} />
        </section>

        <footer className="fin mt-16 flex flex-col items-center text-center sm:mt-24">
          <div className="relative">
            <Sfx text="つづく" size={44} rotate={-5} />
            <Splat x={-16} y={10} r={9} seed={31} />
            <SfxNote className="absolute -right-6 bottom-0 -rotate-6">To be continued</SfxNote>
          </div>
          <JollyRoger size={34} className="mt-6" />
          <p className="mt-3 max-w-md">
            Progress saves automatically in this browser. Export a backup from the compass menu to keep a copy or move it
            to another device.
          </p>
          <p className="mt-2">Unofficial fan-made tracker.</p>
        </footer>
      </main>

      {openArc && (
        <ArcSheet
          arc={openArc}
          watchedList={watchedByArc[openArc.id] || []}
          onClose={() => setOpenArcId(null)}
          onGoTo={setOpenArcId}
          onMarkArc={markArc}
          onPaintEpisode={paintEpisode}
        />
      )}

      <input
        ref={backupInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleBackupPicked}
      />
    </div>
  );
}
