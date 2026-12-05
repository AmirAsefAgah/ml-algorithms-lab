AIM.registerModule({
  "id": "m02",
  "title": "Data and data engineering",
  "summary": "Before any model is trained, someone has to turn EHR tables, DICOM images, waveforms and notes into a clean dataset, and most of the ways a medical AI study goes wrong happen at this stage. This module covers the main kinds of medical data and the coding systems behind them, why \"big data\" matters, how to split data honestly (cross-validation and leakage), how to handle missing values, scaling, encoding and feature selection, and what to do when the disease you care about is rare.",
  "objectives": [
    "Name the main medical data types (EHR/tabular, imaging, signals, text), the standard each is usually stored or coded in (DICOM, ICD, SNOMED CT, LOINC, FHIR) and the kind of model that suits each",
    "Explain the role of big data in medical AI and its 'V' characteristics, why more data is not automatically better data, and why algorithm cost matters at that scale",
    "Design a train/validation/test split and a k-fold cross-validation, and spot patient-level, preprocessing and target leakage",
    "Distinguish MCAR, MAR and MNAR and choose between complete-case analysis, simple imputation and multiple imputation",
    "Compute min-max and z-score scaled values by hand and say which models need scaling",
    "Choose an encoding for a categorical variable, state what removing features can and cannot achieve, and place feature selection correctly inside cross-validation",
    "Handle class imbalance with resampling, SMOTE, class weights or threshold moving, choose the right metric (F1, balanced accuracy, ROC or PR AUC), and recognise when scarce abnormal examples call for anomaly detection"
  ],
  "lessons": [
    {
      "id": "m02-l01",
      "title": "Medical data types, coding systems and big data",
      "minutes": 35,
      "topics": [],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Five-minute exam overview.</strong> The rest of the lesson explains each line.</p>\n<ul>\n<li><strong>Recognise:</strong> the four data families (tables, images, signals, text), the standard that goes with each (DICOM for images; ICD, SNOMED CT and LOINC for codes; FHIR for exchange), and what big data contributes to medical AI.</li>\n<li><strong>Match model to data:</strong> a table of patient features → multilayer perceptron (MLP) or tree ensemble; images → convolutional network (CNN); signals and text → sequence models (recurrent network, 1-D CNN, transformer).</li>\n<li><strong>Tiny example:</strong> 1,000 patients at 2% prevalence contain only 20 cases, so each missed case moves sensitivity by 5 percentage points. The number of events, not the number of rows, limits what a dataset can teach.</li>\n<li><strong>Trap:</strong> \"bigger is always better\". Big data supplies the examples that models learn from, but a biased or mislabelled dataset stays biased at any size.</li>\n<li><strong>Past questions at the end of this lesson:</strong> 1403-104 (the role of big data), 1404-105 (which kind of data an MLP suits) and 1403-052 (which report on a million prescriptions costs most to compute). Weight: asked directly in 1403 and 1404.</li>\n</ul>\n</div>\n<p>Every medical AI model is only as good as the data it learned from. This lesson is a quick map of what medical data look like in practice, how they are stored and coded, and what people mean by \"big data\" in medical research. It is lighter on calculation than the rest of the module, but the vocabulary appears in reading-comprehension and concept questions.</p>\n\n<div class=\"callout clinical\">\n<p>Think of one admission for sepsis. The same patient produces a row of vital signs every few minutes, lab results with units and reference ranges, a chest X-ray and a CT stored on the PACS, a continuous ECG on the monitor, a discharge summary written in free text, and a set of diagnosis and procedure codes added for billing. Each of these is a different <em>kind</em> of data and needs a different kind of model.</p>\n</div>\n\n<h2>The four big families</h2>\n<table class=\"data\">\n<thead><tr><th>Data type</th><th>Examples</th><th>Typical storage or standard</th><th>Typical models</th></tr></thead>\n<tbody>\n<tr><td>Structured / tabular (EHR)</td><td>Demographics, vitals, labs, medications, diagnoses</td><td>Relational databases; coded with ICD, SNOMED CT, LOINC, RxNorm/ATC; exchanged with HL7 v2 or FHIR</td><td>Logistic regression, tree ensembles (random forest, gradient boosting), multilayer perceptrons (MLPs)</td></tr>\n<tr><td>Imaging</td><td>X-ray, CT, MRI, ultrasound, mammography, histopathology slides, retinal photographs</td><td>DICOM files on a PACS; NIfTI common in neuroimaging research; very large pyramidal files for whole-slide images</td><td>Convolutional networks, vision transformers</td></tr>\n<tr><td>Signals / time series</td><td>ECG, EEG, PPG, ICU waveforms, wearables</td><td>Sampled at a fixed rate; formats such as EDF (EEG) or PhysioNet's WFDB</td><td>1D CNNs, recurrent networks, transformers, spectral features</td></tr>\n<tr><td>Text</td><td>Clinical notes, radiology and pathology reports, discharge letters</td><td>Free text inside the EHR</td><td>NLP: from bag-of-words to clinical language models</td></tr>\n</tbody>\n</table>\n<p>Other important families are <strong>omics</strong> (genomics, transcriptomics, proteomics: very many features for relatively few patients) and <strong>patient-generated data</strong> from apps and wearables. A model that combines several families (for example images plus labs) is called <strong>multimodal</strong>.</p>\n<p><strong>Why each family gets its own kind of model.</strong> A multilayer perceptron (MLP), the basic fully connected neural network, takes one fixed-length list of numbers per patient and has no built-in idea of order in time or position in space. That suits a table, where each patient is one row (age, creatinine, HbA1c, blood pressure) and the order of the columns means nothing. Images need models that exploit neighbouring pixels (convolutional networks), and signals and text need models that follow order (recurrent networks, 1-D convolutions, transformers). Modules m07 to m09 build each of these.</p>\n\n<h3>Structured EHR data and its quirks</h3>\n<p>EHR data look tidy but were collected for care and billing, not research. Measurements are taken at irregular times; a lab test is often ordered <em>because</em> the clinician already suspects something, so the mere presence of a value carries information (\"informative missingness\", lesson 3); codes reflect what was billed rather than everything the patient had; and timestamps may record when a result was entered, not when the sample was taken. Common data models such as <strong>OMOP</strong> (from the OHDSI collaboration) map different hospitals' databases to one shared structure so that the same analysis can run at many sites.</p>\n\n<h3>Coding systems you should recognise</h3>\n<ul>\n<li><span class=\"term\" data-term=\"ICD\">ICD</span> (International Classification of Diseases, WHO): a classification of diagnoses used for statistics and billing. ICD-10 is still the most widely used; ICD-11 came into effect in 2022.</li>\n<li><span class=\"term\" data-term=\"SNOMED CT\">SNOMED CT</span>: a large clinical terminology of concepts linked by relationships (for example \"is a\"), much more detailed than ICD and designed for recording care.</li>\n<li><span class=\"term\" data-term=\"LOINC\">LOINC</span>: codes that identify laboratory tests and clinical observations, so that \"serum creatinine\" means the same thing in every hospital.</li>\n<li>Drugs: <strong>RxNorm</strong> (US National Library of Medicine) and the WHO <strong>ATC</strong> classification. Procedures: for example <strong>CPT</strong> in the United States.</li>\n<li><span class=\"term\" data-term=\"FHIR\">HL7 FHIR</span>: not a code list but a standard for <em>exchanging</em> health data, built from \"resources\" such as Patient, Observation and Condition and accessed through web APIs. The older HL7 version 2 is a message format still common inside hospitals.</li>\n</ul>\n\n<h3>Imaging: what a DICOM file contains</h3>\n<p>A <span class=\"term\" data-term=\"DICOM\">DICOM</span> (Digital Imaging and Communications in Medicine) file holds the pixel data <em>and</em> a header of tagged metadata: patient identifiers, modality, acquisition parameters, pixel spacing and slice thickness. Each tag has a (group, element) number, for example (0010,0010) for the patient's name and (0008,0060) for the modality. For CT, stored values are converted to <span class=\"term\" data-term=\"Hounsfield unit\">Hounsfield units</span> with the rescale slope and intercept in the header (water is 0 HU, air about −1000 HU), and the image you look at is a <em>window</em> (level and width) of that range. Two practical consequences for AI: the header contains personal data and must be de-identified (including text burned into the pixels), and differences in scanners and protocols between hospitals are a major source of dataset shift.</p>\n\n<h3>Signals and text</h3>\n<p>A signal is a sequence of samples taken at a fixed <strong>sampling rate</strong>. To capture a frequency component you must sample at more than twice that frequency (the Nyquist criterion), which is why EEG and ECG are sampled at hundreds of samples per second. Clinical text is rich but messy: abbreviations (\"SOB\", \"c/o\"), negation (\"no evidence of pneumonia\"), copy-pasted sections and spelling errors. The sequence and language module (m09) treats both in depth.</p>\n\n<h2>What \"big data\" means and why it matters</h2>\n<p><span class=\"term\" data-term=\"Big data\">Big data</span> describes datasets too large or too varied for traditional tools. It is usually characterised by the \"V\"s: <strong>volume</strong> (how much), <strong>velocity</strong> (how fast it arrives, for example monitor streams), <strong>variety</strong> (tables, images, signals, text), and often <strong>veracity</strong> (how trustworthy) and <strong>value</strong>.</p>\n<div class=\"callout key\">\n<p>The core role of big data in AI-driven medical research is to <strong>provide the large, diverse datasets needed to train and validate models</strong>. Flexible models such as deep networks have millions of parameters; they learn reliable patterns only from many examples, and diverse data (many hospitals, scanners, populations) helps them generalise. Large datasets also make it possible to study rare outcomes and small subgroups.</p>\n</div>\n<p>But volume is not quality. A biased dataset stays biased however large it is; mislabelled examples teach the wrong lesson; and records collected under one workflow may not represent another hospital. \"Garbage in, garbage out\" applies at any scale. Big data also brings practical burdens: storage and compute, privacy and governance, and data cleaning, which in real projects usually takes far more time than model training.</p>\n<div class=\"callout math\">\n<p><strong>Why the algorithm matters at scale.</strong> Computer scientists describe how the work of an algorithm grows with the number of records \\(N\\) using <span class=\"term\" data-term=\"Time complexity\">Big-O notation</span>. \\(O(N)\\) means the work grows in proportion to \\(N\\): one pass over the data. \\(O(N^2)\\) means it grows with the square of \\(N\\): every record compared with every other.</p>\n<p>Take one million admission records (\\(N = 10^6\\)), each listing about \\(k = 5\\) diagnoses.</p>\n<ul>\n<li><strong>One pass:</strong> counting admissions per ward, or adding up the cost of admissions longer than a week, looks at each record once: about \\(10^6\\) steps (\\(N \\times k = 5\\) million if every diagnosis line is read), written \\(O(N)\\) or \\(O(Nk)\\).</li>\n<li><strong>Pairs inside each record:</strong> checking every pair of diagnoses in an admission against a table of known combinations takes \\(k(k-1)/2 = 10\\) checks per admission, about 10 million in all, written \\(O(Nk^2)\\). Pairs grow with the square of \\(k\\): an admission with 20 diagnoses has \\(20 \\times 19/2 = 190\\) pairs.</li>\n<li><strong>Pairs across all records:</strong> comparing every admission with every other, for example to find duplicate records, takes \\(N(N-1)/2 \\approx 5 \\times 10^{11}\\) comparisons, written \\(O(N^2)\\).</li>\n</ul>\n<p>Reports that compare items with each other cost far more than reports that look at each item once. The algorithms module (m13) develops this.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Why sample size matters, in numbers.</strong> Suppose you want to estimate a model's sensitivity for a disease with 2% prevalence. In a dataset of 1,000 patients there are only about 20 cases, so each missed case moves the sensitivity by 5 percentage points (1/20). With 50,000 patients there are about 1,000 cases and one missed case moves it by 0.1 points. The total size of the dataset matters less than the number of <em>events</em>.</p>\n</div>\n\n<h3>Privacy and de-identification</h3>\n<p>Medical data are personal data. Research datasets are de-identified (direct identifiers removed or replaced) and governed by consent, ethics approval and data-use agreements. In the United States, the HIPAA \"Safe Harbor\" method lists 18 identifiers to remove. De-identified does not mean impossible to re-identify, especially for images of the head (CT and MRI can be reconstructed into a face) or rare conditions. Federated learning and differential privacy (module m11) are ways of learning from data that cannot leave the hospital.</p>\n\n<div class=\"callout pitfall\">\n<p>Do not assume that a large EHR extract is a random sample of patients. It contains only people who came to that hospital, were tested and were coded. Selection, measurement and labelling bias all survive \"big\" data unchanged.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Two of the past questions below are one-line English concept questions (1403-104 on big data, 1404-105 on the MLP); their wrong options contradict the consensus view or name the wrong kind of data, so eliminate them with the key idea and the table above. The third (1403-052) asks which report's work grows fastest: think about how many comparisons each report needs as the data grow. Good practice in the same style: \"What is DICOM?\", \"Which standard codes lab tests?\", \"What does FHIR do?\".</p>\n</div>\n",
      "keyPoints": [
        "Main medical data families: structured EHR/tabular, imaging, signals/time series, text (plus omics and wearable data); combining them is multimodal learning",
        "Match the model to the data's structure: tabular rows → MLP or tree ensembles; images → CNN; signals and text → sequence models (RNN, 1-D CNN, transformer)",
        "DICOM stores medical images with a tagged header (patient data, modality, pixel spacing); CT values are Hounsfield units (water 0, air about −1000)",
        "ICD classifies diagnoses (WHO); SNOMED CT is a detailed clinical terminology; LOINC codes lab tests and observations; RxNorm and ATC code drugs",
        "HL7 FHIR is a standard for exchanging health data as resources (Patient, Observation) over web APIs; OMOP is a common data model for multi-site research",
        "Big data is described by volume, velocity, variety (plus veracity and value); its main role is to provide large, diverse datasets to train and validate AI models",
        "More data is not better data: bias, label errors and non-representative sampling persist at any scale, and for rare outcomes the number of events, not the number of rows, limits what can be learned",
        "Algorithm cost grows with the comparisons made: one pass over N records is O(N); checking all k(k−1)/2 pairs inside each record is O(Nk²); comparing every record with every other is O(N²)"
      ],
      "videos": [
        {
          "id": "_shuV1tJbTU",
          "note": "MIT Machine Learning for Healthcare: a real EHR prediction project (type 2 diabetes risk) showing what claims and EHR data look like in practice."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which standard is primarily used to identify laboratory tests and clinical observations, so that the same test has the same code in different hospitals?",
          "options": [
            "ICD-10",
            "LOINC",
            "DICOM",
            "CPT"
          ],
          "answer": 1,
          "explain": "LOINC codes lab tests and observations. ICD-10 classifies diagnoses, DICOM is the imaging file and communication standard, and CPT codes procedures (US)."
        },
        {
          "type": "multi",
          "q": "Which of these are usually listed among the \"V\"s of big data? (choose all that apply)",
          "options": [
            "Volume",
            "Velocity",
            "Variety",
            "Validity of p-values"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "Volume, velocity and variety are the classic three; veracity and value are often added. \"Validity of p-values\" is not one of them."
        },
        {
          "type": "tf",
          "q": "A DICOM file contains only pixel data; patient information is stored separately on the PACS.",
          "answer": false,
          "explain": "A DICOM file has a header of tagged metadata (patient identifiers, modality, acquisition parameters, pixel spacing) as well as the pixel data. That is why DICOM files must be de-identified before research use."
        },
        {
          "type": "mcq",
          "q": "What is HL7 FHIR?",
          "options": [
            "A classification of diseases maintained by WHO",
            "A standard for exchanging health data as resources over web APIs",
            "An image compression format for CT",
            "A deep learning architecture for EHR data"
          ],
          "answer": 1,
          "explain": "FHIR (Fast Healthcare Interoperability Resources) defines resources such as Patient and Observation and how to exchange them through web APIs. It is an interoperability standard, not a code list or a model."
        },
        {
          "type": "numeric",
          "q": "A dataset has 1,000 patients and a disease prevalence of 2%. Roughly how many percentage points does the estimated sensitivity change for each additional missed case? (give a number in percentage points)",
          "answer": 5,
          "tolerance": 0.1,
          "explain": "About 20 cases; one case is \\(1/20 = 5\\%\\) of them."
        },
        {
          "type": "numeric",
          "q": "An admission record lists 6 diagnoses. How many different pairs of diagnoses must be checked against a table of known combinations?",
          "answer": 15,
          "tolerance": 0,
          "explain": "\\(k(k-1)/2 = 6 \\times 5/2 = 15\\). Each pair is checked once, and the number of pairs grows with the square of the number of items."
        }
      ],
      "examQuestions": [
        "1403-104",
        "1404-105",
        "1403-052"
      ]
    },
    {
      "id": "m02-l02",
      "title": "Splitting data: train, validation, test, cross-validation and leakage",
      "minutes": 45,
      "topics": [
        "DAT-01"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Five-minute exam overview.</strong> The rest of the lesson explains each line.</p>\n<ul>\n<li><strong>Do:</strong> say what the training, validation and test sets are each for; count set sizes and model fits in k-fold cross-validation; spot data leakage in a study description.</li>\n<li><strong>Formula:</strong> k-fold cross-validation on \\(n\\) patients trains each model on \\(\\tfrac{k-1}{k}n\\) patients, tests it on \\(\\tfrac{n}{k}\\), and fits \\(k\\) models in all; leave-one-out is the case \\(k = n\\).</li>\n<li><strong>Tiny example:</strong> 500 patients, 10 folds: each test fold holds \\(500/10 = 50\\) patients, each training set the other 450, and 10 models are fitted.</li>\n<li><strong>Trap:</strong> any step that learns from the data (scaling, imputation, feature selection, SMOTE) carried out on the whole dataset before splitting is leakage, and so is putting images of the same patient in both the training and the test set.</li>\n<li><strong>Exam weight:</strong> foundation. None of the past questions tagged to this module asks about splitting directly, but every evaluation question in the course assumes an honest held-out test set.</li>\n<li><strong>Lab (3 minutes):</strong> in the cross-validation demo below, follow one patient through the rounds and compare 5 folds with 10.</li>\n</ul>\n</div>\n<p>A model's score is only meaningful if it was measured on patients the model never saw, in a way that mimics how it will be used. This lesson covers the standard splits, k-fold cross-validation and the many ways information \"leaks\" from the test set into training, which is a common reason medical AI papers report results that do not replicate.</p>\n\n<div class=\"callout clinical\">\n<p>You would not judge a resident by giving them the same cases they studied the night before. A model evaluated on data it was trained on, or on near-copies of it (another image of the same patient), is being given the answers in advance.</p>\n</div>\n\n<h2>Three sets, three jobs</h2>\n<ul>\n<li><strong>Training set</strong>: the model's parameters (weights) are fitted here.</li>\n<li><strong><span class=\"term\" data-term=\"Validation set\">Validation set</span></strong> (also \"development\" or \"tuning\" set): used to choose hyperparameters, compare models, pick a threshold and decide when to stop training.</li>\n<li><strong>Test set</strong> (held-out set): touched once, at the end, to estimate performance on new patients. If you look at it repeatedly and adjust the model, it silently becomes a second validation set and the estimate becomes optimistic.</li>\n</ul>\n<p>Common proportions are 70/15/15 or 60/20/20, but there is no fixed rule; with few events, cross-validation is used instead of a single validation split. Beyond the internal test set, the strongest evidence comes from <strong>temporal validation</strong> (train on earlier years, test on later ones) and <strong>external validation</strong> (test at a different hospital).</p>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 235\" role=\"img\" aria-label=\"Five-fold cross-validation: in each of five rounds a different fifth of the data is the test fold\">\n  <text x=\"30\" y=\"22\" font-size=\"13\" text-anchor=\"middle\">Round</text>\n  <g font-size=\"13\">\n    <text x=\"30\" y=\"52\" text-anchor=\"middle\">1</text>\n    <text x=\"30\" y=\"88\" text-anchor=\"middle\">2</text>\n    <text x=\"30\" y=\"124\" text-anchor=\"middle\">3</text>\n    <text x=\"30\" y=\"160\" text-anchor=\"middle\">4</text>\n    <text x=\"30\" y=\"196\" text-anchor=\"middle\">5</text>\n  </g>\n  <g stroke=\"currentColor\" stroke-width=\"1\">\n    <rect x=\"60\" y=\"35\" width=\"100\" height=\"26\" fill=\"var(--bad)\" fill-opacity=\"0.35\"/>\n    <rect x=\"160\" y=\"35\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"260\" y=\"35\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"360\" y=\"35\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"460\" y=\"35\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"60\" y=\"71\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"160\" y=\"71\" width=\"100\" height=\"26\" fill=\"var(--bad)\" fill-opacity=\"0.35\"/>\n    <rect x=\"260\" y=\"71\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"360\" y=\"71\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"460\" y=\"71\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"60\" y=\"107\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"160\" y=\"107\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"260\" y=\"107\" width=\"100\" height=\"26\" fill=\"var(--bad)\" fill-opacity=\"0.35\"/>\n    <rect x=\"360\" y=\"107\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"460\" y=\"107\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"60\" y=\"143\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"160\" y=\"143\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"260\" y=\"143\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"360\" y=\"143\" width=\"100\" height=\"26\" fill=\"var(--bad)\" fill-opacity=\"0.35\"/>\n    <rect x=\"460\" y=\"143\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"60\" y=\"179\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"160\" y=\"179\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"260\" y=\"179\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"360\" y=\"179\" width=\"100\" height=\"26\" fill=\"var(--accent)\" fill-opacity=\"0.15\"/>\n    <rect x=\"460\" y=\"179\" width=\"100\" height=\"26\" fill=\"var(--bad)\" fill-opacity=\"0.35\"/>\n  </g>\n  <text x=\"572\" y=\"52\" font-size=\"12\">score 1</text>\n  <text x=\"572\" y=\"88\" font-size=\"12\">score 2</text>\n  <text x=\"572\" y=\"124\" font-size=\"12\">score 3</text>\n  <text x=\"572\" y=\"160\" font-size=\"12\">score 4</text>\n  <text x=\"572\" y=\"196\" font-size=\"12\">score 5</text>\n  <text x=\"310\" y=\"228\" text-anchor=\"middle\" font-size=\"12\">red = test fold (20%) · blue = training folds (80%) · report the mean of the five scores</text>\n</svg>\n<figcaption>Five-fold cross-validation. Every patient is in the test fold exactly once and in the training folds four times.</figcaption>\n</figure>\n\n<h2>k-fold cross-validation</h2>\n<p>Split the data into \\(k\\) equal folds. Train on \\(k-1\\) folds, test on the remaining one, and repeat so that each fold is the test fold once. Report the mean (and spread) of the \\(k\\) scores. Usual choices are \\(k = 5\\) or \\(k = 10\\). Variants:</p>\n<ul>\n<li><strong>Leave-one-out (LOOCV)</strong>: \\(k = n\\); each patient is the test set once. Nearly unbiased but needs \\(n\\) fits and its estimate can be highly variable.</li>\n<li><strong><span class=\"term\" data-term=\"Stratified k-fold\">Stratified k-fold</span></strong>: each fold keeps the overall class proportions; important when the outcome is rare.</li>\n<li><strong>Grouped (patient-level) k-fold</strong>: all records of one patient go into the same fold.</li>\n<li><strong>Time-series split</strong>: always train on the past and test on the future.</li>\n<li><strong>Nested cross-validation</strong>: an inner loop tunes hyperparameters and an outer loop estimates performance, so the tuning does not contaminate the estimate (module m03).</li>\n</ul>\n\n<div class=\"callout math\">\n<p>With \\(n\\) patients and \\(k\\) folds, each round trains on about \\(\\tfrac{k-1}{k}\\,n\\) patients and tests on about \\(\\tfrac{n}{k}\\); the number of model fits is \\(k\\) (plus one final fit on all the data, if you deploy). The cross-validated estimate is</p>\n\\[ \\widehat{\\text{score}}_{CV} = \\frac{1}{k} \\sum_{j=1}^{k} \\text{score}_j . \\]\n<p>LOOCV is the special case \\(k = n\\): \\(n\\) fits, each trained on \\(n-1\\) patients.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Cross-validation arithmetic.</strong> 1,000 patients, 50 with the outcome, 5-fold stratified cross-validation. Each round trains on 800 and tests on 200 patients, and each test fold contains \\(50/5 = 10\\) positives. Five models are fitted. With 10-fold cross-validation each round trains on 900 and tests on 100 (5 positives each). LOOCV would need 1,000 fits.</p>\n<p><strong>Patient-level leakage, in numbers.</strong> A dermatology dataset has 1,000 images from 200 patients (5 each). You split <em>images</em> at random, 800 for training and 200 for testing. Take any test image. Only 1 image in 5 went to the test set, so each of its patient's 4 other images had roughly a 1-in-5 chance of landing there too, and all 4 together roughly \\(0.2^4 = 0.0016\\). Counted exactly (after this image, 199 of the remaining 999 places are test places), the chance that all 4 other images also landed in the test set (so none is in training) is \\(\\tfrac{199}{999}\\cdot\\tfrac{198}{998}\\cdot\\tfrac{197}{997}\\cdot\\tfrac{196}{996} \\approx 0.0015\\). So about 99.8% of test images have a sibling image of the same patient in the training set. The model can score well by recognising the patient (skin tone, a tattoo, the camera) rather than the lesion. Splitting by <em>patient</em> (160 patients for training, 40 for testing) removes this.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"cross-validation\"></div>\n<p><strong>Try it (3 minutes).</strong> Step through the rounds in the demo and follow one patient: it sits in the test fold in exactly one round and in the training folds in all the others. Then compare 5 folds with 10: each model now trains on 90% instead of 80% of the patients, and 10 models are fitted instead of 5. The score changes from fold to fold, which is why cross-validation reports the mean (and spread) of the fold scores.</p>\n\n<h2>Data leakage: the main forms</h2>\n<p><span class=\"term\" data-term=\"Data leakage\">Data leakage</span> is any way in which information from the test data, or information that would not be available at prediction time, reaches the model during training or model selection. The result is an optimistic score that collapses in real use.</p>\n<table class=\"data\">\n<thead><tr><th>Type</th><th>Example</th><th>Fix</th></tr></thead>\n<tbody>\n<tr><td>Patient (group) overlap</td><td>Several images, visits or ECGs from one patient in both train and test</td><td>Split by patient (grouped k-fold)</td></tr>\n<tr><td>Preprocessing before the split</td><td>Scaling, imputation, feature selection or SMOTE fitted on the whole dataset</td><td>Fit every preprocessing step on the training fold only (a \"pipeline\")</td></tr>\n<tr><td><span class=\"term\" data-term=\"Target leakage\">Target leakage</span></td><td>Using \"antibiotics started\" or a discharge diagnosis code to predict sepsis at admission</td><td>Keep only features available at the moment of prediction</td></tr>\n<tr><td>Temporal leakage</td><td>Random split of data spanning years, so the model trains on the future</td><td>Temporal split; define a prediction time and a gap</td></tr>\n<tr><td>Test-set reuse</td><td>Tuning hyperparameters until the test score looks good</td><td>Use a validation set or nested CV; touch the test set once</td></tr>\n</tbody>\n</table>\n\n<pre class=\"code\"><code class=\"lang-python\">from sklearn.pipeline import make_pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import GroupKFold, cross_val_score\n\n# Every step is re-fitted inside each training fold: no preprocessing leakage\nmodel = make_pipeline(SimpleImputer(strategy=\"median\"),\n                      StandardScaler(),\n                      LogisticRegression(max_iter=1000))\n\n# groups = patient id, so all records of one patient stay in one fold\nscores = cross_val_score(model, X, y, groups=patient_id,\n                         cv=GroupKFold(n_splits=5), scoring=\"roc_auc\")\nprint(scores.mean())\n</code></pre>\n\n<div class=\"callout pitfall\">\n<p>The most frequent hidden leak in exam questions and in real papers: \"We normalised (or selected features, or oversampled) the whole dataset, then performed cross-validation.\" Any step that learns something from the data (a mean, a standard deviation, which features correlate with the outcome, where to put synthetic minority points) must be learned from the training fold only.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Typical questions: what each of the three sets is for (the validation set chooses hyperparameters, the test set estimates final performance); how many models k-fold or LOOCV fits; why stratification matters for rare outcomes; and \"which of these is data leakage?\" scenarios. When a reported score looks too good (an AUC of 0.99 for a hard clinical task), look first for leakage.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: prediction time, the gap and label leakage in EHR studies</summary>\n<p>In EHR prediction, define an index time (for example 6 hours after admission) and use only data recorded before it. Leaving a gap between the end of the feature window and the start of the outcome window prevents the model from \"predicting\" an outcome whose early treatment is already visible in the data. Labels built from billing codes can also leak: a code entered at discharge reflects everything that happened during the stay.</p>\n</details>\n",
      "keyPoints": [
        "Training set fits parameters, validation set tunes hyperparameters and thresholds, test set is used once for the final estimate",
        "k-fold CV: k fits, each trains on (k−1)/k of the data and tests on 1/k; every record is tested exactly once; LOOCV is k = n",
        "Stratified k-fold keeps class proportions in each fold; grouped k-fold keeps all of one patient's records in one fold",
        "Data leakage = information from the test data or from the future reaches training; it inflates performance",
        "Fit scaling, imputation, feature selection and resampling inside the training fold only (use a pipeline)",
        "Target leakage: features recorded after or because of the outcome (treatment given, discharge codes)",
        "Temporal and external validation are stronger evidence than a random internal split"
      ],
      "videos": [
        {
          "id": "fSytzGwwBVw",
          "note": "Core: why and how k-fold and leave-one-out cross-validation work."
        },
        {
          "id": "o7zzaKd0Lkk",
          "note": "Optional depth: Caltech lecture on validation sets and why data used for model selection is no longer a fair test."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which set should be used to choose the regularisation strength of a model?",
          "options": [
            "The training set",
            "The validation set",
            "The test set",
            "Whichever gives the highest score"
          ],
          "answer": 1,
          "explain": "Hyperparameters are tuned on a validation set (or by inner cross-validation). Tuning on the test set makes its score optimistic; tuning on the training set always favours the least regularised model."
        },
        {
          "type": "numeric",
          "q": "A dataset of 600 patients is analysed with 4-fold cross-validation. How many patients are in each training set?",
          "answer": 450,
          "tolerance": 0,
          "explain": "Each fold has \\(600/4 = 150\\) patients; training uses the other three folds, \\(3 \\times 150 = 450\\)."
        },
        {
          "type": "multi",
          "q": "Which of these are data leakage? (choose all that apply)",
          "options": [
            "Standardising all data with the overall mean and SD before cross-validation",
            "Putting different CT slices of the same patient in training and test sets",
            "Using 'vasopressor started' as a feature to predict septic shock at triage",
            "Stratifying folds by the outcome"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "The first leaks test-fold statistics, the second leaks the patient, the third is target leakage (the treatment is a consequence of the outcome). Stratification is good practice, not leakage."
        },
        {
          "type": "tf",
          "q": "Leave-one-out cross-validation on 300 patients requires fitting the model 300 times.",
          "answer": true,
          "explain": "LOOCV is k-fold with \\(k = n\\), so there are \\(n = 300\\) fits, each on 299 patients."
        },
        {
          "type": "mcq",
          "q": "A team splits 10,000 chest X-rays from 3,000 patients randomly by image and reports AUC 0.97; at another hospital the AUC is 0.78. What is the most likely first explanation to check?",
          "options": [
            "The test set was too large",
            "Patient-level leakage between training and test images (plus dataset shift)",
            "The model was underfitted",
            "AUC is not a valid metric for X-rays"
          ],
          "answer": 1,
          "explain": "With several images per patient, a random image split puts many patients in both sets, inflating the internal score. Differences between hospitals add to the drop, but leakage should be ruled out first."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m02-l03",
      "title": "Preparing features: missing data, scaling, encoding and selection",
      "minutes": 45,
      "topics": [
        "DAT-02",
        "DAT-03"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Five-minute exam overview.</strong> The rest of the lesson explains each line.</p>\n<ul>\n<li><strong>Do:</strong> name the missingness mechanism in a scenario (MCAR, MAR, MNAR); compute a min-max or z-score value; say which models need scaling; choose an encoding; say why features are removed, and keep every one of these steps inside the training data.</li>\n<li><strong>Formulas:</strong> min-max \\(x' = \\dfrac{x - x_{\\min}}{x_{\\max} - x_{\\min}}\\); z-score \\(z = \\dfrac{x - \\mu}{\\sigma}\\), where \\(\\mu\\) (mu) is the mean and \\(\\sigma\\) (sigma) the standard deviation of the <em>training</em> data.</li>\n<li><strong>Tiny example:</strong> training heart rates range from 50 to 150 beats/min, so a heart rate of 110 becomes \\((110 - 50)/(150 - 50) = 0.6\\) after min-max scaling.</li>\n<li><strong>Trap:</strong> removing features lowers variance, speeds up prediction and helps interpretation, but it is not a way to lower bias; and imputing, scaling or selecting features on the whole dataset before cross-validation is leakage.</li>\n<li><strong>Past question at the end of this lesson:</strong> 1400-054 (which is <em>not</em> a reason to remove features). Missing data, scaling and encoding are foundation: no past question tagged to this module asks about them directly.</li>\n<li><strong>Lab (3 minutes):</strong> in the k-nearest-neighbours demo below, compare the neighbours of a new patient with scaling off and on.</li>\n</ul>\n</div>\n<p>Real clinical tables have holes, columns on wildly different scales, categories written as text and far more candidate variables than you need. This lesson covers the four standard repairs and the rule that ties them together: learn every repair from the training data only.</p>\n\n<h2>Missing data: why it is missing matters more than how much</h2>\n<p>Rubin's classification of missingness mechanisms is a favourite exam topic:</p>\n<table class=\"data\">\n<thead><tr><th>Mechanism</th><th>Meaning</th><th>Clinical example</th><th>Complete-case analysis</th></tr></thead>\n<tbody>\n<tr><td><span class=\"term\" data-term=\"MCAR\">MCAR</span> (missing completely at random)</td><td>Missingness unrelated to any data, observed or not</td><td>A sample is lost because a tube broke in transport</td><td>Unbiased, but loses power</td></tr>\n<tr><td><span class=\"term\" data-term=\"MAR\">MAR</span> (missing at random)</td><td>Missingness depends only on <em>observed</em> variables</td><td>HbA1c is measured less often in younger patients, and age is recorded</td><td>Can be biased; multiple imputation using the observed variables is valid</td></tr>\n<tr><td><span class=\"term\" data-term=\"MNAR\">MNAR</span> (missing not at random)</td><td>Missingness depends on the unobserved value itself</td><td>Patients with very high alcohol intake skip the alcohol question</td><td>Biased; no standard method fully fixes it; needs sensitivity analysis or modelling the missingness</td></tr>\n</tbody>\n</table>\n<p>The options for handling missing values, from crudest to most principled:</p>\n<ul>\n<li><strong>Complete-case (listwise) deletion</strong>: drop any row with a missing value. Simple; unbiased only under MCAR; can throw away most of the data when many columns each have a few gaps.</li>\n<li><strong>Single imputation</strong>: fill with the mean, median or most frequent value, carry the last observation forward (for time series), or predict the value with a model (regression, k-nearest neighbours). Easy but treats guesses as if they were measured, so it understates uncertainty.</li>\n<li><strong><span class=\"term\" data-term=\"Multiple imputation\">Multiple imputation</span></strong> (for example MICE, multivariate imputation by chained equations): create several plausible completed datasets, analyse each, and pool the results (Rubin's rules). The standard for valid inference under MAR.</li>\n<li><strong>Missing indicator</strong>: add a 0/1 column \"value was missing\". In EHR prediction, whether a test was ordered is itself informative.</li>\n<li>Some models (for example gradient-boosted trees such as XGBoost) handle missing values natively by learning which branch to send them down.</li>\n</ul>\n\n<div class=\"callout example\">\n<p><strong>What mean imputation does to the spread.</strong> Five patients have lactate values 1.0, 2.0, 3.0, missing, missing (mmol/L). The observed mean is 2.0 and the sample variance of the three observed values is \\(\\tfrac{(1-2)^2 + 0 + (3-2)^2}{3-1} = 1.0\\). After filling both gaps with 2.0 the values are 1, 2, 3, 2, 2 and the sample variance is \\(\\tfrac{1 + 0 + 1 + 0 + 0}{5-1} = 0.5\\). The variance has halved, although nothing new was measured: mean imputation shrinks variability and weakens correlations with other variables.</p>\n</div>\n\n<div class=\"callout clinical\">\n<p>In the EHR, a missing lactate in an emergency patient often means \"nobody was worried enough to order it\". Whether the value is missing depends on how sick the patient is, and that is also a signal: missing-indicator features often improve prediction. The same informativeness means a model can break when ordering practices change.</p>\n</div>\n\n<h2>Feature scaling</h2>\n<p>Age runs from 0 to 100, creatinine from about 0.5 to 10 mg/dL, platelet counts into the hundreds of thousands per microlitre. Models that use distances or gradients are dominated by whichever feature has the biggest numbers.</p>\n<div class=\"callout math\">\n<p><strong><span class=\"term\" data-term=\"Min-max normalisation\">Min-max normalisation</span></strong> to the range [0, 1]:</p>\n\\[ x' = \\frac{x - x_{\\min}}{x_{\\max} - x_{\\min}} \\]\n<p><strong><span class=\"term\" data-term=\"Standardisation\">Standardisation</span></strong> (z-score) to mean 0 and standard deviation 1:</p>\n\\[ z = \\frac{x - \\mu}{\\sigma} \\]\n<p><strong>Robust scaling</strong> uses the median and interquartile range, \\( (x - \\text{median}) / \\text{IQR} \\), so a few extreme values do not set the scale. In every case \\(x_{\\min}, x_{\\max}, \\mu, \\sigma\\) come from the <em>training</em> data and are reused unchanged on validation and test data.</p>\n</div>\n\n<div class=\"callout example\">\n<p>Training creatinine values (mg/dL): 0.8, 1.0, 1.2, 3.0.</p>\n<p><strong>Min-max:</strong> \\(x_{\\min} = 0.8\\), \\(x_{\\max} = 3.0\\), range 2.2. For 1.2: \\((1.2 - 0.8)/2.2 = 0.4/2.2 \\approx 0.182\\). A new test patient with 4.0 gets \\((4.0 - 0.8)/2.2 \\approx 1.455\\): test values can fall outside [0, 1], which is expected and correct.</p>\n<p><strong>z-score:</strong> \\(\\mu = (0.8 + 1.0 + 1.2 + 3.0)/4 = 1.5\\). Deviations \\(-0.7, -0.5, -0.3, 1.5\\); squares \\(0.49, 0.25, 0.09, 2.25\\), sum 3.08; dividing by \\(n = 4\\) gives variance 0.77 and \\(\\sigma \\approx 0.877\\). For 3.0: \\(z = 1.5/0.877 \\approx 1.71\\). For the test value 4.0: \\(z = 2.5/0.877 \\approx 2.85\\). (Using the sample SD with \\(n-1\\) gives \\(\\sigma \\approx 1.013\\); scikit-learn's StandardScaler uses \\(n\\).)</p>\n</div>\n\n<p><strong>Which models need scaling?</strong> Distance-based methods (k-nearest neighbours, k-means, SVM with an RBF kernel), PCA, regularised regression (ridge, lasso: the penalty treats all coefficients alike) and neural networks trained by gradient descent. <strong>Tree-based models</strong> (decision trees, random forests, gradient boosting) split on one feature at a time by thresholds, so any monotonic rescaling leaves them unchanged.</p>\n\n<div class=\"widget\" data-widget=\"knn\"></div>\n<p><strong>Try it (3 minutes).</strong> In the demo, compare the nearest neighbours of a new patient with scaling off and on. Without scaling, the neighbours are chosen almost entirely by the feature with the largest units; with scaling, they have to be close on both features, and a patient near the class boundary can change predicted class. In numbers: two patients aged 50 and 60 with creatinine 1.0 and 3.0 mg/dL are \\(\\sqrt{10^2 + 2^2} = \\sqrt{104} \\approx 10.2\\) apart, and age contributes \\(100/104 \\approx 96\\%\\) of the squared distance, although the creatinine difference is the clinically dramatic one. After z-scoring with, say, a training standard deviation of 15 years for age and 1.0 mg/dL for creatinine, the differences become \\(10/15 \\approx 0.67\\) and \\(2/1 = 2\\) standard deviations, the distance is \\(\\sqrt{0.67^2 + 2^2} \\approx 2.11\\), and creatinine now carries about 90% of the squared distance.</p>\n\n<h2>Encoding categorical variables</h2>\n<ul>\n<li><strong><span class=\"term\" data-term=\"One-hot encoding\">One-hot encoding</span></strong>: one 0/1 column per category (blood group A, B, AB, O becomes four columns). For nominal categories with no order. In a linear model with an intercept, drop one column (k−1 \"dummy\" variables) to avoid perfect collinearity (the \"dummy variable trap\").</li>\n<li><strong>Ordinal (integer) encoding</strong>: map ordered categories to integers (NYHA class I to IV as 1 to 4). Using integers for <em>unordered</em> categories invents a false order and distance.</li>\n<li><strong>Target (mean) encoding</strong>: replace each category with the mean outcome in that category; useful for high-cardinality codes (thousands of ICD codes) but it leaks the outcome unless computed within training folds.</li>\n<li><strong>Embeddings</strong>: learned dense vectors for codes or words, used in deep models.</li>\n</ul>\n\n<h2>Feature selection</h2>\n<p>Why remove features at all? There are three genuine reasons:</p>\n<ul>\n<li><strong>Lower variance (less overfitting).</strong> Each extra feature is one more coefficient to estimate from the same patients; with few patients and many candidate variables, the fitted model starts to follow noise.</li>\n<li><strong>Faster, cheaper prediction.</strong> Fewer inputs to compute, and fewer measurements to collect for every new patient.</li>\n<li><strong>Interpretability.</strong> A model built on 10 variables is far easier for clinicians to understand and check than one built on 300.</li>\n</ul>\n<div class=\"callout key\">\n<p>Lowering <strong>bias</strong> is not on that list. Bias is the error left because the model is too simple to capture the true relationship; <strong>variance</strong> is the error that comes from the model changing a lot when it is trained on a different sample of patients. For a given kind of model, such as linear or logistic regression, dropping a feature makes the model simpler: variance can fall, but bias stays the same (if the feature carried no information) or rises (if it did). Feature selection deliberately trades a little bias for a larger fall in variance. Module m03 develops the bias-variance trade-off (<a href=\"#/l/m03-l07\">m03-l07</a>, where 1400-054 is also taught).</p>\n</div>\n<details class=\"deep\"><summary>Go deeper: the nearest-neighbour exception</summary>\n<p>For local methods such as k-nearest neighbours, irrelevant features blur the neighbourhoods: patients who are close on the features that matter can be far apart on the noise features (the curse of dimensionality). Removing irrelevant features can then lower bias as well as variance. The past question 1400-054 is set in the standard picture above, in which features are removed to reduce variance, cost and complexity.</p>\n</details>\n<p>Feature-selection methods fall into three families:</p>\n<table class=\"data\">\n<thead><tr><th>Family</th><th>How it works</th><th>Examples</th></tr></thead>\n<tbody>\n<tr><td>Filter</td><td>Score each feature against the outcome independently of any model</td><td>Correlation, chi-square test, mutual information, variance threshold</td></tr>\n<tr><td>Wrapper</td><td>Search over feature subsets, refitting a model to score each subset</td><td>Forward selection, backward elimination, recursive feature elimination (RFE)</td></tr>\n<tr><td>Embedded</td><td>Selection happens during model fitting</td><td>Lasso (L1) shrinks some coefficients exactly to zero; tree-based importance</td></tr>\n</tbody>\n</table>\n<p>Dimensionality reduction (PCA, module m05) is different: it builds new combined features rather than choosing among the originals.</p>\n\n<div class=\"callout pitfall\">\n<p>Selecting the 20 genes most correlated with the outcome using <em>all</em> patients, and then cross-validating a classifier on those 20, gives a strongly optimistic result, even on pure noise: with thousands of random features, some will correlate with the outcome by chance in this particular sample. Feature selection is part of the model and must be repeated inside each training fold.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Question patterns to practise: say which reasons for removing features are genuine (the past question 1400-054); compute a min-max or z-score value; say which model is insensitive to scaling (trees); match MCAR, MAR, MNAR to a scenario; know that mean imputation reduces variance; know that lasso does feature selection and ridge does not; and recognise the leakage in \"we selected features on the whole dataset\".</p>\n</div>\n",
      "keyPoints": [
        "MCAR: missingness unrelated to data (complete-case unbiased); MAR: depends on observed data (multiple imputation valid); MNAR: depends on the missing value itself",
        "Mean imputation is simple but shrinks variance and correlations; multiple imputation (MICE) reflects the uncertainty of the filled values",
        "Min-max: (x − min)/(max − min); z-score: (x − μ)/σ; parameters come from the training set only",
        "kNN, k-means, SVM, PCA, regularised regression and neural networks need scaling; tree-based models do not",
        "One-hot for nominal categories (k−1 dummies with an intercept), ordinal codes only for ordered categories, target encoding only within training folds",
        "Feature selection: filter (statistics), wrapper (search with refitting, e.g. RFE), embedded (lasso, tree importance)",
        "Features are removed to lower variance, speed up prediction and aid interpretation; removing features does not lower bias (for a given kind of model it stays the same or rises)",
        "Imputation, scaling, encoding and feature selection must all be fitted inside the training fold to avoid leakage"
      ],
      "videos": [
        {
          "id": "Oeq6GChHOzc",
          "note": "Core for missing data: why dropping incomplete cases can bias results, using causal diagrams for the missingness mechanisms."
        },
        {
          "id": "hV_I4Xb9fRg",
          "note": "Core for feature selection: filter, wrapper and embedded methods."
        },
        {
          "id": "XpOBSaktb6s",
          "note": "Optional depth: scaling (standard, min-max, robust), one-hot and target encoding, and fitting preprocessing inside the pipeline."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "In the training set, age ranges from 20 to 80 years. What is the min-max normalised value of a 65-year-old? (decimal)",
          "answer": 0.75,
          "tolerance": 0.001,
          "explain": "\\((65 - 20)/(80 - 20) = 45/60 = 0.75\\)."
        },
        {
          "type": "numeric",
          "q": "Systolic blood pressure in the training set has mean 130 mmHg and standard deviation 20 mmHg. What is the z-score of a patient with 100 mmHg?",
          "answer": -1.5,
          "tolerance": 0.001,
          "explain": "\\(z = (100 - 130)/20 = -30/20 = -1.5\\)."
        },
        {
          "type": "mcq",
          "q": "Patients with severe depression are less likely to return the depression questionnaire. The missing scores are:",
          "options": [
            "MCAR",
            "MAR",
            "MNAR",
            "Not missing data, because the patient chose not to answer"
          ],
          "answer": 2,
          "explain": "Missingness depends on the unobserved value itself (how severe the depression is), so it is missing not at random."
        },
        {
          "type": "mcq",
          "q": "Which model's predictions are unchanged if you standardise all features first?",
          "options": [
            "k-nearest neighbours",
            "Support vector machine with an RBF kernel",
            "Random forest",
            "Lasso regression"
          ],
          "answer": 2,
          "explain": "Trees split one feature at a time at thresholds; a monotonic rescaling moves the thresholds but not the partition. The others depend on distances or on a penalty that treats all coefficients alike."
        },
        {
          "type": "multi",
          "q": "Which of these are embedded feature selection methods? (choose all that apply)",
          "options": [
            "Lasso (L1) regression",
            "Chi-square test ranking",
            "Tree-based feature importance",
            "Recursive feature elimination"
          ],
          "answer": [
            0,
            2
          ],
          "explain": "Lasso and tree importance select features as part of fitting. Chi-square ranking is a filter; RFE is a wrapper (it repeatedly refits the model on shrinking subsets)."
        },
        {
          "type": "tf",
          "q": "Coding blood groups A, B, AB and O as 1, 2, 3 and 4 in a single column is an appropriate encoding for a linear model.",
          "answer": false,
          "explain": "Blood group is nominal: integer codes impose a false order and equal spacing. Use one-hot (or k−1 dummy) encoding."
        }
      ],
      "examQuestions": [
        "1400-054"
      ]
    },
    {
      "id": "m02-l04",
      "title": "Class imbalance: when the disease is rare",
      "minutes": 45,
      "topics": [
        "DAT-04"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Five-minute exam overview.</strong> The rest of the lesson explains each line.</p>\n<ul>\n<li><strong>Do:</strong> explain why accuracy misleads when the disease is rare; pick the best metric from the options offered; say what undersampling, oversampling, SMOTE, class weights and threshold moving do; explain why anomaly detection is usually unsupervised.</li>\n<li><strong>Formulas:</strong> \\(F_1 = \\dfrac{2\\,TP}{2\\,TP + FP + FN}\\), where TP, FP and FN count true positives, false positives and false negatives; SMOTE makes \\(x_{\\text{new}} = x_i + \\lambda(x_{\\text{nn}} - x_i)\\) with \\(\\lambda\\) between 0 and 1.</li>\n<li><strong>Tiny example:</strong> 1,000 patients, 20 with sepsis: calling everyone healthy gives 98% accuracy, but sensitivity 0 and \\(F_1 = 0\\).</li>\n<li><strong>Trap:</strong> a metric that sees only one kind of error can be made to look perfect by a useless model (recall is 100% if you flag everyone); and resampling before the split, or resampling the test set, is leakage.</li>\n<li><strong>Past questions at the end of this lesson:</strong> 1400-066 and 1404-073 (the best metric for imbalanced classes, asked in 1400 and again in 1404) and 1402-082 (why anomaly detection is usually unsupervised).</li>\n<li><strong>Lab (3 minutes):</strong> in the confusion-matrix demo, compare the everyone-negative model with sepsis model B: accuracy goes down while sensitivity, balanced accuracy and F1 go up.</li>\n</ul>\n</div>\n<p>Most clinically important outcomes are rare: sepsis among emergency attendances, cancer among screening mammograms, in-hospital death among routine admissions. A model trained naively on such data learns that \"no\" is almost always right. This lesson covers how to measure the problem honestly and the four standard remedies.</p>\n\n<h2>The accuracy paradox</h2>\n<div class=\"callout example\">\n<p>1,000 emergency patients, 20 (2%) develop sepsis.</p>\n<p><strong>Model A</strong> predicts \"no sepsis\" for everyone. Accuracy \\(= 980/1000 = 98\\%\\). Sensitivity \\(= 0/20 = 0\\). Balanced accuracy \\(= (0 + 1)/2 = 0.50\\).</p>\n<p><strong>Model B</strong> flags 64 patients and catches 15 of the 20 cases (15 TP, 49 FP, 5 FN, 931 TN). Accuracy \\(= (15 + 931)/1000 = 94.6\\%\\), sensitivity \\(= 15/20 = 75\\%\\), specificity \\(= 931/980 = 95\\%\\), PPV \\(= 15/64 \\approx 23\\%\\), balanced accuracy \\(= (0.75 + 0.95)/2 = 0.85\\).</p>\n<p>Model B is clinically far more useful even though its accuracy is <em>lower</em>. With imbalanced outcomes, report sensitivity, specificity, PPV (precision), F1, balanced accuracy and the precision-recall curve, not accuracy alone.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"confusion-matrix\"></div>\n<p><strong>Try it (3 minutes).</strong> Load the accuracy-paradox preset in the widget (1% prevalence, a model that calls everyone negative): accuracy is 99% and sensitivity 0. Then set up sepsis model B from the example above: 2% prevalence (20 of 1,000), 15 of the 20 cases detected and 49 false alarms among the 980 healthy, that is sensitivity 75% and specificity 95%. Accuracy drops to 94.6%, yet the model now finds three cases in four; balanced accuracy is 0.85 and F1 about 0.36 (worked out below).</p>\n\n<h2>Choosing a metric when one class is rare</h2>\n<p>Three ideas settle almost every metric question about imbalanced data:</p>\n<ol>\n<li><strong>Accuracy is dominated by the majority class</strong>, so it is never the best choice when one class is rare.</li>\n<li><strong>A metric that sees only one kind of error can be gamed.</strong> Recall (sensitivity) reaches 100% if you flag everyone; precision (PPV) can reach 100% if you flag only the one most obvious case.</li>\n<li><strong>Prefer a metric that weighs both kinds of error or summarises every threshold:</strong> F1, balanced accuracy, the area under the ROC curve (ROC AUC) or, when positives are very rare, the area under the precision-recall curve (PR AUC).</li>\n</ol>\n<div class=\"callout math\">\n<p>The <span class=\"term\" data-term=\"F1 score\">F1 score</span> is the harmonic mean of precision \\(P = \\tfrac{TP}{TP + FP}\\) and recall \\(R = \\tfrac{TP}{TP + FN}\\):</p>\n\\[ F_1 = \\frac{2PR}{P + R} = \\frac{2\\,TP}{2\\,TP + FP + FN}. \\]\n<p>The true negatives (TN) do not appear, so a huge healthy majority cannot inflate it, and it is high only when precision and recall are both high.</p>\n</div>\n<div class=\"callout example\">\n<p>For the two sepsis models above: <strong>Model A</strong> (TP 0, FP 0, FN 20) has \\(F_1 = 0/(0 + 0 + 20) = 0\\); <strong>Model B</strong> (TP 15, FP 49, FN 5) has \\(F_1 = 30/(30 + 49 + 5) = 30/84 \\approx 0.36\\). Accuracy ranked A above B (98% against 94.6%); F1 ranks them the right way round.</p>\n</div>\n<p>The <strong>ROC curve</strong> plots sensitivity against 1 − specificity at every possible threshold, and ROC AUC is the area under it. Sensitivity is computed only among the diseased and specificity only among the healthy, so ROC AUC does not change when the class ratio changes and cannot be inflated by the majority class. With very rare positives it can still look reassuring while precision is poor, which the precision-recall curve shows directly. The evaluation module builds both curves (<a href=\"#/l/m06-l04\">m06-l04</a>).</p>\n<div class=\"callout exam\">\n<p>How the past questions use this. In <strong>1400-066</strong> the options were precision, recall, accuracy and ROC AUC; in <strong>1404-073</strong> they were accuracy, F1, precision and recall. Apply the three ideas to the options actually offered: rule out accuracy, rule out the one-sided metrics, and choose what is left. Neither paper came with an official key; the answer guides explain the reasoning and the alternative views.</p>\n</div>\n<h2>Four remedies</h2>\n<h3>1. Resampling the training data</h3>\n<ul>\n<li><strong>Random undersampling</strong>: discard majority-class examples until the classes are balanced. Fast, but throws away information: balancing the example above 1:1 keeps only 20 of 980 negatives (discarding 960, 98% of them).</li>\n<li><strong>Random oversampling</strong>: duplicate minority examples. Keeps all data but the model sees the same 20 cases again and again and can overfit to them.</li>\n</ul>\n\n<h3>2. SMOTE: synthetic minority oversampling</h3>\n<p><span class=\"term\" data-term=\"SMOTE\">SMOTE</span> (Synthetic Minority Over-sampling Technique, Chawla and colleagues, 2002) creates <em>new</em> minority examples by interpolating between a minority example and one of its \\(k\\) nearest minority-class neighbours (\\(k = 5\\) by default).</p>\n<div class=\"callout math\">\n\\[ x_{\\text{new}} = x_i + \\lambda\\,(x_{\\text{nn}} - x_i), \\qquad \\lambda \\sim \\text{Uniform}(0, 1) \\]\n<p>The new point lies on the straight line segment between \\(x_i\\) and its neighbour \\(x_{\\text{nn}}\\).</p>\n</div>\n<div class=\"callout example\">\n<p>A sepsis patient has (lactate 2.0 mmol/L, heart rate 100/min); a neighbouring sepsis patient has (4.0, 120). With \\(\\lambda = 0.25\\): lactate \\(2.0 + 0.25 \\times (4.0 - 2.0) = 2.5\\), heart rate \\(100 + 0.25 \\times (120 - 100) = 105\\). The synthetic patient is (2.5, 105).</p>\n</div>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 520 225\" role=\"img\" aria-label=\"SMOTE places a synthetic minority point on the line between two minority points\">\n  <line x1=\"50\" y1=\"190\" x2=\"500\" y2=\"190\" stroke=\"currentColor\"/>\n  <line x1=\"50\" y1=\"190\" x2=\"50\" y2=\"15\" stroke=\"currentColor\"/>\n  <text x=\"275\" y=\"218\" text-anchor=\"middle\" font-size=\"12\">lactate (mmol/L)</text>\n  <text x=\"22\" y=\"100\" text-anchor=\"middle\" font-size=\"12\" transform=\"rotate(-90 22 100)\">heart rate</text>\n  <g fill=\"var(--muted)\">\n    <circle cx=\"90\" cy=\"160\" r=\"5\"/><circle cx=\"120\" cy=\"170\" r=\"5\"/><circle cx=\"150\" cy=\"150\" r=\"5\"/><circle cx=\"110\" cy=\"130\" r=\"5\"/>\n    <circle cx=\"180\" cy=\"168\" r=\"5\"/><circle cx=\"140\" cy=\"110\" r=\"5\"/><circle cx=\"210\" cy=\"150\" r=\"5\"/><circle cx=\"95\" cy=\"100\" r=\"5\"/>\n  </g>\n  <line x1=\"200\" y1=\"90\" x2=\"400\" y2=\"40\" stroke=\"var(--accent)\" stroke-dasharray=\"5 4\"/>\n  <circle cx=\"200\" cy=\"90\" r=\"7\" fill=\"var(--bad)\"/>\n  <circle cx=\"400\" cy=\"40\" r=\"7\" fill=\"var(--bad)\"/>\n  <circle cx=\"250\" cy=\"77.5\" r=\"7\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2.5\"/>\n  <text x=\"200\" y=\"115\" text-anchor=\"middle\" font-size=\"12\">x_i (2.0, 100)</text>\n  <text x=\"400\" y=\"65\" text-anchor=\"middle\" font-size=\"12\">x_nn (4.0, 120)</text>\n  <text x=\"262\" y=\"62\" font-size=\"12\">synthetic (2.5, 105), λ = 0.25</text>\n  <text x=\"260\" y=\"182\" font-size=\"12\" fill=\"var(--muted)\">grey = majority (no sepsis); red = sepsis</text>\n</svg>\n<figcaption>SMOTE draws a new minority point on the segment between a minority patient and one of its minority neighbours. Diagram not to scale.</figcaption>\n</figure>\n<p>SMOTE avoids exact duplicates, but it can create implausible patients when minority examples are scattered among majority ones, it is designed for numeric features (variants exist for categorical ones), and like all resampling it must be applied <strong>only to the training fold, after the split</strong>. Synthetic patients in the test set would make the evaluation meaningless.</p>\n\n<h3>3. Class weights (cost-sensitive learning)</h3>\n<p>Instead of changing the data, change the loss: an error on a minority example costs more. A common choice weights each class inversely to its frequency.</p>\n<div class=\"callout math\">\n\\[ w_c = \\frac{n}{K \\, n_c} \\]\n<p>for \\(n\\) examples, \\(K\\) classes and \\(n_c\\) examples in class \\(c\\) (this is scikit-learn's <code>class_weight=\"balanced\"</code>). In the sepsis example, \\(w_{\\text{sepsis}} = 1000/(2 \\times 20) = 25\\) and \\(w_{\\text{no sepsis}} = 1000/(2 \\times 980) \\approx 0.51\\): each missed sepsis case costs 49 times as much as a false alarm, the same ratio as \\(980/20\\).</p>\n</div>\n\n<h3>4. Moving the decision threshold</h3>\n<p>A model's predicted probabilities can rank patients well even when its default 0.5 threshold flags almost nobody. Lowering the threshold (chosen on the validation set, for a target sensitivity or by clinical costs) trades specificity for sensitivity without retraining. In clinical work this is often the simplest and most transparent fix.</p>\n\n<div class=\"callout pitfall\">\n<p>Resampling and class weights distort predicted probabilities: a model trained on balanced data behaves as if the disease were common, so its risks are too high for the real population. If you need calibrated risks (for counselling or decision thresholds), recalibrate on data with the true prevalence. And never balance the test set: it must reflect the population where the model will be used.</p>\n</div>\n\n<div class=\"callout clinical\">\n<p>Ask what an error costs. Missing a sepsis case can be fatal; a false alarm costs a blood test and some nursing time. Class weights and the threshold are the places where that clinical judgement enters the model, and they should be chosen with clinicians, not left at defaults.</p>\n</div>\n\n<h2>When positives are too rare to learn from: anomaly detection</h2>\n<p>Sometimes there are only a handful of abnormal examples, or the abnormal cases are so varied that new kinds keep appearing: rare arrhythmias on a 24-hour Holter recording, a faulty batch of laboratory results, an unusual pattern of prescriptions. A supervised classifier can only learn the kinds of abnormality it was shown. <span class=\"term\" data-term=\"Anomaly detection\">Anomaly detection</span> turns the problem round: learn what <em>normal</em> looks like from the plentiful normal data, which needs no abnormal labels, and flag whatever fits that picture poorly (a point in a low-density region, far from its neighbours, or badly reconstructed by a model trained only on normal data). That is why anomaly detection is usually done with unsupervised or one-class methods. The unsupervised-learning module (m05) covers the methods.</p>\n<div class=\"callout exam\">\n<p>Question patterns to practise: why accuracy misleads with imbalanced data (the all-negative classifier); which of the offered metrics to prefer (1400-066, 1404-073); why scarce abnormal examples push anomaly detection towards unsupervised methods (1402-082); what SMOTE does (interpolates synthetic minority examples between nearest minority neighbours, not duplicates); the downside of undersampling (information loss) and of oversampling (overfitting); and the rule that resampling happens after the split, on training data only.</p>\n</div>\n",
      "keyPoints": [
        "With a rare outcome, the all-negative classifier has high accuracy and zero sensitivity: the accuracy paradox",
        "Choosing a metric for imbalanced data: rule out accuracy and one-sided metrics (precision alone, recall alone); prefer F1 = 2TP/(2TP + FP + FN), which ignores TN, balanced accuracy or ROC AUC (threshold-free and unaffected by the class ratio); PR AUC when positives are very rare",
        "Random undersampling discards majority data (information loss); random oversampling duplicates minority data (overfitting risk)",
        "SMOTE creates synthetic minority points: x_new = x_i + λ(x_nn − x_i), λ ~ U(0,1), between a minority example and one of its k nearest minority neighbours",
        "Class weights make minority errors cost more; 'balanced' weight w_c = n / (K n_c)",
        "Threshold moving changes the operating point without retraining",
        "Resample only the training fold after splitting; never balance the test set; resampling distorts calibration",
        "When abnormal examples are too few or too varied to label, anomaly detection learns what normal looks like and flags what fits poorly (unsupervised or one-class methods)"
      ],
      "videos": [
        {
          "id": "Eix70D-H5ag",
          "note": "Core: threshold moving, under- and oversampling, class weights and SMOTE, with how to evaluate them."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "In a dataset with 1% prevalence of a disease, a model that predicts \"healthy\" for every patient has an accuracy of:",
          "options": [
            "1%",
            "50%",
            "99%",
            "Undefined"
          ],
          "answer": 2,
          "explain": "It is right for all 99% of healthy patients and wrong for the 1% with disease, so accuracy is 99% while sensitivity is 0."
        },
        {
          "type": "numeric",
          "q": "SMOTE is applied to a minority patient with systolic BP 90 mmHg and its minority neighbour with 70 mmHg, using \\(\\lambda = 0.4\\). What is the synthetic patient's systolic BP?",
          "answer": 82,
          "tolerance": 0.01,
          "explain": "\\(90 + 0.4 \\times (70 - 90) = 90 - 8 = 82\\) mmHg."
        },
        {
          "type": "numeric",
          "q": "A training set has 900 negatives and 100 positives. Using balanced class weights \\(w_c = n/(K n_c)\\), what is the weight of the positive class?",
          "answer": 5,
          "tolerance": 0.001,
          "explain": "\\(1000/(2 \\times 100) = 5\\). The negative class gets \\(1000/(2 \\times 900) \\approx 0.556\\); the ratio is \\(900/100 = 9\\)."
        },
        {
          "type": "tf",
          "q": "To get a fair estimate of performance, SMOTE should be applied to the whole dataset before splitting it into training and test sets.",
          "answer": false,
          "explain": "Synthetic points built from test patients would leak into training, and synthetic points in the test set do not represent real patients. Apply SMOTE only to the training data (inside each CV training fold)."
        },
        {
          "type": "multi",
          "q": "Which are recognised drawbacks of these imbalance methods? (choose all that apply)",
          "options": [
            "Random undersampling discards potentially useful majority examples",
            "Random oversampling can make the model overfit to repeated minority cases",
            "Resampling usually inflates predicted probabilities relative to the true prevalence",
            "Class weights make the training set larger"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "The first three are standard drawbacks. Class weights change the loss, not the number of examples."
        },
        {
          "type": "numeric",
          "q": "A model for a rare disease gives TP = 8, FP = 40, FN = 2 and TN = 950. What is its F1 score? (decimal)",
          "answer": 0.276,
          "tolerance": 0.005,
          "explain": "\\(F_1 = \\dfrac{2 \\times 8}{2 \\times 8 + 40 + 2} = \\dfrac{16}{58} \\approx 0.276\\). Its accuracy is \\((8 + 950)/1000 = 95.8\\%\\), which hides the fact that 40 of its 48 alarms are false."
        }
      ],
      "examQuestions": [
        "1400-066",
        "1404-073",
        "1402-082"
      ]
    }
  ],
  "flashcards": [
    {
      "id": "m02-f01",
      "front": "What does a DICOM file contain?",
      "back": "The pixel data plus a header of tagged metadata (patient identifiers, modality, acquisition parameters, pixel spacing, slice thickness). The header must be de-identified for research.",
      "topics": []
    },
    {
      "id": "m02-f02",
      "front": "ICD vs SNOMED CT vs LOINC vs FHIR: one line each.",
      "back": "ICD: WHO classification of diagnoses (statistics, billing). SNOMED CT: detailed clinical terminology of linked concepts. LOINC: codes for lab tests and observations. FHIR: HL7 standard for exchanging health data as resources via web APIs.",
      "topics": []
    },
    {
      "id": "m02-f03",
      "front": "The \"V\"s of big data, and its main role in medical AI.",
      "back": "Volume, velocity, variety (plus veracity, value). It provides the large, diverse datasets needed to train and validate AI models; size does not remove bias.",
      "topics": []
    },
    {
      "id": "m02-f04",
      "front": "Jobs of the training, validation and test sets.",
      "back": "Training: fit parameters. Validation: tune hyperparameters, compare models, choose thresholds. Test: one final, unbiased estimate on unseen patients.",
      "topics": [
        "DAT-01"
      ]
    },
    {
      "id": "m02-f05",
      "front": "k-fold CV on n patients: training size per round and number of fits? LOOCV?",
      "back": "Train on \\(\\tfrac{k-1}{k}n\\), test on \\(\\tfrac{n}{k}\\); \\(k\\) fits. LOOCV: \\(k = n\\), so \\(n\\) fits each on \\(n - 1\\) patients.",
      "topics": [
        "DAT-01"
      ]
    },
    {
      "id": "m02-f06",
      "front": "Name four forms of data leakage.",
      "back": "Patient overlap between sets; preprocessing (scaling, imputation, feature selection, SMOTE) fitted before the split; target leakage (features caused by the outcome); temporal leakage (training on the future). Also tuning on the test set.",
      "topics": [
        "DAT-01"
      ]
    },
    {
      "id": "m02-f07",
      "front": "Stratified vs grouped k-fold.",
      "back": "Stratified: each fold keeps the overall class proportions. Grouped: all records of one patient stay in one fold, preventing patient-level leakage.",
      "topics": [
        "DAT-01"
      ]
    },
    {
      "id": "m02-f08",
      "front": "MCAR, MAR, MNAR.",
      "back": "MCAR: missingness unrelated to any data. MAR: depends only on observed variables. MNAR: depends on the missing value itself. Complete-case analysis is unbiased only under MCAR; multiple imputation is valid under MAR.",
      "topics": [
        "DAT-02"
      ]
    },
    {
      "id": "m02-f09",
      "front": "What does mean imputation do to a variable's variance?",
      "back": "It shrinks it (and weakens correlations), because imputed values sit exactly at the mean. Example: 1, 2, 3 plus two gaps filled with 2: sample variance falls from 1.0 to 0.5.",
      "topics": [
        "DAT-02"
      ]
    },
    {
      "id": "m02-f10",
      "front": "Min-max and z-score formulas.",
      "back": "Min-max: \\(x' = \\dfrac{x - x_{\\min}}{x_{\\max} - x_{\\min}}\\). z-score: \\(z = \\dfrac{x - \\mu}{\\sigma}\\). Parameters from the training set only.",
      "topics": [
        "DAT-03"
      ]
    },
    {
      "id": "m02-f11",
      "front": "Which models need feature scaling, and which do not?",
      "back": "Need it: kNN, k-means, SVM, PCA, ridge/lasso, neural networks. Do not: decision trees, random forests, gradient boosting (threshold splits are unaffected by monotonic rescaling).",
      "topics": [
        "DAT-03"
      ]
    },
    {
      "id": "m02-f12",
      "front": "Filter, wrapper and embedded feature selection: one example each.",
      "back": "Filter: correlation, chi-square, mutual information. Wrapper: forward/backward selection, recursive feature elimination. Embedded: lasso (L1), tree importance.",
      "topics": [
        "DAT-03"
      ]
    },
    {
      "id": "m02-f13",
      "front": "One-hot vs ordinal encoding: when to use each?",
      "back": "One-hot for nominal categories (blood group), with k−1 dummies in a linear model with an intercept. Ordinal integers only for ordered categories (NYHA I to IV).",
      "topics": [
        "DAT-03"
      ]
    },
    {
      "id": "m02-f14",
      "front": "The accuracy paradox.",
      "back": "With 2% prevalence, predicting \"negative\" for everyone gives 98% accuracy and 0% sensitivity. Use sensitivity, PPV, F1, balanced accuracy and PR curves instead.",
      "topics": [
        "DAT-04"
      ]
    },
    {
      "id": "m02-f15",
      "front": "How does SMOTE create a synthetic example?",
      "back": "Pick a minority example \\(x_i\\) and one of its k nearest minority neighbours \\(x_{nn}\\); \\(x_{new} = x_i + \\lambda (x_{nn} - x_i)\\), \\(\\lambda \\sim U(0,1)\\). Apply to training data only.",
      "topics": [
        "DAT-04"
      ]
    },
    {
      "id": "m02-f16",
      "front": "Balanced class weight formula; 1,000 patients with 20 positives?",
      "back": "\\(w_c = n/(K n_c)\\): positives \\(1000/40 = 25\\), negatives \\(1000/1960 \\approx 0.51\\); ratio 49.",
      "topics": [
        "DAT-04"
      ]
    },
    {
      "id": "m02-f17",
      "front": "Main downside of undersampling vs oversampling.",
      "back": "Undersampling: discards majority information. Random oversampling: duplicates minority cases, so the model can overfit them. Both distort predicted probabilities.",
      "topics": [
        "DAT-04"
      ]
    },
    {
      "id": "m02-f18",
      "front": "Which kind of model suits each kind of medical data?",
      "back": "Tabular EHR rows: MLP or tree ensembles (the inputs have no order or position). Images: CNN. Signals and text: sequence models (RNN/LSTM, 1-D CNN, transformer).",
      "topics": []
    },
    {
      "id": "m02-f19",
      "front": "Big-O: one pass, pairs inside each record, pairs across all records.",
      "back": "One pass over \\(N\\) records: \\(O(N)\\). All \\(k(k-1)/2\\) pairs inside each record of \\(k\\) items: \\(O(Nk^2)\\). Every record against every other: \\(N(N-1)/2\\) pairs, \\(O(N^2)\\).",
      "topics": []
    },
    {
      "id": "m02-f20",
      "front": "Three genuine reasons to remove features, and one thing removing features does not do.",
      "back": "Lower variance (less overfitting), faster and cheaper prediction, easier interpretation. It does not lower bias: for a given kind of model, bias stays the same or rises.",
      "topics": [
        "DAT-03"
      ]
    },
    {
      "id": "m02-f21",
      "front": "F1 score: formula, and why it suits a rare outcome.",
      "back": "\\(F_1 = \\dfrac{2PR}{P+R} = \\dfrac{2TP}{2TP+FP+FN}\\). TN does not appear, so the healthy majority cannot inflate it; the all-negative model scores 0.",
      "topics": [
        "DAT-04"
      ]
    },
    {
      "id": "m02-f22",
      "front": "Imbalanced classes: how do you pick the best metric from four options?",
      "back": "Rule out accuracy (the majority dominates) and one-sided metrics (precision alone or recall alone can be gamed). Choose what weighs both kinds of error or every threshold: F1, balanced accuracy, ROC AUC; PR AUC for very rare positives.",
      "topics": [
        "DAT-04"
      ]
    },
    {
      "id": "m02-f23",
      "front": "Why is anomaly detection usually unsupervised?",
      "back": "Abnormal examples are too few, too varied or not known in advance to label. Learn what normal data look like and flag what fits poorly (unsupervised or one-class methods).",
      "topics": [
        "DAT-04"
      ]
    }
  ],
  "glossary": [
    {
      "term": "EHR",
      "def": "Electronic health record: the hospital's digital record of diagnoses, medications, labs, vitals, notes and orders; the main source of structured clinical data."
    },
    {
      "term": "DICOM",
      "def": "Digital Imaging and Communications in Medicine: the standard file format and network protocol for medical images, combining pixel data with a tagged metadata header."
    },
    {
      "term": "PACS",
      "def": "Picture archiving and communication system: the hospital system that stores and serves medical images, usually as DICOM."
    },
    {
      "term": "Hounsfield unit",
      "def": "The CT density scale on which water is 0 and air about −1000; computed from stored pixel values using the rescale slope and intercept in the DICOM header."
    },
    {
      "term": "ICD",
      "def": "International Classification of Diseases (WHO): a classification of diagnoses used for statistics and billing; ICD-10 is widely used and ICD-11 came into effect in 2022."
    },
    {
      "term": "SNOMED CT",
      "def": "A comprehensive clinical terminology of coded concepts linked by relationships such as 'is a', used for recording clinical care in detail."
    },
    {
      "term": "LOINC",
      "def": "A coding system that identifies laboratory tests and clinical observations so that results can be compared across institutions."
    },
    {
      "term": "FHIR",
      "def": "Fast Healthcare Interoperability Resources (HL7): a standard for exchanging health data as resources such as Patient and Observation through web APIs."
    },
    {
      "term": "OMOP CDM",
      "def": "The OHDSI common data model, which maps different EHR databases to one shared structure and vocabulary for multi-site research."
    },
    {
      "term": "Big data",
      "def": "Datasets too large, fast-arriving or varied for traditional tools; characterised by volume, velocity and variety (often also veracity and value)."
    },
    {
      "term": "Validation set",
      "def": "Data held out from training and used to tune hyperparameters, compare models and choose thresholds; distinct from the final test set."
    },
    {
      "term": "Cross-validation",
      "def": "Repeatedly splitting the data into k folds, training on k−1 and testing on the remaining one, so that every record is tested once; the scores are averaged."
    },
    {
      "term": "Stratified k-fold",
      "def": "Cross-validation in which each fold keeps the overall proportion of each class."
    },
    {
      "term": "Data leakage",
      "def": "Information from the test data, or not available at prediction time, reaching the model during training or selection, which inflates measured performance."
    },
    {
      "term": "Target leakage",
      "def": "Using a feature that is a consequence or proxy of the outcome (for example a treatment given because of it) and would not be known at prediction time."
    },
    {
      "term": "MCAR",
      "def": "Missing completely at random: whether a value is missing is unrelated to any observed or unobserved data."
    },
    {
      "term": "MAR",
      "def": "Missing at random: missingness depends only on observed variables, so it can be modelled from them (for example by multiple imputation)."
    },
    {
      "term": "MNAR",
      "def": "Missing not at random: missingness depends on the unobserved value itself; standard imputation does not remove the bias."
    },
    {
      "term": "Multiple imputation",
      "def": "Creating several plausible completed datasets, analysing each and pooling the results so that the uncertainty of imputed values is reflected; MICE is a common method."
    },
    {
      "term": "Standardisation",
      "def": "Rescaling a feature to mean 0 and standard deviation 1 with z = (x − μ)/σ, using training-set μ and σ."
    },
    {
      "term": "Min-max normalisation",
      "def": "Rescaling a feature to [0, 1] with (x − min)/(max − min), using the training-set minimum and maximum."
    },
    {
      "term": "One-hot encoding",
      "def": "Representing a categorical variable with one 0/1 column per category."
    },
    {
      "term": "Feature selection",
      "def": "Choosing a subset of the original features, by filter, wrapper or embedded methods, to reduce overfitting and improve interpretability."
    },
    {
      "term": "Class imbalance",
      "def": "A large difference in the number of examples per class, typical of rare clinical outcomes, which makes accuracy misleading."
    },
    {
      "term": "SMOTE",
      "def": "Synthetic Minority Over-sampling Technique: creates new minority examples by interpolating between a minority example and one of its nearest minority neighbours."
    },
    {
      "term": "Class weights",
      "def": "Loss weights that make errors on the minority class cost more, commonly inversely proportional to class frequency."
    },
    {
      "term": "F1 score",
      "def": "The harmonic mean of precision and recall, 2PR/(P + R) = 2TP/(2TP + FP + FN); it ignores true negatives, so a large majority class cannot inflate it."
    },
    {
      "term": "Balanced accuracy",
      "def": "The mean of sensitivity and specificity; 0.5 for a model that calls everyone negative, however rare the disease."
    },
    {
      "term": "Anomaly detection",
      "def": "Finding records that differ markedly from the normal pattern; usually unsupervised or one-class because abnormal examples are rare, varied or unlabelled."
    },
    {
      "term": "Time complexity",
      "def": "How an algorithm's running time grows with the size of its input, written in Big-O notation: O(N) grows in proportion to N, O(N²) with its square."
    }
  ],
  "cheatsheet": "\n<h3>Medical data and standards</h3>\n<ul>\n<li>Families: EHR/tabular, imaging, signals, text (+ omics, wearables); multimodal = combined.</li>\n<li>DICOM = images + tagged header (patient data, modality, pixel spacing); PACS stores them. CT in Hounsfield units: water 0, air ≈ −1000.</li>\n<li>ICD = diagnoses (WHO); SNOMED CT = detailed clinical terminology; LOINC = lab tests/observations; RxNorm, ATC = drugs; CPT = procedures (US).</li>\n<li>HL7 FHIR = data exchange via resources and web APIs; OMOP = common data model for multi-site research.</li>\n<li>Big data: volume, velocity, variety (+ veracity, value). Role: provides large, diverse datasets to train and validate models. Big ≠ unbiased.</li>\n<li>Model ↔ data: tables → MLP or tree ensembles; images → CNN; signals and text → RNN, 1-D CNN, transformer.</li>\n<li>Cost at scale: one pass \\(O(N)\\); all \\(k(k-1)/2\\) pairs inside each record \\(O(Nk^2)\\); every record against every other \\(O(N^2)\\).</li>\n</ul>\n<h3>Splitting</h3>\n<ul>\n<li>Train = fit parameters · Validation = tune hyperparameters/threshold · Test = once, at the end.</li>\n<li>k-fold: k fits, train \\(\\tfrac{k-1}{k}n\\), test \\(\\tfrac{n}{k}\\); LOOCV: \\(k = n\\). Stratified = keep class ratio; grouped = by patient; temporal = past → future.</li>\n<li>Leakage: patient overlap · preprocessing/selection/SMOTE before split · target leakage (treatment, discharge codes) · future data · tuning on test.</li>\n</ul>\n<h3>Missing data</h3>\n<table class=\"data\">\n<thead><tr><th>Type</th><th>Depends on</th><th>Complete-case</th></tr></thead>\n<tbody>\n<tr><td>MCAR</td><td>nothing</td><td>unbiased, less power</td></tr>\n<tr><td>MAR</td><td>observed variables</td><td>may be biased; use multiple imputation</td></tr>\n<tr><td>MNAR</td><td>the missing value itself</td><td>biased; sensitivity analysis</td></tr>\n</tbody>\n</table>\n<p>Mean imputation shrinks variance. Missing indicators capture informative missingness.</p>\n<h3>Scaling, encoding, selection</h3>\n<ul>\n<li>Min-max \\((x - \\min)/(\\max - \\min)\\); z-score \\((x - \\mu)/\\sigma\\); robust \\((x - \\text{median})/\\text{IQR}\\). Fit on training data.</li>\n<li>Needs scaling: kNN, k-means, SVM, PCA, ridge/lasso, neural nets. Not: trees, forests, boosting.</li>\n<li>One-hot for nominal (k−1 dummies with intercept); ordinal only if ordered; target encoding within folds.</li>\n<li>Filter (correlation, χ², mutual information) · Wrapper (forward/backward, RFE) · Embedded (lasso, tree importance). Select inside each fold.</li>\n<li>Why remove features: lower variance, faster prediction, interpretability; not to lower bias (it stays the same or rises).</li>\n</ul>\n<h3>Class imbalance</h3>\n<ul>\n<li>Accuracy paradox: 2% prevalence, all-negative model = 98% accuracy, 0 sensitivity. Use sensitivity, PPV, F1, balanced accuracy, PR-AUC.</li>\n<li>Undersample (lose data) · oversample (overfit) · SMOTE \\(x_i + \\lambda(x_{nn} - x_i)\\) · class weights \\(w_c = n/(K n_c)\\) · move threshold.</li>\n<li>Resample training folds only, after the split; never balance the test set; recalibrate probabilities afterwards.</li>\n<li>\\(F_1 = 2TP/(2TP+FP+FN)\\) ignores TN. Metric questions: rule out accuracy and one-sided precision or recall; choose F1, balanced accuracy or ROC AUC (PR AUC for very rare positives).</li>\n<li>Too few abnormal examples to label → anomaly detection: learn normal, flag misfits (unsupervised / one-class).</li>\n</ul>\n",
  "answerGuides": {
    "1403-104": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Big data supplies the large volumes of examples that AI models, especially deep networks, need to learn reliable patterns",
        "Large and diverse datasets (many hospitals, devices, populations) support validation and generalisation, and allow study of rare outcomes and subgroups",
        "Big data is characterised by volume, velocity and variety (often also veracity and value)",
        "Size does not guarantee quality: bias and label errors persist, so data curation still matters"
      ],
      "model": "<p><strong>B is correct: big data provides large datasets for training AI models.</strong> Modern AI methods, particularly deep learning, have very many parameters and learn useful, generalisable patterns only from many examples. Large collections of EHR records, images, signals and text, ideally from many institutions, are what make it possible to train such models, to validate them on independent patients, and to study rare outcomes and small subgroups that a single small study cannot.</p>\n<p><strong>A (irrelevant)</strong> is wrong: data availability is one of the main drivers of progress in medical AI. <strong>C (complicates development)</strong> describes a real side effect (storage, computation, privacy governance and cleaning are harder at scale), but it is not the <em>role</em> big data plays; the question asks what it contributes. <strong>D (reduces accuracy)</strong> is wrong as a general statement: more representative training data usually improves performance and generalisation. The true caveat is that more data does not fix biased or mislabelled data, which is a point about quality, not a reason big data lowers accuracy.</p>",
      "mistakes": [
        "Choosing C because big data does bring practical burdens; the question asks for its role, which is supplying training data",
        "Turning the caveat that biased data stays biased at scale into option D"
      ],
      "lessons": [
        "m02-l01"
      ]
    }
  }
});
