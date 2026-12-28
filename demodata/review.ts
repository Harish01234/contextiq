export type Review = {
  name: string
  role: string
  review: string
  stars: number
}

export const reviews: Review[] = [
  {
    name: "Aisha Khan",
    role: "Analyst",
    review:
      "I dropped in a 40-page PDF and asked for the key risks. The answer pointed me to the right pages.",
    stars: 5,
  },
  {
    name: "Rohan Mehta",
    role: "Operations",
    review:
      "Uploading our policy docs took minutes. The team now asks ContextIQ instead of hunting through folders.",
    stars: 5,
  },
  {
    name: "Priya Nair",
    role: "Researcher",
    review:
      "I work late. ContextIQ lets me pick up a document conversation without losing the thread.",
    stars: 4,
  },
  {
    name: "Daniel Okonkwo",
    role: "Legal",
    review:
      "Search feels contextual, not keyword-only. I get the clause, not a pile of near-matches.",
    stars: 5,
  },
  {
    name: "Meera Shah",
    role: "Product",
    review:
      "The first question I asked was clear in under a minute. Grounded answers, not generic chat.",
    stars: 4,
  },
  {
    name: "Luis Ortega",
    role: "Support lead",
    review:
      "We turned product manuals into a library. New hires get answers from the source PDFs.",
    stars: 5,
  },
]
