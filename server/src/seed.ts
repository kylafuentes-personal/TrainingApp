import { db } from "./db";

type SeedPlace = {
  name: string;
  category: "hidden-gem" | "off-beat-stay" | "local-eat" | "viewpoint" | "experience";
  country: string;
  city?: string;
  lat: number;
  lng: number;
  description: string;
  vibeTags: string[];
  submittedBy: string;
  priceHint?: string;
  photoSeeds: string[];
  tips: { author: string; body: string }[];
};

const places: SeedPlace[] = [
  {
    name: "Casa Azul Rooftop Hostel",
    category: "off-beat-stay",
    country: "Mexico",
    city: "Oaxaca",
    lat: 17.0654,
    lng: -96.7236,
    description:
      "A family-run rooftop hostel tucked behind a tortilleria with no sign out front — you just knock. Hammocks, a mezcal-tasting honor bar, and a view of every church dome in the city.",
    vibeTags: ["no wifi in rooms", "family-run", "sunset views", "budget"],
    submittedBy: "marisol_travels",
    priceHint: "$12-18/night dorm",
    photoSeeds: ["oaxaca-1", "oaxaca-2", "oaxaca-3"],
    tips: [
      { author: "danthewanderer", body: "Ask for Rosa, she'll teach you to make tlayudas on Sunday nights." },
      { author: "marisol_travels", body: "Bring cash, the honor bar has no card reader." },
    ],
  },
  {
    name: "Lighthouse Keeper's Cottage",
    category: "off-beat-stay",
    country: "Scotland",
    city: "Isle of Skye",
    lat: 57.6069,
    lng: -6.6444,
    description:
      "A decommissioned lighthouse keeper's cottage on a cliff you can only reach by a 40-minute coastal walk. One bedroom, a wood stove, and nothing but sheep and sea for miles.",
    vibeTags: ["off-grid", "remote", "romantic", "hiking required"],
    submittedBy: "highlandwanderer",
    priceHint: "£90/night",
    photoSeeds: ["skye-1", "skye-2"],
    tips: [
      { author: "highlandwanderer", body: "Pack in your food, closest shop is 8 miles away." },
    ],
  },
  {
    name: "Onsen Ryokan Yamabiko",
    category: "off-beat-stay",
    country: "Japan",
    city: "Nagano Prefecture",
    lat: 36.6513,
    lng: 138.1811,
    description:
      "A six-room ryokan in a mountain valley where snow monkeys wander through the parking lot in winter. Private rotenburo baths fed by a natural spring, no English menu, and it's better that way.",
    vibeTags: ["hot springs", "snow monkeys", "quiet", "traditional"],
    submittedBy: "kenji.explores",
    priceHint: "¥14000/night incl. breakfast",
    photoSeeds: ["nagano-1", "nagano-2", "nagano-3"],
    tips: [{ author: "kenji.explores", body: "Book the 6am bath slot to have the onsen to yourself." }],
  },
  {
    name: "Blue Grotto Sea Cave",
    category: "hidden-gem",
    country: "Malta",
    city: "Żurrieq",
    lat: 35.8256,
    lng: 14.4514,
    description:
      "Everyone photographs it from the viewpoint above, but almost no one takes the fisherman's boat inside at 7am before the tour groups arrive, when the water glows electric blue.",
    vibeTags: ["swimming", "early morning", "boat required"],
    submittedBy: "seasaltandsand",
    photoSeeds: ["malta-1", "malta-2"],
    tips: [{ author: "seasaltandsand", body: "Negotiate with the fishermen directly at the small harbor, skip the ticket booth line." }],
  },
  {
    name: "Warung Bu Made",
    category: "local-eat",
    country: "Indonesia",
    city: "Ubud, Bali",
    lat: -8.5069,
    lng: 115.2625,
    description:
      "Six plastic tables behind a family compound, no menu — you get whatever Bu Made cooked that morning. Best babi guling on the island and she'll tell you so herself.",
    vibeTags: ["home-cooked", "cash only", "lunch only"],
    submittedBy: "riceterraceroamer",
    priceHint: "~35,000 IDR/plate",
    photoSeeds: ["bali-1", "bali-2"],
    tips: [{ author: "riceterraceroamer", body: "Get there before noon, she closes when the pig is gone." }],
  },
  {
    name: "Salar Star Camp",
    category: "off-beat-stay",
    country: "Bolivia",
    city: "Uyuni",
    lat: -20.1338,
    lng: -67.4891,
    description:
      "A cluster of salt-brick domes on the edge of the world's largest salt flat. No electricity after 9pm, but the Milky Way makes up for it. Beds are literally carved from salt.",
    vibeTags: ["stargazing", "salt flats", "off-grid", "surreal"],
    submittedBy: "altiplano_al",
    priceHint: "$40/night",
    photoSeeds: ["uyuni-1", "uyuni-2", "uyuni-3"],
    tips: [{ author: "altiplano_al", body: "Nights get below freezing even in summer, bring real layers." }],
  },
  {
    name: "Fig Tree Treehouse",
    category: "off-beat-stay",
    country: "Kenya",
    city: "Kerio Valley",
    lat: 0.7833,
    lng: 35.6167,
    description:
      "A single treehouse built into a 400-year-old fig tree overlooking the Rift Valley escarpment, run by a local family who'll cook you dinner over an open fire if you ask.",
    vibeTags: ["rift valley views", "family-run", "off the tourist trail"],
    submittedBy: "riftvalleyrenee",
    priceHint: "$55/night incl. dinner",
    photoSeeds: ["kerio-1", "kerio-2"],
    tips: [],
  },
  {
    name: "Hang Múa Viewpoint Backside Trail",
    category: "viewpoint",
    country: "Vietnam",
    city: "Ninh Binh",
    lat: 20.2167,
    lng: 105.9333,
    description:
      "Everyone climbs the main dragon-tail staircase. Fifty meters to the left is an unmarked goat trail that loops around the back of the karst with zero crowds and the same view.",
    vibeTags: ["hiking", "karst views", "avoid crowds"],
    submittedBy: "delta_dave",
    photoSeeds: ["ninhbinh-1", "ninhbinh-2"],
    tips: [{ author: "delta_dave", body: "Wear real shoes, the goat trail is loose scree in parts." }],
  },
  {
    name: "Elder Ivars Smokehouse Sauna Raft",
    category: "experience",
    country: "Latvia",
    city: "Gauja National Park",
    lat: 57.1611,
    lng: 24.8508,
    description:
      "A wood-fired sauna built onto a raft that a retired forester named Ivars poles down the river at dusk. You jump in the Gauja between sauna rounds. He brings his own smoked fish.",
    vibeTags: ["sauna", "river", "local host", "unusual"],
    submittedBy: "balticbirchwhisk",
    priceHint: "€25/person",
    photoSeeds: ["gauja-1", "gauja-2"],
    tips: [],
  },
  {
    name: "Cliffside Yurt at Cappadocia's Edge",
    category: "off-beat-stay",
    country: "Turkey",
    city: "Cappadocia",
    lat: 38.6431,
    lng: 34.8289,
    description:
      "One yurt, pitched by a shepherd family on their own land at the edge of the valley, well outside the hot-air-balloon photo crowds. You still get the sunrise balloon view, just alone.",
    vibeTags: ["balloon views", "shepherd-run", "remote"],
    submittedBy: "anatolian_atlas",
    priceHint: "$45/night",
    photoSeeds: ["cappadocia-1", "cappadocia-2", "cappadocia-3"],
    tips: [{ author: "anatolian_atlas", body: "The family speaks little English, WhatsApp translate works fine to book." }],
  },
  {
    name: "Kalymnos Boulder Cave Camp",
    category: "off-beat-stay",
    country: "Greece",
    city: "Kalymnos",
    lat: 36.9581,
    lng: 26.9856,
    description:
      "Climbers-only word-of-mouth camp spot in a dry cave above the Grande Grotta crag. Free to camp, communal gas stove, and a rope line strung for laundry. Bring your own tent.",
    vibeTags: ["climbing", "free camping", "community"],
    submittedBy: "chalkbag_chris",
    photoSeeds: ["kalymnos-1", "kalymnos-2"],
    tips: [{ author: "chalkbag_chris", body: "Pack out everything, it stays open because climbers keep it clean." }],
  },
  {
    name: "Tsukiji Outer Market Tamagoyaki Stall",
    category: "local-eat",
    country: "Japan",
    city: "Tokyo",
    lat: 35.6654,
    lng: 139.7707,
    description:
      "Third stall past the pickle shop, no sign in English. Grandmother and grandson have made the same rolled omelette on a skewer for 40 years. Line is locals only most mornings.",
    vibeTags: ["street food", "breakfast", "cash only"],
    submittedBy: "kenji.explores",
    priceHint: "¥350/skewer",
    photoSeeds: ["tsukiji-1", "tsukiji-2"],
    tips: [],
  },
  {
    name: "Namib Desert Star Bed",
    category: "off-beat-stay",
    country: "Namibia",
    city: "NamibRand",
    lat: -24.9833,
    lng: 15.9167,
    description:
      "A raised wooden bed frame wheeled out onto open desert with no tent, no walls. A ranger drives you out at sunset and picks you up at dawn. One of the darkest skies on Earth.",
    vibeTags: ["stargazing", "no walls", "guided", "bucket list"],
    submittedBy: "duneandstar",
    priceHint: "$60/person",
    photoSeeds: ["namib-1", "namib-2", "namib-3"],
    tips: [{ author: "duneandstar", body: "New moon week is worth planning your whole trip around." }],
  },
  {
    name: "Chefchaouen Rooftop Weaver's House",
    category: "off-beat-stay",
    country: "Morocco",
    city: "Chefchaouen",
    lat: 35.1688,
    lng: -5.2636,
    description:
      "A working loom takes up half the ground floor; the family rents two rooms upstairs through the blue medina walls. Breakfast is on the rooftop looking over every blue rooftop in town.",
    vibeTags: ["family-run", "blue city", "rooftop breakfast"],
    submittedBy: "medina_wanderer",
    priceHint: "€22/night",
    photoSeeds: ["chefchaouen-1", "chefchaouen-2"],
    tips: [],
  },
  {
    name: "Ha Giang Loop Homestay No. 7",
    category: "off-beat-stay",
    country: "Vietnam",
    city: "Ha Giang",
    lat: 23.1994,
    lng: 104.9836,
    description:
      "A Hmong family stilt-house homestay one valley off the main Ha Giang loop route. Corn wine appears whether you ask or not. Sleep on the floor mats with the whole family's kids.",
    vibeTags: ["motorbike loop", "homestay", "mountain village"],
    submittedBy: "loopandlean",
    priceHint: "150,000 VND incl. dinner",
    photoSeeds: ["hagiang-1", "hagiang-2"],
    tips: [{ author: "loopandlean", body: "Learn 'cam on' (thank you) before you arrive, it goes a long way." }],
  },
];

