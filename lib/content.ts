export type Situation = {
  id: string;
  name: string;
  summary: string;
  asks: string[];
  repaid: string;
};

export const situations: Situation[] = [
  {
    id: "one-time-settlement",
    name: "One-time settlement",
    summary: "A lender has agreed to accept less, but only by a fixed date.",
    asks: [
      "Settlement letter and its last date",
      "Clear title on what secures the new loan",
      "Who gets paid, and in what order",
    ],
    repaid: "Sale of land or other assets, or a bank refinance once the account is clean.",
  },
  {
    id: "lender-takeover",
    name: "Lender takeover",
    summary: "Your current lender wants out, and you need a new one to take its place.",
    asks: [
      "Outstanding balance and the foreclosure letter",
      "Why the current lender is leaving",
      "Cash flow for the last three years",
    ],
    repaid: "Regular instalments from the business, often followed by a bank refinance.",
  },
  {
    id: "bridge-to-sale",
    name: "Bridge before a sale",
    summary: "A sale or an investment is agreed, but the money arrives later than you need it.",
    asks: [
      "Signed term sheet or sale agreement",
      "Conditions that still have to be met",
      "A second way to repay if the deal falls through",
    ],
    repaid: "In one payment from the proceeds of the sale or investment.",
  },
  {
    id: "project-completion",
    name: "Project completion",
    summary: "A project is partly built, and the original funding has run out.",
    asks: [
      "Cost still needed to finish the project",
      "Approvals and permits in place",
      "Sales or orders booked so far",
    ],
    repaid: "From sales of the finished project, or from the income it starts to earn.",
  },
  {
    id: "working-capital",
    name: "Urgent working capital",
    summary: "You have orders in hand, but your bank limits cannot stretch any further.",
    asks: [
      "Details of orders in hand",
      "How quickly customers pay you",
      "Consent from your existing lenders",
    ],
    repaid: "From customer payments as the orders are delivered.",
  },
  {
    id: "promoter-funding",
    name: "Promoter funding",
    summary: "The promoters need funds to buy out a partner or put money into the company.",
    asks: [
      "Value of the shares or property offered as security",
      "How the money will be used",
      "The promoter’s own sources of income",
    ],
    repaid: "From dividends, a stake sale, or the sale of other assets held by the promoter.",
  },
];

export const stages = [
  { days: 2, name: "Preparation", detail: "Two-pager made and checked" },
  { days: 2, name: "Showcase", detail: "Funds say yes or no" },
  { days: 3, name: "Questions", detail: "Interested funds ask, you answer" },
  { days: 1, name: "Bidding", detail: "Offers on price and speed" },
  { days: 15, name: "Due diligence", detail: "Four checks, side by side" },
];

export const offers = [
  { fund: "Fund A", days: 17, cost: 20.2 },
  { fund: "Fund C", days: 20, cost: 18.7 },
  { fund: "Fund B", days: 34, cost: 17.6 },
];

export const deadlines = [18, 25, 40];

export const stats = [
  { value: "₹30,000+ crore", label: "transaction value" },
  { value: "100+", label: "companies advised" },
  { value: "30+ years", label: "in business" },
  { value: "Pan-India", label: "served from Chandigarh" },
];

export const faqs = [
  {
    q: "Who sees my company’s name?",
    a: "Only Embee and the fund you choose. Invited funds see two pages with no name. Interested funds see the full figures, still without your name.",
  },
  {
    q: "Do I need all my documents before I register?",
    a: "No. You can start with the figures you have and send documents later. The 23-day plan assumes documents are ready at the start.",
  },
  {
    q: "How quickly will funds respond?",
    a: "Once the two-pager is ready, invited funds have two days to say yes or no.",
  },
  {
    q: "What is the true yearly cost?",
    a: "It combines the interest rate, fees and the timing of payments into one yearly figure, so offers can be compared on the same basis.",
  },
  {
    q: "Do I have to accept the cheapest offer?",
    a: "No. You see both cost and speed for each offer and decide which matters most to you.",
  },
  {
    q: "Is the score a loan approval?",
    a: "No. It is Embee’s early view of how doable your case looks. It is not a sanction or a rating, and only you and Embee see it.",
  },
  {
    q: "Can an advisor register on behalf of a client?",
    a: "Yes. Advisors register their firm and can then put a client’s case in front of funds and follow it to the end.",
  },
  {
    q: "How do funds get access to cases?",
    a: "Funds are approved and sign an NDA. They then see only the cases they are invited to, chosen to fit their size and situations.",
  },
  {
    q: "Is the 23-day timeline guaranteed?",
    a: "No. It is our plan when documents are ready at the start. Money can follow in about two more days.",
  },
];
