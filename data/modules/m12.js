AIM.registerModule({
  "id": "m12",
  "title": "Applied AI: evaluation and deployment",
  "summary": "Take a trained model into a working system: evaluate the decisions it supports, package reproducible pipelines, monitor changing data and performance, and keep human responsibility clear.",
  "objectives": [
    "Distinguish predictive accuracy from the value of a deployed system",
    "Describe a versioned prediction pipeline and a staged release",
    "Recognize data drift, calibration drift and feedback loops",
    "Design useful human oversight and document intended use"
  ],
  "lessons": [
    {
      "id": "m12-l01",
      "title": "From a trained model to a working system",
      "minutes": 20,
      "topics": [
        "CLN-03"
      ],
      "html": "<p>A model is one component of a prediction system. Its usefulness depends on the data it receives, the preprocessing applied, the way its output reaches a user, and the action that follows.</p><h2>Package the complete pipeline</h2><p>Version the model together with its feature schema, preprocessing code, training configuration and dependencies. The transformations fitted to the training set must also be applied at prediction time. Re-fitting a scaler or an encoder on incoming records changes what the model sees.</p><table class=\"data\"><thead><tr><th>Component</th><th>Question to answer</th></tr></thead><tbody><tr><td>Input contract</td><td>Which features, units, types and missing-value rules are expected?</td></tr><tr><td>Preprocessing</td><td>Which fitted transformations produce the model input?</td></tr><tr><td>Prediction</td><td>Which model version, threshold and output format are used?</td></tr><tr><td>Action</td><td>Who uses the output and what decision can it support?</td></tr><tr><td>Monitoring</td><td>What gets logged, checked and reviewed?</td></tr></tbody></table><h2>Release in stages</h2><p>Test the pipeline on representative held-out data. Run it in shadow mode to observe outputs without changing the existing workflow. A limited release or canary deployment exposes a small share of traffic before a wider rollout. Keep a rollback path to the previous version.</p><div class=\"callout pitfall\"><p><strong>Training–serving skew:</strong> the production system computes a feature differently from the training pipeline. A model can be correct for its training representation and still fail because deployment changes the inputs.</p></div><p>Connect this lesson to <a href=\"#/m/m02\">data engineering</a>, <a href=\"#/m/m06\">model evaluation</a> and <a href=\"#/l/m11-l05\">dataset shift</a>.</p>",
      "keyPoints": [
        "Deploy the preprocessing and model as a versioned system",
        "Define input and output contracts",
        "Use staged release and a rollback path"
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which artifact must be deployed with a model trained on standardized features?",
          "options": [
            "Only the training accuracy",
            "The fitted training scaler and feature schema",
            "A new scaler fitted on every incoming request",
            "The test labels"
          ],
          "answer": 1,
          "explain": "Prediction inputs must use the same fitted transformation and feature order as training."
        },
        {
          "type": "tf",
          "q": "Shadow deployment means model predictions are observed while the existing workflow continues to make the decisions.",
          "answer": true,
          "explain": "Shadow mode helps evaluate operational behavior before the model changes the workflow."
        }
      ],
      "videos": [],
      "examQuestions": []
    },
    {
      "id": "m12-l02",
      "title": "Evaluate the system as well as the model",
      "minutes": 20,
      "topics": [
        "CLN-01"
      ],
      "html": "<p>Held-out predictive performance answers whether a model generalizes to a particular test set. Deployment adds a second question: <strong>does the system improve the decision or workflow it supports?</strong></p><h2>Match evaluation to the task</h2><p>Use a loss or metric suited to the target, class balance and cost of mistakes. Accuracy alone can hide failure on a rare class. AUC summarizes ranking, while calibration assesses whether probabilities agree with observed frequencies. A threshold turns probabilities into actions and changes the balance of false positives and false negatives.</p><h2>Separate offline and online evidence</h2><ul><li><strong>Offline evaluation:</strong> a fixed held-out dataset, checked for leakage and population mismatch.</li><li><strong>External or temporal validation:</strong> a different source or a later time period.</li><li><strong>Prospective observation:</strong> predictions recorded on newly arriving examples.</li><li><strong>Controlled comparison:</strong> compare the model-supported workflow with a baseline on outcomes that matter for the task.</li></ul><h2>Probabilities and base rates</h2><p>A model with sensitivity 0.8 and specificity 0.9 is used where the positive class occurs in 5% of examples. Among 1,000 examples it produces 40 true positives and 95 false positives:</p>[ mathrm{Precision}=\frac{40}{40+95}approx0.30. ]<p>A good true-positive rate does not guarantee that most alerts are correct. Include class balance, calibration, threshold, relevant subgroup results and uncertainty in an evaluation report.</p><div class=\"widget\" data-widget=\"confusion-matrix\"></div><div class=\"callout key\"><p>Compare with a meaningful baseline and document the dataset and model versions. A score without its evaluation context is difficult to interpret.</p></div>",
      "keyPoints": [
        "Ranking, calibration and decision value answer different questions",
        "Use representative data and a meaningful baseline",
        "Report uncertainty and subgroup performance"
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A model gives 40 true positives and 95 false positives. What is precision, rounded to two decimal places?",
          "answer": 0.3,
          "tolerance": 0.01,
          "explain": "Precision = 40/(40+95) ≈ 0.296."
        },
        {
          "type": "tf",
          "q": "A high AUC by itself proves that a deployed workflow is better than the existing one.",
          "answer": false,
          "explain": "AUC measures ranking. Workflow value also depends on calibration, thresholds, actions and consequences."
        }
      ],
      "videos": [],
      "examQuestions": []
    },
    {
      "id": "m12-l03",
      "title": "Monitor drift and maintain model versions",
      "minutes": 20,
      "topics": [
        "CLN-02",
        "CLN-03"
      ],
      "html": "<p>A production model receives data from a changing environment. Inputs, class balance, labels and user behavior may shift after deployment. Monitoring should connect an observable change to a review process.</p><h2>Three kinds of change</h2><table class=\"data\"><thead><tr><th>Change</th><th>What changes?</th><th>Example</th></tr></thead><tbody><tr><td>Covariate shift</td><td>(P(X))</td><td>A new sensor changes the distribution of an input measurement.</td></tr><tr><td>Label or prior shift</td><td>(P(Y))</td><td>The proportion of positive examples changes.</td></tr><tr><td>Concept shift</td><td>(P(Ymid X))</td><td>The relationship between an input pattern and the target changes.</td></tr></tbody></table><h2>Monitor more than the headline metric</h2><p>Check schema errors, missingness, feature distributions, prediction distributions, latency, failures and eventual task performance. Labels may arrive late, so input and output monitoring can provide earlier signals. A distribution change is a reason to investigate; it does not by itself establish that predictive performance has failed.</p><h2>Calibration can move</h2><p>If predicted event probabilities sum to 50 expected events and 30 events occur, the observed-to-expected ratio is</p>[ mathrm{O/E}=\frac{30}{50}=0.6. ]<p>The model over-predicts the event count in this sample. Review calibration, population differences and uncertainty before changing the system.</p><div class=\"widget\" data-widget=\"dataset-shift\"></div><h2>Update deliberately</h2><p>Keep a version history for datasets, code, models and thresholds. Evaluate candidate updates on a defined validation protocol, check affected groups, and retain a rollback path. Retraining changes the model; it should trigger another evaluation rather than silently replacing the deployed artifact.</p>",
      "keyPoints": [
        "Monitor data quality, predictions, task performance and operations",
        "Distinguish covariate, prior and concept shift",
        "Evaluate and version every update"
      ],
      "check": [
        {
          "type": "mcq",
          "q": "A new sensor increases measured input values while the underlying target relationship stays the same. What is the primary shift?",
          "options": [
            "Covariate shift",
            "A guarantee of concept shift",
            "Overfitting by definition",
            "No possible change"
          ],
          "answer": 0,
          "explain": "The distribution of input features changes: covariate shift."
        },
        {
          "type": "numeric",
          "q": "Predicted event probabilities sum to 50; 30 events occur. What is O/E?",
          "answer": 0.6,
          "tolerance": 0.01,
          "explain": "O/E = observed/expected = 30/50 = 0.6."
        }
      ],
      "videos": [],
      "examQuestions": []
    },
    {
      "id": "m12-l04",
      "title": "Human oversight, accountability and documentation",
      "minutes": 20,
      "topics": [
        "CLN-04"
      ],
      "html": "<p>Oversight works when people have the information, authority and time to respond to a model’s limitations. A label saying “human in the loop” does not establish that these conditions exist.</p><h2>Define intended use</h2><p>Document the task, target users, supported decisions, development data, evaluation data and known limitations. State which settings or populations were not evaluated. This helps a user decide whether the model applies to a new situation.</p><h2>Make intervention possible</h2><ul><li>Explain what the output represents and how it should be used.</li><li>Provide a way to reject, correct or escalate a prediction.</li><li>Identify who monitors errors and who can pause or roll back the system.</li><li>Record model versions and the information needed to investigate failures.</li><li>Protect sensitive data and restrict access to what each role needs.</li></ul><h2>Watch for automation bias</h2><p>Users may accept a model’s output without checking evidence they would ordinarily review. Other users may ignore a useful model because its limitations or reliability are unclear. Evaluate the combined human-and-system workflow, including how the interface communicates uncertainty and disagreement.</p><div class=\"callout key\"><p>A feature attribution explains aspects of a prediction; it does not establish causality or prove the prediction correct. Connect explanations to evidence, error review and clear responsibility.</p></div><p>Continue with <a href=\"#/m/m11\">trustworthy AI</a> for fairness, privacy, explanations and uncertainty.</p>",
      "keyPoints": [
        "Document intended use and unsupported settings",
        "Give users a meaningful way to intervene",
        "Explanations support review but do not prove correctness"
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which design makes human oversight meaningful?",
          "options": [
            "Requiring users to approve every prediction without context",
            "Providing limitations, evidence and a usable escalation or override path",
            "Displaying only a confidence-colored badge",
            "Keeping model versions undocumented"
          ],
          "answer": 1,
          "explain": "Meaningful oversight needs information, authority and a practical way to act."
        },
        {
          "type": "tf",
          "q": "A feature-attribution explanation proves that the model found a causal relationship.",
          "answer": false,
          "explain": "An attribution describes a model’s behavior; it does not by itself establish causality."
        }
      ],
      "videos": [],
      "examQuestions": []
    }
  ],
  "flashcards": [
    {
      "id": "m12-f01",
      "front": "What belongs in a versioned prediction pipeline?",
      "back": "The feature schema, fitted preprocessing, model, configuration, dependencies and decision threshold.",
      "topics": [
        "CLN-03"
      ]
    },
    {
      "id": "m12-f02",
      "front": "Why is AUC insufficient to establish the value of deployment?",
      "back": "AUC measures ranking. Value also depends on calibration, thresholds, actions, workflow and consequences.",
      "topics": [
        "CLN-01"
      ]
    },
    {
      "id": "m12-f03",
      "front": "Distinguish covariate shift from concept shift.",
      "back": "Covariate shift changes P(X); concept shift changes P(Y | X).",
      "topics": [
        "CLN-02"
      ]
    },
    {
      "id": "m12-f04",
      "front": "What makes human oversight meaningful?",
      "back": "Information about limitations, authority to intervene and a practical override or escalation path.",
      "topics": [
        "CLN-04"
      ]
    }
  ],
  "glossary": [
    {
      "term": "Training–serving skew",
      "def": "A mismatch between how features are computed for training and for prediction."
    },
    {
      "term": "Shadow deployment",
      "def": "Running a model on live inputs without allowing its outputs to change the existing workflow."
    },
    {
      "term": "Canary deployment",
      "def": "Releasing a new version to a limited share of traffic before a wider rollout."
    },
    {
      "term": "Rollback",
      "def": "Returning a system to an earlier known version."
    }
  ],
  "cheatsheet": "<h2>Deploy the whole pipeline</h2><p>Version inputs, preprocessing, model, threshold and dependencies. Check training–serving consistency.</p><h2>Evaluate the workflow</h2><p>Use a representative test set, meaningful baseline, calibration and task metrics. Measure the consequences of decisions.</p><h2>Monitor and maintain</h2><p>Check data quality, distributions, performance, subgroups and operations. Investigate drift and evaluate updates.</p><h2>Keep oversight practical</h2><p>Document intended use and limitations; provide an escalation path, named responsibilities and rollback authority.</p>",
  "answerGuides": {}
});