const insertPlace = db.prepare(`
  INSERT INTO places (name, category, country, city, lat, lng, description, vibe_tags, submitted_by, price_hint)
  VALUES (@name, @category, @country, @city, @lat, @lng, @description, @vibeTags, @submittedBy, @priceHint)
`);

const insertPhoto = db.prepare(`
  INSERT INTO photos (place_id, url, caption, is_seed) VALUES (?, ?, ?, 1)
`);

const insertTip = db.prepare(`
  INSERT INTO tips (place_id, author, body) VALUES (?, ?, ?)
`);

const clear = db.transaction(() => {
  db.exec("DELETE FROM tips; DELETE FROM photos; DELETE FROM places;");
});

const insertAll = db.transaction(() => {
  for (const p of places) {
    const info = insertPlace.run({
      name: p.name,
      category: p.category,
      country: p.country,
      city: p.city ?? null,
      lat: p.lat,
      lng: p.lng,
      description: p.description,
      vibeTags: JSON.stringify(p.vibeTags),
      submittedBy: p.submittedBy,
      priceHint: p.priceHint ?? null,
    });
    const placeId = info.lastInsertRowid as number;
    for (const seedName of p.photoSeeds) {
      insertPhoto.run(placeId, `https://picsum.photos/seed/${seedName}/900/650`, null);
    }
    for (const tip of p.tips) {
      insertTip.run(placeId, tip.author, tip.body);
    }
  }
});

/** Wipe and re-insert the example places. Used by `npm run seed`. */
export function runSeed(): number {
  clear();
  insertAll();
  return places.length;
}

/** Seed only when the places table is empty (safe to call on every boot). */
export function seedIfEmpty(): number {
  const { count } = db.prepare<[], { count: number }>("SELECT COUNT(*) AS count FROM places").get()!;
  if (count > 0) return 0;
  insertAll();
  return places.length;
}

// Allow running directly: `tsx src/seed.ts`
if (require.main === module) {
  const n = runSeed();
  console.log(`Seeded ${n} places.`);
}
