import "./dialogue.css";
import type { NarrativeMessage } from "../game/types";

interface DialoguePanelProps {
  messages: NarrativeMessage[];
}

export function DialoguePanel({ messages }: DialoguePanelProps) {
  return (
    <div className="dialogue-panel">
      {messages.slice(-4).map((msg) => (
        <div className="dialogue-line" key={msg.id}>
          <span className="speaker">{msg.speaker}:</span>
          <span className="text">{msg.text}</span>
        </div>
      ))}
      {messages.length === 0 && <div className="dialogue-placeholder">Awaiting mission chatter…</div>}
    </div>
  );
}
