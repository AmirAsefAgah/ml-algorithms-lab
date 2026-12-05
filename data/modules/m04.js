AIM.registerModule({
  "id": "m04",
  "title": "Classical supervised algorithms",
  "summary": "The workhorse algorithms behind most published clinical prediction models: linear and logistic regression, Gaussian and Naive Bayes classifiers, k-nearest neighbours, support vector machines with kernels, decision trees, and the ensembles built from them (bagging, random forests, boosting, classifier fusion), plus the survival models used whenever the outcome is time to an event. The exam asks about these mostly as short hand calculations (a least-squares slope, a sigmoid probability, a Naive Bayes vote, an SVM weight vector, an AdaBoost weight, a stump's recall) and as \"which statement is true\" items about bias, variance and overfitting, so every lesson pairs the intuition with the exact arithmetic.",
  "objectives": [
    "Fit a least-squares slope by hand (with and without an intercept), tell whether a model is linear in its parameters, and explain why ridge regression trades a little bias for less variance",
    "Turn logistic-regression weights into a probability, an odds and an odds ratio",
    "Classify a case by hand with Naive Bayes from a small table, and explain when Gaussian class models give linear (LDA) or quadratic (QDA) boundaries",
    "Predict with k-nearest neighbours and explain how k moves bias and variance",
    "Recover an SVM's weight vector and bias from its support vectors and multipliers, count support vectors, and decide whether a function is a valid (Mercer) kernel",
    "Compute entropy, Gini impurity and information gain, build a one-level tree (stump) and say which policies prevent tree overfitting",
    "Compare bagging, random forests, boosting and stacking; compute an AdaBoost learner weight and read a Behavior-Knowledge Space table",
    "Read a Kaplan-Meier curve, interpret a Cox hazard ratio and compute a concordance index"
  ],
  "lessons": [
    {
      "id": "m04-l01",
      "title": "Linear regression and least squares",
      "minutes": 35,
      "topics": [
        "ALG-01"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Compute a least-squares slope by hand, decide whether a model can be fitted by linear regression, differentiate a squared-error loss, and say what ridge regression does to bias and variance. Tiny example: points \\((1, 2)\\) and \\((2, 4)\\) through the origin give \\(\\alpha = \\sum xy / \\sum x^2 = 10/5 = 2\\). Common trap: \"linear regression\" means linear in the <em>parameters</em>, so \\(y = \\alpha_1 x^2 + \\alpha_2 \\sin x\\) still qualifies.</p>\n<p><strong>Direct exam:</strong> 1401-068 (slope through the origin), 1401-066 (equation for the optimal \\(w\\) in \\(y = e^{wx}\\)), 1402-088 (which model is linear in its parameters), 1400-055 (ridge: more bias, less variance). <strong>Lab, 4 minutes:</strong> raise the polynomial degree in the fitting widget below and watch the training error fall while the curve starts to chase noise.</p>\n</div>\n\n\n<p>Linear regression is the oldest supervised learning algorithm and still the one you meet most often in clinical papers. Everything later in this module (logistic regression, SVMs, neural networks) reuses its two ideas: a model that is a weighted sum of inputs, and a loss that you minimise by setting a derivative to zero.</p>\n\n<div class=\"callout clinical\">\n<p>You want to predict a drug's plasma level from the dose, or eGFR from age. Each patient gives a pair \\((x_i, y_i)\\). Linear regression draws the straight line that makes the vertical misses (the residuals) as small as possible in the squared sense.</p>\n</div>\n\n<h2>The model and the loss</h2>\n<p>With one input the model is \\(\\hat y = \\beta_0 + \\beta_1 x\\): an intercept \\(\\beta_0\\) and a slope \\(\\beta_1\\). With many inputs it is \\(\\hat y = \\beta_0 + \\beta_1 x_1 + \\dots + \\beta_p x_p\\), or in matrix form \\(\\hat{\\mathbf y} = X\\boldsymbol\\beta\\). \"Least squares\" means choosing the \\(\\beta\\)s that minimise the <span class=\"term\" data-term=\"Sum of squared errors\">sum of squared errors</span></p>\n\\[ \\text{SSE}(\\boldsymbol\\beta) = \\sum_{i=1}^{n} \\big(y_i - \\hat y_i\\big)^2 . \\]\n<p>Squaring makes big misses count much more than small ones and gives a smooth bowl-shaped loss with a single lowest point, which you find by setting the derivative to zero. If the noise is Gaussian, least squares is also the maximum-likelihood estimate.</p>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 520 260\" role=\"img\" aria-label=\"Scatter of four points with a fitted line and vertical residuals\">\n  <line x1=\"50\" y1=\"220\" x2=\"490\" y2=\"220\" stroke=\"currentColor\"/>\n  <line x1=\"50\" y1=\"220\" x2=\"50\" y2=\"20\" stroke=\"currentColor\"/>\n  <text x=\"270\" y=\"250\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">x (e.g. dose)</text>\n  <text x=\"20\" y=\"120\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\" transform=\"rotate(-90 20 120)\">y (level)</text>\n  <line x1=\"60\" y1=\"198\" x2=\"480\" y2=\"44\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <circle cx=\"130\" cy=\"160\" r=\"6\" fill=\"currentColor\"/>\n  <circle cx=\"230\" cy=\"140\" r=\"6\" fill=\"currentColor\"/>\n  <circle cx=\"330\" cy=\"80\" r=\"6\" fill=\"currentColor\"/>\n  <circle cx=\"430\" cy=\"60\" r=\"6\" fill=\"currentColor\"/>\n  <line x1=\"130\" y1=\"160\" x2=\"130\" y2=\"172\" stroke=\"var(--bad)\" stroke-width=\"2\"/>\n  <line x1=\"230\" y1=\"140\" x2=\"230\" y2=\"136\" stroke=\"var(--bad)\" stroke-width=\"2\"/>\n  <line x1=\"330\" y1=\"80\" x2=\"330\" y2=\"99\" stroke=\"var(--bad)\" stroke-width=\"2\"/>\n  <line x1=\"430\" y1=\"60\" x2=\"430\" y2=\"62\" stroke=\"var(--bad)\" stroke-width=\"2\"/>\n  <text x=\"345\" y=\"104\" font-size=\"13\" fill=\"var(--bad)\">residual</text>\n  <text x=\"380\" y=\"38\" font-size=\"13\" fill=\"var(--accent)\">fitted line</text>\n</svg>\n<figcaption>Least squares minimises the sum of the squared red vertical distances (residuals) between the points and the line.</figcaption>\n</figure>\n\n<h2>Solving it by hand</h2>\n<div class=\"callout math\">\n<p><strong>Simple regression with an intercept.</strong> Setting both partial derivatives to zero gives</p>\n\\[ \\hat\\beta_1 = \\frac{\\sum (x_i - \\bar x)(y_i - \\bar y)}{\\sum (x_i - \\bar x)^2} = \\frac{S_{xy}}{S_{xx}}, \\qquad \\hat\\beta_0 = \\bar y - \\hat\\beta_1 \\bar x . \\]\n<p>The line always passes through the point of means \\((\\bar x, \\bar y)\\).</p>\n<p><strong>Regression through the origin</strong> (model \\(y_i = \\alpha x_i + \\varepsilon_i\\), no intercept). Here \\(\\text{SSE}(\\alpha) = \\sum (y_i - \\alpha x_i)^2\\), so</p>\n\\[ \\frac{d\\,\\text{SSE}}{d\\alpha} = -2\\sum x_i (y_i - \\alpha x_i) = 0 \\;\\Rightarrow\\; \\hat\\alpha = \\frac{\\sum x_i y_i}{\\sum x_i^2}. \\]\n<p>There is no centring here: you use the raw \\(x_i\\) and \\(y_i\\).</p>\n<p><strong>Many inputs</strong> (the normal equations): \\(\\hat{\\boldsymbol\\beta} = (X^\\top X)^{-1} X^\\top \\mathbf y\\).</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>1. With an intercept.</strong> Four patients: dose \\(x = (1, 2, 3, 4)\\), level \\(y = (2, 3, 5, 6)\\). Means: \\(\\bar x = 2.5\\), \\(\\bar y = 4\\). Deviations: \\(x - \\bar x = (-1.5, -0.5, 0.5, 1.5)\\), \\(y - \\bar y = (-2, -1, 1, 2)\\).</p>\n<p>\\(S_{xy} = 3 + 0.5 + 0.5 + 3 = 7\\); \\(S_{xx} = 2.25 + 0.25 + 0.25 + 2.25 = 5\\). Slope \\(= 7/5 = 1.4\\); intercept \\(= 4 - 1.4 \\times 2.5 = 0.5\\). Fitted line: \\(\\hat y = 0.5 + 1.4x\\).</p>\n<p><strong>2. Through the origin.</strong> Data \\(x = (-2, 1, 3)\\), \\(y = (-1, 2, 4)\\), model \\(y = \\alpha x + \\varepsilon\\).</p>\n<p>\\(\\sum x_i y_i = (-2)(-1) + (1)(2) + (3)(4) = 2 + 2 + 12 = 16\\); \\(\\sum x_i^2 = 4 + 1 + 9 = 14\\). So \\(\\hat\\alpha = 16/14 = 8/7 \\approx 1.14\\).</p>\n<p>A point with \\(x_i = 0\\) adds nothing to either sum: it carries no information about a slope through the origin.</p>\n</div>\n\n<h2>\"Linear\" means linear in the parameters</h2>\n<p>Linear regression can fit curves. What must be linear is the way the <em>unknown parameters</em> enter the model, not the inputs. If you can write \\(y = \\alpha_1 g_1(\\mathbf x) + \\alpha_2 g_2(\\mathbf x) + \\dots\\) where each \\(g_j\\) is a fixed function of the inputs containing no parameter, you compute the new features \\(g_j(\\mathbf x)\\) and run ordinary least squares.</p>\n<table class=\"data\">\n<thead><tr><th>Model</th><th>Solvable by linear regression?</th><th>Why</th></tr></thead>\n<tbody>\n<tr><td>\\(y = \\alpha_1 x + \\alpha_2 x^2\\)</td><td>Yes</td><td>Features \\(x\\) and \\(x^2\\); parameters multiply them</td></tr>\n<tr><td>\\(y = \\alpha_1 x_1 x_2^3 + \\alpha_2 \\log x_3\\)</td><td>Yes</td><td>Products and logs of inputs are just new features</td></tr>\n<tr><td>\\(y = x_1^{\\alpha_1} + x_2^{\\alpha_2}\\)</td><td>No</td><td>A parameter sits in an exponent</td></tr>\n<tr><td>\\(y = \\sin(\\alpha_1 x)\\)</td><td>No</td><td>A parameter sits inside a nonlinear function</td></tr>\n<tr><td>\\(y = e^{\\alpha x}\\)</td><td>Not directly</td><td>Nonlinear in \\(\\alpha\\); taking \\(\\log y = \\alpha x\\) linearises it, but then you minimise a different error</td></tr>\n</tbody>\n</table>\n\n<h2>Nonlinear least squares: the derivative condition</h2>\n<p>When the parameter enters nonlinearly there is usually no closed form, but the exam asks for the <em>equation the optimum must satisfy</em>. The recipe never changes: write the SSE, differentiate with the chain rule, set it to zero.</p>\n<div class=\"callout math\">\n<p>For a model \\(\\hat y = f(x; w)\\):</p>\n\\[ \\frac{d}{dw}\\sum_i \\big(y_i - f(x_i;w)\\big)^2 = -2 \\sum_i \\big(y_i - f(x_i;w)\\big)\\,\\frac{\\partial f(x_i;w)}{\\partial w} = 0 . \\]\n</div>\n<div class=\"callout example\">\n<p>Drug elimination: \\(\\hat y = e^{-wx}\\) (fraction of drug left at time \\(x\\), elimination rate \\(w\\)). Then \\(\\partial f / \\partial w = -x e^{-wx}\\), and the condition is</p>\n\\[ \\sum_i \\big(y_i - e^{-wx_i}\\big)\\big(-x_i e^{-wx_i}\\big) = 0 \\;\\Longleftrightarrow\\; \\sum_i x_i y_i e^{-wx_i} = \\sum_i x_i e^{-2wx_i}. \\]\n<p>The doubled exponent on the right comes from multiplying the prediction \\(e^{-wx_i}\\) by its derivative, which contains \\(e^{-wx_i}\\) again. Any exponential model gives the same shape of answer: \\(\\sum x y\\, e^{(\\cdot)}\\) on one side and \\(\\sum x\\, e^{2(\\cdot)}\\) on the side without \\(y\\).</p>\n</div>\n\n<h2>Ridge regression: buying variance with bias</h2>\n<p>With many correlated predictors and few patients, least-squares coefficients swing wildly from sample to sample (high variance). <span class=\"term\" data-term=\"Ridge regression\">Ridge regression</span> adds an L2 penalty:</p>\n\\[ \\text{minimise } \\sum_i (y_i - \\hat y_i)^2 + \\lambda \\sum_j \\beta_j^2 , \\qquad \\hat{\\boldsymbol\\beta}_{\\text{ridge}} = (X^\\top X + \\lambda I)^{-1} X^\\top \\mathbf y . \\]\n<p>The penalty pulls every coefficient towards zero. Shrunken estimates are systematically a little off (<strong>bias goes up</strong>), but they vary much less between samples (<strong>variance goes down</strong>); for a well-chosen \\(\\lambda\\) the test error falls. Through the origin with one input, ridge gives \\(\\hat\\alpha = \\sum x_i y_i / (\\sum x_i^2 + \\lambda)\\): in example 2 with \\(\\lambda = 2\\), \\(16/(14+2) = 1\\) instead of \\(8/7\\). Lasso (L1) shrinks too but can set coefficients exactly to zero.</p>\n<div class=\"widget\" data-widget=\"fit-overfit\" data-opts='{\"degree\": 9}'></div>\n\n<div class=\"callout exam\">\n<p>Past questions ask: (1) the optimal slope through the origin from a three-point table, \\(\\sum xy / \\sum x^2\\); (2) which model is \"solvable by linear regression\" (look for parameters that only multiply fixed functions of the inputs); (3) the equation an exponential model's optimal parameter satisfies (differentiate the SSE); and (4) ridge versus ordinary regression: <strong>more bias, less variance</strong>.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Two classic slips. First, using the centred formula \\(S_{xy}/S_{xx}\\) when the model has no intercept: the through-origin answer is \\(\\sum x_i y_i / \\sum x_i^2\\) with raw values. Second, calling \\(y = \\alpha_1 x_1^2 x_2\\) \"nonlinear\": it is nonlinear in \\(x\\) but linear in \\(\\alpha_1\\), so it is ordinary linear regression.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: what the assumptions buy you</summary>\n<p>For prediction you need only that the fitted relationship holds in new patients. For inference (confidence intervals and p-values on the coefficients) the classical assumptions matter: a linear mean, independent errors, constant variance (homoscedasticity) and, for small samples, normally distributed errors. Correlated predictors (multicollinearity) do not bias predictions but inflate the standard errors of the individual coefficients, which is one more reason ridge helps.</p>\n</details>\n",
      "keyPoints": [
        "Least squares minimises the sum of squared residuals; with Gaussian noise it equals maximum likelihood",
        "Simple regression: slope = Sxy / Sxx, intercept = ȳ − slope × x̄; the line passes through (x̄, ȳ)",
        "Through the origin (no intercept): α = Σxᵢyᵢ / Σxᵢ², using raw, uncentred values",
        "A model is solvable by linear regression if it is linear in the parameters, whatever it does to the inputs (x², x₁x₂, log x are fine)",
        "Nonlinear model: set −2Σ(y − f)·∂f/∂w = 0; for f = e^{wx} this gives Σxy·e^{wx} = Σx·e^{2wx}",
        "Ridge (L2) shrinks coefficients: larger bias, smaller variance; lasso (L1) can set them to zero"
      ],
      "videos": [
        {
          "id": "7ArmBVF2dCs",
          "note": "Least squares and R-squared, built up with pictures."
        },
        {
          "id": "EkAQAi3a4js",
          "note": "Several predictors at once: the logic of adjusted estimates."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Fit \\(y = \\alpha x + \\varepsilon\\) (no intercept) to \\(x = (1, 2, 3)\\), \\(y = (1, 2, 2)\\). What is the least-squares \\(\\hat\\alpha\\)? (decimal, 3 places)",
          "answer": 0.786,
          "tolerance": 0.005,
          "explain": "\\(\\sum xy = 1 + 4 + 6 = 11\\), \\(\\sum x^2 = 1 + 4 + 9 = 14\\), so \\(\\hat\\alpha = 11/14 \\approx 0.786\\)."
        },
        {
          "type": "mcq",
          "q": "Which model can be fitted by ordinary linear regression (parameters \\(a, b\\))?",
          "options": [
            "\\(y = a\\,x_1 \\sqrt{x_2} + b\\,e^{x_3}\\)",
            "\\(y = x_1^{a} + b\\)",
            "\\(y = \\cos(a x_1) + b x_2\\)",
            "\\(y = e^{a x_1}\\)"
          ],
          "answer": 0,
          "explain": "In the first model \\(a\\) and \\(b\\) only multiply fixed functions of the inputs (\\(x_1\\sqrt{x_2}\\) and \\(e^{x_3}\\)), so it is linear in the parameters. In the others a parameter sits in an exponent or inside a cosine."
        },
        {
          "type": "mcq",
          "q": "Model \\(\\hat y = e^{-wx}\\) fitted by least squares. Which equation does the optimal \\(w\\) satisfy?",
          "options": [
            "\\(\\sum x_i y_i e^{-wx_i} = \\sum x_i e^{-2wx_i}\\)",
            "\\(\\sum x_i y_i = \\sum x_i e^{-wx_i}\\)",
            "\\(\\sum y_i e^{-wx_i} = \\sum e^{-2wx_i}\\)",
            "\\(\\sum x_i^2 e^{-wx_i} = \\sum x_i y_i e^{-wx_i}\\)"
          ],
          "answer": 0,
          "explain": "\\(\\frac{d}{dw}\\sum (y - e^{-wx})^2 = -2\\sum (y - e^{-wx})(-x e^{-wx}) = 0\\), so \\(\\sum x y e^{-wx} = \\sum x e^{-2wx}\\). The third option drops the factor \\(x\\) that the chain rule brings down."
        },
        {
          "type": "tf",
          "q": "Compared with ordinary least squares, ridge regression has lower bias and lower variance.",
          "answer": false,
          "explain": "Ridge shrinks coefficients towards zero, which adds bias but reduces variance. The variance gain usually outweighs the bias, lowering test error."
        },
        {
          "type": "tf",
          "q": "In simple linear regression with an intercept, the fitted line always passes through \\((\\bar x, \\bar y)\\).",
          "answer": true,
          "explain": "Because \\(\\hat\\beta_0 = \\bar y - \\hat\\beta_1 \\bar x\\), plugging in \\(x = \\bar x\\) gives \\(\\hat y = \\bar y\\)."
        }
      ],
      "examQuestions": [
        "1401-068",
        "1402-088",
        "1401-066",
        "1400-055"
      ]
    },
    {
      "id": "m04-l02",
      "title": "Logistic regression: probabilities, odds and odds ratios",
      "minutes": 30,
      "topics": [
        "ALG-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Turn a weight vector and an input into a probability with the sigmoid, and say why the sigmoid is there. Tiny example: \\(z = \\mathbf w^\\top \\mathbf x = 0\\) gives \\(P(y = 1) = e^0/(1 + e^0) = 0.5\\). Common trap: \\(1/(1 + e^{z})\\) is \\(P(y = 0)\\), not \\(P(y = 1)\\).</p>\n<p><strong>Direct exam:</strong> 1403-080 (the sigmoid turns a linear score into a probability), 1400-072 (a probability from weights and an input; <strong>source-disputed</strong>: the original paper prints the input vector ambiguously, and the transcribed numbers give \\(z = 5\\), which matches no option, so the item is excluded from scoring; practise the method, not the key). <strong>Lab, 3 minutes:</strong> move the weights in the logistic widget below and watch the S-curve shift and steepen.</p>\n</div>\n\n\n<p>Most clinical outcomes are yes/no: died or survived, sepsis or not, malignant or benign. Logistic regression keeps the weighted sum of linear regression but passes it through an S-shaped function so that the output is a probability between 0 and 1. It is the default baseline in clinical prediction research and the reference against which fancier models are judged.</p>\n\n<div class=\"callout clinical\">\n<p>A sepsis score combines lactate, heart rate and age into a single number and reports \"risk of ICU admission 12%\". That 12% is a sigmoid of a weighted sum, and each weight converts into an odds ratio you already know how to read from epidemiology papers.</p>\n</div>\n\n<h2>From weighted sum to probability</h2>\n<p>Compute the <strong>linear score</strong> (also called the logit or log-odds)</p>\n\\[ z = w_0 + w_1 x_1 + \\dots + w_p x_p = \\mathbf w^\\top \\mathbf x \\quad (\\text{with } x_0 = 1 \\text{ carrying the bias } w_0), \\]\n<p>then squash it with the <span class=\"term\" data-term=\"Sigmoid\">sigmoid</span> (logistic) function</p>\n\\[ P(y = 1 \\mid \\mathbf x) = \\sigma(z) = \\frac{1}{1 + e^{-z}} = \\frac{e^{z}}{1 + e^{z}} . \\]\n<p>The two forms are the same number (multiply top and bottom by \\(e^z\\)). Key values: \\(\\sigma(0) = 0.5\\), \\(\\sigma(1) = e/(1+e) \\approx 0.731\\), \\(\\sigma(-1) = 1/(1+e) \\approx 0.269\\), \\(\\sigma(2) \\approx 0.881\\), and \\(\\sigma(-z) = 1 - \\sigma(z)\\).</p>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 520 240\" role=\"img\" aria-label=\"Sigmoid curve from 0 to 1 crossing 0.5 at z equals 0\">\n  <line x1=\"40\" y1=\"200\" x2=\"500\" y2=\"200\" stroke=\"currentColor\"/>\n  <line x1=\"270\" y1=\"20\" x2=\"270\" y2=\"210\" stroke=\"currentColor\" stroke-dasharray=\"4 4\"/>\n  <line x1=\"40\" y1=\"40\" x2=\"500\" y2=\"40\" stroke=\"currentColor\" stroke-dasharray=\"2 5\"/>\n  <line x1=\"40\" y1=\"120\" x2=\"500\" y2=\"120\" stroke=\"currentColor\" stroke-dasharray=\"2 5\"/>\n  <path d=\"M40,199 C200,198 230,190 250,150 C262,128 278,112 290,90 C310,50 340,42 500,41\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"/>\n  <text x=\"505\" y=\"204\" font-size=\"13\" fill=\"currentColor\">z</text>\n  <text x=\"275\" y=\"225\" font-size=\"13\" fill=\"currentColor\">z = 0</text>\n  <text x=\"44\" y=\"34\" font-size=\"13\" fill=\"currentColor\">P = 1</text>\n  <text x=\"44\" y=\"114\" font-size=\"13\" fill=\"currentColor\">P = 0.5 (decision threshold)</text>\n  <text x=\"330\" y=\"190\" font-size=\"13\" fill=\"var(--accent)\">σ(z) = 1 / (1 + e^(−z))</text>\n</svg>\n<figcaption>The sigmoid maps any real score to a probability. A score of zero gives 0.5, so with a 0.5 threshold the decision boundary is the set of patients with \\(\\mathbf w^\\top \\mathbf x = 0\\): a straight line (hyperplane).</figcaption>\n</figure>\n\n<p>So logistic regression is a <strong>linear classifier</strong> (its boundary is a hyperplane) that outputs a probability. The sigmoid's job is exactly that: <strong>turning an unbounded score into a probability</strong>. It does not discretise the inputs, standardise them, or choose the weights; the weights are found by maximising the likelihood (equivalently, minimising the log-loss \\(-[y\\ln p + (1-y)\\ln(1-p)]\\)) with gradient descent or Newton's method.</p>\n\n<h2>Odds, log-odds and odds ratios</h2>\n<div class=\"callout math\">\n<p>Odds \\(= \\dfrac{p}{1-p}\\). Inverting the sigmoid shows that the linear score is the log of the odds:</p>\n\\[ \\ln \\frac{p}{1-p} = w_0 + w_1 x_1 + \\dots + w_p x_p . \\]\n<p>Raise \\(x_j\\) by one unit, holding the others fixed, and the log-odds rise by \\(w_j\\), so the odds are multiplied by \\(e^{w_j}\\). That factor is the <span class=\"term\" data-term=\"Odds ratio\">odds ratio</span> for one unit of \\(x_j\\): \\(\\text{OR}_j = e^{w_j}\\). A weight of 0 means OR = 1 (no effect); a negative weight means OR &lt; 1 (protective).</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>1. One predictor.</strong> A toy model for ICU admission: \\(z = -4 + 0.5 \\times \\text{lactate (mmol/L)}\\).</p>\n<ul>\n<li>Lactate 4: \\(z = -4 + 2 = -2\\), \\(p = 1/(1 + e^{2}) \\approx 0.119\\). Odds \\(= 0.119/0.881 \\approx 0.135 = e^{-2}\\).</li>\n<li>Lactate 8: \\(z = 0\\), \\(p = 0.5\\).</li>\n<li>Odds ratio per 1 mmol/L: \\(e^{0.5} \\approx 1.65\\): each extra mmol/L multiplies the odds of admission by 1.65 (it does not add 1.65 percentage points to the probability).</li>\n</ul>\n<p><strong>2. Weight vector given, exam style.</strong> Weights \\(\\mathbf w = (1, -2, 1)\\), input \\(\\mathbf x = (1, 1, 2)\\). Dot product: \\(1\\cdot1 + (-2)\\cdot1 + 1\\cdot2 = 1\\). So \\(P(y=1 \\mid \\mathbf x) = \\sigma(1) = \\dfrac{e}{1+e} \\approx 0.731\\). If the answer options are written with \\(e\\), leave it as \\(e^{z}/(1+e^{z})\\) and match the exponent.</p>\n<p><strong>3. Log-loss.</strong> If that patient truly had \\(y = 1\\), the log-loss is \\(-\\ln 0.731 \\approx 0.313\\); had \\(y = 0\\), it is \\(-\\ln 0.269 \\approx 1.313\\).</p>\n</div>\n\n<div class=\"widget\" data-widget=\"logistic\"></div>\n\n<div class=\"callout exam\">\n<p>Two patterns recur. (1) \"What is the purpose of the sigmoid?\" Answer: to convert the linear output into a probability. (2) \"Weights \\(\\mathbf w\\), input \\(\\mathbf x\\): what is \\(P(y=1 \\mid \\mathbf x)\\)?\" Compute \\(z = \\mathbf w^\\top\\mathbf x\\) and write \\(e^{z}/(1+e^{z})\\). Check whether the first weight is a bias (paired with a constant input 1) or whether \\(\\mathbf x\\) already lists one value per weight; if the vectors have the same length, just take the dot product.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>An odds ratio is not a risk ratio. With \\(p\\) = 0.4 versus 0.2 the risk ratio is 2 but the odds ratio is \\((0.4/0.6)/(0.2/0.8) \\approx 2.67\\). They are close only when the outcome is rare. Also, logistic regression is not \"regression to a number\": it is a classifier whose output is a probability.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: softmax and the link to neural networks</summary>\n<p>With more than two classes, multinomial (softmax) regression gives each class its own score \\(z_k\\) and sets \\(P(k) = e^{z_k}/\\sum_j e^{z_j}\\). With two classes this reduces to the sigmoid. A single neuron with a sigmoid activation trained on log-loss is exactly logistic regression, which is why the neural-network module starts from here.</p>\n</details>\n",
      "keyPoints": [
        "Logistic regression: z = wᵀx (log-odds), P(y = 1 | x) = σ(z) = 1/(1 + e^{−z}) = e^z/(1 + e^z)",
        "The sigmoid's purpose is to turn the unbounded linear score into a probability between 0 and 1",
        "σ(0) = 0.5, σ(1) = e/(1+e) ≈ 0.73, σ(−1) = 1/(1+e) ≈ 0.27, σ(−z) = 1 − σ(z)",
        "The decision boundary (p = 0.5) is wᵀx = 0, so logistic regression is a linear classifier",
        "Odds ratio for one unit of xⱼ = e^{wⱼ}; weight 0 → OR 1, negative weight → protective",
        "Weights are fitted by maximum likelihood (minimising log-loss), not by least squares"
      ],
      "videos": [
        {
          "id": "yIYKR4sgzI8",
          "note": "The S-shaped curve, maximum likelihood and what the coefficients mean."
        },
        {
          "id": "8nm0G-1uJzA",
          "note": "Odds ratios and log odds ratios, clearly explained."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Weights (bias first) \\(\\mathbf w = (-1, 2, 0.5)\\); a patient has \\(x_1 = 1\\), \\(x_2 = 2\\). What is \\(P(y=1)\\)? (3 decimals)",
          "answer": 0.881,
          "tolerance": 0.005,
          "explain": "\\(z = -1 + 2(1) + 0.5(2) = 2\\); \\(\\sigma(2) = 1/(1 + e^{-2}) \\approx 0.881\\)."
        },
        {
          "type": "mcq",
          "q": "A logistic-regression coefficient for \"current smoker\" is 0.7. What does it mean?",
          "options": [
            "Smokers have a 0.7 higher probability of the outcome",
            "Smokers have about twice the odds of the outcome (e^0.7 ≈ 2.0)",
            "Smokers have 70% risk",
            "Smokers have 0.7 times the odds"
          ],
          "answer": 1,
          "explain": "The coefficient is a log odds ratio: \\(\\text{OR} = e^{0.7} \\approx 2.01\\). It multiplies the odds; it is not a probability difference."
        },
        {
          "type": "mcq",
          "q": "What is the role of the sigmoid function in logistic regression?",
          "options": [
            "It discretises continuous inputs",
            "It standardises the inputs",
            "It maps the linear output to a probability",
            "It optimises the weights"
          ],
          "answer": 2,
          "explain": "The sigmoid squashes \\(z \\in (-\\infty, \\infty)\\) into \\((0, 1)\\). Optimising the weights is the job of maximum likelihood with gradient descent."
        },
        {
          "type": "tf",
          "q": "With a 0.5 threshold, the decision boundary of logistic regression is linear in the inputs.",
          "answer": true,
          "explain": "\\(\\sigma(z) = 0.5\\) exactly when \\(z = \\mathbf w^\\top\\mathbf x = 0\\), a hyperplane. Curved boundaries need engineered features such as \\(x^2\\)."
        },
        {
          "type": "numeric",
          "q": "Probability 0.2 in one group and 0.5 in another. What is the odds ratio (second versus first)?",
          "answer": 4,
          "tolerance": 0.01,
          "explain": "Odds: \\(0.2/0.8 = 0.25\\) and \\(0.5/0.5 = 1\\). OR \\(= 1/0.25 = 4\\), although the risk ratio is only 2.5."
        }
      ],
      "examQuestions": [
        "1400-072",
        "1403-080"
      ]
    },
    {
      "id": "m04-l03",
      "title": "Gaussian Bayes classifiers: LDA and QDA",
      "minutes": 30,
      "topics": [
        "ALG-04"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Say when Gaussian class models give a straight boundary (equal covariance matrices: LDA) and when a curved one (different covariances: QDA), and predict at a point by comparing prior × density. Tiny example: if class A has 5 times the prior of class B and B's density at the point is only 1.3 times A's, A wins (\\(5 \\times 1 &gt; 1 \\times 1.3\\)). Common trap: answering \"undefined\" where there is no training data; a Gaussian is positive everywhere.</p>\n<p><strong>Direct exam:</strong> 1401-055 (linear boundary only with equal covariances), 1401-069 (the ring figure: predict at \"?\"). No lab in this lesson; the worked examples below are the practice.</p>\n</div>\n\n\n<p>Logistic regression models \\(P(y \\mid \\mathbf x)\\) directly; it is <strong>discriminative</strong>. A <span class=\"term\" data-term=\"Generative model\">generative</span> classifier works the other way round: it models how the data of each class are distributed, \\(p(\\mathbf x \\mid y)\\), plus how common each class is, \\(P(y)\\), and then uses Bayes' rule to classify. You already think this way at the bedside: \"how typical is this picture of pneumonia, how typical of heart failure, and how common is each in this ward?\"</p>\n\n<h2>Bayes' rule as a classifier</h2>\n<div class=\"callout math\">\n\\[ P(y = k \\mid \\mathbf x) = \\frac{p(\\mathbf x \\mid y = k)\\,P(y = k)}{\\sum_j p(\\mathbf x \\mid y = j)\\,P(y = j)} \\;\\propto\\; \\underbrace{p(\\mathbf x \\mid y = k)}_{\\text{likelihood}} \\times \\underbrace{P(y = k)}_{\\text{prior}} . \\]\n<p>Predict the class with the largest likelihood × prior. The denominator is the same for every class, so you never need it to decide, only to report a probability.</p>\n</div>\n\n<h2>Gaussian class models</h2>\n<p>If each class is modelled as a multivariate normal \\(\\mathcal N(\\boldsymbol\\mu_k, \\Sigma_k)\\), training is just estimating each class's mean vector, covariance matrix and prior (its share of the training set). The log of likelihood × prior is</p>\n\\[ \\ln p(\\mathbf x \\mid k) + \\ln \\pi_k = -\\tfrac12 (\\mathbf x - \\boldsymbol\\mu_k)^\\top \\Sigma_k^{-1} (\\mathbf x - \\boldsymbol\\mu_k) - \\tfrac12 \\ln|\\Sigma_k| + \\ln \\pi_k + \\text{const}. \\]\n<p>The boundary between two classes is where these two expressions are equal. Expanding the first term gives a quadratic piece \\(-\\tfrac12 \\mathbf x^\\top \\Sigma_k^{-1}\\mathbf x\\).</p>\n<ul>\n<li><strong>Equal covariance matrices</strong> (\\(\\Sigma_0 = \\Sigma_1 = \\Sigma\\)): the quadratic pieces are identical and cancel, leaving a function linear in \\(\\mathbf x\\). The boundary is a straight line (hyperplane). This is <span class=\"term\" data-term=\"LDA\">linear discriminant analysis (LDA)</span>.</li>\n<li><strong>Different covariance matrices</strong>: the quadratic pieces do not cancel, and the boundary is a conic (ellipse, parabola or hyperbola). This is <span class=\"term\" data-term=\"QDA\">quadratic discriminant analysis (QDA)</span>. This holds even if both matrices are diagonal, and even if one is a multiple of the other (\\(\\Sigma_1 = c\\,\\Sigma_0\\) with \\(c \\ne 1\\) gives an ellipse-shaped boundary around the tighter class).</li>\n</ul>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 560 230\" role=\"img\" aria-label=\"Left: two equal-shaped ellipses separated by a straight line. Right: a small ellipse inside a large one separated by a closed curve\">\n  <text x=\"140\" y=\"20\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">Equal covariances: LDA</text>\n  <ellipse cx=\"90\" cy=\"120\" rx=\"55\" ry=\"35\" transform=\"rotate(-25 90 120)\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <ellipse cx=\"195\" cy=\"120\" rx=\"55\" ry=\"35\" transform=\"rotate(-25 195 120)\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2\"/>\n  <line x1=\"120\" y1=\"215\" x2=\"170\" y2=\"35\" stroke=\"currentColor\" stroke-width=\"2.5\"/>\n  <text x=\"70\" y=\"125\" font-size=\"13\" fill=\"var(--accent)\">class 0</text>\n  <text x=\"180\" y=\"125\" font-size=\"13\" fill=\"var(--bad)\">class 1</text>\n  <text x=\"420\" y=\"20\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">Different covariances: QDA</text>\n  <ellipse cx=\"420\" cy=\"125\" rx=\"120\" ry=\"80\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <ellipse cx=\"420\" cy=\"125\" rx=\"35\" ry=\"25\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2\"/>\n  <ellipse cx=\"420\" cy=\"125\" rx=\"62\" ry=\"46\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-dasharray=\"6 4\"/>\n  <text x=\"420\" y=\"130\" text-anchor=\"middle\" font-size=\"13\" fill=\"var(--bad)\">tight class</text>\n  <text x=\"420\" y=\"198\" text-anchor=\"middle\" font-size=\"13\" fill=\"var(--accent)\">wide class</text>\n</svg>\n<figcaption>Left: shared covariance, so the quadratic terms cancel and the boundary is a straight line. Right: same centre, different spreads; the boundary (dashed) is a closed curve around the tighter class.</figcaption>\n</figure>\n\n<div class=\"callout example\">\n<p><strong>1. One biomarker, equal variances (LDA in 1D).</strong> Healthy \\(\\sim \\mathcal N(0, 1)\\), diseased \\(\\sim \\mathcal N(2, 1)\\). With equal priors the boundary is the midpoint \\(x^* = 1\\). With priors 0.8 healthy and 0.2 diseased,</p>\n\\[ x^* = \\frac{\\mu_0 + \\mu_1}{2} + \\frac{\\sigma^2 \\ln(\\pi_0/\\pi_1)}{\\mu_1 - \\mu_0} = 1 + \\frac{\\ln 4}{2} \\approx 1.69 . \\]\n<p>A rarer disease pushes the threshold towards the diseased mean: you need more evidence to call it.</p>\n<p><strong>2. Same mean, different variances (QDA in 1D).</strong> Class T \\(\\sim \\mathcal N(0, 1)\\) (tight), class W \\(\\sim \\mathcal N(0, 2^2)\\) (wide), equal priors. Setting the log densities equal: \\(-x^2/2 = -x^2/8 - \\ln 2\\), so \\(x^2 = 8\\ln 2 / 3 \\approx 1.85\\), \\(|x| \\approx 1.36\\). Prediction: T when \\(|x| &lt; 1.36\\), W outside. Two thresholds, not one: a nonlinear boundary.</p>\n<p>At the shared centre \\(x = 0\\) the heights are \\(1/\\sqrt{2\\pi} \\approx 0.399\\) for T and \\(0.399/2 \\approx 0.199\\) for W: the tighter class has the taller peak. But if W were 5 times more common, \\(5 \\times 0.199 \\approx 0.997 > 0.399\\) and W would win even at the centre. <strong>Prior × height</strong> decides.</p>\n<p><strong>3. LDA in 2D.</strong> Shared \\(\\Sigma = \\text{diag}(1, 4)\\), \\(\\boldsymbol\\mu_0 = (0,0)\\), \\(\\boldsymbol\\mu_1 = (2,2)\\), equal priors. The LDA direction is \\(\\mathbf w = \\Sigma^{-1}(\\boldsymbol\\mu_1 - \\boldsymbol\\mu_0) = (2/1,\\; 2/4) = (2, 0.5)\\), and the boundary passes through the midpoint \\((1,1)\\): \\(2x_1 + 0.5x_2 = 2.5\\). A patient at \\((1, 0)\\) scores 2 &lt; 2.5, so class 0; at \\((1, 2)\\) scores 3 &gt; 2.5, so class 1. The noisy second feature (variance 4) gets a smaller weight.</p>\n</div>\n\n<h2>Reading a figure question: the ring</h2>\n<p>A favourite exam picture shows class A scattered around a ring and a few class B points inside it, with a test point \"?\" in the empty centre. Work it like this:</p>\n<ol>\n<li><strong>Where are the fitted means?</strong> A Gaussian is fitted to each class from its points. A ring of A points has its mean at the centre of the ring, even though no A point lies there. If the B points are spread symmetrically, their mean is also at the centre.</li>\n<li><strong>How spread is each class?</strong> The A ring is wide (large variance); the B cluster is tighter. At the shared centre each Gaussian is at its peak, and the peak height is \\(1/(2\\pi\\sqrt{|\\Sigma_k|})\\) in 2D: the tighter class has the taller peak.</li>\n<li><strong>Multiply by the priors.</strong> Many more A points than B points means a larger prior for A. Compare prior × peak height for the two classes.</li>\n<li><strong>\"No training data there\" is never the answer.</strong> A Gaussian density is positive everywhere, so both class probabilities are defined at every point.</li>\n</ol>\n\n<div class=\"callout exam\">\n<p>Two past questions. (1) \"Both class likelihoods Gaussian: when is the boundary linear?\" Only when the covariance matrices are <strong>equal</strong>; diagonal-but-different or proportional covariances still give quadratic boundaries. (2) The ring figure: find each class's fitted mean and spread, then compare prior × density at \"?\"; dismiss \"undefined\" immediately. When you weigh the options, state your assumption about priors explicitly: with equal priors the tighter class wins at its own mean, while a large enough majority class can overturn that. In 1401-069 count the letters: 20 A and 4 B, a prior ratio of 5 to 1, while B's tighter spread makes its density at the centre only about 1.3 times A's. Prior × density favours <strong>class A</strong> (the second option); with equal priors the answer would have been B.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>LDA the classifier and LDA the topic model (latent Dirichlet allocation, used in text mining) share an acronym and nothing else. In this module LDA always means linear discriminant analysis. And \"Gaussian Bayes\" is not the same as \"Gaussian Naive Bayes\": Naive Bayes forces each covariance matrix to be diagonal (next lesson); full Gaussian Bayes allows correlations.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: Fisher's view of LDA</summary>\n<p>Fisher derived the same direction without assuming Gaussians: find the projection \\(\\mathbf w\\) that maximises the ratio of between-class separation to within-class spread, \\(J(\\mathbf w) = (\\mathbf w^\\top(\\boldsymbol\\mu_1 - \\boldsymbol\\mu_0))^2 / \\mathbf w^\\top S_W \\mathbf w\\). The maximiser is \\(\\mathbf w \\propto S_W^{-1}(\\boldsymbol\\mu_1 - \\boldsymbol\\mu_0)\\). With \\(K\\) classes LDA can also reduce data to at most \\(K - 1\\) dimensions, a supervised cousin of PCA.</p>\n</details>\n",
      "keyPoints": [
        "Generative classifiers model p(x | y) and P(y), then predict the class with the largest likelihood × prior (Bayes' rule)",
        "Gaussian classes with equal covariance matrices → linear boundary (LDA); different covariances → quadratic boundary (QDA)",
        "Diagonal-but-different or proportional covariance matrices still give a quadratic boundary",
        "LDA direction: w = Σ⁻¹(μ₁ − μ₀); in 1D the threshold is the midpoint shifted by σ²·ln(π₀/π₁)/(μ₁ − μ₀)",
        "A Gaussian fitted to a ring of points has its mean in the empty centre; the peak height grows as the spread shrinks",
        "Compare prior × density; a Gaussian density is never zero, so 'undefined where there is no data' is wrong"
      ],
      "videos": [
        {
          "id": "H3EjCKtlVog",
          "note": "Gaussian class models and how likelihood × prior decides the class."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Both class likelihoods are modelled as Gaussians. When is the decision boundary guaranteed to be linear?",
          "options": [
            "When both covariance matrices are diagonal",
            "Always",
            "When the two covariance matrices are equal",
            "When one covariance matrix is a multiple of the other"
          ],
          "answer": 2,
          "explain": "Only equal covariances make the quadratic terms \\(\\mathbf x^\\top\\Sigma_k^{-1}\\mathbf x\\) cancel. Diagonal-but-different or proportional (\\(c \\ne 1\\)) matrices leave a quadratic term."
        },
        {
          "type": "numeric",
          "q": "Healthy \\(\\sim \\mathcal N(10, 4)\\) (variance 4), diseased \\(\\sim \\mathcal N(14, 4)\\), equal priors. At what biomarker value is the decision threshold?",
          "answer": 12,
          "tolerance": 0.01,
          "explain": "Equal variances and equal priors: the midpoint \\((10 + 14)/2 = 12\\)."
        },
        {
          "type": "tf",
          "q": "A Gaussian Bayes classifier cannot assign a probability to a point far from all training data.",
          "answer": false,
          "explain": "A Gaussian density is positive everywhere, so both likelihoods, and therefore the posterior, are defined at every point."
        },
        {
          "type": "mcq",
          "q": "Two classes share the same mean; class T has variance 1 and class W variance 9 (1D), equal priors. What is predicted at the shared mean?",
          "options": [
            "T",
            "W",
            "Both equally likely",
            "Undefined"
          ],
          "answer": 0,
          "explain": "Peak heights are \\(1/(\\sigma\\sqrt{2\\pi})\\): 0.399 for T and 0.133 for W. With equal priors the tighter class wins at the centre."
        },
        {
          "type": "tf",
          "q": "LDA is a generative classifier, whereas logistic regression is discriminative.",
          "answer": true,
          "explain": "LDA models \\(p(\\mathbf x \\mid y)\\) and \\(P(y)\\); logistic regression models \\(P(y \\mid \\mathbf x)\\) directly. Both give linear boundaries."
        }
      ],
      "examQuestions": [
        "1401-055",
        "1401-069"
      ]
    },
    {
      "id": "m04-l04",
      "title": "Naive Bayes by hand, and Bayesian networks",
      "minutes": 35,
      "topics": [
        "ALG-04"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Classify a patient by hand with Naive Bayes from a small table, read one conditional probability from a table, say when Naive Bayes is optimal, and judge statements comparing Naive Bayes with Bayesian belief networks. Tiny example: if 3 of the 5 positive rows have \\(A = 1\\), then \\(P(A = 1 \\mid +) = 3/5\\). Common trap: forgetting to multiply by the prior.</p>\n<p><strong>Direct exam:</strong> 1401-063 (classify two query patients), 1403-081 (\\(P(A \\mid +)\\) from a table), 1401-064 (optimal when features are conditionally independent given the class), 1403-074 (statements on Naive Bayes and belief networks). No lab in this lesson; work the tables below with a pencil.</p>\n</div>\n\n\n<p>Naive Bayes is the generative classifier you can run with a pencil. It is also one of the oldest ideas in computer-aided diagnosis: early systems for acute abdominal pain multiplied together how often each symptom appeared with each diagnosis, which is exactly Naive Bayes. Exams love it because a seven-row table is enough for a full calculation.</p>\n\n<h2>The naive assumption</h2>\n<p>Bayes' rule needs \\(p(\\mathbf x \\mid y)\\) for the whole vector of features, which for many features would need an enormous table. Naive Bayes assumes the features are <strong>conditionally independent given the class</strong>:</p>\n<div class=\"callout math\">\n\\[ P(y = k \\mid x_1, \\dots, x_p) \\;\\propto\\; P(y = k)\\prod_{j=1}^{p} P(x_j \\mid y = k). \\]\n<p>Each factor is estimated by counting: \\(P(x_j = v \\mid y = k) = \\dfrac{\\#\\{\\text{class-}k \\text{ rows with } x_j = v\\}}{\\#\\{\\text{class-}k \\text{ rows}\\}}\\), and \\(P(y = k)\\) is the class's share of the rows. For a continuous feature, Gaussian Naive Bayes uses a 1D normal per class instead of a count.</p>\n</div>\n<p>\"Given the class\" matters. Fever and cough are strongly correlated in the general population (both are caused by infection), but within the flu patients, and within the non-flu patients, they may be roughly independent. Naive Bayes needs only the second, weaker condition. If features really are conditionally independent given the class (and the probabilities are estimated correctly), Naive Bayes <em>is</em> the Bayes-optimal classifier. Plain (unconditional) independence, zero correlation or zero mutual information between features is neither required nor sufficient.</p>\n\n<h2>Worked example: flu from three symptoms</h2>\n<table class=\"data\">\n<thead><tr><th>Patient</th><th class=\"num\">Fever</th><th class=\"num\">Cough</th><th class=\"num\">Travel</th><th class=\"num\">Flu</th></tr></thead>\n<tbody>\n<tr><td>1</td><td class=\"num\">1</td><td class=\"num\">1</td><td class=\"num\">0</td><td class=\"num\">1</td></tr>\n<tr><td>2</td><td class=\"num\">1</td><td class=\"num\">0</td><td class=\"num\">1</td><td class=\"num\">1</td></tr>\n<tr><td>3</td><td class=\"num\">1</td><td class=\"num\">1</td><td class=\"num\">1</td><td class=\"num\">1</td></tr>\n<tr><td>4</td><td class=\"num\">0</td><td class=\"num\">1</td><td class=\"num\">0</td><td class=\"num\">1</td></tr>\n<tr><td>5</td><td class=\"num\">0</td><td class=\"num\">0</td><td class=\"num\">0</td><td class=\"num\">0</td></tr>\n<tr><td>6</td><td class=\"num\">1</td><td class=\"num\">0</td><td class=\"num\">0</td><td class=\"num\">0</td></tr>\n<tr><td>7</td><td class=\"num\">0</td><td class=\"num\">1</td><td class=\"num\">0</td><td class=\"num\">0</td></tr>\n<tr><td>8</td><td class=\"num\">0</td><td class=\"num\">0</td><td class=\"num\">1</td><td class=\"num\">0</td></tr>\n<tr><td>9</td><td class=\"num\">0</td><td class=\"num\">0</td><td class=\"num\">0</td><td class=\"num\">0</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p><strong>Step 1: priors.</strong> 4 flu, 5 no flu: \\(P(\\text{flu}) = 4/9\\), \\(P(\\text{no}) = 5/9\\).</p>\n<p><strong>Step 2: per-class frequencies of a 1.</strong> Count down each column within each class.</p>\n<table class=\"data\">\n<thead><tr><th></th><th class=\"num\">P(Fever=1)</th><th class=\"num\">P(Cough=1)</th><th class=\"num\">P(Travel=1)</th></tr></thead>\n<tbody>\n<tr><th>Flu (n=4)</th><td class=\"num\">3/4</td><td class=\"num\">3/4</td><td class=\"num\">2/4</td></tr>\n<tr><th>No flu (n=5)</th><td class=\"num\">1/5</td><td class=\"num\">1/5</td><td class=\"num\">1/5</td></tr>\n</tbody>\n</table>\n<p>For a value of 0 use one minus these (e.g. \\(P(\\text{Cough}=0 \\mid \\text{flu}) = 1/4\\)).</p>\n<p><strong>Step 3: a new patient with fever, no cough, no travel, \\(\\mathbf x = (1, 0, 0)\\).</strong></p>\n<ul>\n<li>Flu: \\(\\tfrac49 \\times \\tfrac34 \\times \\tfrac14 \\times \\tfrac24 = \\tfrac{1}{24} \\approx 0.0417\\)</li>\n<li>No flu: \\(\\tfrac59 \\times \\tfrac15 \\times \\tfrac45 \\times \\tfrac45 = \\tfrac{16}{225} \\approx 0.0711\\)</li>\n</ul>\n<p>No flu wins. Normalising, \\(P(\\text{flu} \\mid \\mathbf x) = 0.0417/(0.0417 + 0.0711) \\approx 0.37\\).</p>\n<p><strong>Step 4: fever and cough, no travel, \\(\\mathbf x = (1, 1, 0)\\).</strong></p>\n<ul>\n<li>Flu: \\(\\tfrac49 \\times \\tfrac34 \\times \\tfrac34 \\times \\tfrac24 = \\tfrac18 = 0.125\\)</li>\n<li>No flu: \\(\\tfrac59 \\times \\tfrac15 \\times \\tfrac15 \\times \\tfrac45 = \\tfrac{4}{225} \\approx 0.0178\\)</li>\n</ul>\n<p>Flu wins, with \\(P(\\text{flu} \\mid \\mathbf x) \\approx 0.125/0.1428 \\approx 0.875\\).</p>\n<p><strong>A single conditional probability</strong> is just a count inside one class: \"P(Travel = 1 | flu)\" means \"among the 4 flu rows, how many travelled?\" = 2/4 = 0.5. Do not divide by all 9 rows.</p>\n</div>\n\n<div class=\"callout key\">\n<p>Fast exam routine: (1) split the rows by class and count them (priors); (2) for each feature value in the query, count matches inside each class; (3) multiply prior × the fractions; (4) compare. Keep fractions until the end, and use common denominators: here \\(1/24\\) versus \\(16/225\\) is easier as \\(0.042\\) versus \\(0.071\\). If the question states a tie-breaking rule, apply it only when the two products are exactly equal.</p>\n</div>\n\n<h2>The zero-count problem and Laplace smoothing</h2>\n<p>If no flu patient in the training set had a rash, the count gives \\(P(\\text{rash} \\mid \\text{flu}) = 0\\), and every future patient with a rash gets a flu probability of exactly zero, whatever the other symptoms say. <span class=\"term\" data-term=\"Laplace smoothing\">Laplace (add-one) smoothing</span> adds 1 to every count: \\(P(x_j = v \\mid k) = (\\text{count} + 1)/(n_k + V)\\), where \\(V\\) is the number of possible values (2 for a binary feature). In step 4 above, smoothing changes the flu probability from about 0.875 to about 0.75 but not the decision. Use raw counts in an exam unless smoothing is asked for.</p>\n\n<h2>Strengths and weaknesses</h2>\n<ul>\n<li><strong>Strengths</strong>: trains in one pass of counting, needs little data, handles many features (text, symptom lists), copes with missing features (just drop that factor), and often classifies well even when the independence assumption is false.</li>\n<li><strong>Weaknesses</strong>: correlated features are double-counted, so the <em>probabilities</em> are badly calibrated (usually too extreme) even when the class ranking is right; it cannot represent interactions.</li>\n</ul>\n\n<h2>Bayesian networks</h2>\n<p>A <span class=\"term\" data-term=\"Bayesian network\">Bayesian (belief) network</span> generalises the idea: a directed acyclic graph whose nodes are variables and whose arrows say which variables each one depends on directly. Each node stores a conditional probability table given its parents, and the joint distribution is the product of those tables. Naive Bayes is the special case where the class is the only parent of every feature and features have no arrows between them.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 560 190\" role=\"img\" aria-label=\"Left: Naive Bayes graph with Flu pointing to Fever, Cough and Travel. Right: a Bayesian network with Smoking pointing to Cancer and Bronchitis, both pointing to Dyspnoea\">\n  <defs><marker id=\"m04arr\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <text x=\"140\" y=\"18\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">Naive Bayes</text>\n  <ellipse cx=\"140\" cy=\"55\" rx=\"40\" ry=\"20\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"140\" y=\"60\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">Flu</text>\n  <ellipse cx=\"55\" cy=\"150\" rx=\"42\" ry=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"55\" y=\"155\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">Fever</text>\n  <ellipse cx=\"140\" cy=\"150\" rx=\"42\" ry=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"140\" y=\"155\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">Cough</text>\n  <ellipse cx=\"225\" cy=\"150\" rx=\"42\" ry=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"225\" y=\"155\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">Travel</text>\n  <line x1=\"122\" y1=\"73\" x2=\"68\" y2=\"130\" stroke=\"currentColor\" marker-end=\"url(#m04arr)\"/>\n  <line x1=\"140\" y1=\"75\" x2=\"140\" y2=\"128\" stroke=\"currentColor\" marker-end=\"url(#m04arr)\"/>\n  <line x1=\"158\" y1=\"73\" x2=\"212\" y2=\"130\" stroke=\"currentColor\" marker-end=\"url(#m04arr)\"/>\n  <text x=\"420\" y=\"18\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">General Bayesian network</text>\n  <ellipse cx=\"420\" cy=\"50\" rx=\"50\" ry=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"420\" y=\"55\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">Smoking</text>\n  <ellipse cx=\"345\" cy=\"110\" rx=\"48\" ry=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"345\" y=\"115\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">Cancer</text>\n  <ellipse cx=\"495\" cy=\"110\" rx=\"55\" ry=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"495\" y=\"115\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">Bronchitis</text>\n  <ellipse cx=\"420\" cy=\"168\" rx=\"55\" ry=\"20\" fill=\"none\" stroke=\"currentColor\"/><text x=\"420\" y=\"173\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">Dyspnoea</text>\n  <line x1=\"400\" y1=\"68\" x2=\"365\" y2=\"92\" stroke=\"currentColor\" marker-end=\"url(#m04arr)\"/>\n  <line x1=\"440\" y1=\"68\" x2=\"475\" y2=\"92\" stroke=\"currentColor\" marker-end=\"url(#m04arr)\"/>\n  <line x1=\"365\" y1=\"128\" x2=\"400\" y2=\"150\" stroke=\"currentColor\" marker-end=\"url(#m04arr)\"/>\n  <line x1=\"475\" y1=\"128\" x2=\"440\" y2=\"150\" stroke=\"currentColor\" marker-end=\"url(#m04arr)\"/>\n</svg>\n<figcaption>Naive Bayes is the simplest Bayesian network: one class node pointing to every feature. A general network can encode chains of dependence and shared causes.</figcaption>\n</figure>\n<p>What to remember for statement-style questions:</p>\n<ul>\n<li>Naive Bayes is widely used in health data because it is computationally cheap and often surprisingly accurate. Its structure is fixed in advance, so it learns nothing about causal structure.</li>\n<li>Bayesian networks are far more flexible, but not unlimited: with discrete variables each node's table can represent any conditional distribution, while continuous variables usually need assumptions (for example Gaussian nodes) or discretisation, and the graph must be acyclic.</li>\n<li>When arrows are given a causal meaning, Bayesian networks are the standard tool for causal reasoning, and structure-learning algorithms can suggest causal graphs from data, but only under strong assumptions (no hidden confounders, faithfulness). No method is \"equally effective for causal discovery in all data conditions\".</li>\n</ul>\n\n<div class=\"callout exam\">\n<p>Past questions: (1) classify two query patients with Naive Bayes from a seven-row binary table (with a stated tie rule); (2) read one conditional probability such as \\(P(A = 1 \\mid +)\\) from a ten-row table: restrict to the + rows and count; (3) \"when is Naive Bayes optimal?\" Conditional independence of the features <strong>given the label</strong>; (4) true/false statements comparing Naive Bayes and Bayesian belief networks for medical data and causal discovery. Absolute words (\"all conditions\", \"equally\") usually mark a false statement, but check which options survive: in 1403-074, C and D are false, so the choice is between \"A and B\" and \"only B\"; statement A (Naive Bayes is efficient and accurate enough to be recommended in health care) is true, so the intended answer is <strong>A and B</strong>, even though B's \"no limitation\" is an overstatement.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Do not forget the prior. Students often compare only the product of likelihoods; with unequal class sizes the prior can flip the decision. And when a question asks for \\(P(A \\mid +)\\), the denominator is the number of + rows, not the total number of rows.</p>\n</div>\n",
      "keyPoints": [
        "Naive Bayes: P(y | x) ∝ P(y) ∏ P(xⱼ | y), every factor estimated by counting within the class",
        "The assumption is conditional independence of features given the class; if it holds, Naive Bayes is Bayes-optimal",
        "P(A = 1 | +) = (number of + rows with A = 1) / (number of + rows)",
        "Always multiply by the prior; unequal class sizes can flip the decision",
        "A zero count wipes out a class; Laplace smoothing: (count + 1)/(n_k + number of values)",
        "Naive Bayes is fast and ranks well but gives over-confident probabilities when features are correlated",
        "A Bayesian network is a DAG of conditional probability tables; Naive Bayes is the special case with the class as the only parent"
      ],
      "videos": [
        {
          "id": "O2L2Uv9pdDA",
          "note": "Multinomial Naive Bayes, priors and the zero-count problem."
        },
        {
          "id": "H3EjCKtlVog",
          "note": "Gaussian Naive Bayes for continuous features."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Using the flu table in this lesson, what is \\(P(\\text{Fever} = 1 \\mid \\text{no flu})\\)?",
          "answer": 0.2,
          "tolerance": 0.001,
          "explain": "Among the 5 no-flu rows (5 to 9), only row 6 has fever: \\(1/5 = 0.2\\)."
        },
        {
          "type": "mcq",
          "q": "Using the flu table, how does Naive Bayes classify a patient with no fever, cough, and travel, \\(\\mathbf x = (0, 1, 1)\\)?",
          "options": [
            "Flu",
            "No flu",
            "Exact tie",
            "Cannot be computed"
          ],
          "answer": 0,
          "explain": "Flu: \\(\\tfrac49 \\times \\tfrac14 \\times \\tfrac34 \\times \\tfrac24 = \\tfrac{1}{24} \\approx 0.042\\). No flu: \\(\\tfrac59 \\times \\tfrac45 \\times \\tfrac15 \\times \\tfrac15 = \\tfrac{4}{225} \\approx 0.018\\). Flu wins."
        },
        {
          "type": "mcq",
          "q": "Naive Bayes is the optimal classifier when the features are:",
          "options": [
            "Independent of each other",
            "Uncorrelated",
            "Conditionally independent given the class label",
            "Of zero mutual information"
          ],
          "answer": 2,
          "explain": "The factorisation \\(\\prod_j P(x_j \\mid y)\\) is exact under conditional independence given \\(y\\). Features can be strongly dependent overall (through the class) and Naive Bayes is still exact."
        },
        {
          "type": "tf",
          "q": "Without smoothing, a feature value never seen in a class during training forces that class's posterior to zero for any patient showing it.",
          "answer": true,
          "explain": "One factor is \\(0/n_k = 0\\), so the whole product is zero. Laplace smoothing avoids this."
        },
        {
          "type": "tf",
          "q": "Naive Bayes can be drawn as a Bayesian network in which the class node is the only parent of every feature.",
          "answer": true,
          "explain": "That is exactly its graph: no arrows between features, which is the conditional independence assumption."
        }
      ],
      "examQuestions": [
        "1401-063",
        "1401-064",
        "1403-081",
        "1403-074"
      ]
    },
    {
      "id": "m04-l05",
      "title": "k-nearest neighbours",
      "minutes": 25,
      "topics": [
        "ALG-03"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Judge statements about kNN: lazy and non-parametric, 1-NN has zero training error, small \\(k\\) means low bias and high variance, \\(k\\) must be tuned, features must be scaled. Tiny example: a patient's 3 nearest neighbours are diseased, healthy, diseased, so 3-NN predicts diseased (2 votes to 1). Common trap: \"kNN has linear boundaries\" or \"kNN cannot estimate densities\"; both are false.</p>\n<p><strong>Direct exam:</strong> 1401-065 (the false statement about kNN), 1402-085 and 1403-078 (1-NN versus 3-NN: higher variance, lower bias), 1404-076 (pairs of kNN statements; <strong>source-disputed</strong>: only statement B is true and no option pairs B with another true statement, so the item is excluded from scoring). <strong>Lab, 4 minutes:</strong> change \\(k\\) and the scaling switch in the kNN widget below.</p>\n</div>\n\n\n<p>k-nearest neighbours (kNN) is case-based reasoning made formal: to classify a new patient, find the \\(k\\) most similar patients you have already seen and let them vote. There is no model to fit and no weights to learn, which makes it both the simplest algorithm in this module and a good lens on the bias-variance trade-off.</p>\n\n<div class=\"callout clinical\">\n<p>\"This rash looks like the last three cases of pityriasis rosea I saw\" is 3-NN with your memory as the training set. It works only if your idea of \"looks like\" (the distance) weighs the right features in the right units.</p>\n</div>\n\n<h2>The algorithm</h2>\n<ol>\n<li><strong>Training</strong>: store the labelled examples. That is all; kNN is a <em>lazy</em> learner with no real training phase.</li>\n<li><strong>Prediction</strong> for a query \\(\\mathbf q\\): compute the distance from \\(\\mathbf q\\) to every stored example (usually Euclidean, \\(d = \\sqrt{\\sum_j (q_j - x_j)^2}\\)), take the \\(k\\) nearest, and predict the majority class (classification) or the average outcome (regression). Use an odd \\(k\\) with two classes to avoid ties.</li>\n</ol>\n<p>kNN is <span class=\"term\" data-term=\"Non-parametric model\">non-parametric</span>: the number of things it stores grows with the data, rather than being a fixed set of parameters. The cost moves to prediction time: each query needs distances to all \\(n\\) stored points in \\(d\\) dimensions, \\(O(nd)\\) work.</p>\n\n<div class=\"callout example\">\n<p>Query patient \\(\\mathbf q = (3, 2)\\) on two standardised biomarkers. Six stored patients:</p>\n<table class=\"data\">\n<thead><tr><th>Patient</th><th>Class</th><th class=\"num\">Squared distance</th><th class=\"num\">Distance</th><th class=\"num\">Rank</th></tr></thead>\n<tbody>\n<tr><td>(2, 2)</td><td>A</td><td class=\"num\">1 + 0 = 1</td><td class=\"num\">1.00</td><td class=\"num\">1</td></tr>\n<tr><td>(4, 3)</td><td>B</td><td class=\"num\">1 + 1 = 2</td><td class=\"num\">1.41</td><td class=\"num\">2 (tie)</td></tr>\n<tr><td>(4, 1)</td><td>B</td><td class=\"num\">1 + 1 = 2</td><td class=\"num\">1.41</td><td class=\"num\">2 (tie)</td></tr>\n<tr><td>(5, 2)</td><td>B</td><td class=\"num\">4 + 0 = 4</td><td class=\"num\">2.00</td><td class=\"num\">4</td></tr>\n<tr><td>(1, 3)</td><td>A</td><td class=\"num\">4 + 1 = 5</td><td class=\"num\">2.24</td><td class=\"num\">5</td></tr>\n<tr><td>(0, 1)</td><td>A</td><td class=\"num\">9 + 1 = 10</td><td class=\"num\">3.16</td><td class=\"num\">6</td></tr>\n</tbody>\n</table>\n<p>\\(k = 1\\): nearest is A, predict <strong>A</strong>. \\(k = 3\\): A, B, B, predict <strong>B</strong>. \\(k = 5\\): A, B, B, B, A, predict <strong>B</strong> (3 to 2). The answer depends on \\(k\\), which is why \\(k\\) must be tuned (by cross-validation). You can rank by squared distance and skip the square roots.</p>\n</div>\n\n<h2>How k moves bias and variance</h2>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 560 200\" role=\"img\" aria-label=\"Left: a jagged boundary for k equals 1 around single points. Right: a smooth boundary for large k\">\n  <text x=\"140\" y=\"18\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">k = 1: jagged, fits every point</text>\n  <rect x=\"20\" y=\"28\" width=\"240\" height=\"160\" fill=\"none\" stroke=\"currentColor\"/>\n  <path d=\"M110,28 L120,70 L95,95 L130,120 L115,150 L140,188\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <path d=\"M165,60 C150,60 150,90 165,90 C180,90 180,60 165,60 Z\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <circle cx=\"60\" cy=\"60\" r=\"5\" fill=\"var(--bad)\"/><circle cx=\"80\" cy=\"140\" r=\"5\" fill=\"var(--bad)\"/><circle cx=\"165\" cy=\"75\" r=\"5\" fill=\"var(--bad)\"/>\n  <circle cx=\"200\" cy=\"120\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"220\" cy=\"60\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"185\" cy=\"160\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"420\" y=\"18\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">Large k: smooth, ignores the outlier</text>\n  <rect x=\"300\" y=\"28\" width=\"240\" height=\"160\" fill=\"none\" stroke=\"currentColor\"/>\n  <path d=\"M400,28 C410,80 405,130 420,188\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <circle cx=\"340\" cy=\"60\" r=\"5\" fill=\"var(--bad)\"/><circle cx=\"360\" cy=\"140\" r=\"5\" fill=\"var(--bad)\"/><circle cx=\"445\" cy=\"75\" r=\"5\" fill=\"var(--bad)\"/>\n  <circle cx=\"480\" cy=\"120\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"500\" cy=\"60\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"465\" cy=\"160\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>\n</svg>\n<figcaption>With k = 1 every training point, including the stray red one on the right, carves out its own region: low bias, high variance. A larger k averages over more neighbours: smoother boundary, higher bias, lower variance.</figcaption>\n</figure>\n<ul>\n<li><strong>Small k (1-NN)</strong>: <strong>low bias, high variance</strong>. The boundary follows every point, so it changes a lot if the training set changes. 1-NN has zero training error, because each training point is its own nearest neighbour (the only exception is identical feature vectors with different labels).</li>\n<li><strong>Large k</strong>: <strong>higher bias, lower variance</strong>. At the extreme \\(k = n\\), every query gets the overall majority class.</li>\n</ul>\n<p>The 1-NN boundary is made of pieces of the perpendicular bisectors between neighbouring points of different classes (a Voronoi tessellation). It is <em>piecewise linear</em>, generally jagged, and <strong>not a single straight line</strong> even when the classes are linearly separable.</p>\n\n<div class=\"widget\" data-widget=\"knn\"></div>\n\n<h2>Distances need scaling, and dimensions hurt</h2>\n<div class=\"callout example\">\n<p>Query: creatinine 1.0 mg/dL, age 60. Patient P: creatinine 3.0, age 62 (renal failure). Patient N: creatinine 1.1, age 70 (healthy). Raw Euclidean distance: to P \\(\\sqrt{2^2 + 2^2} \\approx 2.8\\); to N \\(\\sqrt{0.1^2 + 10^2} \\approx 10.0\\). The query looks \"like\" the renal-failure patient because age, measured in big units, dominates. Standardise (divide by typical SDs, say 0.5 mg/dL and 10 years): to P \\(\\sqrt{4^2 + 0.2^2} \\approx 4.0\\); to N \\(\\sqrt{0.2^2 + 1^2} \\approx 1.02\\). Now N is the nearest, which matches clinical sense.</p>\n</div>\n<p>With many features, the <span class=\"term\" data-term=\"Curse of dimensionality\">curse of dimensionality</span> sets in: distances between random points become almost equal, so \"nearest\" means little, irrelevant features add noise to every distance, and the computation grows with the number of features. kNN is therefore sensitive to the number and the scaling of the features.</p>\n\n<h2>Beyond classification</h2>\n<p>kNN also does regression (average the neighbours' values) and <strong>density estimation</strong>: \\(\\hat p(\\mathbf x) \\approx k / (n V)\\), where \\(V\\) is the volume of the smallest region around \\(\\mathbf x\\) containing \\(k\\) points. Example: 200 patients, the 10 nearest to \\(x\\) all lie within an interval of length 1: \\(\\hat p(x) \\approx 10/(200 \\times 1) = 0.05\\).</p>\n\n<div class=\"callout exam\">\n<p>kNN questions are statement checks. True: non-parametric; no training phase (lazy); 1-NN has zero training error; the choice of k strongly affects error and must be tuned; 1-NN has higher variance and lower bias than 3-NN. False: \"computation is insensitive to the number of features\"; \"the boundary is linear\" (even for linearly separable data, 1-NN's boundary is piecewise linear); \"only for classification, never density estimation\". In 1404-076 that leaves only statement B true, and no option pairs B with another true statement, so the item is source-disputed and not scored; know why each statement is true or false.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Bias and variance move in opposite directions with k. A small k is the <em>flexible</em> end (like a deep tree or a high-degree polynomial): low bias, high variance. If you find yourself saying \"k = 1 has high bias\", reverse it.</p>\n</div>\n",
      "keyPoints": [
        "kNN stores the training set and predicts by majority vote (or mean) of the k nearest examples",
        "It is non-parametric and lazy: no training phase, but prediction costs O(n·d) distance computations",
        "Small k: low bias, high variance; large k: high bias, low variance; tune k by cross-validation",
        "1-NN has zero training error (barring duplicate points with different labels)",
        "The 1-NN boundary is piecewise linear (Voronoi), not a straight line, even for linearly separable data",
        "Scale features before kNN; performance degrades as the number of features grows (curse of dimensionality)",
        "kNN also does regression and density estimation, p(x) ≈ k/(nV)"
      ],
      "videos": [
        {
          "id": "HVXime0nQeI",
          "note": "kNN in five minutes, including how k changes the vote."
        },
        {
          "id": "09mb78oiPkA",
          "note": "MIT lecture: nearest neighbours, distances and decision boundaries."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Compared with 3-NN, 1-NN has:",
          "options": [
            "Higher bias and lower variance",
            "Lower bias and higher variance",
            "Lower bias and lower variance",
            "Higher bias and higher variance"
          ],
          "answer": 1,
          "explain": "1-NN follows each training point: it is the most flexible kNN, so bias is lowest and variance highest."
        },
        {
          "type": "multi",
          "q": "Which statements about kNN are true? (choose all that apply)",
          "options": [
            "Its computation is insensitive to the number of features",
            "The value of k strongly affects accuracy and must be tuned",
            "Its decision boundaries are linear",
            "It can be used to estimate probability densities"
          ],
          "answer": [
            1,
            3
          ],
          "explain": "Distances cost \\(O(d)\\) each and suffer from the curse of dimensionality, so the first is false. Boundaries are piecewise linear or curved, not linear. kNN density estimation, \\(k/(nV)\\), is a standard method."
        },
        {
          "type": "tf",
          "q": "If the training data are linearly separable, the 1-NN decision boundary is a straight line.",
          "answer": false,
          "explain": "It is made of pieces of perpendicular bisectors between neighbouring points of opposite classes: piecewise linear, usually jagged."
        },
        {
          "type": "numeric",
          "q": "In the six-patient example of this lesson, how many of the 5 nearest neighbours of \\((3, 2)\\) are class B?",
          "answer": 3,
          "tolerance": 0,
          "explain": "The five nearest are (2,2) A, (4,3) B, (4,1) B, (5,2) B, (1,3) A: three B."
        },
        {
          "type": "tf",
          "q": "kNN requires the features to be on comparable scales to work well.",
          "answer": true,
          "explain": "Euclidean distance is dominated by features with large numeric ranges; standardise first."
        }
      ],
      "examQuestions": [
        "1401-065",
        "1402-085",
        "1403-078",
        "1404-076"
      ]
    },
    {
      "id": "m04-l06",
      "title": "Support vector machines: margins and support vectors",
      "minutes": 40,
      "topics": [
        "ALG-05"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> SVM is the most-asked algorithm in this module. Compute \\(\\mathbf w\\) and \\(b\\) from the multipliers, count support vectors on a plot, and judge statements about margins, slack, C and overfitting. Tiny example: \\(\\alpha = (0.25, 0.25)\\) for \\(\\mathbf x_1 = (1, 3)\\), \\(y_1 = +1\\) and \\(\\mathbf x_2 = (3, 1)\\), \\(y_2 = -1\\) gives \\(\\mathbf w = 0.25(1, 3) - 0.25(3, 1) = (-0.5, 0.5)\\). Common trap: thinking every training point shapes the boundary; only support vectors (\\(\\alpha &gt; 0\\)) do.</p>\n<p><strong>Direct exam:</strong> 1400-069 (\\(\\mathbf w\\) and \\(b\\) from multipliers), 1401-070 (count support vectors on a plot), 1400-058 (maximum support vectors after adding a point), 1400-056 (what reduces overfitting), 1400-063 (20 support vectors out of 25 samples), 1401-062 (soft-margin facts), 1403-073 and 1404-075 (which SVM statement is true). Kernels follow in <a href=\"#/l/m04-l07\">m04-l07</a>. No lab in this lesson.</p>\n</div>\n\n\n<p>Many lines can separate two groups of patients. The support vector machine (SVM) picks the one with the widest empty corridor between the groups, on the principle that a boundary with room to spare will generalise better to new patients. Only the patients at the edge of the corridor matter; they are the <span class=\"term\" data-term=\"Support vector\">support vectors</span>.</p>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 520 300\" role=\"img\" aria-label=\"Two classes separated by a solid line with two dashed margin lines; three circled points lie on the dashed lines\">\n  <line x1=\"60\" y1=\"280\" x2=\"400\" y2=\"20\" stroke=\"currentColor\" stroke-width=\"2.5\"/>\n  <line x1=\"10\" y1=\"230\" x2=\"320\" y2=\"-7\" stroke=\"currentColor\" stroke-dasharray=\"6 5\"/>\n  <line x1=\"140\" y1=\"300\" x2=\"480\" y2=\"40\" stroke=\"currentColor\" stroke-dasharray=\"6 5\"/>\n  <circle cx=\"100\" cy=\"100\" r=\"7\" fill=\"var(--bad)\"/>\n  <circle cx=\"60\" cy=\"160\" r=\"7\" fill=\"var(--bad)\"/>\n  <circle cx=\"160\" cy=\"60\" r=\"7\" fill=\"var(--bad)\"/>\n  <circle cx=\"150\" cy=\"122\" r=\"7\" fill=\"var(--bad)\"/>\n  <circle cx=\"150\" cy=\"122\" r=\"13\" fill=\"none\" stroke=\"var(--exam)\" stroke-width=\"2.5\"/>\n  <circle cx=\"330\" cy=\"210\" r=\"7\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <circle cx=\"400\" cy=\"160\" r=\"7\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <circle cx=\"380\" cy=\"250\" r=\"7\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <circle cx=\"290\" cy=\"185\" r=\"7\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <circle cx=\"290\" cy=\"185\" r=\"13\" fill=\"none\" stroke=\"var(--exam)\" stroke-width=\"2.5\"/>\n  <circle cx=\"358\" cy=\"133\" r=\"7\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <circle cx=\"358\" cy=\"133\" r=\"13\" fill=\"none\" stroke=\"var(--exam)\" stroke-width=\"2.5\"/>\n  <text x=\"405\" y=\"20\" font-size=\"13\" fill=\"currentColor\">w·x + b = 0</text>\n  <text x=\"230\" y=\"14\" font-size=\"13\" fill=\"currentColor\">w·x + b = +1</text>\n  <text x=\"440\" y=\"100\" font-size=\"13\" fill=\"currentColor\">w·x + b = −1</text>\n  <text x=\"20\" y=\"290\" font-size=\"13\" fill=\"var(--exam)\">circled = support vectors</text>\n  <line x1=\"200\" y1=\"85\" x2=\"282\" y2=\"191\" stroke=\"var(--warn)\" stroke-width=\"2\"/>\n  <text x=\"185\" y=\"240\" font-size=\"13\" fill=\"var(--warn)\">margin 2/‖w‖</text>\n</svg>\n<figcaption>The maximum-margin boundary (solid) sits midway between the two dashed margin lines. Only the circled points touching the margin determine it; moving or deleting any other point changes nothing.</figcaption>\n</figure>\n\n<h2>The hard-margin SVM</h2>\n<div class=\"callout math\">\n<p>Labels \\(y_i \\in \\{-1, +1\\}\\). Scale \\(\\mathbf w, b\\) so that the closest points satisfy \\(y_i(\\mathbf w \\cdot \\mathbf x_i + b) = 1\\). The corridor then has width \\(2/\\lVert \\mathbf w \\rVert\\), so maximising the margin is</p>\n\\[ \\min_{\\mathbf w, b} \\tfrac12 \\lVert \\mathbf w \\rVert^2 \\quad \\text{subject to} \\quad y_i(\\mathbf w \\cdot \\mathbf x_i + b) \\ge 1 \\text{ for all } i . \\]\n<p><strong>Dual form and support vectors.</strong> With Lagrange multipliers \\(\\alpha_i \\ge 0\\) the solution is</p>\n\\[ \\mathbf w = \\sum_i \\alpha_i y_i \\mathbf x_i, \\qquad \\sum_i \\alpha_i y_i = 0 . \\]\n<p>By the KKT conditions \\(\\alpha_i > 0\\) only for points exactly on the margin; every other point has \\(\\alpha_i = 0\\) and drops out of \\(\\mathbf w\\). Then \\(b\\) comes from any support vector: \\(y_s(\\mathbf w \\cdot \\mathbf x_s + b) = 1\\), i.e. \\(b = y_s - \\mathbf w \\cdot \\mathbf x_s\\). New patients are classified by the sign of \\(\\mathbf w \\cdot \\mathbf x + b = \\sum_i \\alpha_i y_i (\\mathbf x_i \\cdot \\mathbf x) + b\\), which needs only dot products (the door to kernels, <a href=\"#/l/m04-l07\">m04-l07</a>).</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>1. From multipliers to \\(\\mathbf w\\) and \\(b\\).</strong> An SVM returns \\(\\alpha = (0.25, 0.25, 0, 0)\\) for the training points \\(\\mathbf x_1 = (2, 3)\\) with \\(y_1 = +1\\), \\(\\mathbf x_2 = (0, 1)\\) with \\(y_2 = -1\\), and two others.</p>\n<ul>\n<li>Check \\(\\sum \\alpha_i y_i = 0.25 - 0.25 = 0\\). Good.</li>\n<li>\\(\\mathbf w = 0.25(+1)(2, 3) + 0.25(-1)(0, 1) = (0.5, 0.75) - (0, 0.25) = (0.5, 0.5)\\). The points with \\(\\alpha = 0\\) contribute nothing.</li>\n<li>\\(b\\) from \\(\\mathbf x_1\\): \\(\\mathbf w \\cdot \\mathbf x_1 = 1 + 1.5 = 2.5\\), so \\(2.5 + b = +1\\), \\(b = -1.5\\).</li>\n<li>Check with \\(\\mathbf x_2\\): \\(\\mathbf w \\cdot \\mathbf x_2 + b = 0.5 - 1.5 = -1\\). It sits on the other margin, as it should.</li>\n<li>Margin width \\(2/\\lVert\\mathbf w\\rVert = 2/\\sqrt{0.5} \\approx 2.83\\), which equals the distance between the two support vectors, \\(\\lVert(2,2)\\rVert\\).</li>\n</ul>\n<p>Sign errors are the trap: the negative-class point is <em>subtracted</em>.</p>\n<p><strong>2. Reading the SVM off a plot.</strong> Class + at (1, 4), (2, 5), (1, 6); class − at (3, 2), (4, 3), (6, 2). The two classes face each other along two parallel lines, \\(x_2 = x_1 + 3\\) (through (1,4) and (2,5)) and \\(x_2 = x_1 - 1\\) (through (3,2) and (4,3)). The widest corridor runs between them, so the boundary is the midline \\(x_2 = x_1 + 1\\). Writing \\(\\mathbf w = c(-1, 1)\\) and using \\((1,4)\\): \\(3c + b = 1\\); using \\((3,2)\\): \\(-c + b = -1\\). So \\(c = 0.5\\), \\(b = -0.5\\): \\(\\mathbf w = (-0.5, 0.5)\\), \\(b = -0.5\\). Points (1, 6) and (6, 2) are well outside the margin (scores +2 and −2.5).</p>\n<p>How many support vectors? Four points lie <em>on</em> the margin lines. But the multipliers are not unique here: \\(\\alpha = 0.25\\) on just (1,4) and (3,2) already reproduces \\(\\mathbf w\\), and so does \\(\\alpha = 0.125\\) on all four. When counting from a figure, the usual exam convention is to count the points lying on the margin; be aware that \"points with \\(\\alpha > 0\\)\" can be fewer in such tied (degenerate) layouts.</p>\n</div>\n\n<h2>Soft margin: slack variables and C</h2>\n<p>Real clinical data overlap. The <strong>soft-margin</strong> SVM lets point \\(i\\) violate the margin by a <span class=\"term\" data-term=\"Slack variable\">slack</span> \\(\\xi_i \\ge 0\\), at a price \\(C\\):</p>\n\\[ \\min \\tfrac12 \\lVert \\mathbf w \\rVert^2 + C \\sum_i \\xi_i \\quad \\text{s.t.} \\quad y_i(\\mathbf w \\cdot \\mathbf x_i + b) \\ge 1 - \\xi_i . \\]\n<p>Equivalently it minimises the hinge loss \\(\\max(0, 1 - y_i f(\\mathbf x_i))\\) plus an L2 penalty. In the dual, \\(0 \\le \\alpha_i \\le C\\). Support vectors are now the points on the margin <em>and</em> those inside it or misclassified.</p>\n<table class=\"data\">\n<thead><tr><th>Setting</th><th>Margin</th><th>Behaviour</th></tr></thead>\n<tbody>\n<tr><td>Large C (to infinity: hard margin)</td><td>Narrow</td><td>Few violations tolerated; bends to fit noisy points: <strong>overfitting</strong> risk</td></tr>\n<tr><td>Moderate C</td><td>Wider</td><td>Allows some slack: more regularised, usually generalises better</td></tr>\n<tr><td>Very small C</td><td>Very wide</td><td>Almost ignores errors: <strong>underfitting</strong> risk</td></tr>\n</tbody>\n</table>\n<p>So the tools that <strong>reduce SVM overfitting</strong> are slack variables (a soft margin) and a smaller C (stronger regularisation, within reason), together with a simpler kernel. Feature normalisation matters a lot for SVM accuracy because distances depend on scale, but it is not a remedy for overfitting. A polynomial or RBF kernel adds capacity and, if anything, raises overfitting risk.</p>\n\n<h2>Counting support vectors</h2>\n<ul>\n<li><strong>Removing a non-support vector changes nothing</strong>, in hard and soft margin SVMs alike: its \\(\\alpha\\) is zero.</li>\n<li><strong>Adding a point</strong> outside the margin on its correct side changes nothing. Adding one inside the margin (still separable) moves the boundary, and the new point becomes a support vector. In 2D a line plus its margin has three degrees of freedom, so in general position at most three points pin it down; more points can touch the margin only in special tied layouts like example 2 above.</li>\n<li><strong>Many support vectors is a warning sign.</strong> For a hard-margin SVM the expected leave-one-out error is at most (number of support vectors) / n. With 20 support vectors out of 25 samples that bound is 0.8, useless: the model is using most of the data to define its boundary, typical of an overly flexible kernel or C setting (overfitting) or heavily overlapping classes. A sparse solution (few support vectors) is the one that generalises.</li>\n</ul>\n\n<h2>What SVMs are and are not</h2>\n<ul>\n<li><strong>Discriminative</strong>, not generative: they model the boundary, not \\(p(\\mathbf x \\mid y)\\).</li>\n<li><strong>Not probabilistic</strong> by nature: the output is a signed distance. Probabilities need an add-on such as Platt scaling.</li>\n<li><strong>Work for non-separable data</strong> (soft margin) and for nonlinear boundaries (kernels); linear SVMs are perfectly fine for linear problems.</li>\n<li><strong>Strong in high dimensions with few samples</strong> (gene expression, text, radiomics): the margin controls complexity even when features outnumber patients.</li>\n<li>Also do regression (support vector regression, SVR).</li>\n<li><strong>Not</strong> designed for causal discovery, and kernel SVMs are hard to interpret; a linear SVM's weights can rank features (as in SVM-RFE), but \"best for feature selection in all scenarios\" is an overstatement.</li>\n</ul>\n\n<div class=\"callout exam\">\n<p>SVM is the single most-asked algorithm in this module. Patterns: (1) given \\(\\alpha\\)s and two labelled points, compute \\(\\mathbf w = \\sum \\alpha_i y_i \\mathbf x_i\\) and \\(b\\); (2) count support vectors from a scatter plot: find the closest opposing points, draw the widest corridor, count points on its edges; (3) what helps against overfitting (slack variables, sensible C); (4) many support vectors relative to n suggests overfitting; (5) \"which statement is true\": removing non-support vectors leaves the boundary unchanged; SVMs suit high-dimensional, small-sample clinical and text data; (6) the maximum number of support vectors after adding one point to a 2D problem.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>In \\(\\mathbf w = \\sum_i \\alpha_i y_i \\mathbf x_i\\) the label \\(y_i = -1\\) flips the sign of the negative points. Forgetting it gives \\(\\mathbf w\\) pointing the wrong way (the option with all signs reversed is a planted distractor). Always check that a positive support vector gives exactly +1 and a negative one exactly −1.</p>\n</div>\n",
      "keyPoints": [
        "SVM maximises the margin 2/‖w‖: minimise ½‖w‖² subject to yᵢ(w·xᵢ + b) ≥ 1",
        "Dual solution: w = Σ αᵢ yᵢ xᵢ with Σ αᵢ yᵢ = 0; αᵢ > 0 only for support vectors; b = y_s − w·x_s",
        "Removing non-support vectors leaves the boundary unchanged",
        "Soft margin adds slack ξᵢ with cost C; large C → narrow margin, overfitting; smaller C → more regularisation (too small underfits)",
        "Many support vectors relative to n (e.g. 20 of 25) signals overfitting; LOO error ≤ #SV / n for a hard margin",
        "SVMs are discriminative and non-probabilistic, handle non-separable data, do regression (SVR) and suit high-dimensional small-sample data",
        "To count support vectors on a plot, find the widest corridor and count the points on its edges"
      ],
      "videos": [
        {
          "id": "efR1C6CvhmE",
          "note": "Margins, soft margins and support vectors without the algebra."
        },
        {
          "id": "_PwhiWxHK8o",
          "note": "MIT lecture: the Lagrangian derivation, w = Σ αᵢyᵢxᵢ and why only support vectors matter."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Multipliers \\(\\alpha_1 = \\alpha_2 = 0.5\\) (others 0) for \\(\\mathbf x_1 = (2, 0)\\), \\(y_1 = +1\\) and \\(\\mathbf x_2 = (0, 0)\\), \\(y_2 = -1\\). What are \\(\\mathbf w\\) and \\(b\\)?",
          "options": [
            "\\(\\mathbf w = (1, 0),\\ b = -1\\)",
            "\\(\\mathbf w = (1, 0),\\ b = 1\\)",
            "\\(\\mathbf w = (-1, 0),\\ b = 1\\)",
            "\\(\\mathbf w = (0.5, 0),\\ b = 0\\)"
          ],
          "answer": 0,
          "explain": "\\(\\mathbf w = 0.5(2,0) - 0.5(0,0) = (1, 0)\\). From \\(\\mathbf x_1\\): \\(2 + b = 1\\), so \\(b = -1\\). Check \\(\\mathbf x_2\\): \\(0 - 1 = -1\\). Margin \\(2/\\lVert\\mathbf w\\rVert = 2\\), the distance between the points."
        },
        {
          "type": "tf",
          "q": "In a soft-margin linear SVM, deleting a training point that is not a support vector and retraining leaves the boundary unchanged.",
          "answer": true,
          "explain": "Non-support vectors have \\(\\alpha_i = 0\\) and do not appear in \\(\\mathbf w\\) or \\(b\\)."
        },
        {
          "type": "mcq",
          "q": "Which change is most likely to reduce overfitting of an SVM?",
          "options": [
            "Switching from a linear to a degree-5 polynomial kernel",
            "Allowing slack (soft margin) with a moderate C",
            "Setting C as large as possible",
            "Adding many irrelevant features"
          ],
          "answer": 1,
          "explain": "Slack lets the margin ignore a few noisy points, a form of regularisation. A larger C or a richer kernel increases capacity."
        },
        {
          "type": "tf",
          "q": "An SVM is a probabilistic, generative classifier.",
          "answer": false,
          "explain": "It is discriminative and outputs a signed score, not a probability; probabilities need Platt scaling or similar."
        },
        {
          "type": "numeric",
          "q": "An SVM has \\(\\mathbf w = (3, 4)\\). How wide is its margin (distance between the two margin lines)?",
          "answer": 0.4,
          "tolerance": 0.001,
          "explain": "\\(\\lVert\\mathbf w\\rVert = 5\\), margin \\(= 2/5 = 0.4\\)."
        }
      ],
      "examQuestions": [
        "1400-069",
        "1401-070",
        "1400-058",
        "1400-056",
        "1400-063",
        "1401-062",
        "1403-073",
        "1404-075"
      ]
    },
    {
      "id": "m04-l07",
      "title": "Kernels: curved boundaries from linear machines",
      "minutes": 35,
      "topics": [
        "ALG-05"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Recognise when no straight line can separate the classes (XOR is the classic picture), know that a kernel lets a linear method draw a curved boundary by working with dot products of hidden features, and check whether a proposed function or matrix is a valid kernel (symmetric and positive semidefinite). Tiny example: for XOR the single extra feature \\(x_1 x_2\\) separates the classes perfectly. Common trap: logistic regression and the perceptron stay linear however the inputs are scaled; a quadratic-kernel SVM does not.</p>\n<p><strong>Direct exam:</strong> 1401-067 (XOR: which classifier has the lowest error). <strong>Cross-listed:</strong> 1400-060 (property of a kernel matrix) and 1401-060 (which combination of kernels is invalid), both explained in <a href=\"#/l/m01-l07\">m01-l07</a>; 1400-068 (VC dimension of a quadratic-kernel learner), explained in <a href=\"#/l/m03-l02\">m03-l02</a>. <strong>Lab, 4 minutes:</strong> train XOR with no hidden layer and then with one hidden layer in the network playground below.</p>\n</div>\n\n<p><strong>Before you start.</strong> You need the SVM of <a href=\"#/l/m04-l06\">m04-l06</a>: the decision value is \\(\\mathbf w \\cdot \\mathbf x + b\\), and in the dual form it becomes \\(\\sum_i \\alpha_i y_i (\\mathbf x_i \\cdot \\mathbf x) + b\\). A <em>dot product</em> \\(\\mathbf a \\cdot \\mathbf b = a_1 b_1 + a_2 b_2 + \\dots\\) multiplies matching coordinates and adds them; it is large when two vectors point the same way.</p>\n\n<p>Some clinical patterns are not \"more of X means more risk\". Both very low and very high potassium are dangerous; a drug interaction matters only when <em>both</em> drugs are given. A straight-line boundary cannot express \"either both or neither\". Kernels are the standard trick for giving a linear method curved boundaries without changing the method itself.</p>\n\n<h2>XOR: the pattern no line can split</h2>\n<p>Put four patients at the corners of a square, centred on the origin: class + at \\((1,1)\\) and \\((-1,-1)\\), class ○ at \\((-1,1)\\) and \\((1,-1)\\). Same-class patients sit on opposite corners. Any straight line that puts both + points on one side also puts at least one ○ point there, so every linear classifier misclassifies at least one of the four (error at least 25%).</p>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 560 230\" role=\"img\" aria-label=\"Left: XOR points on a square that no line separates. Right: the same points plotted against the product x1 times x2, where a threshold at zero separates them\">\n  <text x=\"140\" y=\"18\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">Original inputs: no line works</text>\n  <line x1=\"40\" y1=\"120\" x2=\"240\" y2=\"120\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n  <line x1=\"140\" y1=\"30\" x2=\"140\" y2=\"210\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/>\n  <text x=\"200\" y=\"68\" font-size=\"22\" fill=\"var(--accent)\">+</text>\n  <text x=\"70\" y=\"184\" font-size=\"22\" fill=\"var(--accent)\">+</text>\n  <circle cx=\"78\" cy=\"62\" r=\"8\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2.5\"/>\n  <circle cx=\"206\" cy=\"178\" r=\"8\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2.5\"/>\n  <text x=\"245\" y=\"124\" font-size=\"12\" fill=\"currentColor\">x₁</text>\n  <text x=\"144\" y=\"38\" font-size=\"12\" fill=\"currentColor\">x₂</text>\n  <text x=\"420\" y=\"18\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">New feature x₁x₂: one cut works</text>\n  <line x1=\"320\" y1=\"120\" x2=\"520\" y2=\"120\" stroke=\"currentColor\"/>\n  <line x1=\"420\" y1=\"40\" x2=\"420\" y2=\"200\" stroke=\"var(--accent)\" stroke-width=\"2.5\" stroke-dasharray=\"6 4\"/>\n  <text x=\"470\" y=\"110\" font-size=\"22\" fill=\"var(--accent)\">+ +</text>\n  <circle cx=\"355\" cy=\"104\" r=\"8\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2.5\"/>\n  <circle cx=\"380\" cy=\"104\" r=\"8\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2.5\"/>\n  <text x=\"330\" y=\"145\" font-size=\"12\" fill=\"currentColor\">x₁x₂ = −1</text>\n  <text x=\"470\" y=\"145\" font-size=\"12\" fill=\"currentColor\">x₁x₂ = +1</text>\n  <text x=\"425\" y=\"210\" font-size=\"12\" fill=\"var(--accent)\">cut at 0</text>\n</svg>\n<figcaption>Left: the XOR layout. Right: the product feature \\(x_1x_2\\) is +1 for both + points and −1 for both ○ points, so a single threshold at 0 separates them.</figcaption>\n</figure>\n\n<h2>The idea: add features, but never write them down</h2>\n<p>A linear boundary in a <em>bigger</em> feature space can be curved in the original space. With the extra feature \\(z = x_1x_2\\), the rule \"predict + when \\(z > 0\\)\" is linear in \\(z\\), but in the \\((x_1, x_2)\\) plane its boundary is the two axes. The danger is that useful feature lists explode: all products of pairs of 1000 gene-expression values is about half a million features.</p>\n<p>The SVM's dual form needs only dot products between patients. A <span class=\"term\" data-term=\"Kernel function\">kernel</span> \\(k(\\mathbf x, \\mathbf z)\\) is a function that returns the dot product of two patients <em>after</em> some feature map \\(\\varphi\\), computed directly from the original inputs:</p>\n\\[ k(\\mathbf x, \\mathbf z) = \\varphi(\\mathbf x) \\cdot \\varphi(\\mathbf z), \\qquad f(\\mathbf x) = \\sum_i \\alpha_i y_i\\, k(\\mathbf x_i, \\mathbf x) + b . \\]\n<p>Replacing every dot product by a kernel is the <span class=\"term\" data-term=\"Kernel trick\">kernel trick</span>. Training and prediction cost depend on the number of patients, not on the size of the hidden feature space, which can even be infinite.</p>\n\n<div class=\"callout example\">\n<p><strong>Checking the trick by hand.</strong> The quadratic kernel in two dimensions is \\(k(\\mathbf x, \\mathbf z) = (1 + \\mathbf x \\cdot \\mathbf z)^2\\). Take \\(\\mathbf x = (1, 2)\\) and \\(\\mathbf z = (3, 1)\\).</p>\n<ul>\n<li><strong>Kernel route:</strong> \\(\\mathbf x \\cdot \\mathbf z = 3 + 2 = 5\\), so \\(k = (1 + 5)^2 = 36\\). Two multiplications and a square.</li>\n<li><strong>Feature route:</strong> expanding the square shows the hidden features are\n\\[ \\varphi(\\mathbf x) = (1,\\ \\sqrt2 x_1,\\ \\sqrt2 x_2,\\ x_1^2,\\ x_2^2,\\ \\sqrt2 x_1x_2) . \\]\nHere\n\\[ \\varphi(\\mathbf x) = (1, \\sqrt2, 2\\sqrt2, 1, 4, 2\\sqrt2), \\qquad \\varphi(\\mathbf z) = (1, 3\\sqrt2, \\sqrt2, 9, 1, 3\\sqrt2) . \\]\nTheir dot product is \\(1 + 6 + 4 + 9 + 4 + 12 = 36\\). Same number.</li>\n</ul>\n<p>The hidden list contains \\(x_1x_2\\), which is exactly the XOR feature. That is why a quadratic-kernel SVM classifies all four XOR points correctly.</p>\n</div>\n\n<h2>The kernels you will meet</h2>\n<table class=\"data\">\n<thead><tr><th>Kernel</th><th>Formula</th><th>What it adds</th></tr></thead>\n<tbody>\n<tr><td>Linear</td><td>\\(\\mathbf x \\cdot \\mathbf z\\)</td><td>Nothing: the ordinary linear SVM</td></tr>\n<tr><td>Polynomial, degree \\(p\\)</td><td>\\((1 + \\mathbf x \\cdot \\mathbf z)^p\\)</td><td>All products of up to \\(p\\) inputs (interactions, squares)</td></tr>\n<tr><td>Gaussian (RBF)</td><td>\\(\\exp(-\\gamma \\lVert \\mathbf x - \\mathbf z \\rVert^2)\\)</td><td>A similarity that is 1 for identical patients and falls towards 0 with distance; infinitely many hidden features</td></tr>\n</tbody>\n</table>\n<p>The RBF width matters. With a large \\(\\gamma\\) each training patient influences only a tiny neighbourhood, the boundary wraps around individual points and the model overfits, often with most training points becoming support vectors (the warning sign of <a href=\"#/l/m04-l06\">m04-l06</a>). With a small \\(\\gamma\\) the boundary is smooth and close to linear. Tune \\(\\gamma\\) and the soft-margin cost \\(C\\) together by cross-validation.</p>\n\n<h2>Which functions are valid kernels?</h2>\n<p>A function is a valid (Mercer) kernel when it really is a dot product in some feature space. For a finite set of patients, build the <span class=\"term\" data-term=\"Kernel matrix\">kernel (Gram) matrix</span> \\(K_{ij} = k(\\mathbf x_i, \\mathbf x_j)\\). Then:</p>\n<ul>\n<li><strong>Symmetric:</strong> \\(K_{ij} = K_{ji}\\), because \\(\\varphi(\\mathbf x_i)\\cdot\\varphi(\\mathbf x_j) = \\varphi(\\mathbf x_j)\\cdot\\varphi(\\mathbf x_i)\\).</li>\n<li><strong>Positive semidefinite (PSD):</strong> no negative eigenvalues; equivalently \\(\\mathbf c^\\top K \\mathbf c \\ge 0\\) for every vector \\(\\mathbf c\\). In particular every diagonal entry \\(k(\\mathbf x, \\mathbf x) = \\lVert\\varphi(\\mathbf x)\\rVert^2 \\ge 0\\).</li>\n<li><strong>Not required:</strong> invertibility (two identical patients give two identical rows) and positive entries (the linear kernel of \\((1,0)\\) and \\((-1,0)\\) is −1).</li>\n</ul>\n<p><strong>Building new kernels.</strong> If \\(k_1\\) and \\(k_2\\) are valid, so are \\(k_1 + k_2\\), \\(a\\,k_1\\) with \\(a > 0\\), \\(k_1 \\cdot k_2\\), and \\(\\exp(k_1)\\). A difference such as \\(k_1 - k_2\\) can fail, and anything that is not symmetric in its two arguments fails at once.</p>\n\n<div class=\"callout example\">\n<p><strong>Spotting an invalid kernel.</strong> Proposed \"similarity\" \\(k(\\mathbf x, \\mathbf z) = \\lVert \\mathbf x - \\mathbf z \\rVert^2\\) on two patients at distance 1. The matrix is \\(K = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}\\). Its eigenvalues are \\(+1\\) and \\(-1\\) (with \\(\\mathbf c = (1, -1)\\): \\(\\mathbf c^\\top K \\mathbf c = 0 - 1 - 1 + 0 = -2 < 0\\)). Not PSD, so not a kernel: it is a distance, not a similarity. Its Gaussian transform \\(\\exp(-\\gamma \\lVert\\mathbf x - \\mathbf z\\rVert^2)\\) is valid.</p>\n<p><strong>The exam's version.</strong> \\(k_1(\\mathbf x, \\mathbf x) - k_2(\\mathbf y, \\mathbf y)\\) changes sign when \\(\\mathbf x\\) and \\(\\mathbf y\\) are swapped, so it is not symmetric and cannot be a kernel, whereas \\(k_1 + k_2\\), \\(a k_1\\) and \\(k_1 k_2\\) are always valid.</p>\n</div>\n\n<h2>Kernels beyond the SVM</h2>\n<p>Any method written purely in dot products can be kernelised: kernel ridge regression, kernel PCA, Gaussian processes. Logistic regression and the perceptron as usually stated are linear; they gain curved boundaries only if you add features by hand (or kernelise them). A neural network with a hidden layer learns its own features instead of fixing them through a kernel.</p>\n\n<div class=\"widget\" data-widget=\"nn-playground\"></div>\n\n<div class=\"callout exam\">\n<p><strong>Exercise (4 minutes).</strong> In the playground, choose <em>XOR</em> and set <em>Hidden layers</em> to 0. This is logistic regression: a single linear unit with a sigmoid. Press <em>Reset weights</em>, then <em>Step (1 epoch)</em> repeatedly (about 150 times). <strong>Expected:</strong> the training log-loss stalls near 0.69, which is \\(\\ln 2\\), the loss of guessing 0.5 for everyone; the background stays split by one straight line. Now set <em>Hidden layers</em> to 1 (four neurons), reset, and step about 400 times. <strong>Expected:</strong> the loss falls well below 0.69 (about 0.34 in our run) and the coloured regions bend into the XOR checkerboard. <strong>Interpretation:</strong> a linear model cannot represent XOR; extra features, whether supplied by a kernel or learned by hidden neurons, can.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>\"3-NN is non-linear, so it must solve XOR.\" On the four-point XOR, each point's two adjacent corners are the opposite class and only the far diagonal corner is the same class, so 3-NN gets every point wrong (100% error). Non-linear does not mean right; check the actual votes.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: why PSD is the right test</summary>\n<p>Mercer's theorem says a symmetric function whose Gram matrix is PSD for every finite set of points can be written as \\(\\varphi(\\mathbf x)\\cdot\\varphi(\\mathbf z)\\) for some feature map. PSD also keeps the SVM's dual optimisation problem convex, so its solution is a single global optimum. With a non-PSD \"kernel\" the optimisation can run off to infinity and the margin loses its meaning.</p>\n</details>\n",
      "keyPoints": [
        "XOR (same class on opposite corners) cannot be separated by any line; every linear classifier errs on at least 1 of 4 points",
        "A kernel k(x, z) = φ(x)·φ(z) gives the dot product of hidden features computed from the original inputs (kernel trick)",
        "Quadratic kernel (1 + x·z)² hides the features 1, √2xᵢ, xᵢ², √2xᵢxⱼ; the product x₁x₂ solves XOR",
        "RBF kernel exp(−γ‖x − z‖²): large γ wraps boundaries round single points and overfits; tune γ and C together",
        "A valid kernel matrix is symmetric and positive semidefinite; it need not be invertible or have positive entries",
        "Sums, positive multiples and products of kernels are kernels; non-symmetric expressions such as k₁(x, x) − k₂(y, y) are not"
      ],
      "videos": [
        {
          "id": "efR1C6CvhmE",
          "note": "Ends with how kernels separate data that no straight line can."
        },
        {
          "id": "_PwhiWxHK8o",
          "note": "MIT lecture: why only dot products appear, which is what makes kernels possible."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Compute the quadratic kernel \\((1 + \\mathbf x\\cdot\\mathbf z)^2\\) for \\(\\mathbf x = (2, 0)\\) and \\(\\mathbf z = (1, 3)\\).",
          "answer": 9,
          "tolerance": 0,
          "explain": "\\(\\mathbf x\\cdot\\mathbf z = 2 + 0 = 2\\), so \\((1 + 2)^2 = 9\\)."
        },
        {
          "type": "mcq",
          "q": "Four points form an XOR pattern. Which classifier can reach zero training error?",
          "options": [
            "Logistic regression",
            "Perceptron",
            "3-nearest neighbours",
            "SVM with a quadratic kernel"
          ],
          "answer": 3,
          "explain": "The quadratic kernel contains the feature \\(x_1x_2\\), which separates XOR. Logistic regression and the perceptron are linear (at least one error), and 3-NN misclassifies every XOR point."
        },
        {
          "type": "tf",
          "q": "A valid kernel matrix must be invertible.",
          "answer": false,
          "explain": "It must be symmetric and positive semidefinite. Two identical patients give two identical rows, so the matrix can be singular and still valid."
        },
        {
          "type": "mcq",
          "q": "\\(k_1\\) and \\(k_2\\) are valid kernels. Which expression is NOT guaranteed to be a valid kernel?",
          "options": [
            "\\(k_1 + k_2\\)",
            "\\(3k_1\\)",
            "\\(k_1 k_2\\)",
            "\\(k_1 - k_2\\)"
          ],
          "answer": 3,
          "explain": "Sums, positive multiples and products keep positive semidefiniteness. A difference can produce negative eigenvalues (for example \\(k_1 - 2k_1 = -k_1\\))."
        },
        {
          "type": "tf",
          "q": "Making the RBF parameter \\(\\gamma\\) very large tends to make an SVM overfit.",
          "answer": true,
          "explain": "Large \\(\\gamma\\) makes each training point's similarity fall off very fast, so the boundary can wrap around individual points; most points become support vectors."
        }
      ],
      "examQuestions": [
        "1401-067",
        "1400-060",
        "1401-060",
        "1400-068"
      ]
    },
    {
      "id": "m04-l08",
      "title": "Decision trees: entropy, Gini, information gain and pruning",
      "minutes": 40,
      "topics": [
        "ALG-06"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Compute the entropy of a label column, the information gain of a split, and the training recall or accuracy of a one-split tree (a stump); say which settings stop a tree from overfitting; know that trees cope with mixed feature types and that a one-rule classifier (One-R) is the easiest to memorise. Tiny example: 4 good and 6 bad dishes give entropy \\(-0.4\\log_2 0.4 - 0.6\\log_2 0.6 \\approx 0.971\\) bits. Common trap: \"make every leaf pure\" sounds good but is the recipe for overfitting.</p>\n<p><strong>Direct exam:</strong> 1401-054 (stump recall), 1400-057 (which policy does not reduce overfitting), 1403-088 (optimistic pruning), 1400-074 (features of different scales and types), 1403-089 (One-R). <strong>Cross-listed:</strong> 1401-052 (entropy) and 1401-053 (information gain) on the same table, explained in <a href=\"#/l/m01-l11\">m01-l11</a>; 1404-053 (following a tree from the patient's answers), explained in m13. <strong>Lab, 5 minutes:</strong> move the depth slider in the tree widget below and watch training and test accuracy part ways.</p>\n</div>\n\n<p><strong>Before you start.</strong> \\(\\log_2\\) answers \"2 to what power gives this number\": \\(\\log_2 1 = 0\\), \\(\\log_2 0.5 = -1\\), \\(\\log_2 0.25 = -2\\). Probabilities below 1 have negative logs, which is why entropy carries a minus sign. Recall (sensitivity) is \\(TP/(TP + FN)\\), from module m06.</p>\n\n<p>A decision tree is the flowchart you already use: \"Fever? If yes, neck stiffness? If yes, suspect meningitis.\" Each internal node asks one yes/no question about one feature, each branch follows the answer, and each leaf gives a prediction (the majority class of the training patients that land there). Using a tree means walking one path from root to leaf, so a prediction costs at most the tree's depth in questions.</p>\n\n<h2>How a tree chooses its questions</h2>\n<p>Training is greedy: at each node, try every feature and every cut point, and keep the split that makes the child nodes <em>purest</em>. Then repeat inside each child. Two impurity measures are used for a node whose class proportions are \\(p_1, p_2, \\dots\\):</p>\n<div class=\"callout math\">\n\\[ \\text{Entropy } H = -\\sum_k p_k \\log_2 p_k \\qquad\\quad \\text{Gini } G = 1 - \\sum_k p_k^2 . \\]\n<p>Both are 0 for a pure node and largest for a 50/50 node (entropy 1 bit, Gini 0.5 with two classes). The quality of a split is the drop in impurity, weighting each child by its share of the patients:</p>\n\\[ \\text{Information gain} = H(\\text{parent}) - \\sum_{\\text{children } c} \\frac{n_c}{n}\\, H(c) . \\]\n<p>The same formula with \\(G\\) in place of \\(H\\) gives the Gini decrease used by CART (the algorithm in the widget below).</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>The exam table (1401-052 to 1401-054).</strong> Ali rated 10 dishes: sour 3 good / 1 bad, sweet 0 good / 2 bad, salty 1 good / 3 bad. Overall 4 good, 6 bad.</p>\n<ol>\n<li><strong>Entropy of the label:</strong> \\(H = -0.4\\log_2 0.4 - 0.6\\log_2 0.6 = 0.4(1.322) + 0.6(0.737) \\approx 0.971\\) bits.</li>\n<li><strong>Entropy inside each branch:</strong> sour (3/4, 1/4): \\(-0.75\\log_2 0.75 - 0.25\\log_2 0.25 = 2 - 0.75\\log_2 3 \\approx 0.811\\); sweet is pure: 0; salty (1/4, 3/4): also 0.811.</li>\n<li><strong>Weighted average:</strong> \\(0.4(0.811) + 0.2(0) + 0.4(0.811) = 1.6 - 0.6\\log_2 3 \\approx 0.649\\).</li>\n<li><strong>Information gain of \"taste\":</strong> \\(0.971 - 0.649 \\approx 0.322\\) bits, which in exam notation is \\(-0.4\\log 0.4 - 0.6\\log 0.6 + 0.6\\log 3 - 1.6\\).</li>\n<li><strong>Gini version:</strong> root \\(1 - 0.4^2 - 0.6^2 = 0.48\\); sour and salty \\(1 - 0.75^2 - 0.25^2 = 0.375\\); weighted \\(0.4(0.375) + 0.2(0) + 0.4(0.375) = 0.30\\); Gini decrease 0.18.</li>\n<li><strong>The stump's predictions</strong> (each leaf predicts its majority): sour → good, sweet → bad, salty → bad. With good as positive: TP = 3 (good sour), FN = 1 (the good salty dish), FP = 1 (the bad sour dish), TN = 5. Recall \\(= 3/4 = 0.75\\); accuracy \\(= 8/10 = 0.80\\).</li>\n</ol>\n<p>Sanity checks that save marks: entropy is never negative, information gain lies between 0 and the parent entropy, and recall is not accuracy.</p>\n</div>\n\n<h2>Why trees are popular in clinical work</h2>\n<ul>\n<li><strong>Readable:</strong> a shallow tree is a protocol a clinician can check and follow.</li>\n<li><strong>No scaling needed, mixed types welcome:</strong> each split looks at one feature at a time (\"creatinine &gt; 1.5?\", \"smoker = yes?\"). Changing units only moves the cut point, so lab values, binary symptoms and categories can sit in one model. The perceptron, SVMs and kNN, which add or compare features, need scaling and numeric encoding first.</li>\n<li><strong>Interactions for free:</strong> a split inside a branch asks a question only for that subgroup.</li>\n<li><strong>Weaknesses:</strong> boundaries are made of axis-parallel steps, and a deep tree has <strong>high variance</strong>: a slightly different sample gives a quite different tree. That weakness is what forests and boosting (next two lessons) repair.</li>\n</ul>\n\n<h2>Overfitting and pruning</h2>\n<p>Left alone, the greedy algorithm keeps splitting until every leaf is pure. Then training error is zero, but the last splits isolate single patients, including noise and data-entry errors. Purity of every leaf is therefore the <em>cause</em> of overfitting, not a cure.</p>\n<table class=\"data\">\n<thead><tr><th>Control</th><th>How it limits the tree</th></tr></thead>\n<tbody>\n<tr><td>Maximum depth</td><td>Caps the number of questions on any path</td></tr>\n<tr><td>Minimum patients per leaf (or per split)</td><td>Forbids leaves fitted to one or two patients</td></tr>\n<tr><td>Minimum impurity decrease</td><td>A split must improve purity by a set amount</td></tr>\n<tr><td>Post-pruning</td><td>Grow fully, then cut back branches that do not pay for themselves on validation data or by an error estimate</td></tr>\n</tbody>\n</table>\n<p><strong>Optimistic versus pessimistic error estimates.</strong> To decide whether to replace a subtree by one leaf, compare their error counts. The <em>optimistic</em> estimate uses the training errors as they are: prune when the single leaf makes no more training errors than the subtree. The <em>pessimistic</em> estimate (C4.5 style) adds a penalty of about 0.5 per leaf, so extra leaves must earn their keep.</p>\n\n<div class=\"callout example\">\n<p><strong>Optimistic pruning (1403-088).</strong> Tree 1 has leaves (Yes 5, No 0) and (Yes 2, No 0): both predict Yes with 0 errors. Merged leaf (Yes 7, No 0): 0 errors. No increase, so tree 1 is <strong>pruned</strong>; its split never changed a prediction. Tree 2 has leaves (Yes 3, No 2) and (Yes 2, No 4): 2 + 2 = 4 errors. Merged leaf (Yes 5, No 6) predicts No and makes 5 errors. Merging adds an error, so tree 2 is <strong>kept</strong>. Pessimistic check of tree 2: \\(4 + 2(0.5) = 5\\) versus \\(5 + 0.5 = 5.5\\): still kept.</p>\n</div>\n\n<h2>One-rule classifiers</h2>\n<p><span class=\"term\" data-term=\"One-R\">One-R</span> (\"one rule\") is the simplest tree: one split on one feature. For each feature, map every value to its majority class and count training errors; keep the feature with the fewest. On the dish table the \"taste\" rule (sour → good, sweet → bad, salty → bad) makes 2 errors out of 10. The result is short enough for a clinician to memorise and apply without a computer, unlike a linear SVM (a weighted sum of all features), a fuzzy system (membership functions) or LightGBM (hundreds of boosted trees).</p>\n\n<div class=\"widget\" data-widget=\"decision-tree\"></div>\n\n<div class=\"callout exam\">\n<p><strong>Exercise (5 minutes).</strong> The widget fits CART trees with Gini impurity to 150 synthetic patients (heart rate and CRP; outcome: serious bacterial infection). Leave <em>Random forest</em> unticked.</p>\n<ol>\n<li>Set <em>Maximum depth</em> to 1. <strong>Expected:</strong> one split, 2 leaves; training accuracy 73.3%, test accuracy 68.2%. The root split is on heart rate (about 91 bpm) and its Gini is 0.49, close to the 0.5 maximum.</li>\n<li>Set depth 2. <strong>Expected:</strong> 4 leaves; training 79.3%, test 80.3%, the best test accuracy of the single trees.</li>\n<li>Set depth 6. <strong>Expected:</strong> 28 leaves; training 93.3% but test only 71.2%.</li>\n</ol>\n<p><strong>Interpretation:</strong> each extra level can only help the training fit, while test accuracy peaks early and then falls: the depth limit is a bias-variance dial. Click a node to see that every split is a straight horizontal or vertical cut.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Three slips. (1) Using natural logs when the options use \\(\\log_2\\): keep the base the question uses. (2) Forgetting to weight child impurities by their sizes; a tiny pure child does not make a split good. (3) In \"which does NOT reduce overfitting\", the answer is the policy that grows the tree further (pure leaves), not pruning.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: ID3, C4.5 and CART</summary>\n<p>ID3 splits categorical features by information gain, which favours features with many values (a patient ID would look perfect). C4.5 corrects this with the gain ratio, handles numeric features and missing values, and prunes with pessimistic error estimates. CART builds binary trees with Gini impurity (classification) or squared error (regression) and prunes by cost-complexity, choosing the penalty by cross-validation.</p>\n</details>\n",
      "keyPoints": [
        "Entropy H = −Σ p log₂ p and Gini G = 1 − Σ p² are 0 for a pure node and largest at 50/50",
        "Information gain = parent entropy − size-weighted child entropy; it lies between 0 and the parent entropy",
        "Dish table: H ≈ 0.971, conditional H ≈ 0.649, IG ≈ 0.322 bits; the taste stump has recall 3/4 = 0.75 and accuracy 0.80",
        "Trees need no scaling and mix numeric and categorical features because each split tests one feature",
        "Forcing every leaf to be pure causes overfitting; depth limits, minimum leaf size and pruning prevent it",
        "Optimistic pruning compares training errors: prune when one leaf makes no more errors than the subtree",
        "One-R keeps the single feature whose value-to-majority rule makes the fewest errors: a memorisable rule"
      ],
      "videos": [
        {
          "id": "_L39rN6gz7Y",
          "note": "Builds a tree step by step, scoring each split with Gini impurity."
        },
        {
          "id": "YtebGVx-Fxw",
          "note": "Entropy from the idea of surprise; information gain is the drop in entropy."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A node holds 8 patients: 4 with the disease and 4 without. What is its entropy in bits?",
          "answer": 1,
          "tolerance": 0.001,
          "explain": "\\(-0.5\\log_2 0.5 - 0.5\\log_2 0.5 = 0.5 + 0.5 = 1\\) bit, the maximum for two classes."
        },
        {
          "type": "numeric",
          "q": "What is the Gini impurity of a node with 3 diseased and 1 healthy patient?",
          "answer": 0.375,
          "tolerance": 0.001,
          "explain": "\\(1 - 0.75^2 - 0.25^2 = 1 - 0.5625 - 0.0625 = 0.375\\)."
        },
        {
          "type": "mcq",
          "q": "Which setting makes a decision tree MORE likely to overfit?",
          "options": [
            "A maximum depth of 3",
            "At least 20 patients per leaf",
            "Splitting until every leaf is pure",
            "Cost-complexity pruning"
          ],
          "answer": 2,
          "explain": "Growing until all leaves are pure memorises the training set, noise included. The other three limit complexity."
        },
        {
          "type": "tf",
          "q": "A decision tree's predictions change if a lab value is converted from mg/dL to mmol/L.",
          "answer": false,
          "explain": "A monotone change of units only moves the cut point; the same patients fall on each side, so predictions are unchanged."
        },
        {
          "type": "numeric",
          "q": "A stump's positive leaf contains 6 diseased and 2 healthy patients; its negative leaf contains 3 diseased and 9 healthy. What is its recall for disease?",
          "answer": 0.667,
          "tolerance": 0.005,
          "explain": "TP = 6 (diseased in the positive leaf), FN = 3 (diseased in the negative leaf). Recall \\(= 6/9 \\approx 0.667\\)."
        }
      ],
      "examQuestions": [
        "1401-054",
        "1400-057",
        "1403-088",
        "1400-074",
        "1403-089",
        "1401-052",
        "1401-053",
        "1404-053"
      ]
    },
    {
      "id": "m04-l09",
      "title": "Bagging and random forests: averaging many trees",
      "minutes": 30,
      "topics": [
        "ALG-07"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Know what averaging many trees does to bias and variance (variance goes down, bias stays about the same), and which ensemble trains each model on a random resample of the data (bagging). Tiny example: 10 trees, each with variance 1 and pairwise correlation 0.3, average to a variance of \\(0.3 + 0.7/10 = 0.37\\). Common trap: thinking an ensemble fixes every kind of error; averaging cannot remove a bias that all trees share.</p>\n<p><strong>Direct exam:</strong> 1403-079 (which ensemble uses random subsets of the data). <strong>Cross-listed:</strong> 1400-053 (averaging trees lowers variance), also explained in <a href=\"#/l/m03-l05\">m03-l05</a>. <strong>Lab, 4 minutes:</strong> tick <em>Random forest</em> in the tree widget below and compare its test accuracy with the single deep tree.</p>\n</div>\n\n<p><strong>Before you start.</strong> You need the decision tree from <a href=\"#/l/m04-l08\">m04-l08</a> and the idea of variance from <a href=\"#/l/m03-l05\">m03-l05</a>: a high-variance model changes a lot when it is trained on a slightly different sample of patients. A deep tree is the textbook example.</p>\n\n<p>An <span class=\"term\" data-term=\"Ensemble\">ensemble</span> combines many models into one prediction. Asking ten doctors and taking the majority view is more reliable than asking one, provided they do not all make the same mistakes. Bagging and random forests apply this idea to decision trees.</p>\n\n<h2>Bagging: bootstrap, then aggregate</h2>\n<p><span class=\"term\" data-term=\"Bagging\">Bagging</span> (bootstrap aggregating) has two steps:</p>\n<ol>\n<li><strong>Bootstrap.</strong> Draw \\(n\\) records at random <em>with replacement</em> from the \\(n\\) training records. Repeat \\(B\\) times to get \\(B\\) different training sets. Some patients appear twice or more in a set, others not at all.</li>\n<li><strong>Aggregate.</strong> Train one deep tree on each set. For a new patient, average the trees' outputs (regression) or take the majority vote (classification).</li>\n</ol>\n<div class=\"callout math\">\n<p>A given record is missed by one draw with probability \\(1 - 1/n\\), so it is missed by all \\(n\\) draws with probability \\((1 - 1/n)^n \\approx e^{-1} \\approx 0.368\\). Each bootstrap sample therefore contains about <strong>63.2%</strong> of the distinct records. With \\(n = 5\\): \\(1 - 0.8^5 = 1 - 0.328 = 0.672\\).</p>\n<p>The records a tree never saw are its <span class=\"term\" data-term=\"Out-of-bag error\">out-of-bag</span> (OOB) records. Predicting each record with only the trees that did not see it gives a free validation estimate, without a separate test set.</p>\n</div>\n\n<h2>Why averaging lowers variance but not bias</h2>\n<div class=\"callout math\">\n<p>Suppose each of \\(B\\) trees has prediction variance \\(v\\) and any two trees have correlation \\(\\rho\\). The variance of their average is</p>\n\\[ \\operatorname{Var}\\Big(\\frac{1}{B}\\sum_{b=1}^{B} f_b\\Big) = \\rho\\, v + \\frac{1-\\rho}{B}\\, v . \\]\n<p>With \\(v = 1\\), \\(\\rho = 0.3\\), \\(B = 10\\): \\(0.3 + 0.07 = 0.37\\). With \\(B \\to \\infty\\) it falls only to \\(\\rho v = 0.3\\): adding trees helps, but the shared part \\(\\rho v\\) stays. The expected value of the average equals the expected value of one tree, so the bias does not change.</p>\n</div>\n<p>This is the whole answer to 1400-053: averaging the outputs of several trees <strong>decreases variance</strong>. Deep trees have low bias and high variance, which makes them the ideal ingredient.</p>\n\n<h2>Random forests: make the trees disagree</h2>\n<p>The formula shows that the remaining variance is \\(\\rho v\\), so the way to do better is to lower the correlation between trees. A <span class=\"term\" data-term=\"Random forest\">random forest</span> is bagging plus one extra rule: at every split, the tree may only choose among a random subset of \\(m\\) features, typically \\(m = \\sqrt{p}\\) for classification (with \\(p = 16\\) features, 4 are offered at each split). A dominant feature can no longer sit at the root of every tree, so the trees differ more and their errors cancel better.</p>\n<ul>\n<li><strong>Feature importance.</strong> Add up how much each feature reduces impurity across all trees, or measure how much the OOB accuracy drops when that feature's values are shuffled.</li>\n<li><strong>What you lose.</strong> Five hundred trees cannot be read as one flowchart; a forest is less interpretable than a single tree.</li>\n</ul>\n\n<div class=\"callout example\">\n<p><strong>Why a majority helps.</strong> Three independent classifiers are each correct 70% of the time. The majority is correct when at least two are correct: \\(3(0.7^2)(0.3) + 0.7^3 = 0.441 + 0.343 = 0.784\\). If the three always made the same mistakes (\\(\\rho = 1\\)), the majority would still be 70%. Independence is what buys the improvement.</p>\n</div>\n\n<h2>Where bagging sits among ensemble methods</h2>\n<table class=\"data\">\n<thead><tr><th>Method</th><th>How the models are trained</th><th>How outputs are combined</th><th>Mainly reduces</th></tr></thead>\n<tbody>\n<tr><td>Bagging / random forest</td><td>In parallel, each on a bootstrap sample (random subset with replacement)</td><td>Average or majority vote</td><td>Variance</td></tr>\n<tr><td>Boosting (<a href=\"#/l/m04-l10\">m04-l10</a>)</td><td>One after another on the same data, re-weighted toward previous errors</td><td>Weighted vote</td><td>Bias</td></tr>\n<tr><td>Stacking</td><td>Different model types on the same data</td><td>A meta-model learns how to combine them</td><td>Depends on the models</td></tr>\n<tr><td>Voting</td><td>Any models, trained however you like</td><td>Majority or weighted vote</td><td>A combination rule, not a training scheme</td></tr>\n</tbody>\n</table>\n<p>So for 1403-079 (\"each model is trained on a random subset of the data\"), the answer is <strong>bagging</strong>.</p>\n\n<div class=\"widget\" data-widget=\"decision-tree\"></div>\n\n<div class=\"callout exam\">\n<p><strong>Exercise (4 minutes).</strong> Same 150 synthetic patients as in <a href=\"#/l/m04-l08\">m04-l08</a>.</p>\n<ol>\n<li>Untick <em>Random forest</em> and set <em>Maximum depth</em> to 6. <strong>Expected:</strong> one tree with 28 leaves, training accuracy 93.3%, test accuracy 71.2%.</li>\n<li>Tick <em>Random forest</em> (30 trees) at depth 6. <strong>Expected:</strong> training 92.7%, test <strong>82.2%</strong>, eleven points better than the single tree.</li>\n<li>Set depth 1 with the forest ticked. <strong>Expected:</strong> test about 69.0%, no better than one stump.</li>\n</ol>\n<p><strong>Interpretation:</strong> the forest helps most where single trees are deep and unstable (high variance). Averaging stumps, which are already stable but too simple (high bias), changes little; that is the job of boosting in the next lesson.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Three slips. (1) Bootstrap samples are drawn <em>with</em> replacement and are the same size as the data; they are not small disjoint subsets. (2) Random forests sample features <em>at each split</em>, not once per tree. (3) Bagging reduces variance, boosting reduces bias; swapping them is the most common exam error.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: extremely randomised trees and OOB details</summary>\n<p>Extra-trees go one step further and choose cut points at random as well as features, lowering correlation again at the price of a little bias. The OOB estimate uses, for each record, only the roughly 37% of trees that did not train on it, so it behaves like a cross-validation estimate and is close to unbiased for large forests.</p>\n</details>\n",
      "keyPoints": [
        "Bagging trains each tree on a bootstrap sample (n draws with replacement) and averages or votes",
        "A bootstrap sample holds about 1 − 1/e ≈ 63.2% of the distinct records; the rest are out-of-bag and give a free validation estimate",
        "Variance of an average of B models: ρv + (1 − ρ)v/B; averaging lowers variance, bias stays the same",
        "Random forests lower the correlation ρ by offering only m ≈ √p random features at each split",
        "Bagging suits deep, high-variance trees; it does little for stumps",
        "Bagging uses random subsets of the data; boosting re-weights; stacking learns a combiner; voting is only a combination rule",
        "Lab: one depth-6 tree tests at 71.2%, a 30-tree forest at 82.2%"
      ],
      "videos": [
        {
          "id": "J4Wdy0Wc_xQ",
          "note": "Builds a random forest step by step: bootstrap samples, random feature subsets, voting and out-of-bag error."
        },
        {
          "id": "mIlw5j3WyVk",
          "note": "Bagging and random forests explained through the bias-variance trade-off."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Ten trees each have prediction variance 1 and pairwise correlation 0.5. What is the variance of their average?",
          "answer": 0.55,
          "tolerance": 0.001,
          "explain": "\\(\\rho v + (1-\\rho)v/B = 0.5 + 0.5/10 = 0.55\\)."
        },
        {
          "type": "mcq",
          "q": "In which ensemble method is each model trained on a random resample of the training data?",
          "options": [
            "Boosting",
            "Stacking",
            "Bagging",
            "Majority voting"
          ],
          "answer": 2,
          "explain": "Bagging draws a bootstrap sample for every model. Boosting re-weights the same data, stacking learns a combiner, and voting is only a way of combining outputs."
        },
        {
          "type": "tf",
          "q": "Averaging many deep decision trees mainly reduces their bias.",
          "answer": false,
          "explain": "The average has the same expected value as one tree, so bias is unchanged; it is the variance that falls."
        },
        {
          "type": "numeric",
          "q": "With n = 4 training records, what fraction of the distinct records does one bootstrap sample contain on average? (1 − (1 − 1/n)^n)",
          "answer": 0.684,
          "tolerance": 0.002,
          "explain": "\\(1 - 0.75^4 = 1 - 0.316 = 0.684\\). As n grows this falls toward \\(1 - e^{-1} \\approx 0.632\\)."
        },
        {
          "type": "mcq",
          "q": "What does a random forest add to plain bagging of trees?",
          "options": [
            "It weights trees by their training error",
            "It offers each split only a random subset of the features",
            "It prunes every tree to depth 1",
            "It trains trees one after another on the previous errors"
          ],
          "answer": 1,
          "explain": "Random feature subsets at each split make the trees less correlated, which lowers the \\(\\rho v\\) term that bagging alone cannot remove."
        }
      ],
      "examQuestions": [
        "1403-079",
        "1400-053"
      ]
    },
    {
      "id": "m04-l10",
      "title": "Boosting and classifier fusion: AdaBoost, gradient boosting, BKS",
      "minutes": 35,
      "topics": [
        "ALG-08"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Compute an AdaBoost learner's vote weight from its weighted error, state what happens to training error when every weak learner beats chance, and read a Behavior-Knowledge Space (BKS) table to fuse several classifiers. Tiny example: 1000 records of weight 0.001 with 100 errors give \\(\\varepsilon = 0.1\\) and vote weight \\(\\ln(0.9/0.1) = \\ln 9\\). Common trap: AdaBoost up-weights the <em>hard</em> (misclassified) cases, not the easy ones.</p>\n<p><strong>Direct exam:</strong> 1400-067 (training error of AdaBoost with weak learners above 50%), 1404-072 (vote weight ln 9), 1404-086 (BKS probability 88/138). <strong>Lab, 3 minutes:</strong> use the depth-1 tree in the widget below as a weak learner and compute its AdaBoost weight.</p>\n</div>\n\n<p><strong>Before you start.</strong> \\(\\ln\\) is the natural log: \\(\\ln 1 = 0\\), and \\(\\ln x > 0\\) exactly when \\(x > 1\\). A weighted error is the sum of the weights of the misclassified records; with equal weights it is just the error rate. You need the decision stump (a one-split tree) from <a href=\"#/l/m04-l08\">m04-l08</a> and bagging from <a href=\"#/l/m04-l09\">m04-l09</a>.</p>\n\n<p>Bagging builds many strong, unstable models in parallel and averages them. <span class=\"term\" data-term=\"Boosting\">Boosting</span> does the opposite: it builds many <em>weak</em> models (often stumps, barely better than a coin toss) <em>one after another</em>, each one concentrating on the cases its predecessors got wrong. It is like a medical student who, after each practice exam, studies only the questions they missed.</p>\n\n<h2>AdaBoost, step by step</h2>\n<div class=\"callout math\">\n<p>Labels \\(y_i \\in \\{-1, +1\\}\\). Start with equal weights \\(w_i = 1/n\\). For rounds \\(t = 1, 2, \\dots, T\\):</p>\n<ol>\n<li>Train a weak learner \\(h_t\\) on the weighted data. Its weighted error is \\(\\varepsilon_t = \\sum_{i:\\,h_t(x_i) \\ne y_i} w_i\\).</li>\n<li>Give it the vote weight \\(\\alpha_t = \\tfrac12 \\ln\\dfrac{1-\\varepsilon_t}{\\varepsilon_t}\\) (positive whenever \\(\\varepsilon_t < 0.5\\)).</li>\n<li>Re-weight: multiply misclassified records by \\(e^{\\alpha_t}\\) and correct ones by \\(e^{-\\alpha_t}\\), then divide by the total so the weights sum to 1.</li>\n</ol>\n<p>Final classifier: \\(H(x) = \\operatorname{sign}\\big(\\sum_t \\alpha_t h_t(x)\\big)\\), a <strong>weighted</strong> vote, not a simple average.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>One round by hand.</strong> 10 patients, each weight 0.1. A stump misclassifies 3, so \\(\\varepsilon = 0.3\\).</p>\n<ul>\n<li>Vote weight: \\(\\alpha = \\tfrac12 \\ln(0.7/0.3) = \\tfrac12 \\ln 2.333 = 0.424\\).</li>\n<li>New weights before normalising: misclassified \\(0.1 \\times e^{0.424} = 0.1 \\times 1.528 = 0.153\\); correct \\(0.1 \\times e^{-0.424} = 0.1 \\times 0.655 = 0.065\\).</li>\n<li>Total \\(3(0.153) + 7(0.065) = 0.458 + 0.458 = 0.917\\). After dividing: each misclassified patient weighs <strong>0.167</strong>, each correct one <strong>0.071</strong>.</li>\n</ul>\n<p>The three hard patients now carry half of the total weight, so the next stump is forced to look at them. This always happens: after re-weighting, the previous learner's error is exactly 0.5.</p>\n</div>\n\n<div class=\"callout exam\">\n<p><strong>Two conventions for the vote weight (1404-072).</strong> Many machine-learning texts use \\(\\alpha = \\tfrac12\\ln\\frac{1-\\varepsilon}{\\varepsilon}\\). AdaBoost.M1 as written by Freund and Schapire and in the Han and Kamber data-mining text drops the \\(\\tfrac12\\): \\(\\alpha = \\ln\\frac{1-\\varepsilon}{\\varepsilon}\\). Multiplying every \\(\\alpha_t\\) by 2 does not change the sign of the vote, so both give the same classifier. In 1404-072, \\(\\varepsilon = 100 \\times 0.001 = 0.1\\), so \\(\\alpha = \\ln 9 \\approx 2.197\\) (or \\(\\tfrac12\\ln 9 = \\ln 3\\) with the other convention, which is not an option). Use \\(\\varepsilon\\), the weighted error <em>rate</em>, never the count of 100 errors.</p>\n</div>\n\n<h2>Why training error goes to zero</h2>\n<div class=\"callout math\">\n<p>Write each learner's error as \\(\\varepsilon_t = 0.5 - \\gamma_t\\), where \\(\\gamma_t > 0\\) is its edge over chance. Then</p>\n\\[ \\text{training error of } H \\;\\le\\; \\prod_t 2\\sqrt{\\varepsilon_t(1-\\varepsilon_t)} \\;\\le\\; \\exp\\Big(-2\\sum_t \\gamma_t^2\\Big). \\]\n<p>If every learner is 60% accurate (\\(\\gamma = 0.1\\)), after 200 rounds the bound is \\(e^{-2 \\cdot 200 \\cdot 0.01} = e^{-4} \\approx 0.018\\), and it keeps shrinking. So with base learners above 50% accuracy, AdaBoost's training error can get as close to zero as you like (1400-067, option A).</p>\n</div>\n<p>The other options of 1400-067 are the usual distractors: boosting focuses on the <em>harder</em> samples, combines learners with a <em>weighted</em> vote, and is mainly a <em>bias</em>-reduction method. Training error near zero does not guarantee test performance; with noisy labels AdaBoost can chase mislabelled patients, so the number of rounds is tuned on validation data.</p>\n\n<h2>Gradient boosting</h2>\n<p><span class=\"term\" data-term=\"Gradient boosting\">Gradient boosting</span> generalises the idea: each new tree is fitted to the current <em>residuals</em> (for squared error, the negative gradient of the loss).</p>\n<div class=\"callout example\">\n<p>Three patients have length of stay \\(y = (3, 5, 10)\\) days. Start from the mean, 6, so the residuals are \\((-3, -1, 4)\\). A small tree fits these residuals; with learning rate 0.5 the predictions become \\(6 + 0.5(-3, -1, 4) = (4.5, 5.5, 8)\\) and the new residuals are \\((-1.5, -0.5, 2)\\). Each round removes part of what is left.</p>\n</div>\n<p>The learning rate (shrinkage) trades rounds for robustness: smaller steps need more trees but overfit less. XGBoost and LightGBM are fast, regularised implementations of gradient-boosted trees and are often the strongest models on tabular clinical data.</p>\n\n<h2>Combining classifiers that are already trained</h2>\n<p>Sometimes you have several finished classifiers (a radiologist model, a lab-values model, a notes model) and need one decision. Fusion rules, from simplest to most data-hungry:</p>\n<table class=\"data\">\n<thead><tr><th>Rule</th><th>What it does</th><th>Needs training data?</th></tr></thead>\n<tbody>\n<tr><td>Majority vote</td><td>Most common predicted class</td><td>No</td></tr>\n<tr><td>Weighted vote</td><td>Votes weighted by each classifier's accuracy</td><td>A little (to estimate accuracies)</td></tr>\n<tr><td><span class=\"term\" data-term=\"Behavior-Knowledge Space\">Behavior-Knowledge Space</span> (BKS)</td><td>A lookup table: for every pattern of base outputs, how often each true class occurred</td><td>Yes: enough samples per pattern</td></tr>\n<tr><td>Stacking</td><td>A meta-model learns to combine the base outputs</td><td>Yes</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout example\">\n<p><strong>BKS by hand (1404-086).</strong> Three classifiers, two classes. On 1052 training samples the table counts, for each output pattern, the true classes:</p>\n<table class=\"data\">\n<thead><tr><th>Pattern (c1, c2, c3)</th><th>0,0,0</th><th>0,0,1</th><th>0,1,0</th><th>0,1,1</th><th>1,0,0</th><th>1,0,1</th><th>1,1,0</th><th>1,1,1</th></tr></thead>\n<tbody>\n<tr><td>True class 0</td><td>100</td><td>50</td><td>76</td><td>89</td><td>54</td><td>78</td><td>87</td><td>5</td></tr>\n<tr><td>True class 1</td><td>8</td><td>88</td><td>17</td><td>95</td><td>20</td><td>90</td><td>95</td><td>100</td></tr>\n</tbody>\n</table>\n<p>A test sample gets outputs (0, 0, 1). Look up that column: 50 of class 0, 88 of class 1. So \\(P(\\text{class } 1 \\mid 0,0,1) = 88/(50+88) = 88/138 \\approx 0.638\\), and BKS predicts class 1, even though the majority vote would say class 0. (Row sums 539 and 513 match the stated sample sizes.)</p>\n</div>\n\n<div class=\"widget\" data-widget=\"decision-tree\"></div>\n\n<div class=\"callout exam\">\n<p><strong>Exercise (3 minutes).</strong> Untick <em>Random forest</em> and set <em>Maximum depth</em> to 1. <strong>Expected:</strong> a stump with training accuracy 73.3%.</p>\n<ol>\n<li>Its error is \\(\\varepsilon = 1 - 0.733 = 0.267\\). Compute \\(\\alpha = \\tfrac12\\ln(0.733/0.267)\\). <strong>Expected:</strong> \\(\\tfrac12 \\ln 2.745 \\approx 0.505\\).</li>\n<li>Tick <em>Random forest</em> at depth 1. <strong>Expected:</strong> test accuracy about 69%, no gain: averaging stumps does not fix their bias.</li>\n</ol>\n<p><strong>Interpretation:</strong> a stump is a perfect weak learner, better than chance but far too simple. Bagging cannot rescue it; boosting, by re-weighting toward its mistakes and adding more stumps, can.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Three slips. (1) Using the number of errors instead of the weighted error rate in \\(\\alpha\\). (2) Inverting the ratio, \\(\\ln\\frac{\\varepsilon}{1-\\varepsilon}\\), which gives a good learner a negative vote. (3) In BKS, dividing the two counts (88/50) instead of taking one count over the cell total (88/138).</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: AdaBoost as exponential-loss gradient descent</summary>\n<p>AdaBoost is gradient boosting with the exponential loss \\(e^{-yF(x)}\\): each round adds the stump and step size \\(\\alpha_t\\) that most reduce this loss, and the re-weighting \\(w_i \\propto e^{-y_i F(x_i)}\\) is exactly the loss each record currently contributes. Swapping in the logistic loss gives LogitBoost, which is less sensitive to mislabelled records.</p>\n</details>\n",
      "keyPoints": [
        "Boosting trains weak learners one after another, each focused on the records the previous ones got wrong",
        "AdaBoost: ε = weighted error, α = ½ ln((1 − ε)/ε); misclassified weights × e^α, correct × e^−α, then normalise",
        "AdaBoost.M1 (Freund & Schapire; Han & Kamber) uses α = ln((1 − ε)/ε): ε = 0.1 gives ln 9",
        "If every weak learner beats 50%, training error ≤ exp(−2Σγ²) and can get arbitrarily close to zero",
        "The final AdaBoost classifier is a weighted vote; boosting mainly reduces bias",
        "Gradient boosting fits each new tree to the residuals, with a learning rate; XGBoost and LightGBM implement it",
        "BKS fusion looks up the base-output pattern: P(class | pattern) = class count / cell total (88/138 in 1404-086)"
      ],
      "videos": [
        {
          "id": "3CC4N4z3GJc",
          "note": "Gradient boosting for regression: fitting trees to residuals with a learning rate."
        },
        {
          "id": "OtD8wVaFm6E",
          "note": "Gradient boosting continued; compare its residual fitting with AdaBoost's re-weighting."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "An AdaBoost weak learner has weighted error 0.2. What is its vote weight with α = ½ ln((1 − ε)/ε)? (2 decimals)",
          "answer": 0.69,
          "tolerance": 0.01,
          "explain": "\\(\\tfrac12\\ln(0.8/0.2) = \\tfrac12\\ln 4 = \\ln 2 \\approx 0.693\\)."
        },
        {
          "type": "mcq",
          "q": "After an AdaBoost round, which records get larger weights?",
          "options": [
            "Records the current learner classified correctly",
            "Records the current learner misclassified",
            "All records equally",
            "Records chosen at random"
          ],
          "answer": 1,
          "explain": "Misclassified records are multiplied by \\(e^{\\alpha}\\) and correct ones by \\(e^{-\\alpha}\\), so the next learner concentrates on the hard cases."
        },
        {
          "type": "tf",
          "q": "AdaBoost combines its weak learners by a simple unweighted average.",
          "answer": false,
          "explain": "It uses a weighted vote, \\(\\operatorname{sign}(\\sum_t \\alpha_t h_t(x))\\); more accurate learners get larger \\(\\alpha_t\\)."
        },
        {
          "type": "numeric",
          "q": "In a BKS table, the cell for outputs (1, 1, 0) holds 87 samples of class 0 and 95 of class 1. What is P(class 1 | 1,1,0)? (3 decimals)",
          "answer": 0.522,
          "tolerance": 0.002,
          "explain": "\\(95/(87+95) = 95/182 \\approx 0.522\\)."
        },
        {
          "type": "numeric",
          "q": "Gradient boosting: targets (2, 4, 9), starting prediction = their mean. What is the residual of the third patient?",
          "answer": 4,
          "tolerance": 0.001,
          "explain": "The mean is 5, so the residuals are \\((-3, -1, 4)\\); the third is 4."
        }
      ],
      "examQuestions": [
        "1400-067",
        "1404-072",
        "1404-086"
      ]
    },
    {
      "id": "m04-l11",
      "title": "Survival analysis: censoring, Kaplan-Meier, log-rank and Cox",
      "minutes": 35,
      "topics": [
        "ALG-09"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> None of the past papers (1400 to 1404) asks a survival question directly, so this lesson is lower priority for the exam; it completes the syllabus topic and is common in clinical papers. Be able to explain censoring, compute a Kaplan-Meier curve and median survival from a small table, read a log-rank result and interpret a Cox hazard ratio. Tiny example: 10 patients, the first death at month 3 gives \\(S(3) = 9/10 = 0.9\\). Common trap: dropping censored patients, or counting them as deaths.</p>\n<p><strong>Direct exam:</strong> none. <strong>Lab, 5 minutes:</strong> edit the table in the Kaplan-Meier widget below and watch the curve, the median and the log-rank test respond.</p>\n</div>\n\n<p><strong>Before you start.</strong> A probability of surviving several steps is the product of the step probabilities: surviving two months with 0.9 each gives \\(0.9 \\times 0.9 = 0.81\\). The exponential \\(e^{x}\\) turns sums into products: \\(e^{0.693} \\approx 2\\). A p-value below 0.05 is the usual threshold for \"unlikely to be chance\" (module m03).</p>\n\n<p>Survival analysis answers \"how long until an event?\": death, relapse, readmission, device failure. The outcome is a <em>time</em>, and the difficulty is that for many patients we never see that time.</p>\n\n<h2>Censoring</h2>\n<p>A patient is <span class=\"term\" data-term=\"Censoring\">censored</span> when we know they were event-free up to some time but not what happened after: the study ended, they moved away, or they withdrew. Writing \"7c\" means \"alive and followed until month 7, then lost\". Two wrong fixes are tempting:</p>\n<ul>\n<li><strong>Drop censored patients:</strong> throws away the information that they survived to month 7, and makes survival look worse.</li>\n<li><strong>Treat them as deaths:</strong> invents events that never happened, and also makes survival look worse.</li>\n</ul>\n<p>Survival methods use a censored patient exactly as long as they were observed: they count as \"at risk\" up to their censoring time and then leave quietly.</p>\n\n<h2>The Kaplan-Meier estimator</h2>\n<div class=\"callout math\">\n<p>At each time \\(t_j\\) when at least one event happens, let \\(n_j\\) be the number still at risk just before \\(t_j\\) and \\(d_j\\) the number of events at \\(t_j\\). Then</p>\n\\[ \\hat S(t) = \\prod_{t_j \\le t} \\Big(1 - \\frac{d_j}{n_j}\\Big). \\]\n<p>The curve is a staircase that drops only at event times; censoring times are drawn as small ticks and only reduce the next \\(n_j\\). The <strong>median survival</strong> is the first time at which \\(\\hat S(t)\\) reaches 0.5 or below.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>A full table by hand.</strong> Treatment group, 10 patients, times in months (d = died, c = censored): 3d, 6d, 7c, 9d, 12d, 15c, 17d, 20c, 24d, 30c.</p>\n<table class=\"data\">\n<thead><tr><th>Time</th><th>At risk \\(n\\)</th><th>Deaths \\(d\\)</th><th>\\(1 - d/n\\)</th><th>\\(\\hat S\\)</th></tr></thead>\n<tbody>\n<tr><td>3</td><td>10</td><td>1</td><td>9/10</td><td>0.900</td></tr>\n<tr><td>6</td><td>9</td><td>1</td><td>8/9</td><td>0.800</td></tr>\n<tr><td>9</td><td>7</td><td>1</td><td>6/7</td><td>0.686</td></tr>\n<tr><td>12</td><td>6</td><td>1</td><td>5/6</td><td>0.571</td></tr>\n<tr><td>17</td><td>4</td><td>1</td><td>3/4</td><td>0.429</td></tr>\n<tr><td>24</td><td>2</td><td>1</td><td>1/2</td><td>0.214</td></tr>\n</tbody>\n</table>\n<p>At month 9 only 7 are at risk because one died at 6 and one was censored at 7. The first value at or below 0.5 is at month 17, so the <strong>median survival is 17 months</strong>. The naive \"6 deaths out of 10, so 40% survive\" ignores who was followed for how long.</p>\n</div>\n\n<h2>Comparing two curves: the log-rank test</h2>\n<p>The <span class=\"term\" data-term=\"Log-rank test\">log-rank test</span> asks whether two survival curves differ more than chance would explain. At every event time it compares the deaths observed in one group with the deaths expected if both groups had the same risk (\\(d_j \\times n_{\\text{group}}/n_j\\)), adds the differences over time and turns them into a \\(\\chi^2\\) statistic with 1 degree of freedom. In the widget's default data, the treatment group has \\(O = 6\\) deaths against \\(E = 9.80\\) expected, \\(\\chi^2 = 5.73\\), \\(p = 0.017\\): fewer deaths than expected under \"no difference\".</p>\n\n<h2>Hazards and the Cox model</h2>\n<p>The <span class=\"term\" data-term=\"Hazard ratio\">hazard</span> \\(h(t)\\) is the instantaneous event rate at time \\(t\\) among those still at risk. The Cox proportional-hazards model lets covariates (age, treatment, a biomarker) scale a baseline hazard:</p>\n<div class=\"callout math\">\n\\[ h(t \\mid x) = h_0(t)\\, e^{\\beta_1 x_1 + \\dots + \\beta_p x_p}. \\]\n<p>The baseline \\(h_0(t)\\) is left unspecified; only the \\(\\beta\\)s are estimated. For a yes/no covariate, \\(e^{\\beta}\\) is the <strong>hazard ratio</strong>: \\(\\beta = 0.693\\) gives \\(e^{0.693} = 2\\), double the instantaneous risk at every time; \\(\\beta = -0.693\\) gives 0.5, half the risk. The key assumption is that this ratio is constant over time (proportional hazards); crossing Kaplan-Meier curves are a warning sign.</p>\n</div>\n\n<div class=\"callout clinical\">\n<p><strong>Evaluating a survival model: the C-index.</strong> Take every pair of patients where the one with the shorter time actually had the event (a comparable pair). The pair is concordant if the model gave that patient the higher risk. Example: A died at 2 (risk 0.9), B died at 5 (0.6), C censored at 7 (0.7), D died at 10 (0.2). Comparable pairs: A-B, A-C, A-D, B-C, B-D (C-D is not, because C was censored first). Concordant: all except B-C. C-index \\(= 4/5 = 0.8\\). Like an AUC, 0.5 is chance and 1 is perfect ranking. Random survival forests and gradient-boosted survival models combine the trees of the previous lessons with these ideas.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"km-survival\"></div>\n\n<div class=\"callout exam\">\n<p><strong>Exercise (5 minutes).</strong> The widget starts with the treatment table above and a control group: 1d, 2d, 3d, 4c, 5d, 6d, 8d, 10c, 11d, 14d.</p>\n<ol>\n<li>Read the defaults. <strong>Expected:</strong> median survival 17 mo for treatment (6 deaths / 10) and 6 mo for control (8 deaths / 10); log-rank \\(\\chi^2 = 5.73\\), \\(p = 0.017\\).</li>\n<li>In the control table, untick <em>died</em> for patient 1 (time 1), making them censored. <strong>Expected:</strong> control median rises to 8 mo (7 deaths / 10); \\(\\chi^2\\) falls to about 4.80, \\(p \\approx 0.028\\).</li>\n</ol>\n<p><strong>Interpretation:</strong> turning one early death into a censoring makes the control group look a little better and the difference a little less certain. How censoring is recorded matters, which is why follow-up rules must be fixed before the data are seen.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Three slips. (1) Computing survival as (alive at the end) / (all patients), which ignores censoring. (2) Reading the median as the time when half the patients have died in the raw count; it is where the Kaplan-Meier curve crosses 0.5. (3) Reading a hazard ratio of 2 as \"twice as likely to die overall\"; it is twice the instantaneous rate at each time.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: Greenwood's formula and when log-rank is weak</summary>\n<p>The variance of \\(\\hat S(t)\\) is estimated by Greenwood's formula, \\(\\hat S(t)^2 \\sum_{t_j \\le t} d_j / [n_j(n_j - d_j)]\\), which gives the confidence bands drawn around published curves; they widen at late times where few patients remain at risk. The log-rank test weights all event times equally, so it is most powerful when hazards are proportional and can miss curves that cross.</p>\n</details>\n",
      "keyPoints": [
        "Censored patients count as at risk until their censoring time; never drop them or count them as deaths",
        "Kaplan-Meier: S(t) = Π (1 − d/n) over event times up to t; the curve drops only at events",
        "Median survival is the first time the Kaplan-Meier curve reaches 0.5 or below (17 months in the worked table)",
        "The log-rank test compares observed with expected deaths in each group over time; it gives a χ² with 1 degree of freedom",
        "Cox model: h(t | x) = h₀(t) e^{βx}; e^β is the hazard ratio, constant over time under proportional hazards",
        "The C-index is the fraction of comparable pairs the model ranks correctly; 0.5 is chance",
        "No 1400 to 1404 exam question tests survival analysis directly"
      ],
      "videos": [
        {
          "id": "Wo9RNcHM_bs",
          "note": "Kaplan-Meier curves and censoring, computed step by step."
        },
        {
          "id": "rRYfWAsG4RI",
          "note": "The log-rank test for comparing two survival curves."
        },
        {
          "id": "1Z8C0pAi_Cs",
          "note": "The Cox proportional-hazards model and how to read a hazard ratio."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Twenty patients are at risk; 2 die in month 1, so S(1) = 0.9. In month 2, 18 are at risk and 3 die. What is S(2)?",
          "answer": 0.75,
          "tolerance": 0.001,
          "explain": "\\(S(2) = 0.9 \\times (1 - 3/18) = 0.9 \\times 0.833 = 0.75\\)."
        },
        {
          "type": "mcq",
          "q": "How does the Kaplan-Meier method treat a patient censored at month 7?",
          "options": [
            "As a death at month 7",
            "As if they were never in the study",
            "As at risk up to month 7, then removed from the risk set",
            "As alive at the end of the study"
          ],
          "answer": 2,
          "explain": "They contribute to every risk set up to month 7 and then leave without causing a drop in the curve."
        },
        {
          "type": "numeric",
          "q": "A Cox model has coefficient β = 0.693 for smoking. What is the hazard ratio for smokers versus non-smokers?",
          "answer": 2,
          "tolerance": 0.01,
          "explain": "\\(e^{0.693} \\approx 2\\): smokers have twice the instantaneous event rate at every time, if hazards are proportional."
        },
        {
          "type": "tf",
          "q": "The median survival is the first time at which the Kaplan-Meier curve reaches 0.5 or below.",
          "answer": true,
          "explain": "That is the standard definition, and the widget's 'Median survival' card uses it."
        },
        {
          "type": "numeric",
          "q": "A survival model ranks 9 of 12 comparable patient pairs correctly. What is its C-index?",
          "answer": 0.75,
          "tolerance": 0.001,
          "explain": "\\(9/12 = 0.75\\); 0.5 would be chance ranking."
        }
      ],
      "examQuestions": []
    }
  ],
  "flashcards": [
    {
      "id": "m04-f01",
      "topics": [
        "ALG-01"
      ],
      "front": "What slope does least squares give for a line through the origin, y = αx?",
      "back": "\\(\\alpha = \\sum x_i y_i / \\sum x_i^2\\). For x = (−1, 0, 2), y = (1, −1, 1): \\(\\alpha = (−1 + 0 + 2)/(1 + 0 + 4) = 1/5\\)."
    },
    {
      "id": "m04-f02",
      "topics": [
        "ALG-01"
      ],
      "front": "Which models can be fitted by linear regression?",
      "back": "Any model linear in its <em>parameters</em>: \\(y = \\alpha_1 f_1(x) + \\alpha_2 f_2(x) + \\dots\\) with fixed functions \\(f_j\\) (squares, sines, logs). \\(y = e^{wx}\\) is not."
    },
    {
      "id": "m04-f03",
      "topics": [
        "ALG-01"
      ],
      "front": "Ridge versus ordinary least squares: bias and variance?",
      "back": "Ridge adds \\(\\lambda\\|\\mathbf w\\|^2\\), shrinking the weights: slightly <strong>more bias, less variance</strong>."
    },
    {
      "id": "m04-f04",
      "topics": [
        "ALG-02"
      ],
      "front": "Logistic regression: how do you get P(y = 1 | x) from weights w?",
      "back": "\\(z = \\mathbf w^\\top \\mathbf x\\), then \\(P = e^{z}/(1 + e^{z}) = 1/(1 + e^{-z})\\). The sigmoid turns the linear score into a probability; \\(e^{w_j}\\) is the odds ratio for feature j."
    },
    {
      "id": "m04-f05",
      "topics": [
        "ALG-04"
      ],
      "front": "When do Gaussian class models give a linear decision boundary?",
      "back": "Only when the classes share one covariance matrix (LDA). Different covariances, even diagonal or proportional ones, give a quadratic boundary (QDA)."
    },
    {
      "id": "m04-f06",
      "topics": [
        "ALG-04"
      ],
      "front": "Naive Bayes: the assumption and the decision rule?",
      "back": "Features are conditionally independent <strong>given the class</strong>; predict the class with the largest \\(P(y)\\prod_j P(x_j \\mid y)\\). It is optimal when that assumption holds. Never forget the prior."
    },
    {
      "id": "m04-f07",
      "topics": [
        "ALG-03"
      ],
      "front": "kNN: how does k move bias and variance? What else must you do?",
      "back": "Small k (1-NN): low bias, high variance, zero training error. Large k: smoother, more bias. Tune k by cross-validation and scale the features, since distances depend on units."
    },
    {
      "id": "m04-f08",
      "topics": [
        "ALG-05"
      ],
      "front": "SVM: how do you get w and b from the multipliers α?",
      "back": "\\(\\mathbf w = \\sum_i \\alpha_i y_i \\mathbf x_i\\) over the support vectors (\\(\\alpha_i &gt; 0\\)); \\(b = y_s - \\mathbf w \\cdot \\mathbf x_s\\) for any support vector s."
    },
    {
      "id": "m04-f09",
      "topics": [
        "ALG-05"
      ],
      "front": "What reduces SVM overfitting, and what do many support vectors signal?",
      "back": "Slack variables (soft margin) with a sensible, smaller C, and a simpler kernel. Many support vectors relative to n (20 of 25) signal overfitting or heavy overlap: the leave-one-out bound is #SV/n."
    },
    {
      "id": "m04-f10",
      "topics": [
        "ALG-05"
      ],
      "front": "What is the kernel trick?",
      "back": "Replace every dot product \\(\\mathbf x \\cdot \\mathbf z\\) with \\(k(\\mathbf x, \\mathbf z)\\), the dot product in a larger feature space, so a linear SVM draws curved boundaries. A valid kernel's matrix must be positive semi-definite (Mercer)."
    },
    {
      "id": "m04-f11",
      "topics": [
        "ALG-06"
      ],
      "front": "Entropy, Gini and information gain?",
      "back": "\\(H = -\\sum p\\log_2 p\\), \\(G = 1 - \\sum p^2\\) (0 when pure, max at 50/50). IG = parent H − size-weighted child H. 4 good / 6 bad: H ≈ 0.971 bits."
    },
    {
      "id": "m04-f12",
      "topics": [
        "ALG-06"
      ],
      "front": "Which tree policy causes overfitting, and how is it prevented?",
      "back": "Growing until every leaf is pure. Prevent with a maximum depth, a minimum leaf size, or pruning (optimistic: compare training errors; pessimistic: penalise each leaf)."
    },
    {
      "id": "m04-f13",
      "topics": [
        "ALG-06"
      ],
      "front": "What is One-R?",
      "back": "One rule on one feature: map each value to its majority class and keep the feature with the fewest training errors. The easiest classifier for a clinician to memorise."
    },
    {
      "id": "m04-f14",
      "topics": [
        "ALG-07"
      ],
      "front": "What does averaging many trees (bagging) do to bias and variance?",
      "back": "Variance falls to \\(\\rho v + (1-\\rho)v/B\\); bias stays the same. Random forests lower the correlation \\(\\rho\\) by offering only ~√p random features at each split."
    },
    {
      "id": "m04-f15",
      "topics": [
        "ALG-07"
      ],
      "front": "Which ensemble trains each model on a random subset of the data?",
      "back": "Bagging: each model gets a bootstrap sample (n draws with replacement, about 63.2% distinct records). Boosting re-weights, stacking learns a combiner, voting is only a combination rule."
    },
    {
      "id": "m04-f16",
      "topics": [
        "ALG-08"
      ],
      "front": "AdaBoost: vote weight and re-weighting?",
      "back": "\\(\\varepsilon\\) = weighted error, \\(\\alpha = \\tfrac12\\ln\\frac{1-\\varepsilon}{\\varepsilon}\\) (AdaBoost.M1: \\(\\ln\\frac{1-\\varepsilon}{\\varepsilon}\\), so \\(\\varepsilon = 0.1\\) gives ln 9). Misclassified weights × \\(e^{\\alpha}\\), correct × \\(e^{-\\alpha}\\), then normalise."
    },
    {
      "id": "m04-f17",
      "topics": [
        "ALG-08"
      ],
      "front": "AdaBoost with weak learners above 50% accuracy: what happens to training error?",
      "back": "It can be driven arbitrarily close to zero: error ≤ \\(\\exp(-2\\sum_t \\gamma_t^2)\\) with \\(\\gamma_t = 0.5 - \\varepsilon_t\\). The final model is a weighted vote; boosting mainly reduces bias."
    },
    {
      "id": "m04-f18",
      "topics": [
        "ALG-08"
      ],
      "front": "How does BKS fusion classify a test case?",
      "back": "Look up the cell for its pattern of base outputs and take class counts over the cell total: pattern (0,0,1) with 50 class-0 and 88 class-1 samples gives P(class 1) = 88/138 ≈ 0.64."
    },
    {
      "id": "m04-f19",
      "topics": [
        "ALG-09"
      ],
      "front": "Kaplan-Meier: formula and median survival?",
      "back": "\\(S(t) = \\prod_{t_j \\le t}(1 - d_j/n_j)\\) over event times; censored patients stay at risk until they leave. Median = first time S(t) ≤ 0.5."
    },
    {
      "id": "m04-f20",
      "topics": [
        "ALG-09"
      ],
      "front": "Cox model: what is the hazard ratio?",
      "back": "\\(h(t \\mid x) = h_0(t)e^{\\beta x}\\); the hazard ratio is \\(e^{\\beta}\\) (β = 0.693 gives 2), assumed constant over time (proportional hazards)."
    }
  ],
  "glossary": [
    {
      "term": "Sum of squared errors",
      "def": "The least-squares loss, Σ (yᵢ − ŷᵢ)²: the total of the squared vertical misses between the data and the fitted model. Linear regression chooses the parameters that make it smallest."
    },
    {
      "term": "Odds ratio",
      "def": "The factor by which the odds of the outcome multiply when a predictor rises by one unit; in logistic regression it equals e^w for that predictor's weight w."
    },
    {
      "term": "Generative model",
      "def": "A classifier that models how each class's data are distributed, p(x | y), together with the class priors, and classifies with Bayes' rule (LDA, QDA, Naive Bayes). Contrast: discriminative models such as logistic regression model P(y | x) directly."
    },
    {
      "term": "Laplace smoothing",
      "def": "Adding a small count (usually 1) to every cell of a Naive Bayes frequency table so that an unseen feature value does not force a probability of zero."
    },
    {
      "term": "Non-parametric model",
      "def": "A model whose complexity grows with the data instead of being fixed by a set number of parameters; kNN, which keeps every training case, is the standard example."
    },
    {
      "term": "Curse of dimensionality",
      "def": "With many features, data become sparse and distances between points become nearly equal, so distance-based methods such as kNN lose accuracy and need far more data."
    },
    {
      "term": "Support vector",
      "def": "A training point that lies on the SVM margin (or inside it, for a soft margin). Only support vectors have non-zero multipliers α, so only they determine the boundary."
    },
    {
      "term": "Slack variable",
      "def": "In a soft-margin SVM, ξᵢ ≥ 0 measures how far point i violates the margin; the penalty C Σ ξᵢ lets a few points be misclassified in exchange for a wider, more robust margin."
    },
    {
      "term": "Kernel function",
      "def": "A function k(x, z) that returns the dot product of x and z after a (possibly huge) feature mapping, without computing the mapping; for example (1 + x·z)² or the RBF kernel exp(−γ‖x − z‖²)."
    },
    {
      "term": "Kernel trick",
      "def": "Replacing every dot product in an algorithm such as the SVM with a kernel function, so that a linear method learns a curved boundary in the original feature space."
    },
    {
      "term": "One-R",
      "def": "A one-rule classifier: for each feature map every value to its majority class, then keep the single feature whose rule makes the fewest training errors. Short enough to memorise and use at the bedside."
    },
    {
      "term": "Ensemble",
      "def": "A prediction combined from many models, for example by averaging, voting or a learned combiner; bagging, random forests, boosting and stacking are ensembles."
    },
    {
      "term": "Out-of-bag error",
      "def": "In bagging, the error measured on each record using only the models whose bootstrap sample did not include it (about 37% of them): a built-in validation estimate."
    },
    {
      "term": "Random forest",
      "def": "Bagged decision trees in which every split may choose only among a random subset of the features (often √p), which makes the trees less correlated and the average more accurate."
    },
    {
      "term": "Boosting",
      "def": "Training weak models one after another, each focused on the records the earlier ones got wrong, and combining them by a weighted vote; AdaBoost and gradient boosting are the main forms."
    },
    {
      "term": "Gradient boosting",
      "def": "Boosting in which each new tree is fitted to the residuals (the negative gradient of the loss) of the current ensemble and added with a small learning rate; XGBoost and LightGBM implement it."
    },
    {
      "term": "Behavior-Knowledge Space",
      "def": "A classifier-fusion rule (BKS): a lookup table that counts, for every pattern of base-classifier outputs, how many training samples of each class produced it; a test case is assigned the most frequent class in its pattern's cell."
    },
    {
      "term": "Censoring",
      "def": "Incomplete follow-up in survival data: the patient was event-free until a known time, after which the outcome is unknown (study ended, lost to follow-up)."
    },
    {
      "term": "Log-rank test",
      "def": "A test of whether two or more survival curves differ: at each event time it compares observed with expected deaths in each group and sums the differences into a χ² statistic."
    },
    {
      "term": "Hazard ratio",
      "def": "The ratio of the instantaneous event rates (hazards) of two groups; in a Cox model it is e^β for a covariate with coefficient β and is assumed constant over time."
    }
  ],
  "cheatsheet": "<h3>Regression</h3>\n<ul>\n<li>Least squares minimises \\(\\sum (y_i - \\hat y_i)^2\\). Through the origin: \\(\\alpha = \\sum xy / \\sum x^2\\). With intercept: \\(b = \\operatorname{cov}(x, y)/\\operatorname{var}(x)\\), \\(a = \\bar y - b\\bar x\\).</li>\n<li>\"Linear regression\" = linear in the parameters. Ridge: more bias, less variance.</li>\n<li>Logistic: \\(P(y=1 \\mid \\mathbf x) = e^{z}/(1+e^{z})\\), \\(z = \\mathbf w^\\top\\mathbf x\\); odds ratio \\(e^{w_j}\\). \\(1/(1+e^{z})\\) is \\(P(y = 0)\\).</li>\n</ul>\n<h3>Bayes classifiers and kNN</h3>\n<ul>\n<li>Predict the class with the largest prior × likelihood. Equal covariances: linear boundary (LDA); different: quadratic (QDA).</li>\n<li>Naive Bayes: \\(P(y)\\prod_j P(x_j \\mid y)\\); optimal when features are independent given the class; Laplace smoothing avoids zeros.</li>\n<li>kNN: lazy, non-parametric; 1-NN = low bias, high variance, zero training error; tune k; scale features; boundaries non-linear; also estimates densities.</li>\n</ul>\n<h3>SVM and kernels</h3>\n<ul>\n<li>\\(\\mathbf w = \\sum \\alpha_i y_i \\mathbf x_i\\), \\(b = y_s - \\mathbf w\\cdot\\mathbf x_s\\); only support vectors (\\(\\alpha &gt; 0\\)) matter; margin width \\(2/\\|\\mathbf w\\|\\).</li>\n<li>Against overfitting: slack variables, sensible C, simpler kernel. Many SVs relative to n suggests overfitting.</li>\n<li>Kernel trick: replace \\(\\mathbf x\\cdot\\mathbf z\\) by \\(k(\\mathbf x,\\mathbf z)\\); polynomial \\((1+\\mathbf x\\cdot\\mathbf z)^d\\), RBF \\(e^{-\\gamma\\|\\mathbf x-\\mathbf z\\|^2}\\); kernel matrix must be PSD.</li>\n</ul>\n<h3>Trees and ensembles</h3>\n<table class=\"data\">\n<thead><tr><th>Idea</th><th>Formula or rule</th></tr></thead>\n<tbody>\n<tr><td>Entropy / Gini</td><td>\\(-\\sum p\\log_2 p\\) / \\(1-\\sum p^2\\)</td></tr>\n<tr><td>Information gain</td><td>H(parent) − Σ (n_c/n) H(child)</td></tr>\n<tr><td>Bagging</td><td>Bootstrap samples (≈63.2% distinct), average; variance \\(\\rho v + (1-\\rho)v/B\\)</td></tr>\n<tr><td>Random forest</td><td>Bagging + ~√p random features per split</td></tr>\n<tr><td>AdaBoost</td><td>\\(\\alpha = \\tfrac12\\ln\\frac{1-\\varepsilon}{\\varepsilon}\\) (M1: no ½); hard cases up-weighted; weighted vote</td></tr>\n<tr><td>BKS fusion</td><td>Class count / cell total for the observed output pattern</td></tr>\n</tbody>\n</table>\n<h3>Survival</h3>\n<ul>\n<li>Kaplan-Meier \\(S(t) = \\prod (1 - d_j/n_j)\\); censored patients stay at risk until censored; median = first t with \\(S \\le 0.5\\).</li>\n<li>Log-rank: observed versus expected deaths, χ² with 1 df. Cox: hazard ratio \\(e^{\\beta}\\), constant over time.</li>\n</ul>\n",
  "answerGuides": {
    "1400-053": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "Averaging many trees (bagging, random forests) reduces variance",
        "The average of models with the same expected prediction has the same expectation, so bias is essentially unchanged",
        "Variance of an average of B models with variance v and correlation ρ: ρv + (1 − ρ)v/B",
        "Random forests decorrelate the trees (random feature subsets) to lower ρ and so the variance"
      ],
      "model": "<p><strong>D (decreased variance) is correct.</strong> Deep decision trees are low-bias, high-variance models: a slightly different sample of patients produces a quite different tree. Averaging the outputs of many trees trained on bootstrap samples (bagging) keeps their average prediction about the same, so bias is essentially unchanged, but cancels much of their individual fluctuation. For \\(B\\) models each with variance \\(v\\) and pairwise correlation \\(\\rho\\), the variance of the average is \\(\\rho v + \\tfrac{1 - \\rho}{B}v\\); with \\(v = 1\\), \\(\\rho = 0.3\\) and \\(B = 10\\) that is \\(0.3 + 0.07 = 0.37\\), down from 1. Random forests also give each split a random subset of features so that the trees are less correlated (smaller \\(\\rho\\)).</p>\n<p><strong>A</strong> and <strong>B</strong>: averaging does not change bias much in either direction (boosting, a different ensemble method, is the one aimed mainly at bias). <strong>C</strong> is the opposite of what averaging does.</p>",
      "mistakes": [
        "Confusing bagging (reduces variance) with boosting (mainly reduces bias)",
        "Thinking averaging improves every component of the error"
      ],
      "lessons": [
        "m03-l05",
        "m04-l09"
      ]
    },
    "1400-055": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Ridge shrinks coefficients towards zero compared with ordinary least squares",
        "Shrinkage is a systematic pull, so bias increases",
        "The estimates fluctuate less between samples, so variance decreases",
        "Larger bias, smaller variance (option B); with a well-chosen λ the total error falls"
      ],
      "model": "<p><strong>B is correct.</strong> Ordinary least squares is unbiased (under the usual assumptions) but can have high variance, especially with many or correlated predictors. Ridge adds \\(\\lambda\\sum w_j^2\\), which pulls every coefficient towards zero. That pull is a systematic error, so bias increases; in exchange the coefficients vary much less from sample to sample, so variance decreases. The one-feature formula shows it: ridge gives \\(\\sum x_iy_i/(\\sum x_i^2 + \\lambda)\\), a shrunken version of the least-squares slope \\(\\sum x_iy_i/\\sum x_i^2\\). With a well-chosen \\(\\lambda\\) the fall in variance outweighs the added bias and expected test error drops, just as \\(0.8\\,\\bar{x}\\) beat \\(\\bar{x}\\) in lesson m03-l05.</p>\n<p><strong>A</strong> and <strong>D</strong> wrongly claim a larger variance. <strong>C</strong> also claims a smaller bias; shrinking an unbiased estimator cannot reduce its bias.</p>",
      "mistakes": [
        "Thinking regularization improves both bias and variance",
        "Forgetting that ordinary least squares is the unbiased baseline"
      ],
      "lessons": [
        "m03-l07"
      ]
    },
    "1400-056": {
      "correct": 0,
      "keyPoints": [
        "Slack variables ξᵢ give the soft-margin SVM: some points may violate the margin",
        "Allowing violations yields a wider, simpler margin that is not bent by noisy points",
        "The penalty C controls the trade-off; a very small C goes too far and underfits",
        "Normalising features helps optimisation and fairness of distances, not overfitting as such",
        "A polynomial kernel increases model flexibility and so tends to increase overfitting"
      ],
      "model": "<p><strong>A (slack variables) is correct.</strong> The hard-margin SVM insists that every training point lies outside the margin, so a single mislabelled or outlying patient can force a narrow, contorted boundary: overfitting. The soft-margin SVM adds slack variables \\(\\xi_i \\ge 0\\):</p>\n\\[ \\min_{w,b,\\xi}\\ \\tfrac12\\lVert w\\rVert^2 + C\\sum_i \\xi_i \\quad \\text{s.t. } y_i(w^\\top x_i + b) \\ge 1 - \\xi_i . \\]\n<p>Now the optimiser can let a few points sit inside the margin (or even be misclassified) in exchange for a wider margin, which generalises better.</p>\n<ul>\n<li><strong>B (penalty set very small)</strong>: decreasing \\(C\\) does regularise, but \"very small\" makes violations almost free, so the model ignores the data and underfits. The question wants the standard tool, and \"very small\" signals an extreme setting rather than a fix. This option is the main source of ambiguity, but A is the textbook answer.</li>\n<li><strong>C (normalising the data)</strong>: good practice (it stops one feature dominating the distances) but it does not, by itself, control model complexity.</li>\n<li><strong>D (polynomial kernel)</strong>: maps data into a richer feature space; this increases capacity and the risk of overfitting.</li>\n</ul>",
      "mistakes": [
        "Picking the polynomial kernel because it 'handles harder data'",
        "Thinking any smaller C is always better: too small underfits"
      ],
      "lessons": [
        "m04-l06"
      ]
    },
    "1400-057": {
      "correct": 3,
      "keyPoints": [
        "A tree grown until every leaf is pure memorises the training data",
        "Pure leaves give zero training error but high variance: classic overfitting",
        "Pruning, minimum samples per leaf and maximum depth all limit tree complexity",
        "The question asks which policy does NOT help"
      ],
      "model": "<p><strong>D (ensuring each node is pure) is correct</strong>, because it is the policy that does <em>not</em> reduce overfitting. Forcing every leaf to contain a single label means the tree keeps splitting until it has isolated every training case, including noise and mislabelled records. Training error becomes zero while test error rises.</p>\n<ul>\n<li><strong>A (pruning)</strong>: removes branches that do not improve validation performance, reducing complexity.</li>\n<li><strong>B (minimum samples per leaf)</strong>: stops splits that would create tiny leaves fitted to one or two patients.</li>\n<li><strong>C (maximum depth)</strong>: caps the number of questions the tree may ask, limiting complexity.</li>\n</ul>\n<p>All three are early-stopping or post-pruning controls; purity is the opposite of a control.</p>",
      "mistakes": [
        "Reading the question as 'which helps' and picking pruning",
        "Believing pure leaves are always desirable because they look accurate"
      ],
      "lessons": [
        "m04-l08"
      ]
    },
    "1400-058": {
      "correct": 3,
      "keyPoints": [
        "Support vectors are the training points lying on the margin, yᵢ(wᵀxᵢ + b) = 1",
        "Adding one point can change the whole solution (retraining from scratch)",
        "In a degenerate arrangement all points can lie on the two margin lines",
        "So the maximum possible number of support vectors is the total, m + 1"
      ],
      "model": "<p><strong>D (m + 1) is correct.</strong> The question asks for the <em>maximum possible</em> number, so we look for the worst case. After the new point is added the SVM is retrained from scratch, and the new point may lie inside the old margin, so the old solution is no longer feasible and the boundary can move and rotate. Nothing stops the new maximum-margin boundary from having every training point exactly on one of its two margin lines \\(w^\\top x + b = \\pm 1\\). For example, if all positive points are collinear on one line and all negative points are collinear on a parallel line, and the new point makes those two parallel lines the margin, every one of the \\(m+1\\) points touches the margin. Under the usual definition (a support vector is a point on the margin) that gives \\(m+1\\) support vectors.</p>\n<ul>\n<li><strong>A (2)</strong> would be true only if the new point were outside the old margin, in which case nothing changes. It is the minimum, not the maximum.</li>\n<li><strong>B (3)</strong>: \\(d+1 = 3\\) is the number of nonzero multipliers needed in general position in 2-D, but the question allows degenerate configurations.</li>\n<li><strong>C (m)</strong>: forgets the new point itself, which can also be on the margin.</li>\n</ul>\n<p>Ambiguity note: if \"support vector\" is defined strictly as a point with \\(\\alpha_i > 0\\), a 2-D solution can often be written with at most three nonzero multipliers. The exam (adapted from a well-known machine-learning course question) uses the geometric definition, so m + 1 is the intended answer.</p>",
      "mistakes": [
        "Answering 3 by assuming points are in general position",
        "Answering 2 by assuming the new point cannot affect the solution"
      ],
      "lessons": [
        "m04-l06"
      ]
    },
    "1400-060": {
      "correct": 1,
      "confidence": "low",
      "keyPoints": [
        "A valid kernel matrix K_ij = k(x_i, x_j) = φ(x_i)ᵀφ(x_j) is symmetric and positive semidefinite",
        "It need not be invertible (repeated or dependent points give eigenvalue 0)",
        "Its entries can be negative (linear kernel on opposite vectors)",
        "As printed, option C (at least one non-negative eigenvalue) is also true, so the item is flawed; B is the intended defining property"
      ],
      "model": "<p><strong>B: symmetric is our answer, with a flaw noted below.</strong> A valid (Mercer) kernel is an inner product of feature vectors, \\(k(x, y) = \\varphi(x)^{\\mathsf T}\\varphi(y) = k(y, x)\\), so every kernel matrix \\(K_{ij} = k(x_i, x_j)\\) is symmetric. It is also positive semidefinite: all eigenvalues are \\(\\ge 0\\).</p>\n<p><strong>Why A and D are wrong.</strong> Invertibility fails whenever points are repeated or linearly dependent: the linear kernel on (1, 0), (0, 1), (1, 1) has eigenvalues 3, 1 and 0. Positive entries are not required: the linear kernel gives \\(k((1, 0), (-1, 0)) = -1\\).</p>\n<p><strong>The flaw: option C.</strong> \"Has at least one non-negative eigenvalue\" is also true as worded, because a PSD matrix has <em>all</em> eigenvalues non-negative, so certainly at least one. Two options are therefore true. Option C looks like a weakened version of the real property (\"all eigenvalues non-negative\") and is not what characterises a kernel matrix, so B is the more defensible single answer. The original exam paper prints option C with this same wording and no answer key exists, so the item cannot be certified; B is recorded as the accepted best single answer.</p>",
      "mistakes": [
        "Assuming a kernel matrix must be invertible",
        "Assuming kernel values are similarities that must be positive",
        "Not noticing that 'at least one non-negative eigenvalue' is implied by PSD"
      ],
      "lessons": [
        "m01-l07"
      ]
    },
    "1400-063": {
      "correct": 1,
      "keyPoints": [
        "Support vectors are the points on or inside the margin",
        "Leave-one-out error of an SVM is at most (#SV)/n",
        "Here the bound is 20/25 = 0.8: no guarantee of good generalisation",
        "A large fraction of support vectors signals a complex, data-hugging boundary"
      ],
      "model": "<p><strong>B (the model is probably overfitted) is correct.</strong> An SVM's decision function is built only from its support vectors. When almost every training point (20 of 25, i.e., 80%) is a support vector, the model is essentially memorising the data rather than summarising it with a few boundary cases. A classical bound makes this concrete: the leave-one-out error is at most</p>\n\\[ \\frac{\\#\\text{SV}}{n} = \\frac{20}{25} = 0.8 , \\]\n<p>so we have no assurance of good test performance. In practice this pattern usually comes from too flexible a kernel (e.g., a very narrow RBF) fitting every point.</p>\n<ul>\n<li><strong>A (test accuracy will be acceptable)</strong>: the evidence points the other way; nothing guarantees it.</li>\n<li><strong>C (robust to outliers)</strong>: a model that depends on nearly every training point is sensitive to each of them, not robust.</li>\n<li><strong>D (none)</strong>: B is the standard interpretation.</li>\n</ul>\n<p>Note: with a soft margin and a very small C, many points can also fall inside a wide margin (underfitting). The exam's intended reading is overfitting.</p>",
      "mistakes": [
        "Thinking more support vectors means a 'better supported' model",
        "Ignoring the #SV/n generalisation bound"
      ],
      "lessons": [
        "m04-l06"
      ]
    },
    "1400-067": {
      "correct": 0,
      "keyPoints": [
        "If every weak learner has error εₜ < 0.5, AdaBoost's training error falls exponentially",
        "Bound: training error ≤ ∏ₜ 2√(εₜ(1−εₜ)) ≤ exp(−2Σₜγₜ²), with γₜ = 0.5 − εₜ",
        "Each round up-weights misclassified (hard) examples",
        "Learners are combined by a weighted vote with weights αₜ, not a simple average",
        "Boosting mainly reduces bias"
      ],
      "model": "<p><strong>A (training error can get arbitrarily close to zero) is correct.</strong> AdaBoost's key theorem: if each weak learner is even slightly better than chance, \\(\\varepsilon_t = 0.5 - \\gamma_t\\) with \\(\\gamma_t > 0\\), then</p>\n\\[ \\text{training error} \\le \\prod_t 2\\sqrt{\\varepsilon_t(1-\\varepsilon_t)} \\le \\exp\\!\\Big(-2\\sum_t \\gamma_t^2\\Big) , \\]\n<p>which goes to zero as rounds are added. Example: if every learner has accuracy 60% (\\(\\gamma = 0.1\\)), the bound after 200 rounds is \\(e^{-2 \\cdot 200 \\cdot 0.01} = e^{-4} \\approx 0.018\\).</p>\n<ul>\n<li><strong>B (focuses on easier samples)</strong>: reversed. Misclassified (hard) cases get their weights multiplied by \\(e^{\\alpha_t}\\), so later learners concentrate on them.</li>\n<li><strong>C (simple averaging)</strong>: the final classifier is \\(\\operatorname{sign}\\big(\\sum_t \\alpha_t h_t(x)\\big)\\), a <em>weighted</em> vote with \\(\\alpha_t = \\tfrac12\\ln\\frac{1-\\varepsilon_t}{\\varepsilon_t}\\). Simple averaging is bagging.</li>\n<li><strong>D (variance increases)</strong>: boosting is primarily a bias-reduction method; it is not characterised by a rise in variance with more learners (in practice test error often keeps falling even after training error reaches zero).</li>\n</ul>",
      "mistakes": [
        "Mixing up AdaBoost re-weighting (hard cases up) with bagging's equal-weight resampling",
        "Thinking AdaBoost averages its learners equally"
      ],
      "lessons": [
        "m04-l10"
      ]
    },
    "1400-069": {
      "correct": 2,
      "keyPoints": [
        "w = Σ αᵢ yᵢ xᵢ over the training points",
        "w = 0.25(+1)(1,3) + 0.25(−1)(3,1) = (−0.5, 0.5)",
        "For a support vector, yᵢ(wᵀxᵢ + b) = 1, which gives b",
        "wᵀ(1,3) = 1, so 1(1 + b) = 1 and b = 0",
        "Check: Σαᵢyᵢ = 0 and point 2 also satisfies the margin equation"
      ],
      "model": "<p><strong>C: \\(w = (-0.5,\\ 0.5)\\), \\(b = 0\\).</strong></p>\n<p><strong>Step 1: weights from the dual.</strong> The SVM dual solution gives \\(w = \\sum_i \\alpha_i y_i x_i\\). Only points with \\(\\alpha_i > 0\\) contribute, here the first two:</p>\n\\[ w = 0.25\\cdot(+1)\\cdot(1,3) + 0.25\\cdot(-1)\\cdot(3,1) = (0.25,\\ 0.75) - (0.75,\\ 0.25) = (-0.5,\\ 0.5). \\]\n<p><strong>Step 2: sanity check.</strong> The dual constraint \\(\\sum_i \\alpha_i y_i = 0\\): \\(0.25 - 0.25 = 0\\). Good.</p>\n<p><strong>Step 3: bias.</strong> Points with \\(\\alpha_i > 0\\) are support vectors, so they lie on the margin: \\(y_i(w^\\top x_i + b) = 1\\). For point 1: \\(w^\\top x_1 = (-0.5)(1) + (0.5)(3) = -0.5 + 1.5 = 1\\), so \\(1\\cdot(1 + b) = 1\\), giving \\(b = 0\\).</p>\n<p><strong>Step 4: check with point 2.</strong> \\(w^\\top x_2 = (-0.5)(3) + (0.5)(1) = -1.5 + 0.5 = -1\\); then \\(y_2(w^\\top x_2 + b) = (-1)(-1 + 0) = 1\\). Consistent.</p>\n<p>The boundary is \\(-0.5x_1 + 0.5x_2 = 0\\), i.e., the line \\(x_2 = x_1\\), with (1,3) above it (positive) and (3,1) below (negative), as expected by symmetry.</p>\n<ul>\n<li><strong>A</strong> has the sign of \\(w\\) flipped: it would classify (1,3) as negative.</li>\n<li><strong>B, D</strong>: with \\(b = 1\\), point 1 would give \\(1 + 1 = 2 \\ne 1\\), so it would not lie on the margin.</li>\n</ul>",
      "mistakes": [
        "Forgetting the label yᵢ in w = Σαᵢyᵢxᵢ, which flips the sign",
        "Solving for b with wᵀx + b = 0 instead of the margin condition = ±1"
      ],
      "lessons": [
        "m04-l06"
      ]
    },
    "1400-072": {
      "correct": null,
      "disputed": true,
      "confidence": "low",
      "keyPoints": [
        "Method: z = wᵀx, then P(y = 1 | x) = e^z/(1 + e^z) = 1/(1 + e^−z)",
        "With the transcribed input x = (1, 0, 1): z = 2 + 0 + 3 = 5, P = e⁵/(1 + e⁵) ≈ 0.993, which matches no option",
        "The original 1400 paper prints the input with a Persian comma inside it, so it can be read as several different vectors",
        "Readings such as (1, 1, 0) give z = 1 (option B, e/(1 + e)); (0, 1, 1) gives z = 2 (option D, e²/(1 + e²)): no unique key",
        "1/(1 + e^z) is P(y = 0), never P(y = 1)"
      ],
      "model": "<p><strong>Source-disputed: the input vector is printed ambiguously in the original paper, so no unique key can be established. This item is excluded from scoring.</strong></p>\n<p><strong>The method (what the exam tests).</strong> Logistic regression gives \\(P(y=1\\mid x) = \\sigma(z) = \\dfrac{e^{z}}{1+e^{z}} = \\dfrac{1}{1+e^{-z}}\\) with \\(z = w^\\top x\\). Check whether the first weight is a bias paired with a constant input 1; here \\(w\\) and \\(x\\) have the same length, so just take the dot product.</p>\n<p><strong>With the transcribed numbers</strong> \\(w = (2, -1, 3)\\), \\(x = (1, 0, 1)\\):</p>\n\\[ z = (2)(1) + (-1)(0) + (3)(1) = 5, \\qquad P(y=1\\mid x) = \\frac{e^5}{1+e^5} \\approx 0.993 , \\]\n<p>which is none of the options: A \\(1/(1+e) = \\sigma(-1) \\approx 0.269\\); B \\(e/(1+e) = \\sigma(1) \\approx 0.731\\); C \\(e/(1+e^2) \\approx 0.325\\) (not a sigmoid value); D \\(e^2/(1+e^2) = \\sigma(2) \\approx 0.881\\).</p>\n<p><strong>Why it is disputed.</strong> In the original 1400 paper the weight vector is clear, (2, −1, 3), but the input is typeset with a Persian comma inside the parentheses, mixing right-to-left and left-to-right order. Different readings give different answers: \\(x = (1, 1, 0)\\) gives \\(z = 1\\) and option B; \\(x = (0, 1, 1)\\) gives \\(z = 2\\) and option D. Neither reading can be confirmed, so no option is scored. If a corrected version appears, compute \\(z\\) and write \\(e^{z}/(1+e^{z})\\).</p>",
      "mistakes": [
        "Using 1/(1 + e^z) instead of 1/(1 + e^−z), which gives P(y = 0)",
        "Arithmetic slips in the dot product (a zero input removes its weight)"
      ],
      "lessons": [
        "m04-l02"
      ]
    },
    "1400-074": {
      "correct": 0,
      "keyPoints": [
        "Trees split on one feature at a time with thresholds or category tests",
        "Splits are invariant to monotone rescaling, so no normalisation is needed",
        "Trees handle numeric and categorical features together",
        "Perceptron needs numeric, comparably scaled inputs; Naive Bayes needs a distribution model per feature type"
      ],
      "model": "<p><strong>A (decision tree) is correct.</strong> A tree asks questions such as \"age &gt; 65?\" or \"smoker = yes?\", one feature at a time. Changing the unit of a feature (mg/dL to mmol/L) just moves the threshold, so scale does not matter, and categorical and numeric features can be mixed freely. Clinical records, with lab values, binary symptoms and categorical diagnoses side by side, are the textbook case.</p>\n<ul>\n<li><strong>B (perceptron)</strong>: computes \\(w^\\top x\\); features on large scales dominate, so it needs numeric encoding and scaling.</li>\n<li><strong>C (Naive Bayes)</strong>: can be adapted (Gaussian for numeric, multinomial for categorical), but it needs a separate likelihood model per feature type; it is not the natural fit.</li>\n<li><strong>D (none)</strong>: wrong, since trees fit well.</li>\n</ul>",
      "mistakes": [
        "Choosing Naive Bayes because it 'handles categorical data'",
        "Forgetting that tree splits are scale invariant"
      ],
      "lessons": [
        "m04-l08"
      ]
    },
    "1401-054": {
      "correct": 3,
      "keyPoints": [
        "Data (Q52-54 table): sour 3 good/1 bad, sweet 0 good/2 bad, salty 1 good/3 bad",
        "A depth-1 tree predicts the majority label in each branch: sour → good, sweet → bad, salty → bad",
        "TP = 3 (good sour dishes), FN = 1 (the good salty dish)",
        "Recall = TP/(TP+FN) = 3/4 = 0.75"
      ],
      "model": "<p><strong>D (0.75) is correct.</strong> The shared table (questions 52 to 54) lists Ali's opinion of 10 dishes by taste:</p>\n<table>\n<tr><th>Taste</th><th>Good</th><th>Bad</th><th>Total</th></tr>\n<tr><td>Sour</td><td>3</td><td>1</td><td>4</td></tr>\n<tr><td>Sweet</td><td>0</td><td>2</td><td>2</td></tr>\n<tr><td>Salty</td><td>1</td><td>3</td><td>4</td></tr>\n<tr><td>Total</td><td>4</td><td>6</td><td>10</td></tr>\n</table>\n<p><strong>Step 1: build the stump.</strong> A tree of height 1 splits once on taste and each leaf predicts its majority label: sour \\(\\to\\) good (3 vs 1), sweet \\(\\to\\) bad (0 vs 2), salty \\(\\to\\) bad (1 vs 3).</p>\n<p><strong>Step 2: confusion counts</strong> (good = positive). True positives: good dishes predicted good = the 3 good sour dishes. False negatives: good dishes predicted bad = the 1 good salty dish. (False positives = 1, the bad sour dish; true negatives = 2 + 3 = 5.)</p>\n\\[ \\text{Recall} = \\frac{TP}{TP+FN} = \\frac{3}{3+1} = 0.75 . \\]\n<ul>\n<li><strong>A (0.25)</strong> is the false-negative rate \\(1/4\\).</li>\n<li><strong>B (0.80)</strong> is the training accuracy \\((3+5)/10\\).</li>\n<li><strong>C (0.65)</strong> matches no natural quantity here. (Precision is also \\(3/4 = 0.75\\); specificity is \\(5/6 \\approx 0.83\\).)</li>\n</ul>",
      "mistakes": [
        "Reporting accuracy (0.80) instead of recall",
        "Forgetting that each leaf predicts its majority class, so the good salty dish becomes a false negative"
      ],
      "lessons": [
        "m04-l08"
      ]
    },
    "1401-055": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Log-ratio of two Gaussians contains −½ xᵀ(Σ1⁻¹ − Σ0⁻¹)x",
        "The quadratic term vanishes only if Σ1 = Σ0 (LDA): linear boundary",
        "Different covariances, even diagonal or proportional, give a quadratic boundary (QDA)",
        "Priors and means shift the boundary but do not bend it"
      ],
      "model": "<p><strong>C is correct: the two covariance matrices are exactly equal.</strong> The log posterior ratio of two Gaussian classes is</p>\n\\[ \\ln\\frac{p(x \\mid 1)P(1)}{p(x \\mid 0)P(0)} = -\\tfrac{1}{2}x^{\\mathsf T}(\\Sigma_1^{-1} - \\Sigma_0^{-1})x + x^{\\mathsf T}(\\Sigma_1^{-1}\\mu_1 - \\Sigma_0^{-1}\\mu_0) + \\text{const} \\]\n<p>The boundary sets this to zero. If \\(\\Sigma_1 = \\Sigma_0\\), the quadratic term cancels and the boundary is a hyperplane (LDA). Otherwise it is a quadratic surface (QDA).</p>\n<p><strong>Why the others are wrong.</strong> A: diagonal but different covariances leave terms in \\(x_i^2\\), e.g. two 1-D Gaussians with variances 1 and 4 give two thresholds. B: not always linear, as just shown. D: if \\(\\Sigma_1 = c\\,\\Sigma_0\\) with \\(c \\ne 1\\), the quadratic term is \\(-\\tfrac{1}{2}(1/c - 1)\\,x^{\\mathsf T}\\Sigma_0^{-1}x \\ne 0\\): with equal means the boundary is an ellipse. Only \\(c = 1\\), which is option C, removes it.</p>",
      "mistakes": [
        "Believing diagonal covariances are enough for linearity",
        "Thinking proportional covariances cancel (they do not unless the factor is 1)"
      ],
      "lessons": [
        "m01-l05"
      ]
    },
    "1401-060": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "Valid kernels are closed under sums, positive scaling and products",
        "A kernel must be symmetric: k(x, y) = k(y, x)",
        "k1(x, x) − k2(y, y) changes sign when x and y are swapped, so it is not symmetric",
        "Its diagonal k1(x, x) − k2(x, x) can also be negative, violating PSD"
      ],
      "model": "<p><strong>D: \\(k_1(x, x) - k_2(y, y)\\) cannot be a valid kernel.</strong> Swap the arguments: \\(k(y, x) = k_1(y, y) - k_2(x, x)\\), which differs from \\(k(x, y)\\) in general, so the function is not symmetric and its Gram matrix is not symmetric.</p>\n<p>Concrete check with \\(k_1 = k_2 =\\) the linear kernel, so \\(k(x, y) = \\|x\\|^2 - \\|y\\|^2\\). For \\(x = (1, 0)\\) and \\(y = (0, 2)\\): \\(k(x, y) = 1 - 4 = -3\\) but \\(k(y, x) = 3\\). On the points (1, 0), (0, 2), (1, 1) the Gram matrix is \\(\\begin{bmatrix} 0 & -3 & -1 \\\\ 3 & 0 & 2 \\\\ 1 & -2 & 0 \\end{bmatrix}\\), antisymmetric. (Also, with \\(k_2 = 2k_1\\) the diagonal \\(k(x, x) = -k_1(x, x)\\) is negative.)</p>\n<p><strong>Why the others are valid.</strong> A \\(k_1 + k_2\\): the sum of two PSD matrices is PSD (concatenate the feature maps). B \\(a k_1\\), \\(a > 0\\): scaling by a positive number keeps eigenvalues non-negative. C \\(k_1 k_2\\): the elementwise product of PSD matrices is PSD (Schur product theorem), corresponding to the feature map of all pairwise products.</p>",
      "mistakes": [
        "Thinking products of kernels are invalid",
        "Not checking symmetry first",
        "Assuming any expression built from kernels is a kernel"
      ],
      "lessons": [
        "m01-l07"
      ]
    },
    "1401-062": {
      "correct": 3,
      "keyPoints": [
        "The SVM solution depends only on its support vectors (αᵢ > 0)",
        "Points strictly outside the margin have αᵢ = 0; removing them leaves w and b unchanged",
        "SVM is discriminative, not generative",
        "Soft margin exists precisely for non-separable data",
        "The raw SVM output is a score, not a probability (Platt scaling is an add-on)"
      ],
      "model": "<p><strong>D is correct.</strong> In the soft-margin dual, \\(w = \\sum_i \\alpha_i y_i x_i\\), and by the KKT conditions every point strictly outside the margin (\\(y_i f(x_i) > 1\\)) has \\(\\alpha_i = 0\\). Those points contribute nothing to \\(w\\) or \\(b\\). If you delete them and retrain, the same solution still satisfies all the optimality conditions, so the boundary does not move.</p>\n<ul>\n<li><strong>A (generative)</strong>: generative models (Naive Bayes, Gaussian classifiers) model \\(p(x\\mid y)\\). The SVM directly finds a boundary: discriminative.</li>\n<li><strong>B (unusable if not linearly separable)</strong>: that describes the hard-margin SVM. The slack variables of the soft margin exist exactly so it can handle overlap.</li>\n<li><strong>C (probabilistic classifier)</strong>: the SVM outputs \\(\\operatorname{sign}(w^\\top x+b)\\); probabilities require an extra calibration step such as Platt scaling.</li>\n</ul>",
      "mistakes": [
        "Assigning the hard-margin limitation to the soft-margin SVM",
        "Calling SVM probabilistic because its score can be calibrated"
      ],
      "lessons": [
        "m04-l06"
      ]
    },
    "1401-063": {
      "correct": 3,
      "keyPoints": [
        "Priors: P(y=0) = 3/7, P(y=1) = 4/7",
        "Class 0: P(A=1) = 1/3, P(B=1) = 2/3, P(C=1) = 1/3; class 1: P(A=1) = 3/4, P(B=1) = 1/2, P(C=1) = 1/2",
        "(0,0,1): score₀ = 2/63 ≈ 0.032, score₁ = 1/28 ≈ 0.036 → class 1",
        "(1,1,1): score₀ = 2/63 ≈ 0.032, score₁ = 3/28 ≈ 0.107 → class 1"
      ],
      "model": "<p><strong>D (1, 1) is correct.</strong></p>\n<p><strong>Step 1: split by class.</strong> Class 0 rows: (0,0,1), (0,1,0), (1,1,0), so 3 rows. Class 1 rows: (0,0,1), (1,1,1), (1,0,0), (1,1,0), so 4 rows. Priors: \\(P(y=0) = 3/7\\), \\(P(y=1) = 4/7\\).</p>\n<p><strong>Step 2: per-feature likelihoods</strong> (count the 1s in each column within the class).</p>\n<table>\n<tr><th></th><th>P(A=1|y)</th><th>P(B=1|y)</th><th>P(C=1|y)</th></tr>\n<tr><td>y = 0</td><td>1/3</td><td>2/3</td><td>1/3</td></tr>\n<tr><td>y = 1</td><td>3/4</td><td>2/4 = 1/2</td><td>2/4 = 1/2</td></tr>\n</table>\n<p><strong>Step 3: test point (0,0,1).</strong> Use \\(P(A=0)\\), \\(P(B=0)\\), \\(P(C=1)\\):</p>\n\\[ y=0:\\ \\tfrac37 \\cdot \\tfrac23 \\cdot \\tfrac13 \\cdot \\tfrac13 = \\tfrac37\\cdot\\tfrac{2}{27} = \\tfrac{2}{63} \\approx 0.0317 \\qquad y=1:\\ \\tfrac47 \\cdot \\tfrac14 \\cdot \\tfrac12 \\cdot \\tfrac12 = \\tfrac{1}{28} \\approx 0.0357 \\]\n<p>\\(0.0357 > 0.0317\\), so class <strong>1</strong> (close, but no tie).</p>\n<p><strong>Step 4: test point (1,1,1).</strong></p>\n\\[ y=0:\\ \\tfrac37 \\cdot \\tfrac13 \\cdot \\tfrac23 \\cdot \\tfrac13 = \\tfrac{2}{63} \\approx 0.0317 \\qquad y=1:\\ \\tfrac47 \\cdot \\tfrac34 \\cdot \\tfrac12 \\cdot \\tfrac12 = \\tfrac{3}{28} \\approx 0.1071 \\]\n<p>Class <strong>1</strong> again. The answer is (1, 1).</p>\n<p>Note that (0,0,1) appears once in each class in the table, so a lookup of the exact pattern would tie; Naive Bayes does not look up the pattern, it multiplies per-feature probabilities, and the larger prior of class 1 tips the balance.</p>",
      "mistakes": [
        "Forgetting the priors 3/7 and 4/7",
        "Using P(feature = 1) when the test value is 0 (must use 1 − p)",
        "Declaring a tie for (0,0,1) because that exact row occurs once in each class"
      ],
      "lessons": [
        "m04-l04"
      ]
    },
    "1401-064": {
      "correct": 2,
      "keyPoints": [
        "Naive Bayes assumes p(x₁,…,xₙ|y) = ∏ p(xᵢ|y)",
        "When that conditional independence really holds, NB equals the Bayes-optimal classifier",
        "Marginal independence is a different condition and is neither necessary nor sufficient",
        "Zero correlation is weaker still (captures only linear dependence)"
      ],
      "model": "<p><strong>C (features conditionally independent given the label) is correct.</strong> Naive Bayes computes \\(P(y\\mid x) \\propto P(y)\\prod_i P(x_i\\mid y)\\). This equals the true posterior exactly when \\(P(x\\mid y) = \\prod_i P(x_i\\mid y)\\), i.e., when features are independent <em>within each class</em>. Then NB makes the Bayes-optimal decision (given correct probability estimates).</p>\n<ul>\n<li><strong>A (independent)</strong>: marginal independence is different. Two symptoms caused by the same disease are typically dependent overall but independent given the diagnosis; that is the case NB handles. Conversely, marginally independent features can be dependent given the class.</li>\n<li><strong>B (zero correlation)</strong>: correlation measures only linear dependence; it does not even imply independence.</li>\n<li><strong>D (zero mutual information between features)</strong>: that is marginal independence again (A in other words), not conditional independence.</li>\n</ul>",
      "mistakes": [
        "Treating 'independent' and 'conditionally independent given y' as the same",
        "Equating zero correlation with independence"
      ],
      "lessons": [
        "m04-l04"
      ]
    },
    "1401-065": {
      "correct": 0,
      "keyPoints": [
        "The 1-NN boundary is made of pieces of perpendicular bisectors (Voronoi cells): piecewise linear",
        "Linear separability of the data does not make the 1-NN boundary a single line",
        "kNN is non-parametric and lazy (no training phase beyond storing data)",
        "1-NN has zero training error, since each point is its own nearest neighbour (barring duplicates with conflicting labels)"
      ],
      "model": "<p><strong>A is the false statement.</strong> The 1-NN boundary is the set of points equidistant from the nearest training point of each class. It is assembled from segments of perpendicular bisectors between opposite-class pairs, a piecewise-linear, generally jagged curve. Even when the classes could be separated by a straight line, the 1-NN boundary follows the Voronoi structure of the nearest points and is usually not straight. (It is a single line only in special cases, such as one point per class.)</p>\n<ul>\n<li><strong>B (non-parametric)</strong>: true. There is no fixed set of parameters; the model is the data and grows with it.</li>\n<li><strong>C (no training phase)</strong>: true. kNN is a lazy learner: training just stores the data; the work happens at prediction time.</li>\n<li><strong>D (zero training error for 1-NN)</strong>: true, because each training point's nearest neighbour is itself (assuming no identical points with different labels).</li>\n</ul>",
      "mistakes": [
        "Thinking linearly separable data forces every classifier to a linear boundary",
        "Forgetting that the question asks for the FALSE statement"
      ],
      "lessons": [
        "m04-l05"
      ]
    },
    "1401-066": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "E(w) = Σ (yᵢ − e^(w xᵢ))²",
        "Chain rule: d/dw e^(w xᵢ) = xᵢ e^(w xᵢ)",
        "dE/dw = −2 Σ xᵢ e^(w xᵢ)(yᵢ − e^(w xᵢ)) = 0",
        "Rearranged: Σ xᵢ e^(2w xᵢ) = Σ xᵢ yᵢ e^(w xᵢ)"
      ],
      "model": "<p><strong>D: \\(\\sum x_i e^{2wx_i} = \\sum x_i y_i e^{wx_i}\\) is correct.</strong> The sum of squared errors is \\(E(w) = \\sum_i (y_i - e^{wx_i})^2\\). By the chain rule,</p>\n\\[ \\frac{dE}{dw} = \\sum_i 2\\,(y_i - e^{wx_i}) \\cdot \\big(-x_i e^{wx_i}\\big) = -2\\sum_i \\big(x_i y_i e^{wx_i} - x_i e^{2wx_i}\\big) \\]\n<p>Setting this to zero gives \\(\\sum_i x_i e^{2wx_i} = \\sum_i x_i y_i e^{wx_i}\\). The \\(e^{2wx_i}\\) comes from \\(e^{wx_i} \\times e^{wx_i}\\).</p>\n<p><strong>Numerical check.</strong> With \\(x = (0.5, 1, -0.3)\\), \\(y = (1.2, 3.1, 0.8)\\), \\(w = 0.9\\), a finite-difference derivative of E is −2.5558, and \\(2\\big(\\sum x e^{2wx} - \\sum x y e^{wx}\\big)\\) is also −2.5558.</p>\n<p><strong>Why the others are wrong.</strong> A writes \\(e^{wx_i}\\) where the product \\(e^{wx_i} \\cdot e^{wx_i} = e^{2wx_i}\\) belongs. B has an extra factor \\(x_i\\) on one side only, as if the inner derivative had been applied twice. C, \\(\\sum x_i y_i = \\sum x_i e^{wx_i}\\), is the linear-regression normal equation \\(\\sum x_i(y_i - \\hat y_i) = 0\\) with \\(\\hat y = e^{wx}\\) plugged in; it forgets that the derivative of \\(e^{wx}\\) is \\(x e^{wx}\\), not \\(x\\).</p>",
      "mistakes": [
        "Using the linear-model normal equation for a nonlinear model (option C)",
        "Writing e^(wx) instead of e^(2wx) after multiplying the two exponentials",
        "Dropping the inner derivative x e^(wx)"
      ],
      "lessons": [
        "m01-l08"
      ]
    },
    "1401-067": {
      "correct": 3,
      "keyPoints": [
        "The four points form XOR: same-class points sit on opposite corners",
        "No line separates XOR, so logistic regression and the perceptron misclassify at least 1 of 4",
        "3-NN: each point's 3 nearest include 2 adjacent opposite-class points, so every point is misclassified",
        "A quadratic kernel adds the feature x₁x₂, whose sign separates XOR perfectly: zero error"
      ],
      "model": "<p><strong>D (SVM with a quadratic kernel) is correct.</strong> Put the square's centre at the origin: circles at \\((-1,1)\\) and \\((1,-1)\\), pluses at \\((1,1)\\) and \\((-1,-1)\\). This is the XOR pattern.</p>\n<ul>\n<li><strong>Logistic regression and perceptron (A, B)</strong> are linear classifiers. No straight line puts both pluses on one side and both circles on the other, so the best they can do is 3 of 4 correct (25% error), and the perceptron never converges.</li>\n<li><strong>3-NN (C)</strong>: for any point, the two adjacent corners (distance 2) are the opposite class and the diagonal corner (distance \\(2\\sqrt2 \\approx 2.83\\)) is the same class. Counting the point itself, its 3 nearest are itself plus the 2 adjacent ones: 2 votes against 1, so it is misclassified. Excluding itself, the 3 neighbours are 2 opposite and 1 same: again wrong. Error = 4/4 = 100%.</li>\n<li><strong>Quadratic-kernel SVM (D)</strong>: the kernel \\((x^\\top y + 1)^2\\) implicitly includes the feature \\(x_1x_2\\). Pluses have \\(x_1x_2 = +1\\), circles have \\(x_1x_2 = -1\\), so the boundary \\(x_1x_2 = 0\\) (the two axes) classifies all four points correctly: 0% error.</li>\n</ul>",
      "mistakes": [
        "Assuming kNN handles any non-linear pattern; on tiny XOR it is maximally wrong",
        "Thinking logistic regression is non-linear because the sigmoid is non-linear (its boundary is still a line)"
      ],
      "lessons": [
        "m04-l07"
      ]
    },
    "1401-068": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Model yᵢ = αxᵢ + εᵢ has no intercept",
        "Least squares: α̂ = Σ xᵢyᵢ / Σ xᵢ²",
        "Σ xy = (−1)(1) + (0)(−1) + (2)(1) = 1; Σ x² = 1 + 0 + 4 = 5",
        "α̂ = 1/5"
      ],
      "model": "<p><strong>A: 1/5 is correct.</strong> Minimising \\(\\sum_i (y_i - \\alpha x_i)^2\\) and setting the derivative \\(-2\\sum_i x_i(y_i - \\alpha x_i)\\) to zero gives \\(\\hat\\alpha = \\sum x_i y_i / \\sum x_i^2\\).</p>\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th class=\"num\">x</th><th class=\"num\">y</th><th class=\"num\">xy</th><th class=\"num\">x²</th></tr></thead>\n<tbody>\n<tr><td class=\"num\">−1</td><td class=\"num\">1</td><td class=\"num\">−1</td><td class=\"num\">1</td></tr>\n<tr><td class=\"num\">0</td><td class=\"num\">−1</td><td class=\"num\">0</td><td class=\"num\">0</td></tr>\n<tr><td class=\"num\">2</td><td class=\"num\">1</td><td class=\"num\">2</td><td class=\"num\">4</td></tr>\n<tr><th>Sum</th><td></td><td class=\"num\">1</td><td class=\"num\">5</td></tr>\n</tbody>\n</table>\n</div>\n<p>\\(\\hat\\alpha = 1/5\\).</p>\n<p><strong>Why the others are wrong.</strong> C 5 is the reciprocal, \\(\\sum x^2/\\sum xy\\). D −1/5 has the sign of \\(\\sum xy\\) wrong (for instance from mis-multiplying \\((-1)(1)\\) and \\((2)(1)\\)). B 1 is the slope through the last two points only, (0, −1) and (2, 1). Fitting a line <em>with</em> an intercept would give slope 1/7, which is also not the model asked for.</p>",
      "mistakes": [
        "Inverting the ratio (Σx²/Σxy = 5)",
        "Using the centred (intercept) slope formula for a no-intercept model",
        "Sign errors in Σxy"
      ],
      "lessons": [
        "m01-l08"
      ]
    },
    "1401-069": {
      "correct": 1,
      "keyPoints": [
        "A Gaussian classifier fits each class only by its mean, covariance and prior; it does not 'see' the ring shape",
        "Both class means lie at the centre of the figure, essentially where '?' is",
        "Density at a class's own mean is 1/(2π√|Σ|): the tighter class B gets a somewhat higher density",
        "But prior counts are 20 A vs 4 B (5:1), which outweighs B's modest density advantage",
        "The classifier still gives a defined answer in an empty region: D is wrong"
      ],
      "model": "<p><strong>Best answer: B (class A)</strong>, with an ambiguity note below.</p>\n<p><strong>Step 1: what the model learns.</strong> A Gaussian Bayes classifier summarises each class by a mean \\(\\mu_k\\), a covariance \\(\\Sigma_k\\) and a prior \\(P(k)\\), then predicts the class with the larger \\(P(k)\\,\\mathcal N(x;\\mu_k,\\Sigma_k)\\). It has no notion of \"ring\" or \"empty middle\".</p>\n<p><strong>Step 2: means.</strong> The 20 A points surround the centre and the 4 B points sit symmetrically at the four diagonal positions, so both means are essentially at the centre, where \"?\" is. At its own mean a 2-D Gaussian has density \\(1/(2\\pi\\sqrt{|\\Sigma_k|})\\).</p>\n<p><strong>Step 3: covariances.</strong> The B points are only slightly inside the ring. Measuring the figure, the per-axis variances of B are roughly 0.6 to 0.85 of those of A, so \\(\\sqrt{|\\Sigma_A|/|\\Sigma_B|} \\approx 1.3\\): B's density at the centre is only about 1.3 times A's.</p>\n<p><strong>Step 4: priors.</strong> The maximum-likelihood priors are \\(20/24\\) for A and \\(4/24\\) for B, a factor of 5 in favour of A. Comparing \\(5 \\times 1\\) with \\(1 \\times 1.3\\), A wins clearly (estimated from the figure, the posterior scores are about \\(6.7\\times10^{-6}\\) for A against \\(1.8\\times10^{-6}\\) for B in pixel units).</p>\n<ul>\n<li><strong>A (equally likely)</strong>: equal means do not mean equal posteriors; covariances and priors differ.</li>\n<li><strong>C (B)</strong>: would be right only if the priors were taken as equal (then B's tighter spread wins narrowly), or if the B points were much more tightly clustered (B would need roughly 2.2 times smaller spread per axis to overcome the 5:1 prior).</li>\n<li><strong>D (undefined)</strong>: a parametric model gives a density everywhere, including regions with no training data.</li>\n</ul>\n<p>Ambiguity note: the figure seems designed to make the student realise that both class means sit at \"?\" and to compare spreads; a key that ignores priors would choose B. Including the class priors, as a Bayes classifier should, gives A.</p>",
      "mistakes": [
        "Choosing D because no training point lies near '?'",
        "Choosing 'equally likely' because the two means coincide",
        "Ignoring the class priors (20 vs 4 samples)"
      ],
      "lessons": [
        "m04-l03"
      ]
    },
    "1401-070": {
      "correct": 2,
      "keyPoints": [
        "Closest opposite-class pair: (3,3) and (3,2), distance 1",
        "The max margin can be at most half that distance, 0.5, achieved by the line y = 2.5",
        "All other filled points have y ≥ 3 and all open points y ≤ 2, so y = 2.5 is feasible and optimal",
        "Points on the margin lines y = 3 and y = 2: (3,3), (3,2), (6,2): 3 support vectors"
      ],
      "model": "<p><strong>C (3) is correct.</strong> Filled points: (1,5), (2,5), (1,4), (2,4), (3,3). Open points: (3,2), (3,1), (4,1), (5,1), (6,1), (6,2).</p>\n<p><strong>Step 1: closest pair.</strong> The nearest filled/open pair is (3,3) and (3,2), at distance 1. No separating line can be farther than half this distance from both, so the margin is at most 0.5.</p>\n<p><strong>Step 2: a line achieving it.</strong> The perpendicular bisector of that pair is the horizontal line \\(x_2 = 2.5\\). Every filled point has \\(x_2 \\ge 3\\) and every open point has \\(x_2 \\le 2\\), so this line separates the data with margin exactly 0.5; it is therefore the maximum-margin line (and the only one, since reaching the bound forces this line).</p>\n<p><strong>Step 3: count points on the margin lines</strong> \\(x_2 = 3\\) and \\(x_2 = 2\\): filled (3,3); open (3,2) and (6,2). That is <strong>3 support vectors</strong>.</p>\n<p>Fine print: in the dual, \\(w = \\sum\\alpha_i y_i x_i\\) must point straight up. With multipliers \\(a\\) on (3,3), \\(b\\) on (3,2), \\(c\\) on (6,2), the horizontal component is \\(3a - 3b - 6c = 0\\) and \\(\\sum\\alpha_i y_i = 0\\) gives \\(a = b + c\\); together these force \\(c = 0\\). So (6,2) lies on the margin but has a zero multiplier. If \"support vector\" meant \\(\\alpha_i > 0\\), the count would be 2. The exam's geometric question (count points on the margin) intends 3.</p>\n<ul>\n<li><strong>A (1)</strong>: a margin needs at least one point from each class.</li>\n<li><strong>B (2)</strong>: misses (6,2), which also touches the margin.</li>\n<li><strong>D (4)</strong>: (2,4) is at height 4, distance 1.5 from the boundary, not on the margin.</li>\n</ul>",
      "mistakes": [
        "Overlooking (6,2), which sits on the lower margin line far from the other support vectors",
        "Drawing a diagonal boundary by eye instead of checking the closest pair"
      ],
      "lessons": [
        "m04-l06"
      ]
    },
    "1402-085": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "1-NN copies the label of a single nearest neighbour, so its predictions follow the noise in the training sample: high variance, low bias",
        "3-NN averages three neighbours: a smoother boundary, lower variance, slightly higher bias",
        "For kNN regression the variance term is σ²/k: σ² for k = 1, σ²/3 for k = 3",
        "Higher accuracy (D) is not guaranteed; it depends on the data"
      ],
      "model": "<p><strong>A (higher variance) is correct.</strong> With \\(k = 1\\) each prediction is the label of a single training point, so changing a few training cases changes the decision boundary a lot: the model follows the noise. Averaging over 3 neighbours smooths this out. For kNN regression the variance term is \\(\\sigma^2/k\\): with noise variance \\(\\sigma^2\\), 1-NN has variance \\(\\sigma^2\\) and 3-NN \\(\\sigma^2/3\\). In exchange, 1-NN has the <em>lower</em> bias, because it uses only the closest, most similar case.</p>\n<p><strong>B</strong> (higher bias) is reversed: the larger \\(k\\) has the higher bias. <strong>C</strong> (lower variance) is reversed. <strong>D</strong> (higher accuracy) is not a bias-variance statement and is not generally true: on noisy data 1-NN usually generalizes worse than a moderate \\(k\\).</p>",
      "mistakes": [
        "Thinking k = 1 is the 'simple' setting and therefore high bias; small k is the most flexible setting",
        "Assuming the single closest neighbour always gives the most accurate prediction"
      ],
      "lessons": [
        "m03-l05"
      ]
    },
    "1402-088": {
      "correct": 0,
      "keyPoints": [
        "Linear regression needs a model that is linear in the PARAMETERS, not in the inputs",
        "y = α₁(x₁²x₂) + α₂x₃: define new features z₁ = x₁²x₂, z₂ = x₃",
        "Parameters in exponents, inside log or sin, or in e^{αx} make the model non-linear in α",
        "Note log(α₁x₁) = logα₁ + log x₁ still leaves sin(α₂x₂) non-linear"
      ],
      "model": "<p><strong>A is correct.</strong> Ordinary least squares solves \\(y = \\sum_j \\alpha_j z_j\\) where the \\(z_j\\) are any fixed functions of the inputs. In A, set \\(z_1 = x_1^2 x_2\\) and \\(z_2 = x_3\\): then \\(y = \\alpha_1 z_1 + \\alpha_2 z_2\\), linear in \\(\\alpha_1, \\alpha_2\\), and the normal equations apply directly.</p>\n<ul>\n<li><strong>B</strong>, \\((x_1x_2)^{\\alpha_1} + x_3^{\\alpha_2}\\): parameters in exponents, and the sum of two such terms cannot be linearised by a log.</li>\n<li><strong>C</strong>, \\(\\log(\\alpha_1 x_1) + \\sin(\\alpha_2 x_2)\\): the first term splits into \\(\\log\\alpha_1 + \\log x_1\\) (a constant in \\(\\alpha_1\\), fine with reparametrisation), but \\(\\sin(\\alpha_2 x_2)\\) is non-linear in \\(\\alpha_2\\).</li>\n<li><strong>D</strong>, \\(e^{\\alpha x_1}\\): non-linear in \\(\\alpha\\). (Taking \\(\\log y = \\alpha x_1\\) would linearise it, but that changes the error model; as written it is not a linear regression.)</li>\n</ul>",
      "mistakes": [
        "Rejecting A because x₁²x₂ is non-linear in the inputs",
        "Accepting D because a log transform 'makes it linear'"
      ],
      "lessons": [
        "m04-l01"
      ]
    },
    "1403-073": {
      "correct": 0,
      "keyPoints": [
        "SVM complexity is controlled by the margin, not the number of features",
        "Hence SVMs work well when features outnumber samples (p ≫ n), as with gene expression, text and many clinical datasets",
        "SVMs are predictive, not causal",
        "Linear SVMs are standard; kernels add non-linearity as an option",
        "Kernel SVMs are not easily interpretable and are not a feature-selection method by default"
      ],
      "model": "<p><strong>A is correct.</strong> The SVM's generalisation depends on the margin and the number of support vectors rather than on the dimension, and the kernel trick lets it work without ever forming huge feature vectors. That is why SVMs became a standard tool for high-dimensional, small-sample problems such as microarray classification, text categorisation and many clinical prediction tasks.</p>\n<ul>\n<li><strong>B (causal discovery)</strong>: an SVM learns a decision boundary that predicts; its weights reflect association, not cause.</li>\n<li><strong>C (only non-linear)</strong>: the linear SVM is the basic version; non-linearity is optional via kernels.</li>\n<li><strong>D (best for feature selection, easily interpretable)</strong>: kernel SVMs are black-box-like; feature selection needs add-ons (e.g., L1-SVM, recursive feature elimination), and no method is \"best\" in all settings.</li>\n</ul>",
      "mistakes": [
        "Reading 'kernel' as 'SVMs are only non-linear'",
        "Equating large SVM weights with causal effects"
      ],
      "lessons": [
        "m04-l06"
      ]
    },
    "1403-074": {
      "correct": 0,
      "keyPoints": [
        "A: Naive Bayes is fast, simple and often accurate in health data: true (this is its usual reputation)",
        "B: Bayesian belief networks can represent general joint distributions over a DAG: intended as true (an overstatement)",
        "C: neither NB nor BBN is equally effective for causal discovery in all conditions: false",
        "D: NB is not preferred over Bayesian networks for causal discovery; BBNs are the causal tool: false",
        "Only option A (A and B) avoids C and D"
      ],
      "model": "<p><strong>A (\"A and B\") is the best answer.</strong></p>\n<ul>\n<li><strong>Statement A</strong> (Naive Bayes recommended in health care for efficiency and good accuracy): broadly true. NB trains in one pass of counting, handles many features and missing values gracefully, and in many medical benchmarks performs surprisingly well despite its independence assumption.</li>\n<li><strong>Statement B</strong> (BBNs have no restriction on the distributions and functions they can model, so they suit flexible classification): intended as true. A Bayesian network can represent any joint distribution given a rich enough DAG and conditional tables, which is what makes it more flexible than NB (NB is the special case where the class is the only parent of every feature). Strictly \"no restriction\" is an overstatement: practical BBNs use discrete or Gaussian conditional distributions, and learning is limited by data.</li>\n<li><strong>Statement C</strong> (both equally effective for causal discovery in all data conditions): false. NB has a fixed structure and discovers nothing; and no method works \"in all conditions\" (causal discovery needs assumptions such as no hidden confounders).</li>\n<li><strong>Statement D</strong> (for causal discovery, [NB] is preferred over Bayesian networks): false. Causal discovery is done with (causal) Bayesian networks and structure-learning algorithms such as PC; NB's fixed star-shaped structure cannot express causal relations among features.</li>\n</ul>\n<p>Since C and D are false, options B, C and the option containing D are eliminated; \"only B\" omits the true statement A. That leaves \"A and B\".</p>",
      "mistakes": [
        "Rejecting B because 'no restriction' sounds too strong, then choosing 'only B'",
        "Believing Naive Bayes can discover causal structure"
      ],
      "lessons": [
        "m04-l04"
      ]
    },
    "1403-078": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Small k gives a flexible, jagged boundary: low bias, high variance",
        "k = 1 compared with k = 3: higher variance and lower bias (option C)",
        "For kNN regression the variance term is about σ²/k"
      ],
      "model": "<p><strong>C is correct.</strong> This is the same idea as 1402-085, asked as a pair. With \\(k = 1\\) the prediction copies one neighbour, so it tracks the training data closely (low bias) but swings with every noisy point (high variance; for regression the variance term is \\(\\sigma^2/k\\), three times larger than with \\(k = 3\\)). With \\(k = 3\\) the vote is smoothed: variance falls and bias rises slightly.</p>\n<p><strong>A</strong> reverses both directions. <strong>B</strong> (both lower) and <strong>D</strong> (both higher) ignore the trade-off: changing \\(k\\) moves bias and variance in opposite directions.</p>",
      "mistakes": [
        "Reversing the direction: large k is the high-bias, low-variance end",
        "Expecting bias and variance to move together when k changes"
      ],
      "lessons": [
        "m03-l05"
      ]
    },
    "1403-079": {
      "correct": 0,
      "keyPoints": [
        "Bagging = bootstrap aggregating: each model gets a bootstrap sample (random draw with replacement)",
        "Boosting trains models sequentially on reweighted data, focusing on previous errors",
        "Stacking trains a meta-model on the base models' outputs",
        "Voting just combines predictions; it does not define how training data are sampled"
      ],
      "model": "<p><strong>A (bagging) is correct.</strong> In bagging, each base model is trained on a bootstrap sample: \\(n\\) records drawn at random with replacement from the \\(n\\) training records. On average each sample contains about \\(1 - (1-1/n)^n \\approx 1 - e^{-1} \\approx 63.2\\%\\) of the distinct records; the rest are \"out-of-bag\" and can be used for validation. Random forests add a random subset of features at each split.</p>\n<ul>\n<li><strong>B (boosting)</strong>: models are trained one after another on the same records with changing weights, not on independent random subsets.</li>\n<li><strong>C (stacking)</strong>: about how outputs are combined (a learned meta-model), not about random subsets.</li>\n<li><strong>D (voting)</strong>: a combination rule (majority or weighted vote).</li>\n</ul>",
      "mistakes": [
        "Thinking boosting uses random subsets because some implementations subsample (stochastic gradient boosting)",
        "Confusing the combination rule (voting) with the training scheme"
      ],
      "lessons": [
        "m04-l09"
      ]
    },
    "1403-080": {
      "correct": 3,
      "keyPoints": [
        "σ(z) = 1/(1+e^{−z}) maps any real score z = wᵀx + b into (0, 1)",
        "The output is read as P(y = 1 | x)",
        "Thresholding (e.g., at 0.5) is a separate step that gives the discrete label",
        "Weights are fitted by maximising the likelihood (minimising log-loss), not by the sigmoid"
      ],
      "model": "<p><strong>D (converts the output into a probability) is correct.</strong> The linear score \\(z = w^\\top x + b\\) can be any real number. The sigmoid \\(\\sigma(z) = 1/(1+e^{-z})\\) squashes it into \\((0,1)\\): \\(\\sigma(0) = 0.5\\), \\(\\sigma(2) \\approx 0.88\\), \\(\\sigma(-2) \\approx 0.12\\). This value is interpreted as \\(P(y=1\\mid x)\\), e.g., the predicted probability of disease, and the log-odds \\(\\log\\frac{p}{1-p} = z\\) are linear in the features.</p>\n<ul>\n<li><strong>A</strong>: the sigmoid's output is continuous; turning it into a class label needs a threshold.</li>\n<li><strong>B</strong>: standardisation (mean 0, variance 1) is a preprocessing step on inputs, unrelated to the sigmoid.</li>\n<li><strong>C</strong>: optimising weights is done by gradient descent on the log-loss; the sigmoid is part of the model, not the optimiser.</li>\n</ul>",
      "mistakes": [
        "Saying the sigmoid 'classifies'; the threshold does",
        "Confusing the sigmoid with input standardisation"
      ],
      "lessons": [
        "m04-l02"
      ]
    },
    "1403-081": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Condition on the class: keep only the 5 rows with Class = + (instances 1, 5, 6, 9, 10)",
        "Among these, A = 1 in instances 6, 9 and 10: 3 of 5",
        "P(A | +) = P(A = 1 | +) = 3/5 = 0.6",
        "The denominator is the 5 positive instances, not all 10"
      ],
      "model": "<p><strong>B: 0.6 is correct.</strong> For a 0/1 attribute, \\(P(A \\mid +)\\) is read as \\(P(A = 1 \\mid +)\\). Conditioning on the class means keeping only the positive instances:</p>\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th>Instance</th><th class=\"num\">A</th><th class=\"num\">B</th><th class=\"num\">C</th><th>Class</th></tr></thead>\n<tbody>\n<tr><td>1</td><td class=\"num\">0</td><td class=\"num\">0</td><td class=\"num\">0</td><td>+</td></tr>\n<tr><td>5</td><td class=\"num\">0</td><td class=\"num\">0</td><td class=\"num\">1</td><td>+</td></tr>\n<tr><td>6</td><td class=\"num\">1</td><td class=\"num\">0</td><td class=\"num\">1</td><td>+</td></tr>\n<tr><td>9</td><td class=\"num\">1</td><td class=\"num\">1</td><td class=\"num\">1</td><td>+</td></tr>\n<tr><td>10</td><td class=\"num\">1</td><td class=\"num\">0</td><td class=\"num\">1</td><td>+</td></tr>\n</tbody>\n</table>\n</div>\n<p>A = 1 in 3 of these 5 rows, so \\(P(A = 1 \\mid +) = 3/5 = 0.6\\).</p>\n<p><strong>Why the others are wrong.</strong> A 1 is \\(P(C = 1 \\mid -)\\): all five negative instances have C = 1. C 0.4 is \\(P(A = 0 \\mid +) = 2/5\\), the complement, and also equals \\(P(A = 1 \\mid -) = 2/5\\). D 0.8 is \\(P(C = 1 \\mid +) = 4/5\\), the wrong column. Dividing by all ten rows would give 0.3, which is not offered.</p>\n<p>In this particular table \\(P(+ \\mid A = 1)\\) also happens to be 3/5 (instances 6 to 10 contain three positives), so reversing the condition gives the same number here by coincidence. Do not rely on that in general.</p>",
      "mistakes": [
        "Dividing by all 10 instances instead of the 5 positive ones",
        "Counting A = 0 instead of A = 1 (gives 0.4)",
        "Reading the C column (gives 0.8 or 1)"
      ],
      "lessons": [
        "m01-l01"
      ]
    },
    "1403-088": {
      "correct": 1,
      "keyPoints": [
        "Optimistic pruning judges a subtree by its training (resubstitution) error",
        "Prune when replacing the subtree with one leaf does not increase training error",
        "Tree 1: leaves (Yes 5, No 0) and (Yes 2, No 0) have 0 errors; the merged leaf (Yes 7, No 0) also has 0 errors: prune",
        "Tree 2: leaves (3,2) and (2,4) have 2 + 2 = 4 errors; the merged leaf (Yes 5, No 6) predicts No with 5 errors: keep",
        "So only tree 1 is pruned"
      ],
      "model": "<p><strong>B (only tree 1 is pruned) is correct.</strong> Optimistic error estimation uses the training error itself. A split is removed when the single leaf that replaces it makes no more training errors than the split did (the split adds complexity without improving the training fit).</p>\n<p><strong>Tree 1.</strong> Left leaf Yes 5, No 0: predicts Yes, 0 errors. Right leaf Yes 2, No 0: predicts Yes, 0 errors. Subtree error = 0. Merged leaf: Yes 7, No 0, predicts Yes, 0 errors. No increase (both leaves even predict the same class), so the split is useless: <strong>pruned</strong>.</p>\n<p><strong>Tree 2.</strong> Left leaf Yes 3, No 2: predicts Yes, 2 errors. Right leaf Yes 2, No 4: predicts No, 2 errors. Subtree error = 4 of 11. Merged leaf: Yes 5, No 6, predicts No, 5 errors. Merging raises the training error from 4 to 5, so the split is <strong>kept</strong>.</p>\n<ul>\n<li><strong>A</strong> and <strong>D</strong> (no tree pruned): wrong, because tree 1's split brings no training benefit.</li>\n<li><strong>C (only tree 2)</strong>: reversed. Under a <em>pessimistic</em> estimate (adding a penalty per leaf, e.g., 0.5) tree 2 would compare \\(4 + 2\\times0.5 = 5\\) with \\(5 + 0.5 = 5.5\\) and still be kept, so pessimistic pruning also prunes only tree 1 here.</li>\n</ul>",
      "mistakes": [
        "Thinking a split with pure leaves must be kept",
        "Comparing impurity instead of the number of misclassified training records"
      ],
      "lessons": [
        "m04-l08"
      ]
    },
    "1403-089": {
      "correct": 3,
      "keyPoints": [
        "One-R builds one rule set on a single feature: 'if feature = value then class'",
        "It picks the feature whose rules make the fewest training errors",
        "The output is short enough to memorise and apply at the bedside",
        "LightGBM and fuzzy systems involve many trees or membership functions; a linear SVM needs a weighted sum of all features"
      ],
      "model": "<p><strong>D (One-R) is correct.</strong> One-R (\"one rule\") tries every feature; for each, it maps every value to the most frequent class, counts the training errors, and keeps the feature with the fewest errors. The result is a single, readable rule such as \"if troponin is high then MI, else not\". A physician can remember and apply it without a computer.</p>\n<ul>\n<li><strong>A (fuzzy logic)</strong>: a fuzzy system can be interpretable, but it uses membership functions and inference/defuzzification; it is not a single rule to recall.</li>\n<li><strong>B (LightGBM)</strong>: a gradient-boosted ensemble of hundreds of trees, a black box in practice.</li>\n<li><strong>C (linear SVM)</strong>: needs the weighted sum \\(w^\\top x + b\\) over all features with exact weights, not memorable.</li>\n</ul>",
      "mistakes": [
        "Choosing fuzzy logic because it is described as 'human-like'",
        "Treating a linear model as a rule because it is 'simple'"
      ],
      "lessons": [
        "m04-l08",
        "m11-l01"
      ]
    },
    "1404-072": {
      "correct": 0,
      "keyPoints": [
        "Weighted error ε = sum of weights of misclassified records = 100 × 0.001 = 0.1",
        "AdaBoost.M1 (Freund & Schapire; Han & Kamber) classifier weight = ln((1 − ε)/ε)",
        "ln(0.9/0.1) = ln 9 ≈ 2.20",
        "The other common convention ½ ln((1 − ε)/ε) gives ½ ln 9 = ln 3, not offered"
      ],
      "model": "<p><strong>A (ln 9) is correct.</strong></p>\n<p><strong>Step 1: weighted error.</strong> Each record weighs 0.001 (1000 records, total 1). The learner misclassifies 100 records:</p>\n\\[ \\varepsilon = 100 \\times 0.001 = 0.1 . \\]\n<p><strong>Step 2: classifier weight.</strong> In AdaBoost.M1 (as in Freund and Schapire's original algorithm and the Han and Kamber data-mining text), the vote weight is \\(\\log\\frac{1-\\varepsilon}{\\varepsilon}\\):</p>\n\\[ \\alpha = \\ln\\frac{1-0.1}{0.1} = \\ln\\frac{0.9}{0.1} = \\ln 9 \\approx 2.197 . \\]\n<p>The other common textbook form, \\(\\alpha = \\tfrac12\\ln\\frac{1-\\varepsilon}{\\varepsilon}\\), gives \\(\\tfrac12\\ln 9 = \\ln 3 \\approx 1.099\\). It differs only by a factor of 2 for every learner, so the final weighted vote is the same; ln 3 is not offered, so the exam uses the first convention.</p>\n<ul>\n<li><strong>B (ln 10)</strong> is \\(\\ln(1/\\varepsilon)\\), forgetting the \\(1-\\varepsilon\\).</li>\n<li><strong>C (ln 100)</strong> uses the count of errors instead of the error rate.</li>\n<li><strong>D (ln 9/10)</strong> is \\(\\ln(0.9)\\) or similar, a negative number, which would give a better-than-chance classifier a negative vote.</li>\n</ul>",
      "mistakes": [
        "Using the number of errors (100) instead of the weighted error rate (0.1)",
        "Inverting the ratio to ε/(1 − ε), which gives −ln 9"
      ],
      "lessons": [
        "m04-l10"
      ]
    },
    "1404-075": {
      "correct": 0,
      "keyPoints": [
        "SVMs suit high-dimensional, small-sample data (margin-based capacity control)",
        "Support vector regression (SVR, ε-insensitive loss) exists: SVMs are not classification-only",
        "Linear SVMs are standard; kernels are optional",
        "Not universally best for feature selection; kernel SVMs are hard to interpret"
      ],
      "model": "<p><strong>A is correct.</strong> As in question 1403-073, the SVM's capacity is governed by its margin rather than by the number of features, so it performs well when features are many and patients few, a common situation with clinical and omics data.</p>\n<ul>\n<li><strong>B (classification only)</strong>: false. Support vector regression fits a function within an \\(\\varepsilon\\)-tube, penalising only deviations larger than \\(\\varepsilon\\); there are also one-class SVMs for novelty detection.</li>\n<li><strong>C (only non-linear)</strong>: false; the linear SVM is the basic form.</li>\n<li><strong>D (best for feature selection in all scenarios, easily interpretable)</strong>: false; \"best in all scenarios\" is never true, and kernel SVMs are hard to explain.</li>\n</ul>",
      "mistakes": [
        "Forgetting support vector regression",
        "Being drawn to absolute claims such as 'in all scenarios'"
      ],
      "lessons": [
        "m04-l06"
      ]
    },
    "1404-076": {
      "correct": null,
      "disputed": true,
      "confidence": "low",
      "keyPoints": [
        "A is false: each distance costs O(d), so a kNN query costs O(nd) and grows with the number of features",
        "B is true: k controls the bias-variance trade-off and must be tuned, for example by cross-validation",
        "C is false: kNN boundaries are non-linear (piecewise linear for 1-NN)",
        "D is false: kNN density estimation, p(x) ≈ k/(nV), is a standard non-parametric method; kNN also does regression",
        "Every option pairs two statements and none pairs B with another true statement: no unique key"
      ],
      "model": "<p><strong>Source-disputed: only statement B is true, and every option contains at least one false statement. This item is excluded from scoring.</strong> The statements were checked against the original 1404 paper.</p>\n<ul>\n<li><strong>A</strong> (kNN computation is not sensitive to the number of features): <strong>false</strong>. Each distance costs \\(O(d)\\), so a query costs \\(O(nd)\\); in high dimensions distances also become nearly equal and accuracy drops (curse of dimensionality).</li>\n<li><strong>B</strong> (the choice of k strongly affects accuracy and must be optimised): <strong>true</strong>. Small k gives low bias and high variance, large k the reverse; k is chosen by cross-validation.</li>\n<li><strong>C</strong> (kNN boundaries are linear): <strong>false</strong>. The 1-NN boundary is a patchwork of perpendicular-bisector segments; kNN boundaries are irregular and non-linear.</li>\n<li><strong>D</strong> (kNN is only for classification, not density estimation): <strong>false</strong>. Grow a region around \\(x\\) until it holds \\(k\\) points; if its volume is \\(V\\), then \\(\\hat p(x) = \\dfrac{k}{nV}\\). kNN is also used for regression.</li>\n</ul>\n<p>The options are \"A and C\", \"C and D\", \"B and D\" and \"A and B\": each includes a false statement. \"A and B\" is the closest (the examiner may have meant that kNN has no training computation), but it cannot be defended as correct, so no option is scored.</p>",
      "mistakes": [
        "Accepting D because kNN is usually taught as a classifier",
        "Believing kNN boundaries are linear",
        "Thinking kNN cost does not depend on the number of features"
      ],
      "lessons": [
        "m04-l05"
      ]
    },
    "1404-086": {
      "correct": 1,
      "keyPoints": [
        "BKS stores, for every combination of base-classifier outputs, how many training samples of each class produced it",
        "The test sample's output pattern (0, 0, 1) selects one cell of the table",
        "That cell holds 50 class-0 and 88 class-1 samples",
        "P(class 1 | pattern 001) = 88/(50+88) = 88/138 ≈ 0.638; predict class 1"
      ],
      "model": "<p><strong>B, \\(88/(50+88)\\), is correct.</strong></p>\n<p><strong>How BKS works.</strong> Behavior-Knowledge Space fusion treats the vector of base-classifier decisions as a key. During training it counts, for each of the \\(2^3 = 8\\) possible keys, how many samples of each true class produced that key. At test time it looks up the key and returns the class distribution in that cell.</p>\n<p><strong>Step 1: the key.</strong> Classifier 1 says 0, classifier 2 says 0, classifier 3 says 1: key (0, 0, 1).</p>\n<p><strong>Step 2: read the cell.</strong> Class 0: 50 samples; class 1: 88 samples.</p>\n<p><strong>Step 3: estimate.</strong></p>\n\\[ P(\\text{class }1 \\mid 0,0,1) = \\frac{88}{50+88} = \\frac{88}{138} \\approx 0.638 , \\]\n<p>so BKS assigns class 1, even though the majority vote of the three classifiers would have said class 0. (Check of the table: row totals are 539 and 513, matching the stem.)</p>\n<ul>\n<li><strong>A</strong>, \\(50/(50+88)\\): the probability of class 0.</li>\n<li><strong>C, D</strong> (\\(88/50\\), \\(50/88\\)): ratios (odds), not probabilities; \\(88/50 > 1\\) cannot be a probability.</li>\n</ul>\n<p>Dividing by the class totals (88/513) would give a likelihood \\(P(\\text{key}\\mid\\text{class})\\), not the posterior BKS uses.</p>",
      "mistakes": [
        "Giving the class-0 probability",
        "Reporting odds instead of a probability",
        "Dividing by the class total 513 (a likelihood, not a posterior)"
      ],
      "lessons": [
        "m04-l10"
      ]
    }
  }
});
