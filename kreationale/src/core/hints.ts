import type { Family, StepHints } from "./types";

/**
 * Authored hint text. Keys are step kinds, values are variants per rung.
 * Nudges carry no numbers and no method names. Concepts name the idea without
 * operands. Next-step hints give one move and stop.
 */
const LIBRARY: Record<string, StepHints> = {
  subtract: {
    nudge: [
      "What is being done to {v} on that side? Name the operations in the order they happen.",
      "Which number on the {v} side is not multiplying anything?",
      "Picture that side being built up from {v}, one operation at a time. Which operation came last?",
    ],
    concept: [
      "Inverse operations. The last thing done to {v} is the first thing to undo, and both sides get the same treatment.",
      "An equation stays balanced when both sides change in the same way. Clear the loose number before touching the coefficient.",
    ],
    next: [
      "Subtract {k} from both sides. What does the equation look like now?",
      "Take {k} away from each side, then write out the new equation.",
    ],
  },
  add: {
    nudge: [
      "What is being done to {v} on that side? Name the operations in the order they happen.",
      "Which number on the {v} side is not multiplying anything, and what sign does it carry?",
      "Picture that side being built up from {v}, one operation at a time. Which operation came last?",
    ],
    concept: [
      "Inverse operations. The last thing done to {v} is the first thing to undo, and both sides get the same treatment.",
      "An equation stays balanced when both sides change in the same way. Clear the loose number before touching the coefficient.",
    ],
    next: [
      "Add {k} to both sides. What does the equation look like now?",
      "Put {k} back on each side, then write out the new equation.",
    ],
  },
  divide: {
    nudge: [
      "{v} still has a number attached. How are they connected?",
      "What is the number in front of {v} doing to it?",
    ],
    concept: [
      "Multiplication is undone by division. Whatever multiplies {v} has to be divided out of both sides.",
      "A coefficient means several copies of {v}. Sharing both sides equally among those copies leaves a single one.",
    ],
    next: [
      "Divide both sides by {k}. What do you get for {v}?",
      "Divide each side by {k} and write down what {v} is on its own.",
    ],
  },
  multiply: {
    nudge: [
      "{v} is sitting on top of a number. What is that number doing to it?",
      "How is {v} tied to the number underneath it?",
    ],
    concept: [
      "Division is undone by multiplication. Whatever divides {v} has to be multiplied back on both sides.",
    ],
    next: [
      "Multiply both sides by {k}. What do you get for {v}?",
      "Multiply each side by {k} and write down what {v} is on its own.",
    ],
  },
  subtract_var: {
    nudge: [
      "{v} appears on both sides. What would let you deal with it in one place?",
      "Two terms contain {v}. Which one would you move, and why that one?",
    ],
    concept: [
      "Collect the unknown on one side. A term with {v} in it can be removed from both sides just like a plain number.",
    ],
    next: [
      "Subtract {term} from both sides so that {v} sits on one side only. What is the new equation?",
    ],
  },
  add_var: {
    nudge: [
      "{v} appears on both sides. What would let you deal with it in one place?",
      "Two terms contain {v}. Which one would you move, and why that one?",
    ],
    concept: [
      "Collect the unknown on one side. A term with {v} in it can be moved across by doing the opposite to both sides.",
    ],
    next: [
      "Add {term} to both sides so that {v} sits on one side only. What is the new equation?",
    ],
  },
  simplify: {
    nudge: [
      "Before anything crosses the equals sign, is each side as tidy as it can be?",
      "Look at the grouped part. What is still waiting to be multiplied out or gathered together?",
    ],
    concept: [
      "Distributive property, then like terms. Multiply out any brackets and gather terms of the same kind, one side at a time.",
    ],
    next: [
      "Expand any brackets and combine like terms on each side. Write the equation again once each side is down to a single {v} term and a single number.",
    ],
  },
  evaluate: {
    nudge: [
      "Which part of the expression has to be worked out before anything else?",
      "People who compute this in different orders can end up disagreeing. Which order is the agreed convention?",
    ],
    concept: [
      "Order of operations: grouping symbols first, then powers, then multiplication and division from left to right, then addition and subtraction from left to right.",
    ],
    next: [
      "Work out {sub} first, then rewrite the expression with that part replaced.",
      "Start with {sub}. Swap it for its value and write the expression again.",
    ],
  },
  evaluate_last: {
    nudge: [
      "The expression is nearly flat. What is still left to do?",
      "How many operations remain, and which numbers do they act on?",
    ],
    concept: [
      "Order of operations: grouping symbols first, then powers, then multiplication and division from left to right, then addition and subtraction from left to right.",
    ],
    next: [
      "A single operation is left. Carry it out on the numbers you have.",
    ],
  },
  evaluate_root: {
    nudge: [
      "Only the root sign is left. What question does a square root ask?",
    ],
    concept: [
      "A square root asks which number, multiplied by itself, gives the value under the root sign.",
    ],
    next: [
      "Only the square root is left. Find the number that gives the value under the root when it is multiplied by itself.",
    ],
  },
  common_denominator: {
    nudge: [
      "Can the two fractions be combined as they stand? What would have to match first?",
      "The pieces in each fraction are different sizes. What size could both be cut into?",
    ],
    concept: [
      "Fractions can only be added or subtracted when the pieces are the same size, which means a common denominator.",
    ],
    next: [
      "Use {L} as the common denominator. What does each fraction turn into?",
    ],
  },
  convert: {
    nudge: [
      "The denominators are about to change. What has to happen to each numerator so the fractions keep their value?",
    ],
    concept: [
      "Equivalent fractions. Multiplying the top and the bottom by the same number changes how a fraction looks and leaves its value alone.",
    ],
    next: [
      "Rewrite both fractions over {L}. Multiply the top and bottom of the first by {m1} and of the second by {m2}.",
    ],
  },
  combine: {
    nudge: [
      "The pieces are the same size now. What is left to do with them?",
    ],
    concept: [
      "With equal denominators only the numerators are combined. The denominator stays as it is.",
    ],
    next: [
      "Keep the denominator and {verb} the numerators. What fraction does that give?",
    ],
  },
  reduce: {
    nudge: [
      "Is that fraction in its lowest terms?",
    ],
    concept: [
      "A fraction is in lowest terms when the top and bottom share no common factor.",
    ],
    next: [
      "The top and bottom share a factor of {g}. Divide both by it.",
    ],
  },
  percent_decimal: {
    nudge: [
      "What does the percent sign mean if you read it literally?",
    ],
    concept: [
      "Percent means per hundred, so a percentage can be rewritten as a decimal before it is used.",
    ],
    next: [
      "Write {p}% as a decimal by dividing it by 100. What decimal is that?",
    ],
  },
  percent_of: {
    nudge: [
      "You have a decimal and a quantity. What does the word of ask you to do with them?",
    ],
    concept: [
      "In a percentage problem, of means multiply: a fraction of a quantity is that fraction times the quantity.",
    ],
    next: [
      "Multiply your decimal by {M}. What does that come to?",
    ],
  },
  percent_ratio: {
    nudge: [
      "Which number is the part and which is the whole?",
    ],
    concept: [
      "A percentage compares a part with a whole, written as the part divided by the whole.",
    ],
    next: [
      "Divide {A} by {B}. What decimal does that give?",
    ],
  },
  percent_scale: {
    nudge: [
      "You have a decimal. How does a decimal turn into a percentage?",
    ],
    concept: [
      "Percent means per hundred, so a decimal is rescaled to hundredths to read it as a percentage.",
    ],
    next: [
      "Multiply the decimal by 100. What percentage is that?",
    ],
  },
  standard_form: {
    nudge: [
      "Is everything on one side of the equation yet?",
    ],
    concept: [
      "Standard form. A quadratic is easiest to factor once nothing is left on the other side.",
    ],
    next: [
      "Move every term to the left so that nothing but a zero remains on the right. Write the equation again.",
    ],
  },
  factor: {
    nudge: [
      "Look at the constant term and at the coefficient of {v}. What kind of number pair would produce both?",
    ],
    concept: [
      "Factoring. A quadratic that starts with {v}\u00B2 splits into a pair of brackets whose numbers multiply to the constant term and add to the middle coefficient.",
    ],
    next: [
      "Find a pair of numbers that multiply to {c} and add to {b}. Use them to write the left side as a product of brackets.",
    ],
  },
  zero_product: {
    nudge: [
      "The left side is a product and the right side is nothing. What does that tell you about the things being multiplied?",
    ],
    concept: [
      "Zero product property. When factors multiply to nothing, at least one of them has to be nothing by itself.",
    ],
    next: [
      "Set each bracket equal to zero and solve the small equations that result.",
    ],
  },
  model_rate: {
    nudge: [
      "Which amount is counted once, and which amount repeats?",
      "What quantity is the question asking for? Give it a letter.",
    ],
    concept: [
      "A fixed amount plus a rate times the unknown equals the total.",
    ],
    next: [
      "Let {v} be the number of {unit}. Write the fixed amount plus the repeating amount times {v}, and set it equal to the total.",
    ],
  },
  model_perimeter: {
    nudge: [
      "If the width had a name, how would you write the length using that name?",
    ],
    concept: [
      "Perimeter adds every side. With the length written in terms of the width, the perimeter becomes an equation in a single unknown.",
    ],
    next: [
      "Let {v} be the width, so the length is {v} plus the extra amount. Write twice the sum of width and length and set it equal to the perimeter.",
    ],
  },
  model_ages: {
    nudge: [
      "If the younger age had a name, how would you write the older age?",
    ],
    concept: [
      "Both ages can be written with a single unknown, and their sum is known.",
    ],
    next: [
      "Let {v} be the younger age, so the older age is {v} plus the gap. Add the pair of expressions and set the sum equal to the total.",
    ],
  },
  model_pythagoras: {
    nudge: [
      "Which side is the hypotenuse, and what rule ties the sides of a right triangle together?",
    ],
    concept: [
      "Pythagorean theorem. The square of the hypotenuse equals the sum of the squares of the legs.",
    ],
    next: [
      "Write the hypotenuse as the square root of the sum of each leg squared, with the lengths filled in.",
    ],
  },
};

