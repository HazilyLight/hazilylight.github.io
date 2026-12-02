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
  name: "HazilyLight",
  realName: "Abood Salahat",
  // the rotating "Experienced in ___" line in the hero; "to" is the section it opens
  experienced: [
    { label: "Art Direction", to: "g-art-direction", color: "#ff4d1c" },
    { label: "Branding",      to: "g-branding",      color: "#7a5cff" },
    { label: "Posters",       to: "g-posters",       color: "#f2a541" },
    { label: "Photography",   to: "g-photography",   color: "#1fb5a5" },
    { label: "Motion & 3D",   to: "g-motion-3d",     color: "#ff5fa2" },
    { label: "Sound Design",  to: "sound-design",    color: "#3d8bff" },
    { label: "Live Sets",     to: "g-live",          color: "#ff4d1c" },
  ],
  // the track the Play button in the menu bar starts
  ambientTrack: "We Met In The Middle Of The Winter, Yet To Me, You Were The Sun",
  kicker: "Abood Salahat — Portfolio 2026 · Amman",
  tagline: "Visual designer and art director from Amman, working across the Gulf. Posters, photographs, music as HazilyLight, and visuals in Blender and TouchDesigner. Different tools, one way of seeing: light, texture, haze and the quiet moments in between.",
  roles: ["Art direction", "Branding", "Design", "Posters", "Photography", "Motion & 3D", "Music"],
  email: "hazilylight@gmail.com",
  phone: "+962 79 660 9247",
  socials: [
    { label: "Instagram @hazilylight", url: "https://instagram.com/hazilylight" },
    { label: "Spotify — HazilyLight", url: "https://open.spotify.com/search/Hazily%20Light" },
  ],
  aboutImage: "assets/work/portrait.jpg",
  portraitCaption: "Amman",
  aboutBig: "Music runs alongside the design. I play guitar, piano and trumpet, and spend a lot of time building textures and sounds from scratch. Most of it, like most of my images, is shaped by cinema.",
  about: [
    { h: "Now", p: "Graphic Designer, NNC — Dubai. Before that, Graphic Designer at APCO Worldwide." },
    { h: "Tools", p: "Illustrator, Photoshop, Blender, TouchDesigner, Ableton. ChatGPT, Claude and Magnific in the process." },
    { h: "Process", p: "Directed by hand, built with machines. AI helps me think faster and test more directions; the taste, the edit and the final call stay human." },
    { h: "Based", p: "Amman, available across the GCC. Studied Computer Information Systems at the Hashemite University." },
  ],
  album: { kind: "EP · 2026 · 5 songs", title: "We Met In The Middle Of The Winter, Yet To Me, You Were The Sun", cover: "assets/work/ep-we-met-cover.jpg",
           text: "Two of its songs are in the list above.", url: "https://open.spotify.com/album/0xyijLRaagDoCd6vwJ3Pej", link: "Listen on Spotify" },
};

// The order of these groups is the order of the sections on the page.
const GROUPS = [
  { name: "Art direction", text: "Campaign and event identities built from one idea." },
  { name: "Branding",      text: "Whole brands: name, mark, colour, type, voice, product, packaging and space." },
  { name: "Design",        text: "Carousels and posts for culture, publishing and brands, plus agency work.", subs: ["Carousels", "Posts"] },
  { name: "Photography",   text: "Black & white and colour, 2021–26. Light as a subject; the darkness does the composing.", subs: ["Black & white", "Colour"] },
  { name: "Commercial",    text: "Food · Fashion · Product. Studio and on-location shoots, lit, styled and retouched in-house." },
  { name: "Posters",       text: "Made for the wall, not the brief. Self-initiated, 2025–26." },
  { name: "Motion & 3D",   text: "TouchDesigner · Blender · After Effects. Most of it is made to move with sound." },
  { name: "Live",          text: "Live sets as HazilyLight: synths, keys and a laptop." },
];

