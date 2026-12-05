AIM.registerModule({
  "id": "m00",
  "title": "Start here",
  "summary": "Choose your own pace through machine learning, mathematical foundations and algorithms. Read a lesson, experiment in the interactive lab, explain the idea in your own words and revisit it with spaced repetition.",
  "objectives": [
    "Navigate the lessons, interactive lab, practice questions and review cards",
    "Use retrieval practice and spaced repetition to build durable understanding",
    "Use Iranian PhD exam past questions as optional worked practice",
    "Apply conditional probability to a concrete worked example"
  ],
  "lessons": [
    {
      "id": "m00-l01",
      "title": "Build your own learning loop",
      "minutes": 12,
      "topics": [],
      "html": "<p>This is a self-learning workspace for <strong>machine learning and algorithms</strong>. Follow a learning path or explore the topic you need today. Mathematics, model building, evaluation and computer science connect throughout the course.</p>\n<h2>Understand, experiment, retrieve</h2><ol><li><strong>Understand:</strong> read one lesson and work through its examples with pencil and paper.</li><li><strong>Experiment:</strong> change the inputs in an interactive lab and predict the result before you run it.</li><li><strong>Retrieve:</strong> close the explanation, answer the self-check and explain the concept in your own words.</li><li><strong>Revisit:</strong> return to difficult ideas with spaced review cards.</li></ol>\n<h2>Find your way</h2><ul><li><strong>Modules:</strong> concepts, formulas, worked examples and self-checks.</li><li><strong>Lab:</strong> interactive experiments that make abstract behavior visible.</li><li><strong>Practice:</strong> Iranian PhD exam past questions, with the original Solar Hijri year and question number retained.</li><li><strong>Cards:</strong> short retrieval prompts scheduled by spaced repetition.</li><li><strong>Learning path:</strong> suggested sessions that you can stretch over as much time as you need.</li></ul>\n<p>Your progress is saved in this browser. Export a backup from settings when you want to move it to another device. No account is required.</p>",
      "keyPoints": [
        "Follow a concept from explanation to experiment to retrieval",
        "A practice score helps choose what to revisit; it is not the goal of the course",
        "Progress is saved in the current browser"
      ],
      "videos": [],
      "examQuestions": [],
      "check": [
        {
          "type": "mcq",
          "q": "Which sequence supports active self-learning?",
          "options": [
            "Read everything once, then stop",
            "Read an explanation, predict an experiment, answer from memory, revisit later",
            "Memorize answer letters without checking the reasoning",
            "Skip every topic that feels unfamiliar"
          ],
          "answer": 1,
          "explain": "Connecting an explanation to a prediction and retrieval practice strengthens understanding."
        }
      ]
    },
    {
      "id": "m00-l02",
      "title": "Use spaced repetition at your own pace",
      "minutes": 10,
      "topics": [],
      "html": "<p>The learning path is a suggested sequence of sessions. <strong>There is no deadline:</strong> split a long session across several days or return to a prerequisite whenever you need it.</p><h2>A sustainable session</h2><ul><li>Begin with a short review of cards due.</li><li>Study one manageable section and reproduce a worked example.</li><li>Try its self-check and one or two past questions.</li><li>Write down the idea behind any mistake.</li></ul><h2>Rate what you can recall</h2><p><strong>Again</strong> means you could not recall the answer. <strong>Hard</strong> means you recalled it with effort. <strong>Good</strong> means a correct, reasoned answer. <strong>Easy</strong> means you can explain it confidently. The review system uses these ratings to schedule another attempt.</p><div class=\"callout key\"><p>A little retrieval on several days is usually more useful than repeatedly rereading the same explanation in one sitting. Use your ratings honestly so difficult concepts return sooner.</p></div>",
      "keyPoints": [
        "Treat the suggested path as a flexible sequence",
        "Recall before revealing an answer",
        "Rate your reasoning honestly"
      ],
      "videos": [],
      "examQuestions": [],
      "check": [
        {
          "type": "mcq",
          "q": "You recognize an answer when it is revealed but could not recall it yourself. Which review rating is appropriate?",
          "options": [
            "Easy",
            "Good",
            "Again",
            "Never review it"
          ],
          "answer": 2,
          "explain": "Recognition after revealing is different from retrieval; choose Again so the prompt returns sooner."
        }
      ]
    },
    {
      "id": "m00-l03",
      "title": "Learn from past questions",
      "minutes": 12,
      "topics": [],
      "html": "<p>The practice collection contains <strong>Iranian PhD exam past questions</strong>. They are an optional way to test transferable ideas in probability, model evaluation, neural networks, data structures and algorithms. This app is organized around learning those ideas.</p><h2>Keep the reasoning</h2><ol><li>Read the task and identify the concept it tests.</li><li>Write your prediction or intermediate calculations before viewing choices.</li><li>Commit to an answer, then open the worked guide.</li><li>Explain why each alternative fails.</li><li>Return to the linked lesson or lab if the reasoning is incomplete.</li></ol><h2>Read the labels</h2><p>Each item retains its source year in the <strong>Solar Hijri calendar</strong> and original question number. Stems and choices are shown in English. A worked guide may note ambiguity in an original item; use that as a chance to distinguish the intended answer from a precise mathematical statement.</p><p>Optional timed practice uses a configurable marking scheme. For learning, prioritize understanding each mistake and improving the method you would use on a new problem.</p>",
      "keyPoints": [
        "Practice the concept, not the answer letter",
        "Source year and question number identify the original item",
        "Review the reasoning behind correct and incorrect alternatives"
      ],
      "videos": [],
      "examQuestions": [],
      "check": [
        {
          "type": "tf",
          "q": "Getting an answer right is enough even if you cannot explain why the alternatives fail.",
          "answer": false,
          "explain": "Explaining the alternatives helps reveal whether you understand the concept and can transfer it to a new problem."
        }
      ]
    },
    {
      "id": "m00-l04",
      "title": "Worked example: probability after a positive signal",
      "minutes": 20,
      "topics": [
        "FND-01",
        "FND-02"
      ],
      "html": "<p>A quality-control detector flags defective parts. It identifies 90% of defective parts (<strong>sensitivity</strong>) and correctly passes 95% of sound parts (<strong>specificity</strong>). Only 1% of all parts are defective.</p><h2>Start with counts</h2><p>Among 1,000 parts, 10 are defective and 990 are sound. The detector flags 9 defective parts and incorrectly flags \\(0.05\\times990=49.5\\) sound parts in expectation.</p><table class=\"data\"><thead><tr><th></th><th>Defective</th><th>Sound</th></tr></thead><tbody><tr><td>Flagged</td><td>9</td><td>49.5</td></tr><tr><td>Passed</td><td>1</td><td>940.5</td></tr></tbody></table><p>So the probability that a flagged part is defective is</p>\\[P(D\\mid +)=\\frac{9}{9+49.5}\\approx0.154.\\]<h2>The general calculation</h2>\\[P(D\\mid+)=\\frac{P(+\\mid D)P(D)}{P(+\\mid D)P(D)+P(+\\mid\\neg D)P(\\neg D)}.\\]<div class=\"callout key\"><p>The positive-signal probability depends on the base rate. Sensitivity is \\(P(+\\mid D)\\); the question asks for \\(P(D\\mid+)\\). These conditionals are different.</p></div><p>Try the <a href=\"#/lab/bayes-test\">Bayes lab</a>, predict what happens when the base rate increases, then check your prediction. Continue with <a href=\"#/m/m01\">mathematics and statistics</a> for the full treatment.</p>",
      "keyPoints": [
        "Conditioning reverses the question you ask",
        "A low base rate can produce many false positives",
        "Counts and the probability formula give the same answer"
      ],
      "videos": [],
      "examQuestions": [],
      "check": [
        {
          "type": "numeric",
          "q": "At 1% prevalence, 90% sensitivity and 95% specificity, what proportion of positive signals are true positives? Give two decimal places.",
          "answer": 0.15,
          "tolerance": 0.01,
          "explain": "9 true positives and 49.5 false positives give 9/58.5 ≈ 0.154."
        },
        {
          "type": "tf",
          "q": "Sensitivity equals the probability that a positive signal is a true positive.",
          "answer": false,
          "explain": "Sensitivity is P(+ | D); the probability after observing a positive signal is P(D | +)."
        }
      ]
    }
  ],
  "flashcards": [
    {
      "id": "m00-f02",
      "front": "What do Again and Hard do to a card?",
      "back": "<strong>Again</strong>: back to box 1, repeated later in the same session. <strong>Hard</strong>: stays in its box, due tomorrow.",
      "topics": []
    },
    {
      "id": "m00-f03",
      "front": "Under +1 / −1/3 / 0 marking, what is the expected mark of a blind guess among four options?",
      "back": "Zero: \\(\\tfrac{1}{4} \\times 1 - \\tfrac{3}{4} \\times \\tfrac{1}{3} = 0\\). Eliminate one option confidently and it becomes \\(+\\tfrac{1}{9}\\).",
      "topics": []
    },
    {
      "id": "m00-f05",
      "front": "Define PPV and NPV. Which way do they move when prevalence rises?",
      "back": "PPV \\(= \\dfrac{TP}{TP + FP}\\), NPV \\(= \\dfrac{TN}{TN + FN}\\). As prevalence rises, PPV rises and NPV falls.",
      "topics": []
    },
    {
      "id": "m00-f06",
      "front": "Positive likelihood ratio: formula, and how to use it.",
      "back": "\\(\\text{LR}+ = \\dfrac{\\text{sens}}{1 - \\text{spec}}\\). Post-test odds = pre-test odds × LR+, with odds \\(= p / (1 - p)\\).",
      "topics": []
    },
    {
      "id": "m00-f07",
      "front": "Sensitivity 90%, specificity 80%, prevalence 10%: PPV?",
      "back": "Per 1,000: 90 true positives, 180 false positives, so \\(90 / 270 = 1/3 \\approx 33\\%\\).",
      "topics": []
    },
    {
      "id": "m00-f08",
      "front": "What is the base-rate fallacy?",
      "back": "Reading \\(P(+ \\mid \\text{disease})\\) (sensitivity) as \\(P(\\text{disease} \\mid +)\\) (PPV), ignoring how rare the disease is.",
      "topics": []
    }
  ],
  "glossary": [
    {
      "term": "Sensitivity",
      "def": "The proportion of people with the disease who test positive: TP / (TP + FN). Also called recall or the true positive rate."
    },
    {
      "term": "Specificity",
      "def": "The proportion of people without the disease who test negative: TN / (TN + FP). 1 − specificity is the false positive rate."
    },
    {
      "term": "PPV",
      "def": "Positive predictive value: the probability of disease given a positive test, TP / (TP + FP). Depends on prevalence. In machine learning it is called precision."
    },
    {
      "term": "NPV",
      "def": "Negative predictive value: the probability of no disease given a negative test, TN / (TN + FN). Falls as prevalence rises."
    },
    {
      "term": "Likelihood ratio",
      "def": "How much a test result changes the odds of disease. LR+ = sensitivity / (1 − specificity); LR− = (1 − sensitivity) / specificity. Post-test odds = pre-test odds × LR."
    },
    {
      "term": "Pre-test probability",
      "def": "The probability of disease before the test result is known; for a screened population, the prevalence."
    },
    {
      "term": "Base-rate fallacy",
      "def": "Ignoring prevalence when interpreting a test, typically by mistaking sensitivity for the probability of disease after a positive result."
    },
    {
      "term": "Leitner system",
      "def": "A spaced-repetition scheme in which cards move up a box when recalled and back to box 1 when forgotten; higher boxes are reviewed less often."
    },
    {
      "term": "Spaced repetition",
      "def": "Reviewing material at increasing intervals, just before it would be forgotten; far more efficient than massed rereading."
    }
  ],
  "cheatsheet": "<h2>Your learning loop</h2><p>Read a concept, predict an experiment, retrieve the answer, explain a mistake and revisit it later.</p><h2>Conditional probability</h2><p>P(A | B) and P(B | A) answer different questions. Include the base rate when interpreting a positive signal.</p>",
  "answerGuides": {
    "1403-086": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "Per 1,000 women: 100 have the disease, 900 do not",
        "True positives = 0.90 × 100 = 90; false positives = 0.20 × 900 = 180",
        "PPV = 90 / (90 + 180) = 1/3 ≈ 33%"
      ],
      "model": "<p><strong>D (33%) is correct.</strong> Imagine 1,000 pregnant women. With 10% prevalence, 100 have gestational diabetes and 900 do not. The algorithm flags 90% of the 100 (90 true positives) and, because its specificity is 80%, also 20% of the 900 (180 false positives). Of the 270 positives, 90 have the disease: \\(90/270 = 1/3 \\approx 33\\%\\).</p>\n<p>The other three options all exceed 50%, which would need more true positives than false positives. With 10% prevalence the false positives (18% of everyone tested) outnumber the true positives (9%) two to one, so none of them can be right.</p>",
      "mistakes": [
        "Anchoring on the sensitivity (90%): the base-rate fallacy",
        "Using specificity instead of 1 − specificity for the false positives",
        "Forgetting that the healthy group is nine times larger than the diseased group"
      ],
      "lessons": [
        "m00-l04",
        "m01-l02"
      ]
    },
    "1403-082": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Let the risk in non-smokers be r; in smokers it is 21r",
        "P(cancer and smoker) = 0.1 × 21r = 2.1r; P(cancer and non-smoker) = 0.9 × r = 0.9r",
        "P(smoker | cancer) = 2.1r / (2.1r + 0.9r) = 2.1 / 3.0 = 0.7"
      ],
      "model": "<p><strong>A (0.7) is correct.</strong> Call the lung-cancer risk of a non-smoking woman \\(r\\); a smoker's risk is \\(21r\\). Of all women, 10% smoke, so the share who are smokers <em>with</em> cancer is \\(0.1 \\times 21r = 2.1r\\), and the share who are non-smokers with cancer is \\(0.9 \\times r = 0.9r\\). Among women with cancer, the fraction who smoke is</p>\n\\[ P(\\text{smoker} \\mid \\text{cancer}) = \\frac{2.1r}{2.1r + 0.9r} = \\frac{2.1}{3.0} = 0.7. \\]\n<p>The unknown \\(r\\) cancels, which is why the question can be answered without it. Option D (0.3) is the probability that she does <em>not</em> smoke. Option B (0.9) is near what you get by ignoring the 10% base rate: \\(21/22 \\approx 0.95\\) would be the answer only if half of all women smoked.</p>",
      "mistakes": [
        "Ignoring that only 10% of women smoke (the base rate)",
        "Reporting P(non-smoker | cancer) = 0.3 instead",
        "Trying to find the absolute risk r, which cancels out"
      ],
      "lessons": [
        "m00-l04",
        "m01-l02"
      ]
    }
  }
});
