AIM.registerModule({
  "id": "m06",
  "title": "Evaluating and validating models",
  "summary": "How to tell whether a clinical prediction model is any good, and how the exam asks it. You will read every metric off a confusion matrix, know which metric to trust when the disease is rare, read ROC and precision-recall curves, separate discrimination from calibration, judge clinical usefulness with decision curves, measure agreement between raters or devices, and estimate performance honestly with cross-validation and bootstrap confidence intervals.",
  "objectives": [
    "Compute accuracy, balanced accuracy, sensitivity, specificity, PPV, NPV, F1 and MCC from a 2×2 table, and predict how prevalence changes each",
    "Choose a suitable metric for imbalanced data and explain the accuracy paradox",
    "Compute Dice and IoU for a segmentation and convert one into the other",
    "Read and compare ROC curves, compute an AUC by counting pairs, and explain when a precision-recall curve is more informative",
    "Distinguish discrimination from calibration; compute a Brier score and read a calibration plot",
    "Compute net benefit at a threshold probability and read a decision curve",
    "Compute Cohen's kappa, Bland-Altman limits of agreement, MAE, RMSE and relative absolute error",
    "Work out k-fold training and test sizes and cost, and explain bootstrap confidence intervals for a metric"
  ],
  "lessons": [
    {
      "id": "m06-l01",
      "title": "The confusion matrix and the effect of prevalence",
      "minutes": 35,
      "topics": [
        "EVA-01"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Build the 2×2 table (TP, FP, FN, TN). Read sensitivity and specificity down the columns: they do not depend on prevalence. Read PPV and NPV across the rows: they do. Tiny example: 1,000 people, prevalence 10%, sensitivity 90%, specificity 80% give 90 TP and 180 FP, so PPV \\(= 90/270 \\approx 33\\%\\). Trap: answering with the sensitivity (90%) when the question asks \"if the result is positive, how likely is disease?\".</p>\n<p><strong>Direct exam:</strong> 1403-086 (PPV from sensitivity, specificity and prevalence; also worked in <a href=\"#/l/m00-l04\">m00-l04</a> and <a href=\"#/l/m01-l02\">m01-l02</a>). <strong>Lab, 3 minutes:</strong> in the second widget below, lower the prevalence to 1% and watch PPV fall from 33.3% to 4.35% while sensitivity and specificity stay fixed.</p>\n</div>\n\n<p>You already met sensitivity, specificity and PPV as a clinician, and the worked example in <a href=\"#/l/m00-l04\">Start here: one test, two patients</a> showed how a 1,000-patient table turns them into a post-test probability. This lesson goes further: every other number a machine-learning paper reports comes from the same four cells, and each one reacts to prevalence differently.</p>\n\n<div class=\"callout clinical\">\n<p>A sepsis early-warning model is switched on in your emergency department. The vendor quotes \"89.5% accuracy\". Before you believe it, you want the four cells: how many septic patients it caught, how many it missed, and how many alarms were false. The headline number hides almost all of that.</p>\n</div>\n\n<h2>One table, four cells</h2>\n<p>A classifier that outputs a risk score becomes a yes/no test once you pick a <strong>threshold</strong>. Comparing its calls with the truth gives the <span class=\"term\" data-term=\"Confusion matrix\">confusion matrix</span>:</p>\n<table class=\"data\">\n<thead><tr><th></th><th>Truly diseased</th><th>Truly healthy</th></tr></thead>\n<tbody>\n<tr><th>Model positive</th><td>TP (true positive)</td><td>FP (false positive, false alarm)</td></tr>\n<tr><th>Model negative</th><td>FN (false negative, missed case)</td><td>TN (true negative)</td></tr>\n</tbody>\n</table>\n<p>Read the columns (truth) to get properties of the test; read the rows (model calls) to get what a result means for the patient.</p>\n\n<div class=\"callout math\">\n<p>Column metrics (conditioned on the truth, do not depend on prevalence):</p>\n\\[ \\text{Sensitivity (recall, TPR)} = \\frac{TP}{TP+FN}, \\qquad \\text{Specificity (TNR)} = \\frac{TN}{TN+FP}, \\qquad \\text{FPR} = 1-\\text{specificity} = \\frac{FP}{FP+TN} \\]\n<p>Row metrics (conditioned on the model's call, depend on prevalence):</p>\n\\[ \\text{PPV (precision)} = \\frac{TP}{TP+FP}, \\qquad \\text{NPV} = \\frac{TN}{TN+FN} \\]\n<p>Whole-table metrics:</p>\n\\[ \\text{Accuracy} = \\frac{TP+TN}{N}, \\qquad \\text{Balanced accuracy} = \\frac{\\text{sens}+\\text{spec}}{2}, \\qquad \\text{Prevalence} = \\frac{TP+FN}{N} \\]\n\\[ \\text{MCC} = \\frac{TP\\cdot TN - FP\\cdot FN}{\\sqrt{(TP+FP)(TP+FN)(TN+FP)(TN+FN)}} \\]\n<p>Likelihood ratios: \\(\\text{LR}+ = \\dfrac{\\text{sens}}{1-\\text{spec}}\\), \\(\\text{LR}- = \\dfrac{1-\\text{sens}}{\\text{spec}}\\).</p>\n</div>\n\n<p>Accuracy is a weighted average of sensitivity and specificity, with the weights set by prevalence:</p>\n\\[ \\text{Accuracy} = \\text{prev}\\times\\text{sens} + (1-\\text{prev})\\times\\text{spec}. \\]\n<p>So when 95% of patients are healthy, accuracy is almost entirely specificity. <span class=\"term\" data-term=\"Balanced accuracy\">Balanced accuracy</span> gives the two classes equal weight instead. The <span class=\"term\" data-term=\"MCC\">Matthews correlation coefficient</span> (MCC) is a correlation between the model's calls and the truth: +1 perfect, 0 no better than chance, −1 always wrong; it is only high when all four cells are good.</p>\n\n<div class=\"callout example\">\n<p><strong>The sepsis model, 1,000 patients, prevalence 5%.</strong> At its default threshold it has sensitivity 80% and specificity 90%.</p>\n<ul>\n<li>Diseased: 50. TP \\(= 0.8\\times 50 = 40\\), FN \\(= 10\\).</li>\n<li>Healthy: 950. TN \\(= 0.9\\times 950 = 855\\), FP \\(= 95\\).</li>\n</ul>\n<table class=\"data\">\n<thead><tr><th>Metric</th><th>Calculation</th><th class=\"num\">Value</th></tr></thead>\n<tbody>\n<tr><td>Accuracy</td><td>(40 + 855) / 1000</td><td class=\"num\">89.5%</td></tr>\n<tr><td>Balanced accuracy</td><td>(0.80 + 0.90) / 2</td><td class=\"num\">85%</td></tr>\n<tr><td>PPV (precision)</td><td>40 / (40 + 95) = 40 / 135</td><td class=\"num\">29.6%</td></tr>\n<tr><td>NPV</td><td>855 / (855 + 10) = 855 / 865</td><td class=\"num\">98.8%</td></tr>\n<tr><td>LR+ / LR−</td><td>0.8 / 0.1 ; 0.2 / 0.9</td><td class=\"num\">8 ; 0.22</td></tr>\n<tr><td>MCC</td><td>(40·855 − 95·10) / √(135·50·950·865)</td><td class=\"num\">0.45</td></tr>\n</tbody>\n</table>\n<p>The \"89.5% accuracy\" is real, but only 3 in 10 alarms are septic patients. Now the trap: a \"model\" that calls <em>everyone</em> negative has TP = 0, FP = 0, FN = 50, TN = 950, so its accuracy is 95%, higher than the real model, with sensitivity 0. This is the <span class=\"term\" data-term=\"Accuracy paradox\">accuracy paradox</span>. Its balanced accuracy is 50% and its MCC is 0 (by convention, since a factor in the denominator is zero), which expose it immediately.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"confusion-matrix\" data-opts='{\"mode\": \"counts\", \"counts\": {\"tp\": 40, \"fp\": 95, \"fn\": 10, \"tn\": 855}}'></div>\n<p><strong>Try it (3 minutes).</strong> The widget opens on the sepsis table above (TP 40, FN 10, FP 95, TN 855). Check that it shows accuracy 89.5%, PPV 29.6%, F1 43.2% and MCC 0.446. Then press <strong>Accuracy paradox</strong> (100 cases among 10,000 people, everyone called negative): accuracy jumps to 99.0% while sensitivity is 0%, balanced accuracy 50.0% and F1 0%. Accuracy rewards ignoring the rare class; balanced accuracy, F1 and MCC do not.</p>\n\n<h2>Same model, different hospitals</h2>\n<p>Keep sensitivity 80% and specificity 90% fixed and move the model to settings with different prevalence:</p>\n<table class=\"data\">\n<thead><tr><th class=\"num\">Prevalence</th><th class=\"num\">PPV</th><th class=\"num\">NPV</th><th class=\"num\">Accuracy</th></tr></thead>\n<tbody>\n<tr><td class=\"num\">1% (screening)</td><td class=\"num\">7.5%</td><td class=\"num\">99.8%</td><td class=\"num\">89.9%</td></tr>\n<tr><td class=\"num\">5% (emergency department)</td><td class=\"num\">29.6%</td><td class=\"num\">98.8%</td><td class=\"num\">89.5%</td></tr>\n<tr><td class=\"num\">20% (ward)</td><td class=\"num\">66.7%</td><td class=\"num\">94.7%</td><td class=\"num\">88.0%</td></tr>\n<tr><td class=\"num\">50% (case-control study)</td><td class=\"num\">88.9%</td><td class=\"num\">81.8%</td><td class=\"num\">85.0%</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout key\">\n<p>Sensitivity, specificity, FPR, likelihood ratios and balanced accuracy do not change with prevalence. PPV rises and NPV falls as prevalence rises. Accuracy drifts towards specificity when the disease is rare and towards sensitivity when it is common.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"bayes-test\" data-opts='{\"prevalence\": 0.1, \"sens\": 0.9, \"spec\": 0.8}'></div>\n<p><strong>Try it (2 minutes).</strong> The widget starts at the exam numbers: prevalence 10%, sensitivity 90%, specificity 80%. Read PPV 33.3% (\"90 of 270 positives\"), the answer to 1403-086. Now drag <strong>Pre-test probability</strong> down to 1.0%: PPV falls to 4.35% and NPV rises to 99.9%, while LR+ stays 4.50. Same test, different population.</p>\n\n<div class=\"callout exam\">\n<p>The exam asks the PPV calculation directly (sensitivity, specificity and prevalence given, \"if the result is positive, how likely is disease?\"). Use the 1,000-patient method from <a href=\"#/l/m00-l04\">m00-l04</a>: at 10% prevalence, sensitivity 90% and specificity 80% give 90 true positives and 180 false positives, so PPV \\(= 90/270 \\approx 33\\%\\). Distractors are usually the sensitivity itself or numbers above 50% that would only be possible if true positives outnumbered false positives.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Case-control datasets (half cases, half controls) are common in AI papers. Their PPV and accuracy describe a 50% prevalence world and cannot be transferred to your clinic; only sensitivity and specificity (and the ROC curve built from them) transfer, and even those can change if the case mix differs (spectrum bias).</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: more than two classes</summary>\n<p>With \\(K\\) classes the confusion matrix is \\(K\\times K\\). Software differs on whether rows are the predicted or the true class, so always check the labels. Per-class precision and recall treat one class as \"positive\" and all others as \"negative\". <strong>Macro</strong> averaging takes the plain mean of the per-class values, so a rare class counts as much as a common one; <strong>micro</strong> averaging pools all TP, FP and FN first, so common classes dominate (for single-label problems, micro-averaged precision, recall and F1 all equal accuracy).</p>\n</details>\n",
      "keyPoints": [
        "Sensitivity = TP/(TP+FN), specificity = TN/(TN+FP), PPV = TP/(TP+FP), NPV = TN/(TN+FN), accuracy = (TP+TN)/N",
        "Accuracy = prev × sens + (1 − prev) × spec, so with rare disease it mostly reflects specificity",
        "Accuracy paradox: at 5% prevalence an 'everyone negative' model scores 95% accuracy with zero sensitivity",
        "Balanced accuracy = (sens + spec)/2 and MCC are not fooled by class imbalance; MCC ranges from −1 to +1",
        "Prevalence up → PPV up, NPV down; sensitivity, specificity and likelihood ratios unchanged",
        "Sens 90%, spec 80%, prevalence 10% → PPV = 90/270 ≈ 33%"
      ],
      "videos": [
        {
          "id": "vP06aMoz4v8",
          "note": "Sensitivity and specificity from a confusion matrix, including the multiclass case."
        },
        {
          "id": "aMl0xX0oHrE",
          "note": "A physician's explanation of PPV and NPV and why they depend on prevalence."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A model is tested on 200 patients: TP = 30, FN = 10, FP = 20, TN = 140. What is its accuracy? (decimal)",
          "answer": 0.85,
          "tolerance": 0.005,
          "explain": "\\((30 + 140)/200 = 170/200 = 0.85\\)."
        },
        {
          "type": "numeric",
          "q": "Same table (TP = 30, FN = 10, FP = 20, TN = 140). What is the PPV? (decimal)",
          "answer": 0.6,
          "tolerance": 0.005,
          "explain": "\\(\\text{PPV} = 30/(30 + 20) = 0.60\\). Sensitivity would be \\(30/40 = 0.75\\) and specificity \\(140/160 = 0.875\\)."
        },
        {
          "type": "mcq",
          "q": "At 2% prevalence, a model that labels every patient as healthy has which accuracy?",
          "options": [
            "2%",
            "50%",
            "98%",
            "Undefined"
          ],
          "answer": 2,
          "explain": "It is right on all the healthy (98% of patients) and wrong on all the diseased, so accuracy is 98% even though sensitivity is 0. Balanced accuracy is 50%."
        },
        {
          "type": "multi",
          "q": "The same model is moved from a referral clinic (prevalence 30%) to population screening (prevalence 1%). Which change? (choose all that apply)",
          "options": [
            "Sensitivity",
            "PPV",
            "NPV",
            "Positive likelihood ratio"
          ],
          "answer": [
            1,
            2
          ],
          "explain": "PPV falls and NPV rises as prevalence falls. Sensitivity, specificity and likelihood ratios are conditioned on the true disease state and do not depend on prevalence (assuming the same spectrum of disease)."
        },
        {
          "type": "tf",
          "q": "Balanced accuracy of a model that calls every patient negative is 50%, whatever the prevalence.",
          "answer": true,
          "explain": "Sensitivity 0 and specificity 1 average to 0.5."
        }
      ],
      "examQuestions": [
        "1403-086"
      ]
    },
    {
      "id": "m06-l02",
      "title": "Precision, recall, F1 and Dice",
      "minutes": 35,
      "topics": [
        "EVA-02"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Recall \\(= TP/(TP+FN)\\) is sensitivity; precision \\(= TP/(TP+FP)\\) is PPV; F1 is their harmonic mean, \\(2TP/(2TP+FP+FN)\\). None of them uses TN. Tiny example: TP 30, FP 10, FN 30 give precision 0.75, recall 0.50 and F1 0.60. Dice is the same formula applied to pixels. Trap: averaging precision and recall the ordinary way (0.625) instead of harmonically (0.60).</p>\n<p><strong>Direct exam:</strong> 1404-073 (best metric for a rare disease among accuracy, F1, precision and recall: F1) and 1403-097 (brain tumour segmentation: Dice). Its near-duplicate 1400-066 is taught in lesson 4. <strong>Lab, 4 minutes:</strong> the two widgets below, first the accuracy paradox, then Dice against pixel accuracy for a small lesion.</p>\n</div>\n\n<p>Machine-learning papers rarely say \"PPV\" and \"sensitivity\". They say <span class=\"term\" data-term=\"Precision\">precision</span> and <span class=\"term\" data-term=\"Recall\">recall</span>, and summarise the two with the <span class=\"term\" data-term=\"F1 score\">F1 score</span>. In imaging, the same F1 appears under another name: the <span class=\"term\" data-term=\"Dice coefficient\">Dice coefficient</span>.</p>\n\n<h2>Two questions about the positives</h2>\n<ul>\n<li><strong>Recall</strong> (= sensitivity): of all the patients who truly have the disease, what fraction did the model find? \\(TP/(TP+FN)\\).</li>\n<li><strong>Precision</strong> (= PPV): of all the patients the model flagged, what fraction truly have it? \\(TP/(TP+FP)\\).</li>\n</ul>\n<p>Neither looks at the true negatives. That is the point: when healthy patients vastly outnumber diseased ones, TN is a huge number that makes accuracy and specificity look good whatever the model does with the few positives. Precision and recall focus entirely on the rare class you care about.</p>\n<p>They trade off. Lowering the threshold catches more cases (recall up) but also more false alarms (precision usually down). A model that flags everyone has recall 100% and precision equal to the prevalence.</p>\n\n<div class=\"callout math\">\n<p>F1 is the <strong>harmonic mean</strong> of precision \\(P\\) and recall \\(R\\):</p>\n\\[ F_1 = \\frac{2PR}{P+R} = \\frac{2\\,TP}{2\\,TP + FP + FN} \\]\n<p>The harmonic mean is pulled towards the smaller of the two, so a model cannot hide a terrible recall behind a perfect precision. If \\(P = 1\\) and \\(R = 0.1\\), the arithmetic mean is 0.55 but \\(F_1 = 0.2/1.1 \\approx 0.18\\).</p>\n<p>The general \\(F_\\beta\\) weights recall \\(\\beta\\) times as much as precision:</p>\n\\[ F_\\beta = \\frac{(1+\\beta^2)\\,PR}{\\beta^2 P + R} \\]\n<p>\\(F_2\\) suits screening, where a missed case is worse than a false alarm; \\(F_{0.5}\\) suits confirmatory testing.</p>\n</div>\n\n<div class=\"callout example\">\n<p>The sepsis model of the previous lesson: TP = 40, FP = 95, FN = 10 (TN = 855 is not needed).</p>\n<p>\\(P = 40/135 = 0.296\\), \\(R = 40/50 = 0.80\\).</p>\n<p>\\(F_1 = \\dfrac{2 \\times 0.296 \\times 0.80}{0.296 + 0.80} = \\dfrac{0.474}{1.096} = 0.432\\), or directly \\(\\dfrac{2\\times 40}{80 + 95 + 10} = \\dfrac{80}{185} = 0.432\\).</p>\n<p>Compare: accuracy 89.5%, F1 0.43. The F1 tells the truer story about the septic minority. The \"everyone negative\" model has TP = 0, so its F1 is 0.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"confusion-matrix\" data-opts='{\"preset\": \"paradox\"}'></div>\n<p><strong>Try it (2 minutes).</strong> The widget opens on the accuracy paradox: 100 diseased among 10,000 people, everyone called negative. Accuracy 99.0%, recall 0%, F1 0%, and precision is undefined because nobody was called positive. Now press <strong>Useful screening model</strong> (85 of the 100 cases found, 990 false alarms): accuracy <em>falls</em> to 90.0%, while recall rises to 85.0% and F1 from 0 to 14.5%. The higher accuracy belonged to the useless model; F1 ranks the two correctly.</p>\n\n<h2>Choosing a metric when one class is rare</h2>\n<table class=\"data\">\n<thead><tr><th>Metric</th><th>Fooled by imbalance?</th><th>Comment</th></tr></thead>\n<tbody>\n<tr><td>Accuracy</td><td>Yes, badly</td><td>The majority class dominates; the accuracy paradox</td></tr>\n<tr><td>Precision alone</td><td>Can be gamed</td><td>A model that flags only its single most certain case can score 100%</td></tr>\n<tr><td>Recall alone</td><td>Can be gamed</td><td>Flag everyone and recall is 100%</td></tr>\n<tr><td>F1</td><td>No</td><td>Needs both precision and recall to be good; ignores TN</td></tr>\n<tr><td>Balanced accuracy, MCC</td><td>No</td><td>Use all four cells with the classes balanced</td></tr>\n<tr><td>ROC AUC, PR AUC</td><td>No (lessons 3 and 4)</td><td>Threshold-free summaries of how well the model ranks patients</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout exam\">\n<p>Two past questions ask \"which metric is best when one class is much larger (a rare disease)?\". Recognise the pattern: <strong>accuracy is always the wrong answer</strong>. If F1 is offered next to accuracy, precision and recall, choose F1, because it combines the two single metrics that can each be gamed (1404-073). Recall is tempting because missing a rare disease is costly, but recall alone reaches 100% by flagging everyone, so on its own it cannot judge the model. If the area under the ROC curve is offered next to accuracy, precision and recall, choose AUC for the same reason: it summarises the model across all thresholds and is not distorted by the class ratio. Lesson 4 explains when a precision-recall curve is better still.</p>\n</div>\n\n<h2>Dice: F1 for pixels</h2>\n<p>A tumour segmentation model labels each voxel of an MRI as tumour or not. Every voxel is a tiny classification, so a segmentation has its own TP (tumour voxels correctly labelled), FP and FN, and an enormous TN (all the normal brain). With ground-truth mask \\(A\\) and predicted mask \\(B\\):</p>\n\\[ \\text{Dice} = \\frac{2\\,|A\\cap B|}{|A|+|B|} = \\frac{2\\,TP}{2\\,TP+FP+FN} = F_1, \\qquad \\text{IoU (Jaccard)} = \\frac{|A\\cap B|}{|A\\cup B|} = \\frac{TP}{TP+FP+FN} \\]\n\\[ \\text{Dice} = \\frac{2\\,\\text{IoU}}{1+\\text{IoU}}, \\qquad \\text{IoU} = \\frac{\\text{Dice}}{2-\\text{Dice}} \\]\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 420 200\" role=\"img\" aria-label=\"Two overlapping circles: ground-truth tumour mask and predicted mask, with the overlap marked as true positives\">\n  <circle cx=\"160\" cy=\"95\" r=\"75\" fill=\"var(--ok)\" fill-opacity=\"0.18\" stroke=\"var(--ok)\" stroke-width=\"2\"/>\n  <circle cx=\"250\" cy=\"95\" r=\"65\" fill=\"var(--accent)\" fill-opacity=\"0.18\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"120\" y=\"100\" text-anchor=\"middle\" fill=\"currentColor\">FN</text>\n  <text x=\"208\" y=\"100\" text-anchor=\"middle\" font-weight=\"700\" fill=\"currentColor\">TP</text>\n  <text x=\"285\" y=\"100\" text-anchor=\"middle\" fill=\"currentColor\">FP</text>\n  <text x=\"120\" y=\"192\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">A: ground truth (100 voxels)</text>\n  <text x=\"310\" y=\"192\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">B: prediction (80 voxels)</text>\n  <text x=\"410\" y=\"22\" text-anchor=\"end\" font-size=\"13\" fill=\"currentColor\">outside both: TN</text>\n</svg>\n<figcaption>The overlap is the true positives; Dice compares it with the average size of the two masks, IoU with their union. The normal brain outside both masks (TN) never enters either formula.</figcaption>\n</figure>\n\n<div class=\"callout example\">\n<p>A radiologist's tumour mask has 100 voxels, the model's mask 80, and they share 60.</p>\n<p>TP = 60, FN = 100 − 60 = 40, FP = 80 − 60 = 20.</p>\n<p>\\(\\text{Dice} = \\dfrac{2\\times 60}{100 + 80} = \\dfrac{120}{180} = 0.667\\); \\(\\text{IoU} = \\dfrac{60}{100 + 80 - 60} = \\dfrac{60}{120} = 0.50\\); check: \\(2(0.5)/1.5 = 0.667\\).</p>\n<p>In a 256 × 256 slice (65,536 pixels) the 60 wrong pixels give pixel accuracy \\(1 - 60/65{,}536 \\approx 99.9\\%\\). A model that predicted <em>no</em> tumour at all would still have pixel accuracy \\(1 - 100/65{,}536 \\approx 99.8\\%\\), but Dice 0.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"seg-metrics\"></div>\n<p><strong>Try it (2 minutes).</strong> The 24 × 24 grid opens with two 6 × 6 masks that overlap in 20 pixels: TP 20, FP 16, FN 16, so Dice \\(= 40/72 = 55.6\\%\\) and IoU \\(= 20/52 = 38.5\\%\\), yet pixel accuracy is already 94.4%. Press <strong>Small lesion / all background</strong> (a 4-pixel lesion, nothing predicted): Dice 0%, pixel accuracy 99.3%. Press <strong>Small lesion / false positives</strong> (a 6 × 6 box drawn round the lesion): sensitivity 100% but Dice only 20%. Dice stays low whenever the overlap is small compared with the two masks, whatever the background does.</p>\n\n<div class=\"callout exam\">\n<p>\"Which metric is usually used for brain tumour segmentation on MRI?\" The answer is the Dice coefficient (the BraTS brain-tumour segmentation challenges rank models by Dice, alongside the Hausdorff distance). Distractors come from other fields: perplexity (language models), BLEU (machine translation and text generation) and accuracy (dominated by background pixels).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Do not mix up the two formulas: Dice counts the overlap twice in the numerator and divides by the sum of the two mask sizes; IoU divides the overlap by the union. Dice is always at least as large as IoU (they are equal only at 0 and 1).</p>\n</div>\n",
      "keyPoints": [
        "Recall = sensitivity = TP/(TP+FN); precision = PPV = TP/(TP+FP); neither uses TN",
        "F1 = 2PR/(P+R) = 2TP/(2TP+FP+FN), the harmonic mean, pulled towards the weaker of P and R",
        "F-beta weights recall β times as much as precision: F2 for screening, F0.5 for confirmation",
        "With a rare positive class, accuracy is the wrong metric; F1 (or AUC, MCC, balanced accuracy) is preferred",
        "Dice = 2|A∩B|/(|A|+|B|) = F1 on voxels; IoU = |A∩B|/|A∪B|; Dice = 2·IoU/(1+IoU)",
        "Brain tumour segmentation is evaluated with Dice; perplexity and BLEU belong to language tasks"
      ],
      "videos": [
        {
          "id": "_U6CO8JvwpE",
          "note": "Accuracy, precision, recall and F1 from one confusion matrix."
        },
        {
          "id": "oT2KFUxlclA",
          "note": "Links precision/recall with sensitivity/specificity and previews ROC and AUC."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "TP = 30, FP = 10, FN = 30. What is the F1 score? (decimal)",
          "answer": 0.6,
          "tolerance": 0.005,
          "explain": "\\(F_1 = 2\\cdot 30/(60 + 10 + 30) = 60/100 = 0.60\\). Precision is 0.75 and recall 0.5; their harmonic mean is \\(2(0.75)(0.5)/1.25 = 0.6\\)."
        },
        {
          "type": "numeric",
          "q": "A segmentation has IoU = 0.6. What is its Dice coefficient? (decimal)",
          "answer": 0.75,
          "tolerance": 0.005,
          "explain": "\\(\\text{Dice} = 2(0.6)/(1 + 0.6) = 1.2/1.6 = 0.75\\)."
        },
        {
          "type": "mcq",
          "q": "Precision 1.0 and recall 0.2. Which is the F1 score?",
          "options": [
            "0.20",
            "0.33",
            "0.60",
            "1.00"
          ],
          "answer": 1,
          "explain": "\\(2(1)(0.2)/1.2 = 0.4/1.2 \\approx 0.33\\). The arithmetic mean (0.60) is the trap: the harmonic mean stays close to the weaker value."
        },
        {
          "type": "tf",
          "q": "The F1 score changes if you add 10,000 more correctly classified healthy patients to the test set.",
          "answer": false,
          "explain": "F1 depends only on TP, FP and FN. Extra true negatives raise accuracy and specificity but leave precision, recall and F1 unchanged."
        },
        {
          "type": "mcq",
          "q": "Which metric is standard for evaluating automatic segmentation of a tumour on MRI?",
          "options": [
            "BLEU score",
            "Perplexity",
            "Dice coefficient",
            "R-squared"
          ],
          "answer": 2,
          "explain": "Dice measures the overlap of the predicted and reference masks. BLEU and perplexity evaluate text; R-squared evaluates regression."
        }
      ],
      "examQuestions": [
        "1404-073",
        "1403-097"
      ]
    },
    {
      "id": "m06-l03",
      "title": "ROC curves and AUC",
      "minutes": 40,
      "topics": [
        "EVA-03"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> An ROC curve plots sensitivity (true positive rate, y-axis) against 1 − specificity (false positive rate, x-axis), one point per threshold. The curve nearest the top-left corner has the largest area under the curve (AUC) and is best; the diagonal is chance (AUC 0.5). AUC is the probability that a random diseased patient scores higher than a random healthy one. Tiny example: diseased scores 0.9 and 0.6, healthy 0.7, 0.4 and 0.2 put 5 of the 6 pairs in the right order, so AUC \\(= 5/6 \\approx 0.83\\). Trap: reading the x-axis as specificity, which reverses the picture.</p>\n<p><strong>Direct exam:</strong> 1404-080 (three ROC curves: C3 best, C1 worst). <strong>Lab, 3 minutes:</strong> move the threshold in the ROC explorer below and watch the operating point slide along a curve whose AUC never changes.</p>\n</div>\n\n<p>Every metric in the last two lessons was computed at one threshold. But a model outputs a <em>score</em> (a predicted risk), and you choose the threshold. The <span class=\"term\" data-term=\"ROC curve\">ROC curve</span> shows the model at every threshold at once, and the <span class=\"term\" data-term=\"AUC\">AUC</span> condenses it into one number.</p>\n\n<div class=\"callout clinical\">\n<p>You already think this way about troponin: a lower cut-off catches more infarcts but sends more chest-pain patients for angiography. The ROC curve is that trade-off drawn for every possible cut-off.</p>\n</div>\n\n<h2>Building the curve</h2>\n<p>Sort patients by score. Start with the threshold above the highest score (nobody positive: TPR = 0, FPR = 0). Lower it past each patient in turn: a diseased patient moves the curve <strong>up</strong> (TPR rises by \\(1/n_{\\text{diseased}}\\)); a healthy patient moves it <strong>right</strong> (FPR rises by \\(1/n_{\\text{healthy}}\\)). End with everyone positive at (1, 1).</p>\n<ul>\n<li>x-axis: false positive rate \\(= 1 - \\text{specificity}\\)</li>\n<li>y-axis: true positive rate \\(= \\text{sensitivity}\\)</li>\n</ul>\n\n<div class=\"callout example\">\n<p><strong>Ten patients, a pneumonia score.</strong> Diseased (D, 4 patients): 0.90, 0.80, 0.55, 0.40. Healthy (H, 6 patients): 0.70, 0.50, 0.35, 0.30, 0.20, 0.10.</p>\n<p>In descending order: 0.90 D, 0.80 D, 0.70 H, 0.55 D, 0.50 H, 0.40 D, then four H. Each D step is up 1/4 = 0.25; each H step is right 1/6 ≈ 0.167.</p>\n<table class=\"data\">\n<thead><tr><th>Call positive if score ≥</th><th class=\"num\">TPR (sens)</th><th class=\"num\">FPR</th><th class=\"num\">Youden J = TPR − FPR</th></tr></thead>\n<tbody>\n<tr><td>0.80</td><td class=\"num\">0.50</td><td class=\"num\">0</td><td class=\"num\">0.50</td></tr>\n<tr><td>0.55</td><td class=\"num\">0.75</td><td class=\"num\">0.167</td><td class=\"num\">0.583</td></tr>\n<tr><td>0.40</td><td class=\"num\">1.00</td><td class=\"num\">0.333</td><td class=\"num\">0.667</td></tr>\n<tr><td>0.10</td><td class=\"num\">1.00</td><td class=\"num\">1.00</td><td class=\"num\">0</td></tr>\n</tbody>\n</table>\n<p><strong>AUC by area</strong>: the curve sits at height 0.5 for FPR 0 to 1/6, at 0.75 for 1/6 to 2/6, and at 1 from 2/6 to 1: \\(0.5\\times\\tfrac16 + 0.75\\times\\tfrac16 + 1\\times\\tfrac46 = 0.083 + 0.125 + 0.667 = 0.875\\).</p>\n<p><strong>AUC by counting pairs</strong>: there are \\(4\\times 6 = 24\\) diseased-healthy pairs. Count the pairs in which the diseased patient has the higher score: 0.90 beats all 6, 0.80 beats all 6, 0.55 beats 5 (all but 0.70), 0.40 beats 4. Total 21, and \\(21/24 = 0.875\\). Same answer.</p>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 330 320\" role=\"img\" aria-label=\"Step-shaped ROC curve of the ten-patient example with the chance diagonal\">\n  <line x1=\"40\" y1=\"280\" x2=\"300\" y2=\"280\" stroke=\"currentColor\"/>\n  <line x1=\"40\" y1=\"280\" x2=\"40\" y2=\"20\" stroke=\"currentColor\"/>\n  <line x1=\"40\" y1=\"280\" x2=\"300\" y2=\"20\" stroke=\"currentColor\" stroke-dasharray=\"5 5\" opacity=\"0.6\"/>\n  <polyline points=\"40,280 40,215 40,150 83.3,150 83.3,85 126.7,85 126.7,20 300,20\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"/>\n  <circle cx=\"126.7\" cy=\"20\" r=\"5\" fill=\"var(--exam)\"/>\n  <text x=\"135\" y=\"40\" font-size=\"13\" fill=\"currentColor\">best Youden J (threshold 0.40)</text>\n  <text x=\"200\" y=\"215\" font-size=\"13\" fill=\"currentColor\">chance (AUC 0.5)</text>\n  <text x=\"170\" y=\"305\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">False positive rate (1 − specificity)</text>\n  <text x=\"18\" y=\"150\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\" transform=\"rotate(-90 18 150)\">True positive rate</text>\n  <text x=\"36\" y=\"296\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0</text>\n  <text x=\"300\" y=\"296\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">1</text>\n  <text x=\"34\" y=\"24\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">1</text>\n</svg>\n<figcaption>The ROC curve of the ten-patient example (AUC 0.875). Up-steps are diseased patients, right-steps healthy ones. The dashed diagonal is a coin toss.</figcaption>\n</figure>\n\n<div class=\"callout math\">\n<p>The AUC (also called the <strong>c-statistic</strong> or concordance index) has a probabilistic meaning:</p>\n\\[ \\text{AUC} = P(\\text{score of a random diseased patient} > \\text{score of a random healthy patient}) \\]\n<p>(ties count one half). It equals the Mann-Whitney U statistic divided by \\(n_D \\times n_H\\). For two normal score distributions with equal spread separated by \\(d'\\) standard deviations, \\(\\text{AUC} = \\Phi(d'/\\sqrt{2})\\): \\(d' = 1\\) gives 0.76, \\(d' = 2\\) gives 0.92.</p>\n<p>Youden's index at a threshold is \\(J = \\text{sens} + \\text{spec} - 1 = \\text{TPR} - \\text{FPR}\\), the vertical distance from the diagonal; the threshold with the largest \\(J\\) is one common choice of cut-off.</p>\n</div>\n\n<h2>Reading and comparing ROC curves</h2>\n<ul>\n<li><strong>Diagonal</strong>: random guessing, AUC 0.5.</li>\n<li><strong>Top-left corner</strong> (FPR 0, TPR 1): a perfect classifier, AUC 1. The closer a curve hugs the top-left, the better the model discriminates.</li>\n<li>A curve <strong>below</strong> the diagonal (AUC &lt; 0.5) is worse than chance; flipping its predictions gives AUC \\(1 - \\text{AUC}\\).</li>\n<li>If one curve lies entirely above another, it is better at every threshold. If curves <strong>cross</strong>, the better model depends on which region (high sensitivity or high specificity) matters clinically, and AUC alone can mislead.</li>\n</ul>\n<p>Rough labels often quoted for AUC: 0.5 none, 0.7 to 0.8 acceptable, 0.8 to 0.9 excellent, above 0.9 outstanding. They are conventions, not laws.</p>\n\n<div class=\"widget\" data-widget=\"roc-explorer\" data-opts='{\"separation\": 1.5, \"prevalence\": 0.1}'></div>\n<p><strong>Try it (3 minutes).</strong> Start: separation \\(d' = 1.5\\), threshold 1.00, prevalence 10%. Read AUC 0.856 (\\(=\\Phi(1.5/\\sqrt2)\\)), sensitivity 69.1% and specificity 84.1%. Press <strong>Jump to best Youden's J</strong>: the threshold moves to 0.75, sensitivity and specificity both become 77.3%, J is 0.547, and the AUC is still 0.856. Then set <strong>Separation</strong> to 0: the two score curves coincide and AUC drops to 0.500, the diagonal. Moving the threshold moves you along the curve; only better separation moves the curve itself.</p>\n\n<div class=\"callout key\">\n<p>ROC and AUC are built from sensitivity and specificity only, so they do <strong>not</strong> depend on prevalence or on the class ratio of the test set. AUC is also unchanged by any transformation of the scores that keeps their order (it measures ranking, not the size of the predicted risks). That is why AUC tells you nothing about calibration (lesson 5).</p>\n</div>\n\n<div class=\"callout exam\">\n<p>A past question shows three ROC curves, C1, C2 and C3, and asks which is best and worst. Look for the curve closest to the top-left corner (largest area): that is the best; the one closest to the diagonal is the worst. In that figure C3 bows furthest to the top-left, then C2, and C1 sits nearest the diagonal, so C3 is best and C1 worst.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Two traps. First, the x-axis is <em>1 − specificity</em>, not specificity: a curve that rises steeply on the left has high sensitivity at low false-positive rates. Second, a high AUC does not mean the model is useful at your threshold, nor that its risks are correct: an AUC of 0.90 is compatible with a PPV of 10% in a screening population.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: AUC for survival models and multiclass problems</summary>\n<p>For time-to-event outcomes the analogue is Harrell's C-index: the fraction of comparable patient pairs in which the patient who had the event earlier was given the higher risk. For more than two classes, AUC is computed one-versus-rest for each class and then macro- or micro-averaged.</p>\n</details>\n",
      "keyPoints": [
        "ROC curve: TPR (sensitivity) on the y-axis against FPR (1 − specificity) on the x-axis, one point per threshold",
        "AUC = probability that a random diseased patient scores higher than a random healthy one; 0.5 = chance, 1 = perfect",
        "AUC can be computed by counting concordant diseased-healthy pairs (Mann-Whitney U / (nD × nH))",
        "The curve closest to the top-left corner is best; the one nearest the diagonal is worst",
        "Youden's J = sensitivity + specificity − 1, the vertical distance to the diagonal; maximise it to pick a cut-off",
        "ROC/AUC do not depend on prevalence and are unchanged by monotone rescaling of scores, so they say nothing about calibration",
        "Crossing ROC curves: compare in the clinically relevant region, not by AUC alone"
      ],
      "videos": [
        {
          "id": "4jRBRDbJemM",
          "note": "Builds an ROC curve threshold by threshold, then the AUC."
        },
        {
          "id": "OAl6eAyP-yo",
          "note": "A second, compact explanation of ROC and AUC."
        },
        {
          "id": "4pxUCv2ERVo",
          "note": "Discrimination versus calibration for clinical prediction models (also used in lesson 5)."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "What does an AUC of 0.80 mean?",
          "options": [
            "The model is correct for 80% of patients",
            "At the best threshold sensitivity is 80%",
            "A randomly chosen diseased patient has a higher score than a randomly chosen healthy patient 80% of the time",
            "80% of positive predictions are correct"
          ],
          "answer": 2,
          "explain": "AUC is a ranking probability (concordance). It is not accuracy, not a sensitivity, and not a PPV."
        },
        {
          "type": "numeric",
          "q": "Diseased scores: 0.9, 0.6. Healthy scores: 0.7, 0.4, 0.2. What is the AUC? (decimal)",
          "answer": 0.8333,
          "tolerance": 0.005,
          "explain": "There are \\(2\\times 3 = 6\\) pairs. 0.9 beats all three healthy scores; 0.6 beats 0.4 and 0.2 but not 0.7. Concordant pairs: 5, so AUC \\(= 5/6 \\approx 0.833\\)."
        },
        {
          "type": "tf",
          "q": "If every predicted risk of a model is divided by 2, its AUC is halved.",
          "answer": false,
          "explain": "Dividing all scores by 2 keeps their order, so every ROC point and the AUC stay the same. Calibration, however, gets much worse."
        },
        {
          "type": "numeric",
          "q": "At some threshold a test has sensitivity 0.85 and specificity 0.70. What is Youden's J? (decimal)",
          "answer": 0.55,
          "tolerance": 0.005,
          "explain": "\\(J = 0.85 + 0.70 - 1 = 0.55\\)."
        },
        {
          "type": "mcq",
          "q": "A model has AUC 0.30 on a test set. What is the best interpretation?",
          "options": [
            "It is useless and should be discarded",
            "Its scores are systematically inverted; reversing them gives AUC 0.70",
            "It is well calibrated",
            "It has 30% accuracy"
          ],
          "answer": 1,
          "explain": "An AUC below 0.5 means the ranking is consistently the wrong way round, often a label-coding error. Flipping the score gives \\(1 - 0.30 = 0.70\\)."
        }
      ],
      "examQuestions": [
        "1404-080"
      ]
    },
    {
      "id": "m06-l04",
      "title": "Precision-recall curves and metrics for imbalanced data",
      "minutes": 30,
      "topics": [
        "EVA-04"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> A precision-recall (PR) curve plots precision (PPV) against recall (sensitivity). Its chance level is the prevalence, not 0.5, and it changes with prevalence while the ROC curve does not. Tiny example: sensitivity 80% and specificity 90% give precision 0.89 in a 50:50 test set but 0.075 at 1% prevalence. Trap: choosing accuracy for imbalanced data, or assuming a high ROC AUC means few false alarms.</p>\n<p><strong>Direct exam:</strong> 1400-066 (imbalanced classes; options precision, recall, accuracy and ROC AUC: choose ROC AUC). Its near-duplicate 1404-073 is in lesson 2. <strong>Lab, 3 minutes:</strong> switch the explorer below to its precision-recall view and change only the prevalence.</p>\n</div>\n\n<p>The ROC curve is blind to prevalence, which is a virtue when you want a property of the model alone and a weakness when the disease is rare and what you care about is how many alarms are real. The <span class=\"term\" data-term=\"Precision-recall curve\">precision-recall (PR) curve</span> puts that question on the y-axis.</p>\n\n<h2>The curve</h2>\n<p>Same scores, same thresholds, different axes: recall (sensitivity) on the x-axis and precision (PPV) on the y-axis. As the threshold falls, recall rises and precision usually falls. The summary is the area under the PR curve, usually computed as <span class=\"term\" data-term=\"Average precision\">average precision</span> (AP):</p>\n<div class=\"callout math\">\n\\[ \\text{AP} = \\sum_n (R_n - R_{n-1})\\, P_n \\]\n<p>the precision at each threshold weighted by the step in recall. A useless model has precision equal to the prevalence at every recall, so the <strong>baseline of a PR curve is the prevalence</strong>, not 0.5. A perfect model has AP 1.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>The ten-patient example from lesson 3</strong> (4 diseased, 6 healthy; ranked D, D, H, D, H, D, H, H, H, H). Each time a diseased patient is reached, recall rises by 0.25:</p>\n<table class=\"data\">\n<thead><tr><th>Diseased patient reached</th><th class=\"num\">Recall</th><th class=\"num\">Precision at that point</th></tr></thead>\n<tbody>\n<tr><td>1st (rank 1)</td><td class=\"num\">0.25</td><td class=\"num\">1/1 = 1.00</td></tr>\n<tr><td>2nd (rank 2)</td><td class=\"num\">0.50</td><td class=\"num\">2/2 = 1.00</td></tr>\n<tr><td>3rd (rank 4)</td><td class=\"num\">0.75</td><td class=\"num\">3/4 = 0.75</td></tr>\n<tr><td>4th (rank 6)</td><td class=\"num\">1.00</td><td class=\"num\">4/6 = 0.667</td></tr>\n</tbody>\n</table>\n<p>\\(\\text{AP} = 0.25(1 + 1 + 0.75 + 0.667) = 0.854\\), against a baseline of 0.4 (the prevalence in this set). The ROC AUC was 0.875 against a baseline of 0.5.</p>\n</div>\n\n<h2>Why the two curves disagree when disease is rare</h2>\n<div class=\"callout example\">\n<p>Take one operating point: sensitivity 0.80, FPR 0.10 (specificity 0.90). On the ROC plot it is the same point in every population. Now count:</p>\n<ul>\n<li>Balanced test set, 1,000 diseased and 1,000 healthy: 800 TP, 100 FP, precision \\(800/900 = 0.89\\).</li>\n<li>Screening, 100,000 people at 1% prevalence (1,000 diseased, 99,000 healthy): 800 TP, 9,900 FP, precision \\(800/10{,}700 = 0.075\\).</li>\n</ul>\n<p>Even a model with FPR 0.01 at the same sensitivity would give 990 false positives and precision \\(800/1{,}790 = 0.45\\). A tiny-looking FPR on the ROC plot is multiplied by a huge number of healthy people. The PR curve shows this immediately; the ROC curve hides it.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"roc-explorer\" data-opts='{\"separation\": 2, \"prevalence\": 0.01}'></div>\n<p><strong>Try it (3 minutes).</strong> The explorer opens with \\(d' = 2\\) and prevalence 1%. Click the <strong>Precision–recall</strong> tab above the curve. AUC is 0.921 but average precision only 0.269 (baseline 0.010). At threshold 1.00 sensitivity and specificity are both 84.1%, yet PPV is 5.1%: about 19 false alarms for every true case. Now drag <strong>Prevalence</strong> up to 50%: AUC stays 0.921, while average precision rises to 0.922 and PPV to 84.1%. Only the PR view shows what a rare disease does to the alarms.</p>\n\n<table class=\"data\">\n<thead><tr><th></th><th>ROC curve / AUC</th><th>PR curve / AP</th></tr></thead>\n<tbody>\n<tr><td>Axes</td><td>TPR vs FPR</td><td>Precision vs recall</td></tr>\n<tr><td>Uses true negatives?</td><td>Yes (through FPR)</td><td>No</td></tr>\n<tr><td>Depends on prevalence?</td><td>No</td><td>Yes</td></tr>\n<tr><td>Chance level</td><td>0.5</td><td>The prevalence</td></tr>\n<tr><td>Best for</td><td>Comparing models across populations; balanced or moderately imbalanced data</td><td>Rare positive class where false alarms matter (screening, rare-event detection, retrieval)</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout key\">\n<p>For imbalanced data, never report accuracy alone. Prefer threshold-free measures (ROC AUC, and PR AUC when positives are rare) and, at the chosen threshold, F1, MCC, balanced accuracy, or sensitivity together with PPV. Because the PR curve depends on prevalence, a PR AUC from a 50:50 case-control set cannot be compared with one from a 1% screening cohort.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>The 1400 paper asked (1400-066): for a two-class problem where one class has far more samples, which metric is most suitable: precision, recall, accuracy, or the area under the ROC curve? Accuracy is the trap. Precision or recall alone each describe one side and can be gamed. The area under the ROC curve uses both classes, summarises every threshold and is not distorted by the class ratio, so it is the intended answer. (A specialist might say PR AUC is even better for extreme imbalance, but it was not among the options.) The 1404 paper asked the same idea with F1 among the options (1404-073, lesson 2): there, choose F1.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>\"ROC AUC is not affected by imbalance\" means its <em>value</em> does not shift with the class ratio; it does not mean it reflects what clinicians experience at low prevalence. A screening model with AUC 0.95 can still produce 10 false alarms for every true case. Report PPV at the operating threshold as well.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: fixing imbalance in training versus in evaluation</summary>\n<p>Resampling (undersampling the majority, oversampling or SMOTE for the minority) and class weights change how a model is <em>trained</em>. The test set should keep the real-world class ratio, otherwise PPV, precision and calibration measured on it are wrong for deployment. Oversampling also shifts predicted risks upwards, so a model trained this way usually needs recalibration.</p>\n</details>\n",
      "keyPoints": [
        "PR curve: precision (y) against recall (x); summarised by average precision (PR AUC)",
        "The chance baseline of a PR curve is the prevalence; of a ROC curve, 0.5",
        "PR curves ignore true negatives and depend on prevalence; ROC curves do neither",
        "With a rare positive class, a small FPR still produces many false positives: the PR curve shows it, the ROC curve hides it",
        "Imbalanced data: avoid accuracy; prefer ROC AUC, PR AUC, F1, MCC or balanced accuracy",
        "Exam: among precision, recall, accuracy and ROC AUC, choose ROC AUC; among accuracy, F1, precision and recall, choose F1"
      ],
      "videos": [
        {
          "id": "rlZVRpMAbTg",
          "note": "ROC AUC versus PR AUC side by side, and why imbalance separates them."
        },
        {
          "id": "Eix70D-H5ag",
          "note": "Imbalanced data in practice: metrics, resampling and class weights (long lecture; the metrics part is enough)."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "In a dataset with 2% positives, what precision does a random (uninformative) classifier have at any threshold?",
          "options": [
            "About 0.5",
            "About 0.02",
            "About 0.98",
            "It depends on the threshold"
          ],
          "answer": 1,
          "explain": "An uninformative classifier flags positives and negatives at the same rate, so its flagged group has the population mix: precision equals the prevalence, 0.02."
        },
        {
          "type": "multi",
          "q": "Which change when the same model is evaluated on a test set with a much lower prevalence? (choose all that apply)",
          "options": [
            "ROC AUC",
            "Average precision (PR AUC)",
            "Precision at a fixed threshold",
            "Recall at a fixed threshold"
          ],
          "answer": [
            1,
            2
          ],
          "explain": "Precision and therefore the PR curve depend on prevalence. ROC AUC and recall (sensitivity) do not."
        },
        {
          "type": "numeric",
          "q": "Sensitivity 0.9 and specificity 0.95 in a population of 10,000 with 1% prevalence. What is the precision? (decimal)",
          "answer": 0.1538,
          "tolerance": 0.005,
          "explain": "100 diseased give 90 TP; 9,900 healthy give \\(0.05\\times 9{,}900 = 495\\) FP. Precision \\(= 90/585 \\approx 0.154\\)."
        },
        {
          "type": "tf",
          "q": "The precision-recall curve uses the number of true negatives.",
          "answer": false,
          "explain": "Precision \\(= TP/(TP+FP)\\) and recall \\(= TP/(TP+FN)\\); TN appears in neither, which is why the PR curve focuses on the rare positive class."
        }
      ],
      "examQuestions": [
        "1400-066"
      ]
    },
    {
      "id": "m06-l05",
      "title": "Calibration and the Brier score",
      "minutes": 35,
      "topics": [
        "EVA-05"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Discrimination (does the model rank sicker patients higher? measured by AUC) is not calibration (are the predicted risks numerically right? measured by the calibration plot, its slope and the observed/expected ratio). The Brier score, the mean of \\((p_i - y_i)^2\\) with \\(p_i\\) the predicted risk and \\(y_i\\) the 0/1 outcome, rewards both. Tiny example: risks 0.8, 0.3, 0.1 with outcomes 1, 1, 0 give Brier \\(= (0.04 + 0.49 + 0.01)/3 = 0.18\\). Trap: assuming a high AUC means the risks are correct.</p>\n<p><strong>Past papers:</strong> no question on calibration so far; it is a prescribed topic (EVA-05) studied here as extension. <strong>Lab, 3 minutes:</strong> click through the calibration presets below and watch the AUC stay fixed.</p>\n</div>\n\n<p>A model that ranks patients well (high AUC) can still give the wrong numbers. If it tells a patient \"your 10-year cardiovascular risk is 30%\" and the true risk of people like her is 15%, statins, counselling and shared decisions are all built on a wrong number. <span class=\"term\" data-term=\"Calibration\">Calibration</span> asks: <em>when the model says 30%, do about 30 in 100 such patients have the event?</em></p>\n\n<h2>Discrimination versus calibration</h2>\n<table class=\"data\">\n<thead><tr><th></th><th>Discrimination</th><th>Calibration</th></tr></thead>\n<tbody>\n<tr><td>Question</td><td>Does the model rank sicker patients above healthier ones?</td><td>Are the predicted probabilities numerically right?</td></tr>\n<tr><td>Measured by</td><td>AUC / c-statistic, ROC curve</td><td>Calibration plot, calibration slope and intercept, observed/expected ratio</td></tr>\n<tr><td>Affected by rescaling the risks?</td><td>No (order unchanged)</td><td>Yes</td></tr>\n<tr><td>Affected by a change in prevalence?</td><td>No</td><td>Yes: risks become systematically too high or too low</td></tr>\n</tbody>\n</table>\n<p>Divide every predicted risk by two: the ranking, the ROC curve and the AUC are identical, but the model now underestimates everyone's risk by half. Good discrimination is necessary but not sufficient.</p>\n\n<h2>The calibration plot</h2>\n<p>Group patients by predicted risk (often into tenths, or with a smooth curve), and for each group plot the mean predicted risk (x-axis) against the observed event rate (y-axis). A perfectly calibrated model lies on the 45° diagonal.</p>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 330 320\" role=\"img\" aria-label=\"Calibration plot: an overfitted model's points lie above the diagonal at low predicted risk and below it at high predicted risk\">\n  <line x1=\"40\" y1=\"280\" x2=\"300\" y2=\"280\" stroke=\"currentColor\"/>\n  <line x1=\"40\" y1=\"280\" x2=\"40\" y2=\"20\" stroke=\"currentColor\"/>\n  <line x1=\"40\" y1=\"280\" x2=\"300\" y2=\"20\" stroke=\"currentColor\" stroke-dasharray=\"5 5\" opacity=\"0.6\"/>\n  <polyline points=\"53,254 92,215 144,170.8 196,137 248,103.2 287,77.2\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2.5\"/>\n  <circle cx=\"53\" cy=\"254\" r=\"4\" fill=\"var(--bad)\"/>\n  <circle cx=\"92\" cy=\"215\" r=\"4\" fill=\"var(--bad)\"/>\n  <circle cx=\"144\" cy=\"170.8\" r=\"4\" fill=\"var(--bad)\"/>\n  <circle cx=\"196\" cy=\"137\" r=\"4\" fill=\"var(--bad)\"/>\n  <circle cx=\"248\" cy=\"103.2\" r=\"4\" fill=\"var(--bad)\"/>\n  <circle cx=\"287\" cy=\"77.2\" r=\"4\" fill=\"var(--bad)\"/>\n  <text x=\"200\" y=\"50\" font-size=\"13\" fill=\"currentColor\">perfect calibration</text>\n  <text x=\"225\" y=\"135\" font-size=\"13\" fill=\"var(--bad)\">too extreme</text>\n  <text x=\"170\" y=\"305\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">Mean predicted risk</text>\n  <text x=\"18\" y=\"150\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\" transform=\"rotate(-90 18 150)\">Observed event rate</text>\n  <text x=\"36\" y=\"296\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0</text>\n  <text x=\"300\" y=\"296\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">1</text>\n  <text x=\"34\" y=\"24\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">1</text>\n</svg>\n<figcaption>Illustrative calibration plot of an overfitted model: its low predictions are too low and its high predictions too high (points flatter than the diagonal, calibration slope below 1).</figcaption>\n</figure>\n\n<ul>\n<li><strong>Calibration-in-the-large</strong> (mean calibration): is the average predicted risk equal to the observed event rate? Summarised by the observed/expected ratio (O/E) or the calibration intercept. Points all above the diagonal: the model <em>underestimates</em> risk; all below: it <em>overestimates</em>.</li>\n<li><strong>Calibration slope</strong>: fit the outcome against the model's log-odds. Slope 1 is ideal. <strong>Slope &lt; 1</strong>: predictions are too extreme (high risks too high, low risks too low), the typical sign of an overfitted model. <strong>Slope &gt; 1</strong>: predictions too moderate.</li>\n</ul>\n\n<div class=\"widget\" data-widget=\"calibration\" data-opts='{\"spread\": 1.8}'></div>\n<p><strong>Try it (3 minutes).</strong> The widget opens on an over-confident model (spread ×1.80, like the figure above): AUC 0.790, calibration slope 0.56, observed/expected 0.78, Brier 0.1535. Press <strong>Well calibrated</strong>: slope 1.00, O/E 0.99, Brier 0.1372, and the AUC is still 0.790. Press <strong>Overestimates risk</strong>: O/E 0.58 (451 events observed where 779 were expected). Press <strong>Under-confident</strong>: slope 1.82. Four calibrations, one AUC: discrimination cannot tell you whether the numbers are right. (<strong>New cohort</strong> draws other patients, so the numbers then change slightly.)</p>\n\n<div class=\"callout math\">\n<p>The <span class=\"term\" data-term=\"Brier score\">Brier score</span> is the mean squared error of probabilistic predictions \\(p_i\\) against outcomes \\(y_i \\in \\{0, 1\\}\\):</p>\n\\[ \\text{Brier} = \\frac{1}{N}\\sum_{i=1}^{N} (p_i - y_i)^2 \\]\n<p>0 is perfect; lower is better. It rewards both discrimination and calibration. A model that gives everyone the prevalence \\(\\bar{y}\\) scores \\(\\bar{y}(1-\\bar{y})\\), so the <strong>scaled Brier score</strong> \\(1 - \\text{Brier}/[\\bar{y}(1-\\bar{y})]\\) says how much better than this \"no-information\" model you are.</p>\n<p>The expected calibration error used in deep learning bins the predictions and averages the gap between mean confidence and observed frequency: \\(\\text{ECE} = \\sum_b \\frac{n_b}{N}\\,\\lvert \\text{observed}_b - \\text{predicted}_b \\rvert\\).</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Brier score for five patients.</strong> Predicted risks 0.9, 0.7, 0.2, 0.1, 0.6; outcomes 1, 0, 0, 0, 1.</p>\n<p>Squared errors: \\((0.9-1)^2 = 0.01\\), \\((0.7-0)^2 = 0.49\\), \\((0.2)^2 = 0.04\\), \\((0.1)^2 = 0.01\\), \\((0.6-1)^2 = 0.16\\). Sum 0.71, so Brier \\(= 0.71/5 = 0.142\\).</p>\n<p>Prevalence is 2/5 = 0.4, so the no-information Brier is \\(0.4 \\times 0.6 = 0.24\\) and the scaled Brier is \\(1 - 0.142/0.24 = 0.41\\).</p>\n<p><strong>Calibration-in-the-large.</strong> In a validation cohort of 500 patients the model's mean predicted risk is 10%, so it expects 50 events; 75 occur. \\(O/E = 75/50 = 1.5\\): the model underestimates risk by a third (observed 15% against predicted 10%).</p>\n</div>\n\n<h2>Why models lose calibration and how to fix it</h2>\n<ul>\n<li><strong>Overfitting</strong>: too many parameters for the data give over-confident risks (slope &lt; 1). Shrinkage and penalisation (ridge, lasso) help.</li>\n<li><strong>Prevalence or case-mix shift</strong>: a model trained in a tertiary centre and used in primary care overestimates risk. AUC may hold while calibration fails.</li>\n<li><strong>Resampling for imbalance</strong>: oversampling the rare class inflates every predicted risk.</li>\n<li><strong>Modern neural networks</strong> are often over-confident; temperature scaling (dividing the logits by a learned constant before the softmax) is a simple fix.</li>\n<li><strong>Recalibration</strong> on local data: logistic (Platt) recalibration fits a new intercept and slope; isotonic regression fits a monotone step function. Neither changes the ranking, so AUC is unchanged.</li>\n</ul>\n\n<div class=\"callout clinical\">\n<p>Calibration is what matters when a number is shown to a patient or compared with a treatment threshold (\"start a statin above 10% risk\"). A miscalibrated model with a fine AUC can systematically over-treat or under-treat a whole population. TRIPOD+AI (2024), the reporting guideline for prediction models, asks for both discrimination and calibration to be reported.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>No past paper has asked about calibration yet; practise these angles: \"a model has a high AUC but predicted risks are consistently too high: what is wrong?\" (calibration, not discrimination); \"which measure reflects both discrimination and calibration?\" (Brier score); \"what does a calibration slope below 1 indicate?\" (overfitting, predictions too extreme).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>The Hosmer-Lemeshow test is still seen in papers, but a non-significant p-value does not prove good calibration (small samples have little power), and in large samples trivial miscalibration becomes significant. A calibration plot with its slope and intercept is more informative.</p>\n</div>\n",
      "keyPoints": [
        "Discrimination = ranking (AUC); calibration = whether predicted risks match observed event rates",
        "Calibration plot: mean predicted risk (x) against observed rate (y); perfect calibration lies on the diagonal",
        "Calibration slope < 1 = predictions too extreme, the typical sign of overfitting; > 1 = too moderate",
        "O/E > 1 (points above the diagonal) = the model underestimates risk",
        "Brier score = mean of (p − y)²; 0 is perfect; it reflects both discrimination and calibration",
        "No-information Brier = prevalence × (1 − prevalence); scaled Brier = 1 − Brier / that",
        "Recalibration (Platt, isotonic, temperature scaling) fixes calibration without changing the AUC"
      ],
      "videos": [
        {
          "id": "4pxUCv2ERVo",
          "note": "A physician-researcher explains discrimination and calibration of prediction models."
        },
        {
          "id": "BiaebXlgfNQ",
          "note": "The Brier score, briefly."
        },
        {
          "id": "eM7K8NKATB0",
          "note": "Pitfalls in clinical prediction model research, including calibration (longer talk)."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Predicted risks 0.8, 0.3, 0.1 and outcomes 1, 1, 0. What is the Brier score? (decimal)",
          "answer": 0.18,
          "tolerance": 0.005,
          "explain": "\\((0.8-1)^2 + (0.3-1)^2 + (0.1-0)^2 = 0.04 + 0.49 + 0.01 = 0.54\\); divided by 3 gives 0.18."
        },
        {
          "type": "mcq",
          "q": "A model's predictions are all multiplied by 0.5. What happens?",
          "options": [
            "AUC falls and calibration is unchanged",
            "AUC is unchanged and calibration changes",
            "Both fall",
            "Neither changes"
          ],
          "answer": 1,
          "explain": "Halving every score keeps the ranking, so the ROC curve and AUC are identical; but every predicted risk is now half as large, so calibration is altered (here, worsened if it was calibrated before)."
        },
        {
          "type": "mcq",
          "q": "A calibration slope of 0.7 on external validation most likely indicates:",
          "options": [
            "Predictions that are too moderate",
            "Overfitting: predictions that are too extreme",
            "Perfect calibration",
            "A low prevalence in the validation set"
          ],
          "answer": 1,
          "explain": "A slope below 1 means the observed risks vary less than the predicted ones: high predictions are too high and low ones too low, the classic consequence of overfitting."
        },
        {
          "type": "numeric",
          "q": "A model expects 80 events in a cohort; 60 occur. What is the observed/expected ratio? (decimal)",
          "answer": 0.75,
          "tolerance": 0.005,
          "explain": "\\(O/E = 60/80 = 0.75\\): the model overestimates risk."
        },
        {
          "type": "tf",
          "q": "A model with an AUC of 0.92 must be well calibrated.",
          "answer": false,
          "explain": "AUC only measures ranking. Any order-preserving distortion of the risks leaves AUC unchanged while ruining calibration."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m06-l06",
      "title": "Decision curve analysis and net benefit",
      "minutes": 30,
      "topics": [
        "EVA-06"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Net benefit \\(= TP/N - (FP/N)\\times p_t/(1-p_t)\\), where \\(p_t\\) is the threshold probability at which you would act. A model is useful at thresholds where its curve lies above both \"treat all\" and \"treat none\" (net benefit 0). Tiny example: N 1,000, TP 80, FP 150 and \\(p_t = 10\\%\\) give \\(0.080 - 0.150/9 = 0.063\\). Trap: forgetting that treat-all crosses zero exactly where \\(p_t\\) equals the prevalence.</p>\n<p><strong>Past papers:</strong> no question on decision curves so far; it is a prescribed topic (EVA-06) studied here as extension. <strong>Lab, 3 minutes:</strong> move the threshold in the widget below and compare the model with treat-all.</p>\n</div>\n\n<p>AUC says how well a model ranks, calibration whether its numbers are right. Neither answers the question a clinician actually asks: <em>if I act on this model, do my patients do better than if I treated everyone, or nobody?</em> <span class=\"term\" data-term=\"Decision curve analysis\">Decision curve analysis</span> (Vickers and Elkin, Medical Decision Making, 2006) answers it with one quantity, the <span class=\"term\" data-term=\"Net benefit\">net benefit</span>.</p>\n\n<h2>The threshold probability carries your values</h2>\n<p>Suppose you would order a biopsy if the risk of cancer were above 10%, but not below. That <span class=\"term\" data-term=\"Threshold probability\">threshold probability</span> \\(p_t\\) is where you are indifferent between acting and not acting, and it encodes how you weigh harms against benefits:</p>\n\\[ \\frac{p_t}{1-p_t} = \\frac{\\text{harm of an unnecessary intervention (a false positive)}}{\\text{benefit of a necessary one (a true positive)}} \\]\n<p>At \\(p_t = 10\\%\\) the odds are \\(0.1/0.9 = 1/9\\): you would accept 9 unnecessary biopsies to find one cancer. At \\(p_t = 20\\%\\) the odds are \\(1/4\\): you would accept 4.</p>\n\n<div class=\"callout math\">\n<p>For a model used at threshold \\(p_t\\) on \\(N\\) patients:</p>\n\\[ \\text{Net benefit} = \\frac{TP}{N} - \\frac{FP}{N}\\times\\frac{p_t}{1-p_t} \\]\n<p>True positives count fully; each false positive is charged at the exchange rate \\(p_t/(1-p_t)\\). The two reference strategies:</p>\n\\[ \\text{Treat none: } NB = 0, \\qquad \\text{Treat all: } NB = \\pi - (1-\\pi)\\,\\frac{p_t}{1-p_t} \\]\n<p>where \\(\\pi\\) is the prevalence. Treat-all equals \\(\\pi\\) at \\(p_t = 0\\) and crosses zero exactly at \\(p_t = \\pi\\).</p>\n<p>A net benefit of 0.06 means \"as good as finding 6 true cases per 100 patients with no false positives\".</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Prostate biopsy model, 1,000 men, prevalence of significant cancer 10%.</strong></p>\n<p>At \\(p_t = 0.10\\) the model flags men with 80 TP and 150 FP:</p>\n\\[ NB_{\\text{model}} = \\frac{80}{1000} - \\frac{150}{1000}\\times\\frac{0.1}{0.9} = 0.080 - 0.0167 = 0.063 \\]\n\\[ NB_{\\text{all}} = 0.10 - 0.90 \\times \\frac{0.1}{0.9} = 0.10 - 0.10 = 0 \\]\n<p>At \\(p_t = 0.20\\) the model (stricter now) gives 60 TP and 60 FP:</p>\n\\[ NB_{\\text{model}} = 0.060 - 0.060\\times 0.25 = 0.045, \\qquad NB_{\\text{all}} = 0.10 - 0.90\\times 0.25 = -0.125 \\]\n<p>At both thresholds the model beats treating everyone and treating no one, so using it would improve decisions for clinicians whose threshold lies in this range.</p>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 460 270\" role=\"img\" aria-label=\"Decision curve: model net benefit stays above treat-all and treat-none across thresholds from 0 to 40 percent\">\n  <line x1=\"50\" y1=\"230\" x2=\"430\" y2=\"230\" stroke=\"currentColor\"/>\n  <line x1=\"50\" y1=\"230\" x2=\"50\" y2=\"20\" stroke=\"currentColor\"/>\n  <line x1=\"50\" y1=\"163.3\" x2=\"430\" y2=\"163.3\" stroke=\"currentColor\" stroke-width=\"2\" stroke-dasharray=\"2 4\"/>\n  <polyline points=\"50,30 69,54.5 97.5,93.2 126,134.4 145,163.3 176.4,214.7 185.7,230\" fill=\"none\" stroke=\"var(--warn)\" stroke-width=\"2.5\"/>\n  <polyline points=\"50,30 59.5,40.9 69,49.9 97.5,69.5 126,83.2 145,90.4 192.5,104.7 240,115.2 287.5,123.3 335,130 382.5,135.6 430,140.3\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"/>\n  <text x=\"300\" y=\"120\" font-size=\"13\" fill=\"var(--accent)\">model</text>\n  <text x=\"190\" y=\"205\" font-size=\"13\" fill=\"var(--warn)\">treat all</text>\n  <text x=\"340\" y=\"180\" font-size=\"13\" fill=\"currentColor\">treat none (0)</text>\n  <text x=\"240\" y=\"258\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">Threshold probability</text>\n  <text x=\"50\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">0</text>\n  <text x=\"145\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">10%</text>\n  <text x=\"240\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">20%</text>\n  <text x=\"335\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">30%</text>\n  <text x=\"430\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">40%</text>\n  <text x=\"44\" y=\"34\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0.10</text>\n  <text x=\"44\" y=\"167\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0</text>\n  <text x=\"18\" y=\"125\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\" transform=\"rotate(-90 18 125)\">Net benefit</text>\n</svg>\n<figcaption>Decision curves for a well-calibrated model with moderate discrimination at 10% prevalence (computed from a binormal model). Treat-all starts at the prevalence and crosses zero at a threshold equal to the prevalence; the model is useful wherever its curve lies above both reference lines.</figcaption>\n</figure>\n\n<div class=\"widget\" data-widget=\"decision-curve\" data-opts='{\"prevalence\": 0.1}'></div>\n<p><strong>Try it (3 minutes).</strong> The widget starts at prevalence 10%, AUC 0.80 and \\(p_t = 15\\%\\): net benefit 0.032 for the model and −0.059 for treat-all. Set \\(p_t\\) to 10%: treat-all becomes exactly 0.000 (the threshold equals the prevalence) and the model 0.045. Set \\(p_t\\) to 20%: model 0.024, treat-all −0.125, the same treat-all value as the hand calculation above. Finally set <strong>Miscalibration</strong> to +1.00: the model's net benefit falls to 0.003 with the same AUC, because over-predicted risks push too many patients over the threshold.</p>\n\n<h2>Reading a decision curve</h2>\n<ul>\n<li>Plot net benefit against a <strong>range of reasonable thresholds</strong> (for example 5% to 30% for a biopsy), not the whole 0 to 100%.</li>\n<li>The best strategy at a given threshold is the one with the highest curve. A model is clinically useful where it lies above <em>both</em> treat-all and treat-none.</li>\n<li>A model with a good AUC but poor calibration can fall below treat-all or treat-none at some thresholds: decision curves penalise miscalibration.</li>\n<li>Net benefit can also be expressed as \"net reduction in unnecessary interventions per 100 patients\" compared with treating all.</li>\n</ul>\n\n<div class=\"callout pitfall\">\n<p>Net benefit is not a probability and has no fixed 0 to 1 scale; its maximum is the prevalence (all true cases found with no false positives). Compare curves with each other at the same threshold, not with an absolute cut-off.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>No past question has asked decision curves yet, but a hand calculation is easy to set: given TP, FP, N and \\(p_t\\), compute \\(TP/N - (FP/N)\\,p_t/(1-p_t)\\); and remember that treat-all crosses zero at \\(p_t\\) equal to the prevalence.</p>\n</div>\n",
      "keyPoints": [
        "Net benefit = TP/N − (FP/N) × pt/(1 − pt)",
        "The threshold probability pt expresses the harm/benefit trade-off: pt/(1 − pt) = harm of a false positive / benefit of a true positive",
        "At pt = 10% you accept 9 unnecessary interventions per true case; at 20%, 4",
        "Treat none has net benefit 0; treat all has NB = prevalence − (1 − prevalence) × pt/(1 − pt), which is 0 at pt = prevalence",
        "A model is useful at thresholds where its curve lies above both treat-all and treat-none",
        "Decision curves reflect both discrimination and calibration and answer the clinical-usefulness question"
      ],
      "videos": [
        {
          "id": "z_4myAG8NwM",
          "note": "Interpreting a decision curve on a real urology example."
        },
        {
          "id": "DmKq4oLl5E4",
          "note": "Where the threshold-probability weighting comes from."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "N = 500, TP = 40, FP = 100, threshold probability 0.2. What is the net benefit? (decimal)",
          "answer": 0.03,
          "tolerance": 0.002,
          "explain": "\\(40/500 - (100/500)\\times(0.2/0.8) = 0.08 - 0.2\\times 0.25 = 0.08 - 0.05 = 0.03\\)."
        },
        {
          "type": "numeric",
          "q": "Prevalence is 15%. At which threshold probability does the treat-all strategy have net benefit exactly 0? (decimal)",
          "answer": 0.15,
          "tolerance": 0.001,
          "explain": "Treat-all net benefit \\(= \\pi - (1-\\pi)\\,p_t/(1-p_t)\\) equals 0 when \\(p_t/(1-p_t) = \\pi/(1-\\pi)\\), that is \\(p_t = \\pi = 0.15\\)."
        },
        {
          "type": "mcq",
          "q": "A surgeon would accept 4 unnecessary operations to perform 1 necessary one. What is her threshold probability?",
          "options": [
            "4%",
            "20%",
            "25%",
            "80%"
          ],
          "answer": 1,
          "explain": "Odds \\(p_t/(1-p_t) = 1/4\\), so \\(p_t = 1/5 = 20\\%\\)."
        },
        {
          "type": "tf",
          "q": "If a model's decision curve lies below the treat-all line at a clinician's threshold, that clinician would do better ignoring the model and treating everyone.",
          "answer": true,
          "explain": "The strategy with the highest net benefit at your threshold is the best one; there, treat-all beats the model."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m06-l07",
      "title": "Agreement and error: kappa, Bland-Altman and regression metrics",
      "minutes": 35,
      "topics": [
        "EVA-07"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Cohen's kappa \\(\\kappa = (p_o - p_e)/(1 - p_e)\\) is agreement beyond chance (\\(p_o\\) observed agreement, \\(p_e\\) agreement expected by chance). Bland-Altman limits of agreement are the mean difference \\(\\pm 1.96\\) standard deviations of the differences. For numerical predictions, RAE \\(= \\sum\\lvert\\hat y_i - y_i\\rvert / \\sum\\lvert y_i - \\bar y\\rvert\\) divides the model's total absolute error by that of always predicting \\(\\bar y\\), the mean of the true values. Tiny example: true values 2, 4, 6 and predictions 3, 4, 8 give RAE \\(= 3/4 = 0.75\\). Trap: dividing each error by its own true value (a percentage error) instead.</p>\n<p><strong>Direct exam:</strong> 1403-085 (RAE from three expert and three model probabilities: 66%). <strong>Lab:</strong> this lesson has no widget; do the 1403-085 calculation by hand before opening its worked answer.</p>\n</div>\n\n<p>Not every model outputs \"disease yes or no\". Some grade (normal, mild, severe), some measure (ejection fraction, tumour volume, a probability estimate compared with an expert's). And before you can judge a model against \"the truth\", you often have to ask how well two experts agree with each other. This lesson collects the measures for these situations.</p>\n\n<h2>Cohen's kappa: agreement beyond chance</h2>\n<p>Two radiologists who both call 90% of chest films normal will agree on most films just by chance. <span class=\"term\" data-term=\"Cohen's kappa\">Cohen's kappa</span> removes that chance agreement:</p>\n<div class=\"callout math\">\n\\[ \\kappa = \\frac{p_o - p_e}{1 - p_e} \\]\n<p>\\(p_o\\) is the observed proportion of agreement. \\(p_e\\) is the agreement expected by chance from each rater's own rates: \\(p_e = P_A(\\text{yes})P_B(\\text{yes}) + P_A(\\text{no})P_B(\\text{no})\\). \\(\\kappa = 1\\) is perfect agreement, 0 is chance-level, below 0 is worse than chance.</p>\n<p>Common descriptive labels (Landis and Koch, 1977): 0 to 0.20 slight, 0.21 to 0.40 fair, 0.41 to 0.60 moderate, 0.61 to 0.80 substantial, 0.81 to 1 almost perfect. For ordered grades, <strong>weighted kappa</strong> gives partial credit for near-misses (mild versus moderate counts less than mild versus severe).</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Two radiologists read 100 chest X-rays for pneumonia.</strong></p>\n<table class=\"data\">\n<thead><tr><th></th><th class=\"num\">B: pneumonia</th><th class=\"num\">B: no pneumonia</th><th class=\"num\">Total</th></tr></thead>\n<tbody>\n<tr><th>A: pneumonia</th><td class=\"num\">20</td><td class=\"num\">10</td><td class=\"num\">30</td></tr>\n<tr><th>A: no pneumonia</th><td class=\"num\">5</td><td class=\"num\">65</td><td class=\"num\">70</td></tr>\n<tr><th>Total</th><td class=\"num\">25</td><td class=\"num\">75</td><td class=\"num\">100</td></tr>\n</tbody>\n</table>\n<p>\\(p_o = (20 + 65)/100 = 0.85\\).</p>\n<p>\\(p_e = 0.30\\times 0.25 + 0.70\\times 0.75 = 0.075 + 0.525 = 0.60\\).</p>\n<p>\\(\\kappa = (0.85 - 0.60)/(1 - 0.60) = 0.25/0.40 = 0.625\\): substantial agreement, much less impressive than the raw 85%.</p>\n</div>\n\n<h2>Bland-Altman: do two measurements agree?</h2>\n<p>An AI tool measures left-ventricular ejection fraction (LVEF) from echo; a cardiologist measures it by hand. A high correlation does not prove agreement: a tool that always reads 10 points high correlates perfectly but is clinically wrong. The <span class=\"term\" data-term=\"Bland-Altman plot\">Bland-Altman plot</span> plots, for each patient, the <strong>difference</strong> between the two methods (y-axis) against their <strong>mean</strong> (x-axis).</p>\n<div class=\"callout math\">\n<p>Bias \\(= \\bar{d}\\), the mean of the differences \\(d_i\\). <span class=\"term\" data-term=\"Limits of agreement\">95% limits of agreement</span> \\(= \\bar{d} \\pm 1.96\\, s_d\\), where \\(s_d\\) is the standard deviation of the differences. About 95% of future differences should fall between them; whether that width is acceptable is a clinical judgement made in advance.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Five patients</strong>, LVEF (%) by cardiologist and by AI: 55/58, 40/38, 62/66, 30/35, 48/48.</p>\n<p>Differences (AI − cardiologist): 3, −2, 4, 5, 0. Bias \\(\\bar{d} = 10/5 = 2.0\\).</p>\n<p>Deviations from 2: 1, −4, 2, 3, −2; squares 1, 16, 4, 9, 4, sum 34; \\(s_d = \\sqrt{34/4} = \\sqrt{8.5} = 2.92\\).</p>\n<p>Limits: \\(2.0 \\pm 1.96\\times 2.92 = 2.0 \\pm 5.7\\), from −3.7 to +7.7 percentage points. The AI reads about 2 points high on average, and an individual reading may differ by up to about 8 points: probably too wide where 35% is a treatment cut-off.</p>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 480 250\" role=\"img\" aria-label=\"Bland-Altman plot of five LVEF differences with bias line at 2 and limits of agreement at minus 3.7 and plus 7.7\">\n  <line x1=\"50\" y1=\"220\" x2=\"460\" y2=\"220\" stroke=\"currentColor\"/>\n  <line x1=\"50\" y1=\"220\" x2=\"50\" y2=\"20\" stroke=\"currentColor\"/>\n  <line x1=\"50\" y1=\"145\" x2=\"460\" y2=\"145\" stroke=\"currentColor\" opacity=\"0.4\"/>\n  <line x1=\"50\" y1=\"120\" x2=\"460\" y2=\"120\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <line x1=\"50\" y1=\"48.6\" x2=\"460\" y2=\"48.6\" stroke=\"var(--bad)\" stroke-dasharray=\"6 4\"/>\n  <line x1=\"50\" y1=\"191.4\" x2=\"460\" y2=\"191.4\" stroke=\"var(--bad)\" stroke-dasharray=\"6 4\"/>\n  <circle cx=\"330\" cy=\"107.5\" r=\"5\" fill=\"currentColor\"/>\n  <circle cx=\"174.4\" cy=\"170\" r=\"5\" fill=\"currentColor\"/>\n  <circle cx=\"396.7\" cy=\"95\" r=\"5\" fill=\"currentColor\"/>\n  <circle cx=\"116.7\" cy=\"82.5\" r=\"5\" fill=\"currentColor\"/>\n  <circle cx=\"254.4\" cy=\"145\" r=\"5\" fill=\"currentColor\"/>\n  <text x=\"456\" y=\"115\" text-anchor=\"end\" font-size=\"12\" fill=\"var(--accent)\">bias +2.0</text>\n  <text x=\"456\" y=\"43\" text-anchor=\"end\" font-size=\"12\" fill=\"var(--bad)\">upper limit +7.7</text>\n  <text x=\"456\" y=\"206\" text-anchor=\"end\" font-size=\"12\" fill=\"var(--bad)\">lower limit −3.7</text>\n  <text x=\"255\" y=\"242\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">Mean of the two LVEF readings (25% to 70%)</text>\n  <text x=\"18\" y=\"120\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\" transform=\"rotate(-90 18 120)\">AI − cardiologist</text>\n  <text x=\"44\" y=\"149\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">0</text>\n</svg>\n<figcaption>Bland-Altman plot of the five-patient example: each dot is one patient; the solid line is the mean difference (bias), the dashed lines the 95% limits of agreement.</figcaption>\n</figure>\n\n<h2>Error metrics for continuous predictions</h2>\n<p>When a model predicts a number \\(\\hat{y}_i\\) (a risk percentage, a length of stay, a dose) and the reference is \\(y_i\\), with \\(\\bar{y}\\) the mean of the reference values:</p>\n<div class=\"callout math\">\n\\[ \\text{MAE} = \\frac{1}{n}\\sum \\lvert \\hat{y}_i - y_i\\rvert, \\qquad \\text{RMSE} = \\sqrt{\\frac{1}{n}\\sum (\\hat{y}_i - y_i)^2} \\]\n\\[ \\text{RAE} = \\frac{\\sum \\lvert \\hat{y}_i - y_i\\rvert}{\\sum \\lvert y_i - \\bar{y}\\rvert}, \\qquad \\text{RSE} = \\frac{\\sum (\\hat{y}_i - y_i)^2}{\\sum (y_i - \\bar{y})^2}, \\qquad R^2 = 1 - \\text{RSE} \\]\n<p>The <span class=\"term\" data-term=\"Relative absolute error\">relative absolute error</span> (RAE) compares the model's total absolute error with that of the simplest possible model, one that always predicts the mean \\(\\bar{y}\\). RAE below 1 (100%) means better than predicting the mean; 0 is perfect. RMSE punishes large errors more than MAE because errors are squared.</p>\n</div>\n\n<div class=\"callout example\">\n<p>Using the LVEF data (cardiologist as reference: 55, 40, 62, 30, 48; AI: 58, 38, 66, 35, 48):</p>\n<ul>\n<li>Absolute errors 3, 2, 4, 5, 0: sum 14, <strong>MAE = 2.8</strong>.</li>\n<li>Squared errors 9, 4, 16, 25, 0: sum 54, <strong>RMSE</strong> \\(= \\sqrt{54/5} = \\sqrt{10.8} = 3.29\\).</li>\n<li>\\(\\bar{y} = 235/5 = 47\\); deviations \\(\\lvert y - 47\\rvert\\) = 8, 7, 15, 17, 1, sum 48; <strong>RAE</strong> \\(= 14/48 = 0.29\\) (29%).</li>\n<li>\\(\\sum (y-\\bar{y})^2 = 64 + 49 + 225 + 289 + 1 = 628\\); RSE \\(= 54/628 = 0.086\\); \\(R^2 = 0.91\\).</li>\n</ul>\n</div>\n\n<div class=\"callout exam\">\n<p>The 1403 paper gave three expert probabilities (5%, 10%, 30%) and the model's (10%, 20%, 25%) and asked for the RAE. Steps: mean of the <em>reference</em> values (15%); model absolute errors 5 + 10 + 5 = 20; reference deviations from their mean 10 + 5 + 15 = 30; RAE = 20/30 ≈ 66%. The usual mistake is to divide each error by its own true value (a percentage error) instead of by the deviations from the mean.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Correlation is not agreement, and percentage agreement is not kappa. A Pearson r of 0.98 between AI and manual measurements can coexist with a large systematic bias; 90% raw agreement can be a kappa near zero if one category dominates.</p>\n</div>\n",
      "keyPoints": [
        "Cohen's kappa = (po − pe)/(1 − pe): agreement beyond chance; 0 = chance, 1 = perfect; 0.61–0.80 'substantial'",
        "pe = PA(yes)·PB(yes) + PA(no)·PB(no), from each rater's marginal rates",
        "Bland-Altman: difference against mean; bias = mean difference; limits of agreement = bias ± 1.96 SD of differences",
        "High correlation does not mean agreement: a constant bias leaves r unchanged",
        "MAE = mean |error|; RMSE = √(mean squared error) penalises big errors more",
        "RAE = Σ|ŷ − y| / Σ|y − ȳ|: the model's absolute error relative to always predicting the mean; R² = 1 − Σ(ŷ − y)²/Σ(y − ȳ)²"
      ],
      "videos": [
        {
          "id": "z4CiQPV0Mgw",
          "note": "Cohen's kappa computed step by step."
        },
        {
          "id": "hHsfn7jE79M",
          "note": "How to build and read a Bland-Altman plot."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Two raters agree on 80% of cases. Chance agreement computed from their marginals is 50%. What is Cohen's kappa? (decimal)",
          "answer": 0.6,
          "tolerance": 0.005,
          "explain": "\\(\\kappa = (0.80 - 0.50)/(1 - 0.50) = 0.30/0.50 = 0.60\\)."
        },
        {
          "type": "numeric",
          "q": "Reference values 2, 4, 6; predictions 3, 4, 8. What is the relative absolute error? (decimal)",
          "answer": 0.75,
          "tolerance": 0.005,
          "explain": "Absolute errors 1 + 0 + 2 = 3. Mean of the reference values is 4; deviations 2 + 0 + 2 = 4. RAE \\(= 3/4 = 0.75\\)."
        },
        {
          "type": "mcq",
          "q": "An AI blood-pressure estimator reads exactly 8 mmHg higher than the reference in every patient. Which statement is correct?",
          "options": [
            "Pearson correlation is low",
            "The Bland-Altman bias is 8 mmHg and the limits of agreement are narrow",
            "Kappa is 0",
            "RMSE is 0"
          ],
          "answer": 1,
          "explain": "All differences equal 8, so the bias is 8 and the SD of the differences is 0. The correlation is perfect (r = 1), showing that correlation does not detect bias. RMSE is 8, not 0."
        },
        {
          "type": "tf",
          "q": "For the same set of errors, RMSE is always at least as large as MAE.",
          "answer": true,
          "explain": "The root-mean-square of numbers is never smaller than their mean absolute value; they are equal only when all absolute errors are the same."
        },
        {
          "type": "mcq",
          "q": "Which agreement statistic suits two pathologists grading tumours as grade 1, 2 or 3?",
          "options": [
            "Unweighted kappa",
            "Weighted kappa",
            "Bland-Altman limits",
            "RAE"
          ],
          "answer": 1,
          "explain": "Grades are ordered categories, so a disagreement of one grade should count less than one of two grades: weighted kappa does that."
        }
      ],
      "examQuestions": [
        "1403-085"
      ]
    },
    {
      "id": "m06-l08",
      "title": "Cross-validation, bootstrapping and confidence intervals",
      "minutes": 40,
      "topics": [
        "EVA-08",
        "DAT-01"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> In k-fold cross-validation each of the \\(k\\) rounds tests on \\(n/k\\) records and trains on \\(n(k-1)/k\\), so \\(k\\) models are trained and the cost grows linearly in \\(k\\). Tiny example: 5,000 records with 4,500 for training leave 500 per test fold, so \\(k = 5000/500 = 10\\). The bootstrap resamples \\(n\\) records with replacement to estimate a confidence interval. Trap: dividing 4,500 by 500 (9) instead of 5,000 by 500.</p>\n<p><strong>Direct exam:</strong> 1401-098 (cost of k-fold: linear in k) and 1404-079 (k that trains on 4,500 of 5,000 records: 10). <strong>Lab, 4 minutes:</strong> the cross-validation widget (patient-level leakage) and the confidence-interval simulator below.</p>\n</div>\n\n<p>A metric computed on the data used to build the model is optimistic: the model has partly memorised that data. Honest evaluation needs data the model has not seen, and an honest report needs a statement of uncertainty. This lesson covers the two workhorses, <span class=\"term\" data-term=\"k-fold cross-validation\">k-fold cross-validation</span> and the <span class=\"term\" data-term=\"Bootstrap\">bootstrap</span>.</p>\n\n<h2>Hold-out, k-fold and leave-one-out</h2>\n<ul>\n<li><strong>Hold-out</strong>: split once, for example 80% training and 20% test. Simple, but with small medical datasets the estimate depends heavily on which patients landed in the test set, and 20% of precious data never trains the model.</li>\n<li><strong>k-fold cross-validation</strong>: split the data into \\(k\\) equal folds. Train on \\(k-1\\) folds, test on the remaining one, and repeat \\(k\\) times so that every fold is the test fold once. Report the mean (and spread) of the \\(k\\) scores.</li>\n<li><strong>Leave-one-out (LOOCV)</strong>: the extreme case \\(k = n\\); each model is tested on a single record.</li>\n</ul>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 460 200\" role=\"img\" aria-label=\"Five-fold cross-validation: five rounds, each with a different fold used for testing\">\n  <g font-size=\"13\" fill=\"currentColor\">\n    <text x=\"10\" y=\"35\">Round 1</text><text x=\"10\" y=\"70\">Round 2</text><text x=\"10\" y=\"105\">Round 3</text><text x=\"10\" y=\"140\">Round 4</text><text x=\"10\" y=\"175\">Round 5</text>\n  </g>\n  <g stroke=\"currentColor\" stroke-width=\"1\">\n    <rect x=\"80\" y=\"20\" width=\"70\" height=\"22\" fill=\"var(--exam)\" fill-opacity=\"0.55\"/><rect x=\"150\" y=\"20\" width=\"280\" height=\"22\" fill=\"var(--accent)\" fill-opacity=\"0.2\"/>\n    <rect x=\"80\" y=\"55\" width=\"70\" height=\"22\" fill=\"var(--accent)\" fill-opacity=\"0.2\"/><rect x=\"150\" y=\"55\" width=\"70\" height=\"22\" fill=\"var(--exam)\" fill-opacity=\"0.55\"/><rect x=\"220\" y=\"55\" width=\"210\" height=\"22\" fill=\"var(--accent)\" fill-opacity=\"0.2\"/>\n    <rect x=\"80\" y=\"90\" width=\"140\" height=\"22\" fill=\"var(--accent)\" fill-opacity=\"0.2\"/><rect x=\"220\" y=\"90\" width=\"70\" height=\"22\" fill=\"var(--exam)\" fill-opacity=\"0.55\"/><rect x=\"290\" y=\"90\" width=\"140\" height=\"22\" fill=\"var(--accent)\" fill-opacity=\"0.2\"/>\n    <rect x=\"80\" y=\"125\" width=\"210\" height=\"22\" fill=\"var(--accent)\" fill-opacity=\"0.2\"/><rect x=\"290\" y=\"125\" width=\"70\" height=\"22\" fill=\"var(--exam)\" fill-opacity=\"0.55\"/><rect x=\"360\" y=\"125\" width=\"70\" height=\"22\" fill=\"var(--accent)\" fill-opacity=\"0.2\"/>\n    <rect x=\"80\" y=\"160\" width=\"280\" height=\"22\" fill=\"var(--accent)\" fill-opacity=\"0.2\"/><rect x=\"360\" y=\"160\" width=\"70\" height=\"22\" fill=\"var(--exam)\" fill-opacity=\"0.55\"/>\n  </g>\n</svg>\n<figcaption>Five-fold cross-validation: in each round the darker fold (one fifth of the data) is the test set and the other four fifths train the model. Five models are trained in total.</figcaption>\n</figure>\n\n<div class=\"callout math\">\n<p>With \\(n\\) records and \\(k\\) folds:</p>\n\\[ \\text{test fold size} = \\frac{n}{k}, \\qquad \\text{training size per round} = n\\,\\frac{k-1}{k}, \\qquad k = \\frac{n}{\\text{test size}} = \\frac{n}{n - \\text{training size}} \\]\n<p><strong>Cost.</strong> k-fold trains \\(k\\) models. If one training run on \\(m\\) records costs \\(T(m)\\), the total is \\(k \\times T\\!\\left(n\\frac{k-1}{k}\\right)\\). Since \\(\\frac{k-1}{k}\\) lies between 0.5 and 1, the cost grows <strong>linearly in \\(k\\)</strong>: 10-fold costs about twice 5-fold. LOOCV trains \\(n\\) models, which is why it is reserved for small datasets or models with a shortcut formula (such as linear regression).</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>5,000 patient records.</strong></p>\n<ul>\n<li>\\(k = 5\\): test folds of 1,000, training on 4,000 each round, 5 models.</li>\n<li>\\(k = 10\\): test folds of 500, training on 4,500 each round, 10 models.</li>\n<li>LOOCV: test \"folds\" of 1, training on 4,999, 5,000 models.</li>\n</ul>\n<p>Asked the other way round: to train on 4,500 of 5,000 records, each test fold must hold \\(5000 - 4500 = 500\\) records, so \\(k = 5000/500 = 10\\).</p>\n</div>\n\n<p>Larger \\(k\\) means each model trains on more data (less pessimistic bias) but costs more, and the \\(k\\) estimates are more correlated (higher variance of the overall estimate). \\(k = 5\\) or \\(k = 10\\) is the usual compromise.</p>\n\n<h3>Cross-validation done right in medicine</h3>\n<ul>\n<li><strong>Stratified</strong> folds keep the same prevalence in every fold; essential when the disease is rare.</li>\n<li><strong>Group (patient-level) folds</strong>: if a patient has several images or admissions, all of them must sit in the same fold. Otherwise the model recognises the patient, not the disease, and the score is inflated (data leakage).</li>\n<li>Every preprocessing step learned from data (scaling, imputation, feature selection, oversampling) must be fitted inside each training fold only.</li>\n<li><strong>Nested cross-validation</strong>: when hyperparameters are tuned, an inner loop tunes and an outer loop estimates performance; tuning and testing on the same folds is optimistic.</li>\n</ul>\n\n<div class=\"widget\" data-widget=\"cross-validation\" data-opts='{\"k\": 5}'></div>\n<p><strong>Try it (2 minutes).</strong> Thirty patients contribute 2 to 8 images each. With the first data set, splitting <strong>by image</strong> reports 100.0% accuracy, splitting <strong>by patient</strong> 66.6%, and the true accuracy on 400 new patients is 67.5%. Move <strong>Number of folds k</strong> to 10: the by-patient estimate stays near the truth (66.2%) and the by-image estimate stays at 100%. More folds never cure leakage; keeping each patient's images in one fold does. (<strong>New data</strong> draws another cohort, so the numbers then change.)</p>\n\n<h2>The bootstrap</h2>\n<p>Bootstrapping treats your sample as a stand-in for the population. Draw \\(n\\) records <strong>with replacement</strong> from your \\(n\\) records: some appear twice or more, others not at all. Compute the metric on this resample. Repeat 1,000 to 2,000 times and look at the spread of the results.</p>\n<div class=\"callout math\">\n<p>The chance a given record is never drawn is \\((1 - 1/n)^n \\to e^{-1} \\approx 0.368\\). So each bootstrap sample contains about <strong>63.2%</strong> of the distinct records, and the remaining 36.8% (the \"out-of-bag\" records) can serve as a test set; random forests use exactly this.</p>\n<p><strong>Percentile confidence interval</strong>: with 2,000 bootstrap AUCs sorted in order, the 95% interval runs from the 2.5th percentile (the 50th value) to the 97.5th percentile (the 1,950th value).</p>\n</div>\n\n<pre class=\"code\"><code class=\"lang-python\">import numpy as np\nfrom sklearn.metrics import roc_auc_score\n\ndef bootstrap_auc_ci(y, p, B=2000, seed=0):\n    rng = np.random.default_rng(seed)\n    n = len(y)\n    aucs = []\n    for _ in range(B):\n        idx = rng.integers(0, n, n)          # n draws with replacement\n        if len(np.unique(y[idx])) == 2:      # need both classes\n            aucs.append(roc_auc_score(y[idx], p[idx]))\n    return np.percentile(aucs, [2.5, 97.5])\n</code></pre>\n\n<p>Bootstrapping also gives <strong>internal validation</strong> of a whole modelling process: refit the model in each bootstrap sample, measure how much better it does on its own sample than on the original data (the optimism), and subtract the average optimism from the apparent performance (Harrell's optimism-corrected bootstrap).</p>\n\n<div class=\"callout example\">\n<p><strong>A confidence interval for sensitivity.</strong> A model detects 40 of 50 cancers: sensitivity 0.80. The standard error of a proportion is \\(\\sqrt{p(1-p)/n} = \\sqrt{0.8\\times 0.2/50} = 0.057\\), so the approximate 95% interval is \\(0.80 \\pm 1.96\\times 0.057 = 0.80 \\pm 0.11\\), that is 0.69 to 0.91. The denominator is the number of <em>diseased</em> patients (50), not the whole test set, which is why sensitivity intervals in rare-disease studies are wide. (For small samples or values near 0 or 1, the Wilson interval is preferred to this simple Wald interval.)</p>\n</div>\n\n<div class=\"widget\" data-widget=\"ci-simulator\"></div>\n<p><strong>Try it (2 minutes).</strong> The simulator draws 100 studies of \\(n = 20\\). At 95% about 95 of the 100 intervals contain the true mean (97 in the first draw), with average width 14.2 mmHg. Choose 99%: the width grows to 19.4 mmHg. Back at 95%, set \\(n\\) to 80: the width falls to 6.7 mmHg, about half, because width shrinks with \\(\\sqrt n\\) and \\(\\sqrt{80/20} = 2\\). The same logic explains why a sensitivity based on only 20 diseased patients has a wide interval.</p>\n\n<div class=\"callout clinical\">\n<p>Internal validation (cross-validation, bootstrap) estimates performance in patients like the development cohort. <strong>External validation</strong> in a different hospital, country or later time period (temporal validation) tests transportability; performance, and especially calibration, usually drops. Regulators and journals increasingly expect it.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Two past patterns. (1) \"What is the computational complexity of k-fold cross-validation?\": you train \\(k\\) models, so it is <strong>linear in \\(k\\)</strong>. (2) \"With 5,000 records, what \\(k\\) gives 4,500 training records per fold?\": test fold \\(= 500\\), so \\(k = 5000/500 = 10\\).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Cross-validation produces \\(k\\) models for <em>estimating</em> performance; the model you deploy is usually refitted on all the data. And the folds must be split before any data-driven preprocessing, or leakage makes the cross-validated score meaningless.</p>\n</div>\n",
      "keyPoints": [
        "k-fold CV: k rounds, each training on (k − 1)/k of the data and testing on 1/k; every record is tested exactly once",
        "Test fold = n/k; k = n / (n − training size): 5,000 records with 4,500 for training → k = 10",
        "k-fold trains k models, so its cost is linear in k; LOOCV (k = n) trains n models",
        "Use stratified folds for rare outcomes and patient-level (grouped) folds when patients have several records",
        "Bootstrap: resample n records with replacement; each resample holds about 63.2% of distinct records (1 − 1/e)",
        "Percentile bootstrap 95% CI = 2.5th and 97.5th percentiles of the bootstrap distribution of the metric",
        "CI of sensitivity uses the number of diseased patients as n: wide when cases are few"
      ],
      "videos": [
        {
          "id": "fSytzGwwBVw",
          "note": "Cross-validation and k-fold in a few minutes."
        },
        {
          "id": "Xz0x-8-cgaQ",
          "note": "The main ideas of bootstrapping."
        },
        {
          "id": "TqOeMYtOc1w",
          "note": "Confidence intervals, built from the bootstrap."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A dataset has 1,200 records and you use 8-fold cross-validation. How many records train each model?",
          "answer": 1050,
          "tolerance": 0,
          "explain": "Each test fold has \\(1200/8 = 150\\) records, so each model trains on \\(1200 - 150 = 1050\\)."
        },
        {
          "type": "mcq",
          "q": "How does the computational cost of k-fold cross-validation grow with k (for a fixed dataset)?",
          "options": [
            "Constant",
            "Linearly",
            "Quadratically",
            "Exponentially"
          ],
          "answer": 1,
          "explain": "k models are trained, each on \\((k-1)/k\\) of the data, a fraction between 0.5 and 1, so the total cost is proportional to k."
        },
        {
          "type": "numeric",
          "q": "Roughly what percentage of distinct records appears in one bootstrap sample of a large dataset? (number, in %)",
          "answer": 63.2,
          "tolerance": 0.5,
          "explain": "\\(1 - (1 - 1/n)^n \\to 1 - 1/e \\approx 0.632\\)."
        },
        {
          "type": "tf",
          "q": "If one patient has five CT scans in the dataset, splitting the scans randomly into folds can inflate cross-validated performance.",
          "answer": true,
          "explain": "Scans of the same patient in training and test folds let the model match the patient rather than learn the disease: leakage. Split by patient."
        },
        {
          "type": "mcq",
          "q": "A study has only 20 diseased patients; the model detects 16. What best describes the 95% CI for sensitivity?",
          "options": [
            "Narrow, because the test set has 2,000 patients",
            "Wide, because only 20 diseased patients inform it",
            "Zero width, because sensitivity is a fixed property",
            "It cannot be computed"
          ],
          "answer": 1,
          "explain": "Sensitivity is a proportion of the diseased patients, so its precision depends on 20, not on the total. The Wald interval would be about \\(0.8 \\pm 0.18\\)."
        }
      ],
      "examQuestions": [
        "1401-098",
        "1404-079"
      ]
    }
  ],
  "flashcards": [
    {
      "id": "m06-f01",
      "front": "Accuracy as a function of sensitivity, specificity and prevalence?",
      "back": "\\(\\text{Accuracy} = \\text{prev}\\times\\text{sens} + (1-\\text{prev})\\times\\text{spec}\\). With rare disease it is mostly specificity.",
      "topics": [
        "EVA-01"
      ]
    },
    {
      "id": "m06-f02",
      "front": "What is the accuracy paradox?",
      "back": "With a rare class, a useless model that predicts the majority class for everyone scores high accuracy (95% at 5% prevalence) with zero sensitivity.",
      "topics": [
        "EVA-01"
      ]
    },
    {
      "id": "m06-f03",
      "front": "Balanced accuracy and MCC: formulas and why use them?",
      "back": "Balanced accuracy \\(= (\\text{sens} + \\text{spec})/2\\). \\(\\text{MCC} = \\dfrac{TP\\cdot TN - FP\\cdot FN}{\\sqrt{(TP+FP)(TP+FN)(TN+FP)(TN+FN)}}\\), from −1 to +1. Neither is fooled by class imbalance.",
      "topics": [
        "EVA-01"
      ]
    },
    {
      "id": "m06-f04",
      "front": "Which metrics change with prevalence, and which do not?",
      "back": "Change: PPV (rises), NPV (falls), accuracy, precision, PR curve. Unchanged: sensitivity, specificity, FPR, likelihood ratios, ROC curve, AUC, balanced accuracy.",
      "topics": [
        "EVA-01",
        "EVA-04"
      ]
    },
    {
      "id": "m06-f05",
      "front": "F1 score: two formulas.",
      "back": "\\(F_1 = \\dfrac{2PR}{P+R} = \\dfrac{2TP}{2TP+FP+FN}\\): the harmonic mean of precision and recall; ignores TN.",
      "topics": [
        "EVA-02"
      ]
    },
    {
      "id": "m06-f06",
      "front": "Rare disease, options: accuracy, precision, recall, F1. Which is the best single metric?",
      "back": "F1: it needs both precision and recall to be good. Accuracy is the trap; precision or recall alone can each be gamed.",
      "topics": [
        "EVA-02"
      ]
    },
    {
      "id": "m06-f07",
      "front": "Dice and IoU: formulas and conversion.",
      "back": "\\(\\text{Dice} = \\dfrac{2|A\\cap B|}{|A|+|B|}\\) (= F1), \\(\\text{IoU} = \\dfrac{|A\\cap B|}{|A\\cup B|}\\). \\(\\text{Dice} = \\dfrac{2\\,\\text{IoU}}{1+\\text{IoU}}\\). Standard for tumour segmentation.",
      "topics": [
        "EVA-02"
      ]
    },
    {
      "id": "m06-f08",
      "front": "ROC curve: what is on each axis?",
      "back": "y: true positive rate (sensitivity). x: false positive rate (1 − specificity). One point per threshold; the diagonal is chance.",
      "topics": [
        "EVA-03"
      ]
    },
    {
      "id": "m06-f09",
      "front": "Probabilistic meaning of AUC?",
      "back": "The probability that a randomly chosen diseased patient receives a higher score than a randomly chosen healthy one (= Mann-Whitney U / (nD·nH)). 0.5 chance, 1 perfect.",
      "topics": [
        "EVA-03"
      ]
    },
    {
      "id": "m06-f10",
      "front": "Three ROC curves: how do you pick the best and worst?",
      "back": "Best: the curve closest to the top-left corner (largest AUC). Worst: the curve nearest the diagonal.",
      "topics": [
        "EVA-03"
      ]
    },
    {
      "id": "m06-f11",
      "front": "Youden's J?",
      "back": "\\(J = \\text{sens} + \\text{spec} - 1 = \\text{TPR} - \\text{FPR}\\), the vertical distance of an ROC point from the diagonal; maximise it to choose a cut-off.",
      "topics": [
        "EVA-03"
      ]
    },
    {
      "id": "m06-f12",
      "front": "PR curve: axes, baseline, and when to prefer it over ROC.",
      "back": "Precision (y) against recall (x). The baseline is the prevalence. Prefer it when positives are rare and false alarms matter; it ignores TN and depends on prevalence.",
      "topics": [
        "EVA-04"
      ]
    },
    {
      "id": "m06-f13",
      "front": "Discrimination versus calibration?",
      "back": "Discrimination: does the model rank cases above non-cases (AUC)? Calibration: do predicted risks match observed rates (calibration plot, slope, O/E)? Rescaling risks changes calibration, not AUC.",
      "topics": [
        "EVA-05"
      ]
    },
    {
      "id": "m06-f14",
      "front": "Calibration slope below 1 means?",
      "back": "Predictions too extreme (high risks too high, low risks too low): typical of overfitting.",
      "topics": [
        "EVA-05"
      ]
    },
    {
      "id": "m06-f15",
      "front": "Brier score: formula and reference value.",
      "back": "\\(\\frac{1}{N}\\sum (p_i - y_i)^2\\), 0 is perfect. Predicting the prevalence \\(\\bar y\\) for everyone gives \\(\\bar y(1-\\bar y)\\). Reflects discrimination and calibration.",
      "topics": [
        "EVA-05"
      ]
    },
    {
      "id": "m06-f16",
      "front": "Net benefit formula (decision curve analysis).",
      "back": "\\(NB = \\dfrac{TP}{N} - \\dfrac{FP}{N}\\cdot\\dfrac{p_t}{1-p_t}\\). Treat none = 0; treat all \\(= \\pi - (1-\\pi)\\frac{p_t}{1-p_t}\\), zero at \\(p_t = \\pi\\).",
      "topics": [
        "EVA-06"
      ]
    },
    {
      "id": "m06-f17",
      "front": "What does a threshold probability of 20% mean?",
      "back": "Odds 1:4: you would accept 4 unnecessary interventions to give 1 necessary one; a false positive is weighted 1/4 of a true positive.",
      "topics": [
        "EVA-06"
      ]
    },
    {
      "id": "m06-f18",
      "front": "Cohen's kappa formula.",
      "back": "\\(\\kappa = \\dfrac{p_o - p_e}{1 - p_e}\\); \\(p_e = P_A(+)P_B(+) + P_A(-)P_B(-)\\). 0 = chance, 1 = perfect.",
      "topics": [
        "EVA-07"
      ]
    },
    {
      "id": "m06-f19",
      "front": "Bland-Altman: what is plotted and what are the limits of agreement?",
      "back": "Difference between methods (y) against their mean (x). Bias = mean difference; limits = bias ± 1.96 × SD of the differences.",
      "topics": [
        "EVA-07"
      ]
    },
    {
      "id": "m06-f20",
      "front": "Relative absolute error (RAE)?",
      "back": "\\(\\text{RAE} = \\dfrac{\\sum|\\hat y_i - y_i|}{\\sum|y_i - \\bar y|}\\), with \\(\\bar y\\) the mean of the true values. Exam: truths 5, 10, 30; predictions 10, 20, 25 → 20/30 ≈ 66%.",
      "topics": [
        "EVA-07"
      ]
    },
    {
      "id": "m06-f21",
      "front": "k-fold CV with n records: test fold size, training size, number of models?",
      "back": "Test \\(n/k\\), training \\(n(k-1)/k\\), k models. 5,000 records, k = 10 → 500 test, 4,500 train.",
      "topics": [
        "EVA-08",
        "DAT-01"
      ]
    },
    {
      "id": "m06-f22",
      "front": "Computational cost of k-fold cross-validation?",
      "back": "Linear in k: k models are trained, each on (k − 1)/k of the data. LOOCV trains n models.",
      "topics": [
        "EVA-08",
        "DAT-01"
      ]
    },
    {
      "id": "m06-f23",
      "front": "Bootstrap: how is a resample drawn, and what fraction of distinct records does it contain?",
      "back": "n draws with replacement from n records; about \\(1 - 1/e \\approx 63.2\\%\\) distinct records; the other 36.8% are out-of-bag.",
      "topics": [
        "EVA-08"
      ]
    },
    {
      "id": "m06-f24",
      "front": "Percentile bootstrap 95% CI for an AUC?",
      "back": "Compute the AUC in each of B (e.g. 2,000) resamples; the CI runs from the 2.5th to the 97.5th percentile of those AUCs.",
      "topics": [
        "EVA-08"
      ]
    }
  ],
  "glossary": [
    {
      "term": "Confusion matrix",
      "def": "The 2×2 (or K×K) table of a classifier's calls against the truth: true positives, false positives, false negatives and true negatives."
    },
    {
      "term": "Accuracy",
      "def": "The proportion of all cases classified correctly, (TP + TN)/N; misleading when one class dominates."
    },
    {
      "term": "Accuracy paradox",
      "def": "A useless majority-class model achieving high accuracy on imbalanced data, for example 95% at 5% prevalence with zero sensitivity."
    },
    {
      "term": "Balanced accuracy",
      "def": "The mean of sensitivity and specificity; equals 0.5 for a model that always predicts one class."
    },
    {
      "term": "MCC",
      "def": "Matthews correlation coefficient: a correlation between predicted and true binary labels using all four cells, from −1 to +1, robust to class imbalance."
    },
    {
      "term": "Precision",
      "def": "The fraction of positive predictions that are truly positive, TP/(TP + FP); the machine-learning name for PPV."
    },
    {
      "term": "Recall",
      "def": "The fraction of true positives the model finds, TP/(TP + FN); the machine-learning name for sensitivity."
    },
    {
      "term": "F1 score",
      "def": "The harmonic mean of precision and recall, 2TP/(2TP + FP + FN); ignores true negatives."
    },
    {
      "term": "Dice coefficient",
      "def": "Overlap between two masks, 2|A∩B|/(|A| + |B|); identical to F1 on voxels and the standard segmentation metric."
    },
    {
      "term": "IoU",
      "def": "Intersection over union (Jaccard index), |A∩B|/|A∪B|; related to Dice by Dice = 2·IoU/(1 + IoU)."
    },
    {
      "term": "ROC curve",
      "def": "A plot of true positive rate against false positive rate over all thresholds of a score."
    },
    {
      "term": "AUC",
      "def": "Area under the ROC curve (c-statistic): the probability that a random positive case scores higher than a random negative case."
    },
    {
      "term": "Youden's J",
      "def": "Sensitivity + specificity − 1 at a threshold; its maximum is a common choice of cut-off."
    },
    {
      "term": "Precision-recall curve",
      "def": "A plot of precision against recall over all thresholds; its chance baseline is the prevalence, and it suits rare positive classes."
    },
    {
      "term": "Average precision",
      "def": "The area under the precision-recall curve, computed as the sum of precision at each threshold weighted by the increase in recall."
    },
    {
      "term": "Calibration",
      "def": "Agreement between predicted probabilities and observed event rates: among patients given 20% risk, about 20% should have the event."
    },
    {
      "term": "Calibration slope",
      "def": "The slope of the outcome regressed on the model's log-odds; below 1 means over-extreme predictions (overfitting), above 1 over-moderate ones."
    },
    {
      "term": "Brier score",
      "def": "The mean squared difference between predicted probabilities and 0/1 outcomes; 0 is perfect and it reflects both discrimination and calibration."
    },
    {
      "term": "Decision curve analysis",
      "def": "A method that plots a model's net benefit across threshold probabilities against treating everyone or no one."
    },
    {
      "term": "Net benefit",
      "def": "TP/N − (FP/N) × pt/(1 − pt): true positives minus false positives weighted by the harm-to-benefit odds of the threshold."
    },
    {
      "term": "Threshold probability",
      "def": "The risk at which a clinician is indifferent between acting and not acting; its odds equal the harm of a false positive divided by the benefit of a true positive."
    },
    {
      "term": "Cohen's kappa",
      "def": "Agreement between two raters corrected for chance, (po − pe)/(1 − pe); weighted kappa gives partial credit for ordered categories."
    },
    {
      "term": "Bland-Altman plot",
      "def": "A plot of the difference between two measurement methods against their mean, used to show bias and limits of agreement."
    },
    {
      "term": "Limits of agreement",
      "def": "Mean difference ± 1.96 standard deviations of the differences between two methods; about 95% of differences fall inside."
    },
    {
      "term": "Relative absolute error",
      "def": "The model's total absolute error divided by the total absolute deviation of the true values from their mean; below 1 beats predicting the mean."
    },
    {
      "term": "RMSE",
      "def": "Root mean squared error, the square root of the mean squared prediction error; penalises large errors more than MAE."
    },
    {
      "term": "k-fold cross-validation",
      "def": "Splitting data into k folds and training k models, each tested on a different fold, so that every record is tested once."
    },
    {
      "term": "Leave-one-out cross-validation",
      "def": "k-fold cross-validation with k equal to the number of records; n models, each tested on one record."
    },
    {
      "term": "Bootstrap",
      "def": "Resampling the data with replacement many times to estimate the variability (and confidence interval) of a statistic or the optimism of a model."
    },
    {
      "term": "External validation",
      "def": "Testing a finished model on data from a different place or time than the development data, to assess transportability."
    }
  ],
  "cheatsheet": "\n<h3>Confusion matrix (rows = model call, columns = truth)</h3>\n<ul>\n<li>Sens (recall, TPR) \\(= TP/(TP+FN)\\) · Spec \\(= TN/(TN+FP)\\) · FPR \\(= 1-\\text{spec}\\): <strong>independent of prevalence</strong>.</li>\n<li>PPV (precision) \\(= TP/(TP+FP)\\) · NPV \\(= TN/(TN+FN)\\): <strong>prevalence ↑ → PPV ↑, NPV ↓</strong>.</li>\n<li>Accuracy \\(= (TP+TN)/N = \\text{prev}\\cdot\\text{sens} + (1-\\text{prev})\\cdot\\text{spec}\\). Balanced accuracy \\(= (\\text{sens}+\\text{spec})/2\\).</li>\n<li>PPV by hand: 1,000 patients → diseased × sens = TP; healthy × (1 − spec) = FP; PPV = TP/(TP + FP). Sens 90, spec 80, prev 10% → 90/270 = 33%.</li>\n<li>Accuracy paradox: always-negative model at 5% prevalence = 95% accuracy, sensitivity 0, F1 0, MCC 0.</li>\n</ul>\n<h3>Imbalanced data: which metric?</h3>\n<ul>\n<li>Never accuracy. Options precision / recall / accuracy / ROC AUC → <strong>ROC AUC</strong>. Options accuracy / F1 / precision / recall → <strong>F1</strong>.</li>\n<li>\\(F_1 = 2PR/(P+R) = 2TP/(2TP+FP+FN)\\) (harmonic mean, ignores TN). \\(F_\\beta\\): recall weighted β×.</li>\n<li>Also good: PR AUC (baseline = prevalence), MCC, balanced accuracy.</li>\n</ul>\n<h3>Segmentation</h3>\n<ul>\n<li>Dice \\(= 2|A\\cap B|/(|A|+|B|)\\) = F1; IoU \\(= |A\\cap B|/|A\\cup B|\\); Dice \\(= 2\\,\\text{IoU}/(1+\\text{IoU})\\). Brain tumour MRI → <strong>Dice</strong>. (BLEU, perplexity = text.)</li>\n</ul>\n<h3>ROC and PR</h3>\n<ul>\n<li>ROC: TPR (y) vs FPR (x). Best curve hugs the <strong>top-left</strong>; nearest the diagonal = worst. AUC 0.5 chance, 1 perfect, &lt; 0.5 inverted.</li>\n<li>AUC = P(score diseased &gt; score healthy) = concordant pairs / (nD × nH). Unchanged by prevalence and by monotone rescaling.</li>\n<li>Youden \\(J = \\text{sens}+\\text{spec}-1\\). Binormal AUC \\(= \\Phi(d'/\\sqrt2)\\).</li>\n<li>PR curve: precision vs recall, baseline = prevalence, ignores TN, depends on prevalence; preferred for rare positives.</li>\n</ul>\n<h3>Calibration</h3>\n<ul>\n<li>Plot predicted (x) vs observed (y); diagonal = perfect. O/E &gt; 1 → underestimates. Slope &lt; 1 → too extreme (overfitting).</li>\n<li>Brier \\(= \\frac1N\\sum(p-y)^2\\); reference \\(\\bar y(1-\\bar y)\\). Recalibration does not change AUC.</li>\n</ul>\n<h3>Decision curves</h3>\n<ul>\n<li>\\(NB = TP/N - (FP/N)\\cdot p_t/(1-p_t)\\). Treat none 0; treat all \\(\\pi - (1-\\pi)p_t/(1-p_t)\\), zero at \\(p_t = \\pi\\). \\(p_t = 20\\%\\) ↔ 4 unnecessary per 1 necessary.</li>\n</ul>\n<h3>Agreement and error</h3>\n<ul>\n<li>\\(\\kappa = (p_o - p_e)/(1 - p_e)\\), \\(p_e = P_A(+)P_B(+) + P_A(-)P_B(-)\\). 0.61–0.80 substantial. Ordinal → weighted kappa.</li>\n<li>Bland-Altman: difference vs mean; bias ± 1.96 SD. Correlation ≠ agreement.</li>\n<li>MAE \\(= \\text{mean}|\\hat y - y|\\); RMSE \\(= \\sqrt{\\text{mean}(\\hat y - y)^2}\\) ≥ MAE.</li>\n<li><strong>RAE</strong> \\(= \\sum|\\hat y - y| / \\sum|y - \\bar y|\\) (\\(\\bar y\\) = mean of the truths). 5, 10, 30 vs 10, 20, 25: \\(\\bar y = 15\\); 20/30 = 66%. \\(R^2 = 1 - \\sum(\\hat y - y)^2/\\sum(y-\\bar y)^2\\).</li>\n</ul>\n<h3>Validation</h3>\n<ul>\n<li>k-fold: test \\(n/k\\), train \\(n(k-1)/k\\), k models → <strong>cost linear in k</strong>. \\(k = n/(n - \\text{train})\\): 5,000 with 4,500 train → k = 10. LOOCV: k = n.</li>\n<li>Stratify for rare outcomes; split by patient; fit preprocessing inside folds; nested CV for tuning.</li>\n<li>Bootstrap: n draws with replacement; ≈ 63.2% distinct (1 − 1/e). 95% CI = 2.5th–97.5th percentiles.</li>\n<li>CI of a proportion \\(\\approx p \\pm 1.96\\sqrt{p(1-p)/n}\\); for sensitivity n = number of diseased.</li>\n</ul>\n",
  "answerGuides": {
    "1400-066": {
      "correct": 3,
      "confidence": "medium",
      "keyPoints": [
        "With imbalanced classes, accuracy is dominated by the majority class (accuracy paradox)",
        "Precision or recall alone describe only one side of the errors and can each be gamed",
        "ROC AUC summarises performance over all thresholds using both classes and does not shift with the class ratio",
        "PR AUC would be even more informative for extreme imbalance, but it is not offered"
      ],
      "model": "<p><strong>D (area under the ROC curve) is the intended answer.</strong> When one class is much larger, a model can score high accuracy by predicting the majority class for everyone: at 95:5, \"always majority\" gives 95% accuracy with no ability to find the minority. The ROC curve plots sensitivity against 1 − specificity, each computed within one class, so its area does not change with the class ratio and cannot be inflated by the majority class. It also summarises the model across all thresholds rather than at one arbitrary cut-off.</p>\n<p><strong>C (accuracy)</strong> is the classic wrong answer for imbalanced data. <strong>A (precision)</strong> alone can be made high by flagging only a few very confident cases, and <strong>B (recall)</strong> alone can be made 100% by flagging everyone; each ignores the other kind of error.</p>\n<p>Ambiguity: for a very rare positive class many methodologists would prefer the area under the precision-recall curve, or F1/MCC, because ROC AUC can look reassuring while precision is poor. Neither was offered, so among these four options ROC AUC is the best choice. Note that Persian textbooks often translate precision as «precision» and accuracy as «accuracy», which is how the options were rendered here.</p>",
      "mistakes": [
        "Choosing accuracy because it 'uses all the data'",
        "Confusing the Persian terms «precision» (precision) and «accuracy» (accuracy)",
        "Picking recall because missing the minority class is costly, forgetting that recall alone is maximised by flagging everyone"
      ],
      "lessons": [
        "m06-l04",
        "m06-l02"
      ]
    },
    "1401-098": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "k-fold cross-validation trains k models, one per fold",
        "Each model trains on (k − 1)/k of the data, a fraction between 1/2 and 1 for k ≥ 2",
        "Total cost ≈ k × T(n(k − 1)/k), which grows linearly in k"
      ],
      "model": "<p><strong>A (linear in K) is correct.</strong> k-fold cross-validation repeats the train-and-test cycle once per fold, so it trains exactly \\(K\\) models. Each model is trained on \\(n(K-1)/K\\) records and tested on \\(n/K\\). If training one model on \\(m\\) records costs \\(T(m)\\), the total is</p>\n\\[ K \\times T\\!\\left(n\\,\\tfrac{K-1}{K}\\right). \\]\n<p>The training set size changes very little with \\(K\\) (from \\(n/2\\) at \\(K = 2\\) towards \\(n\\)), so the cost is essentially proportional to \\(K\\): 10-fold costs about twice as much as 5-fold. For a learner whose cost is linear in the data size, the total is \\(\\propto n(K-1)\\), exactly linear in \\(K\\).</p>\n<p><strong>B, C and D</strong> (quadratic, cubic, exponential) would require each additional fold to multiply the work, which does not happen: adding a fold adds one more training run of roughly the same size. Leave-one-out (\\(K = n\\)) is expensive because \\(K\\) becomes large, not because the growth is faster than linear.</p>",
      "mistakes": [
        "Thinking that each fold must be compared with every other fold (quadratic)",
        "Confusing the cost of k-fold with an exhaustive search over all possible splits (exponential)"
      ],
      "lessons": [
        "m06-l08"
      ]
    },
    "1403-085": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "RAE = Σ|predicted − true| / Σ|true − mean(true)|",
        "Mean of the expert (true) values: (5 + 10 + 30)/3 = 15%",
        "Numerator: |10 − 5| + |20 − 10| + |25 − 30| = 5 + 10 + 5 = 20",
        "Denominator: |5 − 15| + |10 − 15| + |30 − 15| = 10 + 5 + 15 = 30",
        "RAE = 20/30 ≈ 0.667 → 66%"
      ],
      "model": "<p><strong>C (66%) is correct.</strong> The relative absolute error compares the model's total absolute error with the total absolute error of the simplest predictor, one that always outputs the mean of the true values. The expert opinion is the gold standard, so it plays the role of the true values \\(y\\); the AI output is \\(\\hat{y}\\).</p>\n<ol>\n<li>Mean of the true values: \\(\\bar{y} = (5 + 10 + 30)/3 = 45/3 = 15\\%\\).</li>\n<li>Model absolute errors: \\(|10 - 5| = 5\\), \\(|20 - 10| = 10\\), \\(|25 - 30| = 5\\); sum \\(= 20\\).</li>\n<li>Deviations of the truth from its mean: \\(|5 - 15| = 10\\), \\(|10 - 15| = 5\\), \\(|30 - 15| = 15\\); sum \\(= 30\\).</li>\n<li>\\(\\text{RAE} = 20/30 = 0.667 \\approx 66\\%\\).</li>\n</ol>\n<p><strong>A (33%)</strong> is \\(1 - \\text{RAE}\\), a sign of inverting the ratio's meaning. <strong>B (50%)</strong> does not come from any step of the RAE calculation; getting it would need a denominator of 40. <strong>D (75%)</strong> is close to what you get by averaging per-record relative errors \\(|\\hat{y} - y|/y\\) (\\(5/5 = 1\\), \\(10/10 = 1\\), \\(5/30 = 0.17\\); mean ≈ 0.72), which is a percentage error, not the RAE.</p>",
      "mistakes": [
        "Dividing each error by its own true value (mean absolute percentage error) instead of by deviations from the mean",
        "Using the mean of the model's outputs instead of the mean of the gold-standard values",
        "Swapping which column is the reference"
      ],
      "lessons": [
        "m06-l07"
      ]
    },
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
        "m01-l02",
        "m00-l04"
      ]
    },
    "1403-097": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "Segmentation is evaluated by the overlap between predicted and reference masks",
        "Dice = 2|A∩B|/(|A| + |B|), equivalent to F1 at voxel level; it is the main metric in brain tumour segmentation benchmarks (BraTS)",
        "Pixel accuracy is inflated by the large background",
        "Perplexity and BLEU evaluate language models and text generation"
      ],
      "model": "<p><strong>D (Dice coefficient) is correct.</strong> A tumour segmentation labels every voxel as tumour or not, and its quality is the overlap between the predicted mask \\(B\\) and the expert's mask \\(A\\): \\(\\text{Dice} = 2|A\\cap B|/(|A|+|B|)\\), from 0 (no overlap) to 1 (identical). It ignores the huge number of correctly labelled background voxels, so a small tumour that is missed gives a Dice near 0. The BraTS brain-tumour segmentation challenges rank methods mainly by Dice (with the Hausdorff distance).</p>\n<p><strong>A (accuracy)</strong>: because tumour voxels are a tiny fraction of the brain, a model that predicts \"no tumour\" everywhere can still reach pixel accuracy above 99%. <strong>B (perplexity)</strong> measures how well a language model predicts text. <strong>C (BLEU)</strong> measures n-gram overlap between generated and reference text, used for machine translation and report generation.</p>",
      "mistakes": [
        "Choosing accuracy without considering how imbalanced foreground and background voxels are",
        "Recognising BLEU as an 'overlap' score and forgetting that it compares words, not pixels"
      ],
      "lessons": [
        "m06-l02"
      ]
    },
    "1404-073": {
      "correct": 1,
      "confidence": "medium",
      "keyPoints": [
        "With a rare disease, accuracy is dominated by the healthy majority and is misleading",
        "Precision alone ignores missed cases; recall alone ignores false alarms and is 100% if everyone is flagged",
        "F1 = 2PR/(P + R) needs both precision and recall to be high and ignores the huge TN cell",
        "F1 is therefore the best single metric among the options"
      ],
      "model": "<p><strong>B (F1-score) is correct.</strong> When healthy people vastly outnumber patients, a model that calls everyone healthy has excellent accuracy but finds no one. F1 is the harmonic mean of precision and recall,</p>\n\\[ F_1 = \\frac{2PR}{P+R} = \\frac{2TP}{2TP + FP + FN}, \\]\n<p>so it uses only the cells that involve the rare class (TP, FP, FN) and is high only when the model both finds the cases (recall) and does not drown them in false alarms (precision). The all-negative model has F1 = 0.</p>\n<p><strong>A (accuracy)</strong> is the accuracy paradox: at 1% prevalence, \"everyone healthy\" scores 99%. <strong>C (precision)</strong> can be 100% for a model that flags only one obvious case and misses the rest. <strong>D (recall)</strong> can be 100% for a model that flags everybody.</p>\n<p>Ambiguity: in a pure screening context where a missed case is far worse than a false alarm, some would argue for recall (sensitivity). But the question asks for the best measure of the model's overall diagnostic performance with imbalanced classes, and a single metric that can be maximised by flagging everyone does not evaluate the model. F1 is the standard answer.</p>",
      "mistakes": [
        "Choosing accuracy because the overall number looks high",
        "Choosing recall because missing a rare disease is dangerous, ignoring that recall alone is trivially maximised",
        "Confusing «precision» (precision) with accuracy"
      ],
      "lessons": [
        "m06-l02"
      ]
    },
    "1404-079": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "In k-fold CV each round tests on n/k records and trains on n(k − 1)/k",
        "Training on 4,500 of 5,000 means each test fold holds 500 records",
        "k = 5,000 / 500 = 10"
      ],
      "model": "<p><strong>C (10) is correct.</strong> In k-fold cross-validation the data are split into \\(k\\) equal folds; in each round one fold is held out for testing and the other \\(k-1\\) are used for training. Training on 4,500 records therefore means the held-out fold has \\(5000 - 4500 = 500\\) records, and</p>\n\\[ k = \\frac{n}{\\text{fold size}} = \\frac{5000}{500} = 10. \\]\n<p>Check: \\(5000 \\times \\tfrac{9}{10} = 4500\\).</p>\n<p><strong>A (5)</strong> gives folds of 1,000 and trains on 4,000. <strong>B (8)</strong> gives folds of 625 and trains on 4,375. <strong>D (12)</strong> gives folds of about 417 and trains on about 4,583.</p>",
      "mistakes": [
        "Computing 4500/5000 = 0.9 and stopping there, or dividing 4500 by 500 (9) instead of 5000 by 500",
        "Confusing the number of folds with the number of training folds (k − 1 = 9)"
      ],
      "lessons": [
        "m06-l08"
      ]
    },
    "1404-080": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "ROC: TPR on the y-axis, FPR on the x-axis; the diagonal is a random classifier",
        "The curve closest to the top-left corner has the largest AUC and is the best",
        "In the figure C3 is nearest the top-left, C2 is in the middle and C1 is nearest the diagonal",
        "So C3 is best and C1 is worst"
      ],
      "model": "<p><strong>D (C3 best, C1 worst) is correct.</strong> On an ROC plot the ideal classifier reaches the top-left corner (sensitivity 1 with a false positive rate of 0), and the dashed diagonal is a coin toss (AUC 0.5). The higher and further left a curve bows, the larger its area and the better the model separates diseased from healthy at every threshold. In the figure, C3 rises almost vertically to a TPR near 1 at a very low FPR; C2 rises more slowly; C1 stays closest to the diagonal. The curves do not cross, so the ranking holds at every threshold: AUC(C3) &gt; AUC(C2) &gt; AUC(C1).</p>\n<p><strong>A</strong> and <strong>B</strong> call C3 the worst, the reverse of the figure. <strong>C</strong> (C2 best) ignores that C3 lies above C2 everywhere.</p>",
      "mistakes": [
        "Reading the curve closest to the diagonal as the best (confusing the axes or thinking 'closer to the reference is better')",
        "Thinking a curve that rises steeply on the left has a high false positive rate"
      ],
      "lessons": [
        "m06-l03"
      ]
    }
  }
});