export function hintsFor(kind: string, vars: Record<string, string> = {}): StepHints {
  const entry = LIBRARY[kind];
  if (!entry) throw new Error(`No hints for step kind ${kind}`);
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_m, name: string) => vars[name] ?? "");
  return { nudge: entry.nudge.map(fill), concept: entry.concept.map(fill), next: entry.next.map(fill) };
}

/** Asked once the student has produced the answer. */
export const REFLECT: Record<Family, string[]> = {
  linear: [
    "Why did the loose number have to go before the coefficient?",
    "How could you check your value without redoing the algebra?",
  ],
  quadratic: [
    "Why does a product of zero let you split the equation into smaller ones?",
    "How could you check each solution without factoring again?",
  ],
  arithmetic: [
    "Which step would have changed the result if it had been done out of order?",
  ],
  fractions: [
    "Why can numerators be combined only after the denominators match?",
  ],
  percent: [
    "How would the method change if the percentage were larger than a hundred?",
  ],
  word: [
    "Which sentence in the story became which part of your equation?",
    "Does your value make sense when you read it back into the story?",
  ],
  geometry: [
    "Why does the rule only hold when the triangle has a right angle?",
  ],
};

/** Last-resort hints. No numbers, no method names, so they pass at every rung. */
export const FALLBACK: Record<Family, string> = {
  linear: "Look at everything attached to the unknown and decide which attachment was made last.",
  quadratic: "Look at how the terms relate to each other before changing anything.",
  arithmetic: "Decide which part of the expression has priority and deal with that part only.",
  fractions: "Compare the denominators and think about what size of piece would suit both.",
  percent: "Read the percent sign as a phrase in words and say what it tells you to do.",
  word: "Name the unknown quantity, then list what the story says about it.",
  geometry: "Decide which side is which before reaching for a rule.",
};
