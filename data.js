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
    analyses: "My LinkedIn brand analyses, each pinned to the brand's home city."
  },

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
      dates: "2018 – 2022",
      text: "",
      points: [],
      quote: null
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
        source: "from a recommendation letter"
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
      text: "Alongside my MSc, I work part-time in Bournemouth:",
      points: [
        "Receptionist at The Royal Bath Hotel",
        "Salesperson for Glow & Scent, a luxury candle brand, at the Bournemouth Christmas market"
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
      framework: "",
      url: "https://lnkd.in/p/e5gDV8R6"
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
      brand: "Monzo",
      city: "London",
      country: "United Kingdom",
      lat: 51.5072,
      lng: -0.1276,
      title: "In a sea of blue, the orange one is the one you notice",
      insight: "Colours have no fixed meaning: when every tech brand is blue, the one that looks different, like Monzo's coral card, is the one people remember.",
      framework: "Von Restorff effect",
      url: "https://lnkd.in/p/eAgwpUxS"
    }
  ]
};
