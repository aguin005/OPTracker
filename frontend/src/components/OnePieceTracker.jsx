import { useEffect, useRef, useState } from "react";
import { BookOpen, Clapperboard, MapIcon, ScrollText, TriangleAlert } from "lucide-react";
import { ARCS, TOTAL_EPISODES, TOTAL_OMNIBUS, arcEpisodes, rankFor } from "../data";
import { burst, celebrate, pop } from "../effects";
import { useReducedMotion } from "../hooks";
import { tornEdge, tornStrip } from "../shapes";
import { byNumber, canUseStorage, downloadBackup, emptyData, readBackupFile } from "../storage";
import ArcBoard from "./ArcBoard";
import ArcSheet from "./ArcSheet";
import CaptainsLog from "./CaptainsLog";
import CompassMenu from "./CompassMenu";
import HakiAura from "./HakiAura";
import MangaShelf from "./MangaShelf";
import { JollyRoger, SeaScene } from "./Scenery";
import { SeaDivider, SectionTitle } from "./ui";
import VoyageMap from "./VoyageMap";

// How long after a tap a newly finished arc still counts as "you just did
// that", so imports and changes from other tabs don't set off celebrations.
const CELEBRATION_WINDOW_MS = 1500;

const CAPTION_EDGE = tornEdge(9, 6, 14);
const PAGE_TEAR = tornStrip(5);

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

  useEffect(() => {
    const counts = Object.fromEntries(ARCS.map((arc) => [arc.id, watchedByArc[arc.id]?.length ?? 0]));
    const before = previous.current;
    previous.current = { counts, omnibusCount, overall };
    if (!before || performance.now() - lastEditAt.current > CELEBRATION_WINDOW_MS) return;

    if (overall >= 1 && before.overall < 1) {
      celebrate({ subtitle: "King of the Pirates!" });
      return;
    }
    const cleared = ARCS.find((arc) => before.counts[arc.id] < arc.episodes && counts[arc.id] >= arc.episodes);
    if (cleared) {
      celebrate({ subtitle: `${cleared.name} cleared!` });
    } else if (omnibusCount >= TOTAL_OMNIBUS && before.omnibusCount < TOTAL_OMNIBUS) {
      celebrate({ subtitle: "Every omnibus collected!" });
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
    if (watched && !inRun) burst(element, { color: arc.mood.glow });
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
      "This erases every episode and omnibus tracked in this browser. " +
        "Export a backup first if you might want them back.\n\nStart over?"
    );
    if (confirmed) setData(emptyData());
  }

  return (
    <div className="parchment-page min-h-screen text-ink">
      <header className="relative">
        <SeaScene className="h-[400px] sm:h-[520px]" shipClassName="bottom-2 right-[3%] w-40 sm:right-[10%] sm:w-64">
          <div className="flex flex-col items-center px-4 pt-16 text-center sm:pt-20">
            <span className="hero-caption motion-once" style={{ clipPath: CAPTION_EDGE }}>
              Captain&apos;s logbook
            </span>
            <HakiAura intensity={0.7} reach={150} className="mt-3">
              <h1 className="hero-title title-slam motion-once" style={{ fontSize: "clamp(3.7rem, 16vw, 8.4rem)" }}>
                One Piece
                <br />
                Tracker
              </h1>
            </HakiAura>
          </div>
        </SeaScene>
        <div aria-hidden="true" className="page-tear parchment-page" style={{ clipPath: PAGE_TEAR }} />
      </header>

      <CompassMenu
        onSailTo={sailTo}
        onExport={exportBackup}
        onImport={() => backupInput.current?.click()}
        onStartOver={startOver}
      />

      <main className="safe-bottom relative pt-8 sm:pt-12">
        {!canSave && (
          <div className="safe-x mx-auto mb-10 max-w-5xl">
            <div className="warning-note flex items-start gap-2 px-4 py-3 text-sm font-bold">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-ribbon" strokeWidth={2.5} />
              <p>
                This browser is blocking site storage, so your progress will be lost when you close this page.
                Allow site data for this page to keep it.
              </p>
            </div>
          </div>
        )}

        <section id="log" className="safe-x mx-auto max-w-5xl scroll-mt-6">
          <SectionTitle icon={ScrollText} title="Captain's Log" note="Your tallies so far. They update as you tick off episodes and volumes." />
          <CaptainsLog episodesWatched={episodesWatched} omnibusCount={omnibusCount} overall={overall} rank={rank} />
        </section>

        <SeaDivider shipAt={74} />

        <section id="voyage" className="safe-x mx-auto max-w-5xl scroll-mt-6">
          <SectionTitle icon={MapIcon} title="The Voyage" note="Tap an island to open its log. The red X marks your next stop." />
          <VoyageMap watchedByArc={watchedByArc} onSelectArc={setOpenArcId} />
        </section>

        <SeaDivider shipAt={22} flip />

        <section id="arcs" className="safe-x mx-auto max-w-5xl scroll-mt-6">
          <SectionTitle icon={Clapperboard} title="Anime Log" note="Every arc has its own poster. Tap one to tick off its episodes." />
          <ArcBoard watchedByArc={watchedByArc} onOpenArc={setOpenArcId} />
        </section>

        <SeaDivider shipAt={62} />

        <section id="shelf" className="safe-x mx-auto max-w-5xl scroll-mt-6">
          <SectionTitle icon={BookOpen} title="Manga Log" note="Tap a spine to put that omnibus on your shelf." />
          <MangaShelf ownedOmnibus={ownedOmnibus} onToggle={toggleOmnibus} />
        </section>

        <footer className="safe-x mx-auto mt-14 max-w-5xl text-center text-sm text-ink/70">
          <JollyRoger size={34} className="mx-auto mb-2 opacity-80" />
          <p>
            Progress saves automatically in this browser. Export a backup from the compass menu to keep a copy or move
            it to another device.
          </p>
          <p className="mt-1">Unofficial fan-made tracker.</p>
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