const W = "assets/work/";
const PS = "assets/work/pedal-slug/";
const WORKS = [
  // ---------- Art direction ----------
  { title: "Sharjah Entrepreneurship Festival ’27", category: "Art direction", year: 2026, size: "wide", image: W + "sef-kv.jpg",
    gallery: ["sef-kv", "sef-founders", "sef-scaling", "sef-workshop", "sef-live", "sef-awards", "sef-pitch"].map(n => W + n + ".jpg"),
    tools: "Agency: NNC · Role: Art direction · KV, colour, panels",
    text: "A tenth edition, told in light. The festival’s “10” became a light source: one blurred gradient lighting every key visual, colourway and speaker panel." },

  // ---------- Branding (one project per brand) ----------
  { title: "Pedal Slug", category: "Branding", year: 2026, size: "wide", image: PS + "ps-01.jpg",
    gallery: Array.from({ length: 44 }, (_, i) => PS + "ps-" + String(i + 1).padStart(2, "0") + ".jpg"),
    tools: "Brand identity · logo system, colour, type, voice, products, packaging, merch, space",
    text: "A guitar-pedal and synth store in Amman. Not a store. The store. A slug moves slowly and leaves a trail; great tone does too. The full brand book: the mark, colour and type, patterns, The Band collection, beyond guitar, merch and packaging, and the store itself. Slow tone. Loud trail." },

  // ---------- Design ----------
  // sub: "Carousels" or "Posts" puts the card under that heading
  { title: "Maybe You Read a Book…", category: "Design", sub: "Carousels", year: 2026, size: "wide", image: W + "book-1.jpg", gallery: [1, 2, 3].map(n => W + "book-" + n + ".jpg"),
    tools: "Illustrated carousel · 3 slides", text: "The ghost writers behind famous names, told as a three-part illustrated carousel." },
  { title: "The Doorway Effect", category: "Design", sub: "Carousels", year: 2026, size: "", image: W + "doorway-1.jpg", gallery: [1, 2, 3, 4].map(n => W + "doorway-" + n + ".jpg"),
    tools: "Editorial carousel · 4 slides", text: "Why you walk into a room and forget why. A cover that stops the scroll, then one idea per frame." },
  { title: "Talks Series", category: "Design", sub: "Carousels", year: 2026, size: "", image: W + "talks-1.jpg", gallery: [1, 2, 3, 4, 5, 6].map(n => W + "talks-" + n + ".jpg"),
    tools: "Speaker carousel · 6 slides", text: "World Youth Skills Day talks: speakers, story and a door left open at the end." },

  { title: "Peeking Into Writers’ Worlds", category: "Design", sub: "Posts", year: 2026, size: "tall", image: W + "st-writers.jpg", tools: "Post · library", text: "Through their notebooks." },
  { title: "Fourteen Years", category: "Design", sub: "Posts", year: 2026, size: "", image: W + "st-14years.jpg", tools: "Post · library", text: "Fourteen years to write a single novel." },
  { title: "Ramadaniyat", category: "Design", sub: "Posts", year: 2026, size: "", image: W + "st-ramadaniyat.jpg", tools: "Post · open call", text: "Open call for retailers and F&Bs." },
  { title: "World Poetry Day", category: "Design", sub: "Posts", year: 2026, size: "", image: W + "st-poetry.jpg", tools: "Post · cultural house", text: "Poets crossing the borders of the poem." },
  { title: "How Did Sailors Find Their Way?", category: "Design", sub: "Posts", year: 2026, size: "", image: W + "st-sailors.jpg", tools: "Post · library", text: "The sea has no road signs." },
  { title: "Hamnet & Hamlet", category: "Design", sub: "Posts", year: 2026, size: "", image: W + "st-hamnet.jpg", tools: "Post · library", text: "Did Shakespeare write his greatest tragedy because he lost his son?" },
  { title: "Final Call", category: "Design", sub: "Posts", year: 2026, size: "", image: W + "st-finalcall.jpg", tools: "Post · publishing incubator", text: "For aspiring and emerging publishers to register for the Launch Track." },
  { title: "Why Do We Love Villains?", category: "Design", sub: "Posts", year: 2026, size: "", image: W + "st-villains.jpg", tools: "Post · library", text: "Why do we love villains in stories?" },
  { title: "Bind Your Own Notebook", category: "Design", sub: "Posts", year: 2026, size: "", image: W + "st-notebook.jpg", tools: "Post · workshop", text: "Learn the art of bookbinding from scratch." },
  { title: "Venice Film Festival", category: "Design", sub: "Posts", year: 2025, size: "", image: W + "venice-1.jpg", tools: "Agency work · campaign", text: "Saudi Film Commission at the 82nd Venice International Film Festival." },
  { title: "Venice — Speakers", category: "Design", sub: "Posts", year: 2025, size: "", image: W + "venice-2.jpg", tools: "Agency work · campaign", text: "Speaker line-up for the Saudi Film Commission at Venice." },
  { title: "45%", category: "Design", sub: "Posts", year: 2025, size: "", image: W + "data-1.jpg", tools: "Agency work · government data", text: "Turning statistics into posts people stop for." },
  { title: "Economic Indicators", category: "Design", sub: "Posts", year: 2025, size: "", image: W + "data-2.jpg", tools: "Agency work · government data", text: "A data post built as a 3D chart." },

  // ---------- Photography (artistic) ----------
  { title: "The Mare and the Foal", category: "Photography", sub: "Black & white", year: 2026, size: "tall", image: W + "ph-mare.jpg", tools: "Black & white · ADW 2026", text: "Quiet, high-contrast frames where the darkness does the composing." },
  { title: "The Tower", category: "Photography", sub: "Black & white", year: 2025, size: "", image: W + "ph-tower.jpg", tools: "Black & white · Riyadh", text: "Architecture cut down to light and shadow." },
  { title: "Lines", category: "Photography", sub: "Black & white", year: 2024, size: "", image: W + "ph-lines.jpg", tools: "Black & white · Amman", text: "A façade reduced to rhythm." },
  { title: "Reach", category: "Photography", sub: "Black & white", year: 2026, size: "tall", image: W + "ph-reach.jpg", tools: "Black & white", text: "A hand crossing from light into shadow." },
  { title: "Lamp and Wing", category: "Photography", sub: "Black & white", year: 2026, size: "", image: W + "ph-lamp-and-wing.jpg", tools: "Black & white · architecture", text: "A roofline sharp as a blade, and one street lamp." },
  { title: "Tower Block", category: "Photography", sub: "Black & white", year: 2026, size: "", image: W + "ph-tower-block.jpg", tools: "Black & white · architecture", text: "The city in hard light, cut into layers of shadow." },
  { title: "Mesh", category: "Photography", sub: "Black & white", year: 2026, size: "", image: W + "ph-mesh.jpg", tools: "Black & white · architecture", text: "Two façades of woven metal leaning into each other." },
  { title: "Three Vases", category: "Photography", sub: "Colour", year: 2026, size: "", image: W + "ph-vases.jpg", tools: "Colour · Wadi Rum", text: "Warm light and found objects in the rock." },
  { title: "Names on the Wall", category: "Photography", sub: "Colour", year: 2025, size: "", image: W + "ph-wall.jpg", tools: "Colour · Amman", text: "Strangers, a yellow wall and a story being told." },
  { title: "Behind the Glass", category: "Photography", sub: "Colour", year: 2025, size: "", image: W + "ph-glass.jpg", tools: "Colour · self-portrait", text: "A self-portrait through textured glass." },

  { title: "Storm Light", category: "Photography", sub: "Colour", year: 2026, size: "tall", image: W + "ph-storm-light.jpg", tools: "Colour · Wadi Rum", text: "A break in the clouds lights one strip of desert." },
  { title: "Desert Dog", category: "Photography", sub: "Colour", year: 2026, size: "", image: W + "ph-desert-dog.jpg", tools: "Colour · Wadi Rum", text: "A white dog crossing the sandstone towards the camera." },
  { title: "Crescent", category: "Photography", sub: "Colour", year: 2026, size: "", image: W + "ph-crescent.jpg", tools: "Colour · night", text: "A thin moon in green dusk, framed by branches." },
  { title: "Day Moon", category: "Photography", sub: "Colour", year: 2026, size: "", image: W + "ph-day-moon.jpg", tools: "Colour", text: "The moon in a clear blue afternoon sky." },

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
  { title: "Pastel Flow", category: "Motion & 3D", year: 2026, size: "wide", video: "assets/video/td-liquid.mp4", tools: "TouchDesigner", text: "Liquid colour folding into itself: a generative feedback loop." },
  { title: "Veins", category: "Motion & 3D", year: 2026, size: "", video: "assets/video/td-veins.mp4", tools: "TouchDesigner", text: "Orange light spreading through dark blue like veins or rivers seen from above." },
  { title: "Chladni Patterns", category: "Motion & 3D", year: 2026, size: "", image: W + "m-chladni.jpg", tools: "TouchDesigner", text: "Sound made visible: the shapes sand makes on a vibrating plate." },
  { title: "Point Cloud", category: "Motion & 3D", year: 2026, size: "tall", video: "assets/video/point-cloud.mp4", tools: "TouchDesigner", text: "Images and video turned into a drifting 3D point cloud." },
  { title: "Loom", category: "Motion & 3D", year: 2026, size: "wide", image: "assets/photos/loom.jpg", tools: "TouchDesigner · MediaPipe", text: "Threads of light you grab with your hands." },
  { title: "Dream", category: "Motion & 3D", year: 2025, size: "", image: W + "m-dream.jpg", tools: "After Effects · kinetic type", text: "I have always had this dream when I was a kid." },
  { title: "Random Shapes", category: "Motion & 3D", year: 2025, size: "", image: W + "m-shapes.jpg", tools: "TouchDesigner", text: "Generative type and shape." },
  { title: "24-Hour Poster", category: "Motion & 3D", year: 2025, size: "tall", video: "assets/video/blender-24hour.mp4", tools: "Blender", text: "A chrome sphere poster made in a day, animated in Blender." },
  { title: "Fake Exhibition", category: "Motion & 3D", year: 2025, size: "", image: W + "m-exhibition.jpg", tools: "Blender", text: "A gallery that only exists in 3D." },

  // ---------- Live ----------
  { title: "Mawjaat Arabia 004", category: "Live", year: 2026, size: "wide", image: W + "live-col.jpg", gallery: [...["live-col", "live-bw", "live-keys", "live-crowd"].map(n => W + n + ".jpg"), ...["crowd", "stage", "lights"].map(n => "assets/video/mawjaat-" + n + ".mp4")],
    tools: "Live set as HazilyLight · August 2026", text: "Ambient, electronic and classical-leaning music: experimenting with sound, texture and silence, then performing it live with synths, keys and a laptop. May your soul rest in haze." },
];

