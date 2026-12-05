AIM.registerModule({
  "id": "m07",
  "title": "Neural networks and deep learning fundamentals",
  "summary": "How a neural network turns patient data into a prediction, and how it learns: neurons and multilayer perceptrons, activation functions, output layers and loss functions, backpropagation worked by hand, optimizers (SGD, momentum, RMSProp, Adam), vanishing and exploding gradients with weight initialization, and the regularization toolkit (dropout, batch normalization, early stopping, data augmentation, L1/L2). This is one of the most examined modules: the same dozen ideas (sigmoid gradients, zero initialization, linear layers collapsing, dropout for a 100%-train/42%-test gap) return almost every year.",
  "objectives": [
    "Compute a neuron's and a small MLP's forward pass by hand, including the classic XOR network, and count weights and biases and give weight-matrix shapes",
    "Explain why a network with only linear activations collapses to a single linear layer, and spot whether a strange-looking function is a valid nonlinear activation",
    "Choose the output activation and loss for binary, multiclass and regression problems, and explain why cross-entropy trains a sigmoid output faster than MSE",
    "Carry out one full backpropagation step with numbers and explain why a gradient passing through a sigmoid shrinks but keeps its sign",
    "Describe SGD, mini-batches, epochs, momentum, AdaGrad, RMSProp and Adam, and say which use the first and second moments of the gradient",
    "Explain vanishing and exploding gradients, their remedies (ReLU, careful initialization, batch normalization, gradient clipping), and why zero or constant initialization fails",
    "Pick the right remedy from a training/test error pattern: dropout, augmentation, early stopping or L1/L2 for overfitting; a bigger model or less regularization for underfitting",
    "State what batch normalization computes, how it behaves at test time, and why it speeds training and mildly regularizes"
  ],
  "lessons": [
    {
      "id": "m07-l01",
      "title": "Neurons, perceptrons and the multilayer perceptron",
      "minutes": 40,
      "topics": [
        "DL-01"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Four past questions: run the textbook XOR network forward (1403-091), give the shape of a weight matrix (1403-098), choose the network that can draw a triangular class region (1404-082) and say which data an MLP suits (1404-105, tabular EHR data). Essentials: a neuron computes \\(z = \\mathbf{w}^\\top\\mathbf{x} + b\\) and then \\(a = f(z)\\); a dense layer from \\(n_{\\text{in}}\\) to \\(n_{\\text{out}}\\) units has \\(n_{\\text{in}} \\times n_{\\text{out}}\\) weights plus \\(n_{\\text{out}}\\) biases. Tiny example: in a 17 → 25 → 10 network the hidden-to-output matrix is 25×10, and the whole network has 710 parameters. Common trap: leaving out the ReLU in the XOR network, which makes the output for (0, 0) equal 2 instead of 0.</p>\n<p><strong>Lab, 3 minutes.</strong> In the neuron lab below, set the lactate weight to 0: \\(z\\) falls from 0.45 to −0.35 and the sigmoid output from 0.611 to 0.413. Then, in the playground, choose XOR with 0 hidden layers and train: the training loss stays near 0.68 (one straight line cannot separate XOR). Switch to 1 hidden layer and train again: the loss keeps falling (about 0.41 by epoch 300).</p>\n</div>\n<p>A neural network is built from one tiny unit repeated thousands of times. If you can compute one unit by hand, you can compute the exam's XOR network, count its parameters and say which architecture can draw a given decision boundary. That is exactly what four past questions ask.</p>\n\n<div class=\"callout clinical\">\n<p>Think of an early-warning score. Each vital sign gets a weight, the weighted points are added, and above a threshold you call the rapid response team. A single artificial neuron is that score: a weighted sum of inputs plus an offset, passed through a function that decides how strongly to \"fire\". A network stacks many such scores, so that later scores are computed from earlier ones.</p>\n</div>\n\n<h2>One neuron</h2>\n<p>A neuron receives inputs \\(x_1, \\dots, x_d\\) (for example lactate, heart rate and age, standardized), multiplies each by a <span class=\"term\" data-term=\"Weight\">weight</span>, adds a <span class=\"term\" data-term=\"Bias\">bias</span>, and applies an <span class=\"term\" data-term=\"Activation function\">activation function</span> \\(f\\):</p>\n<div class=\"callout math\">\n\\[ z = w_1 x_1 + w_2 x_2 + \\dots + w_d x_d + b = \\mathbf{w}^\\top \\mathbf{x} + b, \\qquad a = f(z) \\]\n<p>\\(z\\) is the pre-activation (the \"score\"), \\(a\\) the output. With \\(f\\) = sigmoid, \\(a = 1/(1 + e^{-z})\\) and the neuron is exactly logistic regression. With \\(f\\) = a step function (output 1 if \\(z > 0\\), else 0) it is Rosenblatt's <span class=\"term\" data-term=\"Perceptron\">perceptron</span>.</p>\n</div>\n<div class=\"widget\" data-widget=\"neuron\"></div>\n\n<h3>A perceptron draws one straight line</h3>\n<p>The set of points where \\(z = 0\\) is a line (in 2D), a plane (3D) or a hyperplane (more dimensions). A single neuron with a threshold therefore separates the input space into two half-spaces. It can learn AND and OR, but not <span class=\"term\" data-term=\"XOR\">XOR</span> (output 1 when exactly one input is 1), because no single straight line puts (0,1) and (1,0) on one side and (0,0) and (1,1) on the other.</p>\n<div class=\"callout example\">\n<p><strong>AND with one neuron.</strong> Take \\(w_1 = w_2 = 1\\), \\(b = -1.5\\), step activation. Inputs (0,0): \\(z = -1.5 \\to 0\\). (1,0) and (0,1): \\(z = -0.5 \\to 0\\). (1,1): \\(z = 0.5 \\to 1\\). That is AND. With \\(b = -0.5\\) the same neuron gives OR. These building blocks reappear as the \"AND output\" in the architecture question below.</p>\n</div>\n\n<h2>Layers: the multilayer perceptron</h2>\n<p>A <span class=\"term\" data-term=\"MLP\">multilayer perceptron</span> (MLP) has an input layer (the features, no computation), one or more hidden layers of neurons, and an output layer. Every neuron in a layer connects to every neuron in the next layer (fully connected or \"dense\"). A layer is computed all at once with a matrix:</p>\n<div class=\"callout math\">\n\\[ \\mathbf{h} = f\\!\\left(W^{[1]} \\mathbf{x} + \\mathbf{b}^{[1]}\\right), \\qquad \\hat{y} = g\\!\\left(W^{[2]} \\mathbf{h} + \\mathbf{b}^{[2]}\\right) \\]\n<p>If a layer has \\(n_{\\text{in}}\\) inputs and \\(n_{\\text{out}}\\) neurons, its weight matrix has \\(n_{\\text{in}} \\times n_{\\text{out}}\\) entries. Written to multiply a column vector it is \\(n_{\\text{out}} \\times n_{\\text{in}}\\); written as \\(\\mathbf{x} W\\) with a row vector of inputs (the convention in most code and in the exam) it is \\(n_{\\text{in}} \\times n_{\\text{out}}\\). It has \\(n_{\\text{out}}\\) biases. Parameters of a dense layer: \\(n_{\\text{in}} \\cdot n_{\\text{out}} + n_{\\text{out}}\\).</p>\n</div>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 260\" role=\"img\" aria-label=\"A 3-4-2 multilayer perceptron with input, hidden and output layers\">\n  <g fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\">\n    <line x1=\"110\" y1=\"70\" x2=\"320\" y2=\"45\"/><line x1=\"110\" y1=\"70\" x2=\"320\" y2=\"105\"/><line x1=\"110\" y1=\"70\" x2=\"320\" y2=\"165\"/><line x1=\"110\" y1=\"70\" x2=\"320\" y2=\"225\"/>\n    <line x1=\"110\" y1=\"135\" x2=\"320\" y2=\"45\"/><line x1=\"110\" y1=\"135\" x2=\"320\" y2=\"105\"/><line x1=\"110\" y1=\"135\" x2=\"320\" y2=\"165\"/><line x1=\"110\" y1=\"135\" x2=\"320\" y2=\"225\"/>\n    <line x1=\"110\" y1=\"200\" x2=\"320\" y2=\"45\"/><line x1=\"110\" y1=\"200\" x2=\"320\" y2=\"105\"/><line x1=\"110\" y1=\"200\" x2=\"320\" y2=\"165\"/><line x1=\"110\" y1=\"200\" x2=\"320\" y2=\"225\"/>\n    <line x1=\"320\" y1=\"45\" x2=\"530\" y2=\"100\"/><line x1=\"320\" y1=\"105\" x2=\"530\" y2=\"100\"/><line x1=\"320\" y1=\"165\" x2=\"530\" y2=\"100\"/><line x1=\"320\" y1=\"225\" x2=\"530\" y2=\"100\"/>\n    <line x1=\"320\" y1=\"45\" x2=\"530\" y2=\"170\"/><line x1=\"320\" y1=\"105\" x2=\"530\" y2=\"170\"/><line x1=\"320\" y1=\"165\" x2=\"530\" y2=\"170\"/><line x1=\"320\" y1=\"225\" x2=\"530\" y2=\"170\"/>\n  </g>\n  <g stroke=\"var(--accent)\" stroke-width=\"2\" fill=\"var(--surface)\">\n    <circle cx=\"110\" cy=\"70\" r=\"18\"/><circle cx=\"110\" cy=\"135\" r=\"18\"/><circle cx=\"110\" cy=\"200\" r=\"18\"/>\n    <circle cx=\"320\" cy=\"45\" r=\"18\"/><circle cx=\"320\" cy=\"105\" r=\"18\"/><circle cx=\"320\" cy=\"165\" r=\"18\"/><circle cx=\"320\" cy=\"225\" r=\"18\"/>\n    <circle cx=\"530\" cy=\"100\" r=\"18\"/><circle cx=\"530\" cy=\"170\" r=\"18\"/>\n  </g>\n  <text x=\"110\" y=\"250\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">input (3 features)</text>\n  <text x=\"320\" y=\"20\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">hidden (4 neurons)</text>\n  <text x=\"530\" y=\"215\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">output (2)</text>\n  <text x=\"215\" y=\"250\" text-anchor=\"middle\" font-size=\"12\" fill=\"var(--muted)\">3×4 = 12 weights + 4 biases</text>\n  <text x=\"440\" y=\"250\" text-anchor=\"middle\" font-size=\"12\" fill=\"var(--muted)\">4×2 = 8 weights + 2 biases</text>\n</svg>\n<figcaption>A 3-4-2 MLP. Each line is one weight; each hidden and output neuron also has one bias. Total parameters: 12 + 4 + 8 + 2 = 26.</figcaption>\n</figure>\n\n<div class=\"callout example\">\n<p><strong>Counting parameters (exam pattern).</strong> An MLP with 17 inputs, 25 hidden neurons and 10 outputs. Input-to-hidden weights: \\(17 \\times 25 = 425\\), plus 25 biases. Hidden-to-output weights: a \\(25 \\times 10\\) matrix (250 weights), plus 10 biases. Total \\(425 + 25 + 250 + 10 = 710\\) parameters. The hidden-to-output matrix is \\(25 \\times 10\\) in the \"rows = inputs of the layer, columns = its neurons\" convention.</p>\n<p><strong>Two linear networks.</strong> Network A connects 100 units directly to 100 units: \\(100 \\times 100 = 10{,}000\\) weights. Network B goes 100 → 10 → 100: \\(100 \\times 10 + 10 \\times 100 = 2{,}000\\) weights. The \"bottleneck\" network B has five times fewer weights, so backpropagation through it also takes fewer multiplications.</p>\n</div>\n\n<h2>XOR by hand: why the hidden layer matters</h2>\n<p>The textbook network (Goodfellow, Bengio and Courville, <em>Deep Learning</em>, 2016, section 6.1) solves XOR with two ReLU hidden units. ReLU means \\(\\max(0, z)\\).</p>\n<div class=\"callout example\">\n<p>Weights into the hidden layer \\(W = \\begin{bmatrix}1 & 1\\\\ 1 & 1\\end{bmatrix}\\), hidden biases \\((0, -1)\\), output weights \\((1, -2)\\), output bias 0. So \\(h_1 = \\max(0, x_1 + x_2)\\), \\(h_2 = \\max(0, x_1 + x_2 - 1)\\), \\(y = h_1 - 2h_2\\).</p>\n<table class=\"data\">\n<thead><tr><th>\\(x_1, x_2\\)</th><th class=\"num\">\\(x_1 + x_2\\)</th><th class=\"num\">pre-activations \\((z_1, z_2)\\)</th><th class=\"num\">ReLU \\((h_1, h_2)\\)</th><th class=\"num\">\\(y = h_1 - 2h_2\\)</th></tr></thead>\n<tbody>\n<tr><td>0, 0</td><td class=\"num\">0</td><td class=\"num\">(0, −1)</td><td class=\"num\">(0, 0)</td><td class=\"num\">0</td></tr>\n<tr><td>1, 0</td><td class=\"num\">1</td><td class=\"num\">(1, 0)</td><td class=\"num\">(1, 0)</td><td class=\"num\">1</td></tr>\n<tr><td>0, 1</td><td class=\"num\">1</td><td class=\"num\">(1, 0)</td><td class=\"num\">(1, 0)</td><td class=\"num\">1</td></tr>\n<tr><td>1, 1</td><td class=\"num\">2</td><td class=\"num\">(2, 1)</td><td class=\"num\">(2, 1)</td><td class=\"num\">0</td></tr>\n</tbody>\n</table>\n<p>Output \\((0, 1, 1, 0)\\): exactly XOR. The step that does the work is in the first row: the ReLU turns \\(-1\\) into 0. Without the ReLU (purely linear) that row would give \\(0 - 2 \\times (-1) = 2\\) and the network would fail.</p>\n</div>\n<div class=\"widget\" data-widget=\"nn-playground\" data-opts='{\"dataset\": \"xor\"}'></div>\n\n<h2>Which architecture can draw this boundary?</h2>\n<p>Each hidden neuron with a threshold-like activation contributes one straight line. An output neuron then combines the half-planes: with all weights 1 and bias \\(-(k - 0.5)\\) for \\(k\\) hidden units it fires only when all \\(k\\) say \"yes\" (an AND, giving a convex region such as a triangle); with bias \\(-0.5\\) it fires when any one says yes (an OR, giving a union of half-planes).</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 230\" role=\"img\" aria-label=\"A triangle of class-1 points bounded by three lines, implemented by three hidden neurons and an AND output\">\n  <rect x=\"20\" y=\"10\" width=\"260\" height=\"210\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/>\n  <line x1=\"40\" y1=\"215\" x2=\"170\" y2=\"15\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <line x1=\"150\" y1=\"20\" x2=\"215\" y2=\"215\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <line x1=\"25\" y1=\"170\" x2=\"275\" y2=\"120\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <g font-size=\"14\" fill=\"var(--exam)\" font-weight=\"700\"><text x=\"120\" y=\"110\">1</text><text x=\"140\" y=\"95\">1</text><text x=\"150\" y=\"125\">1</text><text x=\"125\" y=\"135\">1</text></g>\n  <g font-size=\"14\" fill=\"currentColor\"><text x=\"50\" y=\"60\">0</text><text x=\"230\" y=\"50\">0</text><text x=\"240\" y=\"190\">0</text><text x=\"60\" y=\"200\">0</text><text x=\"150\" y=\"200\">0</text></g>\n  <g fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.4\">\n    <line x1=\"360\" y1=\"70\" x2=\"460\" y2=\"50\"/><line x1=\"360\" y1=\"70\" x2=\"460\" y2=\"115\"/><line x1=\"360\" y1=\"70\" x2=\"460\" y2=\"180\"/>\n    <line x1=\"360\" y1=\"160\" x2=\"460\" y2=\"50\"/><line x1=\"360\" y1=\"160\" x2=\"460\" y2=\"115\"/><line x1=\"360\" y1=\"160\" x2=\"460\" y2=\"180\"/>\n    <line x1=\"460\" y1=\"50\" x2=\"580\" y2=\"115\"/><line x1=\"460\" y1=\"115\" x2=\"580\" y2=\"115\"/><line x1=\"460\" y1=\"180\" x2=\"580\" y2=\"115\"/>\n  </g>\n  <g stroke=\"var(--accent)\" stroke-width=\"2\" fill=\"var(--surface)\">\n    <circle cx=\"360\" cy=\"70\" r=\"15\"/><circle cx=\"360\" cy=\"160\" r=\"15\"/>\n    <circle cx=\"460\" cy=\"50\" r=\"15\"/><circle cx=\"460\" cy=\"115\" r=\"15\"/><circle cx=\"460\" cy=\"180\" r=\"15\"/>\n    <circle cx=\"580\" cy=\"115\" r=\"17\"/>\n  </g>\n  <text x=\"360\" y=\"215\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">2 features</text>\n  <text x=\"460\" y=\"215\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">3 hidden = 3 lines</text>\n  <text x=\"580\" y=\"150\" text-anchor=\"middle\" font-size=\"12\" fill=\"currentColor\">AND output</text>\n</svg>\n<figcaption>Class 1 sits inside a triangle bounded by three lines. Three hidden neurons (one per line) feeding an output neuron that requires all three conditions (an AND) carve out exactly that region. One neuron (one line) or two hidden neurons (two lines, an open wedge) cannot close the triangle.</figcaption>\n</figure>\n\n<h2>What is an MLP good for?</h2>\n<p>An MLP treats its input as a flat vector with no built-in notion of order or neighbourhood. That makes it the natural deep-learning model for <strong>tabular data</strong>, such as rows of an electronic health record (age, creatinine, diagnoses). For images we use convolutional networks (they exploit spatial neighbourhoods and share weights), for physiological signals and sequences recurrent networks or 1D convolutions, and for long text reports transformers (attention handles long-range dependencies). On tabular data gradient-boosted trees are often as good or better, but among neural architectures the MLP is the default.</p>\n<p>Theory supports the MLP's flexibility: the <span class=\"term\" data-term=\"Universal approximation theorem\">universal approximation theorem</span> says one hidden layer with enough nonlinear units can approximate any continuous function on a bounded region as closely as you like. Radial basis function (RBF) networks, whose hidden units respond to distance from a centre with a Gaussian-like bump, have the same property. \"Can approximate\" says nothing about how many units are needed or whether training will find the weights.</p>\n\n<div class=\"callout exam\">\n<p>Four patterns recur. (1) A forward pass through a tiny network given as matrices (the XOR question): compute \\(Wx + b\\), apply ReLU, combine. (2) Weight-matrix shape: the hidden-to-output matrix of a 17-25-10 MLP is 25×10. (3) A figure of a decision region: count the straight edges of the region to get the number of hidden neurons, and use an AND output for a convex region (a triangle needs three hidden neurons). (4) What an MLP is suited for: tabular EHR data.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>The input layer is not a computing layer and has no weights of its own; \"a 2-layer network\" usually means one hidden layer plus the output layer. Do not forget the biases when counting parameters: one per neuron in every non-input layer. And if a forward-pass question does not name the activation but the weights are the textbook XOR weights, it is ReLU.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: why ReLU rather than a step in the XOR network</summary>\n<p>A step function has zero derivative almost everywhere, so gradient descent cannot learn its weights; the perceptron learning rule only works for a single layer. Smooth or piecewise-linear activations (sigmoid, tanh, ReLU) give useful gradients, which is what makes training multilayer networks by backpropagation possible (<a href=\"#/l/m07-l04\">lesson 4</a>).</p>\n</details>\n",
      "keyPoints": [
        "A neuron computes z = w·x + b, then a = f(z); a sigmoid neuron is logistic regression, a step neuron is a perceptron",
        "One neuron draws one line (hyperplane): it can do AND and OR but not XOR; XOR needs a hidden layer",
        "Textbook XOR net: W = [[1,1],[1,1]], biases (0, −1), ReLU, output weights (1, −2) gives (0, 1, 1, 0)",
        "Dense layer parameters = n_in × n_out weights + n_out biases; in a 17-25-10 MLP the hidden-to-output matrix is 25×10 and the total is 710",
        "Each hidden threshold unit adds one line; a triangle region needs 3 hidden units plus an AND output",
        "MLPs suit tabular (EHR) data; CNNs suit images, RNNs/1D-CNNs signals, transformers long text",
        "Universal approximation: one hidden layer with enough units (MLP or RBF) can approximate any continuous function; this says nothing about trainability"
      ],
      "videos": [
        {
          "id": "aircAruvnKk",
          "note": "Core: what neurons, weights, biases and layers compute."
        },
        {
          "id": "II4giR4vOOo",
          "note": "Deep dive: the first half of the MIT lecture covers perceptrons and MLPs."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "An MLP has 8 inputs, one hidden layer of 16 neurons and 3 outputs. How many trainable parameters (weights and biases) does it have?",
          "answer": 195,
          "tolerance": 0,
          "explain": "\\(8 \\times 16 + 16 = 144\\) for the hidden layer and \\(16 \\times 3 + 3 = 51\\) for the output layer: \\(144 + 51 = 195\\)."
        },
        {
          "type": "mcq",
          "q": "In the XOR network with \\(h_1 = \\max(0, x_1 + x_2)\\), \\(h_2 = \\max(0, x_1 + x_2 - 1)\\) and \\(y = h_1 - 2h_2\\), what is the output for input (1, 1)?",
          "options": [
            "2",
            "1",
            "0",
            "−1"
          ],
          "answer": 2,
          "explain": "\\(h_1 = 2\\), \\(h_2 = 1\\), \\(y = 2 - 2 = 0\\)."
        },
        {
          "type": "tf",
          "q": "A single perceptron (one neuron with a step activation) can learn the XOR function if trained long enough.",
          "answer": false,
          "explain": "XOR is not linearly separable and one neuron draws one line. No amount of training fixes that; you need a hidden layer."
        },
        {
          "type": "mcq",
          "q": "Class-1 patients occupy a convex quadrilateral (four straight edges) in a 2-feature plot. Which is the smallest MLP that can represent this region exactly with threshold-like units?",
          "options": [
            "One output neuron, no hidden layer",
            "2 hidden neurons and an OR output",
            "4 hidden neurons and an AND output",
            "4 hidden neurons and an OR output"
          ],
          "answer": 2,
          "explain": "One hidden unit per edge (4 lines); a point is inside only if it is on the inner side of all four lines, which is an AND in the output neuron."
        },
        {
          "type": "mcq",
          "q": "Which data type is a plain MLP most naturally suited to?",
          "options": [
            "Raw chest X-ray pixels",
            "Free-text discharge summaries",
            "Tabular EHR variables (age, creatinine, diagnoses)",
            "Continuous ECG waveforms"
          ],
          "answer": 2,
          "explain": "An MLP has no built-in notion of spatial or temporal neighbourhood, so it fits fixed-length feature vectors such as EHR tables. Images, text and signals have structure that CNNs, transformers and RNNs exploit."
        }
      ],
      "examQuestions": [
        "1403-091",
        "1404-082",
        "1403-098",
        "1404-105"
      ]
    },
    {
      "id": "m07-l02",
      "title": "Activation functions and why nonlinearity matters",
      "minutes": 35,
      "topics": [
        "DL-02"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Six past questions rest on one fact: without a nonlinear activation, any number of layers collapses into a single linear layer (1401-071, 1401-093, 1402-092, 1404-096). Two more ask you to spot a valid activation (1400-090) and to recognise a shifted sigmoid (1401-097). Essentials: \\(W_2(W_1\\mathbf{x} + \\mathbf{b}_1) + \\mathbf{b}_2 = (W_2W_1)\\mathbf{x} + (W_2\\mathbf{b}_1 + \\mathbf{b}_2)\\), which is again one linear layer; ranges are sigmoid (0, 1), tanh (−1, 1) and ReLU [0, ∞). Tiny example: \"\\(\\max(x, 0.1x)\\) for \\(x &lt; 0\\), \\(\\min(x, 0.1x)\\) for \\(x \\ge 0\\)\" equals \\(0.1x\\) on both sides, so it is linear and useless. Common trap: rejecting a function because it is decreasing or flat on one side; only linearity disqualifies an activation.</p>\n<p><strong>Lab, 3 minutes.</strong> In the activations lab, move z to 5. Sigmoid gives 0.99331 with derivative 0.00665; switch to ReLU and it gives 5 with derivative 1. That nearly flat sigmoid tail is the vanishing gradient of lessons 4 and 6.</p>\n</div>\n<p>The activation function is the only thing that stops a deep network from being one big linear regression. Six past questions hinge on that one fact, or on knowing the shape and derivative of the standard activations.</p>\n\n<h2>The standard activations</h2>\n<table class=\"data\">\n<thead><tr><th>Name</th><th>Formula</th><th>Range</th><th>Derivative</th><th>Notes</th></tr></thead>\n<tbody>\n<tr><td><span class=\"term\" data-term=\"Sigmoid\">Sigmoid</span> (logistic)</td><td>\\(\\sigma(z) = \\dfrac{1}{1 + e^{-z}}\\)</td><td>(0, 1)</td><td>\\(\\sigma(z)(1 - \\sigma(z))\\), at most 0.25</td><td>Output reads as a probability; saturates at both ends; not zero-centred</td></tr>\n<tr><td>tanh</td><td>\\(\\tanh(z) = \\dfrac{e^{z} - e^{-z}}{e^{z} + e^{-z}} = 2\\sigma(2z) - 1\\)</td><td>(−1, 1)</td><td>\\(1 - \\tanh^2(z)\\), at most 1</td><td>Zero-centred, but still saturates</td></tr>\n<tr><td><span class=\"term\" data-term=\"ReLU\">ReLU</span></td><td>\\(\\max(0, z)\\)</td><td>[0, ∞)</td><td>1 if \\(z > 0\\), 0 if \\(z < 0\\)</td><td>Cheap; no saturation for \\(z > 0\\); a unit stuck at \\(z < 0\\) \"dies\"</td></tr>\n<tr><td>Leaky ReLU</td><td>\\(\\max(\\alpha z, z)\\), e.g. \\(\\alpha = 0.01\\)</td><td>(−∞, ∞)</td><td>1 or \\(\\alpha\\)</td><td>Never exactly zero gradient</td></tr>\n<tr><td>Softplus</td><td>\\(\\ln(1 + e^{z})\\)</td><td>(0, ∞)</td><td>\\(\\sigma(z)\\)</td><td>Smooth version of ReLU</td></tr>\n<tr><td><span class=\"term\" data-term=\"Softmax\">Softmax</span></td><td>\\(\\dfrac{e^{z_k}}{\\sum_j e^{z_j}}\\)</td><td>(0, 1), sums to 1</td><td>(vector)</td><td>Output layer for multiclass (<a href=\"#/l/m07-l03\">lesson 3</a>)</td></tr>\n</tbody>\n</table>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 660 230\" role=\"img\" aria-label=\"Left: sigmoid, tanh and ReLU curves. Right: their derivatives, with the sigmoid derivative peaking at 0.25\">\n  <g stroke=\"currentColor\" stroke-opacity=\"0.4\" fill=\"none\">\n    <line x1=\"40\" y1=\"120\" x2=\"300\" y2=\"120\"/><line x1=\"170\" y1=\"40\" x2=\"170\" y2=\"200\"/>\n    <line x1=\"360\" y1=\"120\" x2=\"620\" y2=\"120\"/><line x1=\"490\" y1=\"40\" x2=\"490\" y2=\"200\"/>\n    <line x1=\"40\" y1=\"50\" x2=\"300\" y2=\"50\" stroke-dasharray=\"3 4\"/><line x1=\"40\" y1=\"190\" x2=\"300\" y2=\"190\" stroke-dasharray=\"3 4\"/>\n    <line x1=\"360\" y1=\"50\" x2=\"620\" y2=\"50\" stroke-dasharray=\"3 4\"/>\n  </g>\n  <path d=\"M40,118.7 L53,118.1 L66,117.3 L79,116.0 L92,114.2 L105,111.7 L118,108.2 L131,103.8 L144,98.3 L157,91.9 L170,85.0 L183,78.1 L196,71.7 L209,66.2 L222,61.8 L235,58.3 L248,55.8 L261,54.0 L274,52.7 L287,51.9 L300,51.3\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <path d=\"M40,190.0 L53,189.9 L66,189.8 L79,189.5 L92,188.9 L105,187.5 L118,184.5 L131,178.4 L144,166.5 L157,146.6 L170,120.0 L183,93.4 L196,73.5 L209,61.6 L222,55.5 L235,52.5 L248,51.1 L261,50.5 L274,50.2 L287,50.1 L300,50.0\" fill=\"none\" stroke=\"var(--clinical)\" stroke-width=\"2.5\"/>\n  <path d=\"M40,120 L170,120 L202,50\" fill=\"none\" stroke=\"var(--warn)\" stroke-width=\"2.5\"/>\n  <path d=\"M360,118.8 L373,118.2 L386,117.4 L399,116.2 L412,114.7 L425,112.7 L438,110.2 L451,107.5 L464,105.0 L477,103.2 L490,102.5 L503,103.2 L516,105.0 L529,107.5 L542,110.2 L555,112.7 L568,114.7 L581,116.2 L594,117.4 L607,118.2 L620,118.8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"/>\n  <path d=\"M360,119.9 L373,119.8 L386,119.5 L399,119.0 L412,117.7 L425,115.1 L438,109.5 L451,98.6 L464,80.9 L477,60.1 L490,50.0 L503,60.1 L516,80.9 L529,98.6 L542,109.5 L555,115.1 L568,117.7 L581,119.0 L594,119.5 L607,119.8 L620,119.9\" fill=\"none\" stroke=\"var(--clinical)\" stroke-width=\"2.5\"/>\n  <path d=\"M360,121 L490,121 M490,52 L620,52\" fill=\"none\" stroke=\"var(--warn)\" stroke-width=\"2.5\" stroke-dasharray=\"6 4\"/>\n  <text x=\"44\" y=\"44\" font-size=\"12\" fill=\"currentColor\">1</text><text x=\"44\" y=\"205\" font-size=\"12\" fill=\"currentColor\">−1</text>\n  <text x=\"364\" y=\"44\" font-size=\"12\" fill=\"currentColor\">1</text>\n  <text x=\"500\" y=\"98\" font-size=\"12\" fill=\"var(--accent)\">σ′ max 0.25</text>\n  <text x=\"250\" y=\"80\" font-size=\"12\" fill=\"var(--accent)\">sigmoid</text>\n  <text x=\"208\" y=\"45\" font-size=\"12\" fill=\"var(--warn)\">ReLU</text>\n  <text x=\"70\" y=\"180\" font-size=\"12\" fill=\"var(--clinical)\">tanh</text>\n  <text x=\"170\" y=\"222\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">activation f(z), z from −4 to 4</text>\n  <text x=\"490\" y=\"222\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">derivative f′(z)</text>\n</svg>\n<figcaption>Left: sigmoid (blue), tanh (teal) and ReLU (orange). Right: their derivatives. Both S-shaped curves are flat at the ends, so their derivatives fall towards 0 there (saturation); the sigmoid's derivative never exceeds 0.25. ReLU's derivative is exactly 1 for every positive input.</figcaption>\n</figure>\n<div class=\"widget\" data-widget=\"activations\"></div>\n\n<div class=\"callout example\">\n<p><strong>Derivatives with numbers.</strong> At \\(z = 0\\): \\(\\sigma(0) = 0.5\\), so \\(\\sigma'(0) = 0.5 \\times 0.5 = 0.25\\) (the maximum). At \\(z = 2\\): \\(\\sigma(2) = 0.881\\), \\(\\sigma'(2) = 0.881 \\times 0.119 = 0.105\\). At \\(z = 5\\): \\(\\sigma(5) = 0.9933\\), \\(\\sigma'(5) = 0.0066\\): almost no gradient flows through a saturated sigmoid. For tanh, \\(\\tanh'(0) = 1\\) but \\(\\tanh(2) = 0.964\\) gives \\(\\tanh'(2) = 1 - 0.929 = 0.071\\). ReLU at \\(z = 5\\): derivative 1.</p>\n</div>\n\n<h2>Without nonlinearity, depth is useless</h2>\n<p>Suppose every layer used a linear activation \\(f(z) = cz\\) (including the identity, \\(c = 1\\)). Two layers give</p>\n<div class=\"callout math\">\n\\[ \\hat{y} = c\\,W_2\\,(c\\,W_1 \\mathbf{x} + c\\,\\mathbf{b}_1) + c\\,\\mathbf{b}_2 = \\underbrace{c^2 W_2 W_1}_{W'} \\mathbf{x} + \\underbrace{c^2 W_2 \\mathbf{b}_1 + c\\,\\mathbf{b}_2}_{\\mathbf{b}'} \\]\n<p>A product of matrices is just another matrix, so any stack of linear layers equals a single linear layer \\(W'\\mathbf{x} + \\mathbf{b}'\\). The same holds for any linear-plus-constant (\"affine\") activation such as \\(0.9z + 1\\). Whatever \\(c\\) is (positive or negative), the multilayer linear network is no more powerful than one layer: it still draws only straight-line (hyperplane) boundaries, so it cannot solve XOR. A network with no nonlinear activations is a linear (or, with a sigmoid output, logistic) regression.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>A bottleneck makes a linear network weaker, not stronger.</strong> Network A maps 100 units straight to 100 units (a \\(100 \\times 100\\) matrix, 10,000 weights). Network B maps 100 → 10 → 100 with linear activations (2,000 weights). B collapses to the single matrix \\(W_2 W_1\\), whose rank is at most 10: it can only represent 100-to-100 linear maps that pass through a 10-dimensional bottleneck. A can represent any 100-to-100 linear map, including all of B's. So A is <em>more expressive</em> than B, and B has fewer weights, needs fewer operations in backpropagation, and is less prone to overfitting.</p>\n</div>\n\n<h2>Is this a valid activation? Simplify first</h2>\n<p>Exam questions sometimes disguise a linear function as a piecewise one. The test: rewrite each piece for its own range of \\(x\\). If every piece turns out to be the same straight line, the \"activation\" is linear and useless for a real network. Examples (not the exam's own):</p>\n<ul>\n<li>\\(a(x) = \\max(x, 0.5x)\\) for \\(x \\ge 0\\) and \\(\\min(x, 0.5x)\\) for \\(x &lt; 0\\). For \\(x \\ge 0\\), \\(x \\ge 0.5x\\), so \\(a = x\\). For \\(x &lt; 0\\), \\(x &lt; 0.5x\\), so \\(a = x\\). This is the identity: linear, invalid.</li>\n<li>\\(a(x) = \\min(x, 0.3x)\\) for \\(x \\ge 0\\) and \\(\\max(x, 0.3x)\\) for \\(x &lt; 0\\): both pieces give \\(0.3x\\). Linear, invalid.</li>\n<li>\\(a(x) = 2x - 3\\): affine, invalid (collapses as shown above).</li>\n<li>\\(a(x) = -\\max(-1, x)\\): equals \\(1\\) for \\(x \\le -1\\) and \\(-x\\) for \\(x > -1\\). It has a kink, so it is nonlinear and valid, even though it is decreasing (the next layer's weights can absorb the minus sign) and constant on one side, like ReLU.</li>\n</ul>\n<p>A usable activation must be nonlinear and have a useful (non-zero) derivative over a reasonable range; it does not have to be monotonic, bounded or smooth (ReLU has a kink at 0).</p>\n\n<h2>Recognising a sigmoid in disguise</h2>\n<p>\\(f(x) = z + \\dfrac{1}{1 + e^{-ux + v}}\\) is a sigmoid of \\(ux - v\\), shifted up by \\(z\\): \\(u\\) sets the steepness, \\(v/u\\) where the step occurs, \\(z\\) the vertical offset. Its shape is still an S, so it is a (generalised) sigmoid, not a step, ramp or Gaussian.</p>\n\n<div class=\"callout exam\">\n<p>How the exams ask it. (1) \"What do nonlinear activations like ReLU or tanh do?\" They let the network learn nonlinear decision boundaries (not \"outputs always in [0, 1]\": that is only the sigmoid). (2) \"A multilayer network with \\(f(x) = cx\\) versus a single linear layer\": not more powerful, for any \\(c\\). (3) The two linear MLPs (100-100 versus 100-10-100): A is more expressive. (4) \"Which is a valid activation?\": simplify each piecewise option; the disguised ones reduce to \\(x\\) or \\(0.1x\\), while the one with a genuine kink is valid. (5) \"Which is NOT correct?\" items mix true facts about nonlinearity, max pooling and batch normalization with a false one, for example that RNNs with tanh/sigmoid solve vanishing gradients in CNNs (RNNs themselves suffer badly from vanishing gradients; CNN remedies are ReLU, batch normalization and residual connections).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>\"Deeper\" is not automatically \"more expressive\". Depth adds power only through the nonlinearities between layers. Remove them and 50 layers equal one.</p>\n</div>\n\n<div class=\"callout clinical\">\n<p>Why this matters at the bedside: risk often rises nonlinearly (a U-shaped relation of sodium or blood pressure with mortality, or a threshold effect of lactate). A linear model needs you to hand-craft these shapes; the nonlinear activations let a network learn them from data.</p>\n</div>\n",
      "keyPoints": [
        "Sigmoid: range (0,1), derivative σ(1−σ) ≤ 0.25; tanh: range (−1,1), zero-centred, derivative ≤ 1; ReLU: max(0,z), derivative 0 or 1",
        "Any stack of linear (or affine, f = cz + d) layers equals one linear layer: W2W1 is just another matrix, for any c",
        "Without nonlinear activations a deep network is a linear (or logistic) regression and cannot solve XOR",
        "Nonlinear activations let a network learn nonlinear decision boundaries; only sigmoid guarantees outputs in (0,1)",
        "A linear 100-10-100 network has rank ≤ 10, so a direct 100-100 linear layer is more expressive (and has 10,000 vs 2,000 weights)",
        "To check a weird activation, simplify each piecewise branch; if all reduce to one line, it is invalid",
        "z + 1/(1 + e^(−ux+v)) is a shifted, scaled sigmoid"
      ],
      "videos": [
        {
          "id": "m0pIlLfpXWE",
          "note": "Core: what activation functions do and why ReLU is popular."
        },
        {
          "id": "aircAruvnKk",
          "note": "Revisit the sigmoid and ReLU section of the 3Blue1Brown chapter if the shapes are unfamiliar."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "What is the derivative of the sigmoid at \\(z = 0\\)?",
          "answer": 0.25,
          "tolerance": 0.001,
          "explain": "\\(\\sigma(0) = 0.5\\), \\(\\sigma'(0) = 0.5 \\times (1 - 0.5) = 0.25\\), the largest value the sigmoid derivative ever takes."
        },
        {
          "type": "mcq",
          "q": "A 10-layer network uses \\(f(z) = 3z\\) in every layer. Compared with a single linear layer, it is",
          "options": [
            "More expressive, because it is deeper",
            "Equally expressive: it collapses to one linear map",
            "More expressive only because c = 3 > 0",
            "Less expressive, because 3z explodes"
          ],
          "answer": 1,
          "explain": "Products of matrices (times constants) are a single matrix. The sign or size of \\(c\\) does not change this."
        },
        {
          "type": "mcq",
          "q": "Which candidate activation is actually nonlinear? (a) \\(\\max(x, 0.2x)\\) for \\(x \\ge 0\\), \\(\\min(x, 0.2x)\\) for \\(x < 0\\); (b) \\(1.5x - 2\\); (c) \\(\\min(x, 0.5x)\\) for \\(x \\ge 0\\), \\(\\max(x, 0.5x)\\) for \\(x < 0\\); (d) \\(\\min(1, x)\\)",
          "options": [
            "(a)",
            "(b)",
            "(c)",
            "(d)"
          ],
          "answer": 3,
          "explain": "(a) is \\(x\\) on both sides; (b) is affine; (c) is \\(0.5x\\) on both sides. (d) equals \\(x\\) below 1 and 1 above: it has a kink, so it is nonlinear."
        },
        {
          "type": "tf",
          "q": "Every nonlinear activation function produces outputs between 0 and 1.",
          "answer": false,
          "explain": "Only the sigmoid (and softmax) do. tanh gives (−1, 1), ReLU gives [0, ∞), leaky ReLU any real number."
        },
        {
          "type": "mcq",
          "q": "Two linear MLPs: A is 100 → 100 and B is 100 → 10 → 100. Which is true?",
          "options": [
            "A has fewer weights",
            "B is more expressive because it is deeper",
            "A is more expressive",
            "Backpropagation on A needs fewer operations"
          ],
          "answer": 2,
          "explain": "B collapses to a rank-10 linear map; A can represent any 100-to-100 linear map. A has 10,000 weights versus B's 2,000, so backprop on A costs more."
        }
      ],
      "examQuestions": [
        "1400-090",
        "1401-071",
        "1401-093",
        "1401-097",
        "1402-092",
        "1404-096"
      ]
    },
    {
      "id": "m07-l03",
      "title": "Output layers and loss functions",
      "minutes": 30,
      "topics": [
        "DL-05",
        "DL-02"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Four past questions ask you to match the output layer and the loss to the task: sigmoid for tumour present or absent (1402-090), sigmoid with binary cross-entropy for influenza versus other diseases (1404-088), softmax for a multiclass image classifier (1403-095), and cross-entropy instead of MSE to speed up a sigmoid classifier (1401-092). Essentials: yes/no → one sigmoid unit and binary cross-entropy; exactly one of K classes → softmax and cross-entropy; several labels at once → K sigmoids; a number → a linear output and MSE. Tiny example: predicting \\(p = 0.8\\) for a patient who has influenza costs \\(-\\ln 0.8 = 0.223\\); if the patient does not, it costs \\(-\\ln 0.2 = 1.609\\). Common trap: ReLU and tanh cannot give probabilities (ReLU is unbounded and tanh goes down to −1).</p>\n<p><strong>Lab, 3 minutes.</strong> In the logistic lab, press Fit: the log-loss falls from 0.547 to 0.521 and the odds ratio per mmol/L of lactate rises from 1.49 to 2.34. Then set w to 0: the curve goes flat and the odds ratio is exactly 1.</p>\n</div>\n<p>The hidden layers can use almost any nonlinearity, but the output layer must produce the kind of number the task needs, and the loss function must match it. The pairing is a fixed recipe, and the exams test it directly.</p>\n\n<h2>The recipe</h2>\n<table class=\"data\">\n<thead><tr><th>Task</th><th>Clinical example</th><th>Output layer</th><th>Loss</th></tr></thead>\n<tbody>\n<tr><td>Binary classification</td><td>Tumour present (1) or not (0); influenza versus other</td><td>1 unit, <strong>sigmoid</strong> (gives \\(P(y = 1)\\))</td><td><span class=\"term\" data-term=\"Binary cross-entropy\">Binary cross-entropy</span> (log-loss)</td></tr>\n<tr><td>Multiclass, one label per case</td><td>Skin lesion: melanoma / naevus / BCC / SCC</td><td>\\(K\\) units, <strong>softmax</strong> (probabilities summing to 1)</td><td>Categorical <span class=\"term\" data-term=\"Cross-entropy\">cross-entropy</span></td></tr>\n<tr><td>Multi-label (several can be true)</td><td>Chest X-ray: effusion and cardiomegaly and nodule</td><td>\\(K\\) units, a sigmoid on each</td><td>Binary cross-entropy per label</td></tr>\n<tr><td>Regression</td><td>Length of stay, predicted HbA1c</td><td>1 unit, <strong>linear</strong> (identity)</td><td><span class=\"term\" data-term=\"MSE\">Mean squared error</span> (or MAE)</td></tr>\n</tbody>\n</table>\n<p>ReLU and tanh are poor output activations for probabilities: ReLU is unbounded above and gives exactly 0 for every negative score; tanh lies in (−1, 1), not (0, 1).</p>\n\n<h2>Softmax and cross-entropy with numbers</h2>\n<div class=\"callout math\">\n\\[ p_k = \\frac{e^{z_k}}{\\sum_{j=1}^{K} e^{z_j}}, \\qquad L_{\\text{CE}} = -\\sum_{k} y_k \\ln p_k = -\\ln p_{\\text{true class}} \\]\n<p>For two classes, softmax reduces to a sigmoid of the score difference, and cross-entropy becomes binary cross-entropy:</p>\n\\[ L_{\\text{BCE}} = -\\big[\\,y \\ln p + (1 - y)\\ln(1 - p)\\,\\big] \\]\n<p>Mean squared error for regression: \\(L_{\\text{MSE}} = \\frac{1}{n}\\sum_i (y_i - \\hat{y}_i)^2\\).</p>\n</div>\n<div class=\"callout example\">\n<p>A dermatoscopy model outputs scores (logits) \\(z = (2.0,\\ 1.0,\\ 0.1)\\) for melanoma, naevus and BCC. Exponentials: \\(e^{2} = 7.389\\), \\(e^{1} = 2.718\\), \\(e^{0.1} = 1.105\\); sum \\(11.212\\). Softmax: \\(p = (0.659,\\ 0.242,\\ 0.099)\\), which sums to 1. If the lesion truly is melanoma, the loss is \\(-\\ln 0.659 = 0.417\\). Had the model given melanoma only 0.10, the loss would be \\(-\\ln 0.10 = 2.303\\): cross-entropy punishes confident mistakes heavily.</p>\n<p>Binary case: a model says \\(p = 0.8\\) for influenza. If the patient has influenza, \\(L = -\\ln 0.8 = 0.223\\); if not, \\(L = -\\ln 0.2 = 1.609\\).</p>\n</div>\n\n<h2>Why cross-entropy trains a sigmoid output faster than MSE</h2>\n<p>Look at the gradient of the loss with respect to the output neuron's score \\(z\\), where \\(p = \\sigma(z)\\):</p>\n<div class=\"callout math\">\n\\[ \\text{Cross-entropy: } \\frac{\\partial L}{\\partial z} = p - y \\qquad\\qquad \\text{MSE } \\left(\\tfrac{1}{2}(p - y)^2\\right): \\ \\frac{\\partial L}{\\partial z} = (p - y)\\,\\underbrace{p(1 - p)}_{\\sigma'(z)} \\]\n<p>With cross-entropy the \\(\\sigma'(z)\\) factor cancels. With MSE it stays, and it is tiny exactly when the output is saturated.</p>\n</div>\n<div class=\"callout example\">\n<p>A sepsis classifier confidently and wrongly outputs \\(p = 0.01\\) for a patient who has sepsis (\\(y = 1\\)). Cross-entropy gradient: \\(0.01 - 1 = -0.99\\): a strong push to correct. MSE gradient: \\(-0.99 \\times 0.01 \\times 0.99 = -0.0098\\), about 100 times weaker. The network that is most wrong learns slowest under MSE. That is why switching a sigmoid classifier from MSE to cross-entropy usually speeds up training.</p>\n</div>\n<div class=\"widget\" data-widget=\"logistic\"></div>\n\n<div class=\"callout exam\">\n<p>Four past questions: binary tumour classifier on images → sigmoid output; influenza versus other, modelling a probability → sigmoid + binary cross-entropy; the last layer of a multiclass image classifier → softmax; what speeds up training of a sigmoid classification network → cross-entropy instead of MSE. Distractors to reject: batch gradient descent instead of SGD (slower per update), raising the learning rate after every step (diverges), dropping the bias (removes flexibility).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Do not put a softmax on a multi-label problem: softmax forces the probabilities to compete and sum to 1, so a film with both effusion and cardiomegaly cannot get high probability for both. Use independent sigmoids. Conversely, for mutually exclusive classes use softmax, not separate sigmoids.</p>\n</div>\n\n<div class=\"callout clinical\">\n<p>The output is only as useful as its calibration. A sigmoid trained with cross-entropy is the maximum-likelihood fit of a Bernoulli model, so its outputs are designed to behave like risks, which is what you want when the number is shown to a clinician. Calibration still has to be checked on external data (module on evaluation).</p>\n</div>\n",
      "keyPoints": [
        "Binary: 1 sigmoid output + binary cross-entropy; multiclass: softmax + categorical cross-entropy; multi-label: a sigmoid per label; regression: linear output + MSE",
        "Softmax p_k = e^{z_k} / Σ e^{z_j}; logits (2, 1, 0.1) give (0.659, 0.242, 0.099)",
        "Cross-entropy for one case = −ln(probability given to the true class); 0.659 → 0.417, 0.10 → 2.303",
        "With a sigmoid output, ∂CE/∂z = p − y, while ∂MSE/∂z = (p − y)p(1 − p): MSE gradients vanish when the output saturates",
        "Cross-entropy instead of MSE speeds training of sigmoid classifiers",
        "ReLU and tanh are not suitable output activations for a probability"
      ],
      "videos": [
        {
          "id": "6ArSys5qHAU",
          "note": "Core: cross-entropy explained step by step."
        },
        {
          "id": "KpKog-L9veg",
          "note": "Softmax and argmax (StatQuest)."
        },
        {
          "id": "gIx974WtVb4",
          "note": "Deep dive: why cross-entropy rather than MSE, visualised."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "A network classifies retinal photographs into exactly one of four grades of diabetic retinopathy. The output layer should use",
          "options": [
            "Four sigmoids",
            "Softmax over four units",
            "ReLU",
            "One linear unit"
          ],
          "answer": 1,
          "explain": "Mutually exclusive classes: softmax gives four probabilities summing to 1, trained with categorical cross-entropy."
        },
        {
          "type": "numeric",
          "q": "A binary model gives \\(p = 0.25\\) for a patient whose true label is 1. What is the binary cross-entropy loss (natural log)? Give 3 decimals.",
          "answer": 1.386,
          "tolerance": 0.005,
          "explain": "\\(-\\ln 0.25 = \\ln 4 = 1.386\\)."
        },
        {
          "type": "numeric",
          "q": "With a sigmoid output \\(p = 0.9\\) and true label \\(y = 0\\), what is \\(\\partial L/\\partial z\\) for MSE loss \\(\\tfrac12 (p-y)^2\\)? Give 3 decimals.",
          "answer": 0.081,
          "tolerance": 0.001,
          "explain": "\\((p - y)\\,p(1-p) = 0.9 \\times 0.9 \\times 0.1 = 0.081\\). Cross-entropy would give \\(p - y = 0.9\\), eleven times larger."
        },
        {
          "type": "tf",
          "q": "Softmax outputs for a 3-class problem always sum to 1.",
          "answer": true,
          "explain": "Each exponential is divided by the sum of all of them."
        },
        {
          "type": "multi",
          "q": "Which are reasonable choices for a chest X-ray model that flags any combination of 14 findings? (choose all that apply)",
          "options": [
            "14 sigmoid outputs",
            "Softmax over 14 outputs",
            "Binary cross-entropy for each finding",
            "MSE on a single linear output"
          ],
          "answer": [
            0,
            2
          ],
          "explain": "It is multi-label: findings are not mutually exclusive, so each gets its own sigmoid and its own binary cross-entropy."
        }
      ],
      "examQuestions": [
        "1402-090",
        "1403-095",
        "1404-088",
        "1401-092"
      ]
    },
    {
      "id": "m07-l04",
      "title": "Backpropagation by hand",
      "minutes": 45,
      "topics": [
        "DL-03"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Three near-identical questions (1400-092, 1401-078, 1402-100) ask what happens to a gradient passing backwards through a sigmoid: its <strong>magnitude decreases and its sign is unchanged</strong>, because it is multiplied by \\(\\sigma'(z) = \\sigma(z)(1 - \\sigma(z))\\), a positive number no larger than 0.25. A fourth (1401-088) asks the cost of applying one update to a unit with \\(d\\) weights once the gradient is known: \\(O(d)\\). Essentials: \\(\\delta = \\partial L/\\partial z\\); a weight's gradient is the \\(\\delta\\) of the receiving unit times the activation of the sending unit; then \\(w \\leftarrow w - \\eta \\times \\text{gradient}\\). Tiny example: a gradient of −0.8 reaching a sigmoid at \\(z = 0\\) leaves as \\(-0.8 \\times 0.25 = -0.2\\). Common trap: sign flips come from negative weights, never from the sigmoid.</p>\n<p><strong>Lab, 4 minutes.</strong> In the backpropagation lab, press Next step until step 3: the output is 0.751365 and the loss 0.274811. Step 4 shows the output error \\(\\delta_o = (0.751365 - 0.01) \\times 0.1868 = 0.1385\\): the sigmoid slope \\(o(1 - o) = 0.1868\\) kept the sign and made it about five times smaller. Press Apply update and step through again: the loss is now 0.258.</p>\n</div>\n<p>Training means adjusting every weight a little in the direction that lowers the loss. <span class=\"term\" data-term=\"Backpropagation\">Backpropagation</span> is simply the chain rule applied layer by layer from the output back to the input, reusing each layer's result for the layer before it. One worked example with real numbers is worth more than any amount of notation, so this lesson does a full step.</p>\n\n<div class=\"callout clinical\">\n<p>Think of a root-cause analysis after an adverse event. You start with the outcome (the error), then ask how much each step just before it contributed, then how much each step before <em>that</em> contributed through it, and so on back to the beginning. Each person's share of the blame is passed backwards and split according to how strongly they influenced the next step. That is backpropagation.</p>\n</div>\n\n<h2>The chain rule, one link at a time</h2>\n<p>If \\(L\\) depends on \\(a\\), which depends on \\(z\\), which depends on \\(w\\), then</p>\n<div class=\"callout math\">\n\\[ \\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial a}\\cdot\\frac{\\partial a}{\\partial z}\\cdot\\frac{\\partial z}{\\partial w} \\]\n<p>For a layer \\(z = W\\mathbf{a}_{\\text{prev}} + \\mathbf{b}\\), \\(\\mathbf{a} = f(z)\\), define the error signal \\(\\delta = \\partial L / \\partial z\\). Then:</p>\n<ul>\n<li>weight gradient: \\(\\dfrac{\\partial L}{\\partial w_{ij}} = \\delta_i \\cdot a_{\\text{prev},j}\\) (error of the receiving neuron times the activation of the sending one); bias gradient \\(= \\delta_i\\);</li>\n<li>passing back to the previous layer: \\(\\delta_{\\text{prev},j} = \\Big(\\sum_i w_{ij}\\,\\delta_i\\Big)\\cdot f'(z_{\\text{prev},j})\\);</li>\n<li>update: \\(w \\leftarrow w - \\eta\\,\\dfrac{\\partial L}{\\partial w}\\), with learning rate \\(\\eta\\).</li>\n</ul>\n<p>For a sigmoid output with binary cross-entropy, the output error is simply \\(\\delta_{\\text{out}} = \\hat{y} - y\\) (<a href=\"#/l/m07-l03\">lesson 3</a>).</p>\n</div>\n\n<h2>A full step with numbers</h2>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 230\" role=\"img\" aria-label=\"A 2-2-1 network with inputs 1.0 and 0.5, hidden weights and output weights labelled\">\n  <g stroke=\"currentColor\" stroke-opacity=\"0.5\" fill=\"none\">\n    <line x1=\"100\" y1=\"60\" x2=\"320\" y2=\"60\"/><line x1=\"100\" y1=\"60\" x2=\"320\" y2=\"170\"/>\n    <line x1=\"100\" y1=\"170\" x2=\"320\" y2=\"60\"/><line x1=\"100\" y1=\"170\" x2=\"320\" y2=\"170\"/>\n    <line x1=\"320\" y1=\"60\" x2=\"530\" y2=\"115\"/><line x1=\"320\" y1=\"170\" x2=\"530\" y2=\"115\"/>\n  </g>\n  <g stroke=\"var(--accent)\" stroke-width=\"2\" fill=\"var(--surface)\">\n    <circle cx=\"100\" cy=\"60\" r=\"22\"/><circle cx=\"100\" cy=\"170\" r=\"22\"/>\n    <circle cx=\"320\" cy=\"60\" r=\"22\"/><circle cx=\"320\" cy=\"170\" r=\"22\"/>\n    <circle cx=\"530\" cy=\"115\" r=\"22\"/>\n  </g>\n  <g font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">\n    <text x=\"100\" y=\"65\">1.0</text><text x=\"100\" y=\"175\">0.5</text>\n    <text x=\"320\" y=\"65\">h1</text><text x=\"320\" y=\"175\">h2</text><text x=\"530\" y=\"120\">ŷ</text>\n    <text x=\"100\" y=\"215\">x (lactate z, HR z)</text><text x=\"320\" y=\"215\">sigmoid hidden</text><text x=\"530\" y=\"160\">sigmoid output</text>\n  </g>\n  <g font-size=\"12\" fill=\"var(--exam)\">\n    <text x=\"205\" y=\"52\">0.5</text><text x=\"160\" y=\"95\">0.2</text><text x=\"160\" y=\"148\">−0.3</text><text x=\"205\" y=\"185\">0.4</text>\n    <text x=\"430\" y=\"75\">0.6</text><text x=\"430\" y=\"162\">−0.4</text>\n  </g>\n</svg>\n<figcaption>Inputs \\(x = (1.0, 0.5)\\), all biases 0, true label \\(y = 1\\) (sepsis), learning rate \\(\\eta = 0.5\\). Hidden weights: \\(h_1\\) receives 0.5 and −0.3, \\(h_2\\) receives 0.2 and 0.4. Output weights 0.6 and −0.4.</figcaption>\n</figure>\n<div class=\"callout example\">\n<p><strong>1. Forward pass.</strong></p>\n<ul>\n<li>\\(z_1 = 0.5(1.0) + (-0.3)(0.5) = 0.35\\), \\(h_1 = \\sigma(0.35) = 0.5866\\).</li>\n<li>\\(z_2 = 0.2(1.0) + 0.4(0.5) = 0.40\\), \\(h_2 = \\sigma(0.40) = 0.5987\\).</li>\n<li>\\(z_{\\text{out}} = 0.6(0.5866) + (-0.4)(0.5987) = 0.3520 - 0.2395 = 0.1125\\), \\(\\hat{y} = \\sigma(0.1125) = 0.5281\\).</li>\n<li>Loss (binary cross-entropy): \\(L = -\\ln 0.5281 = 0.6385\\).</li>\n</ul>\n<p><strong>2. Output error.</strong> \\(\\delta_{\\text{out}} = \\hat{y} - y = 0.5281 - 1 = -0.4719\\).</p>\n<p><strong>3. Output-layer gradients.</strong> \\(\\partial L/\\partial w_{h_1} = \\delta_{\\text{out}} h_1 = -0.4719 \\times 0.5866 = -0.2768\\); \\(\\partial L/\\partial w_{h_2} = -0.4719 \\times 0.5987 = -0.2825\\); bias gradient \\(-0.4719\\).</p>\n<p><strong>4. Back through the output weights.</strong> Error arriving at \\(h_1\\): \\(0.6 \\times (-0.4719) = -0.2831\\). At \\(h_2\\): \\(-0.4 \\times (-0.4719) = +0.1888\\) (the negative weight flipped the sign).</p>\n<p><strong>5. Back through the sigmoids.</strong> \\(\\sigma'(z_1) = 0.5866 \\times 0.4134 = 0.2425\\), \\(\\sigma'(z_2) = 0.5987 \\times 0.4013 = 0.2403\\). So \\(\\delta_1 = -0.2831 \\times 0.2425 = -0.0687\\) and \\(\\delta_2 = 0.1888 \\times 0.2403 = 0.0454\\). <em>Both shrank about fourfold and kept their signs.</em></p>\n<p><strong>6. Hidden-layer gradients</strong> (\\(\\delta \\times\\) input): for \\(h_1\\): \\((-0.0687)(1.0) = -0.0687\\) and \\((-0.0687)(0.5) = -0.0343\\); for \\(h_2\\): \\(0.0454\\) and \\(0.0227\\).</p>\n<p><strong>7. Update</strong> (\\(w \\leftarrow w - 0.5 \\times \\text{gradient}\\)): output weights \\(0.6 \\to 0.7384\\), \\(-0.4 \\to -0.2587\\), output bias \\(0 \\to 0.2360\\); hidden weights \\(0.5 \\to 0.5343\\), \\(-0.3 \\to -0.2828\\), \\(0.2 \\to 0.1773\\), \\(0.4 \\to 0.3887\\); hidden biases \\(0.0343\\) and \\(-0.0227\\).</p>\n<p><strong>Check.</strong> A new forward pass gives \\(\\hat{y} = 0.6297\\) and \\(L = 0.4624\\): the predicted sepsis risk rose towards the true label and the loss fell from 0.6385.</p>\n</div>\n<div class=\"widget\" data-widget=\"backprop-steps\"></div>\n\n<h2>What the sigmoid does to a gradient</h2>\n<p>Step 5 is the step the exams ask about. Passing backwards through a sigmoid multiplies the gradient by \\(\\sigma'(z) = \\sigma(z)(1 - \\sigma(z))\\), which is always <strong>positive</strong> and at most <strong>0.25</strong>. Therefore:</p>\n<ul>\n<li>the <strong>magnitude decreases</strong> (to at most a quarter, far less if the unit is saturated);</li>\n<li>the <strong>sign is unchanged</strong> (multiplying by a positive number never flips it).</li>\n</ul>\n<p>Signs can flip when the gradient passes through a negative <em>weight</em> (step 4), but never because of the sigmoid itself. Stack many sigmoid layers and the repeated factors of at most 0.25 shrink the gradient geometrically: the vanishing gradient problem (<a href=\"#/l/m07-l06\">lesson 6</a>).</p>\n\n<div class=\"callout math\">\n<p><strong>Cost of one update.</strong> Once the gradient vector \\(g\\) of a single neuron's \\(d\\) weights is known, the update \\(w \\leftarrow w - \\eta g\\) is one multiply and one subtract per weight: \\(O(d)\\) operations, independent of the number of training samples \\(n\\). Computing \\(g\\) over a full batch costs \\(O(nd)\\) for that neuron, but that is a different question. For a whole network, one backward pass costs about the same order as one forward pass (proportional to the number of weights).</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Three near-identical questions (1400, 1401, 1402) ask: \"In backpropagation through a sigmoid, what happens to the gradient?\" Answer every time: <strong>magnitude decreases, sign unchanged</strong>. A fourth asks the cost of one weight update of a single unit given \\(g\\): \\(O(d)\\).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Do not confuse \"the gradient changes sign\" (possible through negative weights) with \"the sigmoid changes the sign\" (impossible: \\(\\sigma' > 0\\)). And do not confuse the cost of applying an update, \\(O(d)\\), with the cost of computing a full-batch gradient, \\(O(nd)\\).</p>\n</div>\n\n<pre class=\"code\"><code class=\"lang-python\">import math\ns = lambda z: 1 / (1 + math.exp(-z))\nx, y, lr = [1.0, 0.5], 1, 0.5\nW1 = [[0.5, -0.3], [0.2, 0.4]]; W2 = [0.6, -0.4]\nz1 = [sum(w * xi for w, xi in zip(row, x)) for row in W1]   # [0.35, 0.40]\nh = [s(z) for z in z1]                                      # [0.5866, 0.5987]\np = s(W2[0] * h[0] + W2[1] * h[1])                          # 0.5281\nd_out = p - y                                               # -0.4719\nd_hid = [W2[i] * d_out * h[i] * (1 - h[i]) for i in range(2)]  # [-0.0687, 0.0454]\n</code></pre>\n",
      "keyPoints": [
        "Backpropagation = chain rule from output to input; δ = ∂L/∂z for each neuron",
        "Weight gradient = δ(receiving neuron) × activation(sending neuron); bias gradient = δ",
        "Sigmoid output + binary cross-entropy: δ_out = ŷ − y",
        "Passing back through a layer: δ_prev = (Σ w·δ) × f′(z_prev)",
        "Through a sigmoid the gradient is multiplied by σ′ ∈ (0, 0.25]: magnitude decreases, sign unchanged",
        "Signs can flip only through negative weights, never through the sigmoid itself",
        "Applying one update to a neuron with d weights, given g, costs O(d)"
      ],
      "videos": [
        {
          "id": "Ilg3gGewQ5U",
          "note": "Core: what backpropagation is doing, intuitively."
        },
        {
          "id": "tIeHLnjs5U8",
          "note": "Deep dive: the chain-rule calculus behind it."
        },
        {
          "id": "wl1myxrtQHQ",
          "note": "If the chain rule itself is rusty, start here."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "A gradient of \\(-0.8\\) flows backwards into a sigmoid unit whose output is 0.9. What leaves the unit (towards its pre-activation)?",
          "options": [
            "−0.072",
            "+0.072",
            "−0.8",
            "−3.2"
          ],
          "answer": 0,
          "explain": "\\(\\sigma' = 0.9 \\times 0.1 = 0.09\\); \\(-0.8 \\times 0.09 = -0.072\\). Smaller in magnitude, same sign."
        },
        {
          "type": "numeric",
          "q": "In the worked example, a second training step would start from \\(\\hat{y} = 0.6297\\). What is the new output error \\(\\delta_{\\text{out}} = \\hat{y} - y\\)? (4 decimals)",
          "answer": -0.3703,
          "tolerance": 0.0005,
          "explain": "\\(0.6297 - 1 = -0.3703\\), smaller than the first step's \\(-0.4719\\) because the prediction improved."
        },
        {
          "type": "tf",
          "q": "Passing backwards through a sigmoid activation can reverse the sign of the gradient.",
          "answer": false,
          "explain": "The sigmoid's derivative is always positive, so it only scales the gradient down. Sign changes come from negative weights."
        },
        {
          "type": "mcq",
          "q": "The gradient \\(g\\) for a neuron with \\(d\\) input weights has already been computed from \\(n\\) training samples. The cost of applying one gradient-descent update to its weights is",
          "options": [
            "O(d)",
            "O(n)",
            "O(nd)",
            "O(nd²)"
          ],
          "answer": 0,
          "explain": "Each of the \\(d\\) weights gets one multiply-and-subtract; \\(n\\) does not enter once \\(g\\) is known."
        },
        {
          "type": "numeric",
          "q": "Hidden neuron output \\(h = 0.6\\), output error \\(\\delta_{\\text{out}} = -0.5\\), learning rate 0.1, current weight from \\(h\\) to the output 0.3. What is the updated weight?",
          "answer": 0.33,
          "tolerance": 0.0005,
          "explain": "Gradient \\(= \\delta_{\\text{out}} \\cdot h = -0.5 \\times 0.6 = -0.3\\). Update: \\(0.3 - 0.1 \\times (-0.3) = 0.33\\)."
        }
      ],
      "examQuestions": [
        "1400-092",
        "1401-078",
        "1402-100",
        "1401-088"
      ]
    },
    {
      "id": "m07-l05",
      "title": "Optimizers: SGD, mini-batches, momentum, RMSProp and Adam",
      "minutes": 40,
      "topics": [
        "DL-04"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Seven past questions: momentum damps oscillations and helps the weights move past shallow local optima (1401-086, 1404-090); plain SGD is the method that is not adaptive (1402-096); Adam is the one that uses the first moment of the gradient (1400-097) and adjusts each parameter's step size automatically, without removing all tuning or guaranteeing the global minimum (1404-112); mini-batch SGD's advantage over full-batch descent is frequent updates (1404-091); and \"a small enough learning rate always finds the global minimum\" is false (1402-087). Essentials: \\(\\theta \\leftarrow \\theta - \\eta\\nabla L\\); momentum averages past gradients (first moment), RMSProp averages squared gradients (second moment), Adam does both. Tiny example: 10,000 scans in mini-batches of 32 give 313 updates per epoch; full-batch descent gives 1. Common trap: calling momentum \"adaptive\"; it still uses one learning rate for every weight.</p>\n<p><strong>Lab, 4 minutes.</strong> In the gradient-descent lab (Elongated bowl, Gradient descent), press Reset and then Step 20 times at learning rates 0.05, 0.18 and 0.21. The loss after 20 steps is about 0.43 (slow crawl), 0.002 (fast, with a zig-zag) and 326 (divergence, because 0.21 is above the limit 2/10 = 0.2). Keep 0.21 and choose Adam: the loss after 20 steps is about 0.14, because Adam scales each direction's step separately.</p>\n</div>\n<p>Backpropagation tells you the gradient; the <span class=\"term\" data-term=\"Optimizer\">optimizer</span> decides how to use it. Seven past questions ask which optimizer does what, which ones are \"adaptive\", which use the first moment of the gradient, and what momentum is for.</p>\n\n<h2>Gradient descent and its batch sizes</h2>\n<div class=\"callout math\">\n\\[ \\theta \\leftarrow \\theta - \\eta \\, \\nabla_\\theta L \\]\n<p>\\(\\theta\\) are all the weights, \\(\\eta\\) is the <span class=\"term\" data-term=\"Learning rate\">learning rate</span>. The three variants differ only in how many training cases are used to estimate \\(\\nabla L\\) for each update:</p>\n<ul>\n<li><strong>Batch (full) gradient descent:</strong> all \\(n\\) cases per update. Accurate gradient, but one update per pass over the data, and the whole dataset must be processed before every step.</li>\n<li><strong><span class=\"term\" data-term=\"SGD\">Stochastic gradient descent</span> (SGD):</strong> one case per update. Very frequent, noisy updates.</li>\n<li><strong>Mini-batch SGD:</strong> \\(B\\) cases (say 32) per update. The usual meaning of \"SGD\" in deep learning: frequent updates, a gradient that is noisy but good enough, and efficient use of GPU parallelism.</li>\n</ul>\n<p>An <span class=\"term\" data-term=\"Epoch\">epoch</span> is one pass through the whole training set; an iteration is one update.</p>\n</div>\n<div class=\"callout example\">\n<p>10,000 CT scans, mini-batch size 32: \\(10{,}000 / 32 = 312.5\\), so 313 iterations (updates) per epoch (the last batch has 16 scans). Twenty epochs = 6,260 updates. Full-batch gradient descent would make only 20 updates in the same 20 passes. The noise in mini-batch gradients also helps jostle the weights out of poor flat regions and sharp minima.</p>\n</div>\n\n<h2>Learning rate</h2>\n<p>Too small: painfully slow progress, and the run may stall on plateaus. Too large: the loss oscillates or explodes. A high constant learning rate is not a way to gain stability; schedules (warm-up, step decay, cosine decay) usually start larger and shrink. On a non-convex loss (every real neural network) even a tiny learning rate does not guarantee the global minimum: gradient descent only follows the local slope and can stop in a local minimum or saddle region.</p>\n<div class=\"widget\" data-widget=\"gradient-descent\" data-opts='{\"surface\": \"long\"}'></div>\n\n<h2>Momentum: a ball rolling downhill</h2>\n<div class=\"callout math\">\n\\[ v_t = \\beta\\, v_{t-1} + (1 - \\beta)\\, g_t, \\qquad \\theta \\leftarrow \\theta - \\eta\\, v_t \\qquad (\\beta \\approx 0.9) \\]\n<p>\\(v_t\\) is an exponentially weighted moving average of past gradients: the <strong>first moment</strong> (mean) of the gradient. Many texts write \\(v_t = \\beta v_{t-1} + g_t\\) instead, which only rescales the step by \\(1/(1 - \\beta)\\).</p>\n</div>\n<div class=\"callout example\">\n<p><strong>Why momentum damps oscillation.</strong> In a long narrow valley the gradient across the valley flips sign every step, while the gradient along the valley floor points the same way every time. With \\(\\beta = 0.9\\):</p>\n<table class=\"data\">\n<thead><tr><th>Step</th><th class=\"num\">across: \\(g = +4, -4, +4, -4\\)</th><th class=\"num\">velocity across</th><th class=\"num\">along: \\(g = 1, 1, 1, 1\\)</th><th class=\"num\">velocity along</th></tr></thead>\n<tbody>\n<tr><td>1</td><td class=\"num\">+4</td><td class=\"num\">0.400</td><td class=\"num\">1</td><td class=\"num\">0.100</td></tr>\n<tr><td>2</td><td class=\"num\">−4</td><td class=\"num\">−0.040</td><td class=\"num\">1</td><td class=\"num\">0.190</td></tr>\n<tr><td>3</td><td class=\"num\">+4</td><td class=\"num\">0.364</td><td class=\"num\">1</td><td class=\"num\">0.271</td></tr>\n<tr><td>4</td><td class=\"num\">−4</td><td class=\"num\">−0.072</td><td class=\"num\">1</td><td class=\"num\">0.344</td></tr>\n</tbody>\n</table>\n<p>The zig-zag component stays about a tenth of its raw size and keeps cancelling, while the consistent component keeps building towards 1. Result: fewer oscillations and faster progress along the valley, and the accumulated velocity can carry the weights through small bumps and shallow local minima.</p>\n</div>\n\n<h2>Adaptive learning rates: AdaGrad, RMSProp, Adam</h2>\n<p>\"Adaptive\" optimizers give <strong>each parameter its own effective step size</strong>, based on the history of its own gradients. Parameters with large or frequent gradients get smaller steps; rarely updated ones get larger steps.</p>\n<div class=\"callout math\">\n<ul>\n<li><strong>AdaGrad:</strong> \\(G_t = G_{t-1} + g_t^2\\), step \\(\\eta\\, g_t / (\\sqrt{G_t} + \\epsilon)\\). The sum only grows, so steps shrink forever.</li>\n<li><strong>RMSProp:</strong> \\(s_t = \\beta s_{t-1} + (1 - \\beta) g_t^2\\) (a moving average of squared gradients, the <strong>second moment</strong>), step \\(\\eta\\, g_t / (\\sqrt{s_t} + \\epsilon)\\).</li>\n<li><strong><span class=\"term\" data-term=\"Adam\">Adam</span></strong> (adaptive moment estimation) = momentum + RMSProp: \\(m_t = \\beta_1 m_{t-1} + (1 - \\beta_1) g_t\\) (first moment), \\(v_t = \\beta_2 v_{t-1} + (1 - \\beta_2) g_t^2\\) (second moment), bias-corrected \\(\\hat m_t = m_t/(1 - \\beta_1^t)\\), \\(\\hat v_t = v_t/(1 - \\beta_2^t)\\), step \\(\\theta \\leftarrow \\theta - \\eta\\, \\hat m_t / (\\sqrt{\\hat v_t} + \\epsilon)\\). Defaults \\(\\eta = 0.001\\), \\(\\beta_1 = 0.9\\), \\(\\beta_2 = 0.999\\), \\(\\epsilon = 10^{-8}\\).</li>\n</ul>\n</div>\n<div class=\"callout example\">\n<p><strong>Adam's first step is the same size for every parameter.</strong> Parameter A has gradient 0.02, parameter B has gradient 200. Step 1 for A: \\(m_1 = 0.1 \\times 0.02 = 0.002\\), \\(\\hat m_1 = 0.002 / 0.1 = 0.02\\); \\(v_1 = 0.001 \\times 0.0004 = 4 \\times 10^{-7}\\), \\(\\hat v_1 = 4\\times10^{-7}/0.001 = 4 \\times 10^{-4}\\), \\(\\sqrt{\\hat v_1} = 0.02\\). Step \\(= 0.001 \\times 0.02 / 0.02 = 0.001\\). For B the same arithmetic gives \\(\\hat m_1 = 200\\), \\(\\sqrt{\\hat v_1} = 200\\), step 0.001. Plain SGD with \\(\\eta = 0.001\\) would have moved A by 0.00002 and B by 0.2, a 10,000-fold difference. Adam divides out the scale of each parameter's gradient.</p>\n</div>\n\n<table class=\"data\">\n<thead><tr><th>Method</th><th>1st moment (mean of g)</th><th>2nd moment (mean of g²)</th><th>Adaptive per parameter?</th></tr></thead>\n<tbody>\n<tr><td>SGD</td><td>no</td><td>no</td><td>no (one global learning rate)</td></tr>\n<tr><td>SGD + momentum</td><td>yes</td><td>no</td><td>no</td></tr>\n<tr><td>AdaGrad</td><td>no</td><td>sum of g²</td><td>yes</td></tr>\n<tr><td>RMSProp</td><td>no</td><td>yes</td><td>yes</td></tr>\n<tr><td>Adam</td><td>yes</td><td>yes</td><td>yes</td></tr>\n</tbody>\n</table>\n<p>Gauss-Newton and Newton's method are second-<em>order</em> methods: they use curvature (second derivatives or an approximation), which is different from the second <em>moment</em> of the gradient.</p>\n\n<div class=\"callout exam\">\n<p>Typical stems and answers. \"Which uses the first-order moment?\" Adam (SGD uses none; RMSProp only the second moment; Gauss-Newton is a curvature method). \"Which is NOT adaptive?\" plain SGD. \"Advantage of momentum?\" damps oscillations and helps the weights move past local optima (not \"fewest hyperparameters\": momentum adds \\(\\beta\\); not \"combines several optimizers\": that describes Adam). \"To converge faster with fewer oscillations on retinal images?\" momentum. \"Main advantage of SGD over batch GD on CT scans?\" frequent updates from small batches. \"Why Adam in medical AI?\" it adjusts the step size for each parameter automatically; it does <em>not</em> remove all hyperparameter tuning and does <em>not</em> guarantee the global minimum. A \"which is FALSE\" item: \"with a small enough learning rate, gradient descent always finds the global minimum\" is false.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Adam is an optimizer, not a regularizer. Switching from SGD to Adam changes how fast and where training converges, but it is not a remedy for overfitting (<a href=\"#/l/m07-l07\">lesson 7</a>). Likewise RMSProp will not close a 100%-train/42%-test gap.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: the batch-size trade-off</summary>\n<p>Larger batches give smoother gradients and better hardware throughput but fewer updates per epoch, and very large batches tend to need learning-rate adjustment and may generalize slightly worse. Small batches give noisier gradients, which acts as a mild regularizer. Batch size also interacts with batch normalization, whose statistics are computed per mini-batch (<a href=\"#/l/m07-l08\">lesson 8</a>).</p>\n</details>\n",
      "keyPoints": [
        "Batch GD uses all n cases per update; SGD one; mini-batch SGD B cases. Epoch = one pass; iterations per epoch = ceil(n/B)",
        "Main advantage of (mini-batch) SGD: many frequent, cheap updates; the noise can also help escape poor regions",
        "Momentum keeps a moving average of gradients (first moment): damps oscillations, speeds progress, helps move past local optima",
        "AdaGrad and RMSProp scale each parameter's step by its squared-gradient history (second moment); they are adaptive",
        "Adam = momentum (first moment) + RMSProp (second moment) + bias correction; defaults η = 0.001, β1 = 0.9, β2 = 0.999",
        "Plain SGD is not adaptive; Gauss-Newton is a second-order (curvature) method, not a moment method",
        "No optimizer or small learning rate guarantees the global minimum of a non-convex loss, and optimizers are not overfitting remedies"
      ],
      "videos": [
        {
          "id": "NE88eqLngkg",
          "note": "Core: momentum, RMSProp, AdaGrad and Adam compared."
        },
        {
          "id": "vMh0zPT0tLI",
          "note": "Stochastic gradient descent clearly explained (StatQuest)."
        },
        {
          "id": "_JB0AO7QxSA",
          "note": "Deep dive: Stanford CS231n lecture on training, optimizers section."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A training set has 5,000 ECGs and the mini-batch size is 64. How many weight updates happen in one epoch?",
          "answer": 79,
          "tolerance": 0,
          "explain": "\\(5000 / 64 = 78.1\\), so 78 full batches plus one partial batch: 79 updates."
        },
        {
          "type": "mcq",
          "q": "Which optimizer keeps moving averages of both the gradient and the squared gradient?",
          "options": [
            "SGD",
            "SGD with momentum",
            "RMSProp",
            "Adam"
          ],
          "answer": 3,
          "explain": "Adam combines momentum's first moment with RMSProp's second moment. Momentum has only the first, RMSProp only the second."
        },
        {
          "type": "numeric",
          "q": "Momentum with \\(v_t = 0.9 v_{t-1} + 0.1 g_t\\), starting at \\(v_0 = 0\\). Gradients are \\(g_1 = 2\\), \\(g_2 = 2\\). What is \\(v_2\\)?",
          "answer": 0.38,
          "tolerance": 0.001,
          "explain": "\\(v_1 = 0.2\\); \\(v_2 = 0.9 \\times 0.2 + 0.1 \\times 2 = 0.18 + 0.2 = 0.38\\)."
        },
        {
          "type": "multi",
          "q": "Which statements about Adam are true? (choose all that apply)",
          "options": [
            "It adapts the step size per parameter",
            "It guarantees the global minimum",
            "It removes the need to choose a learning rate",
            "It uses bias-corrected first and second moment estimates"
          ],
          "answer": [
            0,
            3
          ],
          "explain": "Adam still has a learning rate (and \\(\\beta_1\\), \\(\\beta_2\\)) to tune and no global-optimum guarantee on non-convex losses."
        },
        {
          "type": "tf",
          "q": "With a sufficiently small learning rate, gradient descent always finds the global minimum of a neural network's loss.",
          "answer": false,
          "explain": "Neural network losses are non-convex. A small step size only makes descent stable; it still follows the local slope into whatever basin it starts in."
        }
      ],
      "examQuestions": [
        "1400-097",
        "1401-086",
        "1402-096",
        "1404-090",
        "1404-091",
        "1404-112",
        "1402-087"
      ]
    },
    {
      "id": "m07-l06",
      "title": "Vanishing and exploding gradients, and weight initialization",
      "minutes": 40,
      "topics": [
        "DL-07",
        "DL-02"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Seven past questions: tanh is the activation among the options that causes vanishing gradients (1400-088); leaky ReLU suffers less than sigmoid (1401-074); Xavier's assumptions hold only at the start of training (1401-076, 1401-083); gradient clipping fixes exploding gradients (1401-087); an all-zero sigmoid network outputs 0.5 (1401-090); and zero initialization fails because the neurons stay symmetric (1402-095). Essentials: the gradient reaching an early layer is a product of one factor per layer, so factors below 1 make it vanish and factors above 1 make it explode; \\(\\sigma' \\le 0.25\\) and \\(\\tanh'(z) = 1 - \\tanh^2 z\\). Tiny example: with all weights and biases 0, every unit has \\(z = 0\\), so every sigmoid outputs \\(\\sigma(0) = 0.5\\), whatever the input. Common trap: it is the layers <em>near the input</em> that learn slowest, not the deep ones near the output.</p>\n<p><strong>Lab, 3 minutes.</strong> In the activations lab, choose tanh and move z to 3: the derivative is 0.00987, so a saturated tanh passes on about 1% of the gradient. Then set the sigmoid stack to 10 layers: the best-case gradient factor is \\(0.25^{10} = 9.5 \\times 10^{-7}\\).</p>\n</div>\n<p>Deep networks were hard to train for decades for one arithmetic reason: the gradient reaching the early layers is a <em>product</em> of many factors, one per layer. A product of many numbers below 1 vanishes; a product of many numbers above 1 explodes. Seven past questions test this lesson, especially the \"all weights zero\" trap.</p>\n\n<h2>Why gradients vanish</h2>\n<div class=\"callout math\">\n<p>For a chain of layers, the gradient reaching layer 1 is</p>\n\\[ \\frac{\\partial L}{\\partial z^{[1]}} \\;\\propto\\; \\prod_{l=2}^{L} w^{[l]}\\, f'\\!\\left(z^{[l-1]}\\right) \\]\n<p>With sigmoid, every \\(f'\\) is at most 0.25. Even with weights around 1, ten sigmoid layers multiply the gradient by at most \\(0.25^{10} \\approx 9.5 \\times 10^{-7}\\).</p>\n</div>\n<div class=\"callout example\">\n<table class=\"data\">\n<thead><tr><th>Layers the gradient passes back through</th><th class=\"num\">1</th><th class=\"num\">2</th><th class=\"num\">5</th><th class=\"num\">10</th></tr></thead>\n<tbody>\n<tr><td>Best case with sigmoid (\\(0.25^k\\))</td><td class=\"num\">0.25</td><td class=\"num\">0.0625</td><td class=\"num\">0.00098</td><td class=\"num\">0.00000095</td></tr>\n<tr><td>Typical saturated sigmoid (\\(0.1^k\\))</td><td class=\"num\">0.1</td><td class=\"num\">0.01</td><td class=\"num\">0.00001</td><td class=\"num\">\\(10^{-10}\\)</td></tr>\n<tr><td>ReLU, active units (\\(1^k\\))</td><td class=\"num\">1</td><td class=\"num\">1</td><td class=\"num\">1</td><td class=\"num\">1</td></tr>\n</tbody>\n</table>\n<p>Consequence: the layers <strong>closest to the input learn slowest</strong> (they get the smallest gradients) while the layers near the output keep learning. The early layers stay near their random starting values, and training stalls.</p>\n</div>\n<ul>\n<li><strong>Sigmoid</strong>: worst (derivative ≤ 0.25, saturates on both sides).</li>\n<li><strong>tanh</strong>: derivative up to 1 at zero, so better than sigmoid, but it saturates at both ends, so <em>tanh also causes vanishing gradients</em>.</li>\n<li><strong>ReLU</strong>: derivative exactly 1 for positive inputs, so no shrinkage along active paths (but zero for negative inputs: \"dead\" units).</li>\n<li><strong>Leaky ReLU</strong>: derivative 1 or a small \\(\\alpha\\), never exactly zero: suffers less than sigmoid and avoids dead units.</li>\n</ul>\n<div class=\"widget\" data-widget=\"activations\" data-opts='{\"showDerivatives\": true}'></div>\n\n<h2>Why gradients explode, and gradient clipping</h2>\n<p>If the per-layer factors are above 1 (large weights, long recurrent chains in RNNs), the product grows geometrically: a factor of 1.5 over 20 layers gives \\(1.5^{20} \\approx 3{,}325\\). Updates become huge, the loss jumps to NaN. The standard fix is <span class=\"term\" data-term=\"Gradient clipping\">gradient clipping</span>: if the gradient's norm exceeds a threshold, rescale it down to the threshold.</p>\n<div class=\"callout example\">\n<p>Gradient \\(g = (30, 40)\\), norm \\(\\sqrt{30^2 + 40^2} = 50\\), clipping threshold 5. Scale by \\(5 / 50 = 0.1\\): clipped gradient \\((3, 4)\\), same direction, norm 5.</p>\n</div>\n\n<h2>Remedies at a glance</h2>\n<table class=\"data\">\n<thead><tr><th>Problem</th><th>Remedies</th></tr></thead>\n<tbody>\n<tr><td>Vanishing gradients</td><td>ReLU-family activations; careful initialization (Xavier, He); batch normalization; residual (skip) connections; in RNNs, LSTM or GRU gates</td></tr>\n<tr><td>Exploding gradients</td><td>Gradient clipping; smaller learning rate; careful initialization; batch normalization; LSTM/GRU in RNNs</td></tr>\n</tbody>\n</table>\n<p>Not remedies: oversampling the minority class (an imbalance fix), switching to plain SGD, or increasing the batch size (reduces gradient noise, not the multiplicative blow-up).</p>\n\n<h2>Weight initialization</h2>\n<h3>Zero (or any constant) initialization fails: symmetry</h3>\n<p>If every weight in a layer starts equal, every hidden neuron in that layer computes the same output, receives the same gradient, and receives the same update. They remain identical forever: a layer of 100 neurons behaves like one neuron, and gradient descent searches only a tiny \"symmetric\" corner of the weight space. Random initialization is needed to <strong><span class=\"term\" data-term=\"Symmetry breaking\">break the symmetry</span></strong>. This has nothing to do with overfitting.</p>\n<div class=\"callout example\">\n<p><strong>All-zero weights and biases, sigmoid everywhere, any input \\(\\mathbf{x}\\) of dimension \\(n\\).</strong> Every hidden pre-activation is \\(0 \\cdot \\mathbf{x} + 0 = 0\\), so every hidden output is \\(\\sigma(0) = 0.5\\). The output pre-activation is \\(0 \\times 0.5 + \\dots + 0 = 0\\), so the network outputs \\(\\sigma(0) = 0.5\\) for every patient, whatever the input. On the first backward step the hidden weights receive zero gradient (the error is passed back through output weights that are all 0), and the output weights all receive the identical gradient \\(\\delta_{\\text{out}} \\times 0.5\\). Symmetry is never broken.</p>\n<p>Initializing to a positive constant such as 0.01 fails the same way. Drawing each weight at random from \\(\\{-1, +1\\}\\) does break symmetry, because different neurons get different weight patterns (though the scale is usually too large for wide layers).</p>\n<p>Contrast: logistic regression (a single neuron, convex loss) can safely start from zero; there are no hidden units to be symmetric.</p>\n</div>\n\n<h3>Xavier (Glorot) and He initialization</h3>\n<div class=\"callout math\">\n<p>Draw weights with mean 0 and a variance chosen so the variance of activations (forward) and of gradients (backward) stays roughly constant from layer to layer at the start of training:</p>\n\\[ \\text{Xavier/Glorot (2010): } \\operatorname{Var}(w) = \\frac{2}{n_{\\text{in}} + n_{\\text{out}}} \\ \\ (\\text{or } \\tfrac{1}{n_{\\text{in}}}) \\qquad \\text{He (2015): } \\operatorname{Var}(w) = \\frac{2}{n_{\\text{in}}} \\]\n<p>Xavier was derived for symmetric, tanh-like activations; He initialization doubles the variance to compensate for ReLU zeroing half its inputs. Both apply to convolutional layers too, with \\(n_{\\text{in}} = k \\times k \\times C_{\\text{in}}\\).</p>\n</div>\n<div class=\"callout example\">\n<p>A dense layer with 256 inputs and 128 outputs. Xavier: \\(\\operatorname{Var} = 2/384 = 0.00521\\), standard deviation \\(\\approx 0.072\\). He: \\(\\operatorname{Var} = 2/256 = 0.00781\\), standard deviation \\(\\approx 0.088\\). Compare a naive \\(\\mathcal{N}(0, 1)\\) initialization: each pre-activation would sum 256 terms and have variance about 256 (standard deviation 16), pushing every sigmoid or tanh deep into saturation from the first step.</p>\n</div>\n<p>The derivation assumes independent, zero-mean weights and inputs and activations operating in their near-linear region. Those assumptions hold <strong>only at initialization</strong>: once training starts, weights become correlated with the data and with each other, so Xavier does not keep layer-output variance constant during training. That is part of why batch normalization (<a href=\"#/l/m07-l08\">lesson 8</a>) was invented. Different activations need different initializations (Xavier for tanh/sigmoid, He for ReLU).</p>\n\n<div class=\"callout exam\">\n<p>Exam stems: \"Which activation can cause vanishing gradients?\" tanh (among ReLU, leaky ReLU, softplus, tanh). \"Which is correct about vanishing gradients?\" Leaky ReLU suffers less than sigmoid (tanh is not immune; it is the layers near the input, not the deeper ones, that train slower; Xavier initialization does help). \"Correct about Xavier?\" its assumptions hold only at the start of training (it is not limited to fully connected layers, it sets the variance not the mean, and it is not a logistic-regression technique). \"NOT correct about initialization?\" that Xavier keeps the layer-output variance unchanged during training. \"Fix for exploding gradients?\" gradient clipping. \"Zero weights, sigmoid, what is the output?\" 0.5. \"Why not start with zero weights?\" the symmetry between neurons is never broken, so the network effectively explores a tiny part of the weight space (one stem's option is worded \"because we want symmetry among neurons\": the reasoning in that wording is backwards; we want to <em>break</em> symmetry).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>\"Vanishing gradients make the deep layers train slowly\" sounds right but is the wrong way round: gradients vanish as they travel <em>back</em> towards the input, so the early (shallow) layers train slowest. And a zero-initialized sigmoid network outputs 0.5, not 0.</p>\n</div>\n",
      "keyPoints": [
        "Backprop multiplies one factor w·f′(z) per layer; sigmoid factors ≤ 0.25 give ≤ 0.25^L, so gradients vanish in deep sigmoid nets",
        "Vanishing gradients make the layers nearest the input learn slowest",
        "tanh also saturates and causes vanishing gradients (less than sigmoid); ReLU and leaky ReLU suffer much less",
        "Exploding gradients: per-layer factors > 1 (1.5^20 ≈ 3,325); fix with gradient clipping (rescale g to a maximum norm), smaller learning rate, good initialization",
        "Zero or constant initialization keeps all neurons in a layer identical (symmetry); random initialization breaks it",
        "All-zero weights and biases with sigmoid: every hidden output 0.5 and the network output is σ(0) = 0.5 for any input",
        "Xavier Var(w) = 2/(n_in + n_out) for tanh/sigmoid; He Var(w) = 2/n_in for ReLU; their assumptions hold only at initialization"
      ],
      "videos": [
        {
          "id": "qO_NLVjD6zE",
          "note": "Core: vanishing and exploding gradients explained."
        },
        {
          "id": "ScWTYHQra5E",
          "note": "Deep dive: Xavier (Glorot) and Kaiming He initialization."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A gradient passes back through 4 sigmoid layers whose units all sit at \\(z = 0\\), with all weights equal to 1. By what factor is it multiplied?",
          "answer": 0.0039,
          "tolerance": 0.0001,
          "explain": "Each layer contributes \\(\\sigma'(0) = 0.25\\): \\(0.25^4 = 0.0039\\)."
        },
        {
          "type": "mcq",
          "q": "A fully connected network has all weights and biases set to 0 and uses sigmoid activations everywhere. What does it output for any input?",
          "options": [
            "0",
            "0.5",
            "1",
            "It depends on the input"
          ],
          "answer": 1,
          "explain": "All pre-activations are 0, so every unit, including the output, gives \\(\\sigma(0) = 0.5\\)."
        },
        {
          "type": "numeric",
          "q": "A gradient \\(g = (6, 8)\\) is clipped to a maximum norm of 2. What is the first component of the clipped gradient?",
          "answer": 1.2,
          "tolerance": 0.001,
          "explain": "Norm = 10; scale = 2/10 = 0.2; clipped \\(g = (1.2, 1.6)\\)."
        },
        {
          "type": "tf",
          "q": "Xavier initialization guarantees that each layer's output variance stays the same throughout training.",
          "answer": false,
          "explain": "It sets the variance at initialization under independence assumptions that stop holding once training begins."
        },
        {
          "type": "multi",
          "q": "Which help against vanishing gradients? (choose all that apply)",
          "options": [
            "ReLU or leaky ReLU activations",
            "He or Xavier initialization",
            "Replacing ReLU with sigmoid",
            "Batch normalization"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "Sigmoid makes vanishing worse. ReLU-family activations, sensible initialization and batch normalization (plus residual connections) all help."
        },
        {
          "type": "numeric",
          "q": "He initialization for a ReLU layer with 200 inputs: what is the variance of the weights?",
          "answer": 0.01,
          "tolerance": 0.0001,
          "explain": "\\(2 / n_{\\text{in}} = 2/200 = 0.01\\) (standard deviation 0.1)."
        }
      ],
      "examQuestions": [
        "1400-088",
        "1401-074",
        "1401-076",
        "1401-083",
        "1401-087",
        "1401-090",
        "1402-095"
      ]
    },
    {
      "id": "m07-l07",
      "title": "Overfitting and regularization: dropout, early stopping, augmentation, L1/L2",
      "minutes": 40,
      "topics": [
        "DL-06"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> The most repeated stem in this module: 100% training accuracy and 42% (or 45%) test accuracy; the fix is dropout (1400-098, 1401-075, 1403-094). Related items: Adam instead of SGD (1400-086) and input normalization such as StandardScaler (1402-086) do <em>not</em> reduce overfitting; early stopping improves test accuracy by stopping when validation performance stops improving (1400-099, 1404-093); L1 makes weights sparse (1402-098); dropout regularizes by randomly disabling neurons during training (1404-110); and the three dropout statements in 1401-079 are all false. Essentials: overfitting = low training error, much higher test error; remedies are more data, augmentation, dropout, L1/L2 and early stopping. Tiny example: inverted dropout with keep probability 0.8 turns an activation of 5 into 0 or 6.25; the average is still 5. Common trap: a higher <em>keep</em> probability means <em>less</em> regularization.</p>\n<p><strong>Lab, 3 minutes.</strong> In the overfitting lab, move the polynomial degree from 3 to 15: training error falls from 0.33 to 0.02 while test error jumps from 0.30 to about 8. At degree 15 raise the ridge penalty λ to 0.1: test error drops to about 0.44 without changing the degree. That is what weight penalties and dropout do to an over-flexible network.</p>\n</div>\n<p>The single most repeated question in this module describes a network with <strong>100% training accuracy and 42% (or 45%) test accuracy</strong> and asks what to do. That pattern is overfitting (high variance): the network has memorised the training cases. This lesson is the toolkit, and the list of tempting non-remedies the distractors are built from.</p>\n\n<div class=\"callout clinical\">\n<p>A resident who memorises last year's exam answers scores 100% on those papers and poorly on new cases. The fix is not to study faster (a better optimizer) but to practise on more varied cases (more data, augmentation), to avoid relying on any single cue (dropout), to keep explanations simple (weight penalties), and to stop cramming when practice-exam scores stop improving (early stopping).</p>\n</div>\n\n<h2>Remedies and non-remedies</h2>\n<table class=\"data\">\n<thead><tr><th>Reduces overfitting</th><th>Does not (the usual distractors)</th></tr></thead>\n<tbody>\n<tr><td>More training data; <span class=\"term\" data-term=\"Data augmentation\">data augmentation</span></td><td>Changing the optimizer (Adam, RMSProp, SGD): affects speed of convergence, not generalization as a remedy</td></tr>\n<tr><td><span class=\"term\" data-term=\"Dropout\">Dropout</span></td><td>Switching to sigmoid or tanh activations</td></tr>\n<tr><td>L2 weight decay, L1 penalty</td><td>GANs (generative models; not a standard fix for a train-test gap)</td></tr>\n<tr><td><span class=\"term\" data-term=\"Early stopping\">Early stopping</span></td><td>Input normalization / standardization (StandardScaler): speeds and stabilises training but is not a regularizer</td></tr>\n<tr><td>Smaller network (fewer layers or units)</td><td>Training longer or adding layers (makes it worse)</td></tr>\n<tr><td>Batch normalization (a mild side effect, <a href=\"#/l/m07-l08\">lesson 8</a>)</td><td></td></tr>\n</tbody>\n</table>\n<div class=\"widget\" data-widget=\"fit-overfit\"></div>\n\n<h2>Dropout</h2>\n<p>During training, every forward pass (each mini-batch) independently switches off each hidden unit with probability \\(1 - p\\), where \\(p\\) is the <strong>keep probability</strong>. The dropped units output 0 for that pass. Because any unit might disappear, no unit can rely on a particular partner (\"co-adaptation\"), and the network learns redundant, more robust features. Training with dropout is like training a huge ensemble of thinned sub-networks that share weights; using the full network at test time approximates averaging them.</p>\n<div class=\"callout math\">\n<p><strong>Inverted dropout</strong> (what modern libraries do): during training, keep each activation with probability \\(p\\) and divide the kept ones by \\(p\\):</p>\n\\[ \\tilde{a} = \\frac{m \\cdot a}{p}, \\qquad m \\sim \\text{Bernoulli}(p) \\qquad \\Rightarrow \\qquad \\mathbb{E}[\\tilde{a}] = p \\cdot \\frac{a}{p} = a \\]\n<p>At test time dropout is switched off entirely: all units are used and nothing is rescaled. (The original 2014 formulation instead left training activations unscaled and multiplied the weights by \\(p\\) at test time. Neither version applies \"the inverse of the keep probability\" at test time.)</p>\n</div>\n<div class=\"callout example\">\n<p>Keep probability \\(p = 0.8\\). A layer's activations are \\((2, 4, 6, 8, 10)\\) and the random mask is \\((1, 0, 1, 1, 1)\\). Training output: \\((2, 0, 6, 8, 10) / 0.8 = (2.5,\\ 0,\\ 7.5,\\ 10,\\ 12.5)\\). Averaged over many masks, each unit's expected output equals its original value. At test time the layer simply outputs \\((2, 4, 6, 8, 10)\\).</p>\n</div>\n<ul>\n<li><strong>Higher keep probability → less regularization</strong> (with \\(p = 1\\) nothing is dropped). To fight overfitting, lower \\(p\\); if training error is too high, raise it.</li>\n<li>Dropout zeroes <em>activations</em> temporarily; it does not make the learned weights sparse (that is L1).</li>\n<li>It disables neurons, not a frozen subset of weights, and it does not change the learning rate.</li>\n</ul>\n\n<h2>Early stopping</h2>\n<p>Track the loss on a held-out validation set after every epoch. Training loss keeps falling, but validation loss eventually turns up as the network starts memorising. Stop when validation performance has not improved for a set number of epochs (the \"patience\") and restore the weights from the best epoch.</p>\n<div class=\"callout example\">\n<table class=\"data\">\n<thead><tr><th>Epoch</th><th class=\"num\">1</th><th class=\"num\">2</th><th class=\"num\">3</th><th class=\"num\">4</th><th class=\"num\">5</th><th class=\"num\">6</th><th class=\"num\">7</th><th class=\"num\">8</th></tr></thead>\n<tbody>\n<tr><td>Training loss</td><td class=\"num\">0.60</td><td class=\"num\">0.45</td><td class=\"num\">0.36</td><td class=\"num\">0.29</td><td class=\"num\">0.23</td><td class=\"num\">0.18</td><td class=\"num\">0.14</td><td class=\"num\">0.10</td></tr>\n<tr><td>Validation loss</td><td class=\"num\">0.62</td><td class=\"num\">0.48</td><td class=\"num\">0.41</td><td class=\"num\">0.38</td><td class=\"num\"><strong>0.37</strong></td><td class=\"num\">0.39</td><td class=\"num\">0.42</td><td class=\"num\">0.46</td></tr>\n</tbody>\n</table>\n<p>With patience 3: the best validation loss is at epoch 5; epochs 6, 7 and 8 fail to improve on it, so training stops after epoch 8 and the epoch-5 weights are restored. Training accuracy at the stopping point is <em>lower</em> than if training had continued; test accuracy is <em>higher</em>. The main benefit of early stopping is better test (generalization) performance, not better training accuracy and not escaping local optima.</p>\n</div>\n\n<h2>L2 and L1 weight penalties</h2>\n<div class=\"callout math\">\n\\[ L_{\\text{total}} = L_{\\text{data}} + \\lambda \\sum_j w_j^2 \\quad (\\text{L2, weight decay}) \\qquad L_{\\text{total}} = L_{\\text{data}} + \\lambda \\sum_j |w_j| \\quad (\\text{L1}) \\]\n<p>L2 adds \\(2\\lambda w\\) to each weight's gradient: a pull proportional to the weight, so weights shrink but rarely reach exactly zero. L1 adds \\(\\lambda\\,\\text{sign}(w)\\): a constant-size pull that drives small weights to <strong>exactly zero</strong>, giving <span class=\"term\" data-term=\"Sparsity\">sparse</span> weights (built-in feature selection). In Bayesian terms, L2 is a Gaussian prior on the weights and L1 a Laplace prior; adding any such prior (Bayesian or MAP estimation) restrains overfitting. Increasing \\(\\lambda\\) raises bias and lowers variance; too large a \\(\\lambda\\) causes underfitting.</p>\n</div>\n<div class=\"callout example\">\n<p>A small weight \\(w = 0.002\\), \\(\\lambda = 0.01\\), learning rate 0.1, and suppose the data gradient is zero. L2 step: \\(0.1 \\times 2 \\times 0.01 \\times 0.002 = 0.000004\\), so \\(w\\) barely moves (to 0.001996). L1 step: \\(0.1 \\times 0.01 = 0.001\\), so \\(w\\) goes 0.002 → 0.001 → 0 in two steps. L1 zeroes out small weights; L2 only shrinks them.</p>\n</div>\n\n<h2>Data augmentation</h2>\n<p>Create extra, label-preserving training examples by transforming the ones you have: small rotations, shifts, crops, zooms, brightness and contrast changes, added noise for images; time shifts or amplitude scaling for signals. The network sees more variety and memorises less.</p>\n<div class=\"callout clinical\">\n<p>The transformation must preserve the label in the clinical sense. A left-right flip of a chest radiograph creates an apparent dextrocardia; a strong colour shift can change how a dermatology lesion looks; rotating an ECG lead is meaningless. Augment with changes that real acquisitions actually show.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>\"100% train, 42% test: which reduces the gap?\" Dropout (not GAN, sigmoid, RMSProp or Adam), asked in 1400, 1401 and 1403 with almost identical options. \"Which can NOT reduce overfitting?\" Adam instead of SGD (1400); data normalization such as StandardScaler (1402). \"Main benefit of early stopping?\" better test accuracy. \"Goal of early stopping when predicting diabetes?\" stop when validation performance stops improving. \"Which regularization makes weights sparse?\" L1. \"True about dropout?\" among \"makes weights sparse\", \"at test time apply the inverse keep probability\" and \"higher keep probability means more regularization\", all three are false, so \"none of the above\". \"Dropout regularizes by...?\" randomly disabling neurons during training.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Two classic confusions: (1) the <em>keep</em> probability versus the <em>drop</em> rate (Keras's Dropout(0.2) drops 20%, i.e. keep probability 0.8). (2) Using the test set for early stopping: the stopping point must be chosen on a validation set, or your test score is optimistically biased.</p>\n</div>\n",
      "keyPoints": [
        "100% train / 42% test accuracy = overfitting (high variance); dropout is the textbook answer",
        "Remedies: more data, augmentation, dropout, L1/L2, early stopping, smaller network; non-remedies: changing the optimizer (Adam, RMSProp), sigmoid activation, GANs, input standardization",
        "Dropout randomly disables units during training only; inverted dropout scales kept activations by 1/p in training and does nothing at test time",
        "Higher keep probability = less regularization; dropout does not make weights sparse",
        "Early stopping: stop when validation performance stops improving, restore the best weights; its benefit is better test accuracy",
        "L1 drives weights to exactly zero (sparse, Laplace prior); L2 shrinks them (weight decay, Gaussian prior)",
        "Regularization increases bias and decreases variance; too much causes underfitting"
      ],
      "videos": [
        {
          "id": "KOBmBjlMVAE",
          "note": "Core: overview of techniques for reducing overfitting."
        },
        {
          "id": "vUaevfg_WC0",
          "note": "Deep dive: dropout (first part of the lecture)."
        },
        {
          "id": "Q81RR3yKn30",
          "note": "Refresher on the L2 (ridge) penalty idea."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "A mammography network reaches 99% training accuracy and 61% test accuracy. Which change is most likely to help?",
          "options": [
            "Switch the optimizer from SGD to Adam",
            "Add dropout and data augmentation",
            "Train for twice as many epochs",
            "Add two more hidden layers"
          ],
          "answer": 1,
          "explain": "This is overfitting. Dropout and augmentation are regularizers; the other three either do not target overfitting or make it worse."
        },
        {
          "type": "numeric",
          "q": "Inverted dropout with keep probability 0.5: an activation of 3 survives the mask. What value is passed on during training?",
          "answer": 6,
          "tolerance": 0,
          "explain": "Kept activations are divided by \\(p\\): \\(3 / 0.5 = 6\\). At test time it would pass 3 unchanged."
        },
        {
          "type": "tf",
          "q": "Raising the keep probability in a dropout layer from 0.5 to 0.9 increases regularization.",
          "answer": false,
          "explain": "Fewer units are dropped, so regularization decreases."
        },
        {
          "type": "mcq",
          "q": "Which penalty tends to set many weights exactly to zero?",
          "options": [
            "L1",
            "L2",
            "Dropout",
            "Batch normalization"
          ],
          "answer": 0,
          "explain": "L1's constant-size pull drives small weights to exactly zero; L2 only shrinks them."
        },
        {
          "type": "mcq",
          "q": "Validation loss by epoch: 0.50, 0.42, 0.40, 0.41, 0.43, 0.44. With patience 2, after which epoch does training stop, and which weights are kept?",
          "options": [
            "Stop after epoch 3, keep epoch 3",
            "Stop after epoch 5, keep epoch 3",
            "Stop after epoch 6, keep epoch 6",
            "Stop after epoch 4, keep epoch 4"
          ],
          "answer": 1,
          "explain": "Best is epoch 3 (0.40). Epochs 4 and 5 do not improve, so patience 2 is exhausted after epoch 5; restore epoch 3's weights."
        }
      ],
      "examQuestions": [
        "1400-086",
        "1400-098",
        "1401-075",
        "1403-094",
        "1400-099",
        "1404-093",
        "1401-079",
        "1402-098",
        "1404-110",
        "1402-086"
      ]
    },
    {
      "id": "m07-l08",
      "title": "Batch normalization and diagnosing a network that will not learn",
      "minutes": 40,
      "topics": [
        "DL-06",
        "DL-04"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Batch-normalization questions are \"which statement is correct\": it speeds up training (1400-094), it injects noise because the mean and SD come from the mini-batch (1401-082), it has a mild regularizing effect, strongest for small batches (1401-085), its main benefit is stable, faster training (1404-092) and its stated purpose is reducing internal covariate shift (1404-109). Diagnosis questions: high training error with dropout → increase the keep probability (1401-081); more training data is least likely to lower training error (1401-091); a loss that will not decrease is not fixed by regularization (1402-094); and a big unregularized network usually overfits (1404-087). Essentials: \\(\\hat{x} = (x - \\mu_B)/\\sqrt{\\sigma_B^2 + \\epsilon}\\), then \\(y = \\gamma\\hat{x} + \\beta\\), with the mean taken over the batch for each feature. Tiny example: values 2, 4, 6, 8 have mean 5 and variance 5, so 8 normalizes to \\(3/2.236 = 1.34\\). Common trap: averaging over the features of one case is layer normalization, not batch normalization.</p>\n<p><strong>Lab, 4 minutes.</strong> In the playground at the end of this lesson, choose spiral, 2 hidden layers of 8 tanh neurons, and train for 500 epochs at the default learning rate 0.1: the training loss is still about 0.64 (barely below the starting value). This is a network that \"will not learn\". Raise the learning rate to 1.0, press Reset weights and train for 1,500 epochs: the training loss falls to about 0.02. The fix was the learning rate, not regularization.</p>\n</div>\n<p><span class=\"term\" data-term=\"Batch normalization\">Batch normalization</span> is asked about almost every year, always in \"which statement is correct\" form. The second half of this lesson is the decision recipe for reading training and test error, which several other questions test: what to do when the training error itself is high, or the loss will not go down at all.</p>\n\n<h2>What batch normalization computes</h2>\n<p>Inside the network, the inputs to each layer keep shifting as earlier layers' weights change. Batch normalization (Ioffe and Szegedy, 2015) re-standardizes each unit's values over the current mini-batch, then lets the network rescale them with two learned parameters.</p>\n<div class=\"callout math\">\n<p>For one unit (one feature, or one channel in a CNN), over a mini-batch of \\(m\\) cases \\(x_1, \\dots, x_m\\):</p>\n\\[ \\mu_B = \\frac{1}{m}\\sum_{i} x_i, \\qquad \\sigma_B^2 = \\frac{1}{m}\\sum_i (x_i - \\mu_B)^2, \\qquad \\hat{x}_i = \\frac{x_i - \\mu_B}{\\sqrt{\\sigma_B^2 + \\epsilon}}, \\qquad y_i = \\gamma\\,\\hat{x}_i + \\beta \\]\n<p>The mean and variance are computed <strong>over the examples in the batch, separately for each feature</strong>, not across the features of one example (that is layer normalization). \\(\\gamma\\) and \\(\\beta\\) are learned by backpropagation like any other weights, with whatever gradient-based optimizer trains the rest of the network; they let the layer undo the normalization if that is useful. Given the batch statistics, the transform is affine (shift and scale), not a nonlinearity.</p>\n</div>\n<div class=\"callout example\">\n<p>One hidden unit's values for a mini-batch of four patients: \\((2, 4, 6, 8)\\). Mean \\(\\mu_B = 5\\); variance \\(\\sigma_B^2 = (9 + 1 + 1 + 9)/4 = 5\\); standard deviation \\(2.236\\). Normalized: \\((-1.342,\\ -0.447,\\ 0.447,\\ 1.342)\\), mean 0 and variance 1. With learned \\(\\gamma = 2\\), \\(\\beta = 1\\): \\(y = (-1.683,\\ 0.106,\\ 1.894,\\ 3.683)\\).</p>\n<p><strong>The noise.</strong> Put the same patient (value 6) in a different mini-batch \\((6, 7, 8, 9)\\): now \\(\\mu_B = 7.5\\), \\(\\sigma_B^2 = 1.25\\), and 6 normalizes to \\((6 - 7.5)/1.118 = -1.342\\) instead of \\(+0.447\\). Each case's normalized value depends on which other cases happen to share its batch: batch normalization injects noise into the hidden activations during training. That noise acts as a mild regularizer, stronger when batches are small (their statistics are noisier).</p>\n</div>\n\n<h3>At test time</h3>\n<p>Batch normalization is used at test time, but without batch statistics: during training the layer keeps running averages of \\(\\mu\\) and \\(\\sigma^2\\), and at inference it normalizes with those fixed population estimates. The prediction for a patient then no longer depends on who else is in the batch, and a single case can be scored.</p>\n\n<h3>Why it helps</h3>\n<ul>\n<li>Stabilizes and <strong>speeds up training</strong>: activations stay in a well-scaled range (sigmoids and tanhs do not saturate), so <strong>higher learning rates</strong> are tolerated.</li>\n<li>Makes training <strong>less sensitive to weight initialization</strong> and eases vanishing/exploding gradients.</li>\n<li>Its original stated purpose was to reduce <strong>internal covariate shift</strong> (the drifting distribution of each layer's inputs during training). Later work (Santurkar and colleagues, 2018) argued that the main benefit comes from smoothing the loss landscape; for the exam, \"reduces internal covariate shift\" is the textbook purpose.</li>\n<li>A <strong>mild regularization</strong> side effect from the mini-batch noise (above).</li>\n</ul>\n<p>It is not a form of dropout, does not reduce input dimensions, does not replace nonlinear activations, does not add sparsity, and does not add model capacity.</p>\n<div class=\"callout key\">\n<p><strong>Layer normalization</strong> normalizes across the features of each single example, so it does not depend on the batch at all: its behaviour (and any regularizing effect) does not change with batch size. It is the standard choice in transformers and RNNs.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Correct statements the exams have rewarded: batch normalization speeds up training; it injects noise into hidden activations because the mean and standard deviation are estimated from the mini-batch; it has an implicit regularizing effect, especially for small batches; its main benefit is stabilizing and speeding training by normalizing layer activations per batch; its primary purpose is reducing internal covariate shift. Wrong statements used as distractors: \"another form of dropout\", \"the mean is computed over features\", \"a nonlinear transform\", \"cannot be used at test time\", \"its parameters can only be learned with mini-batch gradient descent\", \"it slows training\", \"layer norm's effect grows with batch size\", \"L2 imposes a Poisson prior\" (it is a Gaussian prior), \"the regularization coefficient has no effect on underfitting\" (too large a coefficient causes it).</p>\n</div>\n\n<h2>Reading the errors: the decision recipe</h2>\n<table class=\"data\">\n<thead><tr><th>Pattern</th><th>Diagnosis</th><th>Try</th><th>Will not help</th></tr></thead>\n<tbody>\n<tr><td>Training error high (and test error high)</td><td>Underfitting, high bias</td><td>Bigger network (more layers or units); train longer; tune the learning rate; normalize inputs; better architecture; <strong>less</strong> regularization (raise dropout keep probability, lower \\(\\lambda\\))</td><td>More training data; more regularization; a smaller network</td></tr>\n<tr><td>Training error low, test error much higher</td><td>Overfitting, high variance</td><td>More data; augmentation; dropout; L1/L2; early stopping; smaller network</td><td>Bigger network; training longer; changing the optimizer</td></tr>\n<tr><td>Loss does not decrease at all</td><td>Training is broken</td><td>Change the learning rate (most common cause); normalize inputs; check the architecture, initialization, labels and code</td><td>Adding regularization (it makes fitting even harder)</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p><strong>Why more data does not lower training error.</strong> A model that cannot fit 1,000 cases will not fit 10,000 cases better; with more varied cases to fit, its training error usually stays the same or rises. More data narrows the gap between training and test error, which is a variance remedy. So when the stem says \"training error is high\", \"add training data\" is the option <em>least</em> likely to help, and for a dropout network with high training error the good fix is to <em>increase</em> the keep probability (regularize less).</p>\n</div>\n<div class=\"callout clinical\">\n<p>A deep network with millions of parameters trained on a few hundred patients with no regularization will almost always overfit: high variance. This is the usual situation in single-centre medical imaging, which is why augmentation, dropout, transfer learning and external validation are standard there.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Match the remedy to the error you are trying to lower. Regularization (including dropout and more data) trades training fit for generalization; it is the wrong tool when the network cannot even fit its training set.</p>\n</div>\n<div class=\"widget\" data-widget=\"nn-playground\" data-opts='{\"dataset\": \"spiral\"}'></div>\n",
      "keyPoints": [
        "Batch norm: per feature, over the mini-batch, x̂ = (x − μ_B)/√(σ²_B + ε), then y = γx̂ + β with learned γ, β",
        "At test time batch norm uses running (population) averages of μ and σ², so it works on single cases",
        "Batch norm stabilizes and speeds training, allows higher learning rates, reduces sensitivity to initialization; textbook purpose: reduce internal covariate shift",
        "Mini-batch statistics inject noise, giving a mild regularizing effect that is stronger for small batches",
        "Layer norm normalizes across features of each example and does not depend on batch size",
        "High training error (underfitting): bigger model, train longer, tune learning rate, less regularization (raise keep probability); more data is least likely to help",
        "Loss not decreasing: fix the learning rate, inputs, architecture or bugs; adding regularization is not a fix",
        "Deep nets with many parameters and no regularization tend to overfit (high variance)"
      ],
      "videos": [
        {
          "id": "vUaevfg_WC0",
          "note": "Deep dive: batch normalization (second part of the lecture)."
        },
        {
          "id": "KOBmBjlMVAE",
          "note": "Overfitting remedies overview, for the decision recipe."
        },
        {
          "id": "EuBBz3bI-aA",
          "note": "Bias and variance refresher (StatQuest)."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A unit's values in a mini-batch are (1, 3, 5, 7). What is the batch-normalized value of 7 (before \\(\\gamma\\) and \\(\\beta\\); ignore \\(\\epsilon\\))? Give 3 decimals.",
          "answer": 1.342,
          "tolerance": 0.002,
          "explain": "Mean 4; variance \\((9 + 1 + 1 + 9)/4 = 5\\); \\((7 - 4)/\\sqrt{5} = 3/2.236 = 1.342\\)."
        },
        {
          "type": "mcq",
          "q": "Which statement about batch normalization is correct?",
          "options": [
            "It computes the mean across the features of each example",
            "It cannot be used at inference time",
            "It adds noise to hidden activations because statistics come from the mini-batch",
            "It is a nonlinear activation that replaces ReLU"
          ],
          "answer": 2,
          "explain": "Statistics are computed per feature across the batch, running averages are used at inference, and it is an affine normalization, not a replacement for activations."
        },
        {
          "type": "mcq",
          "q": "A network with dropout has high training error. Which is the best first change?",
          "options": [
            "Increase the keep probability",
            "Collect more training data",
            "Increase the L2 coefficient",
            "Use a smaller network"
          ],
          "answer": 0,
          "explain": "High training error means underfitting: regularize less. The other three are variance remedies or reduce capacity."
        },
        {
          "type": "tf",
          "q": "The regularizing effect of layer normalization becomes stronger with larger batches.",
          "answer": false,
          "explain": "Layer normalization does not use batch statistics at all, so batch size does not change its effect."
        },
        {
          "type": "multi",
          "q": "The training loss of a CNN stays flat from the first epoch. Which are sensible things to try? (choose all that apply)",
          "options": [
            "Change the learning rate",
            "Normalize the inputs",
            "Add strong L2 regularization",
            "Revisit the architecture"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "Regularization restrains fitting; when the network is not fitting at all, it is the wrong direction."
        }
      ],
      "examQuestions": [
        "1400-094",
        "1401-082",
        "1401-085",
        "1404-092",
        "1404-109",
        "1401-081",
        "1401-091",
        "1402-094",
        "1404-087"
      ]
    }
  ],
  "flashcards": [
    {
      "id": "m07-f01",
      "front": "Why can a single perceptron not learn XOR?",
      "back": "One neuron draws one straight line (hyperplane); XOR's positive cases (0,1) and (1,0) cannot be separated from (0,0) and (1,1) by one line. A hidden layer is needed.",
      "topics": [
        "DL-01"
      ]
    },
    {
      "id": "m07-f02",
      "front": "Textbook XOR network: hidden \\(W = [[1,1],[1,1]]\\), biases \\((0, -1)\\), ReLU, output weights \\((1, -2)\\). Outputs for (0,0), (1,0), (0,1), (1,1)?",
      "back": "\\((0, 1, 1, 0)\\). For (1,1): \\(h = (2, 1)\\), \\(y = 2 - 2 = 0\\).",
      "topics": [
        "DL-01"
      ]
    },
    {
      "id": "m07-f03",
      "front": "Parameters of a dense layer with \\(n_{\\text{in}}\\) inputs and \\(n_{\\text{out}}\\) neurons? Apply to a 17-25-10 MLP.",
      "back": "\\(n_{\\text{in}} n_{\\text{out}} + n_{\\text{out}}\\). 17-25-10: \\(425 + 25 + 250 + 10 = 710\\); hidden-to-output matrix 25×10.",
      "topics": [
        "DL-01"
      ]
    },
    {
      "id": "m07-f04",
      "front": "How many hidden neurons does an MLP need for a triangular class region, and what does the output neuron do?",
      "back": "Three (one line per edge); the output neuron ANDs them (fires only when all three are on).",
      "topics": [
        "DL-01"
      ]
    },
    {
      "id": "m07-f05",
      "front": "Why does a deep network with only linear activations \\(f(z) = cz\\) equal a single layer?",
      "back": "\\(W_2(W_1 x + b_1) + b_2 = (W_2W_1)x + (W_2 b_1 + b_2)\\): a product of matrices is one matrix, for any \\(c\\). It cannot learn nonlinear boundaries.",
      "topics": [
        "DL-02"
      ]
    },
    {
      "id": "m07-f06",
      "front": "Sigmoid: formula, range, derivative, maximum derivative.",
      "back": "\\(\\sigma(z) = 1/(1+e^{-z})\\), range (0, 1), \\(\\sigma' = \\sigma(1-\\sigma)\\), maximum 0.25 at \\(z = 0\\).",
      "topics": [
        "DL-02"
      ]
    },
    {
      "id": "m07-f07",
      "front": "tanh and ReLU: ranges and derivatives.",
      "back": "tanh: (−1, 1), derivative \\(1 - \\tanh^2\\) (max 1, saturates). ReLU: [0, ∞), derivative 1 for \\(z > 0\\), 0 for \\(z < 0\\).",
      "topics": [
        "DL-02"
      ]
    },
    {
      "id": "m07-f08",
      "front": "Output layer and loss for: binary, multiclass, multi-label, regression.",
      "back": "Binary: sigmoid + binary cross-entropy. Multiclass: softmax + cross-entropy. Multi-label: a sigmoid per label + BCE each. Regression: linear output + MSE.",
      "topics": [
        "DL-05",
        "DL-02"
      ]
    },
    {
      "id": "m07-f09",
      "front": "Softmax of logits (2, 1, 0.1)? Cross-entropy if class 1 is true?",
      "back": "(0.659, 0.242, 0.099); loss \\(-\\ln 0.659 = 0.417\\).",
      "topics": [
        "DL-05"
      ]
    },
    {
      "id": "m07-f10",
      "front": "Why does cross-entropy train a sigmoid classifier faster than MSE?",
      "back": "\\(\\partial L/\\partial z = p - y\\) for CE, but \\((p - y)p(1-p)\\) for MSE: the \\(\\sigma'\\) factor makes MSE gradients tiny when the output is saturated (e.g. 0.0098 vs 0.99 at \\(p = 0.01, y = 1\\)).",
      "topics": [
        "DL-05"
      ]
    },
    {
      "id": "m07-f11",
      "front": "What happens to a gradient passed backwards through a sigmoid?",
      "back": "It is multiplied by \\(\\sigma' \\in (0, 0.25]\\): <strong>magnitude decreases, sign unchanged</strong>.",
      "topics": [
        "DL-03"
      ]
    },
    {
      "id": "m07-f12",
      "front": "Backprop rules: weight gradient, error passed back, update.",
      "back": "\\(\\partial L/\\partial w_{ij} = \\delta_i a_j\\); \\(\\delta_{\\text{prev},j} = (\\sum_i w_{ij}\\delta_i) f'(z_j)\\); \\(w \\leftarrow w - \\eta\\,\\partial L/\\partial w\\). Sigmoid + BCE output: \\(\\delta = \\hat{y} - y\\).",
      "topics": [
        "DL-03"
      ]
    },
    {
      "id": "m07-f13",
      "front": "Cost of applying one update to a neuron with \\(d\\) weights, given the gradient \\(g\\)?",
      "back": "\\(O(d)\\): one multiply-subtract per weight, independent of the number of samples \\(n\\).",
      "topics": [
        "DL-03"
      ]
    },
    {
      "id": "m07-f14",
      "front": "Batch GD vs SGD vs mini-batch; epoch vs iteration.",
      "back": "Batch: all n per update; SGD: 1; mini-batch: B. Epoch = one pass over the data; iterations per epoch = ceil(n/B). SGD's advantage: frequent, cheap updates.",
      "topics": [
        "DL-04"
      ]
    },
    {
      "id": "m07-f15",
      "front": "Momentum: update rule and benefits.",
      "back": "\\(v \\leftarrow \\beta v + (1-\\beta) g\\), \\(\\theta \\leftarrow \\theta - \\eta v\\). A moving average of gradients (first moment): damps oscillations, accelerates along consistent directions, helps move past local optima.",
      "topics": [
        "DL-04"
      ]
    },
    {
      "id": "m07-f16",
      "front": "Which optimizers use the first moment, the second moment, both? Which are adaptive?",
      "back": "Momentum: first. RMSProp (and AdaGrad): second. Adam: both. Adaptive (per-parameter step): AdaGrad, RMSProp, Adam. Plain SGD: neither, not adaptive.",
      "topics": [
        "DL-04"
      ]
    },
    {
      "id": "m07-f17",
      "front": "Which activation functions suffer from vanishing gradients, and which layers learn slowest?",
      "back": "Sigmoid (worst) and tanh (both saturate). ReLU and leaky ReLU much less. The layers nearest the input learn slowest.",
      "topics": [
        "DL-07"
      ]
    },
    {
      "id": "m07-f18",
      "front": "Standard fix for exploding gradients? Example.",
      "back": "Gradient clipping: rescale \\(g\\) to a maximum norm. \\(g = (30, 40)\\), norm 50, threshold 5 → (3, 4).",
      "topics": [
        "DL-07"
      ]
    },
    {
      "id": "m07-f19",
      "front": "All weights and biases zero, sigmoid everywhere: output? Why is zero initialization bad?",
      "back": "Output \\(\\sigma(0) = 0.5\\) for every input. All neurons in a layer stay identical (symmetry is never broken), so the layer acts like one neuron.",
      "topics": [
        "DL-07"
      ]
    },
    {
      "id": "m07-f20",
      "front": "Xavier vs He initialization.",
      "back": "Xavier: \\(\\operatorname{Var}(w) = 2/(n_{\\text{in}} + n_{\\text{out}})\\), for tanh/sigmoid. He: \\(2/n_{\\text{in}}\\), for ReLU. Both keep variance stable only at initialization; both apply to conv layers too.",
      "topics": [
        "DL-07"
      ]
    },
    {
      "id": "m07-f21",
      "front": "100% train, 42% test accuracy. Diagnosis and the classic fix? Name two non-fixes.",
      "back": "Overfitting (high variance); dropout (also augmentation, L1/L2, early stopping, more data). Non-fixes: Adam/RMSProp, sigmoid activation, GANs, input standardization.",
      "topics": [
        "DL-06"
      ]
    },
    {
      "id": "m07-f22",
      "front": "Inverted dropout: training and test behaviour. Effect of a higher keep probability?",
      "back": "Training: keep each unit with probability \\(p\\), divide kept activations by \\(p\\). Test: use all units, no scaling. Higher \\(p\\) = less regularization. Dropout does not make weights sparse.",
      "topics": [
        "DL-06"
      ]
    },
    {
      "id": "m07-f23",
      "front": "Early stopping: rule and main benefit.",
      "back": "Stop when validation performance has not improved for \"patience\" epochs; restore the best weights. Benefit: better test accuracy (less overfitting), not better training accuracy.",
      "topics": [
        "DL-06"
      ]
    },
    {
      "id": "m07-f24",
      "front": "L1 vs L2 penalties.",
      "back": "L1 \\(\\lambda\\sum|w|\\): exact zeros, sparse weights, Laplace prior. L2 \\(\\lambda\\sum w^2\\): shrinks weights (weight decay), Gaussian prior. Both raise bias, lower variance.",
      "topics": [
        "DL-06"
      ]
    },
    {
      "id": "m07-f25",
      "front": "Batch normalization: formula and test-time behaviour.",
      "back": "Per feature over the mini-batch: \\(\\hat{x} = (x - \\mu_B)/\\sqrt{\\sigma_B^2 + \\epsilon}\\), \\(y = \\gamma\\hat{x} + \\beta\\). At test time uses running averages of \\(\\mu\\), \\(\\sigma^2\\).",
      "topics": [
        "DL-06"
      ]
    },
    {
      "id": "m07-f26",
      "front": "Batch normalization: four true statements.",
      "back": "Speeds and stabilizes training (allows higher learning rates); reduces internal covariate shift; reduces sensitivity to initialization; injects mini-batch noise, a mild regularizer stronger with small batches.",
      "topics": [
        "DL-06"
      ]
    },
    {
      "id": "m07-f27",
      "front": "Training error is high. What helps and what is least likely to help?",
      "back": "Helps: bigger network, train longer, tune learning rate, normalize inputs, less regularization (raise keep probability). Least likely: more training data (and more regularization).",
      "topics": [
        "DL-06",
        "DL-04"
      ]
    }
  ],
  "glossary": [
    {
      "term": "Weight",
      "def": "A learned multiplier on one input of a neuron; it sets how strongly that input pushes the neuron's output."
    },
    {
      "term": "Bias",
      "def": "In a neuron, the learned constant added to the weighted sum, shifting the activation threshold (unrelated to statistical bias)."
    },
    {
      "term": "Activation function",
      "def": "The function a neuron applies to its weighted sum (sigmoid, tanh, ReLU and others); its nonlinearity is what gives depth its power."
    },
    {
      "term": "Perceptron",
      "def": "A single neuron with a step activation; it separates classes with one straight line (hyperplane)."
    },
    {
      "term": "XOR",
      "def": "Exclusive OR: output 1 when exactly one of two binary inputs is 1; the classic problem that is not linearly separable."
    },
    {
      "term": "MLP",
      "def": "Multilayer perceptron: a feedforward network of fully connected layers with nonlinear activations, suited to tabular data."
    },
    {
      "term": "Universal approximation theorem",
      "def": "One hidden layer with enough nonlinear units can approximate any continuous function on a bounded region; it does not say how to find the weights."
    },
    {
      "term": "Sigmoid",
      "def": "σ(z) = 1/(1 + e^(−z)), range (0, 1); its derivative σ(1 − σ) is at most 0.25."
    },
    {
      "term": "ReLU",
      "def": "Rectified linear unit, max(0, z); derivative 1 for positive inputs and 0 for negative ones."
    },
    {
      "term": "Softmax",
      "def": "Turns a vector of scores into probabilities that sum to 1: e^(z_k) divided by the sum of e^(z_j); the standard multiclass output layer."
    },
    {
      "term": "Cross-entropy",
      "def": "The loss −Σ y_k ln p_k, i.e. minus the log of the probability given to the true class; paired with softmax."
    },
    {
      "term": "Binary cross-entropy",
      "def": "Log-loss for two classes, −[y ln p + (1 − y) ln(1 − p)]; paired with a sigmoid output."
    },
    {
      "term": "MSE",
      "def": "Mean squared error, the average of squared differences between predictions and targets; the usual regression loss."
    },
    {
      "term": "Backpropagation",
      "def": "Computing the gradient of the loss for every weight by applying the chain rule backwards from the output layer to the input."
    },
    {
      "term": "Optimizer",
      "def": "The rule that turns gradients into weight updates, such as SGD, momentum, RMSProp or Adam."
    },
    {
      "term": "Learning rate",
      "def": "The step-size multiplier in gradient descent; too small is slow, too large oscillates or diverges."
    },
    {
      "term": "SGD",
      "def": "Stochastic gradient descent: updating the weights from the gradient of one case or a small mini-batch rather than the whole dataset."
    },
    {
      "term": "Epoch",
      "def": "One complete pass through the training set; with batch size B it contains ceil(n/B) updates."
    },
    {
      "term": "Momentum",
      "def": "An optimizer term that keeps a moving average of past gradients (the first moment) to damp oscillations and speed progress."
    },
    {
      "term": "Adam",
      "def": "Adaptive moment estimation: combines momentum (first moment) and RMSProp-style scaling (second moment) with bias correction, giving each parameter its own step size."
    },
    {
      "term": "Vanishing gradient",
      "def": "Gradients shrinking geometrically as they pass back through many layers (e.g. ≤ 0.25 per sigmoid layer), so early layers barely learn."
    },
    {
      "term": "Gradient clipping",
      "def": "Rescaling a gradient whose norm exceeds a threshold down to that threshold; the standard fix for exploding gradients."
    },
    {
      "term": "Symmetry breaking",
      "def": "Random weight initialization that makes neurons in a layer differ; with zero or constant weights they stay identical forever."
    },
    {
      "term": "Xavier initialization",
      "def": "Glorot's scheme drawing weights with variance 2/(n_in + n_out) to keep signal variance stable across layers at the start of training; He initialization uses 2/n_in for ReLU."
    },
    {
      "term": "Dropout",
      "def": "Randomly disabling hidden units with probability 1 − p during training only, a regularizer that prevents co-adaptation."
    },
    {
      "term": "Early stopping",
      "def": "Halting training when validation performance stops improving and keeping the best weights, to prevent overfitting."
    },
    {
      "term": "Data augmentation",
      "def": "Creating extra label-preserving training examples by transforming existing ones (rotations, crops, intensity changes)."
    },
    {
      "term": "Sparsity",
      "def": "Having many weights exactly zero; produced by the L1 penalty."
    },
    {
      "term": "Batch normalization",
      "def": "Standardizing each unit over the mini-batch, then rescaling with learned γ and β; speeds and stabilizes training and mildly regularizes."
    },
    {
      "term": "Layer normalization",
      "def": "Standardizing across the features of each single example, independent of batch size; used in transformers and RNNs."
    }
  ],
  "cheatsheet": "\n<h3>Neurons and MLPs</h3>\n<ul>\n<li>Neuron: \\(z = \\mathbf{w}^\\top\\mathbf{x} + b\\), \\(a = f(z)\\). Sigmoid neuron = logistic regression; step neuron = perceptron (one line; no XOR).</li>\n<li>Dense layer parameters \\(= n_{\\text{in}} n_{\\text{out}} + n_{\\text{out}}\\). 17-25-10: hidden→output matrix 25×10; total 710.</li>\n<li>XOR net: \\(h_1 = \\text{ReLU}(x_1 + x_2)\\), \\(h_2 = \\text{ReLU}(x_1 + x_2 - 1)\\), \\(y = h_1 - 2h_2\\) → (0, 1, 1, 0).</li>\n<li>Region with k straight edges: k hidden units + AND output (triangle → 3). MLP ↔ tabular EHR data.</li>\n</ul>\n<h3>Activations</h3>\n<table class=\"data\">\n<thead><tr><th></th><th>Range</th><th>Derivative</th></tr></thead>\n<tbody>\n<tr><td>Sigmoid</td><td>(0, 1)</td><td>\\(\\sigma(1-\\sigma) \\le 0.25\\)</td></tr>\n<tr><td>tanh</td><td>(−1, 1)</td><td>\\(1 - \\tanh^2 \\le 1\\), saturates</td></tr>\n<tr><td>ReLU</td><td>[0, ∞)</td><td>0 or 1</td></tr>\n<tr><td>Leaky ReLU</td><td>ℝ</td><td>α or 1</td></tr>\n</tbody>\n</table>\n<ul>\n<li>Linear (or affine, \\(cz + d\\)) activations: any depth collapses to ONE linear layer, for any \\(c\\). Linear 100-10-100 is less expressive than 100-100.</li>\n<li>Weird piecewise activation: simplify each branch; if all give the same line it is invalid.</li>\n<li>\\(z + 1/(1 + e^{-ux + v})\\) is a sigmoid.</li>\n</ul>\n<h3>Outputs and losses</h3>\n<ul>\n<li>Binary: sigmoid + BCE. Multiclass: softmax + CE. Multi-label: sigmoids. Regression: linear + MSE.</li>\n<li>CE \\(= -\\ln p_{\\text{true}}\\). Softmax (2, 1, 0.1) → (0.659, 0.242, 0.099).</li>\n<li>Sigmoid output: \\(\\partial\\text{CE}/\\partial z = p - y\\); \\(\\partial\\text{MSE}/\\partial z = (p-y)p(1-p)\\) → CE trains faster.</li>\n</ul>\n<h3>Backprop</h3>\n<ul>\n<li>\\(\\partial L/\\partial w_{ij} = \\delta_i a_j\\); \\(\\delta_{\\text{prev}} = (\\sum w\\delta) f'(z)\\); \\(w \\leftarrow w - \\eta\\,\\partial L/\\partial w\\).</li>\n<li><strong>Through a sigmoid: magnitude decreases, sign unchanged</strong> (\\(\\sigma' \\in (0, 0.25]\\)).</li>\n<li>Applying an update to d weights given g: \\(O(d)\\).</li>\n</ul>\n<h3>Optimizers</h3>\n<ul>\n<li>Iterations per epoch = ceil(n/B). SGD advantage: frequent cheap updates.</li>\n<li>Momentum = 1st moment (damps oscillation, passes local optima). RMSProp/AdaGrad = 2nd moment (adaptive). Adam = both + bias correction (η 0.001, β₁ 0.9, β₂ 0.999). SGD: not adaptive.</li>\n<li>No optimizer or small η guarantees the global minimum. Optimizers do not cure overfitting.</li>\n</ul>\n<h3>Gradients and initialization</h3>\n<ul>\n<li>Vanishing: ≤ 0.25 per sigmoid layer; tanh too; layers near the INPUT learn slowest. ReLU/leaky ReLU, BN, residuals, He/Xavier help.</li>\n<li>Exploding: gradient clipping (scale g to max norm).</li>\n<li>Zero/constant weights: symmetry never broken. All zeros + sigmoid → output 0.5.</li>\n<li>Xavier Var = 2/(n_in + n_out) (tanh); He Var = 2/n_in (ReLU); valid only at initialization.</li>\n</ul>\n<h3>Regularization and diagnosis</h3>\n<ul>\n<li>100% train / 42% test → overfitting → <strong>dropout</strong> (augmentation, L1/L2, early stopping, more data). NOT: Adam, RMSProp, sigmoid, GAN, StandardScaler.</li>\n<li>Inverted dropout: ÷p in training, nothing at test. Higher keep p = less regularization. Not sparse weights.</li>\n<li>Early stopping: stop when validation stops improving → better TEST accuracy.</li>\n<li>L1 → sparse (Laplace prior); L2 → shrink (Gaussian prior). Regularization: bias ↑, variance ↓.</li>\n<li>BN: per feature over batch, γ, β learned; running stats at test; faster training, higher η, less init sensitivity, internal covariate shift, noise = mild regularizer (small batches).</li>\n<li>High TRAIN error: bigger net, longer, tune η, raise keep p. More data least likely to help. Loss flat: change η, normalize inputs, architecture; NOT more regularization.</li>\n</ul>\n",
  "answerGuides": {
    "1400-086": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Adam is an optimizer: it changes how the loss is minimized, not what the model can fit",
        "Data augmentation, batch normalization (mild noise) and dropout all reduce overfitting",
        "Adaptive optimizers have even been reported to generalize slightly worse than SGD in some settings"
      ],
      "model": "<p><strong>A is correct: switching from SGD to Adam is not a way to reduce overfitting.</strong> Adam adapts the step size of each weight to speed up and stabilize the minimization of the training loss. It does not restrict the model's capacity, add noise or add data, so it does not address overfitting; adaptive optimizers have even been found to generalize slightly worse than well-tuned SGD in some settings (Wilson and colleagues, 2017).</p>\n<p>The other three can reduce overfitting. <strong>B</strong> Data augmentation creates realistic variations of the training examples (rotations, crops, intensity changes), effectively enlarging the dataset. <strong>C</strong> Batch normalization's batch-to-batch noise has a mild regularizing effect. <strong>D</strong> Dropout randomly silences units during training, preventing co-adaptation.</p>",
      "mistakes": [
        "Assuming a better optimizer improves everything, generalization included",
        "Not knowing that batch normalization has a regularizing side effect"
      ],
      "lessons": [
        "m03-l07"
      ]
    },
    "1400-088": {
      "correct": 1,
      "keyPoints": [
        "Vanishing gradients come from saturating activations whose derivative goes to 0 for large |x|",
        "tanh saturates at both ends: tanh'(x) = 1 − tanh²(x) goes to 0 as |x| grows",
        "ReLU and Leaky ReLU have derivative 1 for x > 0, so they do not shrink the gradient there",
        "tanh (like sigmoid) is the classic answer"
      ],
      "model": "<p><strong>B (tanh) is correct.</strong> During backpropagation, the gradient reaching an early layer is a product of many factors, one per layer, and each includes the derivative of the activation. If those derivatives are often much smaller than 1, the product shrinks exponentially with depth: the gradient \"vanishes\" and the early layers barely learn.</p>\n\\[ \\tanh'(x) = 1 - \\tanh^2(x), \\qquad \\tanh'(0) = 1, \\qquad \\tanh'(3) = 1 - 0.995^2 \\approx 0.0099. \\]\n<p>Once a unit's input is even moderately large in either direction, tanh is flat (saturated) and its derivative is almost zero. Stack several such layers and the gradient disappears. Sigmoid is even worse (its maximum derivative is 0.25), but it is not among the options.</p>\n<ul>\n<li><strong>ReLU (A):</strong> derivative is exactly 1 for every positive input, so it passes the gradient through unchanged. That is why ReLU was the fix for vanishing gradients. (Its own problem is \"dead\" units with derivative 0 for negative input, which is a different issue.)</li>\n<li><strong>Leaky ReLU (C):</strong> derivative 1 for positive input and a small constant such as 0.01 for negative input, so it never saturates.</li>\n<li><strong>Softplus (D):</strong> \\(\\ln(1+e^x)\\), a smooth ReLU. Its derivative is the sigmoid, which goes to 1 for large positive input. It can only saturate on the negative side, as ReLU does, and it is not the standard example of a vanishing-gradient activation.</li>\n</ul>",
      "mistakes": [
        "Choosing ReLU because of the 'dying ReLU' problem, which is not the vanishing-gradient problem",
        "Thinking tanh is immune because it is zero-centred (zero-centring helps, saturation remains)"
      ],
      "lessons": [
        "m07-l06"
      ]
    },
    "1400-090": {
      "correct": 0,
      "keyPoints": [
        "An activation must be nonlinear; otherwise the whole network collapses to one linear (affine) map",
        "Simplify each piecewise option before judging it",
        "Option C reduces to a(x) = 0.1x for every x; option D reduces to a(x) = x",
        "Option B, 0.9x + 1, is affine and therefore linear for this purpose",
        "−min(2, x) is piecewise linear with a kink at x = 2, so it is nonlinear"
      ],
      "model": "<p><strong>A is correct.</strong> The only requirement being tested is nonlinearity. A composition of linear (or affine) functions is again linear, so a network whose activations are all linear can only represent a linear function, however many layers it has. The trick is that two options are written to <em>look</em> piecewise, but simplify to straight lines.</p>\n<p><strong>Option A:</strong> \\(a(x) = -\\min(2, x)\\). For \\(x &lt; 2\\), \\(\\min(2,x) = x\\), so \\(a(x) = -x\\). For \\(x \\ge 2\\), \\(\\min(2,x) = 2\\), so \\(a(x) = -2\\). Example values: \\(a(-3) = 3\\), \\(a(0) = 0\\), \\(a(1) = -1\\), \\(a(5) = -2\\). The slope is −1 then 0: a kink at \\(x = 2\\), so the function is nonlinear (a mirrored, clipped ReLU) and has a usable gradient on one side. The fact that it decreases is not a problem; the next layer's weights can flip the sign.</p>\n<p><strong>Option B:</strong> \\(0.9x + 1\\) is a straight line (affine). It adds nothing that the next layer's weights and bias could not already do.</p>\n<p><strong>Option C:</strong> for \\(x &lt; 0\\), \\(0.1x &gt; x\\) (e.g. \\(x = -10\\): \\(0.1x = -1 &gt; -10\\)), so \\(\\max(x, 0.1x) = 0.1x\\). For \\(x \\ge 0\\), \\(0.1x \\le x\\), so \\(\\min(x, 0.1x) = 0.1x\\). Hence \\(a(x) = 0.1x\\) everywhere: linear.</p>\n<p><strong>Option D:</strong> for \\(x &lt; 0\\), \\(\\min(x, 0.2x) = x\\); for \\(x \\ge 0\\), \\(\\max(x, 0.2x) = x\\). Hence \\(a(x) = x\\): the identity, linear.</p>\n<p>(Compare with real Leaky ReLU, \\(\\max(x, 0.01x)\\) applied for <em>all</em> x, which gives \\(0.01x\\) for negative and \\(x\\) for positive input, a genuine kink at 0.)</p>",
      "mistakes": [
        "Picking C or D because they resemble Leaky ReLU without evaluating the max/min on each side",
        "Rejecting A because the function is decreasing or bounded on one side",
        "Thinking the +1 in option B makes it nonlinear"
      ],
      "lessons": [
        "m07-l02"
      ]
    },
    "1400-092": {
      "correct": 2,
      "keyPoints": [
        "Chain rule: the upstream gradient is multiplied by σ'(z) = σ(z)(1 − σ(z))",
        "σ'(z) is always positive, so the sign is kept",
        "σ'(z) ≤ 0.25 (maximum at z = 0), so the magnitude always shrinks",
        "Repeated over many layers this is the vanishing-gradient problem"
      ],
      "model": "<p><strong>C (magnitude decreases, sign unchanged) is correct.</strong> When the gradient flows backwards through a sigmoid unit, the chain rule multiplies it by the sigmoid's derivative:</p>\n\\[ \\frac{\\partial L}{\\partial z} = \\frac{\\partial L}{\\partial a}\\,\\sigma'(z), \\qquad \\sigma'(z) = \\sigma(z)\\,\\bigl(1-\\sigma(z)\\bigr). \\]\n<p>Because \\(0 &lt; \\sigma(z) &lt; 1\\), the derivative is a product of two positive numbers, so it is <strong>positive</strong>: the sign of the gradient is preserved. Its largest value is at \\(z = 0\\): \\(0.5 \\times 0.5 = 0.25\\). At \\(z = 2\\): \\(\\sigma = 0.881\\), \\(\\sigma' = 0.881 \\times 0.119 \\approx 0.105\\). So each pass through a sigmoid multiplies the gradient by at most 0.25: its <strong>magnitude decreases</strong>.</p>\n<p>Worked example: an upstream gradient of −0.8 passing through a sigmoid with \\(z = 0\\) becomes \\(-0.8 \\times 0.25 = -0.2\\): still negative, four times smaller. Through 5 such layers (ignoring weights) the factor is at most \\(0.25^5 \\approx 0.001\\), which is why deep sigmoid networks suffer vanishing gradients.</p>\n<p>Options A and B (magnitude increases) are impossible since the factor is below 1. Options B and D (sign changes) are impossible since the factor is positive. (The weights between layers can change the sign of the gradient, but the question is about the sigmoid itself.)</p>",
      "mistakes": [
        "Confusing the effect of the sigmoid with the effect of negative weights on the sign",
        "Forgetting that the sigmoid derivative peaks at 0.25, not 1"
      ],
      "lessons": [
        "m07-l04"
      ]
    },
    "1400-094": {
      "correct": 1,
      "keyPoints": [
        "Batch normalization standardizes each feature using the mean and variance computed across the mini-batch",
        "Then it applies a learned scale γ and shift β: y = γ·x̂ + β",
        "Its main practical benefit is faster, more stable training (higher learning rates allowed)",
        "Averaging over features within one sample is layer normalization, not batch normalization",
        "It is not a form of dropout"
      ],
      "model": "<p><strong>B (it speeds up training) is correct.</strong> For each feature (each neuron, or each channel in a CNN), batch normalization computes the mean \\(\\mu_B\\) and variance \\(\\sigma_B^2\\) of that feature over the examples in the mini-batch, then</p>\n\\[ \\hat{x}_i = \\frac{x_i - \\mu_B}{\\sqrt{\\sigma_B^2 + \\epsilon}}, \\qquad y_i = \\gamma\\,\\hat{x}_i + \\beta . \\]\n<p>Keeping each layer's inputs on a stable scale means you can use larger learning rates, the network is less sensitive to initialization and it converges in fewer epochs. That was the main result of the original 2015 paper by Ioffe and Szegedy.</p>\n<ul>\n<li><strong>A (another form of dropout):</strong> false. Dropout randomly zeroes units; batch norm rescales them. They are different mechanisms (batch norm has only a side effect of mild regularization).</li>\n<li><strong>C (mean over features):</strong> false. The mean is taken over the <em>batch</em> dimension, separately for each feature. Averaging over the features of a single example is <em>layer</em> normalization.</li>\n<li><strong>D (a nonlinear transform that sets the mean to zero):</strong> false on both counts. For fixed batch statistics it is an affine (linear) per-feature transform, and after the learned shift the output mean is \\(\\beta\\), not necessarily zero.</li>\n</ul>",
      "mistakes": [
        "Mixing up batch normalization (across samples) with layer normalization (across features)",
        "Forgetting the learnable γ and β, so believing the output mean is forced to zero"
      ],
      "lessons": [
        "m07-l08"
      ]
    },
    "1400-097": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "The first-order moment of the gradient is its running mean (momentum)",
        "Adam (adaptive moment estimation) keeps both the first and second moments",
        "RMSProp keeps only the second moment (squared gradients)",
        "Plain SGD keeps no moment; Gauss–Newton uses approximate curvature, not moments"
      ],
      "model": "<p><strong>B: Adam is correct.</strong> \"first-order moment\" is the first-order moment: the (exponentially weighted) mean of past gradients, \\(m_t = \\beta_1 m_{t-1} + (1 - \\beta_1)g_t\\). Adam, short for adaptive moment estimation, maintains this first moment together with the second moment \\(v_t = \\beta_2 v_{t-1} + (1 - \\beta_2)g_t^2\\), corrects both for their start at zero, and steps by \\(\\eta\\,\\hat m_t/(\\sqrt{\\hat v_t} + \\epsilon)\\).</p>\n<p><strong>Why the others are wrong.</strong> A stochastic gradient descent, as named, uses only the current mini-batch gradient, with no running average (momentum is an optional add-on not stated here). C RMSProp keeps only the second moment, a running mean of squared gradients, to scale the step per parameter. D Gauss–Newton approximates curvature for least-squares problems with \\(J^{\\mathsf T}J\\); it uses no moment estimates.</p>\n<p>Reading note: if the question had meant \"first-order <em>method</em>\" (one that uses only first derivatives), SGD, Adam and RMSProp would all qualify, so the item would have no single answer. The word \"moment\" (moment) makes Adam the unique answer.</p>",
      "mistakes": [
        "Thinking RMSProp uses momentum (it uses only squared gradients)",
        "Confusing 'first-order moment' with 'first-order method'"
      ],
      "lessons": [
        "m01-l09"
      ]
    },
    "1400-098": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "100% training versus 42% test accuracy is severe overfitting (high variance)",
        "Dropout is a regularizer that directly targets overfitting",
        "A GAN is a generative model, not a regularizer",
        "A sigmoid activation or the RMSProp optimizer change optimization, not generalization"
      ],
      "model": "<p><strong>B (dropout) is correct.</strong> A network with 100% training accuracy and 42% test accuracy has memorised its training set: a textbook high-variance problem. Dropout randomly switches off a fraction of units at each training step, so the network cannot rely on any single unit or co-adapted group of units; it behaves like an average of many thinned networks and generalizes better.</p>\n<p><strong>A</strong> (GAN): a generative adversarial network is a model for generating data, not a way to regularize a classifier (GAN-generated images are occasionally used for augmentation, but that is not the standard answer). <strong>C</strong> Switching to a sigmoid activation does nothing for overfitting and tends to slow training through vanishing gradients. <strong>D</strong> RMSProp is an optimizer: it changes how quickly and stably the loss is minimized, not how well the result generalizes, and the training accuracy is already 100%.</p>",
      "mistakes": [
        "Choosing an optimizer because it 'improves training'; training accuracy is already 100%",
        "Choosing a GAN because it can create extra data"
      ],
      "lessons": [
        "m03-l06"
      ]
    },
    "1400-099": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Early stopping halts training when validation performance stops improving",
        "It stops the network from going on to fit noise, so test (generalization) accuracy is better",
        "Training accuracy would keep improving without stopping, so A is the opposite",
        "It does not help escape local optima (B); hence not 'all three'"
      ],
      "model": "<p><strong>C (better test accuracy) is correct.</strong> During training the training loss keeps falling, but after some point the network starts fitting noise and the validation loss rises again. Early stopping monitors the validation loss and keeps the weights from the epoch where it was lowest, so the returned model generalizes better. In the lesson's example the validation loss bottoms out at epoch 6 (0.34) while the training loss keeps falling; with a patience of 3 epochs, training stops after epoch 9 and the epoch-6 weights are restored.</p>\n<p><strong>A</strong> is the opposite: stopping early gives a <em>worse</em> training accuracy than training on. <strong>B</strong> Early stopping does not help escape local optima; it simply ends the descent earlier. <strong>D</strong> is wrong because only C is a benefit.</p>",
      "mistakes": [
        "Thinking early stopping improves training accuracy",
        "Confusing early stopping with methods for escaping local minima"
      ],
      "lessons": [
        "m03-l07"
      ]
    },
    "1401-071": {
      "correct": 3,
      "keyPoints": [
        "Without a nonlinearity, stacked layers collapse into a single linear map",
        "Nonlinear activations let the network represent curved, nonlinear decision boundaries",
        "They do not make gradient computation faster than a linear activation (a linear derivative is a constant)",
        "Only sigmoid outputs lie in (0, 1); tanh lies in (−1, 1) and ReLU in [0, ∞)",
        "They are used in hidden layers, not only the output layer"
      ],
      "model": "<p><strong>D is correct.</strong> A layer computes \\(a = f(Wx + b)\\). If \\(f\\) were linear, two layers would give \\(W_2(W_1x + b_1) + b_2 = (W_2W_1)x + (W_2b_1 + b_2)\\), which is again one linear layer. The nonlinearity between layers is what lets a deep network bend its decision boundary, for example to separate patients by an interaction of age and biomarker that no straight line can capture (the classic XOR problem).</p>\n<ul>\n<li><strong>A (faster gradient computation):</strong> false. The derivative of a linear activation is a constant, which is the cheapest possible. ReLU is also cheap, but the claim \"faster than linear\" is wrong, and tanh is more expensive.</li>\n<li><strong>B (only in the output layer):</strong> false. ReLU and tanh are the standard <em>hidden-layer</em> activations; the output layer usually uses sigmoid, softmax or identity depending on the task.</li>\n<li><strong>C (output always in [0, 1]):</strong> false. tanh outputs (−1, 1) and ReLU outputs [0, ∞). Only the sigmoid is bounded in (0, 1).</li>\n</ul>",
      "mistakes": [
        "Assigning the sigmoid's (0, 1) range to all nonlinear activations",
        "Thinking nonlinear activations belong only to the output layer"
      ],
      "lessons": [
        "m07-l02"
      ]
    },
    "1401-074": {
      "correct": 2,
      "keyPoints": [
        "Leaky ReLU has derivative 1 (positive side) or a small constant (negative side): it does not saturate",
        "Sigmoid's derivative is at most 0.25 and near 0 in saturation, so it causes vanishing gradients",
        "tanh also saturates; it is preferred over sigmoid for zero-centring, not for immunity",
        "Vanishing gradients slow the early (shallow, near-input) layers, not the deep ones",
        "Xavier initialization does help, by keeping activations away from saturation"
      ],
      "model": "<p><strong>C is correct.</strong> Leaky ReLU, \\(f(x) = \\max(0.01x, x)\\), has derivative 1 for positive input and 0.01 for negative input. It never saturates on the positive side, so stacking many layers does not multiply the gradient by a long chain of tiny numbers. Sigmoid's derivative is at most 0.25 and close to 0 in its flat tails, so it suffers much more.</p>\n<ul>\n<li><strong>A:</strong> false. tanh also saturates: \\(\\tanh'(x) = 1 - \\tanh^2(x) \\to 0\\) for large \\(|x|\\). Its advantage over sigmoid is a zero-centred output and a larger maximum derivative (1 instead of 0.25), not freedom from vanishing gradients.</li>\n<li><strong>B:</strong> false as written. Backpropagation starts at the output, so layers near the output (the \"deeper\" layers, further from the input) receive the strongest gradient. The gradient shrinks as it travels back, so it is the <em>shallow</em> layers near the input that learn slowest. The option states the reverse. (If the item meant depth counted from the output, B would be true, but the usual convention counts depth from the input.)</li>\n<li><strong>D:</strong> false. Xavier (Glorot) initialization chooses the weight variance \\(\\approx 1/n_\\text{in}\\) (or \\(2/(n_\\text{in}+n_\\text{out})\\)) so that activations and gradients keep a similar variance from layer to layer. That keeps tanh/sigmoid units out of saturation at the start of training and is one of the standard mitigations.</li>\n</ul>",
      "mistakes": [
        "Believing tanh solves vanishing gradients",
        "Reversing which layers train slowly (it is the early, near-input layers)",
        "Not knowing that careful initialization is one of the remedies"
      ],
      "lessons": [
        "m07-l06"
      ]
    },
    "1401-075": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "100% training versus 45% test accuracy is severe overfitting (high variance)",
        "Dropout is the standard regularizer among the options",
        "GANs generate data; tanh is an activation; Adam is an optimizer: none targets overfitting"
      ],
      "model": "<p><strong>B (dropout) is correct.</strong> This is the pattern of 1400-098 again, with 45% test accuracy. A 55-point gap between training and test accuracy is severe overfitting, and dropout is a standard regularizer: randomly dropping units during training prevents co-adaptation and acts like averaging many thinned networks, which narrows the gap.</p>\n<p><strong>A</strong> GANs generate data; they are not a regularization technique for a classifier. <strong>C</strong> tanh is an activation function; swapping it does not address overfitting. <strong>D</strong> Adam is an optimizer that speeds up minimization; the training accuracy is already 100%, so faster minimization is not the problem (adaptive optimizers have even been reported to generalize slightly worse than plain SGD in some settings).</p>",
      "mistakes": [
        "Choosing Adam because it is the most popular optimizer",
        "Treating any modern technique as a remedy for overfitting"
      ],
      "lessons": [
        "m03-l06"
      ]
    },
    "1401-076": {
      "correct": 3,
      "keyPoints": [
        "Xavier (Glorot): zero-mean random weights with variance about 1/n_in (or 2/(n_in + n_out))",
        "It scales the spread (variance) of the random weights, not their mean (which stays 0)",
        "Its derivation assumes independent, zero-mean weights and inputs, which holds only at initialization",
        "It is used in CNNs and RNNs too, not only fully connected networks",
        "Logistic regression is convex and is usually initialized at zero"
      ],
      "model": "<p><strong>D is correct.</strong> Xavier initialization draws each weight at random with mean 0 and variance</p>\n\\[ \\operatorname{Var}(w) = \\frac{1}{n_\\text{in}} \\quad\\text{or}\\quad \\frac{2}{n_\\text{in} + n_\\text{out}}, \\]\n<p>so that the variance of each layer's outputs (and of the back-propagated gradients) stays about the same from layer to layer. Example: a layer with \\(n_\\text{in} = 100\\) and \\(n_\\text{out} = 100\\) gets \\(\\operatorname{Var}(w) = 2/200 = 0.01\\), a standard deviation of 0.1. The derivation assumes that weights are independent of each other and of the inputs, with zero mean. That is true at the moment of initialization; once training starts, the weights are updated using the data and become correlated and structured, so the assumptions no longer hold.</p>\n<ul>\n<li><strong>A (only fully connected):</strong> false. With \\(n_\\text{in}\\) = (kernel height × width × input channels), it is used for convolutional layers too, and also in recurrent networks.</li>\n<li><strong>B (multiplies the mean by a constant):</strong> false. The mean is zero; what is scaled is the <em>spread</em>: a standard random number is multiplied by \\(\\sqrt{1/n_\\text{in}}\\).</li>\n<li><strong>C (usually used in logistic regression):</strong> false. Logistic regression has a convex loss and no hidden layers or symmetry to break; zero initialization works fine there. Xavier is a deep-network technique.</li>\n</ul>",
      "mistakes": [
        "Thinking the initial variance is maintained throughout training",
        "Confusing scaling of the variance with scaling of the mean"
      ],
      "lessons": [
        "m07-l06"
      ]
    },
    "1401-078": {
      "correct": 2,
      "keyPoints": [
        "Backprop multiplies the incoming gradient by σ'(z) = σ(z)(1 − σ(z))",
        "σ'(z) lies in (0, 0.25]: always positive, never above 0.25",
        "Positive factor: the sign is kept; factor below 1: the magnitude shrinks",
        "Same item as 1400-092"
      ],
      "model": "<p><strong>C (magnitude decreases, sign kept) is correct.</strong> By the chain rule, a gradient \\(\\delta\\) arriving at a sigmoid unit leaves it as \\(\\delta \\cdot \\sigma'(z)\\), where</p>\n\\[ \\sigma'(z) = \\sigma(z)\\bigl(1 - \\sigma(z)\\bigr) \\in (0,\\ 0.25]. \\]\n<p>Numbers: at \\(z = 0\\), \\(\\sigma = 0.5\\) and \\(\\sigma' = 0.25\\); at \\(z = -3\\), \\(\\sigma = 0.047\\) and \\(\\sigma' = 0.047 \\times 0.953 \\approx 0.045\\). An incoming gradient of +0.6 at \\(z = -3\\) leaves as \\(0.6 \\times 0.045 \\approx 0.027\\): same sign, about 22 times smaller.</p>\n<p>The factor is always positive (product of two numbers between 0 and 1), so the sign cannot flip; options B and D are out. It is never larger than 0.25, so the magnitude cannot grow; options A and B are out. Only C remains. This is the basis of the vanishing-gradient problem in deep sigmoid networks.</p>",
      "mistakes": [
        "Thinking the derivative can exceed 1",
        "Attributing sign changes, which come from negative weights, to the sigmoid"
      ],
      "lessons": [
        "m07-l04"
      ]
    },
    "1401-079": {
      "correct": 3,
      "keyPoints": [
        "Dropout zeroes random activations during training; it does not make the weights sparse (L1 does that)",
        "At test time dropout is switched off; no units are dropped",
        "Inverted dropout divides by the keep probability during training, so nothing is done at test time",
        "Classic dropout instead multiplies by the keep probability (not its inverse) at test time",
        "Higher keep probability means less regularization"
      ],
      "model": "<p><strong>D (none of the above) is correct</strong>, because each of A, B and C is false.</p>\n<ul>\n<li><strong>A (produces sparse weights):</strong> false. Dropout makes the <em>activations</em> randomly sparse during each training step, but the learned weights themselves are not pushed to zero. Sparse weights are what L1 regularization produces.</li>\n<li><strong>B (at test time applied with the inverse of the keep probability):</strong> false. At test time no units are dropped. With the now-standard <em>inverted</em> dropout, the surviving activations are divided by the keep probability \\(p\\) <em>during training</em> (e.g. \\(p = 0.8\\): multiply by \\(1/0.8 = 1.25\\)) so that the expected activation is unchanged, and the test-time network is used as is. With the original formulation, nothing is rescaled during training and the weights are multiplied by \\(p\\) (not \\(1/p\\)) at test time. Neither version applies \\(1/p\\) at test time.</li>\n<li><strong>C (higher keep probability means more regularization):</strong> false, it is the reverse. Keep probability 1.0 means no dropout at all; lowering it (e.g. to 0.5) drops more units and regularizes more strongly.</li>\n</ul>\n<p>Worked check of the expected value: with \\(p = 0.8\\) and an activation of 5, inverted dropout gives 0 with probability 0.2 and \\(5 \\times 1.25 = 6.25\\) with probability 0.8; the expectation is \\(0.8 \\times 6.25 = 5\\), matching the test-time value of 5.</p>",
      "mistakes": [
        "Remembering the 1/p factor but placing it at test time instead of training time",
        "Confusing the keep probability with the drop probability",
        "Confusing sparse activations with sparse weights"
      ],
      "lessons": [
        "m07-l07"
      ]
    },
    "1401-081": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "High training error means underfitting (high bias); the fix must add flexibility or remove restraint",
        "Raising the keep probability means less dropout, i.e. weaker regularization, so the network fits the training data better",
        "A larger dataset does not lower training error",
        "A larger regularization weight or a smaller network would raise training error further"
      ],
      "model": "<p><strong>A is correct.</strong> High training error means the network is not even fitting its training data: a high-bias (underfitting) problem. Dropout is a regularizer, so one direct fix is to weaken it. The keep probability is the chance that a unit stays active in a training step; raising it (say from 0.5 to 0.8, so that about 160 rather than 100 of 200 units are active at each step) reduces the regularization and lets the network fit the training data more closely.</p>\n<p><strong>B</strong> A larger dataset helps variance, not bias; if anything, training error rises because there is more to fit. <strong>C</strong> A larger weight on the regularization term restrains the model further and raises training error. <strong>D</strong> A smaller network has less capacity, which also raises training error.</p>",
      "mistakes": [
        "Confusing keep probability with drop probability (raising the drop rate would make things worse)",
        "Choosing more data, which treats variance, not bias"
      ],
      "lessons": [
        "m03-l06"
      ]
    },
    "1401-082": {
      "correct": 3,
      "keyPoints": [
        "Batch norm normalizes with the mean and std of the current mini-batch, which are noisy estimates",
        "This noise in the hidden activations gives a mild regularizing effect",
        "At test time it is used with running averages of mean and variance collected in training",
        "γ and β are ordinary parameters learned with whatever optimizer trains the network",
        "It speeds up training, not slows it"
      ],
      "model": "<p><strong>D is correct.</strong> During training, each feature is normalized using \\(\\mu_B\\) and \\(\\sigma_B\\) computed from the current mini-batch only. Because each mini-batch is a different random sample, these statistics fluctuate from step to step, so the same example is normalized slightly differently each time it appears. That is random noise injected into the hidden activations, and it acts as a mild regularizer (stronger for small batches, whose estimates are noisier).</p>\n<ul>\n<li><strong>A (cannot be used at test time):</strong> false. At test time, the network uses fixed running (exponential moving) averages of the mean and variance accumulated during training, so even a single test example can be normalized.</li>\n<li><strong>B (parameters can only be learned with mini-batch GD):</strong> false. The scale \\(\\gamma\\) and shift \\(\\beta\\) are ordinary learnable parameters; they get gradients by backpropagation and are updated by any optimizer (SGD, momentum, Adam, ...). \"Only\" makes the statement wrong.</li>\n<li><strong>C (slows training):</strong> false. Faster and more stable training, with higher usable learning rates, is its main benefit.</li>\n</ul>",
      "mistakes": [
        "Thinking batch norm needs a batch at inference time",
        "Missing the regularization side effect that comes from mini-batch statistics"
      ],
      "lessons": [
        "m07-l08"
      ]
    },
    "1401-083": {
      "correct": 0,
      "keyPoints": [
        "The question asks for the statement that is NOT correct",
        "Xavier only sets the variance at initialization; during training the weights change and so does the output variance",
        "A constant initialization (any constant, positive or not) leaves every unit identical, so symmetry is not broken",
        "Random choice from {−1, +1} gives different units different weights, so symmetry is broken",
        "Different activations need different schemes: Xavier for tanh/sigmoid, He for ReLU"
      ],
      "model": "<p><strong>A is the incorrect statement, so A is the answer.</strong> Xavier initialization picks zero-mean random weights with variance about \\(1/n_\\text{in}\\) so that, <em>at the start of training</em>, each layer's output variance roughly matches its input variance. Once gradient descent starts updating the weights, nothing keeps that variance fixed; it changes as the weights grow, shrink and become correlated. (This drift is part of what batch normalization was introduced to control.)</p>\n<p>The other three statements are correct:</p>\n<ul>\n<li><strong>B (a positive constant is not enough to break symmetry):</strong> true. If every weight in a layer is the same constant, every hidden unit computes the same output and receives the same gradient, so they all stay identical forever: the layer behaves like a single unit.</li>\n<li><strong>C (different activations may need different initializations):</strong> true. Xavier/Glorot suits tanh and sigmoid; He initialization, with variance \\(2/n_\\text{in}\\), suits ReLU because ReLU zeroes half its inputs.</li>\n<li><strong>D (uniform from {−1, +1} can break symmetry):</strong> true. Each weight is randomly −1 or +1, so different units get different weight patterns and therefore different gradients. (Weights of magnitude 1 are a poor choice of scale for a wide layer, but the question asks only about symmetry.)</li>\n</ul>",
      "mistakes": [
        "Missing the NOT in the stem",
        "Thinking Xavier controls the variance for the whole of training",
        "Rejecting D because ±1 is a poor scale, when the claim is only about symmetry"
      ],
      "lessons": [
        "m07-l06"
      ]
    },
    "1401-085": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "A is false: L2 corresponds to a Gaussian prior on the weights (L1 to a Laplace prior), not a Poisson prior",
        "B is false: layer normalization works per example and does not depend on batch size",
        "C is true: batch normalization's batch statistics add noise that regularizes, more so with small batches",
        "D is false: a large regularization coefficient causes underfitting"
      ],
      "model": "<p><strong>C is correct.</strong> Batch normalization normalizes each layer's inputs with the mean and variance of the current mini-batch. Because those statistics change from batch to batch, each example's activations get a small random perturbation during training: a mild noise-based regularizer (the original batch-normalization paper noted it could reduce the need for dropout). The noise is larger when batches are small, because a mean and variance estimated from few examples fluctuate more; with very small batches the noise can even hurt, but the regularizing effect is indeed stronger.</p>\n<p><strong>A</strong> is false: L2 regularization corresponds to a <em>Gaussian</em> prior on the weights (L1 to a Laplace prior); a Poisson distribution describes counts and is not the prior here. <strong>B</strong> is false: layer normalization computes its statistics across the features of each single example, so its effect does not depend on batch size at all. <strong>D</strong> is false: a regularization coefficient that is too large restrains the model so much that it underfits.</p>",
      "mistakes": [
        "Mixing up the priors: L2 is Gaussian, L1 is Laplace",
        "Confusing layer normalization (per example) with batch normalization (per mini-batch)"
      ],
      "lessons": [
        "m03-l07"
      ]
    },
    "1401-086": {
      "correct": 3,
      "keyPoints": [
        "Momentum keeps a running average (velocity) of past gradients: v ← βv + g, w ← w − ηv",
        "The accumulated velocity lets the weights roll through small dips, plateaus and saddle points",
        "It also damps zig-zagging in steep, narrow valleys and speeds up progress along consistent directions",
        "Combining several optimizers' advantages describes Adam; per-direction scaling of the step describes adaptive methods"
      ],
      "model": "<p><strong>D (helps the weights escape local optima) is correct.</strong> Momentum treats the weights like a heavy ball rolling down the loss surface:</p>\n\\[ v_t = \\beta v_{t-1} + g_t, \\qquad w_t = w_{t-1} - \\eta\\,v_t, \\qquad \\beta \\approx 0.9 . \\]\n<p>Because the velocity remembers past gradients, the ball keeps moving where the current gradient is tiny or briefly points the wrong way: through shallow local minima, flat plateaus and saddle points. With \\(\\beta = 0.9\\), a constant gradient builds a velocity up to \\(1/(1-0.9) = 10\\) times the single-step size, so progress along consistent directions accelerates, and oscillating components partly cancel.</p>\n<ul>\n<li><strong>A (simple rule, fewest hyperparameters):</strong> false. Momentum <em>adds</em> a hyperparameter (\\(\\beta\\)) to plain SGD; plain SGD has the fewest.</li>\n<li><strong>B (combines several optimizers):</strong> that describes Adam, which combines momentum with RMSProp-style scaling.</li>\n<li><strong>C (scales the learning rate so it is equal in all directions):</strong> this describes the per-parameter scaling of adaptive methods (AdaGrad, RMSProp, Adam), which divide by the gradient's running magnitude. Plain momentum uses one learning rate and does not rescale directions.</li>\n</ul>",
      "mistakes": [
        "Attributing Adam's or RMSProp's properties to momentum",
        "Thinking momentum reduces the number of hyperparameters"
      ],
      "lessons": [
        "m07-l05"
      ]
    },
    "1401-087": {
      "correct": 3,
      "keyPoints": [
        "Exploding gradients: products of factors larger than 1 across many layers or time steps blow up",
        "Gradient clipping caps the gradient norm (or each value) before the update",
        "Norm clipping: if ‖g‖ > c, replace g by c·g/‖g‖ (same direction, bounded length)",
        "Oversampling handles class imbalance; batch size and plain SGD do not bound gradient size"
      ],
      "model": "<p><strong>D (gradient clipping) is correct.</strong> In deep networks and especially RNNs, the backpropagated gradient is a product of many factors. If they tend to exceed 1, the gradient grows exponentially (\\(1.5^{20} \\approx 3325\\)), one update throws the weights far away and the loss becomes NaN. Clipping simply bounds the gradient before the step:</p>\n\\[ \\text{if } \\lVert g \\rVert &gt; c: \\quad g \\leftarrow c\\,\\frac{g}{\\lVert g \\rVert}. \\]\n<p>Worked example: \\(g = (30, 40)\\), \\(\\lVert g \\rVert = 50\\), threshold \\(c = 5\\): the clipped gradient is \\(5 \\times (30, 40)/50 = (3, 4)\\), with the same direction and length 5.</p>\n<ul>\n<li><strong>SGD (A):</strong> is just the basic update rule; it has no mechanism to limit large gradients.</li>\n<li><strong>Oversampling the minority class (B):</strong> a fix for class imbalance, unrelated to gradient magnitude.</li>\n<li><strong>Increasing batch size (C):</strong> reduces the <em>noise</em> (variance) of the gradient estimate, but if the true gradient is exploding, averaging over more examples does not make it smaller.</li>\n</ul>\n<p>Other remedies (not listed) include careful initialization, batch normalization, a smaller learning rate, and LSTM/GRU cells in recurrent models.</p>",
      "mistakes": [
        "Confusing exploding gradients with noisy gradients (batch size)",
        "Confusing class imbalance techniques with optimization fixes"
      ],
      "lessons": [
        "m07-l06"
      ]
    },
    "1401-088": {
      "correct": 0,
      "keyPoints": [
        "A single unit has d weights (plus a bias)",
        "The gradient g is already computed and has one entry per weight",
        "The update w ← w − η·g is one multiply and one subtract per weight: O(d)",
        "The n samples were used to compute g; that cost is not part of the update"
      ],
      "model": "<p><strong>A (O(d)) is correct.</strong> One neural unit with a d-dimensional input has a weight vector \\(w \\in \\mathbb{R}^d\\) (plus one bias). The question says the gradient has already been computed and stored in \\(g\\), which therefore also has d entries. The update is</p>\n\\[ w_j \\leftarrow w_j - \\eta\\,g_j, \\qquad j = 1, \\dots, d, \\]\n<p>i.e. d multiplications and d subtractions (plus one for the bias): \\(2d + 2\\) operations, which is \\(O(d)\\). Example: \\(d = 1000\\) means about 2000 arithmetic operations, whether there are 100 or 100,000 training samples.</p>\n<ul>\n<li><strong>O(n) (B):</strong> the update does not loop over samples.</li>\n<li><strong>O(n×d) (C):</strong> this is the cost of <em>computing</em> the full-batch gradient (each of n samples contributes to each of d entries). The question explicitly excludes that by saying g is given. This is the main trap.</li>\n<li><strong>O(n×d²) (D):</strong> would be the order of forming a d × d matrix such as \\(X^\\top X\\) (needed, for example, for second-order or closed-form methods), not a first-order update.</li>\n</ul>",
      "mistakes": [
        "Including the cost of computing the gradient (O(n×d)) although the stem says g is given",
        "Thinking each update needs a pass over the data"
      ],
      "lessons": [
        "m07-l04",
        "m13-l01"
      ],
      "confidence": "high"
    },
    "1401-090": {
      "correct": 2,
      "keyPoints": [
        "With all weights and biases zero, every pre-activation is z = 0, whatever the input",
        "σ(0) = 1/(1 + e⁰) = 0.5",
        "Hidden units all output 0.5; the output unit's z = 0·0.5 + … + 0 = 0, so the output is 0.5",
        "Zero initialization also leaves the hidden units symmetric, so they never learn different features"
      ],
      "model": "<p><strong>C (0.5) is correct.</strong> Work the forward pass layer by layer for any input \\(x \\in \\mathbb{R}^n\\).</p>\n<p><strong>Hidden layer:</strong> each hidden unit computes \\(z^{(1)}_j = \\sum_i 0 \\cdot x_i + 0 = 0\\), so its output is \\(\\sigma(0) = \\dfrac{1}{1+e^{0}} = \\dfrac{1}{2} = 0.5\\). Every hidden unit outputs 0.5, regardless of the input.</p>\n<p><strong>Output layer:</strong> \\(z^{(2)} = \\sum_j 0 \\cdot 0.5 + 0 = 0\\), so the output is again \\(\\sigma(0) = 0.5\\).</p>\n<p>So the network outputs 0.5 for every input. The input values do not matter because they are all multiplied by zero.</p>\n<ul>\n<li><strong>−1 (A):</strong> a sigmoid can never output a negative number; its range is (0, 1). (−1 is a tanh limit.)</li>\n<li><strong>0 (B):</strong> is what you get with tanh or ReLU at \\(z = 0\\), not with sigmoid.</li>\n<li><strong>1 (D):</strong> sigmoid approaches 1 only for large positive \\(z\\).</li>\n</ul>\n<p>Extra point the exam likes (see also 1402-095): with zero initialization all hidden units are identical and receive identical gradients, so they stay identical after every update. Symmetry is never broken, which is why weights are initialized randomly.</p>",
      "mistakes": [
        "Answering 0 by applying the tanh/ReLU value at z = 0 to a sigmoid",
        "Thinking the input vector affects the output despite zero weights"
      ],
      "lessons": [
        "m07-l06"
      ]
    },
    "1401-091": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "High training error means underfitting (high bias) or poor optimization",
        "Adding a hidden layer or more units increases capacity and can lower training error",
        "Normalizing the inputs makes optimization easier and can lower training error",
        "Adding training data does not lower training error (it targets variance): least likely to help"
      ],
      "model": "<p><strong>D (adding training data) is correct.</strong> High training error means the network cannot fit even the data it already has: a bias or optimization problem. More data is the remedy for variance; it narrows the gap between training and test error but does not make the training data easier to fit, so training error stays about the same or rises.</p>\n<p>The other options can reduce training error. <strong>A</strong> and <strong>B</strong> add capacity, so the network can represent more complex functions. <strong>C</strong> Normalizing the inputs (for example to zero mean and unit variance) makes the loss surface better conditioned, so gradient descent converges faster and further.</p>",
      "mistakes": [
        "Assuming more data always helps",
        "Overlooking input normalization as an aid to optimization"
      ],
      "lessons": [
        "m03-l06"
      ]
    },
    "1401-092": {
      "correct": 3,
      "keyPoints": [
        "With MSE, the output gradient contains σ'(z), which is near 0 when the sigmoid saturates",
        "With cross-entropy, σ'(z) cancels: ∂L/∂z = a − y",
        "So a confidently wrong output still gets a large gradient and learns fast",
        "Batch GD, a growing learning rate and removing bias do not reliably speed up training"
      ],
      "model": "<p><strong>D (cross-entropy instead of MSE) is correct.</strong> For one sigmoid output \\(a = \\sigma(z)\\) and label \\(y\\):</p>\n\\[ \\text{MSE: } L = \\tfrac12 (a-y)^2 \\;\\Rightarrow\\; \\frac{\\partial L}{\\partial z} = (a - y)\\,\\sigma'(z) \\]\n\\[ \\text{Cross-entropy: } L = -\\bigl[y\\ln a + (1-y)\\ln(1-a)\\bigr] \\;\\Rightarrow\\; \\frac{\\partial L}{\\partial z} = a - y \\]\n<p>Worked example: true label \\(y = 1\\) but the network says \\(z = -5\\), so \\(a = \\sigma(-5) \\approx 0.0067\\) (confidently wrong). Then \\(\\sigma'(-5) \\approx 0.0067 \\times 0.9933 \\approx 0.0066\\).</p>\n<ul>\n<li>MSE gradient: \\((0.0067 - 1) \\times 0.0066 \\approx -0.0066\\): almost nothing, learning stalls.</li>\n<li>Cross-entropy gradient: \\(0.0067 - 1 \\approx -0.993\\): about 150 times larger, so the error is corrected quickly.</li>\n</ul>\n<p>Cross-entropy removes the saturating \\(\\sigma'\\) factor, so the network learns fastest exactly when it is most wrong.</p>\n<ul>\n<li><strong>Batch GD instead of SGD (A):</strong> each step uses the whole dataset, so each step is slower and there are fewer updates per epoch; typically slower, not faster.</li>\n<li><strong>Increase the learning rate after every step (B):</strong> a learning rate that keeps growing eventually overshoots and diverges. Schedules usually <em>decrease</em> it.</li>\n<li><strong>Remove biases (C):</strong> reduces flexibility (every unit's boundary must pass through the origin), which does not speed up training and can hurt accuracy.</li>\n</ul>",
      "mistakes": [
        "Not knowing that the sigmoid derivative cancels with cross-entropy",
        "Thinking full-batch gradient descent is faster than SGD"
      ],
      "lessons": [
        "m07-l03"
      ]
    },
    "1401-093": {
      "correct": 1,
      "keyPoints": [
        "f(x) = c·x is linear for any c",
        "Composing linear layers gives one linear layer: c²W₂W₁x is still a single matrix times x",
        "So a deep network with linear activations has the same expressive power as one linear layer",
        "The sign or size of c does not matter"
      ],
      "model": "<p><strong>B (the multilayer network is not more powerful) is correct.</strong> Take two layers with activation \\(f(x) = c\\,x\\):</p>\n\\[ h = c\\,(W_1 x + b_1), \\qquad y = c\\,(W_2 h + b_2) = \\underbrace{c^2 W_2 W_1}_{W'}\\,x + \\underbrace{c^2 W_2 b_1 + c\\,b_2}_{b'} . \\]\n<p>The result is \\(W'x + b'\\): one matrix and one bias, exactly what a single linear layer computes. By induction, any number of such layers collapses to one linear map. Example with scalars: \\(c = 2\\), \\(W_1 = 3\\), \\(W_2 = 0.5\\), biases 0: the two-layer network computes \\(y = 2 \\times 0.5 \\times (2 \\times 3x) = 6x\\), which a single layer with weight 6 reproduces exactly.</p>\n<ul>\n<li><strong>A:</strong> false for the reason above. Depth adds power only with a nonlinear activation.</li>\n<li><strong>C (if c &gt; 0) and D (if c &lt; 0):</strong> false. \\(c\\) is just a constant absorbed into the weights; its sign only flips the weights, it never creates nonlinearity. (With \\(c = 0\\) the network outputs a constant, which is even weaker.)</li>\n</ul>\n<p>The only practical difference is in optimization (a factorized linear map trains differently), not in which functions can be represented.</p>",
      "mistakes": [
        "Thinking depth alone increases power",
        "Believing the sign of c can introduce nonlinearity"
      ],
      "lessons": [
        "m07-l02"
      ]
    },
    "1401-097": {
      "correct": 2,
      "keyPoints": [
        "The core is the logistic function 1/(1 + e^(−t)) with t = u·x − v",
        "u stretches or flips it, v shifts it horizontally, z shifts it vertically",
        "Its shape is still the S-shaped sigmoid, with range (z, z + 1)",
        "Step is discontinuous, ramp is piecewise linear, Gaussian is bell-shaped"
      ],
      "model": "<p><strong>C (sigmoid) is correct.</strong> Rewrite the exponent:</p>\n\\[ f(x) = z + \\frac{1}{1 + e^{-(u x - v)}} = z + \\sigma(u x - v). \\]\n<p>This is the standard logistic sigmoid \\(\\sigma(t) = 1/(1+e^{-t})\\), evaluated at \\(t = ux - v\\), plus a constant. The parameters only reshape it: \\(u\\) controls the steepness (and a negative \\(u\\) mirrors it), \\(v\\) moves the midpoint to \\(x = v/u\\), and \\(z\\) lifts the whole curve so its range is \\((z, z+1)\\). Example with \\(u = 1\\), \\(v = 0\\), \\(z = 0\\): \\(f(0) = 0.5\\), \\(f(4) \\approx 0.982\\), \\(f(-4) \\approx 0.018\\), the familiar S-curve.</p>\n<ul>\n<li><strong>Step (A):</strong> jumps from one value to another discontinuously; the sigmoid is smooth. (A sigmoid with very large \\(u\\) approaches a step, but it is still called a sigmoid.)</li>\n<li><strong>Ramp (B):</strong> piecewise linear: flat, then a straight rising segment, then flat (or ReLU-like). No exponential.</li>\n<li><strong>Gaussian (D):</strong> \\(e^{-(x-\\mu)^2/(2s^2)}\\), a symmetric bell that rises and then falls; the sigmoid is monotone.</li>\n</ul>",
      "mistakes": [
        "Being thrown by the extra parameters and missing the logistic form 1/(1 + e^(−t))",
        "Confusing the e^(−x) of the sigmoid with the e^(−x²) of the Gaussian"
      ],
      "lessons": [
        "m07-l02"
      ]
    },
    "1402-086": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "Data augmentation and dropout are standard regularizers",
        "Batch normalization also has a mild regularizing effect (noise in batch statistics)",
        "Standardizing inputs (StandardScaler) only rescales features: it helps optimization and makes penalties fair, but by itself does not reduce overfitting"
      ],
      "model": "<p><strong>D is correct.</strong> Standardizing the inputs (subtracting each feature's mean and dividing by its standard deviation, as scikit-learn's StandardScaler does) rescales the features. It makes gradient descent better conditioned and makes penalty-based regularization treat features fairly, but it neither restricts the model nor adds information or noise, so on its own it does not reduce overfitting. (It must also be fitted on the training data only; fitting it on all data leaks information from the test set.)</p>\n<p><strong>A</strong> Data augmentation enlarges the effective training set with realistic variations. <strong>B</strong> Dropout randomly silences units during training. <strong>C</strong> Batch normalization has a mild regularizing side effect from the noise in its batch statistics.</p>",
      "mistakes": [
        "Confusing normalization of the data with regularization of the model",
        "Ruling out batch normalization because its main purpose is faster, more stable training"
      ],
      "lessons": [
        "m03-l07"
      ]
    },
    "1402-087": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "A is true: RBF networks are universal approximators",
        "B is false: a small learning rate only shrinks the steps; on a non-convex loss gradient descent can still stop at a local minimum",
        "C is true: a regularization term lowers variance and raises bias",
        "D is true: a Bayesian prior acts as regularization and can curb overfitting"
      ],
      "model": "<p><strong>B is the false statement.</strong> A small learning rate makes each step small and the descent stable, but it does not change which basin the algorithm is in. On a non-convex loss, such as that of any neural network, gradient descent can settle in a local minimum or stall near a saddle point however small the steps; a very small rate just gets there more slowly. A global minimum is guaranteed only for convex losses, with a suitable rate.</p>\n<p>The other three statements are true. <strong>A</strong> Radial basis function networks with enough hidden units can approximate any continuous function on a bounded region as closely as desired (a universal approximation result, Park and Sandberg, 1991). <strong>C</strong> A regularization term restricts the weights, so the model becomes less flexible: variance falls and bias rises. <strong>D</strong> A Bayesian approach places a prior on the parameters (the MAP estimate with a Gaussian prior is ridge regression); the prior pulls estimates towards plausible values and reduces overfitting, especially when data are few.</p>",
      "mistakes": [
        "Believing a tiny learning rate guarantees the global minimum; it only guarantees small steps",
        "Marking C false by mixing up which of bias and variance regularization increases"
      ],
      "lessons": [
        "m03-l03"
      ]
    },
    "1402-090": {
      "correct": 2,
      "keyPoints": [
        "Binary target y in {0,1}: the output should be a probability between 0 and 1",
        "Sigmoid \\(\\sigma(z) = 1/(1+e^{-z})\\) maps any real number into (0,1)",
        "Pair sigmoid output with binary cross-entropy loss",
        "ReLU and Leaky ReLU are unbounded; tanh outputs (−1,1)"
      ],
      "model": "<p><strong>C (sigmoid) is correct.</strong> For tumor present (1) versus absent (0), the network should output \\(P(\\text{tumor} \\mid \\text{image})\\). The sigmoid \\(\\sigma(z) = \\dfrac{1}{1+e^{-z}}\\) squashes any score \\(z\\) into the interval (0,1), so its output can be read directly as a probability and thresholded (for example at 0.5, or at a lower threshold if missing a tumor is costlier). With binary cross-entropy loss it is exactly logistic regression on the learned features.</p>\n<ul>\n<li><strong>A, ReLU:</strong> \\(\\max(0,z)\\) is unbounded above, so outputs like 7.3 are not probabilities; it is a hidden-layer activation.</li>\n<li><strong>B, Leaky ReLU:</strong> also unbounded and can even be negative; hidden-layer use only.</li>\n<li><strong>D, tanh:</strong> outputs lie in (−1,1), not (0,1); you would have to rescale it, and it does not match the 0/1 labels or the cross-entropy loss.</li>\n</ul>",
      "mistakes": [
        "Choosing ReLU because it is the 'default' activation (it is the default for hidden layers, not outputs)",
        "Choosing tanh because it is also S-shaped (wrong range)"
      ],
      "lessons": [
        "m07-l03"
      ]
    },
    "1402-092": {
      "correct": 1,
      "keyPoints": [
        "With linear activations any stack of layers collapses to one matrix: \\(W = W_2 W_1\\)",
        "Network A: one 100×100 matrix, 10,000 weights, can be any linear map (rank up to 100)",
        "Network B: 100×10 + 10×100 = 2,000 weights; the 10-unit bottleneck limits the product to rank ≤ 10",
        "So A is more expressive, has more weights, costs more backprop operations and overfits more easily"
      ],
      "model": "<p><strong>B (A is more expressive than B) is correct.</strong></p>\n<p><strong>Step 1, count weights (ignoring biases).</strong> Network A connects 100 inputs directly to 100 outputs: \\(100 \\times 100 = 10{,}000\\) weights. Network B goes 100 → 10 → 100: \\(100 \\times 10 + 10 \\times 100 = 1{,}000 + 1{,}000 = 2{,}000\\) weights. (With biases: A has \\(10{,}000 + 100 = 10{,}100\\); B has \\(2{,}000 + 10 + 100 = 2{,}110\\).) So A has <em>more</em> weights; option A is false.</p>\n<p><strong>Step 2, what each network can compute.</strong> With linear activations, B computes \\(y = W_2 (W_1 x) = (W_2 W_1) x\\), a single 100×100 matrix. But \\(W_1\\) is 10×100 and \\(W_2\\) is 100×10, so their product has rank at most 10: B can only represent linear maps that pass through a 10-dimensional bottleneck. A computes \\(y = W x\\) with an unrestricted 100×100 matrix, which includes every map B can represent and many more (for example the identity, rank 100). So A is strictly more expressive. Adding linear layers never adds power; a narrow linear layer removes some.</p>\n<p><strong>Step 3, the other options.</strong> Backprop cost scales with the number of weights, so A (10,000) needs <em>more</em> operations than B (2,000): option C is false. A has more free parameters and more expressive power, so it is <em>more</em> prone to overfitting: option D is false.</p>\n<p>Clinical analogy: B is like compressing a 100-item report into 10 summary scores and rebuilding the report from those; information is lost in the middle, the way a linear autoencoder (equivalent to PCA) loses it.</p>",
      "mistakes": [
        "Assuming the deeper network (B) must be more expressive; with linear activations depth adds nothing",
        "Counting B as having more weights because it has more layers (2,000 vs 10,000)",
        "Forgetting the rank limit imposed by the 10-unit bottleneck"
      ],
      "lessons": [
        "m07-l02"
      ]
    },
    "1402-094": {
      "correct": 3,
      "keyPoints": [
        "A loss that does not go down means the model cannot even fit the training data (an optimization or underfitting problem)",
        "Fixes: tune the learning rate, normalize inputs, change or enlarge the architecture, check initialization and the data pipeline",
        "Regularization makes fitting the training data harder; it treats overfitting, not a stuck training loss"
      ],
      "model": "<p><strong>D (add regularization) is the unsuitable fix.</strong> If the training loss does not decrease, the network is failing to learn the training set at all. Regularization (L1/L2 penalties, dropout) deliberately constrains the model so it fits the training data <em>less</em> closely; it is the cure for a low training loss with a high validation loss (overfitting), and here it would make the problem worse.</p>\n<ul>\n<li><strong>A, change the architecture:</strong> a model that is too small, too deep without skip connections, or badly designed for the input can fail to learn; changing it is a reasonable fix.</li>\n<li><strong>B, change the learning rate:</strong> the first thing to check. Too large and the loss bounces or diverges; too small and it barely moves.</li>\n<li><strong>C, normalize inputs:</strong> raw pixel values in 0-255 or features on very different scales give an ill-conditioned loss surface and saturated units; scaling inputs often unblocks training.</li>\n</ul>",
      "mistakes": [
        "Treating every training problem as overfitting and reaching for regularization",
        "Not distinguishing training loss (fit) from validation loss (generalization)"
      ],
      "lessons": [
        "m07-l08"
      ]
    },
    "1402-095": {
      "correct": 3,
      "keyPoints": [
        "With all weights equal (e.g. zero), every neuron in a layer computes the same output and receives the same gradient",
        "They stay identical after every update: the symmetry is never broken",
        "The layer then behaves like a single neuron, wasting its capacity",
        "Fix: small random initialization (e.g. Xavier/Glorot or He)"
      ],
      "model": "<p><strong>D is the intended answer: the issue is symmetry among the neurons.</strong> The Persian option literally says \"because we want to create symmetry among all neurons\", which is the reverse of the real reason; the point the question is testing is that zero initialization <em>creates</em> a symmetry that we need to <em>break</em>. Among the four options it is the only one that names the actual mechanism, so it is the best choice.</p>\n<p><strong>The mechanism.</strong> If every weight starts at 0, all hidden neurons in a layer receive identical inputs, compute identical outputs, and during backprop receive identical gradients. After the update they are still identical, and so on forever. A layer of 100 hidden units then behaves like one unit copied 100 times. (With exactly zero weights and a ReLU or tanh, the gradients for the first layer are even zero, so it never moves.) Random initialization gives each neuron a different starting point, so they can learn different features.</p>\n<ul>\n<li><strong>A, overfitting:</strong> wrong; if anything, a symmetric network has too little effective capacity.</li>\n<li><strong>B, high bias:</strong> a consequence one could argue for (the collapsed network underfits), but it is not the reason usually given and does not name the cause.</li>\n<li><strong>C, gradient descent explores a small space:</strong> also loosely true as a consequence (the weights stay on the \"all neurons equal\" subspace), which is what makes this question slightly ambiguous, but the standard textbook answer is symmetry breaking.</li>\n</ul>",
      "mistakes": [
        "Taking the option's wording literally ('we want symmetry') and rejecting it; the tested concept is symmetry breaking",
        "Thinking zero weights cause overfitting",
        "Believing a constant non-zero initialization (e.g. all 0.5) fixes the problem; any identical values keep the symmetry"
      ],
      "lessons": [
        "m07-l06"
      ]
    },
    "1402-096": {
      "correct": 3,
      "keyPoints": [
        "Adaptive methods give each parameter its own step size based on its gradient history",
        "AdaGrad: divides by the root of the sum of all past squared gradients",
        "RMSProp: uses an exponential moving average of squared gradients",
        "Adam: RMSProp-style scaling plus momentum (first-moment average) and bias correction",
        "Plain SGD uses one global learning rate for every parameter"
      ],
      "model": "<p><strong>D (SGD) is correct.</strong> Plain stochastic gradient descent updates every weight with the same learning rate: \\(w \\leftarrow w - \\eta \\, g\\). Nothing about the step size adapts to each parameter.</p>\n<p>The other three are adaptive:</p>\n<ul>\n<li><strong>A, AdaGrad:</strong> \\(w \\leftarrow w - \\dfrac{\\eta}{\\sqrt{G + \\epsilon}}\\, g\\), where \\(G\\) is the running <em>sum</em> of squared gradients of that parameter. Rarely updated parameters keep large steps; frequently updated ones get small steps. Weakness: \\(G\\) only grows, so learning eventually stalls.</li>\n<li><strong>B, RMSProp:</strong> replaces the sum with a moving average, \\(v \\leftarrow \\beta v + (1-\\beta) g^2\\), and divides by \\(\\sqrt{v} + \\epsilon\\), fixing AdaGrad's stalling.</li>\n<li><strong>C, Adam:</strong> combines a momentum term (average of gradients, \\(m\\)) with RMSProp's average of squared gradients (\\(v\\)), plus bias correction; the most common default optimizer.</li>\n</ul>",
      "mistakes": [
        "Thinking SGD with momentum is adaptive (momentum smooths direction but still uses one global learning rate)",
        "Confusing 'stochastic' (mini-batch gradients) with 'adaptive' (per-parameter step sizes)"
      ],
      "lessons": [
        "m07-l05"
      ]
    },
    "1402-098": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "L1 adds λ·Σ|w|: a constant pull that drives weak weights exactly to zero (sparsity)",
        "L2 shrinks weights but almost never to exactly zero",
        "Dropout zeroes activations temporarily during training, not the learned weights",
        "So L1 (option A)"
      ],
      "model": "<p><strong>A (L1) is correct.</strong> The L1 penalty \\(\\lambda\\sum|w_j|\\) pushes every weight towards zero with the same force, however small the weight already is. A weight whose contribution to the fit is weaker than that pull is set exactly to zero; in one dimension the lasso solution is 0 whenever \\(|\\sum x_iy_i| \\le \\lambda/2\\). Geometrically, the L1 constraint region is a diamond with corners on the axes, where some weights are zero.</p>\n<p><strong>B</strong> L2's pull, \\(2\\lambda w\\), weakens as the weight shrinks, so weights become small but practically never exactly zero. <strong>C</strong> Dropout sets random units' outputs to zero during each training step only; the trained weights are not sparse. <strong>D</strong> is wrong because L1 does produce sparsity.</p>",
      "mistakes": [
        "Thinking dropout makes the weights sparse; it zeroes activations only temporarily",
        "Thinking L2 sets small weights to zero"
      ],
      "lessons": [
        "m03-l07"
      ]
    },
    "1402-100": {
      "correct": 2,
      "keyPoints": [
        "Backprop multiplies the incoming gradient by the local derivative \\(\\sigma'(z) = \\sigma(z)(1-\\sigma(z))\\)",
        "\\(\\sigma'(z)\\) is always positive and at most 0.25 (at z = 0)",
        "Positive factor: sign (direction) kept; factor ≤ 0.25: magnitude shrinks",
        "Repeated through many sigmoid layers this gives the vanishing gradient problem"
      ],
      "model": "<p><strong>C (shrinks, direction kept) is correct.</strong> By the chain rule, when the gradient passes backward through a sigmoid unit it is multiplied by the sigmoid's derivative:</p>\n\\[ \\frac{\\partial L}{\\partial z} = \\frac{\\partial L}{\\partial a}\\cdot \\sigma'(z), \\qquad \\sigma'(z) = \\sigma(z)\\,\\bigl(1-\\sigma(z)\\bigr). \\]\n<p>Because \\(0 &lt; \\sigma(z) &lt; 1\\), the product \\(\\sigma(1-\\sigma)\\) is always positive, so the sign of the gradient does not change. Its maximum is at \\(z=0\\): \\(0.5 \\times 0.5 = 0.25\\). Away from 0 it is smaller, for example at \\(z = 2\\): \\(\\sigma = 0.881\\), \\(\\sigma' = 0.881 \\times 0.119 \\approx 0.105\\). So the gradient is multiplied by a number between 0 and 0.25: its magnitude always shrinks.</p>\n<p>Through 5 sigmoid layers the gradient is multiplied by at most \\(0.25^5 \\approx 0.001\\): the vanishing gradient problem, and the reason ReLU (derivative 1 for positive inputs) replaced sigmoid in hidden layers.</p>\n<ul>\n<li><strong>A and B:</strong> the factor is never above 0.25, so the gradient never grows.</li>\n<li><strong>D:</strong> the factor is never negative, so the direction is never reversed.</li>\n</ul>",
      "mistakes": [
        "Thinking the derivative can exceed 1 (the sigmoid's maximum slope is 0.25)",
        "Confusing the sigmoid itself (range 0 to 1) with its derivative (range 0 to 0.25)"
      ],
      "lessons": [
        "m07-l04"
      ]
    },
    "1403-091": {
      "correct": 2,
      "keyPoints": [
        "Hidden pre-activation: \\(h = xW + c\\) with W all ones and c = [0, −1]",
        "Apply ReLU to the hidden layer (the classic XOR network); a purely linear network cannot solve XOR",
        "Output = 1·h1 − 2·h2 + 0",
        "Results: 0, 1, 1, 0, which is exactly XOR"
      ],
      "model": "<p><strong>C ([0, 1, 1, 0]) is correct.</strong> This is the classic XOR network from Goodfellow et al., <em>Deep Learning</em>, chapter 6, where the hidden layer uses ReLU, \\(\\max(0, z)\\). The question does not name the activation, but without a nonlinearity the network cannot compute XOR (see the check at the end).</p>\n<p><strong>Step 1, hidden pre-activations.</strong> Both hidden units receive \\(x_1 + x_2\\) (all weights are 1); unit 1 adds bias 0 and unit 2 adds bias −1.</p>\n<table>\n<tr><th>Input \\((x_1, x_2)\\)</th><th>\\(x_1+x_2\\)</th><th>\\(z_1\\)</th><th>\\(z_2\\)</th><th>\\(h = \\text{ReLU}(z)\\)</th><th>Output \\(h_1 - 2h_2\\)</th></tr>\n<tr><td>(0, 0)</td><td>0</td><td>0</td><td>−1</td><td>(0, 0)</td><td>0 − 0 = 0</td></tr>\n<tr><td>(1, 0)</td><td>1</td><td>1</td><td>0</td><td>(1, 0)</td><td>1 − 0 = 1</td></tr>\n<tr><td>(0, 1)</td><td>1</td><td>1</td><td>0</td><td>(1, 0)</td><td>1 − 0 = 1</td></tr>\n<tr><td>(1, 1)</td><td>2</td><td>2</td><td>1</td><td>(2, 1)</td><td>2 − 2 = 0</td></tr>\n</table>\n<p><strong>Step 2, read the output column:</strong> [0, 1, 1, 0], the XOR truth table.</p>\n<p><strong>Why the nonlinearity matters.</strong> If we skip ReLU, row (0,0) gives \\(0 - 2(-1) = 2\\) and the outputs are [2, 1, 1, 0], which is not XOR and not among the options. The ReLU \"clips\" unit 2 to 0 except when both inputs are 1; it acts as an AND detector, and subtracting twice the AND from the OR-like unit 1 gives XOR.</p>\n<ul>\n<li><strong>A [0,0,1,1]:</strong> that is just \\(x_2\\).</li>\n<li><strong>B [1,0,0,1]:</strong> XNOR, the opposite of XOR.</li>\n<li><strong>D [1,1,0,0]:</strong> that is \\(1 - x_2\\) (NOT \\(x_2\\)) for this input order; no step of the computation gives it.</li>\n</ul>",
      "mistakes": [
        "Forgetting the ReLU and getting 2 for input (0,0)",
        "Adding the bias to the wrong hidden unit (−1 belongs to unit 2)",
        "Applying weight −2 to unit 1 instead of unit 2"
      ],
      "lessons": [
        "m07-l01"
      ]
    },
    "1403-094": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Third appearance of the 100% / 42% pattern: severe overfitting",
        "Dropout regularizes and narrows the train-test gap",
        "GANs, sigmoid activation and the RMSprop optimizer do not target overfitting"
      ],
      "model": "<p><strong>B (dropout) is correct.</strong> Same question as 1400-098 (and 1401-075). A 58-point gap between 100% training and 42% test accuracy means the network memorised its training data. Dropout, which randomly silences units during training, is the option that directly regularizes the network and usually narrows the gap.</p>\n<p><strong>A</strong> Generative adversarial networks produce synthetic data; they are not a regularizer for this classifier. <strong>C</strong> A sigmoid activation does not reduce overfitting (it mainly risks vanishing gradients). <strong>D</strong> RMSprop is an optimizer: it affects the speed and stability of training, and training accuracy is already perfect.</p>",
      "mistakes": [
        "Choosing RMSprop because better optimization sounds helpful",
        "Not recognising the repeated question pattern"
      ],
      "lessons": [
        "m03-l06"
      ]
    },
    "1403-095": {
      "correct": 3,
      "keyPoints": [
        "Multiclass, one label per image: softmax output with categorical cross-entropy",
        "Softmax: \\(p_k = e^{z_k}/\\sum_j e^{z_j}\\), outputs are positive and sum to 1",
        "Sigmoid is for binary or multi-label outputs (each class independent)",
        "ReLU and tanh are hidden-layer activations"
      ],
      "model": "<p><strong>D (softmax) is correct.</strong> When an image belongs to exactly one of \\(K\\) classes (for example normal, benign, malignant), the last layer outputs \\(K\\) scores \\(z_1, \\dots, z_K\\) and softmax turns them into a probability distribution:</p>\n\\[ p_k = \\frac{e^{z_k}}{\\sum_{j=1}^{K} e^{z_j}}. \\]\n<p>Example: scores (2, 1, 0) give \\(e^2 = 7.389\\), \\(e^1 = 2.718\\), \\(e^0 = 1\\); sum = 11.107; probabilities 0.665, 0.245, 0.090, which sum to 1. The predicted class is the largest. It is trained with categorical cross-entropy.</p>\n<ul>\n<li><strong>A, ReLU:</strong> unbounded, not a probability; used in hidden layers.</li>\n<li><strong>B, sigmoid:</strong> gives each output its own 0-1 probability without forcing them to sum to 1; right for binary or multi-label tasks (a chest film can show both effusion and cardiomegaly), not for mutually exclusive classes.</li>\n<li><strong>C, tanh:</strong> range (−1, 1), a hidden-layer activation.</li>\n</ul>",
      "mistakes": [
        "Choosing sigmoid for a mutually exclusive multiclass task",
        "Forgetting that softmax outputs must sum to 1"
      ],
      "lessons": [
        "m07-l03"
      ]
    },
    "1403-098": {
      "correct": 1,
      "keyPoints": [
        "Weight matrix between layers of sizes m and n has m × n entries",
        "Hidden (25) to output (10): 25 × 10 = 250 weights",
        "Convention: shape (inputs × outputs) when computing h W; the transpose 10 × 25 if computing W h",
        "The 17 inputs only enter the first matrix (17 × 25)"
      ],
      "model": "<p><strong>B (25×10) is correct.</strong> The hidden-to-output matrix connects every one of the 25 hidden units to every one of the 10 output units, so it has \\(25 \\times 10 = 250\\) weights. Written as a row-vector computation, \\(\\mathbf{o} = \\mathbf{h} W_2 + \\mathbf{b}_2\\) with \\(\\mathbf{h}\\) of size 1×25 and \\(\\mathbf{o}\\) of size 1×10, \\(W_2\\) must be 25×10 (this is how Keras and NumPy code usually store it). In the column-vector convention, \\(\\mathbf{o} = W_2 \\mathbf{h}\\), the same matrix is written 10×25 (PyTorch's nn.Linear stores it this way); that option is not offered, so 25×10 is the answer.</p>\n<ul>\n<li><strong>A, 17×25:</strong> the input-to-hidden matrix \\(W_1\\) (425 weights).</li>\n<li><strong>C, 17×10:</strong> would connect inputs directly to outputs, skipping the hidden layer.</li>\n<li><strong>D, 10×17:</strong> mixes the output and input sizes; no layer connects these.</li>\n</ul>\n<p>Total network: \\(17 \\times 25 + 25 + 25 \\times 10 + 10 = 425 + 25 + 250 + 10 = 710\\) parameters including biases.</p>",
      "mistakes": [
        "Picking the input-to-hidden matrix (17×25)",
        "Getting confused by row versus column conventions; the two shapes are transposes of each other"
      ],
      "lessons": [
        "m07-l01"
      ]
    },
    "1404-082": {
      "correct": 1,
      "keyPoints": [
        "Each hidden neuron (perceptron) draws one straight line and outputs which side a point is on",
        "Class 1 sits inside a triangle bounded by three lines, a convex region",
        "A convex polygon with k sides needs k hidden neurons plus an AND-type output neuron",
        "Single perceptron = one line (not enough); 2 lines give an open wedge that still contains class-0 points"
      ],
      "model": "<p><strong>B (structure b: 3 hidden neurons and an output neuron D) is the best choice.</strong></p>\n<p><strong>Step 1, read the plot.</strong> The class-1 points cluster in a small triangle in the middle; class-0 points surround it on every side (upper left, right, and below). Three straight lines are drawn, and the triangle is the region that is above the shallow line, to the right of the steep rising line, and to the left of the steep falling line.</p>\n<p><strong>Step 2, what each neuron can do.</strong> A threshold neuron computes \\(\\text{step}(w_1 x_1 + w_2 x_2 + b)\\): it splits the plane with one straight line. To isolate a triangle you need three such half-planes, one per side, and then an output neuron that fires only if all three are \"on\": an AND, e.g. \\(\\text{step}(h_1 + h_2 + h_3 - 2.5)\\).</p>\n<p><strong>Step 3, check the options.</strong></p>\n<ul>\n<li><strong>(a) single perceptron, weights 1 and 1, bias −1.5:</strong> one line only. Class 1 is not linearly separable from class 0 here (there are zeros on both sides of any single line), so it fails.</li>\n<li><strong>(b) 3 hidden neurons + output D:</strong> exactly one hidden neuron per side of the triangle plus an AND output. This matches the data.</li>\n<li><strong>(c) 2 hidden neurons:</strong> the weights on the original page are \\(h_1 = \\text{step}(x_1 + x_2 - 0.5)\\), \\(h_2 = \\text{step}(-x_1 - x_2 + 1.5)\\) and output \\(D = \\text{step}(h_1 + h_2 - 1.5)\\). The two lines \\(x_1 + x_2 = 0.5\\) and \\(x_1 + x_2 = 1.5\\) are parallel, so this network fires inside a diagonal <em>band</em> (it is the classic XOR network). A band cannot enclose a triangle.</li>\n<li><strong>(d) 4 hidden neurons:</strong> input weights 3, −3, 0, 0 for \\(x_1\\) and 0, 0, 3, −3 for \\(x_2\\) with biases −1, 2, −1, 2, and output \\(\\text{step}(2h_1 + 2h_2 + 2h_3 + 2h_4 - 7)\\), which fires only when all four hidden units fire. That is the axis-aligned square \\(1/3 &lt; x_1 &lt; 2/3\\), \\(1/3 &lt; x_2 &lt; 2/3\\): four edges parallel to the axes, not the three slanted edges of the plotted triangle.</li>\n</ul>\n<p>Rule to remember: one hidden layer of threshold units carves out any convex polygon (one unit per edge, output = AND); a second hidden layer allows unions of such regions (OR), i.e. non-convex shapes.</p>\n<p><em>Source note:</em> the option networks were read from the original 1404 exam page (page 12 of the PDF); the course image shows only the data panel (a).</p>",
      "mistakes": [
        "Choosing the single perceptron because it is simplest; the data are not linearly separable",
        "Choosing more hidden neurons on the idea that bigger is always better",
        "Thinking two lines can enclose a bounded region"
      ],
      "lessons": [
        "m07-l01"
      ]
    },
    "1404-087": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Many layers and parameters mean very high capacity: low bias, high variance",
        "Without regularization such a network tends to memorise its training data: overfitting",
        "High bias and underfitting (A) are problems of too-simple models",
        "Irreducible error (B) does not depend on the model; adding capacity does not lower both bias and variance (D)"
      ],
      "model": "<p><strong>C is correct.</strong> A deep network with many layers and parameters can represent extremely complex functions, so its bias is low. With nothing to restrain it (no weight decay, dropout, early stopping or augmentation) it can fit the noise and peculiarities of the training set: high variance, seen as overfitting, with excellent training and much worse test performance.</p>\n<p><strong>A</strong> High bias and underfitting belong to models that are too simple. <strong>B</strong> Irreducible error comes from noise in the outcome and is the same for every model, so training a deep network does not cause it. <strong>D</strong> Adding capacity lowers bias but raises variance; it does not reduce both, and without regularization the net effect on test error is usually harmful.</p>",
      "mistakes": [
        "Thinking large networks underfit because they are hard to train",
        "Choosing D because deep networks often perform well; their success relies on regularization and large data"
      ],
      "lessons": [
        "m03-l06"
      ]
    },
    "1404-088": {
      "correct": 1,
      "keyPoints": [
        "Binary outcome (influenza vs other): sigmoid output gives P(influenza) in (0,1)",
        "Binary cross-entropy: \\(-[y\\log p + (1-y)\\log(1-p)]\\), the negative log-likelihood of a Bernoulli outcome",
        "ReLU output is not a probability; tanh is in (−1,1); hinge loss gives margins, not probabilities",
        "Sigmoid + BCE = logistic regression on learned features"
      ],
      "model": "<p><strong>B (sigmoid + binary cross-entropy) is correct.</strong> The sigmoid output \\(p = \\sigma(z) \\in (0,1)\\) is the predicted probability of influenza, and binary cross-entropy</p>\n\\[ L = -\\bigl[y \\log p + (1-y)\\log(1-p)\\bigr] \\]\n<p>is the negative log-likelihood of a yes/no outcome, so minimizing it gives well-calibrated probabilities. Example: a flu patient (\\(y=1\\)) predicted at \\(p = 0.9\\) costs \\(-\\ln 0.9 = 0.105\\); predicted at \\(p = 0.1\\) costs \\(-\\ln 0.1 = 2.303\\), a heavy penalty for a confident mistake. The pair also has a neat gradient, \\(\\partial L/\\partial z = p - y\\), which does not vanish when the sigmoid saturates on a wrong answer.</p>\n<ul>\n<li><strong>A, ReLU + BCE:</strong> ReLU outputs can exceed 1 (and \\(\\log(1-p)\\) would be undefined), so it cannot model a probability.</li>\n<li><strong>C, tanh + MSE:</strong> tanh's range is (−1,1), and MSE with a squashing output learns slowly when it saturates; it is not a probability model.</li>\n<li><strong>D, softmax + hinge:</strong> hinge loss (SVM) optimizes a margin, not probabilities; softmax with two classes would work with cross-entropy, not with hinge.</li>\n</ul>",
      "mistakes": [
        "Choosing ReLU because BCE in the same option is correct (both parts must be right)",
        "Thinking MSE is the natural loss for classification"
      ],
      "lessons": [
        "m07-l03"
      ]
    },
    "1404-090": {
      "correct": 1,
      "keyPoints": [
        "Momentum keeps a running average of past gradients: \\(v \\leftarrow \\beta v + g\\), \\(w \\leftarrow w - \\eta v\\)",
        "Oscillating components cancel out, consistent components add up",
        "Result: fewer zig-zags across narrow valleys and faster progress along them",
        "A high constant learning rate causes oscillation or divergence, the opposite of the goal"
      ],
      "model": "<p><strong>B (momentum) is correct.</strong> On a long narrow valley of the loss surface, plain gradient descent zig-zags from wall to wall while creeping slowly along the floor. Momentum replaces the raw gradient with a velocity that accumulates past gradients, \\(v_t = \\beta v_{t-1} + g_t\\) with \\(\\beta\\) typically 0.9, and steps \\(w \\leftarrow w - \\eta v_t\\). The side-to-side components alternate in sign and cancel; the along-the-valley component has a constant sign and builds up (up to about \\(1/(1-\\beta) = 10\\) times for \\(\\beta = 0.9\\)). Training becomes both faster and smoother, like a heavy ball rolling down a slope.</p>\n<ul>\n<li><strong>A, high constant learning rate:</strong> makes oscillations larger and can make training diverge.</li>\n<li><strong>C, fewer parameters:</strong> changes model capacity, not the optimizer's stability; it may cause underfitting.</li>\n<li><strong>D, remove nonlinear activations:</strong> turns the network into a linear model that cannot learn retinal disease patterns; not an optimization method.</li>\n</ul>",
      "mistakes": [
        "Assuming a bigger learning rate always means faster convergence",
        "Confusing momentum with adaptive per-parameter learning rates (that is RMSProp/Adam; Adam includes momentum as well)"
      ],
      "lessons": [
        "m07-l05"
      ]
    },
    "1404-091": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "SGD updates the weights after each example or small mini-batch, so it makes many cheap updates per pass through the data",
        "That speeds up learning on large datasets such as CT scans and keeps each step within memory",
        "Computing the gradient on the whole dataset each step (A) describes batch gradient descent itself",
        "SGD still needs a tuned, usually decaying, learning rate (B is false); activation functions are unrelated (D)"
      ],
      "model": "<p><strong>C is correct.</strong> Stochastic gradient descent estimates the gradient from one example or, as in practice, a small mini-batch, and updates the weights immediately. With 100,000 CT slices and batches of 32 that is 3,125 updates per pass through the data instead of one, and each update is small enough to fit in GPU memory. The estimate is noisy but unbiased, so learning proceeds much faster in practice. (Strictly, \"SGD\" means one example per update; deep-learning usage applies the name to mini-batch training, as option C does.)</p>\n<p><strong>A</strong> describes batch gradient descent, exactly what SGD avoids. <strong>B</strong> is false: SGD still needs a carefully chosen learning rate, usually decreased during training to damp the noise near the minimum. <strong>D</strong> is unrelated: the optimizer does not remove or change the network's activation functions.</p>",
      "mistakes": [
        "Choosing A because a full-dataset gradient sounds more accurate; that is batch GD, not SGD's advantage",
        "Believing SGD removes the need to tune the learning rate"
      ],
      "lessons": [
        "m03-l04"
      ]
    },
    "1404-092": {
      "correct": 2,
      "keyPoints": [
        "Batch norm standardizes each unit's pre-activations over the mini-batch: \\(\\hat{x} = (x-\\mu_B)/\\sqrt{\\sigma_B^2+\\epsilon}\\)",
        "Then rescales with learned \\(\\gamma\\) and \\(\\beta\\): \\(y = \\gamma \\hat{x} + \\beta\\)",
        "Benefits: more stable, faster training, higher usable learning rates, less sensitivity to initialization",
        "It does not reduce input dimensions and does not replace the activation function"
      ],
      "model": "<p><strong>C is correct.</strong> For each unit, batch normalization computes the mean \\(\\mu_B\\) and variance \\(\\sigma_B^2\\) of its values over the current mini-batch of ECGs, standardizes them, \\(\\hat{x} = (x - \\mu_B)/\\sqrt{\\sigma_B^2 + \\epsilon}\\), and then applies a learned scale and shift, \\(y = \\gamma \\hat{x} + \\beta\\). Keeping every layer's inputs on a stable scale means later layers are not chasing a moving target, so training is more stable, tolerates larger learning rates, converges faster, and is less sensitive to initialization. At test time it uses running averages of \\(\\mu\\) and \\(\\sigma^2\\) collected during training.</p>\n<p>Mini example: four values 2, 4, 6, 8 in a batch have mean 5 and variance \\((9+1+1+9)/4 = 5\\); standardized they become about −1.34, −0.45, 0.45, 1.34.</p>\n<ul>\n<li><strong>A, reduces input dimensions:</strong> no; the number of features is unchanged (that would be PCA or pooling).</li>\n<li><strong>B, replaces ReLU:</strong> no; batch norm is an affine operation and is used together with an activation, usually just before it.</li>\n<li><strong>D, adds nonlinear parameters:</strong> its parameters \\(\\gamma, \\beta\\) are a linear scale and shift, two per unit.</li>\n</ul>",
      "mistakes": [
        "Confusing batch norm with input preprocessing or dimensionality reduction",
        "Thinking batch norm is a nonlinearity"
      ],
      "lessons": [
        "m07-l08"
      ]
    },
    "1404-093": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Early stopping monitors validation performance and stops when it no longer improves",
        "Its purpose is to prevent overfitting (it is a form of regularization)",
        "It does not change the learning rate (A), the architecture (B) or the weights' scale (D)"
      ],
      "model": "<p><strong>C is correct.</strong> Early stopping sets aside a validation set, evaluates the model on it after every epoch, and stops training once validation performance has not improved for a set number of epochs (the patience), keeping the best weights seen. Training longer would keep lowering the training loss while the model starts fitting noise in the diabetes records, so stopping at the validation optimum prevents overfitting.</p>\n<p><strong>A</strong> describes learning-rate warm-up or schedules, not early stopping. <strong>B</strong> describes changing the architecture. <strong>D</strong> describes weight normalization or weight decay; vanishing gradients are addressed by activations, initialization and normalization layers, not by stopping early.</p>",
      "mistakes": [
        "Monitoring the training loss instead of the validation loss",
        "Confusing early stopping with learning-rate schedules"
      ],
      "lessons": [
        "m03-l07"
      ]
    },
    "1404-096": {
      "correct": 3,
      "keyPoints": [
        "Without nonlinear activations, stacked layers collapse to one linear map (true)",
        "Max pooling reduces spatial size, computation and later-layer parameters, and gives small-shift invariance (true)",
        "Batch norm stabilizes training, allows higher learning rates, reduces sensitivity to initialization (true)",
        "RNNs do not fix vanishing gradients in CNNs; tanh/sigmoid RNNs themselves suffer badly from vanishing gradients (false)",
        "Real fixes: ReLU, careful initialization, batch norm, residual (skip) connections; LSTM/GRU for sequences"
      ],
      "model": "<p><strong>D is the incorrect statement.</strong> It mixes up two architectures and gets the cause and cure backwards. Vanishing gradients in deep CNNs are addressed with ReLU-type activations, good initialization (He), batch normalization and especially residual (skip) connections as in ResNet. RNNs are a different family for sequences, and plain RNNs with tanh or sigmoid are the textbook <em>victims</em> of vanishing gradients through time; that is why LSTM and GRU gating was invented to learn long-range dependencies.</p>\n<ul>\n<li><strong>A (correct):</strong> a composition of linear (affine) layers is itself affine, \\(W_2(W_1 x + b_1) + b_2 = (W_2 W_1)x + (W_2 b_1 + b_2)\\), so a network without nonlinearities is equivalent to linear regression (or logistic regression with a sigmoid output).</li>\n<li><strong>B (correct):</strong> 2×2 max pooling with stride 2 keeps the largest value in each window, cutting a 64×64 feature map to 32×32 (4 times fewer values), which reduces computation and the size of later fully connected layers, and makes the output tolerant to small shifts of a feature within the window.</li>\n<li><strong>C (correct):</strong> the standard list of batch norm's benefits.</li>\n</ul>",
      "mistakes": [
        "Accepting D because it contains familiar keywords (vanishing gradient, tanh, long-term dependencies)",
        "Rejecting B because pooling itself has no parameters (it reduces the parameters of the layers that follow)"
      ],
      "lessons": [
        "m07-l02"
      ]
    },
    "1404-105": {
      "correct": 1,
      "keyPoints": [
        "An MLP takes a fixed-length feature vector and has no built-in notion of order or space",
        "That fits tabular EHR data: each patient is one row of features (age, labs, vitals)",
        "Sequences and signals: RNN/LSTM, 1-D CNN or Transformer",
        "Images (spatial hierarchies): CNN; long-range dependencies in text: Transformer"
      ],
      "model": "<p><strong>B (tabular data from electronic health records) is correct.</strong> A multilayer perceptron connects every input to every hidden unit and treats the input as an unordered fixed-length vector. That matches tabular data: each patient is a row such as (age 63, creatinine 1.4, HbA1c 7.9, systolic BP 148, ...), where column order carries no meaning. (In practice gradient-boosted trees often compete strongly with MLPs on tabular data, but among the options the MLP fits only this one.)</p>\n<ul>\n<li><strong>A, temporal sequences (ECG, EEG):</strong> need models that share weights across time and track order, such as RNN/LSTM, 1-D CNNs or Transformers.</li>\n<li><strong>C, spatial hierarchies in images:</strong> the specialty of CNNs, whose local filters and weight sharing build edges → textures → structures; an MLP on raw pixels ignores the 2-D layout and needs huge numbers of weights.</li>\n<li><strong>D, long-range dependencies in text reports:</strong> handled by Transformers (self-attention) or, earlier, LSTMs.</li>\n</ul>",
      "mistakes": [
        "Thinking an MLP is the best model for every data type because it is a universal approximator",
        "Confusing the architecture-to-data matching (CNN: images, RNN/Transformer: sequences, MLP: tabular)"
      ],
      "lessons": [
        "m07-l01"
      ]
    },
    "1404-109": {
      "correct": 0,
      "keyPoints": [
        "Batch norm was introduced (Ioffe and Szegedy, 2015) to reduce internal covariate shift",
        "Internal covariate shift: the distribution of each layer's inputs changes as earlier layers' weights change",
        "Later work suggests the real benefit is a smoother loss landscape, but the stated purpose is still the exam answer",
        "Batch norm does not add capacity, does not create sparsity, and does not replace nonlinearities"
      ],
      "model": "<p><strong>A is correct.</strong> Batch normalization was proposed by Ioffe and Szegedy (2015) explicitly to reduce <em>internal covariate shift</em>: as the weights of early layers change during training, the distribution of the inputs seen by later layers keeps shifting, so each layer must keep re-adapting. Normalizing each layer's inputs to mean 0 and variance 1 over the mini-batch (then rescaling with learned \\(\\gamma, \\beta\\)) keeps those distributions stable, which allows higher learning rates and faster, more stable training. (Later research, e.g. Santurkar et al. 2018, argued that the main benefit is a smoother optimization landscape rather than reduced covariate shift; the exam expects the classic stated purpose.)</p>\n<ul>\n<li><strong>B, increase capacity:</strong> batch norm adds only a scale and shift per unit; its role is optimization, not expressive power.</li>\n<li><strong>C, sparsity constraints:</strong> that is L1 regularization.</li>\n<li><strong>D, replace nonlinear activations:</strong> batch norm is an affine transform at inference time and is used alongside activations, not instead of them.</li>\n</ul>",
      "mistakes": [
        "Choosing 'increase capacity' because batch norm adds parameters (only two per unit)",
        "Confusing batch norm with L1 regularization or with an activation function"
      ],
      "lessons": [
        "m07-l08"
      ]
    },
    "1404-110": {
      "correct": 1,
      "keyPoints": [
        "Dropout sets each neuron's output to zero with probability p (e.g. 0.5) on each training step",
        "A different random subset is dropped every step; at test time all neurons are used (with scaling)",
        "Prevents co-adaptation and approximates averaging an ensemble of thinned networks",
        "It is not weight freezing, not a learning-rate schedule, and not input noise"
      ],
      "model": "<p><strong>B is correct.</strong> On every training step, dropout randomly switches off each neuron (sets its output to 0) with probability \\(p\\), for example \\(p = 0.5\\) in hidden layers. Each step therefore trains a different \"thinned\" sub-network, and no neuron can count on particular partners being present, so the network learns redundant, more robust features. At test time all neurons are active; with the usual \"inverted dropout\" the kept activations are multiplied by \\(1/(1-p)\\) during training (×2 for \\(p = 0.5\\)) so that expected values match at test time. A network with \\(n\\) droppable units implicitly averages over up to \\(2^n\\) sub-networks.</p>\n<ul>\n<li><strong>A, freezing a random subset of weights:</strong> frozen weights still contribute to the forward pass and only stop updating; dropout removes whole units from the forward pass (DropConnect, which drops individual weights, is a different method).</li>\n<li><strong>C, scaling down the learning rate each epoch:</strong> that is learning-rate decay.</li>\n<li><strong>D, adding noise to the input layer:</strong> that is noise injection or augmentation (dropout can be applied to inputs, but its defining idea is disabling neurons).</li>\n</ul>",
      "mistakes": [
        "Thinking dropout is also applied at test time",
        "Confusing dropout (units removed) with freezing weights (units kept, updates stopped)"
      ],
      "lessons": [
        "m07-l07"
      ]
    },
    "1404-112": {
      "correct": 2,
      "keyPoints": [
        "Adam keeps per-parameter running averages of the gradient (m) and squared gradient (v)",
        "Each parameter's step is about \\(\\eta \\, \\hat{m}/(\\sqrt{\\hat{v}}+\\epsilon)\\): automatically adapted per parameter",
        "It still has hyperparameters (learning rate, β1 = 0.9, β2 = 0.999, ε) that may need tuning",
        "No global-minimum guarantee on non-convex neural-network losses"
      ],
      "model": "<p><strong>C is correct.</strong> Adam maintains, for every parameter separately, a moving average of its gradient \\(m\\) (momentum) and of its squared gradient \\(v\\), corrects both for their start-up bias, and updates</p>\n\\[ w \\leftarrow w - \\eta \\frac{\\hat{m}}{\\sqrt{\\hat{v}} + \\epsilon}. \\]\n<p>A parameter whose gradients are consistently large gets its step scaled down; one with small or rare gradients gets a relatively larger step. This per-parameter automatic step size is what \"adaptive learning rate\" means, and it makes Adam a robust default for medical imaging and other models with millions of parameters on very different scales.</p>\n<ul>\n<li><strong>A, a manually set constant rate for all parameters:</strong> describes plain SGD, the opposite.</li>\n<li><strong>B, eliminates all hyperparameter tuning:</strong> false; the base learning rate \\(\\eta\\) (default 0.001), \\(\\beta_1 = 0.9\\), \\(\\beta_2 = 0.999\\) and \\(\\epsilon\\) remain, and \\(\\eta\\) often still needs tuning.</li>\n<li><strong>D, guarantees the global minimum:</strong> no optimizer guarantees this on a non-convex loss; Adam can even converge to worse solutions than SGD in some settings.</li>\n</ul>",
      "mistakes": [
        "Believing 'adaptive' means 'no tuning needed'",
        "Believing any optimizer guarantees a global minimum for deep networks"
      ],
      "lessons": [
        "m07-l05"
      ]
    }
  }
});
