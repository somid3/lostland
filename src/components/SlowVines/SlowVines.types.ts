/** SlowVines — types for the thin vines that creep along the About page's
 *  frame over two and a half minutes and join the four corners. */

export interface SlowVinesProps {
  /** When the corner branches have grown and the slow phase begins (s). */
  startAt: number;
}

/** What the page's address may ask for, for testing only. */
export interface SlowVinesTest {
  /** ?vines=60 plays the two and a half minutes sixty times faster. */
  speed: number;
}
