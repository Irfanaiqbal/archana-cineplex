import maps from "./maps.json";
export const venue = {
  phone: "+91 4985 202 554",
  address: [
    "No. 4657, Kokkanissery Road, Payyanur, Kerala 670307",
    "നമ്പർ 4657, കൊക്കാനിശ്ശേരി റോഡ്, പയ്യന്നൂർ, കേരളം 670307",
  ],
  directions:
    "https://www.google.com/maps/search/?api=1&query=Archana+Cineplex+Payyanur+Kerala+670307",
  booking:
    "https://in.bookmyshow.com/cinemas/payyanur/archana-cineplex-rgb-laser-4k-3d-atmos-payyanur/buytickets/ACPR/",
};
export const photos = [
  "image3",
  "image5",
  "image6",
  "image2",
  "bannerimage",
].map((x) => "/" + x + ".webp");
export const captions = [
  ["Centre aisle", "നടുവഴി"],
  ["Red auditorium", "ചുവന്ന തിയേറ്റർ"],
  ["Blue auditorium", "നീല തിയേറ്റർ"],
  ["Screen 1 lobby", "സ്ക്രീൻ 1 ലോബി"],
  ["Archana Cineplex, Payyanur", "അർച്ചന സിനിപ്ലക്സ്, പയ്യന്നൂർ"],
];
export const rooms = [
  {
    source: 1,
    width: 20,
    front: 5,
    pitch: 1.12,
    rise: 0.21,
    screen: 15,
    height: 6,
    color: "#b06232",
  },
  {
    source: 2,
    width: 16,
    front: 4.6,
    pitch: 1.12,
    rise: 0.22,
    screen: 12,
    height: 5,
    color: "#3848bf",
  },
  {
    source: 3,
    width: 13,
    front: 4,
    pitch: 1.1,
    rise: 0.21,
    screen: 10,
    height: 4.2,
    color: "#b42627",
  },
  {
    source: 4,
    width: 16,
    front: 4.3,
    pitch: 1.1,
    rise: 0.2,
    screen: 12,
    height: 5,
    color: "#924127",
  },
].map((r, i) => {
  const map = maps.screens[r.source - 1],
    cols = map.gridColumns,
    n = map.rows.length;
  const seats = map.rows.flatMap((row, j) =>
    row.seats.map((s) => {
      const depth = n - j - 1,
        x = ((cols + 1) / 2 - s.column) * 0.68,
        y = depth * r.rise,
        z = r.front + depth * r.pitch;
      const angle = Math.atan2(Math.abs(x), z),
        score = angle + Math.abs(z - r.screen * 0.88) / r.screen;
      return {
        id: row.row + "-" + s.number,
        j,
        col: s.column,
        x,
        y,
        z,
        score,
        side: Math.abs(x) > r.screen * 0.18,
        band: Math.floor((depth * 3) / n),
      };
    }),
  );
  return {
    ...r,
    number: i + 1,
    format: map.format,
    provisional: [2, 3].includes(r.source),
    cols,
    n,
    seats,
    best: [...seats].sort((a, b) => a.score - b.score).slice(0, 4),
  };
});
export type Room = (typeof rooms)[number];
export type Seat = Room["seats"][number];
export const eye = (s: Seat): [number, number, number] => [
  s.x,
  s.y + 1.19,
  s.z,
];
export type T = (en: string, ml: string) => string;
