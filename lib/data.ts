// Edit projects here. Prices in AED. `plan` is a key from `plans` below.
export type PlanKey = "6040" | "8020" | "post";
export type Project = {
  name: string; area: string; type: "Apartments" | "Townhouses" | "Villas"; beds: string; size: string;
  price: number; handover: string; plan: PlanKey; img: string; text: string;
};

export const projects: Project[] = [
  { name: "Marina Crest", area: "Dubai Marina", type: "Apartments", beds: "1 to 3", size: "720 to 1,640 sq ft", price: 1850000, handover: "Q2 2029", plan: "6040", img: "marina", text: "Waterfront apartments a short walk from the promenade, with a shared pool deck and gym." },
  { name: "Canal House", area: "Business Bay", type: "Apartments", beds: "Studio to 2", size: "430 to 1,180 sq ft", price: 1200000, handover: "Q4 2028", plan: "8020", img: "bay", text: "Compact city homes close to Downtown, planned with both residents and landlords in mind." },
  { name: "Lagoon Villas", area: "Dubai South", type: "Villas", beds: "4 to 5", size: "3,300 to 4,600 sq ft", price: 4900000, handover: "Q4 2029", plan: "8020", img: "villa-white", text: "Detached villas with private pools and roof terraces in a new master community." },
  { name: "The Courtyard", area: "Jumeirah Village Circle", type: "Apartments", beds: "Studio to 2", size: "390 to 1,050 sq ft", price: 750000, handover: "Q3 2028", plan: "post", img: "jvc", text: "A mid-rise building around a planted courtyard, with payments that continue after you move in." },
  { name: "Parkside Row", area: "Dubai Hills Estate", type: "Townhouses", beds: "3 to 4", size: "2,100 to 2,750 sq ft", price: 3400000, handover: "Q1 2029", plan: "6040", img: "townhouse", text: "Family townhouses with private gardens, near the park, schools and golf course." },
  { name: "Frond Residences", area: "Palm Jumeirah", type: "Villas", beds: "5 to 6", size: "6,200 to 8,400 sq ft", price: 9800000, handover: "Q2 2030", plan: "6040", img: "villa-pool", text: "A small collection of large villas with full-height glazing and a pool beside the living rooms." },
];

export const plans: Record<PlanKey, { name: string; note: string }> = {
  "6040": { name: "60/40", note: "60% before handover, 40% on handover" },
  "8020": { name: "80/20", note: "80% before handover, 20% on handover" },
  post: { name: "Post-handover", note: "40% paid over two years after you get the keys" },
};

export type Currency = "AED" | "USD";
const USD = 3.6725; // fixed AED to USD peg
export const money = (n: number, cur: Currency = "AED") =>
  `${cur} ${Math.round(cur === "USD" ? n / USD : n).toLocaleString("en-US")}`;

export const steps = [
  { title: "Consultation", img: "lounge", text: "We talk through your budget, your timing, and whether you want to live in the home, let it or resell." },
  { title: "Selection", img: "garden", text: "You get a shortlist of premium residential projects, with floor plans, locations and payment terms side by side." },
  { title: "Booking", img: "bay", text: "We reserve your unit, check the paperwork with you and arrange the first payment to the developer." },
  { title: "Purchase and handover", img: "villa-pool", text: "We follow up on the sales agreement, registration, instalment dates and final inspection, until you hold the keys." },
];

export const reasons = [
  { title: "Early access", text: "Exclusive offers on new projects, while the widest choice of units is still open." },
  { title: "Less capital up front", text: "Stage payments let you secure a unit with a deposit and pay the rest over time." },
  { title: "Foreign ownership", text: "Buyers of any nationality can own freehold property in Dubai’s designated areas." },
  { title: "Plain advice on risk", text: "Prices and rents can fall and completion can slip. We cover both before you commit." },
];

export const faqs = [
  { q: "What does off-plan mean?", a: "You buy directly from the developer before the building is finished, often before work starts. You pay in stages and receive the home at handover." },
  { q: "How is my money protected?", a: "Dubai law requires developers selling off-plan to hold buyers’ payments in a regulated escrow account for that project. We show you the project’s registration before you pay." },
  { q: "Can I buy if I live outside the UAE?", a: "Yes. Non-residents can buy in designated freehold areas, and much of the process can be completed remotely." },
  { q: "What costs come on top of the price?", a: "The main one is the Dubai Land Department registration fee, set at 4% of the price, plus administration charges. Some developers cover part of it as a launch offer. After handover you pay annual service charges." },
];

export const services = [
  { title: "Residential Properties", img: "villa-white", text: "Apartments & villas tailored to your lifestyle." },
  { title: "Plots", img: "plots", text: "Land opportunities for investors & developers." },
  { title: "Hotels", img: "hotels", text: "Premium hospitality investments in prime locations." },
  { title: "Retail Space", img: "retail", text: "Shops & outlets designed for business success." },
  { title: "Office Spaces", img: "offices", text: "Flexible and modern spaces for businesses of all sizes." },
  { title: "Buildings", img: "buildings", text: "Complete projects offering scale & long-term returns." },
];

export const office = {
  phone: "+971 4 529 3974",
  email: "info@primedale.ae",
  lines: ["Office 802, 8th Floor, The Court Tower", "Business Bay, Dubai, United Arab Emirates"],
  within: "Located in The Bayswater by Omniyat",
  map: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Primedale Properties, The Court Tower, Business Bay, Dubai"),
};

// Paste the full profile links, and the WhatsApp number with its country code. Empty ones show an icon that does nothing.
export const social = { instagram: "https://www.instagram.com/primdaleproperties/", x: "", linkedin: "", whatsapp: "" };
