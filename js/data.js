const CATEGORIES = [
  {
    slug: "furniture",
    name: "Furniture",
    blurb: "Seating and tables made to stay in the room.",
    tone: "#e4d3bc",
    ink: "#6a4324",
  },
  {
    slug: "lighting",
    name: "Lighting",
    blurb: "Lamps that keep the evening unhurried.",
    tone: "#f3ddb0",
    ink: "#8a5a16",
  },
  {
    slug: "textiles",
    name: "Textiles",
    blurb: "Linen and wool with a soft hand.",
    tone: "#d7e3d6",
    ink: "#2f4636",
  },
  {
    slug: "ceramics",
    name: "Ceramics",
    blurb: "Stoneware for the table, every day.",
    tone: "#f4d2c6",
    ink: "#8d3d2c",
  },
  {
    slug: "accessories",
    name: "Accessories",
    blurb: "Small goods that finish a room.",
    tone: "#e6dfd4",
    ink: "#1b1916",
  },
];

let PRODUCTS = [
  {
    id: "oak-lounge",
    name: "Oak Lounge Chair",
    price: 420,
    cat: "furniture",
    badge: "New",
    shape: "chair",
    blurb: "A low seat in white oak with oatmeal linen.",
    description:
      "The lounge chair sits close to the floor, with a steam-bent oak frame and a single loose cushion. It is built for long reading afternoons and rooms that do not need extra decoration.",
    specs: ["White oak frame", "Oatmeal linen cushion", "Seat height 16 in", "Made to order, 3 weeks"],
  },
  {
    id: "linen-cover",
    name: "Linen Daybed Cover",
    price: 128,
    cat: "textiles",
    badge: "",
    shape: "fold",
    blurb: "Stonewashed linen that softens with every wash.",
    description:
      "A generous cover cut from European flax linen. The stone wash takes the crispness out, so it drapes instead of standing up. Use it on a daybed, or fold it at the foot of a bed.",
    specs: ["100% European linen", "Stonewashed", "90 × 100 in", "Machine wash cold"],
  },
  {
    id: "pourer",
    name: "Ceramic Pourer",
    price: 64,
    cat: "ceramics",
    badge: "Bestseller",
    shape: "vessel",
    blurb: "A small jug with a sure spout, glazed in clay red.",
    description:
      "Thrown in small batches and glazed by hand. The spout pours without a drip, and the handle stays comfortable when the jug is full. It holds about two cups.",
    specs: ["Stoneware", "Satin glaze", "Holds 16 oz", "Dishwasher safe"],
  },
  {
    id: "arc-lamp",
    name: "Arc Floor Lamp",
    price: 310,
    cat: "lighting",
    badge: "",
    shape: "lamp",
    blurb: "A linen shade on a slim blackened-steel arc.",
    description:
      "The arm reaches over a sofa or reading chair without a table in the way. The shade is linen over a polymer frame, and the stem is powder-coated steel with a weighted round base.",
    specs: ["Blackened steel", "Linen shade", "Height 62 in", "E26 bulb, not included"],
  },
  {
    id: "wool-throw",
    name: "Moss Wool Throw",
    price: 96,
    cat: "textiles",
    badge: "",
    shape: "fold",
    blurb: "A dense merino throw in a muted garden green.",
    description:
      "Woven from merino and a little recycled nylon so it holds its shape. The color is closer to moss than to emerald, and the fringe is short on purpose.",
    specs: ["Merino wool blend", "50 × 70 in", "Dry clean or gentle wool wash", "Short fringe"],
  },
  {
    id: "bowl-set",
    name: "Stoneware Bowl Set",
    price: 78,
    cat: "ceramics",
    badge: "Set of 4",
    shape: "vessel",
    blurb: "Four everyday bowls with a speckled oatmeal glaze.",
    description:
      "Sized for soup, noodles, or a large piece of fruit. The foot is unglazed so the bowls stack without skating across the shelf.",
    specs: ["Set of 4", "Speckled oatmeal glaze", "Diameter 6.5 in", "Microwave and dishwasher safe"],
  },
  {
    id: "side-table",
    name: "Walnut Side Table",
    price: 245,
    cat: "furniture",
    badge: "",
    shape: "table",
    blurb: "A round top on three tapered walnut legs.",
    description:
      "Cut from solid walnut with a low-sheen oil finish. The top is wide enough for a lamp and a book, and the legs splay just enough to feel planted.",
    specs: ["Solid walnut", "Oil finish", "Diameter 18 in", "Height 20 in"],
  },
  {
    id: "task-light",
    name: "Brass Task Light",
    price: 165,
    cat: "lighting",
    badge: "",
    shape: "lamp",
    blurb: "An adjustable brass arm for a desk or nightstand.",
    description:
      "The joints hold their angle without a set screw you have to fight. Brass will darken where hands touch it. Leave it, or polish it back.",
    specs: ["Unlacquered brass", "Adjustable arm", "Inline switch", "LED bulb included"],
  },
  {
    id: "tote",
    name: "Canvas Market Tote",
    price: 48,
    cat: "accessories",
    badge: "",
    shape: "bag",
    blurb: "Heavy canvas with vegetable-tanned leather handles.",
    description:
      "A market bag that stands open on its own. The base is reinforced, and the handles are long enough to sit on a shoulder while your hands are full.",
    specs: ["18 oz canvas", "Leather handles", "Interior pocket", "14 × 16 × 6 in"],
  },
  {
    id: "tray",
    name: "Honestone Tray",
    price: 72,
    cat: "accessories",
    badge: "",
    shape: "tray",
    blurb: "A shallow stone-composite tray with a soft rim.",
    description:
      "Cast from a stone composite that feels cool and quiet. Use it for keys by the door, or for a small breakfast that should not wander.",
    specs: ["Stone composite", "Cork feet", "12 × 8 in", "Wipe clean"],
  },
  {
    id: "bench",
    name: "Slatted Entry Bench",
    price: 390,
    cat: "furniture",
    badge: "Limited",
    shape: "bench",
    blurb: "Ash slats on a blackened steel frame.",
    description:
      "Designed for an entry, the end of a bed, or under a window. The slats are spaced so a cushion can sit without sliding, and the frame knocks down with one tool.",
    specs: ["White ash", "Blackened steel", "Width 48 in", "Height 17 in"],
  },
  {
    id: "globe",
    name: "Opal Pendant Globe",
    price: 220,
    cat: "lighting",
    badge: "",
    shape: "globe",
    blurb: "A hand-blown opal glass globe on a linen cord.",
    description:
      "The glass is thick enough to hide the bulb and thin enough to glow warm. Hang it alone over a table, or in a pair over a kitchen island.",
    specs: ["Hand-blown opal glass", "Linen-covered cord", "Diameter 10 in", "Hardwire, canopy included"],
  },
];

function categoryBySlug(slug) {
  return CATEGORIES.find((category) => category.slug === slug);
}

function productById(id) {
  return PRODUCTS.find((product) => product.id === id);
}
