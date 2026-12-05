AIM.registerModule({
  "id": "m03",
  "title": "Core machine learning concepts",
  "summary": "What machine learning is and how a model learns from examples: the learning paradigms and their loss functions, gradient descent and its stochastic variants, model capacity and the VC dimension, the bias-variance trade-off, overfitting and underfitting, regularization, and honest hyperparameter tuning with cross-validation. These ideas sit under every later module, and the bias-variance and overfitting family has been asked in all five past papers.",
  "objectives": [
    "Distinguish AI, machine learning and deep learning, and name the learning paradigm from the data available",
    "Choose a loss for the task and compute mean squared error and binary cross-entropy for small examples",
    "Run gradient descent by hand, explain the learning rate, and compare batch, stochastic and mini-batch updates",
    "Count hypotheses and find the VC dimension of simple classes (lines, rectangles, quadratic feature maps)",
    "Decompose expected error into noise, bias and variance, and predict how complexity, data size, k in kNN and averaging change each part",
    "Diagnose overfitting and underfitting from train/validation errors and learning curves, and choose a remedy that targets the actual problem",
    "Compute one-feature ridge and lasso estimates and explain shrinkage, sparsity and the prior view of regularization",
    "Tune hyperparameters with validation data or cross-validation, and use nested cross-validation to report unbiased performance"
  ],
  "lessons": [
    {
      "id": "m03-l01",
      "title": "What machine learning is: learning from examples",
      "minutes": 30,
      "topics": [
        "ML-01"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> These are definition questions: name the learning paradigm from the data you have, match a loss to the task, and say what generalization means. Essentials: labels \\((x, y)\\) mean supervised; inputs only mean unsupervised; a few labels plus many unlabeled cases mean semi-supervised; targets made from the data itself mean self-supervised; rewards mean reinforcement learning. Classifiers use cross-entropy, \\(-[y\\ln p + (1-y)\\ln(1-p)]\\). Tiny example: a true case given \\(p = 0.9\\) costs \\(-\\ln 0.9 = 0.105\\); a non-case given \\(p = 0.9\\) costs \\(-\\ln 0.1 = 2.303\\). Common trap: kNN is an ordinary supervised classifier (not unsupervised, not semi-supervised); k-means is the unsupervised one. Past questions: 1403-101, 1403-109, 1403-071, 1402-076, 1402-077, 1403-075, 1404-078. No lab here: these are vocabulary questions.</p>\n</div>\n\n<p><strong>Goals.</strong> By the end of this lesson you can:</p>\n<ul>\n<li>place a method inside artificial intelligence, machine learning or deep learning;</li>\n<li>name the learning paradigm from the data you have: supervised, unsupervised, semi-supervised, self-supervised or reinforcement learning;</li>\n<li>match a loss function to the task and compute binary cross-entropy by hand;</li>\n<li>say precisely what generalization means and why it is the real goal.</li>\n</ul>\n<p><strong>Before you start.</strong> Probabilities as used in <a href=\"#/l/m00-l04\">m00-l04</a>, and the natural logarithm \\(\\ln\\). Nothing else.</p>\n\n<p>You learned to read ECGs much the way a machine learns: not from a rulebook alone, but from thousands of tracings, each checked against the right answer by a senior colleague, until you could read a tracing you had never seen. Machine learning makes that process explicit: show a computer many <em>examples</em> with their answers, let it adjust itself until its answers match, then judge it on <em>new</em> examples.</p>\n\n<h2>Rules versus learning</h2>\n<p>A traditional program follows rules that a person wrote down. Early medical expert systems such as MYCIN (Stanford, 1970s) encoded hundreds of if-then rules about bacterial infections, written by specialists. The computer reasoned with the rules, but it never changed them.</p>\n<p>A learning program is given examples instead of rules. For a model that predicts acute kidney injury, nobody writes the rule: the algorithm is shown thousands of admissions (age, creatinine trend, drugs, blood pressure) together with what actually happened, and it finds a rule that maps the inputs to the outcome. A description often attributed to Arthur Samuel (1959) captures the difference: machine learning gives computers the ability to learn <em>without being explicitly programmed</em>.</p>\n<div class=\"callout key\">\n<p>Rules in a classic program are written by people; a machine-learning model's rule is <em>estimated from data</em>. That is why the quality and representativeness of the data matter as much as the algorithm.</p>\n</div>\n\n<h2>AI, machine learning and deep learning</h2>\n<p>The three terms are nested, not competing:</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 270\" role=\"img\" aria-label=\"Three nested boxes: artificial intelligence contains machine learning, which contains deep learning\">\n  <rect x=\"8\" y=\"8\" width=\"624\" height=\"254\" rx=\"18\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"28\" y=\"36\" font-weight=\"700\" fill=\"currentColor\">Artificial intelligence</text>\n  <text x=\"28\" y=\"57\" font-size=\"13\" fill=\"currentColor\">Any technique for tasks that need intelligence, e.g. a rule-based expert system</text>\n  <rect x=\"28\" y=\"74\" width=\"584\" height=\"170\" rx=\"14\" fill=\"none\" stroke=\"var(--accent)\"/>\n  <text x=\"48\" y=\"100\" font-weight=\"700\" fill=\"currentColor\">Machine learning</text>\n  <text x=\"48\" y=\"121\" font-size=\"13\" fill=\"currentColor\">Rules estimated from data, e.g. a random forest for readmission risk</text>\n  <rect x=\"48\" y=\"138\" width=\"544\" height=\"88\" rx=\"12\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <text x=\"68\" y=\"164\" font-weight=\"700\" fill=\"currentColor\">Deep learning</text>\n  <text x=\"68\" y=\"186\" font-size=\"13\" fill=\"currentColor\">Many-layered neural networks that learn their own features from raw inputs,</text>\n  <text x=\"68\" y=\"206\" font-size=\"13\" fill=\"currentColor\">e.g. a network grading retinal photographs for diabetic retinopathy</text>\n</svg>\n<figcaption>Every deep-learning model is a machine-learning model, and every machine-learning model is AI; the reverse is not true.</figcaption>\n</figure>\n<table class=\"data\">\n<thead><tr><th>Term</th><th>What it means</th><th>Medical example</th></tr></thead>\n<tbody>\n<tr><td><strong>Artificial intelligence</strong></td><td>Any technique that makes a computer do tasks we associate with intelligence: reasoning with rules, searching, planning, understanding language, learning</td><td>A rule-based expert system for antibiotic choice</td></tr>\n<tr><td><span class=\"term\" data-term=\"Machine learning\">Machine learning</span></td><td>AI methods that learn their behaviour from data rather than hand-written rules</td><td>A logistic regression or random forest predicting 30-day readmission from tabular records</td></tr>\n<tr><td><span class=\"term\" data-term=\"Deep learning\">Deep learning</span></td><td>Machine learning with neural networks of many layers, which learn useful features directly from raw inputs such as pixels, waveforms or text</td><td>A convolutional network reading retinal photographs or chest radiographs</td></tr>\n</tbody>\n</table>\n<p>\"Neural network\" names a model family, not a way of learning: the same network can be trained in any of the ways described next.</p>\n\n<h2>The vocabulary of a learning problem</h2>\n<ul>\n<li><strong>Example</strong> (instance, sample): one unit of data, such as one admission, one ECG or one image.</li>\n<li><strong>Features</strong> (inputs, predictors, \\(x\\)): what the model sees, such as age, lactate and heart rate.</li>\n<li><strong>Label</strong> (target, outcome, \\(y\\)): the answer to be predicted, such as sepsis within 24 hours, yes or no.</li>\n<li><strong>Model</strong> (hypothesis): the function \\(\\hat{y} = f(x)\\) that turns features into a prediction. Its adjustable numbers are its <strong>parameters</strong>.</li>\n<li><strong>Training</strong>: adjusting the parameters so that the predictions \\(\\hat{y}\\) match the labels \\(y\\) on the training examples, as measured by a <strong>loss function</strong>.</li>\n</ul>\n\n<h2>Ways to learn: what data do you have?</h2>\n<p>The paradigm is decided by the data available, not by the name of the algorithm:</p>\n<table class=\"data\">\n<thead><tr><th>Paradigm</th><th>What you have</th><th>What it learns</th><th>Medical example</th></tr></thead>\n<tbody>\n<tr><td><span class=\"term\" data-term=\"Supervised learning\">Supervised</span></td><td>Inputs <em>with</em> labels \\((x, y)\\)</td><td>A mapping \\(x \\to y\\) that predicts the label of new inputs</td><td>Predicting malignancy from biopsy-confirmed mammograms</td></tr>\n<tr><td><span class=\"term\" data-term=\"Unsupervised learning\">Unsupervised</span></td><td>Inputs only</td><td>Structure: groups (clustering), a few summary dimensions, outliers</td><td>k-means grouping patients with asthma into subtypes from symptoms and laboratory values</td></tr>\n<tr><td><span class=\"term\" data-term=\"Semi-supervised learning\">Semi-supervised</span></td><td>A few labeled and many unlabeled inputs</td><td>A predictive model that also exploits the unlabeled inputs</td><td>2,000 radiologist-labeled chest radiographs plus 48,000 unlabeled ones</td></tr>\n<tr><td><span class=\"term\" data-term=\"Self-supervised learning\">Self-supervised</span></td><td>Unlabeled inputs, from which training targets are made automatically</td><td>General-purpose features, by solving a \"pretext\" task such as predicting a hidden part of the input</td><td>Pretraining an image model to fill in masked patches of CT slices</td></tr>\n<tr><td><span class=\"term\" data-term=\"Reinforcement learning\">Reinforcement</span></td><td>An environment that returns rewards for actions</td><td>A policy: which action to take in each situation to maximise long-term reward</td><td>Research on learning fluid and vasopressor strategies for sepsis from ICU records</td></tr>\n</tbody>\n</table>\n<p>Supervised learning comes in two kinds. In <strong>regression</strong> the label is a number (serum potassium tomorrow, length of stay); in <strong>classification</strong> it is a category (sepsis or not; benign, atypical or malignant).</p>\n<h3>Semi-supervised methods named in the exam</h3>\n<ul>\n<li><strong>Self-training</strong> and <strong>pseudo-labeling</strong>: train on the labeled cases, predict the unlabeled ones, add the most confident predictions as if they were real labels, retrain, repeat.</li>\n<li><strong>Label propagation</strong>: connect all cases, labeled and unlabeled, in a similarity graph and let the known labels spread to their neighbours.</li>\n</ul>\n<p>k-nearest neighbours (kNN) is <em>not</em> on this list. It is an ordinary supervised classifier: a new case takes the majority label of its k most similar labeled cases.</p>\n<h3>Self-supervised pretext tasks</h3>\n<p>The trick is that the target is part of the data itself. Hide a region of an image and ask the network to paint it back (inpainting); remove the colour and ask for it back (colorization); add noise to a recording and ask for the clean version (enhancement or denoising); hide a word and ask for it (masked language modelling). The features learned this way are then fine-tuned, with a small labeled set, for the clinical task. Detecting cancer from genetic data is not self-supervised, because the label (cancer or not) comes from pathology, outside the data.</p>\n<div class=\"callout clinical\">\n<p>Labels are the expensive part of medical AI: every label costs a pathologist's, radiologist's or coder's time, and outcome labels can need months of follow-up. Semi- and self-supervised learning exist largely to get more out of the unlabeled data that hospitals hold in huge quantities.</p>\n</div>\n\n<h2>How a model is scored: loss functions</h2>\n<p>Training needs one number that says how wrong the model is. That number is the <strong>loss</strong>, and the right loss depends on the task.</p>\n<ul>\n<li><strong>Regression</strong>: the squared error \\((y - \\hat{y})^2\\), averaged over examples as the <strong>mean squared error</strong> (MSE). Predicting a potassium of 4.0 when the true value is 5.0 costs \\((5.0 - 4.0)^2 = 1.0\\); missing by 2.0 costs 4.0, so large misses are punished more than proportionally.</li>\n<li><strong>Classification</strong>: the <span class=\"term\" data-term=\"Cross-entropy\">cross-entropy</span> (log loss), which scores the probability the model gave to the true class.</li>\n</ul>\n<div class=\"callout math\">\n<p>For a binary label \\(y \\in \\{0, 1\\}\\) and a predicted probability \\(p = P(y = 1)\\), the binary cross-entropy is</p>\n\\[ \\ell(y, p) = -\\big[\\, y \\ln p + (1 - y) \\ln (1 - p) \\,\\big]. \\]\n<p>Only one term survives: if \\(y = 1\\) the loss is \\(-\\ln p\\); if \\(y = 0\\) it is \\(-\\ln (1 - p)\\). With \\(K\\) classes and one-hot labels \\(y_k\\), the loss is \\(-\\sum_{k=1}^{K} y_k \\ln p_k\\): minus the log of the probability given to the correct class. The training cost is the average (or the sum) over all examples.</p>\n</div>\n<div class=\"callout example\">\n<p>A sepsis model outputs probabilities for three patients:</p>\n<table class=\"data\">\n<thead><tr><th>Patient</th><th class=\"num\">True label</th><th class=\"num\">Predicted probability of sepsis</th><th class=\"num\">Loss</th></tr></thead>\n<tbody>\n<tr><td>A</td><td class=\"num\">1</td><td class=\"num\">0.9</td><td class=\"num\">\\(-\\ln 0.9 = 0.105\\)</td></tr>\n<tr><td>B</td><td class=\"num\">1</td><td class=\"num\">0.6</td><td class=\"num\">\\(-\\ln 0.6 = 0.511\\)</td></tr>\n<tr><td>C</td><td class=\"num\">0</td><td class=\"num\">0.9</td><td class=\"num\">\\(-\\ln (1 - 0.9) = -\\ln 0.1 = 2.303\\)</td></tr>\n</tbody>\n</table>\n<p>Mean cross-entropy \\(= (0.105 + 0.511 + 2.303)/3 = 0.973\\). Patient C, a confident false alarm, contributes most of it: cross-entropy punishes being confidently wrong far more than being hesitantly right.</p>\n</div>\n<p>Cross-entropy is the negative log-likelihood of a model that outputs class probabilities, so minimizing it is maximum-likelihood fitting, and with a sigmoid or softmax output its gradient is simply \\(p - y\\). That is why exams pair cross-entropy with <em>classifiers</em>, not with regression (which predicts a number), clustering (no labels) or reinforcement learning (which maximizes reward).</p>\n\n<h2>The real goal: generalization</h2>\n<p>A model is useful only if it works on patients it has never seen. <span class=\"term\" data-term=\"Generalization\">Generalization</span> is exactly that: how well a trained model performs on new, unseen data from the same population. It is estimated on a <strong>test set</strong> that plays no part in training.</p>\n<p>The difference between performance on the training data and on new data is the <strong>generalization gap</strong>. A model with 99% training accuracy and 70% test accuracy has a 29-point gap: it has learned the quirks of its training patients rather than the disease. Lesson <a href=\"#/l/m03-l06\">m03-l06</a> treats this overfitting in detail.</p>\n<div class=\"callout pitfall\">\n<p>Two classic confusions. First, <strong>kNN</strong> is supervised (it votes with labeled neighbours), while <strong>k-means</strong> is unsupervised (it groups unlabeled cases into k clusters). Second, a validation set used to choose settings is no longer \"new\" once you have chosen with it; the honest estimate of generalization comes from data used once, at the end (lesson <a href=\"#/l/m03-l08\">m03-l08</a>).</p>\n</div>\n<div class=\"callout exam\">\n<p>The papers test this lesson with definition questions, several in the English section: what machine learning is (1403-101), the goal of supervised learning (1403-109), which algorithm is unsupervised (1403-071), which method is <em>not</em> semi-supervised (1402-076), which problem is <em>not</em> self-supervised (1402-077), which model cross-entropy suits (1403-075) and what generalization means (1404-078). Options are labelled A, B, C and D. Read \"NOT\" questions twice: three options share a category and the odd one out is the answer.</p>\n</div>\n<details class=\"deep\"><summary>Go deeper: how large language models use self-supervision</summary>\n<p>Large language models are pretrained with a self-supervised task: predict the next token (or a masked token) from its context. No human labels are needed because the text itself supplies the answers. The pretrained model is then adapted with much smaller sets of labeled examples and human feedback. The same recipe, self-supervised pretraining followed by supervised fine-tuning, is increasingly used for medical images, ECGs and health-record sequences; the generative and language-model modules return to it.</p>\n</details>\n",
      "keyPoints": [
        "AI contains machine learning, which contains deep learning: ML estimates its rules from data, and deep learning uses many-layered neural networks that learn features from raw inputs",
        "Supervised learning uses labeled pairs (x, y): regression when y is a number, classification when y is a category",
        "Unsupervised learning has inputs only and finds structure; k-means clustering is the classic example (kNN, by contrast, is supervised)",
        "Semi-supervised learning adds many unlabeled cases to a few labeled ones: self-training, pseudo-labeling, label propagation",
        "Self-supervised learning manufactures targets from the data itself (inpainting, colorization, denoising, masked words); reinforcement learning learns a policy from rewards",
        "MSE suits regression; cross-entropy, −[y ln p + (1 − y) ln(1 − p)], suits classifiers and punishes confident wrong predictions heavily",
        "Generalization is performance on new, unseen data from the same population; training minus test performance is the generalization gap"
      ],
      "videos": [
        {
          "id": "Gv9_4yMHFhI",
          "note": "Core: what machine learning is in plain terms, and why models are judged on separate testing data."
        },
        {
          "id": "mbyG85GZ0PI",
          "note": "Deep dive: Abu-Mostafa's formal learning problem and the types of learning (supervised, unsupervised, reinforcement)."
        },
        {
          "id": "vof7x8r_ZUA",
          "note": "Medical: MIT's opening lecture on what makes machine learning for healthcare different."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "A hospital has 50,000 chest radiographs, of which only 2,000 carry a radiologist's label. A team trains a classifier on the 2,000, uses it to predict the other 48,000, keeps the most confident predictions as extra labels and retrains. What is this?",
          "options": [
            "Unsupervised clustering",
            "Semi-supervised self-training (pseudo-labeling)",
            "Reinforcement learning",
            "Ordinary supervised learning on 2,000 images"
          ],
          "answer": 1,
          "explain": "Labeled and unlabeled images are both used, and the model's own confident predictions become new labels: that is self-training, also called pseudo-labeling, a semi-supervised method. It is not purely supervised because the 48,000 unlabeled images change the final model."
        },
        {
          "type": "multi",
          "q": "Which of these are self-supervised pretext tasks? (choose all that apply)",
          "options": [
            "Predicting masked words in clinical notes",
            "Colorizing grayscale histology images",
            "Predicting the biopsy result of a skin lesion from its photograph",
            "Predicting which of four rotations was applied to a radiograph"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "In each correct option the target is generated from the data itself: the hidden word, the removed colour, the rotation we applied. The biopsy result is an external label from pathology, so predicting it is supervised learning."
        },
        {
          "type": "tf",
          "q": "k-nearest neighbours is an unsupervised algorithm, because it has no separate training phase.",
          "answer": false,
          "explain": "kNN needs labeled training cases: a new case takes the majority label of its k nearest labeled neighbours, so it is supervised. Having no explicit training phase (\"lazy learning\") does not make it unsupervised. The unsupervised algorithm with a k in its name is k-means."
        },
        {
          "type": "numeric",
          "q": "A classifier gives a probability of 0.8 for sepsis to a patient who does have sepsis. What is the binary cross-entropy loss for this patient? (natural log, three decimals)",
          "answer": 0.223,
          "tolerance": 0.005,
          "explain": "With \\(y = 1\\) only the first term survives: \\(-\\ln 0.8 = 0.223\\)."
        },
        {
          "type": "mcq",
          "q": "Which single prediction gives the largest cross-entropy loss?",
          "options": [
            "Probability of sepsis 0.8, patient has sepsis",
            "Probability of sepsis 0.5, patient has sepsis",
            "Probability of sepsis 0.8, patient does not have sepsis",
            "Probability of sepsis 0.2, patient does not have sepsis"
          ],
          "answer": 2,
          "explain": "The losses are \\(-\\ln 0.8 = 0.223\\), \\(-\\ln 0.5 = 0.693\\), \\(-\\ln(1 - 0.8) = -\\ln 0.2 = 1.609\\) and \\(-\\ln(1 - 0.2) = 0.223\\). The confident wrong prediction costs the most."
        },
        {
          "type": "mcq",
          "q": "An expert system recommends antibiotics using several hundred if-then rules written by infectious-disease specialists. It never updates its rules from data. It is best described as:",
          "options": [
            "Deep learning",
            "Machine learning, but not deep learning",
            "Artificial intelligence, but not machine learning",
            "Reinforcement learning"
          ],
          "answer": 2,
          "explain": "Rule-based reasoning is a classic branch of AI, but nothing is learned from data, so it is not machine learning (and therefore not deep learning or reinforcement learning either)."
        }
      ],
      "examQuestions": [
        "1403-101",
        "1403-109",
        "1403-071",
        "1402-076",
        "1402-077",
        "1403-075",
        "1404-078"
      ]
    },
    {
      "id": "m03-l02",
      "title": "Capacity: counting hypotheses and the VC dimension",
      "minutes": 40,
      "topics": [
        "ML-01",
        "ML-03"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Capacity questions ask you to count classifiers, find a VC dimension, count the features inside a kernel, or pick a model size for a small sample. Essentials: with \\(N\\) possible inputs there are \\(2^N\\) yes/no classifiers, each stored in \\(N\\) bits; \\(d_{VC}\\) is the largest number of points that <em>some</em> arrangement lets the model label in every possible way (a line in the plane 3, an axis-aligned rectangle 4, a hyperplane in \\(d\\) dimensions \\(d + 1\\)); aim for \\(N \\ge 10\\,d_{VC}\\). Tiny example: \\(2 \\times 2\\) black-and-white images give \\(2^4 = 16\\) inputs, so \\(2^{16} = 65{,}536\\) classifiers. Common trap: three points on one line cannot be shattered by lines, yet \\(d_{VC} = 3\\), because a triangle of three points can. Past questions: 1401-072, 1401-059, 1400-068, 1400-061. Lab, 3 minutes: with 10 patients below, move the degree from 1 to 9; test error is lowest at degree 3 (0.514) and explodes at degree 9.</p>\n</div>\n\n<p><strong>Goals.</strong> By the end of this lesson you can:</p>\n<ul>\n<li>count the possible classifiers on a finite input space, and the bits needed to store one;</li>\n<li>prove a VC dimension by shattering, for thresholds, intervals, lines and rectangles;</li>\n<li>count the features hidden inside a polynomial kernel;</li>\n<li>choose a model size that matches the number of training examples.</li>\n</ul>\n<p><strong>Before you start.</strong> Lesson <a href=\"#/l/m03-l01\">m03-l01</a>; powers and logarithms (\\(2^{10} \\approx 10^3\\), \\(256 = 2^8\\)).</p>\n\n<p>A model family is a menu of candidate rules, and learning means picking one item from the menu using the data. How rich the menu is, its <span class=\"term\" data-term=\"Capacity\">capacity</span>, is the most important dial in machine learning. Too poor a menu cannot express the truth (underfitting); too rich a menu almost always contains some rule that fits the training data by luck (overfitting). This lesson makes \"richness\" countable.</p>\n\n<h2>The hypothesis space</h2>\n<p>The <span class=\"term\" data-term=\"Hypothesis space\">hypothesis space</span> \\(\\mathcal{H}\\) is the set of all functions a model can represent. \"Troponin above a cut-off \\(t\\) means myocardial infarction\" is a hypothesis space with one parameter, \\(t\\): a tiny menu. \"All straight lines through a scatter plot\" has two parameters. A ten-layer neural network with millions of weights is an enormous menu. Training picks the member of \\(\\mathcal{H}\\) that fits the data best.</p>\n\n<h2>How many classifiers exist at all?</h2>\n<p>Suppose the inputs can only take a finite number \\(N\\) of different values. A yes/no classifier is then just a lookup table with one bit (yes or no) for each possible input, so:</p>\n<ul>\n<li>storing an arbitrary classifier takes \\(N\\) bits;</li>\n<li>there are \\(2^N\\) different classifiers.</li>\n</ul>\n<div class=\"callout example\">\n<p><strong>Tiny images.</strong> Take black-and-white images of \\(2 \\times 2\\) pixels. Each pixel has 2 values, so there are \\(2^4 = 16\\) possible images. A classifier stores one bit per image: 16 bits, and there are \\(2^{16} = 65{,}536\\) possible classifiers.</p>\n<p><strong>Exam-sized images (1401-072).</strong> A colour image of \\(64 \\times 64\\) pixels with 3 channels holds \\(3 \\times 64 \\times 64 = 12{,}288\\) numbers, each taking 256 values. The number of possible images is therefore \\(N = 256^{3 \\times 64 \\times 64} = 256^{12288} = 2^{98304}\\), a number with 29,593 digits. Storing an arbitrary animal-versus-human mapping needs that many bits, \\(256^{3\\times64\\times64}\\), and the number of possible mappings is \\(2^N\\).</p>\n</div>\n<div class=\"callout key\">\n<p>No dataset will ever contain more than a vanishing fraction of all possible inputs. Learning is possible only because we <em>restrict</em> the hypothesis space (an inductive bias, such as \"the boundary is smooth\" or \"the effect is linear\") and assume that new cases come from the same population as the old ones.</p>\n</div>\n\n<h2>Shattering and the VC dimension</h2>\n<p>For classifiers with continuous inputs, counting functions is useless (there are infinitely many). Vapnik and Chervonenkis measured capacity differently: how many points can the model label in <em>every</em> possible way?</p>\n<ul>\n<li>A hypothesis space <span class=\"term\" data-term=\"Shattering\">shatters</span> a set of \\(n\\) points if, for each of the \\(2^n\\) ways of labeling them positive or negative, some hypothesis in the space produces exactly that labeling.</li>\n<li>The <span class=\"term\" data-term=\"VC dimension\">VC dimension</span> \\(d_{VC}\\) is the largest \\(n\\) for which <em>some</em> set of \\(n\\) points can be shattered.</li>\n</ul>\n<p>So a proof that \\(d_{VC} = n\\) always has two halves: (1) exhibit one arrangement of \\(n\\) points that is shattered; (2) show that <em>no</em> arrangement of \\(n + 1\\) points can be shattered.</p>\n<table class=\"data\">\n<thead><tr><th>Hypothesis space</th><th class=\"num\">\\(d_{VC}\\)</th><th>Why one more point fails</th></tr></thead>\n<tbody>\n<tr><td>Threshold on a line: positive if \\(x \\ge t\\)</td><td class=\"num\">1</td><td>Two points: left \\(+\\), right \\(-\\) is impossible</td></tr>\n<tr><td>Interval on a line: positive if \\(a \\le x \\le b\\)</td><td class=\"num\">2</td><td>Three points: \\(+, -, +\\) is impossible</td></tr>\n<tr><td>Line (half-plane) in 2-D</td><td class=\"num\">3</td><td>Four points: an \"XOR\" labeling (or an inner point against the outer three) is impossible</td></tr>\n<tr><td>Hyperplane in \\(d\\) dimensions (perceptron with bias)</td><td class=\"num\">\\(d + 1\\)</td><td>Any \\(d + 2\\) points have an impossible labeling (Radon's theorem)</td></tr>\n<tr><td>Axis-aligned rectangle in 2-D, positive inside</td><td class=\"num\">4</td><td>Five points: four extremes \\(+\\), a remaining point \\(-\\)</td></tr>\n<tr><td>Sign of a quadratic polynomial in \\(d\\) dimensions</td><td class=\"num\">\\(\\tfrac{(d+1)(d+2)}{2}\\)</td><td>One point more than the number of independent features</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p><strong>Axis-aligned rectangles (1401-059).</strong> <em>Four points can be shattered:</em> place them like a diamond (left, right, top, bottom). For any labeling, draw the smallest rectangle around the positive points; because each point is the extreme one in its own direction, that rectangle never reaches a negative point. All \\(2^4 = 16\\) labelings work.</p>\n<p><em>Five points cannot:</em> among any five points take the leftmost, rightmost, highest and lowest. That is at most four points, so one point is left over, and it lies inside their bounding box. Label the four extremes positive and the leftover point negative. Any rectangle containing the positives contains their bounding box, hence the negative point. So \\(d_{VC} = 4\\).</p>\n</div>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 262\" role=\"img\" aria-label=\"Left: four points in a diamond with a rectangle around two of them. Right: five points whose four extreme points enclose the fifth\">\n  <text x=\"155\" y=\"24\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"700\" fill=\"currentColor\">4 points: every labeling works</text>\n  <rect x=\"73\" y=\"48\" width=\"94\" height=\"94\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/>\n  <circle cx=\"85\" cy=\"130\" r=\"7\" fill=\"var(--accent)\"/>\n  <circle cx=\"155\" cy=\"60\" r=\"7\" fill=\"var(--accent)\"/>\n  <circle cx=\"225\" cy=\"130\" r=\"7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <circle cx=\"155\" cy=\"200\" r=\"7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"155\" y=\"232\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">e.g. left and top positive,</text>\n  <text x=\"155\" y=\"250\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">right and bottom negative</text>\n  <line x1=\"320\" y1=\"40\" x2=\"320\" y2=\"215\" stroke=\"currentColor\" stroke-opacity=\"0.3\"/>\n  <text x=\"485\" y=\"24\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"700\" fill=\"currentColor\">5 points: one labeling always fails</text>\n  <rect x=\"380\" y=\"55\" width=\"220\" height=\"150\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/>\n  <circle cx=\"380\" cy=\"130\" r=\"7\" fill=\"var(--accent)\"/>\n  <circle cx=\"600\" cy=\"120\" r=\"7\" fill=\"var(--accent)\"/>\n  <circle cx=\"480\" cy=\"55\" r=\"7\" fill=\"var(--accent)\"/>\n  <circle cx=\"500\" cy=\"205\" r=\"7\" fill=\"var(--accent)\"/>\n  <circle cx=\"490\" cy=\"128\" r=\"7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"508\" y=\"133\" font-size=\"14\" fill=\"currentColor\">−</text>\n  <text x=\"485\" y=\"232\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">any box around the four filled points</text>\n  <text x=\"485\" y=\"250\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">also contains the open (−) point</text>\n</svg>\n<figcaption>Filled circles are positive, open circles negative. A diamond of four points can be labeled in all 16 ways; with five points, the labeling on the right is impossible.</figcaption>\n</figure>\n<div class=\"callout pitfall\">\n<p>\"Some set\", not \"every set\". Three points on one straight line cannot be shattered by lines (the labeling \\(+, -, +\\) fails), yet the VC dimension of lines in the plane is still 3, because three points in a triangle <em>can</em> be shattered. Likewise four rectangle corners of a square cannot be shattered by axis-aligned rectangles (positive diagonal corners force the whole square), but the diamond can.</p>\n</div>\n\n<h2>Feature maps and kernels raise capacity</h2>\n<p>A linear classifier applied to transformed features \\(\\phi(x)\\) is as rich as the number of independent features. If the feature vector has \\(D\\) coordinates, one of them constant, the VC dimension is at most \\(D\\). A <span class=\"term\" data-term=\"Kernel\">kernel</span> lets a support vector machine work with such features without computing them: \\(K(x, x') = \\phi(x)^\\top \\phi(x')\\).</p>\n<div class=\"callout math\">\n<p>For two inputs, \\(x = (x_1, x_2)\\), the quadratic kernel expands as</p>\n\\[ (1 + x^\\top x')^2 = 1 + 2x_1x'_1 + 2x_2x'_2 + x_1^2x'^2_1 + x_2^2x'^2_2 + 2x_1x_2\\,x'_1x'_2, \\]\n<p>which is the dot product of \\(\\phi(x) = \\big(1,\\ \\sqrt{2}x_1,\\ \\sqrt{2}x_2,\\ x_1^2,\\ x_2^2,\\ \\sqrt{2}x_1x_2\\big)\\) with \\(\\phi(x')\\). Check with numbers: \\(x = (1, 2)\\), \\(x' = (3, 1)\\). The kernel gives \\((1 + 3 + 2)^2 = 36\\); the features give \\(1 + 6 + 4 + 9 + 4 + 12 = 36\\).</p>\n<p>In \\(d\\) dimensions the features are a constant, \\(d\\) linear terms, \\(d\\) squares and \\(\\tfrac{d(d-1)}{2}\\) cross products: \\(\\tfrac{(d+1)(d+2)}{2}\\) independent features in all (3, 6, 10 for \\(d = 1, 2, 3\\)). If the quadratic part is written as all \\(d^2\\) ordered products \\(x_ix_j\\), counting \\(x_1x_2\\) and \\(x_2x_1\\) separately, the list has \\(1 + d + d^2\\) coordinates.</p>\n</div>\n<p>Question 1400-068 asks for the \"maximum\" VC dimension of this learner. Its options are built on the \\(1 + d + d^2\\) count, an upper bound; the exact value \\(\\tfrac{(d+1)(d+2)}{2}\\) is smaller for \\(d \\ge 2\\) because duplicated products add no freedom, and it is not offered. The worked solution below shows why only \\(d^2 + d + 1\\) works as a bound for every \\(d\\).</p>\n\n<h2>Matching the model to the data</h2>\n<p>Capacity has to be paid for with examples. A popular rule of thumb (Abu-Mostafa and colleagues, <em>Learning From Data</em>) asks for at least ten training examples per unit of VC dimension, \\(N \\ge 10\\, d_{VC}\\); for models that are linear in their parameters, \\(d_{VC}\\) is about the number of parameters.</p>\n<div class=\"callout clinical\">\n<p>Clinical prediction research uses the same idea under another name: <strong>events per variable</strong>. A long-standing rule asks for at least 10 outcome events per candidate predictor in a logistic regression (Peduzzi and colleagues, 1996); newer sample-size methods (Riley and colleagues) refine it. A cohort of 400 patients with 40 deaths therefore supports only about \\(40/10 = 4\\) candidate predictors, however many variables the database holds.</p>\n</div>\n<div class=\"callout example\">\n<p><strong>The degree-100 target (1400-061).</strong> The true relation is a polynomial of degree 100 in one feature, but only 10 training points exist. A polynomial of degree \\(q\\) has \\(q + 1\\) coefficients:</p>\n<ul>\n<li>degree 9 has 10 coefficients and passes exactly through all 10 points (training error 0);</li>\n<li>degrees 10 and 100 have more coefficients than points, so infinitely many polynomials fit the training data perfectly and the data cannot choose among them;</li>\n<li>degree 5 spends 6 coefficients on 10 points and still swings from sample to sample;</li>\n<li>degree 1 spends 2 coefficients, the closest to \\(N \\ge 10\\,d_{VC}\\).</li>\n</ul>\n<p>A simulation with 4,000 random degree-100 targets (scaled so that always predicting 0 scores 1) and 10 noiseless training points gave median test errors of about 0.85 for degree 1, 2.6 for degree 5 and several thousand for degree 10 (the high-degree values are heavy-tailed and change from run to run; the ordering does not). Choose the complexity your <em>data</em> can support, not the complexity of the truth.</p>\n</div>\n<div class=\"widget\" data-widget=\"fit-overfit\" data-opts='{\"n\": 10, \"noise\": 0.5, \"degree\": 1}'></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise: ten patients, ever more coefficients (question 1400-061).</strong> The lab opens with 10 training patients, degree 1 and measurement noise SD 0.5, so the noise floor (the best any model can do on new patients) is \\(0.5^2 = 0.250\\). Move the degree slider one step at a time and read the training and test errors.</p>\n<table class=\"data\">\n<thead><tr><th class=\"num\">Degree</th><th class=\"num\">Training error</th><th class=\"num\">Test error</th></tr></thead>\n<tbody>\n<tr><td class=\"num\">1</td><td class=\"num\">0.251</td><td class=\"num\">0.588</td></tr>\n<tr><td class=\"num\">3</td><td class=\"num\">0.200</td><td class=\"num\">0.514</td></tr>\n<tr><td class=\"num\">5</td><td class=\"num\">0.068</td><td class=\"num\">2.881</td></tr>\n<tr><td class=\"num\">7</td><td class=\"num\">0.055</td><td class=\"num\">56.2</td></tr>\n<tr><td class=\"num\">9</td><td class=\"num\">0.002</td><td class=\"num\">9.5e+6</td></tr>\n</tbody>\n</table>\n<p>Expected: training error falls at every step, while test error is lowest at degree 3 (0.514) and then climbs. A degree-\\(q\\) polynomial has \\(q + 1\\) coefficients, so degree 9 has 10 coefficients for 10 patients: the curve passes through every training point (training error about 0.002; the lab keeps a tiny penalty of \\(10^{-10}\\) for numerical stability, so it never shows an exact 0) and its test error is in the millions. Now raise <em>Training patients</em> and compare degree 3 with degree 9: with more patients the high-degree curve calms down, which is the rule \\(N \\ge 10\\,d_{VC}\\) at work.</p>\n</div>\n<div class=\"callout exam\">\n<p>Four question types recur. Rectangles in the plane: \\(d_{VC} = 4\\) (1401-059). Kernel feature counting: expand the kernel and count coordinates (1400-068). Counting mappings: inputs \\(= (\\text{values})^{\\text{positions}}\\), bits \\(=\\) number of inputs (1401-072). Small samples: pick the simplest model when \\(N\\) is tiny, whatever the target (1400-061).</p>\n</div>\n<details class=\"deep\"><summary>Go deeper: parameters are not capacity, and the VC bound</summary>\n<p>The number of parameters is only a proxy. The one-parameter classifier \\(\\operatorname{sign}(\\sin(\\omega x))\\) has infinite VC dimension: for suitably placed points (for example \\(x_i = 10^{-i}\\)) a frequency \\(\\omega\\) can be found for every labeling, however many points there are. In the other direction, a Gaussian (RBF) kernel corresponds to infinitely many features, and support vector machines control its capacity through the margin rather than the feature count.</p>\n<p>Why VC dimension matters: with probability at least \\(1 - \\delta\\), the test error \\(E_{\\text{out}}\\) is at most the training error \\(E_{\\text{in}}\\) plus a penalty that grows with \\(d_{VC}\\) and shrinks roughly like \\(\\sqrt{d_{VC}\\ln N / N}\\). Finite VC dimension is what guarantees that a large enough sample makes training performance a trustworthy guide to test performance.</p>\n</details>\n",
      "keyPoints": [
        "With N possible inputs, a yes/no classifier is a table of N bits and there are 2^N classifiers; 64×64 RGB 8-bit images give N = 256^(3×64×64)",
        "VC dimension: the largest n for which some set of n points can be labeled in all 2^n ways (shattered)",
        "Proof pattern: show one shattered set of n points, then show no set of n + 1 points is shattered",
        "Standard values: threshold 1, interval 2, line in the plane 3, hyperplane in d dimensions d + 1, axis-aligned rectangle 4",
        "(1 + xᵀx′)² hides features 1, √2·x_i, x_i², √2·x_i·x_j: (d+1)(d+2)/2 independent, 1 + d + d² if ordered products are listed (the exam's 'maximum')",
        "Match capacity to data: N ≥ 10 × d_VC, the machine-learning cousin of 10 events per variable",
        "With 10 points and a degree-100 target, fit a straight line: complexity must follow the data, not the truth"
      ],
      "videos": [
        {
          "id": "mbyG85GZ0PI",
          "note": "Deep dive: the formal learning problem, including the hypothesis set the learner chooses from."
        },
        {
          "id": "zrEyxfl2-a8",
          "note": "Deep dive: Abu-Mostafa's bias-variance lecture, the companion to the VC view of generalization, with learning curves."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "How many bits are needed to store an arbitrary yes/no rule over all possible \\(3 \\times 3\\) black-and-white images?",
          "answer": 512,
          "tolerance": 0,
          "explain": "Each of 9 pixels has 2 values, so there are \\(2^9 = 512\\) possible images. The rule stores one bit per image: 512 bits (and there are \\(2^{512}\\) such rules)."
        },
        {
          "type": "mcq",
          "q": "What is the VC dimension of linear classifiers with a bias term (perceptrons) in 3-dimensional space?",
          "options": [
            "2",
            "3",
            "4",
            "9"
          ],
          "answer": 2,
          "explain": "Hyperplanes with bias in \\(d\\) dimensions have \\(d_{VC} = d + 1\\), so 4 in three dimensions: four points at the corners of a tetrahedron can be labeled in all 16 ways, but no five points can."
        },
        {
          "type": "tf",
          "q": "A hypothesis space that cannot shatter three points lying on one straight line must have a VC dimension below 3.",
          "answer": false,
          "explain": "The VC dimension needs only <em>some</em> set of \\(n\\) points to be shattered. Lines in the plane fail on three collinear points but shatter three points in a triangle, so their VC dimension is 3."
        },
        {
          "type": "numeric",
          "q": "How many independent features does the quadratic kernel \\((1 + x^\\top x')^2\\) correspond to when \\(d = 3\\)?",
          "answer": 10,
          "tolerance": 0,
          "explain": "One constant, 3 linear, 3 squares and 3 cross products: \\(1 + 3 + 3 + 3 = 10 = \\tfrac{(3+1)(3+2)}{2}\\). Listing all 9 ordered products instead would give \\(1 + 3 + 9 = 13\\), the \\(d^2 + d + 1\\) count."
        },
        {
          "type": "mcq",
          "q": "A cohort of 600 patients contains 60 deaths. Using the rule of at least 10 events per candidate predictor, how many candidate predictors can a logistic regression for death consider?",
          "options": [
            "6",
            "10",
            "60",
            "600"
          ],
          "answer": 0,
          "explain": "Events, not patients, limit the model: \\(60 / 10 = 6\\) candidate predictors."
        },
        {
          "type": "multi",
          "q": "Which changes increase a model's capacity? (choose all that apply)",
          "options": [
            "Raising the degree of a polynomial model",
            "Adding interaction (product) features",
            "Replacing a linear kernel with a quadratic kernel",
            "Increasing the strength of an L2 penalty"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "Higher degree, products of features and a quadratic kernel all enlarge the set of functions the model can express. A stronger L2 penalty does the opposite: it restricts the weights and lowers the effective capacity."
        }
      ],
      "examQuestions": [
        "1401-072",
        "1401-059",
        "1400-068",
        "1400-061"
      ]
    },
    {
      "id": "m03-l03",
      "title": "Gradient descent: walking downhill on the loss",
      "minutes": 35,
      "topics": [
        "ML-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Expect true/false lists about what gradient descent does and does not guarantee, an MSE gradient to check, and \"which optimizer solves a quadratic fastest\". Essentials: \\(w_{\\text{new}} = w - \\eta\\,\\nabla L(w)\\), where \\(\\eta\\) is the learning rate; for a quadratic with curvature \\(c\\) it converges only if \\(0 < \\eta < 2/c\\). Tiny example: \\(L = (w - 3)^2 + 1\\), slope \\(2(w - 3)\\); from \\(w = 0\\) with \\(\\eta = 0.1\\) the first step goes to \\(0 - 0.1 \\times (-6) = 0.6\\). Common trap: \"with a small enough learning rate, gradient descent always finds the global minimum\" is false; a small rate only makes the steps smaller. Past questions: 1402-097, 1402-087, 1400-059, 1402-091 (Newton's method). Lab, 3 minutes: on the round bowl below, \\(\\eta = 1.0\\) lands on the minimum in one step and \\(\\eta = 2.1\\) diverges.</p>\n</div>\n\n<p><strong>Goals.</strong> By the end of this lesson you can:</p>\n<ul>\n<li>apply the gradient-descent update by hand;</li>\n<li>predict from the learning rate whether descent converges, oscillates or diverges;</li>\n<li>derive the gradient of the mean squared error and check it with matrix dimensions;</li>\n<li>state what gradient descent does not guarantee, and why Newton's method solves a quadratic in one step.</li>\n</ul>\n<p><strong>Before you start.</strong> Loss functions from <a href=\"#/l/m03-l01\">m03-l01</a>, and the derivative as the slope of a curve (module m01).</p>\n\n<p>Training a model means finding the parameter values that make the loss as small as possible. A logistic regression has a handful of parameters and a deep network has millions, far too many to try every combination. Gradient descent is the workhorse that solves this: from wherever you are, take a step downhill, and repeat.</p>\n<div class=\"callout clinical\">\n<p>Think of titrating an insulin infusion. You measure how far the glucose is from target and in which direction, and adjust the rate in proportion. Adjust too timidly and you take all day to reach target; adjust too aggressively and you overshoot into hypoglycaemia, then overcorrect back up. The <span class=\"term\" data-term=\"Learning rate\">learning rate</span> plays exactly the role of that aggressiveness.</p>\n</div>\n\n<h2>The update rule</h2>\n<p>The derivative \\(L'(w)\\) is the slope of the loss at the current parameter value. With many parameters, the vector of partial derivatives is the <strong>gradient</strong> \\(\\nabla L(w)\\); it points in the direction in which the loss rises fastest. <span class=\"term\" data-term=\"Gradient descent\">Gradient descent</span> steps the opposite way:</p>\n<div class=\"callout math\">\n\\[ w_{\\text{new}} = w - \\eta\\, \\nabla L(w) \\]\n<p>Here \\(\\eta\\) (eta) is the learning rate, a small positive number chosen by you. Each parameter moves by minus \\(\\eta\\) times its own partial derivative: down a steep slope the step is large, near the bottom (slope close to 0) it is small, and at a minimum the update stops.</p>\n</div>\n\n<h2>A worked example in one dimension</h2>\n<div class=\"callout example\">\n<p>Minimize \\(L(w) = (w - 3)^2 + 1\\), whose minimum is \\(L = 1\\) at \\(w = 3\\). The derivative is \\(L'(w) = 2(w - 3)\\). Start at \\(w_0 = 0\\) with \\(\\eta = 0.1\\):</p>\n<table class=\"data\">\n<thead><tr><th class=\"num\">Step</th><th class=\"num\">\\(w\\)</th><th class=\"num\">Slope \\(2(w - 3)\\)</th><th class=\"num\">Update \\(-0.1 \\times\\) slope</th><th class=\"num\">Loss</th></tr></thead>\n<tbody>\n<tr><td class=\"num\">0</td><td class=\"num\">0</td><td class=\"num\">−6</td><td class=\"num\">+0.6</td><td class=\"num\">10</td></tr>\n<tr><td class=\"num\">1</td><td class=\"num\">0.6</td><td class=\"num\">−4.8</td><td class=\"num\">+0.48</td><td class=\"num\">6.76</td></tr>\n<tr><td class=\"num\">2</td><td class=\"num\">1.08</td><td class=\"num\">−3.84</td><td class=\"num\">+0.384</td><td class=\"num\">4.69</td></tr>\n<tr><td class=\"num\">3</td><td class=\"num\">1.464</td><td class=\"num\">−3.072</td><td class=\"num\">+0.307</td><td class=\"num\">3.36</td></tr>\n<tr><td class=\"num\">4</td><td class=\"num\">1.771</td><td class=\"num\"></td><td class=\"num\"></td><td class=\"num\">2.51</td></tr>\n</tbody>\n</table>\n<p>Each step multiplies the distance to the minimum by \\(1 - 2\\eta = 0.8\\) (from 3 to 2.4 to 1.92 to 1.536 ...), so descent is steady but slow. Now vary \\(\\eta\\):</p>\n<ul>\n<li>\\(\\eta = 0.5\\): the factor is \\(1 - 2(0.5) = 0\\), so one step lands exactly on \\(w = 3\\).</li>\n<li>\\(\\eta = 0.9\\): the factor is \\(-0.8\\): the parameter jumps across the minimum and back (0, 5.4, 1.08, 4.536, ...), zigzagging inwards.</li>\n<li>\\(\\eta = 1.1\\): the factor is \\(-1.2\\): each jump overshoots further (0, 6.6, −1.32, 8.18, ...) and the loss explodes. This is divergence.</li>\n</ul>\n</div>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 260\" role=\"img\" aria-label=\"Gradient descent on a parabola: small steps approach the minimum from one side; steps with learning rate 0.9 zigzag across it\">\n<line x1=\"60\" y1=\"225\" x2=\"590\" y2=\"225\" stroke=\"currentColor\"/>\n<polyline points=\"60.0,38.0 76.2,59.3 92.5,79.2 108.8,97.8 125.0,115.0 141.2,130.8 157.5,145.2 173.8,158.3 190.0,170.0 206.2,180.3 222.5,189.2 238.8,196.8 255.0,203.0 271.2,207.8 287.5,211.2 303.8,213.3 320.0,214.0 336.2,213.3 352.5,211.2 368.8,207.8 385.0,203.0 401.2,196.8 417.5,189.2 433.8,180.3 450.0,170.0 466.2,158.3 482.5,145.2 498.8,130.8 515.0,115.0 531.2,97.8 547.5,79.2 563.8,59.3 580.0,38.0\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<text x=\"125\" y=\"244\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">w = 0</text>\n<text x=\"320\" y=\"244\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">w = 3</text>\n<text x=\"515\" y=\"244\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">w = 6</text>\n<line x1=\"125.0\" y1=\"115.0\" x2=\"164.0\" y2=\"150.6\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<line x1=\"164.0\" y1=\"150.6\" x2=\"195.2\" y2=\"173.4\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<line x1=\"195.2\" y1=\"173.4\" x2=\"220.2\" y2=\"188.0\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<line x1=\"220.2\" y1=\"188.0\" x2=\"240.1\" y2=\"197.4\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<line x1=\"125.0\" y1=\"115.0\" x2=\"476.0\" y2=\"150.6\" stroke=\"currentColor\" stroke-dasharray=\"5 4\"/>\n<line x1=\"476.0\" y1=\"150.6\" x2=\"195.2\" y2=\"173.4\" stroke=\"currentColor\" stroke-dasharray=\"5 4\"/>\n<line x1=\"195.2\" y1=\"173.4\" x2=\"419.8\" y2=\"188.0\" stroke=\"currentColor\" stroke-dasharray=\"5 4\"/>\n<line x1=\"419.8\" y1=\"188.0\" x2=\"240.1\" y2=\"197.4\" stroke=\"currentColor\" stroke-dasharray=\"5 4\"/>\n<circle cx=\"125.0\" cy=\"115.0\" r=\"5\" fill=\"var(--accent)\"/>\n<circle cx=\"164.0\" cy=\"150.6\" r=\"5\" fill=\"var(--accent)\"/>\n<circle cx=\"195.2\" cy=\"173.4\" r=\"5\" fill=\"var(--accent)\"/>\n<circle cx=\"220.2\" cy=\"188.0\" r=\"5\" fill=\"var(--accent)\"/>\n<circle cx=\"240.1\" cy=\"197.4\" r=\"5\" fill=\"var(--accent)\"/>\n<circle cx=\"476.0\" cy=\"150.6\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<circle cx=\"195.2\" cy=\"173.4\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<circle cx=\"419.8\" cy=\"188.0\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<circle cx=\"240.1\" cy=\"197.4\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<circle cx=\"320.0\" cy=\"214.0\" r=\"4\" fill=\"currentColor\"/>\n<text x=\"320.0\" y=\"204.0\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">minimum</text>\n<text x=\"240\" y=\"48\" font-size=\"13\" fill=\"currentColor\">filled, solid: learning rate 0.1</text>\n<text x=\"240\" y=\"68\" font-size=\"13\" fill=\"currentColor\">open, dashed: learning rate 0.9</text>\n<text x=\"240\" y=\"26\" font-size=\"14\" font-weight=\"700\" fill=\"currentColor\">loss L(w) = (w − 3)² + 1</text>\n</svg>\n<figcaption>The same loss with two learning rates. Small steps (0.1) creep towards the minimum from one side; large steps (0.9) cross it each time and zigzag inwards. Above 1.0 the zigzag grows instead.</figcaption>\n</figure>\n<div class=\"callout key\">\n<p>For a quadratic loss with curvature \\(c = L''(w)\\), each step multiplies the distance to the minimum by \\(1 - \\eta c\\). Descent converges only if \\(0 < \\eta < 2/c\\); it is fastest at \\(\\eta = 1/c\\); between \\(1/c\\) and \\(2/c\\) it oscillates; beyond \\(2/c\\) it diverges. Real losses are not exactly quadratic, but near a minimum they behave like one.</p>\n</div>\n<div class=\"widget\" data-widget=\"gradient-descent\" data-opts='{\"surface\": \"bowl\", \"optimizer\": \"gd\", \"lr\": 0.5}'></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise: learning rate and starting point.</strong> Part A uses the <em>Round bowl</em>, \\(f = \\tfrac12(w_1^2 + w_2^2)\\), whose curvature is \\(c = 1\\), starting at \\((w_1, w_2) = (-2.5, 1.5)\\) with loss 4.25. With plain gradient descent every step multiplies both weights by \\(1 - \\eta c = 1 - \\eta\\) and the loss by \\((1 - \\eta)^2\\), so the safe range is \\(0 < \\eta < 2/c = 2\\). Set <em>Learning rate</em> and press <em>Step</em> (press <em>Reset</em> between settings):</p>\n<table class=\"data\">\n<thead><tr><th class=\"num\">\\(\\eta\\)</th><th class=\"num\">After 1 step</th><th class=\"num\">Loss after 10 steps</th><th>Behaviour</th></tr></thead>\n<tbody>\n<tr><td class=\"num\">0.5</td><td class=\"num\">w = (-1.250, 0.750), loss 1.0625</td><td class=\"num\">0.0000 (4.1e-6)</td><td>smooth, halves the distance each step</td></tr>\n<tr><td class=\"num\">1.0</td><td class=\"num\">w = (0, 0), loss 0</td><td class=\"num\">0</td><td>lands on the minimum at once (\\(\\eta = 1/c\\))</td></tr>\n<tr><td class=\"num\">1.9</td><td class=\"num\">w = (2.250, -1.350), loss 3.4425</td><td class=\"num\">0.5167</td><td>jumps across the minimum and zigzags inwards</td></tr>\n<tr><td class=\"num\">2.1</td><td class=\"num\">w = (2.750, -1.650), loss 5.1425</td><td class=\"num\">28.5919</td><td>zigzag grows: divergence (\\(\\eta > 2/c\\))</td></tr>\n</tbody>\n</table>\n<p>Part B uses <em>Local minimum</em>, \\(f = \\tfrac14 w_1^4 - w_1^2 + 0.3 w_1 + \\tfrac12 w_2^2\\). Set the learning rate back to 0.15 (the larger rates above are too big for the steep flanks of this surface), then press <em>Run</em> from the default start on the right: it settles at \\(w_1 = 1.332\\) with loss \\(-0.5877\\), the shallower valley. Click on the left half of the map to move the start (for example near \\(w_1 = -1.7\\)) and press <em>Run</em>: it settles at \\(w_1 = -1.484\\) with loss \\(-1.4350\\), the global minimum. Same algorithm, same learning rate, different start, different answer; a smaller learning rate only makes the right-hand run slower.</p>\n</div>\n\n<h2>The gradient of the mean squared error</h2>\n<p>Now fit real data. The model is \\(\\hat{y} = wx\\) (one weight, no intercept, to keep the algebra short), the data are three patients with \\(x = (1, 2, 3)\\) and \\(y = (3, 2, 7)\\), and the loss is the mean squared error over \\(m = 3\\) examples:</p>\n<div class=\"callout math\">\n\\[ L(w) = \\frac{1}{m}\\sum_{i=1}^{m}(wx_i - y_i)^2, \\qquad \\frac{\\partial L}{\\partial w} = \\frac{2}{m}\\sum_{i=1}^{m}(wx_i - y_i)\\,x_i = \\frac{2}{m}(\\hat{y} - y)\\,x^\\top. \\]\n<p>The 2 comes from differentiating the square (chain rule). In the last form \\(\\hat{y} - y\\) and \\(x\\) are row vectors of size \\(1 \\times m\\), and \\((1 \\times m)(m \\times 1) = 1 \\times 1\\): a scalar, as a derivative with respect to the single number \\(w\\) must be. Always run this dimension check; it rules out \\((\\hat{y} - y)\\,x\\), a row times a row, which is not defined.</p>\n</div>\n<div class=\"callout example\">\n<p>At \\(w = 0\\): \\(\\hat{y} - y = (-3, -2, -7)\\), so \\((\\hat{y} - y)x^\\top = -3 - 4 - 21 = -28\\) and the gradient is \\(\\tfrac{2}{3}(-28) \\approx -18.67\\). The loss is \\(L(0) = (9 + 4 + 49)/3 \\approx 20.67\\).</p>\n<p>With \\(\\eta = 0.05\\): \\(w_1 = 0 - 0.05 \\times (-18.67) = 0.933\\), then \\(w_2 = 1.431\\), \\(w_3 = 1.697\\), approaching the least-squares answer \\(w^{*} = \\sum x_iy_i / \\sum x_i^2 = 28/14 = 2\\), where \\(L = (1 + 4 + 1)/3 = 2\\). Here the curvature is \\(c = \\tfrac{2}{m}\\sum x_i^2 = \\tfrac{28}{3}\\), so each step shrinks the distance to \\(w^{*}\\) by \\(1 - 0.05 \\times \\tfrac{28}{3} = 0.533\\), and any \\(\\eta\\) above \\(2/c \\approx 0.214\\) would diverge.</p>\n</div>\n\n<h2>What gradient descent does not promise</h2>\n<p>For a <span class=\"term\" data-term=\"Convex function\">convex</span> loss, bowl-shaped like the two above, every local minimum is the global one, and gradient descent with a suitable learning rate gets there. The squared-error loss of linear regression and the cross-entropy loss of logistic regression are convex. The loss of a neural network is not, and then:</p>\n<ul>\n<li>it can stop in a <span class=\"term\" data-term=\"Local minimum\">local minimum</span> or stall on a plateau or near a saddle point;</li>\n<li>where it ends up depends on the starting weights;</li>\n<li>convergence can take many iterations, especially in flat regions or long narrow valleys;</li>\n<li>a smaller learning rate does not fix any of this: it only makes the steps smaller.</li>\n</ul>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"A loss with two valleys: starting on the right ends in the shallower valley, starting on the left ends in the deeper one\">\n<polyline points=\"60.0,82.3 68.1,104.9 76.3,124.4 84.4,141.0 92.5,154.9 100.6,166.4 108.8,175.7 116.9,182.9 125.0,188.3 133.1,192.0 141.2,194.3 149.4,195.2 157.5,195.0 165.6,193.8 173.8,191.7 181.9,188.9 190.0,185.5 198.1,181.7 206.2,177.5 214.4,173.1 222.5,168.5 230.6,163.9 238.8,159.4 246.9,154.9 255.0,150.7 263.1,146.7 271.2,143.1 279.4,139.8 287.5,136.9 295.6,134.5 303.8,132.5 311.9,131.0 320.0,130.0 328.1,129.5 336.3,129.5 344.4,130.0 352.5,130.9 360.6,132.3 368.8,134.1 376.9,136.2 385.0,138.7 393.1,141.4 401.2,144.4 409.4,147.4 417.5,150.5 425.6,153.6 433.8,156.5 441.9,159.2 450.0,161.5 458.1,163.4 466.2,164.7 474.4,165.3 482.5,165.0 490.6,163.7 498.8,161.3 506.9,157.5 515.0,152.3 523.1,145.4 531.2,136.7 539.4,125.9 547.5,112.9 555.6,97.5 563.8,79.4 571.9,58.4 580.0,34.3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<line x1=\"563.8\" y1=\"79.4\" x2=\"500.4\" y2=\"160.7\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<line x1=\"500.4\" y1=\"160.7\" x2=\"489.6\" y2=\"164.0\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<line x1=\"489.6\" y1=\"164.0\" x2=\"484.1\" y2=\"164.8\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<line x1=\"484.1\" y1=\"164.8\" x2=\"481.0\" y2=\"165.1\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<line x1=\"481.0\" y1=\"165.1\" x2=\"479.2\" y2=\"165.2\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<line x1=\"479.2\" y1=\"165.2\" x2=\"478.0\" y2=\"165.3\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<line x1=\"478.0\" y1=\"165.3\" x2=\"477.3\" y2=\"165.3\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<circle cx=\"563.8\" cy=\"79.4\" r=\"5\" fill=\"var(--accent)\"/>\n<circle cx=\"476.0\" cy=\"165.3\" r=\"6\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n<line x1=\"76.3\" y1=\"124.4\" x2=\"134.8\" y2=\"192.6\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<line x1=\"134.8\" y1=\"192.6\" x2=\"143.4\" y2=\"194.7\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<line x1=\"143.4\" y1=\"194.7\" x2=\"147.4\" y2=\"195.1\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<line x1=\"147.4\" y1=\"195.1\" x2=\"149.4\" y2=\"195.2\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<line x1=\"149.4\" y1=\"195.2\" x2=\"150.4\" y2=\"195.3\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<line x1=\"150.4\" y1=\"195.3\" x2=\"151.0\" y2=\"195.3\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<line x1=\"151.0\" y1=\"195.3\" x2=\"151.3\" y2=\"195.3\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<circle cx=\"76.3\" cy=\"124.4\" r=\"5\" fill=\"currentColor\"/>\n<circle cx=\"151.7\" cy=\"195.3\" r=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"/>\n<text x=\"476\" y=\"191\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">local minimum, w ≈ 0.96</text>\n<text x=\"151\" y=\"221\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">global minimum, w ≈ −1.04</text>\n<text x=\"552\" y=\"84\" text-anchor=\"end\" font-size=\"13\" fill=\"currentColor\">start 1.5</text>\n<text x=\"88\" y=\"129\" text-anchor=\"start\" font-size=\"13\" fill=\"currentColor\">start −1.5</text>\n<text x=\"64\" y=\"24\" font-size=\"13\" fill=\"currentColor\">L(w) = (w² − 1)² + 0.3w</text>\n</svg>\n<figcaption>Same algorithm, same learning rate (0.05), different starting points. Starting at 1.5 ends in the shallower valley (loss 0.29); starting at −1.5 ends in the deeper one (loss −0.31).</figcaption>\n</figure>\n<p>Gradient descent needs a gradient. It is made for continuous, differentiable losses; what it cannot optimize directly are discrete choices such as the number of layers or the value of k in kNN, which are tuned by search instead (lesson <a href=\"#/l/m03-l08\">m03-l08</a>).</p>\n\n<h2>Newton's method: using the curvature</h2>\n<p>Gradient descent uses only the slope. <span class=\"term\" data-term=\"Newton's method\">Newton's method</span> also uses the curvature: it fits a parabola to the loss at the current point and jumps to that parabola's minimum.</p>\n<div class=\"callout math\">\n\\[ w_{\\text{new}} = w - \\frac{L'(w)}{L''(w)} \\qquad\\text{or, with many parameters,}\\qquad w_{\\text{new}} = w - H^{-1}\\nabla L(w), \\]\n<p>where \\(H\\) is the Hessian, the matrix of second derivatives. If the loss is exactly quadratic, the fitted parabola is the loss itself, so one step reaches the minimum: for \\(L(w) = (w - 3)^2 + 1\\) from \\(w = 0\\), \\(w_{\\text{new}} = 0 - (-6)/2 = 3\\).</p>\n</div>\n<p>Why does deep learning not use it? A network with a million weights has a Hessian with \\(10^{12}\\) entries, about 4 terabytes in 32-bit numbers, and inverting a \\(d \\times d\\) matrix takes on the order of \\(d^3\\) operations. First-order methods (gradient descent and its relatives in module m07) scale; Newton's method does not.</p>\n\n<div class=\"callout exam\">\n<p>Exam patterns: list-type questions on the properties of gradient descent (1402-097: slow convergence, no global guarantee, sensitivity to initialization are true; \"cannot optimize continuous functions\" is false); \"with a small enough learning rate gradient descent always finds the global minimum\" as the false statement (1402-087); the MSE gradient with its factor 2 and a dimension check (1400-059); and the optimizer that solves a convex quadratic in the fewest steps, Newton's method (1402-091).</p>\n</div>\n<div class=\"callout pitfall\">\n<p>The gradient points <em>uphill</em>; the update subtracts it. Students lose marks by dropping the factor 2 from a squared loss, by multiplying vectors whose shapes do not match, and by believing that a tiny learning rate guarantees the global minimum.</p>\n</div>\n",
      "keyPoints": [
        "Update rule: w_new = w − η·∇L(w); the gradient points uphill, so we subtract it",
        "For a quadratic with curvature c, each step multiplies the distance to the minimum by (1 − ηc): converges if 0 < η < 2/c, fastest at η = 1/c, oscillates above 1/c, diverges above 2/c",
        "MSE gradient for ŷ = wx: ∂L/∂w = (2/m)·(ŷ − y)·xᵀ; check the shapes: (1×m)(m×1) is a scalar",
        "Convex losses (linear and logistic regression) have one basin; neural-network losses do not",
        "Gradient descent can be slow, has no global-optimum guarantee on non-convex losses and depends on the starting weights; a smaller learning rate does not change this",
        "It optimizes continuous, differentiable losses; discrete choices are tuned by search",
        "Newton's method, w − L′/L″ (or w − H⁻¹∇L), solves a quadratic in one step but is impractical for millions of parameters"
      ],
      "videos": [
        {
          "id": "sDv4f4s2SB8",
          "note": "Core: gradient descent step by step on a simple line fit, including the learning rate and the stopping rule."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "For \\(L(w) = (w - 5)^2\\), starting at \\(w = 1\\) with learning rate \\(\\eta = 0.25\\), what is \\(w\\) after one gradient-descent step?",
          "answer": 3,
          "tolerance": 0.001,
          "explain": "\\(L'(1) = 2(1 - 5) = -8\\), so \\(w_{\\text{new}} = 1 - 0.25 \\times (-8) = 3\\). The distance to the minimum halved, since \\(1 - 2\\eta = 0.5\\)."
        },
        {
          "type": "mcq",
          "q": "For \\(L(w) = (w - 3)^2 + 1\\), starting at \\(w = 0\\), which learning rate makes gradient descent diverge?",
          "options": [
            "0.1",
            "0.5",
            "0.9",
            "1.1"
          ],
          "answer": 3,
          "explain": "Each step multiplies the distance to the minimum by \\(1 - 2\\eta\\): 0.8, 0, −0.8 and −1.2 for the four options. Only \\(|1 - 2\\eta| > 1\\), that is \\(\\eta = 1.1\\), makes the distance grow. 0.9 oscillates but still converges."
        },
        {
          "type": "tf",
          "q": "With a small enough learning rate, gradient descent always reaches the global minimum of any differentiable loss.",
          "answer": false,
          "explain": "A small learning rate only makes the steps small. On a non-convex loss the algorithm still stops in the basin it starts in, which may hold only a local minimum."
        },
        {
          "type": "multi",
          "q": "Which statements about gradient descent on a non-convex loss are true? (choose all that apply)",
          "options": [
            "It can stop at a local minimum",
            "Its final result depends on the initial weights",
            "It may need many iterations to converge",
            "It cannot be applied to continuous functions"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "The first three are standard limitations. The fourth is false: continuous, differentiable functions are exactly what gradient descent optimizes."
        },
        {
          "type": "numeric",
          "q": "Newton's method on \\(L(w) = 4(w - 2)^2 + 7\\), starting at \\(w = 10\\): what is \\(w\\) after one step?",
          "answer": 2,
          "tolerance": 0.001,
          "explain": "\\(L'(10) = 8(10 - 2) = 64\\) and \\(L'' = 8\\), so \\(w_{\\text{new}} = 10 - 64/8 = 2\\): the exact minimum in one step, as always for a quadratic."
        },
        {
          "type": "numeric",
          "q": "For \\(\\hat{y} = wx\\) with \\(x = (1, 2, 3)\\), \\(y = (3, 2, 7)\\) and \\(L(w) = \\tfrac{1}{3}\\sum_i (wx_i - y_i)^2\\), what is \\(\\partial L/\\partial w\\) at \\(w = 1\\)? (two decimals)",
          "answer": -9.33,
          "tolerance": 0.01,
          "explain": "\\(\\hat{y} - y = (1 - 3,\\ 2 - 2,\\ 3 - 7) = (-2, 0, -4)\\); \\((\\hat{y} - y)x^\\top = -2 + 0 - 12 = -14\\); times \\(\\tfrac{2}{3}\\) gives \\(-9.33\\). It is negative, so the update increases \\(w\\) towards the optimum \\(w^{*} = 2\\)."
        }
      ],
      "examQuestions": [
        "1402-097",
        "1402-087",
        "1400-059",
        "1402-091"
      ]
    },
    {
      "id": "m03-l04",
      "title": "Stochastic and mini-batch gradient descent",
      "minutes": 25,
      "topics": [
        "ML-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Know what batch, stochastic and mini-batch gradient descent use per update and what SGD buys you. Essentials: per epoch, batch GD makes 1 update, single-example SGD makes \\(m\\) and mini-batch makes \\(\\lceil m/B \\rceil\\); a batch of \\(B\\) examples gives an unbiased gradient whose noise shrinks like \\(1/\\sqrt{B}\\). Tiny example: 10,000 CT slices in mini-batches of 32 give \\(\\lceil 10{,}000/32 \\rceil = 313\\) updates per epoch. Common trap: \"X is always faster than Y\"; which variant converges faster depends on whether you count updates, epochs or seconds. Past questions: 1404-091 (main advantage of SGD: many cheap updates). 1401-080 is a flawed source item: every option is true in some setting, so it has no keyed answer and is left out of exam scoring. No lab here; the gradient-descent lab is in <a href=\"#/l/m03-l03\">m03-l03</a>.</p>\n</div>\n\n<p><strong>Goals.</strong> By the end of this lesson you can:</p>\n<ul>\n<li>count the updates per epoch for batch, stochastic and mini-batch training;</li>\n<li>explain why a gradient computed from a few examples is right on average but noisy;</li>\n<li>explain why \"which variant converges faster\" depends on what is being counted;</li>\n<li>state the main advantage of stochastic gradient descent for large medical datasets.</li>\n</ul>\n<p><strong>Before you start.</strong> Lesson <a href=\"#/l/m03-l03\">m03-l03</a> (the update rule and the MSE gradient).</p>\n\n<p>In the previous lesson every step used all the patients to compute the gradient. That is fine for three patients. A model for lung disease trained on 100,000 CT slices would need a full pass through all the slices for every single update, and the slices do not even fit in a graphics card's memory at once. The fix is to estimate the gradient from a small random subset.</p>\n\n<h2>The full gradient is an average</h2>\n<p>The training loss is an average of per-example losses, \\(L(w) = \\tfrac{1}{m}\\sum_{i=1}^{m}\\ell_i(w)\\), so its gradient is the average of the per-example gradients:</p>\n<div class=\"callout math\">\n\\[ \\nabla L(w) = \\frac{1}{m}\\sum_{i=1}^{m}\\nabla \\ell_i(w) \\qquad\\text{estimated by}\\qquad \\frac{1}{B}\\sum_{i \\in \\text{batch}}\\nabla \\ell_i(w). \\]\n<p>A randomly drawn batch of \\(B\\) examples gives an estimate that is correct on average (unbiased) but noisy; its standard deviation shrinks like \\(1/\\sqrt{B}\\). Quadrupling the batch size halves the noise and quadruples the cost of each update.</p>\n</div>\n<div class=\"callout example\">\n<p>Return to the three patients of <a href=\"#/l/m03-l03\">m03-l03</a>, with \\(x = (1, 2, 3)\\), \\(y = (3, 2, 7)\\) and per-example loss \\((wx_i - y_i)^2\\), whose gradient is \\(2(wx_i - y_i)x_i\\). At \\(w = 0\\):</p>\n<table class=\"data\">\n<thead><tr><th>Patient</th><th class=\"num\">\\(x_i\\)</th><th class=\"num\">\\(y_i\\)</th><th class=\"num\">Gradient \\(2(0 - y_i)x_i\\)</th></tr></thead>\n<tbody>\n<tr><td>1</td><td class=\"num\">1</td><td class=\"num\">3</td><td class=\"num\">−6</td></tr>\n<tr><td>2</td><td class=\"num\">2</td><td class=\"num\">2</td><td class=\"num\">−8</td></tr>\n<tr><td>3</td><td class=\"num\">3</td><td class=\"num\">7</td><td class=\"num\">−42</td></tr>\n</tbody>\n</table>\n<p>Their average, \\((-6 - 8 - 42)/3 = -18.67\\), is exactly the batch gradient found in the previous lesson. A single random patient gives −6, −8 or −42: right on average, wrong each time. With \\(\\eta = 0.01\\), one stochastic step moves \\(w\\) from 0 to 0.42 if patient 3 is drawn but only to 0.06 if patient 1 is drawn. A mini-batch of patients 1 and 3 averages to −24, closer to the truth than either alone.</p>\n</div>\n\n<h2>Batch, stochastic and mini-batch gradient descent</h2>\n<table class=\"data\">\n<thead><tr><th>Variant</th><th class=\"num\">Examples per update</th><th class=\"num\">Updates per epoch</th><th>Gradient</th><th>Hardware</th></tr></thead>\n<tbody>\n<tr><td>Batch (full-batch) GD</td><td class=\"num\">all \\(m\\)</td><td class=\"num\">1</td><td>Exact</td><td>Each update expensive; data may not fit in memory</td></tr>\n<tr><td><span class=\"term\" data-term=\"Stochastic gradient descent\">Stochastic GD</span></td><td class=\"num\">1</td><td class=\"num\">\\(m\\)</td><td>Very noisy</td><td>Cheap updates but poor use of parallel hardware</td></tr>\n<tr><td><span class=\"term\" data-term=\"Mini-batch\">Mini-batch</span> GD</td><td class=\"num\">\\(B\\) (e.g. 32 to 512)</td><td class=\"num\">\\(\\lceil m/B \\rceil\\)</td><td>Moderately noisy</td><td>Vectorised on GPUs: the deep-learning default</td></tr>\n</tbody>\n</table>\n<p>One <span class=\"term\" data-term=\"Epoch\">epoch</span> is one pass through all the training data; one iteration is one update. In deep-learning papers and software, \"SGD\" almost always means mini-batch training.</p>\n<div class=\"callout example\">\n<p>With \\(m = 10{,}000\\) CT slices: batch GD makes 1 update per epoch; mini-batches of 32 make \\(\\lceil 10{,}000/32 \\rceil = 313\\) (312 full batches and one of 16); single-example SGD makes 10,000. Over 10 epochs that is 10, 3,130 and 100,000 updates for the same amount of data processed. The noise of a batch of 32 is \\(1/\\sqrt{32} \\approx 0.18\\) of the single-example noise.</p>\n</div>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 280\" role=\"img\" aria-label=\"Contours of a loss with the smooth path of batch gradient descent and the jagged path of stochastic gradient descent, both heading to the minimum\">\n<ellipse cx=\"330.0\" cy=\"133.0\" rx=\"40.0\" ry=\"17.5\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/>\n<ellipse cx=\"330.0\" cy=\"133.0\" rx=\"80.0\" ry=\"35.0\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/>\n<ellipse cx=\"330.0\" cy=\"133.0\" rx=\"120.0\" ry=\"52.5\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/>\n<ellipse cx=\"330.0\" cy=\"133.0\" rx=\"160.0\" ry=\"70.0\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/>\n<ellipse cx=\"330.0\" cy=\"133.0\" rx=\"200.0\" ry=\"87.5\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/>\n<ellipse cx=\"330.0\" cy=\"133.0\" rx=\"240.0\" ry=\"105.0\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/>\n<polyline points=\"90.0,49.0 144.1,124.5 202.5,110.5 203.8,157.6 251.7,173.5 266.6,160.2 282.0,117.5 272.7,138.6 296.6,180.9 301.7,148.5 321.5,162.9 338.7,132.6 359.7,168.5 350.4,161.7 327.4,147.4 327.5,94.1 317.0,142.2 303.4,143.0 284.5,164.1 295.8,119.0 301.8,149.3 305.9,142.2 323.2,181.7 347.3,178.3 346.5,116.4 349.3,138.0 330.9,128.7 325.5,131.6 331.8,134.0 349.9,150.2 352.0,144.7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/>\n<polyline points=\"90.0,49.0 138.0,116.2 176.4,129.6 207.1,132.3 231.7,132.9 251.4,133.0 267.1,133.0 279.7,133.0 289.7,133.0 297.8,133.0 304.2,133.0 309.4,133.0 313.5,133.0 316.8,133.0 319.4,133.0\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n<circle cx=\"90.0\" cy=\"49.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"138.0\" cy=\"116.2\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"176.4\" cy=\"129.6\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"207.1\" cy=\"132.3\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"231.7\" cy=\"132.9\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"251.4\" cy=\"133.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"267.1\" cy=\"133.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"279.7\" cy=\"133.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"289.7\" cy=\"133.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"297.8\" cy=\"133.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"304.2\" cy=\"133.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"309.4\" cy=\"133.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"313.5\" cy=\"133.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"316.8\" cy=\"133.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"319.4\" cy=\"133.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"330.0\" cy=\"133.0\" r=\"5\" fill=\"currentColor\"/>\n<circle cx=\"90.0\" cy=\"49.0\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n<text x=\"100.0\" y=\"39.0\" font-size=\"13\" fill=\"currentColor\">start</text>\n<line x1=\"400\" y1=\"236\" x2=\"428\" y2=\"236\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n<text x=\"436\" y=\"241\" font-size=\"13\" fill=\"currentColor\">batch: exact gradient</text>\n<line x1=\"400\" y1=\"260\" x2=\"428\" y2=\"260\" stroke=\"currentColor\" stroke-width=\"1.5\"/>\n<text x=\"436\" y=\"265\" font-size=\"13\" fill=\"currentColor\">stochastic: one example</text>\n</svg>\n<figcaption>The same learning rate on the same loss. Batch descent follows the exact gradient smoothly into the minimum; single-example SGD heads the same way along a jagged path and, with a constant learning rate, keeps jittering around the minimum instead of settling.</figcaption>\n</figure>\n\n<h2>Which converges faster? It depends on what you count</h2>\n<ul>\n<li><strong>Per update</strong>, batch GD makes the most progress, because its direction is exact; on a convex loss with a good learning rate it settles steadily.</li>\n<li><strong>Per unit of computation</strong> (per epoch or per second) on a large dataset, stochastic and mini-batch GD usually win: they make hundreds or thousands of cheap updates while batch GD makes one, and early in training a rough direction is good enough.</li>\n<li><strong>Mini-batch versus single-example SGD:</strong> mini-batches use parallel hardware efficiently and give steadier steps, so they are often faster in wall-clock time.</li>\n<li><strong>Near the minimum</strong>, single-example noise never vanishes; with a constant learning rate SGD keeps jittering, which is why the learning rate is usually decreased during training.</li>\n<li><strong>Small datasets</strong>: batch GD can be the fastest outright.</li>\n</ul>\n<p>So every statement of the form \"variant X <em>may</em> converge faster than variant Y\" is true in some setting. That is why question 1401-080 is unresolved as printed (see its guide below).</p>\n<div class=\"callout clinical\">\n<p>A team training a network on chest CT for interstitial lung disease cannot load 100,000 slices into GPU memory, and waiting a full pass for every update would make training impractically slow. Mini-batches of a few dozen slices give about 3,000 updates per pass (\\(100{,}000/32 = 3{,}125\\)), each small enough to fit in memory: this is the practical advantage asked about in 1404-091.</p>\n</div>\n<div class=\"callout exam\">\n<p>1404-091 asks for the main advantage of SGD over batch GD: frequent, cheap updates from small (mini-)batches that speed up learning. The distractors are the full-dataset gradient (that is batch GD), \"no need to tune the learning rate\" (false: SGD needs a well-chosen, usually decaying, rate) and anything about activation functions (unrelated). For 1401-080, notice that every option says \"may\".</p>\n</div>\n<div class=\"callout pitfall\">\n<p>\"SGD is always faster\" and \"batch GD always reaches a better model\" are both wrong. The noisy gradient is unbiased, not exact; its noise is controlled by the batch size and the learning-rate schedule.</p>\n</div>\n<details class=\"deep\"><summary>Go deeper: is the noise useful?</summary>\n<p>The jitter of small-batch training is thought to help escape saddle points and very narrow minima, and several studies (for example Keskar and colleagues, 2017) found that very large batches can generalize slightly worse unless the learning rate and schedule are adjusted. Optimizers such as momentum, RMSprop and Adam, which smooth or rescale these noisy steps, are covered in module m07.</p>\n</details>\n",
      "keyPoints": [
        "The training loss is an average, so the full gradient is the average of per-example gradients",
        "Batch GD: all m examples per update, 1 update per epoch, exact gradient",
        "Stochastic GD: one example per update, m updates per epoch, unbiased but noisy; mini-batch: B examples, ⌈m/B⌉ updates per epoch",
        "Gradient noise shrinks like 1/√B: four times the batch size halves the noise and quadruples the cost per update",
        "SGD's main advantage: many cheap updates per pass, which makes training on large datasets fast and memory-feasible",
        "Which variant converges faster depends on what is counted (updates, epochs, seconds) and on dataset size",
        "With a constant learning rate SGD keeps jittering near the minimum, so the rate is usually decayed"
      ],
      "videos": [
        {
          "id": "vMh0zPT0tLI",
          "note": "Core: stochastic and mini-batch gradient descent, using random subsets of the data at each step."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A training set has 50,000 examples and the batch size is 100. How many parameter updates are made in one epoch?",
          "answer": 500,
          "tolerance": 0,
          "explain": "\\(50{,}000 / 100 = 500\\) mini-batches, one update each."
        },
        {
          "type": "mcq",
          "q": "Which variant uses the exact gradient of the training loss at every update?",
          "options": [
            "Batch gradient descent",
            "Stochastic gradient descent",
            "Mini-batch gradient descent",
            "All three"
          ],
          "answer": 0,
          "explain": "Only batch gradient descent averages the gradient over all training examples before each update. The other two use an unbiased but noisy estimate from one or a few examples."
        },
        {
          "type": "tf",
          "q": "If the training loss is the mean of the per-example losses, the average of all the per-example gradients equals the batch gradient.",
          "answer": true,
          "explain": "The derivative of an average is the average of the derivatives. In the lesson's example, \\((-6 - 8 - 42)/3 = -18.67\\), the batch gradient from m03-l03."
        },
        {
          "type": "numeric",
          "q": "For the per-example loss \\((wx - y)^2\\), what is its gradient with respect to \\(w\\) at \\(w = 0\\) for the example \\(x = 2\\), \\(y = 2\\)?",
          "answer": -8,
          "tolerance": 0,
          "explain": "The gradient is \\(2(wx - y)x = 2(0 - 2)(2) = -8\\)."
        },
        {
          "type": "multi",
          "q": "What are advantages of mini-batch gradient descent over single-example SGD? (choose all that apply)",
          "options": [
            "Better use of vectorised (GPU) hardware",
            "Less noisy gradient estimates",
            "An exact gradient at every step",
            "More updates per epoch"
          ],
          "answer": [
            0,
            1
          ],
          "explain": "Mini-batches are processed in parallel and average out some noise. They do not give the exact gradient (only the full batch does), and they make fewer updates per epoch than single-example SGD (\\(\\lceil m/B \\rceil\\) instead of \\(m\\))."
        },
        {
          "type": "mcq",
          "q": "With a constant learning rate, what typically happens to single-example SGD once it is near the minimum?",
          "options": [
            "It stops exactly at the minimum",
            "It keeps fluctuating around the minimum",
            "It diverges to infinity",
            "It switches to batch gradient descent"
          ],
          "answer": 1,
          "explain": "Each step follows one example's gradient, which is not zero at the minimum of the average loss, so the parameters keep jittering nearby. Decreasing the learning rate over time (a schedule) damps this."
        }
      ],
      "examQuestions": [
        "1401-080",
        "1404-091"
      ]
    },
    {
      "id": "m03-l05",
      "title": "Bias and variance: why simple and complex models fail differently",
      "minutes": 35,
      "topics": [
        "ML-03"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Bias and variance appear in every paper, usually as \"what happens to bias and variance when you change X\". Essentials: expected error \\(= \\sigma^2\\) (noise) \\(+\\) bias\\(^2\\) \\(+\\) variance. More complexity (higher degree, deeper tree, smaller \\(k\\) in kNN) lowers bias and raises variance; more data lowers variance only; stronger regularization raises bias and lowers variance; averaging models (bagging) lowers variance. Tiny example: shrinking an unbiased estimate to \\(0.8\\,\\bar{x}\\) gives bias\\(^2\\) 0.16 plus variance 0.64, total 0.80, which beats the unbiased 1.00. Common trap: high bias means <em>under</em>fitting, and more data does not fix it. Past questions: 1400-070, 1402-080, 1404-071, 1402-085, 1403-078, 1400-053, 1401-056. Lab, 5 minutes: below, press <em>New data</em> a few times at degree 1, then at degree 12; the degree-12 test error jumps around wildly with 20 patients and settles with 80.</p>\n</div>\n\n<p><strong>Goals.</strong> By the end of this lesson you can:</p>\n<ul>\n<li>write the bias-variance decomposition and say what each term means;</li>\n<li>predict how model complexity, \\(k\\) in kNN, more data and averaging change bias and variance;</li>\n<li>show with numbers that a slightly biased estimator can beat an unbiased one;</li>\n<li>explain why a prior helps when data are scarce.</li>\n</ul>\n<p><strong>Before you start.</strong> Lessons <a href=\"#/l/m03-l01\">m03-l01</a> and <a href=\"#/l/m03-l02\">m03-l02</a>; expectation and variance (module m01).</p>\n\n<p>Laboratory medicine already has the two words this lesson needs. A glucometer that reads 0.5 mmol/L high every time has a <em>systematic</em> error (poor trueness); one whose readings scatter widely around the true value has a <em>random</em> error (poor precision). Models fail in the same two ways. The \"repeated measurements\" are repeated trainings: imagine 100 hospitals each training the same kind of model on their own sample of 200 patients, then predicting the same new patient.</p>\n<ul>\n<li><span class=\"term\" data-term=\"Bias\">Bias</span>: how far the <em>average</em> of the 100 predictions is from the truth. A model family too simple for the problem is wrong in the same direction every time.</li>\n<li><span class=\"term\" data-term=\"Variance (of a model)\">Variance</span>: how much the 100 predictions <em>disagree</em> with each other. A model flexible enough to follow every quirk of its own sample gives a different answer at each hospital.</li>\n</ul>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 210\" role=\"img\" aria-label=\"Four targets showing the combinations of low or high bias and low or high variance\">\n<circle cx=\"80\" cy=\"85\" r=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"80\" cy=\"85\" r=\"40\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"80\" cy=\"85\" r=\"62\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"90.2\" cy=\"72.2\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"82.1\" cy=\"82.2\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"77.7\" cy=\"83.9\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"69.9\" cy=\"83.8\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"75.7\" cy=\"101.6\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"81.1\" cy=\"83.2\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"78.6\" cy=\"81.7\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"74.7\" cy=\"83.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"82.4\" cy=\"83.8\" r=\"3.5\" fill=\"var(--accent)\"/>\n<text x=\"80\" y=\"172\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">low bias</text>\n<text x=\"80\" y=\"190\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">low variance</text>\n<circle cx=\"240\" cy=\"85\" r=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"240\" cy=\"85\" r=\"40\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"240\" cy=\"85\" r=\"62\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"256.3\" cy=\"81.6\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"240.4\" cy=\"111.3\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"249.3\" cy=\"76.4\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"236.9\" cy=\"94.2\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"272.9\" cy=\"80.4\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"235.9\" cy=\"102.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"224.9\" cy=\"80.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"255.0\" cy=\"94.9\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"241.6\" cy=\"96.4\" r=\"3.5\" fill=\"var(--accent)\"/>\n<text x=\"240\" y=\"172\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">low bias</text>\n<text x=\"240\" y=\"190\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">high variance</text>\n<circle cx=\"400\" cy=\"85\" r=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"400\" cy=\"85\" r=\"40\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"400\" cy=\"85\" r=\"62\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"409.9\" cy=\"70.1\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"419.2\" cy=\"56.7\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"425.4\" cy=\"68.5\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"421.8\" cy=\"59.6\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"424.1\" cy=\"64.7\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"431.0\" cy=\"68.7\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"425.0\" cy=\"70.6\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"423.0\" cy=\"60.4\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"426.9\" cy=\"67.9\" r=\"3.5\" fill=\"var(--accent)\"/>\n<text x=\"400\" y=\"172\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">high bias</text>\n<text x=\"400\" y=\"190\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">low variance</text>\n<circle cx=\"560\" cy=\"85\" r=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"560\" cy=\"85\" r=\"40\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"560\" cy=\"85\" r=\"62\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.45\"/>\n<circle cx=\"580.3\" cy=\"51.7\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"587.9\" cy=\"22.6\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"595.7\" cy=\"73.4\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"556.1\" cy=\"66.0\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"567.6\" cy=\"77.9\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"549.4\" cy=\"49.5\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"596.1\" cy=\"84.7\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"547.3\" cy=\"56.5\" r=\"3.5\" fill=\"var(--accent)\"/>\n<circle cx=\"589.6\" cy=\"54.6\" r=\"3.5\" fill=\"var(--accent)\"/>\n<text x=\"560\" y=\"172\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">high bias</text>\n<text x=\"560\" y=\"190\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">high variance</text>\n</svg>\n<figcaption>Each dot is the prediction of a model trained on a different sample; the centre is the truth. Bias moves the cloud off centre; variance spreads it out.</figcaption>\n</figure>\n\n<h2>The decomposition</h2>\n<div class=\"callout math\">\n<p>For a new case with input \\(x\\) and outcome \\(y = f(x) + \\varepsilon\\), where the noise \\(\\varepsilon\\) has variance \\(\\sigma^2\\), the expected squared error of a model \\(\\hat{f}\\) trained on a random training set is</p>\n\\[ \\mathbb{E}\\big[(y - \\hat{f}(x))^2\\big] = \\underbrace{\\sigma^2}_{\\text{irreducible}} + \\underbrace{\\big(\\mathbb{E}[\\hat{f}(x)] - f(x)\\big)^2}_{\\text{bias}^2} + \\underbrace{\\mathbb{E}\\Big[\\big(\\hat{f}(x) - \\mathbb{E}[\\hat{f}(x)]\\big)^2\\Big]}_{\\text{variance}}. \\]\n<p>The expectation is over training sets and noise. The <span class=\"term\" data-term=\"Irreducible error\">irreducible error</span> \\(\\sigma^2\\) comes from the outcome itself (measurement error, unmeasured causes): no model can remove it. The learner controls only bias and variance, and the two usually trade off.</p>\n</div>\n<div class=\"callout example\">\n<p><strong>A biased estimator can win.</strong> Estimate a mean \\(\\theta = 2\\) from \\(n = 4\\) observations with variance \\(\\sigma^2 = 4\\). The sample mean \\(\\bar{x}\\) is unbiased with variance \\(\\sigma^2/n = 1\\), so its expected squared error is 1. Now shrink it: \\(0.8\\,\\bar{x}\\).</p>\n<ul>\n<li>Bias: \\(0.8 \\times 2 - 2 = -0.4\\), so bias squared \\(= 0.16\\).</li>\n<li>Variance: \\(0.8^2 \\times 1 = 0.64\\).</li>\n<li>Expected squared error: \\(0.16 + 0.64 = 0.80\\), lower than 1.</li>\n</ul>\n<p>Shrinking too hard backfires: \\(0.5\\,\\bar{x}\\) has bias squared \\(1\\) and variance \\(0.25\\), total \\(1.25\\). Accepting a little bias for a larger cut in variance is exactly what regularization does (lesson <a href=\"#/l/m03-l07\">m03-l07</a>).</p>\n</div>\n\n<h2>Complexity: the classic trade-off</h2>\n<p>Simple models (a straight line, a shallow tree, kNN with large \\(k\\)) have <strong>high bias and low variance</strong>. Complex models (a high-degree polynomial, a deep tree, a large neural network, kNN with \\(k = 1\\)) have <strong>low bias and high variance</strong>. Expected test error is therefore U-shaped in complexity.</p>\n<div class=\"callout example\">\n<p>We computed it exactly for a small, clinical-sized sample: the true curve is \\(\\sin(\\pi x + 0.6)\\) on \\([-1, 1]\\), every training set has the same 10 equally spaced values of \\(x\\) with noise SD 0.3 (\\(\\sigma^2 = 0.09\\)), and a polynomial of each degree is fitted by least squares. Bias squared and variance are averaged over 181 points in \\([-0.9, 0.9]\\).</p>\n<table class=\"data\">\n<thead><tr><th>Degree</th><th class=\"num\">Bias²</th><th class=\"num\">Variance</th><th class=\"num\">Noise</th><th class=\"num\">Expected error</th></tr></thead>\n<tbody>\n<tr><td>1 (too simple)</td><td class=\"num\">0.302</td><td class=\"num\">0.015</td><td class=\"num\">0.090</td><td class=\"num\">0.407</td></tr>\n<tr><td>4 (about right)</td><td class=\"num\">0.005</td><td class=\"num\">0.035</td><td class=\"num\">0.090</td><td class=\"num\">0.130</td></tr>\n<tr><td>8 (too flexible)</td><td class=\"num\">0.000</td><td class=\"num\">0.109</td><td class=\"num\">0.090</td><td class=\"num\">0.199</td></tr>\n</tbody>\n</table>\n<p>Degree 1 is wrong in a consistent way (bias dominates). Degree 8 is right on average, but with only 10 points its curve changes a lot from one training set to the next: its variance (0.109) is now larger than the noise itself, and its total error is about 50% higher than that of degree 4. The best total sits in between.</p>\n</div>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 290\" role=\"img\" aria-label=\"Computed bias squared falls and variance rises with polynomial degree; total error is U-shaped with its minimum at degree 4\">\n<line x1=\"70\" y1=\"230\" x2=\"600\" y2=\"230\" stroke=\"currentColor\"/>\n<line x1=\"70\" y1=\"35\" x2=\"70\" y2=\"230\" stroke=\"currentColor\"/>\n<text x=\"62\" y=\"234.0\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.0</text>\n<line x1=\"70\" y1=\"230.0\" x2=\"600\" y2=\"230.0\" stroke=\"currentColor\" stroke-opacity=\"0.12\"/>\n<text x=\"62\" y=\"174.0\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.2</text>\n<line x1=\"70\" y1=\"170.0\" x2=\"600\" y2=\"170.0\" stroke=\"currentColor\" stroke-opacity=\"0.12\"/>\n<text x=\"62\" y=\"114.0\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.4</text>\n<line x1=\"70\" y1=\"110.0\" x2=\"600\" y2=\"110.0\" stroke=\"currentColor\" stroke-opacity=\"0.12\"/>\n<text x=\"62\" y=\"54.0\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.6</text>\n<line x1=\"70\" y1=\"50.0\" x2=\"600\" y2=\"50.0\" stroke=\"currentColor\" stroke-opacity=\"0.12\"/>\n<text x=\"80\" y=\"248\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">0</text>\n<text x=\"142\" y=\"248\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">1</text>\n<text x=\"204\" y=\"248\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">2</text>\n<text x=\"266\" y=\"248\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">3</text>\n<text x=\"328\" y=\"248\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">4</text>\n<text x=\"390\" y=\"248\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">5</text>\n<text x=\"452\" y=\"248\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">6</text>\n<text x=\"514\" y=\"248\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">7</text>\n<text x=\"576\" y=\"248\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">8</text>\n<text x=\"335\" y=\"270\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">polynomial degree (model complexity)</text>\n<text x=\"20\" y=\"28\" font-size=\"13\" fill=\"currentColor\">expected error</text>\n<polyline points=\"80,71.7 142,139.3 204,180.1 266,223.4 328,228.5 390,229.9 452,230.0 514,230.0 576,230.0\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n<polyline points=\"80,227.3 142,225.5 204,223.9 266,221.9 328,219.4 390,216.5 452,212.9 514,208.0 576,197.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/>\n<polyline points=\"80,42.0 142,107.7 204,147.0 266,188.3 328,190.9 390,189.4 452,185.9 514,181.0 576,170.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\"/>\n<circle cx=\"328\" cy=\"190.9\" r=\"5\" fill=\"currentColor\"/>\n<text x=\"328\" y=\"178.9\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">best: degree 4</text>\n<line x1=\"420\" y1=\"52\" x2=\"450\" y2=\"52\" stroke=\"currentColor\" stroke-width=\"3\"/><text x=\"458\" y=\"57\" font-size=\"13\" fill=\"currentColor\">total expected error</text>\n<line x1=\"420\" y1=\"74\" x2=\"450\" y2=\"74\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/><text x=\"458\" y=\"79\" font-size=\"13\" fill=\"currentColor\">bias²</text>\n<line x1=\"420\" y1=\"96\" x2=\"450\" y2=\"96\" stroke=\"currentColor\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><text x=\"458\" y=\"101\" font-size=\"13\" fill=\"currentColor\">variance</text>\n<text x=\"130\" y=\"70\" font-size=\"13\" fill=\"currentColor\">underfitting</text>\n<text x=\"480\" y=\"138\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">overfitting</text>\n</svg>\n<figcaption>Bias squared falls and variance rises as the degree grows; the total expected error (noise + bias² + variance) is U-shaped. Exact computation described above.</figcaption>\n</figure>\n<div class=\"widget\" data-widget=\"fit-overfit\" data-opts='{\"n\": 20, \"noise\": 0.5, \"degree\": 1}'></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise: watch the variance appear.</strong> The lab opens with 20 training patients, noise SD 0.5 (noise floor \\(0.250\\)) and degree 1. <em>New data</em> draws a fresh set of training and test patients each time. Press it six times at degree 1 and write down the test error each time; then set the degree to 12 and repeat; finally set <em>Training patients</em> to 80, keep degree 12 and repeat.</p>\n<p>Expected (measured over 300 random draws, noise floor 0.250):</p>\n<table class=\"data\">\n<thead><tr><th>Setting</th><th class=\"num\">Typical test error (median)</th><th class=\"num\">90% of draws between</th></tr></thead>\n<tbody>\n<tr><td>Degree 1, 20 patients</td><td class=\"num\">0.67</td><td class=\"num\">0.58 and 0.86</td></tr>\n<tr><td>Degree 12, 20 patients</td><td class=\"num\">about 230</td><td class=\"num\">0.7 and over 1,000,000</td></tr>\n<tr><td>Degree 12, 80 patients</td><td class=\"num\">0.31</td><td class=\"num\">0.25 and 0.92</td></tr>\n</tbody>\n</table>\n<p>What it shows: the straight line is wrong in the same way every time (always about 0.4 above the floor: bias) but barely moves between samples. The degree-12 curve is right on average yet changes enormously from one sample of 20 patients to the next (variance), and with 80 patients the same degree-12 model becomes steady. More data treats variance; it would not lower the degree-1 line's 0.4 gap.</p>\n</div>\n\n<h2>Four levers and what they change</h2>\n<table class=\"data\">\n<thead><tr><th>Change</th><th>Bias</th><th>Variance</th></tr></thead>\n<tbody>\n<tr><td>More complex model: higher degree, more layers, deeper tree, <em>smaller</em> \\(k\\) in kNN</td><td>Down</td><td>Up</td></tr>\n<tr><td>More training data, same model</td><td>Unchanged</td><td>Down (towards 0)</td></tr>\n<tr><td>Stronger regularization, <em>larger</em> \\(k\\) in kNN, fewer features</td><td>Up</td><td>Down</td></tr>\n<tr><td>Averaging many models (<span class=\"term\" data-term=\"Bagging\">bagging</span>, random forests)</td><td>About unchanged</td><td>Down</td></tr>\n</tbody>\n</table>\n<h3>k in k-nearest neighbours</h3>\n<p>With \\(k = 1\\) a prediction copies a single neighbour, so it tracks the training data closely (low bias) but swings with every noisy point (high variance). Averaging \\(k\\) neighbours smooths this: for kNN regression the variance term is \\(\\sigma^2/k\\). With \\(\\sigma^2 = 9\\), 1-NN has variance 9 and 3-NN has variance 3; the price is a little more bias, because the 2nd and 3rd neighbours are less similar to the new case.</p>\n<h3>More data</h3>\n<p>For a fixed model family, more training records make the fitted model steadier, so variance falls towards zero; for a linear model with \\(p\\) parameters, the average variance of its fitted values is about \\(\\sigma^2 p/n\\) (with \\(\\sigma^2 = 1\\) and \\(p = 10\\): 0.1 at \\(n = 100\\), 0.001 at \\(n = 10{,}000\\)). Bias, the gap between the best member of the family and the truth, does not move: a model that cannot represent an interaction will not learn it from a million more patients.</p>\n<h3>Averaging models</h3>\n<div class=\"callout math\">\n<p>If \\(B\\) models each have variance \\(v\\) and pairwise correlation \\(\\rho\\), their average has variance \\(\\rho v + \\dfrac{1 - \\rho}{B}v\\). With \\(v = 1\\), \\(\\rho = 0.3\\) and \\(B = 10\\): \\(0.3 + 0.07 = 0.37\\). Averaging leaves the expected prediction, and so the bias, essentially unchanged. Random forests make their trees less correlated (smaller \\(\\rho\\)) by giving each split a random subset of features.</p>\n</div>\n\n<h2>Small data, priors and the perceptron</h2>\n<p>When data are scarce, variance is the main danger, and a prior is a natural regularizer. If 3 of 3 patients respond to a new drug, the maximum-likelihood estimate of the response rate is \\(3/3 = 100\\%\\). A mildly sceptical Beta(2, 2) prior gives the MAP (maximum a posteriori) estimate \\(\\dfrac{3 + 2 - 1}{3 + 2 + 2 - 2} = \\dfrac{4}{5} = 0.8\\): a little bias towards 50%, much less variance.</p>\n<p>One classic statement that sounds plausible but is false: \"on linearly separable data the perceptron may fail to separate the classes, depending on its initial weights\". The perceptron convergence theorem guarantees a separating hyperplane after a finite number of updates from any starting weights; the initialization only changes which separating line is found and how quickly.</p>\n\n<div class=\"callout exam\">\n<p>★ core concept: bias and variance appear in every paper. Know the direction of each lever (1400-070, 1402-080, 1404-071), the kNN pair \"\\(k = 1\\) versus \\(k = 3\\)\" (1402-085, 1403-078: \\(k = 1\\) has higher variance and lower bias), averaging trees (1400-053: lower variance) and the mixed true/false item with the perceptron (1401-056).</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Four reversals that exam options are built on: high bias causes <em>under</em>fitting, not overfitting; more data reduces <em>variance</em>, not bias; deep networks have <em>low</em> bias and high variance; and the learner <em>can</em> control variance (complexity, regularization, data, averaging).</p>\n</div>\n<details class=\"deep\"><summary>Go deeper: beyond squared error</summary>\n<p>The clean three-term decomposition holds for squared error. For classification with 0-1 loss there are several competing definitions of bias and variance, but the qualitative lessons (flexibility raises variance, averaging lowers it, more data lowers it) carry over. Very large modern networks can also show \"double descent\", where test error falls again beyond the point at which the model fits the training data exactly; the classical U-curve remains the right picture for the exam.</p>\n</details>\n",
      "keyPoints": [
        "Expected test error = irreducible noise σ² + bias² + variance; the learner controls only bias and variance",
        "Bias: systematic error of the average model (too simple → underfitting); variance: spread between models trained on different samples (too flexible → overfitting)",
        "Simple models: high bias, low variance; complex models (deep nets, high degree, deep trees, 1-NN): low bias, high variance",
        "More data shrinks variance towards zero but leaves bias unchanged (fixed model family)",
        "kNN: k = 1 has the lowest bias and highest variance; the variance term is σ²/k",
        "Averaging models (bagging, random forests) cuts variance to ρv + (1 − ρ)v/B and leaves bias about the same",
        "A little bias can lower total error: 0.8·x̄ beats x̄ (0.80 versus 1.00 in the worked example); priors (MAP) help with scarce data"
      ],
      "videos": [
        {
          "id": "EuBBz3bI-aA",
          "note": "Core: bias and variance, overfitting and underfitting, shown with a simple versus a squiggly fit."
        },
        {
          "id": "zrEyxfl2-a8",
          "note": "Deep dive: Abu-Mostafa derives the bias-variance decomposition of expected error."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Estimate a mean \\(\\theta = 2\\) from \\(n = 4\\) observations with variance \\(\\sigma^2 = 4\\), using the estimator \\(0.5\\,\\bar{x}\\). What is its expected squared error?",
          "answer": 1.25,
          "tolerance": 0.001,
          "explain": "Bias \\(= 0.5 \\times 2 - 2 = -1\\), so bias squared \\(= 1\\). Variance \\(= 0.5^2 \\times \\sigma^2/n = 0.25 \\times 1 = 0.25\\). Total \\(1.25\\), worse than the unbiased \\(\\bar{x}\\) (1.00) and than \\(0.8\\,\\bar{x}\\) (0.80): too much shrinkage."
        },
        {
          "type": "mcq",
          "q": "Which change increases the variance of a model?",
          "options": [
            "Decreasing k in kNN from 15 to 1",
            "Collecting twice as much training data",
            "Averaging 100 bootstrapped trees",
            "Increasing the L2 penalty λ"
          ],
          "answer": 0,
          "explain": "Smaller \\(k\\) makes kNN more flexible: variance rises (and bias falls). More data, averaging and a stronger penalty all reduce variance."
        },
        {
          "type": "tf",
          "q": "Averaging the predictions of many decision trees mainly reduces bias.",
          "answer": false,
          "explain": "Averaging leaves the expected prediction (and so the bias) about the same and reduces variance, by \\(\\rho v + (1-\\rho)v/B\\)."
        },
        {
          "type": "numeric",
          "q": "Ten models each have prediction variance 1 and pairwise correlation 0.5. What is the variance of their average?",
          "answer": 0.55,
          "tolerance": 0.001,
          "explain": "\\(\\rho v + \\tfrac{1-\\rho}{B}v = 0.5 + 0.5/10 = 0.55\\). Even infinitely many such models could not go below \\(\\rho v = 0.5\\), which is why random forests try to decorrelate their trees."
        },
        {
          "type": "multi",
          "q": "A model family is fixed and the number of training records grows without limit. Which statements are true? (choose all that apply)",
          "options": [
            "Variance tends to zero",
            "Bias stays the same",
            "The irreducible error stays the same",
            "Bias tends to zero"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "More data steadies the fit (variance falls towards 0) but cannot fix what the model family cannot represent (bias), nor the noise in the outcome itself (\\(\\sigma^2\\))."
        },
        {
          "type": "numeric",
          "q": "In kNN regression with outcome noise variance \\(\\sigma^2 = 9\\), what is the variance term of the prediction when \\(k = 3\\)?",
          "answer": 3,
          "tolerance": 0,
          "explain": "The prediction averages 3 independent noisy outcomes: \\(\\sigma^2/k = 9/3 = 3\\). With \\(k = 1\\) it would be 9."
        }
      ],
      "examQuestions": [
        "1400-070",
        "1402-080",
        "1404-071",
        "1401-056",
        "1402-085",
        "1403-078",
        "1400-053"
      ]
    },
    {
      "id": "m03-l06",
      "title": "Overfitting and underfitting: diagnosis and the right remedy",
      "minutes": 35,
      "topics": [
        "ML-03"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> You are given training and test (or validation) numbers and asked for the diagnosis or the remedy. Essentials: avoidable bias \\(\\approx\\) training error \\(-\\) reference error; variance \\(\\approx\\) validation error \\(-\\) training error; treat the larger one. Overfitting: more data, augmentation, a simpler model, regularization, dropout, early stopping. Underfitting: a bigger or more flexible model, less regularization. Tiny example: reference 5%, training 6%, validation 20% gives a 14-point gap, so the model overfits. Common trap: \"100% training, 42% test accuracy\" is answered by dropout; a GAN, an activation function or a new optimizer (Adam, RMSprop) are distractors. Past questions: 1400-098, 1401-075, 1403-094 (that gap), 1400-073, 1401-081, 1401-091, 1401-099, 1401-100, 1403-100, 1404-087. Lab, 5 minutes: below, 10 patients at degree 12 overfit hugely; go back to 30 patients, or down to degree 3, and watch the test error fall.</p>\n</div>\n\n<p><strong>Goals.</strong> By the end of this lesson you can:</p>\n<ul>\n<li>recognise overfitting and underfitting from training and validation (or test) performance;</li>\n<li>separate avoidable bias from variance using a reference error level;</li>\n<li>read learning curves;</li>\n<li>choose a remedy that targets the diagnosed problem, and spot options that are not remedies.</li>\n</ul>\n<p><strong>Before you start.</strong> Lesson <a href=\"#/l/m03-l05\">m03-l05</a> (bias and variance).</p>\n\n<p>Bias and variance are averages over imaginary repeated trainings. In real projects you have one model and a few numbers. This lesson turns those numbers into a diagnosis and the diagnosis into a treatment, much as you would for a patient: the wrong treatment for the right symptoms helps nobody.</p>\n<ul>\n<li><span class=\"term\" data-term=\"Overfitting\">Overfitting</span>: the model fits its training data, noise and quirks included, too closely. Training performance is excellent; performance on new data is much worse. It is the high-variance failure. Think of a resident who memorised the last 20 admissions, down to which consultant was on call, and is lost with patient 21.</li>\n<li><span class=\"term\" data-term=\"Underfitting\">Underfitting</span>: the model is too simple for the real pattern, so it does poorly on the training data and on new data alike. It is the high-bias failure: \"all chest pain is reflux\".</li>\n</ul>\n\n<h2>Reading the numbers</h2>\n<p>Compare three error levels: a <strong>reference</strong> (the best achievable error, often approximated by expert performance), the <strong>training</strong> error and the <strong>validation</strong> (or test) error.</p>\n<div class=\"callout math\">\n\\[ \\text{avoidable bias} \\approx \\text{training error} - \\text{reference error}, \\qquad \\text{variance} \\approx \\text{validation error} - \\text{training error}. \\]\n<p>The second difference is the generalization gap. Whichever is larger is the problem to treat first.</p>\n</div>\n<div class=\"callout example\">\n<p>A skin-lesion classifier; suppose experienced dermatologists misclassify about 5% of these images (a hypothetical reference). Four versions of the model:</p>\n<table class=\"data\">\n<thead><tr><th>Model</th><th class=\"num\">Training error</th><th class=\"num\">Validation error</th><th class=\"num\">Avoidable bias</th><th class=\"num\">Variance (gap)</th><th>Diagnosis</th></tr></thead>\n<tbody>\n<tr><td>A</td><td class=\"num\">6%</td><td class=\"num\">20%</td><td class=\"num\">1</td><td class=\"num\">14</td><td>Overfitting (high variance)</td></tr>\n<tr><td>B</td><td class=\"num\">18%</td><td class=\"num\">19%</td><td class=\"num\">13</td><td class=\"num\">1</td><td>Underfitting (high bias)</td></tr>\n<tr><td>C</td><td class=\"num\">17%</td><td class=\"num\">30%</td><td class=\"num\">12</td><td class=\"num\">13</td><td>Both</td></tr>\n<tr><td>D</td><td class=\"num\">6%</td><td class=\"num\">7%</td><td class=\"num\">1</td><td class=\"num\">1</td><td>Good</td></tr>\n</tbody>\n</table>\n<p>Differences are in percentage points. A network with 100% training accuracy and 42% test accuracy, the case asked three times in past papers, is model A taken to the extreme.</p>\n</div>\n\n<h2>Learning curves</h2>\n<p>A <span class=\"term\" data-term=\"Learning curve\">learning curve</span> plots training and validation error against the number of training examples. Its shape tells you whether more data would help.</p>\n<ul>\n<li><strong>High variance:</strong> training error is low but <em>rises</em> as \\(n\\) grows (more points are harder to memorise), validation error is high but <em>falls</em>, and the gap narrows. More data will help.</li>\n<li><strong>High bias:</strong> both curves quickly meet on a <em>high</em> plateau with a small gap. More data will not help; the model needs more flexibility.</li>\n</ul>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 290\" role=\"img\" aria-label=\"Learning curves. Left, a too-simple model: training and test error meet on a high plateau. Right, a too-flexible model: low training error, high test error, and a gap that closes as data grow\">\n<text x=\"180\" y=\"22\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">Degree 1 (too simple): high bias</text>\n<line x1=\"60\" y1=\"230\" x2=\"315\" y2=\"230\" stroke=\"currentColor\"/>\n<line x1=\"60\" y1=\"45\" x2=\"60\" y2=\"230\" stroke=\"currentColor\"/>\n<text x=\"54\" y=\"234.0\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.0</text>\n<text x=\"54\" y=\"181.1\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.2</text>\n<text x=\"54\" y=\"128.3\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.4</text>\n<text x=\"54\" y=\"75.4\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.6</text>\n<text x=\"65\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">15</text>\n<text x=\"167\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">50</text>\n<text x=\"235\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">120</text>\n<text x=\"303\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">300</text>\n<line x1=\"60\" y1=\"206.2\" x2=\"315\" y2=\"206.2\" stroke=\"currentColor\" stroke-opacity=\"0.5\" stroke-dasharray=\"3 4\"/>\n<polyline points=\"65,146.5 99,141.9 133,137.4 167,133.7 201,131.8 235,130.9 269,130.0 303,129.6\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n<polyline points=\"65,117.5 99,120.3 133,122.9 167,125.0 201,126.1 235,126.7 269,127.2 303,127.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"/>\n<text x=\"500\" y=\"22\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">Degree 7 (flexible): high variance</text>\n<line x1=\"380\" y1=\"230\" x2=\"635\" y2=\"230\" stroke=\"currentColor\"/>\n<line x1=\"380\" y1=\"45\" x2=\"380\" y2=\"230\" stroke=\"currentColor\"/>\n<text x=\"374\" y=\"234.0\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.0</text>\n<text x=\"374\" y=\"181.1\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.2</text>\n<text x=\"374\" y=\"128.3\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.4</text>\n<text x=\"374\" y=\"75.4\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.6</text>\n<text x=\"385\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">15</text>\n<text x=\"487\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">50</text>\n<text x=\"555\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">120</text>\n<text x=\"623\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">300</text>\n<line x1=\"380\" y1=\"206.2\" x2=\"635\" y2=\"206.2\" stroke=\"currentColor\" stroke-opacity=\"0.5\" stroke-dasharray=\"3 4\"/>\n<polyline points=\"385,220.0 419,216.5 453,213.1 487,210.4 521,208.7 555,208.0 589,207.2 623,206.9\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n<polyline points=\"385,62.9 419,172.9 453,195.1 487,201.3 521,203.5 555,204.5 589,205.3 623,205.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"/>\n<text x=\"320\" y=\"266\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">training-set size n (dotted line: noise level 0.09)</text>\n<line x1=\"190\" y1=\"281\" x2=\"216\" y2=\"281\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/><text x=\"222\" y=\"285\" font-size=\"12\" fill=\"currentColor\">training error</text>\n<line x1=\"340\" y1=\"281\" x2=\"366\" y2=\"281\" stroke=\"currentColor\" stroke-width=\"2.5\"/><text x=\"372\" y=\"285\" font-size=\"12\" fill=\"currentColor\">test error</text>\n</svg>\n<figcaption>Simulated learning curves (median of 20,000 training sets per size, two runs averaged; true curve \\(\\sin(\\pi x + 0.6)\\), noise variance 0.09). Degree 1: training error 0.32 → 0.38, test error 0.43 → 0.39, stuck far above the noise level. Degree 7: training error 0.04 → 0.09, test error 0.63 → 0.09, closing in on the noise level as data grow.</figcaption>\n</figure>\n<p>This is exactly the scenario of questions 1401-099 and 1401-100: test error falls and training error rises as the training set grows, training error is low and test error much higher. The model has high <em>variance</em>. Adding a layer would lower its bias further and raise its variance: the wrong direction for this patient.</p>\n\n<h2>Matching the remedy to the problem</h2>\n<table class=\"data\">\n<thead><tr><th>Problem</th><th>Remedies that work</th><th>Looks tempting, does not help</th></tr></thead>\n<tbody>\n<tr><td><strong>High variance</strong> (overfitting)</td><td>More training data; data augmentation; a simpler model (fewer features, layers or units, lower degree); regularization (L2 or L1 penalties); <span class=\"term\" data-term=\"Dropout\">dropout</span>; early stopping; averaging several models</td><td>A bigger network; swapping the optimizer (Adam, RMSprop) or the activation function (sigmoid, tanh); a GAN</td></tr>\n<tr><td><strong>High bias</strong> (underfitting)</td><td>A bigger or more flexible model (more layers or units, higher degree, better features); less regularization (smaller penalty, higher dropout keep probability); better optimization (normalized inputs, a tuned learning rate, longer training)</td><td>More training data; more regularization; a smaller network</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p><strong>Dropout in numbers.</strong> During training, dropout keeps each unit with probability \\(p\\) (the keep probability) and silences it otherwise. In a layer of 200 units, \\(p = 0.5\\) leaves about \\(200 \\times 0.5 = 100\\) units active at each step; \\(p = 0.8\\) leaves about 160. A higher keep probability means weaker regularization: the right move when training error is too high (1401-081), the wrong one when the model overfits.</p>\n</div>\n<div class=\"callout clinical\">\n<p>A deterioration score that reaches 99% accuracy on its development cohort and 71% on next month's admissions is not \"almost perfect\"; it is overfitted. Before deployment, ask for the training and validation numbers side by side, and for the learning curve if the team is asking for more data: if both errors already sit on a high plateau, more data will not rescue it.</p>\n</div>\n<div class=\"widget\" data-widget=\"fit-overfit\" data-opts='{\"n\": 30, \"noise\": 0.5, \"degree\": 1}'></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise: diagnose, then treat.</strong> The lab opens with 30 training patients, noise SD 0.5 (noise floor \\(0.250\\)) and degree 1.</p>\n<ol>\n<li><strong>Underfitting.</strong> Read the errors at degree 1: training 0.430, test 0.568, both far above the floor. Raise the degree to 3: training 0.265, test 0.268, now at the floor. The remedy for high bias was more flexibility; more patients would not have lowered the degree-1 error.</li>\n<li><strong>Overfitting.</strong> Set <em>Training patients</em> to 10 and the degree to 12: training error about 0.000 and test error about \\(8.7 \\times 10^{4}\\), a gap of five orders of magnitude. Two cures: raise <em>Training patients</em> back to 30 at degree 12 (training 0.133, test 1.860, about 47,000 times better), or keep 10 patients and lower the degree to 3 (training 0.200, test 0.514).</li>\n</ol>\n<p>What it shows: the same two numbers (training and test error) tell you which problem you have, and the right remedy differs: flexibility, regularization or data for variance; flexibility alone for bias.</p>\n</div>\n<div class=\"callout exam\">\n<p>★ core concept: \"100% training versus 42% test accuracy, what reduces the gap?\" appeared in 1400 (1400-098), 1401 (1401-075, with 45%) and 1403 (1403-094); the answer is dropout every time, and the distractors are a GAN, an activation function and an optimizer. Also asked: remedies for overfitting, \"all three\" (1400-073); underfitting fixes (1401-081: raise the keep probability; 1401-091: more data is least likely to lower training error); the definition (1403-100); and the deep network without regularization (1404-087: high variance, overfitting).</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Training accuracy alone says nothing about overfitting; you need the validation number next to it. And \"more data always helps\" is false: it treats variance, not bias.</p>\n</div>\n<details class=\"deep\"><summary>Go deeper: model bias versus estimation bias</summary>\n<p>Some past questions (1401-099, 1401-100) use two kinds of bias, terminology from <em>The Elements of Statistical Learning</em>. <strong>Model bias</strong> is the gap between the truth and the best function in the model family: it shrinks when the family grows (more layers, more features). <strong>Estimation bias</strong> is the gap between that best function and the average fitted model: zero for ordinary least squares, positive when the fitting procedure shrinks the estimates, as ridge regression does in exchange for lower variance.</p>\n</details>\n",
      "keyPoints": [
        "Overfitting: excellent training, much worse validation/test performance (high variance); underfitting: poor on both (high bias)",
        "Avoidable bias ≈ training error − reference (expert) error; variance ≈ validation error − training error",
        "High-variance learning curve: low but rising training error, high but falling validation error, a narrowing gap; more data helps",
        "High-bias learning curve: both errors meet on a high plateau; more data does not help, more flexibility does",
        "Variance remedies: more data, augmentation, simpler model, L2/L1 regularization, dropout, early stopping, ensembles",
        "Bias remedies: bigger model, better features, less regularization (higher dropout keep probability), better optimization such as normalized inputs",
        "Not remedies for overfitting: bigger networks, switching optimizer or activation, GANs; train 100% / test 42% → dropout"
      ],
      "videos": [
        {
          "id": "zrEyxfl2-a8",
          "note": "Deep dive: learning curves and the bias-variance view of generalization (Abu-Mostafa)."
        },
        {
          "id": "EuBBz3bI-aA",
          "note": "Core refresher: overfitting versus underfitting with a simple and a squiggly fit."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "A model has 99% training accuracy and 71% validation accuracy, and experts reach about 97%. What is the main problem?",
          "options": [
            "High variance (overfitting)",
            "High bias (underfitting)",
            "Irreducible error",
            "The validation set is too large"
          ],
          "answer": 0,
          "explain": "Training performance beats the expert reference (no avoidable bias), but validation is 28 points worse than training: a large generalization gap, the sign of high variance."
        },
        {
          "type": "numeric",
          "q": "Expert error is 2%, training error 9% and validation error 10%. What is the avoidable bias, in percentage points?",
          "answer": 7,
          "tolerance": 0,
          "explain": "Avoidable bias \\(\\approx 9 - 2 = 7\\) points, while the variance (gap) is only \\(10 - 9 = 1\\) point: an underfitting problem. Make the model more flexible or regularize it less."
        },
        {
          "type": "multi",
          "q": "Which of these typically reduce overfitting? (choose all that apply)",
          "options": [
            "Dropout",
            "Data augmentation",
            "Adding more layers",
            "Early stopping"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "Dropout, augmentation and early stopping all restrain or enrich training so the network cannot memorise noise. More layers add capacity and usually make overfitting worse."
        },
        {
          "type": "tf",
          "q": "For a model with high bias, collecting more training data will substantially reduce its training error.",
          "answer": false,
          "explain": "More data treats variance. A model too simple for the pattern stays too simple however many examples it sees; its training error stays on the high plateau, or even rises slightly."
        },
        {
          "type": "mcq",
          "q": "A learning curve shows training error low and slowly rising, validation error much higher and falling, and the gap narrowing as the training set grows. Which action is most promising?",
          "options": [
            "Collect more training data",
            "Use a bigger network",
            "Reduce regularization",
            "Train for more epochs"
          ],
          "answer": 0,
          "explain": "This is the high-variance signature, and the curves are converging: more data will narrow the gap further. A bigger network, less regularization and longer training all increase the tendency to overfit."
        },
        {
          "type": "numeric",
          "q": "During training, a dropout layer of 200 units has keep probability 0.8. About how many units are active at each training step?",
          "answer": 160,
          "tolerance": 0,
          "explain": "\\(200 \\times 0.8 = 160\\) on average. Raising the keep probability (fewer units dropped) weakens the regularization."
        }
      ],
      "examQuestions": [
        "1403-100",
        "1404-087",
        "1401-099",
        "1401-100",
        "1400-073",
        "1400-098",
        "1401-075",
        "1403-094",
        "1401-081",
        "1401-091"
      ]
    },
    {
      "id": "m03-l07",
      "title": "Regularization: ridge, lasso and elastic net",
      "minutes": 40,
      "topics": [
        "ML-04"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Know what each regularizer does and which techniques are not regularizers. Essentials: ridge (L2) adds \\(\\lambda\\sum w_j^2\\) and shrinks every weight without zeroing it; lasso (L1) adds \\(\\lambda\\sum |w_j|\\) and sets some weights exactly to 0 (sparse, so it selects features); ridge trades a little more bias for less variance. Tiny example: with \\(\\sum x_iy_i = 28\\) and \\(\\sum x_i^2 = 14\\), \\(\\lambda = 14\\) gives a ridge slope of \\(28/28 = 1.0\\) and a lasso slope of \\((28 - 7)/14 = 1.5\\); at \\(\\lambda = 56\\) the lasso slope is 0. Common trap: switching SGD to Adam and standardizing the inputs do not reduce overfitting, and removing features never reduces bias. Past questions: 1404-111, 1400-055, 1402-098, 1400-054, 1401-085, 1400-086, 1402-086, 1400-099, 1404-093. Lab, 3 minutes: below, raise the ridge penalty from 0 to 0.01 at degree 12; test error falls from 5.05 to 0.45.</p>\n</div>\n\n<p><strong>Goals.</strong> By the end of this lesson you can:</p>\n<ul>\n<li>compute one-feature ridge and lasso estimates by hand;</li>\n<li>explain shrinkage versus exact zeros, and the prior behind each penalty;</li>\n<li>explain why features are standardized before penalizing and how the penalty strength is chosen;</li>\n<li>sort deep-learning techniques into regularizers and non-regularizers.</li>\n</ul>\n<p><strong>Before you start.</strong> Lessons <a href=\"#/l/m03-l05\">m03-l05</a> (bias and variance) and <a href=\"#/l/m03-l06\">m03-l06</a> (remedies for overfitting).</p>\n\n<p><span class=\"term\" data-term=\"Regularization\">Regularization</span> means adding a price for complexity to the training loss: fit the data, but keep the weights small unless the data insist. Clinicians do this instinctively with a new biomarker: one small study with a dramatic effect should not move your practice much; a large, consistent body of evidence should.</p>\n\n<h2>The penalized loss</h2>\n<div class=\"callout math\">\n\\[ J(w) = \\underbrace{\\sum_{i=1}^{n}\\big(y_i - \\hat{y}_i\\big)^2}_{\\text{fit to the data}} \\; + \\; \\lambda \\, P(w), \\qquad \\lambda \\ge 0, \\]\n<ul>\n<li><span class=\"term\" data-term=\"Ridge regression\">Ridge</span> (L2): \\(P(w) = \\sum_j w_j^2\\);</li>\n<li><span class=\"term\" data-term=\"Lasso\">Lasso</span> (L1): \\(P(w) = \\sum_j |w_j|\\);</li>\n<li><span class=\"term\" data-term=\"Elastic net\">Elastic net</span>: \\(\\lambda_1\\sum_j |w_j| + \\lambda_2\\sum_j w_j^2\\).</li>\n</ul>\n<p>\\(\\lambda = 0\\) gives ordinary least squares; as \\(\\lambda\\) grows, the weights are pulled towards zero. The intercept is normally left unpenalized. Software differs in scaling (some divide the data term by \\(2n\\)), which changes the numbers but not the behaviour.</p>\n</div>\n\n<h2>Ridge and lasso in one dimension</h2>\n<p>Use the data of <a href=\"#/l/m03-l03\">m03-l03</a> (model \\(\\hat{y} = \\beta x\\), \\(\\sum x_i^2 = 14\\), \\(\\sum x_i y_i = 28\\), least-squares slope \\(28/14 = 2\\)). Setting the derivative of \\(J\\) to zero gives closed forms:</p>\n<div class=\"callout math\">\n\\[ \\hat{\\beta}_{\\text{ridge}} = \\frac{\\sum x_iy_i}{\\sum x_i^2 + \\lambda}, \\qquad \\hat{\\beta}_{\\text{lasso}} = \\operatorname{sign}\\Big(\\sum x_iy_i\\Big)\\,\\frac{\\max\\big(0,\\ |\\sum x_iy_i| - \\lambda/2\\big)}{\\sum x_i^2}. \\]\n<p>Ridge divides by a larger number: the slope shrinks smoothly but never reaches zero. Lasso subtracts a fixed amount (\"soft thresholding\"): the slope moves towards zero and lands <em>exactly</em> on zero once \\(\\lambda \\ge 2|\\sum x_iy_i|\\).</p>\n</div>\n<div class=\"callout example\">\n<table class=\"data\">\n<thead><tr><th class=\"num\">\\(\\lambda\\)</th><th class=\"num\">Ridge slope \\(28/(14 + \\lambda)\\)</th><th class=\"num\">Lasso slope \\((28 - \\lambda/2)/14\\), floored at 0</th></tr></thead>\n<tbody><tr><td class=\"num\">0</td><td class=\"num\">2.000</td><td class=\"num\">2.000</td></tr><tr><td class=\"num\">7</td><td class=\"num\">1.333</td><td class=\"num\">1.750</td></tr><tr><td class=\"num\">14</td><td class=\"num\">1.000</td><td class=\"num\">1.500</td></tr><tr><td class=\"num\">28</td><td class=\"num\">0.667</td><td class=\"num\">1.000</td></tr><tr><td class=\"num\">56</td><td class=\"num\">0.400</td><td class=\"num\">0.000</td></tr></tbody>\n</table>\n<p>At \\(\\lambda = 14\\) ridge halves the slope (\\(28/28 = 1.0\\)) while lasso gives \\((28 - 7)/14 = 1.5\\); at \\(\\lambda = 56\\) ridge still gives \\(28/70 = 0.4\\) but lasso has switched the feature off completely.</p>\n</div>\n\n<h2>Why the lasso produces exact zeros</h2>\n<p>Penalizing is equivalent to minimizing the squared error inside a budget: \\(\\sum|w_j| \\le t\\) for the lasso, \\(\\sum w_j^2 \\le t^2\\) for ridge. The solution is where the smallest reachable contour of the squared error first touches the budget region. The lasso's region is a diamond whose corners sit on the axes, so the touching point is very often a corner, where some coefficients are exactly zero. Ridge's circle has no corners, so both coefficients usually stay non-zero.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 270\" role=\"img\" aria-label=\"Lasso and ridge constraint regions with loss contours: the contour touches the lasso diamond at a corner, where one coefficient is zero, and touches the ridge circle where both coefficients are non-zero\">\n<line x1=\"22\" y1=\"165\" x2=\"272\" y2=\"165\" stroke=\"currentColor\" stroke-opacity=\"0.6\"/>\n<line x1=\"100\" y1=\"243\" x2=\"100\" y2=\"61\" stroke=\"currentColor\" stroke-opacity=\"0.6\"/>\n<text x=\"268\" y=\"183\" text-anchor=\"end\" font-size=\"13\" fill=\"currentColor\">β₁</text>\n<text x=\"108\" y=\"73\" font-size=\"13\" fill=\"currentColor\">β₂</text>\n<polygon points=\"162.4,165.0 100.0,102.6 37.6,165.0 100.0,227.4\" fill=\"var(--accent)\" fill-opacity=\"0.18\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<polyline points=\"228.3,127.1 227.9,125.0 227.3,122.9 226.5,120.7 225.6,118.6 224.5,116.5 223.2,114.5 221.8,112.5 220.2,110.6 218.6,108.8 216.8,107.2 214.9,105.6 212.9,104.2 210.9,102.9 208.8,101.8 206.7,100.9 204.5,100.1 202.4,99.5 200.3,99.1 198.2,98.8 196.1,98.8 194.1,98.9 192.2,99.3 190.3,99.8 188.6,100.5 187.0,101.3 185.5,102.4 184.2,103.6 183.0,104.9 181.9,106.4 181.1,108.0 180.4,109.7 179.9,111.6 179.5,113.5 179.4,115.5 179.4,117.6 179.7,119.7 180.1,121.8 180.7,123.9 181.5,126.1 182.4,128.2 183.5,130.3 184.8,132.3 186.2,134.3 187.8,136.2 189.4,138.0 191.2,139.6 193.1,141.2 195.1,142.6 197.1,143.9 199.2,145.0 201.3,145.9 203.5,146.7 205.6,147.3 207.7,147.7 209.8,148.0 211.9,148.0 213.9,147.9 215.8,147.5 217.7,147.0 219.4,146.3 221.0,145.5 222.5,144.4 223.8,143.2 225.0,141.9 226.1,140.4 226.9,138.8 227.6,137.1 228.1,135.2 228.5,133.3 228.6,131.3 228.6,129.2 228.3,127.1\" fill=\"none\" stroke=\"currentColor\" stroke-dasharray=\"4 4\" stroke-opacity=\"0.6\"/>\n<polyline points=\"252.7,130.9 251.8,126.6 250.6,122.3 249.1,118.0 247.2,113.8 244.9,109.6 242.4,105.5 239.6,101.6 236.5,97.8 233.1,94.3 229.6,90.9 225.8,87.8 221.9,85.0 217.8,82.5 213.6,80.2 209.4,78.3 205.1,76.8 200.8,75.6 196.5,74.7 192.3,74.3 188.2,74.2 184.2,74.5 180.3,75.1 176.7,76.1 173.2,77.5 170.0,79.3 167.0,81.3 164.3,83.7 161.9,86.4 159.9,89.4 158.1,92.6 156.7,96.1 155.7,99.7 155.1,103.6 154.8,107.6 154.9,111.7 155.3,115.9 156.2,120.2 157.4,124.5 158.9,128.8 160.8,133.0 163.1,137.2 165.6,141.3 168.4,145.2 171.5,149.0 174.9,152.5 178.4,155.9 182.2,159.0 186.1,161.8 190.2,164.3 194.4,166.6 198.6,168.5 202.9,170.0 207.2,171.2 211.5,172.1 215.7,172.5 219.8,172.6 223.8,172.3 227.7,171.7 231.3,170.7 234.8,169.3 238.0,167.5 241.0,165.5 243.7,163.1 246.1,160.4 248.1,157.4 249.9,154.2 251.3,150.7 252.3,147.1 252.9,143.2 253.2,139.2 253.1,135.1 252.7,130.9\" fill=\"none\" stroke=\"currentColor\" stroke-dasharray=\"4 4\" stroke-opacity=\"0.6\"/>\n<polyline points=\"273.5,134.1 272.3,128.0 270.6,121.8 268.4,115.7 265.7,109.7 262.5,103.7 258.9,97.9 254.8,92.3 250.4,86.9 245.6,81.8 240.5,77.0 235.1,72.6 229.5,68.5 223.7,64.9 217.7,61.7 211.7,59.0 205.6,56.8 199.4,55.1 193.3,53.9 187.3,53.2 181.4,53.1 175.7,53.5 170.2,54.4 165.0,55.9 160.0,57.9 155.4,60.3 151.2,63.3 147.3,66.7 143.9,70.6 140.9,74.8 138.5,79.4 136.5,84.4 135.0,89.6 134.1,95.1 133.7,100.8 133.8,106.7 134.5,112.7 135.7,118.8 137.4,125.0 139.6,131.1 142.3,137.1 145.5,143.1 149.1,148.9 153.2,154.5 157.6,159.9 162.4,165.0 167.5,169.8 172.9,174.2 178.5,178.3 184.3,181.9 190.3,185.1 196.3,187.8 202.4,190.0 208.6,191.7 214.7,192.9 220.7,193.6 226.6,193.7 232.3,193.3 237.8,192.4 243.0,190.9 248.0,188.9 252.6,186.5 256.8,183.5 260.7,180.1 264.1,176.2 267.1,172.0 269.5,167.4 271.5,162.4 273.0,157.2 273.9,151.7 274.3,146.0 274.2,140.1 273.5,134.1\" fill=\"none\" stroke=\"currentColor\"/>\n<circle cx=\"204.0\" cy=\"123.4\" r=\"4\" fill=\"currentColor\"/>\n<text x=\"212.0\" y=\"117.4\" font-size=\"13\" fill=\"currentColor\">least squares</text>\n<circle cx=\"162.4\" cy=\"165.0\" r=\"6\" fill=\"var(--accent)\" stroke=\"currentColor\" stroke-width=\"1.5\"/>\n<text x=\"162.4\" y=\"191.0\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">β₂ = 0</text>\n<text x=\"170\" y=\"22\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">Lasso (L1): |β₁| + |β₂| ≤ t</text>\n<line x1=\"342\" y1=\"165\" x2=\"592\" y2=\"165\" stroke=\"currentColor\" stroke-opacity=\"0.6\"/>\n<line x1=\"420\" y1=\"243\" x2=\"420\" y2=\"61\" stroke=\"currentColor\" stroke-opacity=\"0.6\"/>\n<text x=\"588\" y=\"183\" text-anchor=\"end\" font-size=\"13\" fill=\"currentColor\">β₁</text>\n<text x=\"428\" y=\"73\" font-size=\"13\" fill=\"currentColor\">β₂</text>\n<circle cx=\"420\" cy=\"165\" r=\"62.4\" fill=\"var(--accent)\" fill-opacity=\"0.18\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n<polyline points=\"543.5,126.4 543.2,124.7 542.7,123.0 542.1,121.2 541.3,119.5 540.4,117.9 539.4,116.2 538.3,114.6 537.0,113.1 535.7,111.7 534.3,110.4 532.8,109.1 531.2,108.0 529.5,107.0 527.9,106.1 526.2,105.3 524.4,104.7 522.7,104.2 521.0,103.9 519.3,103.7 517.7,103.6 516.0,103.7 514.5,104.0 513.0,104.4 511.6,105.0 510.3,105.7 509.1,106.5 508.1,107.5 507.1,108.5 506.3,109.7 505.6,111.0 505.0,112.4 504.6,113.9 504.3,115.4 504.2,117.1 504.3,118.7 504.5,120.4 504.8,122.1 505.3,123.8 505.9,125.6 506.7,127.3 507.6,128.9 508.6,130.6 509.7,132.2 511.0,133.7 512.3,135.1 513.7,136.4 515.2,137.7 516.8,138.8 518.5,139.8 520.1,140.7 521.8,141.5 523.6,142.1 525.3,142.6 527.0,142.9 528.7,143.1 530.3,143.2 532.0,143.1 533.5,142.8 535.0,142.4 536.4,141.8 537.7,141.1 538.9,140.3 539.9,139.3 540.9,138.3 541.7,137.1 542.4,135.8 543.0,134.4 543.4,132.9 543.7,131.4 543.8,129.7 543.7,128.1 543.5,126.4\" fill=\"none\" stroke=\"currentColor\" stroke-dasharray=\"4 4\" stroke-opacity=\"0.6\"/>\n<polyline points=\"563.1,129.4 562.4,126.0 561.4,122.5 560.2,119.1 558.7,115.7 556.9,112.3 554.8,109.1 552.6,105.9 550.1,102.9 547.4,100.0 544.5,97.3 541.5,94.8 538.3,92.6 535.1,90.5 531.7,88.7 528.3,87.2 524.9,86.0 521.4,85.0 518.0,84.3 514.6,83.9 511.3,83.9 508.1,84.1 505.0,84.6 502.0,85.4 499.3,86.6 496.7,87.9 494.3,89.6 492.1,91.5 490.2,93.7 488.5,96.1 487.2,98.7 486.0,101.4 485.2,104.4 484.7,107.5 484.5,110.7 484.5,114.0 484.9,117.4 485.6,120.8 486.6,124.3 487.8,127.7 489.3,131.1 491.1,134.5 493.2,137.7 495.4,140.9 497.9,143.9 500.6,146.8 503.5,149.5 506.5,152.0 509.7,154.2 512.9,156.3 516.3,158.1 519.7,159.6 523.1,160.8 526.6,161.8 530.0,162.5 533.4,162.9 536.7,162.9 539.9,162.7 543.0,162.2 546.0,161.4 548.7,160.2 551.3,158.9 553.7,157.2 555.9,155.3 557.8,153.1 559.5,150.7 560.8,148.1 562.0,145.4 562.8,142.4 563.3,139.3 563.5,136.1 563.5,132.8 563.1,129.4\" fill=\"none\" stroke=\"currentColor\" stroke-dasharray=\"4 4\" stroke-opacity=\"0.6\"/>\n<polyline points=\"579.8,132.0 578.9,127.1 577.5,122.1 575.7,117.2 573.5,112.4 571.0,107.6 568.1,102.9 564.8,98.4 561.3,94.1 557.4,90.0 553.3,86.1 549.0,82.6 544.5,79.3 539.8,76.4 535.0,73.9 530.2,71.7 525.3,69.9 520.3,68.5 515.4,67.6 510.6,67.0 505.9,66.9 501.3,67.3 496.8,68.0 492.6,69.2 488.7,70.8 485.0,72.7 481.5,75.1 478.5,77.9 475.7,80.9 473.3,84.4 471.4,88.1 469.8,92.0 468.6,96.2 467.9,100.7 467.5,105.3 467.6,110.0 468.2,114.8 469.1,119.7 470.5,124.7 472.3,129.6 474.5,134.4 477.0,139.2 479.9,143.9 483.2,148.4 486.7,152.7 490.6,156.8 494.7,160.7 499.0,164.2 503.5,167.5 508.2,170.4 513.0,172.9 517.8,175.1 522.7,176.9 527.7,178.3 532.6,179.2 537.4,179.8 542.1,179.9 546.7,179.5 551.2,178.8 555.4,177.6 559.3,176.0 563.0,174.1 566.5,171.7 569.5,168.9 572.3,165.9 574.7,162.4 576.6,158.7 578.2,154.8 579.4,150.6 580.1,146.1 580.5,141.5 580.4,136.8 579.8,132.0\" fill=\"none\" stroke=\"currentColor\"/>\n<circle cx=\"524.0\" cy=\"123.4\" r=\"4\" fill=\"currentColor\"/>\n<text x=\"532.0\" y=\"117.4\" font-size=\"13\" fill=\"currentColor\">least squares</text>\n<circle cx=\"475.3\" cy=\"136.2\" r=\"6\" fill=\"var(--accent)\" stroke=\"currentColor\" stroke-width=\"1.5\"/>\n<text x=\"463.3\" y=\"124.2\" text-anchor=\"end\" font-size=\"13\" fill=\"currentColor\">both ≠ 0</text>\n<text x=\"490\" y=\"22\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">Ridge (L2): β₁² + β₂² ≤ t²</text>\n</svg>\n<figcaption>Same squared-error contours (centred on the least-squares estimate) and the same budget. The lasso solution lands on a corner with \\(\\beta_2 = 0\\); the ridge solution has both coefficients non-zero. Computed with a constrained optimizer.</figcaption>\n</figure>\n<p>The lasso is therefore also a <strong>feature-selection</strong> method. Removing features, by the lasso or by hand, is worth doing to reduce variance, to speed up and cheapen prediction (fewer tests to order) and to make a model interpretable. It is never a way to reduce bias: a smaller hypothesis space can only keep or increase bias (question 1400-054).</p>\n<div class=\"callout clinical\">\n<p>Health records hold hundreds of candidate predictors. An L1-penalized logistic regression can turn them into a risk score that uses a handful, which clinicians can read, check and compute: the MIT lecture on risk stratification linked below shows this for type 2 diabetes. When predictors come in correlated groups (C-reactive protein, procalcitonin and white cell count all tracking inflammation), the lasso tends to keep one of the group somewhat arbitrarily; the elastic net's L2 part lets correlated predictors share the weight.</p>\n</div>\n\n<h2>Practical rules</h2>\n<ul>\n<li><strong>Standardize first.</strong> The penalty acts on coefficient sizes, which depend on units. A creatinine coefficient per µmol/L is \\(1/88.4\\) of the coefficient per mg/dL, so its ridge penalty is \\(88.4^2 \\approx 7{,}815\\) times smaller: the choice of units, not the evidence, would decide what gets shrunk. Scale every feature to mean 0 and standard deviation 1 (using the training data only) before penalizing.</li>\n<li><strong>Choose \\(\\lambda\\) by validation or cross-validation</strong> (lesson <a href=\"#/l/m03-l08\">m03-l08</a>), never on the test set.</li>\n<li><strong>Too much is underfitting.</strong> As \\(\\lambda \\to \\infty\\) every weight goes to zero; a regularization coefficient that is too large causes high bias.</li>\n</ul>\n\n<h2>The Bayesian view</h2>\n<div class=\"callout math\">\n<p>Penalized least squares is maximum a posteriori (MAP) estimation. With Gaussian noise of variance \\(\\sigma^2\\):</p>\n<ul>\n<li>a <strong>Gaussian</strong> prior \\(w_j \\sim \\mathcal{N}(0, \\tau^2)\\) gives ridge, with \\(\\lambda = \\sigma^2/\\tau^2\\);</li>\n<li>a <strong>Laplace</strong> (double-exponential) prior, peaked at zero, gives the lasso.</li>\n</ul>\n<p>A strong prior belief that effects are small (small \\(\\tau^2\\)) means a large \\(\\lambda\\). This is why \"Bayesian estimation can prevent overfitting\" is a true statement, and why \"L2 imposes a Poisson prior\" is false.</p>\n</div>\n\n<h2>Regularization in neural networks</h2>\n<table class=\"data\">\n<thead><tr><th>Technique</th><th>Regularizes?</th><th>How</th></tr></thead>\n<tbody>\n<tr><td>Weight decay (L2), L1 penalty</td><td>Yes</td><td>Penalize weight size; L1 makes weights sparse</td></tr>\n<tr><td>Dropout</td><td>Yes</td><td>Randomly silences units during training</td></tr>\n<tr><td><span class=\"term\" data-term=\"Early stopping\">Early stopping</span></td><td>Yes</td><td>Stops when validation performance stops improving</td></tr>\n<tr><td>Data augmentation</td><td>Yes</td><td>Enlarges the training set with realistic variations</td></tr>\n<tr><td>Batch normalization</td><td>Mildly</td><td>Batch-statistics noise; stronger with small batches (layer normalization does not depend on batch size)</td></tr>\n<tr><td>Switching SGD to Adam or RMSprop</td><td>No</td><td>Changes how the loss is minimized, not what the model can fit</td></tr>\n<tr><td>Standardizing inputs (StandardScaler)</td><td>No</td><td>Rescales features; helps optimization and fair penalties</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p><strong>Early stopping in practice.</strong> Validation loss after each epoch:</p>\n<table class=\"data\">\n<thead><tr><th>Epoch</th><th class=\"num\">1</th><th class=\"num\">2</th><th class=\"num\">3</th><th class=\"num\">4</th><th class=\"num\">5</th><th class=\"num\">6</th><th class=\"num\">7</th><th class=\"num\">8</th><th class=\"num\">9</th></tr></thead>\n<tbody><tr><td>Validation loss</td><td class=\"num\">0.62</td><td class=\"num\">0.48</td><td class=\"num\">0.41</td><td class=\"num\">0.37</td><td class=\"num\">0.35</td><td class=\"num\">0.34</td><td class=\"num\">0.345</td><td class=\"num\">0.36</td><td class=\"num\">0.38</td></tr></tbody>\n</table>\n<p>The best value is at epoch 6. With a patience of 3 epochs, epochs 7, 8 and 9 bring no improvement, so training stops after epoch 9 and the epoch-6 weights are restored. Meanwhile the training loss kept falling: early stopping deliberately gives up training accuracy to gain test accuracy.</p>\n</div>\n<div class=\"widget\" data-widget=\"fit-overfit\" data-opts='{\"n\": 20, \"noise\": 0.5, \"degree\": 12}'></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise: turn the ridge dial.</strong> The lab opens with 20 training patients, noise SD 0.5 (noise floor \\(0.250\\)) and degree 12, which overfits when the penalty \\(\\lambda\\) is 0 (the lab penalizes the polynomial coefficients and not the intercept). Raise <em>Ridge penalty \\(\\lambda\\)</em> in steps and read the errors:</p>\n<table class=\"data\">\n<thead><tr><th class=\"num\">\\(\\lambda\\)</th><th class=\"num\">0 (none)</th><th class=\"num\">0.0001</th><th class=\"num\">0.001</th><th class=\"num\">0.01</th><th class=\"num\">0.1</th><th class=\"num\">1</th></tr></thead>\n<tbody>\n<tr><td>Training error</td><td class=\"num\">0.160</td><td class=\"num\">0.161</td><td class=\"num\">0.164</td><td class=\"num\">0.169</td><td class=\"num\">0.237</td><td class=\"num\">0.572</td></tr>\n<tr><td>Test error</td><td class=\"num\">5.050</td><td class=\"num\">2.140</td><td class=\"num\">0.661</td><td class=\"num\">0.445</td><td class=\"num\">0.439</td><td class=\"num\">0.719</td></tr>\n</tbody>\n</table>\n<p>Expected: training error only rises as \\(\\lambda\\) grows, while test error falls steeply, reaches its minimum of about 0.42 near \\(\\lambda = 0.05\\) and then rises again; at \\(\\lambda = 1\\) the curve is almost flat (underfitting). That is the shrinkage of this lesson at work: a little bias bought a very large reduction in variance. The test patients here only illustrate the dial; in a real project \\(\\lambda\\) is chosen on validation data (lesson <a href=\"#/l/m03-l08\">m03-l08</a>), never on the test set.</p>\n</div>\n<div class=\"callout exam\">\n<p>Past questions: the goal of L2 regularization, small weights (1404-111); ridge versus ordinary regression, larger bias and smaller variance (1400-055); which regularizer makes weights sparse, L1 (1402-098); why remove features, not to reduce bias (1400-054); true statements about regularizers, batch normalization regularizes especially with small batches (1401-085); what does <em>not</em> reduce overfitting, Adam instead of SGD (1400-086) and StandardScaler (1402-086); and early stopping, better test accuracy by stopping at the validation optimum (1400-099, 1404-093).</p>\n</div>\n<div class=\"callout pitfall\">\n<p>L2 is the Gaussian prior and L1 the Laplace prior. Ridge shrinks but does not select; lasso selects. Normalizing data is not regularizing a model, and a faster optimizer is not a regularizer.</p>\n</div>\n",
      "keyPoints": [
        "Regularized loss = data fit + λ·penalty: ridge λΣw², lasso λΣ|w|, elastic net both; λ = 0 is ordinary least squares",
        "One feature: ridge slope Σxy/(Σx² + λ) shrinks but never reaches 0; lasso (Σxy − λ/2)/Σx² hits exactly 0 once λ ≥ 2|Σxy|",
        "Lasso gives sparse models (feature selection) because its diamond-shaped constraint has corners on the axes",
        "Ridge versus ordinary least squares: larger bias, smaller variance; choose λ by (cross-)validation, too large λ underfits",
        "L2 = Gaussian prior, L1 = Laplace prior (MAP view); standardize features before penalizing",
        "Removing features lowers variance, speeds prediction and aids interpretation; it never lowers bias",
        "Neural-network regularizers: weight decay, L1, dropout, early stopping, augmentation, batch norm (mild); not Adam, not StandardScaler"
      ],
      "videos": [
        {
          "id": "Q81RR3yKn30",
          "note": "Core: ridge (L2) regression trades a little bias for less variance, with the penalty chosen by cross-validation."
        },
        {
          "id": "-OOsfj5Revo",
          "note": "Deep dive: least squares, ridge, lasso (exact zeros) and elastic net, with coefficient paths."
        },
        {
          "id": "_shuV1tJbTU",
          "note": "Medical: type 2 diabetes risk stratification in which L1-regularized logistic regression selects a sparse set of features."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "With \\(\\sum x_iy_i = 28\\), \\(\\sum x_i^2 = 14\\) and penalty \\(\\lambda = 28\\), what is the one-feature ridge slope \\(\\sum x_iy_i/(\\sum x_i^2 + \\lambda)\\)? (three decimals)",
          "answer": 0.667,
          "tolerance": 0.001,
          "explain": "\\(28/(14 + 28) = 28/42 = 0.667\\), one third of the least-squares slope 2.0, but still not zero."
        },
        {
          "type": "numeric",
          "q": "For the loss \\(\\sum_i (y_i - \\beta x_i)^2 + \\lambda|\\beta|\\) with \\(\\sum x_iy_i = 28\\), what is the smallest \\(\\lambda\\) that makes the lasso slope exactly zero?",
          "answer": 56,
          "tolerance": 0,
          "explain": "The lasso slope is \\((28 - \\lambda/2)/14\\) while positive, which reaches 0 at \\(\\lambda/2 = 28\\), that is \\(\\lambda = 56\\)."
        },
        {
          "type": "mcq",
          "q": "Which penalty can set coefficients exactly to zero, so that it also selects features?",
          "options": [
            "L1 (lasso)",
            "L2 (ridge)",
            "Neither",
            "Only both together (elastic net)"
          ],
          "answer": 0,
          "explain": "L1 pulls every coefficient with the same force and zeroes those whose contribution is weaker; its constraint region has corners on the axes. L2 only shrinks. The elastic net can zero coefficients too, but because of its L1 part, so it is not required."
        },
        {
          "type": "tf",
          "q": "L2 regularization corresponds to placing a Laplace prior on the weights.",
          "answer": false,
          "explain": "L2 corresponds to a Gaussian prior (ridge, \\(\\lambda = \\sigma^2/\\tau^2\\)); the Laplace prior gives L1 (lasso)."
        },
        {
          "type": "multi",
          "q": "Which of these can reduce overfitting in a deep network? (choose all that apply)",
          "options": [
            "Weight decay (L2)",
            "Early stopping",
            "Dropout",
            "Switching the optimizer from SGD to Adam"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "Weight decay, early stopping and dropout all restrict what the network learns. Adam only changes how the loss is minimized; it is not a regularizer."
        },
        {
          "type": "mcq",
          "q": "Validation loss after epochs 1 to 8 is 0.48, 0.41, 0.37, 0.35, 0.34, 0.345, 0.36, 0.38, while training loss falls every epoch. With early stopping, which weights should be kept?",
          "options": [
            "Those from epoch 5",
            "Those from epoch 8",
            "Those from epoch 1",
            "Those with the lowest training loss"
          ],
          "answer": 0,
          "explain": "Early stopping keeps the weights from the epoch with the best validation loss, 0.34 at epoch 5. The lowest training loss (epoch 8) is where the network fits noise best, which is exactly what early stopping avoids."
        }
      ],
      "examQuestions": [
        "1404-111",
        "1400-055",
        "1402-098",
        "1400-054",
        "1401-085",
        "1400-086",
        "1402-086",
        "1400-099",
        "1404-093"
      ]
    },
    {
      "id": "m03-l08",
      "title": "Tuning hyperparameters honestly: validation, cross-validation and nested CV",
      "minutes": 30,
      "topics": [
        "ML-05"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> The questions ask how to tune hyperparameters and which data set to tune them on. Essentials: parameters are fitted on the training set; hyperparameters (\\(\\lambda\\), \\(k\\), depth, learning rate) are chosen on a validation set or by k-fold cross-validation; the test set is used once, at the end. Tiny example: 20 settings scored by 5-fold cross-validation need \\(20 \\times 5 = 100\\) fits, plus one final refit. Common trap: tuning on the test set (or reporting the score of the setting that cross-validation picked as if it were independent) makes results look better than they are. Past questions: 1400-064 (cross-validation), 1402-072 (the validation set). Lab, 3 minutes: below, splitting by image reports 100.0% accuracy, splitting by patient 66.6%, close to the true 67.5%.</p>\n</div>\n\n<p><strong>Goals.</strong> By the end of this lesson you can:</p>\n<ul>\n<li>separate parameters from hyperparameters, and say which data each is fitted on;</li>\n<li>run k-fold cross-validation and count the model fits for grid, random and nested search;</li>\n<li>quantify how much choosing the best model on the test set inflates its reported performance;</li>\n<li>avoid leakage, including patient-level leakage.</li>\n</ul>\n<p><strong>Before you start.</strong> Lessons <a href=\"#/l/m03-l06\">m03-l06</a> and <a href=\"#/l/m03-l07\">m03-l07</a>.</p>\n\n<p>A model has two kinds of settings. <strong>Parameters</strong> (the weights, the coefficients) are learned by training. <span class=\"term\" data-term=\"Hyperparameter\">Hyperparameters</span> are chosen before training and control how it happens: the penalty \\(\\lambda\\), \\(k\\) in kNN, the depth of a tree, the learning rate, the number of layers, the dropout rate. They cannot be chosen by training error, because training error always rewards the most flexible setting (\\(\\lambda = 0\\), \\(k = 1\\), the deepest tree): exactly the overfitting they are meant to control.</p>\n\n<h2>Three data sets, three jobs</h2>\n<table class=\"data\">\n<thead><tr><th>Set</th><th>Used to</th><th>Exam analogy</th></tr></thead>\n<tbody>\n<tr><td>Training</td><td>Fit the parameters</td><td>Practising with past papers</td></tr>\n<tr><td><span class=\"term\" data-term=\"Validation set\">Validation</span></td><td>Choose hyperparameters and models (and the early-stopping epoch)</td><td>Mock exams that decide how you revise</td></tr>\n<tr><td>Test</td><td>Estimate final performance, once, at the end</td><td>The real exam: you cannot practise on it</td></tr>\n</tbody>\n</table>\n<p>Once a set has been used to make a choice, it no longer gives an unbiased estimate of performance. That is the whole logic of this lesson.</p>\n\n<h2>k-fold cross-validation</h2>\n<p>With a few hundred patients, a single validation set is small and its verdict noisy. <span class=\"term\" data-term=\"Cross-validation\">Cross-validation</span> reuses the training data: split it into \\(k\\) folds, train on \\(k - 1\\) of them and score the model on the remaining one, rotate so that every fold is held out once, and average the \\(k\\) scores. Then refit the chosen setting on all the training data.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"Five-fold cross-validation: in each of five splits a different fifth of the training data is used for validation; the test set stays locked\">\n<text x=\"80\" y=\"48\" text-anchor=\"end\" font-size=\"13\" fill=\"currentColor\">split 1</text>\n<rect x=\"90\" y=\"30\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" stroke=\"var(--accent)\"/>\n<text x=\"126\" y=\"48\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">validate</text>\n<rect x=\"166\" y=\"30\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"202\" y=\"48\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"242\" y=\"30\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"278\" y=\"48\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"318\" y=\"30\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"354\" y=\"48\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"394\" y=\"30\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"430\" y=\"48\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<text x=\"80\" y=\"82\" text-anchor=\"end\" font-size=\"13\" fill=\"currentColor\">split 2</text>\n<rect x=\"90\" y=\"64\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"126\" y=\"82\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"166\" y=\"64\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" stroke=\"var(--accent)\"/>\n<text x=\"202\" y=\"82\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">validate</text>\n<rect x=\"242\" y=\"64\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"278\" y=\"82\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"318\" y=\"64\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"354\" y=\"82\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"394\" y=\"64\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"430\" y=\"82\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<text x=\"80\" y=\"116\" text-anchor=\"end\" font-size=\"13\" fill=\"currentColor\">split 3</text>\n<rect x=\"90\" y=\"98\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"126\" y=\"116\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"166\" y=\"98\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"202\" y=\"116\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"242\" y=\"98\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" stroke=\"var(--accent)\"/>\n<text x=\"278\" y=\"116\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">validate</text>\n<rect x=\"318\" y=\"98\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"354\" y=\"116\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"394\" y=\"98\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"430\" y=\"116\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<text x=\"80\" y=\"150\" text-anchor=\"end\" font-size=\"13\" fill=\"currentColor\">split 4</text>\n<rect x=\"90\" y=\"132\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"126\" y=\"150\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"166\" y=\"132\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"202\" y=\"150\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"242\" y=\"132\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"278\" y=\"150\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"318\" y=\"132\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" stroke=\"var(--accent)\"/>\n<text x=\"354\" y=\"150\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">validate</text>\n<rect x=\"394\" y=\"132\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"430\" y=\"150\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<text x=\"80\" y=\"184\" text-anchor=\"end\" font-size=\"13\" fill=\"currentColor\">split 5</text>\n<rect x=\"90\" y=\"166\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"126\" y=\"184\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"166\" y=\"166\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"202\" y=\"184\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"242\" y=\"166\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"278\" y=\"184\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"318\" y=\"166\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"354\" y=\"184\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">train</text>\n<rect x=\"394\" y=\"166\" width=\"72\" height=\"26\" rx=\"4\" fill=\"var(--accent)\" stroke=\"var(--accent)\"/>\n<text x=\"430\" y=\"184\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">validate</text>\n<rect x=\"490\" y=\"30\" width=\"130\" height=\"162\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/>\n<text x=\"555\" y=\"100\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">test set</text>\n<text x=\"555\" y=\"120\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">locked until</text>\n<text x=\"555\" y=\"136\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">the very end</text>\n<text x=\"280\" y=\"222\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">training data: each fifth is used once for validation; scores are averaged</text>\n</svg>\n<figcaption>Five-fold cross-validation inside the training data. Every model is trained on 80% of it and scored on the other 20%.</figcaption>\n</figure>\n<div class=\"callout example\">\n<p>Five-fold cross-validation of a sepsis model gives fold AUCs of 0.81, 0.79, 0.84, 0.80 and 0.81. The cross-validated estimate is their mean, \\(4.05/5 = 0.81\\), with a sample standard deviation of about 0.019 between folds: a reminder that any single split could have said 0.79 or 0.84.</p>\n</div>\n\n<h2>Grid search and random search</h2>\n<ul>\n<li><strong>Grid search</strong> tries every combination. Five values of \\(\\lambda\\) (0.01, 0.1, 1, 10, 100) times four polynomial degrees is 20 configurations; with 5-fold cross-validation that is \\(20 \\times 5 = 100\\) model fits, plus one final refit.</li>\n<li><strong>Random search</strong> samples configurations at random from chosen ranges. For the same budget it tries many more distinct values of each hyperparameter, which matters because usually only a few hyperparameters matter much (Bergstra and Bengio, 2012). If the best 5% of the search space counts as \"good enough\", 60 random configurations find at least one good one with probability \\(1 - 0.95^{60} \\approx 0.95\\).</li>\n</ul>\n<p>Smarter strategies (Bayesian optimization, successive halving) spend more of the budget near promising settings; the deep-dive video covers them.</p>\n\n<h2>The winner's curse: why the test set stays locked</h2>\n<div class=\"callout example\">\n<p>Suppose 20 configurations are all truly 80% accurate, and each is scored on the same test set of 100 patients. Each measured accuracy has a standard deviation of \\(\\sqrt{0.8 \\times 0.2 / 100} = 0.04\\), four percentage points. The best of 20 such noisy measurements averages about 87% (simulation: 87.2%). Pick the winner on the test set and report its test score, and you publish 87% for a model that is really 80%.</p>\n</div>\n<p>The same optimism affects the cross-validation score of the configuration you selected: it was chosen <em>because</em> it scored highest. To report how well the whole procedure, tuning included, will do on new patients, you need data that played no part in the choice.</p>\n\n<h2>Nested cross-validation</h2>\n<p><span class=\"term\" data-term=\"Nested cross-validation\">Nested cross-validation</span> puts one cross-validation inside another. The <strong>inner loop</strong> tunes the hyperparameters using only the outer-training part; the <strong>outer loop</strong> scores the tuned model on an outer fold that the tuning never saw. Averaging the outer scores estimates the performance of \"tune, then train\", honestly.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 290\" role=\"img\" aria-label=\"Nested cross-validation: within each outer split, an inner cross-validation on the outer-training part chooses the hyperparameters; the outer test fold scores the tuned model\">\n<text x=\"20\" y=\"24\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">Outer split 1 of 5</text>\n<rect x=\"120\" y=\"36\" width=\"84\" height=\"28\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.25\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<rect x=\"208\" y=\"36\" width=\"84\" height=\"28\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.25\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<rect x=\"296\" y=\"36\" width=\"84\" height=\"28\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.25\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<rect x=\"384\" y=\"36\" width=\"84\" height=\"28\" rx=\"4\" fill=\"var(--accent)\" fill-opacity=\"0.25\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<rect x=\"472\" y=\"36\" width=\"84\" height=\"28\" rx=\"4\" fill=\"currentColor\" fill-opacity=\"0.7\"/>\n<text x=\"292\" y=\"82\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">outer-training part (4/5 of the data)</text>\n<text x=\"514\" y=\"82\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">outer test fold</text>\n<line x1=\"120\" y1=\"92\" x2=\"472\" y2=\"92\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n<text x=\"110\" y=\"117\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">inner 1</text>\n<rect x=\"120.0\" y=\"102\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\"/>\n<rect x=\"190.4\" y=\"102\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"260.8\" y=\"102\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"331.2\" y=\"102\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"401.6\" y=\"102\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<text x=\"110\" y=\"143\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">inner 2</text>\n<rect x=\"120.0\" y=\"128\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"190.4\" y=\"128\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\"/>\n<rect x=\"260.8\" y=\"128\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"331.2\" y=\"128\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"401.6\" y=\"128\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<text x=\"110\" y=\"169\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">inner 3</text>\n<rect x=\"120.0\" y=\"154\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"190.4\" y=\"154\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"260.8\" y=\"154\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\"/>\n<rect x=\"331.2\" y=\"154\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"401.6\" y=\"154\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<text x=\"110\" y=\"195\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">inner 4</text>\n<rect x=\"120.0\" y=\"180\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"190.4\" y=\"180\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"260.8\" y=\"180\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"331.2\" y=\"180\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\"/>\n<rect x=\"401.6\" y=\"180\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<text x=\"110\" y=\"221\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">inner 5</text>\n<rect x=\"120.0\" y=\"206\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"190.4\" y=\"206\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"260.8\" y=\"206\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"331.2\" y=\"206\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.15\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n<rect x=\"401.6\" y=\"206\" width=\"67.4\" height=\"20\" rx=\"3\" fill=\"var(--accent)\"/>\n<text x=\"490\" y=\"128\" font-size=\"12\" fill=\"currentColor\">inner loop:</text>\n<text x=\"490\" y=\"145\" font-size=\"12\" fill=\"currentColor\">try every setting,</text>\n<text x=\"490\" y=\"162\" font-size=\"12\" fill=\"currentColor\">pick the best</text>\n<text x=\"490\" y=\"179\" font-size=\"12\" fill=\"currentColor\">mean inner score</text>\n<text x=\"320\" y=\"252\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">refit the chosen setting on the outer-training part, score it once on the outer test fold;</text>\n<text x=\"320\" y=\"272\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">repeat for all 5 outer splits and average the 5 outer scores</text>\n</svg>\n<figcaption>One of five outer splits. The inner five-fold loop, run only on the outer-training part, chooses the hyperparameters; the dark outer test fold scores the result.</figcaption>\n</figure>\n<div class=\"callout example\">\n<p>Counting fits: 5 outer folds \\(\\times\\) 20 configurations \\(\\times\\) 5 inner folds \\(= 500\\) fits, plus 5 refits of the chosen setting (one per outer split): 505. To build the final model, run the inner procedure once more on all the data and refit.</p>\n</div>\n\n<h2>Leakage: optimism you do not see</h2>\n<p><span class=\"term\" data-term=\"Data leakage\">Data leakage</span> is any route by which information from the validation or test data reaches the training process. Every step that learns something from data belongs <em>inside</em> each training fold: the means and standard deviations used for standardization, the values used to impute missing data, oversampling of the rare class, and feature selection.</p>\n<div class=\"callout example\">\n<p><strong>Feature selection outside the folds.</strong> We simulated 50 patients with 10,000 measured features of pure noise and random labels, so no method can truly beat 50% accuracy. Choosing the 20 features most associated with the labels using <em>all</em> 50 patients and then running 5-fold cross-validation with a 3-nearest-neighbour classifier gave an average accuracy of 95% (20 repetitions). Doing the same selection inside each training fold gave 50%, the truth. Ambroise and McLachlan showed this selection bias in gene-expression studies in 2002.</p>\n</div>\n<div class=\"callout clinical\">\n<p>Medical data have a structure that random splits ignore. When a patient contributes several scans, visits or ECGs, split by <em>patient</em>, so that all of a patient's records fall in the same fold; otherwise the model is rewarded for recognising patients it has already seen. When a model will be used prospectively, a split by time (train on earlier years, test on later ones) is the more honest internal check, and external validation at another hospital is the real test.</p>\n</div>\n<div class=\"widget\" data-widget=\"cross-validation\" data-opts='{\"k\": 5, \"split\": \"record\"}'></div>\n<div class=\"callout example\">\n<p><strong>Lab exercise: leakage by image versus by patient.</strong> The lab holds 30 patients with 2 to 8 images each (146 images in all); the diagnosis belongs to the patient and the model is 1-nearest-neighbour on two image features. It opens with 5 folds, split <em>by image</em>.</p>\n<ol>\n<li><strong>Read the three bars</strong> in <em>Estimated versus true accuracy</em>: split by image <strong>100.0%</strong>, split by patient <strong>66.6%</strong>, and the true accuracy on 400 new patients <strong>67.5%</strong>. Splitting by image reports a perfect score for a model that is right about two times in three.</li>\n<li><strong>Look at the patient blocks.</strong> With test fold 1 shown, <strong>21 patients</strong> are outlined in red: some of their images are in the test fold while their other images trained the model, so the model has already seen these patients.</li>\n<li><strong>Click <em>By patient</em>.</strong> The message becomes \"No patient is split across training and test in fold 1\": the fold assignments now keep each patient's images together.</li>\n<li><strong>Change the number of folds.</strong> With 2 folds the by-image score is 99.3% and the by-patient score 65.3%; with 10 folds, 100.0% and 66.2%. More folds do not remove the leak (26 patients are split across train and test at k = 2, and 12 at k = 10); only grouping by patient does.</li>\n</ol>\n<p>What it shows: the optimism of leakage is about 33 points here, the cross-validation estimate by patient lands close to the truth (66.6% against 67.5%, though with only 30 patients it still wobbles; press <em>New data</em> to watch it), and the nested view shows where tuning belongs: inside each outer training set.</p>\n</div>\n<div class=\"callout exam\">\n<p>Two past questions: the correct way to tune hyperparameters is cross-validation (1400-064), and the data set used to set hyperparameters is the validation set (1402-072). The distractors are always the test set, the training set, or \"do not tune\".</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Three common errors in published clinical models: tuning on the test set and reporting it; reporting the cross-validation score of the configuration that was selected by that same cross-validation as if it were an independent estimate; and splitting images or visits rather than patients.</p>\n</div>\n",
      "keyPoints": [
        "Parameters are learned by training; hyperparameters (λ, k, depth, learning rate, layers) are chosen on validation data or by cross-validation",
        "Training set fits parameters, validation set chooses hyperparameters, test set is used once for the final estimate",
        "k-fold CV: train on k − 1 folds, score the held-out fold, rotate, average; then refit on all training data",
        "Grid search tries every combination (fits = configurations × folds); random search covers more distinct values for the same budget",
        "Choosing the best on the test set inflates performance: 20 truly 80% models scored on 100 patients give a winner near 87%",
        "Nested CV: an inner loop tunes, an outer loop scores; 5 × 20 × 5 = 500 fits plus refits",
        "Fit scaling, imputation and feature selection inside each training fold; split by patient, not by image or visit"
      ],
      "videos": [
        {
          "id": "XXFLFWHP9Nc",
          "note": "Core: nested cross-validation, with an inner loop for tuning and an outer loop for performance estimation."
        },
        {
          "id": "tqtTHRwa8dE",
          "note": "Deep dive: grid search, random search, Bayesian optimization, successive halving and AutoML."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which data should be used to choose the ridge penalty \\(\\lambda\\)?",
          "options": [
            "The test set",
            "The training set",
            "A validation set, or cross-validation within the training data",
            "The training and test sets combined"
          ],
          "answer": 2,
          "explain": "Hyperparameters are judged on data the model was not fitted on, but which is not the final test set. Training error would always pick \\(\\lambda = 0\\); using the test set makes the final estimate optimistic."
        },
        {
          "type": "numeric",
          "q": "A grid of 4 learning rates and 5 penalty strengths is evaluated with 10-fold cross-validation. How many model fits does the search need (not counting the final refit)?",
          "answer": 200,
          "tolerance": 0,
          "explain": "\\(4 \\times 5 = 20\\) configurations, each trained 10 times: \\(20 \\times 10 = 200\\) fits."
        },
        {
          "type": "tf",
          "q": "The mean cross-validation score of the configuration selected by that same cross-validation is an unbiased estimate of its performance on new patients.",
          "answer": false,
          "explain": "It was selected because it scored highest, so its score is biased upwards (the winner's curse). Nested cross-validation or an untouched test set gives the honest estimate."
        },
        {
          "type": "numeric",
          "q": "Random search tries 20 independent configurations. What is the probability that at least one falls in the best 10% of the search space? (three decimals)",
          "answer": 0.878,
          "tolerance": 0.005,
          "explain": "Each misses the top 10% with probability 0.9, so all 20 miss with probability \\(0.9^{20} \\approx 0.122\\); at least one hits with probability \\(1 - 0.122 = 0.878\\)."
        },
        {
          "type": "multi",
          "q": "Which steps must be fitted on the training folds only, inside each cross-validation split? (choose all that apply)",
          "options": [
            "Computing the means and standard deviations for standardization",
            "Selecting the features most associated with the outcome",
            "Computing the values used to impute missing data",
            "Calculating the score on the held-out fold"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "Anything learned from data must come from the training folds only, or information leaks from the held-out fold. Scoring the held-out fold is, by definition, done on that fold."
        },
        {
          "type": "mcq",
          "q": "A dataset has three CT scans for each of 400 patients. How should the cross-validation folds be formed?",
          "options": [
            "By patient, so that all scans of a patient fall in the same fold",
            "By scan, at random",
            "By scanner model",
            "It does not matter for cross-validation"
          ],
          "answer": 0,
          "explain": "Splitting scans at random would put scans of the same patient in both training and validation folds, so the model would partly be recognising patients, and the estimate would be optimistic."
        }
      ],
      "examQuestions": [
        "1400-064",
        "1402-072"
      ]
    }
  ],
  "flashcards": [
    {
      "id": "m03-f01",
      "front": "AI, machine learning and deep learning: how are they related?",
      "back": "Nested. AI is any technique for tasks that need intelligence, including hand-written rules. Machine learning is AI that estimates its rules from data. Deep learning is machine learning with many-layered neural networks that learn their own features from raw inputs.",
      "topics": [
        "ML-01"
      ]
    },
    {
      "id": "m03-f02",
      "front": "Name the paradigm: all labeled / no labels / few labels plus many unlabeled / targets made from the data itself / rewards for actions.",
      "back": "Supervised / unsupervised / semi-supervised / self-supervised / reinforcement learning. Remember: kNN is supervised, k-means is unsupervised.",
      "topics": [
        "ML-01"
      ]
    },
    {
      "id": "m03-f03",
      "front": "Binary cross-entropy: the formula, and the loss for a predicted probability of 0.9 when \\(y = 1\\) and when \\(y = 0\\).",
      "back": "\\(-[\\,y \\ln p + (1 - y)\\ln(1 - p)\\,]\\). For \\(y = 1\\): \\(-\\ln 0.9 = 0.105\\). For \\(y = 0\\): \\(-\\ln 0.1 = 2.303\\). It is the loss for classifiers; regression uses squared error.",
      "topics": [
        "ML-01"
      ]
    },
    {
      "id": "m03-f04",
      "front": "What is generalization, and what is the generalization gap?",
      "back": "Generalization: how well a trained model performs on new, unseen data from the same population (estimated on a held-out test set). Gap: training performance minus test performance.",
      "topics": [
        "ML-01"
      ]
    },
    {
      "id": "m03-f05",
      "front": "Define the VC dimension, and give it for a threshold, an interval, a line in the plane, a hyperplane in \\(d\\) dimensions and an axis-aligned rectangle.",
      "back": "The largest \\(n\\) such that some set of \\(n\\) points can be labeled in all \\(2^n\\) ways. Threshold 1, interval 2, line in the plane 3, hyperplane \\(d + 1\\), axis-aligned rectangle 4.",
      "topics": [
        "ML-03"
      ]
    },
    {
      "id": "m03-f06",
      "front": "Inputs can take \\(N\\) different values. How many yes/no classifiers exist, and how many bits store one? Apply it to \\(64 \\times 64\\) RGB images with 8-bit values.",
      "back": "\\(2^N\\) classifiers, \\(N\\) bits each. Here \\(N = 256^{3 \\times 64 \\times 64} = 2^{98304}\\), so the mapping needs \\(256^{3\\times64\\times64}\\) bits.",
      "topics": [
        "ML-01"
      ]
    },
    {
      "id": "m03-f07",
      "front": "Features of the kernel \\((1 + x^\\top x')^2\\) in \\(d\\) dimensions, and the rule of thumb for sample size.",
      "back": "1, \\(\\sqrt{2}x_i\\), \\(x_i^2\\), \\(\\sqrt{2}x_ix_j\\): \\(\\tfrac{(d+1)(d+2)}{2}\\) independent features (\\(1 + d + d^2\\) if all ordered products are listed, the exam's \"maximum\" \\(d^2 + d + 1\\)). Rule of thumb: \\(N \\ge 10\\,d_{VC}\\).",
      "topics": [
        "ML-03"
      ]
    },
    {
      "id": "m03-f08",
      "front": "Gradient-descent update rule, and what the learning rate does on a quadratic with curvature \\(c\\).",
      "back": "\\(w_{\\text{new}} = w - \\eta\\nabla L(w)\\). The distance to the minimum is multiplied by \\(1 - \\eta c\\) per step: converges for \\(0 < \\eta < 2/c\\), fastest at \\(1/c\\), oscillates between \\(1/c\\) and \\(2/c\\), diverges above \\(2/c\\).",
      "topics": [
        "ML-02"
      ]
    },
    {
      "id": "m03-f09",
      "front": "Gradient of \\(L(w) = \\tfrac{1}{m}\\lVert \\hat{y} - y\\rVert^2\\) for \\(\\hat{y} = wx\\), with \\(x\\) and \\(y\\) row vectors.",
      "back": "\\(\\dfrac{\\partial L}{\\partial w} = \\dfrac{2}{m}(\\hat{y} - y)\\,x^\\top\\). The 2 comes from the square; \\((1\\times m)(m\\times 1)\\) is a scalar.",
      "topics": [
        "ML-02"
      ]
    },
    {
      "id": "m03-f10",
      "front": "What does gradient descent not guarantee?",
      "back": "On non-convex losses: no global minimum (however small \\(\\eta\\)), dependence on the initial weights, possibly slow convergence. It does need a continuous, differentiable loss; convex losses have a single basin.",
      "topics": [
        "ML-02"
      ]
    },
    {
      "id": "m03-f11",
      "front": "Newton's method: update rule, and why it is not used for deep networks.",
      "back": "\\(w - L'/L''\\), or \\(w - H^{-1}\\nabla L\\). One step reaches the minimum of a quadratic. For \\(d\\) parameters the Hessian has \\(d^2\\) entries (\\(10^{12}\\) for a million weights) and inversion costs about \\(d^3\\).",
      "topics": [
        "ML-02"
      ]
    },
    {
      "id": "m03-f12",
      "front": "Batch, stochastic and mini-batch gradient descent: examples per update and updates per epoch.",
      "back": "Batch: all \\(m\\), 1 update per epoch, exact gradient. Stochastic: 1 example, \\(m\\) updates, unbiased but noisy. Mini-batch: \\(B\\) examples, \\(\\lceil m/B\\rceil\\) updates; noise falls like \\(1/\\sqrt{B}\\).",
      "topics": [
        "ML-02"
      ]
    },
    {
      "id": "m03-f13",
      "front": "Main advantage of SGD over batch gradient descent, and its main drawback.",
      "back": "Advantage: many cheap, frequent updates per pass through the data, so large datasets train fast and fit in memory. Drawback: noisy steps that keep jittering near the minimum unless the learning rate is decreased.",
      "topics": [
        "ML-02"
      ]
    },
    {
      "id": "m03-f14",
      "front": "Write the bias-variance decomposition of expected squared error, and say which term the learner cannot change.",
      "back": "\\(\\mathbb{E}[(y - \\hat{f})^2] = \\sigma^2 + \\text{bias}^2 + \\text{variance}\\). The noise \\(\\sigma^2\\) (irreducible error) cannot be removed; bias and variance usually trade off.",
      "topics": [
        "ML-03"
      ]
    },
    {
      "id": "m03-f15",
      "front": "Direction of bias and variance for: more complexity, more data, stronger regularization, averaging models.",
      "back": "Complexity: bias down, variance up. More data: variance down, bias unchanged. Stronger regularization (or larger \\(k\\) in kNN): bias up, variance down. Averaging (bagging): variance down, bias about unchanged.",
      "topics": [
        "ML-03"
      ]
    },
    {
      "id": "m03-f16",
      "front": "kNN with \\(k = 1\\) versus \\(k = 3\\); and the variance of an average of \\(B\\) correlated models.",
      "back": "\\(k = 1\\): lower bias, higher variance (variance term \\(\\sigma^2/k\\)). Average of \\(B\\) models with variance \\(v\\) and correlation \\(\\rho\\): \\(\\rho v + (1-\\rho)v/B\\).",
      "topics": [
        "ML-03"
      ]
    },
    {
      "id": "m03-f17",
      "front": "How do you tell overfitting from underfitting with numbers?",
      "back": "Avoidable bias \\(\\approx\\) training error \\(-\\) reference (expert) error; variance \\(\\approx\\) validation error \\(-\\) training error. Large gap: overfitting (high variance). High training error close to validation error: underfitting (high bias).",
      "topics": [
        "ML-03"
      ]
    },
    {
      "id": "m03-f18",
      "front": "Learning curves: high variance versus high bias.",
      "back": "High variance: low but rising training error, high but falling validation error, a narrowing gap; more data helps. High bias: both meet on a high plateau with a small gap; more data does not help.",
      "topics": [
        "ML-03"
      ]
    },
    {
      "id": "m03-f19",
      "front": "Remedies for overfitting and for underfitting, and the classic non-remedies.",
      "back": "Overfitting: more data, augmentation, simpler model, L2/L1, dropout, early stopping, ensembles. Underfitting: bigger model, better features, less regularization (higher keep probability), better optimization. Not remedies for overfitting: bigger network, new optimizer or activation, GAN.",
      "topics": [
        "ML-03"
      ]
    },
    {
      "id": "m03-f20",
      "front": "Ridge, lasso and elastic net: penalty, effect on coefficients, and matching prior.",
      "back": "Ridge \\(\\lambda\\sum w^2\\): shrinks, never exactly 0, Gaussian prior. Lasso \\(\\lambda\\sum|w|\\): exact zeros (feature selection), Laplace prior. Elastic net: both penalties, keeps correlated predictors together. One feature: ridge \\(\\sum xy/(\\sum x^2 + \\lambda)\\); lasso \\((\\sum xy - \\lambda/2)/\\sum x^2\\), 0 once \\(\\lambda \\ge 2|\\sum xy|\\).",
      "topics": [
        "ML-04"
      ]
    },
    {
      "id": "m03-f21",
      "front": "Ridge versus ordinary least squares in bias and variance; how to choose \\(\\lambda\\); what to do before penalizing.",
      "back": "Ridge: larger bias, smaller variance (lower test error with a good \\(\\lambda\\)). Choose \\(\\lambda\\) by validation or cross-validation; too large underfits. Standardize features first (units would otherwise decide the shrinkage); do not penalize the intercept.",
      "topics": [
        "ML-04"
      ]
    },
    {
      "id": "m03-f22",
      "front": "Which techniques regularize a neural network, and which common distractors do not?",
      "back": "Regularize: weight decay, L1 (sparse weights), dropout, early stopping (stop at best validation loss), data augmentation, batch normalization (mildly, more with small batches). Do not: switching to Adam or RMSprop, standardizing inputs, changing the activation.",
      "topics": [
        "ML-04"
      ]
    },
    {
      "id": "m03-f23",
      "front": "Parameters versus hyperparameters, and the jobs of the training, validation and test sets.",
      "back": "Parameters (weights) are fitted on the training set. Hyperparameters (\\(\\lambda\\), \\(k\\), depth, learning rate, layers) are chosen on the validation set or by cross-validation. The test set is used once, at the end, for the final estimate.",
      "topics": [
        "ML-05"
      ]
    },
    {
      "id": "m03-f24",
      "front": "How does nested cross-validation work, and how many fits does 5 × 5 nested CV with a 20-setting grid need?",
      "back": "Inner CV on each outer-training part tunes the hyperparameters; the outer fold scores the tuned model; average the outer scores. \\(5 \\times 20 \\times 5 = 500\\) fits plus 5 refits.",
      "topics": [
        "ML-05"
      ]
    },
    {
      "id": "m03-f25",
      "front": "Grid versus random search; the winner's curse; three leakage rules.",
      "back": "Grid: every combination. Random: random draws, more distinct values per hyperparameter for the same budget (\\(1 - 0.95^{60} \\approx 0.95\\) chance of hitting the top 5%). Winner's curse: the best of many noisy scores is optimistic. Leakage: fit preprocessing and feature selection inside folds; split by patient; never tune on the test set.",
      "topics": [
        "ML-05"
      ]
    }
  ],
  "glossary": [
    {
      "term": "Machine learning",
      "def": "Methods that learn a task's rules from examples (data) instead of having them written by hand; a subset of artificial intelligence."
    },
    {
      "term": "Deep learning",
      "def": "Machine learning with neural networks of many layers that learn useful features directly from raw inputs such as pixels, waveforms or text."
    },
    {
      "term": "Supervised learning",
      "def": "Learning a mapping from inputs to known labels using labeled examples; called regression when the label is a number and classification when it is a category."
    },
    {
      "term": "Unsupervised learning",
      "def": "Finding structure, such as clusters or a few summary dimensions, in data that have no labels; k-means clustering is the classic example."
    },
    {
      "term": "Semi-supervised learning",
      "def": "Training with a small labeled set plus a large unlabeled set, for example by self-training, pseudo-labeling or label propagation."
    },
    {
      "term": "Self-supervised learning",
      "def": "Learning from unlabeled data by generating targets from the data itself, such as a masked word or a hidden image patch, usually to pretrain a model that is later fine-tuned."
    },
    {
      "term": "Reinforcement learning",
      "def": "Learning a policy of actions from the rewards an environment returns, so as to maximise long-term reward."
    },
    {
      "term": "Generalization",
      "def": "How well a trained model performs on new, unseen data from the same population; estimated on a held-out test set."
    },
    {
      "term": "Capacity",
      "def": "How rich a hypothesis space is, that is, how many different patterns it can fit; high capacity risks overfitting and low capacity underfitting."
    },
    {
      "term": "Shattering",
      "def": "A hypothesis space shatters a set of points if it can produce every one of the 2^n possible labelings of those n points."
    },
    {
      "term": "VC dimension",
      "def": "The largest number of points that some arrangement allows a hypothesis space to shatter; a measure of capacity (for example 3 for lines in the plane and 4 for axis-aligned rectangles)."
    },
    {
      "term": "Kernel",
      "def": "A function K(x, x′) equal to the dot product of two inputs after a feature map, which lets methods such as support vector machines use many features without computing them."
    },
    {
      "term": "Convex function",
      "def": "A bowl-shaped function in which any local minimum is the global minimum, so gradient descent with a suitable step size finds the best solution."
    },
    {
      "term": "Local minimum",
      "def": "A point lower than all nearby points but not necessarily the lowest overall; gradient descent can stop at one on a non-convex loss."
    },
    {
      "term": "Mini-batch",
      "def": "A small random subset of the training data (often 32 to 512 examples) whose average gradient is used for one parameter update."
    },
    {
      "term": "Epoch",
      "def": "One complete pass through all the training data; with batch size B and m examples it contains about m/B updates."
    },
    {
      "term": "Bias",
      "def": "In the bias-variance sense, the systematic error of a model: the difference between its average prediction over many training sets and the true value; high bias means underfitting."
    },
    {
      "term": "Irreducible error",
      "def": "The part of the prediction error caused by noise in the outcome itself (σ²), which no model can remove."
    },
    {
      "term": "Bagging",
      "def": "Bootstrap aggregating: training many models on bootstrap resamples of the data and averaging their predictions, which reduces variance; random forests are bagged decision trees with random feature subsets."
    },
    {
      "term": "Overfitting",
      "def": "Fitting the training data, noise included, so closely that performance on new data is much worse than on the training data; the high-variance failure."
    },
    {
      "term": "Underfitting",
      "def": "Using a model too simple to capture the real pattern, so that performance is poor on both training and new data; the high-bias failure."
    },
    {
      "term": "Learning curve",
      "def": "A plot of training and validation error against training-set size (or training time), used to diagnose high bias versus high variance."
    },
    {
      "term": "Dropout",
      "def": "A regularization method that randomly silences each unit of a neural network with some probability during training, so the network cannot rely on particular units."
    },
    {
      "term": "Regularization",
      "def": "Any technique that discourages a model from fitting noise, typically by adding a complexity penalty to the loss, so as to reduce variance and overfitting."
    },
    {
      "term": "Ridge regression",
      "def": "Least squares with an L2 penalty λΣw² (called weight decay in neural networks); shrinks coefficients towards zero without making them exactly zero."
    },
    {
      "term": "Lasso",
      "def": "Least squares with an L1 penalty λΣ|w|; shrinks coefficients and sets some exactly to zero, so it also selects features."
    },
    {
      "term": "Elastic net",
      "def": "A penalty combining L1 and L2 terms; it selects features like the lasso while letting groups of correlated predictors share weight."
    },
    {
      "term": "Early stopping",
      "def": "Stopping training when performance on a validation set stops improving and keeping the best weights seen, to prevent overfitting."
    },
    {
      "term": "Hyperparameter",
      "def": "A setting chosen before training that controls how a model learns, such as a penalty strength, k in kNN, tree depth or learning rate; chosen on validation data, not training data."
    },
    {
      "term": "Validation set",
      "def": "Data held out from training and used to compare hyperparameter settings or models; once used for choosing, it no longer gives an unbiased performance estimate."
    },
    {
      "term": "Cross-validation",
      "def": "Splitting the training data into k folds, training on k − 1 and scoring on the remaining fold in rotation, and averaging the k scores to estimate performance on unseen data."
    },
    {
      "term": "Nested cross-validation",
      "def": "Cross-validation inside cross-validation: an inner loop tunes hyperparameters and an outer loop scores the tuned model on folds never used for tuning."
    },
    {
      "term": "Data leakage",
      "def": "Any way information from validation or test data enters model training (for example scaling or selecting features on all the data, or splitting by image instead of by patient), producing optimistic results."
    },
    {
      "term": "Variance (of a model)",
      "def": "In the bias-variance sense, how much a model's predictions change when it is trained on different samples from the same population; high variance means overfitting."
    }
  ],
  "cheatsheet": "\n<h3>Paradigms and losses</h3>\n<ul>\n<li>AI \\(\\supset\\) machine learning (rules estimated from data) \\(\\supset\\) deep learning (many-layered networks learning their own features).</li>\n<li>Supervised: labeled \\((x, y)\\), regression or classification. Unsupervised: \\(x\\) only (k-means). Semi-supervised: few labels plus many unlabeled (self-training, pseudo-labeling, label propagation; kNN is not one). Self-supervised: targets made from the data (inpainting, colorization, denoising, masked words; disease labels are not). Reinforcement: rewards, policy.</li>\n<li>MSE for regression; cross-entropy \\(-[y\\ln p + (1-y)\\ln(1-p)]\\) for classifiers: \\(-\\ln 0.9 = 0.105\\), \\(-\\ln 0.1 = 2.303\\).</li>\n<li>Generalization = performance on new, unseen data; gap = training minus test performance.</li>\n</ul>\n<h3>Capacity</h3>\n<ul>\n<li>\\(N\\) possible inputs: \\(2^N\\) yes/no classifiers, \\(N\\) bits each. 64×64 RGB 8-bit images: \\(N = 256^{3\\times64\\times64}\\).</li>\n<li>VC dimension: threshold 1, interval 2, line in the plane 3, hyperplane in \\(d\\) dimensions \\(d + 1\\), axis-aligned rectangle 4. Proof: one shattered set of \\(n\\), no set of \\(n + 1\\).</li>\n<li>\\((1 + x^\\top x')^2\\): \\(\\tfrac{(d+1)(d+2)}{2}\\) independent features; the exam's \"maximum\" counts \\(d^2 + d + 1\\).</li>\n<li>\\(N \\ge 10\\,d_{VC}\\); 10 events per variable. Ten points with a degree-100 target: fit a straight line.</li>\n</ul>\n<h3>Gradient descent</h3>\n<ul>\n<li>\\(w \\leftarrow w - \\eta\\nabla L\\). Quadratic with curvature \\(c\\): distance \\(\\times (1 - \\eta c)\\) per step; converges for \\(0 < \\eta < 2/c\\), fastest at \\(1/c\\), diverges above \\(2/c\\).</li>\n<li>MSE gradient for \\(\\hat{y} = wx\\): \\(\\tfrac{2}{m}(\\hat{y} - y)x^\\top\\) (check shapes).</li>\n<li>Non-convex: no global guarantee however small \\(\\eta\\), depends on initial weights, can be slow. Newton \\(w - L'/L''\\) solves a quadratic in one step.</li>\n<li>Updates per epoch: batch 1, SGD \\(m\\), mini-batch \\(\\lceil m/B\\rceil\\); noise \\(\\propto 1/\\sqrt{B}\\). SGD's advantage: many cheap updates.</li>\n</ul>\n<h3>Bias and variance</h3>\n<ul>\n<li>\\(\\mathbb{E}[(y - \\hat{f})^2] = \\sigma^2 + \\text{bias}^2 + \\text{variance}\\).</li>\n</ul>\n<table class=\"data\">\n<thead><tr><th>Change</th><th>Bias</th><th>Variance</th></tr></thead>\n<tbody>\n<tr><td>More complexity (deeper, higher degree, smaller \\(k\\))</td><td>Down</td><td>Up</td></tr>\n<tr><td>More data (same model)</td><td>Same</td><td>Down</td></tr>\n<tr><td>Stronger regularization, larger \\(k\\), fewer features</td><td>Up</td><td>Down</td></tr>\n<tr><td>Averaging (bagging, random forest)</td><td>Same</td><td>Down: \\(\\rho v + (1-\\rho)v/B\\)</td></tr>\n</tbody>\n</table>\n<ul>\n<li>kNN: \\(k = 1\\) lowest bias, highest variance (variance term \\(\\sigma^2/k\\)). Ridge versus least squares: more bias, less variance.</li>\n</ul>\n<h3>Diagnosis and remedies</h3>\n<ul>\n<li>Avoidable bias \\(\\approx\\) train \\(-\\) expert error; variance \\(\\approx\\) validation \\(-\\) train error.</li>\n<li>Overfitting (train 100%, test 42%: dropout): more data, augmentation, simpler model, L1/L2, dropout, early stopping, ensembles. Not: bigger network, Adam/RMSprop, activation swap, GAN.</li>\n<li>Underfitting: bigger model, better features, less regularization (higher keep probability), normalized inputs. Not: more data.</li>\n<li>Learning curves: variance = big gap that narrows with data; bias = both errors on a high plateau.</li>\n</ul>\n<h3>Regularization</h3>\n<ul>\n<li>One feature: ridge \\(\\tfrac{\\sum xy}{\\sum x^2 + \\lambda}\\) (never 0, Gaussian prior); lasso \\(\\tfrac{\\sum xy - \\lambda/2}{\\sum x^2}\\), exactly 0 once \\(\\lambda \\ge 2|\\sum xy|\\) (Laplace prior, feature selection); elastic net keeps correlated groups.</li>\n<li>Standardize first; never penalize the intercept; choose \\(\\lambda\\) by cross-validation; too large \\(\\lambda\\) underfits.</li>\n<li>Removing features: lower variance, faster prediction, interpretability; never lower bias.</li>\n<li>Deep learning: weight decay, L1 (sparse), dropout, early stopping (keep best validation epoch), augmentation, batch norm (mild, stronger with small batches). Not regularizers: Adam, StandardScaler.</li>\n</ul>\n<h3>Tuning</h3>\n<ul>\n<li>Training set fits parameters; validation set or cross-validation chooses hyperparameters; test set once, at the end.</li>\n<li>Grid fits = configurations × folds; random search: \\(1 - 0.95^{60} \\approx 0.95\\) chance of a top-5% setting.</li>\n<li>Winner's curse: best of 20 truly-80% models on 100 test patients reads about 87%.</li>\n<li>Nested CV: inner loop tunes, outer loop scores (5 × 20 × 5 = 500 fits). Fit scaling and feature selection inside folds; split by patient.</li>\n</ul>\n<h3>Traps</h3>\n<ul>\n<li>High bias causes <em>under</em>fitting; more data lowers variance, not bias; deep nets have low bias.</li>\n<li>kNN is supervised, k-means unsupervised. The perceptron always converges on separable data.</li>\n<li>A small learning rate does not guarantee the global minimum. L2 is a Gaussian prior, not Poisson.</li>\n</ul>\n",
  "answerGuides": {
    "1401-072": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Each image has 3 × 64 × 64 = 12,288 channel values, each with 256 levels",
        "Number of distinct images N = 256^(3×64×64)",
        "A binary mapping stores one bit per possible image: N bits as a lookup table",
        "Equivalently there are 2^N mappings, and lg(2^N) = N bits identify one"
      ],
      "model": "<p><strong>B: \\(256^{3 \\times 64 \\times 64}\\) bits is correct.</strong> An image is 64 × 64 pixels × 3 channels = 12,288 numbers, each one of 256 values. By the multiplication principle there are \\(N = 256^{12288}\\) distinct possible images. A mapping to {animal, human} must say, for every possible image, which label it gets: one bit per image. Written as a complete lookup table it therefore needs \\(N = 256^{3 \\times 64 \\times 64}\\) bits (about \\(10^{29592}\\)). Put another way, there are \\(2^N\\) possible mappings, and identifying one of them takes \\(\\lg 2^N = N\\) bits.</p>\n<p><strong>Why the others are wrong.</strong> A \\(256^{3^{64 \\times 64}}\\) raises 3 to the power 4096 instead of multiplying 3 by 4096: a misread exponent tower. C \\((64 \\times 64)^{256 \\times 3}\\) swaps base and exponent (positions raised to the number of values). D \\((256 \\times 3)^{64 \\times 64}\\) treats a pixel as having 768 possible colours; three independent 256-level channels give \\(256^3 \\approx 16.8\\) million colours per pixel, and \\((256^3)^{4096} = 256^{12288}\\), which is option B.</p>",
      "mistakes": [
        "Adding channel levels (256 × 3) instead of multiplying combinations (256³)",
        "Confusing the number of mappings (2^N) with the bits needed to store one (N)",
        "Misreading 3 × 64 × 64 as an exponent tower"
      ],
      "lessons": [
        "m03-l02",
        "m01-l10"
      ]
    },
    "1403-101": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Machine learning: a system learns a task from data rather than from hand-written rules",
        "Option A is the only one consistent with learning from data, despite its loose wording",
        "Option B (explicit programming) describes traditional programming, the opposite of ML",
        "Options C and D confuse 'learning' with language learning or physical skills"
      ],
      "model": "<p><strong>A is correct.</strong> Machine learning means that a system improves at a task by learning patterns from data instead of following rules a programmer wrote out. Only option A describes that. Its wording is loose, since people still collect the data, label it and choose the model, so read \"without human intervention\" as \"without being explicitly programmed for the task\".</p>\n<p><strong>B</strong> describes traditional programming, the opposite of machine learning. <strong>C</strong> confuses the term with learning languages; translation is one application of machine learning, not its meaning. <strong>D</strong> describes robots acquiring physical skills; robotics may use machine learning, but that is not what the term means.</p>",
      "mistakes": [
        "Choosing B because 'teaching machines' sounds like learning, although explicit programming is the opposite of learning from data",
        "Rejecting A because humans are still involved in collecting and labeling data; A remains the best of the four"
      ],
      "lessons": [
        "m03-l01"
      ]
    },
    "1403-109": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Supervised learning is trained on labeled examples: inputs paired with known outcomes",
        "Its goal is to predict the outcome for new inputs (classification or regression)",
        "Finding patterns without labels and clustering patients are unsupervised tasks",
        "Human-like reasoning is a broad AI aim, not the goal of supervised learning"
      ],
      "model": "<p><strong>B is correct.</strong> Supervised learning is trained on pairs of inputs and known outcomes, such as ECG features with a cardiologist's diagnosis, and its goal is to predict the outcome for new patients.</p>\n<p><strong>A</strong> (patterns without labeled data) and <strong>C</strong> (clustering similar patients) describe unsupervised learning. <strong>D</strong> (simulating human-like reasoning) is a broad goal of artificial intelligence and says nothing about labeled data or prediction.</p>",
      "mistakes": [
        "Choosing C because grouping patients sounds clinical; clustering uses no labels, so it is unsupervised"
      ],
      "lessons": [
        "m03-l01"
      ]
    },
    "1402-076": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "Semi-supervised methods use a small labeled set together with unlabeled data",
        "Self-training and pseudo-labeling add the model's own confident predictions on unlabeled data as labels, then retrain",
        "Label propagation spreads known labels to unlabeled points through a similarity graph",
        "kNN is an ordinary supervised classifier that only reads existing labels"
      ],
      "model": "<p><strong>D (k-nearest neighbor) is correct.</strong> kNN is a plain supervised method: a new case receives the majority label of its k most similar labeled training cases. It has no mechanism for learning from unlabeled data.</p>\n<p>The other three are standard semi-supervised algorithms. <strong>A</strong> pseudo-labeling and <strong>B</strong> self-training both train a model on the labeled data, predict labels for the unlabeled data, add the confident predictions as if they were real labels and retrain. <strong>C</strong> label propagation builds a similarity graph over labeled and unlabeled points and lets the known labels spread along the edges until the labeling is consistent.</p>",
      "mistakes": [
        "Thinking kNN is semi-supervised because label propagation also uses neighbours; propagation spreads labels into unlabeled data, whereas kNN only reads labels that already exist"
      ],
      "lessons": [
        "m03-l01"
      ]
    },
    "1402-077": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Self-supervised tasks generate their training targets from the data itself",
        "Inpainting, colorization and signal enhancement (denoising) use the original data as the target after hiding or corrupting it",
        "Cancer detection needs external diagnostic labels such as pathology, so it is supervised"
      ],
      "model": "<p><strong>A (cancer detection from genetic data) is correct.</strong> Whether a sample is cancerous is not contained in the genetic data: it comes from pathology or clinical follow-up, outside the data. Training such a detector is ordinary supervised learning.</p>\n<p>The other three are classic self-supervised setups, because their targets can be produced automatically from unlabeled data. <strong>B</strong> Enhancing an audio signal: add noise or distortion to clean recordings and train the model to recover the clean version. <strong>C</strong> Inpainting: hide part of an image and train the model to fill it in from the surrounding context. <strong>D</strong> Colorization: convert colour images to grayscale and train the model to restore the colours.</p>",
      "mistakes": [
        "Thinking audio enhancement needs human labels; the clean recording itself is the target",
        "Assuming every medical task must be supervised; the test is where the target comes from"
      ],
      "lessons": [
        "m03-l01"
      ]
    },
    "1403-075": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Cross-entropy compares predicted class probabilities with the true class",
        "It is the standard cost for classifiers, binary or multiclass (negative log-likelihood)",
        "Regression normally uses squared error; clustering has no labels; reinforcement learning maximizes reward",
        "The printed formula has sign errors (+ instead of −) but is recognisably binary cross-entropy"
      ],
      "model": "<p><strong>B (classifier) is correct.</strong> Cross-entropy measures how much probability the model gives to the true class. For two classes it is \\(J = -\\sum_i \\big[\\, y_i \\ln \\hat{y}_i + (1 - y_i)\\ln(1 - \\hat{y}_i) \\,\\big]\\); for \\(K\\) classes it is \\(J = -\\sum_i \\sum_k y_k(i) \\ln \\hat{y}_k(i)\\). It is the negative log-likelihood of a model that outputs class probabilities, so it needs probabilistic class predictions and known class labels.</p>\n<p><strong>A</strong> Regression predicts a number; its standard cost is the squared error. <strong>C</strong> Clustering has no labels to compare the predictions with. <strong>D</strong> Reinforcement learning maximizes cumulative reward from an environment rather than fitting given labels.</p>\n<p><em>About the printed formula.</em> As transcribed it reads \\(\\sum\\sum \\big( y_k(i) \\ln \\overline{y_k(i)} + (1 + y_k(i)) \\ln (1 + \\overline{y_k(i)}) \\big)\\), where the bar marks the model's output. Standard binary cross-entropy has \\(1 - y\\) and \\(1 - \\hat{y}\\) and a leading minus sign, so the plus signs are almost certainly a typesetting error. The answer does not depend on it.</p>",
      "mistakes": [
        "Choosing regression because the formula looks like a sum of per-example errors",
        "Being thrown by the misprinted plus signs in the formula"
      ],
      "lessons": [
        "m03-l01"
      ]
    },
    "1404-078": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Generalization is performance on new, unseen data from the same population",
        "The train-test difference (option B) is the generalization gap, a diagnostic, not the concept itself",
        "Validation data are used to choose the model, so they stop being unseen once used"
      ],
      "model": "<p><strong>A is correct.</strong> Generalization is the ability of a trained model to perform well on new data it has never seen, drawn from the same population as its training data. A held-out test set is how it is estimated.</p>\n<p><strong>B</strong> describes the <em>generalization gap</em>, the difference between training and test performance. A model can have a small gap and still perform poorly on new patients (an underfit model), so the gap alone does not capture the concept. <strong>C</strong> compares training and validation performance, a diagnostic used while developing a model. <strong>D</strong> Validation data are used to choose hyperparameters and models; after that choice they are no longer unseen, and good validation performance can overstate how the model will do on new patients.</p>",
      "mistakes": [
        "Choosing B because generalization error is often discussed together with the train-test gap",
        "Treating validation performance as generalization even after the validation set has been used for tuning"
      ],
      "lessons": [
        "m03-l01"
      ]
    },
    "1401-059": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Four points in a diamond (left, right, top, bottom) can be given all 16 labelings by axis-aligned rectangles",
        "For any five points, label the leftmost, rightmost, highest and lowest positive and a remaining point negative",
        "Any rectangle containing the four extremes contains their bounding box and therefore the negative point",
        "Hence no five points can be shattered: VC dimension = 4"
      ],
      "model": "<p><strong>C (4) is correct.</strong> A VC-dimension proof has two halves.</p>\n<p><em>Four points can be shattered.</em> Place them like a diamond: one at the left, one at the right, one at the top, one at the bottom. For any labeling, draw the smallest axis-aligned rectangle around the positive points. Because each point is extreme in its own direction, that rectangle never reaches a negative point; for example, the box around the left and top points stops short of the right and bottom points. With no positive points, use a rectangle away from all of them. All \\(2^4 = 16\\) labelings are achieved.</p>\n<p><em>No five points can be shattered.</em> Among any five points take the leftmost, the rightmost, the highest and the lowest: at most four points, so at least one point is left over, and it lies inside the bounding box of the extremes. Label the extremes positive and the leftover point negative. Any rectangle containing all the positive points contains their bounding box, and with it the negative point, so this labeling is impossible.</p>\n<p><strong>A (2)</strong> and <strong>B (3)</strong> are too small: 2 is the VC dimension of intervals on a line, and 3 that of lines in the plane, but rectangles can do more. <strong>D (5)</strong> is excluded by the five-point argument.</p>",
      "mistakes": [
        "Testing four corners of a square, finding the diagonal labeling impossible, and concluding the answer is 3; the definition needs only one good arrangement",
        "Recalling the VC dimension of lines in the plane (3) instead"
      ],
      "lessons": [
        "m03-l02"
      ]
    },
    "1400-068": {
      "correct": 2,
      "confidence": "medium",
      "keyPoints": [
        "(1 + xᵀx′)² is the dot product of quadratic features: 1, √2·x_i and the products x_i·x_j",
        "Listing all d² ordered products gives 1 + d + d² coordinates",
        "A linear classifier in a D-dimensional feature space with a constant feature has VC dimension at most D, so at most d² + d + 1",
        "The exact value, counting x_i·x_j = x_j·x_i once, is (d+1)(d+2)/2; it is not offered",
        "Only d² + d + 1 is a valid upper bound for every d, matching the word 'maximum'"
      ],
      "model": "<p><strong>C (d×d + d + 1) is the intended answer</strong>, with a caveat explained below.</p>\n<p><em>Step 1: the kernel is a dot product of quadratic features.</em> Expanding,</p>\n\\[ (1 + x^\\top x')^2 = 1 + 2\\sum_i x_ix'_i + \\sum_i\\sum_j x_ix_j\\,x'_ix'_j. \\]\n<p>So \\(K(x, x') = \\phi(x)^\\top\\phi(x')\\) with</p>\n\\[ \\phi(x) = \\big(1,\\ \\sqrt{2}\\,x_1, \\dots, \\sqrt{2}\\,x_d,\\ x_1x_1,\\ x_1x_2, \\dots, x_dx_d\\big). \\]\n<p>Listing every ordered product \\(x_ix_j\\) gives \\(1 + d + d^2\\) coordinates.</p>\n<p><em>Step 2: capacity of a linear classifier in that space.</em> The kernel machine is a linear classifier \\(\\operatorname{sign}(w^\\top\\phi(x))\\) in feature space. A linear classifier in \\(D\\) dimensions that already includes a constant feature has VC dimension at most \\(D\\). Hence the VC dimension is at most \\(d^2 + d + 1\\): option C.</p>\n<p><em>Caveat: the exact value is smaller.</em> \\(x_ix_j\\) and \\(x_jx_i\\) are the same feature, so only \\(1 + d + d + \\tfrac{d(d-1)}{2} = \\tfrac{(d+1)(d+2)}{2}\\) coordinates are independent, and the learner is exactly \"the sign of a quadratic polynomial\", whose VC dimension is \\(\\tfrac{(d+1)(d+2)}{2}\\) (3, 6 and 10 for \\(d = 1, 2, 3\\), versus 3, 7 and 13 for \\(d^2 + d + 1\\)). That value is not offered. Read as an upper bound, as the word \"maximum\" suggests, C is the only option valid for every \\(d\\): at \\(d = 1\\) it equals the exact value 3, while A gives 1, B gives 2 and D gives 1, all below the true value.</p>\n<p><strong>A</strong> counts only the \\(d^2\\) products and forgets the constant and linear features. <strong>B</strong> adds a constant but still forgets the \\(d\\) linear features. <strong>D</strong> subtracts where it should add.</p>",
      "mistakes": [
        "Forgetting the linear features √2·x_i hidden in the expansion (options A and B)",
        "Adding a further +1 for a bias even though the constant feature already plays that role",
        "Expecting the exact value (d+1)(d+2)/2 among the options instead of reading 'maximum' as the feature-space bound"
      ],
      "lessons": [
        "m03-l02"
      ]
    },
    "1400-061": {
      "correct": 3,
      "confidence": "medium",
      "keyPoints": [
        "Choose model complexity to suit the amount of data, not the complexity of the target",
        "A degree-q polynomial has q + 1 coefficients; with 10 points, degree 9 already interpolates and degrees 10 or 100 have infinitely many perfect fits",
        "Degree 5 (6 coefficients from 10 points) still has very high variance",
        "Degree 1 (2 coefficients) comes closest to N ≥ 10 × d_VC and gave the lowest test error in simulation"
      ],
      "model": "<p><strong>D (degree 1) is the best answer.</strong> With only 10 training points, the data, not the target, limit what can be learned. A polynomial of degree \\(q\\) in one feature has \\(q + 1\\) coefficients. Degree 9 already passes exactly through all 10 points. Degree 10 or 100 has more coefficients than data points, so infinitely many polynomials fit the training data perfectly and the data cannot tell them apart: zero training error and wild predictions between and beyond the points.</p>\n<p>The rule of thumb that the number of examples should be at least about ten times the VC dimension (for polynomials, roughly the number of coefficients) would allow about one coefficient here; degree 1, with two, comes closest. Degree 5 spends six coefficients on ten points, so its curve swings strongly from one sample of ten to another.</p>\n<p>A simulation supports this. We drew 4,000 random degree-100 polynomial targets on \\([-1, 1]\\), scaled so that always predicting 0 scores an error of 1, took 10 noiseless training points from each, and measured each fitted curve on fresh points. Median test error: degree 1 about 0.85, degree 5 about 2.6, degree 10 several thousand (the high-degree values vary a lot from run to run; the ordering does not). The straight line captures little of the target, but it is the only one of these three fits that does better than predicting 0.</p>\n<p><strong>B (degree 100)</strong> matches the target but cannot be pinned down by 10 points. <strong>A (degree 10)</strong> fits the points exactly and explodes between them. <strong>C (degree 5)</strong> is less extreme but still too flexible for 10 points.</p>\n<p><em>Confidence: medium.</em> No answer key exists, and one could argue for degree 5 as a compromise; the standard teaching (match the model to the data you have) and the simulation both favour degree 1. A modern aside, beyond what the question tests: if, among the infinitely many perfect degree-100 fits, one picks the one with the smallest coefficients, the fit can behave surprisingly well (\"double descent\"); that extra rule is itself a form of regularization, and with noise its mean error was heavy-tailed, in the tens to hundreds against about 0.93 for the straight line. (In the noiseless simulation its median error, about 0.65, was even below the straight line's 0.85, but only because the simulated targets had exactly the coefficient prior that the smallest-coefficient rule assumes; a real target gives no such guarantee.)</p>",
      "mistakes": [
        "Matching the model to the target's degree (100) instead of to the 10 data points",
        "Choosing degree 10 because it reproduces the training points perfectly"
      ],
      "lessons": [
        "m03-l02"
      ]
    },
    "1402-097": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Statement 1 is true: convergence can be slow (flat regions, narrow valleys, small learning rate)",
        "Statement 2 is true: on non-convex losses there is no guarantee of the global optimum",
        "Statement 3 is true: the end point depends on the initial weights",
        "Statement 4 is false: gradient descent is made for continuous, differentiable functions",
        "Three statements are correct: option C"
      ],
      "model": "<p><strong>C (3) is correct.</strong> Judge the four statements one at a time.</p>\n<ol>\n<li><em>Convergence to a local optimum may take a long time.</em> True. Each step is proportional to the slope, so on plateaus, in long shallow valleys or with a small learning rate many iterations are needed.</li>\n<li><em>There is no guarantee of converging to the global optimum.</em> True. On a non-convex loss, gradient descent stops in whatever basin it walks into; only for convex losses (such as those of linear or logistic regression) is every local minimum global.</li>\n<li><em>The algorithm is sensitive to the initial weights.</em> True, for the same reason: different starting points lead into different basins. In the lesson example, starting at \\(w = 1.5\\) ends in the shallower valley and starting at \\(w = -1.5\\) in the deeper one. This is also why weight initialization matters in neural networks.</li>\n<li><em>The algorithm cannot optimize continuous functions.</em> False. Continuous, differentiable functions are exactly what gradient descent optimizes; it is discrete choices (such as the number of layers) that it cannot handle directly.</li>\n</ol>\n<p>So three statements are correct, option C. Options A and B undercount the true statements, and D accepts the false fourth statement.</p>",
      "mistakes": [
        "Accepting statement 4 by confusing 'continuous' with 'discrete' or 'non-differentiable'",
        "Rejecting statement 2 by assuming every loss is convex"
      ],
      "lessons": [
        "m03-l03"
      ]
    },
    "1401-080": {
      "correct": null,
      "confidence": "low",
      "keyPoints": [
        "Every option says one variant 'may' converge faster than another, and each claim is true in some setting",
        "Per update, batch GD makes the most progress; per unit of computation on large data, SGD and mini-batch usually win",
        "Mini-batch often beats single-example SGD in wall-clock time (vectorisation, less noise)",
        "The original exam document has exactly this stem and these four options (checked 2026-10-12), so as printed no statement is false: the item is disputed and not scored"
      ],
      "model": "<p><strong>Unresolved: as printed, no option can be defended as the incorrect statement.</strong> All four statements have the form \"X <em>may</em> converge faster than Y\", and each is true in some realistic setting:</p>\n<ul>\n<li><strong>A</strong> SGD faster than batch GD: on a large dataset SGD makes thousands of cheap updates in the time batch GD makes one, so it usually reaches a good solution sooner.</li>\n<li><strong>B</strong> Mini-batch faster than SGD: mini-batches use GPU vectorisation efficiently and give steadier steps, so in wall-clock time they often beat single-example SGD.</li>\n<li><strong>C</strong> Mini-batch faster than batch GD: the same reason as A, with less noise.</li>\n<li><strong>D</strong> Batch GD faster than SGD: counted in updates, batch GD makes the most progress per step and settles exactly, while SGD with a constant learning rate keeps jittering; on small datasets batch GD can also be fastest outright.</li>\n</ul>\n<p>So \"which statements are NOT correct\" has no correct option as printed. <strong>Source check:</strong> question 80 of the original AI_in_Medicine1401 document has exactly this stem (which options are <em>not</em> correct) and these four options, all of the form \"may converge faster\". There is no word such as \"always\" and no hidden formatting, so the flaw is in the exam item itself and we cannot recover the examiner's key. If you must guess, D is the one an examiner using the slogan \"mini-batch &ge; SGD &ge; batch\" would call false; that is a guess about intent, not a defensible answer, and this item is left unscored.</p>\n<p><em>Exam strategy:</em> if this exact wording reappears, every option is defensible; under negative marking, leaving it blank is reasonable unless a word such as \"always\" makes one statement clearly false.</p>",
      "mistakes": [
        "Assuming SGD is always the fastest and therefore marking B and D false",
        "Not noticing that every option says 'may', which makes each statement true in some setting"
      ],
      "lessons": [
        "m03-l04"
      ],
      "disputed": true
    },
    "1400-070": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Expected test error = irreducible noise + bias² + variance",
        "Lowering both bias and variance therefore lowers expected test error",
        "High bias causes underfitting, not overfitting (A false)",
        "Reducing complexity lowers variance (B false); variance is controllable through complexity, regularization, data and averaging (D false)"
      ],
      "model": "<p><strong>C is correct.</strong> The decomposition says expected test error \\(= \\sigma^2 + \\text{bias}^2 + \\text{variance}\\). The noise \\(\\sigma^2\\) is fixed by the problem, so anything that lowers both bias and variance lowers the expected test error. (In practice the two usually trade off, which is why lowering both at once is hard, but the statement is true.)</p>\n<p><strong>A</strong> reverses cause and effect: a model with high bias is too rigid and <em>underfits</em>; overfitting comes with high variance. <strong>B</strong> is backwards: reducing complexity reduces variance (and raises bias). <strong>D</strong> is false: the learner controls variance through model complexity, regularization strength, the amount of training data and averaging (ensembles).</p>",
      "mistakes": [
        "Linking high bias with overfitting (it causes underfitting)",
        "Thinking variance is a fixed property of the data rather than of the model and the training-set size"
      ],
      "lessons": [
        "m03-l05"
      ]
    },
    "1402-080": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Simpler models: high bias, low variance (option A)",
        "Complex models: low bias, high variance, so B reverses the roles",
        "More training data reduces variance, not bias (C false)",
        "Deep networks are very flexible: typically low bias and, without regularization, high variance (D false)"
      ],
      "model": "<p><strong>A is correct.</strong> A simple model (a straight line, a shallow tree, kNN with a large \\(k\\)) cannot bend to fit every pattern, so it is systematically off (high bias), but it changes little from one training sample to another (low variance).</p>\n<p><strong>B</strong> reverses the roles: complex models have low bias and high variance. <strong>C</strong> is false: more data shrinks variance, because the fit depends less on the particular sample, but bias belongs to the model family and stays the same. <strong>D</strong> is false: deep networks are among the most flexible models, with typically low bias; their usual problem is high variance, controlled by regularization, augmentation and more data.</p>",
      "mistakes": [
        "Believing more data reduces bias",
        "Thinking deep networks have high bias because they are hard to train"
      ],
      "lessons": [
        "m03-l05"
      ]
    },
    "1404-071": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Variance measures how much the fitted model changes between training samples; it shrinks towards zero as n grows",
        "Bias is the gap between the best model in the chosen family and the truth; more data cannot close it",
        "With unlimited records: variance decreases and bias stays constant (option B)",
        "The irreducible noise also stays the same"
      ],
      "model": "<p><strong>B is correct.</strong> With a fixed model family (say, logistic regression on a fixed set of predictors), more records make the fitted parameters steadier: the estimate depends less on which patients happened to be sampled, so variance falls towards zero, roughly like \\(1/n\\) (for a linear model the average variance of the fitted values is about \\(\\sigma^2 p/n\\)). Bias, the systematic gap between the best member of the family and the true risk function, is unchanged: if heart-disease risk depends on an interaction the model cannot represent, a million more patients will not teach it that.</p>\n<p><strong>A</strong> reverses the roles. <strong>C</strong> would require the model family itself to grow with the data. <strong>D</strong> ignores that the variance of the estimate does shrink.</p>\n<p><em>Nuance:</em> for flexible non-parametric methods whose complexity is allowed to grow with \\(n\\) (for example kNN with \\(k\\) increasing with \\(n\\)), bias can also fall as the data grow. The standard exam reading assumes a fixed model, as here.</p>",
      "mistakes": [
        "Thinking more data fixes a misspecified model (bias)",
        "Answering C by assuming the model grows with the data"
      ],
      "lessons": [
        "m03-l05"
      ]
    },
    "1401-056": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "A is true: with little data a prior (MAP) regularizes the estimate",
        "B is true: complex classifiers have lower bias and higher variance",
        "C is false (the answer): on linearly separable data the perceptron converges in a finite number of updates from any initial weights",
        "D is true: fewer training data make overfitting more likely"
      ],
      "model": "<p><strong>C is the false statement.</strong> The perceptron convergence theorem says that if the two classes are linearly separable, the perceptron algorithm finds a separating hyperplane after a finite number of updates (at most \\((R/\\gamma)^2\\) mistakes from zero initialization, where \\(R\\) bounds the size of the inputs and \\(\\gamma\\) is the margin), and the same argument gives a finite number for any starting weights. The initial weights change <em>which</em> separating line is found and how many updates it takes, not <em>whether</em> the classes get separated.</p>\n<p><strong>A</strong> is true: with scarce data a prior acts as regularization. If 3 of 3 patients respond to a drug, the maximum-likelihood estimate of the response rate is 100%; with a Beta(2, 2) prior the MAP estimate is \\(\\tfrac{3 + 2 - 1}{3 + 2 + 2 - 2} = 0.8\\), a more sensible value. <strong>B</strong> is true: flexibility lowers bias and raises variance. <strong>D</strong> is true: the fewer the examples, the easier it is for a model to fit their noise.</p>",
      "mistakes": [
        "Thinking a bad initialization can stop the perceptron on separable data; it only changes which separating line is found",
        "Confusing the separable case with the non-separable case, where the perceptron never settles"
      ],
      "lessons": [
        "m03-l05"
      ]
    },
    "1403-100": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Very good training performance with a sharp drop on test data is the signature of overfitting",
        "Underfitting means poor performance on the training data as well",
        "Generalization is the goal (good performance on new data), not the name of the failure",
        "Deep learning is a family of models, not a phenomenon"
      ],
      "model": "<p><strong>B (overfitting) is correct.</strong> The model has learned the training patients too well, noise and idiosyncrasies included, so what it learned does not carry over to new patients: high training accuracy, much lower test accuracy, a large generalization gap.</p>\n<p><strong>A</strong> Underfitting would show poor performance on the training data too. <strong>C</strong> Generalization is the ability to perform well on new data, which is exactly what this model lacks. <strong>D</strong> Deep learning is a family of models, not the name of a performance pattern.</p>",
      "mistakes": [
        "Choosing 'generalization' because the question is about test data; this model generalizes badly",
        "Confusing overfitting with underfitting"
      ],
      "lessons": [
        "m03-l06"
      ]
    },
    "1401-099": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Low training error with much higher test error is a large generalization gap: high variance",
        "Learning-curve signature of high variance: training error rises and test error falls as the training set grows, and the gap narrows",
        "High model bias would make the training error itself high",
        "Estimation bias is the shrinkage-type bias of a fitting procedure, not what this pattern shows"
      ],
      "model": "<p><strong>A (high model variance) is correct.</strong> Two clues point the same way. First, training error is low but test error is much higher: the model fits its own sample far better than new data, the signature of high variance (overfitting). Second, the learning curves: as the training set grows it becomes harder to memorise (training error rises) and the fit becomes steadier (test error falls), so the gap narrows. Convergence from both sides with a large gap is the classic high-variance learning curve, and it means more data would help.</p>\n<p><strong>B</strong> High model bias would show as high training error, with training and test errors close together on a high plateau. <strong>C</strong> Estimation bias (in the terminology of Hastie and colleagues) is the systematic error introduced by the fitting procedure, such as the shrinkage of ridge regression; nothing in the description points to it. <strong>D</strong> is wrong because A explains the pattern.</p>",
      "mistakes": [
        "Reading 'training error increases with more data' as a bias problem; it is the expected behaviour of a high-variance model",
        "Confusing model bias with estimation bias"
      ],
      "lessons": [
        "m03-l06"
      ]
    },
    "1401-100": {
      "correct": 0,
      "confidence": "medium",
      "keyPoints": [
        "Adding a layer adds parameters, so capacity rises",
        "More capacity lowers model bias (the family can represent more functions) and raises variance",
        "So 'model bias decreases' (A) is the true statement, even though this network already overfits and the change would worsen variance",
        "Variance does not decrease (B); estimation bias is not what a larger architecture targets (C); the effect is not zero (D)"
      ],
      "model": "<p><strong>A (model bias decreases) is the best answer.</strong> Adding a layer gives the network more parameters and more ways to combine features, so the family of functions it can represent grows. A larger family can get closer to the true function: model bias goes down (it cannot go up). The price is higher variance, because the network can fit its training sample even more closely. For this network, which already has low training error and high variance (question 1401-099), adding a layer is therefore the wrong treatment: it addresses a bias problem the network does not have.</p>\n<p><strong>B</strong> is reversed: added capacity raises variance. <strong>C</strong> Estimation bias comes from the fitting procedure (for example shrinkage by a penalty); a bigger architecture is not aimed at it. <strong>D</strong> is wrong because capacity changes both terms.</p>\n<p><em>Wording note:</em> the stem says a layer is added \"to the input of this network\"; we read this as adding a layer, and so capacity, to the network. If the original meant a different kind of layer, such as a regularizing one, the answer could change; hence medium confidence.</p>",
      "mistakes": [
        "Assuming any architectural change that helps learning must reduce variance",
        "Forgetting that adding capacity is the remedy for high bias, not for high variance"
      ],
      "lessons": [
        "m03-l06"
      ]
    },
    "1400-073": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "More training samples reduce variance, the cause of overfitting",
        "A less complex model reduces variance directly",
        "Regularization restrains the weights and reduces variance",
        "All three are standard remedies: option D"
      ],
      "model": "<p><strong>D (all three) is correct.</strong> Overfitting is a high-variance problem, and each option lowers variance.</p>\n<ul>\n<li><strong>A</strong> More training samples: the model can no longer memorise every point, and its fit depends less on any particular sample.</li>\n<li><strong>B</strong> Reducing complexity (a lower polynomial degree, fewer features, a smaller network) shrinks the hypothesis space, leaving less room to fit noise.</li>\n<li><strong>C</strong> Regularization (an L2 or L1 penalty, for example) keeps the weights small and the fitted function smooth.</li>\n</ul>\n<p>Choosing any single option would ignore two equally valid remedies.</p>",
      "mistakes": [
        "Picking only one remedy when the options allow 'all three'",
        "Forgetting that more data is a remedy for overfitting (though not for underfitting)"
      ],
      "lessons": [
        "m03-l06"
      ]
    },
    "1404-111": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "L2 adds λ·Σw² to the loss, so large weights are penalized",
        "Small weights give a smoother, less flexible function: variance and overfitting fall",
        "Randomly omitting units or features is dropout (B); reducing input variance is normalization (C)",
        "Increasing decision-boundary complexity (D) is the opposite of regularization"
      ],
      "model": "<p><strong>A is correct.</strong> L2 regularization (weight decay, ridge) adds \\(\\lambda\\sum_j w_j^2\\) to the training loss. Large weights now cost something, so the optimizer prefers small weights unless the data strongly support larger ones. Small weights make the fitted function smoother and less sensitive to individual training points, which reduces variance and overfitting. In one dimension the ridge slope \\(\\sum x_iy_i/(\\sum x_i^2 + \\lambda)\\) shrinks as \\(\\lambda\\) grows: with \\(\\sum x_iy_i = 28\\) and \\(\\sum x_i^2 = 14\\), from 2.0 at \\(\\lambda = 0\\) to 1.0 at \\(\\lambda = 14\\).</p>\n<p><strong>B</strong> describes dropout, a different regularizer. <strong>C</strong> describes normalizing the inputs, which rescales the data but does not by itself prevent overfitting. <strong>D</strong> is the opposite of what regularization does.</p>",
      "mistakes": [
        "Confusing L2 regularization with dropout",
        "Confusing regularization (constraining the model) with normalization (rescaling the data)"
      ],
      "lessons": [
        "m03-l07"
      ]
    },
    "1400-054": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Removing unsuitable features simplifies the model and lowers variance (A is a valid reason)",
        "Fewer features mean faster, cheaper prediction (C) and easier interpretation (D)",
        "Removing features cannot lower bias: the model can represent the same functions or fewer",
        "So 'to reduce bias' (B) is not a reason"
      ],
      "model": "<p><strong>B is correct: reducing bias is not a reason to remove features.</strong> Dropping a feature shrinks the hypothesis space, so the model can represent the same functions as before or fewer. Bias, the gap between the best function the model can represent and the truth, can therefore only stay the same (if the feature was irrelevant) or grow (if it carried information).</p>\n<p>The other three are genuine reasons. <strong>A</strong> Fewer parameters to estimate means less variance and less overfitting, especially with few patients relative to candidate variables. <strong>C</strong> Fewer features mean less computation and fewer measurements per new case, so prediction is faster and cheaper. <strong>D</strong> A model built on 10 variables is far easier for clinicians to understand and check than one built on 300.</p>",
      "mistakes": [
        "Thinking any cleaning of the inputs improves every part of the error",
        "Confusing removing noisy features (lower variance) with lowering bias"
      ],
      "lessons": [
        "m03-l07"
      ]
    },
    "1400-064": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Hyperparameters must be chosen on data not used to fit the parameters",
        "Cross-validation scores each setting on held-out folds of the training data",
        "Choosing by test accuracy leaks the test set and gives an optimistic estimate",
        "Choosing by training accuracy always favours the most complex setting; not tuning gives no protection"
      ],
      "model": "<p><strong>C (cross-validation) is correct.</strong> A hyperparameter such as the penalty \\(\\lambda\\), the number of neighbours \\(k\\) or the depth of a tree must be judged on data the model was not trained on. Cross-validation does this within the training data: split it into \\(k\\) folds, train on \\(k - 1\\) and score on the remaining one, rotate, and average. The setting with the best average is chosen, the model is refitted on all the training data, and the untouched test set is used once at the end.</p>\n<p><strong>A</strong> Choosing by test accuracy turns the test set into part of the tuning, and the reported accuracy becomes optimistic: with 20 equally good configurations (truly 80%) scored on 100 test patients, the winner's measured accuracy averages about 87%. <strong>B</strong> Training accuracy always rewards the most flexible setting (\\(\\lambda = 0\\), \\(k = 1\\), maximum depth), which is exactly the overfitting the hyperparameter is meant to control. <strong>D</strong> Not tuning just means accepting arbitrary default values; it gives no protection against overfitting and usually a worse model.</p>",
      "mistakes": [
        "Tuning on the test set and then reporting the test score",
        "Tuning on training error, which always picks the most complex model"
      ],
      "lessons": [
        "m03-l08"
      ]
    },
    "1402-072": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Training data fit the parameters; validation data choose the hyperparameters; test data give the final estimate",
        "So hyperparameters are set with validation data (or cross-validation inside the training data)",
        "Using test data, or training plus test data, leaks the test set into the choice"
      ],
      "model": "<p><strong>B (validation data) is correct.</strong> The three sets have three jobs: the training set fits the parameters (weights), the validation set compares hyperparameter settings and models, and the test set gives one final, unbiased estimate of performance. When data are scarce, the validation role is played by cross-validation folds inside the training data.</p>\n<p><strong>A</strong> Training data cannot judge hyperparameters, because training error always favours the most flexible setting. <strong>C</strong> Tuning on test data makes the final estimate optimistic, since the test set has then been used for choosing. <strong>D</strong> Combining training and test data has both problems.</p>",
      "mistakes": [
        "Confusing the roles of the validation and test sets",
        "Thinking the test set may be used for tuning as long as it is not used for training"
      ],
      "lessons": [
        "m03-l08"
      ]
    }
  }
});
