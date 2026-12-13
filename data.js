/* =============================================================================
   data.js: all the content of the map portfolio
   -----------------------------------------------------------------------------
   How to edit:
   - Change only the text between "quotes". Keep the commas at the line ends.
   - Anything written as [TODO ...] shows on the site in a dashed red box,
     so you can see what is still missing. Replace it, brackets included.
   - lat / lng = the pin position. To find them: open openstreetmap.org,
     search the city, right-click the centre, choose "Show address".
     The two numbers shown are lat, lng (Paris = 48.8566, 2.3522).
   - After editing, reload the page. If the map is empty, a comma or a quote
     is probably missing: open the browser console to see the line number.
   ============================================================================= */

window.PORTFOLIO = {

  /* ---- "About" panel -------------------------------------------------------- */
  profile: {
    name: "Kaan Ziya Akman",
    education: [
      "MSc Marketing Management (International Marketing), Bournemouth University",
      "BA Labour Economics and Industrial Relations, Dokuz Eylül University, İzmir"
    ],
    interests: [
      "Marketing",
      "Consumer insights",
      "Branding",
      "Luxury & premium brands",
      "Behavioural economics",
      "Consumer psychology"
    ],
    projects: [
      { name: "The Apokalipsis (YouTube)", url: "https://www.youtube.com/@temvorax", text: "my art history channel. 30 short videos on the stories and hidden meanings behind famous paintings, from Bosch to Magritte and Warhol." },
      { name: "Status Decoded", url: "", text: "my own short-form video channel, made with AI video tools (Runway, Dreamina, ElevenLabs, CapCut)." }
    ],
    letters: [
      { name: "Gürkan Koğa, Sales Manager, Porsche Center Mersin", file: "letter-porsche.jpg" },
      { name: "Assoc. Prof. Dr. Ceyhun Güler, Dokuz Eylül University", file: "letter-academic.jpg" }
    ],
    frameworks: [
      "Manufactured vs earned value",
      "Aspirational vs quiet luxury"
    ],
    email: "kaanziyaakman@hotmail.com",
    linkedin: "https://www.linkedin.com/in/kaan-ziya-akman-573218283/"
  },

  /* ---- Short intro line above each list --------------------------------------- */
  intros: {
    journey: "Where I studied, lived and worked, in order.",
    analyses: "17 brand analyses from my LinkedIn series, each pinned to the brand's home city. Newest first.",
    psychology: "Shorter posts on why people buy, not tied to one brand."
  },

  /* ---- Consumer psychology posts (no map pin; listed under the brand analyses) ---- */
  psychology: [
    { title: "Authority used to sell. Now, relatability does", idea: "Trust in social media", url: "https://www.linkedin.com/feed/update/urn:li:activity:7492495761134325760/" },
    { title: "Why do people spend more when they can afford it least?", idea: "Present bias", url: "https://www.linkedin.com/feed/update/urn:li:activity:7491092640273453057/" },
    { title: "People didn't change. The environment did", idea: "Impulse buying", url: "https://www.linkedin.com/feed/update/urn:li:activity:7490411503779545088/" }
  ],

  /* ---- Layer 1: My Journey ---------------------------------------------------------
     Keep these in time order: the gold route line connects them top to bottom.
     labelSide: where the place name sits next to the pin ("left" or "right").
     summary:   the short line shown in the list.
     ------------------------------------------------------------------------------- */
  journey: [
    {
      place: "İzmir",
      country: "Turkey",
      lat: 38.4237,
      lng: 27.1428,
      labelSide: "left",
      summary: "BA Labour Economics and Industrial Relations",
      title: "Dokuz Eylül University",
      subtitle: "BA Labour Economics and Industrial Relations",
      dates: "2018 – 2024",
      text: "",
      points: [],
      quote: {
        text: "He was particularly effective in relating psychological theories to real-world organisational and labour-related contexts, which distinguished him from many of his peers.",
        by: "Assoc. Prof. Dr. Ceyhun Güler",
        role: "Labour Economics and Industrial Relations, Dokuz Eylül University",
        source: "from an academic reference",
        letter: "letter-academic.jpg"
      }
    },
    {
      place: "Herceg Novi",
      country: "Montenegro",
      lat: 42.4531,
      lng: 18.5375,
      labelSide: "left",
      summary: "Supervisor, Al Posto Giusto",
      title: "Al Posto Giusto",
      subtitle: "Italian restaurant · Supervisor",
      dates: "Oct 2023 – Aug 2024",
      text: "Supervised front-of-house service, handled guest feedback and special requests, and recruited and onboarded seasonal staff.",
      points: [],
      quote: null
    },
    {
      place: "Mersin",
      country: "Turkey",
      lat: 36.8121,
      lng: 34.6415,
      labelSide: "right",
      summary: "Porsche Center Mersin",
      title: "Porsche Center Mersin",
      subtitle: "Doğuş Group · Customer Relations (Pre-Sales)",
      dates: "Apr 2025 – Jan 2026",
      text: "",
      points: [
        "Installed the dealership's 3D car configurator system",
        "Chosen by my sales manager to lead live configuration sessions with customers on a big screen",
        "Managed the dealership's Instagram account (content supplied by Doğuş Group marketing)"
      ],
      quote: {
        text: "What distinguished him from many others was his ability to observe beyond routine operational tasks and understand the deeper relationship between brand identity, customer perception, and decision-making behaviour.",
        by: "Gürkan Koğa",
        role: "Sales Manager",
        source: "from a recommendation letter, Jan 2026",
        letter: "letter-porsche.jpg"
      }
    },
    {
      place: "Bournemouth",
      country: "United Kingdom",
      lat: 50.7192,
      lng: -1.8808,
      labelSide: "right",
      current: true,         // adds the "Now" mark to this pin
      summary: "MSc Marketing Management",
      title: "Bournemouth University",
      subtitle: "MSc Marketing Management (International Marketing)",
      dates: "Sept 2026 – present",
      text: "Alongside my MSc in Bournemouth:",
      points: [
        "Receptionist, The Royal Bath Hotel (a historic seafront hotel), from Nov 2026",
        "Sales Assistant, Glow & Scent luxury candles, Bournemouth Christmas market, Nov 2026 – present",
        "EDI Focus Group member, AFC Bournemouth × Bournemouth University, Nov 2026 – present",
        "Publicis Groupe × Disney+ live brief (\"Inside Advertising\"), Oct 2026: our team's idea to get adults watching was \"Kids' bedtime. Your showtime.\"",
        "Revas BOSS business competition: one of three students running a virtual company for Bournemouth University, 2026–27"
      ],
      quote: null
    }
  ],

  /* ---- Layer 2: Brand Analyses -----------------------------------------------------
     One block { ... } per LinkedIn post. To add a post: copy a whole block,
     paste it below the last one, add a comma between blocks, change the text.
     Brands in the same city share one pin (the pin shows how many).
     framework: one of your frameworks ("Manufactured vs earned value",
                "Aspirational vs quiet luxury"), or the psychology idea the
                post names (e.g. "Rosy retrospection"), or "" if none.
     url: the LinkedIn post link (starts with https://).
     city: where the brand's head office is today.

     Blocks with [TODO] are PLACEHOLDERS: replace them with your posts.
     ------------------------------------------------------------------------------- */
  analyses: [
    {
      brand: "Golden Goose",
      city: "Milan",
      country: "Italy",
      lat: 45.4642,
      lng: 9.19,
      title: "The store itself has become a luxury product",
      insight: "E-commerce is splitting along income lines: the wealthy pay for time and story, everyone else pays for price and speed.",
      framework: "Experiential retail",
      url: "https://lnkd.in/p/e5gDV8R6"
    },
    {
      brand: "Communité",
      city: "Istanbul",
      country: "Turkey",
      lat: 41.0082,
      lng: 28.9784,
      title: "Can slow shopping work in London?",
      insight: "Boyner Group's concept store sells time, not products. In London, where everyone sells experience, it can only win with a point of view no one else has.",
      framework: "Manufactured vs earned value",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7518654419337584640/"
    },
    {
      brand: "Gucci vs Loro Piana",
      city: "Milan",
      country: "Italy",
      lat: 45.4642,
      lng: 9.19,
      title: "Aspirational sells who you want to become; quiet luxury serves who you already are",
      insight: "Gucci wants to be desired; Loro Piana doesn't need to be. Desire and luxury are not the same axis.",
      framework: "Aspirational vs quiet luxury",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7495420218912120833/"
    },
    {
      brand: "Polaroid",
      city: "Amsterdam",
      country: "Netherlands",
      lat: 52.3676,
      lng: 4.9041,
      title: "A trip to a moment your memory made better than it was",
      insight: "People buy Polaroid for a feeling, not image quality: memory polishes the past, and brands sell that edited past back to us.",
      framework: "Rosy retrospection",
      url: "https://lnkd.in/p/e9cKxRsB"
    },
    {
      brand: "Gore-Tex",
      city: "Newark, Delaware",
      country: "United States",
      lat: 39.6837,
      lng: -75.7497,
      title: "Borrowing trust makes you strong; depending on it makes you fragile",
      insight: "A brand inside a brand: one label removes all doubt, but if the ingredient grows bigger than the host, the host becomes a shell.",
      framework: "Ingredient branding",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7494722791410237440/"
    },
    {
      brand: "Liquid Death",
      city: "Santa Monica",
      country: "United States",
      lat: 34.0195,
      lng: -118.4912,
      title: "The product was never the point. The identity always was",
      insight: "You can't improve water, but you can change who you sell it to: Liquid Death sold plain water to the people wellness branding ignored.",
      framework: "Positioning",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7493925870747729920/"
    },
    {
      brand: "Patagonia",
      city: "Ventura",
      country: "United States",
      lat: 34.2746,
      lng: -119.229,
      title: "\"Don't buy this jacket\"",
      insight: "Patagonia sells a belief, not a jacket. A strong brand personality becomes a mirror: people buy the version of themselves it reflects.",
      framework: "Brand personality",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7493246326466588672/"
    },
    {
      brand: "Monzo",
      city: "London",
      country: "United Kingdom",
      lat: 51.5072,
      lng: -0.1276,
      title: "In a sea of blue, the orange one is the one you notice",
      insight: "Colours have no fixed meaning: when every tech brand is blue, the one that looks different, like Monzo's coral card, is the one people remember.",
      framework: "Von Restorff effect",
      url: "https://lnkd.in/p/eAgwpUxS"
    },
    {
      brand: "Maison Margiela",
      city: "Paris",
      country: "France",
      lat: 48.8566,
      lng: 2.3522,
      title: "What makes a brand rare is often what it refuses to do",
      insight: "Margiela's refusal of celebrity was its identity: trading it for a pop-star campaign may win attention but risks losing what made the house rare.",
      framework: "Brand dilution",
      url: "https://lnkd.in/p/eejTc7Ax"
    },
    {
      brand: "Roland Garros",
      city: "Paris",
      country: "France",
      lat: 48.8566,
      lng: 2.3522,
      title: "The strongest message is the one that was already there",
      insight: "\"Victory belongs to the most tenacious\" isn't decoration: slow clay makes it true. Wimbledon borrows its words; Roland Garros's grow out of the ground.",
      framework: "Brand storytelling",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7491180793067896832/"
    },
    {
      brand: "Apple & Red Bull",
      city: "Cupertino",
      country: "United States",
      lat: 37.323,
      lng: -122.0322,
      title: "Behind every strategy, there's psychology",
      insight: "If shoppers were rational, cheaper identical rivals would win. Apple and Red Bull win because people buy what a brand says about them.",
      framework: "Behavioural economics",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7490359485283282944/"
    },
    {
      brand: "Nude Project",
      city: "Barcelona",
      country: "Spain",
      lat: 41.3874,
      lng: 2.1686,
      title: "You can sell the feeling of belonging, or build the real thing",
      insight: "From €600 to a €26m brand in three years: founders as the face, unpaid culture, and events that turn customers into a tribe.",
      framework: "Manufactured vs earned value",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7490019041361920000/"
    },
    {
      brand: "Finisterre vs Stockholm Surf Club",
      city: "St Agnes, Cornwall",
      country: "United Kingdom",
      lat: 50.3123,
      lng: -5.2037,
      title: "A brand personality is a mirror",
      insight: "One surf brand leans on feeling, the other on function. Neither customer chooses rationally: each reaches for the personality that matches their own.",
      framework: "Brand personality",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7489300258770919424/"
    },
    {
      brand: "Wimbledon vs Supreme",
      city: "London",
      country: "United Kingdom",
      lat: 51.5072,
      lng: -0.1276,
      title: "What \"earned\" actually means",
      insight: "Manufactured scarcity is a decision, so a rival can copy it overnight. Earned scarcity takes decades. The test: could you copy it in a year?",
      framework: "Manufactured vs earned value",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7488926937583882240/"
    },
    {
      brand: "Wimbledon",
      city: "London",
      country: "United Kingdom",
      lat: 51.5072,
      lng: -0.1276,
      title: "The strongest kind of rare is the one you earn",
      insight: "By keeping only a handful of sponsors and no ads around the court, Wimbledon turns restraint into status: sponsors buy association, not exposure.",
      framework: "Manufactured vs earned value",
      url: "https://lnkd.in/p/et8HN9HZ"
    },
    {
      brand: "Supreme",
      city: "New York",
      country: "United States",
      lat: 40.7128,
      lng: -74.006,
      title: "The scarcity is the product",
      insight: "Supreme makes 100 shirts for 1,000 buyers. It works, but success kills it: once a brand is everywhere, it stops being rare.",
      framework: "Manufactured vs earned value",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7488185464911249408/"
    },
    {
      brand: "Stockholm Surf Club",
      city: "Stockholm",
      country: "Sweden",
      lat: 59.3293,
      lng: 18.0686,
      title: "Selling the life you can't reach",
      insight: "A surf brand from a city with no sea: its customers buy freedom. Status used to mean money; now it increasingly means time.",
      framework: "Status as time",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7487845824014659585/"
    }
  ]
};