const COVER = "assets/work/ep-we-met-cover.jpg";
const EP = "We Met In The Middle Of The Winter, Yet To Me, You Were The Sun";
const TRACKS = [
  { title: "Choices",                   type: "Hazily x Abed",       year: 2026, audio: "assets/audio/choices.mp4" },
  { title: "Run",                       type: "Live session",        year: 2026, audio: "assets/audio/run.mp4" },
  { title: "A Stranger Who Knows Me",   type: "From the EP",   year: 2026, audio: "assets/audio/a-stranger-who-knows-me.mp3", cover: COVER, album: EP },
  { title: "We Met In The Middle Of The Winter, Yet To Me, You Were The Sun", type: "From the EP", year: 2026, audio: "assets/audio/we-met-in-the-middle-of-the-winter.mp3", cover: COVER, album: EP },
];

const SOUND_DESIGN = [
  { title: "Ring",          video: "assets/video/sd-rings.mp4" },
  { title: "Love",          video: "assets/video/sd-love.mp4" },
  { title: "Lighter",       video: "assets/video/sd-lighter.mp4" },
  { title: "Set — White",   video: "assets/video/sd-all2.mp4" },
  { title: "Set — Night",   video: "assets/video/sd-all1.mp4" },
];

// Each tag links to a section: "g-" + the group name, a sub-section like "g-design--posts", or "sound" / "lab".
const SERVICES = [
  { name: "Art direction", text: "Campaign and event identities from one idea: key visuals, colour systems and every panel after.",
    list: [{ label: "Key visuals", to: "g-art-direction" }, { label: "Event identity", to: "g-art-direction" }, { label: "Colour systems", to: "g-art-direction" }, { label: "Campaigns", to: "g-art-direction" }] },
  { name: "Branding", text: "Complete brand worlds: name, logo system, colour and type, voice, products, packaging and merch.",
    list: [{ label: "Logo & marks", to: "g-branding" }, { label: "Colour & type", to: "g-branding" }, { label: "Packaging", to: "g-branding" }, { label: "Merch", to: "g-branding" }] },
  { name: "Design", text: "Social statics, carousels and illustrated stories for culture, publishing and brands.",
    list: [{ label: "Posts", to: "g-design--posts" }, { label: "Carousels", to: "g-design--carousels" }, { label: "Illustration", to: "g-design" }, { label: "Agency work", to: "g-design" }] },
  { name: "Posters", text: "Posters for events, gigs and causes. Made for the wall, not the brief.",
    list: [{ label: "Event", to: "g-posters" }, { label: "Typographic", to: "g-posters" }, { label: "Self-initiated", to: "g-posters" }, { label: "Print-ready", to: "g-posters" }] },
  { name: "Photography", text: "Commercial shoots for food, fashion and product, plus black-and-white and colour work of my own.",
    list: [{ label: "Food", to: "g-commercial" }, { label: "Fashion", to: "g-commercial" }, { label: "Product", to: "g-commercial" }, { label: "Black & white", to: "g-photography--black-white" }, { label: "Colour", to: "g-photography--colour" }] },
  { name: "Motion & 3D", text: "Generative and audio-reactive visuals in TouchDesigner, 3D loops in Blender, kinetic type in After Effects.",
    list: [{ label: "TouchDesigner", to: "g-motion-3d" }, { label: "Blender", to: "g-motion-3d" }, { label: "After Effects", to: "g-motion-3d" }] },
  { name: "Music & sound", text: "Ambient and electronic music, live sets and sound design built from scratch.",
    list: [{ label: "Live sets", to: "g-live" }, { label: "Production", to: "sound" }, { label: "Sound design", to: "sound-design" }, { label: "The EP", to: "sound" }] },
];
