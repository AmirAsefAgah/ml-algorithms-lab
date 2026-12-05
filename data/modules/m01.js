AIM.registerModule({
  "id": "m01",
  "title": "Math and statistics foundations",
  "summary": "The mathematics behind every later module, taught through intuition, mathematics and worked examples: probability and conditioning, Bayes' rule and Bayesian networks, distributions and covariance, the Bayes-optimal classifier, hypothesis testing, vectors and eigenvectors, derivatives and optimisers, logarithms and counting, entropy and information gain, and maximum likelihood. Each lesson ends with the past exam questions that use it, worked by hand in the way the exam rewards.",
  "objectives": [
    "Compute joint, marginal and conditional probabilities from a table and test independence",
    "Apply Bayes' rule in its diagnostic, relative-risk and likelihood-ratio forms, and run inference in a small Bayesian network",
    "Use the binomial, Poisson, normal and exponential distributions, and read a covariance matrix from a scatter plot",
    "Derive a Bayes-optimal decision region and explain when the Bayes risk is zero and when a Gaussian boundary is linear",
    "Interpret p-values, confidence intervals, type I and II errors, power and multiple-testing corrections",
    "Compute dot products, point-to-hyperplane distances and eigenvalues, and recognise valid kernel matrices",
    "Differentiate losses with the chain rule, solve least squares, and compare gradient descent, Newton's method and Adam",
    "Calculate entropy, information gain, cross-entropy, KL divergence and maximum-likelihood estimates by hand"
  ],
  "lessons": [
    {
      "id": "m01-l01",
      "title": "Probability, conditional probability and independence",
      "minutes": 25,
      "topics": [
        "FND-01"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must read a conditional probability off a table, test independence with numbers, and split a probability with the law of total probability.</p>\n<ul>\n<li><strong>Essentials:</strong> \\(P(A \\mid B) = P(A \\text{ and } B)/P(B)\\), that is, restrict to B and then count; A and B are independent when \\(P(A \\text{ and } B) = P(A)\\,P(B)\\).</li>\n<li><strong>Tiny example:</strong> 36 of the 52 troponin-positive patients below had an MI, so \\(P(\\text{MI} \\mid \\text{T+}) = 36/52 \\approx 0.69\\).</li>\n<li><strong>Common traps:</strong> \\(P(A \\mid B)\\) is not \\(P(B \\mid A)\\), and mutually exclusive events are dependent, not independent.</li>\n</ul>\n<p><strong>Emphasis: direct exam.</strong> 1403-081 (\\(P(A \\mid +)\\) from a small table of instances). Every later probability question builds on this lesson; the diagnostic-test calculator in <a href=\"#/l/m01-l02\">lesson 2</a> is its lab.</p>\n</div>\n\n<p>Almost every calculation in this exam, from a positive predictive value to the entropy of a decision-tree split, is built from three or four probability rules. This lesson sets them out with the tool you already use on the ward: a table of patients.</p>\n\n<div class=\"callout clinical\">\n<p>Of the chest-pain patients you saw this month, how many with a raised troponin turned out to have a myocardial infarction? You answer that by looking only at the troponin-positive patients and counting. That act of restricting to a subgroup before counting is conditional probability, and it is the single most tested idea in this module.</p>\n</div>\n\n<h2>Events, complements and the addition rule</h2>\n<p>A probability is a number between 0 and 1 describing how often an <em>event</em> happens in a long run of identical situations, or what share of a population has a property. Three rules follow:</p>\n<ul>\n<li><strong>Complement:</strong> \\(P(\\text{not } A) = 1 - P(A)\\).</li>\n<li><strong>Addition:</strong> \\(P(A \\text{ or } B) = P(A) + P(B) - P(A \\text{ and } B)\\). The subtraction stops patients who have both from being counted twice.</li>\n<li><strong>Mutually exclusive</strong> events cannot happen together, so \\(P(A \\text{ and } B) = 0\\) and the addition rule loses its last term.</li>\n</ul>\n\n<h2>Joint, marginal and conditional probability</h2>\n<p>Here are 200 emergency patients with chest pain, cross-classified by troponin and final diagnosis:</p>\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th></th><th class=\"num\">MI</th><th class=\"num\">No MI</th><th class=\"num\">Total</th></tr></thead>\n<tbody>\n<tr><th>Troponin +</th><td class=\"num\">36</td><td class=\"num\">16</td><td class=\"num\">52</td></tr>\n<tr><th>Troponin −</th><td class=\"num\">4</td><td class=\"num\">144</td><td class=\"num\">148</td></tr>\n<tr><th>Total</th><td class=\"num\">40</td><td class=\"num\">160</td><td class=\"num\">200</td></tr>\n</tbody>\n</table>\n</div>\n<ul>\n<li>A <span class=\"term\" data-term=\"Joint probability\">joint probability</span> uses one inner cell over the grand total: \\(P(\\text{MI and T+}) = 36/200 = 0.18\\).</li>\n<li>A <span class=\"term\" data-term=\"Marginal probability\">marginal probability</span> uses a row or column total: \\(P(\\text{MI}) = 40/200 = 0.20\\), \\(P(\\text{T+}) = 52/200 = 0.26\\).</li>\n<li>A <span class=\"term\" data-term=\"Conditional probability\">conditional probability</span> uses a cell over its own row or column total: \\(P(\\text{MI} \\mid \\text{T+}) = 36/52 \\approx 0.692\\), while \\(P(\\text{T+} \\mid \\text{MI}) = 36/40 = 0.90\\).</li>\n</ul>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 520 220\" role=\"img\" aria-label=\"Two overlapping circles A and B inside a rectangle; conditioning on B keeps only circle B\">\n  <rect x=\"10\" y=\"10\" width=\"500\" height=\"200\" rx=\"10\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"24\" y=\"34\" font-size=\"14\">all patients</text>\n  <circle cx=\"215\" cy=\"115\" r=\"75\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <circle cx=\"305\" cy=\"115\" r=\"75\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"var(--accent)\" stroke-width=\"3\"/>\n  <text x=\"175\" y=\"120\" text-anchor=\"middle\" font-size=\"16\">A</text>\n  <text x=\"345\" y=\"120\" text-anchor=\"middle\" font-size=\"16\">B</text>\n  <text x=\"260\" y=\"120\" text-anchor=\"middle\" font-size=\"13\">both</text>\n  <text x=\"430\" y=\"200\" text-anchor=\"middle\" font-size=\"13\">P(A | B) = overlap ÷ B</text>\n</svg>\n<figcaption>Conditioning on B throws away everyone outside circle B. P(A | B) is the overlap measured as a share of B, not of all patients.</figcaption>\n</figure>\n\n<div class=\"callout math\">\n<p>The definition and the two rules that follow from it:</p>\n\\[ P(A \\mid B) = \\frac{P(A \\text{ and } B)}{P(B)}, \\qquad P(A \\text{ and } B) = P(A \\mid B)\\,P(B) \\]\n<p>The <span class=\"term\" data-term=\"Law of total probability\">law of total probability</span> splits a marginal into its pieces:</p>\n\\[ P(B) = P(B \\mid A)\\,P(A) + P(B \\mid \\text{not } A)\\,P(\\text{not } A) \\]\n<p>Check it on the table: \\(0.90 \\times 0.20 + (16/160) \\times 0.80 = 0.18 + 0.08 = 0.26 = P(\\text{T+})\\).</p>\n</div>\n\n<h2>Independence</h2>\n<p>A and B are <span class=\"term\" data-term=\"Independence\">independent</span> when knowing one does not change the probability of the other:</p>\n\\[ P(A \\mid B) = P(A) \\quad\\Longleftrightarrow\\quad P(A \\text{ and } B) = P(A)\\,P(B) \\]\n<p>The second form is the one to test with numbers. In the chest-pain table, \\(P(\\text{MI})\\,P(\\text{T+}) = 0.20 \\times 0.26 = 0.052\\), far from the observed \\(0.18\\): troponin and MI are strongly dependent, which is the whole point of the test.</p>\n\n<div class=\"callout example\">\n<p><strong>Independent:</strong> suppose in a population 40% have blood group O and 50% are female, and blood group has nothing to do with sex. Then \\(P(\\text{O and female}) = 0.4 \\times 0.5 = 0.20\\): one in five people.</p>\n<p><strong>Conditional from counts:</strong> in the chest-pain table, of the 52 troponin-positive patients 36 had an MI, so \\(P(\\text{MI} \\mid \\text{T+}) = 36/52 \\approx 0.69\\). The reverse, \\(P(\\text{T+} \\mid \\text{MI}) = 36/40 = 0.90\\), is a different number answering a different question.</p>\n<p><strong>Total probability:</strong> a disease has prevalence 10%; a test is positive in 80% of the diseased and 5% of the healthy. Then \\(P(+) = 0.8 \\times 0.1 + 0.05 \\times 0.9 = 0.08 + 0.045 = 0.125\\).</p>\n</div>\n\n<div class=\"callout key\">\n<p>Conditioning means changing the denominator. Decide first which group you are restricting to; that group's total goes underneath, and only the patients inside it who also have the other property go on top.</p>\n</div>\n\n<h3>Conditional independence</h3>\n<p>Two variables can be dependent in the whole population but independent once a third is known. Grey hair and cataract are associated, but among people of the same age the association largely disappears: they are <span class=\"term\" data-term=\"Conditional independence\">conditionally independent</span> given age, written \\(A \\perp B \\mid C\\). Naive Bayes classifiers (module 4) assume features are conditionally independent given the class, and Bayesian networks (<a href=\"#/l/m01-l03\">lesson 3</a>) are built on this idea.</p>\n\n<div class=\"callout pitfall\">\n<p>Mutually exclusive is not independent. If two events cannot happen together and each has positive probability, learning that one happened tells you the other did not: they are strongly dependent. Exam distractors often swap the two words.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>\\(P(A \\mid B) \\ne P(B \\mid A)\\) in general. 90% of MI patients are troponin-positive, but only 69% of troponin-positive patients have an MI. Swapping them is the base-rate fallacy you met in <a href=\"#/l/m00-l04\">the start-here worked example</a>.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>The exam gives a small table of instances and asks for a conditional probability such as \\(P(A \\mid +)\\). Cover every row that is not in the class you are conditioning on, count what is left, then count how many of those have the attribute. Question 1403-081 below is exactly this, and the same counts feed the naive Bayes classifier in module 4. For a 0/1 attribute, \\(P(A \\mid +)\\) means \\(P(A = 1 \\mid +)\\).</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: independence of several events</summary>\n<p>Three events are mutually independent only if every pair is independent <em>and</em> \\(P(A \\text{ and } B \\text{ and } C) = P(A)P(B)P(C)\\). Pairwise independence is not enough: toss two fair coins and let A = first is heads, B = second is heads, C = the two coins agree. Every pair is independent (each pair has probability 1/4), but \\(P(A \\text{ and } B \\text{ and } C) = 1/4 \\ne 1/8\\).</p>\n</details>\n",
      "keyPoints": [
        "Complement: P(not A) = 1 − P(A); addition: P(A or B) = P(A) + P(B) − P(A and B)",
        "Conditional probability P(A | B) = P(A and B) / P(B): restrict to B, then count",
        "Multiplication rule P(A and B) = P(A | B) P(B); total probability P(B) = P(B | A)P(A) + P(B | not A)P(not A)",
        "Independent means P(A and B) = P(A)P(B), equivalently P(A | B) = P(A)",
        "Mutually exclusive events with positive probability are dependent, not independent",
        "P(A | B) and P(B | A) are different numbers; confusing them is the base-rate fallacy",
        "From a table of instances, P(A | +) means count A = 1 among the positive rows only"
      ],
      "videos": [
        {
          "id": "_IgyaD7vOOA",
          "note": "Core: conditional probability from simple counts, the same table method as this lesson."
        },
        {
          "id": "P7NE4WF8j-Q",
          "note": "Optional deep dive: Harvard Stat 110 lecture with formal definitions and classic problems."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Of 100 patients, 30 smoke. COPD is present in 12 of the 30 smokers and in 7 of the 70 non-smokers. A patient has COPD. What is the probability that they smoke? (three decimals)",
          "answer": 0.632,
          "tolerance": 0.005,
          "explain": "Restrict to the 19 patients with COPD (12 + 7); 12 of them smoke, so \\(P(\\text{smoker} \\mid \\text{COPD}) = 12/19 \\approx 0.632\\). Note this is not \\(P(\\text{COPD} \\mid \\text{smoker}) = 12/30 = 0.4\\)."
        },
        {
          "type": "tf",
          "q": "If two events are mutually exclusive and each has positive probability, they are independent.",
          "answer": false,
          "explain": "False. For mutually exclusive events \\(P(A \\text{ and } B) = 0\\), but \\(P(A)P(B) > 0\\), so the product rule fails. Knowing A happened tells you B did not: maximal dependence."
        },
        {
          "type": "mcq",
          "q": "\\(P(A) = 0.3\\), \\(P(B) = 0.5\\) and A, B are independent. What is \\(P(A \\text{ and } B)\\)?",
          "options": [
            "0.8",
            "0.15",
            "0.65",
            "0.2"
          ],
          "answer": 1,
          "explain": "Independence means \\(P(A \\text{ and } B) = 0.3 \\times 0.5 = 0.15\\). 0.8 is the plain sum, and 0.65 is \\(P(A \\text{ or } B) = 0.3 + 0.5 - 0.15\\)."
        },
        {
          "type": "multi",
          "q": "Which statements each establish that events A and B (both with positive probability) are independent? (choose all that apply)",
          "options": [
            "\\(P(A \\mid B) = P(A)\\)",
            "\\(P(A \\text{ and } B) = P(A)\\,P(B)\\)",
            "\\(P(A \\text{ and } B) = 0\\)",
            "\\(P(B \\mid A) = P(B)\\)"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "The three equivalent definitions of independence are options 1, 2 and 4. \\(P(A \\text{ and } B) = 0\\) means mutually exclusive, which (with positive probabilities) is dependence."
        },
        {
          "type": "numeric",
          "q": "A disease has prevalence 10%. A test is positive in 80% of diseased people and in 5% of healthy people. What proportion of all people tested are positive?",
          "answer": 0.125,
          "tolerance": 0.001,
          "explain": "Law of total probability: \\(P(+) = 0.8 \\times 0.1 + 0.05 \\times 0.9 = 0.08 + 0.045 = 0.125\\)."
        }
      ],
      "examQuestions": [
        "1403-081"
      ]
    },
    {
      "id": "m01-l02",
      "title": "Bayes' theorem and diagnostic reasoning",
      "minutes": 30,
      "topics": [
        "FND-02"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must turn sensitivity, specificity and prevalence into a post-test probability, and answer \"exposure multiplies the risk by R\" questions.</p>\n<ul>\n<li><strong>Essentials:</strong> PPV = true positives ÷ all positives, easiest from a table of 1,000 imaginary patients; post-test odds = pre-test odds × LR; relative-risk shortcut \\(pR/(pR + 1 - p)\\).</li>\n<li><strong>Tiny example:</strong> prevalence 10%, sensitivity 90%, specificity 80% gives 90 true and 180 false positives per 1,000 people, so PPV = 90/270 = 1/3.</li>\n<li><strong>Common traps:</strong> false positives come from \\(1 - \\text{specificity}\\), and a relative risk is not a posterior probability.</li>\n</ul>\n<p><strong>Emphasis: direct exam.</strong> 1403-086 (PPV 33%) and 1403-082 (21 times the risk, 10% exposed: 0.7). <strong>Lab, 3 minutes:</strong> in the calculator below, read PPV 33.3% at the starting values, then raise specificity to 95% and watch PPV double to 66.7%.</p>\n</div>\n\n<p>The <a href=\"#/l/m00-l04\">start-here worked example</a> solved diagnostic-test questions with 1,000 imaginary patients. This lesson gives you the formula behind that table, two shortcuts the exam rewards (the relative-risk form and likelihood ratios for a <em>negative</em> result), and the way to chain several tests.</p>\n\n<div class=\"callout clinical\">\n<p>Every diagnosis is a Bayesian update. You start with a pre-test impression from the history (the prior), you see a finding whose behaviour in diseased and healthy patients you know (the likelihood), and you end with a revised probability (the posterior). Bayes' theorem is simply that process written down.</p>\n</div>\n\n<h2>Bayes' theorem</h2>\n<div class=\"callout math\">\n<p>For a hypothesis H (the disease) and evidence E (the test result):</p>\n\\[ P(H \\mid E) = \\frac{P(E \\mid H)\\,P(H)}{P(E)}, \\qquad P(E) = P(E \\mid H)P(H) + P(E \\mid \\text{not } H)P(\\text{not } H) \\]\n<p>\\(P(H)\\) is the <span class=\"term\" data-term=\"Prior probability\">prior</span>, \\(P(E \\mid H)\\) the likelihood, \\(P(H \\mid E)\\) the <span class=\"term\" data-term=\"Posterior probability\">posterior</span>. The denominator just makes the posteriors of all hypotheses add up to 1, so in practice: <strong>posterior ∝ prior × likelihood, then normalise.</strong></p>\n</div>\n<p>With a test, \\(P(+ \\mid D)\\) is the sensitivity and \\(P(+ \\mid \\text{not } D) = 1 - \\text{specificity}\\), so the theorem gives the PPV directly:</p>\n\\[ \\text{PPV} = \\frac{\\text{sens} \\times \\text{prev}}{\\text{sens} \\times \\text{prev} + (1 - \\text{spec})(1 - \\text{prev})} \\]\n\n<h2>The relative-risk shortcut</h2>\n<p>Some questions do not mention a test at all. They say an exposure multiplies the risk of a disease by \\(R\\), and a proportion \\(p\\) of people are exposed; then they ask how likely a patient with the disease is to have been exposed. Call the risk in the unexposed \\(r\\). Then</p>\n\\[ P(\\text{exposed} \\mid \\text{disease}) = \\frac{p \\cdot Rr}{p \\cdot Rr + (1-p)\\cdot r} = \\frac{pR}{pR + (1 - p)} \\]\n<p>The unknown baseline \\(r\\) cancels, which is why such questions can be answered without it.</p>\n\n<div class=\"callout example\">\n<p><strong>A risk variant.</strong> 5% of patients carry a gene variant that makes a disease 4 times as likely. Among patients with the disease, what fraction are carriers?</p>\n\\[ \\frac{0.05 \\times 4}{0.05 \\times 4 + 0.95} = \\frac{0.20}{1.15} \\approx 0.174 \\]\n<p>A fourfold risk sounds dramatic, yet only about one patient in six with the disease carries the variant, because carriers are rare.</p>\n</div>\n\n<h2>Odds and likelihood ratios, including a negative result</h2>\n<p>Bayes' rule is a single multiplication when written with <span class=\"term\" data-term=\"Odds\">odds</span>, \\(\\text{odds} = p/(1-p)\\):</p>\n\\[ \\text{post-test odds} = \\text{pre-test odds} \\times \\text{LR}, \\qquad \\text{LR}+ = \\frac{\\text{sens}}{1 - \\text{spec}}, \\quad \\text{LR}- = \\frac{1 - \\text{sens}}{\\text{spec}} \\]\n<div class=\"callout example\">\n<p><strong>A negative result.</strong> Sensitivity 90%, specificity 95%, pre-test probability 30% (a symptomatic referral). \\(\\text{LR}- = 0.10/0.95 \\approx 0.105\\). Pre-test odds \\(= 0.3/0.7 \\approx 0.429\\); post-test odds \\(\\approx 0.429 \\times 0.105 \\approx 0.0451\\); back to a probability, \\(0.0451/1.0451 \\approx 0.043\\). A negative test drops the probability from 30% to about 4%.</p>\n<p>Check with 1,000 patients: 300 diseased give 30 false negatives, 700 healthy give 665 true negatives, and \\(30/695 \\approx 0.043\\). Same answer.</p>\n<p><strong>Two tests in a row.</strong> Pre-test probability 2%; test 1 (LR+ = 18) is positive, then test 2 (LR+ = 5) is positive. Odds: \\(0.02/0.98 \\approx 0.0204\\), \\(\\times 18 \\approx 0.367\\), \\(\\times 5 \\approx 1.84\\); probability \\(1.84/2.84 \\approx 0.65\\). Multiplying likelihood ratios assumes the two tests are conditionally independent given disease status; tests that share a mechanism break this, and the true post-test probability is then lower.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"bayes-test\" data-opts='{\"prevalence\": 0.1, \"sens\": 0.9, \"spec\": 0.8}'></div>\n\n<div class=\"callout example\">\n<p><strong>Lab exercise: reproduce question 1403-086.</strong> The calculator opens at prevalence 10%, sensitivity 90% and specificity 80%. The prevalence slider is logarithmic: drag it, or use the arrow keys, until the readout shows the value you want.</p>\n<ol>\n<li><strong>Read PPV and NPV.</strong> Expected: PPV 33.3% (90 of 270 positives) and NPV 98.6% (720 of 730 negatives). Check: \\(0.9 \\times 100 = 90\\) true positives and \\(0.2 \\times 900 = 180\\) false positives, so \\(90/270 = 1/3\\), the answer 33% of question 1403-086.</li>\n<li><strong>Drag specificity up to 95%.</strong> Expected: PPV 66.7% (90 of 135), NPV 98.8% and LR+ 18. The false positives fall from 180 to \\(0.05 \\times 900 = 45\\).</li>\n<li><strong>Return specificity to 80% and set prevalence to about 30%.</strong> Expected: PPV about 66% (65.9% at exactly 30%: 270 of 410) and NPV about 95% (94.9%: 560 of 590).</li>\n</ol>\n<p>What it shows: better specificity removes false positives and doubles the PPV at 10% prevalence, while a higher prevalence raises PPV (more of the positives are real) and lowers NPV. LR+ (4.5) and LR− (0.12) are properties of the test and do not move when only prevalence changes, which is why odds \\(\\times\\) LR is the portable summary.</p>\n</div>\n\n\n<div class=\"callout key\">\n<p>Three levers raise the probability of disease after a positive result: a higher prior, a higher sensitivity and, above all when the disease is rare, a higher specificity. Specificity matters most at low prevalence because the healthy majority is where the false positives come from.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>A relative risk is not a posterior. \"Smokers are 21 times as likely to get lung cancer\" does not mean 21 of 22 lung-cancer patients smoke; that would be true only if half the population smoked. Always weight by how common the exposure is.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>False positives come from \\(1 - \\text{specificity}\\), not from specificity. With specificity 80%, 20% of the healthy test positive.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Recognise the pattern before calculating. <strong>\"Sensitivity … specificity … prevalence … positive\"</strong>: 1,000-patient table or the PPV formula (question 1403-086). <strong>\"X times more likely … Y% are exposed … has the disease, probability exposed?\"</strong>: the relative-risk shortcut \\(pR/(pR + 1 - p)\\) (question 1403-082). Both answers are among the options as clean fractions (1/3 and 0.7), and the distractors are the sensitivity, the relative risk read as a probability, and the complement.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: Bayes with several hypotheses (a differential diagnosis)</summary>\n<p>A breathless patient: priors pneumonia 0.5, pulmonary embolism 0.3, heart failure 0.2. A finding occurs in 20%, 60% and 40% of these conditions respectively. Prior × likelihood: 0.10, 0.18 and 0.08, summing to 0.36. Dividing each by 0.36 gives posteriors 0.28, 0.50 and 0.22. The finding moved PE from second to first place. This is exactly what a naive Bayes classifier does with many findings at once.</p>\n</details>\n",
      "keyPoints": [
        "Bayes: P(H | E) = P(E | H)P(H) / P(E); posterior ∝ prior × likelihood, then normalise",
        "PPV = sens·prev / [sens·prev + (1 − spec)(1 − prev)]",
        "Relative-risk form: P(exposed | disease) = pR / (pR + 1 − p); the baseline risk cancels",
        "Odds = p/(1 − p); post-test odds = pre-test odds × LR",
        "LR+ = sens/(1 − spec); LR− = (1 − sens)/spec",
        "Serial tests multiply LRs only if the tests are conditionally independent given disease status",
        "A relative risk is not a posterior: weight it by how common the exposure is"
      ],
      "videos": [
        {
          "id": "lG4VkPoG3ko",
          "note": "Core: base rates and Bayes' rule as prior odds × likelihood ratio, built around a screening test."
        },
        {
          "id": "c4IwROQLRzM",
          "note": "Clinical: likelihood ratios and moving from pre-test to post-test probability."
        },
        {
          "id": "HZGCoVF3YvM",
          "note": "Optional: the geometric derivation of Bayes' theorem and why intuition ignores base rates."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "A test has sensitivity 80% and specificity 90%; prevalence is 5%. A patient tests positive. Which is closest to the probability of disease?",
          "options": [
            "80%",
            "30%",
            "90%",
            "5%"
          ],
          "answer": 1,
          "explain": "Per 1,000: 50 diseased give 40 true positives; 950 healthy give 95 false positives. \\(40/135 \\approx 0.30\\). 80% is the sensitivity and 90% the specificity: both are base-rate traps."
        },
        {
          "type": "numeric",
          "q": "Sensitivity 80%, specificity 90%. What is the negative likelihood ratio LR−? (three decimals)",
          "answer": 0.222,
          "tolerance": 0.003,
          "explain": "\\(\\text{LR}- = (1 - 0.8)/0.9 = 0.2/0.9 \\approx 0.222\\). (For comparison \\(\\text{LR}+ = 0.8/0.1 = 8\\).)"
        },
        {
          "type": "tf",
          "q": "To answer \"an exposure multiplies risk by R and a proportion p are exposed; what is P(exposed | disease)?\" you need the absolute risk in the unexposed.",
          "answer": false,
          "explain": "False. The baseline risk \\(r\\) appears in every term and cancels: \\(P(\\text{exposed} \\mid \\text{disease}) = pR/(pR + 1 - p)\\)."
        },
        {
          "type": "numeric",
          "q": "20% of a population is exposed, and exposure triples the risk of a disease. A patient has the disease. What is the probability they were exposed? (three decimals)",
          "answer": 0.429,
          "tolerance": 0.005,
          "explain": "\\(\\dfrac{0.2 \\times 3}{0.2 \\times 3 + 0.8} = \\dfrac{0.6}{1.4} \\approx 0.429\\)."
        },
        {
          "type": "multi",
          "q": "Holding everything else fixed, which changes raise the probability of disease after a positive result? (choose all that apply)",
          "options": [
            "A higher prevalence",
            "A higher specificity",
            "A higher sensitivity",
            "A lower LR+"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "Post-test odds = pre-test odds × LR+, and LR+ = sens/(1 − spec). A higher prior, sensitivity or specificity each increase the product; a lower LR+ decreases it."
        },
        {
          "type": "numeric",
          "q": "Pre-test probability 25%, LR+ = 6, and the test is positive. What is the post-test probability? (three decimals)",
          "answer": 0.667,
          "tolerance": 0.005,
          "explain": "Pre-test odds \\(= 0.25/0.75 = 1/3\\); post-test odds \\(= 1/3 \\times 6 = 2\\); probability \\(= 2/(1 + 2) \\approx 0.667\\)."
        }
      ],
      "examQuestions": [
        "1403-082",
        "1403-086"
      ]
    },
    {
      "id": "m01-l03",
      "title": "Bayesian networks: chains, forks, colliders and inference",
      "minutes": 30,
      "topics": [
        "FND-01",
        "FND-02"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must compute a probability in a small network by multiplying its tables and summing over the unobserved nodes, and say which variables become independent after an observation.</p>\n<ul>\n<li><strong>Essentials:</strong> the joint probability is the product of \\(P(\\text{node} \\mid \\text{parents})\\); observing the middle node blocks a chain or a fork, while observing a collider (a common effect) or any of its descendants opens it.</li>\n<li><strong>Tiny example:</strong> in \\(A \\to B \\to C\\) where C copies B exactly, \\(C = F\\) means \\(B = F\\), so \\(P(A{=}T \\mid C{=}F) = \\dfrac{0.5 \\times 0.1}{0.5 \\times 0.1 + 0.5 \\times 0.4} = 0.2\\).</li>\n<li><strong>Common trap:</strong> observing a common effect creates dependence between its causes (explaining away); it never makes them \"more independent\".</li>\n</ul>\n<p><strong>Emphasis: direct exam.</strong> 1400-071 (inference in a three-node chain, the tiny example above) and 1400-075 (which pair becomes independent once a collider's child is observed; the answer can be \"none\"). No lab: work these by hand.</p>\n</div>\n\n<p>A Bayesian network is a drawing of which variables directly influence which, plus one small probability table per variable. It turns a joint distribution that would need a huge table into a few conditional probabilities you can multiply by hand, and it tells you at a glance which variables become independent once you observe something.</p>\n\n<div class=\"callout clinical\">\n<p>You already reason this way. Smoking causes bronchitis, bronchitis causes cough. If you know a patient has bronchitis, learning that they smoke tells you nothing more about whether they will cough. And among patients admitted to hospital, two unrelated diseases can look negatively associated simply because either one is enough to get admitted. Both facts are read straight off the arrows of a network.</p>\n</div>\n\n<h2>The network and its factorisation</h2>\n<p>A <span class=\"term\" data-term=\"Bayesian network\">Bayesian network</span> is a <span class=\"term\" data-term=\"Directed acyclic graph\">directed acyclic graph</span> (arrows, no loops). Each variable is given a table of its probability conditional on its parents. The joint probability of everything is the product of these tables:</p>\n<div class=\"callout math\">\n\\[ P(X_1, \\dots, X_n) = \\prod_{i} P(X_i \\mid \\text{parents}(X_i)) \\]\n<p>For a chain \\(A \\to B \\to C\\): \\(P(A, B, C) = P(A)\\,P(B \\mid A)\\,P(C \\mid B)\\). Three binary variables would need 7 free numbers in a full joint table; the chain needs only 1 + 2 + 2 = 5.</p>\n</div>\n\n<h2>Inference by enumeration</h2>\n<p>To get any conditional probability \\(P(\\text{query} \\mid \\text{evidence})\\):</p>\n<ol>\n<li>Write the joint probability of each full combination using the factorisation.</li>\n<li>Add up the combinations consistent with query <em>and</em> evidence (the numerator).</li>\n<li>Add up the combinations consistent with the evidence alone (the denominator).</li>\n<li>Divide.</li>\n</ol>\n\n<div class=\"callout example\">\n<p><strong>Smoking → Bronchitis → Cough.</strong> \\(P(S) = 0.3\\); \\(P(B \\mid S) = 0.4\\), \\(P(B \\mid \\text{not } S) = 0.1\\); \\(P(C \\mid B) = 0.8\\), \\(P(C \\mid \\text{not } B) = 0.2\\). A patient coughs: how likely is it that they smoke?</p>\n<p>Numerator, summing over bronchitis yes/no for a smoker who coughs:</p>\n\\[ P(S, C) = 0.3 \\times [\\,0.4 \\times 0.8 + 0.6 \\times 0.2\\,] = 0.3 \\times 0.44 = 0.132 \\]\n<p>Denominator: \\(P(B) = 0.3 \\times 0.4 + 0.7 \\times 0.1 = 0.19\\), so \\(P(C) = 0.19 \\times 0.8 + 0.81 \\times 0.2 = 0.152 + 0.162 = 0.314\\).</p>\n<p>\\(P(S \\mid C) = 0.132 / 0.314 \\approx 0.42\\). Coughing raised the probability of smoking from 30% to 42%.</p>\n</div>\n\n<h2>Three patterns decide all independence questions</h2>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 200\" role=\"img\" aria-label=\"Three three-node graphs: a chain, a fork and a collider\">\n  <defs><marker id=\"m01l03arr\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <text x=\"105\" y=\"22\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"700\">Chain</text>\n  <circle cx=\"35\" cy=\"70\" r=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"35\" y=\"75\" text-anchor=\"middle\" font-size=\"14\">A</text>\n  <circle cx=\"105\" cy=\"70\" r=\"20\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"105\" y=\"75\" text-anchor=\"middle\" font-size=\"14\">B</text>\n  <circle cx=\"175\" cy=\"70\" r=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"175\" y=\"75\" text-anchor=\"middle\" font-size=\"14\">C</text>\n  <line x1=\"55\" y1=\"70\" x2=\"83\" y2=\"70\" stroke=\"currentColor\" marker-end=\"url(#m01l03arr)\"/>\n  <line x1=\"125\" y1=\"70\" x2=\"153\" y2=\"70\" stroke=\"currentColor\" marker-end=\"url(#m01l03arr)\"/>\n  <text x=\"105\" y=\"125\" text-anchor=\"middle\" font-size=\"13\">A, C dependent</text>\n  <text x=\"105\" y=\"145\" text-anchor=\"middle\" font-size=\"13\">independent given B</text>\n  <text x=\"320\" y=\"22\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"700\">Fork</text>\n  <circle cx=\"320\" cy=\"55\" r=\"20\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"320\" y=\"60\" text-anchor=\"middle\" font-size=\"14\">B</text>\n  <circle cx=\"260\" cy=\"105\" r=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"260\" y=\"110\" text-anchor=\"middle\" font-size=\"14\">A</text>\n  <circle cx=\"380\" cy=\"105\" r=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"380\" y=\"110\" text-anchor=\"middle\" font-size=\"14\">C</text>\n  <line x1=\"305\" y1=\"68\" x2=\"276\" y2=\"92\" stroke=\"currentColor\" marker-end=\"url(#m01l03arr)\"/>\n  <line x1=\"335\" y1=\"68\" x2=\"364\" y2=\"92\" stroke=\"currentColor\" marker-end=\"url(#m01l03arr)\"/>\n  <text x=\"320\" y=\"150\" text-anchor=\"middle\" font-size=\"13\">A, C dependent</text>\n  <text x=\"320\" y=\"170\" text-anchor=\"middle\" font-size=\"13\">independent given B</text>\n  <text x=\"535\" y=\"22\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"700\">Collider</text>\n  <circle cx=\"475\" cy=\"55\" r=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"475\" y=\"60\" text-anchor=\"middle\" font-size=\"14\">A</text>\n  <circle cx=\"595\" cy=\"55\" r=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"595\" y=\"60\" text-anchor=\"middle\" font-size=\"14\">C</text>\n  <circle cx=\"535\" cy=\"105\" r=\"20\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2\"/><text x=\"535\" y=\"110\" text-anchor=\"middle\" font-size=\"14\">B</text>\n  <line x1=\"490\" y1=\"68\" x2=\"519\" y2=\"92\" stroke=\"currentColor\" marker-end=\"url(#m01l03arr)\"/>\n  <line x1=\"580\" y1=\"68\" x2=\"551\" y2=\"92\" stroke=\"currentColor\" marker-end=\"url(#m01l03arr)\"/>\n  <text x=\"535\" y=\"150\" text-anchor=\"middle\" font-size=\"13\">A, C independent</text>\n  <text x=\"535\" y=\"170\" text-anchor=\"middle\" font-size=\"13\">dependent given B</text>\n  <text x=\"535\" y=\"190\" text-anchor=\"middle\" font-size=\"12\">(or given any child of B)</text>\n</svg>\n<figcaption>Observing the middle node blocks a chain or a fork, but opens a collider. Observing any descendant of a collider also opens it.</figcaption>\n</figure>\n<ul>\n<li><strong>Chain</strong> \\(A \\to B \\to C\\) and <strong>fork</strong> \\(A \\leftarrow B \\to C\\): A and C are dependent, but become independent once B is known (\\(A \\perp C \\mid B\\)).</li>\n<li><strong><span class=\"term\" data-term=\"Collider\">Collider</span></strong> \\(A \\to B \\leftarrow C\\): A and C are independent when nothing is observed, but become dependent once B, <em>or any descendant of B</em>, is observed. This is <span class=\"term\" data-term=\"Explaining away\">explaining away</span>.</li>\n</ul>\n<p><span class=\"term\" data-term=\"d-separation\">d-separation</span> applies these rules to every path between two variables: they are independent given the evidence only if every path is blocked somewhere.</p>\n\n<div class=\"callout example\">\n<p><strong>Explaining away and Berkson's bias.</strong> Two unrelated diseases each affect 10% of a population, independently. Patients are admitted if they have either (a collider: D1 → Admitted ← D2). Among admitted patients, \\(P(\\text{admitted}) = 1 - 0.9^2 = 0.19\\), so \\(P(D1 \\mid \\text{admitted}) = 0.1/0.19 \\approx 0.53\\). If an admitted patient is known to have D2, admission is already explained and \\(P(D1 \\mid \\text{admitted}, D2) = 0.1\\); if they do not have D2, D1 must be the reason, so \\(P(D1 \\mid \\text{admitted}, \\text{no } D2) = 1\\). In hospital data the two diseases look strongly negatively associated, although in the population they are independent. This is <span class=\"term\" data-term=\"Berkson's bias\">Berkson's bias</span>.</p>\n</div>\n\n<div class=\"callout key\">\n<p>Observing a middle node of a chain or fork <strong>blocks</strong> the path; observing a collider or any of its descendants <strong>opens</strong> it. With no evidence at all, two parents of a common child (and no other link) are independent.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Do not assume that observing more always makes variables \"more independent\". Conditioning on a common effect, or on something caused by it, creates dependence. In clinical research this is selection bias: restricting a study to hospitalised patients, or to survivors, conditions on a collider.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Two patterns recur. <strong>Inference in a chain</strong> (question 1400-071): write the joint by the chain rule, sum over the hidden middle variable, divide; look for deterministic tables (probabilities of 0 and 1) that collapse the sums. <strong>Which pair becomes independent given an observation?</strong> (question 1400-075): find each pair's paths and apply the three rules. \"None\" is a legitimate answer, and is correct when observing a collider's descendant only creates dependence.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: why the collider rule includes descendants</summary>\n<p>If D is a child of the collider B, observing D gives information about B, and that information is enough to induce the explaining-away effect between B's parents. A fever thermometer reading (a child of \"infection present\") makes two independent sources of infection dependent, just as knowing the infection itself would, only more weakly.</p>\n</details>\n",
      "keyPoints": [
        "A Bayesian network factorises the joint: P(X1, …, Xn) = Π P(Xi | parents(Xi))",
        "Inference by enumeration: sum the joint over hidden variables for numerator and denominator, then divide",
        "Chain A → B → C and fork A ← B → C: A and C are independent given B",
        "Collider A → B ← C: A and C are independent until B or any descendant of B is observed",
        "Explaining away / Berkson's bias: conditioning on a common effect creates spurious dependence",
        "Deterministic tables (probabilities 0 and 1) let one variable stand in for another"
      ],
      "videos": [],
      "check": [
        {
          "type": "numeric",
          "q": "Network \\(A \\to B\\). \\(P(A) = 0.2\\), \\(P(B \\mid A) = 0.7\\), \\(P(B \\mid \\text{not } A) = 0.1\\). B is observed true. What is \\(P(A \\mid B)\\)? (three decimals)",
          "answer": 0.636,
          "tolerance": 0.005,
          "explain": "\\(P(B) = 0.2 \\times 0.7 + 0.8 \\times 0.1 = 0.14 + 0.08 = 0.22\\); \\(P(A \\mid B) = 0.14/0.22 \\approx 0.636\\)."
        },
        {
          "type": "mcq",
          "q": "In the chain \\(A \\to B \\to C\\), which statement is always true?",
          "options": [
            "A and C are independent",
            "A and C are independent given B",
            "A and B are independent given C",
            "A and C are dependent given B"
          ],
          "answer": 1,
          "explain": "Observing the middle node of a chain blocks the only path from A to C. Without B observed, A and C are generally dependent; A and B are directly linked, so no conditioning separates them."
        },
        {
          "type": "tf",
          "q": "In a collider \\(A \\to C \\leftarrow B\\) where A and B have no other connection, observing a child of C can make A and B dependent.",
          "answer": true,
          "explain": "True. Observing a collider or any of its descendants opens the path A → C ← B (explaining away)."
        },
        {
          "type": "multi",
          "q": "Network: \\(X \\to Y \\leftarrow Z\\) and \\(Y \\to W\\). Which statements are true? (choose all that apply)",
          "options": [
            "X and Z are independent when nothing is observed",
            "X and Z are independent given W",
            "X and W are independent given Y",
            "Z and W are independent when nothing is observed"
          ],
          "answer": [
            0,
            2
          ],
          "explain": "X–Z: their only path goes through the collider Y, which is closed with no evidence but opened by observing its child W. X–W: the only path X → Y → W is a chain, blocked by observing Y. Z–W: the chain Z → Y → W is open with no evidence, so they are dependent."
        },
        {
          "type": "numeric",
          "q": "Two independent diseases each have prevalence 20%. Patients are admitted if they have at least one. Among admitted patients, what is \\(P(D1)\\)? (three decimals)",
          "answer": 0.556,
          "tolerance": 0.005,
          "explain": "\\(P(\\text{admitted}) = 1 - 0.8^2 = 0.36\\). Every D1 patient is admitted, so \\(P(D1 \\mid \\text{admitted}) = 0.2/0.36 \\approx 0.556\\)."
        }
      ],
      "examQuestions": [
        "1400-071",
        "1400-075"
      ]
    },
    {
      "id": "m01-l04",
      "title": "Distributions, mean, variance and covariance",
      "minutes": 35,
      "topics": [
        "FND-03"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must recognise which distribution fits a situation, use its mean and variance, and read a covariance matrix from a scatter plot.</p>\n<ul>\n<li><strong>Essentials:</strong> binomial mean \\(np\\), variance \\(np(1-p)\\); Poisson mean = variance = \\(\\lambda\\); a covariance matrix has the two variances on its diagonal and the covariance off it.</li>\n<li><strong>Tiny example:</strong> \\(\\operatorname{Var}(X) = 4\\), \\(\\operatorname{Var}(Y) = 1\\), correlation 0.5 gives covariance \\(0.5 \\times 2 \\times 1 = 1\\).</li>\n<li><strong>Common traps:</strong> a variance of 4 means an SD of 2; the sign of the off-diagonal entry sets the tilt of the cloud (positive up-right, negative down-right).</li>\n</ul>\n<p><strong>Emphasis: direct exam.</strong> 1402-079 (which covariance matrix produced the scatter). <strong>Lab, 3 minutes:</strong> open the <a href=\"#/lab/pca\">PCA lab</a> and set the correlation to 0.8, 0 and −0.8: the cloud tilts up-right, lines up with the axes, then tilts down-right.</p>\n</div>\n\n<p>A probability distribution is an idealised histogram: it says which values a measurement can take and how often. This lesson covers the four distributions the exam uses (binomial, Poisson, normal and exponential), the summary numbers that describe any distribution (mean, variance, standard deviation), and the covariance matrix that describes two measurements at once.</p>\n\n<div class=\"callout clinical\">\n<p>The number of patients out of 10 who get nausea on a drug, the number of sepsis admissions to the ICU tonight, a population's systolic blood pressure, and the time until a transplanted kidney fails: these follow, roughly, a binomial, a Poisson, a normal and an exponential distribution. Recognising which is which tells you the formula to use.</p>\n</div>\n\n<h2>Mean, variance and standard deviation</h2>\n<p>For a <span class=\"term\" data-term=\"Random variable\">random variable</span> X, the <span class=\"term\" data-term=\"Expected value\">mean</span> (expected value) \\(\\mu = E[X]\\) is the long-run average. The <span class=\"term\" data-term=\"Variance\">variance</span> is the average squared distance from the mean, and the standard deviation is its square root, back in the original units:</p>\n<div class=\"callout math\">\n\\[ \\operatorname{Var}(X) = E[(X - \\mu)^2] = E[X^2] - \\mu^2, \\qquad \\sigma = \\sqrt{\\operatorname{Var}(X)} \\]\n<p>Rules you will use constantly:</p>\n\\[ E[aX + b] = aE[X] + b, \\qquad \\operatorname{Var}(aX + b) = a^2 \\operatorname{Var}(X) \\]\n\\[ \\operatorname{Var}(X + Y) = \\operatorname{Var}(X) + \\operatorname{Var}(Y) + 2\\operatorname{Cov}(X, Y) \\]\n<p>Adding a constant shifts a distribution without changing its spread; multiplying by \\(a\\) multiplies the variance by \\(a^2\\).</p>\n</div>\n\n<h2>Four distributions</h2>\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th>Distribution</th><th>Counts or measures</th><th>Probability</th><th>Mean</th><th>Variance</th></tr></thead>\n<tbody>\n<tr><td><span class=\"term\" data-term=\"Binomial distribution\">Binomial</span>(n, p)</td><td>successes in n independent yes/no trials</td><td>\\(\\binom{n}{k} p^k (1-p)^{n-k}\\)</td><td>\\(np\\)</td><td>\\(np(1-p)\\)</td></tr>\n<tr><td><span class=\"term\" data-term=\"Poisson distribution\">Poisson</span>(λ)</td><td>events in a fixed interval at constant rate</td><td>\\(e^{-\\lambda} \\lambda^k / k!\\)</td><td>\\(\\lambda\\)</td><td>\\(\\lambda\\)</td></tr>\n<tr><td><span class=\"term\" data-term=\"Normal distribution\">Normal</span>(μ, σ²)</td><td>continuous, symmetric, bell-shaped</td><td>density \\(\\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-(x-\\mu)^2/2\\sigma^2}\\)</td><td>\\(\\mu\\)</td><td>\\(\\sigma^2\\)</td></tr>\n<tr><td><span class=\"term\" data-term=\"Exponential distribution\">Exponential</span>(θ)</td><td>waiting time to an event at constant rate θ</td><td>density \\(\\theta e^{-\\theta x}\\), \\(x \\ge 0\\)</td><td>\\(1/\\theta\\)</td><td>\\(1/\\theta^2\\)</td></tr>\n</tbody>\n</table>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Binomial.</strong> \\(\\binom{n}{k}\\), read \"n choose k\", counts the ways of choosing which k of the n patients are affected: \\(\\binom{n}{k} = \\dfrac{n!}{k!\\,(n-k)!}\\), so \\(\\binom{10}{2} = \\dfrac{10 \\times 9}{2} = 45\\). A drug causes nausea in 20% of patients. In 10 patients, \\(P(\\text{exactly } 2) = \\binom{10}{2} 0.2^2\\, 0.8^8 = 45 \\times 0.04 \\times 0.1678 \\approx 0.302\\). Mean \\(10 \\times 0.2 = 2\\); variance \\(10 \\times 0.2 \\times 0.8 = 1.6\\); SD \\(\\approx 1.26\\).</p>\n<p><strong>Poisson.</strong> An ICU averages 3 sepsis admissions a night. \\(P(\\text{none}) = e^{-3} \\approx 0.050\\), so \\(P(\\text{at least one}) \\approx 0.950\\); \\(P(\\text{exactly } 2) = e^{-3} \\times 3^2/2! \\approx 0.224\\).</p>\n<p><strong>Normal.</strong> Systolic pressure in a population is roughly normal with mean 120 and SD 15 mmHg. 150 is \\(z = (150 - 120)/15 = 2\\) SDs above the mean, so about 2.3% of people exceed it.</p>\n<p><strong>Exponential.</strong> If grafts fail at a constant rate of 0.2 per year, the mean time to failure is \\(1/0.2 = 5\\) years, and the chance of surviving beyond 5 years is \\(e^{-0.2 \\times 5} = e^{-1} \\approx 0.37\\).</p>\n</div>\n\n<div class=\"callout key\">\n<p>For the normal distribution, about 68% of values lie within 1 SD of the mean, 95% within 1.96 SD and 99.7% within 3 SD. The <span class=\"term\" data-term=\"Central limit theorem\">central limit theorem</span> explains why it is everywhere: averages of many independent effects become approximately normal, whatever the shape of each effect.</p>\n</div>\n\n<h2>Two variables: covariance, correlation and the covariance matrix</h2>\n<p><span class=\"term\" data-term=\"Covariance\">Covariance</span> measures whether two variables move together: \\(\\operatorname{Cov}(X, Y) = E[(X - \\mu_X)(Y - \\mu_Y)]\\). Positive means high X tends to come with high Y. Dividing by both SDs gives the <span class=\"term\" data-term=\"Correlation coefficient\">correlation</span> \\(\\rho = \\operatorname{Cov}(X,Y)/(\\sigma_X \\sigma_Y)\\), always between −1 and 1.</p>\n<div class=\"callout math\">\n<p>The <span class=\"term\" data-term=\"Covariance matrix\">covariance matrix</span> collects variances on the diagonal and covariances off it:</p>\n\\[ \\Sigma = \\begin{bmatrix} \\operatorname{Var}(X) & \\operatorname{Cov}(X,Y) \\\\ \\operatorname{Cov}(X,Y) & \\operatorname{Var}(Y) \\end{bmatrix} \\]\n<p>It is always symmetric, and its diagonal entries are never negative. Example: \\(\\operatorname{Var}(X) = 4\\), \\(\\operatorname{Var}(Y) = 1\\), \\(\\rho = 0.5\\) gives \\(\\operatorname{Cov} = 0.5 \\times 2 \\times 1 = 1\\), so \\(\\Sigma = \\begin{bmatrix} 4 & 1 \\\\ 1 & 1 \\end{bmatrix}\\).</p>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 190\" role=\"img\" aria-label=\"Four contour shapes of two-dimensional normal distributions with different covariance matrices\">\n  <g transform=\"translate(80,80)\">\n    <line x1=\"-60\" y1=\"0\" x2=\"60\" y2=\"0\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><line x1=\"0\" y1=\"-60\" x2=\"0\" y2=\"60\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n    <circle cx=\"0\" cy=\"0\" r=\"22\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  </g>\n  <text x=\"80\" y=\"160\" text-anchor=\"middle\" font-size=\"13\">[1 0; 0 1]</text>\n  <text x=\"80\" y=\"178\" text-anchor=\"middle\" font-size=\"12\">round, no tilt</text>\n  <g transform=\"translate(240,80)\">\n    <line x1=\"-60\" y1=\"0\" x2=\"60\" y2=\"0\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><line x1=\"0\" y1=\"-60\" x2=\"0\" y2=\"60\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n    <ellipse cx=\"0\" cy=\"0\" rx=\"27\" ry=\"15.6\" transform=\"rotate(-45)\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  </g>\n  <text x=\"240\" y=\"160\" text-anchor=\"middle\" font-size=\"13\">[1 0.5; 0.5 1]</text>\n  <text x=\"240\" y=\"178\" text-anchor=\"middle\" font-size=\"12\">tilted up-right</text>\n  <g transform=\"translate(400,80)\">\n    <line x1=\"-60\" y1=\"0\" x2=\"60\" y2=\"0\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><line x1=\"0\" y1=\"-60\" x2=\"0\" y2=\"60\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n    <ellipse cx=\"0\" cy=\"0\" rx=\"27\" ry=\"15.6\" transform=\"rotate(45)\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  </g>\n  <text x=\"400\" y=\"160\" text-anchor=\"middle\" font-size=\"13\">[1 −0.5; −0.5 1]</text>\n  <text x=\"400\" y=\"178\" text-anchor=\"middle\" font-size=\"12\">tilted down-right</text>\n  <g transform=\"translate(560,80)\">\n    <line x1=\"-60\" y1=\"0\" x2=\"60\" y2=\"0\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><line x1=\"0\" y1=\"-60\" x2=\"0\" y2=\"60\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n    <ellipse cx=\"0\" cy=\"0\" rx=\"22\" ry=\"44\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  </g>\n  <text x=\"560\" y=\"160\" text-anchor=\"middle\" font-size=\"13\">[1 0; 0 4]</text>\n  <text x=\"560\" y=\"178\" text-anchor=\"middle\" font-size=\"12\">taller, no tilt</text>\n</svg>\n<figcaption>One-standard-deviation contours of four bivariate normals (x horizontal, y vertical). The sign of the off-diagonal entry sets the tilt; unequal diagonal entries with a zero off-diagonal stretch the cloud along an axis (SD 2 vertically when Var(y) = 4).</figcaption>\n</figure>\n\n<p>To see how a point cloud changes with correlation, open the <a href=\"#/lab/pca\">PCA lab</a>; lesson 7 explains its principal axes.</p>\n\n<div class=\"callout pitfall\">\n<p>Variance is in squared units. A variance of 4 means an SD of 2, so a diagonal entry of 4 makes the cloud twice as wide, not four times. And a correlation of zero means no <em>linear</em> association; a U-shaped relation can still be strong.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Poisson has mean equal to variance; binomial has variance \\(np(1-p)\\), which is smaller than its mean. Do not use \\(np\\) for the binomial variance.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Question 1402-079 shows a scatter of a two-dimensional normal and asks which covariance matrix could produce it. Read the picture in two steps: is the cloud tilted (and which way) or axis-aligned; and if axis-aligned, is it round or longer along one axis? Tilt up-right means a positive off-diagonal, down-right negative, none zero. Then check that the two axes show the same spread before trusting equal diagonal entries.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: why the binomial looks normal for large n</summary>\n<p>A binomial count is a sum of n independent 0/1 variables, so by the central limit theorem it is approximately normal with mean \\(np\\) and variance \\(np(1-p)\\) when both \\(np\\) and \\(n(1-p)\\) are reasonably large (a common rule is at least 10). When n is large and p small, it is instead close to a Poisson with \\(\\lambda = np\\): rare events in many trials.</p>\n</details>\n",
      "keyPoints": [
        "Var(X) = E[(X − μ)²] = E[X²] − μ²; SD = √Var, in the data's units",
        "Var(aX + b) = a² Var(X); Var(X + Y) = Var X + Var Y + 2 Cov(X, Y)",
        "Binomial(n, p): mean np, variance np(1 − p); Poisson(λ): mean = variance = λ",
        "Exponential(θ): density θe^(−θx), mean 1/θ; P(X > t) = e^(−θt)",
        "Normal: 68% within 1 SD, 95% within 1.96 SD, 99.7% within 3 SD; z = (x − μ)/σ",
        "Covariance matrix: variances on the diagonal, covariances off it; symmetric",
        "Off-diagonal sign sets the tilt of a 2-D cloud; unequal diagonal with zero off-diagonal stretches it along an axis"
      ],
      "videos": [
        {
          "id": "oI3hZJqXJuc",
          "note": "Core: what a probability distribution is, discrete and continuous."
        },
        {
          "id": "zeJD6dqJ5lo",
          "note": "Optional: mean, variance and the central limit theorem made visual."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "X is binomial with \\(n = 50\\) and \\(p = 0.1\\). What is its variance?",
          "answer": 4.5,
          "tolerance": 0.01,
          "explain": "\\(np(1-p) = 50 \\times 0.1 \\times 0.9 = 4.5\\). The mean is \\(np = 5\\)."
        },
        {
          "type": "mcq",
          "q": "A Poisson variable has mean 4. What is its variance?",
          "options": [
            "2",
            "4",
            "16",
            "0.25"
          ],
          "answer": 1,
          "explain": "For a Poisson distribution the variance equals the mean, \\(\\lambda = 4\\). 2 is the standard deviation; 16 would be the square of the mean."
        },
        {
          "type": "tf",
          "q": "If two variables have correlation zero, the off-diagonal entries of their covariance matrix are zero.",
          "answer": true,
          "explain": "True: \\(\\operatorname{Cov}(X,Y) = \\rho\\,\\sigma_X\\sigma_Y = 0\\). (The converse needs care only when an SD is zero.)"
        },
        {
          "type": "numeric",
          "q": "\\(\\operatorname{Var}(X) = 5\\). What is \\(\\operatorname{Var}(2X + 3)\\)?",
          "answer": 20,
          "tolerance": 0,
          "explain": "\\(\\operatorname{Var}(aX + b) = a^2\\operatorname{Var}(X) = 4 \\times 5 = 20\\). The +3 shifts the distribution and does not change its spread."
        },
        {
          "type": "mcq",
          "q": "A two-dimensional normal cloud lies along the line \\(y = -x\\) (high x with low y). Which covariance matrix fits?",
          "options": [
            "\\(\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}\\)",
            "\\(\\begin{bmatrix} 1 & 0.8 \\\\ 0.8 & 1 \\end{bmatrix}\\)",
            "\\(\\begin{bmatrix} 1 & -0.8 \\\\ -0.8 & 1 \\end{bmatrix}\\)",
            "\\(\\begin{bmatrix} 4 & 0 \\\\ 0 & 1 \\end{bmatrix}\\)"
          ],
          "answer": 2,
          "explain": "High x with low y is a negative covariance, so the off-diagonal must be negative. The identity is a round cloud, the positive matrix tilts up-right, and the diagonal one is stretched along the x-axis without tilt."
        },
        {
          "type": "multi",
          "q": "Which statements about a normal distribution are true? (choose all that apply)",
          "options": [
            "Mean, median and mode are equal",
            "About 95% of values lie within 1.96 SD of the mean",
            "The variance is in the same units as the data",
            "It is symmetric about its mean"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "The normal is symmetric with mean = median = mode, and 95% lies within ±1.96 SD. The variance is in squared units; the SD is in the data's units."
        }
      ],
      "examQuestions": [
        "1402-079"
      ]
    },
    {
      "id": "m01-l05",
      "title": "Bayes decisions: the optimal classifier and Bayes risk",
      "minutes": 30,
      "topics": [
        "FND-02",
        "FND-03"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must find a Bayes-optimal decision region, and know when the Bayes risk is zero and when a Gaussian decision boundary is a straight line.</p>\n<ul>\n<li><strong>Essentials:</strong> choose the class with the larger \\(p(x \\mid y)\\,P(y)\\); with equal priors, set the two densities equal, solve for x, then test one point on each side to see which class owns which interval.</li>\n<li><strong>Tiny example:</strong> healthy N(10, 2²) and diseased N(16, 2²) with equal priors cross midway, so the cut-off is 13.</li>\n<li><strong>Common traps:</strong> a linearly separable training set does not mean zero Bayes risk, and only <em>equal</em> covariance matrices give a linear boundary (diagonal or proportional ones do not).</li>\n</ul>\n<p><strong>Emphasis: direct exam.</strong> 1401-051 (solve \\(x^2/9 = x/9 + 1/6\\) on [0, 3]), 1400-051 (zero Bayes risk means the class distributions do not overlap) and 1401-055 (linear only with equal covariances). No lab: these are worked by hand.</p>\n</div>\n\n<p>Suppose you knew exactly how a biomarker is distributed in healthy and diseased patients. What is the best possible rule for calling a new patient one or the other, and how many mistakes would even that rule make? Bayes decision theory answers both questions. It is the benchmark every machine-learning classifier in later modules is measured against.</p>\n\n<div class=\"callout clinical\">\n<p>Choosing a cut-off for troponin, D-dimer or HbA1c is a Bayes decision. The cut-off depends on how the marker is distributed in each group, on how common the disease is in the people you test, and on how bad a missed diagnosis is compared with a false alarm.</p>\n</div>\n\n<h2>The Bayes decision rule</h2>\n<p>Each class \\(y\\) has a <span class=\"term\" data-term=\"Class-conditional density\">class-conditional density</span> \\(p(x \\mid y)\\) and a prior \\(P(y)\\). By Bayes' theorem the posterior is proportional to \\(p(x \\mid y)P(y)\\). The <span class=\"term\" data-term=\"Bayes decision rule\">Bayes decision rule</span> assigns x to the class with the largest posterior:</p>\n<div class=\"callout math\">\n\\[ \\hat{y}(x) = \\arg\\max_y \\; p(x \\mid y)\\,P(y) \\]\n<p>\\(\\arg\\max_y\\) means \"the value of y that makes the expression largest\". With two classes, choose class 1 when \\(p(x \\mid 1)P(1) > p(x \\mid 0)P(0)\\). The <span class=\"term\" data-term=\"Decision boundary\">decision boundary</span> is where the two sides are equal. With <strong>equal priors</strong> the priors cancel and you simply compare the two densities.</p>\n<p>The <span class=\"term\" data-term=\"Bayes risk\">Bayes risk</span> is the expected loss of this optimal rule. With 0–1 loss (every error costs 1) it is the Bayes error:</p>\n\\[ R^{*} = \\int \\min\\big(p(x \\mid 0)P(0),\\; p(x \\mid 1)P(1)\\big)\\,dx \\]\n<p>the area where the two weighted densities overlap. It is zero exactly when, for (almost) every x, at most one class can occur: the class distributions do not overlap.</p>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 220\" role=\"img\" aria-label=\"Two overlapping bell curves for healthy and diseased patients with a threshold at 13 and the overlap shaded\">\n  <polygon points=\"40.0,170.0 40.0,170.0 43.1,170.0 46.2,170.0 49.3,170.0 52.4,170.0 55.6,170.0 58.7,170.0 61.8,170.0 64.9,170.0 68.0,170.0 71.1,170.0 74.2,170.0 77.3,170.0 80.4,170.0 83.6,170.0 86.7,170.0 89.8,170.0 92.9,170.0 96.0,170.0 99.1,170.0 102.2,170.0 105.3,170.0 108.4,170.0 111.6,170.0 114.7,170.0 117.8,170.0 120.9,170.0 124.0,170.0 127.1,170.0 130.2,170.0 133.3,170.0 136.4,170.0 139.6,170.0 142.7,170.0 145.8,170.0 148.9,170.0 152.0,170.0 155.1,170.0 158.2,170.0 161.3,170.0 164.4,170.0 167.6,169.9 170.7,169.9 173.8,169.9 176.9,169.9 180.0,169.9 183.1,169.8 186.2,169.8 189.3,169.8 192.4,169.7 195.6,169.7 198.7,169.6 201.8,169.6 204.9,169.5 208.0,169.4 211.1,169.3 214.2,169.1 217.3,169.0 220.4,168.8 223.6,168.6 226.7,168.4 229.8,168.2 232.9,167.9 236.0,167.5 239.1,167.2 242.2,166.8 245.3,166.3 248.4,165.7 251.6,165.1 254.7,164.5 257.8,163.7 260.9,162.9 264.0,162.0 267.1,161.0 270.2,159.9 273.3,158.7 276.4,157.3 279.6,155.9 282.7,154.3 285.8,152.6 288.9,150.7 292.0,148.7 295.1,146.6 298.2,144.3 301.3,141.8 304.4,139.2 307.6,136.4 310.7,133.5 313.8,130.4 316.9,127.1 320.0,123.7 323.1,127.1 326.2,130.4 329.3,133.5 332.4,136.4 335.6,139.2 338.7,141.8 341.8,144.3 344.9,146.6 348.0,148.7 351.1,150.7 354.2,152.6 357.3,154.3 360.4,155.9 363.6,157.3 366.7,158.7 369.8,159.9 372.9,161.0 376.0,162.0 379.1,162.9 382.2,163.7 385.3,164.5 388.4,165.1 391.6,165.7 394.7,166.3 397.8,166.8 400.9,167.2 404.0,167.5 407.1,167.9 410.2,168.2 413.3,168.4 416.4,168.6 419.6,168.8 422.7,169.0 425.8,169.1 428.9,169.3 432.0,169.4 435.1,169.5 438.2,169.6 441.3,169.6 444.4,169.7 447.6,169.7 450.7,169.8 453.8,169.8 456.9,169.8 460.0,169.9 463.1,169.9 466.2,169.9 469.3,169.9 472.4,169.9 475.6,170.0 478.7,170.0 481.8,170.0 484.9,170.0 488.0,170.0 491.1,170.0 494.2,170.0 497.3,170.0 500.4,170.0 503.6,170.0 506.7,170.0 509.8,170.0 512.9,170.0 516.0,170.0 519.1,170.0 522.2,170.0 525.3,170.0 528.4,170.0 531.6,170.0 534.7,170.0 537.8,170.0 540.9,170.0 544.0,170.0 547.1,170.0 550.2,170.0 553.3,170.0 556.4,170.0 559.6,170.0 562.7,170.0 565.8,170.0 568.9,170.0 572.0,170.0 575.1,170.0 578.2,170.0 581.3,170.0 584.4,170.0 587.6,170.0 590.7,170.0 593.8,170.0 596.9,170.0 600.0,170.0 600.0,170.0\" fill=\"var(--bad)\" fill-opacity=\"0.25\" stroke=\"none\"/>\n  <polyline points=\"40.0,168.4 43.1,168.2 46.2,167.9 49.3,167.5 52.4,167.2 55.6,166.8 58.7,166.3 61.8,165.7 64.9,165.1 68.0,164.5 71.1,163.7 74.2,162.9 77.3,162.0 80.4,161.0 83.6,159.9 86.7,158.7 89.8,157.3 92.9,155.9 96.0,154.3 99.1,152.6 102.2,150.7 105.3,148.7 108.4,146.6 111.6,144.3 114.7,141.8 117.8,139.2 120.9,136.4 124.0,133.5 127.1,130.4 130.2,127.1 133.3,123.7 136.4,120.2 139.6,116.5 142.7,112.7 145.8,108.8 148.9,104.8 152.0,100.6 155.1,96.5 158.2,92.2 161.3,87.9 164.4,83.6 167.6,79.3 170.7,75.0 173.8,70.7 176.9,66.5 180.0,62.5 183.1,58.5 186.2,54.7 189.3,51.0 192.4,47.5 195.6,44.3 198.7,41.2 201.8,38.5 204.9,36.0 208.0,33.8 211.1,31.9 214.2,30.3 217.3,29.1 220.4,28.2 223.6,27.7 226.7,27.5 229.8,27.7 232.9,28.2 236.0,29.1 239.1,30.3 242.2,31.9 245.3,33.8 248.4,36.0 251.6,38.5 254.7,41.2 257.8,44.3 260.9,47.5 264.0,51.0 267.1,54.7 270.2,58.5 273.3,62.5 276.4,66.5 279.6,70.7 282.7,75.0 285.8,79.3 288.9,83.6 292.0,87.9 295.1,92.2 298.2,96.5 301.3,100.6 304.4,104.8 307.6,108.8 310.7,112.7 313.8,116.5 316.9,120.2 320.0,123.7 323.1,127.1 326.2,130.4 329.3,133.5 332.4,136.4 335.6,139.2 338.7,141.8 341.8,144.3 344.9,146.6 348.0,148.7 351.1,150.7 354.2,152.6 357.3,154.3 360.4,155.9 363.6,157.3 366.7,158.7 369.8,159.9 372.9,161.0 376.0,162.0 379.1,162.9 382.2,163.7 385.3,164.5 388.4,165.1 391.6,165.7 394.7,166.3 397.8,166.8 400.9,167.2 404.0,167.5 407.1,167.9 410.2,168.2 413.3,168.4 416.4,168.6 419.6,168.8 422.7,169.0 425.8,169.1 428.9,169.3 432.0,169.4 435.1,169.5 438.2,169.6 441.3,169.6 444.4,169.7 447.6,169.7 450.7,169.8 453.8,169.8 456.9,169.8 460.0,169.9 463.1,169.9 466.2,169.9 469.3,169.9 472.4,169.9 475.6,170.0 478.7,170.0 481.8,170.0 484.9,170.0 488.0,170.0 491.1,170.0 494.2,170.0 497.3,170.0 500.4,170.0 503.6,170.0 506.7,170.0 509.8,170.0 512.9,170.0 516.0,170.0 519.1,170.0 522.2,170.0 525.3,170.0 528.4,170.0 531.6,170.0 534.7,170.0 537.8,170.0 540.9,170.0 544.0,170.0 547.1,170.0 550.2,170.0 553.3,170.0 556.4,170.0 559.6,170.0 562.7,170.0 565.8,170.0 568.9,170.0 572.0,170.0 575.1,170.0 578.2,170.0 581.3,170.0 584.4,170.0 587.6,170.0 590.7,170.0 593.8,170.0 596.9,170.0 600.0,170.0\" fill=\"none\" stroke=\"var(--ok)\" stroke-width=\"2.5\"/>\n  <polyline points=\"40.0,170.0 43.1,170.0 46.2,170.0 49.3,170.0 52.4,170.0 55.6,170.0 58.7,170.0 61.8,170.0 64.9,170.0 68.0,170.0 71.1,170.0 74.2,170.0 77.3,170.0 80.4,170.0 83.6,170.0 86.7,170.0 89.8,170.0 92.9,170.0 96.0,170.0 99.1,170.0 102.2,170.0 105.3,170.0 108.4,170.0 111.6,170.0 114.7,170.0 117.8,170.0 120.9,170.0 124.0,170.0 127.1,170.0 130.2,170.0 133.3,170.0 136.4,170.0 139.6,170.0 142.7,170.0 145.8,170.0 148.9,170.0 152.0,170.0 155.1,170.0 158.2,170.0 161.3,170.0 164.4,170.0 167.6,169.9 170.7,169.9 173.8,169.9 176.9,169.9 180.0,169.9 183.1,169.8 186.2,169.8 189.3,169.8 192.4,169.7 195.6,169.7 198.7,169.6 201.8,169.6 204.9,169.5 208.0,169.4 211.1,169.3 214.2,169.1 217.3,169.0 220.4,168.8 223.6,168.6 226.7,168.4 229.8,168.2 232.9,167.9 236.0,167.5 239.1,167.2 242.2,166.8 245.3,166.3 248.4,165.7 251.6,165.1 254.7,164.5 257.8,163.7 260.9,162.9 264.0,162.0 267.1,161.0 270.2,159.9 273.3,158.7 276.4,157.3 279.6,155.9 282.7,154.3 285.8,152.6 288.9,150.7 292.0,148.7 295.1,146.6 298.2,144.3 301.3,141.8 304.4,139.2 307.6,136.4 310.7,133.5 313.8,130.4 316.9,127.1 320.0,123.7 323.1,120.2 326.2,116.5 329.3,112.7 332.4,108.8 335.6,104.8 338.7,100.6 341.8,96.5 344.9,92.2 348.0,87.9 351.1,83.6 354.2,79.3 357.3,75.0 360.4,70.7 363.6,66.5 366.7,62.5 369.8,58.5 372.9,54.7 376.0,51.0 379.1,47.5 382.2,44.3 385.3,41.2 388.4,38.5 391.6,36.0 394.7,33.8 397.8,31.9 400.9,30.3 404.0,29.1 407.1,28.2 410.2,27.7 413.3,27.5 416.4,27.7 419.6,28.2 422.7,29.1 425.8,30.3 428.9,31.9 432.0,33.8 435.1,36.0 438.2,38.5 441.3,41.2 444.4,44.3 447.6,47.5 450.7,51.0 453.8,54.7 456.9,58.5 460.0,62.5 463.1,66.5 466.2,70.7 469.3,75.0 472.4,79.3 475.6,83.6 478.7,87.9 481.8,92.2 484.9,96.5 488.0,100.6 491.1,104.8 494.2,108.8 497.3,112.7 500.4,116.5 503.6,120.2 506.7,123.7 509.8,127.1 512.9,130.4 516.0,133.5 519.1,136.4 522.2,139.2 525.3,141.8 528.4,144.3 531.6,146.6 534.7,148.7 537.8,150.7 540.9,152.6 544.0,154.3 547.1,155.9 550.2,157.3 553.3,158.7 556.4,159.9 559.6,161.0 562.7,162.0 565.8,162.9 568.9,163.7 572.0,164.5 575.1,165.1 578.2,165.7 581.3,166.3 584.4,166.8 587.6,167.2 590.7,167.5 593.8,167.9 596.9,168.2 600.0,168.4\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2.5\"/>\n  <line x1=\"40\" y1=\"170.0\" x2=\"600\" y2=\"170.0\" stroke=\"currentColor\"/>\n  <line x1=\"320.0\" y1=\"15\" x2=\"320.0\" y2=\"170.0\" stroke=\"currentColor\" stroke-dasharray=\"5 4\"/>\n  <text x=\"226.7\" y=\"200\" text-anchor=\"middle\" font-size=\"13\">10</text>\n  <text x=\"320.0\" y=\"200\" text-anchor=\"middle\" font-size=\"13\">13 (threshold)</text>\n  <text x=\"413.3\" y=\"200\" text-anchor=\"middle\" font-size=\"13\">16</text>\n  <text x=\"170.7\" y=\"40\" text-anchor=\"middle\" font-size=\"13\">healthy</text>\n  <text x=\"469.3\" y=\"40\" text-anchor=\"middle\" font-size=\"13\">disease</text>\n  <text x=\"600\" y=\"215\" text-anchor=\"end\" font-size=\"12\">biomarker level</text>\n</svg>\n<figcaption>Healthy N(10, 2²) and diseased N(16, 2²) with equal priors. The Bayes rule calls everything above 13 \"disease\". The shaded overlap is the Bayes error: about 6.7%, and no classifier using this biomarker alone can do better.</figcaption>\n</figure>\n\n<div class=\"callout example\">\n<p><strong>Equal priors.</strong> Healthy N(10, 2²), diseased N(16, 2²). The densities have the same shape, so they cross midway: threshold 13. The error is the healthy tail above 13 plus the diseased tail below 13: \\(z = 3/2 = 1.5\\) each side, \\(\\Phi(-1.5) \\approx 0.067\\) (\\(\\Phi(z)\\) is the share of a standard normal curve lying below z), and \\(R^{*} = 0.5 \\times 0.067 + 0.5 \\times 0.067 \\approx 0.067\\).</p>\n<p><strong>Unequal priors.</strong> Now only 10% of tested patients are diseased. Setting \\(\\log[p(x \\mid 1) \\cdot 0.1] = \\log[p(x \\mid 0) \\cdot 0.9]\\):</p>\n\\[ \\frac{(x - 10)^2 - (x - 16)^2}{8} = \\ln 9 \\;\\Rightarrow\\; \\frac{12x - 156}{8} = \\ln 9 \\;\\Rightarrow\\; x = 13 + \\tfrac{2}{3}\\ln 9 \\approx 14.46 \\]\n<p>A rarer disease needs stronger evidence, so the cut-off moves up.</p>\n<p><strong>Unequal costs.</strong> Back to equal priors, but missing the disease is 10 times worse than a false alarm. Call \"disease\" when \\(10\\,P(1 \\mid x) > P(0 \\mid x)\\), i.e. when the likelihood ratio exceeds 0.1: \\((12x - 156)/8 > \\ln 0.1\\), so \\(x > 13 - \\tfrac{2}{3}\\ln 10 \\approx 11.46\\). Costly misses push the cut-off down.</p>\n<p><strong>Polynomial densities.</strong> On [0, 3], \\(p(x \\mid 0) = x^2/9\\) and \\(p(x \\mid 1) = x/9 + 1/6\\), equal priors (question 1401-051). Class 0 wins where \\(x^2/9 > x/9 + 1/6\\); multiplying by 18, \\(2x^2 - 2x - 3 > 0\\), whose positive root is \\(x = (1 + \\sqrt 7)/2 \\approx 1.82\\). Check: at \\(x = 3\\), \\(1 > 0.5\\) (class 0); at \\(x = 0\\), \\(0 < 1/6\\) (class 1).</p>\n</div>\n\n<h2>Gaussian classes: linear or quadratic boundary</h2>\n<p>When both classes are Gaussian, the log of the density ratio contains a term \\(-\\tfrac{1}{2}x^{\\mathsf T}(\\Sigma_1^{-1} - \\Sigma_0^{-1})x\\). Here \\(\\Sigma_0\\) and \\(\\Sigma_1\\) are the two classes' covariance matrices (<a href=\"#/l/m01-l04\">lesson 4</a>), \\(\\Sigma^{-1}\\) is a matrix inverse and \\(x^{\\mathsf T}\\) is x written as a row, so the term is made of squares and products of the features. If the two covariance matrices are <strong>equal</strong>, this quadratic term cancels and the boundary is linear (a straight line or flat plane): this is <span class=\"term\" data-term=\"LDA\">linear discriminant analysis</span>. If they differ in any way, the boundary is quadratic (<span class=\"term\" data-term=\"QDA\">QDA</span>), and can even split the space into separate regions.</p>\n<div class=\"callout example\">\n<p>Class 0 is N(0, 1) and class 1 is N(0, 4), equal priors. Setting the densities equal, \\(e^{-x^2/2} = \\tfrac{1}{2} e^{-x^2/8}\\), gives \\(x^2 = \\tfrac{8}{3}\\ln 2\\), so \\(|x| \\approx 1.36\\). Class 0 owns the middle interval (−1.36, 1.36) and class 1 both tails: two thresholds, not one. Here the variances differ only by a factor (4 = 4 × 1), yet the boundary is still not linear.</p>\n</div>\n\n<div class=\"callout key\">\n<p>The Bayes risk belongs to the problem, not to a model or a data set: it is set by how much the true class distributions overlap. More data cannot push error below it; only better features (less overlap) can. Zero Bayes risk means non-overlapping class distributions.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Zero training error, or a linearly separable training set, says nothing about the Bayes risk. A finite sample from overlapping classes can happen to be separable, and two classes that never overlap can still need a curved boundary (concentric rings). The Bayes risk is defined on the distributions, not on any particular sample.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Diagonal covariances, or covariances that are multiples of each other, are not enough for a linear boundary. Only equal covariance matrices remove the quadratic term.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Three past questions use this lesson. 1401-051: set \\(p(x \\mid 0) = p(x \\mid 1)\\), solve the quadratic, then test one point on each side to see which class owns which interval. 1400-051: Bayes risk is zero only when the class distributions do not overlap. 1401-055: a Gaussian Bayes boundary is linear only when the covariance matrices are equal.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: general losses</summary>\n<p>With a loss \\(L(a, y)\\) for taking action a when the truth is y, the Bayes rule picks the action minimising the posterior expected loss \\(\\sum_y L(a, y) P(y \\mid x)\\). For two classes with a miss costing \\(c_{\\text{FN}}\\) and a false alarm \\(c_{\\text{FP}}\\), choose disease when \\(P(1 \\mid x) / P(0 \\mid x) > c_{\\text{FP}} / c_{\\text{FN}}\\). The Bayes risk is still zero only if the classes do not overlap (assuming correct decisions cost nothing).</p>\n</details>\n",
      "keyPoints": [
        "Bayes rule: choose the class maximising p(x | y) P(y); with equal priors compare likelihoods",
        "Decision boundary: p(x | 1)P(1) = p(x | 0)P(0); solve, then test a point on each side",
        "Bayes error (0–1 loss) = ∫ min of the weighted densities: the overlap area",
        "Bayes risk is zero exactly when the class distributions do not overlap",
        "A rarer disease raises the cut-off (more evidence needed); a costlier miss lowers it",
        "Gaussian classes: equal covariances → linear (LDA); any difference → quadratic (QDA)",
        "Training separability or zero training error does not imply zero Bayes risk"
      ],
      "videos": [],
      "check": [
        {
          "type": "mcq",
          "q": "With equal priors and known class-conditional densities, the Bayes rule assigns a point x to the class with",
          "options": [
            "the larger prior",
            "the larger likelihood \\(p(x \\mid y)\\)",
            "the smaller likelihood",
            "the larger variance"
          ],
          "answer": 1,
          "explain": "Posterior ∝ likelihood × prior; equal priors cancel, so the larger \\(p(x \\mid y)\\) wins."
        },
        {
          "type": "numeric",
          "q": "Class 0 is N(4, 1) and class 1 is N(7, 1), equal priors. Where is the Bayes decision threshold?",
          "answer": 5.5,
          "tolerance": 0.01,
          "explain": "Equal variances and equal priors: the densities cross midway between the means, \\((4 + 7)/2 = 5.5\\)."
        },
        {
          "type": "tf",
          "q": "Collecting much more training data can reduce a classifier's error below the Bayes error.",
          "answer": false,
          "explain": "False. The Bayes error is the lowest error achievable with these features, set by the overlap of the true class distributions. More data reduces estimation error towards it, never below it."
        },
        {
          "type": "numeric",
          "q": "Class 0 is uniform on [0, 4], class 1 uniform on [2, 6], equal priors. What is the Bayes error?",
          "answer": 0.25,
          "tolerance": 0.005,
          "explain": "Each density is 0.25 on its interval, so each weighted density is 0.125. They overlap on [2, 4] (length 2): \\(R^{*} = 0.125 \\times 2 = 0.25\\). Half of each class falls in the overlap, and whichever class you choose there, the other half-class is wrong."
        },
        {
          "type": "multi",
          "q": "Two classes have Gaussian likelihoods. In which cases is the Bayes decision boundary linear? (choose all that apply)",
          "options": [
            "The two covariance matrices are equal",
            "The means are equal and the variances differ",
            "Both covariances are diagonal but different",
            "Both classes share one covariance matrix, with unequal priors"
          ],
          "answer": [
            0,
            3
          ],
          "explain": "Equal covariances cancel the quadratic term; priors only shift the boundary, they do not bend it. Different covariances, diagonal or not, leave a quadratic term; equal means with different variances give a two-threshold (quadratic) boundary."
        }
      ],
      "examQuestions": [
        "1400-051",
        "1401-051",
        "1401-055"
      ]
    },
    {
      "id": "m01-l06",
      "title": "Hypothesis tests, p-values, confidence intervals and power",
      "minutes": 35,
      "topics": [
        "FND-04"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must state exactly what a p-value, a type I or II error and power are, build a 95% confidence interval, and correct for testing many hypotheses.</p>\n<ul>\n<li><strong>Essentials:</strong> 95% CI = estimate ± 1.96 SE with \\(\\text{SE} = s/\\sqrt n\\); with m tests, \\(P(\\text{at least one false positive}) = 1 - (1 - \\alpha)^m\\), and Bonferroni tests each at \\(\\alpha/m\\).</li>\n<li><strong>Tiny example:</strong> a mean fall of 8 mmHg with SD 20 in 100 patients gives SE 2 and 95% CI (4.1, 11.9), which excludes 0.</li>\n<li><strong>Common trap:</strong> the p-value is computed assuming H0 is true; it is not the probability that H0 is true.</li>\n</ul>\n<p><strong>Emphasis: curriculum extension.</strong> This is a prescribed topic (FND-04), but no past computational question in the bank tests it directly; expect definition and \"which change raises power\" items. <strong>Lab, 4 minutes:</strong> in the simulator below, draw 100 samples at n = 20 and then at n = 80: the intervals become about half as wide while about 95 of 100 still cover the true mean.</p>\n</div>\n\n<p>Every trial you read ends with a p-value or a confidence interval. Machine-learning papers use the same tools to claim that one model beats another. This lesson gives you exact definitions, the four outcomes of a test, what controls power, and why testing many hypotheses at once inflates false positives.</p>\n\n<div class=\"callout clinical\">\n<p>A hypothesis test is a diagnostic test applied to a study. The \"disease\" is a real effect. A type I error is a false positive (declaring an effect that is not there), a type II error a false negative, and power is the study's sensitivity for a real effect of a given size.</p>\n</div>\n\n<h2>The logic of a test</h2>\n<ol>\n<li>State a <span class=\"term\" data-term=\"Null hypothesis\">null hypothesis</span> H0 (no difference, no effect) and an alternative H1.</li>\n<li>Compute a test statistic, for example \\(z = (\\bar{x} - \\mu_0)/\\text{SE}\\), where \\(\\bar x\\) is the sample mean and \\(\\mu_0\\) the value H0 claims, measuring how far the data are from H0 in units of <span class=\"term\" data-term=\"Standard error\">standard error</span>.</li>\n<li>The <span class=\"term\" data-term=\"p-value\">p-value</span> is the probability, <em>assuming H0 is true</em>, of a statistic at least as extreme as the one observed.</li>\n<li>If \\(p \\le \\alpha\\) (the <span class=\"term\" data-term=\"Significance level\">significance level</span>, usually 0.05), reject H0.</li>\n</ol>\n\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th></th><th>H0 true (no effect)</th><th>H1 true (real effect)</th></tr></thead>\n<tbody>\n<tr><th>Reject H0</th><td><span class=\"term\" data-term=\"Type I error\">Type I error</span> (false positive), probability α</td><td>Correct: <span class=\"term\" data-term=\"Power\">power</span> = 1 − β</td></tr>\n<tr><th>Do not reject</th><td>Correct, probability 1 − α</td><td><span class=\"term\" data-term=\"Type II error\">Type II error</span> (false negative), probability β</td></tr>\n</tbody>\n</table>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 215\" role=\"img\" aria-label=\"Two bell curves, the null and the alternative, with the rejection threshold and the type I and type II error areas shaded\">\n  <polygon points=\"361.9,165.0 361.9,145.5 364.2,147.0 367.2,148.7 370.1,150.3 373.1,151.8 376.0,153.2 378.9,154.4 381.9,155.6 384.8,156.6 387.8,157.5 390.7,158.4 393.7,159.2 396.6,159.9 399.6,160.5 402.5,161.0 405.5,161.5 408.4,162.0 411.4,162.4 414.3,162.7 417.3,163.0 420.2,163.3 423.2,163.5 426.1,163.7 429.1,163.9 432.0,164.1 434.9,164.2 437.9,164.3 440.8,164.4 443.8,164.5 446.7,164.6 449.7,164.7 452.6,164.7 455.6,164.8 458.5,164.8 461.5,164.8 464.4,164.9 467.4,164.9 470.3,164.9 473.3,164.9 476.2,164.9 479.2,164.9 482.1,165.0 485.1,165.0 488.0,165.0 490.9,165.0 493.9,165.0 496.8,165.0 499.8,165.0 502.7,165.0 505.7,165.0 508.6,165.0 511.6,165.0 514.5,165.0 517.5,165.0 520.4,165.0 523.4,165.0 526.3,165.0 529.3,165.0 532.2,165.0 535.2,165.0 538.1,165.0 541.1,165.0 544.0,165.0 546.9,165.0 549.9,165.0 552.8,165.0 555.8,165.0 558.7,165.0 561.7,165.0 564.6,165.0 567.6,165.0 570.5,165.0 573.5,165.0 576.4,165.0 579.4,165.0 582.3,165.0 585.3,165.0 588.2,165.0 591.2,165.0 594.1,165.0 597.1,165.0 600.0,165.0 600.0,165.0\" fill=\"var(--bad)\" fill-opacity=\"0.35\"/>\n  <polygon points=\"40.0,165.0 40.0,165.0 42.9,165.0 45.9,165.0 48.8,165.0 51.8,165.0 54.7,165.0 57.7,165.0 60.6,165.0 63.6,165.0 66.5,165.0 69.5,165.0 72.4,165.0 75.4,165.0 78.3,165.0 81.3,165.0 84.2,165.0 87.2,165.0 90.1,165.0 93.1,165.0 96.0,165.0 98.9,165.0 101.9,165.0 104.8,165.0 107.8,165.0 110.7,165.0 113.7,165.0 116.6,165.0 119.6,165.0 122.5,165.0 125.5,165.0 128.4,165.0 131.4,165.0 134.3,165.0 137.3,165.0 140.2,165.0 143.2,165.0 146.1,165.0 149.1,165.0 152.0,165.0 154.9,165.0 157.9,165.0 160.8,164.9 163.8,164.9 166.7,164.9 169.7,164.9 172.6,164.9 175.6,164.9 178.5,164.8 181.5,164.8 184.4,164.8 187.4,164.7 190.3,164.7 193.3,164.6 196.2,164.5 199.2,164.4 202.1,164.3 205.1,164.2 208.0,164.1 210.9,163.9 213.9,163.7 216.8,163.5 219.8,163.3 222.7,163.0 225.7,162.7 228.6,162.4 231.6,162.0 234.5,161.5 237.5,161.0 240.4,160.5 243.4,159.9 246.3,159.2 249.3,158.4 252.2,157.5 255.2,156.6 258.1,155.6 261.1,154.4 264.0,153.2 266.9,151.8 269.9,150.3 272.8,148.7 275.8,147.0 278.7,145.1 281.7,143.1 284.6,141.0 287.6,138.7 290.5,136.2 293.5,133.7 296.4,130.9 299.4,128.0 302.3,125.0 305.3,121.8 308.2,118.5 311.2,115.1 314.1,111.5 317.1,107.9 320.0,104.1 322.9,100.3 325.9,96.4 328.8,92.4 331.8,88.4 334.7,84.3 337.7,80.3 340.6,76.3 343.6,72.3 346.5,68.4 349.5,64.6 352.4,60.9 355.4,57.3 358.3,53.9 361.3,50.7 361.9,50.1 361.9,165.0\" fill=\"var(--accent)\" fill-opacity=\"0.2\"/>\n  <polyline points=\"40.0,164.7 42.9,164.7 45.9,164.6 48.8,164.5 51.8,164.4 54.7,164.3 57.7,164.2 60.6,164.1 63.6,163.9 66.5,163.7 69.5,163.5 72.4,163.3 75.4,163.0 78.3,162.7 81.3,162.4 84.2,162.0 87.2,161.5 90.1,161.0 93.1,160.5 96.0,159.9 98.9,159.2 101.9,158.4 104.8,157.5 107.8,156.6 110.7,155.6 113.7,154.4 116.6,153.2 119.6,151.8 122.5,150.3 125.5,148.7 128.4,147.0 131.4,145.1 134.3,143.1 137.3,141.0 140.2,138.7 143.2,136.2 146.1,133.7 149.1,130.9 152.0,128.0 154.9,125.0 157.9,121.8 160.8,118.5 163.8,115.1 166.7,111.5 169.7,107.9 172.6,104.1 175.6,100.3 178.5,96.4 181.5,92.4 184.4,88.4 187.4,84.3 190.3,80.3 193.3,76.3 196.2,72.3 199.2,68.4 202.1,64.6 205.1,60.9 208.0,57.3 210.9,53.9 213.9,50.7 216.8,47.6 219.8,44.8 222.7,42.2 225.7,39.9 228.6,37.9 231.6,36.1 234.5,34.7 237.5,33.5 240.4,32.7 243.4,32.2 246.3,32.0 249.3,32.2 252.2,32.7 255.2,33.5 258.1,34.7 261.1,36.1 264.0,37.9 266.9,39.9 269.9,42.2 272.8,44.8 275.8,47.6 278.7,50.7 281.7,53.9 284.6,57.3 287.6,60.9 290.5,64.6 293.5,68.4 296.4,72.3 299.4,76.3 302.3,80.3 305.3,84.3 308.2,88.4 311.2,92.4 314.1,96.4 317.1,100.3 320.0,104.1 322.9,107.9 325.9,111.5 328.8,115.1 331.8,118.5 334.7,121.8 337.7,125.0 340.6,128.0 343.6,130.9 346.5,133.7 349.5,136.2 352.4,138.7 355.4,141.0 358.3,143.1 361.3,145.1 364.2,147.0 367.2,148.7 370.1,150.3 373.1,151.8 376.0,153.2 378.9,154.4 381.9,155.6 384.8,156.6 387.8,157.5 390.7,158.4 393.7,159.2 396.6,159.9 399.6,160.5 402.5,161.0 405.5,161.5 408.4,162.0 411.4,162.4 414.3,162.7 417.3,163.0 420.2,163.3 423.2,163.5 426.1,163.7 429.1,163.9 432.0,164.1 434.9,164.2 437.9,164.3 440.8,164.4 443.8,164.5 446.7,164.6 449.7,164.7 452.6,164.7 455.6,164.8 458.5,164.8 461.5,164.8 464.4,164.9 467.4,164.9 470.3,164.9 473.3,164.9 476.2,164.9 479.2,164.9 482.1,165.0 485.1,165.0 488.0,165.0 490.9,165.0 493.9,165.0 496.8,165.0 499.8,165.0 502.7,165.0 505.7,165.0 508.6,165.0 511.6,165.0 514.5,165.0 517.5,165.0 520.4,165.0 523.4,165.0 526.3,165.0 529.3,165.0 532.2,165.0 535.2,165.0 538.1,165.0 541.1,165.0 544.0,165.0 546.9,165.0 549.9,165.0 552.8,165.0 555.8,165.0 558.7,165.0 561.7,165.0 564.6,165.0 567.6,165.0 570.5,165.0 573.5,165.0 576.4,165.0 579.4,165.0 582.3,165.0 585.3,165.0 588.2,165.0 591.2,165.0 594.1,165.0 597.1,165.0 600.0,165.0\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"/>\n  <polyline points=\"40.0,165.0 42.9,165.0 45.9,165.0 48.8,165.0 51.8,165.0 54.7,165.0 57.7,165.0 60.6,165.0 63.6,165.0 66.5,165.0 69.5,165.0 72.4,165.0 75.4,165.0 78.3,165.0 81.3,165.0 84.2,165.0 87.2,165.0 90.1,165.0 93.1,165.0 96.0,165.0 98.9,165.0 101.9,165.0 104.8,165.0 107.8,165.0 110.7,165.0 113.7,165.0 116.6,165.0 119.6,165.0 122.5,165.0 125.5,165.0 128.4,165.0 131.4,165.0 134.3,165.0 137.3,165.0 140.2,165.0 143.2,165.0 146.1,165.0 149.1,165.0 152.0,165.0 154.9,165.0 157.9,165.0 160.8,164.9 163.8,164.9 166.7,164.9 169.7,164.9 172.6,164.9 175.6,164.9 178.5,164.8 181.5,164.8 184.4,164.8 187.4,164.7 190.3,164.7 193.3,164.6 196.2,164.5 199.2,164.4 202.1,164.3 205.1,164.2 208.0,164.1 210.9,163.9 213.9,163.7 216.8,163.5 219.8,163.3 222.7,163.0 225.7,162.7 228.6,162.4 231.6,162.0 234.5,161.5 237.5,161.0 240.4,160.5 243.4,159.9 246.3,159.2 249.3,158.4 252.2,157.5 255.2,156.6 258.1,155.6 261.1,154.4 264.0,153.2 266.9,151.8 269.9,150.3 272.8,148.7 275.8,147.0 278.7,145.1 281.7,143.1 284.6,141.0 287.6,138.7 290.5,136.2 293.5,133.7 296.4,130.9 299.4,128.0 302.3,125.0 305.3,121.8 308.2,118.5 311.2,115.1 314.1,111.5 317.1,107.9 320.0,104.1 322.9,100.3 325.9,96.4 328.8,92.4 331.8,88.4 334.7,84.3 337.7,80.3 340.6,76.3 343.6,72.3 346.5,68.4 349.5,64.6 352.4,60.9 355.4,57.3 358.3,53.9 361.3,50.7 364.2,47.6 367.2,44.8 370.1,42.2 373.1,39.9 376.0,37.9 378.9,36.1 381.9,34.7 384.8,33.5 387.8,32.7 390.7,32.2 393.7,32.0 396.6,32.2 399.6,32.7 402.5,33.5 405.5,34.7 408.4,36.1 411.4,37.9 414.3,39.9 417.3,42.2 420.2,44.8 423.2,47.6 426.1,50.7 429.1,53.9 432.0,57.3 434.9,60.9 437.9,64.6 440.8,68.4 443.8,72.3 446.7,76.3 449.7,80.3 452.6,84.3 455.6,88.4 458.5,92.4 461.5,96.4 464.4,100.3 467.4,104.1 470.3,107.9 473.3,111.5 476.2,115.1 479.2,118.5 482.1,121.8 485.1,125.0 488.0,128.0 490.9,130.9 493.9,133.7 496.8,136.2 499.8,138.7 502.7,141.0 505.7,143.1 508.6,145.1 511.6,147.0 514.5,148.7 517.5,150.3 520.4,151.8 523.4,153.2 526.3,154.4 529.3,155.6 532.2,156.6 535.2,157.5 538.1,158.4 541.1,159.2 544.0,159.9 546.9,160.5 549.9,161.0 552.8,161.5 555.8,162.0 558.7,162.4 561.7,162.7 564.6,163.0 567.6,163.3 570.5,163.5 573.5,163.7 576.4,163.9 579.4,164.1 582.3,164.2 585.3,164.3 588.2,164.4 591.2,164.5 594.1,164.6 597.1,164.7 600.0,164.7\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <line x1=\"40\" y1=\"165.0\" x2=\"600\" y2=\"165.0\" stroke=\"currentColor\"/>\n  <line x1=\"361.9\" y1=\"18\" x2=\"361.9\" y2=\"165.0\" stroke=\"currentColor\" stroke-dasharray=\"5 4\"/>\n  <text x=\"246.3\" y=\"30\" text-anchor=\"middle\" font-size=\"13\">H0 true</text>\n  <text x=\"440.8\" y=\"30\" text-anchor=\"middle\" font-size=\"13\">H1 true (real effect)</text>\n  <text x=\"361.9\" y=\"192\" text-anchor=\"middle\" font-size=\"13\">reject H0 beyond 1.96</text>\n  <text x=\"317.1\" y=\"150\" text-anchor=\"middle\" font-size=\"12\">β</text>\n  <text x=\"384.8\" y=\"158\" text-anchor=\"middle\" font-size=\"12\">α/2</text>\n  <text x=\"600\" y=\"210\" text-anchor=\"end\" font-size=\"12\">test statistic (z)</text>\n</svg>\n<figcaption>If H0 is true, the statistic follows the black curve; shading beyond 1.96 is the type I error rate (α/2 in this upper tail). If a real effect shifts it to the blue curve, the blue-shaded part below 1.96 is β, the type II error rate; everything above 1.96 is power (here about 71%).</figcaption>\n</figure>\n\n<h2>Confidence intervals</h2>\n<div class=\"callout math\">\n<p>For a mean or a difference estimated from a large sample:</p>\n\\[ \\text{95\\% CI} = \\text{estimate} \\pm 1.96 \\times \\text{SE}, \\qquad \\text{SE of a mean} = \\frac{s}{\\sqrt n}, \\qquad \\text{SE of a proportion} = \\sqrt{\\frac{\\hat p(1 - \\hat p)}{n}} \\]\n<p>Here s is the sample standard deviation, n the sample size and \\(\\hat p\\) the observed proportion. Use 2.576 instead of 1.96 for a 99% interval. Because SE shrinks with \\(\\sqrt n\\), quadrupling the sample size halves the width of the interval.</p>\n</div>\n<p>Interpretation: if the study were repeated many times, 95% of the intervals built this way would contain the true value. A two-sided test at α = 0.05 rejects H0 exactly when the 95% CI excludes the null value.</p>\n\n<div class=\"widget\" data-widget=\"ci-simulator\"></div>\n\n<div class=\"callout example\">\n<p><strong>Lab exercise: what \"95% confidence\" means.</strong> Each press of <em>Draw 100 new samples</em> simulates 100 studies of systolic pressure in a population whose true mean is 130 mmHg (SD 15) and draws each study's confidence interval. The simulator uses the t distribution, which is a little wider than 1.96 SE when n is small.</p>\n<ol>\n<li><strong>n = 20, 95%: press Draw 100 new samples five times.</strong> Expected: the number of intervals that miss the true mean changes every time but averages about 5 of 100 (usually between 1 and 10 misses, that is a coverage of 90 to 99), and the average width stays near 14 mmHg. Check: width \\(= 2\\,t\\,s/\\sqrt n \\approx 2 \\times 2.093 \\times 15/\\sqrt{20} \\approx 14.0\\) mmHg, and misses are Binomial(100, 0.05) with mean 5 and SD 2.2.</li>\n<li><strong>Raise n to 80 and draw again.</strong> Expected: average width about 6.7 mmHg, half of the n = 20 value (\\(2 \\times 1.990 \\times 15/\\sqrt{80} \\approx 6.7\\)), coverage still about 95 of 100. Quadrupling n halves the width.</li>\n<li><strong>Return to n = 20 and compare 99% with 80%.</strong> Expected: 99% intervals about 19 mmHg wide (\\(t = 2.861\\)) and about 99 of 100 cover the truth; 80% intervals about 9 mmHg wide (\\(t = 1.328\\)) and about 80 of 100 cover it. Confidence is bought with width.</li>\n<li><strong>Set the true effect slider to 0, then to +5 with n = 80.</strong> Expected: with effect 0 the share of studies with \\(p < 0.05\\) is about 5% (the type I error rate); with effect +5 and n = 80 it is about 85% (power), compared with about 29% at n = 20.</li>\n</ol>\n<p>What it shows: \"95%\" describes the procedure over many studies, not the one interval you hold; larger samples buy narrower intervals at the same coverage, and power rises with n and with the true effect. The 85% power at n = 80 agrees with the normal approximation \\(P(Z > 1.96 - 5/(15/\\sqrt{80})) = P(Z > -1.02) \\approx 0.85\\).</p>\n</div>\n\n\n<div class=\"callout example\">\n<p><strong>A blood-pressure trial.</strong> 100 patients; mean fall in systolic pressure 8 mmHg, SD 20. SE \\(= 20/\\sqrt{100} = 2\\). 95% CI \\(= 8 \\pm 1.96 \\times 2 = (4.08, 11.92)\\), which excludes 0. Test statistic \\(z = 8/2 = 4\\); two-sided \\(p \\approx 0.00006\\).</p>\n<p><strong>A response rate.</strong> 30 of 100 respond. \\(\\hat p = 0.3\\), SE \\(= \\sqrt{0.3 \\times 0.7/100} \\approx 0.046\\), 95% CI \\(\\approx 0.3 \\pm 0.090 = (0.21, 0.39)\\).</p>\n<p><strong>Power and sample size.</strong> Suppose the true fall is 4 mmHg (SD 20). With \\(n = 100\\), SE = 2, and the test rejects when \\(\\bar x > 3.92\\): power \\(\\approx P(Z > (3.92 - 4)/2) = P(Z > -0.04) \\approx 0.52\\), a coin toss. With \\(n = 400\\), SE = 1, the threshold is 1.96 and power \\(\\approx P(Z > -2.04) \\approx 0.98\\).</p>\n<p><strong>Multiple testing.</strong> Test 20 true null hypotheses at α = 0.05: \\(P(\\text{at least one false positive}) = 1 - 0.95^{20} \\approx 0.64\\). The <span class=\"term\" data-term=\"Bonferroni correction\">Bonferroni correction</span> tests each at \\(0.05/20 = 0.0025\\), keeping that family-wise error at or below 0.05.</p>\n</div>\n\n<div class=\"callout key\">\n<p>Power rises with a larger sample, a larger true effect, less variability, and a larger α. A non-significant result from an underpowered study is absence of evidence, not evidence of absence; look at the width of the confidence interval.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>The p-value is <strong>not</strong> the probability that H0 is true, and \\(1 - p\\) is not the probability the treatment works. It is computed assuming H0 is true. A tiny p-value with a huge sample can come from a clinically trivial effect: report the effect size and its interval.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>A 95% confidence interval does not mean \"95% probability the true value lies in this particular interval\" in the classical framework; the 95% describes the procedure over repeated studies. For exam purposes: the interval method captures the true value 95% of the time.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>No past computational question in this module's pack tests this topic directly, but the same reasoning appears in model-evaluation questions (module 6) and research-methods passages. Expect definition items (what a p-value or power is), \"which change increases power\", the \\(1 - (1-\\alpha)^m\\) multiple-testing formula, and the CI–test correspondence.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: controlling the false discovery rate</summary>\n<p>Bonferroni protects against <em>any</em> false positive, which is very strict when testing thousands of genes or image features. The Benjamini–Hochberg procedure controls the <span class=\"term\" data-term=\"False discovery rate\">false discovery rate</span> (the expected share of rejections that are false) instead. Sort the m p-values; find the largest k with \\(p_{(k)} \\le (k/m)\\,q\\); reject the k smallest. Example, m = 5, q = 0.05, sorted p-values 0.001, 0.012, 0.024, 0.041, 0.20 against thresholds 0.01, 0.02, 0.03, 0.04, 0.05: the first three pass and the fourth (0.041 &gt; 0.04) fails, so BH rejects 3 hypotheses, while Bonferroni (0.05/5 = 0.01) rejects only 1.</p>\n</details>\n",
      "keyPoints": [
        "p-value: probability, assuming H0, of a result at least as extreme as observed; not P(H0 true)",
        "Type I error (false positive) has probability α; type II (false negative) β; power = 1 − β",
        "95% CI = estimate ± 1.96 SE; SE of a mean = s/√n; quadrupling n halves the width",
        "Two-sided p < 0.05 ⇔ the 95% CI excludes the null value",
        "Power rises with n, effect size, lower variability and larger α",
        "m independent tests at α: P(≥ 1 false positive) = 1 − (1 − α)^m; Bonferroni uses α/m",
        "Benjamini–Hochberg controls the false discovery rate and is less strict than Bonferroni"
      ],
      "videos": [
        {
          "id": "vemZtEM63GY",
          "note": "Core: what a p-value does and does not mean."
        },
        {
          "id": "rAF8abo9O0Y",
          "note": "Optional: type I and II errors, power, and the exaggeration errors of underpowered studies."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which is the correct definition of a p-value?",
          "options": [
            "The probability that the null hypothesis is true",
            "The probability, if the null hypothesis is true, of a result at least as extreme as the one observed",
            "The probability that the result will replicate",
            "One minus the power of the test"
          ],
          "answer": 1,
          "explain": "The p-value is computed under H0: how surprising the data would be if there were no effect. It is not the probability that H0 is true."
        },
        {
          "type": "numeric",
          "q": "Ten independent true null hypotheses are each tested at α = 0.05. What is the probability of at least one false positive? (three decimals)",
          "answer": 0.401,
          "tolerance": 0.005,
          "explain": "\\(1 - 0.95^{10} \\approx 1 - 0.599 = 0.401\\)."
        },
        {
          "type": "tf",
          "q": "A two-sided test at α = 0.05 rejects the null value exactly when the 95% confidence interval excludes that value.",
          "answer": true,
          "explain": "True for the standard (Wald) interval and test: both use the same estimate, SE and the 1.96 cut-off."
        },
        {
          "type": "multi",
          "q": "Which changes increase the power of a study, all else equal? (choose all that apply)",
          "options": [
            "A larger sample size",
            "A larger true effect",
            "Using α = 0.01 instead of 0.05",
            "Lower variability in the outcome"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "Larger n and lower variability shrink the SE; a larger effect moves the alternative distribution further from the null. A smaller α makes rejection harder and lowers power."
        },
        {
          "type": "numeric",
          "q": "With the Bonferroni correction, what per-test significance threshold keeps the family-wise error at 0.05 across 25 tests?",
          "answer": 0.002,
          "tolerance": 0.00001,
          "explain": "\\(0.05/25 = 0.002\\)."
        },
        {
          "type": "mcq",
          "q": "A type II error is",
          "options": [
            "Rejecting a true null hypothesis",
            "Failing to reject a false null hypothesis",
            "Choosing α too small",
            "Reporting a confidence interval instead of a p-value"
          ],
          "answer": 1,
          "explain": "Type II is the false negative: a real effect is missed. Its probability is β, and power = 1 − β. Rejecting a true null is type I."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m01-l07",
      "title": "Vectors, dot products, projections and eigenvectors",
      "minutes": 35,
      "topics": [
        "FND-05"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must compute dot products and the distance from a point to a flat boundary, check matrix shapes, find simple eigenvalues, and recognise a valid kernel matrix.</p>\n<ul>\n<li><strong>Essentials:</strong> distance from z to \\(w^{\\mathsf T}x + b = 0\\) is \\(|w^{\\mathsf T}z + b|/\\|w\\|\\); an eigenvector satisfies \\(Av = \\lambda v\\); a valid kernel matrix is symmetric and positive semidefinite (all eigenvalues ≥ 0).</li>\n<li><strong>Tiny example:</strong> \\(w = (3, 4)\\), \\(z = (1, 3)\\): \\(w^{\\mathsf T}z = 15\\), \\(\\|w\\| = 5\\), distance 3.</li>\n<li><strong>Common traps:</strong> \\(w^{\\mathsf T}z/\\|w\\|^2\\) is a projection coefficient, not a distance; a difference of two kernels need not be a kernel.</li>\n</ul>\n<p><strong>Emphasis: direct exam.</strong> 1400-052 (distance to \\(w^{\\mathsf T}x = 0\\)), 1400-060 (kernel-matrix property: B, symmetric, is the accepted answer; option C is also true as printed, as its guide explains) and 1401-060 (the non-symmetric combination is not a kernel). <strong>Lab, 3 minutes:</strong> in the PCA lab below, compare correlation 0.8 with 0: the largest eigenvalue's share of the variance falls from about 93% to about 76%.</p>\n</div>\n\n<p>A patient's record in a model is a list of numbers: age, creatinine, heart rate, the pixel intensities of an X-ray. Linear algebra is the arithmetic of such lists. Four ideas cover almost every exam question: the dot product, the distance from a point to a flat decision boundary, matrix multiplication, and eigenvectors.</p>\n\n<div class=\"callout clinical\">\n<p>A linear risk score (such as weighted points for age, blood pressure and smoking) is a dot product: weights times features, summed. The set of patients whose score is exactly at the treatment threshold is a flat boundary, a hyperplane, and how far a patient sits from it says how confident the score is.</p>\n</div>\n\n<h2>Vectors, norms and the dot product</h2>\n<p>A vector \\(x = (x_1, \\dots, x_d)\\) is a point or an arrow in d dimensions. Its length (<span class=\"term\" data-term=\"Norm\">norm</span>) is \\(\\|x\\| = \\sqrt{x_1^2 + \\dots + x_d^2}\\).</p>\n<div class=\"callout math\">\n\\[ w^{\\mathsf T}x = \\sum_i w_i x_i = \\|w\\|\\,\\|x\\|\\cos\\theta \\]\n<p>\\(w^{\\mathsf T}x\\) is read \"w transpose x\": the T turns w into a row, and a row times a column gives a single number. The <span class=\"term\" data-term=\"Dot product\">dot product</span> is large when the two arrows point the same way, zero when they are perpendicular, negative when they point apart. Because \\(|\\cos\\theta| \\le 1\\), \\(|w^{\\mathsf T}x| \\le \\|w\\|\\,\\|x\\|\\) (the Cauchy–Schwarz inequality).</p>\n<p><strong>Projection.</strong> The component of z along w has length \\(w^{\\mathsf T}z / \\|w\\|\\) and is the vector \\(\\dfrac{w^{\\mathsf T}z}{\\|w\\|^2}\\,w\\).</p>\n</div>\n\n<h2>Hyperplanes and the distance to them</h2>\n<p>The set of points with \\(w^{\\mathsf T}x + b = 0\\) is a <span class=\"term\" data-term=\"Hyperplane\">hyperplane</span>: a line in 2-D, a plane in 3-D. The vector w is perpendicular (normal) to it. The distance from a point z to it is the length of z's component along w, measured from the plane:</p>\n\\[ \\text{distance}(z) = \\frac{|w^{\\mathsf T}z + b|}{\\|w\\|} \\]\n<p>Without the absolute value you get a <em>signed</em> distance: positive on the side w points to. Dividing by \\(\\|w\\|\\) matters: \\(2w^{\\mathsf T}x = 0\\) is the same plane as \\(w^{\\mathsf T}x = 0\\), so the distance must not change when w is scaled.</p>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 520 290\" role=\"img\" aria-label=\"A line through the origin with normal vector w, a point z, and its perpendicular distance to the line\">\n  <defs><marker id=\"m01l07arr\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <line x1=\"108\" y1=\"86\" x2=\"332\" y2=\"254\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"340\" y=\"272\" font-size=\"14\">w·x = 0</text>\n  <circle cx=\"220\" cy=\"170\" r=\"3\" fill=\"currentColor\"/><text x=\"226\" y=\"190\" font-size=\"13\">origin</text>\n  <line x1=\"220\" y1=\"170\" x2=\"256\" y2=\"122\" stroke=\"var(--accent)\" stroke-width=\"3\" marker-end=\"url(#m01l07arr)\"/>\n  <text x=\"264\" y=\"128\" font-size=\"15\" fill=\"var(--accent)\">w</text>\n  <circle cx=\"260\" cy=\"50\" r=\"5\" fill=\"var(--bad)\"/><text x=\"270\" y=\"48\" font-size=\"15\">z</text>\n  <line x1=\"188\" y1=\"146\" x2=\"260\" y2=\"50\" stroke=\"var(--bad)\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/>\n  <polyline points=\"196,152 202,144 194,138\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"300\" y=\"92\" font-size=\"13\">distance = w·z / ‖w‖</text>\n</svg>\n<figcaption>The plane w·x = 0 (that is, \\(w^{\\mathsf T}x = 0\\)) passes through the origin, perpendicular to w. With w = (3, 4) and z = (1, 3): \\(w^{\\mathsf T}z = 15\\), ‖w‖ = 5, so z lies 3 units from the plane, on the side w points to.</figcaption>\n</figure>\n\n<div class=\"callout example\">\n<p><strong>Dot product.</strong> \\((3, 4) \\cdot (1, 2) = 3 + 8 = 11\\); \\((3, 4) \\cdot (4, -3) = 12 - 12 = 0\\), so these two are perpendicular. \\(\\|(3, 4)\\| = 5\\).</p>\n<p><strong>Distance.</strong> Plane \\(3x_1 + 4x_2 = 0\\), point \\(z = (2, 1)\\): \\(w^{\\mathsf T}z = 10\\), distance \\(= 10/5 = 2\\). For the shifted plane \\(3x_1 + 4x_2 - 5 = 0\\): \\(|10 - 5|/5 = 1\\).</p>\n<p><strong>Matrix times vector.</strong> \\(\\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix}\\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 1 + 2 \\\\ 3 + 4 \\end{bmatrix} = \\begin{bmatrix} 3 \\\\ 7 \\end{bmatrix}\\): each output entry is the dot product of one row with the vector.</p>\n</div>\n\n<h2>Matrices: shapes, transposes, symmetry</h2>\n<p>An m × n matrix times an n × p matrix gives an m × p matrix; the inner sizes must match. The transpose \\(A^{\\mathsf T}\\) swaps rows and columns, and a matrix is symmetric if \\(A = A^{\\mathsf T}\\). Shape-checking is the fastest way to eliminate options in gradient questions (<a href=\"#/l/m01-l08\">lesson 8</a>): a row vector times a column vector is a single number; a column times a row is a whole matrix.</p>\n\n<h2>Eigenvectors and positive semidefinite matrices</h2>\n<div class=\"callout math\">\n<p>An <span class=\"term\" data-term=\"Eigenvector\">eigenvector</span> of a square matrix A is a direction that A only stretches: \\(Av = \\lambda v\\), with eigenvalue \\(\\lambda\\). The eigenvalues sum to the trace (sum of the diagonal) and multiply to the determinant.</p>\n<p>A symmetric matrix A is <span class=\"term\" data-term=\"Positive semidefinite\">positive semidefinite</span> (PSD) if \\(x^{\\mathsf T}Ax \\ge 0\\) for every x, equivalently if all its eigenvalues are \\(\\ge 0\\). Covariance matrices are always PSD.</p>\n</div>\n<div class=\"callout example\">\n<p>\\(A = \\begin{bmatrix} 2 & 1 \\\\ 1 & 2 \\end{bmatrix}\\): \\(A(1, 1)^{\\mathsf T} = (3, 3)^{\\mathsf T} = 3(1, 1)^{\\mathsf T}\\) and \\(A(1, -1)^{\\mathsf T} = (1, -1)^{\\mathsf T}\\). Eigenvalues 3 and 1; check: \\(3 + 1 = 4 =\\) trace, \\(3 \\times 1 = 3 =\\) determinant \\((4 - 1)\\).</p>\n</div>\n\n<h3>Kernel (Gram) matrices</h3>\n<p>Kernel methods such as the SVM (module 4) never use the features directly, only a similarity \\(k(x, y) = \\varphi(x)^{\\mathsf T}\\varphi(y)\\) between every pair of patients. Stacked into a matrix \\(K_{ij} = k(x_i, x_j)\\) this is the <span class=\"term\" data-term=\"Kernel matrix\">kernel (Gram) matrix</span>. A function is a valid kernel exactly when every such matrix is <strong>symmetric and PSD</strong> (Mercer's condition). Valid kernels can be combined: \\(k_1 + k_2\\), \\(a k_1\\) for \\(a > 0\\), and \\(k_1 k_2\\) are all valid.</p>\n<div class=\"callout example\">\n<p>Linear kernel \\(k(x, y) = x^{\\mathsf T}y\\) on \\(x_1 = (1, 0)\\), \\(x_2 = (0, 1)\\), \\(x_3 = (1, 1)\\):</p>\n\\[ K = \\begin{bmatrix} 1 & 0 & 1 \\\\ 0 & 1 & 1 \\\\ 1 & 1 & 2 \\end{bmatrix}, \\qquad \\text{eigenvalues } 3, 1, 0 \\]\n<p>Symmetric and PSD, as it must be, but <em>not invertible</em> (eigenvalue 0, because \\(x_3 = x_1 + x_2\\)). Add \\(x_4 = (-1, 0)\\) and the entry \\(k(x_1, x_4) = -1\\) shows that kernel entries need not be positive.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"pca\"></div>\n\n<div class=\"callout example\">\n<p><strong>Lab exercise: eigenvectors and variance explained.</strong> The simulator makes 150 patients with systolic SD 16 mmHg and diastolic SD 10 mmHg, so the covariance matrix is \\(\\begin{bmatrix} 256 & 160\\rho \\\\ 160\\rho & 100 \\end{bmatrix}\\), and it reports the eigenvalues of the <em>sample</em> covariance matrix as the PC1 and PC2 variances (a sample, so its numbers differ slightly from the population values).</p>\n<ol>\n<li><strong>Correlation 0.80 (the start).</strong> Expected: PC1 explains about 93% (\\(\\lambda_1 \\approx 394\\), \\(\\lambda_2 \\approx 28\\) mmHg\\(^2\\)). The population matrix \\(\\begin{bmatrix} 256 & 128 \\\\ 128 & 100 \\end{bmatrix}\\) has eigenvalues 328 and 28 (92%), and its trace 356 is their sum.</li>\n<li><strong>Correlation 0.</strong> Expected: PC1 turns onto the horizontal (systolic) axis and explains about 76% (\\(\\lambda_1 \\approx 307\\), \\(\\lambda_2 \\approx 99\\)); the population value is \\(256/356 = 72\\%\\). With no correlation, PC1 is simply the measurement that varies more.</li>\n<li><strong>Correlation \\(-0.80\\).</strong> Expected: PC1 points down-right and explains about 93% again: the sign of the correlation sets the direction of PC1, not its share.</li>\n<li><strong>Back to 0.80; tick \"Try your own direction\" and drag the angle.</strong> Expected: at 0° (the systolic axis) the line keeps 72.7% of the variance with a reconstruction error of 114 mmHg\\(^2\\); the share peaks at 93.4% (error 27.6) near 29°, which is PC1; at 90° (the diastolic axis) only 27.3% is kept. The shares at 0° and 90° add to 100%.</li>\n</ol>\n<p>What it shows: the eigenvector with the largest eigenvalue is the direction of greatest spread, and its eigenvalue is the variance along it. The eigenvalues add up to the trace (total variance), and the angle of PC1 satisfies \\(\\tan 2\\theta = 2 \\cdot 128/(256 - 100) \\approx 1.64\\), that is \\(\\theta \\approx 29^\\circ\\).</p>\n</div>\n\n<p>Principal component analysis finds the eigenvectors of the covariance matrix: the first points along the direction of greatest spread, and its eigenvalue is the variance in that direction.</p>\n\n<div class=\"callout key\">\n<p>Distance from a point to \\(w^{\\mathsf T}x + b = 0\\) is \\(|w^{\\mathsf T}z + b|/\\|w\\|\\). A valid kernel matrix is symmetric and positive semidefinite; nothing more is guaranteed (not invertibility, not positive entries).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>\\(w^{\\mathsf T}z/\\|w\\|^2\\) is the <em>coefficient</em> of the projection along w, not a distance; its units change if w is rescaled. And \\(\\|w\\|\\,\\|z\\|\\) is only an upper bound on \\(|w^{\\mathsf T}z|\\).</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Not every combination of kernels is a kernel. A difference \\(k_1 - k_2\\) can have negative eigenvalues, and anything like \\(k_1(x, x) - k_2(y, y)\\) is not even symmetric in x and y.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Three past questions: 1400-052 (distance from z to the plane \\(w^{\\mathsf T}x = 0\\): \\(w^{\\mathsf T}z/\\|w\\|\\)), 1400-060 (which property every kernel matrix has: symmetry; read the guide's note on option C) and 1401-060 (which combination is not a valid kernel: the one that is not symmetric). Test candidate formulas by scaling w or swapping x and y.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: why the product of two kernels is a kernel</summary>\n<p>If \\(k_1(x, y) = \\varphi(x)^{\\mathsf T}\\varphi(y)\\) and \\(k_2(x, y) = \\psi(x)^{\\mathsf T}\\psi(y)\\), then \\(k_1 k_2\\) is the dot product of the feature vectors made of all pairwise products \\(\\varphi_i(x)\\psi_j(x)\\). In matrix terms, the elementwise (Schur) product of two PSD matrices is PSD.</p>\n</details>\n",
      "keyPoints": [
        "Dot product wᵀx = Σ wᵢxᵢ = ‖w‖‖x‖cos θ; zero means perpendicular; |wᵀx| ≤ ‖w‖‖x‖",
        "Distance from z to the hyperplane wᵀx + b = 0 is |wᵀz + b| / ‖w‖; w is the normal",
        "(m × n)(n × p) = m × p; shape-check every formula",
        "Eigenvector: Av = λv; eigenvalues sum to the trace and multiply to the determinant",
        "PSD: xᵀAx ≥ 0 for all x ⇔ all eigenvalues ≥ 0; covariance and kernel matrices are PSD",
        "Valid kernel matrix: symmetric and PSD, not necessarily invertible or positive",
        "Kernels are closed under sums, positive scaling and products, not differences"
      ],
      "videos": [
        {
          "id": "kYB8IZa5AuE",
          "note": "Core: matrices as transformations and matrix–vector multiplication."
        },
        {
          "id": "PFDu9oVAE-g",
          "note": "Core for PCA: eigenvectors as the directions a matrix only stretches."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "What is the distance from the point (1, 2) to the line \\(3x_1 + 4x_2 = 0\\)?",
          "answer": 2.2,
          "tolerance": 0.01,
          "explain": "\\(|3 \\times 1 + 4 \\times 2|/\\sqrt{3^2 + 4^2} = 11/5 = 2.2\\)."
        },
        {
          "type": "mcq",
          "q": "A is 3 × 2 and B is 2 × 4. What is the shape of AB?",
          "options": [
            "2 × 2",
            "3 × 4",
            "4 × 3",
            "Undefined"
          ],
          "answer": 1,
          "explain": "Inner sizes match (2 and 2); the result takes the outer sizes, 3 × 4."
        },
        {
          "type": "tf",
          "q": "Every eigenvalue of a valid kernel (Gram) matrix is greater than or equal to zero.",
          "answer": true,
          "explain": "True: a valid kernel matrix is positive semidefinite, which for a symmetric matrix means all eigenvalues are ≥ 0."
        },
        {
          "type": "numeric",
          "q": "What is the largest eigenvalue of \\(\\begin{bmatrix} 4 & 1 \\\\ 1 & 4 \\end{bmatrix}\\)?",
          "answer": 5,
          "tolerance": 0.001,
          "explain": "The eigenvector (1, 1) gives \\((5, 5) = 5(1, 1)\\); the other, (1, −1), gives 3. Check: \\(5 + 3 = 8\\) (trace), \\(5 \\times 3 = 15 = 16 - 1\\) (determinant)."
        },
        {
          "type": "multi",
          "q": "\\(k_1\\) and \\(k_2\\) are valid kernels. Which are guaranteed to be valid kernels? (choose all that apply)",
          "options": [
            "\\(k_1 + k_2\\)",
            "\\(3k_1\\)",
            "\\(k_1 k_2\\)",
            "\\(k_1 - k_2\\)"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "Sums, positive multiples and products of kernels are kernels. A difference can fail: \\(k_1 - 2k_1 = -k_1\\) has non-positive eigenvalues."
        },
        {
          "type": "mcq",
          "q": "What is \\((1, 2, 3) \\cdot (4, -5, 6)\\)?",
          "options": [
            "12",
            "32",
            "−12",
            "0"
          ],
          "answer": 0,
          "explain": "\\(4 - 10 + 18 = 12\\). 32 would be \\(4 + 10 + 18\\), ignoring the sign."
        }
      ],
      "examQuestions": [
        "1400-052",
        "1400-060",
        "1401-060"
      ]
    },
    {
      "id": "m01-l08",
      "title": "Derivatives, gradients, the chain rule and least squares",
      "minutes": 35,
      "topics": [
        "FND-06"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must differentiate a loss with the power and chain rules, and solve least squares by setting the derivative to zero.</p>\n<ul>\n<li><strong>Essentials:</strong> chain rule \\(\\tfrac{d}{dw}f(g(w)) = f'(g(w))\\,g'(w)\\); for a line through the origin \\(\\hat w = \\sum x_i y_i / \\sum x_i^2\\); the mean-squared-error gradient is \\(\\tfrac{2}{m}(\\hat y - y)\\,x^{\\mathsf T}\\).</li>\n<li><strong>Tiny example:</strong> \\(x = (1, 2, 3)\\), \\(y = (2, 3, 7)\\) gives \\(\\hat w = 29/14 \\approx 2.07\\).</li>\n<li><strong>Common traps:</strong> dropping the 2 from the square, forgetting the inner derivative (x for \\(e^{wx}\\)), and writing a product of two row vectors without the transpose.</li>\n</ul>\n<p><strong>Emphasis: direct exam.</strong> 1400-059 (MSE gradient in vector form), 1401-066 (optimality condition for \\(y = e^{wx}\\)) and 1401-068 (three-point fit through the origin). The gradient-descent lab is in <a href=\"#/l/m01-l09\">lesson 9</a>.</p>\n</div>\n\n<p>Training a model means adjusting its parameters to make a loss smaller. To know which way to adjust, you need the slope of the loss with respect to each parameter: its derivative. This lesson covers the handful of derivative rules the exam uses, partial derivatives and gradients, and the classic application: least-squares regression, solved by setting a derivative to zero.</p>\n\n<div class=\"callout clinical\">\n<p>After an intravenous bolus, a drug concentration falls as \\(C(t) = C_0 e^{-kt}\\). Its derivative \\(dC/dt = -kC\\) says the elimination rate is proportional to the concentration: with \\(C_0 = 100\\) mg/L and \\(k = 0.2\\) per hour, the level falls at 20 mg/L per hour at first, and at 10 mg/L per hour once it has halved. Derivatives are rates of change, which you already reason about every day.</p>\n</div>\n\n<h2>Derivatives and the rules you need</h2>\n<p>The <span class=\"term\" data-term=\"Derivative\">derivative</span> \\(f'(w)\\) is the slope of \\(f\\) at \\(w\\): how much \\(f\\) changes per unit change in \\(w\\). At a smooth minimum or maximum the slope is zero.</p>\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th>Function</th><th>Derivative</th></tr></thead>\n<tbody>\n<tr><td>\\(w^n\\)</td><td>\\(n w^{n-1}\\)</td></tr>\n<tr><td>\\(e^{aw}\\)</td><td>\\(a e^{aw}\\)</td></tr>\n<tr><td>\\(\\ln w\\)</td><td>\\(1/w\\)</td></tr>\n<tr><td>\\(f(w)\\,g(w)\\)</td><td>\\(f'g + fg'\\) (product rule)</td></tr>\n<tr><td>\\(f(g(w))\\)</td><td>\\(f'(g(w))\\,g'(w)\\) (<span class=\"term\" data-term=\"Chain rule\">chain rule</span>)</td></tr>\n</tbody>\n</table>\n</div>\n<div class=\"callout math\">\n<p>The chain rule is the workhorse: differentiate the outside, keep the inside, multiply by the derivative of the inside.</p>\n\\[ \\frac{d}{dw}(3 - 2w)^2 = 2(3 - 2w) \\times (-2) = -4(3 - 2w), \\qquad \\frac{d}{dw}e^{wx} = x\\,e^{wx}, \\qquad \\frac{d}{dx}\\ln(1 + x^2) = \\frac{2x}{1 + x^2} \\]\n<p>The first is zero at \\(w = 1.5\\), where \\((3 - 2w)^2\\) reaches its minimum of 0.</p>\n</div>\n\n<h2>Partial derivatives and the gradient</h2>\n<p>With several parameters, a <span class=\"term\" data-term=\"Partial derivative\">partial derivative</span> \\(\\partial f/\\partial w_1\\) is the slope in one direction with the others held fixed. The <span class=\"term\" data-term=\"Gradient\">gradient</span> \\(\\nabla f\\) collects all of them into a vector. It points in the direction of steepest increase, so stepping against it decreases the loss fastest; that is gradient descent (<a href=\"#/l/m01-l09\">lesson 9</a>).</p>\n<div class=\"callout example\">\n<p>\\(f(w_1, w_2) = w_1^2 + 3w_1w_2 + w_2^2\\). \\(\\partial f/\\partial w_1 = 2w_1 + 3w_2\\) and \\(\\partial f/\\partial w_2 = 3w_1 + 2w_2\\). At \\((1, 2)\\): \\(\\nabla f = (8, 7)\\).</p>\n</div>\n\n<h2>Least squares by setting the derivative to zero</h2>\n<p>Fit \\(\\hat y = wx\\) (a line through the origin) to data \\((x_i, y_i)\\) by minimising the sum of squared errors:</p>\n<div class=\"callout math\">\n\\[ E(w) = \\sum_i (y_i - w x_i)^2, \\qquad \\frac{dE}{dw} = \\sum_i 2(y_i - w x_i)(-x_i) = 0 \\;\\Longrightarrow\\; \\hat w = \\frac{\\sum_i x_i y_i}{\\sum_i x_i^2} \\]\n<p>With an intercept, \\(\\hat y = a + bx\\), the slope becomes \\(\\hat b = \\dfrac{\\sum (x_i - \\bar x)(y_i - \\bar y)}{\\sum (x_i - \\bar x)^2}\\) and \\(\\hat a = \\bar y - \\hat b \\bar x\\).</p>\n<p><strong>Vector form.</strong> Put the m inputs in a row vector \\(x\\) (1 × m) and the targets in \\(y\\). With \\(\\hat y = wx\\) and the <span class=\"term\" data-term=\"Mean squared error\">mean squared error</span> \\(L(w) = \\tfrac{1}{m}\\|\\hat y - y\\|^2\\),</p>\n\\[ \\frac{\\partial L}{\\partial w} = \\frac{2}{m}\\sum_i (w x_i - y_i)\\,x_i = \\frac{2}{m}(\\hat y - y)\\,x^{\\mathsf T} \\]\n<p>(1 × m) times (m × 1) gives the single number a scalar derivative must be.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Line through the origin.</strong> \\(x = (1, 2, 3)\\), \\(y = (2, 3, 7)\\): \\(\\sum xy = 2 + 6 + 21 = 29\\), \\(\\sum x^2 = 1 + 4 + 9 = 14\\), so \\(\\hat w = 29/14 \\approx 2.07\\).</p>\n<p><strong>Vector gradient.</strong> \\(x = (1, 2)\\), \\(y = (1, 3)\\), \\(w = 1\\): \\(\\hat y = (1, 2)\\), \\(\\hat y - y = (0, -1)\\), and \\(\\tfrac{2}{2}(0 \\times 1 + (-1) \\times 2) = -2\\). The negative slope says increasing w will reduce the loss.</p>\n<p><strong>A nonlinear model.</strong> For \\(\\hat y = e^{wx}\\), \\(E(w) = \\sum (y_i - e^{wx_i})^2\\) and the chain rule gives \\(dE/dw = -2\\sum x_i e^{wx_i}(y_i - e^{wx_i})\\). Setting it to zero: \\(\\sum x_i e^{2wx_i} = \\sum x_i y_i e^{wx_i}\\). There is no closed form for w, which is why such models are fitted iteratively.</p>\n</div>\n\n<div class=\"callout key\">\n<p>Minimise by setting the derivative to zero. For a straight line through the origin, \\(\\hat w = \\sum xy / \\sum x^2\\). The derivative of a squared error always carries a factor 2 from the power rule and a factor of the input from the chain rule.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Two classic slips: dropping the 2 that the power rule produces, and forgetting the inner derivative. For \\(e^{wx}\\) the inner derivative is \\(x\\), and the squared prediction \\(e^{wx} \\cdot e^{wx}\\) becomes \\(e^{2wx}\\).</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Check shapes. If \\(x\\) and \\(\\hat y - y\\) are both 1 × m row vectors, \\((\\hat y - y)x\\) is undefined; you need \\((\\hat y - y)x^{\\mathsf T}\\). A model with no intercept uses \\(\\sum xy/\\sum x^2\\), not the centred formula.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Three past questions: 1400-059 (the gradient of the MSE in vector form: look for the factor 2 and the transpose), 1401-066 (the optimality condition for \\(y = e^{wx}\\): chain rule, then set to zero) and 1401-068 (a three-point no-intercept fit: \\(\\sum xy/\\sum x^2\\)). Each takes under a minute once you write the sum explicitly.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: the derivative of the sigmoid</summary>\n<p>The logistic function \\(\\sigma(z) = 1/(1 + e^{-z})\\) turns a score into a probability. By the chain rule \\(\\sigma'(z) = e^{-z}/(1 + e^{-z})^2 = \\sigma(z)\\,(1 - \\sigma(z))\\). At \\(z = 0\\), \\(\\sigma = 0.5\\) and the slope is 0.25, its maximum; for large \\(|z|\\) the slope is near zero, which is why sigmoid networks can learn slowly (\"vanishing gradients\", module 7).</p>\n</details>\n",
      "keyPoints": [
        "d/dw wⁿ = nwⁿ⁻¹; d/dw e^(aw) = a e^(aw); d/dw ln w = 1/w",
        "Chain rule: d/dw f(g(w)) = f′(g(w)) g′(w)",
        "The gradient is the vector of partial derivatives and points uphill",
        "At a smooth minimum the derivative is zero: solve for the parameter",
        "Least squares without intercept: ŵ = Σxy / Σx²",
        "MSE gradient for ŷ = wx (row vectors): (2/m)(ŷ − y)xᵀ",
        "For y = e^(wx): optimum satisfies Σ x e^(2wx) = Σ x y e^(wx)"
      ],
      "videos": [
        {
          "id": "wl1myxrtQHQ",
          "note": "Core: the chain rule from a concrete example, then used to optimise a simple model."
        },
        {
          "id": "tIeHLnjs5U8",
          "note": "Optional: partial derivatives and the chain rule through a small neural network."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "What is the derivative of \\(f(w) = (5 - 2w)^2\\) at \\(w = 1\\)?",
          "answer": -12,
          "tolerance": 0.001,
          "explain": "Chain rule: \\(f'(w) = 2(5 - 2w)(-2) = -4(5 - 2w)\\); at \\(w = 1\\), \\(-4 \\times 3 = -12\\)."
        },
        {
          "type": "mcq",
          "q": "What is \\(\\dfrac{d}{dw}e^{3w}\\)?",
          "options": [
            "\\(e^{3w}\\)",
            "\\(3e^{3w}\\)",
            "\\(3w\\,e^{3w - 1}\\)",
            "\\(e^{3w}/3\\)"
          ],
          "answer": 1,
          "explain": "Outside derivative \\(e^{3w}\\) times inside derivative 3. The power rule does not apply to exponentials (option C)."
        },
        {
          "type": "numeric",
          "q": "Fit \\(y = wx\\) (no intercept) by least squares to the points (1, 2) and (2, 5). What is \\(\\hat w\\)?",
          "answer": 2.4,
          "tolerance": 0.001,
          "explain": "\\(\\sum xy = 2 + 10 = 12\\), \\(\\sum x^2 = 1 + 4 = 5\\), \\(\\hat w = 12/5 = 2.4\\)."
        },
        {
          "type": "tf",
          "q": "The gradient of a function points in the direction in which the function increases fastest.",
          "answer": true,
          "explain": "True. That is why gradient descent steps in the direction of the negative gradient."
        },
        {
          "type": "multi",
          "q": "\\(x\\) and \\(\\hat y - y\\) are both 1 × m row vectors. Which products are single numbers? (choose all that apply)",
          "options": [
            "\\((\\hat y - y)\\,x^{\\mathsf T}\\)",
            "\\(x\\,(\\hat y - y)^{\\mathsf T}\\)",
            "\\((\\hat y - y)\\,x\\)",
            "\\(x^{\\mathsf T}(\\hat y - y)\\)"
          ],
          "answer": [
            0,
            1
          ],
          "explain": "(1 × m)(m × 1) is 1 × 1. \\((\\hat y - y)x\\) is (1 × m)(1 × m), undefined; \\(x^{\\mathsf T}(\\hat y - y)\\) is (m × 1)(1 × m), an m × m matrix."
        }
      ],
      "examQuestions": [
        "1400-059",
        "1401-066",
        "1401-068"
      ]
    },
    {
      "id": "m01-l09",
      "title": "Optimisation: gradient descent, Newton's method and moment-based optimisers",
      "minutes": 30,
      "topics": [
        "FND-06"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must predict what gradient descent does with a given learning rate, and tell Newton's method and the moment-based optimisers apart.</p>\n<ul>\n<li><strong>Essentials:</strong> gradient descent \\(w \\leftarrow w - \\eta\\,\\nabla L(w)\\) (\\(\\eta\\) is the step size, \\(\\nabla L\\) the gradient) is stable only when \\(\\eta < 2/\\text{curvature}\\); Newton's step \\(w \\leftarrow w - f'(w)/f''(w)\\) reaches the minimum of a convex quadratic in one step; Adam = momentum (first moment) + RMSProp (second moment).</li>\n<li><strong>Tiny example:</strong> for \\(f = (w - 3)^2\\) from \\(w = 0\\), Newton jumps straight to 3, while one gradient step with \\(\\eta = 0.1\\) reaches only 0.6.</li>\n<li><strong>Common traps:</strong> RMSProp has no first-moment term, and simplex is a linear-programming method.</li>\n</ul>\n<p><strong>Emphasis: direct exam.</strong> 1402-091 (fewest steps on a convex quadratic: Newton) and 1400-097 (first-order moment: Adam). <strong>Lab, 4 minutes:</strong> on the Elongated bowl, press Step ten times at \\(\\eta = 0.18\\), then reset and repeat at \\(\\eta = 0.21\\): the zig-zag that shrinks becomes one that grows.</p>\n</div>\n\n<p>Lesson 8 showed how to find a minimum by setting a derivative to zero. For most models that equation cannot be solved directly, so the minimum is approached step by step. This lesson compares the three families the exam asks about: gradient descent and its stochastic version, Newton's method, and optimisers that keep running averages (\"moments\") of the gradient, such as momentum, RMSProp and Adam.</p>\n\n<div class=\"callout clinical\">\n<p>Titrating a dose is iterative optimisation. Gradient descent is \"adjust in the direction that improved things, by an amount proportional to how much they improved\". Newton's method also uses how sharply the response curves, so it can jump to the right dose in one move when the response is a simple parabola.</p>\n</div>\n\n<h2>Gradient descent</h2>\n<div class=\"callout math\">\n\\[ w \\leftarrow w - \\eta\\,\\nabla L(w) \\]\n<p>The <span class=\"term\" data-term=\"Learning rate\">learning rate</span> \\(\\eta\\) sets the step size. On a one-dimensional quadratic with second derivative \\(a\\), each step multiplies the distance to the minimum by \\((1 - \\eta a)\\): it converges when \\(0 < \\eta < 2/a\\), fastest at \\(\\eta = 1/a\\), oscillates as \\(\\eta\\) approaches \\(2/a\\) and diverges beyond it.</p>\n<p><strong>Batch</strong> gradient descent uses the gradient of the loss over the whole training set; <strong><span class=\"term\" data-term=\"Stochastic gradient descent\">stochastic</span></strong> gradient descent (SGD) uses one example or a mini-batch per step, which is cheaper and noisier.</p>\n</div>\n<div class=\"callout example\">\n<p>\\(f(w) = (w - 3)^2\\), \\(f'(w) = 2(w - 3)\\), start \\(w_0 = 0\\), \\(\\eta = 0.1\\). \\(w_1 = 0 - 0.1 \\times (-6) = 0.6\\); \\(w_2 = 0.6 - 0.1 \\times (-4.8) = 1.08\\). Each step keeps 80% of the remaining distance, so \\(w_k = 3 - 3 \\times 0.8^k\\); after 10 steps \\(w \\approx 2.68\\), still not at 3.</p>\n</div>\n\n<h2>Newton's method</h2>\n<div class=\"callout math\">\n\\[ w \\leftarrow w - \\frac{f'(w)}{f''(w)} \\qquad\\text{or, in several dimensions,}\\qquad w \\leftarrow w - H^{-1}\\nabla f(w) \\]\n<p>where H is the <span class=\"term\" data-term=\"Hessian\">Hessian</span>, the matrix of second derivatives. Newton's method fits a parabola (quadratic) to the function at the current point and jumps to that parabola's minimum. If the function <em>is</em> a quadratic with a positive definite Hessian, the fit is exact and <strong>one step reaches the minimum from any starting point</strong>.</p>\n</div>\n<div class=\"callout example\">\n<p>Same \\(f(w) = (w - 3)^2\\): \\(f' = 2(w - 3)\\), \\(f'' = 2\\). From \\(w_0 = 0\\): \\(w_1 = 0 - (-6)/2 = 3\\). Done.</p>\n<p>The price: each step needs the Hessian and a linear solve, roughly \\(d^2\\) numbers and \\(d^3\\) operations for d parameters, which is impossible for a network with millions of weights. That is why deep learning uses first-order methods.</p>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 230\" role=\"img\" aria-label=\"Elliptical contours with a zig-zagging gradient descent path and a straight one-step Newton path to the minimum\">\n<ellipse cx=\"320\" cy=\"110\" rx=\"60.0\" ry=\"19.0\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><ellipse cx=\"320\" cy=\"110\" rx=\"120.0\" ry=\"37.9\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><ellipse cx=\"320\" cy=\"110\" rx=\"180.0\" ry=\"56.9\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><ellipse cx=\"320\" cy=\"110\" rx=\"240.0\" ry=\"75.9\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/>\n  <polyline points=\"80.0,50.0 123.2,158.0 158.6,71.6 187.7,140.7 211.5,85.4 231.0,129.7 247.0,94.3 260.2,122.6 270.9,99.9 279.8,118.1 287.0,103.6 293.0,115.2 297.8,105.9 301.8,113.3 305.1,107.4 307.8,112.1\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2\"/>\n  <line x1=\"80.0\" y1=\"50.0\" x2=\"320\" y2=\"110\" stroke=\"var(--accent)\" stroke-width=\"3\" stroke-dasharray=\"8 5\"/>\n  <circle cx=\"80.0\" cy=\"50.0\" r=\"5\" fill=\"currentColor\"/><text x=\"70.0\" y=\"38.0\" font-size=\"13\">start</text>\n  <circle cx=\"320\" cy=\"110\" r=\"5\" fill=\"var(--ok)\"/><text x=\"330\" y=\"132\" font-size=\"13\">minimum</text>\n  <text x=\"40\" y=\"215\" font-size=\"13\" fill=\"var(--bad)\">gradient descent: 15 steps, still short</text>\n  <text x=\"400\" y=\"215\" font-size=\"13\" fill=\"var(--accent)\">Newton: 1 step</text>\n</svg>\n<figcaption>Contours of \\(f = w_1^2 + 10w_2^2\\). Gradient descent (learning rate 0.09) zig-zags across the narrow valley and crawls along it; Newton's method, which uses the curvature, jumps straight to the minimum of this quadratic.</figcaption>\n</figure>\n\n<h2>Moment-based optimisers</h2>\n<p>Statistically, the \"first moment\" of the gradient is its running mean and the \"second moment\" is the running mean of its square. Modern optimisers estimate these with exponential moving averages:</p>\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th>Method</th><th>Keeps</th><th>Effect</th></tr></thead>\n<tbody>\n<tr><td>Plain SGD</td><td>nothing</td><td>step = η × current gradient</td></tr>\n<tr><td><span class=\"term\" data-term=\"Momentum\">Momentum</span></td><td>first moment \\(m \\leftarrow \\beta m + (1 - \\beta)g\\)</td><td>smooths the direction, damps zig-zags</td></tr>\n<tr><td><span class=\"term\" data-term=\"RMSProp\">RMSProp</span></td><td>second moment \\(v \\leftarrow \\beta v + (1 - \\beta)g^2\\)</td><td>divides by \\(\\sqrt v\\): smaller steps where gradients are large</td></tr>\n<tr><td><span class=\"term\" data-term=\"Adam\">Adam</span></td><td>both m and v, bias-corrected</td><td>step \\(= \\eta\\,\\hat m/(\\sqrt{\\hat v} + \\epsilon)\\)</td></tr>\n</tbody>\n</table>\n</div>\n<div class=\"callout example\">\n<p><strong>Adam's first step.</strong> Gradient \\(g = 2\\), \\(\\beta_1 = 0.9\\), \\(\\beta_2 = 0.999\\), starting from \\(m = v = 0\\). \\(m_1 = 0.1 \\times 2 = 0.2\\), \\(v_1 = 0.001 \\times 4 = 0.004\\). Bias correction: \\(\\hat m = 0.2/0.1 = 2\\), \\(\\hat v = 0.004/0.001 = 4\\). Step \\(= \\eta \\times 2/\\sqrt 4 = \\eta\\). Adam's step size is about \\(\\eta\\) whatever the scale of the gradient.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"gradient-descent\"></div>\n\n<div class=\"callout example\">\n<p><strong>Lab exercise: the learning rate on a narrow valley.</strong> Choose <em>Elongated bowl</em> and <em>Gradient descent</em>. The loss is \\(f = \\tfrac12(w_1^2 + 10\\,w_2^2)\\) and the start is \\(w = (-2.6, 1.2)\\) with loss 10.58. Each step multiplies \\(w_1\\) by \\(1 - \\eta\\) and \\(w_2\\) by \\(1 - 10\\eta\\). Set the learning rate with the slider (it is logarithmic and the readout shows \\(\\eta\\)), press <em>Reset</em>, then press <em>Step</em> ten times.</p>\n<ol>\n<li><strong>\\(\\eta = 0.05\\).</strong> Expected after 10 steps: \\(w \\approx (-1.557, 0.001)\\), loss 1.21, from \\(w_1 = -2.6 \\times 0.95^{10}\\) and \\(w_2 = 1.2 \\times 0.5^{10}\\). The steep direction is solved almost at once while the shallow one crawls.</li>\n<li><strong>\\(\\eta = 0.10\\).</strong> Expected after 1 step: \\(w = (-2.340, 0)\\), because \\(1 - 10\\eta = 0\\) removes \\(w_2\\) in one step; after 10 steps \\(w \\approx (-0.907, 0)\\) and loss 0.41.</li>\n<li><strong>\\(\\eta = 0.18\\).</strong> Expected after 10 steps: \\(w \\approx (-0.357, 0.129)\\), loss 0.147. The factor on \\(w_2\\) is \\(1 - 1.8 = -0.8\\), so \\(w_2\\) changes sign every step (the zig-zag) while shrinking.</li>\n<li><strong>\\(\\eta = 0.20\\) and \\(\\eta = 0.21\\).</strong> At 0.20 the factor is exactly \\(-1\\): after 10 steps \\(w \\approx (-0.279, 1.200)\\) and \\(w_2\\) jumps between \\(+1.2\\) and \\(-1.2\\) forever. At 0.21 the factor is \\(-1.1\\): \\(w_2 = 1.2 \\times 1.1^{10} \\approx 3.11\\), loss about 48.5, and it keeps growing (divergence). The limit is \\(\\eta < 2/10 = 0.2\\), that is 2 divided by the steepest curvature.</li>\n<li><strong>Adam.</strong> Press Reset, choose <em>Adam</em>, keep \\(\\eta = 0.15\\) and press Step once. Expected: \\(w = (-2.450, 1.050)\\): each coordinate moved by exactly \\(\\eta\\) whatever the size of its gradient, as in the worked Adam step above.</li>\n<li><strong>A Newton step in disguise.</strong> Choose <em>Round bowl</em> (curvature 1 in both directions), <em>Gradient descent</em>, \\(\\eta = 1\\), and press Step once. Expected: \\(w = (0, 0)\\), loss 0. Dividing the gradient by the curvature (here \\(1/\\eta = 1\\)) is exactly Newton's step.</li>\n</ol>\n<p>What it shows: a learning rate must be matched to the curvature. A narrow valley forces a small \\(\\eta\\) because of the steepest direction, which then makes the shallow direction slow; Newton's method avoids this by dividing each direction by its own curvature.</p>\n</div>\n\n\n<div class=\"callout key\">\n<p>For a convex, quadratic, unconstrained cost, Newton's method finds the optimum in one step. Gradient descent needs many steps, more when the valley is narrow (a large ratio of largest to smallest curvature). Adam = momentum (first moment) + RMSProp (second moment).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>\"Simplex\" is an algorithm for linear programming (a linear objective with linear constraints). It is not a method for an unconstrained quadratic. And \"fewest steps\" is not \"least computation\": a Newton step can cost far more than many gradient steps in high dimension.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>RMSProp does not use a first-moment (momentum) term; it only rescales by the second moment. Adam is the one that uses both.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>1402-091 asks which optimiser reaches the optimum of a convex quadratic in the fewest steps: Newton. 1400-097 asks which optimiser uses the first-order moment: Adam (its name is \"adaptive moment estimation\"). Expect also learning-rate questions: too small is slow, too large oscillates or diverges.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: Gauss–Newton for least squares</summary>\n<p>For a least-squares loss \\(\\sum r_i(w)^2\\), the Hessian is approximately \\(2J^{\\mathsf T}J\\), where J is the matrix of derivatives of the residuals. Gauss–Newton uses this approximation in Newton's update, avoiding second derivatives of the model. It is a curvature method, not a moment method; Levenberg–Marquardt blends it with gradient descent for stability.</p>\n</details>\n",
      "keyPoints": [
        "Gradient descent: w ← w − η∇L; on a quadratic with curvature a it converges only if 0 < η < 2/a",
        "Batch GD uses all data per step; SGD uses one example or a mini-batch (cheaper, noisier)",
        "Newton: w ← w − H⁻¹∇f; exact in one step for a convex quadratic, but each step is expensive",
        "First moment = running mean of gradients (momentum); second moment = running mean of squared gradients",
        "RMSProp uses the second moment only; Adam uses both, with bias correction",
        "Simplex is for linear programming, not unconstrained quadratic optimisation"
      ],
      "videos": [],
      "check": [
        {
          "type": "numeric",
          "q": "\\(f(w) = w^2\\), start at \\(w_0 = 4\\), learning rate 0.25. What is \\(w_1\\) after one gradient-descent step?",
          "answer": 2,
          "tolerance": 0.001,
          "explain": "\\(f'(4) = 8\\); \\(w_1 = 4 - 0.25 \\times 8 = 2\\)."
        },
        {
          "type": "numeric",
          "q": "\\(f(w) = 2w^2 - 8w + 1\\). Starting from \\(w_0 = 10\\), what does one Newton step give?",
          "answer": 2,
          "tolerance": 0.001,
          "explain": "\\(f'(w) = 4w - 8 = 32\\) at 10; \\(f'' = 4\\). \\(w_1 = 10 - 32/4 = 2\\), the exact minimum, because f is quadratic."
        },
        {
          "type": "mcq",
          "q": "RMSProp keeps a running average of",
          "options": [
            "the gradients (first moment)",
            "the squared gradients (second moment)",
            "the Hessian",
            "the parameters"
          ],
          "answer": 1,
          "explain": "RMSProp divides each step by the root of a running mean of squared gradients. Momentum averages the gradients themselves; Adam does both."
        },
        {
          "type": "tf",
          "q": "For a strictly convex quadratic function, Newton's method reaches the minimum in one step from any starting point.",
          "answer": true,
          "explain": "True. Newton's method minimises the local quadratic approximation, which for a quadratic function is the function itself."
        },
        {
          "type": "multi",
          "q": "Which optimisers maintain a first-moment (running mean of the gradient) estimate? (choose all that apply)",
          "options": [
            "SGD with momentum",
            "Adam",
            "RMSProp",
            "Plain SGD"
          ],
          "answer": [
            0,
            1
          ],
          "explain": "Momentum and Adam average the gradient. RMSProp averages only the squared gradient, and plain SGD keeps no average."
        }
      ],
      "examQuestions": [
        "1402-091",
        "1400-097"
      ]
    },
    {
      "id": "m01-l10",
      "title": "Math toolkit: logarithms, growth rates and counting",
      "minutes": 30,
      "topics": [],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must apply the log rules, rank functions by growth rate, and count possibilities.</p>\n<ul>\n<li><strong>Essentials:</strong> \\(\\log ab = \\log a + \\log b\\) and \\(\\log a^k = k \\log a\\); to compare growth, write each function as a power of 2 and compare the exponents; N possible inputs allow \\(2^N\\) yes/no rules, and storing one takes N bits; the number of binary-tree shapes with n nodes is the Catalan number \\(C_n\\).</li>\n<li><strong>Tiny example:</strong> \\(n^{1/\\lg n} = 2^{(\\lg n)/(\\lg n)} = 2\\), a constant in disguise.</li>\n<li><strong>Common trap:</strong> \\(256^{3 \\times 4096}\\) and \\(256^{3^{4096}}\\) are wildly different numbers; read exponent towers carefully.</li>\n</ul>\n<p><strong>Emphasis: foundation.</strong> No m01 topic code covers this algebra, but four past questions owned by other courses are pure applications and are worked here: 1401-072 (bits to store an image classifier), 1402-056 and 1403-053 (growth order), 1402-061 (binary trees with 10 nodes). No lab.</p>\n</div>\n\n<p>This short toolkit lesson collects the algebra that sits underneath the rest of the course: exponents and logarithms (needed for entropy, log-likelihood and the complexity of algorithms), how to rank functions by growth rate, and how to count possibilities. Four past questions from other modules are pure applications of these rules.</p>\n\n<div class=\"callout clinical\">\n<p>Ten yes/no symptoms already give \\(2^{10} = 1{,}024\\) possible patient profiles, and a rule that labels each profile \"refer\" or \"do not refer\" could be any of \\(2^{1024}\\) rules. No data set covers that space; a model has to generalise from a tiny sample. Counting arguments like this explain why machine learning needs assumptions.</p>\n</div>\n\n<h2>Exponents and logarithms</h2>\n<div class=\"callout math\">\n\\[ a^m a^n = a^{m+n}, \\quad (a^m)^n = a^{mn}, \\quad a^{-n} = \\frac{1}{a^n}, \\qquad \\log_b x = y \\iff b^y = x \\]\n\\[ \\log(ab) = \\log a + \\log b, \\quad \\log\\frac{a}{b} = \\log a - \\log b, \\quad \\log a^k = k\\log a, \\quad \\log_b x = \\frac{\\ln x}{\\ln b}, \\quad a^{\\log_a x} = x \\]\n<p>Here \\(\\lg\\) means \\(\\log_2\\) and \\(\\ln\\) means \\(\\log_e\\). Useful values: \\(2^{10} = 1024 \\approx 10^3\\), \\(\\lg 3 \\approx 1.585\\), \\(\\lg 0.5 = -1\\).</p>\n</div>\n<p>Two properties make logs indispensable in machine learning. They turn products into sums (a likelihood is a product over patients; its log is a sum), and they are increasing, so the parameter that maximises \\(\\log f\\) also maximises \\(f\\) (<a href=\"#/l/m01-l12\">lesson 12</a>).</p>\n\n<div class=\"callout example\">\n<p>\\(\\lg(8 \\times 32) = \\lg 8 + \\lg 32 = 3 + 5 = 8\\). \\(\\lg 0.4 = \\lg 4 - \\lg 10 \\approx 2 - 3.32 = -1.32\\). And a surprising one: \\(n^{1/\\lg n} = 2^{(\\lg n)/(\\lg n)} = 2\\) for every n &gt; 1, a constant.</p>\n</div>\n\n<h2>Comparing growth rates</h2>\n<p>In algorithm analysis we compare functions for very large n and ignore constant factors (Big-O and \\(\\Theta\\) notation). Below, \\(f \\prec g\\) means f grows strictly more slowly than g, and \\(\\Theta(g)\\) means \"grows at the same rate as g, up to a constant factor\". The reliable trick: write each function as \\(2^{\\text{something}}\\), or take \\(\\lg\\) of both, and compare the exponents.</p>\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th>Slowest</th><th></th><th></th><th></th><th>Fastest</th></tr></thead>\n<tbody>\n<tr><td>\\((2/3)^n\\) (shrinks to 0)</td><td>constant</td><td>\\(\\lg^{*} n\\), then \\(\\lg n\\)</td><td>\\(n^{1/3} \\prec \\sqrt n \\prec n \\prec n\\lg n \\prec n^2 \\prec n^3\\)</td><td>\\((\\lg n)! \\prec (3/2)^n \\prec 2^n \\prec n!\\)</td></tr>\n</tbody>\n</table>\n</div>\n<ul>\n<li><strong>Stirling:</strong> \\(n! \\approx \\sqrt{2\\pi n}\\,(n/e)^n\\), so \\(\\lg(n!) = \\Theta(n \\lg n)\\).</li>\n<li><strong>\\((\\lg n)!\\):</strong> with \\(k = \\lg n\\), \\(k! = 2^{\\Theta(k\\lg k)} = n^{\\Theta(\\lg\\lg n)}\\). The exponent keeps growing, so it eventually beats every polynomial, but it is far below any exponential \\(c^n\\).</li>\n<li><strong>Iterated log</strong> \\(\\lg^{*} n\\): how many times you must apply \\(\\lg\\) before the result is at most 1. \\(\\lg^{*} 65536 = 4\\) (65536 → 16 → 4 → 2 → 1). It grows without bound, but is at most 5 or 6 for any number you will ever meet.</li>\n<li><strong>Sums:</strong> \\(\\sum_{i=1}^{n} i = \\tfrac{n(n+1)}{2}\\), \\(\\sum i^2 = \\tfrac{n(n+1)(2n+1)}{6}\\), and \\(\\sum_{j=1}^{n}\\sum_{i=1}^{j} i = \\tfrac{n(n+1)(n+2)}{6} = \\Theta(n^3)\\).</li>\n</ul>\n<div class=\"callout example\">\n<p>Which grows faster, \\((\\lg n)^2\\) or \\(\\sqrt n\\)? Put \\(n = 2^k\\): compare \\(k^2\\) with \\(2^{k/2}\\). At \\(k = 16\\) both are 256; at \\(k = 20\\), 400 versus 1024. The exponential in k wins, so \\(\\sqrt n\\) grows faster: any power of n beats any power of \\(\\lg n\\).</p>\n<p>The double sum for \\(n = 3\\): \\(1 + (1 + 2) + (1 + 2 + 3) = 10\\), and \\(3 \\times 4 \\times 5/6 = 10\\).</p>\n</div>\n\n<h2>Counting</h2>\n<p>The multiplication principle: if one choice has a options and an independent second choice has b, together there are \\(a \\times b\\). So there are \\(2^d\\) binary vectors of length d, and an 8-bit greyscale image with P pixels can be any of \\(256^{P}\\) images.</p>\n<div class=\"callout math\">\n<p><strong>Functions.</strong> A yes/no rule on a set of N possible inputs assigns one bit to each input. There are \\(2^N\\) such rules, and writing one down as a lookup table takes \\(N\\) bits (\\(\\lg 2^N = N\\)).</p>\n<p><strong>Catalan numbers.</strong> The number of differently shaped binary trees with n nodes is</p>\n\\[ C_n = \\frac{1}{n+1}\\binom{2n}{n}: \\quad 1, 1, 2, 5, 14, 42, 132, 429, 1430, 4862, 16796 \\;(n = 0, \\dots, 10) \\]\n<p>It satisfies \\(C_n = \\sum_{i=0}^{n-1} C_i\\,C_{n-1-i}\\): choose how many of the remaining \\(n - 1\\) nodes go in the left subtree.</p>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 150\" role=\"img\" aria-label=\"The five different shapes of a binary tree with three nodes\"><line x1=\"70\" y1=\"30\" x2=\"45\" y2=\"75\" stroke=\"currentColor\"/><line x1=\"45\" y1=\"75\" x2=\"20\" y2=\"120\" stroke=\"currentColor\"/><circle cx=\"70\" cy=\"30\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><circle cx=\"45\" cy=\"75\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><circle cx=\"20\" cy=\"120\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><line x1=\"195\" y1=\"30\" x2=\"170\" y2=\"75\" stroke=\"currentColor\"/><line x1=\"170\" y1=\"75\" x2=\"195\" y2=\"120\" stroke=\"currentColor\"/><circle cx=\"195\" cy=\"30\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><circle cx=\"170\" cy=\"75\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><circle cx=\"195\" cy=\"120\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><line x1=\"320\" y1=\"30\" x2=\"290\" y2=\"75\" stroke=\"currentColor\"/><line x1=\"320\" y1=\"30\" x2=\"350\" y2=\"75\" stroke=\"currentColor\"/><circle cx=\"320\" cy=\"30\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><circle cx=\"290\" cy=\"75\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><circle cx=\"350\" cy=\"75\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><line x1=\"445\" y1=\"30\" x2=\"470\" y2=\"75\" stroke=\"currentColor\"/><line x1=\"470\" y1=\"75\" x2=\"445\" y2=\"120\" stroke=\"currentColor\"/><circle cx=\"445\" cy=\"30\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><circle cx=\"470\" cy=\"75\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><circle cx=\"445\" cy=\"120\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><line x1=\"570\" y1=\"30\" x2=\"595\" y2=\"75\" stroke=\"currentColor\"/><line x1=\"595\" y1=\"75\" x2=\"620\" y2=\"120\" stroke=\"currentColor\"/><circle cx=\"570\" cy=\"30\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><circle cx=\"595\" cy=\"75\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/><circle cx=\"620\" cy=\"120\" r=\"11\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/></svg>\n<figcaption>All five binary-tree shapes with 3 nodes. The count follows the Catalan numbers 1, 1, 2, 5, 14, 42, …; for 10 nodes it is 16,796.</figcaption>\n</figure>\n\n<div class=\"callout example\">\n<p>Three binary symptoms give \\(2^3 = 8\\) profiles and \\(2^8 = 256\\) possible yes/no rules; a lookup table for one rule takes 8 bits. For a 64 × 64 colour image with 8-bit channels there are \\(3 \\times 64 \\times 64 = 12{,}288\\) values of 256 levels each, so \\(256^{12288}\\) possible images (about \\(10^{29592}\\)), and a lookup table classifying every one needs that many bits.</p>\n</div>\n\n<div class=\"callout key\">\n<p>To rank growth rates, rewrite as powers of 2 and compare exponents. Exponentials beat \\((\\lg n)!\\), which beats every polynomial, which beat every power of \\(\\lg n\\), which beat \\(\\lg^{*} n\\), which beats any constant; a decaying exponential like \\((2/3)^n\\) is below all of them.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>\\(256^{3 \\times 4096}\\) and \\(256^{3^{4096}}\\) are wildly different: read exponent towers carefully. And a pixel with three 256-level channels has \\(256^3\\) colours, not \\(256 \\times 3\\).</p>\n</div>\n<div class=\"callout pitfall\">\n<p>\"Asymptotically larger\" can be false for every n you could compute: \\(\\lg^{*}(n^n)\\) is at most 6 for any realistic n, yet it ranks above the constant 6. Exam questions about order of growth always mean the limit as n grows without bound.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>1402-056 and 1403-053 rank functions by growth (rewrite as \\(2^{\\dots}\\); spot the disguised constant \\(n^{1/\\lg n} = 2\\) and the decaying \\((2/3)^n\\)). 1402-061 counts binary trees (Catalan, \\(C_{10} = 16{,}796\\)). 1401-072 counts the bits needed to store a classifier as a lookup table over all possible images.</p>\n</div>\n",
      "keyPoints": [
        "log(ab) = log a + log b; log aᵏ = k log a; log_b x = ln x / ln b; a^(log_a x) = x",
        "Logs turn products into sums and preserve the location of a maximum",
        "Rank growth by rewriting as 2^(…): constant ≺ lg* n ≺ lg n ≺ n^a ≺ (lg n)! ≺ cⁿ ≺ n!",
        "lg(n!) = Θ(n lg n); n^(1/lg n) = 2; (2/3)ⁿ → 0",
        "Σi = n(n+1)/2; ΣⱼΣᵢ≤ⱼ i = n(n+1)(n+2)/6 = Θ(n³)",
        "N possible inputs → 2^N yes/no rules; a lookup table for one needs N bits",
        "Binary-tree shapes with n nodes: Catalan C_n = C(2n,n)/(n+1); C₁₀ = 16,796"
      ],
      "videos": [],
      "check": [
        {
          "type": "numeric",
          "q": "What is \\(\\log_2(8 \\times 32)\\)?",
          "answer": 8,
          "tolerance": 0,
          "explain": "\\(\\log_2 8 + \\log_2 32 = 3 + 5 = 8\\) (equivalently \\(8 \\times 32 = 256 = 2^8\\))."
        },
        {
          "type": "mcq",
          "q": "For large n, \\(n^{1/\\lg n}\\) behaves like",
          "options": [
            "n",
            "\\(\\sqrt n\\)",
            "the constant 2",
            "\\(\\lg n\\)"
          ],
          "answer": 2,
          "explain": "\\(n = 2^{\\lg n}\\), so \\(n^{1/\\lg n} = 2^{\\lg n/\\lg n} = 2\\) for every n &gt; 1."
        },
        {
          "type": "numeric",
          "q": "How many differently shaped binary trees have exactly 4 nodes?",
          "answer": 14,
          "tolerance": 0,
          "explain": "Catalan \\(C_4 = \\tfrac{1}{5}\\binom{8}{4} = 70/5 = 14\\). Recurrence check: \\(C_0C_3 + C_1C_2 + C_2C_1 + C_3C_0 = 5 + 2 + 2 + 5 = 14\\)."
        },
        {
          "type": "tf",
          "q": "\\(\\lg(n!) = \\Theta(n \\lg n)\\).",
          "answer": true,
          "explain": "True by Stirling's approximation: \\(\\lg n! = n\\lg n - n\\lg e + O(\\lg n)\\)."
        },
        {
          "type": "multi",
          "q": "Which functions eventually grow faster than every polynomial \\(n^k\\)? (choose all that apply)",
          "options": [
            "\\(2^n\\)",
            "\\((\\lg n)!\\)",
            "\\(n^{100}\\)",
            "\\(n \\lg n\\)"
          ],
          "answer": [
            0,
            1
          ],
          "explain": "\\(2^n\\) is exponential; \\((\\lg n)! = n^{\\Theta(\\lg\\lg n)}\\) has an exponent that grows without bound. \\(n^{100}\\) and \\(n\\lg n\\) are polynomially bounded."
        },
        {
          "type": "numeric",
          "q": "Patients are described by 4 binary features. How many bits does a lookup table need to store one yes/no rule defined on every possible feature combination?",
          "answer": 16,
          "tolerance": 0,
          "explain": "There are \\(2^4 = 16\\) feature combinations and the table stores one bit per combination: 16 bits. (There are \\(2^{16} = 65{,}536\\) such rules.)"
        }
      ],
      "examQuestions": [
        "1401-072",
        "1402-056",
        "1402-061",
        "1403-053"
      ]
    },
    {
      "id": "m01-l11",
      "title": "Information theory: entropy, information gain, cross-entropy and KL",
      "minutes": 35,
      "topics": [
        "FND-07"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must compute entropy, information gain, cross-entropy and KL divergence, and spot impossible options.</p>\n<ul>\n<li><strong>Essentials:</strong> \\(H = -\\sum_k p_k \\log_2 p_k\\); information gain = parent entropy − weighted average of the child entropies; cross-entropy = entropy + KL divergence.</li>\n<li><strong>Tiny example:</strong> a group split 3 : 1 has entropy \\(2 - \\tfrac34\\log_2 3 \\approx 0.811\\) bits.</li>\n<li><strong>Common traps:</strong> an entropy is never negative and never above \\(\\log_2 K\\) for K classes; weight each child's entropy by its share of the patients.</li>\n</ul>\n<p><strong>Emphasis: direct exam.</strong> 1401-052 (entropy of Ali's opinion) and 1401-053 (information gain of \"taste\"), from one 10-row table. No lab: work them by hand in the \\(a - b\\log_2 3\\) form the options use.</p>\n</div>\n\n<p>Information theory measures uncertainty in bits. Three quantities appear throughout machine learning: entropy (how uncertain a variable is), information gain (how much a feature reduces that uncertainty, the rule decision trees use to choose splits), and cross-entropy with KL divergence (how far a model's predicted probabilities are from the truth, the standard loss for classifiers).</p>\n\n<div class=\"callout clinical\">\n<p>A test whose result you could have predicted with certainty tells you nothing. A test in a patient where the diagnosis is a genuine toss-up is maximally informative. Entropy turns that intuition into a number, and information gain asks how much a particular finding would narrow the differential.</p>\n</div>\n\n<h2>Entropy</h2>\n<div class=\"callout math\">\n<p>The surprise of an outcome with probability p is \\(-\\log_2 p\\) bits: certain events (p = 1) carry no surprise, rare ones a lot. <span class=\"term\" data-term=\"Entropy\">Entropy</span> is the average surprise:</p>\n\\[ H(Y) = -\\sum_{k} p_k \\log_2 p_k \\qquad (0 \\log 0 = 0) \\]\n<p>It is never negative, is zero when one outcome is certain, and is largest, \\(\\log_2 K\\) bits, when all K outcomes are equally likely.</p>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 210\" role=\"img\" aria-label=\"Binary entropy curve rising from 0 at p = 0 to 1 bit at p = 0.5 and back to 0 at p = 1\"><line x1=\"60\" y1=\"170\" x2=\"570\" y2=\"170\" stroke=\"currentColor\"/><line x1=\"60\" y1=\"20\" x2=\"60\" y2=\"170\" stroke=\"currentColor\"/><polyline points=\"60.0,170.0 65.0,158.7 70.0,150.2 75.0,142.8 80.0,136.1 85.0,129.9 90.0,124.2 95.0,118.8 100.0,113.7 105.0,108.9 110.0,104.3 115.0,100.0 120.0,95.9 125.0,92.0 130.0,88.2 135.0,84.6 140.0,81.2 145.0,77.9 150.0,74.8 155.0,71.8 160.0,68.9 165.0,66.2 170.0,63.6 175.0,61.1 180.0,58.7 185.0,56.4 190.0,54.3 195.0,52.2 200.0,50.2 205.0,48.4 210.0,46.6 215.0,45.0 220.0,43.4 225.0,41.9 230.0,40.5 235.0,39.2 240.0,38.0 245.0,36.9 250.0,35.9 255.0,34.9 260.0,34.1 265.0,33.3 270.0,32.6 275.0,32.0 280.0,31.5 285.0,31.0 290.0,30.6 295.0,30.4 300.0,30.2 305.0,30.0 310.0,30.0 315.0,30.0 320.0,30.2 325.0,30.4 330.0,30.6 335.0,31.0 340.0,31.5 345.0,32.0 350.0,32.6 355.0,33.3 360.0,34.1 365.0,34.9 370.0,35.9 375.0,36.9 380.0,38.0 385.0,39.2 390.0,40.5 395.0,41.9 400.0,43.4 405.0,45.0 410.0,46.6 415.0,48.4 420.0,50.2 425.0,52.2 430.0,54.3 435.0,56.4 440.0,58.7 445.0,61.1 450.0,63.6 455.0,66.2 460.0,68.9 465.0,71.8 470.0,74.8 475.0,77.9 480.0,81.2 485.0,84.6 490.0,88.2 495.0,92.0 500.0,95.9 505.0,100.0 510.0,104.3 515.0,108.9 520.0,113.7 525.0,118.8 530.0,124.2 535.0,129.9 540.0,136.1 545.0,142.8 550.0,150.2 555.0,158.7 560.0,170.0\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"/><line x1=\"260.0\" y1=\"34.1\" x2=\"260.0\" y2=\"170\" stroke=\"currentColor\" stroke-dasharray=\"4 4\"/><circle cx=\"260.0\" cy=\"34.1\" r=\"5\" fill=\"var(--bad)\"/><text x=\"110.0\" y=\"30.1\" font-size=\"13\">p = 0.4: 0.971 bits</text><text x=\"498.0\" y=\"122.3\" text-anchor=\"end\" font-size=\"13\">p = 0.9: 0.469 bits</text><circle cx=\"510.0\" cy=\"104.3\" r=\"4\" fill=\"currentColor\"/><text x=\"60\" y=\"190\" text-anchor=\"middle\" font-size=\"12\">0</text><text x=\"310\" y=\"190\" text-anchor=\"middle\" font-size=\"12\">0.5</text><text x=\"560\" y=\"190\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"52\" y=\"34\" text-anchor=\"end\" font-size=\"12\">1 bit</text><text x=\"52\" y=\"174\" text-anchor=\"end\" font-size=\"12\">0</text><text x=\"570\" y=\"205\" text-anchor=\"end\" font-size=\"12\">probability p of one outcome</text></svg>\n<figcaption>Entropy of a yes/no variable. It is largest (1 bit) when both outcomes are equally likely and zero when the outcome is certain.</figcaption>\n</figure>\n\n<div class=\"callout example\">\n<p>A fair coin: \\(H = -0.5\\log_2 0.5 - 0.5\\log_2 0.5 = 1\\) bit. A test that is positive in 10% of patients: \\(H = -0.9\\log_2 0.9 - 0.1\\log_2 0.1 \\approx 0.137 + 0.332 = 0.469\\) bits. Four equally likely diagnoses: \\(\\log_2 4 = 2\\) bits.</p>\n</div>\n\n<h2>Conditional entropy and information gain</h2>\n<div class=\"callout math\">\n<p>Split the patients by a feature X. The <span class=\"term\" data-term=\"Conditional entropy\">conditional entropy</span> is the weighted average entropy inside the groups, and <span class=\"term\" data-term=\"Information gain\">information gain</span> is the drop from the parent:</p>\n\\[ H(Y \\mid X) = \\sum_{x} P(X = x)\\,H(Y \\mid X = x), \\qquad \\text{IG}(X) = H(Y) - H(Y \\mid X) \\]\n<p>IG is between 0 (the feature tells you nothing) and \\(H(Y)\\) (the feature determines Y). A decision tree splits on the feature with the largest IG.</p>\n</div>\n<div class=\"callout example\">\n<p><strong>Fever as a split.</strong> 8 patients, 4 with pneumonia: \\(H(Y) = 1\\) bit. Fever: 4 patients, 3 with pneumonia; no fever: 4 patients, 1 with pneumonia. Each group has entropy</p>\n\\[ -\\tfrac{3}{4}\\log_2\\tfrac{3}{4} - \\tfrac{1}{4}\\log_2\\tfrac{1}{4} = 2 - \\tfrac{3}{4}\\log_2 3 \\approx 0.811 \\]\n<p>so \\(H(Y \\mid \\text{fever}) = 0.811\\) and \\(\\text{IG} = 1 - 0.811 = 0.189\\) bits. The form \\(2 - \\tfrac{3}{4}\\log_2 3\\) (from \\(\\log_2\\tfrac{3}{4} = \\log_2 3 - 2\\)) is exactly how the exam writes its options.</p>\n</div>\n\n<h2>Cross-entropy and KL divergence</h2>\n<div class=\"callout math\">\n<p>If the true distribution is p and a model predicts q:</p>\n\\[ H(p, q) = -\\sum_k p_k \\log q_k, \\qquad D_{\\text{KL}}(p \\,\\|\\, q) = \\sum_k p_k \\log\\frac{p_k}{q_k} = H(p, q) - H(p) \\]\n<p><span class=\"term\" data-term=\"Cross-entropy\">Cross-entropy</span> is always at least the entropy, and the gap is the <span class=\"term\" data-term=\"KL divergence\">KL divergence</span>, which is \\(\\ge 0\\), zero only when \\(q = p\\), and <strong>not symmetric</strong>. For one patient with true class c (one-hot p), cross-entropy reduces to \\(-\\log q_c\\): the classifier's log-loss.</p>\n</div>\n<div class=\"callout example\">\n<p><strong>Log-loss.</strong> The true diagnosis is class 1; the model predicts (0.7, 0.2, 0.1). Loss \\(= -\\ln 0.7 \\approx 0.357\\) nats (\\(-\\log_2 0.7 \\approx 0.515\\) bits). Predicting 0.99 would give 0.010; predicting 0.01 would give 4.6, a heavy penalty for confident mistakes.</p>\n<p><strong>KL is asymmetric.</strong> \\(p = (0.5, 0.5)\\), \\(q = (0.9, 0.1)\\): \\(D_{\\text{KL}}(p\\|q) = 0.5\\log_2\\tfrac{0.5}{0.9} + 0.5\\log_2\\tfrac{0.5}{0.1} \\approx -0.424 + 1.161 = 0.737\\) bits, while \\(D_{\\text{KL}}(q\\|p) \\approx 0.763 - 0.232 = 0.531\\) bits. And \\(H(p, q) = 1 + 0.737 = 1.737\\) bits.</p>\n</div>\n\n<div class=\"callout key\">\n<p>Entropy: \\(-\\sum p\\log p\\), between 0 and \\(\\log_2 K\\). Information gain: parent entropy minus weighted child entropy. Cross-entropy = entropy + KL; minimising cross-entropy loss is the same as maximising the likelihood of the labels (<a href=\"#/l/m01-l12\">lesson 12</a>).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Sign errors are the main trap: \\(\\log p \\le 0\\) for probabilities, so entropy needs the minus sign to be positive. Any option that is negative, or larger than \\(\\log_2 K\\), cannot be an entropy; an information gain must lie between 0 and the parent entropy.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Weight each child's entropy by the share of patients in it. An unweighted average of child entropies overstates the importance of small groups.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>The 1401 paper gives a 10-row table of Ali's food ratings and asks for the entropy of his opinion (1401-052) and the information gain of \"taste\" (1401-053). Count classes in the whole table, then within each taste; write each child entropy in the \\(a - b\\log_2 3\\) form; and use the sanity check \\(0 \\le \\text{IG} \\le H(Y)\\) to eliminate impossible options without finishing the arithmetic.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: why cross-entropy rather than squared error for classifiers</summary>\n<p>For a predicted probability q of the true class, the squared error \\((1 - q)^2\\) is at most 1 even when the model is confidently wrong, and its gradient through a sigmoid vanishes when the model saturates. The log-loss \\(-\\log q\\) grows without bound as \\(q \\to 0\\), and with a sigmoid or softmax output its gradient is simply (prediction − label), which keeps learning fast.</p>\n</details>\n",
      "keyPoints": [
        "Entropy H(Y) = −Σ p log₂ p; 0 when certain, maximum log₂ K when uniform",
        "Binary entropy: 1 bit at p = 0.5; 0.469 bits at p = 0.9",
        "Information gain = H(Y) − Σ P(x) H(Y | X = x); weight children by size; 0 ≤ IG ≤ H(Y)",
        "A 3:1 split has entropy 2 − (3/4) log₂ 3 ≈ 0.811 bits",
        "Cross-entropy H(p, q) = −Σ p log q = H(p) + KL(p‖q)",
        "KL ≥ 0, zero only if q = p, and not symmetric",
        "Classifier log-loss is −log q(true class); minimising it maximises the likelihood"
      ],
      "videos": [
        {
          "id": "ErfnhcEV1O8",
          "note": "Core: entropy, cross-entropy and KL divergence in one intuitive pass."
        },
        {
          "id": "e-7Tm3YWgT8",
          "note": "Optional: the formal link between cross-entropy, KL divergence and maximum likelihood."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "What is the entropy, in bits, of a variable with four equally likely values?",
          "answer": 2,
          "tolerance": 0.001,
          "explain": "\\(-4 \\times 0.25\\log_2 0.25 = -\\log_2 0.25 = 2\\) bits, the maximum \\(\\log_2 4\\)."
        },
        {
          "type": "mcq",
          "q": "For a yes/no variable with \\(P(\\text{yes}) = p\\), entropy is largest when",
          "options": [
            "p = 0",
            "p = 0.25",
            "p = 0.5",
            "p = 1"
          ],
          "answer": 2,
          "explain": "Binary entropy peaks at 1 bit when both outcomes are equally likely and is 0 at p = 0 or 1."
        },
        {
          "type": "numeric",
          "q": "A node has 4 positive and 4 negative patients. A split sends (4 positive, 2 negative) left and (0 positive, 2 negative) right. What is the information gain in bits? (three decimals)",
          "answer": 0.311,
          "tolerance": 0.005,
          "explain": "Parent \\(H = 1\\). Left (6 patients): \\(-\\tfrac{2}{3}\\log_2\\tfrac{2}{3} - \\tfrac{1}{3}\\log_2\\tfrac{1}{3} \\approx 0.918\\). Right is pure: 0. Weighted: \\(\\tfrac{6}{8} \\times 0.918 \\approx 0.689\\). IG \\(\\approx 1 - 0.689 = 0.311\\)."
        },
        {
          "type": "tf",
          "q": "KL divergence is symmetric: \\(D_{\\text{KL}}(p\\|q) = D_{\\text{KL}}(q\\|p)\\).",
          "answer": false,
          "explain": "False. With p = (0.5, 0.5) and q = (0.9, 0.1) the two directions give 0.737 and 0.531 bits."
        },
        {
          "type": "multi",
          "q": "Which statements are true? (choose all that apply)",
          "options": [
            "Cross-entropy H(p, q) is never smaller than the entropy H(p)",
            "KL divergence is never negative",
            "The entropy of a discrete variable can be negative",
            "Minimising cross-entropy loss is equivalent to maximising the likelihood of the labels"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "\\(H(p, q) = H(p) + D_{\\text{KL}}(p\\|q)\\) with \\(D_{\\text{KL}} \\ge 0\\). Discrete entropy is a sum of non-negative terms \\(-p\\log p\\). The average log-loss is the negative log-likelihood divided by n."
        }
      ],
      "examQuestions": [
        "1401-052",
        "1401-053"
      ]
    },
    {
      "id": "m01-l12",
      "title": "Maximum likelihood estimation",
      "minutes": 30,
      "topics": [
        "FND-08"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You must derive a maximum-likelihood estimate.</p>\n<ul>\n<li><strong>Essentials:</strong> likelihood = product over independent observations, take the log to get a sum, differentiate, set to zero, solve, check it is a maximum; standard results are \\(\\hat p = k/n\\) (Bernoulli), \\(\\hat\\theta = n/\\sum x_i\\) (exponential rate) and \\(\\hat\\lambda = \\bar x\\) (Poisson).</li>\n<li><strong>Tiny example:</strong> relapses after 2, 4, 6 and 8 months under an exponential model give \\(\\hat\\theta = 4/20 = 0.2\\) per month.</li>\n<li><strong>Common trap:</strong> \\(\\bar x\\) is the MLE of the exponential's mean \\(1/\\theta\\), not of the rate θ.</li>\n</ul>\n<p><strong>Emphasis: direct exam.</strong> 1402-074 (MLE of θ in \\(\\theta e^{-\\theta x}\\)). No lab.</p>\n</div>\n\n<p>Every model in this course has parameters learned from data. Maximum likelihood is the most common principle for choosing them: pick the parameter values under which the data you actually observed would have been most probable. Least squares, logistic regression's log-loss and most neural-network losses are maximum likelihood in disguise.</p>\n\n<div class=\"callout clinical\">\n<p>Seven of 20 patients respond to a drug. What response rate should you estimate? Your instinct says 35%, and maximum likelihood agrees: of all possible rates, 0.35 makes \"7 of 20\" most probable. The method formalises that instinct so it works for any model, however complicated.</p>\n</div>\n\n<h2>The recipe</h2>\n<div class=\"callout math\">\n<ol>\n<li>Write the <span class=\"term\" data-term=\"Likelihood\">likelihood</span> of independent observations as a product: \\(L(\\theta) = \\prod_{i=1}^{n} p(x_i \\mid \\theta)\\).</li>\n<li>Take logs to get the <span class=\"term\" data-term=\"Log-likelihood\">log-likelihood</span>, a sum: \\(\\ell(\\theta) = \\sum_i \\log p(x_i \\mid \\theta)\\). The log is increasing, so the maximiser does not change.</li>\n<li>Differentiate, set \\(\\ell'(\\theta) = 0\\), and solve for \\(\\theta\\).</li>\n<li>Check it is a maximum (\\(\\ell'' < 0\\)).</li>\n</ol>\n</div>\n\n<p>Notation: a hat marks an estimate computed from the data (\\(\\hat p\\) is the estimated p), \\(\\prod\\) means multiply all the terms just as \\(\\sum\\) means add them, and \\(\\bar x\\) is the sample mean.</p>\n\n<h2>Four standard results</h2>\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th>Model</th><th>Log-likelihood</th><th>Set derivative to 0</th><th>MLE</th></tr></thead>\n<tbody>\n<tr><td>Bernoulli(p), k successes in n</td><td>\\(k\\ln p + (n - k)\\ln(1 - p)\\)</td><td>\\(\\dfrac{k}{p} - \\dfrac{n - k}{1 - p} = 0\\)</td><td>\\(\\hat p = k/n\\)</td></tr>\n<tr><td>Exponential(θ), \\(p(x) = \\theta e^{-\\theta x}\\)</td><td>\\(n\\ln\\theta - \\theta\\sum x_i\\)</td><td>\\(\\dfrac{n}{\\theta} - \\sum x_i = 0\\)</td><td>\\(\\hat\\theta = \\dfrac{n}{\\sum x_i} = \\dfrac{1}{\\bar x}\\)</td></tr>\n<tr><td>Poisson(λ)</td><td>\\(\\sum x_i \\ln\\lambda - n\\lambda + \\text{const}\\)</td><td>\\(\\dfrac{\\sum x_i}{\\lambda} - n = 0\\)</td><td>\\(\\hat\\lambda = \\bar x\\)</td></tr>\n<tr><td>Normal(μ, σ²)</td><td>\\(-\\dfrac{n}{2}\\ln\\sigma^2 - \\dfrac{\\sum(x_i - \\mu)^2}{2\\sigma^2} + \\text{const}\\)</td><td>in μ and σ²</td><td>\\(\\hat\\mu = \\bar x\\), \\(\\hat\\sigma^2 = \\tfrac{1}{n}\\sum(x_i - \\bar x)^2\\)</td></tr>\n</tbody>\n</table>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 210\" role=\"img\" aria-label=\"Log-likelihood curve for a response proportion, peaking at 0.35\"><line x1=\"60\" y1=\"170\" x2=\"570\" y2=\"170\" stroke=\"currentColor\"/><polyline points=\"66.2,170.0 69.4,161.4 72.5,153.5 75.6,146.3 78.8,139.6 81.9,133.4 85.0,127.7 88.1,122.3 91.2,117.3 94.4,112.6 97.5,108.2 100.6,104.0 103.8,100.1 106.9,96.4 110.0,92.9 113.1,89.5 116.2,86.4 119.4,83.4 122.5,80.6 125.6,77.9 128.8,75.4 131.9,73.0 135.0,70.7 138.1,68.5 141.2,66.5 144.4,64.5 147.5,62.6 150.6,60.9 153.8,59.2 156.9,57.6 160.0,56.1 163.1,54.6 166.3,53.3 169.4,52.0 172.5,50.7 175.6,49.6 178.8,48.5 181.9,47.5 185.0,46.5 188.1,45.6 191.2,44.8 194.4,44.0 197.5,43.2 200.6,42.6 203.8,41.9 206.9,41.3 210.0,40.8 213.1,40.3 216.2,39.9 219.4,39.5 222.5,39.1 225.6,38.8 228.8,38.6 231.9,38.3 235.0,38.2 238.1,38.0 241.3,37.9 244.4,37.9 247.5,37.9 250.6,37.9 253.7,37.9 256.9,38.0 260.0,38.2 263.1,38.3 266.2,38.5 269.4,38.8 272.5,39.0 275.6,39.4 278.8,39.7 281.9,40.1 285.0,40.5 288.1,41.0 291.2,41.4 294.4,42.0 297.5,42.5 300.6,43.1 303.8,43.7 306.9,44.4 310.0,45.1 313.1,45.8 316.2,46.6 319.4,47.3 322.5,48.2 325.6,49.0 328.8,49.9 331.9,50.9 335.0,51.8 338.1,52.8 341.2,53.9 344.4,54.9 347.5,56.0 350.6,57.2 353.8,58.3 356.9,59.5 360.0,60.8 363.1,62.1 366.2,63.4 369.4,64.8 372.5,66.1 375.6,67.6 378.8,69.1 381.9,70.6 385.0,72.1 388.1,73.7 391.2,75.3 394.4,77.0 397.5,78.7 400.6,80.5 403.8,82.3 406.9,84.1 410.0,86.0 413.1,88.0 416.2,89.9 419.4,92.0 422.5,94.0 425.6,96.2 428.8,98.3 431.9,100.6 435.0,102.9 438.1,105.2 441.3,107.6 444.4,110.0 447.5,112.5 450.6,115.1 453.8,117.7 456.9,120.4 460.0,123.1 463.1,126.0 466.2,128.8 469.4,131.8 472.5,134.8 475.6,137.9 478.8,141.1 481.9,144.3 485.0,147.7 488.1,151.1 491.2,154.6 494.4,158.2 497.5,161.9 500.6,165.7 503.8,169.5\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"/><line x1=\"247.5\" y1=\"37.9\" x2=\"247.5\" y2=\"170\" stroke=\"currentColor\" stroke-dasharray=\"4 4\"/><circle cx=\"247.5\" cy=\"37.9\" r=\"5\" fill=\"var(--bad)\"/><text x=\"257.5\" y=\"35.9\" font-size=\"13\">maximum at p = 7/20 = 0.35</text><text x=\"91.2\" y=\"190\" text-anchor=\"middle\" font-size=\"12\">0.1</text><text x=\"247.5\" y=\"190\" text-anchor=\"middle\" font-size=\"12\">0.35</text><text x=\"403.7\" y=\"190\" text-anchor=\"middle\" font-size=\"12\">0.6</text><text x=\"560.0\" y=\"190\" text-anchor=\"middle\" font-size=\"12\">0.85</text><text x=\"60\" y=\"22\" font-size=\"12\">log-likelihood</text><text x=\"570\" y=\"205\" text-anchor=\"end\" font-size=\"12\">candidate response probability p</text></svg>\n<figcaption>\\(\\ell(p) = 7\\ln p + 13\\ln(1 - p)\\) for 7 responders out of 20. The curve peaks at the observed proportion; the MLE is the top of the hill, where the slope is zero.</figcaption>\n</figure>\n\n<div class=\"callout example\">\n<p><strong>Response rate.</strong> 7 responders of 20: \\(\\hat p = 7/20 = 0.35\\). At 0.35 the log-likelihood is about −12.95; at 0.2 it is −14.17 and at 0.6 it is −15.49, both lower.</p>\n<p><strong>Time to event.</strong> Four patients relapse after 2, 4, 6 and 8 months, modelled as exponential. \\(\\sum x_i = 20\\), \\(n = 4\\): \\(\\hat\\theta = 4/20 = 0.2\\) relapses per month, i.e. a mean time of 5 months. Second derivative \\(-n/\\theta^2 < 0\\): a maximum.</p>\n<p><strong>Counts.</strong> Weekly seizure counts 3, 1, 4, 2 under a Poisson model: \\(\\hat\\lambda = 10/4 = 2.5\\) per week.</p>\n<p><strong>Normal.</strong> Data 4, 6, 8: \\(\\hat\\mu = 6\\), \\(\\hat\\sigma^2 = (4 + 0 + 4)/3 \\approx 2.67\\). The usual sample variance divides by \\(n - 1\\) and gives 4: the MLE of the variance is slightly <span class=\"term\" data-term=\"Biased estimator\">biased</span> (too small), noticeably so for small n.</p>\n</div>\n\n<h2>Why machine-learning losses are likelihoods</h2>\n<ul>\n<li><strong>Regression with Gaussian noise:</strong> \\(y = f(x) + \\varepsilon\\), \\(\\varepsilon \\sim N(0, \\sigma^2)\\). The negative log-likelihood is \\(\\tfrac{1}{2\\sigma^2}\\sum (y_i - f(x_i))^2 + \\text{const}\\), so maximum likelihood = least squares (<a href=\"#/l/m01-l08\">lesson 8</a>).</li>\n<li><strong>Classification with Bernoulli or categorical labels:</strong> the negative log-likelihood is the cross-entropy (log-loss) of <a href=\"#/l/m01-l11\">lesson 11</a>.</li>\n<li><strong>Laplace (double-exponential) noise:</strong> the negative log-likelihood is a sum of absolute errors, so maximum likelihood = least absolute deviations, which is more robust to outliers.</li>\n</ul>\n\n<div class=\"callout key\">\n<p>MLE recipe: product → log → derivative = 0 → solve → check maximum. Key results: \\(\\hat p = k/n\\), exponential \\(\\hat\\theta = n/\\sum x_i\\), Poisson \\(\\hat\\lambda = \\bar x\\), normal \\(\\hat\\mu = \\bar x\\) and \\(\\hat\\sigma^2\\) with divisor n.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Know which parameter is asked for. For the exponential, the MLE of the <em>rate</em> θ is \\(1/\\bar x\\), while the MLE of the <em>mean</em> \\(1/\\theta\\) is \\(\\bar x\\) (maximum likelihood estimates transform along with the parameter). A units check helps: a rate has units of 1/time, so a formula in units of time cannot be the rate.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Maximum likelihood estimates are not always unbiased (the normal variance is the classic example), and with few data points they can overfit; priors and regularisation (later modules) address this.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>1402-074 asks for the MLE of θ in \\(p(x) = \\theta e^{-\\theta x}\\). Write \\(\\ell = n\\ln\\theta - \\theta\\sum x_i\\), differentiate, and you have \\(n/\\sum x_i\\) in three lines. The distractors are the sample mean (the MLE of the mean, not the rate) and second-moment formulas that no derivative produces.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: maximum likelihood and KL divergence</summary>\n<p>Maximising the average log-likelihood \\(\\tfrac{1}{n}\\sum\\log q_\\theta(x_i)\\) is the same as minimising the cross-entropy between the empirical distribution of the data and the model \\(q_\\theta\\), and hence minimising \\(D_{\\text{KL}}(\\hat p_{\\text{data}}\\|q_\\theta)\\), because the data's own entropy does not depend on θ. Maximum likelihood finds the model closest, in KL, to what was observed.</p>\n</details>\n",
      "keyPoints": [
        "Likelihood L(θ) = Π p(xᵢ | θ); the MLE maximises it",
        "Work with the log-likelihood: a sum with the same maximiser",
        "Recipe: differentiate ℓ, set to zero, solve, check ℓ″ < 0",
        "Bernoulli p̂ = k/n; Poisson λ̂ = x̄; exponential θ̂ = n/Σx = 1/x̄",
        "Normal: μ̂ = x̄, σ̂² = (1/n)Σ(x − x̄)² (biased; the sample variance uses n − 1)",
        "Gaussian noise ⇒ least squares; Bernoulli labels ⇒ cross-entropy; Laplace noise ⇒ absolute error",
        "MLEs transform with the parameter: the MLE of 1/θ is 1/θ̂"
      ],
      "videos": [
        {
          "id": "XepXtl9YKwc",
          "note": "Core: the idea of maximum likelihood with pictures."
        },
        {
          "id": "4KKV9yZCoM4",
          "note": "Worked: the binomial MLE step by step, ending at the observed proportion."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "12 of 40 patients have an adverse event. What is the maximum-likelihood estimate of the event probability?",
          "answer": 0.3,
          "tolerance": 0.001,
          "explain": "Bernoulli MLE: \\(\\hat p = k/n = 12/40 = 0.3\\)."
        },
        {
          "type": "mcq",
          "q": "Why do we usually maximise the log-likelihood rather than the likelihood?",
          "options": [
            "It gives a different, more accurate estimate",
            "It turns a product into a sum and has the same maximiser",
            "It removes the need to check for a maximum",
            "It makes every estimator unbiased"
          ],
          "answer": 1,
          "explain": "The log is increasing, so the maximiser is unchanged, and the log of a product of n terms is a sum, which is far easier to differentiate (and numerically stable)."
        },
        {
          "type": "numeric",
          "q": "Daily counts of ICU admissions are 2, 0, 3 and 3. Under a Poisson model, what is the MLE of the rate λ?",
          "answer": 2,
          "tolerance": 0.001,
          "explain": "\\(\\hat\\lambda = \\bar x = 8/4 = 2\\) per day."
        },
        {
          "type": "tf",
          "q": "The maximum-likelihood estimate of a normal variance divides the sum of squared deviations by \\(n - 1\\).",
          "answer": false,
          "explain": "False. The MLE divides by n (and is slightly biased); dividing by \\(n - 1\\) gives the unbiased sample variance."
        },
        {
          "type": "multi",
          "q": "Which statements are true? (choose all that apply)",
          "options": [
            "With Gaussian noise, maximum likelihood regression is least squares",
            "For Bernoulli labels, the negative log-likelihood is the cross-entropy loss",
            "With Laplace noise, maximum likelihood regression minimises the sum of absolute errors",
            "Maximum-likelihood estimators are always unbiased"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "The first three follow from writing out \\(-\\log L\\) for each noise model. The normal-variance MLE (divisor n) is a counterexample to the fourth."
        }
      ],
      "examQuestions": [
        "1402-074"
      ]
    }
  ],
  "flashcards": [
    {
      "id": "m01-f01",
      "front": "Define \\(P(A \\mid B)\\) and say how to get it from a 2×2 table.",
      "back": "\\(P(A \\mid B) = \\dfrac{P(A \\text{ and } B)}{P(B)}\\). In a table: the cell for A and B divided by the total of B's row or column, not by the grand total.",
      "topics": [
        "FND-01"
      ]
    },
    {
      "id": "m01-f02",
      "front": "Independent versus mutually exclusive: what is the difference?",
      "back": "Independent: \\(P(A \\text{ and } B) = P(A)P(B)\\), one tells you nothing about the other. Mutually exclusive: \\(P(A \\text{ and } B) = 0\\), they cannot co-occur. With positive probabilities, mutually exclusive events are dependent.",
      "topics": [
        "FND-01"
      ]
    },
    {
      "id": "m01-f03",
      "front": "State the law of total probability for a binary A.",
      "back": "\\(P(B) = P(B \\mid A)P(A) + P(B \\mid \\text{not } A)P(\\text{not } A)\\). Example: \\(P(+) = \\text{sens} \\times \\text{prev} + (1 - \\text{spec}) \\times (1 - \\text{prev})\\).",
      "topics": [
        "FND-01"
      ]
    },
    {
      "id": "m01-f04",
      "front": "Write Bayes' theorem and name its parts.",
      "back": "\\(P(H \\mid E) = \\dfrac{P(E \\mid H)\\,P(H)}{P(E)}\\): posterior = likelihood × prior / evidence. In practice multiply prior by likelihood for each hypothesis, then divide by the sum.",
      "topics": [
        "FND-02"
      ]
    },
    {
      "id": "m01-f05",
      "front": "An exposure multiplies risk by R; a proportion p is exposed. P(exposed | disease)?",
      "back": "\\(\\dfrac{pR}{pR + (1 - p)}\\). Example: \\(p = 0.1\\), \\(R = 21\\): \\(2.1/3.0 = 0.7\\). The baseline risk cancels.",
      "topics": [
        "FND-02"
      ]
    },
    {
      "id": "m01-f06",
      "front": "Sens 90%, spec 95%, pre-test 30%, test negative: post-test probability?",
      "back": "\\(\\text{LR}- = 0.1/0.95 \\approx 0.105\\); odds \\(0.429 \\times 0.105 \\approx 0.045\\); probability \\(\\approx 0.043\\). Per 1,000: \\(30/695\\).",
      "topics": [
        "FND-02"
      ]
    },
    {
      "id": "m01-f07",
      "front": "Chain, fork, collider: when are the end nodes independent?",
      "back": "Chain \\(A \\to B \\to C\\) and fork \\(A \\leftarrow B \\to C\\): independent given B. Collider \\(A \\to B \\leftarrow C\\): independent with nothing observed; dependent once B or a descendant of B is observed.",
      "topics": [
        "FND-01",
        "FND-02"
      ]
    },
    {
      "id": "m01-f08",
      "front": "What is Berkson's bias, in network terms?",
      "back": "Selecting on a common effect (e.g. hospital admission caused by either of two diseases) conditions on a collider, making independent causes look associated, usually negatively.",
      "topics": [
        "FND-01"
      ]
    },
    {
      "id": "m01-f09",
      "front": "Steps of inference by enumeration in a Bayesian network?",
      "back": "1. Joint = product of each node's table given its parents. 2. Sum joint over hidden variables for query + evidence. 3. Same for evidence alone. 4. Divide.",
      "topics": [
        "FND-02"
      ]
    },
    {
      "id": "m01-f10",
      "front": "Mean and variance of the binomial and the Poisson?",
      "back": "Binomial(n, p): mean \\(np\\), variance \\(np(1-p)\\). Poisson(λ): mean and variance both \\(\\lambda\\).",
      "topics": [
        "FND-03"
      ]
    },
    {
      "id": "m01-f11",
      "front": "How do you read a 2×2 covariance matrix off a scatter plot?",
      "back": "Diagonal = variances along x and y (spread, squared units). Off-diagonal = covariance: positive → cloud tilts up-right, negative → down-right, zero → axis-aligned.",
      "topics": [
        "FND-03"
      ]
    },
    {
      "id": "m01-f12",
      "front": "Normal distribution: share within 1, 1.96 and 3 SD? And the z-score?",
      "back": "About 68%, 95% and 99.7%. \\(z = (x - \\mu)/\\sigma\\); \\(z = 2\\) leaves about 2.3% in the upper tail.",
      "topics": [
        "FND-03"
      ]
    },
    {
      "id": "m01-f13",
      "front": "State the Bayes decision rule and the Bayes error for two classes (0–1 loss).",
      "back": "Choose the class with larger \\(p(x \\mid y)P(y)\\). Bayes error \\(= \\int \\min\\big(p(x \\mid 0)P(0), p(x \\mid 1)P(1)\\big)\\,dx\\), the overlap area.",
      "topics": [
        "FND-02"
      ]
    },
    {
      "id": "m01-f14",
      "front": "When is the Bayes risk zero?",
      "back": "When the class distributions do not overlap (at each x at most one class has positive density). Not when the training set is separable or the training error is zero.",
      "topics": [
        "FND-02",
        "FND-03"
      ]
    },
    {
      "id": "m01-f15",
      "front": "Gaussian class likelihoods: when is the Bayes boundary linear?",
      "back": "Only when the covariance matrices are equal (LDA). Different covariances, even diagonal or proportional, give a quadratic boundary (QDA).",
      "topics": [
        "FND-03"
      ]
    },
    {
      "id": "m01-f16",
      "front": "Type I error, type II error and power: definitions and symbols.",
      "back": "Type I: reject a true H0 (false positive), probability α. Type II: miss a real effect (false negative), probability β. Power \\(= 1 - \\beta\\).",
      "topics": [
        "FND-04"
      ]
    },
    {
      "id": "m01-f17",
      "front": "95% CI for a mean, and what happens to its width if n is quadrupled?",
      "back": "\\(\\bar x \\pm 1.96\\, s/\\sqrt n\\). Quadrupling n halves the SE, so the interval is half as wide. (99%: use 2.576.)",
      "topics": [
        "FND-04"
      ]
    },
    {
      "id": "m01-f18",
      "front": "m independent tests at α = 0.05: chance of at least one false positive? Bonferroni threshold?",
      "back": "\\(1 - 0.95^m\\) (≈ 0.64 for m = 20). Bonferroni: test each at \\(0.05/m\\).",
      "topics": [
        "FND-04"
      ]
    },
    {
      "id": "m01-f19",
      "front": "Distance from a point z to the hyperplane \\(w^{\\mathsf T}x + b = 0\\)?",
      "back": "\\(\\dfrac{|w^{\\mathsf T}z + b|}{\\|w\\|}\\). Without the absolute value it is the signed distance. \\(w^{\\mathsf T}z/\\|w\\|^2\\) is a projection coefficient, not a distance.",
      "topics": [
        "FND-05"
      ]
    },
    {
      "id": "m01-f20",
      "front": "What must every valid kernel (Gram) matrix satisfy, and what is not required?",
      "back": "Symmetric and positive semidefinite (all eigenvalues ≥ 0). Not required: invertibility, positive entries.",
      "topics": [
        "FND-05"
      ]
    },
    {
      "id": "m01-f21",
      "front": "Eigenvector and eigenvalue: definition and two quick checks.",
      "back": "\\(Av = \\lambda v\\). Sum of eigenvalues = trace; product = determinant. \\(\\begin{bmatrix} 2 & 1 \\\\ 1 & 2 \\end{bmatrix}\\) has eigenvalues 3 and 1.",
      "topics": [
        "FND-05"
      ]
    },
    {
      "id": "m01-f22",
      "front": "State the chain rule and apply it to \\(\\dfrac{d}{dw}(y - e^{wx})^2\\).",
      "back": "\\(\\dfrac{d}{dw}f(g(w)) = f'(g(w))\\,g'(w)\\). Here: \\(2(y - e^{wx}) \\cdot (-x e^{wx})\\).",
      "topics": [
        "FND-06"
      ]
    },
    {
      "id": "m01-f23",
      "front": "Least-squares slope for \\(y = wx\\) (no intercept)?",
      "back": "\\(\\hat w = \\dfrac{\\sum x_i y_i}{\\sum x_i^2}\\). Example: x = (−1, 0, 2), y = (1, −1, 1) gives 1/5.",
      "topics": [
        "FND-06"
      ]
    },
    {
      "id": "m01-f24",
      "front": "Gradient of \\(L(w) = \\tfrac{1}{m}\\|wx - y\\|^2\\) with x, y row vectors?",
      "back": "\\(\\dfrac{2}{m}(\\hat y - y)\\,x^{\\mathsf T}\\): factor 2 from the square, \\(x^{\\mathsf T}\\) so that (1 × m)(m × 1) is a scalar.",
      "topics": [
        "FND-06"
      ]
    },
    {
      "id": "m01-f25",
      "front": "Newton's update, and why it solves a convex quadratic in one step.",
      "back": "\\(w \\leftarrow w - H^{-1}\\nabla f(w)\\). It minimises the local quadratic approximation, which for a quadratic is exact: \\(w_1 = A^{-1}b\\).",
      "topics": [
        "FND-06"
      ]
    },
    {
      "id": "m01-f26",
      "front": "Momentum, RMSProp and Adam: which moments does each keep?",
      "back": "Momentum: first moment (mean of gradients). RMSProp: second moment (mean of squared gradients). Adam: both, bias-corrected; step \\(\\eta\\,\\hat m/(\\sqrt{\\hat v} + \\epsilon)\\).",
      "topics": [
        "FND-06"
      ]
    },
    {
      "id": "m01-f27",
      "front": "Gradient descent on a quadratic with second derivative a: when does it converge?",
      "back": "Each step multiplies the error by \\(1 - \\eta a\\): converges for \\(0 < \\eta < 2/a\\), fastest at \\(\\eta = 1/a\\), oscillates near \\(2/a\\), diverges beyond.",
      "topics": [
        "FND-06"
      ]
    },
    {
      "id": "m01-f28",
      "front": "Three log rules and the change-of-base formula.",
      "back": "\\(\\log ab = \\log a + \\log b\\); \\(\\log(a/b) = \\log a - \\log b\\); \\(\\log a^k = k\\log a\\); \\(\\log_b x = \\ln x/\\ln b\\).",
      "topics": []
    },
    {
      "id": "m01-f29",
      "front": "Order these by growth: \\(n^{1/\\lg n}\\), \\(\\lg^{*} n\\), \\(\\sqrt n\\), \\((\\lg n)!\\), \\(n^3\\), \\((3/2)^n\\), \\((2/3)^n\\).",
      "back": "\\((2/3)^n \\prec n^{1/\\lg n} = 2 \\prec \\lg^{*} n \\prec \\sqrt n \\prec n^3 \\prec (\\lg n)! \\prec (3/2)^n\\).",
      "topics": []
    },
    {
      "id": "m01-f30",
      "front": "How many binary-tree shapes have n nodes? Value for n = 3 and n = 10?",
      "back": "Catalan \\(C_n = \\tfrac{1}{n+1}\\binom{2n}{n}\\). \\(C_3 = 5\\), \\(C_{10} = 16{,}796\\).",
      "topics": []
    },
    {
      "id": "m01-f31",
      "front": "Entropy formula; its minimum and maximum for K outcomes.",
      "back": "\\(H = -\\sum p_k \\log_2 p_k\\). Minimum 0 (certain outcome); maximum \\(\\log_2 K\\) (all equally likely).",
      "topics": [
        "FND-07"
      ]
    },
    {
      "id": "m01-f32",
      "front": "Information gain of a split, and its allowed range.",
      "back": "\\(\\text{IG} = H(Y) - \\sum_x P(x) H(Y \\mid x)\\), between 0 and \\(H(Y)\\). A 3:1 child has entropy \\(2 - \\tfrac{3}{4}\\log_2 3 \\approx 0.811\\).",
      "topics": [
        "FND-07"
      ]
    },
    {
      "id": "m01-f33",
      "front": "How are cross-entropy, entropy and KL divergence related?",
      "back": "\\(H(p, q) = H(p) + D_{\\text{KL}}(p\\|q)\\). KL ≥ 0, asymmetric. With one-hot p, cross-entropy = \\(-\\log q_{\\text{true}}\\) (log-loss).",
      "topics": [
        "FND-07"
      ]
    },
    {
      "id": "m01-f34",
      "front": "The four steps of maximum-likelihood estimation.",
      "back": "1. \\(L(\\theta) = \\prod p(x_i \\mid \\theta)\\). 2. \\(\\ell = \\sum \\log p(x_i \\mid \\theta)\\). 3. Set \\(\\ell'(\\theta) = 0\\) and solve. 4. Check \\(\\ell'' < 0\\).",
      "topics": [
        "FND-08"
      ]
    },
    {
      "id": "m01-f35",
      "front": "MLE of θ for \\(p(x) = \\theta e^{-\\theta x}\\)?",
      "back": "\\(\\ell = n\\ln\\theta - \\theta\\sum x_i\\) ⇒ \\(\\hat\\theta = n/\\sum x_i = 1/\\bar x\\). (The MLE of the mean \\(1/\\theta\\) is \\(\\bar x\\).)",
      "topics": [
        "FND-08"
      ]
    },
    {
      "id": "m01-f36",
      "front": "Which loss does maximum likelihood give under Gaussian noise, Bernoulli labels and Laplace noise?",
      "back": "Gaussian: squared error (least squares). Bernoulli: cross-entropy (log-loss). Laplace: absolute error.",
      "topics": [
        "FND-08",
        "FND-07"
      ]
    }
  ],
  "glossary": [
    {
      "term": "Joint probability",
      "def": "The probability that two events both happen, P(A and B); in a table, one inner cell divided by the grand total."
    },
    {
      "term": "Marginal probability",
      "def": "The probability of one event ignoring the other variable, P(A); in a table, a row or column total divided by the grand total."
    },
    {
      "term": "Conditional probability",
      "def": "The probability of A among cases where B holds, P(A | B) = P(A and B) / P(B)."
    },
    {
      "term": "Law of total probability",
      "def": "P(B) = Σ P(B | A_i) P(A_i) over a set of mutually exclusive, exhaustive events A_i."
    },
    {
      "term": "Independence",
      "def": "Events A and B are independent when P(A and B) = P(A) P(B), so knowing one does not change the probability of the other."
    },
    {
      "term": "Mutually exclusive",
      "def": "Events that cannot occur together, so P(A and B) = 0; with positive probabilities they are dependent."
    },
    {
      "term": "Conditional independence",
      "def": "A and B are independent once C is known: P(A and B | C) = P(A | C) P(B | C), written A ⟂ B | C."
    },
    {
      "term": "Bayes' theorem",
      "def": "P(H | E) = P(E | H) P(H) / P(E): how the probability of a hypothesis is updated by evidence."
    },
    {
      "term": "Prior probability",
      "def": "The probability of a hypothesis before the new evidence; for a diagnostic test, the pre-test probability or prevalence."
    },
    {
      "term": "Posterior probability",
      "def": "The probability of a hypothesis after taking the evidence into account, P(H | E)."
    },
    {
      "term": "Odds",
      "def": "p / (1 − p); a probability of 0.2 is odds of 0.25 (1 to 4). Convert back with p = odds / (1 + odds)."
    },
    {
      "term": "Relative risk",
      "def": "The risk of disease in the exposed divided by the risk in the unexposed."
    },
    {
      "term": "Bayesian network",
      "def": "A directed acyclic graph whose nodes carry probability tables given their parents; the joint distribution is the product of those tables."
    },
    {
      "term": "Directed acyclic graph",
      "def": "A graph of one-way arrows containing no cycles; the structure of a Bayesian network."
    },
    {
      "term": "Collider",
      "def": "A node with two arrows pointing into it on a path (A → B ← C); the path is blocked unless the collider or a descendant is observed."
    },
    {
      "term": "d-separation",
      "def": "The graphical test for conditional independence: two nodes are independent given evidence if every path between them is blocked."
    },
    {
      "term": "Explaining away",
      "def": "When one cause of an observed effect is confirmed, other causes become less likely; independent causes become dependent given their common effect."
    },
    {
      "term": "Berkson's bias",
      "def": "Spurious association between two conditions created by selecting patients on a factor that either condition can cause, such as hospital admission."
    },
    {
      "term": "Random variable",
      "def": "A quantity whose value is determined by chance, such as the number of responders in a trial."
    },
    {
      "term": "Expected value",
      "def": "The long-run average of a random variable, E[X] = Σ x P(x) (or an integral for continuous variables); the mean."
    },
    {
      "term": "Variance",
      "def": "The expected squared deviation from the mean, E[(X − μ)²]; measured in squared units."
    },
    {
      "term": "Standard deviation",
      "def": "The square root of the variance, in the same units as the data."
    },
    {
      "term": "Binomial distribution",
      "def": "The number of successes in n independent trials with success probability p; mean np, variance np(1 − p)."
    },
    {
      "term": "Poisson distribution",
      "def": "The number of events in a fixed interval when events occur independently at a constant rate λ; mean and variance both λ."
    },
    {
      "term": "Normal distribution",
      "def": "The symmetric bell-shaped continuous distribution described by its mean μ and variance σ²."
    },
    {
      "term": "Exponential distribution",
      "def": "The waiting time until an event that occurs at constant rate θ; density θe^(−θx), mean 1/θ."
    },
    {
      "term": "Central limit theorem",
      "def": "Sums and averages of many independent random variables are approximately normal, whatever their individual distributions."
    },
    {
      "term": "Covariance",
      "def": "E[(X − μX)(Y − μY)]: positive when X and Y tend to be high together, negative when one is high as the other is low."
    },
    {
      "term": "Correlation coefficient",
      "def": "Covariance divided by the product of the standard deviations; between −1 and 1, measuring linear association."
    },
    {
      "term": "Covariance matrix",
      "def": "A symmetric matrix with each variable's variance on the diagonal and pairwise covariances off the diagonal."
    },
    {
      "term": "Class-conditional density",
      "def": "The distribution of a feature within one class, p(x | y); the likelihood used by a Bayes classifier."
    },
    {
      "term": "Bayes decision rule",
      "def": "Assign each input to the class with the largest posterior p(x | y)P(y), or the smallest expected loss when costs differ."
    },
    {
      "term": "Bayes risk",
      "def": "The expected loss of the Bayes decision rule, the lowest achievable; with 0–1 loss, the Bayes error."
    },
    {
      "term": "Decision boundary",
      "def": "The set of inputs where a classifier is indifferent between classes; for the Bayes rule, where the weighted densities are equal."
    },
    {
      "term": "LDA",
      "def": "Linear discriminant analysis: a Gaussian classifier with one shared covariance matrix, giving linear boundaries."
    },
    {
      "term": "QDA",
      "def": "Quadratic discriminant analysis: a Gaussian classifier with a separate covariance matrix per class, giving quadratic boundaries."
    },
    {
      "term": "Null hypothesis",
      "def": "The default claim of no effect or no difference that a test tries to reject."
    },
    {
      "term": "p-value",
      "def": "The probability, assuming the null hypothesis is true, of a result at least as extreme as the one observed."
    },
    {
      "term": "Significance level",
      "def": "α, the threshold for rejecting the null hypothesis and the accepted type I error rate, usually 0.05."
    },
    {
      "term": "Type I error",
      "def": "Rejecting a null hypothesis that is true: a false positive; its probability is α."
    },
    {
      "term": "Type II error",
      "def": "Failing to reject a null hypothesis that is false: a false negative; its probability is β."
    },
    {
      "term": "Power",
      "def": "The probability that a test detects a real effect of a given size, 1 − β."
    },
    {
      "term": "Standard error",
      "def": "The standard deviation of an estimate across repeated samples; for a mean, s/√n."
    },
    {
      "term": "Confidence interval",
      "def": "A range built by a procedure that captures the true value in a stated share (e.g. 95%) of repeated studies."
    },
    {
      "term": "Bonferroni correction",
      "def": "Testing each of m hypotheses at α/m so the chance of any false positive stays at or below α."
    },
    {
      "term": "False discovery rate",
      "def": "The expected proportion of rejected hypotheses that are actually true nulls; controlled by the Benjamini–Hochberg procedure."
    },
    {
      "term": "Norm",
      "def": "The length of a vector, ‖x‖ = √(Σ xᵢ²)."
    },
    {
      "term": "Dot product",
      "def": "wᵀx = Σ wᵢxᵢ = ‖w‖‖x‖cos θ; zero for perpendicular vectors."
    },
    {
      "term": "Hyperplane",
      "def": "The set of points satisfying wᵀx + b = 0: a line in 2-D, a plane in 3-D, with w perpendicular to it."
    },
    {
      "term": "Projection",
      "def": "The component of one vector along another: (wᵀz/‖w‖²) w, of length wᵀz/‖w‖."
    },
    {
      "term": "Eigenvector",
      "def": "A nonzero vector v that a matrix only stretches, Av = λv; λ is its eigenvalue."
    },
    {
      "term": "Positive semidefinite",
      "def": "A symmetric matrix A with xᵀAx ≥ 0 for every x, equivalently all eigenvalues ≥ 0."
    },
    {
      "term": "Kernel matrix",
      "def": "The Gram matrix K_ij = k(x_i, x_j) of a kernel over a data set; symmetric and positive semidefinite for a valid kernel."
    },
    {
      "term": "Principal component analysis",
      "def": "Finding the eigenvectors of the covariance matrix: orthogonal directions of decreasing variance."
    },
    {
      "term": "Derivative",
      "def": "The instantaneous rate of change of a function, the slope of its graph at a point."
    },
    {
      "term": "Partial derivative",
      "def": "The derivative with respect to one variable while the others are held fixed."
    },
    {
      "term": "Gradient",
      "def": "The vector of all partial derivatives of a function; it points in the direction of steepest increase."
    },
    {
      "term": "Chain rule",
      "def": "The derivative of a composition: d/dw f(g(w)) = f′(g(w)) × g′(w)."
    },
    {
      "term": "Least squares",
      "def": "Fitting parameters by minimising the sum of squared differences between predictions and observations."
    },
    {
      "term": "Mean squared error",
      "def": "The average of squared prediction errors, (1/m) Σ (ŷᵢ − yᵢ)²."
    },
    {
      "term": "Gradient descent",
      "def": "Iteratively moving parameters a small step against the gradient of the loss."
    },
    {
      "term": "Learning rate",
      "def": "The step-size multiplier η in gradient-based optimisation."
    },
    {
      "term": "Stochastic gradient descent",
      "def": "Gradient descent using the gradient from one example or a small random mini-batch at each step."
    },
    {
      "term": "Newton's method",
      "def": "An optimiser that divides the gradient by the curvature (Hessian), jumping to the minimum of the local quadratic approximation."
    },
    {
      "term": "Hessian",
      "def": "The matrix of second partial derivatives of a function, describing its curvature."
    },
    {
      "term": "Momentum",
      "def": "Using a running average of past gradients (the first moment) to smooth and accelerate optimisation."
    },
    {
      "term": "RMSProp",
      "def": "An optimiser that divides each step by the root of a running average of squared gradients (the second moment)."
    },
    {
      "term": "Adam",
      "def": "Adaptive moment estimation: an optimiser combining momentum (first moment) and RMSProp-style scaling (second moment) with bias correction."
    },
    {
      "term": "Logarithm",
      "def": "log_b x is the power to which b must be raised to give x; lg is base 2, ln is base e."
    },
    {
      "term": "Asymptotic growth",
      "def": "How a function behaves as n grows without bound, ignoring constant factors; written with O (upper bound) and Θ (same order)."
    },
    {
      "term": "Iterated logarithm",
      "def": "lg* n, the number of times lg must be applied before the result is at most 1; unbounded but at most about 5 for any practical n."
    },
    {
      "term": "Stirling's approximation",
      "def": "n! ≈ √(2πn)(n/e)ⁿ, which gives lg(n!) = Θ(n lg n)."
    },
    {
      "term": "Catalan number",
      "def": "C_n = C(2n, n)/(n + 1): 1, 1, 2, 5, 14, 42, …; counts binary-tree shapes with n nodes, among many other structures."
    },
    {
      "term": "Hypothesis space",
      "def": "The set of all functions a learning method could choose from; for yes/no rules on N possible inputs it has 2^N members."
    },
    {
      "term": "Entropy",
      "def": "The average uncertainty of a random variable, H = −Σ p log₂ p, in bits."
    },
    {
      "term": "Conditional entropy",
      "def": "The expected remaining entropy of Y after learning X: Σ P(x) H(Y | X = x)."
    },
    {
      "term": "Information gain",
      "def": "The reduction in entropy of the label from splitting on a feature, H(Y) − H(Y | X); used to choose decision-tree splits."
    },
    {
      "term": "Cross-entropy",
      "def": "H(p, q) = −Σ p log q: the average surprise when outcomes from p are scored with a model q; the standard classification loss."
    },
    {
      "term": "KL divergence",
      "def": "D_KL(p‖q) = Σ p log(p/q) ≥ 0: how much worse q is than p at describing p; not symmetric."
    },
    {
      "term": "Bit",
      "def": "The unit of information with base-2 logarithms; one fair yes/no outcome carries 1 bit."
    },
    {
      "term": "Likelihood",
      "def": "The probability (or density) of the observed data viewed as a function of the parameters, L(θ) = Π p(xᵢ | θ)."
    },
    {
      "term": "Log-likelihood",
      "def": "The logarithm of the likelihood, a sum over observations; it has the same maximiser as the likelihood."
    },
    {
      "term": "Maximum likelihood estimate",
      "def": "The parameter value that maximises the likelihood of the observed data."
    },
    {
      "term": "Biased estimator",
      "def": "An estimator whose average over repeated samples differs from the true parameter, such as the MLE of a normal variance (divisor n)."
    }
  ],
  "cheatsheet": "\n<h3>Probability and Bayes</h3>\n<ul>\n<li>\\(P(A \\mid B) = P(A \\cap B)/P(B)\\): restrict to B, then count. Independent: \\(P(A \\cap B) = P(A)P(B)\\). Mutually exclusive (\\(P(A \\cap B) = 0\\)) is dependence, not independence.</li>\n<li>Total probability: \\(P(B) = P(B \\mid A)P(A) + P(B \\mid \\bar A)P(\\bar A)\\).</li>\n<li>Bayes: posterior ∝ prior × likelihood. PPV \\(= \\text{sens}\\cdot\\text{prev}\\,/\\,[\\text{sens}\\cdot\\text{prev} + (1-\\text{spec})(1-\\text{prev})]\\).</li>\n<li>Relative risk R, exposure share p: \\(P(\\text{exp} \\mid \\text{disease}) = pR/(pR + 1 - p)\\). 21× and 10% → 0.7.</li>\n<li>Odds \\(= p/(1-p)\\); post-test odds = pre-test odds × LR; LR+ \\(= \\text{sens}/(1-\\text{spec})\\), LR− \\(= (1-\\text{sens})/\\text{spec}\\).</li>\n<li>Networks: joint = Π P(node | parents). Chain/fork: blocked by observing the middle. Collider: opened by observing it or any descendant (explaining away, Berkson).</li>\n</ul>\n<h3>Distributions</h3>\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th>Distribution</th><th>Mean</th><th>Variance</th><th>MLE</th></tr></thead>\n<tbody>\n<tr><td>Binomial(n, p)</td><td>\\(np\\)</td><td>\\(np(1-p)\\)</td><td>\\(\\hat p = k/n\\)</td></tr>\n<tr><td>Poisson(λ)</td><td>λ</td><td>λ</td><td>\\(\\bar x\\)</td></tr>\n<tr><td>Exponential(θ)</td><td>\\(1/\\theta\\)</td><td>\\(1/\\theta^2\\)</td><td>\\(n/\\sum x_i\\)</td></tr>\n<tr><td>Normal(μ, σ²)</td><td>μ</td><td>σ²</td><td>\\(\\bar x\\), \\(\\tfrac{1}{n}\\sum(x-\\bar x)^2\\)</td></tr>\n</tbody>\n</table>\n</div>\n<ul>\n<li>\\(\\operatorname{Var}(aX+b) = a^2\\operatorname{Var}X\\). Normal: 68 / 95 (±1.96) / 99.7%.</li>\n<li>Covariance matrix: variances on the diagonal; off-diagonal sign = tilt (+ up-right, − down-right, 0 axis-aligned). Variance 4 = SD 2.</li>\n</ul>\n<h3>Bayes decisions</h3>\n<ul>\n<li>Choose the class with the largest \\(p(x \\mid y)P(y)\\); equal priors → compare likelihoods. Solve the boundary, then test a point on each side.</li>\n<li>Bayes error = overlap \\(\\int \\min(p_0P_0, p_1P_1)\\); zero only if classes do not overlap (not \"training set separable\").</li>\n<li>Gaussian classes: equal covariances → linear (LDA); otherwise quadratic (QDA), even if diagonal or proportional.</li>\n</ul>\n<h3>Tests and intervals</h3>\n<ul>\n<li>p-value: P(data this extreme | H0). Type I = α (false positive); type II = β; power = 1 − β, up with n, effect, α, lower noise.</li>\n<li>95% CI = estimate ± 1.96 SE; SE = s/√n; 4× n halves the width. m tests: \\(1 - (1-\\alpha)^m\\); Bonferroni α/m.</li>\n</ul>\n<h3>Linear algebra</h3>\n<ul>\n<li>Distance from z to \\(w^{\\mathsf T}x + b = 0\\): \\(|w^{\\mathsf T}z + b|/\\|w\\|\\). \\(w^{\\mathsf T}z/\\|w\\|^2\\) is a projection coefficient, not a distance.</li>\n<li>(m×n)(n×p) = m×p. \\(Av = \\lambda v\\); Σλ = trace, Πλ = det.</li>\n<li>Valid kernel matrix: symmetric + PSD (eigenvalues ≥ 0); not necessarily invertible or positive. Closed under +, positive scaling, ×; not under −.</li>\n</ul>\n<h3>Calculus and optimisation</h3>\n<ul>\n<li>Chain rule \\(f(g(w))' = f'(g)\\,g'\\). \\((e^{wx})' = xe^{wx}\\).</li>\n<li>No-intercept least squares \\(\\hat w = \\sum xy/\\sum x^2\\). MSE gradient \\(\\tfrac{2}{m}(\\hat y - y)x^{\\mathsf T}\\). For \\(y = e^{wx}\\): \\(\\sum xe^{2wx} = \\sum xye^{wx}\\).</li>\n<li>GD \\(w \\leftarrow w - \\eta\\nabla L\\), stable for \\(\\eta < 2/\\text{curvature}\\). Newton \\(w - H^{-1}\\nabla f\\): one step for a convex quadratic.</li>\n<li>Momentum = 1st moment; RMSProp = 2nd moment; Adam = both. Simplex = linear programming.</li>\n</ul>\n<h3>Logs, growth, counting</h3>\n<ul>\n<li>\\(\\log ab = \\log a + \\log b\\); \\(\\log a^k = k\\log a\\); \\(n^{1/\\lg n} = 2\\); \\(\\lg n! = \\Theta(n\\lg n)\\).</li>\n<li>\\((2/3)^n \\prec 1 \\prec \\lg^{*}n \\prec \\lg n \\prec n^{1/3} \\prec \\sqrt n \\prec n^3 \\prec (\\lg n)! \\prec (3/2)^n\\).</li>\n<li>N inputs → \\(2^N\\) yes/no rules, N bits to store one. Binary-tree shapes: Catalan 1, 1, 2, 5, 14, 42, … \\(C_{10} = 16796\\).</li>\n</ul>\n<h3>Information and likelihood</h3>\n<ul>\n<li>\\(H = -\\sum p\\log_2 p\\) ∈ [0, log₂K]; 3:1 split = \\(2 - \\tfrac34\\log_2 3 \\approx 0.811\\).</li>\n<li>IG = H(Y) − Σ P(x)H(Y|x), between 0 and H(Y). Cross-entropy = H + KL; KL ≥ 0, asymmetric.</li>\n<li>MLE: log, differentiate, set 0, check maximum. Gaussian noise → least squares; Bernoulli → cross-entropy.</li>\n</ul>\n",
  "answerGuides": {
    "1400-071": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "P(C=T | B) is 1 or 0, so C copies B: C = F exactly when B = F",
        "P(C=F) = P(B=F) = 0.5 × 0.1 + 0.5 × 0.4 = 0.25",
        "P(A=T, C=F) = 0.5 × 0.1 × 1 = 0.05",
        "P(A=T | C=F) = 0.05 / 0.25 = 0.2 = 20%"
      ],
      "model": "<p><strong>A: 20% is correct.</strong> Because \\(P(C = T \\mid B = T) = 1\\) and \\(P(C = T \\mid B = F) = 0\\), C is an exact copy of B; observing \\(C = F\\) is the same as observing \\(B = F\\).</p>\n<p>By the chain factorisation \\(P(A, B, C) = P(A)P(B \\mid A)P(C \\mid B)\\):</p>\n\\[ P(A{=}T, C{=}F) = \\sum_{b} P(A{=}T)\\,P(b \\mid A{=}T)\\,P(C{=}F \\mid b) = 0.5 \\times 0.1 \\times 1 + 0.5 \\times 0.9 \\times 0 = 0.05 \\]\n\\[ P(C{=}F) = 0.5 \\times 0.1 + 0.5 \\times 0.4 = 0.05 + 0.20 = 0.25 \\]\n\\[ P(A{=}T \\mid C{=}F) = \\frac{0.05}{0.25} = 0.20 \\]\n<p>Intuitively, \\(B = F\\) is four times as likely when \\(A = F\\) (0.4) as when \\(A = T\\) (0.1), so observing it pushes A from 50% down to \\(1/(1+4) = 20\\%\\).</p>\n<p><strong>Why the others are wrong.</strong> B 25% is \\(P(C = F)\\), the denominator, not the conditional probability. D 50% is the prior \\(P(A = T)\\), which ignores the evidence. C 30% matches no correct step (it equals, for example, \\(P(A = F, B = T) = 0.5 \\times 0.6\\)).</p>",
      "mistakes": [
        "Reporting the denominator P(C = F) = 0.25 as the answer",
        "Ignoring the evidence and keeping the prior 0.5",
        "Using P(B = T | A) instead of P(B = F | A)"
      ],
      "lessons": [
        "m01-l03"
      ]
    },
    "1402-079": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "The cloud and its contour ellipses are tilted up-right along y ≈ x: positive covariance",
        "Both axes span about −3 to 3, so the two variances look equal",
        "Only C [[1, 0.5], [0.5, 1]] has equal variances and a positive off-diagonal",
        "Identity is round, a negative off-diagonal tilts down-right, diag(1, 4) is upright and taller"
      ],
      "model": "<p><strong>C: \\(\\begin{bmatrix} 1 & 0.5 \\\\ 0.5 & 1 \\end{bmatrix}\\) is correct.</strong> Read the figure in two steps.</p>\n<ol>\n<li><strong>Tilt.</strong> The points and the red contour ellipses lie along a line rising from bottom-left to top-right (roughly \\(y = x\\)): high x comes with high y. That is a positive covariance, so the off-diagonal entry must be positive.</li>\n<li><strong>Spread along each axis.</strong> Both x and y range over about −3 to 3, and the ellipses are symmetric about the 45° line, so the two variances are about equal: equal diagonal entries.</li>\n</ol>\n<p>Only option C has equal diagonal entries and a positive off-diagonal entry. Its eigenvectors are \\((1, 1)\\) and \\((1, -1)\\), with eigenvalues 1.5 and 0.5, so its contours are ellipses whose long axis points along \\(y = x\\), as in the figure.</p>\n<p><strong>Why the others are wrong.</strong> A, the identity matrix, gives circular contours with no tilt. B has a negative covariance, which would tilt the cloud down-right (along \\(y = -x\\)). D has zero covariance and a larger y-variance (SD 2 versus 1), which gives an upright ellipse, taller than wide, with no tilt.</p>\n<p><strong>Note on strength.</strong> The cloud in the figure looks more tightly packed along the diagonal than a correlation of 0.5 would produce (with \\(\\rho = 0.5\\) the contour axes are in ratio \\(\\sqrt{1.5/0.5} \\approx 1.7\\); the figure's ellipses are several times longer than wide). The question asks which matrix <em>could</em> be the covariance, and C is the only option with the right sign and equal variances, so it remains the answer.</p>",
      "mistakes": [
        "Mixing up the direction of tilt (positive covariance rises to the right)",
        "Reading a variance of 4 as four times the spread instead of twice",
        "Rejecting C because the cloud looks more correlated than 0.5; only the sign and the equal variances are decisive here"
      ],
      "lessons": [
        "m01-l04"
      ]
    },
    "1400-051": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Bayes risk is the expected loss of the optimal rule, a property of the true class distributions",
        "With 0–1 loss it equals the overlap area ∫ min(p(x|0)P(0), p(x|1)P(1)) dx",
        "It is zero exactly when the class distributions do not overlap",
        "Training-set properties (separability, zero training error) do not determine it; cost symmetry does not either"
      ],
      "model": "<p><strong>A is correct: the class distributions do not overlap.</strong> The Bayes risk is the expected loss of the best possible rule. Wherever two classes both have positive (prior-weighted) density at the same x, any decision there is wrong for some patients, so the risk is positive. With 0–1 loss, \\(R^{*} = \\int \\min\\big(p(x \\mid 0)P(0), p(x \\mid 1)P(1)\\big)\\,dx\\), which is zero exactly when the weighted densities never overlap. (This assumes correct decisions cost nothing and both classes have positive prior.)</p>\n<p><strong>Why the others are wrong.</strong> B: a symmetric cost function changes where the threshold sits, not whether errors are unavoidable; overlapping classes still give positive risk. C: linear separability of a <em>training set</em> is a property of one finite sample; a few points from overlapping classes can be separable by chance, and non-overlapping classes (concentric rings) can be non-separable. D: classifying the training data without error is again a statement about a sample; the Bayes risk is an expectation over the whole distribution.</p>",
      "mistakes": [
        "Confusing training error or separability of a sample with the Bayes risk of the distributions",
        "Thinking the shape of the cost function alone can make the risk zero"
      ],
      "lessons": [
        "m01-l05"
      ]
    },
    "1401-051": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Equal priors: assign x to class 0 where x²/9 > x/9 + 1/6",
        "Multiply by 18: 2x² − 2x − 3 > 0",
        "Roots x = (2 ± √28)/4 = (1 ± √7)/2; positive root ≈ 1.823",
        "Check: x = 3 gives 1 > 0.5 (class 0); x = 0 gives 0 < 1/6 (class 1), so class 0 owns [(1 + √7)/2, 3]"
      ],
      "model": "<p><strong>B: \\([\\tfrac{1+\\sqrt 7}{2}, 3]\\) is correct.</strong> Both densities integrate to 1 on [0, 3] (\\(\\int_0^3 x^2/9\\,dx = 1\\); \\(\\int_0^3 (x/9 + 1/6)\\,dx = 0.5 + 0.5 = 1\\)). With equal priors the Bayes rule picks the larger density. Class 0 wins where</p>\n\\[ \\frac{x^2}{9} > \\frac{x}{9} + \\frac{1}{6} \\;\\Longleftrightarrow\\; 2x^2 > 2x + 3 \\;\\Longleftrightarrow\\; 2x^2 - 2x - 3 > 0 \\]\n<p>The roots are \\(x = \\dfrac{2 \\pm \\sqrt{4 + 24}}{4} = \\dfrac{1 \\pm \\sqrt 7}{2}\\), i.e. about −0.82 and 1.823. The parabola opens upward, so it is positive above 1.823 (and below −0.82, outside the domain). On [0, 3], class 0 owns \\([\\tfrac{1+\\sqrt 7}{2}, 3]\\). Spot checks: at \\(x = 3\\), \\(1 > 0.5\\); at \\(x = 1\\), \\(0.111 < 0.278\\); at \\(x = 0\\), \\(0 < 0.167\\).</p>\n<p><strong>Why the others are wrong.</strong> A is the region of class 1, the opposite side of the same root. C and D use \\(\\sqrt{14}\\), which does not come from the correct equation (the discriminant is \\(4 + 24 = 28 = 4 \\times 7\\)); at \\((1 + \\sqrt{14})/2 \\approx 2.37\\) the densities are 0.624 and 0.430, so it is not where they cross.</p>",
      "mistakes": [
        "Reporting the class-1 interval (the wrong side of the root)",
        "An arithmetic slip in the discriminant (the correct value is 28 = 4 × 7, giving √7)",
        "Forgetting to check which side of the root each class owns"
      ],
      "lessons": [
        "m01-l05"
      ]
    },
    "1400-052": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "w is normal to the plane wᵀx = 0, which passes through the origin",
        "The distance is the length of z's component along the unit normal w/‖w‖",
        "Distance = |wᵀz| / ‖w‖; option D is this signed distance",
        "The distance must not change if w is rescaled, which rules out A and B"
      ],
      "model": "<p><strong>D: \\(w^{\\mathsf T}z/\\|w\\|\\) is correct</strong> (strictly the distance is \\(|w^{\\mathsf T}z|/\\|w\\|\\); option D is the signed distance, positive on the side w points to, and is the only defensible option).</p>\n<p>The plane \\(w^{\\mathsf T}x = 0\\) contains the origin and is perpendicular to w. Split z into a part along the unit normal \\(\\hat w = w/\\|w\\|\\) and a part lying in the plane. The in-plane part does not change the distance, so the distance is the length of the normal part: \\(|\\hat w^{\\mathsf T}z| = |w^{\\mathsf T}z|/\\|w\\|\\).</p>\n<p><strong>Numerical check.</strong> \\(w = (3, 4)\\), \\(z = (2, 1)\\). The foot of the perpendicular is \\(z - \\tfrac{w^{\\mathsf T}z}{\\|w\\|^2}w = (2, 1) - 0.4(3, 4) = (0.8, -0.6)\\), which satisfies \\(3(0.8) + 4(-0.6) = 0\\). Its distance from z is \\(\\|(1.2, 1.6)\\| = 2\\). The options give: A \\(w^{\\mathsf T}z = 10\\); B \\(10/25 = 0.4\\); C \\(5\\sqrt5 \\approx 11.18\\); D \\(10/5 = 2\\). Only D matches.</p>\n<p><strong>Why the others are wrong.</strong> A doubles if w is doubled although the plane is unchanged. B is the projection coefficient t in \\(t\\,w\\); its length is \\(t\\|w\\|\\), not t. C is \\(\\|w\\|\\) times the distance of z from the origin, an upper bound on \\(|w^{\\mathsf T}z|\\) by Cauchy–Schwarz.</p>",
      "mistakes": [
        "Forgetting to divide by ‖w‖ (option A)",
        "Using the projection coefficient wᵀz/‖w‖² as a length (option B)",
        "Omitting the absolute value when a numerical distance is asked"
      ],
      "lessons": [
        "m01-l07"
      ]
    },
    "1400-059": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "L(w) = (1/m) Σ (w xᵢ − yᵢ)²",
        "Power rule gives 2, chain rule gives xᵢ: dL/dw = (2/m) Σ (w xᵢ − yᵢ) xᵢ",
        "In vector form (ŷ − y) is 1 × m, so it must multiply xᵀ (m × 1) to give a scalar",
        "Answer: (2/m)(ŷ − y)xᵀ"
      ],
      "model": "<p><strong>C: \\(\\dfrac{\\partial L}{\\partial w} = \\dfrac{2}{m}(\\hat y - y)\\,x^{\\mathsf T}\\) is correct.</strong> Write the loss as a sum: \\(L(w) = \\tfrac{1}{m}\\sum_{i=1}^{m}(w x_i - y_i)^2\\). Differentiating each term by the chain rule gives \\(2(w x_i - y_i) \\cdot x_i\\), so</p>\n\\[ \\frac{\\partial L}{\\partial w} = \\frac{2}{m}\\sum_{i=1}^{m}(\\hat y_i - y_i)\\,x_i = \\frac{2}{m}(\\hat y - y)\\,x^{\\mathsf T} \\]\n<p>because a row vector times a column vector is exactly this sum of products. Shapes: (1 × m)(m × 1) = 1 × 1, a scalar, as it must be for a scalar w.</p>\n<p><strong>Numerical check.</strong> \\(x = (1, 2, 3)\\), \\(y = (2, 1, 4)\\), \\(w = 0.7\\): the formula gives \\(\\tfrac{2}{3}[(-1.3)(1) + (0.4)(2) + (-1.9)(3)] = \\tfrac{2}{3}(-6.2) \\approx -4.133\\); a finite-difference derivative of L gives the same −4.133.</p>\n<p><strong>Why the others are wrong.</strong> A and B lose the factor 2 from differentiating the square. D has the factor 2 but writes \\((\\hat y - y)x\\), a (1 × m)(1 × m) product that is undefined for m &gt; 1.</p>",
      "mistakes": [
        "Dropping the factor 2 from the power rule",
        "Ignoring vector shapes and writing (ŷ − y)x",
        "Differentiating with respect to x instead of w"
      ],
      "lessons": [
        "m01-l08"
      ]
    },
    "1402-091": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "A convex quadratic f(w) = ½wᵀAw − bᵀw + c (A positive definite) has gradient Aw − b and Hessian A",
        "Newton's step w − A⁻¹(Aw − b) = A⁻¹b lands exactly on the minimum in one step",
        "Batch and stochastic gradient descent converge over many steps",
        "Simplex solves linear programmes, not unconstrained quadratics"
      ],
      "model": "<p><strong>B: Newton's method is correct.</strong> Write the cost as \\(f(w) = \\tfrac{1}{2}w^{\\mathsf T}Aw - b^{\\mathsf T}w + c\\) with A positive definite (convex, quadratic). Its gradient is \\(Aw - b\\) and its Hessian is A. One Newton step from any \\(w_0\\):</p>\n\\[ w_1 = w_0 - A^{-1}(Aw_0 - b) = A^{-1}b \\]\n<p>which is exactly where the gradient is zero: the minimum, in a single step. Check with \\(A = \\begin{bmatrix} 3 & 1 \\\\ 1 & 2 \\end{bmatrix}\\), \\(b = (1, -1)\\), start \\((5, -7)\\): one step gives \\((0.6, -0.8) = A^{-1}b\\).</p>\n<p><strong>Why the others are wrong.</strong> A batch gradient descent shrinks the error by a constant factor per step and generally needs many steps (more when the curvature differs a lot between directions). C stochastic gradient descent adds sampling noise and needs even more steps. D the simplex method is for linear programming (linear objective, linear constraints); it does not apply to an unconstrained quadratic. (The Nelder–Mead \"simplex\" search is derivative-free and slow.)</p>\n<p>Note that \"fewest steps\" counts iterations: each Newton step is expensive (forming and solving with the Hessian), which is why it is rarely used for large models.</p>",
      "mistakes": [
        "Choosing batch gradient descent because it is exact rather than stochastic",
        "Confusing the simplex method (linear programming) with optimisation in general",
        "Equating fewest steps with least computation"
      ],
      "lessons": [
        "m01-l09"
      ]
    },
    "1401-052": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Count Ali's opinions over all 10 rows: good 4, bad 6",
        "P(good) = 0.4, P(bad) = 0.6",
        "H = −0.4 lg 0.4 − 0.6 lg 0.6 ≈ 0.971 bits",
        "Entropy must be non-negative: the other options are negative or mix signs"
      ],
      "model": "<p><strong>B: \\(-0.4\\log 0.4 - 0.6\\log 0.6\\) is correct.</strong> In the table, Ali's opinion is \"good\" (good) in rows 2, 4, 7 and 8, and \"bad\" (bad) in the other 6 rows. So \\(P(\\text{good}) = 0.4\\) and \\(P(\\text{bad}) = 0.6\\), and</p>\n\\[ H = -0.4\\log_2 0.4 - 0.6\\log_2 0.6 \\approx 0.529 + 0.442 = 0.971 \\text{ bits} \\]\n<p><strong>Why the others are wrong.</strong> A is the same expression without the minus signs: \\(-0.971\\), and an entropy cannot be negative. C and D mix signs and evaluate to about −0.087 and +0.087; neither is \\(-\\sum p\\log p\\).</p>",
      "mistakes": [
        "Dropping the minus sign (logs of probabilities are negative)",
        "Miscounting the 'good' rows"
      ],
      "lessons": [
        "m01-l11"
      ]
    },
    "1401-053": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Sour: 4 rows (3 good, 1 bad), H = 2 − (3/4) lg 3; sweet: 2 rows (both bad), H = 0; salty: 4 rows (1 good, 3 bad), H = 2 − (3/4) lg 3",
        "H(opinion | taste) = 0.4(2 − 0.75 lg 3) + 0.2(0) + 0.4(2 − 0.75 lg 3) = 1.6 − 0.6 lg 3",
        "IG = H(opinion) − H(opinion | taste) = −0.4 lg 0.4 − 0.6 lg 0.6 + 0.6 lg 3 − 1.6",
        "Numerically IG ≈ 0.971 − 0.649 = 0.322 bits, within [0, H]"
      ],
      "model": "<p><strong>A: \\(-0.4\\log 0.4 - 0.6\\log 0.6 + 0.6\\log 3 - 1.6\\) is correct.</strong> Group the 10 rows by taste:</p>\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th>Taste</th><th class=\"num\">Rows</th><th class=\"num\">Good</th><th class=\"num\">Bad</th><th>Entropy</th></tr></thead>\n<tbody>\n<tr><td>sour (sour)</td><td class=\"num\">4</td><td class=\"num\">3</td><td class=\"num\">1</td><td>\\(2 - \\tfrac{3}{4}\\log 3 \\approx 0.811\\)</td></tr>\n<tr><td>sweet (sweet)</td><td class=\"num\">2</td><td class=\"num\">0</td><td class=\"num\">2</td><td>0</td></tr>\n<tr><td>salty (salty)</td><td class=\"num\">4</td><td class=\"num\">1</td><td class=\"num\">3</td><td>\\(2 - \\tfrac{3}{4}\\log 3 \\approx 0.811\\)</td></tr>\n</tbody>\n</table>\n</div>\n<p>For a 3:1 split, \\(-\\tfrac{3}{4}\\log\\tfrac{3}{4} - \\tfrac{1}{4}\\log\\tfrac{1}{4} = -\\tfrac{3}{4}(\\log 3 - 2) + \\tfrac{1}{4}(2) = 2 - \\tfrac{3}{4}\\log 3\\). Weighting by group size:</p>\n\\[ H(\\text{opinion} \\mid \\text{taste}) = 0.4\\big(2 - \\tfrac{3}{4}\\log 3\\big) + 0.2 \\times 0 + 0.4\\big(2 - \\tfrac{3}{4}\\log 3\\big) = 1.6 - 0.6\\log 3 \\approx 0.649 \\]\n\\[ \\text{IG} = \\big(-0.4\\log 0.4 - 0.6\\log 0.6\\big) - \\big(1.6 - 0.6\\log 3\\big) \\approx 0.971 - 0.649 = 0.322 \\text{ bits} \\]\n<p><strong>Why the others are wrong.</strong> An information gain must lie between 0 and \\(H(\\text{opinion}) \\approx 0.971\\). B evaluates to about 3.52 (it adds 1.6 instead of subtracting it). C is about 1.58, and D about −1.62; both also flip the sign of the entropy term. Only A falls in the allowed range.</p>",
      "mistakes": [
        "Not weighting child entropies by group size",
        "Adding instead of subtracting the conditional entropy",
        "Sign errors in the entropy terms"
      ],
      "lessons": [
        "m01-l11"
      ]
    },
    "1402-074": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "L(θ) = Π θe^(−θxᵢ) = θⁿ e^(−θΣxᵢ)",
        "ℓ(θ) = n ln θ − θ Σxᵢ",
        "ℓ′(θ) = n/θ − Σxᵢ = 0 ⇒ θ̂ = n/Σxᵢ = 1/x̄",
        "ℓ″(θ) = −n/θ² < 0, so it is a maximum"
      ],
      "model": "<p><strong>C: \\(\\hat\\theta = n/\\sum x_i\\) is correct.</strong> For independent observations,</p>\n\\[ L(\\theta) = \\prod_{i=1}^{n}\\theta e^{-\\theta x_i} = \\theta^{n} e^{-\\theta\\sum x_i}, \\qquad \\ell(\\theta) = n\\ln\\theta - \\theta\\sum_{i=1}^{n} x_i \\]\n\\[ \\ell'(\\theta) = \\frac{n}{\\theta} - \\sum x_i = 0 \\;\\Longrightarrow\\; \\hat\\theta = \\frac{n}{\\sum_{i=1}^{n} x_i} = \\frac{1}{\\bar x}, \\qquad \\ell''(\\theta) = -\\frac{n}{\\theta^2} < 0 \\]\n<p><strong>Numerical check.</strong> For data 2, 4, 6, 8, a grid search of \\(\\ell(\\theta)\\) peaks at \\(\\theta = 0.2 = 4/20\\).</p>\n<p><strong>Why the others are wrong.</strong> A \\(\\bar x\\) is the MLE of the <em>mean</em> \\(1/\\theta\\), not of the rate θ. B \\(\\tfrac{1}{n}\\sum x_i^2\\) is the second sample moment and D \\(n/\\sum x_i^2\\) has no derivation from this likelihood. A units check settles it: θ is a rate (1/units of x); A has units of x, B of \\(x^2\\), D of \\(1/x^2\\); only C has units \\(1/x\\).</p>",
      "mistakes": [
        "Giving the MLE of the mean (x̄) instead of the rate",
        "Differentiating the likelihood without taking logs and making algebra errors",
        "Forgetting that the sum Σxᵢ comes from the exponent"
      ],
      "lessons": [
        "m01-l12"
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
        "m01-l02",
        "m00-l04"
      ]
    }
  }
});
