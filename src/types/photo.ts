/** A saved photo strip: up to 3 completed-puzzle photos (as data URLs). */
export interface PhotoStrip {
  id: number;
  timestamp: number;
  photos: string[];
}
