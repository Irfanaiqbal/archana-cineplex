export type Film = {
  title: string;
  poster: string;
  lang: string;
  genre: string[];
  duration: string;
  rating: string;
  format: string;
  cast: string;
  story: string[];
  soon?: boolean;
  shows: { date: string; time: string; screen: number; price?: number }[];
};
function slots(days: string[], ...shows: [string, number][]) {
  return days.flatMap((date) =>
    shows.map(([time, screen]) => ({ date, time, screen })),
  );
}
const week = ["2026-12-30", "2026-12-31", "2027-01-01"];
export const films: Film[] = [
  {
    title: "Kadal",
    poster: "/0.webp",
    lang: "Malayalam",
    genre: ["Thriller", "ത്രില്ലർ"],
    duration: "2h 18m",
    rating: "UA 16+",
    format: "2D",
    cast: "Niranjan Dev, Tara Roy",
    story: [
      "A fishing boat returns to Payyanur with its radio still transmitting from miles offshore. A young skipper heads back into the storm to find his brother.",
      "കരയിലെത്തിയ ബോട്ടിന്റെ റേഡിയോ സന്ദേശം ഇപ്പോഴും കടലിൽ നിന്നാണ്. സഹോദരനെ തേടി യുവ മത്സ്യത്തൊഴിലാളി കൊടുങ്കാറ്റിലേക്ക് തിരിക്കുന്നു.",
    ],
    shows: slots(week, ["10:15", 1], ["19:00", 1]),
  },
  {
    title: "Suryan",
    poster: "/1.webp",
    lang: "Tamil",
    genre: ["Action", "ആക്ഷൻ"],
    duration: "2h 32m",
    rating: "UA 13+",
    format: "2D",
    cast: "Aryan Raj, Neela Vel",
    story: [
      "A courier has until sunset to cross the salt flats with the only witness to a factory fire riding pillion.",
      "ഫാക്ടറി തീപിടിത്തത്തിന്റെ ഏക സാക്ഷിയുമായി സൂര്യാസ്തമയത്തിന് മുമ്പ് ഉപ്പുപാടം കടക്കണം.",
    ],
    shows: slots(week.slice(0, 2), ["13:45", 2], ["21:30", 4]),
  },
  {
    title: "Monsoon Letters",
    poster: "/2.webp",
    lang: "Malayalam",
    genre: ["Romance", "പ്രണയം"],
    duration: "2h 06m",
    rating: "U",
    format: "2D",
    cast: "Riya Nair, Aman Jose",
    story: [
      "Two strangers sorting letters in a flooded post office discover that their families have been writing to each other for forty years.",
      "വെള്ളം കയറിയ തപാൽ ഓഫീസിൽ കത്തുകൾ അടുക്കുമ്പോൾ രണ്ട് അപരിചിതർ തങ്ങളുടെ കുടുംബങ്ങളുടെ പഴയ ബന്ധം കണ്ടെത്തുന്നു.",
    ],
    shows: slots(week, ["16:30", 3], ["19:00", 4]),
  },
  {
    title: "Orbit Nine",
    poster: "/3.webp",
    lang: "English",
    genre: ["Sci-fi", "സയൻസ് ഫിക്ഷൻ"],
    duration: "1h 55m",
    rating: "UA 7+",
    format: "3D",
    cast: "Iris Hale, Joel Greyson",
    story: [
      "On the last night of her mission, an astronaut receives a distress call in her own voice from the far side of a moon.",
      "ദൗത്യത്തിന്റെ അവസാന രാത്രി ചന്ദ്രന്റെ മറുവശത്തു നിന്ന് സ്വന്തം ശബ്ദത്തിൽ ഒരു സഹായാഭ്യർഥന ലഭിക്കുന്നു.",
    ],
    shows: slots(week.slice(1), ["18:00", 2]),
  },
  {
    title: "Raat",
    poster: "/4.webp",
    lang: "Hindi",
    genre: ["Mystery", "രഹസ്യം"],
    duration: "2h 11m",
    rating: "A",
    format: "2D",
    cast: "Sana Mir, Arjun Seth",
    story: [
      "A detective follows a trail of photographs taken just before the city went dark.",
      "നഗരം ഇരുളിലാകുന്നതിന് തൊട്ടുമുമ്പ് എടുത്ത ചിത്രങ്ങൾക്ക് പിന്നാലെ ഒരു കുറ്റാന്വേഷക.",
    ],
    soon: true,
    shows: slots(["2027-01-08"], ["20:30", 1]),
  },
  {
    title: "Mango Days",
    poster: "/5.webp",
    lang: "Malayalam",
    genre: ["Family", "കുടുംബം"],
    duration: "1h 48m",
    rating: "U",
    format: "2D",
    cast: "Manu Ravi, Arul Lal",
    story: [
      "Two cousins, one bicycle and a summer to save their grandfather’s mango orchard.",
      "മുത്തച്ഛന്റെ മാവിൻതോട്ടം രക്ഷിക്കാൻ ഒരു സൈക്കിളിൽ രണ്ട് കുട്ടികളുടെ വേനൽയാത്ര.",
    ],
    soon: true,
    shows: slots(["2027-01-15"], ["11:30", 3]),
  },
];
