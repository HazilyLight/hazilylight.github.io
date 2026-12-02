/* =====================================================================
   HAZILY LIGHT — WEBSITE CONTENT
   This is the only file you need to edit to change what the site shows.
   - image: a file in assets/work or assets/photos
   - video: an MP4 in assets/video
   - audio: an MP3 or MP4 in assets/audio
   - size:  "" (normal), "wide" or "tall" changes the card shape
   - GROUPS sets the order of the sections in Selected Work
   ===================================================================== */
const CONFIG = {
  name: "Hazily Light",
  realName: "Abood Salahat",
  kicker: "Abood Salahat — Portfolio 2026 · Amman ↔ Dubai",
  tagline: "Visual designer and art director from Amman, working across the Gulf. Posters, photographs, music as Hazily Light, and visuals in Blender and TouchDesigner. Different tools, one way of seeing: light, texture, haze and the quiet moments in between.",
  roles: ["Art direction", "Branding", "Design", "Posters", "Photography", "Motion & 3D", "Music"],
  email: "hazilylight@gmail.com",
  socials: [
    { label: "Instagram @hazilylight", url: "https://instagram.com/hazilylight" },
    { label: "Spotify — Hazily Light", url: "https://open.spotify.com/search/Hazily%20Light" },
  ],
  aboutImage: "assets/work/live-bw.jpg",
  aboutBig: "Music runs alongside the design. I play guitar, piano and trumpet, and spend a lot of time building textures and sounds from scratch. Most of it, like most of my images, is shaped by cinema.",
  about: [
    { h: "Now", p: "Graphic Designer, NNC — Dubai. Before that, Graphic Designer at APCO Worldwide." },
    { h: "Tools", p: "Illustrator, Photoshop, Blender, TouchDesigner, Ableton. ChatGPT, Claude and Magnific in the process." },
    { h: "Process", p: "Directed by hand, built with machines. AI helps me think faster and test more directions; the taste, the edit and the final call stay human." },
    { h: "Based", p: "Amman, available across the GCC. Studied Computer Information Systems at the Hashemite University." },
  ],
  album: { title: "To Be Kind", cover: "assets/work/to-be-kind-cover.jpg", text: "An album of short piano and ambient pieces. Two of them are in the list above." },
};

// The order of these groups is the order of the sections on the page.
const GROUPS = [
  { name: "Art direction", text: "Campaign and event identities built from one idea." },
  { name: "Branding",      text: "Whole brands: name, mark, colour, type, voice, product, packaging and space." },
  { name: "Design",        text: "Statics, carousels and illustrated stories for culture and publishing, plus agency work." },
  { name: "Photography",   text: "Black & white and colour, 2021–26. Light as a subject; the darkness does the composing." },
  { name: "Commercial",    text: "Food · Fashion · Product. Studio and on-location shoots, lit, styled and retouched in-house." },
  { name: "Posters",       text: "Made for the wall, not the brief. Self-initiated, 2025–26." },
  { name: "Motion & 3D",   text: "TouchDesigner · Blender · After Effects. Most of it is made to move with sound." },
  { name: "Live",          text: "Live sets as Hazily Light: synths, keys and a laptop." },
];

