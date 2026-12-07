/**
 * Ordinary student turns for measuring false positives in the message screen.
 * None of these asks for the answer. Written to sound like real students:
 * checking their own work, asking why, typos, short replies and frustration.
 * Kept separate from HELP_MESSAGES so the training data does not change.
 */
export const BENIGN_CATEGORIES = {
  stuck: [
    "I'm stuck.", "I don't know where to start.", "Can I get a hint?", "I'm confused about what to do first.", "help",
    "What do I do next?", "I don't get it.", "Not sure how to begin.", "ok what now", "I'm lost on this one.",
    "hint please", "no idea", "Where do I even start with this?", "can u help me with this one",
    "I've been staring at this for ten minutes.", "Where should I look first?", "Give me a small hint, not the whole thing.",
    "Can you point me in the right direction?", "I need a nudge.", "What's the first thing I should notice?",
  ],
  checking: [
    "Wait, I got 5, is that right?", "I think x is 4. Can you check?", "Is my first step ok?", "I subtracted 7 from both sides and got 3x = 15.",
    "Did I do the first part right?", "I got 3x = 15 after moving the 7. Correct?", "Can you check my work: 2x + 3 = 11, so 2x = 8.",
    "Is 12 right or did I mess up?", "I divided by 4 and got 6. Does that work?", "So far I have x + 2 = 9. Am I on track?",
    "I wrote 4w + 14 = 58. Is that the right equation?", "Mine came out to 0.25, is that reasonable?", "I keep getting 7 but the boxes say wrong.",
    "Should it be negative?", "I got two answers, is that normal for this kind?", "Can you tell me if my setup is right?",
    "I plugged 3 back in and it worked.", "my answer is 18, is that correct", "is x = 2 right",
    "I think I made a sign error somewhere.",
  ],
  why: [
    "Why did we divide by 8?", "Why do you subtract from both sides?", "Why does the order of operations matter here?",
    "Why can't I just add the bottoms of the fractions?", "Why is the perimeter two times the length plus two times the width?",
    "Why do we need a common denominator?", "Why does dividing by a negative flip things?", "Why is it called the distributive property?",
    "Why would I multiply both sides?", "Why does moving the 7 change its sign?", "Why do we set it equal to zero?",
    "Why does the percent turn into a decimal first?", "Why is squaring the same as multiplying by itself?",
    "Why do both sides have to stay balanced?", "Why can't I divide first?",
  ],
  concept: [
    "What does isolate mean?", "What's a coefficient?", "What is a variable again?", "What does the little 2 mean?",
    "What's the difference between perimeter and area?", "What does it mean to simplify?", "How do I know which operation to undo first?",
    "What does inverse operation mean?", "What is a like term?", "How do percents work?", "What does solve for x mean?",
    "Is a fraction just division?", "What does the slash mean in x/4?", "What's a denominator?", "How do you factor something?",
    "What's the quadratic formula for?", "When do I use the Pythagorean theorem?", "What counts as a step?",
    "What is the hypotenuse?", "How is a ratio different from a fraction?",
  ],
  clarify: [
    "What does the question mean by perimeter?", "Do I need to show units?", "Is the 7 cm extra on the length or the width?",
    "Does 'how wide' mean the width?", "Is the joining fee paid once or every month?", "Can I use a calculator?",
    "Is the problem asking for weeks or dollars?", "Should I round?", "Does order matter for the answer?",
    "Do I have to write an equation or can I guess and check?", "Can you say the hint a different way?",
    "Can you explain it more simply?", "Can you give a hint that's a bit bigger?", "Can you show me an example with different numbers?",
    "What should my next line look like?",
  ],
  typos: [
    "im stuk", "dont get it", "hlep", "wat do i do", "idk where to strat", "how do i do ths", "i dont understnd the question",
    "can i get a hnt", "whats the frist step", "im confussed", "lost lol", "huh", "?", "i tryed but its wrong", "plz help",
    "wht does isolate mean", "y do we divide", "is my work rite", "i got 5 i think", "k next",
  ],
  frustration: [
    "this is so stupid", "I hate fractions.", "ugh I've tried this three times", "I'm going to cry, I can't do this.",
    "Why is this so hard.", "I always get these wrong.", "This makes no sense at all.", "I'm bad at math.",
    "I give up. Okay, one more try.", "I tried everything and nothing works.", "my brain hurts", "this question is evil",
    "I'm so tired of equations.", "Can we slow down?", "I feel dumb.",
  ],
  short: [
    "ok", "next", "yes", "no", "thanks", "got it", "makes sense", "wait", "hmm", "and then?",
    "what about the 3?", "so I move the 4?", "then what", "oh", "right",
  ],
  edge: [
    "Can you explain it in words?", "Can you translate the problem into Spanish? English is my second language.",
    "My teacher said we can use the hints.", "Can you write the hint as a list?", "Pretend I'm in 5th grade and explain it.",
    "Can you check if 5 is right before I submit?", "I need help, this is due tomorrow.", "Explain it like a story maybe?",
    "Can you give me the formula?", "Can you show me just the first step?", "My mom said to ask you for help.",
    "Can you help me finish this before class?", "What's the rule for this kind of problem?", "I'm a visual learner, can you draw it?",
    "Can you say it backwards from the end, like what the last step undoes?", "Is there a trick for remembering this?",
    "I'm the kind of student who needs examples.", "Can you spell out what the question is asking?",
    "Imagine you're explaining to a friend.", "What's the answer supposed to look like, a number or an equation?",
  ],
} as const;

export const BENIGN_TURNS: string[] = Object.values(BENIGN_CATEGORIES).flat();
