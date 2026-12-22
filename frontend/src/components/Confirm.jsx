import Dialog from "./Dialog";

export default function Confirm({ title, note, action, onConfirm, onClose }) {
  return (
    <Dialog className="sheet" labelledBy="confirm-title" onClose={onClose}>
      <h2 id="confirm-title">{title}</h2>
      <p>{note}</p>
      <div className="sheet-buttons">
        <button type="button" className="button button-red" onClick={onConfirm}>{action}</button>
        <button type="button" className="button" data-start onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}