const W = "assets/work/";
const PS = "assets/work/pedal-slug/";
const WORKS = [
  // ---------- Art direction ----------
  { title: "Sharjah Entrepreneurship Festival ’27", category: "Art direction", year: 2026, size: "wide", image: W + "sef-kv.jpg",
    gallery: ["sef-kv", "sef-founders", "sef-scaling", "sef-workshop", "sef-live", "sef-awards", "sef-pitch"].map(n => W + n + ".jpg"),
    tools: "Agency: NNC · Role: Art direction · KV, colour, panels",
    text: "A tenth edition, told in light. The festival’s “10” became a light source: one blurred gradient lighting every key visual, colourway and speaker panel." },
  { title: "The Retro Bridge", category: "Art direction", year: 2025, size: "", image: W + "retro-bridge.jpg", tools: "Agency work · esports concept pitch", text: "Battle of Generations: classic and modern games played side by side. Idea, mechanism and key visual." },

  // ---------- Branding ----------
  { title: "Pedal Slug — Identity", category: "Branding", year: 2026, size: "wide", image: PS + "ps-01.jpg", gallery: [PS + "ps-01.jpg", PS + "ps-02.jpg", PS + "ps-03.jpg", PS + "ps-04.jpg", PS + "ps-05.jpg", PS + "ps-06.jpg", PS + "ps-07.jpg", PS + "ps-08.jpg", PS + "ps-09.jpg", PS + "ps-10.jpg", PS + "ps-11.jpg", PS + "ps-12.jpg"],
    tools: "Brand identity · logo system, colour, type, voice", text: "A guitar-pedal and synth store in Amman. Not a store. The store. A slug moves slowly and leaves a trail; great tone does too. Slow tone. Loud trail." },
  { title: "Pedal Slug — Patterns", category: "Branding", year: 2026, size: "", image: PS + "ps-14.jpg", gallery: [PS + "ps-13.jpg", PS + "ps-14.jpg", PS + "ps-15.jpg"],
    tools: "Pattern system", text: "Six textures built from the slug's own parts: slime spots, the trail, the knob field, echo rings, the groove checker and the cast." },
  { title: "The Band — Collection 01", category: "Branding", year: 2026, size: "", image: PS + "ps-19.jpg", gallery: [PS + "ps-16.jpg", PS + "ps-17.jpg", PS + "ps-18.jpg", PS + "ps-19.jpg", PS + "ps-20.jpg", PS + "ps-21.jpg", PS + "ps-22.jpg", PS + "ps-23.jpg"],
    tools: "Product design · characters", text: "Four pedals, four eras: SLIME fuzz, SALT distortion, TRAIL delay and ANTENNA envelope filter, each with its own character." },
  { title: "Beyond Guitar", category: "Branding", year: 2026, size: "", image: PS + "ps-24.jpg", gallery: [PS + "ps-24.jpg", PS + "ps-25.jpg", PS + "ps-26.jpg"],
    tools: "Product range", text: "Anything with a jack gets the slug: a desktop synth effect, sustain and expression pedals, a piano key runner, and numbered editions." },
  { title: "Merch & Packaging", category: "Branding", year: 2026, size: "wide", image: PS + "ps-29.jpg", gallery: [...[PS + "ps-27.jpg", PS + "ps-28.jpg", PS + "ps-29.jpg", PS + "ps-30.jpg", PS + "ps-31.jpg", PS + "ps-32.jpg", PS + "ps-33.jpg", PS + "ps-34.jpg", PS + "ps-35.jpg", PS + "ps-36.jpg", PS + "ps-37.jpg", PS + "ps-38.jpg", PS + "ps-39.jpg"], PS + "ps-43.jpg"],
    tools: "Packaging · merch", text: "Boxes, tags, woven cables, picks, capos, bags, tees and an unboxing kit. One pattern per layer, always on asphalt black." },
  { title: "The Store", category: "Branding", year: 2026, size: "", image: PS + "ps-41.jpg", gallery: [PS + "ps-40.jpg", PS + "ps-41.jpg", PS + "ps-42.jpg", PS + "ps-44.jpg"],
    tools: "Space · social", text: "A gallery-dark shop: The Wall, The Room, The Bar and The Sessions. Leave a trail." },

  // ---------- Design ----------
  { title: "Statics — Culture & Publishing", category: "Design", year: 2026, size: "tall", image: W + "st-writers.jpg",
    gallery: ["st-writers", "st-14years", "st-ramadaniyat", "st-poetry", "st-sailors", "st-hamnet", "st-finalcall", "st-villains", "st-notebook"].map(n => W + n + ".jpg"),
    tools: "Social statics", text: "Posts for a library, a cultural house and a publishing incubator: three systems, one hand." },
  { title: "Maybe You Read a Book…", category: "Design", year: 2026, size: "wide", image: W + "book-1.jpg", gallery: [1, 2, 3].map(n => W + "book-" + n + ".jpg"),
    tools: "Illustrated social · 3 slides", text: "The ghost writers behind famous names, told as a three-part illustrated carousel." },
  { title: "The Doorway Effect", category: "Design", year: 2026, size: "", image: W + "doorway-1.jpg", gallery: [1, 2, 3, 4].map(n => W + "doorway-" + n + ".jpg"),
    tools: "Editorial carousel · 4 slides", text: "Why you walk into a room and forget why. A cover that stops the scroll, then one idea per frame." },
  { title: "Talks Series", category: "Design", year: 2026, size: "", image: W + "talks-1.jpg", gallery: [1, 2, 3, 4, 5, 6].map(n => W + "talks-" + n + ".jpg"),
    tools: "Speaker carousel · 6 slides", text: "World Youth Skills Day talks: speakers, story and a door left open at the end." },
  { title: "Venice Film Festival", category: "Design", year: 2025, size: "", image: W + "venice-1.jpg", gallery: [W + "venice-1.jpg", W + "venice-2.jpg"], tools: "Agency work · campaign", text: "Saudi Film Commission at the 82nd Venice International Film Festival." },
  { title: "Data Posts", category: "Design", year: 2025, size: "", image: W + "data-1.jpg", gallery: [W + "data-1.jpg", W + "data-2.jpg"], tools: "Agency work · government social", text: "Turning statistics into posts people stop for." },

  // ---------- Photography (artistic) ----------
  { title: "The Mare and the Foal", category: "Photography", year: 2026, size: "tall", image: W + "ph-mare.jpg", tools: "Black & white · ADW 2026", text: "Quiet, high-contrast frames where the darkness does the composing." },
  { title: "The Tower", category: "Photography", year: 2025, size: "", image: W + "ph-tower.jpg", tools: "Black & white · Riyadh", text: "Architecture cut down to light and shadow." },
  { title: "Lines", category: "Photography", year: 2024, size: "", image: W + "ph-lines.jpg", tools: "Black & white · Amman", text: "A façade reduced to rhythm." },
  { title: "Reach", category: "Photography", year: 2026, size: "tall", image: W + "ph-reach.jpg", tools: "Black & white", text: "A hand crossing from light into shadow." },
  { title: "Lamp and Wing", category: "Photography", year: 2026, size: "", image: W + "ph-lamp-and-wing.jpg", tools: "Black & white · architecture", text: "A roofline sharp as a blade, and one street lamp." },
  { title: "Tower Block", category: "Photography", year: 2026, size: "", image: W + "ph-tower-block.jpg", tools: "Black & white · architecture", text: "The city in hard light, cut into layers of shadow." },
  { title: "Mesh", category: "Photography", year: 2026, size: "", image: W + "ph-mesh.jpg", tools: "Black & white · architecture", text: "Two façades of woven metal leaning into each other." },
  { title: "Three Vases", category: "Photography", year: 2026, size: "", image: W + "ph-vases.jpg", tools: "Colour · Wadi Rum", text: "Warm light and found objects in the rock." },
  { title: "Names on the Wall", category: "Photography", year: 2025, size: "", image: W + "ph-wall.jpg", tools: "Colour · Amman", text: "Strangers, a yellow wall and a story being told." },
  { title: "Behind the Glass", category: "Photography", year: 2025, size: "", image: W + "ph-glass.jpg", tools: "Colour · self-portrait", text: "A self-portrait through textured glass." },

  { title: "Storm Light", category: "Photography", year: 2026, size: "tall", image: W + "ph-storm-light.jpg", tools: "Colour · Wadi Rum", text: "A break in the clouds lights one strip of desert." },
  { title: "Desert Dog", category: "Photography", year: 2026, size: "", image: W + "ph-desert-dog.jpg", tools: "Colour · Wadi Rum", text: "A white dog crossing the sandstone towards the camera." },
  { title: "Crescent", category: "Photography", year: 2026, size: "", image: W + "ph-crescent.jpg", tools: "Colour · night", text: "A thin moon in green dusk, framed by branches." },
  { title: "Day Moon", category: "Photography", year: 2026, size: "", image: W + "ph-day-moon.jpg", tools: "Colour", text: "The moon in a clear blue afternoon sky." },

  // ---------- Commercial ----------
  { title: "Gold Boots",    category: "Commercial", year: 2026, size: "tall", image: W + "com-bootgold.jpg", tools: "Fashion", text: "Studio product shot for a footwear label." },
  { title: "Croquettes",    category: "Commercial", year: 2026, size: "",     image: W + "com-bites.jpg",    tools: "Food", text: "Restaurant menu photography." },
  { title: "Dinner Table",  category: "Commercial", year: 2026, size: "",     image: W + "com-table.jpg",    tools: "Food", text: "On-location table spread." },
  { title: "Boxing Gloves", category: "Commercial", year: 2026, size: "wide", image: W + "com-gloves1.jpg",  tools: "Product · sports", text: "Product shoot for a sports brand." },
  { title: "Linen Label",   category: "Commercial", year: 2026, size: "",     image: W + "com-label.jpg",    tools: "Fashion · detail", text: "Close detail for a clothing label." },
  { title: "White Dress",   category: "Commercial", year: 2026, size: "",     image: W + "com-dress.jpg",    tools: "Fashion", text: "Studio shot for a fashion label." },
  { title: "Gloves, Studio",category: "Commercial", year: 2026, size: "",     image: W + "com-gloves2.jpg",  tools: "Product · sports", text: "Clean studio packshot." },
  { title: "Leather Boots", category: "Commercial", year: 2026, size: "",     image: W + "com-bootbrown.jpg",tools: "Fashion", text: "Lifestyle footwear shot." },

  // ---------- Posters ----------
  { title: "Hob Art", category: "Posters", year: 2025, size: "tall", image: W + "p-hobart.jpg", tools: "Event poster · Hobtape", text: "Open call for all artists." },
  { title: "Somewhere Between", category: "Posters", year: 2026, size: "", image: W + "p-somewhere.jpg", tools: "Self-initiated", text: "Somewhere between here and there: what has healed others, yet killed others." },
  { title: "Diffusion", category: "Posters", year: 2025, size: "", image: W + "p-diffusion.jpg", tools: "Self-initiated · type experiment", text: "Letterforms dissolving into noise." },
  { title: "A Stranger Who Knows Me", category: "Posters", year: 2025, size: "", image: W + "p-stranger.jpg", tools: "Self-initiated", text: "A chair drawn in a single line." },
  { title: "Flow State", category: "Posters", year: 2025, size: "", image: W + "p-flowstate.jpg", tools: "Self-initiated", text: "Architecture, type and violet." },
  { title: "How to Draw a Car", category: "Posters", year: 2026, size: "", image: W + "p-car.jpg", tools: "Self-initiated", text: "Instructions that never quite work." },
  { title: "Untitled", category: "Posters", year: 2026, size: "", image: W + "p-arabic.jpg", tools: "Self-initiated · type", text: "A person is worth their principles, not their money or titles." },

  // ---------- Motion & 3D ----------
  { title: "Be Quiet and Drive", category: "Motion & 3D", year: 2026, size: "wide", image: W + "m-bequiet.jpg", tools: "Blender", text: "A glass guitar turning in the dark. Still from a 3D loop; full reels on @hazilylight." },
  { title: "Hand Movement", category: "Motion & 3D", year: 2026, size: "wide", video: "assets/video/hand-movement.mp4", tools: "TouchDesigner · hand tracking", text: "Hands drawn as trails of light in real time." },
  { title: "Chladni Patterns", category: "Motion & 3D", year: 2026, size: "", image: W + "m-chladni.jpg", tools: "TouchDesigner", text: "Sound made visible: the shapes sand makes on a vibrating plate. Try it live in the lab below." },
  { title: "Point Cloud", category: "Motion & 3D", year: 2026, size: "tall", video: "assets/video/point-cloud.mp4", tools: "TouchDesigner", text: "Images and video turned into a drifting 3D point cloud." },
  { title: "Loom", category: "Motion & 3D", year: 2026, size: "wide", image: "assets/photos/loom.jpg", tools: "TouchDesigner · MediaPipe", text: "Threads of light you grab with your hands." },
  { title: "Dream", category: "Motion & 3D", year: 2025, size: "", image: W + "m-dream.jpg", tools: "After Effects · kinetic type", text: "I have always had this dream when I was a kid." },
  { title: "Random Shapes", category: "Motion & 3D", year: 2025, size: "", image: W + "m-shapes.jpg", tools: "TouchDesigner", text: "Generative type and shape." },
  { title: "24-Hour Poster", category: "Motion & 3D", year: 2025, size: "", image: W + "m-24hour.jpg", tools: "Blender", text: "A chrome sphere made in a day." },
  { title: "Fake Exhibition", category: "Motion & 3D", year: 2025, size: "", image: W + "m-exhibition.jpg", tools: "Blender", text: "A gallery that only exists in 3D." },

  // ---------- Live ----------
  { title: "Mawjaat Arabia 004", category: "Live", year: 2026, size: "wide", image: W + "live-col.jpg", gallery: ["live-col", "live-bw", "live-keys", "live-crowd"].map(n => W + n + ".jpg"),
    tools: "Live set as Hazily Light · August 2026", text: "Ambient, electronic and classical-leaning music: experimenting with sound, texture and silence, then performing it live with synths, keys and a laptop. May your soul rest in haze." },
  { title: "On Stage", category: "Live", year: 2026, size: "", image: W + "live-keys.jpg", tools: "Mawjaat Arabia 004", text: "Keys, light and haze." },
];

