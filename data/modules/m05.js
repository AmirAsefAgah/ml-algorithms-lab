AIM.registerModule({
  "id": "m05",
  "title": "Unsupervised learning",
  "summary": "Unsupervised learning looks for structure in data that has no outcome labels: groups of similar patients (clustering), a few summary axes that capture most of the variation (dimensionality reduction), and maps for looking at high-dimensional data (t-SNE, UMAP). This module teaches k-means, hierarchical clustering, DBSCAN and Gaussian mixtures, how to choose among them from the shape of the data, PCA and how it differs from the supervised LDA, and the misuses of clustering that the exam likes to ask about.",
  "objectives": [
    "Say when a problem is unsupervised, and why clustering cannot replace a supervised model for predicting an outcome",
    "Run k-means by hand for two or three iterations, and state its convergence, initialisation and shape properties",
    "Build a dendrogram with single, complete and average linkage, and explain chaining and sensitivity to outliers",
    "Pick k-means, a Gaussian mixture, DBSCAN or hierarchical clustering from a scatter plot of the data",
    "Compute principal components from a 2×2 covariance matrix and the proportion of variance each explains",
    "Draw the first PCA and LDA directions for two labelled classes, and state that LDA gives at most c − 1 dimensions",
    "Read a t-SNE or UMAP map without over-interpreting cluster sizes and distances"
  ],
  "lessons": [
    {
      "id": "m05-l01",
      "title": "Learning without labels: what unsupervised methods are for",
      "minutes": 25,
      "topics": [
        "UNS-01",
        "UNS-02"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Exam focus</strong> (past-question practice)</p>\n<ul>\n<li><strong>What you must be able to do:</strong> say whether a method uses labels; name the neural network that clusters; say why anomaly detection is usually unsupervised; spot a misuse of clustering.</li>\n<li><strong>Essential rule:</strong> unsupervised = inputs only. Clustering, PCA, t-SNE/UMAP and self-organising maps are unsupervised; SVM, kNN, logistic regression, LDA and perceptrons are supervised.</li>\n<li><strong>Tiny example:</strong> a study clusters diabetic patients and finds that cluster 3 has more nephropathy. That is a description to test, not a model that predicts nephropathy for the next patient.</li>\n<li><strong>Common trap:</strong> k-means (unsupervised) versus kNN (supervised); an RBF network uses k-means to place its centres but is itself trained on targets.</li>\n<li><strong>Past questions:</strong> 1403-071 (k-means is unsupervised), 1401-096 (self-organising map), 1402-082 (few abnormal examples), 1403-084 and 1404-077 (predicting complications is the misuse).</li>\n</ul>\n</div>\n\n<p>Every model in the supervised modules learned from pairs: an input (an ECG, a set of labs) and a label someone supplied (AF or not, died or survived). <span class=\"term\" data-term=\"Unsupervised learning\">Unsupervised learning</span> has only the inputs. Its question is not \"what is the outcome?\" but \"what structure is in these data?\"</p>\n\n<h2>Three jobs, one idea</h2>\n<table class=\"data\">\n<thead><tr><th>Job</th><th>Question it answers</th><th>Typical methods</th><th>Clinical example</th></tr></thead>\n<tbody>\n<tr><td>Clustering</td><td>Which patients resemble each other?</td><td>k-means, hierarchical, DBSCAN, Gaussian mixtures, self-organising maps</td><td>Subgroups of adult-onset diabetes; asthma or heart-failure phenotypes</td></tr>\n<tr><td>Dimensionality reduction</td><td>Can 50 correlated variables be summarised by a few axes?</td><td>PCA (and, for visualisation, t-SNE and UMAP)</td><td>Summarising a panel of correlated inflammatory markers; plotting single-cell RNA data</td></tr>\n<tr><td>Anomaly detection</td><td>Which records do not look like the rest?</td><td>Density or distance based scores, isolation forest, one-class SVM, autoencoder reconstruction error</td><td>A rare arrhythmia in a Holter recording; a fraudulent claim; a faulty lab analyser</td></tr>\n</tbody>\n</table>\n<div class=\"callout key\">\n<p>All three rest on one idea: a notion of <strong>similarity or distance</strong> between records. Change the features, their scaling or the distance, and you change the answer. Unsupervised results are therefore always a modelling choice, never a fact discovered in nature.</p>\n</div>\n\n<h2>Is it supervised or unsupervised?</h2>\n<p>The test is simple: does the training algorithm use a target label? Exam questions often mix methods from different families in one option list:</p>\n<ul>\n<li><strong>Unsupervised:</strong> k-means, fuzzy c-means, hierarchical clustering, DBSCAN, Gaussian mixture models fitted with EM, PCA, t-SNE, UMAP, autoencoders, <span class=\"term\" data-term=\"Self-organising map\">self-organising maps</span> (Kohonen networks).</li>\n<li><strong>Supervised:</strong> SVM, logistic regression, decision trees, k-nearest neighbours (the classifier, not to be confused with k-means), LDA, perceptrons and the usual MLP trained with backpropagation.</li>\n<li><strong>Neither, really:</strong> a genetic algorithm is an optimisation (search) method, not a learning paradigm; \"artificial neural networks\" are an architecture that can be trained in either way.</li>\n</ul>\n\n<h3>Self-organising maps: the neural network that clusters</h3>\n<p>A self-organising map (introduced by Teuvo Kohonen) is a grid of neurons, each holding a weight vector the size of the input. For each input, the neuron whose weights are closest wins (competitive learning), and the winner and its grid neighbours move their weights a little towards the input. No label is involved. After training, similar inputs activate nearby neurons, so the grid becomes a 2D map of the data and groups of neurons act as clusters. A single-layer perceptron and an MLP are trained on labelled targets, and an RBF network, although its hidden-unit centres are often placed by k-means, is trained as a supervised function approximator.</p>\n\n<h2>Anomaly detection: why it is usually unsupervised</h2>\n<p>A supervised detector needs many labelled examples of every kind of abnormality. In practice abnormal cases are rare, varied and often unknown in advance (a new failure mode, a new kind of fraud, a rare arrhythmia). So the usual approach models what <em>normal</em> looks like, from plentiful unlabelled or normal data, and flags whatever fits that model badly.</p>\n<div class=\"callout clinical\">\n<p>Think of how you learned to spot an abnormal chest film: not by memorising every disease, but by seeing thousands of normal films until anything outside normal stood out. Unsupervised anomaly detection does the same with a density or a reconstruction error.</p>\n</div>\n\n<h2>What clustering can and cannot do for a clinical study</h2>\n<p>A well known example is the Swedish study by Ahlqvist and colleagues (Lancet Diabetes and Endocrinology, 2018), which clustered patients with newly diagnosed diabetes on six variables (GAD antibodies, age at diagnosis, BMI, HbA1c and HOMA2 estimates of beta-cell function and insulin resistance) and described five subgroups, such as severe insulin-deficient and severe insulin-resistant diabetes. The subgroups were then <em>compared</em> on later complications and treatment.</p>\n<div class=\"callout key\">\n<p>Legitimate uses of clustering: discover subgroups, summarise and explore data, generate hypotheses, group patients with similar profiles (labs, glucose patterns, response to treatment, demographics and risk factors), compress data, and create features for a later model. <strong>Not</strong> legitimate: using clustering itself to <em>predict</em> an outcome such as complications. Prediction needs the outcome as a label and a supervised model, validated on new patients.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Clustering always returns clusters, even from random noise. Before believing in \"phenotypes\", check that they are stable across resamples and initialisations, that they replicate in another cohort, and that they add information beyond the variables used to make them. Finding that cluster 3 has more nephropathy is an association, not a prediction rule for the next patient.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Past papers ask this family of ideas in short conceptual items: \"which algorithm is unsupervised?\" (k-means among GA, ANN and SVM), \"which network can cluster?\" (the self-organising map), \"why is anomaly detection usually unsupervised?\" (we lack, or have very few, abnormal examples), and twice, in 1403 and 1404, \"which is an incorrect use of clustering?\" (predicting diabetes complications).</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: semi-supervised and self-supervised learning</summary>\n<p>Between the two poles sit methods that use a few labels plus many unlabelled records (semi-supervised), and methods that invent their own labels from the data, such as predicting a masked word or a hidden image patch (self-supervised). Self-supervised pretraining is how large language and imaging foundation models are built; it is covered in the deep learning modules.</p>\n</details>\n",
      "keyPoints": [
        "Unsupervised learning uses inputs only, no outcome labels: clustering, dimensionality reduction and anomaly detection",
        "k-means, hierarchical clustering, DBSCAN, GMM, PCA, t-SNE, UMAP and self-organising maps are unsupervised; SVM, kNN classifier, logistic regression and LDA are supervised",
        "A genetic algorithm is an optimisation method, not an unsupervised learner",
        "The self-organising map (Kohonen) is the neural network used for clustering: competitive learning on a neuron grid",
        "Anomaly detection is usually unsupervised because abnormal examples are rare, varied or unknown",
        "Clustering describes and discovers; predicting an outcome such as complications needs a supervised model",
        "Clustering always returns clusters, even from noise: check stability and replication"
      ],
      "videos": [
        {
          "id": "QXOkPvFM6NU",
          "note": "A gentle first look at clustering, k-means and hierarchical side by side."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which of these is an unsupervised learning algorithm?",
          "options": [
            "Support vector machine",
            "k-nearest neighbours classifier",
            "k-means",
            "Logistic regression"
          ],
          "answer": 2,
          "explain": "k-means uses only the inputs. The other three are trained on labelled outcomes; note that kNN (a classifier) and k-means (a clustering method) are different algorithms despite the similar names."
        },
        {
          "type": "tf",
          "q": "A self-organising map is trained by backpropagating the error between its output and a target label.",
          "answer": false,
          "explain": "A SOM has no target. It uses competitive learning: the best-matching neuron and its grid neighbours move towards each input."
        },
        {
          "type": "multi",
          "q": "A team clusters 5,000 patients with type 2 diabetes. Which of these are reasonable uses of the clusters? (choose all that apply)",
          "options": [
            "Describing subgroups with similar glucose patterns",
            "Generating hypotheses about different disease mechanisms",
            "Predicting which individual patient will develop nephropathy",
            "Grouping patients by demographic and risk-factor profiles"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "Clusters describe and generate hypotheses. Predicting an individual outcome needs that outcome as a label and a supervised, validated model."
        },
        {
          "type": "mcq",
          "q": "Why is anomaly detection in Holter recordings usually approached without labels?",
          "options": [
            "Unsupervised methods are always more accurate",
            "Abnormal events are rare and varied, so there are few labelled examples of each",
            "Unsupervised methods cannot overfit",
            "Labels make the model slower"
          ],
          "answer": 1,
          "explain": "The binding constraint is the scarcity (and unknown variety) of abnormal examples. Unsupervised methods can certainly overfit and are not automatically more accurate."
        }
      ],
      "examQuestions": [
        "1403-071",
        "1401-096",
        "1402-082",
        "1403-084",
        "1404-077"
      ]
    },
    {
      "id": "m05-l02",
      "title": "k-means: the algorithm, by hand",
      "minutes": 40,
      "topics": [
        "UNS-01"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Exam focus</strong> (past-question practice)</p>\n<ul>\n<li><strong>What you must be able to do:</strong> run k-means by hand for two or three iterations, and judge true or false statements about it.</li>\n<li><strong>Essential rule:</strong> repeat (assign each point to the nearest centre, move each centre to its cluster mean). The cost \\[J = \\sum_i \\lVert x_i - \\mu_{c(i)} \\rVert^2\\] never rises, so k-means always converges, but only to a local minimum that depends on the start.</li>\n<li><strong>Tiny example:</strong> 1D points 0, 2, 10 with starting centres 0 and 10: assign gives {0, 2} and {10}; update gives centres 1 and 10; the next assign changes nothing, so stop.</li>\n<li><strong>Common trap:</strong> \"the k with the lowest cost is best\" is false (the cost is 0 at k = n); also watch for exact ties in hand calculations.</li>\n<li><strong>Past questions:</strong> 1400-062 and 1402-084 (properties), 1403-083 (hand trace, disputed because of a tie), 1403-077 (faces: density and distance).</li>\n<li><strong>2-minute lab:</strong> Step through the k-means demo below and watch the inertia fall; re-initialise with k = 4 to see different local minima.</li>\n</ul>\n</div>\n\n<p><span class=\"term\" data-term=\"k-means\">k-means</span> is the most examined unsupervised method. It splits the data into exactly \\(k\\) groups, each represented by its mean (the <span class=\"term\" data-term=\"Centroid\">centroid</span>), so that points are as close as possible to their own centroid.</p>\n\n<h2>The algorithm (Lloyd's algorithm)</h2>\n<ol>\n<li><strong>Choose k</strong> and place k initial centroids (for example k randomly chosen data points, or the first k points if the question says so).</li>\n<li><strong>Assign</strong> every point to its nearest centroid (usually Euclidean distance).</li>\n<li><strong>Update</strong> every centroid to the mean of the points assigned to it.</li>\n<li><strong>Repeat</strong> steps 2 and 3 until no assignment changes.</li>\n</ol>\n<div class=\"callout math\">\n<p>k-means minimises the within-cluster sum of squares (also called <span class=\"term\" data-term=\"Inertia\">inertia</span> or SSE):</p>\n\\[ J = \\sum_{j=1}^{k} \\sum_{x_i \\in C_j} \\lVert x_i - \\mu_j \\rVert^2 . \\]\n<p>The assign step cannot increase \\(J\\) (each point moves to a closer centre), and the update step cannot increase \\(J\\) (the mean is the point that minimises the sum of squared distances to a set of points). So \\(J\\) never goes up. Because there are only finitely many ways to partition \\(n\\) points into \\(k\\) groups and no partition is revisited, the algorithm <strong>always converges in a finite number of steps</strong>, but only to a <strong>local</strong> minimum that depends on the starting centroids.</p>\n<p>Cost per iteration: \\(O(nkd)\\) for \\(n\\) points, \\(k\\) clusters, \\(d\\) features.</p>\n</div>\n\n<h2>Worked example</h2>\n<div class=\"callout example\">\n<p>Six patients described by two standardised measurements: \\(P_1(1,1)\\), \\(P_2(2,1)\\), \\(P_3(1,2)\\), \\(P_4(5,4)\\), \\(P_5(6,5)\\), \\(P_6(5,6)\\). Take \\(k = 2\\) and, deliberately badly, the first two points as initial centres: \\(\\mu_1 = (1,1)\\), \\(\\mu_2 = (2,1)\\). We compare <em>squared</em> distances (same ranking, no square roots).</p>\n<p><strong>Iteration 1, assign.</strong> \\(P_1\\): 0 vs 1, so cluster 1. \\(P_2\\): 1 vs 0, cluster 2. \\(P_3\\): 1 vs 2, cluster 1. \\(P_4\\): 25 vs 18, cluster 2. \\(P_5\\): 41 vs 32, cluster 2. \\(P_6\\): 41 vs 34, cluster 2. So \\(C_1 = \\{P_1, P_3\\}\\), \\(C_2 = \\{P_2, P_4, P_5, P_6\\}\\); \\(J = 0 + 1 + 0 + 18 + 32 + 34 = 85\\).</p>\n<p><strong>Update.</strong> \\(\\mu_1 = \\big(\\tfrac{1+1}{2}, \\tfrac{1+2}{2}\\big) = (1, 1.5)\\); \\(\\mu_2 = \\big(\\tfrac{2+5+6+5}{4}, \\tfrac{1+4+5+6}{4}\\big) = (4.5, 4)\\); now \\(J = 23.5\\).</p>\n<p><strong>Iteration 2, assign.</strong> \\(P_2\\) is now at squared distance 1.25 from \\(\\mu_1\\) and 15.25 from \\(\\mu_2\\), so it moves to cluster 1. Everyone else stays. \\(C_1 = \\{P_1, P_2, P_3\\}\\), \\(C_2 = \\{P_4, P_5, P_6\\}\\); \\(J = 9.5\\).</p>\n<p><strong>Update.</strong> \\(\\mu_1 = (4/3, 4/3) \\approx (1.33, 1.33)\\), \\(\\mu_2 = (16/3, 5) \\approx (5.33, 5)\\); \\(J = 4.0\\).</p>\n<p><strong>Iteration 3.</strong> No point changes cluster, so the algorithm stops. The cost went 85 → 23.5 → 9.5 → 4.0: it only ever fell.</p>\n</div>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 250\" role=\"img\" aria-label=\"Six points in two groups with the final centroids marked by crosses\">\n  <line x1=\"40\" y1=\"225\" x2=\"330\" y2=\"225\" stroke=\"currentColor\"/>\n  <line x1=\"40\" y1=\"225\" x2=\"40\" y2=\"20\" stroke=\"currentColor\"/>\n  <text x=\"185\" y=\"245\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">feature 1</text>\n  <text x=\"34\" y=\"30\" text-anchor=\"end\" font-size=\"12\" fill=\"currentColor\">f2</text>\n  <circle cx=\"80\" cy=\"195\" r=\"6\" fill=\"var(--accent)\"/>\n  <circle cx=\"120\" cy=\"195\" r=\"6\" fill=\"var(--accent)\"/>\n  <circle cx=\"80\" cy=\"165\" r=\"6\" fill=\"var(--accent)\"/>\n  <circle cx=\"240\" cy=\"105\" r=\"6\" fill=\"var(--clinical)\"/>\n  <circle cx=\"280\" cy=\"75\" r=\"6\" fill=\"var(--clinical)\"/>\n  <circle cx=\"240\" cy=\"45\" r=\"6\" fill=\"var(--clinical)\"/>\n  <text x=\"93\" y=\"191\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"700\" fill=\"var(--accent)\">×</text>\n  <text x=\"253\" y=\"81\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"700\" fill=\"var(--clinical)\">×</text>\n  <text x=\"60\" y=\"214\" font-size=\"12\" fill=\"currentColor\">P1</text><text x=\"126\" y=\"214\" font-size=\"12\" fill=\"currentColor\">P2</text><text x=\"56\" y=\"160\" font-size=\"12\" fill=\"currentColor\">P3</text>\n  <text x=\"250\" y=\"120\" font-size=\"12\" fill=\"currentColor\">P4</text><text x=\"290\" y=\"80\" font-size=\"12\" fill=\"currentColor\">P5</text><text x=\"252\" y=\"42\" font-size=\"12\" fill=\"currentColor\">P6</text>\n  <text x=\"360\" y=\"50\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">Cost J after each step</text>\n  <text x=\"360\" y=\"80\" font-size=\"13\" fill=\"currentColor\">assign 1: 85</text>\n  <text x=\"360\" y=\"105\" font-size=\"13\" fill=\"currentColor\">update 1: 23.5</text>\n  <text x=\"360\" y=\"130\" font-size=\"13\" fill=\"currentColor\">assign 2 (P2 moves): 9.5</text>\n  <text x=\"360\" y=\"155\" font-size=\"13\" fill=\"currentColor\">update 2: 4.0</text>\n  <text x=\"360\" y=\"180\" font-size=\"13\" fill=\"currentColor\">assign 3: no change, stop</text>\n  <text x=\"360\" y=\"210\" font-size=\"12\" fill=\"var(--muted)\">× = final centroids (1.33, 1.33) and (5.33, 5)</text>\n</svg>\n<figcaption>The final clustering of the worked example. Even from a poor start (both centres inside the same group), k-means recovered the two groups here, and the cost fell at every step.</figcaption>\n</figure>\n\n<div class=\"widget\" data-widget=\"kmeans\" data-opts='{\"k\": 3}'></div>\n<div class=\"callout key\">\n<p><strong>Lab (3 minutes).</strong> In the k-means demo above, which clusters synthetic patients by BMI and HbA1c:</p>\n<ol>\n<li>Press <b>Step</b> repeatedly. The two moves alternate (assign, then move the centroids) and the <b>Inertia</b> figure, the cost \\(J\\), only goes down or stays the same. On its first start it converges after 3 iterations with inertia 142.2.</li>\n<li>Set k = 4 and press <b>Re-initialise</b> several times with \"Random patients\". Some runs stop at a higher inertia than others: the same data and the same k, but a different local minimum, because the answer depends on the start.</li>\n<li>Switch to <b>k-means++</b> and re-initialise a few times. Bad starts become rarer.</li>\n<li>Read the elbow chart: inertia keeps falling as k grows, so the lowest cost always means \"more clusters\". Look for the bend instead.</li>\n</ol>\n<p>The shaded background shows each centroid's region. Every border between two regions is a straight line, which is why k-means cannot draw a circular boundary.</p>\n</div>\n\n<h3>Ties</h3>\n<p>If a point is exactly equidistant from two centres, the result depends on a tie-breaking rule. The rule that guarantees convergence, and the one most textbooks state, is: <strong>a point changes cluster only if another centre is strictly closer</strong>. (Many programs instead pick the lowest-numbered centre.) An exam question with a tie can therefore have two defensible answers; say which rule you used.</p>\n<div class=\"callout example\">\n<p><strong>The 1403 exam item (1403-083) contains exactly such a tie.</strong> Data \\((1,1), (2,2), (3,3), (4,4)\\); \\(k = 2\\); the first two points are the starting centres.</p>\n<table class=\"data\">\n<thead><tr><th>Step</th><th>(1,1)</th><th>(2,2)</th><th>(3,3)</th><th>(4,4)</th><th>Result</th></tr></thead>\n<tbody>\n<tr><td>Assign 1: squared distance to (1,1) | (2,2)</td><td>0 | 2</td><td>2 | 0</td><td>8 | 2</td><td>18 | 8</td><td>\\(C_1 = \\{(1,1)\\}\\), \\(C_2 = \\{(2,2),(3,3),(4,4)\\}\\)</td></tr>\n<tr><td>Update 1</td><td colspan=\"4\">\\(\\mu_1 = (1,1)\\), \\(\\mu_2 = \\big(\\tfrac{2+3+4}{3}, \\tfrac{2+3+4}{3}\\big) = (3,3)\\)</td><td></td></tr>\n<tr><td>Assign 2: squared distance to (1,1) | (3,3)</td><td>0 | 8</td><td><strong>2 | 2 (tie)</strong></td><td>8 | 0</td><td>18 | 2</td><td>depends on the tie rule</td></tr>\n</tbody>\n</table>\n<p>With the strict rule (move only if another centre is strictly closer), (2,2) stays and the answer is \\(\\{(1,1)\\}\\) and \\(\\{(2,2),(3,3),(4,4)\\}\\). With \"lowest-numbered centre wins\", (2,2) moves, the centres become (1.5, 1.5) and (3.5, 3.5), and the answer is \\(\\{(1,1),(2,2)\\}\\) and \\(\\{(3,3),(4,4)\\}\\). Even scikit-learn's two k-means implementations disagree here, so the course marks this item as <strong>disputed</strong> and does not score it. Learn the method, and always check for ties.</p>\n</div>\n\n<h2>Properties the exam tests</h2>\n<table class=\"data\">\n<thead><tr><th>Statement</th><th>True or false</th><th>Why</th></tr></thead>\n<tbody>\n<tr><td>k-means always converges</td><td>True</td><td>The cost is non-increasing and there are finitely many partitions; but to a local optimum</td></tr>\n<tr><td>The final answer does not depend on the initial centres</td><td>False</td><td>Different starts can give different local minima; run it several times and keep the lowest cost, or use k-means++</td></tr>\n<tr><td>The cost can increase during the iterations</td><td>False</td><td>Both steps can only lower or keep the cost</td></tr>\n<tr><td>The best k is the one that minimises the cost</td><td>False</td><td>The cost keeps falling as k grows and is 0 when k = n (every point its own centre); use the elbow, silhouette or similar</td></tr>\n<tr><td>k-means is a partitioning method</td><td>True</td><td>Every point goes to exactly one of k flat clusters (hard assignment), unlike hierarchical methods</td></tr>\n<tr><td>k-means works well for compact, roughly spherical clusters of similar size and density</td><td>True</td><td>It implicitly assumes this; it fails on elongated, nested, non-convex or very unequal clusters</td></tr>\n<tr><td>The boundary between two k-means clusters is a straight line (hyperplane)</td><td>True</td><td>Points go to the nearer centre, so the boundary is the perpendicular bisector of the two centres (a Voronoi partition); a circular boundary, such as one ring around another, cannot be produced</td></tr>\n<tr><td>A nonlinear version exists using the kernel trick</td><td>True</td><td>Kernel k-means computes distances in a feature space through a kernel; it is closely related to spectral clustering</td></tr>\n</tbody>\n</table>\n\n<h2>Initialisation and k-means++</h2>\n<p><span class=\"term\" data-term=\"k-means++\">k-means++</span> (Arthur and Vassilvitskii, 2007) chooses the first centre at random from the data, then each next centre at random with probability proportional to \\(D(x)^2\\), the squared distance from \\(x\\) to the nearest centre already chosen. Spreading the starting centres out gives faster convergence and better solutions on average (an expected cost within a factor of order \\(\\log k\\) of the optimum). It is the default in scikit-learn. Forgy initialisation (choose k data points at random as centres) and random partition (assign every point to a random cluster, then compute means) are the classic alternatives.</p>\n\n<h2>Choosing k</h2>\n<ul>\n<li><strong>Elbow method:</strong> plot the cost \\(J\\) against k and look for the bend where adding clusters stops paying off.</li>\n<li><strong><span class=\"term\" data-term=\"Silhouette coefficient\">Silhouette</span>:</strong> for each point, \\(a\\) is the mean distance to the other points in its own cluster and \\(b\\) the mean distance to the points of the nearest other cluster; \\(s = \\dfrac{b - a}{\\max(a, b)}\\), between −1 and 1. Choose the k with the highest average silhouette.</li>\n<li><strong>Others:</strong> the gap statistic; BIC or AIC for Gaussian mixtures; cutting a dendrogram at a large jump (next lesson); and above all clinical interpretability and stability.</li>\n</ul>\n<div class=\"callout example\">\n<p>A patient's mean distance to the others in its own cluster is \\(a = 2\\); its mean distance to the nearest other cluster is \\(b = 5\\). Silhouette \\(s = (5 - 2)/5 = 0.6\\): well placed. If instead \\(a = 5\\) and \\(b = 2\\), \\(s = (2 - 5)/5 = -0.6\\): probably in the wrong cluster.</p>\n</div>\n\n<h2>Where k-means fails</h2>\n<p>Because every point goes to the nearest mean, k-means prefers clusters that are round, of similar spread and of similar size. It struggles with:</p>\n<ul>\n<li>elongated or correlated clusters (a Gaussian mixture with full covariance does better),</li>\n<li>nested or curved shapes such as rings and half-moons (DBSCAN, single linkage or spectral clustering),</li>\n<li>clusters of very different density or size: a large, spread-out cluster gets cut up while small dense ones are merged,</li>\n<li>outliers, which drag the mean (k-medoids, which uses an actual data point as the centre, is more robust),</li>\n<li>unscaled features: a variable measured in large units (platelets per microlitre) dominates one measured in small units (creatinine in mg/dL). Standardise first.</li>\n</ul>\n<div class=\"callout clinical\">\n<p>Picture cartoon faces drawn on paper: two small round eyes, a small nose and a long, thin, curved mouth, on backgrounds shaded with stripes or dots. Even told that there are four parts, k-means groups pixels by distance to a mean, so the textured background, the different sizes and densities of the parts, and the curved shape of the mouth all pull centroids to the wrong places. Knowing the number of clusters is not enough.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Do not confuse <strong>k-means</strong> (unsupervised clustering, k = number of clusters) with <strong>k-nearest neighbours</strong> (a supervised classifier, k = number of neighbours that vote). And remember that \"always converges\" is true while \"finds the best clustering\" is not.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>k-means appears every year. The 1400 and 1402 papers asked which property statement is right or wrong (convergence, initialisation, cost, partitioning, shape, kernel version). 1403 gave a four-point hand calculation and a figure of faces asking whether k-means can find eyes, nose and mouth. For a hand calculation, write a small table of squared distances for each iteration and stop when no point moves.</p>\n</div>\n\n<pre class=\"code\"><code class=\"lang-python\">from sklearn.cluster import KMeans\nkm = KMeans(n_clusters=2, init=\"k-means++\", n_init=10, random_state=0)\nlabels = km.fit_predict(X_scaled)          # X_scaled: standardised features\nprint(km.cluster_centers_, km.inertia_)    # centroids and the cost J\n</code></pre>\n\n<details class=\"deep\"><summary>Go deeper: fuzzy c-means and k-medoids</summary>\n<p>Fuzzy c-means gives each point a degree of membership in every cluster (memberships sum to 1) instead of a hard assignment; the centres are membership-weighted means. k-medoids (PAM) restricts each centre to be one of the data points and can use any distance, which makes it more robust to outliers and usable with, for example, Gower distance on mixed clinical data. Like k-means, both need the number of clusters as an input.</p>\n</details>\n",
      "keyPoints": [
        "k-means: choose k centres, assign each point to the nearest, move each centre to its cluster mean, repeat until nothing changes",
        "It minimises the within-cluster sum of squares; the cost never increases, so it always converges, but only to a local minimum",
        "The result depends on initialisation: use several runs or k-means++ (next centre chosen with probability ∝ D(x)²)",
        "Minimising the cost cannot choose k (cost is 0 at k = n): use the elbow, silhouette s = (b − a)/max(a, b), gap statistic or BIC",
        "k-means is a partitioning (flat, hard) method; boundaries between clusters are straight (Voronoi), so it suits compact, round clusters of similar size",
        "It fails on elongated, nested or non-convex clusters, unequal densities and outliers; kernel k-means gives a nonlinear version",
        "Standardise features first; distance is dominated by large-unit variables"
      ],
      "videos": [
        {
          "id": "4b5d3muPQmA",
          "note": "Core: the assign and update steps and the elbow plot, drawn step by step."
        },
        {
          "id": "QXOkPvFM6NU",
          "note": "Optional second explanation if the steps are still hazy."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which statement about k-means is correct?",
          "options": [
            "The final clusters do not depend on the initial centres",
            "The cost can rise between iterations",
            "It always converges, possibly to a local minimum",
            "The right k is the one with the lowest cost"
          ],
          "answer": 2,
          "explain": "The cost never increases and there are finitely many partitions, so it converges, but to a local minimum that depends on the start. The cost falls to 0 when k equals the number of points, so it cannot choose k."
        },
        {
          "type": "numeric",
          "q": "1D data: 1, 2, 6, 7, 8. k = 2, initial centres 1 and 2. After the first assign and update steps, what is the second centre?",
          "answer": 5.75,
          "tolerance": 0.01,
          "explain": "Assign: 1 goes to centre 1; 2, 6, 7 and 8 are all closer to 2, so they go to centre 2. Update: \\((2 + 6 + 7 + 8)/4 = 23/4 = 5.75\\). (On the next pass 2 moves to the first cluster, giving centres 1.5 and 7.)"
        },
        {
          "type": "numeric",
          "q": "A point's mean distance to its own cluster is 3 and to the nearest other cluster is 4. What is its silhouette value?",
          "answer": 0.25,
          "tolerance": 0.01,
          "explain": "\\(s = (b - a)/\\max(a, b) = (4 - 3)/4 = 0.25\\)."
        },
        {
          "type": "tf",
          "q": "The boundary between two k-means clusters in 2D is the perpendicular bisector of the segment joining their centroids.",
          "answer": true,
          "explain": "Each point goes to the nearer centroid, and the set of points equidistant from two points is their perpendicular bisector. That is why k-means boundaries are straight and its cells form a Voronoi diagram."
        },
        {
          "type": "multi",
          "q": "For which data sets is plain k-means a poor choice? (choose all that apply)",
          "options": [
            "Two concentric rings",
            "Three compact round blobs of similar size",
            "Two long, thin, parallel clusters",
            "One huge sparse cluster beside a small dense one"
          ],
          "answer": [
            0,
            2,
            3
          ],
          "explain": "k-means suits compact, round clusters of similar size and spread. Rings are non-convex, thin parallel clusters are elongated, and unequal densities make it cut the big cluster."
        }
      ],
      "examQuestions": [
        "1400-062",
        "1402-084",
        "1403-083",
        "1403-077"
      ]
    },
    {
      "id": "m05-l03",
      "title": "Hierarchical clustering: dendrograms and linkage",
      "minutes": 35,
      "topics": [
        "UNS-02"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Exam focus</strong> (past-question practice)</p>\n<ul>\n<li><strong>What you must be able to do:</strong> compare agglomerative and divisive clustering, name the linkage most sensitive to noise, and say which method finds the number of clusters.</li>\n<li><strong>Essential rule:</strong> single link (MIN) = closest pair, complete link (MAX) = farthest pair, average = mean of all pairs, Ward = smallest increase in squared error; cut the dendrogram at its largest gap to choose k.</li>\n<li><strong>Tiny example:</strong> points 0, 2, 5: after 0 and 2 merge, single link joins 5 at height 3 (closest pair), complete link at height 5 (farthest pair).</li>\n<li><strong>Common trap:</strong> MIN is single link, not complete link. Divisive is more complex AND (as usually taught) more accurate.</li>\n<li><strong>Past questions:</strong> 1402-083 (divisive: more accurate, more complex), 1403-087 (single link is most sensitive to noise), 1404-081 (hierarchical clustering finds the number of classes).</li>\n</ul>\n</div>\n\n<p>k-means gives one flat split into exactly k groups. <span class=\"term\" data-term=\"Hierarchical clustering\">Hierarchical clustering</span> instead builds a whole family of nested clusterings, from \"every patient alone\" to \"everyone together\", and draws it as a tree, the <span class=\"term\" data-term=\"Dendrogram\">dendrogram</span>. You choose the number of clusters afterwards, by deciding where to cut the tree.</p>\n<div class=\"callout clinical\">\n<p>You have seen dendrograms on the edge of gene-expression heat maps in oncology papers: patients (or genes) reordered so that similar ones sit together, with the tree showing at what level of dissimilarity they join.</p>\n</div>\n\n<h2>Two directions</h2>\n<table class=\"data\">\n<thead><tr><th></th><th>Agglomerative (bottom-up)</th><th>Divisive (top-down)</th></tr></thead>\n<tbody>\n<tr><td>Start</td><td>n singleton clusters</td><td>One cluster holding everything</td></tr>\n<tr><td>Step</td><td>Merge the two closest clusters</td><td>Split a cluster into two</td></tr>\n<tr><td>Decisions based on</td><td>Local information: the nearest pair right now</td><td>Global information: the whole data set is seen when making the first, most important splits</td></tr>\n<tr><td>Cost</td><td>About \\(O(n^2)\\) memory for the distance matrix; \\(O(n^3)\\) time naively, \\(O(n^2 \\log n)\\) with a priority queue</td><td>An exhaustive best split of a cluster of n points examines \\(2^{n-1} - 1\\) bipartitions, so practical methods (DIANA, bisecting k-means) use heuristics; conceptually more complex</td></tr>\n<tr><td>Accuracy</td><td>Early merges can never be undone, so local mistakes propagate upwards</td><td>Often reported to give more accurate top-level structure</td></tr>\n</tbody>\n</table>\n<div class=\"callout key\">\n<p>The textbook comparison (as in Manning, Raghavan and Schütze's <em>Introduction to Information Retrieval</em>): divisive clustering is <strong>more complex</strong> but can be <strong>more accurate</strong>, because its first splits take the global distribution into account, whereas agglomerative clustering commits early to local merges. Neither direction can undo a step.</p>\n</div>\n\n<h2>Agglomerative clustering, step by step</h2>\n<ol>\n<li>Compute the distance between every pair of points.</li>\n<li>Merge the closest two clusters; record the merge height (their distance).</li>\n<li>Update the distances from the new cluster to every other cluster using a <span class=\"term\" data-term=\"Linkage\">linkage</span> rule.</li>\n<li>Repeat until one cluster remains (n − 1 merges in total).</li>\n</ol>\n\n<h2>Linkage: what \"distance between two clusters\" means</h2>\n<table class=\"data\">\n<thead><tr><th>Linkage</th><th>Distance between clusters A and B</th><th>Behaviour</th></tr></thead>\n<tbody>\n<tr><td><strong>Single</strong> (MIN)</td><td>Closest pair, \\(\\min_{a \\in A, b \\in B} d(a,b)\\)</td><td>Follows long, curved, non-elliptical shapes, but <strong>chains</strong>: one noise point lying between two groups can bridge them. Most sensitive to noise and outliers.</td></tr>\n<tr><td><strong>Complete</strong> (MAX)</td><td>Farthest pair, \\(\\max d(a,b)\\)</td><td>Compact clusters of similar diameter; less susceptible to noise; tends to break large clusters</td></tr>\n<tr><td><strong>Average</strong> (group average, UPGMA)</td><td>Mean of all pairwise distances</td><td>A compromise between single and complete; less susceptible to noise</td></tr>\n<tr><td><strong>Centroid</strong></td><td>Distance between cluster means</td><td>Simple, but merge heights can decrease (inversions), which makes the dendrogram hard to read</td></tr>\n<tr><td><strong>Ward</strong></td><td>Increase in total within-cluster sum of squares caused by the merge</td><td>The hierarchical analogue of k-means; round, similar-sized clusters; less susceptible to noise</td></tr>\n</tbody>\n</table>\n\n<h2>Worked example: same data, two linkages</h2>\n<div class=\"callout example\">\n<p>Five patients on one standardised score: A = 0, B = 1, C = 3, D = 7, E = 12.</p>\n<p><strong>Single linkage.</strong> Closest pair A–B (1): merge at height 1. Now d(AB, C) = min(3, 2) = 2, d(C, D) = 4, d(D, E) = 5: merge ABC at 2. Then d(ABC, D) = min(7, 6, 4) = 4 versus d(D, E) = 5: merge ABCD at 4. Finally E joins at d = min(12, 11, 9, 5) = 5. Heights 1, 2, 4, 5: each point is added one at a time to a growing chain.</p>\n<p><strong>Complete linkage.</strong> A–B at 1. Then d(AB, C) = max(3, 2) = 3, d(C, D) = 4, d(D, E) = 5: merge ABC at 3. Now d(ABC, D) = max(7, 6, 4) = 7 but d(D, E) = 5: merge DE at 5. Finally d(ABC, DE) = max of all pairs = 12. Heights 1, 3, 5, 12.</p>\n<p><strong>Average linkage</strong> gives AB at 1, ABC at (3 + 2)/2 = 2.5, DE at 5, and the final merge at the mean of the six cross distances, (7 + 12 + 6 + 11 + 4 + 9)/6 ≈ 8.17.</p>\n<p>Cutting the complete-linkage tree in its largest gap (between 5 and 12) gives two clusters, {A, B, C} and {D, E}. The single-linkage tree has no clear gap.</p>\n</div>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 250\" role=\"img\" aria-label=\"Two dendrograms of the same five points, single linkage on the left forming a chain and complete linkage on the right forming two groups\">\n  <text x=\"140\" y=\"18\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">Single linkage</text>\n  <text x=\"460\" y=\"18\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">Complete linkage</text>\n  <g stroke=\"var(--accent)\" stroke-width=\"2\" fill=\"none\">\n    <path d=\"M40 200 V186 H90 V200\"/>\n    <path d=\"M65 186 V172 H140 V200\"/>\n    <path d=\"M102.5 172 V144 H190 V200\"/>\n    <path d=\"M146.25 144 V130 H240 V200\"/>\n  </g>\n  <g stroke=\"var(--clinical)\" stroke-width=\"2\" fill=\"none\">\n    <path d=\"M360 200 V186 H410 V200\"/>\n    <path d=\"M385 186 V158 H460 V200\"/>\n    <path d=\"M510 200 V130 H560 V200\"/>\n    <path d=\"M422.5 158 V32 H535 V130\"/>\n  </g>\n  <line x1=\"340\" y1=\"80\" x2=\"590\" y2=\"80\" stroke=\"var(--bad)\" stroke-dasharray=\"6 4\"/>\n  <text x=\"592\" y=\"76\" font-size=\"12\" fill=\"var(--bad)\">cut</text>\n  <g font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">\n    <text x=\"40\" y=\"218\">A</text><text x=\"90\" y=\"218\">B</text><text x=\"140\" y=\"218\">C</text><text x=\"190\" y=\"218\">D</text><text x=\"240\" y=\"218\">E</text>\n    <text x=\"360\" y=\"218\">A</text><text x=\"410\" y=\"218\">B</text><text x=\"460\" y=\"218\">C</text><text x=\"510\" y=\"218\">D</text><text x=\"560\" y=\"218\">E</text>\n  </g>\n  <g font-size=\"12\" fill=\"var(--muted)\">\n    <text x=\"252\" y=\"134\">h = 5</text>\n    <text x=\"196\" y=\"148\">h = 4</text>\n    <text x=\"545\" y=\"36\">h = 12</text>\n    <text x=\"566\" y=\"134\">h = 5</text>\n  </g>\n  <text x=\"320\" y=\"242\" text-anchor=\"middle\" font-size=\"12\" fill=\"var(--muted)\">Height of each horizontal bar = distance at which the clusters merged (same scale in both panels)</text>\n</svg>\n<figcaption>Single linkage adds one point at a time (chaining). Complete linkage produces two well separated groups; a cut in the big gap gives k = 2.</figcaption>\n</figure>\n\n<h2>Choosing the number of clusters from a dendrogram</h2>\n<p>This is the main practical advantage of hierarchical clustering: you do <em>not</em> fix k in advance. Draw a horizontal line across the dendrogram where the vertical gap between successive merges is largest; the number of vertical lines it crosses is a natural number of clusters. k-means, fuzzy c-means and Forgy's method (a k-means variant named after its initialisation) all need k as an input, so among those the hierarchical method is the one used to <strong>determine</strong> the number of groups.</p>\n\n<div class=\"callout pitfall\">\n<p>The heights mean something only on the scale of the chosen distance and linkage, and the left-to-right order of the leaves is arbitrary (any branch can be flipped). Two leaves that sit next to each other at the bottom are not necessarily similar: read how high up they join.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Three angles have been asked: divisive versus agglomerative (divisive = more accurate and more complex, 1402); which linkage is most sensitive to noise and outliers (single link, MIN, 1403); and which unsupervised method can be used to find the number of classes (hierarchical clustering, 1404). The MIN/MAX wording comes straight from the Tan, Steinbach and Kumar textbook, where single link is listed as \"sensitive to noise and outliers\" and complete link, group average and Ward as \"less susceptible\".</p>\n</div>\n\n<pre class=\"code\"><code class=\"lang-python\">from scipy.cluster.hierarchy import linkage, dendrogram, fcluster\nZ = linkage(X_scaled, method=\"ward\")      # or \"single\", \"complete\", \"average\"\ndendrogram(Z)                             # draw the tree\nlabels = fcluster(Z, t=2, criterion=\"maxclust\")   # cut into 2 clusters\n</code></pre>\n",
      "keyPoints": [
        "Agglomerative = bottom-up merging from n singletons; divisive = top-down splitting from one cluster",
        "Divisive uses global information for its first splits: usually more accurate, but more complex (2^(n−1) − 1 possible bipartitions)",
        "Single link (MIN) = closest pair: follows curved shapes but chains, and is the most sensitive to noise and outliers",
        "Complete link (MAX) = farthest pair: compact clusters, less sensitive to noise, breaks large clusters; Ward = minimal SSE increase, k-means-like",
        "The dendrogram's merge heights are distances; cut at the largest gap to choose k",
        "Hierarchical clustering does not need k in advance, so it is the method used to determine the number of clusters",
        "Merges can never be undone; storing the distance matrix costs O(n²) memory"
      ],
      "videos": [
        {
          "id": "7xHsRkOdVwo",
          "note": "Core: agglomerative clustering, linkage choices and dendrograms beside heat maps."
        },
        {
          "id": "QXOkPvFM6NU",
          "note": "Optional: hierarchical clustering compared with k-means."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which linkage is most likely to merge two well separated groups because of a single noise point lying between them?",
          "options": [
            "Single linkage",
            "Complete linkage",
            "Ward's method",
            "Average linkage"
          ],
          "answer": 0,
          "explain": "Single linkage uses the closest pair, so one point bridging the gap makes the two groups look close. This chaining is why single link is the most sensitive to noise and outliers."
        },
        {
          "type": "numeric",
          "q": "Points on a line: 0, 2, 5. With complete linkage, after 0 and 2 merge, at what height do they join 5?",
          "answer": 5,
          "tolerance": 0,
          "explain": "Complete linkage uses the farthest pair: \\(\\max(|0-5|, |2-5|) = \\max(5, 3) = 5\\). (Single linkage would give 3.)"
        },
        {
          "type": "tf",
          "q": "Agglomerative hierarchical clustering requires the number of clusters to be fixed before it runs.",
          "answer": false,
          "explain": "It builds the full tree; the number of clusters is chosen afterwards by cutting the dendrogram."
        },
        {
          "type": "mcq",
          "q": "Compared with agglomerative clustering, divisive clustering is usually described as:",
          "options": [
            "Less accurate and less complex",
            "More accurate and less complex",
            "More accurate and more complex",
            "Less accurate and more complex"
          ],
          "answer": 2,
          "explain": "Its top-level splits see the whole data set (global information), which can make them more accurate, but searching for good splits is far costlier than merging the nearest pair."
        },
        {
          "type": "multi",
          "q": "Which statements about dendrograms are correct? (choose all that apply)",
          "options": [
            "The height of a merge is the linkage distance between the two clusters",
            "Leaves drawn next to each other are always the most similar pair",
            "A horizontal cut gives a flat clustering",
            "A large vertical gap suggests a natural number of clusters"
          ],
          "answer": [
            0,
            2,
            3
          ],
          "explain": "Leaf order is arbitrary up to flipping branches; similarity is read from the height at which leaves join."
        }
      ],
      "examQuestions": [
        "1402-083",
        "1403-087",
        "1404-081"
      ]
    },
    {
      "id": "m05-l04",
      "title": "Shape-aware clustering: DBSCAN and Gaussian mixtures",
      "minutes": 40,
      "topics": [
        "UNS-02",
        "UNS-01"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Exam focus</strong> (past-question practice)</p>\n<ul>\n<li><strong>What you must be able to do:</strong> pick k-means, a Gaussian mixture, DBSCAN or hierarchical clustering from a scatter plot, and choose the number of GMM components and the covariance type.</li>\n<li><strong>Essential rule:</strong> rings or curved bands separated by gaps: DBSCAN. Overlapping or crossing tilted ellipses: GMM with full covariance. Round, similar blobs: k-means. A tilted streak needs a full covariance; a bent class needs more than one component.</li>\n<li><strong>Tiny example:</strong> DBSCAN on 1, 2, 3, 4, 8, 15, 16, 17 with \\(\\varepsilon = 1.5\\), minPts = 3 finds two clusters, {1, 2, 3, 4} and {15, 16, 17}, and marks 8 as noise.</li>\n<li><strong>Common trap:</strong> DBSCAN does not separate clusters that cross through a dense region; k-means++ changes only the start, not the shape assumption.</li>\n<li><strong>Past questions:</strong> 1402-071 (crossing streaks: GMM), 1402-075 (concentric rings: DBSCAN), 1401-057 (L-shaped classes: two full-covariance components).</li>\n<li><strong>2-minute lab:</strong> With the k-means demo at the end of this lesson, notice that every border between clusters is a straight line.</li>\n</ul>\n</div>\n\n<p>k-means and Ward's method look for round blobs. Real data often has other shapes: rings, curved bands, crossing elongated streaks, or groups of different density with noise scattered around. Two families handle these: <strong>density-based</strong> clustering (DBSCAN) and <strong>model-based</strong> clustering (Gaussian mixture models).</p>\n\n<h2>DBSCAN: clusters are dense regions</h2>\n<p><span class=\"term\" data-term=\"DBSCAN\">DBSCAN</span> (density-based spatial clustering of applications with noise) has two parameters: a radius \\(\\varepsilon\\) and a minimum count <em>minPts</em>. Every point is one of three types:</p>\n<ul>\n<li><strong>Core point:</strong> at least minPts points (counting itself) within distance \\(\\varepsilon\\).</li>\n<li><strong>Border point:</strong> not core, but within \\(\\varepsilon\\) of a core point.</li>\n<li><strong>Noise point:</strong> neither. Noise is left unclustered and flagged as an outlier.</li>\n</ul>\n<p>A cluster is a set of core points that can reach each other through chains of \\(\\varepsilon\\)-neighbours, plus their border points. So clusters can have <strong>any shape</strong>, the <strong>number of clusters is found automatically</strong>, and outliers are labelled rather than forced into a cluster.</p>\n<div class=\"callout example\">\n<p>One-dimensional values: 1, 2, 3, 4, 8, 15, 16, 17, with \\(\\varepsilon = 1.5\\) and minPts = 3.</p>\n<ul>\n<li>Neighbourhoods within 1.5: of 1 → {1, 2} (2 points); of 2 → {1, 2, 3} (3); of 3 → {2, 3, 4} (3); of 4 → {3, 4} (2); of 8 → {8} (1); of 15 → {15, 16} (2); of 16 → {15, 16, 17} (3); of 17 → {16, 17} (2).</li>\n<li>Core points (at least 3): 2, 3 and 16.</li>\n<li>Border points: 1 and 4 (next to core points 2 and 3), 15 and 17 (next to 16).</li>\n<li>Noise: 8.</li>\n</ul>\n<p>Result: two clusters, {1, 2, 3, 4} and {15, 16, 17}, and one outlier, 8. Nobody told the algorithm there were two clusters.</p>\n</div>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 120\" role=\"img\" aria-label=\"Number line with points 1 to 4 and 15 to 17 forming two clusters, and 8 marked as noise\">\n  <line x1=\"20\" y1=\"60\" x2=\"620\" y2=\"60\" stroke=\"currentColor\"/>\n  <g fill=\"var(--accent)\">\n    <circle cx=\"70\" cy=\"60\" r=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n    <circle cx=\"105\" cy=\"60\" r=\"8\"/>\n    <circle cx=\"140\" cy=\"60\" r=\"8\"/>\n    <circle cx=\"175\" cy=\"60\" r=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  </g>\n  <g fill=\"var(--clinical)\">\n    <circle cx=\"525\" cy=\"60\" r=\"8\" fill=\"none\" stroke=\"var(--clinical)\" stroke-width=\"2\"/>\n    <circle cx=\"560\" cy=\"60\" r=\"8\"/>\n    <circle cx=\"595\" cy=\"60\" r=\"8\" fill=\"none\" stroke=\"var(--clinical)\" stroke-width=\"2\"/>\n  </g>\n  <text x=\"315\" y=\"66\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"700\" fill=\"var(--bad)\">×</text>\n  <g font-size=\"12\" text-anchor=\"middle\" fill=\"currentColor\">\n    <text x=\"70\" y=\"90\">1</text><text x=\"105\" y=\"90\">2</text><text x=\"140\" y=\"90\">3</text><text x=\"175\" y=\"90\">4</text>\n    <text x=\"315\" y=\"90\">8</text><text x=\"525\" y=\"90\">15</text><text x=\"560\" y=\"90\">16</text><text x=\"595\" y=\"90\">17</text>\n  </g>\n  <text x=\"20\" y=\"25\" font-size=\"12\" fill=\"currentColor\">filled = core, ring = border, × = noise (ε = 1.5, minPts = 3)</text>\n</svg>\n<figcaption>DBSCAN on the worked example: two clusters found automatically and one point left as noise.</figcaption>\n</figure>\n<p><strong>Weaknesses.</strong> One global \\(\\varepsilon\\) cannot fit clusters of very different density (HDBSCAN and OPTICS relax this); results depend on \\(\\varepsilon\\), which is often chosen from the \"knee\" of a sorted k-distance plot; and distances become less informative in very high dimensions.</p>\n\n<h2>Gaussian mixture models: soft, elliptical clusters</h2>\n<p>A <span class=\"term\" data-term=\"Gaussian mixture model\">Gaussian mixture model (GMM)</span> assumes the data were generated by K Gaussian \"bumps\", each with its own mean \\(\\mu_k\\), covariance matrix \\(\\Sigma_k\\) and weight \\(\\pi_k\\):</p>\n<div class=\"callout math\">\n\\[ p(x) = \\sum_{k=1}^{K} \\pi_k \\, \\mathcal{N}(x \\mid \\mu_k, \\Sigma_k), \\qquad \\sum_k \\pi_k = 1 . \\]\n<p>It is fitted with the <span class=\"term\" data-term=\"EM algorithm\">expectation-maximisation (EM)</span> algorithm:</p>\n<ul>\n<li><strong>E-step:</strong> for each point, the responsibility of each component, \\(r_{ik} = \\dfrac{\\pi_k \\mathcal{N}(x_i \\mid \\mu_k, \\Sigma_k)}{\\sum_j \\pi_j \\mathcal{N}(x_i \\mid \\mu_j, \\Sigma_j)}\\) (a soft assignment).</li>\n<li><strong>M-step:</strong> re-estimate each \\(\\pi_k\\), \\(\\mu_k\\) and \\(\\Sigma_k\\) as responsibility-weighted proportions, means and covariances.</li>\n</ul>\n<p>Like k-means, EM never decreases the likelihood and converges to a local optimum. k-means is the limiting case of a GMM with equal, spherical covariances and hard (0 or 1) responsibilities.</p>\n</div>\n<div class=\"callout example\">\n<p>1D, two components with equal weights, \\(\\mu_1 = 0\\), \\(\\mu_2 = 4\\), both with \\(\\sigma = 1\\). For a point at \\(x = 1\\): \\(\\mathcal{N}\\) is proportional to \\(e^{-(1-0)^2/2} = e^{-0.5} \\approx 0.607\\) for component 1 and \\(e^{-(1-4)^2/2} = e^{-4.5} \\approx 0.011\\) for component 2 (the common factor \\(1/\\sqrt{2\\pi}\\) and the equal weights cancel). Responsibility of component 1: \\(0.607 / (0.607 + 0.011) \\approx 0.98\\). A point at \\(x = 2\\), halfway, gets 0.5 and 0.5. k-means would force each into one cluster.</p>\n</div>\n\n<h3>The covariance type decides the shapes a component can take</h3>\n<table class=\"data\">\n<thead><tr><th>Covariance type</th><th>Shape of each component</th><th>Parameters per component in d dimensions (mean + covariance)</th></tr></thead>\n<tbody>\n<tr><td>Spherical \\(\\sigma^2 I\\)</td><td>Circles</td><td>\\(d + 1\\)</td></tr>\n<tr><td>Diagonal</td><td>Ellipses aligned with the axes (features uncorrelated within the component)</td><td>\\(d + d = 2d\\)</td></tr>\n<tr><td>Full</td><td>Ellipses at any angle (correlated features)</td><td>\\(d + d(d+1)/2\\)</td></tr>\n</tbody>\n</table>\n<p>Plus \\(K - 1\\) free mixing weights. In 2D a full-covariance component has 2 + 3 = 5 parameters and a diagonal one 2 + 2 = 4; two full components therefore have \\(2 \\times 5 + 1 = 11\\) parameters. Choose K and the covariance type with BIC or AIC.</p>\n\n<div class=\"callout key\">\n<p>A diagonal covariance can only describe streaks parallel to an axis. A tilted streak (two variables rising together) needs a <strong>full</strong> covariance. A bent or L-shaped class needs <strong>more than one component</strong>. GMMs are also used as class-conditional densities in a generative classifier: fit one mixture to each class, then classify with Bayes' rule.</p>\n</div>\n\n<h2>Choosing a method from the picture</h2>\n<table class=\"data\">\n<thead><tr><th>What the scatter plot shows</th><th>Good choice</th><th>Why the others struggle</th></tr></thead>\n<tbody>\n<tr><td>Compact, round, similar-sized blobs</td><td>k-means (k-means++ start) or Ward</td><td>Everything works; k-means is simplest</td></tr>\n<tr><td>Elongated, tilted or crossing elliptical clouds that overlap (for example an X shape)</td><td>GMM with full covariance</td><td>k-means cuts across the streaks; DBSCAN and single link merge them where they touch, because the crossing region is dense and connected</td></tr>\n<tr><td>Rings, half-moons, curved bands, noise points</td><td>DBSCAN (or single linkage, spectral clustering)</td><td>k-means and GMM produce convex regions and cannot separate a ring from the disc inside it; average or complete linkage behave similarly</td></tr>\n<tr><td>Unknown k, small n, wish to see nested structure</td><td>Hierarchical clustering</td><td>Shows all levels at once</td></tr>\n<tr><td>Clusters of very different density</td><td>HDBSCAN or OPTICS, or a GMM</td><td>A single DBSCAN radius fits only one density</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout clinical\">\n<p>Think of an echocardiography lab plotting ejection fraction against left-ventricular volume: groups often appear as tilted ellipses (variables correlated within each group), which suits a full-covariance mixture. Spatial data such as cell positions in a histology slide, where nuclei form irregular dense patches with scattered debris, suit DBSCAN.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>\"DBSCAN handles any shape\" does not mean it handles every picture. When two clusters <em>cross or touch</em> through a dense region, density-connectivity joins them into one cluster. Look at whether the groups are separated by low-density gaps (DBSCAN) or overlap with distinct orientations (GMM).</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Figure questions show a scatter plot and ask which method fits. In 1402, two crossing elongated clouds (an X) pointed to GMM, and two concentric rings pointed to DBSCAN. In 1401, a two-class plot where each class is made of a horizontal streak plus a tilted streak asked how many GMM components and which covariance: two components (two streaks) and full covariance (the tilted streak).</p>\n</div>\n\n<div class=\"widget\" data-widget=\"kmeans\" data-opts='{\"k\": 2}'></div>\n<div class=\"callout key\">\n<p><strong>Lab (2 minutes): why k-means cannot follow a ring or a cross.</strong> The demo above clusters synthetic patients that form four groups of unequal size (70, 60, 55 and 25 patients). Keep k = 2 and press <b>Run</b>; then set k = 4 and run again.</p>\n<ul>\n<li>Look at the shaded regions: every border between two clusters is a straight line (the perpendicular bisector of two centroids). A ring around a disc, or two crossing streaks, would need a curved or overlapping border, which k-means can never draw.</li>\n<li>With k = 4, watch the small group of 25 patients: it is easily absorbed into a neighbour or a large group is split instead, because k-means prefers clusters of similar size and spread.</li>\n</ul>\n<p>DBSCAN and Gaussian mixtures have no demo in this course; use the worked examples and the method table above for them.</p>\n</div>\n",
      "keyPoints": [
        "DBSCAN: core point has ≥ minPts within ε; border point is within ε of a core; everything else is noise",
        "DBSCAN finds arbitrary-shaped clusters and the number of clusters automatically, and labels outliers; it struggles with varying density",
        "A GMM is a weighted sum of Gaussians fitted by EM: E-step responsibilities (soft assignments), M-step weighted means, covariances and weights",
        "k-means is a GMM with equal spherical covariances and hard assignments",
        "Diagonal covariance = axis-aligned ellipses; full covariance = ellipses at any angle; parameters per full component = d + d(d+1)/2",
        "Concentric rings → DBSCAN; overlapping tilted or crossing ellipses → GMM with full covariance; round blobs → k-means",
        "Choose K and covariance type for a GMM with BIC or AIC"
      ],
      "videos": [
        {
          "id": "RDZUdRSDOok",
          "note": "Core: core points, the radius and how DBSCAN grows clusters of any shape."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "A scatter plot shows a ring of patients surrounding a separate central disc, with a few scattered points. Which method is most suitable?",
          "options": [
            "k-means",
            "GMM",
            "DBSCAN",
            "Complete-linkage hierarchical clustering"
          ],
          "answer": 2,
          "explain": "DBSCAN grows clusters through dense neighbourhoods, so it can follow the ring and the disc separately and label the scattered points as noise. k-means, GMM and complete linkage favour convex groups."
        },
        {
          "type": "numeric",
          "q": "Values 1, 2, 3, 10, 11 with ε = 1.5 and minPts = 3 (counting the point itself). How many core points are there?",
          "answer": 1,
          "tolerance": 0,
          "explain": "Neighbourhoods: 1 → {1, 2}; 2 → {1, 2, 3}; 3 → {2, 3}; 10 → {10, 11}; 11 → {10, 11}. Only 2 has three points. So one cluster {1, 2, 3} (1 and 3 are border points), and 10 and 11 are noise."
        },
        {
          "type": "numeric",
          "q": "How many free parameters does one full-covariance Gaussian component have in 3 dimensions (mean plus covariance, ignoring the weight)?",
          "answer": 9,
          "tolerance": 0,
          "explain": "Mean: 3. Symmetric 3×3 covariance: \\(3 \\times 4 / 2 = 6\\). Total 9."
        },
        {
          "type": "tf",
          "q": "A diagonal-covariance Gaussian component can model a cluster stretched along the 45° line.",
          "answer": false,
          "explain": "A 45° streak means the two features are correlated, which needs a non-zero off-diagonal covariance (a full covariance matrix). A diagonal covariance only gives axis-aligned ellipses."
        },
        {
          "type": "mcq",
          "q": "Two components with equal weights and variance 1 have means 0 and 4. What is the responsibility of the first component for a point at x = 2?",
          "options": [
            "0",
            "0.25",
            "0.5",
            "0.98"
          ],
          "answer": 2,
          "explain": "x = 2 is equidistant from both means, so both densities are equal and each component gets 0.5."
        }
      ],
      "examQuestions": [
        "1402-071",
        "1402-075",
        "1401-057"
      ]
    },
    {
      "id": "m05-l05",
      "title": "PCA, and how it differs from LDA",
      "minutes": 40,
      "topics": [
        "UNS-03"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Exam focus</strong> (past-question practice)</p>\n<ul>\n<li><strong>What you must be able to do:</strong> find PCA's first direction and LDA's direction on a picture of two classes, and state how many dimensions LDA can give.</li>\n<li><strong>Essential rule:</strong> PCA (no labels) = direction of largest total variance. LDA (labels) = direction that best separates the class means relative to the spread inside each class, \\[w \\propto S_W^{-1}(\\mu_1 - \\mu_2).\\] LDA gives at most \\(c - 1\\) dimensions.</li>\n<li><strong>Tiny example:</strong> class A on the line y = 3 and class B on y = 0, both spread along x: PCA is horizontal, LDA is vertical.</li>\n<li><strong>Common trap:</strong> the LDA projection direction is perpendicular to the decision boundary; do not answer with the boundary's direction.</li>\n<li><strong>Past questions:</strong> 1401-058 (PCA along the band, LDA across it), 1402-073 (classes on y = 2 and y = 1: vertical), 1401-061 (min 1, max c - 1).</li>\n<li><strong>2-minute lab:</strong> In the PCA demo, compare the variance kept by PC1 at correlations 0, 0.8 and 0.95.</li>\n</ul>\n</div>\n\n<p>A typical clinical data set has many correlated variables: haemoglobin, haematocrit and red-cell count move together; so do several inflammatory markers. <span class=\"term\" data-term=\"PCA\">Principal component analysis (PCA)</span> replaces them with a few new, uncorrelated axes, the principal components, ordered by how much of the variation in the data they capture. It uses no labels.</p>\n\n<h2>The idea in one picture</h2>\n<p>Imagine a cloud of patients plotted by two correlated lab values. The cloud is a tilted ellipse. PC1 is the direction along which the cloud is longest (largest variance); PC2 is perpendicular to it. Projecting every patient onto PC1 keeps most of the information in one number instead of two.</p>\n<div class=\"widget\" data-widget=\"pca\" data-opts='{\"correlation\": 0.8}'></div>\n<div class=\"callout key\">\n<p><strong>Lab (3 minutes).</strong> The demo shows 150 synthetic patients' systolic and diastolic blood pressure. It runs PCA on the covariance matrix in mmHg, without standardising, so the systolic value (SD 16) counts more than the diastolic (SD 10).</p>\n<ol>\n<li>At correlation 0.80, read <b>Explained by PC1</b>: 93.4% on the default data. (Standardised variables with correlation 0.8 would give 90%, as in the worked example below. The unequal SDs push the share up.)</li>\n<li>Move the correlation to 0.95: PC1 keeps 98.3%. Move it to 0: PC1 still keeps 75.6%, only because systolic pressure varies more. PC1 then lies along the systolic axis.</li>\n<li>Tick <b>Try your own direction</b> and rotate it. The share of variance it keeps peaks, and the reconstruction error bottoms out, exactly at PC1.</li>\n</ol>\n<p>PCA never looks at a diagnosis. If you coloured these patients by \"hypertensive\" or \"not\", the direction that separates them best (LDA's direction) need not be PC1.</p>\n</div>\n\n<h2>The recipe</h2>\n<ol>\n<li><strong>Centre</strong> each variable (subtract its mean) and usually <strong>standardise</strong> it (divide by its standard deviation), otherwise variables with large units dominate.</li>\n<li>Compute the <strong>covariance matrix</strong> \\(\\Sigma\\) (the correlation matrix, if standardised).</li>\n<li>Find its <strong>eigenvectors</strong> (the directions, called loadings) and <strong>eigenvalues</strong> (the variance along each direction). Equivalently, take the singular value decomposition of the centred data matrix.</li>\n<li>Sort by eigenvalue. Keep the first m components; project: score \\(= w^\\top (x - \\bar{x})\\).</li>\n</ol>\n<div class=\"callout math\">\n<p>PC1 solves \\(\\max_{\\lVert w \\rVert = 1} \\operatorname{Var}(w^\\top x) = w^\\top \\Sigma w\\), whose answer is the top eigenvector of \\(\\Sigma\\), \\(\\Sigma w = \\lambda w\\), with variance \\(\\lambda_1\\). Each later component maximises variance subject to being orthogonal to the earlier ones.</p>\n\\[ \\text{proportion of variance explained by PC}_j = \\frac{\\lambda_j}{\\sum_i \\lambda_i}, \\qquad \\sum_i \\lambda_i = \\operatorname{trace}(\\Sigma). \\]\n<p>For a 2×2 matrix \\(\\begin{pmatrix} a & b \\\\ b & c \\end{pmatrix}\\): \\(\\lambda = \\dfrac{(a + c) \\pm \\sqrt{(a - c)^2 + 4b^2}}{2}\\).</p>\n<p>With \\(d\\) features there are at most \\(\\min(d, n - 1)\\) components with non-zero variance.</p>\n</div>\n\n<div class=\"callout example\">\n<p>Two standardised lab values with correlation \\(\\rho = 0.8\\): \\(\\Sigma = \\begin{pmatrix} 1 & 0.8 \\\\ 0.8 & 1 \\end{pmatrix}\\).</p>\n<p>Eigenvalues: \\(\\lambda = \\dfrac{2 \\pm \\sqrt{0 + 4(0.64)}}{2} = \\dfrac{2 \\pm 1.6}{2}\\), so \\(\\lambda_1 = 1.8\\), \\(\\lambda_2 = 0.2\\). (For any 2×2 correlation matrix they are \\(1 + \\rho\\) and \\(1 - \\rho\\).)</p>\n<p>Eigenvectors: \\(w_1 = (1, 1)/\\sqrt{2}\\), the 45° line, and \\(w_2 = (1, -1)/\\sqrt{2}\\). Check: \\(\\Sigma w_1 = (1.8, 1.8)/\\sqrt{2} = 1.8\\, w_1\\).</p>\n<p>Variance explained by PC1: \\(1.8 / (1.8 + 0.2) = 0.90\\), i.e. 90%. A patient at \\((2, 1)\\) has PC1 score \\((2 + 1)/\\sqrt{2} \\approx 2.12\\) and PC2 score \\((2 - 1)/\\sqrt{2} \\approx 0.71\\).</p>\n</div>\n\n<h3>How many components?</h3>\n<p>Keep enough to explain a chosen share of variance (for example 80 to 95%), look for the elbow in a <span class=\"term\" data-term=\"Scree plot\">scree plot</span> of eigenvalues, or (for standardised data) keep components with eigenvalue above 1 (Kaiser's rule, a rough heuristic).</p>\n\n<h2>PCA versus LDA</h2>\n<p><span class=\"term\" data-term=\"LDA\">Linear discriminant analysis (LDA)</span>, in its Fisher form, is also a linear projection, but it is <strong>supervised</strong>: it uses the class labels and looks for the direction that best <em>separates the classes</em>, not the one with the most spread.</p>\n<div class=\"callout math\">\n<p>Fisher's criterion for a direction \\(w\\):</p>\n\\[ J(w) = \\frac{w^\\top S_B\\, w}{w^\\top S_W\\, w}, \\]\n<p>where \\(S_B\\) is the between-class scatter (spread of the class means) and \\(S_W\\) the within-class scatter (spread inside each class). For two classes the best direction is \\(w \\propto S_W^{-1} (\\mu_1 - \\mu_2)\\). In general the directions are the top eigenvectors of \\(S_W^{-1} S_B\\).</p>\n<p>\\(S_B\\) is built from c class means around the overall mean, so its rank is at most \\(c - 1\\). Therefore LDA yields <strong>at most \\(c - 1\\) discriminant directions</strong> (and never more than \\(d\\)): \\(\\min(c - 1, d)\\). Two classes give a single line; three classes at most a plane.</p>\n</div>\n<div class=\"callout example\">\n<p>Two classes with means \\(\\mu_1 = (2, 4)\\) and \\(\\mu_2 = (4, 2)\\) and the same within-class covariance \\(S_W = \\begin{pmatrix} 5 & 4 \\\\ 4 & 5 \\end{pmatrix}\\) (each class is a cigar along the 45° line, variance 9 along it and 1 across it).</p>\n<p><strong>LDA:</strong> \\(\\mu_1 - \\mu_2 = (-2, 2)\\), which is an eigenvector of \\(S_W\\) with eigenvalue 1, so \\(S_W^{-1}(-2, 2) = (-2, 2)\\): the 135° direction. Projected on \\((-1, 1)/\\sqrt{2}\\) the class means are \\(+1.41\\) and \\(-1.41\\), a gap of 2.83, while each class has variance only 1 in that direction: Fisher ratio \\(2.83^2 / (1 + 1) = 4\\).</p>\n<p><strong>PCA:</strong> pooling both classes (equal sizes), the total covariance is \\(S_W\\) plus the between-class part \\(\\tfrac14 (\\mu_1 - \\mu_2)(\\mu_1 - \\mu_2)^\\top = \\begin{pmatrix} 1 & -1 \\\\ -1 & 1 \\end{pmatrix}\\), giving \\(\\begin{pmatrix} 6 & 3 \\\\ 3 & 6 \\end{pmatrix}\\) with eigenvalues 9 (45° direction) and 3 (135°). PC1 is the 45° line, along which both class means project to the same value \\(6/\\sqrt{2}\\): PCA's best axis has <strong>no</strong> class separation at all.</p>\n</div>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 260\" role=\"img\" aria-label=\"Two elongated classes side by side along a 45 degree line; PCA arrow along the 45 degree line, LDA arrow perpendicular to it\">\n  <g transform=\"translate(200 130) rotate(-45)\">\n    <ellipse cx=\"0\" cy=\"-28\" rx=\"120\" ry=\"22\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n    <ellipse cx=\"0\" cy=\"28\" rx=\"120\" ry=\"22\" fill=\"none\" stroke=\"var(--clinical)\" stroke-width=\"2\"/>\n  </g>\n  <text x=\"150\" y=\"110\" font-size=\"13\" fill=\"var(--accent)\">class 1 (○)</text>\n  <text x=\"215\" y=\"190\" font-size=\"13\" fill=\"var(--clinical)\">class 2 (◆)</text>\n  <line x1=\"420\" y1=\"200\" x2=\"500\" y2=\"120\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <polygon points=\"500,120 488,124 496,132\" fill=\"currentColor\"/>\n  <text x=\"505\" y=\"118\" font-size=\"13\" font-weight=\"700\" fill=\"currentColor\">PCA: 45°, most spread</text>\n  <line x1=\"420\" y1=\"200\" x2=\"340\" y2=\"120\" stroke=\"var(--exam)\" stroke-width=\"2\"/>\n  <polygon points=\"340,120 344,132 352,124\" fill=\"var(--exam)\"/>\n  <text x=\"300\" y=\"110\" font-size=\"13\" font-weight=\"700\" fill=\"var(--exam)\">LDA: 135°, best separation</text>\n  <text x=\"320\" y=\"245\" text-anchor=\"middle\" font-size=\"12\" fill=\"var(--muted)\">Both classes stretch along 45°; they differ across it.</text>\n</svg>\n<figcaption>When two classes lie side by side along their long axis, PCA picks the long axis (useless for telling them apart) and LDA picks the perpendicular direction (which separates them).</figcaption>\n</figure>\n\n<table class=\"data\">\n<thead><tr><th></th><th>PCA</th><th>LDA (Fisher)</th></tr></thead>\n<tbody>\n<tr><td>Uses labels?</td><td>No (unsupervised)</td><td>Yes (supervised)</td></tr>\n<tr><td>Direction chosen</td><td>Maximum total variance</td><td>Maximum between-class / within-class variance</td></tr>\n<tr><td>Number of directions</td><td>Up to \\(\\min(d, n - 1)\\)</td><td>Up to \\(\\min(c - 1, d)\\)</td></tr>\n<tr><td>Directions orthogonal?</td><td>Yes</td><td>Not necessarily</td></tr>\n<tr><td>Typical use</td><td>Compression, denoising, visualisation, removing collinearity</td><td>Dimension reduction before classification; a classifier in its own right</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout pitfall\">\n<p>High variance is not the same as useful for diagnosis. The first principal component of a blood panel might be \"overall haemodilution\" and say nothing about the disease you care about. Also, PCA is a linear method: curved structure (a spiral, a ring) is not captured by a few principal components.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>The exam likes the PCA-versus-LDA picture: two labelled classes, find the first PCA and LDA directions (1401), or one class on the line y = 2 and the other on y = 1, find the LDA direction (1402: vertical, perpendicular to the class lines, because the classes differ only in y). The counting fact \"LDA gives at most c − 1 dimensions\" was asked in 1401.</p>\n</div>\n\n<pre class=\"code\"><code class=\"lang-python\">from sklearn.decomposition import PCA\nfrom sklearn.discriminant_analysis import LinearDiscriminantAnalysis\npca = PCA(n_components=2).fit(X_scaled)\nprint(pca.explained_variance_ratio_)         # e.g. [0.90 0.10]\nlda = LinearDiscriminantAnalysis(n_components=1).fit(X_scaled, y)   # needs labels y\n</code></pre>\n\n<details class=\"deep\"><summary>Go deeper: PCA through the SVD, and kernel PCA</summary>\n<p>If the centred data matrix is \\(X = U S V^\\top\\), the columns of \\(V\\) are the principal directions and the eigenvalues are \\(s_j^2/(n - 1)\\). Software computes PCA this way because it is numerically stable. Kernel PCA applies the kernel trick to find nonlinear components, and autoencoders learn nonlinear compressions; a linear autoencoder with squared error learns the same subspace as PCA.</p>\n</details>\n",
      "keyPoints": [
        "PCA is unsupervised: centre (and usually standardise), compute the covariance matrix, take eigenvectors sorted by eigenvalue",
        "PC1 is the direction of maximum variance; later PCs are orthogonal and uncorrelated",
        "Variance explained by PC j = λj / Σλ; for a 2×2 correlation matrix the eigenvalues are 1 + ρ and 1 − ρ",
        "LDA is supervised: maximises between-class over within-class scatter; two classes: w ∝ S_W⁻¹(μ1 − μ2)",
        "LDA gives at most c − 1 dimensions (min 1 for two classes), because S_B has rank ≤ c − 1",
        "Two classes lying side by side along a long axis: PCA picks the long axis, LDA the perpendicular",
        "Largest variance need not mean most clinically or diagnostically useful"
      ],
      "videos": [
        {
          "id": "FgakZw6K1QQ",
          "note": "Core: PCA drawn step by step, including eigenvalues as variation and the scree plot."
        },
        {
          "id": "fkf4IBRSeEc",
          "note": "Optional: PCA through the SVD and the covariance matrix."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Two standardised variables have correlation 0.6. What proportion of the total variance does PC1 explain?",
          "answer": 0.8,
          "tolerance": 0.005,
          "explain": "Eigenvalues are \\(1 + 0.6 = 1.6\\) and \\(1 - 0.6 = 0.4\\); \\(1.6 / 2 = 0.8\\)."
        },
        {
          "type": "mcq",
          "q": "A data set has 5 classes and 40 features. At most how many dimensions can Fisher LDA produce?",
          "options": [
            "1",
            "4",
            "5",
            "39"
          ],
          "answer": 1,
          "explain": "\\(\\min(c - 1, d) = \\min(4, 40) = 4\\). The between-class scatter matrix, built from 5 class means, has rank at most 4."
        },
        {
          "type": "tf",
          "q": "PCA uses the class labels to choose its components.",
          "answer": false,
          "explain": "PCA is unsupervised; it maximises total variance regardless of labels. LDA is the supervised counterpart."
        },
        {
          "type": "mcq",
          "q": "Class A lies along the horizontal line y = 3 and class B along y = 0, both spread widely in x. What is the first LDA direction?",
          "options": [
            "Horizontal",
            "Vertical",
            "45°",
            "135°"
          ],
          "answer": 1,
          "explain": "The classes differ only in y, and the within-class spread is all in x. Projecting onto the vertical axis puts each class at a single value with a gap between them: maximum separation. PCA would choose horizontal (the widest spread)."
        },
        {
          "type": "multi",
          "q": "Which statements about PCA are true? (choose all that apply)",
          "options": [
            "Principal components are mutually orthogonal",
            "Features should usually be standardised first",
            "PC1 always separates the diagnostic groups best",
            "Eigenvalues are the variances along the components"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "PC1 has the most variance, which need not be the variance that separates groups; see the PCA-versus-LDA example."
        }
      ],
      "examQuestions": [
        "1401-058",
        "1402-073",
        "1401-061"
      ]
    },
    {
      "id": "m05-l06",
      "title": "t-SNE and UMAP: maps of high-dimensional data",
      "minutes": 25,
      "topics": [
        "UNS-04"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Exam focus</strong> (further study)</p>\n<ul>\n<li><strong>What you must be able to do:</strong> explain what a t-SNE or UMAP map preserves and what it does not.</li>\n<li><strong>Essential rule:</strong> both are nonlinear and keep local neighbourhoods; cluster sizes, distances between clusters and the axes have no reliable meaning; t-SNE uses perplexity and a heavy-tailed t distribution, UMAP uses n_neighbors and min_dist.</li>\n<li><strong>Tiny example:</strong> two islands far apart on a t-SNE map are not necessarily more different than two islands close together.</li>\n<li><strong>Common trap:</strong> clustering on t-SNE coordinates, or reading a bigger island as a bigger or more variable group.</li>\n<li><strong>Past questions:</strong> none yet; this is syllabus coverage (UNS-04).</li>\n</ul>\n</div>\n\n<p>Single-cell RNA sequencing, flow cytometry, radiomics and embeddings from deep networks produce hundreds or thousands of features per sample. PCA's first two components often show a shapeless blob. <span class=\"term\" data-term=\"t-SNE\">t-SNE</span> and <span class=\"term\" data-term=\"UMAP\">UMAP</span> are nonlinear methods designed for one purpose: drawing a 2D (or 3D) map in which samples that are neighbours in the high-dimensional space stay neighbours on the page.</p>\n\n<h2>How t-SNE works</h2>\n<ol>\n<li>In the original space, turn distances into probabilities that two points are neighbours, using a Gaussian around each point. Its width is set per point by the <strong>perplexity</strong>, roughly the effective number of neighbours (typical values 5 to 50).</li>\n<li>Place the points randomly in 2D and define similar probabilities there, but with a heavy-tailed <strong>Student t distribution</strong> (one degree of freedom).</li>\n<li>Move the 2D points by gradient descent to minimise the Kullback-Leibler divergence between the two sets of probabilities.</li>\n</ol>\n<p>The heavy tail lets moderately distant points sit far apart on the map, which relieves the \"crowding problem\" (there is not enough room in 2D for all the neighbours of a high-dimensional point) and produces well separated islands.</p>\n\n<h2>UMAP in brief</h2>\n<p>UMAP builds a weighted nearest-neighbour graph in the original space (parameter <strong>n_neighbors</strong>), then optimises a low-dimensional layout whose graph matches it (parameter <strong>min_dist</strong> controls how tightly points pack). In practice it is faster than t-SNE on large data sets, tends to keep more of the global arrangement, and can map new points onto an existing embedding.</p>\n\n<div class=\"callout key\">\n<p>Both methods preserve <strong>local neighbourhoods</strong>. On a t-SNE or UMAP map:</p>\n<ul>\n<li>cluster <strong>sizes</strong> mean little (t-SNE expands dense groups and shrinks sparse ones);</li>\n<li><strong>distances between</strong> clusters are not reliable measures of dissimilarity;</li>\n<li>the axes have no units or meaning;</li>\n<li>different random seeds or perplexities give different-looking maps;</li>\n<li>apparent clusters can appear even in structureless data at low perplexity.</li>\n</ul>\n</div>\n\n<table class=\"data\">\n<thead><tr><th></th><th>PCA</th><th>t-SNE</th><th>UMAP</th></tr></thead>\n<tbody>\n<tr><td>Linear?</td><td>Yes</td><td>No</td><td>No</td></tr>\n<tr><td>Preserves</td><td>Global variance</td><td>Local neighbourhoods</td><td>Local, and more global than t-SNE</td></tr>\n<tr><td>Deterministic?</td><td>Yes</td><td>No (random start)</td><td>No (random start), unless the seed is fixed</td></tr>\n<tr><td>Key settings</td><td>Number of components</td><td>Perplexity, iterations</td><td>n_neighbors, min_dist</td></tr>\n<tr><td>Use the coordinates as model features?</td><td>Yes</td><td>Rarely; mainly for visualisation</td><td>Sometimes, with care</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout example\">\n<p>A common pipeline in single-cell papers: standardise gene counts, run PCA to about 50 components (removing noise and speeding things up), build a neighbour graph and cluster it (for example with the Leiden algorithm), and finally draw a UMAP coloured by cluster. The clustering is done in the 50-dimensional PCA space; UMAP only draws the picture.</p>\n</div>\n\n<div class=\"callout clinical\">\n<p>When a paper shows a UMAP in which \"responders\" and \"non-responders\" occupy different islands, ask whether the groups were defined before the map was made, whether the result holds with other seeds and settings, and whether a supervised test on held-out patients confirms the difference. A map is a hypothesis generator, not evidence.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Do not cluster on t-SNE coordinates and then report \"distances between clusters\", and do not read a bigger island as a more variable or larger population. Fit clustering in the original or PCA space.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>No past paper so far has asked t-SNE or UMAP directly, but they are in the syllabus. If they appear, expect conceptual items: nonlinear, local structure, perplexity, the t distribution against crowding, non-determinism, and that inter-cluster distances and sizes are not meaningful.</p>\n</div>\n",
      "keyPoints": [
        "t-SNE and UMAP are nonlinear, unsupervised methods mainly for 2D or 3D visualisation",
        "t-SNE: Gaussian neighbour probabilities in high dimension (width set by perplexity), Student t in 2D, minimise KL divergence",
        "The heavy-tailed t distribution relieves the crowding problem and separates clusters",
        "UMAP: neighbour graph (n_neighbors, min_dist); faster and usually keeps more global structure than t-SNE",
        "On these maps cluster sizes, inter-cluster distances and axes are not meaningful; results vary with seed and settings",
        "Cluster in the original or PCA space; use the map only to look"
      ],
      "videos": [
        {
          "id": "NEaUSP4YerM",
          "note": "Core: how t-SNE turns similarities into a map, and why it uses the t distribution."
        },
        {
          "id": "eN0wFzBA4Sc",
          "note": "UMAP's main ideas, including the number-of-neighbours setting."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Why does t-SNE use a Student t distribution in the low-dimensional map?",
          "options": [
            "To make the method linear",
            "Its heavy tails relieve the crowding problem, letting dissimilar points sit far apart",
            "To make results deterministic",
            "Because the data are assumed to be t-distributed"
          ],
          "answer": 1,
          "explain": "In 2D there is too little room for all moderately close neighbours; the heavy tail allows them to be placed further apart, giving clearer separation."
        },
        {
          "type": "tf",
          "q": "On a t-SNE plot, a cluster that occupies twice the area of another contains roughly twice as many patients or twice the variability.",
          "answer": false,
          "explain": "t-SNE adapts to local density, so cluster sizes on the map are not meaningful."
        },
        {
          "type": "multi",
          "q": "Which are hyperparameters of t-SNE or UMAP? (choose all that apply)",
          "options": [
            "Perplexity",
            "n_neighbors",
            "min_dist",
            "Number of clusters k"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "Perplexity (t-SNE), n_neighbors and min_dist (UMAP). Neither method takes a number of clusters: they produce a map, not a clustering."
        },
        {
          "type": "mcq",
          "q": "Which method gives the same output every time on the same data, and has components that are linear combinations of the features?",
          "options": [
            "t-SNE",
            "UMAP",
            "PCA",
            "All three"
          ],
          "answer": 2,
          "explain": "PCA is linear and deterministic (up to the sign of each component). t-SNE and UMAP start from random layouts."
        }
      ],
      "examQuestions": []
    }
  ],
  "flashcards": [
    {
      "id": "m05-f01",
      "front": "Supervised or unsupervised: k-means, kNN, SOM, SVM, PCA, LDA?",
      "back": "Unsupervised: k-means, self-organising map, PCA. Supervised: kNN (classifier), SVM, LDA. A genetic algorithm is an optimiser, not a learning paradigm.",
      "topics": [
        "UNS-01"
      ]
    },
    {
      "id": "m05-f02",
      "front": "Which neural network is used for clustering, and how does it learn?",
      "back": "The self-organising map (Kohonen network): competitive learning on a neuron grid. The winning neuron and its neighbours move towards each input; no labels.",
      "topics": [
        "UNS-01"
      ]
    },
    {
      "id": "m05-f03",
      "front": "Why is anomaly detection usually unsupervised?",
      "back": "Abnormal cases are rare, varied and often unknown, so there are too few labelled examples. Model normal data and flag what fits badly.",
      "topics": [
        "UNS-01"
      ]
    },
    {
      "id": "m05-f04",
      "front": "Clustering diabetic patients: which use is illegitimate?",
      "back": "Using the clustering to predict complications. Prediction needs the outcome as a label and a supervised model validated on new patients.",
      "topics": [
        "UNS-01"
      ]
    },
    {
      "id": "m05-f05",
      "front": "The two alternating steps of k-means, and what they minimise",
      "back": "Assign each point to its nearest centroid; move each centroid to the mean of its points. Together they minimise the within-cluster sum of squares J.",
      "topics": [
        "UNS-01"
      ]
    },
    {
      "id": "m05-f06",
      "front": "Does k-means always converge? Is the answer independent of the start?",
      "back": "It always converges (J never rises, finitely many partitions), but only to a local minimum that depends on the initial centroids.",
      "topics": [
        "UNS-01"
      ]
    },
    {
      "id": "m05-f07",
      "front": "Why can't the lowest k-means cost choose k?",
      "back": "The cost keeps falling as k grows and is 0 at k = n. Use the elbow, silhouette s = (b - a)/max(a, b), gap statistic or BIC.",
      "topics": [
        "UNS-01"
      ]
    },
    {
      "id": "m05-f08",
      "front": "Shape of the boundary between two k-means clusters",
      "back": "A straight line (the perpendicular bisector of the two centroids); the cells form a Voronoi diagram. No circular boundaries.",
      "topics": [
        "UNS-01"
      ]
    },
    {
      "id": "m05-f09",
      "front": "k-means++ in one sentence",
      "back": "Pick the first centre at random, then each next centre with probability proportional to D(x)^2, the squared distance to the nearest centre already chosen.",
      "topics": [
        "UNS-01"
      ]
    },
    {
      "id": "m05-f10",
      "front": "Single link (MIN) versus complete link (MAX)",
      "back": "Single = closest pair: follows curved shapes but chains, most sensitive to noise and outliers. Complete = farthest pair: compact clusters, less sensitive to noise.",
      "topics": [
        "UNS-02"
      ]
    },
    {
      "id": "m05-f11",
      "front": "Divisive versus agglomerative hierarchical clustering",
      "back": "Divisive (top-down) uses global information for its first splits: usually described as more accurate but more complex (2^(n-1) - 1 bipartitions). Agglomerative merges locally and cannot undo.",
      "topics": [
        "UNS-02"
      ]
    },
    {
      "id": "m05-f12",
      "front": "Which clustering method helps decide the number of clusters?",
      "back": "Hierarchical clustering: build the dendrogram, then cut at the largest gap. k-means, fuzzy c-means and Forgy all need k as input.",
      "topics": [
        "UNS-02"
      ]
    },
    {
      "id": "m05-f13",
      "front": "DBSCAN: core, border and noise points",
      "back": "Core: at least minPts points within eps (counting itself). Border: within eps of a core point. Noise: neither. Clusters of any shape; k found automatically.",
      "topics": [
        "UNS-02"
      ]
    },
    {
      "id": "m05-f14",
      "front": "Scatter plot shows two concentric rings. Method?",
      "back": "DBSCAN (or single linkage, spectral clustering). k-means, k-means++, GMM and average linkage produce convex groups and fail.",
      "topics": [
        "UNS-02"
      ]
    },
    {
      "id": "m05-f15",
      "front": "Scatter plot shows two elongated clouds crossing in an X. Method?",
      "back": "A Gaussian mixture with full covariance. DBSCAN joins them through the dense crossing; k-means cuts across them.",
      "topics": [
        "UNS-01",
        "UNS-02"
      ]
    },
    {
      "id": "m05-f16",
      "front": "GMM: diagonal versus full covariance",
      "back": "Diagonal: axis-aligned ellipses (features uncorrelated within a component). Full: ellipses at any angle. A tilted streak needs full; a bent class needs more than one component.",
      "topics": [
        "UNS-02"
      ]
    },
    {
      "id": "m05-f17",
      "front": "PCA in four steps",
      "back": "Centre (and usually standardise), compute the covariance matrix, take its eigenvectors sorted by eigenvalue, project. Variance explained by PC j = lambda_j / sum of lambdas.",
      "topics": [
        "UNS-03"
      ]
    },
    {
      "id": "m05-f18",
      "front": "Eigenvalues of a 2x2 correlation matrix with correlation rho",
      "back": "1 + rho and 1 - rho; PC1 explains (1 + rho)/2. For rho = 0.8: 1.8 and 0.2, so 90%.",
      "topics": [
        "UNS-03"
      ]
    },
    {
      "id": "m05-f19",
      "front": "PCA versus LDA direction for two side-by-side classes",
      "back": "PCA (no labels) points along the long axis of the whole cloud; LDA (labels) points across it, where the class means differ most relative to within-class spread.",
      "topics": [
        "UNS-03"
      ]
    },
    {
      "id": "m05-f20",
      "front": "Maximum number of LDA dimensions",
      "back": "min(c - 1, d): the between-class scatter matrix has rank at most c - 1. Two classes give one line; the minimum is 1.",
      "topics": [
        "UNS-03"
      ]
    },
    {
      "id": "m05-f21",
      "front": "What can you NOT read from a t-SNE or UMAP map?",
      "back": "Cluster sizes, distances between clusters and the axes. Only local neighbourhoods are preserved; maps change with seed and perplexity or n_neighbors.",
      "topics": [
        "UNS-04"
      ]
    }
  ],
  "glossary": [
    {
      "term": "Unsupervised learning",
      "def": "Learning from inputs alone, without outcome labels, to find structure such as clusters, a few summary axes or unusual records."
    },
    {
      "term": "k-means",
      "def": "A clustering method that splits data into k groups by alternately assigning each point to its nearest centroid and moving each centroid to the mean of its points; it minimises the within-cluster sum of squares."
    },
    {
      "term": "Centroid",
      "def": "The mean of the points in a cluster; in k-means it represents the cluster."
    },
    {
      "term": "Inertia",
      "def": "The k-means cost: the sum of squared distances from each point to its own centroid (within-cluster sum of squares, SSE)."
    },
    {
      "term": "k-means++",
      "def": "A way of choosing k-means starting centres: the first at random, each next one with probability proportional to its squared distance from the nearest centre already chosen."
    },
    {
      "term": "Silhouette coefficient",
      "def": "For one point, s = (b - a)/max(a, b), where a is its mean distance to its own cluster and b to the nearest other cluster; from -1 (wrong cluster) to 1 (well placed)."
    },
    {
      "term": "Hierarchical clustering",
      "def": "Clustering that builds a nested tree of groups, either by merging (agglomerative, bottom-up) or by splitting (divisive, top-down); the number of clusters is chosen afterwards."
    },
    {
      "term": "Dendrogram",
      "def": "The tree diagram of hierarchical clustering; the height of each join is the distance at which two clusters merged."
    },
    {
      "term": "Linkage",
      "def": "The rule for the distance between two clusters in hierarchical clustering: single (closest pair), complete (farthest pair), average, centroid or Ward."
    },
    {
      "term": "DBSCAN",
      "def": "Density-based clustering: clusters are regions where points have at least minPts neighbours within radius eps; it finds clusters of any shape and labels sparse points as noise."
    },
    {
      "term": "Gaussian mixture model",
      "def": "A model of the data as a weighted sum of Gaussian distributions, each with its own mean and covariance; it gives soft cluster memberships."
    },
    {
      "term": "EM algorithm",
      "def": "Expectation-maximisation: fits a mixture model by alternating an E-step (compute each point's responsibilities) and an M-step (re-estimate weights, means and covariances)."
    },
    {
      "term": "PCA",
      "def": "Principal component analysis: an unsupervised linear method that finds uncorrelated directions of maximum variance (eigenvectors of the covariance matrix) to summarise many variables with a few."
    },
    {
      "term": "Scree plot",
      "def": "A plot of PCA eigenvalues (variance per component) in decreasing order, used to choose how many components to keep."
    },
    {
      "term": "LDA",
      "def": "Linear discriminant analysis (Fisher): a supervised linear projection that maximises between-class over within-class scatter; it gives at most c - 1 dimensions for c classes."
    },
    {
      "term": "t-SNE",
      "def": "t-distributed stochastic neighbour embedding: a nonlinear method that draws high-dimensional data in 2D or 3D while preserving local neighbourhoods; controlled by perplexity."
    },
    {
      "term": "UMAP",
      "def": "Uniform manifold approximation and projection: a nonlinear neighbour-graph method for 2D or 3D maps, usually faster than t-SNE and keeping more global structure; controlled by n_neighbors and min_dist."
    },
    {
      "term": "Self-organising map",
      "def": "A Kohonen neural network: a grid of neurons trained without labels by competitive learning, so that similar inputs activate nearby neurons; used for clustering and visualisation."
    },
    {
      "term": "Anomaly detection",
      "def": "Finding records that do not fit the pattern of the rest, usually by modelling normal data because labelled abnormal examples are scarce."
    },
    {
      "term": "Fuzzy c-means",
      "def": "A clustering method like k-means in which each point has a degree of membership in every cluster (memberships sum to 1); it needs the number of clusters c."
    }
  ],
  "cheatsheet": "<h3>Families</h3>\n<ul>\n<li>Unsupervised = inputs only: clustering, dimensionality reduction, anomaly detection. k-means, hierarchical, DBSCAN, GMM, PCA, t-SNE, UMAP, SOM. Supervised: SVM, kNN, logistic regression, LDA, perceptron/MLP. A genetic algorithm is an optimiser.</li>\n<li>The clustering neural network is the self-organising map (Kohonen, competitive learning). Anomaly detection is usually unsupervised because abnormal examples are rare or unknown.</li>\n<li>Clustering describes and generates hypotheses; it does not predict outcomes such as complications (needs a supervised model).</li>\n</ul>\n<h3>k-means</h3>\n<ul>\n<li>Assign to the nearest centroid, move centroids to cluster means, repeat. Minimises \\(J = \\sum \\lVert x_i - \\mu_{c(i)} \\rVert^2\\); \\(J\\) never rises, so it always converges, to a local minimum that depends on the start.</li>\n<li>Lowest \\(J\\) cannot choose k (\\(J = 0\\) at \\(k = n\\)): elbow, silhouette \\(s = (b - a)/\\max(a, b)\\), gap, BIC. k-means++: next centre with probability \\(\\propto D(x)^2\\).</li>\n<li>Partitioning, hard assignment; straight (Voronoi) borders; suits round, similar-sized, similar-density clusters; kernel k-means is the nonlinear version. Standardise first.</li>\n<li>Hand traces: table of squared distances; stop when nothing moves; check for ties (1403-083 is disputed for this reason).</li>\n</ul>\n<h3>Hierarchical clustering</h3>\n<ul>\n<li>Agglomerative (merge, local, cannot undo) versus divisive (split, global, \\(2^{n-1} - 1\\) bipartitions): divisive more accurate and more complex.</li>\n<li>Single link (MIN, closest pair): chains, most sensitive to noise and outliers. Complete (MAX, farthest pair), average, centroid, Ward: less susceptible.</li>\n<li>No k in advance: cut the dendrogram at the largest gap. Hierarchical clustering is the one used to find the number of clusters.</li>\n</ul>\n<h3>Choosing from a picture</h3>\n<ul>\n<li>Round blobs: k-means. Rings, curved bands, noise, separated by gaps: DBSCAN. Crossing or overlapping tilted ellipses: GMM with full covariance.</li>\n<li>DBSCAN: core point has at least minPts within \\(\\varepsilon\\); border near a core; the rest is noise. Finds k itself; struggles with unequal densities.</li>\n<li>GMM: \\(p(x) = \\sum_k \\pi_k \\mathcal{N}(x \\mid \\mu_k, \\Sigma_k)\\), fitted by EM (soft responsibilities). Diagonal = axis-aligned ellipses; full = any angle, \\(d + d(d+1)/2\\) parameters per component. A bent class needs two components.</li>\n</ul>\n<h3>PCA and LDA</h3>\n<ul>\n<li>PCA: centre/standardise, covariance matrix, eigenvectors by eigenvalue. Share of PC j = \\(\\lambda_j / \\sum \\lambda\\). 2×2 correlation matrix: \\(1 \\pm \\rho\\).</li>\n<li>LDA (supervised): maximise \\(w^\\top S_B w / w^\\top S_W w\\); two classes \\(w \\propto S_W^{-1}(\\mu_1 - \\mu_2)\\); at most \\(\\min(c - 1, d)\\) dimensions, minimum 1.</li>\n<li>Side-by-side classes along a long axis: PCA along it, LDA across it. Classes on y = 2 and y = 1: LDA vertical (boundary horizontal).</li>\n</ul>\n<h3>t-SNE and UMAP</h3>\n<ul>\n<li>Nonlinear maps that keep local neighbourhoods. Sizes, inter-cluster distances and axes are not meaningful; results vary with seed and perplexity / n_neighbors. Cluster in the original or PCA space.</li>\n</ul>\n",
  "answerGuides": {
    "1403-071": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "k-means partitions unlabeled data into k clusters: unsupervised",
        "Support vector machines learn a boundary between labeled classes: supervised",
        "Neural networks are a model family, usually trained with labels; the option does not name an unsupervised algorithm",
        "Genetic algorithms are an optimization (search) method, not a learning paradigm"
      ],
      "model": "<p><strong>C (k-means) is correct.</strong> k-means receives only unlabeled feature vectors and splits them into k clusters by repeating two steps: assign each point to its nearest centroid, then move each centroid to the mean of its points. No labels are used, which is what makes it unsupervised.</p>\n<p><strong>A</strong> Genetic algorithms are a population-based optimization technique (selection, crossover, mutation). They can optimize almost any objective, but they are not themselves an unsupervised learning method. <strong>B</strong> Artificial neural networks are a family of models. They are most often trained with labels; some architectures, such as autoencoders, learn without labels, but \"neural networks\" as such is not an unsupervised algorithm. <strong>D</strong> Support vector machines learn a maximum-margin boundary between labeled classes, so they are supervised.</p>",
      "mistakes": [
        "Confusing k-means (unsupervised clustering) with kNN (supervised classification)",
        "Choosing neural networks because autoencoders exist; the option names a model family, and the clear unsupervised algorithm offered is k-means"
      ],
      "lessons": [
        "m03-l01"
      ]
    },
    "1400-062": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "k-means minimises the within-cluster sum of squares J; the assign step and the update step can each only lower J or leave it unchanged",
        "J never increases and there are finitely many partitions, so k-means always converges (to a local minimum)",
        "The final clusters depend on the initial centroids, so A is false",
        "J falls to 0 when k = n, so 'the k that minimises the cost' always means k = n: D is false"
      ],
      "model": "<p><strong>C (it always converges) is correct.</strong> k-means minimises the cost \\(J = \\sum_j \\sum_{x_i \\in C_j} \\lVert x_i - \\mu_j \\rVert^2\\). In the <em>assign</em> step each point moves to its nearest centroid, so its term in \\(J\\) cannot grow. In the <em>update</em> step each centroid moves to the mean of its points, and the mean is exactly the point with the smallest sum of squared distances to them, so \\(J\\) cannot grow again. A quantity that never increases, over a finite number of possible partitions of \\(n\\) points into \\(k\\) groups, must stop changing after finitely many steps. (With the usual rule that a point moves only when another centre is strictly closer, no partition repeats.) What k-means does <em>not</em> guarantee is the global minimum.</p>\n<p><strong>A</strong> is false: different starting centroids can end in different local minima. In a seeded check with four well separated blobs, 30 random starts finished at five different costs (117.7 up to 486.7). That is why software runs k-means several times or uses k-means++. <strong>B</strong> is false for the reason above: neither step can raise the cost. <strong>D</strong> is false: adding clusters always lowers the cost, down to 0 when every point is its own centre (\\(k = n\\)), so the cost alone cannot choose k. Use the elbow, the silhouette, the gap statistic or clinical sense.</p>",
      "mistakes": [
        "Thinking 'converges' means 'finds the best clustering'; it reaches a local minimum only",
        "Choosing D because a lower cost sounds better; the cost is 0 at k = n"
      ],
      "lessons": [
        "m05-l02"
      ]
    },
    "1402-084": {
      "correct": 2,
      "confidence": "medium",
      "keyPoints": [
        "The question asks for the FALSE statement",
        "k-means is a partitioning method (A true), always converges (B true) and has a kernel version (D true)",
        "Two k-means clusters are always separated by a straight line (the perpendicular bisector of their centroids), so a circular boundary cannot be produced",
        "C is the false statement: k-means works for compact round clusters, but not when the boundary between clusters is circular, such as a ring around a core"
      ],
      "model": "<p><strong>C is the false statement.</strong> In k-means a point belongs to the centroid it is nearest to. The set of points equally far from two centroids is the perpendicular bisector of the segment joining them, a straight line in 2D (a hyperplane in general). So every boundary k-means can draw is straight, and its cells form a Voronoi diagram. A data set whose clusters meet along a <em>circle</em>, for example a ring of points around a central disc, cannot be split correctly: k-means cuts the ring and the disc with straight lines.</p>\n<p>The other three statements are true. <strong>A</strong> k-means is the textbook partitioning method: it gives one flat split into k groups, every point in exactly one group (hierarchical methods give nested groups instead). <strong>B</strong> it always converges, because the cost never increases and the number of possible partitions is finite (to a local minimum). <strong>D</strong> kernel k-means computes distances in a feature space through a kernel function, which gives nonlinear boundaries in the original space; it is closely related to spectral clustering.</p>\n<p><em>Why medium confidence:</em> \"works well if the boundary between clusters is circular\" can be misread as \"works well if the clusters are round\", which <em>is</em> true of k-means. Read literally, a circular <em>boundary</em> is exactly what k-means cannot produce, and every other option is unambiguously true, so C is the intended false statement.</p>",
      "mistakes": [
        "Choosing B because k-means only finds a local minimum; it still always converges",
        "Reading 'circular boundary' as 'round clusters'"
      ],
      "lessons": [
        "m05-l02"
      ]
    },
    "1403-077": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "k-means groups points (pixels) by distance to a mean and assumes compact, round clusters of similar size and density",
        "In the faces, the parts differ in size and shape (thin curved mouth versus small round eyes), and the backgrounds add textures of different density",
        "Knowing the number of clusters does not fix these problems, so A is wrong",
        "B names the real reason: differences in density and distance can make k-means misplace its clusters"
      ],
      "model": "<p><strong>B is correct.</strong> To find eyes, nose and mouth, k-means would cluster pixels (by position, and perhaps intensity). It puts every pixel in the group of the nearest mean, which implicitly assumes compact, round groups of similar size and spread. The figure breaks those assumptions: the mouth is a long, thin, curved shape whose pixels are far from its own mean; the eyes and nose are small and close together; and three of the four faces have striped or dotted backgrounds that add many pixels of different density. Centroids are pulled towards the large, dense background and the parts can be split or merged. That is \"errors because of differences in density and distance\".</p>\n<p><strong>A</strong> is wrong: knowing k is necessary for k-means but not sufficient; the shape, size and density problems remain. <strong>C</strong> is wrong: nothing requires a geometric mean, and k-means uses the ordinary (arithmetic) mean by definition. <strong>D</strong> overstates the case: k-means is not limited to \"simple circular patterns\" as if it could detect nothing else, and the issue in the figure is density and distance, not only circularity.</p>",
      "mistakes": [
        "Choosing A because the number of parts (k) is known in advance",
        "Choosing D, which turns a tendency (k-means prefers round clusters) into an absolute rule"
      ],
      "lessons": [
        "m05-l02"
      ]
    },
    "1403-083": {
      "correct": null,
      "disputed": true,
      "confidence": "low",
      "keyPoints": [
        "Start: centres (1,1) and (2,2). Assign: (1,1) to cluster 1; (2,2), (3,3), (4,4) to cluster 2. Update: centres (1,1) and (3,3)",
        "Second assign: (2,2) is at squared distance 2 from BOTH centres, an exact tie",
        "If a point changes cluster only when another centre is strictly closer, it stays: clusters {(1,1)} and {(2,2),(3,3),(4,4)} (option C)",
        "If ties go to the lower-numbered centre, it moves: clusters {(1,1),(2,2)} and {(3,3),(4,4)} (option B); the item is disputed and not scored"
      ],
      "model": "<p><strong>Unresolved: the answer depends on a tie-breaking rule the question does not give.</strong> Work the steps with squared Euclidean distances.</p>\n<p><strong>Start.</strong> \\(\\mu_1 = (1,1)\\), \\(\\mu_2 = (2,2)\\).</p>\n<p><strong>Assign 1.</strong> (1,1): 0 vs 2, cluster 1. (2,2): 2 vs 0, cluster 2. (3,3): 8 vs 2, cluster 2. (4,4): 18 vs 8, cluster 2. So \\(C_1 = \\{(1,1)\\}\\), \\(C_2 = \\{(2,2),(3,3),(4,4)\\}\\). This is already option C.</p>\n<p><strong>Update 1.</strong> \\(\\mu_1 = (1,1)\\); \\(\\mu_2 = \\big(\\tfrac{2+3+4}{3}, \\tfrac{2+3+4}{3}\\big) = (3,3)\\).</p>\n<p><strong>Assign 2.</strong> (1,1): 0 vs 8, cluster 1. (3,3): 8 vs 0 and (4,4): 18 vs 2, cluster 2. But (2,2) is at squared distance \\(1^2 + 1^2 = 2\\) from \\((1,1)\\) <em>and</em> \\(1^2 + 1^2 = 2\\) from \\((3,3)\\): an exact tie.</p>\n<ul>\n<li><strong>Rule \"move only if another centre is strictly closer\"</strong> (the rule under which convergence is usually proved): (2,2) stays in cluster 2, nothing changes, and the algorithm stops with \\(C_1 = \\{(1,1)\\}\\), \\(C_2 = \\{(2,2),(3,3),(4,4)\\}\\): <strong>option C</strong>.</li>\n<li><strong>Rule \"ties go to the lower-numbered centre\"</strong> (what a plain argmin does): (2,2) moves to cluster 1; the centres become (1.5, 1.5) and (3.5, 3.5); the next pass changes nothing, so \\(C_1 = \\{(1,1),(2,2)\\}\\), \\(C_2 = \\{(3,3),(4,4)\\}\\): <strong>option B</strong>.</li>\n</ul>\n<p>Even scikit-learn's two k-means implementations disagree on these exact data and starting centres: \"lloyd\" returns B and \"elkan\" returns C. A reader who stops after one assignment also gets C. With no official key and no stated tie rule, neither B nor C can be defended as <em>the</em> answer, so this item is marked disputed and left out of scoring. <strong>A</strong> and <strong>D</strong> are wrong under every rule: (2,2) is never alone, and (1,1) and (3,3) are never together without (2,2).</p>\n<p><em>Exam strategy:</em> if this exact item reappears, B is the balanced split a reader expects after convergence, and C is what the strict rule and the first assignment give. Write which tie rule you used when you can; under negative marking, consider leaving it blank.</p>",
      "keyNote": "No official key exists and the stem gives no tie-breaking rule. Strict 'move only if closer' gives C; 'lowest-numbered centre wins' gives B. The item is excluded from scoring until the course owner decides.",
      "mistakes": [
        "Missing the tie at (2,2) in the second assignment",
        "Stopping after the first assignment without updating the centres"
      ],
      "lessons": [
        "m05-l02"
      ]
    },
    "1401-096": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "A self-organising map (Kohonen network) learns without labels by competitive learning on a grid of neurons",
        "Similar inputs end up activating nearby neurons, so groups of neurons act as clusters",
        "Single-layer and multilayer perceptrons are trained on labelled targets (supervised)",
        "RBF networks are trained as supervised function approximators, even though their centres are often placed with k-means"
      ],
      "model": "<p><strong>C, the self-organising map, is correct.</strong> A self-organising map (SOM, Kohonen network) is a grid of neurons, each with a weight vector the size of the input. For every input the neuron with the closest weights wins, and the winner and its grid neighbours move their weights a little towards that input. No target label is used anywhere. After training, similar inputs map to nearby neurons, so the grid becomes a two-dimensional map of the data and regions of the grid act as clusters.</p>\n<p><strong>A</strong> and <strong>B</strong> perceptrons, single-layer or multilayer, learn by comparing their output with a labelled target (the perceptron rule, or backpropagation): they are supervised classifiers or regressors. <strong>D</strong> an RBF network's hidden centres are often <em>chosen</em> by k-means, but the network itself is trained to fit target outputs, so as a network it is a supervised function approximator, not a clustering method.</p>",
      "mistakes": [
        "Choosing RBF because k-means is used inside it to place the centres",
        "Assuming any neural network can be used for clustering without changing how it is trained"
      ],
      "lessons": [
        "m05-l01"
      ]
    },
    "1402-082": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "A supervised detector needs many labelled examples of every kind of abnormality",
        "In practice abnormal cases are rare, varied and often unknown in advance",
        "So we model what normal looks like, from plentiful normal or unlabelled data, and flag what fits badly",
        "Unsupervised methods are not automatically more accurate, easier, or immune to overfitting"
      ],
      "model": "<p><strong>D is correct.</strong> The binding constraint in anomaly detection is the data: abnormal examples are rare (a few failures among millions of normal readings), varied (each fraud or arrhythmia can look different) and often of a kind nobody has seen yet. A supervised classifier cannot learn a class it has almost no examples of. Unsupervised (or one-class) methods instead learn the shape of <em>normal</em> data, which is plentiful, and flag points with low density, large distance or large reconstruction error.</p>\n<p><strong>A</strong> is false: when enough labelled anomalies exist, a supervised model is usually <em>more</em> accurate, because it uses more information. <strong>B</strong> ease of implementation is not the reason, and many unsupervised detectors are no simpler. <strong>C</strong> is false: unsupervised methods can overfit too, for example a density model with too many components, or an autoencoder that learns to reconstruct anomalies as well.</p>",
      "mistakes": [
        "Choosing A; accuracy is not the reason, the lack of abnormal labels is",
        "Believing unsupervised models cannot overfit"
      ],
      "lessons": [
        "m05-l01"
      ]
    },
    "1403-084": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Clustering describes and discovers structure; it does not learn from an outcome",
        "Grouping patients by glucose patterns, treatment response, demographics or risk factors are legitimate uses",
        "Summarising data and discovering new patterns are the classic purposes of clustering",
        "Predicting complications needs the outcome as a label and a supervised model validated on new patients: B is the misuse"
      ],
      "model": "<p><strong>B is the incorrect use.</strong> Predicting an outcome such as diabetic complications is a supervised task: the model must be trained with the outcome as its label and then validated on new patients. Clustering never sees the outcome. It can produce subgroups that are later <em>found</em> to differ in complication rates (as in the Swedish study by Ahlqvist and colleagues, 2018, which described five diabetes subgroups and then compared them), but that is an association, not a prediction rule, and the clustering itself is not \"predicting complications\".</p>\n<p>The other options are legitimate: <strong>A</strong> grouping patients with similar glucose patterns and treatment responses, <strong>C</strong> grouping by demographic features and risk factors, and <strong>D</strong> summarising data and discovering new patterns are exactly what clustering is for.</p>",
      "mistakes": [
        "Choosing C because demographic variables sound unscientific; grouping by any chosen features is a valid use",
        "Thinking that clusters with different complication rates make clustering a predictive model"
      ],
      "lessons": [
        "m05-l01"
      ]
    },
    "1404-077": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Same item as 1403-084, repeated in 1404",
        "Clustering describes subgroups; it never uses the outcome",
        "Predicting diabetes complications needs a supervised model trained on that outcome",
        "A, C and D are standard, legitimate uses of clustering"
      ],
      "model": "<p><strong>B is the incorrect use</strong>, exactly as in question 1403-084, which this item repeats word for word apart from spacing. Clustering groups patients by the variables it is given and never sees an outcome, so it cannot be \"used to predict diabetes complications\". Prediction needs the complication as a label, a supervised model and validation on new patients. Subgroups found by clustering may later turn out to differ in complication rates, but that is a finding to test, not a prediction rule.</p>\n<p><strong>A</strong> (similar glucose patterns and treatment response), <strong>C</strong> (demographics and risk factors) and <strong>D</strong> (summarising data and discovering new patterns) are all legitimate uses of clustering.</p>",
      "mistakes": [
        "Treating clusters that differ in outcomes as a predictive model",
        "Choosing D because 'discovering patterns' sounds vague; it is the textbook purpose of clustering"
      ],
      "lessons": [
        "m05-l01"
      ]
    },
    "1402-083": {
      "correct": 2,
      "confidence": "medium",
      "keyPoints": [
        "Agglomerative = bottom-up: repeatedly merge the two closest clusters, using only local information",
        "Divisive = top-down: split one cluster into two, seeing the whole data set when making the first, most important splits",
        "An exhaustive best split of n points examines 2^(n-1) - 1 bipartitions (511 for n = 10), against n(n-1)/2 pairs for a merge (45): divisive is more complex",
        "Standard texts (Manning, Raghavan and Schuetze, IIR section 17.6) describe divisive clustering as more complex but potentially more accurate: C"
      ],
      "model": "<p><strong>C is correct: divisive methods are more accurate and more complex.</strong> Agglomerative clustering starts with every point alone and repeatedly merges the closest pair. Each decision looks only at the nearest clusters at that moment, and a merge can never be undone, so an early local mistake stays in every higher level of the tree. Divisive clustering starts with one cluster and splits it. Its first, most important splits are made while looking at the whole data set (global information), which is why it is described as able to produce more accurate top-level structure.</p>\n<p>The price is complexity. Finding the best way to split a cluster of \\(n\\) points into two means checking \\(2^{n-1} - 1\\) bipartitions: 7 for 4 points, 511 for 10, over half a million for 20. A merge step only compares \\(n(n-1)/2\\) pairs (6, 45, 190). Practical divisive methods (DIANA, bisecting k-means) therefore need heuristics, and they are conceptually more complex. Manning, Raghavan and Schütze's <em>Introduction to Information Retrieval</em> (section 17.6) states this comparison: top-down clustering is more complex, and it can be more accurate because it benefits from complete information about the global distribution.</p>\n<p>So <strong>A</strong> (less accurate, less complex), <strong>B</strong> (more accurate, less complex) and <strong>D</strong> (less accurate, more complex) each get at least one half wrong.</p>\n<p><em>Why medium confidence:</em> \"more accurate\" is a textbook generalisation, not a theorem; on a particular data set either direction can do better. The complexity half is unambiguous.</p>",
      "mistakes": [
        "Choosing D because 'more complex' is clear but 'more accurate' feels too strong",
        "Thinking agglomerative is more expensive because it performs n - 1 merges"
      ],
      "lessons": [
        "m05-l03"
      ]
    },
    "1403-087": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Single link (MIN) measures the distance between two clusters by their closest pair of points",
        "One noise point, or a thin chain of them, lying between two groups makes the groups look close and merges them (chaining)",
        "Complete link (MAX), centroid distance and Ward's method use the farthest pair, the means or the squared-error increase, which a few points change little",
        "Tan, Steinbach and Kumar list MIN as sensitive to noise and outliers, the others as less susceptible: A"
      ],
      "model": "<p><strong>A, single link (MIN), is the most sensitive to noise and outliers.</strong> Single linkage defines the distance between two clusters as the distance between their <em>closest</em> pair of points. If a few noise points lie in the gap between two well separated groups, each one is close to its neighbour, and single linkage walks across the gap one point at a time and merges the groups. This \"chaining\" is the price of single link's ability to follow long, curved shapes. In a seeded check, adding 7 noise points between two compact groups made single linkage fail completely (adjusted Rand index 0), while complete, centroid and Ward linkage still recovered both groups exactly (index 1.0).</p>\n<p><strong>B</strong> complete link (MAX) uses the farthest pair, so one stray point between the groups does not make them look close; it is less susceptible to noise, though it tends to break large clusters. <strong>C</strong> centroid distance compares cluster means, which a few extra points barely move. <strong>D</strong> Ward's method merges the pair that least increases the total within-cluster sum of squares; like k-means it prefers compact groups and is less susceptible to noise. This MIN/MAX wording and ranking come from Tan, Steinbach and Kumar's <em>Introduction to Data Mining</em>.</p>",
      "mistakes": [
        "Choosing MAX because a single outlier can be the farthest point; MAX is affected by outliers but does not chain clusters together",
        "Mixing up MIN and MAX: MIN = closest pair = single link"
      ],
      "lessons": [
        "m05-l03"
      ]
    },
    "1404-081": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Hierarchical clustering builds the whole tree (dendrogram) without fixing the number of clusters in advance",
        "Cutting the dendrogram at its largest vertical gap suggests a natural number of groups",
        "k-means and fuzzy c-means need the number of clusters as an input",
        "Forgy clustering is k-means with Forgy initialisation (k random data points as starting centres), so it also needs k"
      ],
      "model": "<p><strong>A, hierarchical clustering, is correct.</strong> Hierarchical (for example agglomerative) clustering merges points step by step until everything is one cluster, and records the distance at which each merge happens in a dendrogram. The number of clusters is decided <em>afterwards</em>: draw a horizontal line where the vertical gap between successive merges is largest, and count the branches it crosses. That is why, among these methods, it is the one used to find how many groups the data contain.</p>\n<p><strong>B</strong> fuzzy c-means gives soft memberships but needs the number of clusters c as an input. <strong>C</strong> k-means needs k as an input (choosing k for it requires a separate tool such as the elbow or silhouette). <strong>D</strong> Forgy clustering is k-means started from k randomly chosen data points (Forgy's initialisation), so it also needs k.</p>",
      "mistakes": [
        "Choosing k-means because the elbow method is used with it; the elbow is a separate procedure, k-means itself takes k as input",
        "Not recognising Forgy as a k-means variant"
      ],
      "lessons": [
        "m05-l03"
      ]
    },
    "1402-071": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "The figure shows two elongated clouds with different orientations that cross in a dense centre (an X shape)",
        "A Gaussian mixture with full covariance models each streak as a tilted ellipse and can split the shared dense centre by probability",
        "k-means and Ward cut across the streaks with straight boundaries",
        "DBSCAN and single or average linkage either join both streaks through the dense crossing or break them into fragments"
      ],
      "model": "<p><strong>B, a Gaussian mixture model, is most suitable.</strong> The scatter plot is two elongated, roughly elliptical clouds at different angles (one nearly horizontal, one steeply tilted) that overlap in a dense centre. A GMM with full covariance matrices models exactly this: each component is an ellipse with its own centre, spread and orientation, and points in the overlap get soft (probabilistic) memberships. In a seeded simulation of two crossing streaks, the full-covariance GMM was the only method that recovered them (adjusted Rand index 0.61; the overlap region cannot be split perfectly by anything), while k-means, Ward, average and single linkage scored about 0.</p>\n<p><strong>A</strong> k-means assumes round clusters and draws straight boundaries, so it cuts each streak in half. <strong>C</strong> DBSCAN follows density; the crossing centre is the densest part and connects both streaks, so a large radius gives one cluster and a small radius breaks the sparse arms into fragments (5 clusters plus noise in the simulation). <strong>D</strong> hierarchical methods either chain through the dense centre (single link) or behave like k-means (Ward, average).</p>",
      "mistakes": [
        "Choosing DBSCAN because the clusters are not round; DBSCAN separates groups only when low-density gaps lie between them",
        "Choosing k-means because two clusters are visible"
      ],
      "lessons": [
        "m05-l04"
      ]
    },
    "1402-075": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "The figure shows two concentric rings separated by an empty gap",
        "DBSCAN grows clusters through chains of dense neighbourhoods, so it follows each ring around and keeps them apart",
        "k-means++ and GMM produce convex regions; the outer ring surrounds the inner one, so no convex split works",
        "Average linkage behaves like these compact-cluster methods; only single linkage (not offered) or spectral clustering would also work"
      ],
      "model": "<p><strong>C, DBSCAN, is the method to recommend.</strong> The data are two concentric rings with a clear empty band between them. DBSCAN defines a cluster as points reachable from each other through chains of dense \\(\\varepsilon\\)-neighbourhoods. Walking around a ring, every point has close neighbours, so each ring becomes one cluster; no chain crosses the empty band, so the two rings stay separate. In a seeded simulation of two noisy rings, DBSCAN (\\(\\varepsilon = 0.2\\), minPts = 5) recovered both perfectly (adjusted Rand index 1.0).</p>\n<p><strong>A</strong> k-means++ improves the <em>starting</em> centres, but the result is still k-means: straight boundaries between centroids, which cut both rings in half (index about 0). <strong>B</strong> average linkage also favours compact groups and merged parts of the two rings (index 0.02). <strong>D</strong> a GMM describes clusters as ellipses; the outer ring and the inner ring share the same centre, so two Gaussian components cannot separate them (index about 0).</p>",
      "mistakes": [
        "Choosing k-means++ because better initialisation sounds like a fix; it does not change the shape assumption",
        "Choosing GMM because it is more flexible than k-means; it is still limited to elliptical components"
      ],
      "lessons": [
        "m05-l04"
      ]
    },
    "1401-057": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "Each class is made of two straight streaks: the + class is a horizontal streak plus a rising diagonal streak; the circle class a rising diagonal streak plus a horizontal streak",
        "Two streaks per class need two Gaussian components per class",
        "A diagonal streak means the two features are correlated inside that component, which needs a non-zero off-diagonal covariance: a full (arbitrary) covariance matrix",
        "So each class needs two components with full covariance: D"
      ],
      "model": "<p><strong>D, two components with arbitrary (full) covariance, is correct.</strong> Look at each class separately. The + class is a horizontal streak at \\(X_2 \\approx 3\\) for \\(X_1\\) from about 0.4 to 2.5, which then bends into a streak rising from about (2.6, 3.2) to (4.1, 4.5). The circle class is a streak rising from about (0.7, 0) to (2.4, 2.0), which then bends into a horizontal streak at \\(X_2 \\approx 2.1\\). Each class is therefore L-shaped, made of two straight pieces.</p>\n<ul>\n<li><strong>How many components?</strong> One Gaussian is one ellipse; it cannot follow a bend. Two pieces need two components.</li>\n<li><strong>Which covariance?</strong> A diagonal covariance matrix gives only ellipses aligned with the axes. The horizontal piece fits that, but the rising piece has \\(X_1\\) and \\(X_2\\) increasing together, a strong correlation, which needs a non-zero off-diagonal entry: a full covariance matrix.</li>\n</ul>\n<p>A seeded rebuild of the figure confirms this: for both classes, BIC (lower is better) ranked the options 2 full (best) &lt; 2 diagonal &lt; 1 full &lt; 1 diagonal; for the + class the values were −0.2, 156, 216 and 346.</p>\n<p><strong>A</strong> and <strong>B</strong> one component, of either kind, cannot follow the bend. <strong>C</strong> two diagonal components can place one ellipse on each piece, but the rising piece would be covered by a wide axis-aligned ellipse that spills into empty space and towards the other class, so the class density, and the classifier built from it, is poor there.</p>",
      "mistakes": [
        "Choosing C because the horizontal piece is axis-aligned; the rising piece is not",
        "Counting the classes (two) instead of the pieces inside each class"
      ],
      "lessons": [
        "m05-l04"
      ]
    },
    "1401-058": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "The whole cloud stretches from bottom-left to top-right, so PC1 (maximum variance) points along that 45-degree line",
        "The two classes sit side by side across that line (open circles upper-left, filled points lower-right)",
        "LDA chooses the direction that separates the class means relative to the within-class spread: across the long axis, about 135 degrees",
        "Figure B shows PCA pointing up-right and LDA pointing up-left"
      ],
      "model": "<p><strong>B is correct.</strong> Read the scatter plot first. The whole data cloud is a long band rising from bottom-left to top-right. Inside it, the open circles lie on the upper-left side of the band and the filled points on the lower-right side, all along its length.</p>\n<ul>\n<li><strong>PCA</strong> ignores the labels and picks the direction of greatest total variance: along the band, the 45° line (up and to the right).</li>\n<li><strong>LDA</strong> uses the labels and maximises \\(\\dfrac{w^\\top S_B w}{w^\\top S_W w}\\): the gap between the class means divided by the spread inside each class. Along the band both classes spread widely and their means project to almost the same place. Across the band the classes are thin and their means are apart. So LDA points across the band, about 135° (up and to the left).</li>\n</ul>\n<p>A seeded rebuild of this layout gives PC1 at 44.7° and the LDA direction at 135.0°. Figure B (top left) shows exactly that: PCA up-right, LDA up-left. <strong>A</strong> swaps the two labels. <strong>C</strong> and <strong>D</strong> draw PCA and LDA parallel to each other, which would mean the separating direction is also the direction of greatest spread; here they are perpendicular. (The circles drawn around option B on the scanned paper are handwritten marks, not part of the question.)</p>",
      "mistakes": [
        "Assuming the first PCA direction also separates the classes best",
        "Choosing A by remembering that the two directions are perpendicular but swapping which is which"
      ],
      "lessons": [
        "m05-l05"
      ]
    },
    "1402-073": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "One class lies on the line y = 2 and the other on y = 1, both spread along x",
        "All within-class spread is horizontal; the classes differ only vertically",
        "LDA maximises between-class spread over within-class spread, so it projects onto the vertical direction, where each class collapses to one value and the two values differ",
        "PCA would pick the horizontal direction (largest total spread), which does not separate the classes at all"
      ],
      "model": "<p><strong>A, vertical, is correct.</strong> The triangles lie on the horizontal line \\(y = 2\\) and the circles on \\(y = 1\\), each spread out along \\(x\\). LDA looks for the direction \\(w\\) that maximises (spread of the class means along \\(w\\)) divided by (spread inside the classes along \\(w\\)). Project onto the vertical direction: every triangle lands at 2 and every circle at 1, so the within-class spread is zero and the class means are 1 apart, the best possible separation. Project onto the horizontal direction instead: both classes cover the same range of \\(x\\), the class means coincide, and the ratio is about zero. For two classes \\(w \\propto S_W^{-1}(\\mu_1 - \\mu_2)\\), and \\(\\mu_1 - \\mu_2 = (\\approx 0, 1)\\) points straight up. A seeded rebuild gives the LDA direction at 89.9° (and PC1 at 0.3°, horizontal).</p>\n<p><strong>C</strong>, horizontal, is what <em>PCA</em> would give, because the largest total spread is along \\(x\\). <strong>B</strong> and <strong>D</strong> (45° and 135°) mix the useless horizontal direction into the useful vertical one and separate the classes less well.</p>\n<p>Note: the projection <em>line</em> is vertical. The decision boundary that LDA would then draw between the classes is perpendicular to it, the horizontal line \\(y = 1.5\\). Do not confuse the two.</p>",
      "mistakes": [
        "Answering horizontal by confusing the LDA direction with the decision boundary (y = 1.5)",
        "Answering horizontal by applying PCA's rule (largest spread)"
      ],
      "lessons": [
        "m05-l05"
      ]
    },
    "1401-061": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "LDA's directions are the eigenvectors of S_W^-1 S_B with non-zero eigenvalues",
        "S_B is built from c class means around the overall mean, so its rank is at most c - 1",
        "So LDA gives at most c - 1 dimensions (and never more than d); with two classes it gives exactly one line",
        "The minimum is 1: one discriminant direction is always available"
      ],
      "model": "<p><strong>A is correct: minimum 1, maximum \\(c - 1\\).</strong> Fisher LDA finds directions that maximise between-class scatter \\(S_B\\) relative to within-class scatter \\(S_W\\); they are the eigenvectors of \\(S_W^{-1} S_B\\) with non-zero eigenvalues. \\(S_B = \\sum_k n_k (\\mu_k - \\mu)(\\mu_k - \\mu)^\\top\\) is a sum of \\(c\\) rank-one matrices, but the deviations \\(\\mu_k - \\mu\\) are tied together (their weighted sum is zero), so only \\(c - 1\\) of them are independent and \\(\\operatorname{rank}(S_B) \\le c - 1\\). Hence at most \\(c - 1\\) useful directions, and of course never more than the \\(d\\) original features: \\(\\min(c - 1, d)\\). The lower limit is 1, because at least one direction separates two or more class means. Two classes give a single line; three classes at most a plane. Running scikit-learn's LDA confirms it: 2 classes in 10 features give 1 dimension, 3 classes give 2, 5 classes in 40 features give 4, and 6 classes in 3 features give 3 (capped by \\(d\\)).</p>\n<p><strong>B</strong> and <strong>D</strong> put \\(c - 1\\) or \\(d - 1\\) as the <em>minimum</em>, but you can always keep just one discriminant. <strong>C</strong> uses \\(d - 1\\) as the maximum, which ignores the rank limit set by the number of classes: 2 classes in 100 features still give only one LDA direction.</p>\n<p>The exam's options assume the usual case \\(c - 1 \\le d\\); strictly, the maximum is \\(\\min(c - 1, d)\\).</p>",
      "mistakes": [
        "Confusing LDA's limit (c - 1) with PCA's (up to d)",
        "Taking c - 1 as a fixed output size; any number from 1 to c - 1 can be kept"
      ],
      "lessons": [
        "m05-l05"
      ]
    }
  }
});
