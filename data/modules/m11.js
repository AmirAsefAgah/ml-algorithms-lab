AIM.registerModule({
  "id": "m11",
  "title": "Trustworthy AI: explainability, fairness, robustness, privacy",
  "summary": "A model that is accurate on its test set can still be unsafe at the bedside: it may be a black box no clinician can check, it may work worse for some patient groups, it may break when moved to another hospital, it may be confidently wrong, and it is trained on the most sensitive data people have. This module covers the pillars of trustworthy medical AI: explainability (interpretable models, SHAP, LIME, saliency maps and Grad-CAM), fairness and algorithmic bias, robustness (dataset shift, adversarial examples, uncertainty and conformal prediction) and privacy (federated learning and differential privacy). The past exams ask this mostly in English, as conceptual and reading-comprehension items, so the emphasis is on clear definitions, the purpose of each method and its limits, plus the few small calculations that make the ideas concrete.",
  "objectives": [
    "Distinguish intrinsically interpretable models (linear and logistic regression, decision trees, rule lists) from black boxes (deep neural networks, kernel SVMs, large ensembles) and from post-hoc explanation methods",
    "State what XAI is for in medicine (interpretability, trust, clinical validation, error and bias detection, accountability) and what it is not for (speed, cost, replacing clinicians)",
    "Compute Shapley values for a two-feature example and SHAP contributions for a linear model, and explain how LIME builds a local surrogate",
    "Explain how saliency maps and Grad-CAM produce heat maps, compute a Grad-CAM map from small feature maps, and recognise shortcut learning",
    "Name the sources of algorithmic bias, define demographic parity, equal opportunity, equalized odds and predictive parity, and explain why they conflict when base rates differ",
    "Classify covariate, prior (label) and concept shift, correct a predicted risk for a change in prevalence, and describe adversarial examples (FGSM)",
    "Separate aleatoric from epistemic uncertainty and build a split-conformal prediction set with a coverage guarantee",
    "Explain federated averaging and epsilon-differential privacy, compute a FedAvg update and a Laplace-mechanism noise scale, and say why medical data privacy matters"
  ],
  "lessons": [
    {
      "id": "m11-l01",
      "title": "Trustworthy AI and explainability: glass boxes, black boxes and explanations",
      "minutes": 35,
      "topics": [
        "TRU-01"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Direct exam material: past questions 1402-089, 1403-113, 1403-112, 1403-089 (shared with m04).</p>\n<ul><li><strong>Recognise</strong>: glass-box models (linear and logistic regression, shallow trees, One-R rules, points scores), black boxes (deep neural networks, kernel SVMs, large ensembles) and post-hoc explanation methods (SHAP, LIME, saliency, Grad-CAM).</li><li><strong>Rule</strong>: a glass box is its own explanation; a black box needs a second method to approximate its reasons. The purpose of XAI is interpretability, clinician trust and validation, not speed, cost or replacing clinicians.</li><li><strong>Tiny example</strong>: a logistic coefficient of 0.7 means an odds ratio of \\(e^{0.7} \\approx 2.0\\); you can read that straight from the model.</li><li><strong>Trap</strong>: \"SVM\" is the decoy in \"which model is NOT explainable?\". When a neural network is offered, choose the network. When privacy, bias and automation are all listed as ethical concerns, choose \"all of the above\".</li><li><strong>Lab (3 minutes)</strong>: grow the decision tree below from depth 2 to its maximum and watch the readable rule set turn into a black box.</li></ul>\n</div>\n\n<p>Every exam paper since 1402 has asked at least one question from this module, and they are among the easiest marks on the paper if you know the vocabulary. This first lesson gives the map of trustworthy AI and then the central idea of explainability: some models are transparent by construction, others are black boxes that need a separate explanation method.</p>\n\n<div class=\"callout clinical\">\n<p>A deep-learning model tells you a 58-year-old on the ward has a 74% risk of deterioration in the next 12 hours. Before you call the outreach team you want to know <em>why</em>: rising lactate? falling blood pressure? or something meaningless, such as the fact that sicker patients get more blood tests ordered at night? A risk without a reason is hard to act on, hard to check and hard to defend if it is wrong.</p>\n</div>\n\n<h2>The pillars of trustworthy medical AI</h2>\n<p>Accuracy on a test set is necessary but not sufficient. Guidance documents (for example the WHO's 2021 guidance <em>Ethics and governance of artificial intelligence for health</em>) and the research literature converge on a small set of properties a clinical model should have:</p>\n<table class=\"data\">\n<thead><tr><th>Pillar</th><th>Question it answers</th><th>Typical tools</th><th>Lesson</th></tr></thead>\n<tbody>\n<tr><td>Explainability / interpretability</td><td>Why did the model say this?</td><td>Interpretable models, SHAP, LIME, saliency, Grad-CAM</td><td>l01 to l03</td></tr>\n<tr><td>Fairness</td><td>Does it work equally well for every patient group?</td><td>Subgroup metrics, diverse data, fairness constraints</td><td>l04</td></tr>\n<tr><td>Robustness and reliability</td><td>Will it still work in a new hospital, on new scanners, under attack?</td><td>External validation, shift detection, adversarial testing</td><td>l05</td></tr>\n<tr><td>Uncertainty</td><td>How sure is it, and when should it say \"I don't know\"?</td><td>Calibration, ensembles, conformal prediction</td><td>l06</td></tr>\n<tr><td>Privacy and security</td><td>Is patient data protected during training and use?</td><td>De-identification, federated learning, differential privacy, encryption</td><td>l07, l08</td></tr>\n<tr><td>Accountability and human oversight</td><td>Who is responsible, and can a clinician override it?</td><td>Documentation, audit trails, regulation</td><td>module m12</td></tr>\n</tbody>\n</table>\n<p>The ethical concerns the exams name most often are exactly these: <strong>data privacy and security</strong>, <strong>algorithmic bias</strong>, the <strong>automation of tasks</strong> (and the job displacement and deskilling it can bring), and the <strong>lack of transparency</strong> of black-box models. When an English item lists several of them and offers \"All of the above\", that is almost always the intended answer.</p>\n\n<h2>Interpretable versus explainable</h2>\n<p>The words are often used interchangeably, but the useful distinction is this:</p>\n<ul>\n<li>An <span class=\"term\" data-term=\"Interpretable model\">intrinsically interpretable model</span> (a \"glass box\") is one whose structure <em>is</em> the explanation. A human can read it and simulate it: the coefficients of a linear or logistic regression, the path through a shallow decision tree, a short rule list, a points-based clinical score such as CHA&#8322;DS&#8322;-VASc.</li>\n<li>A <span class=\"term\" data-term=\"Black box\">black-box model</span> has too many interacting parameters for a human to follow: deep neural networks (millions of weights), SVMs with non-linear kernels, large random forests and gradient-boosted ensembles (hundreds of trees, for example XGBoost or LightGBM).</li>\n<li><span class=\"term\" data-term=\"Post-hoc explanation\">Post-hoc explanation</span> methods are applied <em>after</em> training to a black box to approximate why it behaved as it did: feature attributions (SHAP, LIME), saliency maps and Grad-CAM for images, counterfactual explanations (\"the prediction would flip if lactate were below 2\"), surrogate models and global feature importance.</li>\n</ul>\n<p>Two further distinctions appear in exam options. <strong>Global</strong> explanations describe the model as a whole (which features matter most across all patients); <strong>local</strong> explanations describe one prediction (why <em>this</em> patient got 74%). <strong>Model-specific</strong> methods use the model's internals (Grad-CAM needs a CNN's feature maps); <strong>model-agnostic</strong> methods only need to query the model (LIME, Kernel SHAP, permutation importance).</p>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 680 230\" role=\"img\" aria-label=\"Spectrum of models from interpretable to black box\">\n  <defs><marker id=\"m11a1\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <line x1=\"40\" y1=\"60\" x2=\"640\" y2=\"60\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#m11a1)\"/>\n  <text x=\"40\" y=\"40\" font-size=\"14\" fill=\"var(--ok)\" font-weight=\"700\">Glass box: read the model itself</text>\n  <text x=\"640\" y=\"40\" font-size=\"14\" fill=\"var(--bad)\" font-weight=\"700\" text-anchor=\"end\">Black box: needs a post-hoc explanation</text>\n  <text x=\"45\" y=\"92\" font-size=\"13\" fill=\"currentColor\">rule list / One-R</text>\n  <text x=\"45\" y=\"110\" font-size=\"13\" fill=\"currentColor\">points score</text>\n  <text x=\"180\" y=\"92\" font-size=\"13\" fill=\"currentColor\">linear regression</text>\n  <text x=\"180\" y=\"110\" font-size=\"13\" fill=\"currentColor\">logistic regression</text>\n  <text x=\"325\" y=\"92\" font-size=\"13\" fill=\"currentColor\">shallow tree</text>\n  <text x=\"325\" y=\"110\" font-size=\"13\" fill=\"currentColor\">GAM</text>\n  <text x=\"430\" y=\"92\" font-size=\"13\" fill=\"currentColor\">random forest, XGBoost</text>\n  <text x=\"430\" y=\"110\" font-size=\"13\" fill=\"currentColor\">kernel SVM</text>\n  <text x=\"605\" y=\"92\" font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">deep neural</text>\n  <text x=\"605\" y=\"110\" font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">network</text>\n  <rect x=\"40\" y=\"140\" width=\"600\" height=\"70\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\"/>\n  <text x=\"340\" y=\"165\" font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">Post-hoc methods (work on any model):</text>\n  <text x=\"340\" y=\"188\" font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">SHAP, LIME, permutation importance, counterfactuals, saliency maps, Grad-CAM</text>\n</svg>\n<figcaption>Interpretability is a spectrum. Moving right usually buys flexibility (and sometimes accuracy) at the cost of transparency.</figcaption>\n</figure>\n\n<div class=\"callout example\">\n<p><strong>Reading a glass box.</strong> A logistic model for 30-day readmission has log-odds \\(= -3.0 + 0.7 \\times \\text{prior admission} + 0.04 \\times (\\text{age} - 60)\\), with prior admission coded 1 or 0. The odds ratio for a prior admission is \\(e^{0.7} \\approx 2.01\\): a prior admission roughly doubles the odds, whatever the age. For a 70-year-old with a prior admission, log-odds \\(= -3.0 + 0.7 + 0.04 \\times 10 = -1.9\\), so the risk is \\(1/(1+e^{1.9}) \\approx 0.13\\). Every step can be checked on paper, and a clinician sees immediately whether a coefficient has a sensible sign.</p>\n<p>A small decision tree is just as readable: \"if systolic BP &lt; 90 and lactate &gt; 4, high risk\". A One-R classifier (one rule built on the single most predictive feature) is the extreme case: a physician can memorise the rule and apply it without a computer.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"decision-tree\"></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise (3 minutes).</strong> In the lab above:</p>\n<ol><li>Keep <em>Maximum depth</em> at 2 (the default cohort). The tree has 4 leaves: heart rate \\(\\le\\) 91.2, then CRP cut-offs. Read it aloud as if-then rules; training accuracy 79.3%, test accuracy 80.3%.</li><li>Raise the depth to 6. The tree now has 28 leaves and you can no longer state the rule for one patient without the computer.</li><li>Compare the accuracies: training rises to 93.3% but test falls to 71.2%.</li></ol>\n<p>Expected result: the shallow tree is readable and generalises better; the deep tree is unreadable and overfits. Exam takeaway: a model is explainable when a clinician can simulate it by hand, which is why a shallow tree or a One-R rule (question 1403-089) is explainable and a neural network (question 1402-089) is not.</p>\n</div>\n\n<h2>What XAI is for</h2>\n<p><span class=\"term\" data-term=\"XAI\">Explainable AI (XAI)</span> is the set of methods that make a model's decisions <strong>understandable to humans</strong>. In medicine the purposes are:</p>\n<ol>\n<li><strong>Interpretability of individual decisions</strong>: which features or image regions drove this prediction.</li>\n<li><strong>Trust and adoption</strong>: clinicians are rightly reluctant to act on a black box.</li>\n<li><strong>Clinical validation</strong>: checking that the model relies on medically plausible evidence (the lesion, not a ruler or a hospital label).</li>\n<li><strong>Debugging and bias detection</strong>: finding shortcuts, leakage and features that act as proxies for race or socioeconomic status.</li>\n<li><strong>Accountability and regulation</strong>: documenting the basis of a decision, informing patients, supporting audit.</li>\n<li><strong>Human-AI collaboration</strong>: the clinician stays in the loop and can disagree for a reason.</li>\n</ol>\n<p>XAI does <em>not</em> make a model faster, cheaper, more complex or less dependent on humans. It usually adds computation (SHAP for a deep network can be expensive) and it is meant to <em>support</em> human judgement, not to remove it.</p>\n\n<div class=\"callout key\">\n<p>Interpretable model = the model is its own explanation. Post-hoc XAI = a second method approximates the reasons of a black box. The purpose of XAI in medicine is interpretability, trust and validation by clinicians.</p>\n</div>\n\n<div class=\"callout math\">\n<p>Why a linear model is interpretable, in one line: the prediction is a sum of separate pieces, one per feature,</p>\n\\[ f(x) = \\beta_0 + \\beta_1 x_1 + \\beta_2 x_2 + \\dots + \\beta_p x_p , \\]\n<p>so the effect of changing \\(x_j\\) by one unit is \\(\\beta_j\\), regardless of the other features. A neural network computes something like \\(f(x) = \\sigma(W_3\\, \\sigma(W_2\\, \\sigma(W_1 x + b_1) + b_2) + b_3)\\): every input is mixed with every other through non-linear layers, and no single number gives the effect of \\(x_j\\). That is why a separate attribution method is needed.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Past items: \"Which model is NOT explainable?\" (decision tree, linear regression, SVM, neural network: the answer is the <strong>neural network</strong>); \"What is the main advantage of XAI in medical applications?\" (it <strong>improves the interpretability</strong> of AI decisions); \"Which ethical concern is relevant to AI in healthcare?\" (privacy, bias and automation: <strong>all of the above</strong>). A related 1403 item asks which algorithm a physician can use just by remembering its output rule (One-R). Distractors such as \"makes models more complex\", \"reduces the need for human intervention\" or \"increases computational cost\" are never the purpose of XAI.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>An SVM is a trap option. A <em>linear</em> SVM has a readable weight vector, but an SVM with an RBF kernel is effectively a black box. When the options also contain a neural network, the network is the clearest \"not explainable\" answer. Remember also that a post-hoc explanation is an <em>approximation</em> of the model, not the model itself: it can be wrong or unstable.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: the case against explaining black boxes</summary>\n<p>Cynthia Rudin's 2019 paper in <em>Nature Machine Intelligence</em>, \"Stop explaining black box machine learning models for high stakes decisions and use interpretable models instead\", argues that for tabular clinical data a well-built interpretable model is often about as accurate as a black box, and that post-hoc explanations can mislead because they are not faithful to what the model computes. The counter-argument is that for images, waveforms and free text, deep networks are far more accurate and post-hoc methods are the only option. A practical position: prefer an interpretable model when it performs comparably; when you need a black box, explain it, and validate the explanations.</p>\n</details>\n",
      "keyPoints": [
        "Trustworthy AI pillars: explainability, fairness, robustness, uncertainty, privacy and security, accountability with human oversight",
        "Intrinsically interpretable (glass box): linear and logistic regression, shallow decision trees, rule lists such as One-R, points scores",
        "Black boxes: deep neural networks, kernel SVMs, large ensembles (random forest, XGBoost, LightGBM)",
        "Post-hoc XAI explains a trained model after the fact: SHAP, LIME, counterfactuals, saliency maps, Grad-CAM; local = one prediction, global = whole model",
        "Purpose of XAI in medicine: interpretability of decisions, clinician trust, clinical validation, bias and error detection, accountability",
        "XAI does not increase speed, reduce cost or remove the need for clinicians",
        "Healthcare AI ethical concerns: data privacy and security, algorithmic bias, automation and job displacement, transparency"
      ],
      "videos": [
        {
          "id": "OZJ1IgSgP9E",
          "note": "Short introduction to XAI and the interpretable versus post-hoc split."
        },
        {
          "id": "HY2NoQQzRic",
          "note": "Cynthia Rudin's argument for interpretable models in high-stakes settings."
        },
        {
          "id": "wDLzLN1tArA",
          "note": "MIT clinical ML lecture on interpretability; optional."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which of these models is the hardest for a clinician to interpret directly?",
          "options": [
            "A logistic regression with five predictors",
            "A depth-3 decision tree",
            "A 50-layer convolutional neural network",
            "A one-rule (One-R) classifier"
          ],
          "answer": 2,
          "explain": "A deep CNN has millions of interacting weights and non-linear layers; it needs post-hoc methods such as Grad-CAM. The other three can be read and applied by hand."
        },
        {
          "type": "multi",
          "q": "Which are genuine purposes of explainable AI in medicine? (choose all that apply)",
          "options": [
            "Building clinician trust",
            "Checking that the model uses clinically relevant evidence",
            "Making the model run faster",
            "Detecting bias and shortcut learning"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "XAI is about understanding: trust, validation and debugging. It does not speed up a model; computing explanations usually adds cost."
        },
        {
          "type": "tf",
          "q": "SHAP and LIME are examples of intrinsically interpretable models.",
          "answer": false,
          "explain": "They are post-hoc, model-agnostic explanation methods that can be applied to any trained model, including black boxes."
        },
        {
          "type": "numeric",
          "q": "A logistic regression has coefficient 0.7 for \"prior admission\". What odds ratio does this correspond to? (two decimals)",
          "answer": 2.01,
          "tolerance": 0.02,
          "explain": "Odds ratio \\(= e^{0.7} \\approx 2.01\\): a prior admission about doubles the odds of readmission."
        },
        {
          "type": "mcq",
          "q": "Grad-CAM needs access to a CNN's feature maps and gradients, while LIME only needs to query the model. This means:",
          "options": [
            "Both are model-agnostic",
            "Grad-CAM is model-specific, LIME is model-agnostic",
            "Grad-CAM is model-agnostic, LIME is model-specific",
            "Both are intrinsically interpretable models"
          ],
          "answer": 1,
          "explain": "A method that uses internals (layers, gradients) is model-specific; one that treats the model as an input-output box is model-agnostic."
        }
      ],
      "examQuestions": [
        "1402-089",
        "1403-113",
        "1403-112",
        "1403-089"
      ]
    },
    {
      "id": "m11-l02",
      "title": "Feature attributions: SHAP and LIME",
      "minutes": 40,
      "topics": [
        "TRU-02",
        "TRU-03"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Curriculum extension (no past question yet).</p>\n<ul><li><strong>Recognise</strong>: SHAP = Shapley values from cooperative game theory; LIME = a simple model fitted to perturbed neighbours of one patient. Both are post-hoc, local and model-agnostic.</li><li><strong>Formula</strong>: with two features, a feature's Shapley value is the average of its gain when added first and its gain when added second. For a linear model, \\(\\phi_i = \\beta_i (x_i - \\bar{x}_i)\\).</li><li><strong>Tiny example</strong>: \\(v(\\varnothing)=0.2\\), \\(v(A)=0.5\\), \\(v(B)=0.3\\), \\(v(A,B)=0.8\\) gives \\(\\phi_A = \\tfrac12(0.3+0.5) = 0.4\\); the attributions add up to \\(0.8 - 0.2\\).</li><li><strong>Trap</strong>: attributions describe what the model uses, not what causes disease.</li><li><strong>Lab (3 minutes)</strong>: build one patient's SHAP waterfall feature by feature in the lab below. This lesson supports the XAI purpose questions in m11-l01 and m11-l03.</li></ul>\n</div>\n\n<p>When the model is a gradient-boosted ensemble or a neural network on tabular data (labs, vitals, demographics), the two workhorse explanation methods are SHAP and LIME. Both give a <strong>local</strong> explanation: for one patient, how much each feature pushed the prediction up or down. Both are <strong>model-agnostic</strong>: they only need to call the model on inputs.</p>\n\n<div class=\"callout clinical\">\n<p>A sepsis model gives a patient in the emergency department a risk of 83%, against an average of 20% for patients in the cohort. A SHAP plot shows the extra 63 points split roughly into \"lactate 4.0 mmol/L\" (the biggest push), \"heart rate 110\" (a smaller push) and small contributions from the rest. That is a story a clinician can check against the bedside.</p>\n</div>\n\n<h2>Shapley values: sharing the prediction fairly</h2>\n<p>SHAP (SHapley Additive exPlanations; Lundberg and Lee, NeurIPS 2017) borrows an idea from cooperative game theory (Lloyd Shapley, 1953). Think of the features as players who together \"earn\" the difference between this patient's prediction and the average prediction. The <span class=\"term\" data-term=\"Shapley value\">Shapley value</span> of a feature is its <em>average marginal contribution</em>: add the feature to every possible subset (coalition) of the other features, see how much the prediction changes, and average those changes with the right weights.</p>\n\n<div class=\"callout math\">\n<p>With feature set \\(N\\) of size \\(n\\) and \\(v(S)\\) the model's expected prediction when only the features in \\(S\\) are known,</p>\n\\[ \\phi_i = \\sum_{S \\subseteq N \\setminus \\{i\\}} \\frac{|S|!\\,(n - |S| - 1)!}{n!} \\Big[ v(S \\cup \\{i\\}) - v(S) \\Big]. \\]\n<p>The weights are those that average over every possible <em>order</em> in which features could be added. For \\(n = 2\\) both weights are \\(\\tfrac12\\); for \\(n = 3\\) they are \\(\\tfrac13\\) (empty \\(S\\)), \\(\\tfrac16\\) (one other feature) and \\(\\tfrac13\\) (both others).</p>\n<p>Key property (<strong>efficiency</strong>, or local accuracy): the attributions add up exactly to the prediction minus the baseline,</p>\n\\[ f(x) = \\phi_0 + \\sum_{i=1}^{n} \\phi_i, \\qquad \\phi_0 = \\mathbb{E}[f(X)]. \\]\n<p>Shapley values are the unique attribution satisfying efficiency, <strong>symmetry</strong> (two features that contribute identically get equal credit), the <strong>dummy</strong> property (a feature that never changes the output gets zero) and <strong>additivity</strong> (for a sum of models, the attributions add).</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Two features by hand.</strong> A model predicts sepsis risk. With no features known it predicts the cohort average \\(v(\\varnothing) = 0.10\\). Knowing only lactate: \\(v(\\{L\\}) = 0.30\\). Knowing only age: \\(v(\\{A\\}) = 0.15\\). Knowing both: \\(v(\\{L, A\\}) = 0.50\\).</p>\n<p>Lactate's marginal contributions: added first, \\(0.30 - 0.10 = 0.20\\); added after age, \\(0.50 - 0.15 = 0.35\\). Average: \\(\\phi_L = \\tfrac12(0.20 + 0.35) = 0.275\\).</p>\n<p>Age: added first, \\(0.15 - 0.10 = 0.05\\); added after lactate, \\(0.50 - 0.30 = 0.20\\). Average: \\(\\phi_A = \\tfrac12(0.05 + 0.20) = 0.125\\).</p>\n<p>Check efficiency: \\(0.10 + 0.275 + 0.125 = 0.50\\), the model's prediction. Note that the two features interact (each adds more when the other is present), and Shapley splits the interaction fairly between them.</p>\n</div>\n\n<h3>SHAP for a linear model: a shortcut</h3>\n<p>For a linear (or logistic, on the log-odds scale) model with independent features, the SHAP value of feature \\(i\\) is simply</p>\n\\[ \\phi_i = \\beta_i \\,(x_i - \\bar{x}_i), \\]\n<p>the coefficient times how far this patient is from the average. This is what the lab widget below shows.</p>\n<div class=\"callout example\">\n<p>Log-odds of sepsis \\(= -6.0 + 0.8 \\times \\text{lactate} + 0.04 \\times \\text{HR}\\). Cohort means: lactate 1.5 mmol/L, HR 85. Baseline log-odds \\(= -6.0 + 1.2 + 3.4 = -1.4\\), risk \\(1/(1+e^{1.4}) \\approx 0.198\\).</p>\n<p>Patient: lactate 4.0, HR 110. \\(\\phi_{\\text{lactate}} = 0.8 \\times (4.0 - 1.5) = +2.0\\); \\(\\phi_{\\text{HR}} = 0.04 \\times (110 - 85) = +1.0\\). Log-odds \\(= -1.4 + 2.0 + 1.0 = 1.6\\), risk \\(1/(1+e^{-1.6}) \\approx 0.832\\). The waterfall goes from 0.198 to 0.832, with lactate contributing twice as much log-odds as heart rate.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"xai-contrib\"></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise (3 minutes).</strong> In the lab above:</p>\n<ol><li>Click <em>Cohort-average patient</em>. Every bar is 0 and the risk equals the baseline, 11.9% (log-odds \\(-2\\)).</li><li>Set lactate to 4.0. Its bar is \\(0.45 \\times (4.0 - 2) = +0.90\\); log-odds \\(-1.10\\), risk 25.0%.</li><li>Add heart rate 110: \\(0.018 \\times (110 - 85) = +0.45\\); log-odds \\(-0.65\\), risk 34.3%.</li><li>Add systolic BP 90: \\(-0.025 \\times (90 - 120) = +0.75\\) (a low BP pushes risk up because the weight is negative); log-odds \\(+0.10\\), risk 52.5%.</li></ol>\n<p>Expected result: the bars always add up exactly to the patient's log-odds (the efficiency property), and the global-importance panel ranks features by their average absolute contribution across the synthetic cohort. Contributions add on the log-odds scale, not on the risk scale.</p>\n</div>\n\n<h3>Global views from local values</h3>\n<p>Averaging \\(|\\phi_i|\\) over all patients gives a <strong>global feature importance</strong> ranking; the SHAP \"beeswarm\" (summary) plot shows every patient's \\(\\phi_i\\) coloured by the feature value, so you can see direction as well as size. Exact computation needs \\(2^n\\) coalitions, so in practice: <strong>TreeSHAP</strong> (exact and fast for tree ensembles such as XGBoost), <strong>Kernel SHAP</strong> (model-agnostic sampling approximation) and <strong>Deep SHAP</strong> or gradient-based variants for neural networks.</p>\n\n<h2>LIME: a simple model that is right nearby</h2>\n<p><span class=\"term\" data-term=\"LIME\">LIME</span> (Local Interpretable Model-agnostic Explanations; Ribeiro, Singh and Guestrin, 2016) takes a different route. A black box may be wildly non-linear globally, but in a small neighbourhood of one patient it can be approximated by a straight line. LIME:</p>\n<ol>\n<li>perturbs the patient's features to create many synthetic neighbours (for images: switches superpixels on and off; for text: drops words);</li>\n<li>asks the black box for a prediction on each neighbour;</li>\n<li>weights each neighbour by its closeness to the original patient;</li>\n<li>fits a simple, interpretable surrogate (a sparse linear model or a short tree) to these weighted points;</li>\n<li>reads the surrogate's coefficients as the explanation.</li>\n</ol>\n<div class=\"callout math\">\n\\[ \\xi(x) = \\arg\\min_{g \\in G} \\; \\mathcal{L}(f, g, \\pi_x) + \\Omega(g), \\qquad \\pi_x(z) = \\exp\\!\\left(-\\frac{D(x,z)^2}{\\sigma^2}\\right) \\]\n<p>\\(f\\) is the black box, \\(g\\) a simple model from the family \\(G\\), \\(\\mathcal{L}\\) the proximity-weighted squared error between \\(f\\) and \\(g\\) on the perturbed samples \\(z\\), and \\(\\Omega(g)\\) a penalty on complexity (for example, at most \\(K\\) non-zero coefficients).</p>\n</div>\n<div class=\"callout example\">\n<p>With kernel width \\(\\sigma = 1\\), neighbours at distance 0.5, 1 and 2 from the patient get weights \\(e^{-0.25} \\approx 0.78\\), \\(e^{-1} \\approx 0.37\\) and \\(e^{-4} \\approx 0.018\\). The far neighbour barely counts: the surrogate is fitted to what the model does <em>near this patient</em>. Change \\(\\sigma\\) and the explanation can change, which is LIME's main weakness.</p>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"LIME fits a local straight line to a curved decision boundary near one patient\">\n  <rect x=\"20\" y=\"10\" width=\"600\" height=\"220\" rx=\"8\" fill=\"none\" stroke=\"var(--border)\"/>\n  <path d=\"M 60 200 C 180 40, 300 220, 420 80 S 560 60, 600 40\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"70\" y=\"40\" font-size=\"13\" fill=\"currentColor\">black-box decision boundary (curved)</text>\n  <circle cx=\"300\" cy=\"150\" r=\"7\" fill=\"var(--accent)\"/>\n  <text x=\"312\" y=\"172\" font-size=\"13\" fill=\"var(--accent)\">the patient</text>\n  <circle cx=\"300\" cy=\"150\" r=\"60\" fill=\"none\" stroke=\"var(--accent)\" stroke-dasharray=\"4 4\"/>\n  <line x1=\"220\" y1=\"190\" x2=\"380\" y2=\"105\" stroke=\"var(--exam)\" stroke-width=\"3\"/>\n  <text x=\"390\" y=\"110\" font-size=\"13\" fill=\"var(--exam)\">local linear surrogate</text>\n  <text x=\"200\" y=\"85\" font-size=\"12\" fill=\"var(--muted)\">perturbed neighbours, weighted by distance</text>\n</svg>\n<figcaption>LIME is faithful only inside the neighbourhood (dashed circle): the straight line matches the curved boundary there, not globally.</figcaption>\n</figure>\n\n<table class=\"data\">\n<thead><tr><th></th><th>SHAP</th><th>LIME</th></tr></thead>\n<tbody>\n<tr><td>Basis</td><td>Shapley values from cooperative game theory</td><td>Weighted local surrogate model</td></tr>\n<tr><td>Scope</td><td>Local; averages give global importance</td><td>Local only</td></tr>\n<tr><td>Guarantee</td><td>Attributions sum to prediction minus baseline (efficiency)</td><td>None; depends on sampling and kernel width</td></tr>\n<tr><td>Stability</td><td>Consistent for the same model and background data</td><td>Can change between runs</td></tr>\n<tr><td>Cost</td><td>Exponential exactly; fast for trees (TreeSHAP)</td><td>Cheap</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout exam\">\n<p>Expect definition items: \"SHAP is based on ...\" (Shapley values / cooperative game theory), \"LIME explains a prediction by ...\" (fitting a simple interpretable model locally around it), \"which method guarantees the attributions add up to the prediction?\" (SHAP). Both are <strong>post-hoc</strong> and <strong>model-agnostic</strong>. A small numeric item might give \\(v(S)\\) for two features and ask for one Shapley value: average the two orders.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>SHAP and LIME explain the <em>model</em>, not the biology. A large SHAP value for \"number of lab tests ordered\" says the model uses it, not that ordering tests causes sepsis. Attributions are also not causal effects, and with strongly correlated features (creatinine and urea) credit can be split between them in ways that look arbitrary.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: permutation importance and counterfactuals</summary>\n<p><strong>Permutation importance</strong> is a global, model-agnostic method: shuffle one feature's column in the test set and measure how much performance (for example AUC) drops. A big drop means the model relies on that feature. <strong>Counterfactual explanations</strong> answer \"what is the smallest change to this patient's features that would change the prediction?\", for example \"if systolic BP were 105 rather than 85, the model would classify low risk\". They are intuitive for patients but can suggest changes that are not clinically actionable (age, sex).</p>\n</details>\n",
      "keyPoints": [
        "SHAP = Shapley values from cooperative game theory: a feature's average marginal contribution over all coalitions (orders) of features",
        "Efficiency: SHAP values sum to the prediction minus the baseline (average) prediction",
        "Two features: phi_i = half of (gain when added first + gain when added second)",
        "For a linear model with independent features, phi_i = beta_i (x_i minus mean x_i) on the model's output scale",
        "LIME perturbs one instance, weights neighbours by proximity, fits a simple local surrogate and reads its coefficients",
        "SHAP and LIME are post-hoc, model-agnostic and local; mean |SHAP| gives global importance; LIME can be unstable",
        "Attributions describe what the model uses, not causal effects"
      ],
      "videos": [
        {
          "id": "MQ6fFDwjuco",
          "note": "Beginner-friendly SHAP walk-through."
        },
        {
          "id": "d6j6bofhj2M",
          "note": "LIME explained step by step."
        },
        {
          "id": "ngOBhhINWb8",
          "note": "Scott Lundberg (author of SHAP) on Shapley explanations; deeper, optional."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Two features. \\(v(\\varnothing)=0.2\\), \\(v(\\{A\\})=0.5\\), \\(v(\\{B\\})=0.3\\), \\(v(\\{A,B\\})=0.8\\). What is the Shapley value of A?",
          "answer": 0.4,
          "tolerance": 0.001,
          "explain": "A first: \\(0.5 - 0.2 = 0.3\\). A after B: \\(0.8 - 0.3 = 0.5\\). Average \\(= 0.4\\). (B gets \\(\\tfrac12(0.1 + 0.3) = 0.2\\); \\(0.2 + 0.4 + 0.2 = 0.8\\).)"
        },
        {
          "type": "mcq",
          "q": "LIME explains a single prediction by:",
          "options": [
            "Computing gradients of the output with respect to each pixel",
            "Fitting a simple interpretable model to perturbed samples weighted by proximity to the instance",
            "Averaging marginal contributions over all feature coalitions",
            "Retraining the black box without each feature in turn"
          ],
          "answer": 1,
          "explain": "That is LIME's local surrogate. Option A is a saliency map, C is SHAP, D is leave-one-feature-out (drop-column) importance."
        },
        {
          "type": "tf",
          "q": "SHAP values for one patient add up to that patient's prediction minus the average prediction.",
          "answer": true,
          "explain": "This is the efficiency (local accuracy) property of Shapley values."
        },
        {
          "type": "numeric",
          "q": "Logistic model coefficient for lactate is 0.8 (log-odds per mmol/L); cohort mean lactate 1.5. A patient has lactate 3.0. What is the lactate SHAP value on the log-odds scale?",
          "answer": 1.2,
          "tolerance": 0.001,
          "explain": "\\(\\phi = \\beta (x - \\bar x) = 0.8 \\times (3.0 - 1.5) = 1.2\\)."
        },
        {
          "type": "multi",
          "q": "Which statements about SHAP and LIME are true? (choose all that apply)",
          "options": [
            "Both are model-agnostic",
            "Both give local explanations",
            "Both prove that the features cause the outcome",
            "LIME's explanation can change with the kernel width and random sampling"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "Neither method is causal: they describe how the model uses features."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m11-l03",
      "title": "Seeing what the network sees: saliency maps and Grad-CAM",
      "minutes": 35,
      "topics": [
        "TRU-04"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Direct exam material: past questions 1404-103, 1404-104.</p>\n<ul><li><strong>Recognise</strong>: saliency maps and Grad-CAM are post-hoc, local, visual explanations for image models: a heat map over the scan.</li><li><strong>Purpose (exam wording)</strong>: \"visualize the image regions that guide the AI's decision\" so radiologists can validate the model and trust it.</li><li><strong>Formula</strong>: Grad-CAM weight of each feature map = the average of its gradients; map = ReLU of the weighted sum of the maps.</li><li><strong>Trap</strong>: heat maps do not generate, compress or sharpen images, do not speed models up and do not replace radiologists. In the 1404 passage, \"reduces cost\" belongs to transfer learning, not XAI.</li><li><strong>Lab (2 minutes)</strong>: compare a lesion-focused model with a shortcut model in the saliency lab below.</li></ul>\n</div>\n\n<p>For imaging models the natural explanation is a picture: a <span class=\"term\" data-term=\"Saliency map\">heat map</span> laid over the X-ray, CT or slide that highlights the regions that most influenced the decision. The 1404 exam built two reading-comprehension questions on exactly this idea.</p>\n\n<div class=\"callout clinical\">\n<p>A CNN flags a chest radiograph as \"pneumothorax\". Its Grad-CAM map lights up the left apex, where you can see the pleural line: reassuring. On another film the map lights up a chest drain. The model may have learned that \"drain present\" predicts \"pneumothorax\", which is useless for the undrained patient who needs the diagnosis. The heat map is how a radiologist catches this.</p>\n</div>\n\n<h2>What a saliency map is for</h2>\n<p>The 1404 passage puts it in one sentence: XAI techniques such as saliency maps and Grad-CAM \"generate heatmaps that visually highlight the regions of a medical image that most influenced the model's decision\", which lets radiologists <strong>validate</strong> whether the AI is focusing on clinically relevant anatomy, thereby <strong>building trust</strong>, supporting <strong>human-AI collaboration</strong> and checking that the model's reasoning aligns with medical expertise. They do <em>not</em> generate synthetic images, compress files, enhance resolution, speed the model up or replace the radiologist.</p>\n\n<h2>Gradient saliency: how sensitive is the output to each pixel?</h2>\n<p>The simplest saliency map (Simonyan, Vedaldi and Zisserman, 2014) takes the gradient of the class score \\(y^c\\) with respect to every input pixel. A large gradient means a small change in that pixel would change the score a lot.</p>\n<div class=\"callout math\">\n\\[ S(i,j) = \\left| \\frac{\\partial y^c}{\\partial x_{ij}} \\right| \\quad \\text{(maximum over colour channels for RGB images)} \\]\n<p>Refinements: <strong>SmoothGrad</strong> averages the map over noisy copies of the image to reduce speckle; <strong>Integrated Gradients</strong> (Sundararajan and colleagues, 2017) accumulates gradients along a path from a black baseline image to the real one, so the attributions sum to the score difference; <strong>occlusion sensitivity</strong> slides a grey patch over the image and records how much the score drops; <strong>layer-wise relevance propagation (LRP)</strong> redistributes the output score backwards through the layers.</p>\n</div>\n\n<h2>Grad-CAM: class activation maps from the last convolutional layer</h2>\n<p>Pixel gradients are noisy. <span class=\"term\" data-term=\"Grad-CAM\">Grad-CAM</span> (gradient-weighted class activation mapping; Selvaraju and colleagues, 2017) works at the last convolutional layer, where each of the \\(K\\) feature maps \\(A^k\\) is a coarse spatial detector for some pattern (an opacity, an edge of the heart, a tube).</p>\n<ol>\n<li>Forward pass; take the score \\(y^c\\) of the class of interest (before softmax).</li>\n<li>Backpropagate to get \\(\\partial y^c / \\partial A^k_{ij}\\) for every feature map.</li>\n<li>Global-average-pool those gradients to get one importance weight per map.</li>\n<li>Take the weighted sum of the feature maps and keep only the positive part (ReLU).</li>\n<li>Upsample the small map (for example 7×7 or 14×14) to the image size and overlay it.</li>\n</ol>\n<div class=\"callout math\">\n\\[ \\alpha_k^c = \\frac{1}{Z} \\sum_{i}\\sum_{j} \\frac{\\partial y^c}{\\partial A^k_{ij}}, \\qquad L^c_{\\text{Grad-CAM}} = \\mathrm{ReLU}\\!\\left( \\sum_k \\alpha_k^c \\, A^k \\right) \\]\n<p>\\(Z\\) is the number of positions in a feature map. The ReLU keeps regions that push the score <em>up</em> for class \\(c\\).</p>\n</div>\n\n<div class=\"callout example\">\n<p>Two 2×2 feature maps from the last convolutional layer:</p>\n<table class=\"data\">\n<thead><tr><th></th><th>Activations \\(A^k\\)</th><th>Gradients \\(\\partial y^c / \\partial A^k\\)</th><th class=\"num\">\\(\\alpha_k\\) (mean gradient)</th></tr></thead>\n<tbody>\n<tr><td>Map 1</td><td>[[1, 2], [0, 1]]</td><td>[[0.2, 0.4], [0.2, 0.0]]</td><td class=\"num\">(0.2+0.4+0.2+0.0)/4 = 0.2</td></tr>\n<tr><td>Map 2</td><td>[[3, 0], [1, 0]]</td><td>[[−0.1, −0.1], [−0.1, −0.1]]</td><td class=\"num\">−0.1</td></tr>\n</tbody>\n</table>\n<p>Weighted sum \\(0.2 A^1 - 0.1 A^2\\): top-left \\(0.2 - 0.3 = -0.1\\); top-right \\(0.4 - 0 = 0.4\\); bottom-left \\(0 - 0.1 = -0.1\\); bottom-right \\(0.2 - 0 = 0.2\\). After ReLU: [[0, 0.4], [0, 0.2]]. The top-right region is the most important for this class; map 2 (which argues against the class) suppresses the left side.</p>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 200\" role=\"img\" aria-label=\"Grad-CAM pipeline\">\n  <defs><marker id=\"m11a3\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <rect x=\"10\" y=\"60\" width=\"90\" height=\"80\" rx=\"6\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"55\" y=\"105\" font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">X-ray</text>\n  <line x1=\"100\" y1=\"100\" x2=\"140\" y2=\"100\" stroke=\"currentColor\" marker-end=\"url(#m11a3)\"/>\n  <rect x=\"140\" y=\"60\" width=\"100\" height=\"80\" rx=\"6\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"190\" y=\"98\" font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">CNN layers</text>\n  <text x=\"190\" y=\"116\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--muted)\">feature maps A^k</text>\n  <line x1=\"240\" y1=\"100\" x2=\"280\" y2=\"100\" stroke=\"currentColor\" marker-end=\"url(#m11a3)\"/>\n  <rect x=\"280\" y=\"60\" width=\"90\" height=\"80\" rx=\"6\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"325\" y=\"98\" font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">score y^c</text>\n  <text x=\"325\" y=\"116\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--muted)\">\"pneumonia\"</text>\n  <path d=\"M 325 140 C 325 185, 190 185, 190 142\" fill=\"none\" stroke=\"var(--exam)\" stroke-dasharray=\"5 4\" marker-end=\"url(#m11a3)\"/>\n  <text x=\"258\" y=\"192\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--exam)\">gradients, averaged to weights</text>\n  <line x1=\"370\" y1=\"100\" x2=\"420\" y2=\"100\" stroke=\"currentColor\" marker-end=\"url(#m11a3)\"/>\n  <rect x=\"420\" y=\"50\" width=\"200\" height=\"100\" rx=\"6\" fill=\"none\" stroke=\"var(--accent)\"/>\n  <circle cx=\"545\" cy=\"90\" r=\"22\" fill=\"var(--bad)\" opacity=\"0.35\"/>\n  <text x=\"520\" y=\"138\" font-size=\"12\" text-anchor=\"middle\" fill=\"currentColor\">ReLU(weighted sum), upsampled</text>\n  <text x=\"470\" y=\"75\" font-size=\"12\" fill=\"currentColor\">overlay</text>\n</svg>\n<figcaption>Grad-CAM weights each last-layer feature map by how much the class score depends on it, sums, keeps the positive part and overlays the result.</figcaption>\n</figure>\n\n<div class=\"widget\" data-widget=\"saliency\"></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise (2 minutes).</strong> In the lab above:</p>\n<ol><li>With <em>Lesion model</em> selected, note that the heat map sits on the round opacity on the right side of the image.</li><li>Switch to <em>Shortcut model</em>. The heat map moves to the ruler and the \"H-A\" hospital label at the top left.</li><li>Untick <em>Include ruler / hospital marker</em>. The shortcut model's heat almost disappears: its apparent evidence was the marker.</li><li>Drag <em>Overlay opacity</em> to 0 and back to see what the overlay hides.</li></ol>\n<p>Expected result and meaning: both models could score well at their training hospital, but only the heat map reveals that one of them is reading the label, not the lung. This is the clinical use of saliency asked in 1404-103 and 1404-104: validating where the model looks, which builds (or withdraws) trust.</p>\n</div>\n\n<h2>Shortcut learning and the limits of heat maps</h2>\n<p>Heat maps have exposed some famous failures. A 2018 study by Zech and colleagues in <em>PLOS Medicine</em> found that chest-radiograph pneumonia models could identify which hospital an image came from, and that performance dropped at external sites, a sign the models were exploiting site-specific cues rather than lung findings. Models for COVID-19 chest radiographs were later shown (DeGrave and colleagues, <em>Nature Machine Intelligence</em>, 2021) to rely on text markers and image borders. Dermatology models have been distracted by surgical skin markings and rulers. This is <span class=\"term\" data-term=\"Shortcut learning\">shortcut learning</span>: the model finds an easy feature correlated with the label in the training data.</p>\n<p>Heat maps also have limits of their own:</p>\n<ul>\n<li>They show <em>where</em>, not <em>what</em>: a bright region over the heart does not say whether the model used size, shape or a pacemaker lead.</li>\n<li>Grad-CAM is coarse (one value per cell of a 7×7 or 14×14 grid), so it cannot localise tiny lesions precisely.</li>\n<li>Some gradient methods produce similar maps even when the model's weights are randomised (Adebayo and colleagues, \"Sanity checks for saliency maps\", NeurIPS 2018), so a plausible-looking map is not proof that the model is right.</li>\n<li>A heat map is not a segmentation; do not report Dice on it as if it were.</li>\n</ul>\n\n<div class=\"callout key\">\n<p>Saliency maps and Grad-CAM are post-hoc, local, visual explanations for image models. Their clinical purpose is to show which image regions drove the decision so clinicians can validate the reasoning and trust (or distrust) the output.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>1404 reading passage, two items: the main purpose of saliency maps in a clinical setting is to <strong>visualize the image regions that guide the AI's decision</strong>; XAI is crucial for <strong>building trust and enabling validation by clinicians</strong>. Distractors were \"generate synthetic images\", \"compress image files\", \"enhance resolution\", \"increase computational speed\", \"replace radiologists\" and \"reduce development cost\". In reading questions, look for the sentence in the passage that states the purpose and match its wording.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Grad-CAM uses gradients, but it is not training: no weights change. And \"the heat map is on the lesion\" does not prove the model is correct or fair; it is one piece of evidence that must be backed by external validation (lesson m11-l05).</p>\n</div>\n",
      "keyPoints": [
        "Saliency maps and Grad-CAM produce heat maps of the image regions that most influenced a prediction",
        "Clinical purpose: let clinicians validate that the model attends to relevant anatomy, building trust and human-AI collaboration",
        "Vanilla saliency = absolute gradient of the class score with respect to each input pixel",
        "Grad-CAM: weights alpha_k = mean gradient over each last-layer feature map; map = ReLU(sum_k alpha_k A^k), upsampled",
        "Heat maps expose shortcut learning (hospital tags, rulers, drains, text markers)",
        "Limits: show where not what, coarse resolution, may pass for plausible even when wrong; not a segmentation"
      ],
      "videos": [
        {
          "id": "PDRewtcqmaI",
          "note": "Relevance heat maps (LRP) on brain MRI: the same idea as saliency and Grad-CAM, with medical data."
        },
        {
          "id": "6wcs6szJWMY",
          "note": "Stanford CS231n lecture on visualising CNNs, saliency maps and class activation maps; watch selectively."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "In Grad-CAM, the weight \\(\\alpha_k^c\\) of feature map \\(k\\) is:",
          "options": [
            "The maximum activation in the map",
            "The average over positions of the gradient of the class score with respect to that map",
            "The softmax probability of class c",
            "The number of filters in the last layer"
          ],
          "answer": 1,
          "explain": "\\(\\alpha_k^c = \\frac{1}{Z}\\sum_{ij} \\partial y^c / \\partial A^k_{ij}\\): global-average-pooled gradients."
        },
        {
          "type": "numeric",
          "q": "A feature map's gradients over its four positions are 0.3, 0.1, −0.2 and 0.6. What is its Grad-CAM weight?",
          "answer": 0.2,
          "tolerance": 0.001,
          "explain": "\\((0.3 + 0.1 - 0.2 + 0.6)/4 = 0.8/4 = 0.2\\)."
        },
        {
          "type": "tf",
          "q": "A Grad-CAM map centred on the lesion proves the model's diagnosis is correct.",
          "answer": false,
          "explain": "It shows where the model looked, not whether its conclusion is right. Correctness needs validation against ground truth."
        },
        {
          "type": "mcq",
          "q": "A skin-lesion classifier's heat maps consistently highlight purple pen markings around lesions. This is an example of:",
          "options": [
            "Differential privacy",
            "Shortcut learning",
            "Federated averaging",
            "Label smoothing"
          ],
          "answer": 1,
          "explain": "Clinicians mark suspicious lesions, so the marking correlates with malignancy in the training data; the model learned the shortcut."
        },
        {
          "type": "multi",
          "q": "Which are purposes of saliency maps in clinical imaging AI? (choose all that apply)",
          "options": [
            "Showing which regions drove the decision",
            "Letting radiologists check the model uses relevant anatomy",
            "Increasing image resolution",
            "Building clinician trust"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "Heat maps explain; they do not change the image itself."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m11-l04",
      "title": "Algorithmic bias and fairness in healthcare AI",
      "minutes": 40,
      "topics": [
        "TRU-05"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Direct exam material: past questions 1404-119, 1403-112 (bias is one of its three concerns).</p>\n<ul><li><strong>Recognise</strong>: algorithmic bias = a model that works worse, or decides less favourably, for some patient groups; it comes from unrepresentative data, biased labels or proxies, and use in an untested population.</li><li><strong>Remedy the exams expect</strong>: train and validate on diverse, representative data and report performance per subgroup.</li><li><strong>Formula</strong>: PPV = TP / (TP + FP). With the same sensitivity and false-positive rate, a group with lower prevalence gets a lower PPV.</li><li><strong>Trap</strong>: match each concern to its remedy in reading questions: bias needs varied data, privacy needs security measures, automation raises job displacement. Leaving race out of the inputs does not remove bias.</li><li><strong>Lab (4 minutes)</strong>: try to make two hospitals \"fair\" in the lab below and see that you cannot satisfy every criterion at once.</li></ul>\n</div>\n\n<p>A model learns whatever patterns are in its training data, including the inequities of the health system that produced it. <span class=\"term\" data-term=\"Algorithmic bias\">Algorithmic bias</span> means a model performs systematically worse, or makes systematically less favourable decisions, for some group of patients (by sex, ethnicity, age, income, language, site). In medicine this is not abstract: it decides who gets referred, screened or treated.</p>\n\n<div class=\"callout clinical\">\n<p>Pulse oximeters are a pre-AI example of the same problem. In a 2020 <em>New England Journal of Medicine</em> letter, Sjoding and colleagues found that occult hypoxaemia (arterial saturation below 88% while the oximeter read 92 to 96%) was about three times as frequent in Black patients as in White patients. A device calibrated mostly on lighter skin carried that bias into every decision built on it, including any AI model trained on oximeter readings.</p>\n</div>\n\n<h2>Where bias comes from</h2>\n<table class=\"data\">\n<thead><tr><th>Source</th><th>What happens</th><th>Medical example</th></tr></thead>\n<tbody>\n<tr><td>Representation (sampling) bias</td><td>Some groups are under-represented in training data</td><td>Dermatology image sets dominated by light skin types; models perform worse on dark skin</td></tr>\n<tr><td>Historical bias</td><td>The data faithfully record an unequal past</td><td>Groups with less access to care have fewer recorded diagnoses</td></tr>\n<tr><td>Measurement and label (proxy) bias</td><td>The label or a feature measures the target differently across groups, or is a poor proxy</td><td>Using healthcare cost as a proxy for health need (below); oximetry error by skin pigmentation</td></tr>\n<tr><td>Aggregation bias</td><td>One model for groups with genuinely different relationships</td><td>A single HbA1c threshold or risk equation applied to populations where it behaves differently</td></tr>\n<tr><td>Deployment (evaluation) bias</td><td>Used in a population or way it was not designed or tested for</td><td>A model from a tertiary centre used in rural primary care</td></tr>\n</tbody>\n</table>\n<p>The best-known case: Obermeyer and colleagues (<em>Science</em>, 2019) studied a widely used commercial algorithm that selected patients for a care-management programme. It predicted future <strong>healthcare costs</strong> as a stand-in for health <strong>need</strong>. Because less money had historically been spent on Black patients with the same level of illness, Black patients assigned the same risk score were considerably sicker than White patients; the algorithm under-referred them. Race was not an input. The bias came through the choice of <strong>label</strong>.</p>\n\n<div class=\"callout key\">\n<p>Removing the sensitive attribute (\"fairness through unawareness\") does not remove bias: other variables (postcode, insurance, cost, language) act as proxies, and the label itself can be biased. The main preventive step the exams expect is <strong>training and validating on diverse, representative datasets</strong>, and reporting performance by subgroup.</p>\n</div>\n\n<h2>Measuring fairness: four common criteria</h2>\n<p>Let \\(A\\) be the group, \\(Y\\) the true outcome and \\(\\hat{Y}\\) the model's decision.</p>\n<div class=\"callout math\">\n<ul>\n<li><strong>Demographic (statistical) parity</strong>: equal selection rates, \\(P(\\hat{Y}=1 \\mid A=a) = P(\\hat{Y}=1 \\mid A=b)\\).</li>\n<li><strong>Equal opportunity</strong>: equal true positive rates (sensitivity), \\(P(\\hat{Y}=1 \\mid Y=1, A=a) = P(\\hat{Y}=1 \\mid Y=1, A=b)\\).</li>\n<li><strong>Equalized odds</strong>: equal TPR <em>and</em> equal FPR across groups.</li>\n<li><strong>Predictive parity</strong> (and, for scores, calibration within groups): equal PPV, \\(P(Y=1 \\mid \\hat{Y}=1, A=a) = P(Y=1 \\mid \\hat{Y}=1, A=b)\\).</li>\n</ul>\n<p><strong>Impossibility result</strong> (Kleinberg, Mullainathan and Raghavan, 2016; Chouldechova, 2017): if the base rates (prevalence) differ between groups and the classifier is not perfect, you cannot have predictive parity (or calibration) together with equal FPR and equal FNR. You must choose which fairness matters for the clinical use.</p>\n</div>\n\n<div class=\"callout example\">\n<p>A screening model has sensitivity (TPR) 0.80 and false positive rate 0.10 in <em>both</em> groups, so equalized odds holds. Group A: 1,000 patients, prevalence 30%. Group B: 1,000 patients, prevalence 10%.</p>\n<table class=\"data\">\n<thead><tr><th></th><th class=\"num\">Diseased</th><th class=\"num\">TP = 0.8 × diseased</th><th class=\"num\">FP = 0.1 × healthy</th><th class=\"num\">PPV</th><th class=\"num\">Selection rate</th></tr></thead>\n<tbody>\n<tr><td>Group A</td><td class=\"num\">300</td><td class=\"num\">240</td><td class=\"num\">0.1 × 700 = 70</td><td class=\"num\">240/310 ≈ 0.77</td><td class=\"num\">310/1000 = 0.31</td></tr>\n<tr><td>Group B</td><td class=\"num\">100</td><td class=\"num\">80</td><td class=\"num\">0.1 × 900 = 90</td><td class=\"num\">80/170 ≈ 0.47</td><td class=\"num\">170/1000 = 0.17</td></tr>\n</tbody>\n</table>\n<p>Equal error rates, yet a positive result means a 77% chance of disease in group A and 47% in group B, and group A is flagged almost twice as often. Equalized odds holds; predictive parity and demographic parity fail. This is the impossibility result in numbers, and it is the same base-rate effect on PPV that you met in lesson m00-l04.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"fairness\"></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise (4 minutes).</strong> In the lab above:</p>\n<ol><li>Keep the defaults (one threshold of 0.30 for both groups, prevalence 15% in A and 45% in B). Read the table: TPR 75.8% vs 78.8%, FPR 9.7% vs 21.2%, PPV 58.0% vs 75.3%, selection rate 19.6% vs 47.1%. None of the four criteria holds.</li><li>Untick <em>Use one threshold for both groups</em> and move group B's threshold to 0.40. TPRs now match (75.8% each): equal opportunity holds.</li><li>Look at what is left: FPR 9.7% vs 18.4% (equalized odds still fails), PPV 58.0% vs 77.1% (predictive parity got worse), selection rate 19.6% vs 44.2%.</li></ol>\n<p>Expected result and meaning: fixing one fairness criterion can worsen another, because the groups have different prevalence. Fairness is a choice of which error matters clinically, made with representative data and per-group reporting, not a single number.</p>\n</div>\n\n<h2>Mitigation</h2>\n<ul>\n<li><strong>Data (pre-processing)</strong>: collect diverse, representative data; re-sample or re-weight under-represented groups; audit labels for proxy bias (predict need, not cost).</li>\n<li><strong>Training (in-processing)</strong>: add fairness constraints or penalties to the loss; adversarial debiasing.</li>\n<li><strong>Decisions (post-processing)</strong>: choose thresholds per group to equalise the chosen criterion.</li>\n<li><strong>Governance</strong>: report subgroup performance (reporting guidelines such as TRIPOD+AI, 2024, ask for it), involve affected communities, monitor after deployment.</li>\n</ul>\n<p>Medicine has also been revisiting race-based adjustments in conventional equations: in 2021 a joint National Kidney Foundation and American Society of Nephrology task force recommended an eGFR equation without a race coefficient.</p>\n\n<div class=\"callout exam\">\n<p>1404 reading passage: \"Ensuring that AI systems are trained on diverse datasets is crucial to avoid biases that could disproportionately affect minority groups.\" The question asks what the concern about minority groups requires: <strong>using varied datasets to help prevent biased algorithms</strong>. The distractors map to the other concerns in the same passage (cybersecurity for privacy, job displacement), so match concern to remedy: bias → diverse data; privacy → security measures; automation → job displacement.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>\"The model is fair because its overall accuracy is 92%\" is a non sequitur: overall accuracy is dominated by the majority group. Always ask for metrics per subgroup. And \"we did not use race as a feature\" does not make a model fair.</p>\n</div>\n",
      "keyPoints": [
        "Algorithmic bias: systematically worse performance or less favourable decisions for some patient groups",
        "Sources: representation (sampling), historical, measurement and label/proxy, aggregation and deployment bias",
        "Obermeyer et al., Science 2019: using cost as a proxy for need under-referred Black patients although race was not an input",
        "Main remedy the exams expect: train and validate on diverse, representative datasets and report subgroup performance",
        "Demographic parity = equal selection rates; equal opportunity = equal TPR; equalized odds = equal TPR and FPR; predictive parity = equal PPV",
        "With different base rates, equal error rates and equal PPV cannot all hold (impossibility result)",
        "Dropping the sensitive attribute does not remove bias because of proxy variables"
      ],
      "videos": [
        {
          "id": "wmyVODy_WD8",
          "note": "MIT 6.S191 lecture on algorithmic bias and fairness."
        },
        {
          "id": "zYgkr0KfWM0",
          "note": "MIT clinical ML lecture on fairness with healthcare examples."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Equalized odds requires equal ... across groups.",
          "options": [
            "Selection rates",
            "PPV",
            "True positive rate and false positive rate",
            "Accuracy"
          ],
          "answer": 2,
          "explain": "Equalized odds = equal TPR and equal FPR. Equal TPR alone is equal opportunity; equal selection rate is demographic parity; equal PPV is predictive parity."
        },
        {
          "type": "numeric",
          "q": "A model has TPR 0.9 and FPR 0.2 in a group of 1,000 patients with prevalence 20%. What is its PPV in that group? (two decimals)",
          "answer": 0.53,
          "tolerance": 0.01,
          "explain": "TP \\(= 0.9 \\times 200 = 180\\); FP \\(= 0.2 \\times 800 = 160\\); PPV \\(= 180/340 \\approx 0.53\\)."
        },
        {
          "type": "tf",
          "q": "If race is not an input feature, the model cannot be racially biased.",
          "answer": false,
          "explain": "Proxies (postcode, insurance, cost) and biased labels can carry the bias, as in the cost-as-need algorithm."
        },
        {
          "type": "mcq",
          "q": "Which step most directly addresses the risk that a model disproportionately harms minority groups?",
          "options": [
            "Encrypting patient messages",
            "Training and validating on diverse, representative datasets",
            "Adding more layers to the network",
            "Automating scheduling"
          ],
          "answer": 1,
          "explain": "Representation of the affected groups in development and validation data is the first-line remedy for bias."
        },
        {
          "type": "multi",
          "q": "Which are recognised sources of algorithmic bias? (choose all that apply)",
          "options": [
            "Under-representation of a group in training data",
            "A label that is a poor proxy for the true target",
            "Using a GPU instead of a CPU",
            "Deploying a model in a population it was not validated on"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "Representation, label/proxy and deployment bias. Hardware does not cause bias."
        }
      ],
      "examQuestions": [
        "1404-119"
      ]
    },
    {
      "id": "m11-l05",
      "title": "Robustness: dataset shift and adversarial examples",
      "minutes": 35,
      "topics": [
        "TRU-06"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Curriculum extension (no past question yet).</p>\n<ul><li><strong>Recognise</strong> the three shifts: covariate shift (inputs change, for example a new scanner), prior or label shift (prevalence changes), concept shift (the relationship itself changes, for example a new disease definition). An adversarial example is a tiny, targeted change that flips the prediction.</li><li><strong>Rule</strong>: prevalence shift leaves AUC unchanged but breaks calibration; fix it by multiplying the odds by the ratio of new to old prior odds.</li><li><strong>Tiny example</strong>: trained at 10%, used at 30%: an output of 0.20 becomes about 0.49.</li><li><strong>Trap</strong>: adversarial perturbations are not random noise; they follow the gradient. High internal accuracy says nothing about robustness.</li><li><strong>Lab (3 minutes)</strong>: separate the three shifts in the dataset-shift lab below.</li></ul>\n</div>\n\n<p>Machine learning rests on one assumption: the patients the model meets in use come from the same distribution as the patients it was trained on. In medicine this assumption breaks all the time. New scanners, new hospitals, new referral patterns, new coding rules, a pandemic: each changes the data. A model that is not robust to these changes fails silently.</p>\n\n<div class=\"callout clinical\">\n<p>A widely deployed proprietary sepsis prediction model was externally validated at one US health system (Wong and colleagues, <em>JAMA Internal Medicine</em>, 2021) and reached an AUC of only about 0.63, well below the performance reported by its developer. Nothing in the software had changed; the population, practice and documentation around it had.</p>\n</div>\n\n<h2>Three kinds of dataset shift</h2>\n<p>Write the joint distribution as \\(P(x, y) = P(y \\mid x)\\,P(x) = P(x \\mid y)\\,P(y)\\). Shift is named by which part changes between training (source) and deployment (target).</p>\n<table class=\"data\">\n<thead><tr><th>Type</th><th>What changes</th><th>What stays</th><th>Medical example</th></tr></thead>\n<tbody>\n<tr><td><span class=\"term\" data-term=\"Covariate shift\">Covariate shift</span></td><td>\\(P(x)\\), the input distribution</td><td>\\(P(y \\mid x)\\)</td><td>New CT scanner or reconstruction kernel; older patients at a new site</td></tr>\n<tr><td>Prior (label, prevalence) shift</td><td>\\(P(y)\\), the prevalence</td><td>\\(P(x \\mid y)\\)</td><td>A model from a specialist clinic (prevalence 30%) used for screening (prevalence 2%)</td></tr>\n<tr><td>Concept shift</td><td>\\(P(y \\mid x)\\), the relationship itself</td><td></td><td>A new diagnostic definition (Sepsis-3), a new treatment that changes outcomes, a new virus variant</td></tr>\n</tbody>\n</table>\n<p>Other names you will meet: <strong>domain shift</strong> (any change of site or device; \"domain adaptation\" is the family of methods to handle it), <strong>temporal drift</strong> (gradual change over time, caught by monitoring), and <strong>out-of-distribution (OOD)</strong> inputs (a paediatric film given to an adult model, a lateral view given to a frontal-view model).</p>\n\n<div class=\"callout math\">\n<p>Under pure prior shift the likelihood ratio \\(P(x \\mid y=1)/P(x \\mid y=0)\\) is unchanged, so a predicted probability can be corrected with odds (the same Bayes logic as a diagnostic test):</p>\n\\[ \\text{odds}_{\\text{new}} = \\text{odds}_{\\text{model}} \\times \\frac{\\pi_{\\text{new}}/(1-\\pi_{\\text{new}})}{\\pi_{\\text{train}}/(1-\\pi_{\\text{train}})} \\]\n<p>where \\(\\pi\\) is the prevalence. Discrimination (AUC) is unaffected by prior shift; calibration is not.</p>\n</div>\n\n<div class=\"callout example\">\n<p>A model trained where prevalence was 10% gives a patient a risk of 0.20. It is now used in a referral clinic with prevalence 30%.</p>\n<p>Model odds \\(= 0.20/0.80 = 0.25\\). Prior odds ratio \\(= (0.30/0.70)/(0.10/0.90) = 0.4286/0.1111 \\approx 3.857\\). New odds \\(= 0.25 \\times 3.857 \\approx 0.964\\). New risk \\(= 0.964/1.964 \\approx 0.49\\). The same output means a 49% risk in the new setting: uncorrected, the model would systematically under-estimate risk there.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"dataset-shift\"></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise (3 minutes).</strong> In the lab above:</p>\n<ol><li>Start from <em>Restore training population</em>: AUC 0.921, mean predicted risk 20%, observed prevalence 20%.</li><li>Prior shift: set prevalence to 5%. AUC stays 0.921, but the model now predicts 12.6% on average while only 5% have the disease; the calibration curve falls below the diagonal (over-prediction). Try 50%: it predicts 34.7% against 50% observed (under-prediction).</li><li>Restore, then covariate shift: set the tilt to +1. Case mix changes (observed prevalence 33.5%) but predicted and observed still match: \\(P(y \\mid x)\\) is unchanged, so calibration holds.</li><li>Restore, then concept shift: set it to 1. AUC falls to 0.50: the biomarker no longer carries any outcome signal.</li></ol>\n<p>Expected result and meaning: only concept shift destroys discrimination here; prior shift silently breaks calibration. That is why a model must be externally validated and recalibrated before use at a new site.</p>\n</div>\n\n<h3>What to do about shift</h3>\n<ul>\n<li><strong>External validation</strong> at other sites and times before deployment (module m06); report where the model was developed.</li>\n<li><strong>Recalibration</strong> to the local prevalence (intercept update) and, if needed, local fine-tuning.</li>\n<li><strong>Diverse multi-site training data</strong>, data augmentation, harmonisation of images across scanners, domain adaptation.</li>\n<li><strong>Monitoring after deployment</strong> for drift in inputs, outputs and performance, with a plan to update or withdraw.</li>\n<li><strong>OOD detection and uncertainty</strong> (lesson m11-l06) so the model can abstain on unfamiliar inputs.</li>\n</ul>\n\n<h2>Adversarial examples</h2>\n<p>An <span class=\"term\" data-term=\"Adversarial example\">adversarial example</span> is an input changed by a tiny, deliberately chosen perturbation, usually invisible to a human, that makes the model output a wrong answer with high confidence. In the classic demonstration (Goodfellow, Shlens and Szegedy, 2015) an image of a panda, imperceptibly perturbed, was classified as a gibbon with 99.3% confidence. Finlayson and colleagues (<em>Science</em>, 2019) described how the same vulnerability applies to medical imaging models and raised the possibility of manipulation for fraud.</p>\n<div class=\"callout math\">\n<p>The <strong>fast gradient sign method (FGSM)</strong> moves every input value a small step \\(\\varepsilon\\) in the direction that increases the loss:</p>\n\\[ x_{\\text{adv}} = x + \\varepsilon \\cdot \\mathrm{sign}\\big(\\nabla_x \\mathcal{L}(\\theta, x, y)\\big) \\]\n<p>For a linear score \\(w^\\top x\\), this changes the score by \\(\\varepsilon \\sum_i |w_i| = \\varepsilon \\lVert w \\rVert_1\\). With thousands of pixels, many tiny changes add up to a large change in the output, which is why high-dimensional inputs are so vulnerable.</p>\n</div>\n<div class=\"callout example\">\n<p>A linear lesion score has weights \\(w = (2, -1, 0.5)\\). With \\(\\varepsilon = 0.1\\), FGSM adds \\(+0.1, -0.1, +0.1\\) to the three inputs, and the score rises by \\(0.1 \\times (2 + 1 + 0.5) = 0.35\\). For an image with 250,000 pixels and average \\(|w_i| = 0.01\\), the same \\(\\varepsilon\\) would shift the score by \\(0.1 \\times 2{,}500 = 250\\).</p>\n</div>\n<p>Defences: <strong>adversarial training</strong> (include adversarial examples in training), input preprocessing, certified robustness methods, and in practice securing the data pipeline so inputs cannot be tampered with. Adversarial robustness is a security property; dataset-shift robustness is a reliability property. Both belong under \"robustness\".</p>\n\n<div class=\"callout exam\">\n<p>Typical items: name the shift (\"prevalence differs between hospitals but the disease looks the same\" = prior/label shift; \"new scanner\" = covariate shift; \"the definition of the disease changed\" = concept shift), or define an adversarial example (\"a small, often imperceptible perturbation that changes the prediction\"). Remember: prior shift breaks <em>calibration</em> but leaves AUC unchanged.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Adversarial examples are not random noise: random noise of the same size usually does nothing. They are <em>targeted</em> using the model's gradient. And high internal-test accuracy says nothing about robustness to either shift or attack.</p>\n</div>\n",
      "keyPoints": [
        "Dataset shift: deployment data differ from training data; models fail silently",
        "Covariate shift: P(x) changes, P(y|x) same (new scanner, older population)",
        "Prior (label) shift: prevalence P(y) changes, P(x|y) same; AUC unchanged but calibration breaks; correct with prior-odds ratio",
        "Concept shift: P(y|x) changes (new disease definition, new treatment)",
        "Remedies: external validation, recalibration, diverse multi-site data, domain adaptation, post-deployment monitoring",
        "Adversarial example: tiny targeted perturbation that flips the prediction; FGSM x_adv = x + epsilon sign(gradient of loss)",
        "Defence: adversarial training and securing the input pipeline"
      ],
      "videos": [
        {
          "id": "eS-OHAHOqU0",
          "note": "MIT 6.S191 lecture on dataset bias and domain adaptation."
        },
        {
          "id": "MdUnh4PaGKw",
          "note": "MIT clinical ML lecture on robustness to dataset shift."
        },
        {
          "id": "CIfsB_EYsVI",
          "note": "Stanford lecture on adversarial examples and adversarial training; optional."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "A chest CT model is moved to a hospital using a different scanner manufacturer; the relationship between image findings and disease is unchanged. This is:",
          "options": [
            "Concept shift",
            "Covariate shift",
            "Prior shift",
            "An adversarial attack"
          ],
          "answer": 1,
          "explain": "The input distribution \\(P(x)\\) changes; \\(P(y \\mid x)\\) does not."
        },
        {
          "type": "numeric",
          "q": "A model trained at 10% prevalence outputs 0.50 for a patient. Corrected to a setting with 1% prevalence, what is the risk? (three decimals)",
          "answer": 0.083,
          "tolerance": 0.002,
          "explain": "Odds 1. Prior odds ratio \\(= (0.01/0.99)/(0.1/0.9) = 0.0101/0.1111 \\approx 0.0909\\). New odds 0.0909, risk \\(= 0.0909/1.0909 \\approx 0.083\\)."
        },
        {
          "type": "tf",
          "q": "Under pure prior (prevalence) shift the model's AUC stays the same but its calibration changes.",
          "answer": true,
          "explain": "AUC depends only on how diseased and healthy scores are ranked, which \\(P(x \\mid y)\\) determines; predicted probabilities, however, no longer match the new prevalence."
        },
        {
          "type": "numeric",
          "q": "Linear score with weights (3, −2, 1). FGSM with \\(\\varepsilon = 0.05\\). By how much can the score be increased?",
          "answer": 0.3,
          "tolerance": 0.001,
          "explain": "\\(\\varepsilon \\lVert w \\rVert_1 = 0.05 \\times (3 + 2 + 1) = 0.30\\)."
        },
        {
          "type": "mcq",
          "q": "After an updated diagnostic definition, the same clinical picture is now labelled differently. Which shift is this?",
          "options": [
            "Covariate shift",
            "Prior shift",
            "Concept shift",
            "No shift"
          ],
          "answer": 2,
          "explain": "\\(P(y \\mid x)\\), the mapping from features to label, has changed."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m11-l06",
      "title": "Knowing when the model does not know: uncertainty and conformal prediction",
      "minutes": 35,
      "topics": [
        "TRU-07"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Curriculum extension (no past question yet).</p>\n<ul><li><strong>Recognise</strong>: aleatoric uncertainty is noise in the data (more data does not help); epistemic uncertainty is the model's ignorance (more data helps), estimated by ensembles or Monte Carlo dropout.</li><li><strong>Formula</strong>: split conformal: score = 1 \\(-\\) probability of the true class; \\(\\hat q\\) = the \\(\\lceil (n+1)(1-\\alpha) \\rceil\\)-th smallest calibration score; the prediction set keeps every class with score \\(\\le \\hat q\\).</li><li><strong>Tiny example</strong>: \\(n = 99\\), \\(\\alpha = 0.05\\): \\(\\hat q\\) is the 95th smallest score.</li><li><strong>Trap</strong>: a softmax probability is not a calibrated confidence, and conformal coverage holds on average, not for every subgroup.</li><li><strong>Lab (3 minutes)</strong>: make a model over-confident in the calibration lab below and watch AUC stay fixed.</li></ul>\n</div>\n\n<p>A clinician who is unsure says so, orders another test or asks a colleague. A standard classifier always outputs a number, and a softmax probability of 0.97 on an image unlike anything in the training set is not evidence of anything. <span class=\"term\" data-term=\"Uncertainty quantification\">Uncertainty quantification</span> gives the model a way to say \"I am not sure\", so that uncertain cases can be referred to a human.</p>\n\n<div class=\"callout clinical\">\n<p>A diabetic-retinopathy screening model sees a blurred, poorly dilated fundus photo. Rather than a confident \"no referable retinopathy\", the safe behaviour is \"ungradable, refer\". Systems that defer uncertain cases to a specialist (selective prediction) can be safer than systems that always answer.</p>\n</div>\n\n<h2>Two kinds of uncertainty</h2>\n<table class=\"data\">\n<thead><tr><th></th><th>Aleatoric (data) uncertainty</th><th>Epistemic (model) uncertainty</th></tr></thead>\n<tbody>\n<tr><td>Source</td><td>Noise and ambiguity in the data themselves</td><td>Lack of knowledge: too little or unrepresentative training data</td></tr>\n<tr><td>Example</td><td>A borderline ECG on which expert cardiologists disagree; a noisy lab assay</td><td>A rare disease with 12 training cases; a paediatric image given to an adult model</td></tr>\n<tr><td>More data helps?</td><td>No (irreducible)</td><td>Yes (reducible)</td></tr>\n<tr><td>Estimated by</td><td>Predicting a variance or a full distribution; label noise models</td><td>Disagreement between models: deep ensembles, Monte Carlo dropout, Bayesian neural networks</td></tr>\n</tbody>\n</table>\n<p><strong>Deep ensembles</strong> train several networks from different random starts and look at how much their predictions disagree. <strong>Monte Carlo dropout</strong> keeps dropout switched on at test time and runs the same input many times; the spread of the outputs estimates epistemic uncertainty. <strong>Bayesian neural networks</strong> place probability distributions on the weights.</p>\n\n<div class=\"callout math\">\n<p>A simple summary of a predicted class distribution \\(p_1, \\dots, p_K\\) is its entropy,</p>\n\\[ H(p) = -\\sum_{k=1}^{K} p_k \\ln p_k . \\]\n<p>For two classes it is largest at \\((0.5, 0.5)\\): \\(H = \\ln 2 \\approx 0.693\\). At \\((0.9, 0.1)\\): \\(H = -(0.9 \\ln 0.9 + 0.1 \\ln 0.1) \\approx 0.325\\). Entropy is only as trustworthy as the probabilities, so it must be paired with <strong>calibration</strong>: a model is calibrated if, among patients given risk 0.3, about 30% have the event (module m06 covers reliability diagrams and the Brier score). Deep networks are often over-confident; <strong>temperature scaling</strong> (dividing the logits by a fitted \\(T &gt; 1\\)) is a simple fix.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"calibration\"></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise (3 minutes).</strong> In the lab above:</p>\n<ol><li>At spread \\(\\times 1.00\\) and shift 0 the points lie on the diagonal: AUC 0.790, calibration slope 1.00, observed/expected 0.99, Brier 0.137.</li><li>Set spread to \\(\\times 2.00\\) (over-confident). The reliability curve becomes flatter than the diagonal, the calibration slope falls to 0.50 and the Brier score rises to 0.160, while the AUC stays 0.790.</li><li>Reset spread to 1 and set shift to +1.00. Every prediction is too high: the curve sits below the diagonal and observed/expected falls to 0.58 (451 observed against 779 expected events), again with AUC 0.790.</li></ol>\n<p>Expected result and meaning: discrimination (AUC) and calibration are different properties. Uncertainty estimates and conformal sets are only as good as the calibration underneath them.</p>\n</div>\n\n<h2>Conformal prediction: sets with a guarantee</h2>\n<p><span class=\"term\" data-term=\"Conformal prediction\">Conformal prediction</span> wraps any trained model and turns its output into a <strong>prediction set</strong> (for classification) or a <strong>prediction interval</strong> (for regression) that contains the true answer with a user-chosen probability, for example 90%. It needs no assumption about the model or the data distribution beyond <strong>exchangeability</strong> (roughly: calibration patients and future patients come from the same distribution, in no particular order).</p>\n<h3>Split conformal, step by step</h3>\n<ol>\n<li>Set aside a <strong>calibration set</strong> of \\(n\\) labelled patients not used for training.</li>\n<li>For each, compute a <strong>non-conformity score</strong>; for classification \\(s_i = 1 - \\hat{p}(y_i \\mid x_i)\\), one minus the probability the model gave the <em>true</em> class (high score = model was surprised).</li>\n<li>Find \\(\\hat{q}\\), the \\(\\lceil (n+1)(1-\\alpha) \\rceil\\)-th smallest score.</li>\n<li>For a new patient, include every class \\(y\\) with \\(1 - \\hat{p}(y \\mid x) \\le \\hat{q}\\).</li>\n</ol>\n<div class=\"callout math\">\n\\[ \\hat{q} = \\text{the } \\lceil (n+1)(1-\\alpha) \\rceil\\text{-th smallest of } s_1,\\dots,s_n, \\qquad C(x) = \\{\\, y : 1 - \\hat{p}(y \\mid x) \\le \\hat{q} \\,\\} \\]\n\\[ P\\big(Y_{\\text{new}} \\in C(X_{\\text{new}})\\big) \\ge 1 - \\alpha \\]\n<p>The guarantee is <em>marginal</em> (on average over patients), not for each individual patient or subgroup. For regression with absolute residuals \\(s_i = |y_i - \\hat{y}_i|\\), the interval is \\(\\hat{y} \\pm \\hat{q}\\).</p>\n</div>\n\n<div class=\"callout example\">\n<p>A chest-film classifier (pneumonia, normal, tuberculosis). Calibration set \\(n = 19\\), target coverage 90% (\\(\\alpha = 0.1\\)). Sorted scores:</p>\n<p>0.02, 0.05, 0.07, 0.10, 0.12, 0.15, 0.18, 0.20, 0.22, 0.25, 0.28, 0.31, 0.35, 0.40, 0.45, 0.52, 0.60, <strong>0.71</strong>, 0.85</p>\n<p>\\(\\lceil (19+1)(0.9) \\rceil = \\lceil 18 \\rceil = 18\\), so \\(\\hat{q}\\) is the 18th smallest score, 0.71.</p>\n<p>New patient: \\(\\hat{p}\\) = pneumonia 0.55, normal 0.35, TB 0.10. Scores: \\(1 - 0.55 = 0.45\\), \\(1 - 0.35 = 0.65\\), \\(1 - 0.10 = 0.90\\). Pneumonia (0.45) and normal (0.65) are \\(\\le 0.71\\); TB (0.90) is not. Prediction set = {pneumonia, normal}. A two-label set is the model honestly saying \"I cannot separate these two\"; an easy case would get a single label.</p>\n</div>\n\n<div class=\"callout key\">\n<p>Bigger prediction sets = more uncertainty. Conformal prediction is model-agnostic and distribution-free, gives a finite-sample coverage guarantee of at least \\(1-\\alpha\\), and relies on exchangeability, so dataset shift (lesson m11-l05) can break the guarantee.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Expect definitions: aleatoric = irreducible data noise, epistemic = reducible model ignorance; MC dropout and ensembles estimate epistemic uncertainty; conformal prediction gives sets or intervals with guaranteed coverage. A calculation item would give calibration scores and \\(\\alpha\\) and ask for \\(\\hat{q}\\) or the prediction set: compute \\(\\lceil (n+1)(1-\\alpha)\\rceil\\) carefully.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>A softmax probability is not a calibrated confidence, and high confidence is not low uncertainty on out-of-distribution inputs. Also, conformal coverage of 90% does not mean each set has a 90% chance for <em>this</em> patient regardless of subgroup; it holds on average.</p>\n</div>\n",
      "keyPoints": [
        "Aleatoric uncertainty = irreducible noise in the data; epistemic = reducible uncertainty from limited knowledge or data",
        "Deep ensembles and Monte Carlo dropout estimate epistemic uncertainty through disagreement between predictions",
        "Entropy of predicted probabilities: maximal at (0.5, 0.5) = ln 2 ≈ 0.693",
        "Probabilities must be calibrated; temperature scaling fixes over-confidence",
        "Split conformal: scores s = 1 − p(true class) on a calibration set; q-hat = ceil((n+1)(1−alpha))-th smallest; set = classes with 1 − p ≤ q-hat",
        "Conformal guarantees marginal coverage ≥ 1 − alpha under exchangeability, for any model",
        "Larger prediction sets signal more uncertainty; uncertain cases can be deferred to clinicians"
      ],
      "videos": [
        {
          "id": "nql000Lu_iE",
          "note": "Anastasios Angelopoulos' tutorial on conformal prediction."
        },
        {
          "id": "toTcf7tZK8c",
          "note": "MIT 6.S191 lecture on uncertainty in deep learning; optional."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Two expert radiologists disagree on whether a faint opacity is present. A model trained on their labels shows uncertainty on such films. This is mainly:",
          "options": [
            "Epistemic uncertainty",
            "Aleatoric uncertainty",
            "Adversarial uncertainty",
            "Concept shift"
          ],
          "answer": 1,
          "explain": "The ambiguity is in the data itself; more data of the same kind will not remove it."
        },
        {
          "type": "numeric",
          "q": "Split conformal with \\(n = 99\\) calibration patients and \\(\\alpha = 0.05\\). Which order statistic (k-th smallest score) is \\(\\hat{q}\\)?",
          "answer": 95,
          "tolerance": 0,
          "explain": "\\(\\lceil (99 + 1)(0.95) \\rceil = \\lceil 95 \\rceil = 95\\)."
        },
        {
          "type": "tf",
          "q": "Monte Carlo dropout estimates uncertainty by keeping dropout active at test time and looking at the spread of repeated predictions.",
          "answer": true,
          "explain": "Each pass uses a different random sub-network; their disagreement approximates epistemic uncertainty."
        },
        {
          "type": "mcq",
          "q": "With \\(\\hat{q} = 0.6\\), a patient's predicted probabilities are A 0.7, B 0.25, C 0.05. The conformal set is:",
          "options": [
            "{A}",
            "{A, B}",
            "{A, B, C}",
            "{B, C}"
          ],
          "answer": 0,
          "explain": "Scores: A 0.3, B 0.75, C 0.95. Only A has score \\(\\le 0.6\\)."
        },
        {
          "type": "multi",
          "q": "Which statements about conformal prediction are true? (choose all that apply)",
          "options": [
            "It works with any underlying model",
            "Its coverage guarantee needs exchangeability",
            "It guarantees 1 − alpha coverage within every subgroup",
            "Larger sets indicate more uncertainty"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "The standard guarantee is marginal, not per subgroup (group-conditional versions exist but need more work)."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m11-l07",
      "title": "Federated learning: training together without pooling data",
      "minutes": 30,
      "topics": [
        "TRU-08"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Curriculum extension (no past question yet).</p>\n<ul><li><strong>Recognise</strong>: federated learning sends the model to the data; hospitals share model weights or gradients, never patient records.</li><li><strong>Formula</strong>: FedAvg \\(w = \\sum_k (n_k/n)\\, w_k\\), each hospital weighted by its number of patients.</li><li><strong>Tiny example</strong>: 1,000, 3,000 and 6,000 patients with weights 0.2, 0.5 and 0.8 give \\(0.1 \\times 0.2 + 0.3 \\times 0.5 + 0.6 \\times 0.8 = 0.65\\).</li><li><strong>Trap</strong>: federated learning improves privacy but does not guarantee it (gradients can leak), and it does not remove bias or speed training up. It is one answer to the privacy concern in 1403-102 and 1403-112.</li><li><strong>Lab (3 minutes)</strong>: run FedAvg rounds in the federated lab below.</li></ul>\n</div>\n\n<p>The best medical models need data from many hospitals, but patient records are sensitive, legally protected and often cannot leave the institution. <span class=\"term\" data-term=\"Federated learning\">Federated learning</span> turns the usual approach around: instead of bringing the data to the model, it sends the model to the data. Each hospital trains on its own records and shares only model updates (weights or gradients); the raw data never leave the site.</p>\n\n<div class=\"callout clinical\">\n<p>In the EXAM study (Dayan and colleagues, <em>Nature Medicine</em>, 2021), 20 institutions across several continents federated a model that predicted the future oxygen requirements of patients with COVID-19 from chest X-rays and electronic health record data, without sharing patient data. The federated model generalised better than models trained at single sites.</p>\n</div>\n\n<h2>How FedAvg works</h2>\n<p>The standard algorithm, <strong>federated averaging (FedAvg)</strong> (McMahan and colleagues, 2017), repeats rounds:</p>\n<ol>\n<li>A coordinating server sends the current global model \\(w_t\\) to the participating hospitals.</li>\n<li>Each hospital \\(k\\) trains it for a few epochs on its local data (\\(n_k\\) patients), producing \\(w_{t+1}^{k}\\).</li>\n<li>Each sends back its updated weights (not the data).</li>\n<li>The server averages them, weighting each hospital by its data size, to form \\(w_{t+1}\\).</li>\n</ol>\n<div class=\"callout math\">\n\\[ w_{t+1} = \\sum_{k=1}^{K} \\frac{n_k}{n}\\, w_{t+1}^{k}, \\qquad n = \\sum_{k} n_k \\]\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 230\" role=\"img\" aria-label=\"Federated learning: a server exchanges model weights with three hospitals; data stay local\">\n  <defs><marker id=\"m11a7\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <rect x=\"250\" y=\"15\" width=\"140\" height=\"50\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"320\" y=\"38\" font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">Server</text>\n  <text x=\"320\" y=\"56\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--muted)\">averages weights</text>\n  <rect x=\"30\" y=\"155\" width=\"150\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"105\" y=\"180\" font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">Hospital A</text>\n  <text x=\"105\" y=\"200\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ok)\">data stay here</text>\n  <rect x=\"245\" y=\"155\" width=\"150\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"320\" y=\"180\" font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">Hospital B</text>\n  <text x=\"320\" y=\"200\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ok)\">data stay here</text>\n  <rect x=\"460\" y=\"155\" width=\"150\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"535\" y=\"180\" font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">Hospital C</text>\n  <text x=\"535\" y=\"200\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ok)\">data stay here</text>\n  <line x1=\"280\" y1=\"65\" x2=\"120\" y2=\"150\" stroke=\"currentColor\" marker-end=\"url(#m11a7)\"/>\n  <line x1=\"320\" y1=\"65\" x2=\"320\" y2=\"150\" stroke=\"currentColor\" marker-end=\"url(#m11a7)\"/>\n  <line x1=\"360\" y1=\"65\" x2=\"520\" y2=\"150\" stroke=\"currentColor\" marker-end=\"url(#m11a7)\"/>\n  <text x=\"165\" y=\"100\" font-size=\"12\" fill=\"var(--muted)\">weights only</text>\n  <text x=\"440\" y=\"100\" font-size=\"12\" fill=\"var(--muted)\">weights only</text>\n</svg>\n<figcaption>Only model parameters travel between sites and server; patient records never leave the hospital.</figcaption>\n</figure>\n\n<div class=\"callout example\">\n<p>Three hospitals train a one-parameter model in one round. Hospital A has 1,000 patients and returns \\(w = 0.2\\); B has 3,000 and returns 0.5; C has 6,000 and returns 0.8. Total \\(n = 10{,}000\\).</p>\n<p>\\(w_{\\text{new}} = 0.1 \\times 0.2 + 0.3 \\times 0.5 + 0.6 \\times 0.8 = 0.02 + 0.15 + 0.48 = 0.65\\). A simple unweighted mean would give \\(0.5\\), over-weighting the smallest hospital.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"federated\"></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise (3 minutes).</strong> In the lab above:</p>\n<ol><li>Press <em>One round</em>. Read the three hospitals' uploaded weight vectors and the new global weights above them: the global vector is their patient-weighted mean (here all three hospitals have 150 patients, so it is the simple mean).</li><li>Press <em>Train / pause</em> and let it run. Compare the three curves on the same held-out patients: FedAvg tracks centralised training and beats the average local-only model.</li><li>Reset, raise <em>non-IID case-mix strength</em> to 1 and train again: local-only models fall further behind, and FedAvg needs more rounds.</li></ol>\n<p>Expected result and meaning: what travels to the coordinator is a list of model weights, not patient records. That is the exam answer to \"what is exchanged?\". Different case mix between hospitals (non-IID data) is the main practical difficulty.</p>\n</div>\n\n<h2>Challenges</h2>\n<ul>\n<li><strong>Non-IID data</strong>: hospitals differ in case mix, scanners and labelling practice, so local updates pull in different directions and convergence is slower or worse than centralised training. Variants such as FedProx and personalised federated learning address this.</li>\n<li><strong>Communication cost</strong>: models with millions of parameters are sent every round.</li>\n<li><strong>Privacy is improved, not guaranteed</strong>: shared gradients can leak information; \"Deep leakage from gradients\" (Zhu, Liu and Han, NeurIPS 2019) reconstructed training images from gradients in some settings. Federated learning is therefore combined with <strong>secure aggregation</strong> (the server sees only the sum of updates), <strong>differential privacy</strong> (lesson m11-l08) or homomorphic encryption.</li>\n<li><strong>Security</strong>: a malicious participant can send poisoned updates.</li>\n<li><strong>Governance</strong>: agreements, incentives, and harmonised data formats are still needed.</li>\n</ul>\n<p>Terminology: <strong>horizontal</strong> federated learning = sites hold different patients with the same features (the usual hospital case); <strong>vertical</strong> = sites hold different features about the same patients (a hospital and a pharmacy).</p>\n\n<div class=\"callout key\">\n<p>Federated learning = data stay local, model updates travel, server averages weighted by data size. It addresses data privacy and data-sharing barriers, but needs extra protections (secure aggregation, differential privacy) to be truly private.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Expect \"What is the main advantage of federated learning in healthcare?\" (training on data from many institutions <strong>without sharing or centralising patient data</strong>) and \"what is exchanged?\" (model parameters or gradients, not raw data). A small numeric item would ask for the weighted FedAvg.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Federated learning does not by itself make data anonymous, does not remove bias, and does not make training faster. Do not confuse it with distributed training inside one data centre, where the data are pooled and merely split across machines.</p>\n</div>\n",
      "keyPoints": [
        "Federated learning: the model goes to the data; each site trains locally and shares only weights or gradients",
        "FedAvg: global weights = sum over sites of (n_k / n) × local weights",
        "Advantage: multi-institution training without centralising patient data; helps with privacy law and data-sharing barriers",
        "Challenges: non-IID data, communication cost, gradient leakage, poisoned updates, governance",
        "Usually combined with secure aggregation and differential privacy for formal privacy",
        "Horizontal FL = same features, different patients; vertical FL = different features, same patients"
      ],
      "videos": [
        {
          "id": "gbRJPa9d-VU",
          "note": "Short animated explanation of federated learning."
        },
        {
          "id": "1YbPmkChcbo",
          "note": "TensorFlow Federated talk: how federated training is implemented; optional."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Two hospitals: 2,000 patients with local weight 1.0 and 8,000 patients with local weight 0.5. What is the FedAvg weight?",
          "answer": 0.6,
          "tolerance": 0.001,
          "explain": "\\(0.2 \\times 1.0 + 0.8 \\times 0.5 = 0.2 + 0.4 = 0.6\\)."
        },
        {
          "type": "mcq",
          "q": "In federated learning, what is sent from each hospital to the server?",
          "options": [
            "De-identified patient records",
            "Model updates (weights or gradients)",
            "Encrypted raw images",
            "Only the final predictions"
          ],
          "answer": 1,
          "explain": "Raw data stay local; only model parameters or gradients travel."
        },
        {
          "type": "tf",
          "q": "Because raw data never leave the hospital, federated learning makes membership and reconstruction attacks impossible.",
          "answer": false,
          "explain": "Gradients can leak information; secure aggregation or differential privacy are added for stronger protection."
        },
        {
          "type": "mcq",
          "q": "Which challenge arises because hospitals have different case mixes and scanners?",
          "options": [
            "Non-IID data",
            "Vanishing gradients",
            "Label smoothing",
            "Overfitting to the server"
          ],
          "answer": 0,
          "explain": "Heterogeneous (non-IID) local data make local updates disagree and slow convergence."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m11-l08",
      "title": "Privacy in medical AI and differential privacy",
      "minutes": 35,
      "topics": [
        "TRU-09",
        "TRU-08"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Direct exam material: past questions 1403-102, 1403-112 (privacy is one of its three concerns).</p>\n<ul><li><strong>Recognise</strong>: privacy is a central concern because medical data are highly sensitive and personal, and a breach cannot be undone. Removing names is not enough: records can be re-identified by linkage, and models can leak training data.</li><li><strong>Rule</strong>: differential privacy adds noise so that any output barely depends on one patient; Laplace noise scale \\(b = \\Delta f / \\varepsilon\\). Smaller \\(\\varepsilon\\) = more privacy, more noise.</li><li><strong>Tiny example</strong>: a count (\\(\\Delta f = 1\\)) released at \\(\\varepsilon = 0.25\\) gets noise of scale \\(b = 4\\).</li><li><strong>Trap</strong>: in 1403-102 the distractors are about malfunction, cost or usefulness, not privacy. Encryption protects stored data but does not stop a trained model memorising.</li><li><strong>Lab</strong>: no separate lab; work through the private-count and randomised-response examples below, then revisit the federated lab in m11-l07.</li></ul>\n</div>\n\n<p>Why is privacy such a central concern for medical AI? Because <strong>medical data are highly sensitive and personal</strong>. A diagnosis of HIV, a psychiatric admission, a genetic variant or a termination of pregnancy can lead to stigma, discrimination in employment or insurance, and personal harm if disclosed. Unlike a password, a genome or a medical history cannot be changed after a breach. AI raises the stakes: models need very large datasets, data are copied and moved for training, and the models themselves can leak what they learned.</p>\n\n<div class=\"callout clinical\">\n<p>Health data are among the most protected categories in law: the US HIPAA Privacy Rule defines protected health information and two routes to de-identification; the EU GDPR treats data concerning health and genetic data as \"special categories\" whose processing is prohibited unless specific conditions are met. Health systems are also frequent targets of ransomware and data theft, which is why the exams pair privacy with <strong>security</strong> (encryption, access control, audit, cybersecurity).</p>\n</div>\n\n<h2>Why \"anonymised\" is not enough</h2>\n<ul>\n<li><strong>Re-identification</strong>: Latanya Sweeney estimated (2000) that about 87% of the US population could be uniquely identified by just ZIP code, sex and date of birth. Linking a \"de-identified\" dataset with a public one (a voter roll, social media) can re-identify patients. Faces can be reconstructed from head CT and MRI, which is why neuroimaging data are \"defaced\".</li>\n<li><strong>Membership inference</strong>: from a model's outputs, an attacker infers whether a particular person was in the training set (and so, for example, has the disease the dataset is about).</li>\n<li><strong>Model inversion and memorisation</strong>: models, including large language models trained on clinical notes, can reproduce rare training examples verbatim.</li>\n</ul>\n<p>Privacy-enhancing technologies therefore come in layers: de-identification and access control; <strong>federated learning</strong> (lesson m11-l07) to avoid pooling data; <strong>secure multi-party computation</strong> and <strong>homomorphic encryption</strong> (computing on encrypted data); <strong>synthetic data</strong>; and <strong>differential privacy</strong>, the only one of these with a mathematical guarantee about what any output reveals about an individual.</p>\n\n<h2>Differential privacy</h2>\n<p>The idea (Dwork, McSherry, Nissim and Smith, 2006): an analysis is private if its result would be almost the same whether or not any single patient's record were included. Then nobody can learn much about you from the output, because the output barely depends on you. This is achieved by adding carefully calibrated random noise.</p>\n<div class=\"callout math\">\n<p>A randomised mechanism \\(M\\) is <strong>\\(\\varepsilon\\)-differentially private</strong> if for every pair of datasets \\(D, D'\\) differing in one person's record, and every set of outputs \\(S\\),</p>\n\\[ P[M(D) \\in S] \\le e^{\\varepsilon}\\, P[M(D') \\in S]. \\]\n<p>Smaller \\(\\varepsilon\\) (the <strong>privacy budget</strong>) = stronger privacy = more noise = less accuracy. \\((\\varepsilon, \\delta)\\)-DP allows a small failure probability \\(\\delta\\).</p>\n<p><strong>Laplace mechanism</strong>: for a numeric query \\(f\\) with sensitivity \\(\\Delta f\\) (the most one person can change the answer), release</p>\n\\[ f(D) + \\text{Laplace}(0,\\; b), \\qquad b = \\frac{\\Delta f}{\\varepsilon}, \\qquad \\text{standard deviation} = \\sqrt{2}\\, b. \\]\n<p><strong>Composition</strong>: answering two queries with budgets \\(\\varepsilon_1\\) and \\(\\varepsilon_2\\) costs \\(\\varepsilon_1 + \\varepsilon_2\\) in total, so the budget is spent as you ask more questions.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>A private count.</strong> A registry is asked \"how many patients in this district are HIV-positive?\" One person changes a count by at most 1, so \\(\\Delta f = 1\\). With \\(\\varepsilon = 0.5\\), the noise scale is \\(b = 1/0.5 = 2\\), standard deviation \\(\\sqrt{2} \\times 2 \\approx 2.83\\): a true count of 37 might be released as 35 or 40. With \\(\\varepsilon = 0.1\\), \\(b = 10\\) (standard deviation about 14): much more private, much less useful for a small count, while a count of 37,000 would hardly notice it.</p>\n<p><strong>Randomised response</strong> (a survey technique that is \\(\\varepsilon\\)-DP). Ask \"have you used illicit drugs?\". Each respondent flips a coin: heads, answer truthfully; tails, flip again and answer \"yes\" for heads, \"no\" for tails. Then \\(P(\\text{yes} \\mid \\text{true yes}) = 0.75\\) and \\(P(\\text{yes} \\mid \\text{true no}) = 0.25\\), so \\(\\varepsilon = \\ln(0.75/0.25) = \\ln 3 \\approx 1.10\\). No single \"yes\" is incriminating, yet the population rate is recoverable: observed yes rate \\(= 0.25 + 0.5\\pi\\). If 40% answer yes, \\(\\pi = 2 \\times (0.40 - 0.25) = 0.30\\).</p>\n</div>\n\n<h3>Differential privacy in model training</h3>\n<p><strong>DP-SGD</strong> (Abadi and colleagues, 2016) makes neural-network training differentially private: compute each patient's gradient separately, <strong>clip</strong> it to a maximum norm (bounding the sensitivity), average, and <strong>add Gaussian noise</strong> before the update; a privacy accountant tracks the total \\(\\varepsilon\\). The trade-off is lower accuracy, and the accuracy loss often falls hardest on small subgroups and rare diseases, an interaction with fairness worth remembering. In federated learning, the same idea is applied to the updates each hospital sends.</p>\n\n<div class=\"callout key\">\n<p>Privacy matters in medical AI because medical data are highly sensitive and personal. Differential privacy bounds how much any one patient's data can change an output (by a factor \\(e^{\\varepsilon}\\)), by adding noise scaled to sensitivity / \\(\\varepsilon\\).</p>\n</div>\n\n<div class=\"callout exam\">\n<p>1403 English item: \"Why is data privacy a significant concern in AI-driven medical applications?\" The answer is <strong>medical data is highly sensitive and personal</strong>. The distractors (AI systems often malfunction and lose data; AI is expensive to maintain; medical data are not useful for AI) are either false or not about privacy. For DP, know: smaller \\(\\varepsilon\\) = more privacy = more noise; Laplace scale \\(= \\Delta f/\\varepsilon\\); budgets add up across queries.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Encryption protects data in storage and transit, but once a model is trained on decrypted data it can still memorise; that is a different threat from a breach. And \"anonymised\" in everyday use rarely means re-identification is impossible.</p>\n</div>\n",
      "keyPoints": [
        "Medical data privacy matters because the data are highly sensitive and personal; harms include stigma, discrimination and irreversible exposure",
        "Laws: HIPAA (US) protects health information; GDPR (EU) treats health and genetic data as special categories",
        "De-identification can fail: linkage re-identification (ZIP code, sex and birth date identify about 87% of Americans), membership inference, memorisation",
        "epsilon-DP: output probabilities change by at most a factor e^epsilon when one record changes; smaller epsilon = more privacy, more noise",
        "Laplace mechanism: add Laplace noise with scale b = sensitivity / epsilon (SD = sqrt(2) b)",
        "Privacy budgets add up across queries (composition)",
        "DP-SGD: per-example gradient clipping plus Gaussian noise; costs accuracy, especially for small subgroups"
      ],
      "videos": [
        {
          "id": "HEtaUBpFHs4",
          "note": "Salil Vadhan's overview of differential privacy."
        },
        {
          "id": "xoH-Disuuk4",
          "note": "Kobbi Nissim (a co-inventor of DP) on the definition; optional."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Why is data privacy a particular concern in medical AI?",
          "options": [
            "Medical AI is cheap to build",
            "Medical data are highly sensitive and personal",
            "Medical data are not useful for AI",
            "AI never stores data"
          ],
          "answer": 1,
          "explain": "Sensitivity of health information is the core reason; the other options are false or irrelevant."
        },
        {
          "type": "numeric",
          "q": "A count query (sensitivity 1) is released with the Laplace mechanism at \\(\\varepsilon = 0.25\\). What is the noise scale \\(b\\)?",
          "answer": 4,
          "tolerance": 0.001,
          "explain": "\\(b = \\Delta f / \\varepsilon = 1 / 0.25 = 4\\)."
        },
        {
          "type": "tf",
          "q": "Decreasing epsilon gives stronger privacy but noisier results.",
          "answer": true,
          "explain": "The noise scale is \\(\\Delta f / \\varepsilon\\), so smaller \\(\\varepsilon\\) means more noise."
        },
        {
          "type": "numeric",
          "q": "Randomised response (truthful with probability 1/2, otherwise a fair coin decides yes or no). If 35% of respondents answer yes, what is the estimated true prevalence?",
          "answer": 0.2,
          "tolerance": 0.001,
          "explain": "Observed yes \\(= 0.25 + 0.5\\pi\\), so \\(\\pi = 2 \\times (0.35 - 0.25) = 0.20\\)."
        },
        {
          "type": "multi",
          "q": "Which are privacy risks even after names and record numbers are removed? (choose all that apply)",
          "options": [
            "Linkage with other datasets",
            "Membership inference from model outputs",
            "Memorisation of rare records by a model",
            "Faster model training"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "All three can reveal individuals; training speed is not a privacy risk."
        }
      ],
      "examQuestions": [
        "1403-102"
      ]
    }
  ],
  "flashcards": [
    {
      "id": "m11-f01",
      "front": "Which models are intrinsically interpretable, and which are black boxes?",
      "back": "Interpretable: linear and logistic regression, shallow decision trees, rule lists (One-R), points scores. Black boxes: deep neural networks, kernel SVMs, large ensembles (random forest, XGBoost, LightGBM).",
      "topics": [
        "TRU-01"
      ]
    },
    {
      "id": "m11-f02",
      "front": "What is the main purpose of XAI in medicine?",
      "back": "To make AI decisions interpretable to humans, so clinicians can trust and validate them, detect errors and bias, and remain accountable. Not speed, cost or replacing clinicians.",
      "topics": [
        "TRU-01"
      ]
    },
    {
      "id": "m11-f03",
      "front": "Interpretable model vs post-hoc explanation; local vs global; model-specific vs model-agnostic.",
      "back": "Interpretable: the model is its own explanation. Post-hoc: a separate method explains a trained model. Local: one prediction; global: the whole model. Model-specific uses internals (Grad-CAM); model-agnostic only queries the model (LIME, Kernel SHAP).",
      "topics": [
        "TRU-01"
      ]
    },
    {
      "id": "m11-f04",
      "front": "SHAP: basis and key property.",
      "back": "Shapley values from cooperative game theory: each feature's average marginal contribution over all coalitions. Efficiency: \\(f(x) = \\mathbb{E}[f] + \\sum_i \\phi_i\\).",
      "topics": [
        "TRU-02"
      ]
    },
    {
      "id": "m11-f05",
      "front": "Shapley value with two features: formula.",
      "back": "\\(\\phi_A = \\tfrac12\\big[(v(A) - v(\\varnothing)) + (v(A,B) - v(B))\\big]\\): the average of A's gain when added first and when added second.",
      "topics": [
        "TRU-02"
      ]
    },
    {
      "id": "m11-f06",
      "front": "SHAP value of a feature in a linear model (independent features)?",
      "back": "\\(\\phi_i = \\beta_i (x_i - \\bar{x}_i)\\): coefficient times distance from the mean (log-odds scale for logistic regression).",
      "topics": [
        "TRU-02"
      ]
    },
    {
      "id": "m11-f07",
      "front": "How does LIME explain a prediction?",
      "back": "Perturb the instance, query the black box, weight samples by proximity (kernel), fit a simple interpretable surrogate (sparse linear model) locally, read its coefficients. Local, model-agnostic, can be unstable.",
      "topics": [
        "TRU-03"
      ]
    },
    {
      "id": "m11-f08",
      "front": "Grad-CAM formula.",
      "back": "\\(\\alpha_k^c = \\frac{1}{Z}\\sum_{ij} \\partial y^c/\\partial A^k_{ij}\\); map \\(= \\mathrm{ReLU}(\\sum_k \\alpha_k^c A^k)\\) on the last conv layer, upsampled to the image.",
      "topics": [
        "TRU-04"
      ]
    },
    {
      "id": "m11-f09",
      "front": "Clinical purpose of saliency maps / Grad-CAM?",
      "back": "Visualise the image regions that guided the AI's decision, so radiologists can validate that it attends to relevant anatomy, building trust. They also expose shortcut learning.",
      "topics": [
        "TRU-04"
      ]
    },
    {
      "id": "m11-f10",
      "front": "What is shortcut learning? Give a medical example.",
      "back": "The model exploits a spurious feature correlated with the label in training data, e.g. hospital tags or text markers on chest X-rays, skin markings or rulers in dermatology photos, chest drains for pneumothorax.",
      "topics": [
        "TRU-04",
        "TRU-06"
      ]
    },
    {
      "id": "m11-f11",
      "front": "Sources of algorithmic bias.",
      "back": "Representation (sampling), historical, measurement and label/proxy (cost as proxy for need), aggregation, deployment. Remedy: diverse, representative data and subgroup evaluation.",
      "topics": [
        "TRU-05"
      ]
    },
    {
      "id": "m11-f12",
      "front": "Demographic parity, equal opportunity, equalized odds, predictive parity.",
      "back": "Equal selection rate; equal TPR; equal TPR and FPR; equal PPV. With different base rates and an imperfect model, equal error rates and equal PPV cannot all hold.",
      "topics": [
        "TRU-05"
      ]
    },
    {
      "id": "m11-f13",
      "front": "Obermeyer et al., Science 2019: what went wrong?",
      "back": "A care-management algorithm predicted healthcare cost as a proxy for need; less had been spent on Black patients at equal illness, so they were under-referred although race was not an input.",
      "topics": [
        "TRU-05"
      ]
    },
    {
      "id": "m11-f14",
      "front": "Covariate, prior and concept shift.",
      "back": "Covariate: \\(P(x)\\) changes, \\(P(y|x)\\) same. Prior: prevalence \\(P(y)\\) changes, \\(P(x|y)\\) same (AUC holds, calibration breaks). Concept: \\(P(y|x)\\) changes.",
      "topics": [
        "TRU-06"
      ]
    },
    {
      "id": "m11-f15",
      "front": "Correcting a predicted risk for a new prevalence.",
      "back": "New odds = model odds × \\(\\dfrac{\\pi_{new}/(1-\\pi_{new})}{\\pi_{train}/(1-\\pi_{train})}\\). Example: 0.20 at 10% → 30% prevalence gives ≈ 0.49.",
      "topics": [
        "TRU-06"
      ]
    },
    {
      "id": "m11-f16",
      "front": "Adversarial example and FGSM.",
      "back": "A tiny, targeted (often invisible) perturbation that flips a prediction. FGSM: \\(x_{adv} = x + \\varepsilon\\,\\mathrm{sign}(\\nabla_x \\mathcal{L})\\). Defence: adversarial training.",
      "topics": [
        "TRU-06"
      ]
    },
    {
      "id": "m11-f17",
      "front": "Aleatoric vs epistemic uncertainty.",
      "back": "Aleatoric: noise in the data, irreducible. Epistemic: lack of knowledge, reducible with more data; estimated by deep ensembles, MC dropout, Bayesian NNs.",
      "topics": [
        "TRU-07"
      ]
    },
    {
      "id": "m11-f18",
      "front": "Split conformal prediction recipe.",
      "back": "Calibration scores \\(s_i = 1 - \\hat p(y_i|x_i)\\); \\(\\hat q\\) = the \\(\\lceil (n+1)(1-\\alpha)\\rceil\\)-th smallest; set = classes with \\(1 - \\hat p(y|x) \\le \\hat q\\). Coverage \\(\\ge 1-\\alpha\\) under exchangeability.",
      "topics": [
        "TRU-07"
      ]
    },
    {
      "id": "m11-f19",
      "front": "FedAvg update.",
      "back": "\\(w = \\sum_k (n_k/n)\\, w_k\\): each hospital's locally trained weights averaged, weighted by its number of patients. Only weights travel, never raw data.",
      "topics": [
        "TRU-08"
      ]
    },
    {
      "id": "m11-f20",
      "front": "Main advantage and main limits of federated learning.",
      "back": "Advantage: multi-site training without centralising patient data. Limits: non-IID data, communication cost, gradient leakage (needs secure aggregation or DP), poisoned updates.",
      "topics": [
        "TRU-08"
      ]
    },
    {
      "id": "m11-f21",
      "front": "Definition of \\(\\varepsilon\\)-differential privacy.",
      "back": "For neighbouring datasets \\(D, D'\\) (one record different) and all outputs \\(S\\): \\(P[M(D)\\in S] \\le e^{\\varepsilon} P[M(D')\\in S]\\). Smaller \\(\\varepsilon\\) = stronger privacy.",
      "topics": [
        "TRU-09"
      ]
    },
    {
      "id": "m11-f22",
      "front": "Laplace mechanism noise scale.",
      "back": "\\(b = \\Delta f/\\varepsilon\\) (SD \\(= \\sqrt2\\, b\\)). Count query, \\(\\varepsilon = 0.5\\): \\(b = 2\\). Budgets add across queries.",
      "topics": [
        "TRU-09"
      ]
    },
    {
      "id": "m11-f23",
      "front": "Why is data privacy a significant concern in AI-driven medicine?",
      "back": "Medical data are highly sensitive and personal; exposure can cause stigma and discrimination and cannot be undone; large-scale AI training multiplies copies and models can leak training data.",
      "topics": [
        "TRU-09"
      ]
    }
  ],
  "glossary": [
    {
      "term": "XAI",
      "def": "Explainable artificial intelligence: methods that make a model's decisions understandable to humans, so they can be trusted, validated and audited."
    },
    {
      "term": "Interpretable model",
      "def": "A model whose structure is itself understandable and can be simulated by a human, such as a linear or logistic regression, a shallow tree or a rule list."
    },
    {
      "term": "Black box",
      "def": "A model whose internal reasoning is too complex for a human to follow, such as a deep neural network or a large boosted ensemble."
    },
    {
      "term": "Post-hoc explanation",
      "def": "An explanation produced after training by a separate method that approximates why a model made its predictions."
    },
    {
      "term": "Shapley value",
      "def": "A feature's average marginal contribution to a prediction over all orders in which features could be added; the basis of SHAP."
    },
    {
      "term": "SHAP",
      "def": "SHapley Additive exPlanations: feature attributions based on Shapley values that sum to the prediction minus the average prediction."
    },
    {
      "term": "LIME",
      "def": "Local Interpretable Model-agnostic Explanations: explains one prediction by fitting a simple surrogate model to perturbed samples weighted by proximity."
    },
    {
      "term": "Saliency map",
      "def": "A heat map over an input image showing how strongly each region or pixel influenced the model's output, often from gradients."
    },
    {
      "term": "Grad-CAM",
      "def": "Gradient-weighted class activation mapping: weights last-layer CNN feature maps by their average gradient for a class and keeps the positive part to make a heat map."
    },
    {
      "term": "Shortcut learning",
      "def": "When a model relies on a spurious cue correlated with the label in training data (a hospital tag, a ruler) rather than the true pathology."
    },
    {
      "term": "Algorithmic bias",
      "def": "Systematically worse performance or less favourable decisions of a model for particular groups of people."
    },
    {
      "term": "Demographic parity",
      "def": "A fairness criterion requiring equal rates of positive decisions across groups."
    },
    {
      "term": "Equalized odds",
      "def": "A fairness criterion requiring equal true positive rates and equal false positive rates across groups; equal opportunity requires only equal TPR."
    },
    {
      "term": "Predictive parity",
      "def": "A fairness criterion requiring equal positive predictive value across groups."
    },
    {
      "term": "Covariate shift",
      "def": "A change in the distribution of inputs between training and deployment while the relationship between inputs and outcome stays the same."
    },
    {
      "term": "Prior shift",
      "def": "A change in outcome prevalence between training and deployment with unchanged class-conditional input distributions; also called label shift."
    },
    {
      "term": "Concept shift",
      "def": "A change in the relationship between inputs and outcome, P(y | x), for example after a new disease definition."
    },
    {
      "term": "Adversarial example",
      "def": "An input altered by a small, deliberately chosen perturbation that causes a model to make a wrong prediction."
    },
    {
      "term": "Uncertainty quantification",
      "def": "Estimating how uncertain a model is about each prediction, so that unreliable predictions can be flagged or deferred to a clinician."
    },
    {
      "term": "Aleatoric uncertainty",
      "def": "Uncertainty caused by inherent noise or ambiguity in the data; cannot be reduced by collecting more data."
    },
    {
      "term": "Epistemic uncertainty",
      "def": "Uncertainty caused by the model's limited knowledge, reducible with more or more representative data."
    },
    {
      "term": "Conformal prediction",
      "def": "A model-agnostic method that turns predictions into sets or intervals guaranteed to contain the truth with a chosen probability, assuming exchangeability."
    },
    {
      "term": "Federated learning",
      "def": "Training a shared model across institutions that keep their data locally and exchange only model updates."
    },
    {
      "term": "FedAvg",
      "def": "Federated averaging: the server averages locally trained model weights, each weighted by its site's number of training examples."
    },
    {
      "term": "Differential privacy",
      "def": "A mathematical privacy guarantee that an analysis's output distribution changes by at most a factor e^epsilon when any one person's data are added or removed."
    },
    {
      "term": "Privacy budget",
      "def": "The epsilon of differential privacy; smaller values mean stronger privacy and more noise, and budgets add up across analyses."
    },
    {
      "term": "Membership inference",
      "def": "An attack that determines from a model's outputs whether a specific individual's record was in its training data."
    }
  ],
  "cheatsheet": "\n<h3>Explainability</h3>\n<ul>\n<li><strong>Interpretable</strong> (glass box): linear/logistic regression, shallow tree, rule list (One-R), points score. <strong>Black box</strong>: deep neural network (the standard \"not explainable\" answer), kernel SVM, RF/XGBoost/LightGBM.</li>\n<li><strong>Purpose of XAI</strong>: interpretability of decisions, clinician trust and validation, bias/shortcut detection, accountability. Never: speed, lower cost, more complexity, removing humans.</li>\n<li>Post-hoc vs intrinsic · local vs global · model-agnostic (LIME, Kernel SHAP, permutation) vs model-specific (Grad-CAM, TreeSHAP).</li>\n<li><strong>SHAP</strong>: Shapley values; \\(f(x) = \\mathbb{E}f + \\sum \\phi_i\\). Two features: \\(\\phi_A = \\tfrac12[(v_A - v_\\varnothing) + (v_{AB} - v_B)]\\). Linear: \\(\\phi_i = \\beta_i(x_i - \\bar x_i)\\).</li>\n<li><strong>LIME</strong>: perturb → query → weight by proximity \\(e^{-D^2/\\sigma^2}\\) → fit sparse linear surrogate. Local; unstable.</li>\n<li><strong>Saliency</strong>: \\(|\\partial y^c/\\partial x|\\). <strong>Grad-CAM</strong>: \\(\\alpha_k = \\text{mean}(\\partial y^c/\\partial A^k)\\), map \\(= \\mathrm{ReLU}(\\sum \\alpha_k A^k)\\). Purpose: show image regions that guided the decision so clinicians can validate it.</li>\n<li>Traps: attributions are not causal; heat map on the lesion ≠ correct; shortcut learning (hospital tags, rulers, drains).</li>\n</ul>\n<h3>Fairness</h3>\n<ul>\n<li>Bias sources: representation, historical, label/proxy (cost as need: Obermeyer 2019), aggregation, deployment. Remedy: <strong>diverse datasets</strong>, subgroup reporting.</li>\n<li>Demographic parity = equal selection rate · equal opportunity = equal TPR · equalized odds = equal TPR and FPR · predictive parity = equal PPV.</li>\n<li>Different base rates ⇒ equal TPR/FPR gives unequal PPV (impossibility). Dropping race does not remove bias (proxies).</li>\n</ul>\n<h3>Robustness and uncertainty</h3>\n<ul>\n<li>Covariate: \\(P(x)\\) changes · prior: \\(P(y)\\) changes (AUC same, calibration off) · concept: \\(P(y|x)\\) changes.</li>\n<li>Prevalence correction: odds\\(_{new}\\) = odds × [\\(\\pi'/(1-\\pi')\\)] / [\\(\\pi/(1-\\pi)\\)].</li>\n<li>FGSM: \\(x + \\varepsilon\\,\\mathrm{sign}(\\nabla_x L)\\); linear score shift \\(= \\varepsilon \\lVert w\\rVert_1\\). Defence: adversarial training.</li>\n<li>Aleatoric = data noise (irreducible); epistemic = model ignorance (ensembles, MC dropout).</li>\n<li>Conformal: \\(s = 1 - \\hat p(\\text{true})\\); \\(\\hat q\\) = \\(\\lceil(n+1)(1-\\alpha)\\rceil\\)-th smallest; set \\(= \\{y: 1-\\hat p(y) \\le \\hat q\\}\\); coverage \\(\\ge 1-\\alpha\\) (marginal, exchangeability).</li>\n</ul>\n<h3>Privacy</h3>\n<ul>\n<li>Why it matters: medical data are <strong>highly sensitive and personal</strong>. Ethical trio: privacy and security, bias, automation/job displacement (\"all of the above\").</li>\n<li>Federated learning: data stay local, weights travel; FedAvg \\(w = \\sum (n_k/n) w_k\\). Limits: non-IID, gradient leakage.</li>\n<li>\\(\\varepsilon\\)-DP: \\(P[M(D)\\in S] \\le e^\\varepsilon P[M(D')\\in S]\\). Laplace scale \\(b = \\Delta f/\\varepsilon\\). Smaller \\(\\varepsilon\\) = more privacy, more noise; budgets add.</li>\n<li>Randomised response (coin): \\(\\varepsilon = \\ln 3\\); \\(\\pi = 2(\\text{yes rate} - 0.25)\\).</li>\n<li>Re-identification: ZIP + sex + birth date ≈ 87% unique (Sweeney). HIPAA (US), GDPR special categories (EU).</li>\n</ul>\n",
  "answerGuides": {
    "1402-089": {
      "correct": 3,
      "keyPoints": [
        "Decision trees and linear regression are intrinsically interpretable (glass-box) models",
        "A deep neural network has many interacting non-linear weights and is the standard example of a black box",
        "An SVM is interpretable only in its linear form; with a neural network among the options, the network is the best answer"
      ],
      "model": "<p><strong>D (neural network) is correct.</strong> A neural network passes every input through layers of weighted sums and non-linear activations, so the effect of one feature depends on all the others and is spread over thousands to millions of parameters. No human can read the reason for a prediction from the weights; explaining it requires post-hoc methods such as SHAP or Grad-CAM. It is the textbook \"black box\".</p>\n<p><strong>A (decision tree)</strong> is interpretable: a prediction is a readable path of if-then splits (for a reasonably shallow tree). <strong>B (linear regression)</strong> is interpretable: each coefficient is the change in the prediction per unit change in a feature, holding the others fixed. <strong>C (SVM)</strong> is the ambiguous option: a linear SVM has a weight vector that can be read like regression coefficients, while a kernel (for example RBF) SVM is hard to interpret. Because the question wants one model that is <em>not</em> explainable and a neural network is offered, the network is the clearly intended answer; the SVM sits in between.</p>",
      "mistakes": [
        "Choosing SVM because kernels feel opaque, overlooking that the neural network is the canonical black box",
        "Thinking any machine-learning model is a black box, including trees and regression"
      ],
      "lessons": [
        "m11-l01"
      ]
    },
    "1403-102": {
      "correct": 1,
      "keyPoints": [
        "Medical data are highly sensitive and personal (diagnoses, mental health, genetics)",
        "Disclosure can cause stigma, discrimination and harm, and cannot be undone",
        "This is why health data are specially protected (HIPAA, GDPR) and why privacy-preserving AI (federated learning, differential privacy) exists"
      ],
      "model": "<p><strong>B is correct: medical data is highly sensitive and personal.</strong> Health records reveal diagnoses, mental-health history, sexual and reproductive health and genetic information. Exposure can lead to stigma and discrimination (for example in employment or insurance) and, unlike a password, cannot be reset. AI multiplies the risk: training needs large datasets that are copied and shared, and trained models can leak information about the patients they were trained on. That is why privacy is a central ethical and legal concern.</p>\n<p><strong>A</strong> (AI systems often malfunction and lose data) is not the reason; data loss is a reliability issue, and AI systems do not characteristically lose data. <strong>C</strong> (expensive to maintain) is about cost, not privacy. <strong>D</strong> (medical data is not useful for AI) is false: medical data are exactly what medical AI is trained on, which is why protecting them matters.</p>",
      "mistakes": [
        "Picking a plausible-sounding technical failure (A) instead of the reason privacy matters",
        "Confusing privacy with cost or reliability"
      ],
      "lessons": [
        "m11-l08"
      ]
    },
    "1403-112": {
      "correct": 3,
      "keyPoints": [
        "Data privacy and security: AI needs large amounts of sensitive patient data",
        "Algorithm bias: models can perform worse for under-represented groups",
        "Automation of tasks: raises job displacement, deskilling and accountability questions",
        "All three are standard ethical concerns of healthcare AI, so 'All of the above'"
      ],
      "model": "<p><strong>D (all of the above) is correct.</strong> Each listed item is a recognised ethical concern of developing and deploying AI in healthcare:</p>\n<ul>\n<li><strong>Data privacy and security</strong>: models are trained on large volumes of highly sensitive patient data that must be protected from misuse, breaches and re-identification.</li>\n<li><strong>Algorithm bias</strong>: models trained on unrepresentative or historically biased data can systematically under-serve some groups (for example, the cost-as-need algorithm studied by Obermeyer and colleagues in 2019).</li>\n<li><strong>Automation of tasks</strong>: replacing human tasks raises concerns about job displacement, deskilling, over-reliance on automation and who is accountable for errors.</li>\n</ul>\n<p>The 1404 reading passage lists the same trio (\"data privacy, algorithmic bias, and the potential displacement of jobs\"). Choosing any single option would ignore the other two valid concerns. One could argue that \"automation of tasks\" is a benefit rather than an ethical concern in itself, but its consequences (job displacement, deskilling, accountability) are standard ethical issues, so \"all of the above\" remains the best answer.</p>",
      "mistakes": [
        "Picking only privacy (A) or only bias (B) when the item clearly invites a combined answer",
        "Treating automation as purely a benefit and so rejecting D"
      ],
      "lessons": [
        "m11-l01"
      ]
    },
    "1403-113": {
      "correct": 2,
      "keyPoints": [
        "XAI makes the reasons behind AI decisions understandable to humans (interpretability)",
        "Interpretability supports clinician trust, validation, error and bias detection, and accountability",
        "XAI does not reduce human involvement; it supports it"
      ],
      "model": "<p><strong>C is correct: it improves the interpretability of AI decisions.</strong> Explainable AI methods (interpretable models, SHAP, LIME, saliency maps, Grad-CAM) show which features or image regions drove a prediction. In medicine this lets clinicians judge whether the reasoning is plausible, catch errors and shortcut learning, detect bias, explain decisions to patients and meet regulatory expectations.</p>\n<p><strong>A</strong> (makes models more complex) is wrong: XAI aims at understanding, and intrinsically interpretable models are often simpler. <strong>B</strong> (reduces the need for human intervention) is the opposite of its purpose: XAI is designed to keep a human in the loop who can check and override the model. <strong>D</strong> (increases computational cost) can be a side effect (computing SHAP values takes time), but it is a cost, not an advantage.</p>",
      "mistakes": [
        "Choosing B by assuming any AI technique aims to replace humans",
        "Confusing a side effect (extra computation) with the purpose"
      ],
      "lessons": [
        "m11-l01"
      ]
    },
    "1404-119": {
      "correct": 1,
      "keyPoints": [
        "The passage: training AI on diverse datasets is crucial to avoid biases that could disproportionately affect minority groups",
        "The concern for minority groups is algorithmic bias; its remedy is varied, representative data",
        "Security measures answer the privacy concern; job displacement is the automation concern"
      ],
      "model": "<p><strong>B is correct: using varied datasets to help prevent biased algorithms.</strong> The passage lists three ethical concerns (data privacy, algorithmic bias and job displacement) and gives a remedy for each. For bias it says: \"Ensuring that AI systems are trained on diverse datasets is crucial to avoid biases that could disproportionately affect minority groups.\" The concern about affecting minority groups is therefore algorithmic bias, and what it requires is diverse (varied) training data. (The option's wording \"bias algorithms\" is ungrammatical, but its meaning is clear: biased algorithms.)</p>\n<p><strong>A</strong> (security measures to safeguard patient communication) matches the privacy concern (\"robust cyber-security measures are essential to protect sensitive patient information\"), not the minority-group concern. <strong>C</strong> (protecting such groups against job displacement) mixes the minority-group wording with the separate automation concern. <strong>D</strong> (undermining healthcare issues proportionately) is meaningless here and borrows the word \"disproportionately\" from the passage as a lure.</p>",
      "mistakes": [
        "Matching the wrong remedy to the concern (security for bias)",
        "Choosing D because it echoes a word from the passage"
      ],
      "lessons": [
        "m11-l04"
      ]
    }
  }
});