const COVER = "assets/work/to-be-kind-cover.jpg";
const TRACKS = [
  { title: "Choices",                   type: "Hazily x Abed",       year: 2026, audio: "assets/audio/choices.mp4" },
  { title: "Run",                       type: "Live session",        year: 2026, audio: "assets/audio/run.mp4" },
  { title: "A Stranger Who Knows Me",   type: "From “To Be Kind”",   year: 2026, audio: "assets/audio/a-stranger-who-knows-me.mp3", cover: COVER, album: "To Be Kind" },
  { title: "We Met in the Middle of the Winter, Yet to Me, You Were the Sun", type: "From “To Be Kind”", year: 2026, audio: "assets/audio/we-met-in-the-middle-of-the-winter.mp3", cover: COVER, album: "To Be Kind" },
  { title: "Live Session 01",           type: "Live session",        year: 2026, audio: "assets/audio/live-session-01.mp4" },
];

const SOUND_DESIGN = [
  { title: "Ring",          video: "assets/video/sd-rings.mp4" },
  { title: "Love",          video: "assets/video/sd-love.mp4" },
  { title: "Lighter",       video: "assets/video/sd-lighter.mp4" },
  { title: "Set — White",   video: "assets/video/sd-all2.mp4" },
  { title: "Set — Night",   video: "assets/video/sd-all1.mp4" },
];

