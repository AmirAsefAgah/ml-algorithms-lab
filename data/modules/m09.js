AIM.registerModule({
  "id": "m09",
  "title": "Sequences, NLP and large language models",
  "summary": "Sequences and language: recurrent networks (RNN, LSTM, GRU) and their vanishing-gradient problem; deep learning on ECG, EEG and other biosignals, and brain imaging as data; text processing from tokens and TF-IDF to word embeddings; encoder-decoder models, attention and Transformers; BERT, GPT and biomedical language models; how large language models are trained; hallucination, prompting and retrieval-augmented generation; and medical foundation models such as Med-PaLM with their evaluation and risks.",
  "objectives": [
    "Explain how an RNN shares weights across time, count its parameters and explain the vanishing gradient",
    "Use the LSTM cell equation to predict what the forget and input gates do",
    "Choose a model for ECG, EEG or other biosignals (1D CNN, LSTM, CNN-LSTM) and explain sampling limits",
    "Describe EEG, fMRI and PET data in the shape a model sees, including band power",
    "Turn text into tokens, bag-of-words and TF-IDF vectors and compute a TF-IDF weight",
    "Compute cosine similarity between word embeddings and explain word2vec",
    "Compute attention weights and explain why attention fixed the seq2seq bottleneck",
    "Explain self-attention, multi-head attention and positional encoding, and count attention parameters",
    "Choose between BERT, GPT and encoder-decoder models for a task such as sentiment analysis",
    "Describe pretraining, fine-tuning, RLHF and decoding settings of large language models",
    "Explain hallucination and the roles of prompt engineering and RAG, and answer reading questions on them",
    "Evaluate claims about medical LLMs, including confidence intervals for benchmark scores and safety risks"
  ],
  "lessons": [
    {
      "id": "m09-l01",
      "title": "Recurrent neural networks: memory for sequences",
      "minutes": 40,
      "topics": [
        "SEQ-01"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> RNN questions ask you to (1) <strong>count the parameters</strong> of a small recurrent network, (2) name the <strong>main weakness</strong> of a plain RNN on long sequences (vanishing gradients) and (3) pick which models are, or are not, built for <strong>sequential data</strong>. Essentials: one set of weights is reused at every time step, so the parameter count does not depend on the sequence length T; with D inputs, H hidden units and O outputs it is \\(H(D + H + 1) + O(H + 1)\\). Tiny example: D = 3, H = 2, O = 1 gives \\(2 \\times 6 + 1 \\times 3 = 15\\). Common trap: forgetting the recurrent matrix \\(W_{hh}\\) (H × H), or multiplying by T. Past questions: 1400-087 (parameter count), 1404-107 (long vital-sign sequences), 1403-090 and 1404-083 (which models handle sequences). Lab, 3 minutes: the activations lab below shows why gradients shrink step after step.</p>\n</div>\n\n<h2>Why ordinary networks struggle with sequences</h2>\n<p>Much clinical data arrives as a <strong>sequence</strong>: heart rate every minute in the ICU, an ECG sampled 500 times a second, the words of a discharge letter, a patient's visits over ten years. Three things make sequences awkward for the multilayer perceptron (MLP) of the deep-learning course:</p>\n<ul>\n<li><strong>Length varies.</strong> One admission has 30 hourly measurements, another 300. An MLP needs a fixed number of inputs.</li>\n<li><strong>Order matters.</strong> \"No chest pain, but dyspnoea\" and \"chest pain, but no dyspnoea\" contain the same words.</li>\n<li><strong>The same pattern can appear anywhere.</strong> A run of tachycardia means the same thing at hour 3 or hour 30, so the network should not need separate weights for every position.</li>\n</ul>\n<p>A <span class=\"term\" data-term=\"Recurrent neural network\">recurrent neural network</span> (RNN) solves all three by reading the sequence <strong>one step at a time</strong> and carrying a running summary, its memory, from step to step.</p>\n\n<h2>The recurrence in one line</h2>\n<p>At each time step t the RNN receives an input vector \\(x_t\\) (for example this minute's heart rate, blood pressure and SpO<sub>2</sub>) and updates its <span class=\"term\" data-term=\"Hidden state\">hidden state</span> \\(h_t\\):</p>\n<div class=\"callout math\">\n\\[ h_t = \\tanh\\!\\left(W_{xh}\\,x_t + W_{hh}\\,h_{t-1} + b_h\\right), \\qquad \\hat y = \\sigma\\!\\left(W_{hy}\\,h_T + b_y\\right) \\]\n<ul>\n<li>\\(x_t\\): input at step t, a vector of D numbers.</li>\n<li>\\(h_t\\): hidden state, a vector of H numbers; \\(h_0\\) usually starts as zeros.</li>\n<li>\\(W_{xh}\\) (H × D): input-to-hidden weights. \\(W_{hh}\\) (H × H): hidden-to-hidden, the <em>recurrent</em> weights that carry the memory. \\(b_h\\): H biases.</li>\n<li>\\(W_{hy}\\) (O × H) and \\(b_y\\): the output layer, here read once from the last state \\(h_T\\) (for example a sigmoid giving the probability of deterioration).</li>\n</ul>\n<p>The crucial point: <strong>the same</strong> \\(W_{xh}\\), \\(W_{hh}\\) and \\(b_h\\) are used at every step. This is called <em>parameter sharing</em>.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Run an RNN by hand.</strong> One hidden unit, no bias, \\(w_x = 1\\), \\(w_h = 0.5\\), inputs \\(x = (1, 0, 0)\\), \\(h_0 = 0\\).</p>\n<ol>\n<li>\\(h_1 = \\tanh(1 \\times 1 + 0.5 \\times 0) = \\tanh(1) = 0.762\\)</li>\n<li>\\(h_2 = \\tanh(0 + 0.5 \\times 0.762) = \\tanh(0.381) = 0.364\\)</li>\n<li>\\(h_3 = \\tanh(0 + 0.5 \\times 0.364) = \\tanh(0.182) = 0.180\\)</li>\n</ol>\n<p>The single input at step 1 is still \"remembered\" at step 3, but it fades by roughly half each step. That fading is the seed of the vanishing-gradient problem below.</p>\n</div>\n\n<h2>Unrolling: one network, many copies</h2>\n<p>Drawing the loop out over time (\"unrolling\") turns the RNN into a deep feed-forward network with one layer per time step, in which every layer has the <em>same</em> weights.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 680 190\" role=\"img\" aria-label=\"An RNN unrolled over three time steps: each step takes input x_t and the previous hidden state, produces h_t, with the same weights at every step; the last state feeds the output\">\n  <defs><marker id=\"m09r1\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <g font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">\n    <text x=\"40\" y=\"96\">h₀ = 0</text>\n    <line x1=\"72\" y1=\"92\" x2=\"118\" y2=\"92\" stroke=\"currentColor\" marker-end=\"url(#m09r1)\"/>\n    <rect x=\"120\" y=\"65\" width=\"110\" height=\"55\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"175\" y=\"97\">h₁</text>\n    <rect x=\"300\" y=\"65\" width=\"110\" height=\"55\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"355\" y=\"97\">h₂</text>\n    <rect x=\"480\" y=\"65\" width=\"110\" height=\"55\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"535\" y=\"97\">h₃ = h_T</text>\n    <line x1=\"230\" y1=\"92\" x2=\"298\" y2=\"92\" stroke=\"var(--exam)\" stroke-width=\"2\" marker-end=\"url(#m09r1)\"/><text x=\"264\" y=\"84\" font-size=\"12\">W_hh</text>\n    <line x1=\"410\" y1=\"92\" x2=\"478\" y2=\"92\" stroke=\"var(--exam)\" stroke-width=\"2\" marker-end=\"url(#m09r1)\"/><text x=\"444\" y=\"84\" font-size=\"12\">W_hh</text>\n    <text x=\"175\" y=\"178\">x₁</text><line x1=\"175\" y1=\"164\" x2=\"175\" y2=\"122\" stroke=\"currentColor\" marker-end=\"url(#m09r1)\"/><text x=\"196\" y=\"148\" font-size=\"12\">W_xh</text>\n    <text x=\"355\" y=\"178\">x₂</text><line x1=\"355\" y1=\"164\" x2=\"355\" y2=\"122\" stroke=\"currentColor\" marker-end=\"url(#m09r1)\"/><text x=\"376\" y=\"148\" font-size=\"12\">W_xh</text>\n    <text x=\"535\" y=\"178\">x₃</text><line x1=\"535\" y1=\"164\" x2=\"535\" y2=\"122\" stroke=\"currentColor\" marker-end=\"url(#m09r1)\"/><text x=\"556\" y=\"148\" font-size=\"12\">W_xh</text>\n    <line x1=\"535\" y1=\"65\" x2=\"535\" y2=\"30\" stroke=\"currentColor\" marker-end=\"url(#m09r1)\"/><text x=\"535\" y=\"20\">ŷ (W_hy)</text>\n  </g>\n</svg>\n<figcaption>Three time steps of one RNN. The arrows labelled W_hh are the same matrix every time; so are the W_xh arrows. Length T only changes how many copies are drawn, not how many weights exist.</figcaption>\n</figure>\n<p>Training uses <span class=\"term\" data-term=\"Backpropagation through time\">backpropagation through time</span> (BPTT): ordinary backpropagation applied to the unrolled network, adding up the gradient contributions that each shared weight receives at every step.</p>\n\n<h2>Counting parameters</h2>\n<div class=\"callout math\">\n\\[ \\underbrace{H \\times D}_{W_{xh}} + \\underbrace{H \\times H}_{W_{hh}} + \\underbrace{H}_{b_h} + \\underbrace{O \\times H}_{W_{hy}} + \\underbrace{O}_{b_y} \\;=\\; H(D + H + 1) + O(H + 1) \\]\n<p>No T anywhere: a sequence of 10 steps and one of 10,000 steps use exactly the same weights.</p>\n</div>\n<div class=\"callout example\">\n<p><strong>Small check.</strong> D = 3 inputs, H = 2 hidden units, O = 1 output: \\(W_{xh}\\) has 6, \\(W_{hh}\\) 4, \\(b_h\\) 2, \\(W_{hy}\\) 2, \\(b_y\\) 1; total 15 = \\(2(3 + 2 + 1) + 1(2 + 1)\\).</p>\n<p><strong>The exam numbers (1400-087).</strong> D = 300, H = 400 tanh units, O = 1 sigmoid unit, all units with a bias:</p>\n<ul>\n<li>\\(W_{xh}\\): \\(400 \\times 300 = 120{,}000\\)</li>\n<li>\\(W_{hh}\\): \\(400 \\times 400 = 160{,}000\\)</li>\n<li>\\(b_h\\): 400; \\(W_{hy}\\): 400; \\(b_y\\): 1</li>\n<li>Total: \\(400 \\times 701 + 401 = 280{,}801\\)</li>\n</ul>\n<p>None of the printed options equals 280,801. Option A (120,801) is exactly what you get if you leave out the 160,000 recurrent weights: \\(120{,}000 + 400 + 400 + 1\\). A is the only option with the right <em>shape</em> (no factor T, every bias counted), but its number omits \\(W_{hh}\\), which every recurrent network has. The course therefore marks this question as source-disputed and excludes it from scoring; the worked answer below explains both points. The lessons to keep: never multiply by T, and never forget the H × H recurrent matrix.</p>\n</div>\n\n<h2>Shapes of sequence problems</h2>\n<table class=\"data\">\n<thead><tr><th>Pattern</th><th>Input → output</th><th>Clinical example</th></tr></thead>\n<tbody>\n<tr><td>Many-to-one</td><td>whole sequence → one label</td><td>48 hours of ICU vitals → in-hospital mortality; a review → sentiment</td></tr>\n<tr><td>Many-to-many (aligned)</td><td>one output per step</td><td>label each ECG beat; tag each word of a note as drug, dose or other</td></tr>\n<tr><td>One-to-many</td><td>one input → sequence</td><td>image → caption or report (with a CNN encoder)</td></tr>\n<tr><td>Sequence-to-sequence</td><td>sequence → different-length sequence</td><td>translation, summarising a note (the encoder-decoder lesson)</td></tr>\n</tbody>\n</table>\n<p>A <strong>bidirectional RNN</strong> runs one RNN forwards and another backwards and joins their states, so each position sees both its past and its future. This helps tagging a finished note but is impossible for real-time monitoring, where the future has not happened yet.</p>\n\n<h2>The main weakness: vanishing and exploding gradients</h2>\n<p>To learn that a drop in blood pressure at hour 2 predicts death at hour 40, the gradient of the loss must travel back 38 steps. At every step it is multiplied by the recurrent weights and by the derivative of tanh (which is at most 1, and much smaller when a unit saturates). Roughly:</p>\n<div class=\"callout math\">\n\\[ \\frac{\\partial h_T}{\\partial h_k} = \\prod_{t=k+1}^{T} \\frac{\\partial h_t}{\\partial h_{t-1}}, \\qquad \\text{each factor} \\approx W_{hh}^{\\top}\\,\\mathrm{diag}\\!\\left(\\tanh'(\\cdot)\\right) \\]\n<p>If the typical factor is below 1 the product shrinks exponentially (<span class=\"term\" data-term=\"Vanishing gradient\">vanishing gradient</span>); above 1 it grows exponentially (<em>exploding gradient</em>).</p>\n</div>\n<div class=\"callout example\">\n<p>A factor of 0.9 per step over 50 steps: \\(0.9^{50} = 0.005\\), so the early input gets 0.5% of the learning signal. A factor of 1.1 over 50 steps: \\(1.1^{50} \\approx 117\\), and training blows up. A plain RNN therefore learns short-range patterns well and long-range ones badly.</p>\n</div>\n<p>Remedies, and which problem each one targets:</p>\n<ul>\n<li><strong>Gated cells, LSTM and GRU</strong> (next lesson): the main fix for vanishing gradients; their additive memory path lets gradients pass many steps.</li>\n<li><strong>Gradient clipping</strong>: rescale the gradient when its norm exceeds a threshold; this fixes <em>exploding</em> gradients only.</li>\n<li>Careful initialisation (for example orthogonal or identity-like \\(W_{hh}\\)), truncated BPTT (backpropagate only k steps) and, later, <strong>attention and Transformers</strong>, which connect distant steps directly.</li>\n</ul>\n<div class=\"widget\" data-widget=\"activations\"></div>\n<p><strong>Try it (3 minutes).</strong> Choose <em>tanh</em> and set z = 0: the derivative is 1.000, its maximum. Move z to 2: the derivative falls to 0.071; at z = 3 it is 0.0099, so a saturated unit passes almost no gradient. Then set the stack slider to 10 and to 20: the best-case sigmoid product is \\(0.25^{10} = 9.5 \\times 10^{-7}\\) and \\(0.25^{20} = 9.1 \\times 10^{-13}\\). Read each slider step as one more time step that the gradient must cross in an unrolled RNN. (<a href=\"#/lab/activations\">Open in the Lab</a>)</p>\n\n<h2>Which models handle sequential data?</h2>\n<table class=\"data\">\n<thead><tr><th>Model</th><th>Built for sequences?</th><th>How it handles order</th></tr></thead>\n<tbody>\n<tr><td>Hidden Markov model (HMM)</td><td>Yes (classical)</td><td>hidden states with transition probabilities; used for speech, gene finding, older part-of-speech taggers</td></tr>\n<tr><td>RNN, LSTM, GRU</td><td>Yes</td><td>hidden state carried step to step; LSTM and GRU are gated kinds of RNN</td></tr>\n<tr><td>Transformer</td><td>Yes (now dominant for text)</td><td>attention between all positions plus positional encoding</td></tr>\n<tr><td>CNN</td><td>Not by design</td><td>built for grids such as images; a <em>one-dimensional</em> CNN slides over time and is widely used on ECG and EEG, but it sees only a local window and has no running memory</td></tr>\n<tr><td>PCA</td><td>No</td><td>a dimensionality-reduction method with no notion of order</td></tr>\n</tbody>\n</table>\n<div class=\"callout exam\">\n<p><strong>1404-107</strong> (long vital-sign sequences): the classic limitation of a simple RNN is its tendency to suffer from the <strong>vanishing gradient</strong> problem (option C); RNNs process numerical time series perfectly well, and convolution costs or \"spatial layers\" are about CNNs. <strong>1404-083</strong> (which structure is <em>not</em> used for sequential data): the conventional answer is the <strong>CNN</strong> (B), the only one of the four designed for spatial grids; keep in mind that 1D CNNs are used on signals, which is why the worked answer discloses this caveat. <strong>1403-090</strong> (which technique models word sequences): both LSTM and RNN do, and an LSTM <em>is</em> an RNN, so two options are correct; the course marks it source-disputed. CNN and PCA are the clear distractors.</p>\n</div>\n\n<div class=\"callout clinical\">\n<p>Before Transformers, RNNs and especially LSTMs were the workhorse for ICU early-warning models, predicting sepsis or mortality from hourly MIMIC vitals and labs, and for reading clinical notes word by word. Irregular sampling is a real complication: labs are drawn at uneven times, so models add the time gap as an input or use variants designed for irregular series.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>Parameters never scale with T; the <em>computation</em> (and memory for BPTT) does.</li>\n<li>Count \\(W_{hh}\\) as H × H, not H; and count the output layer separately from the hidden layer.</li>\n<li>Gradient clipping helps exploding, not vanishing, gradients.</li>\n<li>\"LSTM vs RNN\" is not a contrast between different families: an LSTM is a recurrent network with gates.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: why tanh, and the Elman and Jordan networks</summary>\n<p>tanh is centred on zero and bounded, which keeps the hidden state from drifting; ReLU RNNs exist but can explode unless \\(W_{hh}\\) is initialised near the identity. The network in this lesson is the <em>Elman</em> RNN (1990), whose hidden state feeds back to itself. In a <em>Jordan</em> network the previous <em>output</em> is fed back instead. Truncated BPTT, which runs back only a fixed number of steps (say 50), makes training cheaper but caps how far back the model can learn dependencies.</p>\n</details>\n",
      "keyPoints": [
        "An RNN reads a sequence step by step: h_t = tanh(W_xh x_t + W_hh h_(t-1) + b_h); the same weights are reused at every step",
        "Parameters = H(D + H + 1) + O(H + 1); they never depend on the sequence length T",
        "1400-087: the exact count is 280,801; option A (120,801) omits the 400 × 400 recurrent matrix, so the item is source-disputed",
        "Training is backpropagation through time (BPTT) over the unrolled network",
        "Main weakness of a simple RNN on long sequences: vanishing (or exploding) gradients from repeated multiplication",
        "Remedies: LSTM/GRU gates (vanishing), gradient clipping (exploding), attention and Transformers (direct long-range links)",
        "HMM, RNN, LSTM, GRU and Transformers are sequence models; CNNs are built for grids (1D CNNs are still used on signals); PCA has no notion of order"
      ],
      "videos": [
        {
          "id": "AsNTP8Kwu80",
          "note": "Core: how an RNN reuses the same weights at every step, and why gradients vanish or explode."
        },
        {
          "id": "d02VkQ9MP44",
          "note": "Deep dive (lecture length): sequence modelling, BPTT, gated cells, then attention."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "An RNN has D = 10 inputs, H = 20 tanh hidden units and one sigmoid output; every unit has a bias. How many trainable parameters does it have?",
          "answer": 641,
          "tolerance": 0,
          "explain": "Hidden layer \\(20(10 + 20 + 1) = 620\\); output \\(1(20 + 1) = 21\\); total 641. The sequence length does not matter."
        },
        {
          "type": "tf",
          "q": "Doubling the length of the input sequences doubles the number of trainable parameters of an RNN.",
          "answer": false,
          "explain": "The same weights are reused at every step. Longer sequences cost more computation and memory, not more parameters."
        },
        {
          "type": "numeric",
          "q": "During BPTT the gradient is multiplied by about 0.8 at each step. What fraction of it survives 20 steps? (three decimals)",
          "answer": 0.012,
          "tolerance": 0.001,
          "explain": "\\(0.8^{20} = 0.0115\\), about 1%: the vanishing-gradient problem."
        },
        {
          "type": "mcq",
          "q": "Which technique is aimed specifically at exploding gradients?",
          "options": [
            "Gradient clipping",
            "Using a bidirectional RNN",
            "Adding more hidden units",
            "Using PCA on the inputs"
          ],
          "answer": 0,
          "explain": "Clipping caps the gradient norm. Gates (LSTM/GRU) are the usual fix for vanishing gradients."
        },
        {
          "type": "multi",
          "q": "Which of these are designed to model ordered sequences? (choose all that apply)",
          "options": [
            "Hidden Markov model",
            "LSTM",
            "PCA",
            "Transformer with positional encoding"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "PCA ignores order. HMMs, LSTMs and Transformers all model sequences, in different ways."
        }
      ],
      "examQuestions": [
        "1400-087",
        "1404-107",
        "1403-090",
        "1404-083"
      ]
    },
    {
      "id": "m09-l02",
      "title": "LSTM and GRU: gated memory",
      "minutes": 35,
      "topics": [
        "SEQ-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> LSTM questions show the cell diagram and ask what the <strong>gates</strong> must do for the memory to behave in a given way (keep, add, forget), or ask why LSTMs beat plain RNNs on long sequences. Essentials: the cell update is \\(c_t = f_t \\odot c_{t-1} + i_t \\odot g_t\\); a gate value of 1 means \"let everything through\", 0 means \"block\". Tiny example: with forget = 1 and input = 1 the cell adds each new input to what it held, so inputs 1, 2, 3 give a cell of 1, 3, 6: a running sum. Common trap: reading \"forget gate = 1\" as \"forget everything\"; it actually means <em>keep</em> everything. Past question: 1402-093 (gate settings for a cell that sums its inputs). Lab, 2 minutes: the sigmoid curve below shows why gates sit between 0 and 1.</p>\n</div>\n\n<h2>The idea: a memory with valves</h2>\n<p>The previous lesson ended with the plain RNN's weakness: its memory is rewritten through a squashing function at every step, so information and gradients fade. The <span class=\"term\" data-term=\"LSTM\">long short-term memory</span> (LSTM; Hochreiter and Schmidhuber, 1997) adds a separate <strong>cell state</strong> \\(c_t\\), a conveyor belt that runs through time with only simple multiplications and additions on it. Three <span class=\"term\" data-term=\"Gate\">gates</span> control the belt. A gate is a layer of sigmoid units, so each of its values lies between 0 (closed valve) and 1 (open valve), and it multiplies another vector element by element (written \\(\\odot\\)).</p>\n<ul>\n<li><strong>Forget gate</strong> \\(f_t\\): how much of the old cell to keep.</li>\n<li><strong>Input gate</strong> \\(i_t\\): how much of the new candidate to write.</li>\n<li><strong>Output gate</strong> \\(o_t\\): how much of the cell to reveal as the hidden state \\(h_t\\).</li>\n</ul>\n\n<h2>The equations, one line each</h2>\n<div class=\"callout math\">\n<p>Each gate looks at the current input \\(x_t\\) and the previous hidden state \\(h_{t-1}\\) through its own weights:</p>\n\\[ f_t = \\sigma(W_f x_t + U_f h_{t-1} + b_f), \\quad i_t = \\sigma(W_i x_t + U_i h_{t-1} + b_i), \\quad o_t = \\sigma(W_o x_t + U_o h_{t-1} + b_o) \\]\n\\[ g_t = \\tanh(W_g x_t + U_g h_{t-1} + b_g) \\quad \\text{(the candidate, sometimes written } \\tilde c_t\\text{)} \\]\n\\[ c_t = f_t \\odot c_{t-1} + i_t \\odot g_t, \\qquad h_t = o_t \\odot \\tanh(c_t) \\]\n<p>\\(\\sigma\\) is the sigmoid (output 0 to 1, used for valves); tanh (output −1 to 1) shapes the content. W are input weights, U recurrent weights, b biases.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>One LSTM step by hand</strong> (a single unit). Suppose the gate pre-activations work out to 2 (forget), 0 (input) and 1 (output), the candidate's to 1, and the old cell is \\(c_{t-1} = 1\\).</p>\n<ol>\n<li>Gates: \\(f = \\sigma(2) = 0.881\\), \\(i = \\sigma(0) = 0.5\\), \\(o = \\sigma(1) = 0.731\\); candidate \\(g = \\tanh(1) = 0.762\\).</li>\n<li>Cell: \\(c_t = 0.881 \\times 1 + 0.5 \\times 0.762 = 0.881 + 0.381 = 1.262\\).</li>\n<li>Hidden state: \\(h_t = 0.731 \\times \\tanh(1.262) = 0.731 \\times 0.852 = 0.623\\).</li>\n</ol>\n<p>Most of the old memory survived (88%), half of the new candidate was added, and about three quarters of the squashed cell was shown to the next layer.</p>\n</div>\n\n<h2>What the gate settings do</h2>\n<p>The exam figure (1402-093) is the classic LSTM block diagram: the cell in the middle with a self-loop through the forget gate, the input gate multiplying the squashed input \\(g\\) on its way in, and the output gate multiplying \\(h(c)\\) on its way out. Set the two gates that touch the cell to their extremes:</p>\n<table class=\"data\">\n<thead><tr><th>Input gate \\(i\\)</th><th>Forget gate \\(f\\)</th><th>Cell update</th><th>Behaviour</th></tr></thead>\n<tbody>\n<tr><td>0</td><td>0</td><td>\\(c_t = 0\\)</td><td>reset: memory wiped, nothing written</td></tr>\n<tr><td>1</td><td>0</td><td>\\(c_t = g_t\\)</td><td>replace: only the current input is held</td></tr>\n<tr><td>0</td><td>1</td><td>\\(c_t = c_{t-1}\\)</td><td>hold: memory frozen, new input ignored</td></tr>\n<tr><td>1</td><td>1</td><td>\\(c_t = c_{t-1} + g_t\\)</td><td><strong>accumulate: running sum of the inputs</strong></td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p>Old cell 2 and candidate 0.5: reset gives 0, replace 0.5, hold 2, accumulate 2.5. With inputs 1, 2, 3 and both gates open, the cell goes 1 → 3 → 6, exactly the sum so far.</p>\n</div>\n<div class=\"callout exam\">\n<p><strong>1402-093</strong>: for the memory cell to keep the <em>sum</em> of the input values over time, nothing may be thrown away (forget = 1) and every new input must be written (input = 1), so the answer is <strong>D, input = 1, forget = 1</strong>. A wipes the cell, B keeps only the latest input, C freezes the cell and ignores new inputs. (Strictly, the cell sums \\(g_t\\), the squashed version of the input; the question idealises g as the input itself.)</p>\n</div>\n\n<div class=\"widget\" data-widget=\"activations\"></div>\n<p><strong>Try it (2 minutes).</strong> Choose <em>sigmoid</em>. At z = 4 the output is 0.982 (an almost fully open gate); at z = −4 it is 0.018 (almost closed); at z = 0 it is 0.500 (half open). This is why gates act as soft valves: they can be nearly 0 or nearly 1 but never exactly, and because they are smooth, the network can learn when to open and close them by gradient descent. (<a href=\"#/lab/activations\">Open in the Lab</a>)</p>\n\n<h2>Why gates cure vanishing gradients</h2>\n<p>Along the cell path, the derivative of \\(c_t\\) with respect to \\(c_{t-1}\\) is simply \\(f_t\\) (element by element). When the network learns to keep the forget gate near 1, the gradient travels back through many steps almost unchanged, instead of being squeezed by a tanh and a weight matrix at every step. Hochreiter and Schmidhuber called this the <em>constant error carousel</em>. In practice the forget-gate bias is often initialised to 1 so that, early in training, the cell remembers by default. LSTMs reduce vanishing gradients greatly but do not remove the problem entirely for very long sequences, and exploding gradients still call for clipping.</p>\n\n<h2>The GRU: a lighter gated cell</h2>\n<p>The <span class=\"term\" data-term=\"GRU\">gated recurrent unit</span> (GRU; Cho and colleagues, 2014) merges the cell and hidden state and uses two gates:</p>\n<div class=\"callout math\">\n\\[ z_t = \\sigma(W_z x_t + U_z h_{t-1} + b_z), \\qquad r_t = \\sigma(W_r x_t + U_r h_{t-1} + b_r) \\]\n\\[ \\tilde h_t = \\tanh\\!\\big(W_h x_t + U_h (r_t \\odot h_{t-1}) + b_h\\big), \\qquad h_t = (1 - z_t) \\odot h_{t-1} + z_t \\odot \\tilde h_t \\]\n<p>The <strong>update gate</strong> z chooses between keeping the old state and taking the new candidate (one valve doing the jobs of the LSTM's forget and input gates together). The <strong>reset gate</strong> r decides how much of the past to use when forming the candidate. Some textbooks swap the roles of \\(z\\) and \\(1 - z\\); the idea is the same.</p>\n</div>\n\n<h2>Counting parameters</h2>\n<p>Each gate (and the candidate) is a small layer with H units looking at D inputs and H previous hidden values, plus H biases: \\(H(D + H + 1)\\) parameters. An LSTM has four such blocks, a GRU three, a plain RNN one.</p>\n<table class=\"data\">\n<thead><tr><th>Cell</th><th>Formula</th><th>D = 300, H = 400</th></tr></thead>\n<tbody>\n<tr><td>Simple RNN</td><td>\\(H(D + H + 1)\\)</td><td>280,400</td></tr>\n<tr><td>GRU</td><td>\\(3H(D + H + 1)\\)</td><td>841,200</td></tr>\n<tr><td>LSTM</td><td>\\(4H(D + H + 1)\\)</td><td>1,121,600</td></tr>\n</tbody>\n</table>\n<p>Add the output layer separately. Software can differ slightly: PyTorch keeps two bias vectors per block, giving \\(4H(D + H + 2)\\) for an LSTM. In an exam, use the textbook formula unless the question says otherwise.</p>\n\n<table class=\"data\">\n<thead><tr><th></th><th>Simple RNN</th><th>LSTM</th><th>GRU</th></tr></thead>\n<tbody>\n<tr><td>Memory</td><td>hidden state only</td><td>separate cell state + hidden state</td><td>hidden state only</td></tr>\n<tr><td>Gates</td><td>none</td><td>forget, input, output</td><td>update, reset</td></tr>\n<tr><td>Long-range learning</td><td>poor (vanishing gradients)</td><td>good</td><td>good, often similar to LSTM</td></tr>\n<tr><td>Size and speed</td><td>smallest</td><td>largest</td><td>about 3/4 of an LSTM</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout clinical\">\n<p>Gated RNNs read the irregular, long histories of electronic records: Doctor AI (Choi and colleagues, 2016) used a GRU over visit codes to predict the next diagnoses and medications, and LSTMs on hourly ICU data were used for early sepsis and mortality warnings. For a monitor that must remember an episode of hypotension hours earlier, the forget gate is what lets that event survive.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>Forget gate = 1 means <strong>keep</strong>; forget gate = 0 means erase. The name describes what happens when it closes.</li>\n<li>Gates use sigmoid (0 to 1); the candidate and the output squashing use tanh (−1 to 1).</li>\n<li>The output gate does not change the cell; it only controls what \\(h_t\\) shows.</li>\n<li>LSTM parameters are four times those of a simple RNN with the same D and H, not \"three gates so three times\".</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: peepholes, stacking and bidirectional LSTMs</summary>\n<p>The dashed lines in the exam figure are <em>peephole connections</em> (Gers and Schmidhuber, 2000): the gates also see the cell value directly, which helps precise timing. LSTMs are often <strong>stacked</strong> (the hidden sequence of one layer is the input sequence of the next) and run <strong>bidirectionally</strong> for offline tasks such as tagging a finished note. Before Transformers, a two-layer bidirectional LSTM with attention was the standard model for clinical named-entity recognition.</p>\n</details>\n",
      "keyPoints": [
        "LSTM: cell c_t = f ⊙ c_(t-1) + i ⊙ g; hidden h_t = o ⊙ tanh(c_t); gates are sigmoids between 0 and 1",
        "Forget gate keeps (1) or erases (0) the old cell; input gate writes (1) or blocks (0) the new candidate; output gate controls what h shows",
        "1402-093: to hold the sum of inputs, input = 1 and forget = 1 (option D)",
        "Gates cure vanishing gradients because dc_t/dc_(t-1) = f_t: keeping f near 1 lets gradients flow (constant error carousel)",
        "GRU: update gate z and reset gate r, no separate cell; about three quarters of an LSTM's size",
        "Parameters: RNN H(D+H+1), GRU 3H(D+H+1), LSTM 4H(D+H+1); D = 300, H = 400 gives 280,400, 841,200 and 1,121,600"
      ],
      "videos": [
        {
          "id": "YCzL96nL7j0",
          "note": "Core: the LSTM gate by gate with simple numbers."
        },
        {
          "id": "k6fSgUaWUF8",
          "note": "Deep dive: the LSTM equations and the classic block diagram, as in the exam figure."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "In an LSTM, which gate setting keeps the memory cell exactly as it was and ignores the new input?",
          "options": [
            "input = 0, forget = 0",
            "input = 1, forget = 0",
            "input = 0, forget = 1",
            "input = 1, forget = 1"
          ],
          "answer": 2,
          "explain": "\\(c_t = 1 \\cdot c_{t-1} + 0 \\cdot g_t = c_{t-1}\\): hold. Both gates at 1 would add the new input."
        },
        {
          "type": "numeric",
          "q": "Old cell c = 3, candidate g = 0.4, forget gate 0.5, input gate 1. What is the new cell value?",
          "answer": 1.9,
          "tolerance": 0.001,
          "explain": "\\(0.5 \\times 3 + 1 \\times 0.4 = 1.9\\)."
        },
        {
          "type": "numeric",
          "q": "How many parameters does one LSTM layer have with D = 10 inputs and H = 20 units (textbook formula, one bias per gate, no output layer)?",
          "answer": 2480,
          "tolerance": 0,
          "explain": "\\(4 \\times 20 \\times (10 + 20 + 1) = 2{,}480\\)."
        },
        {
          "type": "tf",
          "q": "A forget gate value of 0 means the LSTM keeps all of its previous memory.",
          "answer": false,
          "explain": "0 multiplies the old cell by zero: it is erased. A value of 1 keeps it."
        },
        {
          "type": "mcq",
          "q": "How many gates does a GRU have?",
          "options": [
            "One",
            "Two (update and reset)",
            "Three (forget, input, output)",
            "Four"
          ],
          "answer": 1,
          "explain": "The GRU uses an update gate and a reset gate and has no separate cell state."
        }
      ],
      "examQuestions": [
        "1402-093"
      ]
    },
    {
      "id": "m09-l03",
      "title": "Deep learning for ECG, biosignals and clinical time series",
      "minutes": 35,
      "topics": [
        "SEQ-03"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Biosignal questions ask which architecture fits a signal (1D CNN for local wave shapes, RNN/LSTM for rhythm over time, <strong>CNN-LSTM</strong> for both), and test the arithmetic of signals: number of samples, the Nyquist limit and the output length of a 1D convolution. Essentials: samples = sampling rate × duration (per channel); the highest frequency you can represent is half the sampling rate; a 1D convolution gives \\(\\lfloor (L + 2p - k)/s \\rfloor + 1\\) outputs. Tiny example: a 10-second, 12-lead ECG at 500 Hz is \\(500 \\times 10 = 5{,}000\\) samples per lead, 60,000 numbers in all. Common trap: splitting heartbeats, not patients, between training and test sets. Past questions: 1404-085 (spatiotemporal EEG model, taught in the next lesson) and 1404-083 (which models handle sequences). Lab, 3 minutes: sampling rate and Nyquist in the spectrum lab below.</p>\n</div>\n\n<h2>What a biosignal looks like to a computer</h2>\n<p>An ECG, EEG, arterial-pressure trace or accelerometer stream is a <span class=\"term\" data-term=\"Time series\">time series</span>: numbers measured at regular moments. Three descriptors define it:</p>\n<ul>\n<li><strong>Sampling rate</strong> \\(f_s\\) (Hz, samples per second): ECG is often recorded at 250 to 500 Hz, EEG at 128 to 512 Hz, ICU vital signs once a minute or once an hour.</li>\n<li><strong>Channels</strong>: a 12-lead ECG has 12, a clinical EEG about 19 to 21 (more in research caps).</li>\n<li><strong>Duration or window</strong>: models usually read fixed windows (for example 10 seconds) cut from longer recordings.</li>\n</ul>\n<p>So one example is a matrix of shape <em>channels × samples</em>, the signal counterpart of an image's height × width.</p>\n<div class=\"callout example\">\n<p>A 10-second, 12-lead ECG at 500 Hz: \\(500 \\times 10 = 5{,}000\\) samples per lead; \\(12 \\times 5{,}000 = 60{,}000\\) numbers. A 24-hour single-lead Holter at 200 Hz holds \\(200 \\times 86{,}400 = 17.28\\) million samples, far too long to feed whole into one network, which is why it is cut into windows.</p>\n</div>\n<p>The <span class=\"term\" data-term=\"Nyquist frequency\">Nyquist</span> rule: a signal sampled at \\(f_s\\) can only represent frequencies below \\(f_s / 2\\). Sampling a 40 Hz EEG gamma rhythm needs more than 80 Hz; mains interference at 50 Hz shows up only if \\(f_s > 100\\) Hz.</p>\n\n<h2>Preparing the signal</h2>\n<ul>\n<li><strong>Filtering</strong>: a high-pass filter (about 0.5 Hz) removes baseline wander from breathing; a notch at 50 or 60 Hz removes mains hum; a low-pass filter removes muscle noise.</li>\n<li><strong>Normalisation</strong>: rescale each channel (for example to mean 0 and standard deviation 1) so devices with different gains look alike.</li>\n<li><strong>Resampling</strong> to one common rate, and <strong>segmentation</strong> into windows, each with a label (rhythm of this 10-second strip) or a label per beat.</li>\n<li>For vital signs and labs: <strong>missing and irregular values</strong> (blood is not drawn every hour) handled by carrying the last value forward, interpolation or giving the model the time since the last measurement.</li>\n</ul>\n\n<h2>Two ways to build a model</h2>\n<table class=\"data\">\n<thead><tr><th></th><th>Feature engineering + classical ML</th><th>End-to-end deep learning</th></tr></thead>\n<tbody>\n<tr><td>Input</td><td>numbers a clinician would measure: RR intervals, heart-rate variability, QRS width, band powers</td><td>the raw (filtered) samples</td></tr>\n<tr><td>Model</td><td>logistic regression, random forest, gradient boosting</td><td>1D CNN, RNN/LSTM, CNN-LSTM, Transformer</td></tr>\n<tr><td>Strengths</td><td>interpretable, works with little data</td><td>finds patterns humans did not define (for example low ejection fraction from a normal-looking ECG)</td></tr>\n<tr><td>Weaknesses</td><td>limited by what we thought to measure</td><td>needs many labelled recordings; harder to explain</td></tr>\n</tbody>\n</table>\n\n<h2>The 1D convolution: a CNN that slides along time</h2>\n<p>A one-dimensional convolution slides a short kernel (say 7 samples wide) along the time axis, across all channels at once, producing a new sequence that responds wherever its learned wave shape appears: a QRS spike, a flattened T wave. Stacking layers lets later layers see longer stretches.</p>\n<div class=\"callout math\">\n\\[ L_{\\text{out}} = \\left\\lfloor \\frac{L + 2p - k}{s} \\right\\rfloor + 1, \\qquad \\text{parameters} = k \\times C_{\\text{in}} \\times C_{\\text{out}} + C_{\\text{out}} \\]\n<p>L: input length; k: kernel width; p: padding on each side; s: stride; \\(C_{\\text{in}}\\), \\(C_{\\text{out}}\\): channels in and filters out. The same formulas as for images, in one dimension.</p>\n</div>\n<div class=\"callout example\">\n<p>Input: 12 leads × 5,000 samples. Layer: 32 filters, k = 7, stride 2, padding 3.</p>\n<ul>\n<li>Output length \\(\\lfloor (5{,}000 + 6 - 7)/2 \\rfloor + 1 = \\lfloor 2{,}499.5 \\rfloor + 1 = 2{,}500\\).</li>\n<li>Parameters \\(7 \\times 12 \\times 32 + 32 = 2{,}720\\).</li>\n<li>Receptive field: three stacked layers of k = 3 with stride 1 see \\(1 + 3 \\times 2 = 7\\) samples; at 500 Hz that is only 14 ms, so ECG networks use many layers, strides and pooling to see a whole beat (about 1 s) or a rhythm (several seconds).</li>\n</ul>\n</div>\n\n<h2>Combining local shape with rhythm: CNN-LSTM</h2>\n<p>A CNN is good at <strong>local morphology</strong> (what a beat looks like) but has no running memory; an LSTM is good at <strong>order over time</strong> (how beats follow one another) but is slow on thousands of raw samples. The common hybrid lets a CNN compress each short window into a feature vector and an LSTM read the sequence of those vectors:</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 680 150\" role=\"img\" aria-label=\"CNN-LSTM pipeline: raw signal windows go through a 1D CNN that extracts features per window, an LSTM reads the sequence of feature vectors, and a classifier outputs the label\">\n  <defs><marker id=\"m09b1\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <g font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">\n    <rect x=\"10\" y=\"45\" width=\"130\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"75\" y=\"71\">raw signal</text><text x=\"75\" y=\"90\" font-size=\"12\">windows × samples</text>\n    <line x1=\"140\" y1=\"75\" x2=\"178\" y2=\"75\" stroke=\"currentColor\" marker-end=\"url(#m09b1)\"/>\n    <rect x=\"180\" y=\"45\" width=\"140\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"250\" y=\"71\">1D CNN</text><text x=\"250\" y=\"90\" font-size=\"12\">shape of each window</text>\n    <line x1=\"320\" y1=\"75\" x2=\"358\" y2=\"75\" stroke=\"currentColor\" marker-end=\"url(#m09b1)\"/>\n    <rect x=\"360\" y=\"45\" width=\"140\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"430\" y=\"71\">LSTM</text><text x=\"430\" y=\"90\" font-size=\"12\">order across windows</text>\n    <line x1=\"500\" y1=\"75\" x2=\"538\" y2=\"75\" stroke=\"currentColor\" marker-end=\"url(#m09b1)\"/>\n    <rect x=\"540\" y=\"45\" width=\"130\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"605\" y=\"71\">label</text><text x=\"605\" y=\"90\" font-size=\"12\">AF / sleep stage / seizure</text>\n  </g>\n</svg>\n<figcaption>The CNN answers \"what does this stretch look like?\"; the LSTM answers \"how does it change over time?\". Temporal convolutional networks (with dilated convolutions) and Transformers are the main alternatives.</figcaption>\n</figure>\n\n<h2>Landmark results</h2>\n<ul>\n<li><strong>Arrhythmia detection</strong>: Hannun and colleagues (Nature Medicine, 2019) trained a 34-layer 1D CNN on 91,232 single-lead ambulatory ECGs from 53,549 patients to classify 12 rhythm classes; on a test set annotated by a consensus of cardiologists its average F1 score (0.84) exceeded that of individual cardiologists (0.78).</li>\n<li><strong>Hidden information in the ECG</strong>: Attia and colleagues at the Mayo Clinic showed that a CNN on a standard 12-lead ECG can flag a low left-ventricular ejection fraction (Nature Medicine, 2019; AUC about 0.93) and identify patients with paroxysmal atrial fibrillation from an ECG recorded in sinus rhythm (Lancet, 2019; AUC about 0.87).</li>\n<li><strong>Other signals</strong>: automatic sleep staging from polysomnography, seizure detection from EEG, deterioration alerts from ICU vital signs, and smartwatch photoplethysmography for atrial fibrillation.</li>\n</ul>\n\n<div class=\"widget\" data-widget=\"eeg-spectrum\"></div>\n<p><strong>Try it (3 minutes).</strong> The lab builds a synthetic signal and its frequency spectrum. Set every slider to 0 except gamma at 20 µV: the spectrum shows one peak at 40 Hz, below the displayed Nyquist limit of 64 Hz at the default 128 Hz sampling rate. Switch the sampling rate to 256 Hz: the line now reads Nyquist = 128 Hz and N = 512 samples for the 2-second trace (\\(256 \\times 2\\)), yet the peak stays at 40 Hz, because the rhythm did not change, only how finely it was sampled. (<a href=\"#/lab/eeg-spectrum\">Open in the Lab</a>)</p>\n\n<h2>Evaluating biosignal models honestly</h2>\n<ul>\n<li><strong>Split by patient, not by beat or window.</strong> Beats from one patient look alike; if some go to training and some to test, the model recognises the patient, and the accuracy is inflated. Classic studies on the MIT-BIH arrhythmia database lost much of their reported accuracy when re-tested with patient-wise splits.</li>\n<li><strong>Imbalance</strong>: dangerous rhythms are rare, so report sensitivity, positive predictive value, F1 or the area under the precision-recall curve, not accuracy alone.</li>\n<li><strong>Shift</strong>: a model trained on one device, lead placement or hospital may fail on another; validate externally and over time.</li>\n<li><strong>Labels</strong>: rhythm labels from one reader are noisy; consensus labels make a better test set.</li>\n</ul>\n\n<div class=\"callout clinical\">\n<p>An AI-ECG result is a screening signal, not a diagnosis: a positive \"low EF\" flag leads to an echocardiogram. Its value depends on prevalence in the population where it is used, exactly as for any test.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>Samples per channel = sampling rate × seconds; multiply by channels only for the total.</li>\n<li>Nyquist is \\(f_s/2\\), not \\(f_s\\) and not \\(2f_s\\).</li>\n<li>Saying \"CNNs are not used for sequential data\" is a convention about 2D image CNNs; 1D CNNs are a standard tool for signals.</li>\n<li>Random window-level splits leak patient identity into the test set.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: dilated convolutions and Transformers for long signals</summary>\n<p>A temporal convolutional network doubles the gap between kernel taps at each layer (dilation 1, 2, 4, 8, ...). With kernel width 2 and dilations 1, 2, 4 and 8, four layers see \\(1 + (1 + 2 + 4 + 8) = 16\\) samples, and the receptive field grows exponentially with depth. Transformers can relate any two time points directly but their attention cost grows with the square of the number of tokens, so long signals are first cut into patches (for example 0.5-second chunks), each treated as one token.</p>\n</details>\n",
      "keyPoints": [
        "A biosignal example is a channels × samples matrix; samples per channel = sampling rate × duration",
        "Nyquist: sampling at f_s represents frequencies only below f_s / 2",
        "Preprocess: band-pass and notch filtering, normalisation, resampling, windowing; handle irregular sampling in vital signs",
        "1D convolution output length = floor((L + 2p − k)/s) + 1; parameters = k × C_in × C_out + C_out",
        "CNN-LSTM: CNN captures local wave shape, LSTM captures order across windows",
        "Landmarks: Hannun 2019 (34-layer CNN, 12 rhythm classes, cardiologist-level F1); Mayo AI-ECG for low EF and hidden AF",
        "Evaluate with patient-level splits, imbalance-aware metrics and external validation"
      ],
      "videos": [
        {
          "id": "XVDDEsmbjuE",
          "note": "Core (news piece): the Stanford deep-learning arrhythmia detector."
        },
        {
          "id": "lLhfDSOwWtU",
          "note": "Deep dive (lecture length): physiological time series in the ICU and atrial-fibrillation detection."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "How many numbers are in a 10-second, 12-lead ECG sampled at 250 Hz?",
          "answer": 30000,
          "tolerance": 0,
          "explain": "\\(250 \\times 10 = 2{,}500\\) samples per lead; \\(\\times 12 = 30{,}000\\)."
        },
        {
          "type": "numeric",
          "q": "A 1D convolution with kernel 5, stride 1 and no padding is applied to 1,000 samples. How many outputs does it produce?",
          "answer": 996,
          "tolerance": 0,
          "explain": "\\(\\lfloor (1000 + 0 - 5)/1 \\rfloor + 1 = 996\\)."
        },
        {
          "type": "tf",
          "q": "An EEG sampled at 128 Hz can represent a 70 Hz rhythm.",
          "answer": false,
          "explain": "Its Nyquist limit is 64 Hz; a 70 Hz rhythm would alias to a false lower frequency."
        },
        {
          "type": "mcq",
          "q": "A study cuts 50 patients' ECGs into beats and assigns beats randomly to training and test sets. The main problem is...",
          "options": [
            "Too few beats",
            "Leakage: the same patients appear in both sets",
            "The CNN cannot read beats",
            "The Nyquist limit"
          ],
          "answer": 1,
          "explain": "Beats from one patient are similar, so the test set measures patient recognition. Split by patient."
        },
        {
          "type": "mcq",
          "q": "In a CNN-LSTM model of a long biosignal, the LSTM's job is mainly to...",
          "options": [
            "filter mains noise",
            "capture how the CNN's window features change over time",
            "count parameters",
            "replace the need for labels"
          ],
          "answer": 1,
          "explain": "The CNN extracts local features per window; the LSTM models their order and evolution."
        }
      ],
      "examQuestions": [
        "1404-085",
        "1404-083"
      ]
    },
    {
      "id": "m09-l04",
      "title": "Brain signals and neuroimaging as data for AI: EEG, fMRI and PET",
      "minutes": 35,
      "topics": [
        "SEQ-04"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> This lesson treats brain measurements as <em>data</em>: what shape they have, which features are extracted and which networks fit them. The past computational question asks which structure best extracts <strong>spatiotemporal</strong> information from EEG: a <strong>CNN-LSTM</strong> (1404-085), because the CNN handles the spatial pattern across electrodes and the LSTM handles change over time. Essentials: EEG = channels × time with millisecond resolution; fMRI = a 4D volume (x, y, z, time) with millimetre resolution but a slow, delayed signal; PET = a 3D map of a radiotracer. Tiny example: a sinusoidal rhythm of amplitude 20 µV has power \\(20^2/2 = 200\\) µV². Common trap: thinking fMRI measures electrical activity directly (it measures blood oxygenation). This lesson focuses on the representation of signals for machine learning. Lab, 3 minutes: band powers in the EEG lab below.</p>\n</div>\n\n<h2>EEG: fast but blurry</h2>\n<p>The electroencephalogram records voltage differences between scalp electrodes, generated mainly by synchronised postsynaptic currents in large populations of cortical pyramidal neurons. Electrodes follow the international <strong>10-20 system</strong> (Fp1, C3, Cz, O2 and so on), so each channel has a known scalp position. EEG has excellent <strong>temporal</strong> resolution (milliseconds) and poor <strong>spatial</strong> resolution (centimetres; the skull smears the fields).</p>\n<p>For AI, one EEG example is a matrix of <em>channels × samples</em>: 19 channels × (256 Hz × 30 s) = 19 × 7,680 for one 30-second sleep epoch. The rows have a spatial layout (neighbouring electrodes see similar activity), the columns a temporal order.</p>\n<table class=\"data\">\n<thead><tr><th>Rhythm</th><th>Frequency</th><th>Typical state</th></tr></thead>\n<tbody>\n<tr><td>Delta</td><td>0.5–4 Hz</td><td>deep (N3) sleep; focal slowing over lesions</td></tr>\n<tr><td>Theta</td><td>4–8 Hz</td><td>drowsiness, light sleep; normal in children</td></tr>\n<tr><td>Alpha</td><td>8–13 Hz</td><td>relaxed wakefulness with eyes closed, over the occipital lobe</td></tr>\n<tr><td>Beta</td><td>13–30 Hz</td><td>alert, active thinking; increased by benzodiazepines</td></tr>\n<tr><td>Gamma</td><td>&gt; 30 Hz</td><td>local processing and binding; easily contaminated by muscle</td></tr>\n</tbody>\n</table>\n<p><strong>Artifacts</strong> are signals that do not come from the brain: eye blinks and movements (large, slow, frontal), muscle (high frequency, temporal), electrode pops and mains hum. Removing them (filtering, independent component analysis, rejecting bad segments) is a large part of EEG preprocessing.</p>\n\n<h2>From EEG to features</h2>\n<p>The classic route turns each window into <strong>band powers</strong> with a Fourier transform: how much of the signal's energy lies in each rhythm. For a pure sine of amplitude A, the average power is \\(A^2/2\\).</p>\n<div class=\"callout example\">\n<p>An awake, eyes-closed recording is modelled as delta 3, theta 4, alpha 20, beta 3 and gamma 1 µV. Band powers: \\(4.5, 8, 200, 4.5, 0.5\\) µV²; total 217.5 µV². Relative alpha power \\(= 200/217.5 = 92\\%\\). Doubling the alpha amplitude to 40 µV quadruples its power to 800 µV², because power grows with amplitude squared.</p>\n</div>\n<p>Band powers per channel (5 bands × 19 channels = 95 numbers) can feed a random forest. Alternatively a short-time Fourier transform turns each channel into a <strong>spectrogram</strong>, a time-by-frequency image that a 2D CNN can read like a picture.</p>\n\n<h2>Deep networks for EEG</h2>\n<ul>\n<li><strong>Spatial patterns</strong> (which electrodes are active together) suit convolutions across channels, or graph networks that use electrode positions as a graph.</li>\n<li><strong>Temporal patterns</strong> (how activity evolves: the build-up of a seizure, a sleep-stage transition) suit LSTMs, temporal convolutions or Transformers.</li>\n<li><strong>CNN-LSTM</strong> combines them: the CNN turns each short window into a feature vector that summarises the spatial and spectral pattern, and the LSTM reads those vectors in order. EEGNet (Lawhern and colleagues, 2018) is a compact CNN that uses a temporal convolution followed by a spatial (across-channel) convolution.</li>\n</ul>\n<p>Typical tasks: seizure detection and prediction, automatic sleep staging (30-second epochs labelled W, N1, N2, N3 or REM), brain-computer interfaces (imagined left-hand movement suppresses the mu/beta rhythm over the right motor cortex, near C4), depth-of-anaesthesia monitoring.</p>\n<div class=\"callout exam\">\n<p><strong>1404-085</strong> (which structure is more suitable for extracting spatiotemporal information from EEG?): <strong>C, CNN-LSTM</strong>. A CNN alone captures the spatial and local pattern but has no memory across a long recording; an LSTM alone models time but treats the channels as an unstructured vector; a GAN is a generative model (used, for example, to synthesise EEG for data augmentation), not a feature extractor for classification.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"eeg-spectrum\"></div>\n<p><strong>Try it (3 minutes).</strong> Click <em>Awake, eyes closed</em>: the spectrum peaks at 10 Hz and the band panel shows alpha 200.0 µV², 92.0% of the total. Click <em>Deep sleep</em>: delta jumps to 312.5 µV² (25 µV amplitude), about 97% of the power, while alpha falls to 2.0 µV². Finally move the alpha slider from 10 to 20 µV and watch its power go from 50 to 200 µV²: four times, not two. A sleep-staging network learns exactly these shifts, only from real, noisy signals. (<a href=\"#/lab/eeg-spectrum\">Open in the Lab</a>)</p>\n\n<h2>fMRI: sharp but slow</h2>\n<p>Functional MRI measures the <strong>BOLD</strong> (blood-oxygen-level-dependent) signal: active neurons trigger an oversupply of oxygenated blood, and because deoxyhaemoglobin is paramagnetic, the local MRI signal changes. The response is indirect and slow, peaking about 5 to 6 seconds after the neural activity. A whole-brain volume is acquired every repetition time (TR, typically 1 to 2 s) as a grid of <span class=\"term\" data-term=\"Voxel\">voxels</span> of about 2 to 3 mm.</p>\n<div class=\"callout example\">\n<p>A run of 200 volumes at 64 × 64 × 36 voxels contains \\(64 \\times 64 \\times 36 = 147{,}456\\) voxels per volume and \\(147{,}456 \\times 200 \\approx 29.5\\) million numbers. Studies usually have tens to hundreds of participants: far more features than people, the classic \"small n, large p\" setting in which overfitting is easy.</p>\n</div>\n<p>Preprocessing corrects head motion, slice timing and distortion, warps each brain to a standard template (MNI space) and smooths. Then:</p>\n<ul>\n<li><strong>Task fMRI</strong>: a general linear model finds voxels whose signal follows the task (finger tapping lights up the contralateral primary motor cortex).</li>\n<li><strong>Resting-state functional connectivity</strong>: average the signal in R brain regions, correlate every pair of regional time series and use the \\(R(R-1)/2\\) unique correlations as features. With 100 regions that is 4,950 numbers per person, used by classifiers or graph networks for disorders such as autism or schizophrenia.</li>\n<li><strong>Deep models</strong>: 3D CNNs on whole volumes, or CNN-RNN models over the time series of volumes.</li>\n</ul>\n\n<h2>PET: chemistry in images</h2>\n<p>Positron emission tomography images a radioactive tracer: <sup>18</sup>F-FDG shows glucose metabolism, and amyloid and tau tracers show Alzheimer pathology. The output is mainly a 3D map, summarised by the standardised uptake value \\(\\text{SUV} = \\dfrac{\\text{tissue activity concentration}}{\\text{injected dose} / \\text{body weight}}\\). Temporal resolution is minutes and spatial resolution about 4 to 5 mm. CNNs on FDG or amyloid PET help classify dementia types; deep learning also reconstructs PET images from low-dose scans.</p>\n\n<h2>Choosing the measurement and the model</h2>\n<table class=\"data\">\n<thead><tr><th>Method</th><th>Measures</th><th>Time resolution</th><th>Space resolution</th><th>Typical data for AI</th></tr></thead>\n<tbody>\n<tr><td>EEG</td><td>electrical activity (scalp)</td><td>ms</td><td>cm</td><td>channels × time; band powers; spectrograms</td></tr>\n<tr><td>MEG</td><td>magnetic fields of the same currents</td><td>ms</td><td>mm–cm</td><td>sensors × time</td></tr>\n<tr><td>fMRI</td><td>blood oxygenation (BOLD)</td><td>seconds</td><td>2–3 mm</td><td>4D volume; connectivity matrices</td></tr>\n<tr><td>PET</td><td>radiotracer uptake</td><td>minutes</td><td>4–5 mm</td><td>3D volume; SUV maps</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout clinical\">\n<p>Brain datasets are small and scanner-dependent. A classifier can learn which hospital or scanner produced the image rather than the disease, so multi-site studies harmonise the data (for example with ComBat) and test on sites the model never saw.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>fMRI measures haemodynamics (BOLD), not electrical activity, and lags the neural event by seconds.</li>\n<li>\"Spatial\" in EEG means across electrodes, not across pixels of an image.</li>\n<li>Selecting voxels or connections using all participants before cross-validation leaks test information (circular analysis); do feature selection inside each training fold.</li>\n<li>Split by participant, never by EEG epoch or fMRI volume.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: graph networks and foundation models for brain data</summary>\n<p>Electrodes or brain regions can be nodes of a graph whose edges are physical distance or functional correlation; graph neural networks then pass messages between connected nodes. Recent \"brain foundation models\" are pretrained with self-supervision on thousands of hours of unlabelled EEG and fine-tuned for seizure detection or sleep staging, the same pretrain-then-fine-tune recipe as BERT and GPT later in this course.</p>\n</details>\n",
      "keyPoints": [
        "EEG: channels × time, millisecond resolution, centimetre resolution; rhythms delta 0.5–4, theta 4–8, alpha 8–13, beta 13–30, gamma > 30 Hz",
        "Band power of a sinusoid = amplitude² / 2; doubling amplitude quadruples power",
        "1404-085: spatiotemporal EEG features → CNN-LSTM (CNN across electrodes and windows, LSTM over time)",
        "fMRI measures the slow BOLD haemodynamic response (peak 5–6 s) in 2–3 mm voxels: a 4D volume, small n and large p",
        "Functional connectivity: R regions give R(R−1)/2 correlations (100 regions → 4,950 features)",
        "PET maps a radiotracer (FDG glucose, amyloid, tau) in 3D; SUV normalises uptake by dose per body weight",
        "Avoid leakage: split by participant and select features inside each training fold; harmonise multi-site data"
      ],
      "videos": [
        {
          "id": "tZcKT4l_JZk",
          "note": "Core: where the EEG signal comes from, its rhythms and its time versus space resolution."
        },
        {
          "id": "rJjHjnzmvDI",
          "note": "Core: the BOLD signal and what fMRI can and cannot tell you."
        },
        {
          "id": "zNlYBYxCYXs",
          "note": "Comparison: fMRI, PET, SPECT and fNIRS side by side."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A synthetic EEG alpha rhythm has amplitude 10 µV. What is its power in µV²?",
          "answer": 50,
          "tolerance": 0,
          "explain": "\\(10^2 / 2 = 50\\) µV²."
        },
        {
          "type": "mcq",
          "q": "Which structure best extracts spatiotemporal features from multichannel EEG?",
          "options": [
            "CNN",
            "LSTM",
            "CNN-LSTM",
            "GAN"
          ],
          "answer": 2,
          "explain": "The CNN captures the pattern across electrodes and within windows; the LSTM captures how it evolves over time (1404-085)."
        },
        {
          "type": "numeric",
          "q": "Resting-state fMRI is averaged into 90 brain regions. How many unique pairwise connectivity values are there?",
          "answer": 4005,
          "tolerance": 0,
          "explain": "\\(90 \\times 89 / 2 = 4{,}005\\)."
        },
        {
          "type": "tf",
          "q": "fMRI directly measures the electrical firing of neurons with millisecond precision.",
          "answer": false,
          "explain": "fMRI measures the BOLD haemodynamic signal, which lags neural activity by seconds. EEG and MEG have millisecond resolution."
        },
        {
          "type": "mcq",
          "q": "A relaxed adult with eyes closed shows a dominant rhythm over the occipital lobe in which band?",
          "options": [
            "Delta",
            "Theta",
            "Alpha",
            "Gamma"
          ],
          "answer": 2,
          "explain": "The posterior alpha rhythm (8–13 Hz) appears with eyes closed and is blocked by eye opening."
        }
      ],
      "examQuestions": [
        "1404-085"
      ]
    },
    {
      "id": "m09-l05",
      "title": "NLP basics: tokens, bag of words, TF-IDF and named entities",
      "minutes": 35,
      "topics": [
        "NLP-01"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> No past question has yet targeted this topic directly, so treat it as <strong>foundation</strong> for the Transformer, BERT and LLM lessons and as curriculum coverage. Know how text becomes numbers: <strong>tokenization</strong> (word, character, subword), the <strong>bag of words</strong>, <strong>TF-IDF</strong> \\(= \\text{tf} \\times \\log(N/\\text{df})\\), and <strong>named entity recognition</strong> with BIO tags and entity-level precision, recall and F1. Tiny example: a word that appears in every note gets \\(\\log(N/N) = 0\\) weight; a word in 1 of 1,000 notes gets \\(\\ln 1000 = 6.9\\). Common trap: the bag of words throws away word order, so \"no fever, cough\" and \"fever, no cough\" look identical. Lab, 3 minutes: tokenize a clinical sentence three ways below.</p>\n</div>\n\n<h2>Why clinical text needs special handling</h2>\n<p>Much of what clinicians know about a patient is written, not coded: history, examination, reasoning, discharge letters, radiology and pathology reports. <span class=\"term\" data-term=\"Natural language processing\">Natural language processing</span> (NLP) turns that text into structured information a computer can count, search and learn from. Clinical text is hard: \"Pt c/o SOB, hx of CHF\" is full of abbreviations, misspellings, negations (\"denies chest pain\"), and the same abbreviation can mean different things (MS: multiple sclerosis, mitral stenosis, morphine sulphate).</p>\n<p>A classic processing pipeline:</p>\n<ol>\n<li>split into sentences and <strong>tokens</strong>;</li>\n<li><strong>normalise</strong>: lowercase, expand abbreviations, reduce word forms (stemming or lemmatisation);</li>\n<li>find <strong>entities</strong> (problems, drugs, tests) and map them to codes (UMLS, SNOMED CT, RxNorm, ICD-10);</li>\n<li>attach <strong>context</strong>: negated, uncertain, historical, about a family member;</li>\n<li>represent documents as vectors for classification, search or clustering.</li>\n</ol>\n\n<h2>Tokenization</h2>\n<p>A <span class=\"term\" data-term=\"Token\">token</span> is the unit a model reads. Three choices:</p>\n<table class=\"data\">\n<thead><tr><th>Scheme</th><th>\"started furosemide\"</th><th>Strength</th><th>Weakness</th></tr></thead>\n<tbody>\n<tr><td>Word</td><td>started | furosemide</td><td>meaningful units</td><td>huge vocabulary; any unseen word (a new drug, a typo) is \"unknown\"</td></tr>\n<tr><td>Character</td><td>s | t | a | r | ...</td><td>tiny vocabulary, nothing unknown</td><td>very long sequences, little meaning per token</td></tr>\n<tr><td>Subword (BPE, WordPiece)</td><td>▁started | ▁fu | ro | sem | ide</td><td>frequent words stay whole, rare words split into known pieces</td><td>splits can look arbitrary</td></tr>\n</tbody>\n</table>\n<p>Subword tokenizers (byte-pair encoding in GPT, WordPiece in BERT) learn their vocabulary from data: start with characters and repeatedly merge the most frequent adjacent pair. Modern language models use them because they never meet a truly unknown word.</p>\n<p>Normalising word forms: <strong>stemming</strong> chops endings by rule (\"studies\" → \"studi\"), fast but crude; <strong>lemmatisation</strong> uses a dictionary to return the real base form (\"studies\" → \"study\", \"was\" → \"be\"). <strong>Stop words</strong> (the, of, and) are often removed for bag-of-words models, but never remove \"no\" or \"not\" from clinical text.</p>\n\n<div class=\"widget\" data-widget=\"tokenizer\"></div>\n<p><strong>Try it (3 minutes).</strong> The default sentence \"Pt c/o SOB, hx of CHF, started furosemide 40mg\" gives 13 word tokens, 46 character tokens and 18 subword tokens; furosemide becomes ▁fu | ro | sem | ide. Replace furosemide with metformin: the toy vocabulary splits it into ▁met | for | min (17 subword tokens). Now type an unfamiliar drug such as dapagliflozin: subword mode falls back to single characters and the count jumps to 28, while word mode still shows 13 tokens but gives the new word a made-up ID. This is the out-of-vocabulary problem that subword vocabularies are designed to soften. (<a href=\"#/lab/tokenizer\">Open in the Lab</a>)</p>\n\n<h2>Bag of words</h2>\n<p>The <span class=\"term\" data-term=\"Bag of words\">bag of words</span> represents a document by how often each vocabulary word occurs, ignoring order. With the vocabulary (chest, pain, no, fever, cough), the note \"chest pain, no fever\" becomes (1, 1, 1, 1, 0). Every document becomes a vector as long as the vocabulary (often tens of thousands of entries, almost all zero), which a logistic regression or naive Bayes classifier can use directly.</p>\n<p>The cost of ignoring order: \"no fever, cough\" and \"fever, no cough\" give the same vector. Adding <strong>n-grams</strong> (pairs such as \"no fever\" as a single feature) restores some local order.</p>\n\n<h2>TF-IDF: weighting words by how informative they are</h2>\n<div class=\"callout math\">\n\\[ \\text{tf-idf}(t, d) = \\text{tf}(t, d) \\times \\text{idf}(t), \\qquad \\text{idf}(t) = \\log \\frac{N}{\\text{df}(t)} \\]\n<p>tf: how often term t appears in document d (the raw count, or the count divided by the document length). N: number of documents. df(t): number of documents containing t. A word found in every document carries no information about which one you are reading, so its idf is \\(\\log 1 = 0\\). Libraries use small variants (for example scikit-learn's smoothed \\(\\ln\\frac{1 + N}{1 + \\text{df}} + 1\\)); the idea is the same.</p>\n</div>\n<div class=\"callout example\">\n<p>Three triage notes (natural logarithm, raw counts):</p>\n<ul>\n<li>D1 \"chest pain radiating to arm\"; D2 \"chest pain on breathing\"; D3 \"no chest pain\".</li>\n<li>\"chest\" and \"pain\" are in all 3: idf \\(= \\ln(3/3) = 0\\), so they get weight 0 in every note.</li>\n<li>\"arm\" is only in D1: idf \\(= \\ln 3 = 1.099\\); its tf-idf in D1 is \\(1 \\times 1.099 = 1.099\\). \"breathing\" scores 1.099 in D2 and \"no\" 1.099 in D3.</li>\n</ul>\n<p>The words that distinguish the notes (arm, breathing, no) carry all the weight. In a collection of 10,000 notes, a word in 10 of them has idf \\(\\ln 1000 = 6.91\\); one in 5,000 has \\(\\ln 2 = 0.69\\).</p>\n</div>\n<p>Comparing TF-IDF vectors with cosine similarity is still a strong baseline for search (\"find notes like this one\") and for retrieval in RAG systems, alongside the dense embeddings of the next lesson.</p>\n\n<h2>Named entity recognition</h2>\n<p><span class=\"term\" data-term=\"Named entity recognition\">Named entity recognition</span> (NER) finds spans of text that name things of a given type: in clinical NLP, problems, tests, treatments, drugs, doses, routes, frequencies, anatomical sites. It is usually framed as tagging each token with <strong>BIO</strong> labels: B = beginning of an entity, I = inside, O = outside.</p>\n<table class=\"data\">\n<thead><tr><th>Token</th><th>Started</th><th>furosemide</th><th>40</th><th>mg</th><th>daily</th><th>for</th><th>CHF</th></tr></thead>\n<tbody><tr><td>Tag</td><td>O</td><td>B-DRUG</td><td>B-DOSE</td><td>I-DOSE</td><td>B-FREQ</td><td>O</td><td>B-PROBLEM</td></tr></tbody>\n</table>\n<p>Methods moved from dictionaries and rules (MetaMap, cTAKES), to statistical taggers (conditional random fields), to BiLSTM-CRF networks, to fine-tuned BERT models (a few lessons on). NER is scored by exact span matches.</p>\n<div class=\"callout example\">\n<p>A gold standard has 10 drug mentions. The system finds 8, of which 6 match exactly. Precision \\(= 6/8 = 0.75\\); recall \\(= 6/10 = 0.60\\); \\(F_1 = \\dfrac{2 \\times 0.75 \\times 0.60}{0.75 + 0.60} = 0.667\\).</p>\n</div>\n\n<h2>Context: negation and certainty</h2>\n<p>Finding \"pneumonia\" is not enough: \"no evidence of pneumonia\", \"rule out pneumonia\" and \"mother had pneumonia\" mean very different things. The rule-based <strong>NegEx</strong> algorithm (Chapman and colleagues, 2001) looks for trigger phrases such as \"no\", \"denies\" and \"without\" within a few words of an entity; its extension ConText also marks hypothetical, historical and family-history mentions. Shared tasks on de-identified notes (i2b2 and n2c2 challenges, MIMIC notes) supply the labelled data used to compare systems.</p>\n\n<div class=\"callout clinical\">\n<p>Typical uses: finding patients for a trial (for example \"ejection fraction below 35%\" written only in echo reports), pharmacovigilance from free-text adverse events, automated coding, and building research cohorts. A system that misses negation will put healthy people in the \"pneumonia\" cohort.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>idf is high for <em>rare</em> words and zero for words in every document.</li>\n<li>The bag of words ignores order; n-grams recover only local order.</li>\n<li>Stemming is rule-based chopping; lemmatisation returns a dictionary form.</li>\n<li>Do not remove negation words as \"stop words\" in clinical text.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: how byte-pair encoding builds its vocabulary</summary>\n<p>Start with single characters. Count every adjacent pair in the training corpus, merge the most frequent pair into a new symbol, and repeat until the vocabulary reaches the target size (GPT-2 used about 50,000 tokens; BERT's WordPiece about 30,000). Because merges follow frequency in the training text, a tokenizer trained on general English splits drug names into many pieces, which is one reason biomedical models such as PubMedBERT build their own vocabulary.</p>\n</details>\n",
      "keyPoints": [
        "NLP pipeline: tokens → normalisation → entities → context (negation, uncertainty) → document vectors",
        "Tokenization: word (unknown-word problem), character (long sequences), subword BPE/WordPiece (used by modern models)",
        "Stemming chops suffixes by rule; lemmatisation returns the dictionary base form",
        "Bag of words counts words and ignores order; n-grams add local order",
        "TF-IDF = tf × log(N/df): words in every document get 0, rare words get high weight",
        "NER tags tokens with BIO labels (B-DRUG, I-DOSE, O) and is scored by span precision, recall and F1",
        "Negation and context (NegEx/ConText) decide whether a mentioned problem is actually present"
      ],
      "videos": [
        {
          "id": "fLvJ8VdHLA0",
          "note": "Core: the classic NLP pipeline (tokenization, stemming and lemmatisation, tagging, NER)."
        },
        {
          "id": "IiD3YZkkCmE",
          "note": "Deep dive (lecture length): classical NLP on clinical text."
        },
        {
          "id": "yREMODdYQ5w",
          "note": "Medical: turning free-text EHR notes into research data."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A word appears in 10 of 1,000 notes. What is its idf with the natural logarithm? (two decimals)",
          "answer": 4.61,
          "tolerance": 0.01,
          "explain": "\\(\\ln(1000/10) = \\ln 100 = 4.605\\)."
        },
        {
          "type": "tf",
          "q": "In a bag-of-words representation, 'no fever, cough' and 'fever, no cough' produce the same vector.",
          "answer": true,
          "explain": "Both contain the same words once each; the bag of words ignores order. Bigrams such as 'no fever' would separate them."
        },
        {
          "type": "mcq",
          "q": "Turning 'was' into 'be' and 'studies' into 'study' using a dictionary is called...",
          "options": [
            "stemming",
            "lemmatisation",
            "tokenization",
            "stop-word removal"
          ],
          "answer": 1,
          "explain": "Lemmatisation returns the real dictionary form; a stemmer would cut 'studies' to 'studi' and could not map 'was' to 'be'."
        },
        {
          "type": "numeric",
          "q": "A drug NER system finds 20 entities, 15 of them correct; the gold standard contains 30. What is its F1? (two decimals)",
          "answer": 0.6,
          "tolerance": 0.01,
          "explain": "Precision 15/20 = 0.75; recall 15/30 = 0.50; \\(F_1 = 2(0.75)(0.5)/(1.25) = 0.60\\)."
        },
        {
          "type": "mcq",
          "q": "In BIO tagging of 'furosemide 40 mg', the token 'mg' is tagged...",
          "options": [
            "B-DRUG",
            "B-DOSE",
            "I-DOSE",
            "O"
          ],
          "answer": 2,
          "explain": "'40' begins the dose (B-DOSE) and 'mg' continues it (I-DOSE)."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m09-l06",
      "title": "Word embeddings and word2vec",
      "minutes": 30,
      "topics": [
        "NLP-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> No past question targets embeddings directly; they are the <strong>foundation</strong> of every later lesson (the first layer of RNNs, Transformers, BERT and GPT is an embedding table) and of retrieval in RAG. Know: one-hot versus dense vectors, <strong>cosine similarity</strong> \\(\\cos\\theta = \\dfrac{a \\cdot b}{\\lVert a\\rVert\\,\\lVert b\\rVert}\\), the two word2vec training set-ups (<strong>CBOW</strong> predicts the centre word from its context; <strong>skip-gram</strong> predicts the context from the centre word), and that an embedding layer has \\(V \\times d\\) parameters. Tiny example: \\(a = (3, 4)\\) and \\(b = (4, 3)\\) give \\(24/25 = 0.96\\). Common trap: word2vec gives one fixed vector per word, so \"discharge\" from hospital and wound discharge share a vector; contextual models such as BERT do not. Lab, 3 minutes: cosine and analogies on a medical map below.</p>\n</div>\n\n<h2>From one-hot vectors to meaning</h2>\n<p>The simplest way to give a word to a network is a <strong>one-hot</strong> vector: as long as the vocabulary (say 30,000), all zeros except a single 1 at the word's position. It works, but every pair of different words is equally unrelated: the dot product of any two different one-hot vectors is 0, so \"furosemide\" is no closer to \"torsemide\" than to \"banana\".</p>\n<p>A <span class=\"term\" data-term=\"Word embedding\">word embedding</span> instead maps each word to a short <strong>dense</strong> vector (typically 100 to 300 numbers, 768 in BERT-base) learned from text, so that words used in similar ways end up close together. The idea is the <strong>distributional hypothesis</strong>: \"you shall know a word by the company it keeps\" (J. R. Firth, 1957). \"Furosemide\" and \"torsemide\" both appear near \"oedema\", \"diuresis\" and \"mg daily\", so they get similar vectors.</p>\n<div class=\"callout math\">\n<p>An embedding layer is a lookup table \\(E\\) of size \\(V \\times d\\) (vocabulary × dimension). Multiplying a one-hot vector by \\(E\\) simply selects one row, the word's embedding. Its parameter count is \\(V \\times d\\): a 30,000-word vocabulary with 300 dimensions has \\(9{,}000{,}000\\) parameters, often the largest single layer in a small text model.</p>\n</div>\n\n<h2>Measuring similarity: cosine</h2>\n<div class=\"callout math\">\n\\[ \\cos\\theta = \\frac{a \\cdot b}{\\lVert a \\rVert\\,\\lVert b \\rVert} = \\frac{\\sum_i a_i b_i}{\\sqrt{\\sum_i a_i^2}\\,\\sqrt{\\sum_i b_i^2}} \\]\n<p>1 means the same direction, 0 unrelated (perpendicular), −1 opposite. Cosine ignores vector length, which mostly reflects how frequent a word is, and compares only direction.</p>\n</div>\n<div class=\"callout example\">\n<ul>\n<li>\\(a = (1, 2)\\), \\(b = (2, 4)\\): \\(a \\cdot b = 10\\), \\(\\lVert a \\rVert = \\sqrt 5\\), \\(\\lVert b \\rVert = \\sqrt{20}\\); cosine \\(= 10/10 = 1\\). Same direction, different length.</li>\n<li>\\(a = (1, 2)\\), \\(c = (2, -1)\\): \\(a \\cdot c = 2 - 2 = 0\\); cosine 0, unrelated.</li>\n<li>\\(a = (3, 4)\\), \\(b = (4, 3)\\): \\(24 / (5 \\times 5) = 0.96\\); very similar.</li>\n</ul>\n</div>\n\n<h2>How word2vec learns the vectors</h2>\n<p><strong>word2vec</strong> (Mikolov and colleagues, Google, 2013) turns raw text into a self-supervised prediction task. Slide a window over the text; for each centre word, the nearby words (within, say, 2 positions) are its context.</p>\n<ul>\n<li><strong>CBOW</strong> (continuous bag of words): predict the centre word from the average of its context vectors.</li>\n<li><strong>Skip-gram</strong>: predict each context word from the centre word. Slower, but better for rare words.</li>\n</ul>\n<div class=\"callout example\">\n<p>Sentence: \"patient with acute heart failure\". Centre word \"acute\", window 2: context = patient, with, heart, failure. Skip-gram makes four training pairs: (acute → patient), (acute → with), (acute → heart), (acute → failure). After millions of such pairs, words that predict similar contexts have similar vectors.</p>\n</div>\n<p>Predicting one word out of 30,000 with a full softmax is slow, so word2vec uses <strong>negative sampling</strong>: for each true pair it also draws a few random \"negative\" words (often 5 to 20) and trains a logistic classifier to say \"real pair\" or \"random pair\". The hidden layer has no activation, and after training the network is thrown away and only the embedding table is kept.</p>\n<p>The famous by-product: directions in the space can encode relations. \\(\\text{king} - \\text{man} + \\text{woman}\\) lands nearest to queen. Such analogies hold only approximately and are a teaching device, not a reasoning engine.</p>\n\n<div class=\"widget\" data-widget=\"embeddings\"></div>\n<p><strong>Try it (3 minutes).</strong> The map holds 40 hand-made two-dimensional vectors (real embeddings are learned and have hundreds of dimensions). With Term A = heart failure and Term B = furosemide, the cosine is 0.054: different directions. Set Term B to edema: 0.936, nearly the same direction. The default analogy diabetes : metformin :: hypertension : ? returns amlodipine; its target vector metformin − diabetes + hypertension = (2.00, 1.50) is exactly amlodipine's, so the cosine is 1.0000. Try asthma : salbutamol :: pneumonia : ? and you get amoxicillin. (<a href=\"#/lab/embeddings\">Open in the Lab</a>)</p>\n\n<h2>Other embeddings, and their limits</h2>\n<table class=\"data\">\n<thead><tr><th>Method</th><th>Idea</th><th>Note</th></tr></thead>\n<tbody>\n<tr><td>word2vec (2013)</td><td>predict context words (CBOW, skip-gram)</td><td>one vector per word</td></tr>\n<tr><td>GloVe (Stanford, 2014)</td><td>factorise global word co-occurrence counts</td><td>one vector per word</td></tr>\n<tr><td>fastText (Facebook, 2016)</td><td>a word is the sum of its character n-gram vectors</td><td>builds vectors for unseen words and misspellings</td></tr>\n<tr><td>Contextual (ELMo, BERT, GPT)</td><td>the vector depends on the whole sentence</td><td>\"discharge from hospital\" and \"purulent discharge\" get different vectors</td></tr>\n</tbody>\n</table>\n<p>Biomedical versions are trained on PubMed and clinical notes (for example BioWordVec, or cui2vec, which embeds UMLS concepts rather than words), because general-English embeddings know little about \"SOB\" or \"troponin\".</p>\n\n<div class=\"callout clinical\">\n<p>Embeddings power semantic search (\"find notes about fluid overload\" also finds \"pulmonary congestion\"), patient similarity, feature extraction for small labelled datasets, and the retrieval step of RAG systems. They also absorb bias: embeddings trained on general text place some occupations closer to one gender, and clinical embeddings can encode biased language about patient groups, so they need auditing like any model.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>CBOW: context → centre. Skip-gram: centre → context.</li>\n<li>Cosine compares direction; Euclidean distance also depends on length.</li>\n<li>Static embeddings cannot separate meanings of an ambiguous word; contextual ones can.</li>\n<li>Embedding parameters are \\(V \\times d\\), independent of sentence length.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: the skip-gram objective</summary>\n<p>Each word has two vectors: \\(v_w\\) as a centre word and \\(u_c\\) as a context word. With negative sampling, a true pair (w, c) and k random words \\(n_1 \\dots n_k\\) contribute \\(\\log \\sigma(u_c \\cdot v_w) + \\sum_j \\log \\sigma(-u_{n_j} \\cdot v_w)\\), which training maximises: push the true pair's dot product up and the random pairs' down. Levy and Goldberg (2014) showed this implicitly factorises a matrix of shifted pointwise mutual information, which links word2vec to counting methods such as GloVe.</p>\n</details>\n",
      "keyPoints": [
        "One-hot vectors make all words equally unrelated; dense embeddings place similar words close together",
        "Distributional hypothesis: words used in similar contexts have similar meanings",
        "An embedding layer is a V × d lookup table with V × d parameters (30,000 × 300 = 9 million)",
        "Cosine similarity = a·b / (|a||b|): 1 same direction, 0 unrelated, −1 opposite",
        "word2vec: CBOW predicts the centre word from context; skip-gram predicts context from the centre word; negative sampling makes it fast",
        "word2vec and GloVe give one static vector per word; fastText adds subword pieces; BERT and GPT give contextual vectors",
        "Embeddings support search, patient similarity and RAG retrieval, and can carry social bias"
      ],
      "videos": [
        {
          "id": "viZrOnJclY0",
          "note": "Core: how a small network learns word embeddings, and word2vec's CBOW, skip-gram and negative sampling."
        },
        {
          "id": "rmVRLeJRkl4",
          "note": "Deep dive (lecture length): distributional meaning and the word2vec objective with the maths."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "What is the cosine similarity of a = (3, 4) and b = (4, 3)? (two decimals)",
          "answer": 0.96,
          "tolerance": 0.005,
          "explain": "\\(a \\cdot b = 12 + 12 = 24\\); \\(\\lVert a \\rVert = \\lVert b \\rVert = 5\\); \\(24/25 = 0.96\\)."
        },
        {
          "type": "numeric",
          "q": "How many parameters does an embedding layer have for a 50,000-word vocabulary and 200 dimensions?",
          "answer": 10000000,
          "tolerance": 0,
          "explain": "\\(50{,}000 \\times 200 = 10{,}000{,}000\\)."
        },
        {
          "type": "mcq",
          "q": "In word2vec, the model that predicts the surrounding words from the centre word is...",
          "options": [
            "CBOW",
            "skip-gram",
            "GloVe",
            "TF-IDF"
          ],
          "answer": 1,
          "explain": "Skip-gram: centre → context. CBOW does the reverse; GloVe factorises co-occurrence counts; TF-IDF is not learned."
        },
        {
          "type": "tf",
          "q": "The cosine similarity between the one-hot vectors of two different words is 0.",
          "answer": true,
          "explain": "Their single 1s are in different positions, so the dot product is 0: one-hot vectors carry no similarity."
        },
        {
          "type": "mcq",
          "q": "Which representation gives 'discharge' different vectors in 'discharged home' and 'purulent discharge'?",
          "options": [
            "One-hot",
            "word2vec",
            "GloVe",
            "BERT"
          ],
          "answer": 3,
          "explain": "BERT's vectors depend on the surrounding sentence. One-hot, word2vec and GloVe give one fixed vector per word."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m09-l07",
      "title": "Encoder-decoder models and attention",
      "minutes": 30,
      "topics": [
        "NLP-03"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Know what an <strong>encoder-decoder</strong> (seq2seq) model is, why one fixed context vector was a bottleneck, and how <strong>attention</strong> computes a fresh weighted summary of the input at every output step: scores → softmax weights that sum to 1 → weighted sum of encoder states. Tiny example: scores (2, 1, 0) give weights (0.665, 0.245, 0.090). Common trap: in a picture of an image-to-report system, choosing \"image registration\" because of an alignment box; the architecture is the encoder-decoder, best known for <strong>machine translation</strong>.  Lab, 4 minutes: the attention calculator below.</p>\n</div>\n\n<p>Many tasks map one sequence to another of a different length: translating a sentence, summarising a discharge letter, turning an image into a report. The <span class=\"term\" data-term=\"Encoder-decoder\">encoder-decoder</span> (sequence-to-sequence, seq2seq) architecture does this in two halves: an <strong>encoder</strong> reads the input and turns it into a representation; a <strong>decoder</strong> generates the output one token at a time from that representation.</p>\n\n<h2>Seq2seq and its bottleneck</h2>\n<p>The first neural machine-translation systems (Sutskever, Vinyals and Le; Cho and colleagues; both 2014) used two RNNs (usually LSTMs or GRUs). The encoder read the whole source sentence and its <strong>final hidden state</strong> was handed to the decoder as a single fixed-size \"context vector\". The decoder then produced the translation word by word, feeding each generated word back in as the next input. During training, the correct previous word is fed instead (<em>teacher forcing</em>). At inference the decoder picks words greedily or keeps several candidate sentences at once (<em>beam search</em>).</p>\n<p>The weakness: an entire 40-word sentence must be squeezed into one vector, so quality fell sharply for long inputs.</p>\n\n<h2>Attention: look back at every input</h2>\n<p><span class=\"term\" data-term=\"Attention\">Attention</span> (Bahdanau, Cho and Bengio, 2015) lets the decoder, at each output step, look back at <em>all</em> encoder hidden states and take a weighted average of them, with weights chosen fresh for every output word.</p>\n<div class=\"callout math\">\n<p>At decoder step \\(t\\), with encoder states \\(h_1, \\dots, h_n\\) and decoder state \\(s_{t}\\):</p>\n\\[ e_{t,j} = \\text{score}(s_{t}, h_j), \\qquad \\alpha_{t,j} = \\frac{\\exp(e_{t,j})}{\\sum_k \\exp(e_{t,k})}, \\qquad c_t = \\sum_j \\alpha_{t,j}\\,h_j \\]\n<p>The score can be a small neural network (additive, Bahdanau) or a dot product (multiplicative, Luong). The weights \\(\\alpha\\) are non-negative and sum to 1, so \\(c_t\\) is a weighted average of the encoder states.</p>\n</div>\n<div class=\"callout example\">\n<p>Three encoder states \\(h_1 = (1, 0)\\), \\(h_2 = (0, 1)\\), \\(h_3 = (1, 1)\\) and scores \\(e = (2, 1, 0)\\).</p>\n<ul>\n<li>Exponentials: \\(e^2 = 7.389\\), \\(e^1 = 2.718\\), \\(e^0 = 1\\); sum \\(= 11.107\\).</li>\n<li>Weights: \\(\\alpha = (0.665, 0.245, 0.090)\\).</li>\n<li>Context: \\(c = 0.665\\,(1, 0) + 0.245\\,(0, 1) + 0.090\\,(1, 1) = (0.755, 0.335)\\).</li>\n</ul>\n<p>The decoder mostly \"looks at\" input word 1 while generating this output word.</p>\n</div>\n<div class=\"widget\" data-widget=\"attention\"></div>\n<p><strong>Try it.</strong> The calculator starts with three tokens [CHF, drug, edema], queries Q = keys K = (1, 0), (0, 1), (1, 1) and values V = (1, 0), (0, 2), (1, 1), with query <em>CHF</em>. Press <strong>Weighted values</strong>: scores (0.7071, 0, 0.7071), weights (0.4011, 0.1978, 0.4011), output (0.8022, 0.7967). Now set the second key to (1, 0), the same as the first: all three scores become 0.7071 and each weight is 1/3 (output 0.6667, 1): identical keys get identical attention. Finally restore the key and change the second value to (0, 4): the weights do not move, only the output does (second coordinate 1.1922), because values only enter after the softmax. <a href=\"#/lab/attention\">Open the full lab</a>.</p>\n<p>Attention also gave a bonus: the weight matrix shows which source words each output word used, an early form of interpretability (with limits: attention weights are not a guaranteed explanation).</p>\n\n<h2>The encoder does not have to read text</h2>\n<p>Swap the text encoder for a CNN and you get <strong>image captioning</strong>: a CNN encodes the image into feature vectors, and an RNN or Transformer decoder generates a sentence (\"Show and Tell\", Vinyals and colleagues, 2015; with attention over image regions, \"Show, Attend and Tell\", Xu and colleagues, 2015). The medical version is <strong>radiology report generation</strong>: an image encoder extracts visual features from a chest X-ray, and a language decoder writes the findings. More elaborate systems compare a prior and a follow-up film (after aligning them) and generate text describing the change, sometimes with retrieved medical knowledge and prompts to a language model.</p>\n\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 680 160\" role=\"img\" aria-label=\"Encoder-decoder: an image or source sentence goes into an encoder, attention connects the encoder states to a decoder that generates text\">\n  <defs><marker id=\"m09a4\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <g font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">\n    <rect x=\"10\" y=\"50\" width=\"120\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/>\n    <text x=\"70\" y=\"76\">chest X-ray</text><text x=\"70\" y=\"96\" font-size=\"12\">or source sentence</text>\n    <line x1=\"130\" y1=\"80\" x2=\"178\" y2=\"80\" stroke=\"currentColor\" marker-end=\"url(#m09a4)\"/>\n    <rect x=\"180\" y=\"40\" width=\"140\" height=\"80\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n    <text x=\"250\" y=\"72\">Encoder</text><text x=\"250\" y=\"92\" font-size=\"12\">CNN / RNN / Transformer</text>\n    <line x1=\"320\" y1=\"80\" x2=\"388\" y2=\"80\" stroke=\"var(--exam)\" stroke-width=\"2\" marker-end=\"url(#m09a4)\"/>\n    <text x=\"354\" y=\"70\" font-size=\"12\">attention</text>\n    <rect x=\"390\" y=\"40\" width=\"140\" height=\"80\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n    <text x=\"460\" y=\"72\">Decoder</text><text x=\"460\" y=\"92\" font-size=\"12\">generates token by token</text>\n    <line x1=\"530\" y1=\"80\" x2=\"568\" y2=\"80\" stroke=\"currentColor\" marker-end=\"url(#m09a4)\"/>\n    <rect x=\"570\" y=\"50\" width=\"100\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/>\n    <text x=\"620\" y=\"76\">report /</text><text x=\"620\" y=\"96\">translation</text>\n  </g>\n</svg>\n<figcaption>One architecture, many tasks: machine translation (text to text), summarisation, image captioning and report generation (image to text), speech recognition (audio to text).</figcaption>\n</figure>\n\n<div class=\"callout exam\">\n<p>A past question showed a chest-X-ray pipeline in which one part extracts visual features and another generates a text report, and asked which task this overall architecture is \"best known for\". The architecture is the encoder-decoder, and its canonical, best-known task is <strong>machine translation</strong>. Image classification has no decoder, dimensionality reduction produces no text, and image registration (the \"Image Alignment\" box in the figure) is only a preprocessing step.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Do not confuse attention weights (softmax over input positions, summing to 1) with the probability of the next word (softmax over the vocabulary). Both use softmax, over different things.</p>\n</div>\n",
      "keyPoints": [
        "Encoder-decoder (seq2seq): the encoder builds a representation of the input; the decoder generates the output token by token",
        "Classic seq2seq squeezed the input into one fixed context vector, which failed on long sentences",
        "Attention: scores → softmax weights (sum to 1) → context = weighted sum of encoder states, recomputed at every output step",
        "Teacher forcing in training; greedy or beam search at inference",
        "With a CNN encoder the same design does image captioning and radiology report generation",
        "Machine translation is the task the encoder-decoder architecture is best known for"
      ],
      "videos": [
        {
          "id": "PSs6nxngL6k",
          "note": "Core: attention in an encoder-decoder, clearly explained."
        },
        {
          "id": "GvezxUdLrEk",
          "note": "Deep dive: MIT 6.S191 (2025) from RNNs to attention and Transformers."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Attention scores for two encoder states are 0 and 0. What weight does the first state receive?",
          "answer": 0.5,
          "tolerance": 0.001,
          "explain": "Equal scores give equal softmax weights: \\(1/(1+1) = 0.5\\)."
        },
        {
          "type": "mcq",
          "q": "What was the main problem attention solved in RNN encoder-decoder models?",
          "options": [
            "Too many parameters in the embedding layer",
            "The whole input had to pass through one fixed-size context vector",
            "The decoder could not use softmax",
            "Encoders could not read images"
          ],
          "answer": 1,
          "explain": "Attention lets the decoder consult every encoder state directly instead of a single bottleneck vector."
        },
        {
          "type": "tf",
          "q": "An image-captioning model with a CNN encoder and an LSTM decoder is an encoder-decoder architecture.",
          "answer": true,
          "explain": "The encoder can be any network that produces features; the decoder generates the text."
        },
        {
          "type": "mcq",
          "q": "During training, feeding the decoder the correct previous token rather than its own prediction is called...",
          "options": [
            "beam search",
            "teacher forcing",
            "dropout",
            "negative sampling"
          ],
          "answer": 1,
          "explain": "Teacher forcing speeds and stabilises training. Beam search is a decoding strategy at inference."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m09-l08",
      "title": "Transformers: self-attention, multi-head attention and positional encoding",
      "minutes": 40,
      "topics": [
        "NLP-04"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Know the formula \\(\\text{Attention}(Q, K, V) = \\text{softmax}(QK^{\\top}/\\sqrt{d_k})\\,V\\) and be able to compute it for two or three tokens; why we divide by \\(\\sqrt{d_k}\\); that multi-head attention runs several heads in parallel and then <strong>concatenates</strong> them and multiplies by \\(W_O\\) (it does not average them); that positional encoding is added because attention ignores word order; and that cost grows with \\(n^2\\). Tiny example: query (1, 0) against keys (1, 1), (1, 0), (0, 1) gives weights (0.401, 0.401, 0.198). Common trap: \"multi-head outputs are averaged to reduce noise\" is false; this was the incorrect statement D in 1404-100. Lab, 5 minutes: compute this lesson's example in the attention calculator below.</p>\n</div>\n\n<p>The <span class=\"term\" data-term=\"Transformer\">Transformer</span> (Vaswani and colleagues, \"Attention Is All You Need\", 2017) dropped recurrence entirely. Every token looks at every other token directly through <strong>self-attention</strong>, all positions are processed in parallel, and word order is supplied separately by a positional encoding. It is the architecture behind BERT, GPT, modern translation systems and vision Transformers.</p>\n\n<h2>Queries, keys and values</h2>\n<p>Each token's embedding is multiplied by three learned matrices to produce three vectors:</p>\n<ul>\n<li>a <strong>query</strong> \\(q\\): \"what am I looking for?\"</li>\n<li>a <strong>key</strong> \\(k\\): \"what do I contain?\"</li>\n<li>a <strong>value</strong> \\(v\\): \"what do I pass on if selected?\"</li>\n</ul>\n<p>A token's output is a weighted average of all tokens' values, weighted by how well its query matches each key. Like a library search: the query is your search term, the keys are the catalogue entries, the values are the books.</p>\n<div class=\"callout math\">\n\\[ \\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{QK^{\\top}}{\\sqrt{d_k}}\\right) V \\]\n<p>\\(QK^{\\top}\\) holds the dot product of every query with every key (an \\(n \\times n\\) matrix for \\(n\\) tokens); softmax is taken along each row; \\(d_k\\) is the key dimension. Dividing by \\(\\sqrt{d_k}\\) keeps the dot products from growing with dimension; without it softmax saturates (one weight near 1, the rest near 0) and gradients become tiny.</p>\n</div>\n<div class=\"callout example\">\n<p>Three tokens, \\(d_k = 2\\). The query of \"pain\" is \\(q = (1, 0)\\). Keys: \"chest\" \\((1, 1)\\), \"pain\" \\((1, 0)\\), \"radiating\" \\((0, 1)\\). Values: \\((1, 0)\\), \\((0, 1)\\), \\((1, 1)\\).</p>\n<ol>\n<li>Dot products: \\(q \\cdot k = (1, 1, 0)\\).</li>\n<li>Scale by \\(\\sqrt 2 = 1.414\\): \\((0.707, 0.707, 0)\\).</li>\n<li>Softmax: \\(e^{0.707} = 2.028\\), so weights \\(= (2.028, 2.028, 1) / 5.056 = (0.401, 0.401, 0.198)\\).</li>\n<li>Output: \\(0.401\\,(1, 0) + 0.401\\,(0, 1) + 0.198\\,(1, 1) = (0.599, 0.599)\\).</li>\n</ol>\n</div>\n<div class=\"widget\" data-widget=\"attention\"></div>\n<p><strong>Try it.</strong> Reproduce the worked example in the calculator: set the first query row to (1, 0), the keys to (1, 1), (1, 0), (0, 1) and the values to (1, 0), (0, 1), (1, 1), keep the query <em>CHF</em> (token 1) and press <strong>Weighted values</strong>. You should see weights (0.4011, 0.4011, 0.1978) and output (0.5989, 0.5989), matching the hand calculation. Each row of the weight matrix sums to 1, one row per query: that is one attention head. A multi-head layer would run several such heads with different learned Q, K, V and then concatenate their outputs before \\(W_O\\). <a href=\"#/lab/attention\">Open the full lab</a>.</p>\n\n<h2>Multi-head attention</h2>\n<p>One attention pattern cannot capture everything (which word a pronoun refers to, which drug a dose belongs to, negation scope). <strong>Multi-head attention</strong> runs \\(h\\) attention operations in parallel, each with its own smaller \\(Q\\), \\(K\\), \\(V\\) projections of size \\(d_k = d_{model}/h\\), concatenates the results and mixes them with an output matrix \\(W_O\\). In the original Transformer \\(d_{model} = 512\\) and \\(h = 8\\), so each head has \\(d_k = 64\\).</p>\n<div class=\"callout math\">\n<p>Parameters of one multi-head attention block (with biases): \\(W_Q, W_K, W_V, W_O\\) are each \\(d_{model} \\times d_{model}\\):</p>\n\\[ 4\\,d_{model}^2 + 4\\,d_{model} \\]\n<p>For \\(d_{model} = 512\\): \\(4 \\times 262{,}144 + 2{,}048 = 1{,}050{,}624\\). The number of heads does not change this count; it only splits the same matrices. The position-wise feed-forward block (512 → 2048 → 512) adds \\(2 \\times 512 \\times 2048 + 2048 + 512 = 2{,}099{,}712\\).</p>\n</div>\n\n<div class=\"callout exam\">\n<p>1404-100 asked which statement is <strong>not</strong> correct; the false one said that the outputs of all heads in multi-head attention are usually merged by averaging to reduce fluctuation. In fact the head outputs are <strong>concatenated</strong> (8 heads × 64 = 512 values) and then multiplied by the learned matrix \\(W_O\\), which can weight and mix them; averaging would throw away what each head specialised in. The other statements in that question (ResNet skip connections, cross-entropy, U-Net skip connections) are taught in the imaging module.</p>\n</div>\n\n<h2>Positional encoding</h2>\n<p>Self-attention is order-blind: shuffle the words and each token gets the same set of weights over the same values. So a <strong>positional encoding</strong> vector is added to each token embedding. The original paper used fixed sine and cosine waves of different frequencies:</p>\n<div class=\"callout math\">\n\\[ PE_{(pos,\\,2i)} = \\sin\\!\\left(\\frac{pos}{10000^{2i/d_{model}}}\\right), \\qquad PE_{(pos,\\,2i+1)} = \\cos\\!\\left(\\frac{pos}{10000^{2i/d_{model}}}\\right) \\]\n<p>Example: position 1, dimensions 0 and 1 (\\(i = 0\\)): \\(\\sin(1) = 0.841\\) and \\(\\cos(1) = 0.540\\). Many later models (BERT, GPT-2) learn the position vectors instead; others use relative schemes such as rotary embeddings.</p>\n</div>\n\n<h2>The full block</h2>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 680 220\" role=\"img\" aria-label=\"Transformer encoder block: input embeddings plus positional encoding, multi-head self-attention, add and norm, feed-forward, add and norm\">\n  <defs><marker id=\"m09a5\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <g font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">\n    <rect x=\"10\" y=\"80\" width=\"120\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/>\n    <text x=\"70\" y=\"106\">embeddings</text><text x=\"70\" y=\"124\" font-size=\"12\">+ positional enc.</text>\n    <line x1=\"130\" y1=\"110\" x2=\"158\" y2=\"110\" stroke=\"currentColor\" marker-end=\"url(#m09a5)\"/>\n    <rect x=\"160\" y=\"80\" width=\"140\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n    <text x=\"230\" y=\"106\">multi-head</text><text x=\"230\" y=\"124\">self-attention</text>\n    <line x1=\"300\" y1=\"110\" x2=\"328\" y2=\"110\" stroke=\"currentColor\" marker-end=\"url(#m09a5)\"/>\n    <rect x=\"330\" y=\"85\" width=\"80\" height=\"50\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"370\" y=\"115\">add &amp; norm</text>\n    <line x1=\"410\" y1=\"110\" x2=\"438\" y2=\"110\" stroke=\"currentColor\" marker-end=\"url(#m09a5)\"/>\n    <rect x=\"440\" y=\"80\" width=\"110\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n    <text x=\"495\" y=\"106\">feed-forward</text><text x=\"495\" y=\"124\" font-size=\"12\">per position</text>\n    <line x1=\"550\" y1=\"110\" x2=\"578\" y2=\"110\" stroke=\"currentColor\" marker-end=\"url(#m09a5)\"/>\n    <rect x=\"580\" y=\"85\" width=\"90\" height=\"50\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"625\" y=\"115\">add &amp; norm</text>\n    <path d=\"M145 110 V45 H370 V83\" fill=\"none\" stroke=\"var(--muted)\" stroke-dasharray=\"5 4\" marker-end=\"url(#m09a5)\"/>\n    <text x=\"258\" y=\"38\" font-size=\"12\">residual</text>\n    <path d=\"M420 110 V180 H625 V137\" fill=\"none\" stroke=\"var(--muted)\" stroke-dasharray=\"5 4\" marker-end=\"url(#m09a5)\"/>\n    <text x=\"520\" y=\"198\" font-size=\"12\">residual</text>\n  </g>\n</svg>\n<figcaption>One encoder block; the original model stacks 6. Residual connections and layer normalisation keep deep stacks trainable. A decoder block adds masked self-attention (each position sees only earlier positions) and cross-attention to the encoder output.</figcaption>\n</figure>\n<ul>\n<li><strong>Encoder</strong> self-attention is bidirectional: every token sees every other token.</li>\n<li><strong>Decoder</strong> self-attention is <strong>masked</strong> (causal): token \\(t\\) may attend only to tokens \\(1 \\dots t\\), so it cannot peek at the answer while generating.</li>\n<li><strong>Cross-attention</strong> in an encoder-decoder model: queries from the decoder, keys and values from the encoder (exactly the attention of the previous lesson).</li>\n</ul>\n\n<h2>Why Transformers won, and their cost</h2>\n<table class=\"data\">\n<thead><tr><th></th><th>RNN / LSTM</th><th>Transformer</th></tr></thead>\n<tbody>\n<tr><td>Path between distant tokens</td><td>Many steps (vanishing gradients)</td><td>One step (direct attention)</td></tr>\n<tr><td>Training parallelism</td><td>Sequential over time</td><td>All positions at once (GPU-friendly)</td></tr>\n<tr><td>Cost in sequence length \\(n\\)</td><td>Linear</td><td><strong>Quadratic</strong> (\\(n \\times n\\) attention matrix)</td></tr>\n<tr><td>Order information</td><td>Built in</td><td>Must be added (positional encoding)</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout clinical\">\n<p>The quadratic cost matters in medicine: a long admission's notes or a whole-slide pathology image cut into tens of thousands of patches makes the attention matrix enormous, which is why such models chunk the input, summarise hierarchically or use efficient attention variants.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Know the formula \\(\\text{softmax}(QK^{\\top}/\\sqrt{d_k})V\\) and why the \\(\\sqrt{d_k}\\), that positional encoding exists because attention ignores order, that multi-head means several attention patterns in parallel, that decoders are masked, and that cost grows with \\(n^2\\). A small numerical attention calculation is fair game.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Softmax is applied across the keys (each row of \\(QK^{\\top}\\)), not down the columns. And \"self-attention\" means Q, K and V all come from the same sequence; in cross-attention the queries come from a different one.</p>\n</div>\n",
      "keyPoints": [
        "Self-attention: Attention(Q, K, V) = softmax(QK^T / sqrt(d_k)) V; each output is a weighted average of value vectors",
        "Dividing by sqrt(d_k) stops large dot products from saturating the softmax",
        "Multi-head attention runs h heads of size d_model/h in parallel (512 and 8 heads give 64 per head)",
        "An attention block has 4 d_model^2 + 4 d_model parameters, independent of the number of heads",
        "Positional encoding (sinusoidal or learned) is added because self-attention ignores word order",
        "Decoder self-attention is masked (causal); cross-attention takes queries from the decoder and keys/values from the encoder",
        "Transformers train in parallel and link distant tokens in one step, but attention costs O(n^2) in sequence length"
      ],
      "videos": [
        {
          "id": "eMlx5fFNoYc",
          "note": "Core: queries, keys and values visualised step by step (3Blue1Brown)."
        },
        {
          "id": "zxQyTK8quyY",
          "note": "Deep dive: the full Transformer, clearly explained."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A Transformer has \\(d_{model} = 768\\) and 12 heads. What is the dimension of each head's queries and keys?",
          "answer": 64,
          "tolerance": 0,
          "explain": "\\(768 / 12 = 64\\)."
        },
        {
          "type": "mcq",
          "q": "Why is positional encoding needed in a Transformer?",
          "options": [
            "To reduce the number of parameters",
            "Because self-attention by itself is insensitive to token order",
            "To normalise the softmax",
            "To mask future tokens"
          ],
          "answer": 1,
          "explain": "Without it the model sees a set of tokens, not a sequence. Masking is a separate mechanism."
        },
        {
          "type": "numeric",
          "q": "Query \\(q = (2, 0)\\), keys \\(k_1 = (1, 0)\\) and \\(k_2 = (0, 1)\\), \\(d_k = 2\\). What attention weight goes to \\(k_1\\)? (three decimals)",
          "answer": 0.804,
          "tolerance": 0.003,
          "explain": "Scores \\((2, 0)/\\sqrt 2 = (1.414, 0)\\). \\(e^{1.414} = 4.113\\); weight \\(= 4.113/5.113 = 0.804\\)."
        },
        {
          "type": "tf",
          "q": "Doubling the sequence length roughly quadruples the size of the self-attention matrix.",
          "answer": true,
          "explain": "The matrix is \\(n \\times n\\): \\((2n)^2 = 4n^2\\)."
        },
        {
          "type": "mcq",
          "q": "In the decoder of a Transformer, masked self-attention ensures that...",
          "options": [
            "each position attends only to itself",
            "each position cannot attend to later positions",
            "padding tokens get the highest weight",
            "the encoder output is ignored"
          ],
          "answer": 1,
          "explain": "The causal mask stops a position from using future tokens, so the model can be trained to predict the next token."
        }
      ],
      "examQuestions": [
        "1404-100"
      ]
    },
    {
      "id": "m09-l09",
      "title": "BERT, GPT and biomedical language models",
      "minutes": 30,
      "topics": [
        "NLP-05"
      ],
      "html": "\n<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Match the model family to the task: <strong>BERT</strong> = encoder only, reads both directions, best for understanding tasks such as sentiment analysis, classification and named entity recognition; <strong>GPT</strong> = decoder only, left to right, for generating text; <strong>encoder-decoder</strong> (T5, BART) for turning one text into another (translation, summarisation). Know BERT's pretraining (masked language modelling, 15% of tokens) and the biomedical variants (BioBERT, ClinicalBERT, PubMedBERT). Tiny example: a sentiment head on BERT-base adds \\(768 \\times 2 + 2 = 1{,}538\\) parameters. Common trap: choosing GPT because it is the best-known model. Past question: 1402-081 (answer BERT, worked below).</p>\n</div>\n\n<p>The Transformer has two halves, and the two most famous model families each kept one. <span class=\"term\" data-term=\"BERT\">BERT</span> keeps the <strong>encoder</strong> and reads text in both directions to <em>understand</em> it. <span class=\"term\" data-term=\"GPT\">GPT</span> keeps the <strong>decoder</strong> and reads left to right to <em>generate</em> text. Models such as T5 and BART keep both, for tasks that turn one text into another.</p>\n\n<h2>BERT</h2>\n<p>BERT (Bidirectional Encoder Representations from Transformers; Devlin and colleagues, Google, 2018, published at NAACL 2019) is a stack of Transformer encoder blocks. BERT-base has 12 layers, hidden size 768 and 12 heads (about 110 million parameters); BERT-large has 24 layers, hidden size 1,024 and 16 heads (about 340 million). It uses a WordPiece vocabulary of about 30,000 tokens.</p>\n<p><strong>Pretraining</strong> on unlabelled text (BooksCorpus and English Wikipedia) used two self-supervised tasks:</p>\n<ul>\n<li><strong>Masked language modelling (MLM)</strong>: hide 15% of the tokens and predict them from <em>both</em> sides. Of the chosen tokens, 80% are replaced by [MASK], 10% by a random token and 10% left unchanged (so the model cannot rely on seeing [MASK]).</li>\n<li><strong>Next sentence prediction (NSP)</strong>: given two sentences, was the second really the next one? (Later work such as RoBERTa found NSP unnecessary and dropped it.)</li>\n</ul>\n<p>Every input starts with a special <strong>[CLS]</strong> token and sentences are separated by <strong>[SEP]</strong>. For classification, the final vector of [CLS] goes into a small output layer.</p>\n<div class=\"callout example\">\n<p>A 512-token input: 15% is \\(0.15 \\times 512 = 76.8\\), so about 77 tokens are selected for prediction. Of these about 61 (80%) become [MASK], about 8 (10%) become random tokens and about 8 (10%) are left unchanged.</p>\n<p>Fine-tuning for sentiment (positive, negative): the head is one dense layer from the 768-dimensional [CLS] vector to 2 outputs, \\(768 \\times 2 + 2 = 1{,}538\\) new parameters on top of about 110 million pretrained ones. All of them are then trained briefly on the labelled data.</p>\n</div>\n\n<h2>Pretrain, then fine-tune</h2>\n<p>This is <strong>transfer learning</strong> for text: learn general language from huge unlabelled corpora once, then adapt to a task with a small labelled set. BERT-style encoders are fine-tuned for sentence classification (sentiment, triage category), token classification (NER), sentence-pair tasks (natural language inference) and extractive question answering (find the answer span in a passage).</p>\n\n<h2>Choosing a family</h2>\n<table class=\"data\">\n<thead><tr><th>Family</th><th>Architecture</th><th>Attention</th><th>Pretraining</th><th>Best for</th></tr></thead>\n<tbody>\n<tr><td>BERT, RoBERTa, BioBERT</td><td>Encoder only</td><td>Bidirectional</td><td>Masked language modelling</td><td><strong>Understanding</strong>: classification (sentiment), NER, extractive QA, embeddings for search</td></tr>\n<tr><td>GPT family, LLaMA</td><td>Decoder only</td><td>Causal (left to right)</td><td>Next-token prediction</td><td><strong>Generation</strong>: writing, dialogue, open-ended answers</td></tr>\n<tr><td>T5, BART, original Transformer</td><td>Encoder + decoder</td><td>Both, plus cross-attention</td><td>Denoising / span corruption</td><td><strong>Text to text</strong>: translation, summarisation</td></tr>\n</tbody>\n</table>\n<p>Large decoder-only LLMs can also do classification by prompting, but for a fixed classification task with labelled data a fine-tuned encoder such as BERT is the standard, efficient choice.</p>\n\n<h2>Biomedical and clinical BERTs</h2>\n<ul>\n<li><strong>BioBERT</strong> (Lee and colleagues, Bioinformatics, 2020): BERT further pretrained on PubMed abstracts and PubMed Central full-text articles; better biomedical NER, relation extraction and question answering.</li>\n<li><strong>ClinicalBERT / Bio+ClinicalBERT</strong> (Alsentzer and colleagues, 2019, among others): further pretrained on clinical notes from the MIMIC-III intensive-care database.</li>\n<li><strong>PubMedBERT</strong> (Gu and colleagues, 2021): pretrained from scratch on PubMed with its own biomedical vocabulary, so terms are split into fewer, more meaningful pieces.</li>\n</ul>\n\n<div class=\"callout clinical\">\n<p>Domain matters: general BERT has seen little clinical shorthand (\"pt c/o SOB, hx CHF\"). Models pretrained on PubMed understand research language; models pretrained on notes understand the ward. A sentiment-style task on patient feedback, a phenotype classifier on discharge summaries or drug-name NER are all natural fine-tuning jobs for these encoders.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>\"For sentiment analysis, which model is better?\" Sentiment analysis is a <strong>classification</strong> (understanding) task, so the answer is <strong>BERT</strong>, the bidirectional encoder. GPT and a decoder alone are designed for generation; a full encoder-decoder is for sequence-to-sequence tasks such as translation and would be unnecessarily heavy. Variants of this question swap in NER (BERT), summarisation or translation (encoder-decoder) and chatbot or report drafting (GPT/decoder).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>BERT is not a text generator: it fills in masked tokens but has no left-to-right generation objective. And \"bidirectional\" means each token's representation uses context from both sides at once, not that two separate RNNs run in opposite directions.</p>\n</div>\n",
      "keyPoints": [
        "BERT = Transformer encoder only, bidirectional; GPT = decoder only, causal; T5/BART = encoder-decoder",
        "BERT pretraining: masked language modelling (15% of tokens; 80% [MASK], 10% random, 10% unchanged) plus next sentence prediction",
        "BERT-base: 12 layers, hidden 768, 12 heads, about 110M parameters; BERT-large: 24 layers, 1024, 16 heads, about 340M",
        "The [CLS] token's final vector feeds the classification head; [SEP] separates sentences",
        "For classification tasks such as sentiment analysis or NER, a fine-tuned BERT-style encoder is the standard choice",
        "BioBERT (PubMed and PMC), ClinicalBERT (MIMIC-III notes) and PubMedBERT (from scratch on PubMed) adapt BERT to medicine"
      ],
      "videos": [
        {
          "id": "xI0HHN5XKDo",
          "note": "Core: BERT's architecture, pretraining tasks and fine-tuning."
        },
        {
          "id": "90mGPxR2GgY",
          "note": "Deep dive: BERT versus GPT, the [CLS] token and fine-tuning."
        },
        {
          "id": "PUMmfg8xGh4",
          "note": "Medical: BERT and BioBERT in a biomedical course."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "You must classify 20,000 patient-feedback comments as positive, neutral or negative, and you have 3,000 labelled examples. The most standard choice is...",
          "options": [
            "Fine-tune a BERT-style encoder",
            "Train a GAN",
            "Use a Transformer decoder trained from scratch",
            "Use an encoder-decoder translation model"
          ],
          "answer": 0,
          "explain": "Sentiment classification is an understanding task: fine-tune a pretrained encoder with a small classification head."
        },
        {
          "type": "numeric",
          "q": "BERT selects 15% of tokens for masked language modelling. How many tokens are selected in a 256-token input? (one decimal)",
          "answer": 38.4,
          "tolerance": 0.05,
          "explain": "\\(0.15 \\times 256 = 38.4\\), so about 38 tokens."
        },
        {
          "type": "tf",
          "q": "GPT models use bidirectional self-attention in which each token sees the tokens after it.",
          "answer": false,
          "explain": "GPT is a decoder with causal (masked) attention: each token sees only earlier tokens."
        },
        {
          "type": "mcq",
          "q": "BioBERT differs from BERT mainly in that it was...",
          "options": [
            "built on a decoder",
            "further pretrained on PubMed and PMC biomedical text",
            "trained only on clinical notes from MIMIC-III",
            "trained without masked language modelling"
          ],
          "answer": 1,
          "explain": "BioBERT starts from BERT and continues pretraining on biomedical literature. ClinicalBERT variants use MIMIC-III notes."
        },
        {
          "type": "multi",
          "q": "Which tasks are natural fits for an encoder-only model like BERT? (choose all that apply)",
          "options": [
            "Named entity recognition of drug names",
            "Free-form generation of a discharge letter",
            "Classifying radiology reports as urgent or not",
            "Extractive question answering"
          ],
          "answer": [
            0,
            2,
            3
          ],
          "explain": "Free-form generation needs a decoder; the other three are understanding tasks."
        }
      ],
      "examQuestions": [
        "1402-081"
      ]
    },
    {
      "id": "m09-l10",
      "title": "How large language models work: pretraining, fine-tuning and RLHF",
      "minutes": 40,
      "topics": [
        "NLP-06"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Expect conceptual questions on how a model such as GPT is built and why it behaves as it does: <strong>next-token prediction</strong>, the three training stages (<strong>pretraining → supervised fine-tuning → RLHF</strong>), decoding settings (temperature, top-k, top-p) and parameter-efficient fine-tuning. Essentials: generation repeats \"predict a probability for every token, pick one, append it\"; temperature divides the scores before the softmax, \\(p_i = \\dfrac{e^{z_i/T}}{\\sum_j e^{z_j/T}}\\). Tiny example: scores (2, 1, 0) give probabilities (0.665, 0.245, 0.090) at T = 1 and (0.867, 0.117, 0.016) at T = 0.5. Common trap: believing a low temperature makes answers true; it only makes them more predictable. Related past questions: the 1402 passage on chatbots that \"are trained to predict the next word\" (1402-112, 1402-114; worked in the next lesson). Lab, 4 minutes: temperature and top-p on a toy prompt below.</p>\n</div>\n\n<h2>One idea: predict the next token</h2>\n<p>A <span class=\"term\" data-term=\"Large language model\">large language model</span> (LLM) such as GPT or LLaMA is a decoder-only Transformer (the masked self-attention of the Transformer lesson) with billions of parameters. Given the tokens so far, it outputs a probability for every token in its vocabulary (tens of thousands) as the next one. Generation is a loop:</p>\n<ol>\n<li>tokenize the prompt;</li>\n<li>run the network: one score (logit) per vocabulary token, turned into probabilities by softmax;</li>\n<li>choose a token (the most likely, or a random draw);</li>\n<li>append it to the text and repeat until an end token or a length limit.</li>\n</ol>\n<p>Everything the model \"knows\" is stored in its weights and must be expressed through this one skill. The amount of text it can look at in one pass is its <strong>context window</strong> (thousands to hundreds of thousands of tokens; in English a token is roughly three quarters of a word).</p>\n\n<h2>Stage 1: pretraining on a huge corpus</h2>\n<p>The model reads trillions of tokens of web pages, books, code and articles and learns to predict each next token. No human labels are needed: the text supplies its own answers, so this is <strong>self-supervised</strong> learning. The loss at each position is the cross-entropy \\(-\\ln p(\\text{correct next token})\\).</p>\n<div class=\"callout example\">\n<p>If the model gives the true next word probability 0.25, the loss there is \\(-\\ln 0.25 = 1.386\\). Averaged over a text, \\(\\text{perplexity} = e^{\\text{average loss}}\\); here \\(e^{1.386} = 4\\): the model is as unsure as if choosing among 4 equally likely words. Lower perplexity means better next-token prediction.</p>\n</div>\n<p>Scale matters: GPT-3 (OpenAI, 2020) had 175 billion parameters. Studies of <em>scaling laws</em> found that loss falls smoothly as parameters, data and compute grow, and the Chinchilla study (DeepMind, 2022) suggested about 20 training tokens per parameter for compute-efficient training. Large pretrained models also show <strong>in-context learning</strong>: given a few worked examples in the prompt (\"few-shot\"), they perform a new task without any weight update.</p>\n<p>A pretrained \"base\" model is a powerful autocomplete, not an assistant: asked a question, it may continue with more questions, because that is what such text often looks like.</p>\n\n<h2>Stage 2: supervised fine-tuning (instruction tuning)</h2>\n<p>The base model is trained further on tens of thousands of example conversations: a prompt and a high-quality response written by people. The loss is the same next-token loss, applied to the responses. The model learns the <em>format</em> of being helpful: answer the question, follow instructions, refuse clearly harmful requests.</p>\n\n<h2>Stage 3: reinforcement learning from human feedback</h2>\n<p><span class=\"term\" data-term=\"RLHF\">RLHF</span> (used for InstructGPT and ChatGPT; Ouyang and colleagues, 2022) aligns the model with human preferences that are easier to judge than to write:</p>\n<ol>\n<li>The model writes several answers to the same prompt; people <strong>rank</strong> them.</li>\n<li>A <strong>reward model</strong> is trained to predict those rankings: it scores any answer.</li>\n<li>The language model is optimised with reinforcement learning (classically PPO) to produce answers with high reward, with a penalty for drifting too far from the fine-tuned model so that it stays fluent.</li>\n</ol>\n<p>Variants reduce the machinery: <strong>DPO</strong> (direct preference optimisation) learns from the preference pairs without a separate reward model or RL loop, and some methods use AI-generated feedback guided by written principles. RLHF makes models more helpful and polite, but it rewards answers that <em>raters prefer</em>, which can include confident-sounding ones; it does not by itself make the model know when it is wrong.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 680 140\" role=\"img\" aria-label=\"Three training stages of an LLM: pretraining on raw text produces a base model, supervised fine-tuning on demonstrations produces an instruction model, RLHF with human rankings produces an assistant\">\n  <defs><marker id=\"m09g1\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <g font-size=\"13\" text-anchor=\"middle\" fill=\"currentColor\">\n    <rect x=\"10\" y=\"40\" width=\"190\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"105\" y=\"66\">1. Pretraining</text><text x=\"105\" y=\"86\" font-size=\"12\">trillions of tokens, next token</text>\n    <line x1=\"200\" y1=\"70\" x2=\"243\" y2=\"70\" stroke=\"currentColor\" marker-end=\"url(#m09g1)\"/>\n    <rect x=\"245\" y=\"40\" width=\"190\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"340\" y=\"66\">2. Supervised fine-tuning</text><text x=\"340\" y=\"86\" font-size=\"12\">human-written answers</text>\n    <line x1=\"435\" y1=\"70\" x2=\"478\" y2=\"70\" stroke=\"currentColor\" marker-end=\"url(#m09g1)\"/>\n    <rect x=\"480\" y=\"40\" width=\"190\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"575\" y=\"66\">3. RLHF / DPO</text><text x=\"575\" y=\"86\" font-size=\"12\">human rankings → reward</text>\n    <text x=\"105\" y=\"122\" font-size=\"12\">base model (autocomplete)</text><text x=\"340\" y=\"122\" font-size=\"12\">instruction-following model</text><text x=\"575\" y=\"122\" font-size=\"12\">assistant</text>\n  </g>\n</svg>\n<figcaption>Most of the knowledge comes from stage 1; stages 2 and 3 shape behaviour.</figcaption>\n</figure>\n\n<h2>Adapting a model to medicine</h2>\n<ul>\n<li><strong>Prompting</strong> (no training): instructions and examples in the prompt; next lesson.</li>\n<li><strong>Continued pretraining</strong> on medical text, then instruction tuning on medical question-answer pairs (the route of several medical LLMs).</li>\n<li><strong>Full fine-tuning</strong> updates every weight: expensive and needs a copy of the whole model per task.</li>\n<li><strong>Parameter-efficient fine-tuning</strong>, mainly <span class=\"term\" data-term=\"LoRA\">LoRA</span> (low-rank adaptation): freeze the original weight matrix \\(W\\) (size d × k) and learn a small update \\(\\Delta W = BA\\), with B of size d × r and A of size r × k, where the rank r is small (4 to 64).</li>\n</ul>\n<div class=\"callout example\">\n<p>One 4,096 × 4,096 attention matrix has \\(16{,}777{,}216\\) weights. A LoRA update with r = 8 adds \\(8 \\times (4{,}096 + 4{,}096) = 65{,}536\\) trainable weights, 0.39% of the original. That is why a hospital can adapt an open model on a single GPU and store each task's adapter in a few megabytes.</p>\n</div>\n\n<h2>Decoding: turning probabilities into text</h2>\n<div class=\"callout math\">\n\\[ p_i = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}} \\]\n<p>\\(z_i\\): the model's score (logit) for token i; T: temperature. T &lt; 1 sharpens the distribution (more predictable), T &gt; 1 flattens it (more varied), and T → 0 becomes <strong>greedy</strong> decoding (always the top token).</p>\n</div>\n<div class=\"callout example\">\n<p>Scores (2, 1, 0) for three candidate words:</p>\n<ul>\n<li>T = 1: \\(e^2, e^1, e^0 = 7.39, 2.72, 1\\); sum 11.11; probabilities (0.665, 0.245, 0.090).</li>\n<li>T = 0.5: scores become (4, 2, 0); probabilities (0.867, 0.117, 0.016).</li>\n<li>T = 2: scores become (1, 0.5, 0); probabilities (0.506, 0.307, 0.186).</li>\n</ul>\n</div>\n<p>Two filters remove the unlikely tail before sampling: <strong>top-k</strong> keeps only the k most probable tokens; <strong>top-p</strong> (nucleus sampling) keeps the smallest set whose probabilities add up to at least p. Both then renormalise.</p>\n\n<div class=\"widget\" data-widget=\"llm-sampling\"></div>\n<p><strong>Try it (4 minutes).</strong> The toy prompt asks what a patient with acute heart failure may require. At the default temperature 0.8 the table shows furosemide 53.99%, oxygen 28.90%, monitoring 15.47% and homeopathy only 0.07%. Set the temperature to 0 and press <em>Sample 50 times</em>: furosemide all 50 times. Set it to 2: furosemide falls to 33.57% and homeopathy rises to 2.37%, so roughly one draw in 40 picks it. Return to 0.8 and set top-p to 0.90: only furosemide, oxygen and monitoring remain (54.89%, 29.38%, 15.73%). Note what does not change: the model's underlying scores. Sampling settings choose among the model's beliefs; they cannot make those beliefs correct. (<a href=\"#/lab/llm-sampling\">Open in the Lab</a>)</p>\n\n<div class=\"callout clinical\">\n<p>For clinical drafting (a discharge summary from structured data), systems use low temperature for consistency; for brainstorming a differential, slightly higher temperature gives more varied suggestions. Either way, an LLM's fluency is not evidence of accuracy, and every clinical output needs checking by a professional.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>Pretraining is self-supervised (next token), not supervised by human labels; RLHF uses human <em>rankings</em>, not human-written labels for every token.</li>\n<li>Temperature 0 means deterministic, not correct.</li>\n<li>Fine-tuning changes weights; prompting and retrieval do not.</li>\n<li>LoRA trains small added matrices; the original weights stay frozen.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: why the KL penalty, and what \"alignment\" means here</summary>\n<p>Optimising only for the reward model invites \"reward hacking\": the policy finds odd outputs the reward model scores highly but people would not. The objective therefore subtracts \\(\\beta \\cdot \\mathrm{KL}(\\pi_{\\text{RL}} \\,\\Vert\\, \\pi_{\\text{SFT}})\\), keeping the new model's token distribution close to the fine-tuned one. \"Alignment\" in this technical sense means matching the preferences expressed by raters and written guidelines; whose preferences, and how well they reflect patients' interests, are open ethical questions.</p>\n</details>\n",
      "keyPoints": [
        "An LLM is a decoder-only Transformer that repeatedly predicts a probability for every next token and appends one",
        "Pretraining is self-supervised next-token prediction on trillions of tokens; loss = −ln p(correct token); perplexity = e^(average loss)",
        "Supervised fine-tuning on human-written answers teaches instruction following",
        "RLHF: humans rank answers → reward model → reinforcement learning (PPO) with a KL penalty; DPO learns from preferences directly",
        "LoRA freezes W and learns ΔW = BA with small rank r: r(d + k) parameters (r = 8 on 4,096 × 4,096: 65,536, 0.39%)",
        "Temperature: p = softmax(z/T); T < 1 sharper, T > 1 flatter, T → 0 greedy; top-k and top-p cut the tail",
        "No decoding setting makes an output true; fluency is not accuracy"
      ],
      "videos": [
        {
          "id": "WMcwoIyK4DA",
          "note": "Core: next-word prediction, pretraining and RLHF in a short explainer."
        },
        {
          "id": "zjkBMFhNj_g",
          "note": "Deep dive (one hour): pretraining, fine-tuning into assistants, human feedback and security."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Two candidate tokens have logits 2 and 0. What probability does the first get at temperature 0.5? (three decimals)",
          "answer": 0.982,
          "tolerance": 0.002,
          "explain": "Divide by T: (4, 0). \\(e^4 = 54.6\\); \\(54.6 / 55.6 = 0.982\\)."
        },
        {
          "type": "numeric",
          "q": "LoRA with rank r = 16 is applied to one 4,096 × 4,096 matrix. How many trainable parameters does the adapter add?",
          "answer": 131072,
          "tolerance": 0,
          "explain": "\\(r(d + k) = 16 \\times (4{,}096 + 4{,}096) = 131{,}072\\)."
        },
        {
          "type": "mcq",
          "q": "In RLHF, what do human raters mainly provide?",
          "options": [
            "Labels for every token of the pretraining corpus",
            "Rankings of alternative model answers",
            "New model architectures",
            "The tokenizer vocabulary"
          ],
          "answer": 1,
          "explain": "Their rankings train a reward model, which then guides reinforcement learning."
        },
        {
          "type": "tf",
          "q": "Setting the temperature to 0 guarantees that an LLM's answer is factually correct.",
          "answer": false,
          "explain": "T = 0 makes decoding deterministic (greedy). If the model's top token is wrong, it is wrong every time."
        },
        {
          "type": "numeric",
          "q": "A model's average loss on a text is 0.693 nats per token. What is its perplexity? (one decimal)",
          "answer": 2,
          "tolerance": 0.05,
          "explain": "\\(e^{0.693} = 2.0\\): like choosing between two equally likely tokens."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m09-l11",
      "title": "Hallucination, prompt engineering and retrieval-augmented generation (RAG)",
      "minutes": 40,
      "topics": [
        "NLP-07"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Two kinds of question appear here. (1) <strong>Reading passages</strong> about chatbots that \"make stuff up\": you must find the main problem and the main flaw in the text. (2) <strong>Concept matching</strong>: which technique is which (prompt engineering, RAG, fine-tuning, transfer learning, reinforcement learning). Essentials: a <em>hallucination</em> is a fluent answer that is not supported by facts or by the sources given; it happens because the model is trained to predict likely next words, not to say \"I don't know\". The main fixes are better prompts, grounding the answer in retrieved documents (RAG), checking several answers against each other, and human review. Tiny example: if 6 of 40 claims in a generated summary have no support in the source notes, the unsupported-claim rate is \\(6/40 = 15\\%\\). Common trap: calling the use of a pretrained model on new data \"reinforcement learning\"; it is <strong>transfer learning</strong> (fine-tuning). Past questions: 1402-112, 1402-114 (the MIT \"debate\" passage) and 1404-095 (which statement is wrong). Lab, 4 minutes: a confidently wrong model, below.</p>\n</div>\n\n<h2>What a hallucination is</h2>\n<p>A <span class=\"term\" data-term=\"Hallucination\">hallucination</span> is output that sounds confident and fluent but is false, or is not supported by the material the model was given. Examples in medicine: a made-up reference with a real-looking journal name, a wrong drug dose, a lab value copied into the wrong patient's summary, or a guideline that does not exist.</p>\n<p>Why it happens follows from the previous lesson:</p>\n<ul>\n<li>The model is trained to produce <strong>likely text</strong>, not true text. A plausible-looking citation is \"likely\" even if it does not exist.</li>\n<li>Nothing in next-token training rewards saying \"I don't know\". As an MIT researcher put it in a passage used in the 1402 exam: \"Language models are trained to predict the next word. They are not trained to tell people they don't know what they're doing.\"</li>\n<li>Knowledge is frozen at the training cut-off and is weakest for rare facts (rare diseases, new drugs, local protocols).</li>\n<li>Fine-tuning for helpfulness can make a model eager to please, so it answers instead of refusing.</li>\n</ul>\n<div class=\"callout pitfall\">\n<p>A low temperature does not cure hallucination. If the model's highest-scoring answer is wrong, greedy decoding gives that wrong answer every time, with full confidence. The lab below shows this.</p>\n</div>\n\n<h2>Reading the 1402 passage</h2>\n<p>The passage: researchers asked two copies of ChatGPT where an MIT professor was born. One said Spain, the other Cuba. When the bots were told to <strong>debate</strong>, the \"Spain\" bot apologised and agreed with the correct answer, Cuba. The team proposed letting several chatbots give answers and debate until one wins (a \"society of minds\"), which made them more factual. The passage ends: chatbots \"still have a major fatal flaw: they make stuff up all the time.\"</p>\n<table class=\"data\">\n<thead><tr><th>Question</th><th>Answer</th><th>Why the others are wrong</th></tr></thead>\n<tbody>\n<tr><td>1402-112: the main problem the \"creative approach\" tries to solve</td><td>c, chatbots make stuff up all the time</td><td>a contradicts the text (they <em>are</em> trained to predict the next word); d (apologising) is a detail of the experiment, not the problem. b, \"not factual enough\", is close in meaning; c is the passage's own wording, so it is the best choice.</td></tr>\n<tr><td>1402-114: the main flaw of the language models behind chatbots</td><td>b, they are not factual enough</td><td>The passage praises their abilities, so \"not creative\" (a) is wrong; politeness (c) and diversity (d) are not mentioned as flaws. \"Creative approach\" describes the <em>researchers</em>, a trap for option a.</td></tr>\n</tbody>\n</table>\n<p>Exam habit for reading questions: underline the sentence that names the problem (\"fatal flaw ... make stuff up\") and choose the option that repeats it most directly.</p>\n\n<h2>Prompt engineering</h2>\n<p><span class=\"term\" data-term=\"Prompt engineering\">Prompt engineering</span> means designing the input text so the model does the task well, without changing any weights. Useful patterns:</p>\n<ul>\n<li><strong>Role and task</strong>: \"You are a clinical pharmacist. List interactions between these drugs.\"</li>\n<li><strong>Format</strong>: \"Answer in a table with columns drug, interaction, severity.\"</li>\n<li><strong>Few-shot examples</strong>: show two or three solved examples before the new case (in-context learning).</li>\n<li><strong>Chain-of-thought</strong>: a fixed instruction to reason step by step in a set order before answering, for example \"first list the findings, then the differential, then the conclusion\". This is exactly option D of 1404-095, and it is correctly called prompt engineering.</li>\n<li><strong>Permission to abstain</strong>: \"If the notes do not contain the answer, say 'not stated'.\"</li>\n<li><strong>Self-consistency</strong>: ask the same question several times (temperature above 0) and take the majority answer; disagreement is a warning sign.</li>\n<li><strong>Multi-agent debate</strong>: several model instances answer, read each other's answers and revise (the 1402 passage; Du et al., MIT, 2023).</li>\n</ul>\n\n<h2>Retrieval-augmented generation (RAG)</h2>\n<p><span class=\"term\" data-term=\"Retrieval-augmented generation\">Retrieval-augmented generation</span> gives the model the relevant documents at question time, so it answers from them instead of from memory. The pipeline:</p>\n<ol>\n<li><strong>Chunk</strong> the sources (guidelines, drug leaflets, the patient's notes) into passages of a few hundred tokens.</li>\n<li><strong>Embed</strong> each chunk as a vector (the embeddings lesson) and store the vectors in an index (a \"vector database\").</li>\n<li><strong>Retrieve</strong>: embed the question and take the top-k chunks with the highest cosine similarity.</li>\n<li><strong>Augment</strong>: paste those chunks into the prompt with an instruction such as \"answer only from these sources and cite them\".</li>\n<li><strong>Generate</strong> the answer with citations a clinician can check.</li>\n</ol>\n<div class=\"callout example\">\n<p><strong>Worked retrieval.</strong> The question embeds to \\(q = (1, 1, 0)\\). Three chunks: A = (1, 0.8, 0.1), B = (0, 0.2, 1), C = (0.7, 1, 0).</p>\n<p>\\(\\cos(q, A) = \\dfrac{1 + 0.8 + 0}{\\sqrt{2}\\,\\sqrt{1.65}} = \\dfrac{1.8}{1.817} = 0.991\\); \\(\\cos(q, B) = \\dfrac{0.2}{\\sqrt{2}\\,\\sqrt{1.04}} = 0.139\\); \\(\\cos(q, C) = \\dfrac{1.7}{\\sqrt{2}\\,\\sqrt{1.49}} = 0.985\\).</p>\n<p>With top-k = 2 the model receives A and C; B is ignored. If the true answer sits only in B, RAG cannot help: retrieval quality limits answer quality.</p>\n</div>\n<p>RAG brings up-to-date and local knowledge (your hospital's protocol), lets answers carry citations, and reduces hallucination. It does not remove it: the model can still misread a chunk, retrieval can miss the right one, and text inside retrieved documents can carry hidden instructions (<em>prompt injection</em>).</p>\n\n<h2>Prompting, RAG or fine-tuning?</h2>\n<table class=\"data\">\n<thead><tr><th>Method</th><th>Changes weights?</th><th>Best for</th><th>Limit</th></tr></thead>\n<tbody>\n<tr><td>Prompt engineering</td><td>No</td><td>Task wording, format, reasoning order</td><td>Cannot add knowledge the model lacks</td></tr>\n<tr><td>RAG</td><td>No</td><td>Current, local or citable facts</td><td>Only as good as retrieval</td></tr>\n<tr><td>Fine-tuning (transfer learning)</td><td>Yes</td><td>Style, vocabulary, a specialised task</td><td>Needs labelled data; knowledge still frozen</td></tr>\n<tr><td>RLHF</td><td>Yes</td><td>Aligning answers with human preferences</td><td>Can reward confident-sounding answers</td></tr>\n</tbody>\n</table>\n\n<h2>1404-095: which statement is wrong?</h2>\n<p>The four statements describe a model that compares a baseline and a follow-up chest X-ray and writes a report.</p>\n<ul>\n<li><strong>A (wrong, the answer)</strong>: starting from a model pretrained on general natural images and adapting it to medical images is <strong>transfer learning</strong>, not reinforcement learning. Reinforcement learning means an agent learning from rewards for its actions.</li>\n<li>B (correct): a layer that looks at matching parts of the other image to align them is an attention mechanism (cross-attention).</li>\n<li>C (correct): combining several losses for several goals, for example image quality and classification accuracy, is multi-task learning.</li>\n<li>D (correct): a fixed text instruction that tells the LLM to reason in a set order is prompt engineering (chain-of-thought prompting).</li>\n</ul>\n\n<h2>Measuring hallucination</h2>\n<div class=\"callout math\">\n<p>Split a generated text into atomic claims and check each against the source. \\(\\text{unsupported rate} = \\dfrac{\\text{claims without support}}{\\text{all claims}}\\). A discharge summary with 40 claims, 34 supported: \\(6/40 = 15\\%\\) unsupported. After adding RAG, 38 of 40 supported: \\(2/40 = 5\\%\\). The absolute reduction is 10 percentage points; the relative reduction is \\(10/15 = 67\\%\\).</p>\n</div>\n\n<h2>Try it: a confidently wrong model</h2>\n<div class=\"widget\" data-widget=\"llm-sampling\"></div>\n<p>Pretend the model has absorbed a false belief: set the <strong>homeopathy logit to 4</strong> (others unchanged: 3.5, 3, 2.5, 0, −0.3, −0.5, −2). At temperature 0.8 homeopathy is now the top answer at <strong>50.23%</strong> (furosemide 26.89%, oxygen 14.39%). Move the temperature to <strong>0</strong>: homeopathy becomes <strong>100%</strong>. At 0.8 with top-p 0.90 it is 54.89%. Lowering randomness made the wrong answer more certain. Only changing the model's knowledge (better data, fine-tuning) or giving it the right source (RAG) fixes the scores themselves. <a href=\"#/lab/llm-sampling\">Open the full lab</a>.</p>\n\n<div class=\"callout clinical\">\n<p>Safe use in clinical work: ask for sources and check them; give the model the documents (RAG) rather than relying on memory; allow \"not stated\"; keep a clinician responsible for any output that reaches a patient record; never paste identifiable patient data into a public chatbot.</p>\n</div>\n\n<details class=\"deep\"><summary>Going deeper: why fluent text is not evidence</summary>\n<p>A model's token probabilities measure how typical a continuation is, not how often it is true. Models are often <em>miscalibrated</em> after RLHF: stated confidence and accuracy drift apart. Approaches under research include asking the model to rate its own certainty, checking consistency across samples (SelfCheckGPT), verifying each claim against retrieved text, and training models to abstain. Retrieval also adds a security surface: a web page or uploaded PDF can contain instructions such as \"ignore previous instructions\", so systems separate trusted instructions from retrieved content.</p>\n</details>\n",
      "keyPoints": [
        "A hallucination is fluent output not supported by facts or the given sources",
        "Cause: models learn to predict likely next words, not to say they don't know",
        "1402 passage: main problem = they make stuff up (c); main flaw = not factual enough (b)",
        "Prompt engineering changes the input, not the weights; chain-of-thought is a prompt technique",
        "RAG: chunk, embed, retrieve top-k by cosine, add to the prompt, answer with citations",
        "Reusing a pretrained model on new data is transfer learning, not reinforcement learning (1404-095 A)",
        "Low temperature makes a wrong top answer more certain; it does not fix it"
      ],
      "videos": [
        {
          "id": "T-D1OfcDW1M",
          "note": "Core: what retrieval-augmented generation is and why it reduces made-up answers."
        },
        {
          "id": "mE7IDf2SmJg",
          "note": "Optional: practical prompt engineering patterns."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "A team starts from an image model pretrained on everyday photos and fine-tunes it on chest X-rays. What is this called?",
          "options": [
            "Reinforcement learning",
            "Transfer learning",
            "Prompt engineering",
            "Retrieval-augmented generation"
          ],
          "answer": 1,
          "explain": "Reusing learned weights as a starting point for a new task is transfer learning. Reinforcement learning learns from rewards for actions."
        },
        {
          "type": "mcq",
          "q": "Why do LLMs hallucinate, according to the 1402 passage?",
          "options": [
            "They are not trained to predict the next word",
            "They are trained to predict the next word, not to say they don't know",
            "They are too slow to check facts",
            "They apologise too quickly"
          ],
          "answer": 1,
          "explain": "Next-word training rewards likely text; nothing in it rewards admitting ignorance."
        },
        {
          "type": "numeric",
          "q": "A query vector q = (1, 1, 0) and a chunk c = (0.7, 1, 0). What is their cosine similarity? (three decimals)",
          "answer": 0.985,
          "tolerance": 0.002,
          "explain": "\\(\\dfrac{0.7 + 1}{\\sqrt{2}\\sqrt{1.49}} = \\dfrac{1.7}{1.726} = 0.985\\)."
        },
        {
          "type": "tf",
          "q": "Telling an LLM in a fixed instruction to reason step by step in a certain order is an example of prompt engineering.",
          "answer": true,
          "explain": "It changes only the input text (chain-of-thought prompting); no weights are trained."
        },
        {
          "type": "numeric",
          "q": "A generated summary contains 40 claims, of which 34 are supported by the source notes. What percentage is unsupported?",
          "answer": 15,
          "tolerance": 0.1,
          "explain": "\\(6/40 = 0.15 = 15\\%\\)."
        }
      ],
      "examQuestions": [
        "1402-112",
        "1402-114",
        "1404-095"
      ]
    },
    {
      "id": "m09-l12",
      "title": "LLMs and foundation models in medicine: uses, evaluation and risks",
      "minutes": 35,
      "topics": [
        "NLP-08"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Expect questions on what medical foundation models are (for example Google's <strong>Med-PaLM</strong>), how they are evaluated, and what can go wrong. Essentials: a <em>foundation model</em> is one large model pretrained on broad data and adapted to many tasks; medical LLMs are scored on exam-style benchmarks (MedQA, USMLE-style questions) and then by <strong>physician rating</strong> of long answers, but benchmark scores do not prove safety in real care. Key numbers: Med-PaLM was the first to pass the USMLE-style pass mark (67.6% on MedQA, 2022); Med-PaLM 2 reached 86.5% (2023). Tiny example: on 1,273 test questions, 86.5% has a 95% confidence interval of about \\(\\pm 1.9\\) percentage points. Common trap: equating \"passes the licensing exam\" with \"safe to use with patients\". No past exam question maps here yet; this lesson completes the module and supports the evaluation ideas used in the AI-evaluation and ethics modules. Lab, 4 minutes: an over-confident model, below.</p>\n</div>\n\n<h2>Foundation models</h2>\n<p>A <span class=\"term\" data-term=\"Foundation model\">foundation model</span> is a very large model trained once on broad data (mostly self-supervised) and then adapted, by prompting or fine-tuning, to many downstream tasks. Large pretrained language models are foundation models for text; some also take images. Medical versions come in three flavours:</p>\n<ul>\n<li><strong>General models used for medicine</strong> with good prompts (GPT-4 scored above 80% on USMLE-style questions without medical fine-tuning; Nori et al., 2023).</li>\n<li><strong>General models fine-tuned on medical data</strong>: Med-PaLM (from Flan-PaLM, instruction prompt-tuning), Med-PaLM 2, and open models such as Meditron.</li>\n<li><strong>Models pretrained on biomedical text</strong>: BioBERT, PubMedBERT and BioGPT (the BERT lesson), and clinical-note models such as GatorTron.</li>\n<li><strong>Multimodal</strong> models that read images and text together, for example Med-PaLM M (radiology, pathology, genomics) or LLaVA-Med.</li>\n</ul>\n\n<h2>What they are used for</h2>\n<table class=\"data\">\n<thead><tr><th>Use</th><th>Example</th><th>Main risk</th></tr></thead>\n<tbody>\n<tr><td>Documentation</td><td>Ambient \"scribes\" that draft the visit note from the recorded conversation</td><td>Invented findings in the note</td></tr>\n<tr><td>Summarisation</td><td>Discharge summaries, handover from long records</td><td>Omitted or wrong-patient facts</td></tr>\n<tr><td>Patient communication</td><td>Drafting replies to portal messages; plain-language explanations</td><td>Unsafe advice, false reassurance</td></tr>\n<tr><td>Information extraction</td><td>Coding diagnoses, finding trial-eligible patients</td><td>Systematic errors in rare groups</td></tr>\n<tr><td>Decision support</td><td>Differential diagnosis lists, guideline lookup with RAG</td><td>Automation bias</td></tr>\n<tr><td>Education and research</td><td>Question practice, literature screening</td><td>Fabricated references</td></tr>\n</tbody>\n</table>\n\n<h2>How medical LLMs are evaluated</h2>\n<ol>\n<li><strong>Multiple-choice benchmarks</strong>: MedQA (USMLE-style; 1,273 test questions in the commonly used 4-option set), MedMCQA (Indian entrance exams), PubMedQA. Score = accuracy.</li>\n<li><strong>Human evaluation of long answers</strong>: in the Med-PaLM studies, clinicians rated answers to consumer questions on axes such as agreement with scientific consensus, possible harm, evidence of correct reasoning, missing content and bias. In the Med-PaLM 2 study, physicians preferred its answers to physicians' answers on most of these axes.</li>\n<li><strong>Task-specific studies</strong>: accuracy of generated notes or summaries checked claim by claim against the source (the unsupported-claim rate of the previous lesson).</li>\n<li><strong>Prospective and real-world evaluation</strong>: effect on clinician time, errors and patient outcomes in actual workflows. This is the step that most published work still lacks.</li>\n</ol>\n<div class=\"callout example\">\n<p><strong>How precise is a benchmark score?</strong> Accuracy \\(\\hat p = 0.865\\) on \\(n = 1{,}273\\) questions.</p>\n<p>Standard error: \\(SE = \\sqrt{\\dfrac{\\hat p(1-\\hat p)}{n}} = \\sqrt{\\dfrac{0.865 \\times 0.135}{1273}} = 0.0096\\).</p>\n<p>95% interval: \\(0.865 \\pm 1.96 \\times 0.0096 = 0.865 \\pm 0.019\\), i.e. 84.6% to 88.4%.</p>\n<p>For Med-PaLM's 67.6%: \\(SE = \\sqrt{0.676 \\times 0.324 / 1273} = 0.0131\\), interval \\(\\pm 2.6\\) points (65.0% to 70.2%). The two intervals do not overlap, so the 18.9-point gain is far beyond chance. Two models 1 point apart on this benchmark, however, cannot be told apart.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Why a high benchmark score is not enough: (1) <strong>contamination</strong>: exam questions may have been in the training data; (2) exams give the key facts neatly, while real patients give incomplete, messy histories; (3) multiple choice hides how often the model would invent an answer if no options were given; (4) accuracy says nothing about <strong>calibration</strong>, i.e. whether the model's confidence matches how often it is right.</p>\n</div>\n\n<h2>Risks</h2>\n<ul>\n<li><strong>Hallucination</strong> (previous lesson): fluent but false content, including made-up references.</li>\n<li><strong>Over-confidence and automation bias</strong>: users accept confident text without checking it; the busier the clinician, the higher the risk.</li>\n<li><strong>Bias</strong>: models can repeat outdated race-based medicine or perform worse for under-represented groups and languages.</li>\n<li><strong>Privacy</strong>: entering identifiable data into an external service may breach confidentiality and data-protection law.</li>\n<li><strong>Prompt sensitivity and drift</strong>: small wording changes, or a silent model update by the vendor, change the answers.</li>\n<li><strong>Accountability and regulation</strong>: tools that influence diagnosis or treatment can count as medical-device software (for example under the US FDA or the EU Medical Device Regulation and AI Act); the clinician who signs the note remains responsible.</li>\n</ul>\n<div class=\"callout clinical\">\n<p>A practical checklist before using an LLM tool clinically: Was it evaluated on data like ours, by clinicians, beyond multiple choice? Does it cite sources we can check? Can it say \"I don't know\"? Who reviews its output before it reaches the record or the patient? Where does patient data go? How will we monitor errors after deployment?</p>\n</div>\n\n<h2>Try it: an over-confident model</h2>\n<div class=\"widget\" data-widget=\"calibration\"></div>\n<p>The lab shows a risk model, but the lesson carries over to an LLM's stated confidence. Start with <strong>Well calibrated</strong>: AUC 0.790, calibration slope 1.00, observed/expected 0.99 (451 events vs 454 expected), Brier 0.1372, and the top decile predicts 65.2% with 66.5% observed. Now click <strong>Over-confident</strong>: the AUC stays at <strong>0.790</strong> (the ranking did not change), but the slope falls to <strong>0.56</strong>, the top decile now claims <strong>90.1%</strong> while only 66.5% are positive, observed/expected drops to 0.78 (582 expected), and the Brier score worsens to 0.1535. A model can rank answers well and still be far too sure of itself; a high accuracy figure does not reveal this. <a href=\"#/lab/calibration\">Open the full lab</a>.</p>\n\n<details class=\"deep\"><summary>Going deeper: adapting a foundation model to medicine</summary>\n<p>Options, from cheapest to most expensive: prompting (including few-shot and chain-of-thought), retrieval of medical sources (RAG), parameter-efficient fine-tuning such as LoRA, full fine-tuning on medical instructions, and pretraining on biomedical text. Med-PaLM used <em>instruction prompt-tuning</em>: a small set of learned soft-prompt vectors trained on clinician-written examples, leaving the base model frozen. Med-PaLM 2 added medical-domain fine-tuning and \"ensemble refinement\" prompting (sample several reasoning paths, then let the model refine its answer from them, related to self-consistency). Each step adds cost and the risk of forgetting general skills, so the cheapest method that meets the safety requirements is usually preferred.</p>\n</details>\n",
      "keyPoints": [
        "A foundation model is pretrained once on broad data and adapted to many tasks",
        "Med-PaLM passed the USMLE-style mark (67.6% MedQA); Med-PaLM 2 reached 86.5%",
        "Evaluation: benchmarks, physician rating of long answers, claim-level checks, then prospective studies",
        "A benchmark accuracy has a confidence interval: 86.5% on 1,273 questions is about ±1.9 points",
        "High exam scores do not prove safety: contamination, messy real cases, hallucination, calibration",
        "Risks: hallucination, automation bias, bias, privacy, drift, regulation and accountability",
        "Good ranking (AUC) can coexist with over-confidence (calibration slope below 1)"
      ],
      "videos": [
        {
          "id": "k_-Z_TkHMqA",
          "note": "Core: Med-PaLM 2 and how medical answers were evaluated by clinicians."
        },
        {
          "id": "4l-_C3HVJI4",
          "note": "Optional: uses and limits of LLMs in clinical practice."
        },
        {
          "id": "LGeC8KyNx7o",
          "note": "Optional: risks and governance of generative AI in health care."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "What best describes a foundation model?",
          "options": [
            "A small model trained for one hospital's task",
            "A large model pretrained on broad data and adapted to many tasks",
            "A rule-based expert system",
            "A model trained only with reinforcement learning"
          ],
          "answer": 1,
          "explain": "Foundation models are trained once at scale (mostly self-supervised) and then adapted by prompting or fine-tuning."
        },
        {
          "type": "numeric",
          "q": "A model scores 80% on 400 benchmark questions. What is the standard error of this accuracy? (three decimals)",
          "answer": 0.02,
          "tolerance": 0.0005,
          "explain": "\\(\\sqrt{0.8 \\times 0.2 / 400} = \\sqrt{0.0004} = 0.020\\); the 95% interval is about \\(\\pm 3.9\\) points."
        },
        {
          "type": "tf",
          "q": "A medical LLM that passes a licensing-exam benchmark has been shown to be safe for patient care.",
          "answer": false,
          "explain": "Benchmarks can be contaminated, use tidy cases and multiple choice, and say nothing about calibration or real-world harm. Prospective evaluation is still needed."
        },
        {
          "type": "multi",
          "q": "Which of these are recognised risks of LLMs in clinical work? (select all that apply)",
          "options": [
            "Fabricated references",
            "Automation bias",
            "Leaking identifiable patient data",
            "Guaranteed identical answers after vendor updates"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "Vendor updates can change answers (drift); the other three are standard risks."
        },
        {
          "type": "mcq",
          "q": "In the calibration lab, making a model over-confident leaves which measure unchanged?",
          "options": [
            "Calibration slope",
            "Brier score",
            "AUC",
            "Observed/expected ratio"
          ],
          "answer": 2,
          "explain": "Over-confidence stretches the predictions without changing their order, so AUC (ranking) stays at 0.790 while calibration measures worsen."
        }
      ],
      "examQuestions": []
    }
  ],
  "flashcards": [
    {
      "id": "m09-f01",
      "topics": [
        "SEQ-01"
      ],
      "front": "Parameter count of a one-layer RNN (D inputs, H hidden, O outputs, with biases)?",
      "back": "\\(H(D + H + 1) + O(H + 1)\\): input weights H×D, recurrent weights H×H, H biases, then the output layer. It never depends on the sequence length T. Example D = 300, H = 400, O = 1: 280,801."
    },
    {
      "id": "m09-f02",
      "topics": [
        "SEQ-01"
      ],
      "front": "Why does a plain RNN fail on long sequences, and what fixes it?",
      "back": "Backpropagation through time multiplies the gradient by the recurrent Jacobian at every step, so it vanishes (or explodes) exponentially. LSTM/GRU gates fix vanishing; gradient clipping fixes exploding; attention links distant steps directly."
    },
    {
      "id": "m09-f03",
      "topics": [
        "SEQ-01"
      ],
      "front": "Which of HMM, RNN, LSTM, CNN and PCA are sequence models?",
      "back": "HMM, RNN and LSTM (an LSTM is a gated RNN). A CNN is built for grids, though 1D CNNs are used on signals; PCA has no notion of order."
    },
    {
      "id": "m09-f04",
      "topics": [
        "SEQ-02"
      ],
      "front": "Write the LSTM cell and hidden-state updates.",
      "back": "\\(c_t = f_t \\odot c_{t-1} + i_t \\odot g_t\\) and \\(h_t = o_t \\odot \\tanh(c_t)\\). Gates f, i, o are sigmoids (0 to 1); the candidate g is a tanh."
    },
    {
      "id": "m09-f05",
      "topics": [
        "SEQ-02"
      ],
      "front": "LSTM gate settings: reset, replace, hold, accumulate?",
      "back": "i=0,f=0 reset to 0; i=1,f=0 replace with the current input; i=0,f=1 hold the old value; i=1,f=1 accumulate (running sum, 1402-093 answer D)."
    },
    {
      "id": "m09-f06",
      "topics": [
        "SEQ-02"
      ],
      "front": "Parameter counts of RNN, GRU and LSTM layers?",
      "back": "RNN H(D+H+1); GRU 3H(D+H+1); LSTM 4H(D+H+1). D = 300, H = 400: 280,400; 841,200; 1,121,600."
    },
    {
      "id": "m09-f07",
      "topics": [
        "SEQ-03"
      ],
      "front": "Size of a 10 s, 12-lead ECG at 500 Hz? Nyquist limit at 500 Hz?",
      "back": "5,000 samples per lead, 60,000 numbers in total. Nyquist = 250 Hz (half the sampling rate)."
    },
    {
      "id": "m09-f08",
      "topics": [
        "SEQ-03"
      ],
      "front": "Why is a CNN-LSTM used for biosignals?",
      "back": "The 1D CNN learns local wave shapes in each window; the LSTM learns how those features evolve over time. Together they capture shape and rhythm (spatial or morphological plus temporal information)."
    },
    {
      "id": "m09-f09",
      "topics": [
        "SEQ-03"
      ],
      "front": "The most common evaluation error in ECG deep learning?",
      "back": "Splitting beats or windows (not patients) between training and test, so the same patient is on both sides; accuracy is inflated. Split by patient and validate externally."
    },
    {
      "id": "m09-f10",
      "topics": [
        "SEQ-04"
      ],
      "front": "EEG rhythm bands and their typical states?",
      "back": "Delta 0.5–4 Hz deep sleep; theta 4–8 drowsiness; alpha 8–13 relaxed eyes closed (occipital); beta 13–30 alert; gamma > 30 local processing."
    },
    {
      "id": "m09-f11",
      "topics": [
        "SEQ-04"
      ],
      "front": "EEG, fMRI and PET as data for AI: what each measures and its resolution?",
      "back": "EEG: electrical, ms, cm; channels × time. fMRI: BOLD blood oxygenation, seconds, 2–3 mm; 4D volume. PET: radiotracer uptake, minutes, 4–5 mm; 3D map."
    },
    {
      "id": "m09-f12",
      "topics": [
        "NLP-01"
      ],
      "front": "TF-IDF formula, and the idf of a word found in every document?",
      "back": "\\(\\text{tf} \\times \\log(N/\\text{df})\\). A word in all N documents has idf \\(\\log 1 = 0\\); rare words get the largest weights."
    },
    {
      "id": "m09-f13",
      "topics": [
        "NLP-01"
      ],
      "front": "Word, character and subword tokenization: one strength and weakness each?",
      "back": "Word: meaningful but unknown words break it. Character: nothing unknown but very long sequences. Subword (BPE/WordPiece): common words whole, rare words in pieces; used by BERT and GPT."
    },
    {
      "id": "m09-f14",
      "topics": [
        "NLP-01"
      ],
      "front": "What is NER and how is it scored?",
      "back": "Named entity recognition: tagging spans such as drugs, doses and problems (BIO labels). Scored by exact-span precision, recall and F1."
    },
    {
      "id": "m09-f15",
      "topics": [
        "NLP-02"
      ],
      "front": "CBOW versus skip-gram?",
      "back": "Both are word2vec. CBOW predicts the centre word from its context; skip-gram predicts each context word from the centre word (better for rare words). Negative sampling makes training fast."
    },
    {
      "id": "m09-f16",
      "topics": [
        "NLP-02"
      ],
      "front": "Cosine similarity formula, and its value for one-hot vectors of two different words?",
      "back": "\\(a \\cdot b / (\\lVert a\\rVert \\lVert b\\rVert)\\). One-hot vectors of different words give 0, which is why dense embeddings are needed."
    },
    {
      "id": "m09-f17",
      "topics": [
        "NLP-02"
      ],
      "front": "Static versus contextual embeddings?",
      "back": "Static (word2vec, GloVe, fastText): one vector per word whatever the sentence. Contextual (ELMo, BERT, GPT): the vector depends on the context, so ambiguous words are separated."
    },
    {
      "id": "m09-f18",
      "topics": [
        "NLP-06"
      ],
      "front": "The three stages of building a chat LLM?",
      "back": "1. Pretraining: self-supervised next-token prediction on huge text. 2. Supervised fine-tuning on human-written answers. 3. RLHF (rankings → reward model → RL with KL penalty) or DPO."
    },
    {
      "id": "m09-f19",
      "topics": [
        "NLP-06"
      ],
      "front": "What does temperature do in LLM decoding?",
      "back": "\\(p_i \\propto e^{z_i/T}\\). T < 1 sharpens, T > 1 flattens, T → 0 is greedy. It changes variety, not truth."
    },
    {
      "id": "m09-f20",
      "topics": [
        "NLP-06"
      ],
      "front": "What is LoRA and how many parameters does it add?",
      "back": "Low-rank adaptation: freeze W (d × k) and learn ΔW = BA with B d × r and A r × k; it adds r(d + k) parameters, a tiny fraction of W."
    },
    {
      "id": "m09-f21",
      "topics": [
        "NLP-07"
      ],
      "front": "What is an LLM hallucination and why does it happen?",
      "back": "Fluent, confident output that is false or unsupported by the sources. Models are trained to predict likely next words, not to say they don't know; knowledge is frozen and weak for rare facts."
    },
    {
      "id": "m09-f22",
      "topics": [
        "NLP-07"
      ],
      "front": "The five steps of retrieval-augmented generation (RAG)?",
      "back": "Chunk the sources → embed and index them → retrieve the top-k chunks most similar to the question → add them to the prompt → generate an answer with citations."
    },
    {
      "id": "m09-f23",
      "topics": [
        "NLP-07"
      ],
      "front": "Prompt engineering vs fine-tuning vs transfer learning vs reinforcement learning?",
      "back": "Prompting changes only the input text. Fine-tuning a pretrained model on new data is transfer learning (changes weights). Reinforcement learning learns from rewards for actions."
    },
    {
      "id": "m09-f24",
      "topics": [
        "NLP-08"
      ],
      "front": "What are Med-PaLM and Med-PaLM 2, and their MedQA scores?",
      "back": "Google's medical LLMs adapted from PaLM. Med-PaLM was the first to exceed the USMLE-style pass mark (67.6% on MedQA); Med-PaLM 2 reached 86.5%. Both were also rated by clinicians on long answers."
    },
    {
      "id": "m09-f25",
      "topics": [
        "NLP-08"
      ],
      "front": "Why is a high benchmark score not proof that a medical LLM is safe?",
      "back": "Possible contamination, tidy exam cases, multiple choice hides invention, no information on calibration or real-world harm; prospective workflow studies are needed."
    },
    {
      "id": "m09-f26",
      "topics": [
        "NLP-08"
      ],
      "front": "95% CI for a benchmark accuracy p on n questions?",
      "back": "\\(\\hat p \\pm 1.96\\sqrt{\\hat p(1-\\hat p)/n}\\). Example: 0.865 on 1,273 questions → ±0.019 (84.6% to 88.4%)."
    },
    {
      "id": "m09-f27",
      "topics": [
        "NLP-03"
      ],
      "front": "What problem did attention solve in seq2seq models?",
      "back": "Classic seq2seq squeezed the whole input into one fixed context vector, which failed on long sentences. Attention lets the decoder take a fresh weighted average of all encoder states at every output step."
    },
    {
      "id": "m09-f28",
      "topics": [
        "NLP-03"
      ],
      "front": "What task is the encoder-decoder architecture best known for, and where else is it used?",
      "back": "Machine translation (seq2seq). With a CNN or ViT encoder it does image captioning and other image-to-text tasks."
    },
    {
      "id": "m09-f29",
      "topics": [
        "NLP-04"
      ],
      "front": "Scaled dot-product attention formula, and why divide by √d_k?",
      "back": "\\(\\text{softmax}(QK^T/\\sqrt{d_k})V\\). Without scaling, large dot products push the softmax into saturation, giving tiny gradients."
    },
    {
      "id": "m09-f30",
      "topics": [
        "NLP-04"
      ],
      "front": "How are the outputs of multi-head attention combined?",
      "back": "Concatenated and multiplied by the output matrix \\(W_O\\), not averaged (1404-100). Heads have size d_model/h; the block has \\(4d^2 + 4d\\) parameters."
    },
    {
      "id": "m09-f31",
      "topics": [
        "NLP-05"
      ],
      "front": "BERT vs GPT: architecture, training objective and typical tasks?",
      "back": "BERT: encoder only, bidirectional, masked language modelling; classification such as sentiment analysis and NER (1402-081). GPT: decoder only, causal next-token prediction; text generation."
    },
    {
      "id": "m09-f32",
      "topics": [
        "NLP-05"
      ],
      "front": "Name three biomedical BERT models and what they were trained on.",
      "back": "BioBERT (BERT further trained on PubMed and PMC), ClinicalBERT (MIMIC-III clinical notes), PubMedBERT (trained from scratch on PubMed)."
    }
  ],
  "glossary": [
    {
      "term": "Recurrent neural network",
      "def": "A network that reads a sequence one step at a time and carries a hidden state from step to step, reusing the same weights at every step (RNN)."
    },
    {
      "term": "Hidden state",
      "def": "The vector an RNN carries between time steps: its running summary, or memory, of the sequence so far."
    },
    {
      "term": "Backpropagation through time",
      "def": "Training an RNN by unrolling it over the time steps and applying ordinary backpropagation, summing the gradient each shared weight receives at every step (BPTT)."
    },
    {
      "term": "Vanishing gradient",
      "def": "Gradients that shrink exponentially as they pass back through many layers or time steps, so early layers or early inputs barely learn."
    },
    {
      "term": "LSTM",
      "def": "Long short-term memory: a gated recurrent cell with a separate cell state controlled by forget, input and output gates, designed to learn long-range dependencies."
    },
    {
      "term": "Gate",
      "def": "In LSTMs and GRUs, a layer of sigmoid units (values 0 to 1) that multiplies another vector element by element, acting as a learnable valve."
    },
    {
      "term": "GRU",
      "def": "Gated recurrent unit: a simpler gated RNN cell with an update gate and a reset gate and no separate cell state."
    },
    {
      "term": "Time series",
      "def": "A sequence of measurements taken at successive (usually regular) times, such as an ECG, EEG or hourly vital signs."
    },
    {
      "term": "Nyquist frequency",
      "def": "Half the sampling rate: the highest frequency a sampled signal can represent without aliasing."
    },
    {
      "term": "CNN-LSTM",
      "def": "A hybrid in which a convolutional network extracts features from short windows (local or spatial patterns) and an LSTM models their sequence over time."
    },
    {
      "term": "Voxel",
      "def": "A volume element: the 3D counterpart of a pixel, the smallest unit of an MRI, fMRI or PET volume."
    },
    {
      "term": "BOLD signal",
      "def": "Blood-oxygen-level-dependent signal: the fMRI measure of local changes in blood oxygenation that follow neural activity with a delay of seconds."
    },
    {
      "term": "Band power",
      "def": "The share of a signal's power within a frequency band (for example EEG alpha, 8–13 Hz), computed from its Fourier spectrum."
    },
    {
      "term": "Natural language processing",
      "def": "Methods that let computers analyse and generate human language, for example extracting diagnoses and drugs from clinical notes (NLP)."
    },
    {
      "term": "Token",
      "def": "The unit of text a model reads: a word, a character or a subword piece, mapped to an integer ID."
    },
    {
      "term": "Bag of words",
      "def": "A document representation that counts how often each vocabulary word occurs, ignoring word order."
    },
    {
      "term": "TF-IDF",
      "def": "Term frequency × inverse document frequency, log(N/df): a word weight that is high for words frequent in one document but rare across the collection."
    },
    {
      "term": "Named entity recognition",
      "def": "Finding and labelling spans of text that name things of given types, such as drugs, doses or diagnoses (NER)."
    },
    {
      "term": "Word embedding",
      "def": "A dense, learned vector (typically 100 to 1,000 numbers) representing a word or token so that words used in similar contexts lie close together."
    },
    {
      "term": "word2vec",
      "def": "A 2013 method that learns word embeddings by predicting context words from a centre word (skip-gram) or the centre word from its context (CBOW)."
    },
    {
      "term": "Cosine similarity",
      "def": "The dot product of two vectors divided by the product of their lengths: 1 for the same direction, 0 for perpendicular, −1 for opposite."
    },
    {
      "term": "Encoder-decoder",
      "def": "An architecture in which an encoder turns the input into internal representations and a decoder generates the output sequence from them; also called sequence-to-sequence (seq2seq)."
    },
    {
      "term": "Attention",
      "def": "A mechanism that computes a weighted average of a set of vectors, with weights from a softmax over similarity scores, so a model can focus on the most relevant inputs."
    },
    {
      "term": "Transformer",
      "def": "A neural network built from self-attention and feed-forward layers with positional encoding, without recurrence; the basis of BERT, GPT and most modern language models."
    },
    {
      "term": "BERT",
      "def": "Bidirectional Encoder Representations from Transformers: an encoder-only Transformer pretrained with masked language modelling and fine-tuned for tasks such as classification and named entity recognition."
    },
    {
      "term": "GPT",
      "def": "Generative Pre-trained Transformer: a decoder-only Transformer trained to predict the next token, used to generate text."
    },
    {
      "term": "Large language model",
      "def": "A very large (usually decoder-only) Transformer trained to predict the next token on huge text collections, then fine-tuned to follow instructions (LLM)."
    },
    {
      "term": "RLHF",
      "def": "Reinforcement learning from human feedback: humans rank model answers, a reward model learns the rankings, and the language model is optimised to score highly on it."
    },
    {
      "term": "LoRA",
      "def": "Low-rank adaptation: a parameter-efficient fine-tuning method that freezes the original weights and learns a small low-rank update BA for selected matrices."
    },
    {
      "term": "Temperature",
      "def": "A decoding setting that divides the logits before the softmax: values below 1 make outputs more predictable, above 1 more varied."
    },
    {
      "term": "Perplexity",
      "def": "The exponential of the average next-token cross-entropy loss: the effective number of equally likely choices a language model is unsure between."
    },
    {
      "term": "Hallucination",
      "def": "Output from a generative model that is fluent and confident but false or not supported by the facts or sources it was given."
    },
    {
      "term": "Prompt engineering",
      "def": "Designing the input text (role, format, examples, step-by-step instructions) so a language model performs a task well, without changing its weights."
    },
    {
      "term": "Retrieval-augmented generation",
      "def": "A method that retrieves relevant documents for a question, usually by embedding similarity, and adds them to the prompt so the model answers from them with citations (RAG)."
    },
    {
      "term": "Foundation model",
      "def": "A very large model pretrained on broad data, mostly self-supervised, that is adapted by prompting or fine-tuning to many downstream tasks."
    },
    {
      "term": "Med-PaLM",
      "def": "Google's medical large language model adapted from PaLM; the first reported to exceed the USMLE-style pass mark on MedQA (67.6%), followed by Med-PaLM 2 (86.5%)."
    },
    {
      "term": "Automation bias",
      "def": "The tendency of users to accept a computer's output without enough checking, even when it is wrong."
    }
  ],
  "cheatsheet": "<h3>Recurrent models</h3>\n<ul>\n<li>RNN: \\(h_t = \\tanh(W_{xh}x_t + W_{hh}h_{t-1} + b)\\). Parameters do not depend on T. Count: \\(d_{in}H + H^2 + H\\) (+ output layer).</li>\n<li>Vanishing gradient: product of per-step derivatives; tanh' ≤ 1, sigmoid' ≤ 0.25; \\(0.25^{20} \\approx 9\\times10^{-13}\\).</li>\n<li>LSTM: \\(c_t = f_t \\odot c_{t-1} + i_t \\odot g_t\\), \\(h_t = o_t \\odot \\tanh(c_t)\\). f = 1 and i = 1 → running sum. GRU: update and reset gates, no separate cell.</li>\n<li>Sequence models: RNN, LSTM, GRU, HMM, Transformer; 1D CNNs are also used on sequences.</li>\n</ul>\n<h3>Biosignals and brain data</h3>\n<ul>\n<li>Nyquist: sample at more than twice the highest frequency. ECG: 1D CNN (Hannun 2019), AI-ECG for low EF (Attia 2019).</li>\n<li>EEG = electrodes × time; bands delta &lt;4, theta 4–8, alpha 8–13, beta 13–30, gamma &gt;30 Hz; power ∝ amplitude². Spatiotemporal → CNN-LSTM.</li>\n<li>fMRI: 4D voxels × time, BOLD; PET: tracer uptake (FDG).</li>\n</ul>\n<h3>Text</h3>\n<ul>\n<li>Tokens (word, character, subword/BPE); bag of words; TF-IDF = tf × log(N/df); NER.</li>\n<li>Embeddings: dense vectors; cosine = a·b / (|a||b|); word2vec skip-gram/CBOW; analogies by vector arithmetic.</li>\n</ul>\n<h3>Attention and Transformers</h3>\n<ul>\n<li>Seq2seq bottleneck → attention: scores → softmax → weighted sum of encoder states. Encoder-decoder is best known from machine translation; with an image encoder it writes captions and reports.</li>\n<li>\\(\\text{Attention}(Q,K,V) = \\text{softmax}(QK^T/\\sqrt{d_k})V\\). Multi-head: heads concatenated then projected by \\(W_O\\) (not averaged). Params \\(4d^2 + 4d\\). Positional encoding added. Cost O(n²).</li>\n<li>BERT = encoder, bidirectional, masked LM (classification: sentiment, NER). GPT = decoder, causal (generation). T5/BART = encoder-decoder.</li>\n</ul>\n<h3>LLMs</h3>\n<ul>\n<li>Pretraining (next token) → SFT → RLHF/DPO. Perplexity = e^loss. Temperature: softmax(z/T); low T is predictable, not true. LoRA adds r(d + k).</li>\n<li>Hallucination: fluent but unsupported. Fixes: prompts (role, format, few-shot, chain-of-thought, allow \"not stated\"), self-consistency, debate, RAG (chunk → embed → retrieve top-k → augment → cite).</li>\n<li>Pretrained model reused on new data = transfer learning, not RL.</li>\n<li>Med-PaLM 67.6%, Med-PaLM 2 86.5% on MedQA; CI \\(\\hat p \\pm 1.96\\sqrt{\\hat p(1-\\hat p)/n}\\). Benchmarks ≠ safety: contamination, calibration, automation bias, privacy.</li>\n</ul>\n",
  "answerGuides": {
    "1400-087": {
      "correct": null,
      "disputed": true,
      "confidence": "low",
      "keyPoints": [
        "RNN parameters do not depend on the sequence length T: the same weights are reused at every step",
        "Hidden layer: W_xh (300×400) + W_hh (400×400) + b_h (400) = 280,400",
        "Output layer: W_hy (400×1) + b_y (1) = 401",
        "Exact total 280,801 is not among the options; option A (120,801) is the count without the recurrent matrix W_hh"
      ],
      "model": "<p><strong>No option is exactly right; this item is marked disputed.</strong> Count each weight matrix once, because an RNN reuses the same weights at every time step (so any option with T is wrong).</p>\n<ul>\n<li>Input to hidden: \\(W_{xh}\\) is \\(300 \\times 400 = 120{,}000\\).</li>\n<li>Hidden to hidden (the recurrence): \\(W_{hh}\\) is \\(400 \\times 400 = 160{,}000\\).</li>\n<li>Hidden biases: 400.</li>\n<li>Hidden to output: 400 weights + 1 bias = 401.</li>\n</ul>\n<p>Total \\(= 120{,}000 + 160{,}000 + 400 + 401 = 280{,}801\\). Option A, 120,801, equals \\(120{,}000 + 400 + 401\\): everything except \\(W_{hh}\\), i.e. a feed-forward network, not an RNN. If the examiners intended A, they forgot the recurrent weights; B and D are wrong because parameters are shared across time; C (120,400) also omits the output layer.</p>\n<p><strong>Exam strategy:</strong> if forced to choose, A is the only option built from the correct pieces without T, and it is the most likely intended key, but it is not mathematically correct. The original 1400 PDF was checked and the numbers match the bank.</p>",
      "keyNote": "Source flag: the exact count (280,801) is not an option. A (120,801) omits W_hh. No official key exists; kept correct: null.",
      "mistakes": [
        "Multiplying by the sequence length T (weights are shared across time)",
        "Forgetting the hidden-to-hidden matrix W_hh",
        "Forgetting the output bias or the hidden biases"
      ],
      "lessons": [
        "m09-l01"
      ]
    },
    "1402-081": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Sentiment analysis is a classification task on a whole text",
        "BERT is an encoder-only, bidirectional model whose [CLS] output feeds a classifier",
        "GPT and decoder-only models are built for generation; encoder-decoder models for sequence-to-sequence tasks"
      ],
      "model": "<p><strong>B (BERT) is the best answer.</strong> Sentiment analysis reads a whole sentence or document and outputs a label (positive, negative, neutral). BERT is the Transformer <em>encoder</em> trained with masked-word prediction, so every token sees context on both sides; fine-tuning adds a small classifier on the [CLS] vector. This is the standard set-up for text classification.</p>\n<ul>\n<li><strong>A (GPT)</strong>: a decoder-only model that reads left to right and is designed to generate text. It can classify with prompting, but it is not the natural choice.</li>\n<li><strong>C (decoder only)</strong>: the same idea as GPT.</li>\n<li><strong>D (encoder plus decoder)</strong>: needed when the output is another sequence (translation, summarisation), not a single label.</li>\n</ul>",
      "mistakes": [
        "Choosing GPT because it is the best-known model",
        "Choosing encoder-decoder for a task whose output is a single label"
      ],
      "lessons": [
        "m09-l09"
      ]
    },
    "1402-093": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "Cell update: c_t = f_t ⊙ c_{t−1} + i_t ⊙ g_t",
        "Forget gate 1 keeps the whole previous memory; input gate 1 adds the whole new input",
        "With f = 1 and i = 1, c_t = c_{t−1} + g_t: a running sum"
      ],
      "model": "<p><strong>D (input = 1, forget = 1) is correct.</strong> The LSTM memory cell is updated by \\(c_t = f_t \\odot c_{t-1} + i_t \\odot g_t\\). For the cell to hold the <em>sum</em> of all inputs, nothing old may be erased (\\(f_t = 1\\)) and each new input must be added in full (\\(i_t = 1\\)). Then \\(c_t = c_{t-1} + g_t\\), so after T steps \\(c_T = g_1 + g_2 + \\dots + g_T\\).</p>\n<ul>\n<li><strong>A (0, 0)</strong>: forgets everything and adds nothing; the cell becomes 0.</li>\n<li><strong>B (input 1, forget 0)</strong>: keeps only the latest input, \\(c_t = g_t\\).</li>\n<li><strong>C (input 0, forget 1)</strong>: keeps the old memory but never adds anything new.</li>\n</ul>\n<p>The figure is the classic LSTM with peephole connections; the peepholes do not change this reasoning.</p>",
      "mistakes": [
        "Thinking forget = 1 means 'forget everything' (it means keep)",
        "Choosing B, which stores only the last input"
      ],
      "lessons": [
        "m09-l02"
      ]
    },
    "1402-112": {
      "correct": 2,
      "confidence": "medium",
      "keyPoints": [
        "The passage says the researchers' 'creative approach' tries to solve 'one of the most pressing concerns' in AI",
        "The next sentence names it: chatbots 'make stuff up all the time'",
        "Option c repeats this wording; option b (not factual enough) is close in meaning"
      ],
      "model": "<p><strong>c (chatbots make stuff up all the time) is the best answer.</strong> The last paragraph says: \"The researchers' creative approach is just the latest attempt to solve for one of the most pressing concerns ... they still have a major fatal flaw: they make stuff up all the time.\" The question uses the same phrase \"creative approach\", pointing straight to this sentence.</p>\n<ul>\n<li><strong>a</strong>: the opposite of the text; the passage says models <em>are</em> trained to predict the next word.</li>\n<li><strong>b</strong>: \"not factual enough\" describes the same issue in other words, and the debate method \"made them more factual\". It is a reasonable answer, but c is the passage's own statement of the problem, so it is the better choice.</li>\n<li><strong>d</strong>: apologising is a detail of the experiment (the 'Spain' bot apologised), not the problem.</li>\n</ul>",
      "keyNote": "Source flag: b and c are near-synonyms; c is chosen because it quotes the passage. No official key exists.",
      "mistakes": [
        "Picking a because the phrase 'predict the next word' appears in the text",
        "Picking d, a detail of the experiment"
      ],
      "lessons": [
        "m09-l11"
      ]
    },
    "1402-114": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "The flaw of the models is that they invent answers: they are not factual enough",
        "'Creative' in the passage describes the researchers' approach, not a weakness of the models",
        "Politeness and diversity are not discussed as flaws"
      ],
      "model": "<p><strong>b (they are not factual enough) is the best answer.</strong> The passage explains that language models are trained to predict the next word, not to admit what they don't know, so they \"make up answers\"; the debate method was tested because it made them \"more factual\". The flaw is a lack of factual accuracy.</p>\n<ul>\n<li><strong>a</strong>: a trap. \"Creative\" appears in \"the researchers' creative approach\"; the models' abilities are praised (\"incredible leaps in capabilities\").</li>\n<li><strong>c</strong>: politeness is not a problem in the text; the bots are described as people-pleasers.</li>\n<li><strong>d</strong>: diversity of answers is actually used by the method (two bots giving different answers).</li>\n</ul>",
      "mistakes": [
        "Matching the word 'creative' from the passage to option a"
      ],
      "lessons": [
        "m09-l11"
      ]
    },
    "1403-090": {
      "correct": null,
      "disputed": true,
      "confidence": "medium",
      "keyPoints": [
        "Both RNN (D) and LSTM (C) are standard techniques for modelling word sequences",
        "LSTM is a kind of RNN, so the question has two correct options",
        "PCA is dimensionality reduction, not a sequence model; CNNs are used for text but are not the classic answer"
      ],
      "model": "<p><strong>Two options are correct, so this item is marked disputed.</strong> The question asks which technique is used in NLP to model the order of words.</p>\n<ul>\n<li><strong>D (RNN)</strong>: designed for sequences; it reads words one by one and carries a hidden state. Correct.</li>\n<li><strong>C (LSTM)</strong>: a gated RNN that keeps information over longer spans; for many years the standard choice for language modelling, tagging and translation. Also correct.</li>\n<li><strong>A (CNN)</strong>: 1D convolutions over word embeddings are used for text classification, but they capture local n-gram patterns rather than modelling the sequence; not the intended answer.</li>\n<li><strong>B (PCA)</strong>: a dimensionality-reduction method with no notion of order. Wrong.</li>\n</ul>\n<p><strong>Exam strategy:</strong> if only one answer is accepted, LSTM is the more specific modern choice and RNN the more general one; the source document marks neither. The 1403 file was checked and shows no key.</p>",
      "keyNote": "Source flag: C (LSTM) and D (RNN) are both correct; no official key exists. Kept correct: null.",
      "mistakes": [
        "Assuming only one of RNN or LSTM can be right (LSTM is a type of RNN)",
        "Choosing PCA because it appears in feature pipelines"
      ],
      "lessons": [
        "m09-l01"
      ]
    },
    "1404-083": {
      "correct": 1,
      "confidence": "medium",
      "keyPoints": [
        "RNN, LSTM and HMM are classic sequence models: each has a state that passes along the sequence",
        "The CNN is the architecture built for grid data such as images, so it is the conventional answer",
        "But 1D CNNs and temporal convolutional networks are widely used on sequences (ECG, text), so the question is imperfect"
      ],
      "model": "<p><strong>B (convolutional neural network) is the conventional answer.</strong> RNNs and LSTMs carry a hidden state from step to step, and a Hidden Markov Model carries a hidden state that follows a Markov chain; all three are textbook models for sequential data. A CNN was designed for grid-shaped data such as images, using local filters with shared weights and no memory of earlier steps.</p>\n<ul>\n<li><strong>A (RNN)</strong>, <strong>C (LSTM)</strong>: recurrent sequence models, so they are used.</li>\n<li><strong>D (HMM)</strong>: a probabilistic sequence model (speech recognition, gene finding), so it is used.</li>\n</ul>\n<p><strong>Caveat:</strong> 1D CNNs are in fact used on sequences, for example the Stanford ECG arrhythmia network (Hannun et al., 2019) and temporal convolutional networks. In an exam, choose B, because it is the only option that is not a sequence model by design.</p>",
      "keyNote": "Source flag: 1D CNNs are used for sequential data in practice; B is the conventional intended answer. No official key exists.",
      "mistakes": [
        "Choosing HMM because it is not a neural network (it is still a sequence model)"
      ],
      "lessons": [
        "m09-l01",
        "m09-l03"
      ]
    },
    "1404-085": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "EEG is recorded from many electrodes (space) over time",
        "CNN layers extract spatial and local patterns; the LSTM models how they change over time",
        "A hybrid CNN-LSTM therefore extracts spatiotemporal features"
      ],
      "model": "<p><strong>C (CNN-LSTM) is the best answer.</strong> EEG is a matrix of electrodes × time samples. A CNN applied across electrodes and short time windows learns the spatial pattern (which scalp regions are active together, local waveforms); an LSTM then reads the sequence of CNN feature vectors and learns how the pattern evolves. The question asks for <em>spatiotemporal</em> information, i.e. both at once.</p>\n<ul>\n<li><strong>A (CNN)</strong>: good at spatial and local patterns, weaker at long time dependencies on its own.</li>\n<li><strong>B (LSTM)</strong>: models time but has no built-in structure across electrodes.</li>\n<li><strong>D (GAN)</strong>: a generative model for synthesising data (for example augmentation), not a feature extractor for this task.</li>\n</ul>",
      "mistakes": [
        "Choosing CNN or LSTM alone when the question asks for both space and time"
      ],
      "lessons": [
        "m09-l03",
        "m09-l04"
      ]
    },
    "1404-107": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Backpropagation through time multiplies one derivative per step",
        "With tanh (derivative ≤ 1) or sigmoid (≤ 0.25) the gradient shrinks exponentially over long sequences",
        "So a simple RNN forgets early events in long vital-sign records; LSTM and GRU were designed to fix this"
      ],
      "model": "<p><strong>c (vanishing gradient) is correct.</strong> Training an RNN uses backpropagation through time: the gradient reaching an early step is a product of one factor per later step. If each factor is below 1, as with tanh or sigmoid derivatives, the product shrinks exponentially; for example \\(0.25^{20} \\approx 9 \\times 10^{-13}\\). Early parts of a long vital-sign sequence then barely influence learning.</p>\n<ul>\n<li><strong>a</strong>: RNNs handle numerical time series well; that is what they are for.</li>\n<li><strong>b</strong>: a simple RNN has no convolutions.</li>\n<li><strong>d</strong>: spatial integration is not the issue for a single stream of vital signs.</li>\n</ul>",
      "mistakes": [
        "Confusing RNNs with CNNs (options b and d)"
      ],
      "lessons": [
        "m09-l01"
      ]
    }
  }
});
