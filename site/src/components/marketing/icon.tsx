const paths = {
  diagonal: "M5 19 19 5M6 5h13v13",
  next: "M3 12h18m-7-7 7 7-7 7",
  back: "M21 12H3m7-7-7 7 7 7",
  down: "M12 3v18m-7-7 7 7 7-7",
  layers: "m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  turn: "M4 15c-1.3-.9-2-2-2-3 0-3 4.5-5.5 10-5.5S22 9 22 12s-4.5 5.5-10 5.5H8m3-3.5L7.5 17.5 11 21",
  pause: "M8 5v14M16 5v14",
  play: "M6 4 19 12 6 20Z",
  mail: "M5 4.5h14q2 0 2 2v11q0 2-2 2H5q-2 0-2-2v-11q0-2 2-2ZM3 7l9 6 9-6",
  folder: "M3 18V6q0-2 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM3 10h18",
  calendar: "M7 3v4m10-4v4M3 10h18M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2Zm3 10 2.5 2.5L16 13",
  check: "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM8 12l3 3 5-6",
  plus: "M12 4v16M4 12h16",
  close: "M5 5l14 14M19 5 5 19",
  expand: "M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill={name === "play" ? "currentColor" : "none"}
      stroke="currentColor" strokeWidth={name === "pause" ? 3 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