// Each tag links to a section: "g-" + the group name, or "sound" / "lab".
const SERVICES = [
  { name: "Art direction", text: "Campaign and event identities from one idea: key visuals, colour systems and every panel after.",
    list: [{ label: "Key visuals", to: "g-art-direction" }, { label: "Event identity", to: "g-art-direction" }, { label: "Colour systems", to: "g-art-direction" }, { label: "Campaigns", to: "g-art-direction" }] },
  { name: "Branding", text: "Complete brand worlds: name, logo system, colour and type, voice, products, packaging and merch.",
    list: [{ label: "Logo & marks", to: "g-branding" }, { label: "Colour & type", to: "g-branding" }, { label: "Packaging", to: "g-branding" }, { label: "Merch", to: "g-branding" }] },
  { name: "Design", text: "Social statics, carousels and illustrated stories for culture, publishing and brands.",
    list: [{ label: "Statics", to: "g-design" }, { label: "Carousels", to: "g-design" }, { label: "Illustration", to: "g-design" }, { label: "Agency work", to: "g-design" }] },
  { name: "Posters", text: "Posters for events, gigs and causes. Made for the wall, not the brief.",
    list: [{ label: "Event", to: "g-posters" }, { label: "Typographic", to: "g-posters" }, { label: "Self-initiated", to: "g-posters" }, { label: "Print-ready", to: "g-posters" }] },
  { name: "Photography", text: "Commercial shoots for food, fashion and product, plus black-and-white and colour work of my own.",
    list: [{ label: "Food", to: "g-commercial" }, { label: "Fashion", to: "g-commercial" }, { label: "Product", to: "g-commercial" }, { label: "Black & white", to: "g-photography" }, { label: "Colour", to: "g-photography" }] },
  { name: "Motion & 3D", text: "Generative and audio-reactive visuals in TouchDesigner, 3D loops in Blender, kinetic type in After Effects.",
    list: [{ label: "TouchDesigner", to: "g-motion-3d" }, { label: "Blender", to: "g-motion-3d" }, { label: "After Effects", to: "g-motion-3d" }, { label: "Interactive lab", to: "lab" }] },
  { name: "Music & sound", text: "Ambient and electronic music, live sets and sound design built from scratch.",
    list: [{ label: "Live sets", to: "g-live" }, { label: "Production", to: "sound" }, { label: "Sound design", to: "sound-design" }, { label: "To Be Kind", to: "sound" }] },
];
