export class GameLoop {
  private running: boolean;
  private last: number;
  private rafId: number;
  private updateFn: (dt: number) => void;
  private renderFn: () => void;

  constructor(update: (dt: number) => void, render: () => void) {
    this.updateFn = update;
    this.renderFn = render;
    this.running = false;
    this.last = 0;
    this.rafId = 0;
    this.tick = this.tick.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  private tick(time: number) {
    if (!this.running) return;
    const dt = (time - this.last) / 1000;
    this.last = time;
    this.updateFn(dt);
    this.renderFn();
    this.rafId = requestAnimationFrame(this.tick);
  }
}
