import "./menu.css";

interface MainMenuProps {
  onStart: () => void;
}

export function MainMenu({ onStart }: MainMenuProps) {
  return (
    <div className="menu">
      <div className="menu-card">
        <p className="eyebrow">Top-Down Escort Shooter</p>
        <h1>Astro Destroyers</h1>
        <p className="tagline">
          Escort the stolen PCS-3021 crystal through the burning streets of WestGramps. Hold the line,
          fend off the alien waves, and reach extraction.
        </p>
        <div className="menu-actions">
          <button className="primary" onClick={onStart}>Start Mission</button>
          <button className="ghost" onClick={() => openPopover("how")}>How to Play</button>
          <button className="ghost" onClick={() => openPopover("lore")}>Credits / Lore</button>
        </div>
        <MenuPopover id="how">
          <ul>
            <li>Move: W/A/S/D or Arrow Keys</li>
            <li>Shoot: Hold Left Mouse or Space</li>
            <li>Goal: Keep the crystal alive, survive waves, guide it into the green extraction zone.</li>
          </ul>
        </MenuPopover>
        <MenuPopover id="lore">
          <p>
            Lab workers unearthed an alien crystal from a meteor. Its beacon woke a PCS-3021 mothership now
            looming over WestGramps. Get the crystal to the military convoy before the aliens reclaim it.
          </p>
        </MenuPopover>
      </div>
    </div>
  );
}

function openPopover(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 4800);
}

function MenuPopover({ id, children }: { id: string; children: React.ReactNode }) {
  return <div className="menu-popover" id={id}>{children}</div>;
}
