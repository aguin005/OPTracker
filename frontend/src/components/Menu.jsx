import Dialog from "./Dialog";

// The menu behind the red ribbon.
export default function Menu({ onClose, onGoTo, onCatchUp, onExport, onImport, onStartOver }) {
  return (
    <Dialog className="menu" label="Menu" onClose={onClose}>
      <div className="menu-paper">
        <nav aria-label="Sections">
          <button type="button" onClick={() => onGoTo("voyage")}>The voyage</button>
          <button type="button" onClick={() => onGoTo("arcs")}>The story so far</button>
          <button type="button" onClick={() => onGoTo("shelf")}>The bookshelf</button>
        </nav>
        <div className="menu-tools">
          <button type="button" onClick={onCatchUp}><b>Catch up</b>Mark everything up to an episode</button>
          <button type="button" onClick={onExport}><b>Export backup</b>Save your progress to a file</button>
          <button type="button" onClick={onImport}><b>Import backup</b>Load progress from a file</button>
          <button type="button" className="menu-danger" onClick={onStartOver}><b>Start over</b>Erase everything in this browser</button>
        </div>
        <button type="button" className="button" onClick={onClose}>Close</button>
      </div>
    </Dialog>
  );
}
