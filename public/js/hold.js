// Theo dõi việc giơ ngón cái liên tục. Tách riêng khỏi camera để kiểm thử được.

export const HOLD_MS = 3000;

export class ThumbHold {
  /**
   * holdMs: thời gian phải giữ. graceMs: bỏ qua khi nhận diện hụt trong chốc lát.
   * releaseMs: phải hạ tay chừng này thì lần giơ sau mới được tính.
   */
  constructor({ holdMs = HOLD_MS, graceMs = 500, releaseMs = 500 } = {}) {
    Object.assign(this, { holdMs, graceMs, releaseMs });
    this.reset();
  }

  reset({ needRelease = false } = {}) {
    this.state = needRelease ? 'release' : 'idle';
    this.start = 0;
    this.lastSeen = -Infinity;
    this.releasedAt = null;
  }

  /** Trả về {state: 'idle'|'holding'|'fired'|'release', progress: 0..1, left: ms} */
  update(seen, now) {
    if (this.state === 'fired') this.reset({ needRelease: true });

    if (this.state === 'release') {
      if (seen) this.releasedAt = null;
      else if (this.releasedAt === null) this.releasedAt = now;
      else if (now - this.releasedAt >= this.releaseMs) this.reset();
      return this.#report(0);
    }

    if (seen) {
      if (this.state === 'idle') { this.state = 'holding'; this.start = now; }
      this.lastSeen = now;
    } else if (this.state === 'holding' && now - this.lastSeen > this.graceMs) {
      this.reset();
    }

    if (this.state !== 'holding') return this.#report(0);
    const progress = Math.min(1, (now - this.start) / this.holdMs);
    // Chỉ hoàn tất khi đang thực sự thấy ngón cái.
    if (progress >= 1 && seen) this.state = 'fired';
    return this.#report(progress);
  }

  #report(progress) {
    return { state: this.state, progress, left: Math.ceil(this.holdMs * (1 - progress)) };
  }
}
