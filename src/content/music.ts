export interface SpotifyTrack {
  id: string;
  si: string;
}

export const SPOTIFY_TRACKS: readonly SpotifyTrack[] = [
  // Original 5 picks
  { id: '5HFHsd21bunFI33FFDh569', si: 'b499e251588c4cc4' },
  { id: '0sT56zcByY6pW1EQcNDCla', si: 'dbfb053c066b48b1' },
  { id: '3D5x4CCbQ1XCWSiduaJ2oh', si: '10ab5e4a7e9f4477' },
  { id: '4gYJOppWfztEZUTzZoHiMG', si: '23784ca431fc4603' },
  { id: '3xSz5q0i3aTVD446ucans3', si: 'e520cdf8eb724ff9' },
  // Added 7 picks
  { id: '7vHhc3wMQcVqKdDhZZtxXG', si: 'ee9dff45b2b34a69' },
  { id: '3EFGRGsshk0NWidcXfhKvw', si: '883950f97863472b' },
  { id: '7gUhBUzFbGRYGgtDubhTSG', si: 'e1580da2f7af444a' },
  { id: '1kcV2LJxt5v0s2cEGtEJ5i', si: '36732972c0da4553' },
  { id: '0Sn3sVJVbD9SA5j0xprLX2', si: 'dd1ae149bcbb442a' },
  { id: '51kDnf9dngc5G01ncfKc9K', si: '7ab78a92bbed47fb' },
  { id: '5EOEErdkUukZF8X7aP4eqo', si: 'e1d10afa7f7b4226' },
] as const;

const MUSIC_GLYPHS = ['♪', '♫', '♩', '♬', '𝄞', '♭', '♯'] as const;
const MUSIC_COLORS = [
  'text-accent/55',
  'text-star/55',
  'text-accent/42',
  'text-star/42',
  'text-ink/30',
] as const;

export const FLOATING_MUSIC_SYMBOLS = Array.from({ length: 76 }, (_, i) => {
  const glyph = MUSIC_GLYPHS[(i * 5 + 2) % MUSIC_GLYPHS.length];
  const isClef = glyph === '𝄞';
  const isBig = i % 5 === 0;
  return {
    glyph,
    left: `${(i * 19 + 2) % 98}%`,
    bottom: `${(i * 13 + 1) % 92}%`,
    size: isClef ? 38 + (i % 3) * 10 : isBig ? 28 + (i % 3) * 6 : 18 + (i % 4) * 4,
    dur: 9 + (i % 7) * 1.4,
    delay: (i * 0.45) % 9,
    drift: (i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 6),
    rise: 135 + (i % 5) * 45,
    color: MUSIC_COLORS[i % MUSIC_COLORS.length],
  };
});
