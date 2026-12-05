AIM.registerModule({
  "id": "m10",
  "title": "Generative and advanced methods",
  "summary": "Models that create data rather than just label it (autoencoders, variational autoencoders, GANs and diffusion models), agents that learn by trial and reward (reinforcement learning and Q-learning), and the methods behind today's foundation models (self-supervised and contrastive learning, graph neural networks and AlphaFold). The past exams ask these as concept questions (what does the generator, encoder or agent do?) plus three favourite hand calculations: the optimal GAN discriminator, a Q-learning update, and which latent vector to decode for interpolation.",
  "objectives": [
    "Describe the encoder, latent space and decoder of an autoencoder and explain what the VAE adds (a distribution, the KL term, the reparameterisation trick)",
    "Interpolate between two images correctly: encode both, mix the latent vectors, decode",
    "Explain the generator and discriminator of a GAN, write the minimax loss, and compute the optimal discriminator D*(x) = p_data / (p_data + p_G)",
    "Explain the forward noising and learned reverse denoising of a diffusion model, and compare VAEs, GANs and diffusion models",
    "Define agent, environment, state, action, reward, return, policy and value, and run Q-learning updates by hand",
    "Explain self-supervised and contrastive learning (positive and negative pairs, SimCLR, CLIP), and distinguish it from transfer learning and reinforcement learning",
    "Describe message passing in a graph neural network and what AlphaFold predicts, and recognise which methods can and cannot support causal questions"
  ],
  "lessons": [
    {
      "id": "m10-l01",
      "title": "Autoencoders, latent space and variational autoencoders",
      "minutes": 35,
      "topics": [
        "GEN-01"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Start here: what the exam asks.</strong> Three past questions test autoencoders and VAEs. None needs a long calculation; each checks that you know which part does which job.</p>\n<ol>\n<li><strong>Name the parts.</strong> The encoder squeezes an input \\(x\\) into a short code \\(z\\) (the latent vector); the decoder rebuilds \\(\\hat{x}\\) from \\(z\\); training minimises the reconstruction error. In a compressive autoencoder \\(z\\) has fewer numbers than \\(x\\).</li>\n<li><strong>Know what the VAE adds.</strong> Its encoder outputs a mean \\(\\mu\\) and a spread \\(\\sigma\\) for each latent number (a distribution, not a single point), and a code is drawn as \\(z = \\mu + \\sigma\\varepsilon\\).</li>\n<li><strong>Work on codes, not pixels.</strong> Mixing, averaging and sampling are done on latent vectors, then decoded.</li>\n</ol>\n<p><strong>Tiny example.</strong> Two faces encode to \\(z_A = (6, 2)\\) and \\(z_B = (2, 4)\\). Their blend is the decoded midpoint \\(\\big(\\tfrac{6+2}{2}, \\tfrac{2+4}{2}\\big) = (4, 3)\\).</p>\n<p><strong>Most common trap.</strong> Mixing up roles: generating from noise and reconstructing are the <em>decoder's</em> jobs, telling real from fake belongs to a GAN <em>discriminator</em>, and a denoising autoencoder adds noise to the <em>input</em>, not to the latent space.</p>\n<p><strong>Past questions for this lesson:</strong> 1402-078 (blending two faces, with a figure), 1404-097 (the latent space of a compressive autoencoder), 1404-113 (what a VAE encoder does). <strong>Lab, 3 minutes:</strong> the PCA lab below shows the best one-number code a linear autoencoder can learn.</p>\n</div>\n\n<p>An <span class=\"term\" data-term=\"Autoencoder\">autoencoder</span> is a neural network trained to copy its input to its output through a narrow middle layer. That sounds pointless until you notice the squeeze: to rebuild a 784-pixel image from 32 numbers, the network must discover what really matters about the image. Those 32 numbers are the <span class=\"term\" data-term=\"Latent space\">latent</span> code, and the space they live in is where most of the interesting things in generative modelling happen.</p>\n\n<div class=\"callout clinical\">\n<p>A radiologist describing a chest film over the phone does something similar: \"large heart, upper-lobe diversion, bilateral effusions\" is a compressed code from which a colleague can picture the film. Nobody reads out every pixel. A good latent code keeps the clinically salient features and throws away the noise.</p>\n</div>\n\n<h2>Encoder, bottleneck, decoder</h2>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 215\" role=\"img\" aria-label=\"Autoencoder: wide input layer narrowing to a small latent code, then widening to a reconstruction\">\n  <polygon points=\"40,20 200,70 200,140 40,190\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"120\" y=\"110\" text-anchor=\"middle\">Encoder</text>\n  <rect x=\"270\" y=\"70\" width=\"100\" height=\"70\" rx=\"8\" fill=\"none\" stroke=\"var(--exam)\" stroke-width=\"2\"/>\n  <text x=\"320\" y=\"100\" text-anchor=\"middle\">latent z</text>\n  <text x=\"320\" y=\"122\" text-anchor=\"middle\" font-size=\"12\">(e.g. 32 numbers)</text>\n  <polygon points=\"440,70 600,20 600,190 440,140\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"520\" y=\"110\" text-anchor=\"middle\">Decoder</text>\n  <line x1=\"200\" y1=\"105\" x2=\"268\" y2=\"105\" stroke=\"currentColor\"/>\n  <line x1=\"372\" y1=\"105\" x2=\"438\" y2=\"105\" stroke=\"currentColor\"/>\n  <text x=\"40\" y=\"208\" font-size=\"12\">input x (784 pixels)</text>\n  <text x=\"600\" y=\"208\" text-anchor=\"end\" font-size=\"12\">reconstruction x̂ (784 pixels)</text>\n</svg>\n<figcaption>The encoder compresses x into a low-dimensional code z; the decoder rebuilds x̂ from z. Training minimises the reconstruction error between x and x̂. No labels are needed.</figcaption>\n</figure>\n<ul>\n<li>The <strong>encoder</strong> maps the input to the code: \\(z = f(x)\\).</li>\n<li>The <strong>latent space</strong> (bottleneck) has <em>fewer</em> dimensions than the input in a compressive (undercomplete) autoencoder, so it is forced to keep the most salient features.</li>\n<li>The <strong>decoder</strong> maps the code back: \\(\\hat{x} = g(z)\\).</li>\n<li>The loss is a reconstruction error, typically mean squared error \\(\\lVert x - \\hat{x} \\rVert^2\\) (or binary cross-entropy for pixel values between 0 and 1).</li>\n</ul>\n<p>Because the target is the input itself, an autoencoder needs no labels: it is <strong>unsupervised</strong> (often called self-supervised). Uses: dimensionality reduction, denoising, anomaly detection (a scan the model reconstructs badly is unlike the training scans), and pretraining features.</p>\n\n<div class=\"callout key\">\n<p>A linear autoencoder trained with squared error learns the same subspace as PCA. Non-linear layers let an autoencoder learn curved compressions that PCA cannot.</p>\n</div>\n<div class=\"widget\" data-widget=\"pca\"></div>\n<div class=\"callout example\">\n<p><strong>Try it (3 minutes).</strong> The lab above is PCA, which is what a linear autoencoder with a one-number code learns. Leave the correlation at 0.80 (if you pressed <em>New data</em>, reload the page). Read <em>Explained by PC1</em>: 93.4%, and <em>Reconstruction error</em>: 27.6 mmHg². One number per patient keeps almost everything. Now tick <em>Try your own direction</em> and set the angle to 0° (keep systolic pressure only): the share kept falls to 72.7% and the error rises to 114.3. Move the angle to 29°: back to 93.4% and 27.6. That best direction is exactly what the bottleneck of a linear autoencoder finds; a non-linear autoencoder can also follow curved patterns that a straight line misses.</p>\n</div>\n\n<h3>Variants you should recognise by name</h3>\n<table class=\"data\">\n<thead><tr><th>Variant</th><th>What changes</th><th>Why</th></tr></thead>\n<tbody>\n<tr><td>Undercomplete (compressive)</td><td>Latent smaller than input</td><td>Forces a compact representation</td></tr>\n<tr><td>Denoising autoencoder</td><td>Noise is added to the <em>input</em>; the target is the clean input</td><td>Robust features; image denoising (for example low-dose CT)</td></tr>\n<tr><td>Sparse autoencoder</td><td>A penalty keeps most latent units near zero</td><td>Sparse, more interpretable features</td></tr>\n<tr><td>Variational autoencoder (VAE)</td><td>Encoder outputs a distribution; KL penalty</td><td>A smooth latent space you can sample from: a generative model</td></tr>\n</tbody>\n</table>\n\n<h2>Why a plain autoencoder is a poor generator</h2>\n<p>A plain autoencoder places each training image at some point in latent space, but nothing makes the space between those points meaningful. Pick a random point, decode it, and you often get garbage. The <span class=\"term\" data-term=\"VAE\">variational autoencoder</span> (Kingma and Welling, 2013) fixes this by making the encoder output a <em>probability distribution</em> over codes, and by pulling all those distributions towards one shared prior, a standard normal \\(\\mathcal{N}(0, I)\\).</p>\n\n<div class=\"callout math\">\n<p>For each input, the VAE encoder outputs a mean vector \\(\\mu(x)\\) and a standard deviation vector \\(\\sigma(x)\\). A code is sampled with the <strong>reparameterisation trick</strong></p>\n\\[ z = \\mu + \\sigma \\odot \\varepsilon, \\qquad \\varepsilon \\sim \\mathcal{N}(0, I), \\]\n<p>which keeps the randomness in \\(\\varepsilon\\) so gradients can flow through \\(\\mu\\) and \\(\\sigma\\). The loss (the negative <span class=\"term\" data-term=\"ELBO\">ELBO</span>) has two terms:</p>\n\\[ \\mathcal{L} = \\underbrace{\\lVert x - \\hat{x} \\rVert^2}_{\\text{reconstruction}} + \\underbrace{D_{KL}\\big(\\mathcal{N}(\\mu, \\sigma^2)\\,\\Vert\\,\\mathcal{N}(0, 1)\\big)}_{\\text{regulariser}} \\]\n<p>and for one latent dimension the KL term has the closed form</p>\n\\[ D_{KL} = \\tfrac{1}{2}\\left(\\sigma^2 + \\mu^2 - 1 - \\ln \\sigma^2\\right). \\]\n<p>The KL term is zero only when \\(\\mu = 0\\) and \\(\\sigma = 1\\). It stops the encoder from hiding each image in its own tiny, isolated corner of latent space.</p>\n</div>\n\n<div class=\"callout example\">\n<p>An encoder gives one latent dimension \\(\\mu = 1\\), \\(\\sigma = 0.5\\).</p>\n<p><strong>Sample:</strong> draw \\(\\varepsilon = -0.4\\); then \\(z = 1 + 0.5 \\times (-0.4) = 0.8\\).</p>\n<p><strong>KL penalty:</strong> \\(\\sigma^2 = 0.25\\) and \\(\\ln 0.25 = -1.386\\), so \\(D_{KL} = \\tfrac{1}{2}(0.25 + 1 - 1 + 1.386) = \\tfrac{1}{2}(1.636) \\approx 0.818\\).</p>\n<p>If the encoder instead gave \\(\\mu = 0, \\sigma = 1\\), the penalty would be \\(\\tfrac{1}{2}(1 + 0 - 1 - 0) = 0\\), but the code would carry no information about this image, so the reconstruction term would suffer. Training balances the two.</p>\n</div>\n\n<h2>Generating and interpolating with a VAE</h2>\n<p>After training, the decoder alone is the generator: sample \\(z \\sim \\mathcal{N}(0, I)\\) and decode. To <strong>interpolate</strong> between two faces:</p>\n<ol>\n<li>Encode face A to \\(z_A\\) and face B to \\(z_B\\) (use the means \\(\\mu\\)).</li>\n<li>Mix in latent space: \\(z = (1 - t)\\, z_A + t\\, z_B\\); \\(t = 0.5\\) is the midpoint.</li>\n<li>Decode \\(z\\). The result is a plausible face with features of both.</li>\n</ol>\n<div class=\"callout example\">\n<p>With a 2-dimensional latent space, \\(z_A = (2, -1)\\) and \\(z_B = (0, 3)\\). The midpoint is \\(\\big(\\tfrac{2+0}{2}, \\tfrac{-1+3}{2}\\big) = (1, 1)\\), and you decode \\((1, 1)\\). For \\(t = 0.25\\): \\(0.75\\,(2, -1) + 0.25\\,(0, 3) = (1.5, 0)\\).</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Averaging the two <em>images</em> pixel by pixel (before or after the network) gives a ghostly double exposure: two pairs of eyes, blurred edges. Pixel space is not where faces vary smoothly; latent space is. Average the codes, never the pictures.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Three past questions, three angles: (1) the latent space of a compressive autoencoder is <em>lower-dimensional</em> and holds the most salient features (not higher-dimensional, not \"where noise is added\", not \"where data become linearly separable\"); (2) the VAE <em>encoder</em> learns a compressed latent <em>distribution</em> of the input (generating from noise is the decoder's job, telling real from fake is a GAN discriminator's); (3) interpolation means encode both, average the latent vectors, decode.</p>\n</div>\n\n<div class=\"callout clinical\">\n<p>Medical uses: VAEs for anomaly detection in brain MRI (train on healthy scans; lesions reconstruct poorly), for compressing single-cell RNA data into a low-dimensional map of cell states, and as the compressed space inside latent diffusion models. VAE samples tend to be <em>blurry</em>, one reason GANs and diffusion models took over high-fidelity image synthesis.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: where the ELBO comes from</summary>\n<p>We want to maximise the likelihood \\(\\log p(x)\\) of the data, but \\(p(x) = \\int p(x \\mid z)\\, p(z)\\, dz\\) is intractable. Introducing the encoder's approximate posterior \\(q(z \\mid x)\\) and applying Jensen's inequality gives the evidence lower bound \\(\\log p(x) \\ge \\mathbb{E}_{q}[\\log p(x \\mid z)] - D_{KL}(q(z \\mid x) \\Vert p(z))\\). The first term is reconstruction (squared error if \\(p(x \\mid z)\\) is Gaussian), the second the KL regulariser. A \\(\\beta\\)-VAE multiplies the KL term by \\(\\beta > 1\\) to encourage disentangled latent factors.</p>\n</details>\n",
      "keyPoints": [
        "Autoencoder = encoder → low-dimensional latent code → decoder, trained to reconstruct its own input (no labels: unsupervised / self-supervised)",
        "The latent space of a compressive autoencoder is lower-dimensional than the input and keeps the most salient features",
        "A VAE encoder outputs a distribution (μ, σ), not a single point; z = μ + σ·ε is the reparameterisation trick",
        "VAE loss = reconstruction error + KL(N(μ, σ²) ‖ N(0, 1)); per dimension KL = ½(σ² + μ² − 1 − ln σ²)",
        "Generate by sampling z ~ N(0, I) and decoding; interpolate by encoding both images, mixing the latent vectors and decoding",
        "Denoising autoencoders corrupt the input, not the latent space; a linear autoencoder learns the PCA subspace",
        "VAE samples are typically blurrier than GAN or diffusion samples"
      ],
      "videos": [
        {
          "id": "9zKuYvjFFS8",
          "note": "Core: autoencoders, the VAE latent space and the reparameterisation trick with clear visuals."
        },
        {
          "id": "SdTZAMDKrNY",
          "note": "Deep dive: MIT lecture covering autoencoders, VAEs and GANs in one sitting."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "What does the encoder of a variational autoencoder output for each input?",
          "options": [
            "A single latent vector",
            "A mean and a standard deviation for each latent dimension",
            "A probability that the input is real",
            "A reconstructed image"
          ],
          "answer": 1,
          "explain": "The VAE encoder outputs the parameters \\(\\mu\\) and \\(\\sigma\\) of a Gaussian over codes; a code is then sampled as \\(z = \\mu + \\sigma \\varepsilon\\). A single vector is a plain autoencoder; \"real or fake\" is a GAN discriminator."
        },
        {
          "type": "numeric",
          "q": "One latent dimension has \\(\\mu = 0\\) and \\(\\sigma = 2\\). Compute \\(D_{KL} = \\tfrac{1}{2}(\\sigma^2 + \\mu^2 - 1 - \\ln \\sigma^2)\\) (natural log, two decimals).",
          "answer": 0.81,
          "tolerance": 0.01,
          "explain": "\\(\\sigma^2 = 4\\) and \\(\\ln 4 = 1.386\\): \\(\\tfrac{1}{2}(4 + 0 - 1 - 1.386) = \\tfrac{1}{2}(1.614) \\approx 0.81\\). A too-wide distribution is penalised as well as a shifted one."
        },
        {
          "type": "tf",
          "q": "To blend two patients' faces with a trained VAE, you should average the two images pixel by pixel and pass the average through the VAE.",
          "answer": false,
          "explain": "A pixel average is a double exposure, and the encoder maps it to an odd code. Encode each image, average the latent vectors, then decode."
        },
        {
          "type": "multi",
          "q": "Which statements about the latent space of an undercomplete autoencoder are true? (choose all that apply)",
          "options": [
            "It has fewer dimensions than the input",
            "It is where noise is added in a denoising autoencoder",
            "It is meant to capture the most salient features of the input",
            "It always makes the classes linearly separable"
          ],
          "answer": [
            0,
            2
          ],
          "explain": "The bottleneck is smaller and holds a compact summary. A denoising autoencoder corrupts the <em>input</em>, and nothing in the reconstruction objective guarantees linear separability of classes."
        },
        {
          "type": "numeric",
          "q": "A 2-D latent space has \\(z_A = (4, 0)\\) and \\(z_B = (0, 2)\\). What is the first coordinate of \\(0.75\\, z_A + 0.25\\, z_B\\)?",
          "answer": 3,
          "tolerance": 0.001,
          "explain": "\\(0.75 \\times 4 + 0.25 \\times 0 = 3\\). The full vector is \\((3, 0.5)\\)."
        }
      ],
      "examQuestions": [
        "1402-078",
        "1404-097",
        "1404-113"
      ]
    },
    {
      "id": "m10-l02",
      "title": "Generative adversarial networks (GANs)",
      "minutes": 40,
      "topics": [
        "GEN-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Start here: what the exam asks.</strong> GANs are the most-asked topic in this course: five past questions. Four are conceptual and one is a two-line calculation.</p>\n<ol>\n<li><strong>Roles.</strong> The generator \\(G\\) turns a random latent vector \\(z\\) into a fake sample; the discriminator \\(D\\) outputs the probability that a sample is real. Know the block diagram: noise → G → fake; real and fake → D → \"is D correct?\" → update both.</li>\n<li><strong>Loss.</strong> \\(\\min_G \\max_D \\; \\mathbb{E}[\\log D(x)] + \\mathbb{E}[\\log(1 - D(G(z)))]\\). Only the second term involves \\(G\\). Read \\(D(G(z))\\) as \"D judges G's output\".</li>\n<li><strong>Calculation.</strong> The best possible discriminator is \\(D^*(x) = \\dfrac{p_{data}(x)}{p_{data}(x) + p_G(x)}\\), the probability of <em>real</em>.</li>\n</ol>\n<p><strong>Tiny example.</strong> \\(p_{data}(x) = 0.01\\) and \\(p_G(x) = 0.03\\): \\(D^* = 0.01/0.04 = 0.25\\) real, so the probability \"generated\" is \\(1 - 0.25 = 0.75\\).</p>\n<p><strong>Most common trap.</strong> Answering \\(D^*\\) when the question asks for the probability of \"generated\" (\\(1 - D^*\\)), and writing \\(G(D(z))\\) instead of \\(D(G(z))\\).</p>\n<p><strong>Past questions for this lesson:</strong> 1404-084 (block diagram), 1404-114 (what the generator does), 1400-091 (which statement about a well-trained GAN is false), 1400-093 (which loss is minimised), 1401-094 (optimal discriminator). Items 1400-091, 1400-093 and 1404-114 each have a second defensible option; their guides explain both readings. There is no GAN lab; practise \\(D^*\\) with the first self-check question.</p>\n</div>\n\n<p>A <span class=\"term\" data-term=\"GAN\">generative adversarial network</span> (Goodfellow and colleagues, 2014) trains two networks against each other. The <strong>generator</strong> G turns random noise into fake samples; the <strong>discriminator</strong> D looks at a sample and outputs the probability that it is real. G improves by fooling D; D improves by catching G. If both play well, G ends up producing samples that look as if they came from the training data.</p>\n\n<div class=\"callout clinical\">\n<p>Think of an art forger and an expert appraiser. The forger never sees the genuine paintings, only whether the forgery was caught, and keeps improving until the appraiser is reduced to guessing. In medicine the \"paintings\" are synthetic MRIs, retinal photographs or histology tiles, used for data augmentation, privacy-preserving data sharing, and image-to-image translation (MRI to synthetic CT).</p>\n</div>\n\n<h2>The architecture</h2>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 660 235\" role=\"img\" aria-label=\"GAN: noise z goes into generator G producing fake samples; real and fake samples go to discriminator D which outputs the probability of real\">\n  <rect x=\"10\" y=\"130\" width=\"90\" height=\"40\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"55\" y=\"155\" text-anchor=\"middle\">noise z</text>\n  <rect x=\"140\" y=\"125\" width=\"110\" height=\"50\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"195\" y=\"155\" text-anchor=\"middle\">Generator G</text>\n  <rect x=\"290\" y=\"130\" width=\"110\" height=\"40\" rx=\"8\" fill=\"none\" stroke=\"var(--warn)\" stroke-width=\"2\"/>\n  <text x=\"345\" y=\"155\" text-anchor=\"middle\">fake G(z)</text>\n  <rect x=\"290\" y=\"30\" width=\"110\" height=\"40\" rx=\"8\" fill=\"none\" stroke=\"var(--ok)\" stroke-width=\"2\"/>\n  <text x=\"345\" y=\"55\" text-anchor=\"middle\">real x</text>\n  <rect x=\"440\" y=\"75\" width=\"125\" height=\"50\" rx=\"8\" fill=\"none\" stroke=\"var(--exam)\" stroke-width=\"2\"/>\n  <text x=\"502\" y=\"105\" text-anchor=\"middle\">Discriminator D</text>\n  <text x=\"612\" y=\"95\" text-anchor=\"middle\" font-size=\"12\">P(real)</text>\n  <text x=\"612\" y=\"112\" text-anchor=\"middle\" font-size=\"12\">0 to 1</text>\n  <line x1=\"100\" y1=\"150\" x2=\"138\" y2=\"150\" stroke=\"currentColor\"/>\n  <line x1=\"250\" y1=\"150\" x2=\"288\" y2=\"150\" stroke=\"currentColor\"/>\n  <line x1=\"400\" y1=\"50\" x2=\"440\" y2=\"88\" stroke=\"currentColor\"/>\n  <line x1=\"400\" y1=\"150\" x2=\"440\" y2=\"112\" stroke=\"currentColor\"/>\n  <path d=\"M502 125 L502 205 L195 205 L195 177\" fill=\"none\" stroke=\"currentColor\" stroke-dasharray=\"5 4\"/>\n  <text x=\"350\" y=\"226\" text-anchor=\"middle\" font-size=\"12\">D is trained on real-versus-fake labels; the gradient of D's verdict trains G</text>\n</svg>\n<figcaption>Only the discriminator ever sees real data. The generator learns entirely through the gradient of D's judgement on its fakes.</figcaption>\n</figure>\n<ul>\n<li><strong>Generator</strong> \\(G(z)\\): maps a latent (noise) vector to a realistic-looking sample. It learns the data distribution only <em>implicitly</em>: you can sample from it, but it gives no explicit probability for an image.</li>\n<li><strong>Discriminator</strong> \\(D(x) \\in (0, 1)\\): a binary classifier, real versus generated. It is not an \"orange versus apple\" classifier; it never saw apples.</li>\n<li>Training alternates: one or more steps updating D with G frozen, then a step updating G with D frozen.</li>\n</ul>\n\n<h2>The minimax loss</h2>\n<div class=\"callout math\">\n<p>The two networks play a two-player minimax game on the value function</p>\n\\[ \\min_G \\max_D \\; V(D, G) = \\mathbb{E}_{x \\sim p_{data}}[\\log D(x)] + \\mathbb{E}_{z \\sim p_z}[\\log(1 - D(G(z)))]. \\]\n<p>On a minibatch of \\(m\\) samples:</p>\n<ul>\n<li><strong>D ascends</strong> \\(\\tfrac{1}{m}\\sum_k \\big[\\log D(x^{(k)}) + \\log(1 - D(G(z^{(k)})))\\big]\\): push \\(D(\\text{real}) \\to 1\\) and \\(D(\\text{fake}) \\to 0\\). (Equivalently, it minimises binary cross-entropy with labels real = 1, fake = 0.)</li>\n<li><strong>G descends</strong> \\(\\tfrac{1}{m}\\sum_k \\log\\big(1 - D(G(z^{(k)}))\\big)\\): only the second term depends on G, so G minimises it by making \\(D(G(z))\\) large.</li>\n</ul>\n<p>The <strong>non-saturating</strong> alternative, suggested in the same paper and used in practice, has G minimise \\(-\\tfrac{1}{m}\\sum_k \\log D(G(z^{(k)}))\\) instead. Both push \\(D(G(z))\\) upward, but the second gives strong gradients early in training, when D easily rejects the fakes.</p>\n</div>\n\n<div class=\"callout example\">\n<p>Early in training, D confidently rejects a fake: \\(D(G(z)) = 0.1\\). Write \\(D = \\sigma(a)\\) with \\(a\\) the discriminator's logit.</p>\n<p><strong>Minimax generator loss:</strong> \\(\\log(1 - 0.1) = \\log 0.9 \\approx -0.105\\). Its slope with respect to \\(a\\) is \\(-\\sigma(a) = -0.1\\): a weak signal.</p>\n<p><strong>Non-saturating loss:</strong> \\(-\\log 0.1 \\approx 2.303\\). Its slope is \\(-(1 - \\sigma(a)) = -0.9\\): nine times stronger. That is why the non-saturating version learns faster while G is still bad.</p>\n</div>\n\n<h2>The optimal discriminator and the equilibrium</h2>\n<div class=\"callout math\">\n<p>For a fixed generator with density \\(p_G\\), the discriminator that maximises \\(V\\) at each point \\(x\\) is</p>\n\\[ D^*(x) = \\frac{p_{data}(x)}{p_{data}(x) + p_G(x)}. \\]\n<p>\\(D^*(x)\\) is the probability that \\(x\\) is <em>real</em>, so the probability that it judges \\(x\\) <em>generated</em> is \\(1 - D^*(x) = \\dfrac{p_G(x)}{p_{data}(x) + p_G(x)}\\).</p>\n<p>The global optimum of the game is \\(p_G = p_{data}\\). Then \\(D^*(x) = \\tfrac{1}{2}\\) everywhere (D can only guess), and \\(V = \\log\\tfrac{1}{2} + \\log\\tfrac{1}{2} = -\\log 4 \\approx -1.386\\). Substituting \\(D^*\\) shows that the generator is minimising \\(-\\log 4 + 2\\,\\text{JSD}(p_{data} \\Vert p_G)\\), where JSD is the Jensen-Shannon divergence.</p>\n</div>\n<div class=\"callout example\">\n<p>At an image \\(x\\), \\(p_{data}(x) = 0.03\\) and \\(p_G(x) = 0.01\\). Then \\(D^*(x) = 0.03 / (0.03 + 0.01) = 0.75\\): 75% \"real\", 25% \"generated\". The generator under-produces images like this one, and D's gradient will push it to make more of them.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Read the wording. \"The probability that the discriminator says the sample is <em>generated</em>\" is \\(1 - D^*\\), not \\(D^*\\). Exam options always include both.</p>\n</div>\n\n<h2>What goes wrong</h2>\n<ul>\n<li><strong>Mode collapse:</strong> G finds a few outputs that fool D and produces only those (every synthetic chest film looks the same).</li>\n<li><strong>Non-convergence and instability:</strong> the losses oscillate instead of settling, so there is no simple \"loss went down\" signal. Fixes include Wasserstein GANs (WGAN) with a gradient penalty, spectral normalisation and careful learning rates.</li>\n<li><strong>Vanishing generator gradients</strong> when D becomes too good (the reason for the non-saturating loss).</li>\n<li><strong>Clinical risk:</strong> image-to-image GANs can hallucinate plausible structures that are not in the patient, or remove real lesions.</li>\n</ul>\n<p>Named variants worth recognising: DCGAN (convolutional), conditional GAN (generate a requested class), pix2pix (paired image translation), CycleGAN (unpaired translation, for example MRI to CT), StyleGAN (high-resolution faces).</p>\n\n<div class=\"callout key\">\n<p>A trained generator can produce <em>new</em> samples it has never seen: it learned the distribution, not a list of training images. At equilibrium the discriminator outputs ½ for everything, so it can no longer tell real from fake.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Five past questions are about GANs. Know the block diagram (latent noise → G → fake samples; real and fake samples → D → \"is D correct?\" → fine-tune both); that the generator maps a latent vector to a real-looking image; that the generator minimises \\(\\tfrac{1}{m}\\sum \\log(1 - D(G(z)))\\) (D wraps G, never G wraps D); and that \\(D^* = p_{data}/(p_{data} + p_G)\\), so with \\(p_{data} = 1/100\\) and \\(p_G = 1/50\\) the probability \"generated\" is \\(2/3\\).</p>\n</div>\n",
      "keyPoints": [
        "GAN = generator G (noise z → fake sample) versus discriminator D (sample → probability that it is real)",
        "Minimax: min_G max_D E[log D(x)] + E[log(1 − D(G(z)))]; G minimises (1/m)Σ log(1 − D(G(z))); the non-saturating variant minimises −(1/m)Σ log D(G(z))",
        "Optimal discriminator D*(x) = p_data(x) / (p_data(x) + p_G(x)); P(judged generated) = 1 − D*",
        "At equilibrium p_G = p_data, D* = ½ everywhere and V = −log 4; G is minimising the Jensen-Shannon divergence",
        "The generator learns the distribution implicitly and can produce samples it never saw; the discriminator separates real from generated, not one class from another",
        "Failure modes: mode collapse, oscillating non-convergent training, vanishing generator gradients; WGAN is a stabilising variant",
        "Medical uses: synthetic data augmentation, MRI-to-CT translation (CycleGAN), denoising; risk of hallucinated anatomy"
      ],
      "videos": [
        {
          "id": "8L11aMN5KY8",
          "note": "Core: a friendly, small-numbers walk-through of how G and D train each other."
        },
        {
          "id": "cz3_ckbdiKw",
          "note": "Medical: GANs for medical image synthesis, translation and augmentation."
        },
        {
          "id": "SdTZAMDKrNY",
          "note": "Deep dive: the GAN section of the MIT generative-modelling lecture."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "At an image \\(x\\), \\(p_{data}(x) = 0.02\\) and \\(p_G(x) = 0.06\\). What is the optimal discriminator output \\(D^*(x)\\) (the probability that x is real)?",
          "answer": 0.25,
          "tolerance": 0.001,
          "explain": "\\(D^* = 0.02 / (0.02 + 0.06) = 0.25\\). The generator over-produces images like this, so D calls them fake 75% of the time."
        },
        {
          "type": "mcq",
          "q": "Which quantity does the generator minimise in the original GAN formulation?",
          "options": [
            "\\(\\tfrac{1}{m}\\sum_k \\log\\big(1 - D(G(z^{(k)}))\\big)\\)",
            "\\(\\tfrac{1}{m}\\sum_k \\log D(x^{(k)})\\)",
            "\\(\\tfrac{1}{m}\\sum_k \\log\\big(1 - G(D(z^{(k)}))\\big)\\)",
            "\\(\\tfrac{1}{m}\\sum_k \\lVert x^{(k)} - G(z^{(k)}) \\rVert^2\\)"
          ],
          "answer": 0,
          "explain": "G affects only the fake term of \\(V\\), and minimising \\(\\log(1 - D(G(z)))\\) means making D call the fakes real. \\(\\log D(x)\\) does not depend on G; \\(G(D(z))\\) composes the networks in the wrong order; and a GAN has no pixel-wise reconstruction loss."
        },
        {
          "type": "tf",
          "q": "When a GAN reaches its theoretical equilibrium, the discriminator outputs 0.5 for every input.",
          "answer": true,
          "explain": "When \\(p_G = p_{data}\\), \\(D^* = p/(p + p) = \\tfrac{1}{2}\\): D can only guess."
        },
        {
          "type": "mcq",
          "q": "A GAN generating synthetic dermoscopy images produces almost the same lesion every time, whatever the noise input. This is called:",
          "options": [
            "Overfitting",
            "Mode collapse",
            "Vanishing discriminator",
            "Posterior collapse"
          ],
          "answer": 1,
          "explain": "Mode collapse: G covers only one or a few modes of the data distribution. Posterior collapse is a VAE problem (the decoder ignores z)."
        },
        {
          "type": "multi",
          "q": "Which statements about a well-trained GAN are true? (choose all that apply)",
          "options": [
            "The generator can produce realistic images that were not in the training set",
            "The discriminator sees real training images; the generator never does directly",
            "The generator outputs an explicit probability density for each image",
            "Generator and discriminator losses usually decrease smoothly together"
          ],
          "answer": [
            0,
            1
          ],
          "explain": "G samples new images and learns only through D's gradients. GANs are implicit models (no density), and their losses typically oscillate because the two networks compete."
        }
      ],
      "examQuestions": [
        "1400-091",
        "1400-093",
        "1401-094",
        "1404-084",
        "1404-114"
      ]
    },
    {
      "id": "m10-l03",
      "title": "Diffusion models and choosing a generative model",
      "minutes": 30,
      "topics": [
        "GEN-03",
        "GEN-01",
        "GEN-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Start here: what the exam asks.</strong> No past question in the 590-question bank asks about diffusion models (checked), so this lesson is curriculum coverage (topic GEN-03), not a repeat of a past item. It also prepares the \"which model is this?\" questions such as 1404-084 by comparing VAEs, GANs and diffusion models side by side.</p>\n<ol>\n<li><strong>Forward process:</strong> fixed, no learning; add a little Gaussian noise at each of \\(T\\) steps until only noise is left.</li>\n<li><strong>Reverse process:</strong> learned; a network looks at a noisy image \\(x_t\\) and the step number \\(t\\) and predicts the noise that was added. Generating means starting from pure noise and removing noise step by step, which is slow.</li>\n<li><strong>One formula:</strong> \\(x_t = \\sqrt{\\bar{\\alpha}_t}\\,x_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\,\\varepsilon\\), where \\(\\bar{\\alpha}_t\\) shrinks from 1 towards 0 as \\(t\\) grows.</li>\n</ol>\n<p><strong>Tiny example.</strong> \\(x_0 = 1\\), \\(\\bar{\\alpha}_t = 0.36\\), \\(\\varepsilon = 0.5\\): \\(x_t = 0.6 \\times 1 + 0.8 \\times 0.5 = 1.0\\). The network is trained to output 0.5.</p>\n<p><strong>Most common trap.</strong> \"Noise\" means three different things: the input \\(z\\) of a GAN, the corruption of the input in a denoising autoencoder, and the training target of a diffusion model.</p>\n</div>\n\n<p>The image generators behind Stable Diffusion, DALL-E 2 and Imagen are <span class=\"term\" data-term=\"Diffusion model\">diffusion models</span>. The idea is almost embarrassingly simple: destroy images by adding noise a little at a time, then train a network to undo one small step of that damage. Run the undoing step hundreds of times starting from pure noise, and an image appears.</p>\n\n<div class=\"callout clinical\">\n<p>Think of a low-dose CT. Each halving of dose adds noise; a denoising algorithm that can clean up a slightly noisy image can be applied again and again. A diffusion model is a denoiser trained at every noise level, from \"barely noisy\" to \"pure static\", so that it can walk all the way back.</p>\n</div>\n\n<h2>Forward process: adding noise (fixed, no learning)</h2>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 660 160\" role=\"img\" aria-label=\"Forward diffusion: x0 clean image to xT pure noise by adding noise; reverse: a learned network denoises step by step\">\n  <rect x=\"20\" y=\"40\" width=\"90\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"var(--ok)\" stroke-width=\"2\"/>\n  <text x=\"65\" y=\"75\" text-anchor=\"middle\">x₀ clean</text>\n  <rect x=\"190\" y=\"40\" width=\"90\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"235\" y=\"75\" text-anchor=\"middle\">x₁</text>\n  <rect x=\"360\" y=\"40\" width=\"90\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-dasharray=\"4 3\"/>\n  <text x=\"405\" y=\"75\" text-anchor=\"middle\">x_t</text>\n  <rect x=\"540\" y=\"40\" width=\"100\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"var(--bad)\" stroke-width=\"2\"/>\n  <text x=\"590\" y=\"75\" text-anchor=\"middle\">x_T noise</text>\n  <line x1=\"110\" y1=\"55\" x2=\"188\" y2=\"55\" stroke=\"currentColor\"/>\n  <line x1=\"280\" y1=\"55\" x2=\"358\" y2=\"55\" stroke=\"currentColor\"/>\n  <line x1=\"450\" y1=\"55\" x2=\"538\" y2=\"55\" stroke=\"currentColor\"/>\n  <text x=\"330\" y=\"28\" text-anchor=\"middle\" font-size=\"12\">forward q: add a little Gaussian noise each step (fixed)</text>\n  <line x1=\"538\" y1=\"88\" x2=\"452\" y2=\"88\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <line x1=\"358\" y1=\"88\" x2=\"282\" y2=\"88\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <line x1=\"188\" y1=\"88\" x2=\"112\" y2=\"88\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"330\" y=\"130\" text-anchor=\"middle\" font-size=\"12\" fill=\"var(--accent)\">reverse p_θ: a neural network (often a U-Net) removes noise step by step (learned)</text>\n</svg>\n<figcaption>Forward diffusion turns data into noise over T steps (often T = 1,000); the learned reverse process turns noise back into data.</figcaption>\n</figure>\n\n<div class=\"callout math\">\n<p>With a noise schedule \\(\\beta_1, \\dots, \\beta_T\\) (small numbers), let \\(\\alpha_t = 1 - \\beta_t\\) and \\(\\bar{\\alpha}_t = \\alpha_1 \\alpha_2 \\cdots \\alpha_t\\). Any noisy version can be produced in one jump:</p>\n\\[ x_t = \\sqrt{\\bar{\\alpha}_t}\\, x_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\, \\varepsilon, \\qquad \\varepsilon \\sim \\mathcal{N}(0, I). \\]\n<p>As \\(t\\) grows, \\(\\bar{\\alpha}_t \\to 0\\) and \\(x_t\\) becomes pure Gaussian noise. <strong>Training</strong> (the DDPM recipe, Ho and colleagues, 2020): pick a random image, a random \\(t\\) and random noise \\(\\varepsilon\\), build \\(x_t\\), and train a network \\(\\varepsilon_\\theta(x_t, t)\\) to predict the noise, with the simple mean squared error</p>\n\\[ \\mathcal{L} = \\lVert \\varepsilon - \\varepsilon_\\theta(x_t, t) \\rVert^2. \\]\n<p><strong>Sampling:</strong> start from \\(x_T \\sim \\mathcal{N}(0, I)\\) and repeatedly subtract a scaled version of the predicted noise (plus a little fresh noise) until \\(t = 0\\).</p>\n</div>\n\n<div class=\"callout example\">\n<p>One pixel has clean value \\(x_0 = 1.0\\). At step \\(t\\), \\(\\bar{\\alpha}_t = 0.64\\), so \\(\\sqrt{0.64} = 0.8\\) and \\(\\sqrt{1 - 0.64} = 0.6\\). With sampled noise \\(\\varepsilon = 0.5\\):</p>\n\\[ x_t = 0.8 \\times 1.0 + 0.6 \\times 0.5 = 0.8 + 0.3 = 1.1. \\]\n<p>The network sees \\(x_t = 1.1\\) and \\(t\\), and is trained to output 0.5. With schedule \\(\\beta_1 = 0.1, \\beta_2 = 0.2\\): \\(\\bar{\\alpha}_2 = 0.9 \\times 0.8 = 0.72\\), so \\(x_2 = \\sqrt{0.72}\\,x_0 + \\sqrt{0.28}\\,\\varepsilon \\approx 0.849\\,x_0 + 0.529\\,\\varepsilon\\).</p>\n</div>\n\n<p><strong>Conditioning</strong> steers generation: a text prompt (through CLIP or another text encoder), a class label, or an input image (for example a low-dose scan to be denoised, or an MRI to translate). <strong>Latent diffusion</strong> (Stable Diffusion) runs the whole process in the compressed latent space of an autoencoder, which is far cheaper than working on full-resolution pixels.</p>\n\n<h2>Comparing the three generative families</h2>\n<table class=\"data\">\n<thead><tr><th></th><th>VAE</th><th>GAN</th><th>Diffusion model</th></tr></thead>\n<tbody>\n<tr><th>How it generates</th><td>Decode \\(z \\sim \\mathcal{N}(0, I)\\)</td><td>\\(G(z)\\) in one pass</td><td>Many denoising steps from noise</td></tr>\n<tr><th>Training signal</th><td>Reconstruction + KL (ELBO)</td><td>Adversarial game with D</td><td>Predict the added noise (MSE)</td></tr>\n<tr><th>Sample quality</th><td>Often blurry</td><td>Sharp</td><td>Sharp and diverse</td></tr>\n<tr><th>Diversity / mode coverage</th><td>Good</td><td>Risk of mode collapse</td><td>Good</td></tr>\n<tr><th>Training stability</th><td>Stable</td><td>Unstable, oscillates</td><td>Stable</td></tr>\n<tr><th>Sampling speed</th><td>Fast</td><td>Fast</td><td>Slow (many steps)</td></tr>\n<tr><th>Useful encoder / latent</th><td>Yes</td><td>No encoder</td><td>Latent = noise of image size</td></tr>\n</tbody>\n</table>\n<div class=\"callout key\">\n<p>Quality, diversity, speed: pick two. GANs are fast and sharp but can collapse; VAEs are fast and diverse but blurry; diffusion models are sharp and diverse but slow to sample.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>\"Noise\" means different things in the three models. In a GAN it is the input vector \\(z\\). In a denoising autoencoder it corrupts the input during training. In a diffusion model it is added gradually by the fixed forward process, and the <em>network's target</em> is that noise. Do not let a question swap them.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>No past question has yet asked about diffusion models directly, but the exams ask \"which model matches this diagram or description\", and diffusion is now the most-used image generator. Expect: forward process fixed and adds Gaussian noise; reverse process learned; the network predicts noise; slow sampling; latent diffusion uses an autoencoder.</p>\n</div>\n\n<div class=\"callout clinical\">\n<p>Medical uses include synthetic training data for rare findings, MRI reconstruction from undersampled k-space, low-dose CT denoising, and modality translation. The risk is the same as with GANs: a convincing image is not necessarily a <em>faithful</em> one, so synthetic images need task-based validation, not just a radiologist's \"looks real\".</p>\n</div>\n",
      "keyPoints": [
        "Diffusion model: a fixed forward process adds Gaussian noise over T steps; a learned reverse process removes it step by step",
        "Closed form: x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε, with ᾱ_t = product of (1 − β_s)",
        "Training target: the network ε_θ(x_t, t) predicts the added noise, loss = MSE between true and predicted noise",
        "Sampling starts from pure noise and needs many network passes, so diffusion is slow compared with GANs and VAEs",
        "Latent diffusion (Stable Diffusion) runs the process in an autoencoder's latent space; text conditioning often uses a CLIP-style text encoder",
        "VAE: stable, diverse, blurry. GAN: sharp, fast, unstable, mode collapse. Diffusion: sharp, diverse, stable, slow"
      ],
      "videos": [
        {
          "id": "1CIpzeNxIhU",
          "note": "Core: Computerphile's plain-language explanation of noising and denoising."
        },
        {
          "id": "iv-5mZ_9CPY",
          "note": "Deep dive: 3Blue1Brown / Welch Labs on how diffusion image and video models work."
        },
        {
          "id": "1z5rwWr5tlI",
          "note": "Medical: diffusion models for medical imaging (reconstruction, inverse problems)."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "In a DDPM diffusion model, what is the neural network trained to predict?",
          "options": [
            "Whether the image is real or fake",
            "The noise that was added to produce \\(x_t\\)",
            "A mean and variance in a low-dimensional latent space",
            "The class label of the image"
          ],
          "answer": 1,
          "explain": "The standard objective is \\(\\lVert \\varepsilon - \\varepsilon_\\theta(x_t, t) \\rVert^2\\): predict the noise. Real-versus-fake is a GAN discriminator; mean and variance is a VAE encoder."
        },
        {
          "type": "numeric",
          "q": "With \\(\\beta_1 = 0.1\\), \\(\\beta_2 = 0.1\\) and \\(\\beta_3 = 0.2\\), what is \\(\\bar{\\alpha}_3\\)?",
          "answer": 0.648,
          "tolerance": 0.001,
          "explain": "\\(\\bar{\\alpha}_3 = 0.9 \\times 0.9 \\times 0.8 = 0.648\\)."
        },
        {
          "type": "tf",
          "q": "The forward (noising) process of a diffusion model has learnable parameters that are trained together with the denoiser.",
          "answer": false,
          "explain": "In the standard DDPM the forward process is fixed by the noise schedule; only the reverse (denoising) network is learned."
        },
        {
          "type": "mcq",
          "q": "Which generative model is typically slowest at producing a new sample?",
          "options": [
            "VAE",
            "GAN",
            "Diffusion model",
            "Plain autoencoder"
          ],
          "answer": 2,
          "explain": "A diffusion model needs many sequential denoising passes (tens to a thousand), whereas a VAE decoder or a GAN generator needs one."
        },
        {
          "type": "numeric",
          "q": "A pixel with \\(x_0 = 2\\), \\(\\bar{\\alpha}_t = 0.36\\) and noise \\(\\varepsilon = -1\\). What is \\(x_t\\)?",
          "answer": 0.4,
          "tolerance": 0.001,
          "explain": "\\(\\sqrt{0.36} = 0.6\\) and \\(\\sqrt{0.64} = 0.8\\): \\(x_t = 0.6 \\times 2 + 0.8 \\times (-1) = 1.2 - 0.8 = 0.4\\)."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m10-l04",
      "title": "Reinforcement learning: agents, rewards and policies",
      "minutes": 35,
      "topics": [
        "ADV-01"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Start here: what the exam asks.</strong> Two past questions test the core idea of reinforcement learning (RL); a third, 1404-095 in lesson 6, uses \"reinforcement learning\" as a wrong name for transfer learning.</p>\n<ol>\n<li><strong>Vocabulary:</strong> an agent sees a <em>state</em>, takes an <em>action</em>, receives a <em>reward</em>, and learns a <em>policy</em>: which action to take in each state.</li>\n<li><strong>Goal:</strong> maximise the long-run discounted reward (the return) \\(G_0 = r_1 + \\gamma r_2 + \\gamma^2 r_3 + \\cdots\\), where the discount \\(\\gamma\\) (between 0 and 1) shrinks later rewards.</li>\n<li><strong>Medical use:</strong> learning treatment policies, such as fluid and vasopressor dosing in sepsis.</li>\n</ol>\n<p><strong>Tiny example.</strong> Rewards 0 then 1 with \\(\\gamma = 0.9\\): \\(G_0 = 0 + 0.9 \\times 1 = 0.9\\).</p>\n<p><strong>Most common trap.</strong> RL does not classify labelled data or generate synthetic data, and reusing a pretrained model is transfer learning, not RL.</p>\n<p><strong>Past questions for this lesson:</strong> 1403-076 (what the agent learns), 1404-115 (the main advantage of deep RL in personalised medicine). <strong>Lab:</strong> the Q-learning gridworld in the next lesson (<a href=\"#/l/m10-l05\">Q-learning by hand</a>) shows an agent learning a policy.</p>\n</div>\n\n<p>Supervised learning is told the right answer for every example. <span class=\"term\" data-term=\"Reinforcement learning\">Reinforcement learning</span> (RL) is not. An <strong>agent</strong> acts in an <strong>environment</strong>, receives a <strong>reward</strong> now and then, and must work out by trial and error which actions lead to the most reward in the long run. What it learns is a <span class=\"term\" data-term=\"Policy\">policy</span>: a rule for how to respond to each situation it finds itself in.</p>\n\n<div class=\"callout clinical\">\n<p>Managing a patient with sepsis is a sequential decision problem: each hour you see the state (blood pressure, lactate, urine output), choose an action (fluid bolus, start or titrate a vasopressor), and the outcome (survival at 90 days) arrives only at the end. No one can label the \"correct\" dose for every hour, but the eventual outcome is known. That is exactly the setting RL was built for, and it is why \"learning optimal treatment policies\" is the standard selling point of RL in personalised medicine.</p>\n</div>\n\n<h2>The agent-environment loop</h2>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 600 200\" role=\"img\" aria-label=\"Agent sends action to environment; environment returns new state and reward to agent\">\n  <rect x=\"40\" y=\"70\" width=\"140\" height=\"60\" rx=\"10\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"110\" y=\"97\" text-anchor=\"middle\">Agent</text>\n  <text x=\"110\" y=\"117\" text-anchor=\"middle\" font-size=\"12\">policy π(a | s)</text>\n  <rect x=\"420\" y=\"70\" width=\"140\" height=\"60\" rx=\"10\" fill=\"none\" stroke=\"var(--clinical)\" stroke-width=\"2\"/>\n  <text x=\"490\" y=\"97\" text-anchor=\"middle\">Environment</text>\n  <text x=\"490\" y=\"117\" text-anchor=\"middle\" font-size=\"12\">(the patient)</text>\n  <path d=\"M180 80 Q300 20 420 80\" fill=\"none\" stroke=\"currentColor\"/>\n  <polygon points=\"420,80 408,70 405,82\" fill=\"currentColor\"/>\n  <text x=\"300\" y=\"40\" text-anchor=\"middle\">action a_t (give fluids)</text>\n  <path d=\"M420 120 Q300 180 180 120\" fill=\"none\" stroke=\"currentColor\"/>\n  <polygon points=\"180,120 192,130 195,118\" fill=\"currentColor\"/>\n  <text x=\"300\" y=\"175\" text-anchor=\"middle\">new state s_t+1 and reward r_t+1</text>\n</svg>\n<figcaption>At each step the agent observes a state, chooses an action from its policy, and the environment responds with a new state and a reward.</figcaption>\n</figure>\n\n<h2>The vocabulary (a Markov decision process)</h2>\n<table class=\"data\">\n<thead><tr><th>Term</th><th>Meaning</th><th>Sepsis example</th></tr></thead>\n<tbody>\n<tr><td>State \\(s\\)</td><td>What the agent observes now</td><td>MAP, lactate, SOFA score</td></tr>\n<tr><td>Action \\(a\\)</td><td>A choice the agent can make</td><td>Fluid and vasopressor dose bins</td></tr>\n<tr><td>Reward \\(r\\)</td><td>Scalar feedback after an action</td><td>+1 survival, −1 death, at the end</td></tr>\n<tr><td>Transition \\(P(s' \\mid s, a)\\)</td><td>How the environment moves</td><td>Physiology (unknown to the agent)</td></tr>\n<tr><td>Discount \\(\\gamma \\in [0, 1)\\)</td><td>How much future reward counts</td><td>0.99: the end outcome matters</td></tr>\n<tr><td>Policy \\(\\pi(a \\mid s)\\)</td><td>What to do in each state: <strong>what the agent learns</strong></td><td>A dosing strategy</td></tr>\n<tr><td>Value \\(V^\\pi(s)\\), \\(Q^\\pi(s, a)\\)</td><td>Expected future return from a state (or state and action)</td><td>Expected survival from here</td></tr>\n</tbody>\n</table>\n<p>\"Markov\" means the next state depends only on the current state and action, not on the full history.</p>\n\n<div class=\"callout math\">\n<p>The <strong>return</strong> is the discounted sum of future rewards:</p>\n\\[ G_t = r_{t+1} + \\gamma\\, r_{t+2} + \\gamma^2 r_{t+3} + \\cdots = \\sum_{k=0}^{\\infty} \\gamma^k r_{t+k+1}. \\]\n<p>The agent's goal is a policy that maximises the expected return. The optimal action values satisfy the <strong>Bellman optimality equation</strong></p>\n\\[ Q^*(s, a) = \\mathbb{E}\\big[\\, r + \\gamma \\max_{a'} Q^*(s', a') \\,\\big], \\]\n<p>and once you know \\(Q^*\\) the optimal policy is simply \\(\\pi^*(s) = \\arg\\max_a Q^*(s, a)\\).</p>\n</div>\n\n<div class=\"callout example\">\n<p>An episode gives rewards 1, 0 and 2 on its three steps, with \\(\\gamma = 0.9\\):</p>\n\\[ G_0 = 1 + 0.9 \\times 0 + 0.9^2 \\times 2 = 1 + 0 + 0.81 \\times 2 = 2.62. \\]\n<p>With \\(\\gamma = 0\\) the agent is myopic: \\(G_0 = 1\\). With \\(\\gamma\\) close to 1 it cares almost as much about the final outcome as about the immediate reward.</p>\n</div>\n\n<h2>Exploration versus exploitation</h2>\n<p>An agent that always picks the action it currently believes best (exploitation) may never discover a better one. The simplest compromise is <strong>ε-greedy</strong>: with probability \\(\\varepsilon\\) choose a random action, otherwise the greedy one.</p>\n<div class=\"callout example\">\n<p>With \\(\\varepsilon = 0.1\\) and 4 actions, the greedy action is chosen with probability \\(0.9 + 0.1/4 = 0.925\\) (it can also come up in the random draw), and each other action with \\(0.1/4 = 0.025\\).</p>\n</div>\n\n<h2>Families of RL methods</h2>\n<ul>\n<li><strong>Value-based:</strong> learn \\(Q(s, a)\\), act greedily (Q-learning, SARSA, DQN). Next lesson.</li>\n<li><strong>Policy-based:</strong> learn \\(\\pi\\) directly by gradient ascent on expected return (REINFORCE, PPO).</li>\n<li><strong>Actor-critic:</strong> both a policy (actor) and a value function (critic).</li>\n<li><strong>Model-free versus model-based:</strong> learn from experience alone, or also learn the environment's transitions and plan.</li>\n<li><strong>Deep RL:</strong> a neural network represents Q or π, so states can be images or high-dimensional records (DQN for Atari, AlphaGo, RLHF for chat models).</li>\n<li><strong>Offline (batch) RL:</strong> learn from logged data without new interaction, the only ethical option for most treatment questions.</li>\n</ul>\n\n<div class=\"callout key\">\n<p>Three learning paradigms: supervised (labelled examples, learn a mapping), unsupervised (no labels, find structure), reinforcement (rewards from interaction, learn a policy). The RL agent learns how to <em>respond</em> to the states it sees so as to maximise long-term reward.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Reusing a model pretrained on natural images for medical images is <em>transfer learning</em>, not reinforcement learning, even though both can be described as \"reusing experience\". Exams plant exactly this swap.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Two past questions ask what the agent learns (how to respond to its inputs, i.e. a policy, not how to classify data or collect data) and the main advantage of deep RL in personalised medicine (learning optimal treatment policies through interaction, not generating synthetic data, cleaning records or compressing images).</p>\n</div>\n\n<div class=\"callout clinical\">\n<p>The best-known clinical example is the \"AI Clinician\" (Komorowski and colleagues, Nature Medicine, 2018), which learned fluid and vasopressor policies for sepsis from ICU records using offline RL. It also illustrates the caveats: rewards are hard to define, the agent can only evaluate policies close to what clinicians actually did, and confounding in observational data can mislead it.</p>\n</div>\n",
      "keyPoints": [
        "RL: an agent acts in an environment, receives rewards, and learns a policy π(a | s) that maximises expected discounted return",
        "MDP = states, actions, transition probabilities, rewards, discount γ; Markov = the next state depends only on the current state and action",
        "Return G_t = r_t+1 + γ r_t+2 + γ² r_t+3 + …; γ = 0 is myopic, γ near 1 is far-sighted",
        "Bellman optimality: Q*(s, a) = E[r + γ max_a' Q*(s', a')]; optimal policy = argmax_a Q*(s, a)",
        "ε-greedy balances exploration and exploitation: greedy with probability 1 − ε + ε/|A|",
        "Deep RL uses neural networks for Q or π; in medicine its promise is learning optimal (dynamic) treatment policies",
        "Transfer learning (reusing a pretrained model) is not reinforcement learning"
      ],
      "videos": [
        {
          "id": "Z-T0iJEXiwM",
          "note": "Core: StatQuest on the essential RL concepts (agent, reward, policy, exploration)."
        },
        {
          "id": "SLCUgCQGexE",
          "note": "Medical: Finale Doshi-Velez on what RL can and cannot do in healthcare."
        },
        {
          "id": "to-lHJfK4pw",
          "note": "Deep dive: MIT lecture on deep reinforcement learning."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "In reinforcement learning, what does the agent ultimately learn?",
          "options": [
            "A labelled training set",
            "A policy: which action to take in each state",
            "A clustering of the states",
            "The reward function chosen by the designer"
          ],
          "answer": 1,
          "explain": "The agent learns a policy (directly or via value functions) that maps states to actions. The reward function is given by the designer; RL needs no labelled set."
        },
        {
          "type": "numeric",
          "q": "Rewards over an episode are 0, 0, 10 and \\(\\gamma = 0.5\\). What is the return \\(G_0\\)?",
          "answer": 2.5,
          "tolerance": 0.001,
          "explain": "\\(G_0 = 0 + 0.5 \\times 0 + 0.5^2 \\times 10 = 2.5\\)."
        },
        {
          "type": "numeric",
          "q": "ε-greedy with \\(\\varepsilon = 0.2\\) and 5 actions. What is the probability of choosing the current greedy action?",
          "answer": 0.84,
          "tolerance": 0.001,
          "explain": "\\(1 - 0.2 + 0.2/5 = 0.8 + 0.04 = 0.84\\)."
        },
        {
          "type": "tf",
          "q": "Fine-tuning an ImageNet-pretrained CNN on chest X-rays is an example of reinforcement learning.",
          "answer": false,
          "explain": "That is transfer learning. Reinforcement learning learns from rewards obtained by acting in an environment."
        },
        {
          "type": "multi",
          "q": "Which are components of a Markov decision process? (choose all that apply)",
          "options": [
            "States",
            "Actions",
            "Rewards",
            "A labelled test set"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "An MDP is defined by states, actions, transitions, rewards and a discount factor. Labels belong to supervised learning."
        }
      ],
      "examQuestions": [
        "1403-076",
        "1404-115"
      ]
    },
    {
      "id": "m10-l05",
      "title": "Q-learning by hand",
      "minutes": 30,
      "topics": [
        "ADV-01"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Start here: what the exam asks.</strong> One past question, 1400-065, asks you to run Q-learning by hand. It takes two minutes once you draw a table.</p>\n<ol>\n<li>Draw a table of \\(Q(s, a)\\) for every state and action, all 0 at the start.</li>\n<li>Read the observations as transitions: each (state, action, reward) is followed by the next listed state \\(s'\\).</li>\n<li>For each transition: target \\(= r + \\gamma \\max_{a'} Q(s', a')\\), using the table as it is <em>now</em>. With learning rate \\(\\alpha = 1\\) the cell simply becomes the target.</li>\n</ol>\n<p><strong>Tiny example.</strong> \\(\\alpha = 1\\), \\(\\gamma = 0.5\\), \\(r = 2\\), and in the next state the Q-values are 4 and 0: new \\(Q = 2 + 0.5 \\times \\max(4, 0) = 4\\).</p>\n<p><strong>Most common trap.</strong> Using a value that is not the maximum over the next state's actions (for example a negative cell when another action in that state is still 0), or forgetting that later steps use values written by earlier steps.</p>\n<p><strong>Past question for this lesson:</strong> 1400-065. <strong>Lab, 4 minutes:</strong> the gridworld below; the Try-it steps after it reproduce an exam-style trace.</p>\n</div>\n\n<p>Q-learning (Watkins, 1989) is the RL algorithm the exam asks you to trace. It keeps a table of numbers \\(Q(s, a)\\), one per state-action pair, meaning \"how much total discounted reward I expect if I take action \\(a\\) in state \\(s\\) and act well afterwards\". Every time the agent experiences one transition, it nudges one cell of the table.</p>\n\n<div class=\"callout math\">\n<p>After taking action \\(a\\) in state \\(s\\), receiving reward \\(r\\) and landing in state \\(s'\\):</p>\n\\[ Q(s, a) \\leftarrow Q(s, a) + \\alpha \\Big[\\, \\underbrace{r + \\gamma \\max_{a'} Q(s', a')}_{\\text{target}} - Q(s, a) \\Big] \\]\n<p>\\(\\alpha\\) is the learning rate and \\(\\gamma\\) the discount. The bracket is the <strong>temporal-difference (TD) error</strong>. With \\(\\alpha = 1\\) the rule simplifies to overwriting the cell with the target:</p>\n\\[ Q(s, a) \\leftarrow r + \\gamma \\max_{a'} Q(s', a'). \\]\n<p>Q-learning is <strong>off-policy</strong>: the target uses the <em>best</em> next action (the max), whatever action the agent actually takes next. SARSA is the <strong>on-policy</strong> twin: its target uses \\(Q(s', a')\\) for the action \\(a'\\) actually taken.</p>\n</div>\n\n<h2>The recipe for a trace question</h2>\n<ol>\n<li>Draw the Q-table (states × actions), all zeros unless told otherwise.</li>\n<li>Read the observation sequence as transitions: each (state, action, reward) is followed by the <strong>next listed state</strong>, which is \\(s'\\).</li>\n<li>For each transition, look up \\(\\max_{a'} Q(s', \\cdot)\\) in the <em>current</em> table, compute the target, update the one cell.</li>\n<li>Later updates use the values written by earlier ones.</li>\n</ol>\n\n<div class=\"callout example\">\n<p>States 1 and 2, actions L and R, \\(\\gamma = 0.5\\), \\(\\alpha = 1\\), Q starts at 0. Observed: (1, R) reward 2 → (2, L) reward 0 → (1, R) reward 2 → state 2.</p>\n<table class=\"data\">\n<thead><tr><th>Step</th><th>Transition</th><th>\\(\\max_{a'} Q(s', \\cdot)\\)</th><th>Update</th></tr></thead>\n<tbody>\n<tr><td>1</td><td>(1, R), r = 2, s' = 2</td><td>max(Q(2,L), Q(2,R)) = 0</td><td>Q(1,R) = 2 + 0.5 × 0 = <strong>2</strong></td></tr>\n<tr><td>2</td><td>(2, L), r = 0, s' = 1</td><td>max(Q(1,L), Q(1,R)) = max(0, 2) = 2</td><td>Q(2,L) = 0 + 0.5 × 2 = <strong>1</strong></td></tr>\n<tr><td>3</td><td>(1, R), r = 2, s' = 2</td><td>max(Q(2,L), Q(2,R)) = max(1, 0) = 1</td><td>Q(1,R) = 2 + 0.5 × 1 = <strong>2.5</strong></td></tr>\n</tbody>\n</table>\n<p>The value of a good state \"flows backwards\": state 2 became valuable because it leads to state 1, which earns reward, and that in turn raised Q(1, R).</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>With a learning rate below 1.</strong> \\(Q(s, a) = 2\\), \\(r = 1\\), \\(\\gamma = 0.9\\), \\(\\max_{a'} Q(s', a') = 4\\), \\(\\alpha = 0.5\\). Target \\(= 1 + 0.9 \\times 4 = 4.6\\); TD error \\(= 4.6 - 2 = 2.6\\); new value \\(= 2 + 0.5 \\times 2.6 = 3.3\\). The cell moves halfway towards its target.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Three classic slips: (1) using \\(Q(s', a)\\) for the <em>same</em> action instead of the <strong>max over all actions</strong> in \\(s'\\); (2) using the old, pre-update table after a cell has changed; (3) when a negative reward makes one action in \\(s'\\) negative, forgetting that the max picks the other action (still 0), so the negative value does not propagate back.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"rl-gridworld\"></div>\n<div class=\"callout example\">\n<p><strong>Try it (4 minutes): an exam-style trace.</strong> In the lab above press <em>Reset Q</em>, then set learning rate \\(\\alpha = 1\\), discount \\(\\gamma = 0.90\\) and exploration \\(\\varepsilon = 0\\) (always greedy, so the run is the same every time). Press <em>One episode</em> once.</p>\n<ul>\n<li>The trace has 6 rows. The agent tries ↑ in states 0, 1 and 2 (the top edge, so it stays put; reward −0.1), moves → each time, and in row 6 steps from state 2 into the −10 hazard, state 3. The status line reads \"Last return: −10.5\".</li>\n<li>Rows 1 to 5 all have target −0.100 \\(= -0.1 + 0.9 \\times 0\\), because every next-state value is still 0. This is the first step of 1400-065 in miniature.</li>\n<li>Row 6 shows target −10.000 with no \\(0.9 \\times \\max\\) term, because state 3 ends the episode.</li>\n</ul>\n<p>Press <em>One episode</em> again. In row 4 (state 0, ↑) the old value is −0.100 and the target is −0.190 \\(= -0.1 + 0.9 \\times (-0.1)\\): by now all four actions in state 0 are −0.1, so the maximum is −0.1. Compare 1400-065, where the maximum in state 3 was \\(\\max(0, -0.1) = 0\\) because one action was still untouched.</p>\n</div>\n\n<h2>From tables to deep Q-networks</h2>\n<p>A table works for a handful of states. For an ICU record or a video-game screen there are far too many states, so a neural network \\(Q_\\theta(s, a)\\) replaces the table: this is the <strong>deep Q-network</strong> (DQN, Mnih and colleagues, 2015), trained to minimise \\(\\big(r + \\gamma \\max_{a'} Q_{\\theta^-}(s', a') - Q_\\theta(s, a)\\big)^2\\), with experience replay and a slowly updated target network \\(\\theta^-\\) for stability.</p>\n\n<div class=\"callout exam\">\n<p>The past Q-learning question (three states, two actions, \\(\\gamma = 0.9\\), \\(\\alpha = 1\\)) is solved by exactly the table method above in under two minutes. The distractors are the value of another cell (for example the negative one) and the result of forgetting the max.</p>\n</div>\n",
      "keyPoints": [
        "Q-learning update: Q(s, a) ← Q(s, a) + α[r + γ max_a' Q(s', a') − Q(s, a)]",
        "With α = 1 the cell is simply overwritten with the target r + γ max_a' Q(s', a')",
        "s' is the next state in the observed sequence; take the max over all actions in s' from the current table",
        "Q-learning is off-policy (max in the target); SARSA is on-policy (uses the action actually taken)",
        "Values propagate backwards through repeated updates; the greedy policy picks argmax_a Q(s, a)",
        "DQN replaces the table by a neural network, with experience replay and a target network"
      ],
      "videos": [
        {
          "id": "Z-T0iJEXiwM",
          "note": "Core: revisit the value and Q-value part of the StatQuest overview."
        },
        {
          "id": "to-lHJfK4pw",
          "note": "Deep dive: Q-learning and deep Q-networks in the MIT RL lecture."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "\\(\\alpha = 0.1\\), \\(\\gamma = 0.9\\). Currently \\(Q(s, a) = 0\\); the agent receives \\(r = 10\\) and lands in \\(s'\\) where all Q-values are 0. What is the new \\(Q(s, a)\\)?",
          "answer": 1,
          "tolerance": 0.001,
          "explain": "Target \\(= 10 + 0.9 \\times 0 = 10\\); \\(Q = 0 + 0.1 \\times (10 - 0) = 1\\)."
        },
        {
          "type": "numeric",
          "q": "\\(\\alpha = 1\\), \\(\\gamma = 0.9\\). \\(r = -1\\) and in \\(s'\\) the Q-values are \\(Q(s', a) = 1\\) and \\(Q(s', b) = 0\\). What is the new \\(Q(s, a)\\)?",
          "answer": -0.1,
          "tolerance": 0.001,
          "explain": "Target \\(= -1 + 0.9 \\times \\max(1, 0) = -1 + 0.9 = -0.1\\). With \\(\\alpha = 1\\) this is the new value."
        },
        {
          "type": "mcq",
          "q": "What makes Q-learning an off-policy method?",
          "options": [
            "It uses a neural network",
            "Its target uses the maximum Q-value in the next state, not the action actually taken",
            "It never explores",
            "It needs a model of the environment's transitions"
          ],
          "answer": 1,
          "explain": "The max in the target evaluates the greedy policy while the agent may be following an exploratory (for example ε-greedy) policy. SARSA uses the action actually taken, so it is on-policy. Q-learning is model-free."
        },
        {
          "type": "tf",
          "q": "In a Q-learning trace, an update made earlier in the sequence must be used when a later transition looks up that same cell.",
          "answer": true,
          "explain": "The table is updated online, one transition at a time; later targets read the current (already updated) values."
        }
      ],
      "examQuestions": [
        "1400-065"
      ]
    },
    {
      "id": "m10-l06",
      "title": "Self-supervised, contrastive learning and foundation models",
      "minutes": 35,
      "topics": [
        "ADV-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Start here: what the exam asks.</strong> Questions here are \"name the technique\" and \"what is the goal\" items. No calculation is asked, but cosine similarity helps you see what \"similar\" means.</p>\n<ol>\n<li><strong>Self-supervised learning</strong> makes its own labels from unlabelled data (hide part of the input and predict it, or match two views of the same image).</li>\n<li><strong>Contrastive learning</strong> pulls the representations of a positive pair together and pushes negative pairs apart.</li>\n<li><strong>Transfer learning</strong> starts from a pretrained model and adapts it; a foundation model is a very large pretrained model reused for many tasks.</li>\n</ol>\n<p><strong>Tiny example.</strong> Cosine similarity of \\(u = (1, 0)\\) and \\(v = (1, 1)\\) is \\(\\dfrac{1}{1 \\times \\sqrt{2}} \\approx 0.71\\): fairly similar direction.</p>\n<p><strong>Most common trap.</strong> Calling transfer learning \"reinforcement learning\", or thinking contrastive learning avoids unlabelled data (it exists to use it).</p>\n<p><strong>Past questions for this lesson:</strong> 1404-089 (goal of contrastive learning), 1404-095 (which technique description is wrong). Also shown below, with guides kept in their home courses: 1402-077 (which task is not self-supervised; taught in <a href=\"#/l/m03-l01\">m03-l01</a>), 1403-114 and 1404-102 (purpose of transfer learning; taught in <a href=\"#/l/m08-l06\">m08-l06</a>). <strong>Lab, 2 minutes:</strong> the embeddings lab below.</p>\n</div>\n\n<p>Labels are the bottleneck of medical AI: a hospital archive holds millions of chest films, but only a few thousand have been carefully annotated. <span class=\"term\" data-term=\"Self-supervised learning\">Self-supervised learning</span> gets around this by inventing a training task whose \"labels\" come free from the data itself. A network pretrained this way on the unlabelled archive learns useful features, and then needs only a small labelled set to be <strong>fine-tuned</strong> for a specific diagnosis.</p>\n\n<h2>Pretext tasks: labels made from the data</h2>\n<ul>\n<li><strong>Masked prediction:</strong> hide part of the input and predict it: masked words in BERT, masked image patches in a masked autoencoder (MAE), the next token in GPT.</li>\n<li><strong>Reconstruction:</strong> an autoencoder (lesson 1) is the oldest example.</li>\n<li><strong>Puzzles:</strong> predict how an image was rotated, or reorder jigsaw tiles.</li>\n<li><strong>Contrastive:</strong> learn which views belong together. The most influential family, below.</li>\n</ul>\n\n<h2>Contrastive learning</h2>\n<p>The goal of <span class=\"term\" data-term=\"Contrastive learning\">contrastive learning</span> is a representation (an embedding vector) in which <strong>similar items are close and dissimilar items are far apart</strong>. Training maximises the similarity between the representations of a <strong>positive pair</strong> and minimises it for <strong>negative pairs</strong>.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 220\" role=\"img\" aria-label=\"SimCLR: one image, two augmentations, shared encoder, embeddings pulled together; other images pushed away\">\n  <rect x=\"20\" y=\"85\" width=\"90\" height=\"50\" rx=\"6\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"65\" y=\"115\" text-anchor=\"middle\">X-ray x</text>\n  <rect x=\"160\" y=\"30\" width=\"110\" height=\"40\" rx=\"6\" fill=\"none\" stroke=\"var(--ok)\" stroke-width=\"2\"/>\n  <text x=\"215\" y=\"55\" text-anchor=\"middle\">crop + rotate</text>\n  <rect x=\"160\" y=\"150\" width=\"110\" height=\"40\" rx=\"6\" fill=\"none\" stroke=\"var(--ok)\" stroke-width=\"2\"/>\n  <text x=\"215\" y=\"175\" text-anchor=\"middle\">crop + contrast</text>\n  <line x1=\"110\" y1=\"100\" x2=\"158\" y2=\"52\" stroke=\"currentColor\"/>\n  <line x1=\"110\" y1=\"120\" x2=\"158\" y2=\"168\" stroke=\"currentColor\"/>\n  <rect x=\"320\" y=\"85\" width=\"110\" height=\"50\" rx=\"8\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"375\" y=\"110\" text-anchor=\"middle\">shared</text>\n  <text x=\"375\" y=\"127\" text-anchor=\"middle\">encoder</text>\n  <line x1=\"270\" y1=\"50\" x2=\"320\" y2=\"98\" stroke=\"currentColor\"/>\n  <line x1=\"270\" y1=\"170\" x2=\"320\" y2=\"122\" stroke=\"currentColor\"/>\n  <circle cx=\"520\" cy=\"80\" r=\"8\" fill=\"var(--ok)\"/>\n  <circle cx=\"545\" cy=\"95\" r=\"8\" fill=\"var(--ok)\"/>\n  <circle cx=\"600\" cy=\"170\" r=\"8\" fill=\"var(--bad)\"/>\n  <circle cx=\"480\" cy=\"180\" r=\"8\" fill=\"var(--bad)\"/>\n  <line x1=\"430\" y1=\"110\" x2=\"505\" y2=\"88\" stroke=\"currentColor\" stroke-dasharray=\"4 3\"/>\n  <text x=\"560\" y=\"60\" text-anchor=\"middle\" font-size=\"12\">positive pair: pull together</text>\n  <text x=\"540\" y=\"210\" text-anchor=\"middle\" font-size=\"12\">other images in the batch: push apart</text>\n</svg>\n<figcaption>SimCLR: two random augmentations of the same image form a positive pair; augmentations of the other images in the batch serve as negatives. No labels are used.</figcaption>\n</figure>\n\n<div class=\"callout math\">\n<p>Similarity is usually the <strong>cosine similarity</strong> of embedding vectors, \\(\\text{sim}(u, v) = \\dfrac{u \\cdot v}{\\lVert u \\rVert \\lVert v \\rVert}\\). The InfoNCE (NT-Xent) loss for an anchor with positive \\(z^+\\) and negatives \\(z^-_j\\) is</p>\n\\[ \\mathcal{L} = -\\log \\frac{\\exp(\\text{sim}(z, z^+)/\\tau)}{\\exp(\\text{sim}(z, z^+)/\\tau) + \\sum_j \\exp(\\text{sim}(z, z^-_j)/\\tau)}, \\]\n<p>a softmax cross-entropy that asks \"which of these candidates is my partner?\". The temperature \\(\\tau\\) sharpens or softens the softmax.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Cosine similarity.</strong> \\(u = (1, 2, 2)\\), \\(v = (2, 1, 2)\\): \\(u \\cdot v = 2 + 2 + 4 = 8\\), \\(\\lVert u \\rVert = \\lVert v \\rVert = 3\\), so \\(\\text{sim} = 8/9 \\approx 0.889\\).</p>\n<p><strong>InfoNCE.</strong> An anchor has similarity 0.9 with its positive and 0.1 and 0.2 with two negatives. With \\(\\tau = 1\\): \\(p = e^{0.9} / (e^{0.9} + e^{0.1} + e^{0.2}) \\approx 2.460 / (2.460 + 1.105 + 1.221) \\approx 0.514\\), loss \\(= -\\ln 0.514 \\approx 0.666\\). With \\(\\tau = 0.1\\) the logits become 9, 1, 2, \\(p \\approx 0.9988\\) and the loss \\(\\approx 0.0012\\).</p>\n</div>\n<div class=\"widget\" data-widget=\"embeddings\"></div>\n<div class=\"callout example\">\n<p><strong>Try it (2 minutes).</strong> The vectors in this lab are hand-made 2-D examples, not a trained model. Term A starts as heart failure and Term B as furosemide: cosine 0.05401, almost perpendicular. Set Term B to edema: cosine 0.93595, nearly the same direction, like a positive pair. Set Term B to depression: −0.02702. A contrastive objective is what trains real embeddings so that related items end up with cosine near 1 and unrelated ones near 0 or below.</p>\n</div>\n\n<h3>Named methods</h3>\n<table class=\"data\">\n<thead><tr><th>Method</th><th>Positive pair</th><th>Note</th></tr></thead>\n<tbody>\n<tr><td>SimCLR (2020)</td><td>Two augmentations of one image</td><td>Negatives = rest of the batch; needs large batches</td></tr>\n<tr><td>MoCo</td><td>Same</td><td>A queue of negatives and a momentum encoder</td></tr>\n<tr><td>BYOL, DINO</td><td>Same</td><td>No negatives at all (teacher-student)</td></tr>\n<tr><td>CLIP (2021)</td><td>An image and its own caption</td><td>About 400 million image-text pairs; enables zero-shot classification by comparing an image with text prompts</td></tr>\n<tr><td>Supervised contrastive</td><td>Two samples with the same label</td><td>Uses labels: e.g. two patients with the same disease</td></tr>\n</tbody>\n</table>\n<div class=\"callout clinical\">\n<p>Medical versions include contrastive pretraining on unlabelled chest X-rays, image-report pairs in the style of CLIP (radiographs paired with their radiology reports), and using two scans of the same patient as a natural positive pair. Pretraining this way typically lets a downstream classifier reach good accuracy with far fewer labelled studies.</p>\n</div>\n\n<h2>Transfer learning and foundation models</h2>\n<p><span class=\"term\" data-term=\"Transfer learning\">Transfer learning</span> starts from a model pretrained on a large dataset (ImageNet, or a self-supervised medical corpus) and adapts it to the target task: either <strong>linear probing</strong> (freeze the encoder, train only a new final layer) or <strong>fine-tuning</strong> (update some or all weights with a small learning rate). A <span class=\"term\" data-term=\"Foundation model\">foundation model</span> takes this to its limit: one very large model, pretrained by self-supervision on broad data, adapted to many downstream tasks (GPT and other LLMs, CLIP, segmentation models, pathology and retinal foundation models).</p>\n\n<h3>Naming the technique (a favourite exam format)</h3>\n<table class=\"data\">\n<thead><tr><th>Description</th><th>Name</th></tr></thead>\n<tbody>\n<tr><td>Start from a model pretrained on natural images, adapt to medical images</td><td>Transfer learning (not reinforcement learning)</td></tr>\n<tr><td>Pretrain with labels made from the data itself</td><td>Self-supervised learning</td></tr>\n<tr><td>Pull positive pairs together, push negatives apart</td><td>Contrastive learning</td></tr>\n<tr><td>A layer that weights the relevant parts of another input</td><td>Attention mechanism</td></tr>\n<tr><td>Several losses for several goals at once</td><td>Multi-task learning</td></tr>\n<tr><td>Fixed instructions telling an LLM how to reason or format</td><td>Prompt engineering</td></tr>\n<tr><td>Learning a policy from rewards by interacting</td><td>Reinforcement learning</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout pitfall\">\n<p>Contrastive learning does not learn output probabilities for diseases directly, is not dimensionality reduction with fixed basis functions (that describes PCA or Fourier methods), and its whole point is to <em>use</em> unlabelled data, not avoid it.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Past questions ask the main goal of contrastive learning (maximise similarity of positive-pair representations, minimise it for negatives) and spot the false statement among technique descriptions (pretrained natural-image model as a starting point is transfer learning, not reinforcement learning).</p>\n</div>\n",
      "keyPoints": [
        "Self-supervised learning creates labels from the data itself (masked prediction, reconstruction, contrastive pairs) to pretrain on unlabelled data",
        "Contrastive learning maximises similarity between representations of positive pairs and minimises it for negative pairs",
        "SimCLR: positives are two augmentations of one image, negatives the other images in the batch; loss InfoNCE / NT-Xent with temperature τ",
        "CLIP aligns images with their captions (about 400 million pairs) and enables zero-shot classification by text prompts",
        "Cosine similarity = u·v / (‖u‖‖v‖)",
        "Transfer learning = reuse a pretrained model (linear probe or fine-tune); a foundation model is a large self-supervised model adapted to many tasks",
        "Transfer learning ≠ reinforcement learning; several losses = multi-task learning; fixed reasoning instructions = prompt engineering"
      ],
      "videos": [
        {
          "id": "KcSXcpluDe4",
          "note": "Core: Computerphile on CLIP and how contrastive image-text training works."
        },
        {
          "id": "aqeWVToE8_4",
          "note": "Medical: self-supervised learning for chest X-ray analysis."
        },
        {
          "id": "8L10w1KoOU8",
          "note": "Deep dive: self-supervised learning in computer vision (pretext tasks, contrastive methods)."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Cosine similarity of \\(u = (3, 4)\\) and \\(v = (4, 3)\\)?",
          "answer": 0.96,
          "tolerance": 0.001,
          "explain": "\\(u \\cdot v = 12 + 12 = 24\\); both norms are 5; \\(24/25 = 0.96\\)."
        },
        {
          "type": "mcq",
          "q": "In SimCLR, what is a positive pair?",
          "options": [
            "Two images with the same diagnosis label",
            "Two different random augmentations of the same image",
            "An image and its segmentation mask",
            "An image and a generated fake"
          ],
          "answer": 1,
          "explain": "SimCLR uses no labels: two augmented views of one image are positives. Using the label to define positives is supervised contrastive learning."
        },
        {
          "type": "tf",
          "q": "CLIP is trained by contrasting images with their matching captions, which lets it classify images zero-shot by comparing them with text prompts.",
          "answer": true,
          "explain": "CLIP learns a shared image-text embedding; at test time you embed prompts like \"a chest X-ray with pneumonia\" and pick the closest one."
        },
        {
          "type": "mcq",
          "q": "A team freezes a pretrained encoder and trains only a new final layer on 500 labelled fundus photographs. This is:",
          "options": [
            "Linear probing (a form of transfer learning)",
            "Reinforcement learning",
            "A GAN",
            "Unsupervised clustering"
          ],
          "answer": 0,
          "explain": "Freezing the encoder and training a new head is linear probing; updating more layers would be fine-tuning. Both are transfer learning."
        },
        {
          "type": "multi",
          "q": "Which are self-supervised pretext tasks? (choose all that apply)",
          "options": [
            "Predicting masked words",
            "Predicting masked image patches",
            "Matching two augmented views",
            "Predicting the radiologist's diagnosis"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "The first three take their targets from the data itself. The diagnosis is a human label: supervised learning."
        }
      ],
      "examQuestions": [
        "1404-089",
        "1404-095",
        "1402-077",
        "1403-114"
      ]
    },
    {
      "id": "m10-l07",
      "title": "Graph neural networks, AlphaFold and causal questions",
      "minutes": 30,
      "topics": [
        "ADV-03"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Start here: what the exam asks.</strong> Two past questions: a typical use of deep networks in systems biology, and which method cannot learn causal relations. Both reward knowing what each method actually represents.</p>\n<ol>\n<li><strong>Graph neural network:</strong> each node repeatedly averages (or sums) its neighbours' features with its own and passes the result through shared weights.</li>\n<li><strong>AlphaFold:</strong> amino-acid sequence (plus related sequences) in, 3D protein structure out.</li>\n<li><strong>Causation:</strong> a method can help with causal questions only if it represents how <em>variables</em> relate (tree splits, network inputs and outputs, Bayesian-network edges), and even then only under stated assumptions.</li>\n</ol>\n<p><strong>Tiny example.</strong> A node with feature 2 and neighbours 3 and 7: mean including itself \\(= (2 + 3 + 7)/3 = 4\\).</p>\n<p><strong>Most common trap.</strong> Clustering (DBSCAN, k-means) groups <em>patients</em>; it says nothing about which <em>variable</em> affects which.</p>\n<p><strong>Past questions for this lesson:</strong> 1403-115 (systems biology), 1403-072 (unsuitable for causal relations). Also shown below, with guides kept in their home courses: 1403-074 (Naive Bayes versus Bayesian networks for causal discovery; taught in <a href=\"#/l/m04-l04\">m04-l04</a>) and 1403-092 (architecture for MRI plus clinical data, with a GNN as a distractor; taught in <a href=\"#/l/m08-l09\">m08-l09</a>). No lab in this course runs a GNN.</p>\n</div>\n\n<p>Much biomedical data is not a grid of pixels or a sequence of words but a <strong>graph</strong>: atoms joined by bonds, proteins joined by interactions, brain regions joined by tracts, patients linked by similarity, drugs linked to targets and side effects. <span class=\"term\" data-term=\"Graph neural network\">Graph neural networks</span> (GNNs) are built for this shape of data.</p>\n\n<h2>Message passing</h2>\n<p>Each node carries a feature vector. In one GNN layer, every node gathers (\"aggregates\") the vectors of its neighbours, combines them with its own, and passes the result through a small neural network. Stack \\(k\\) layers and each node's vector summarises its \\(k\\)-hop neighbourhood.</p>\n<div class=\"callout math\">\n\\[ h_v^{(l+1)} = \\sigma\\Big( W^{(l)} \\cdot \\text{AGG}\\big(\\{ h_u^{(l)} : u \\in \\mathcal{N}(v) \\cup \\{v\\} \\}\\big) + b^{(l)} \\Big) \\]\n<p>AGG is a permutation-invariant function (sum, mean or max), because neighbours have no natural order. The same weights \\(W\\) are shared by every node, just as a convolution kernel is shared across an image. A graph convolutional network (GCN) uses a degree-normalised mean; a graph attention network (GAT) learns attention weights over neighbours. For a whole-graph prediction (is this molecule toxic?), a final <strong>readout</strong> pools all node vectors.</p>\n</div>\n<div class=\"callout example\">\n<p>Node A has feature 2 and neighbours B (4) and C (6). Mean aggregation including itself: \\((2 + 4 + 6)/3 = 4\\). With \\(W = 0.5\\), \\(b = -1\\) and ReLU: \\(h_A = \\text{ReLU}(0.5 \\times 4 - 1) = \\text{ReLU}(1) = 1\\). After two layers, A's vector would also reflect the neighbours of B and C.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Stacking many GNN layers causes <strong>over-smoothing</strong>: every node's vector converges to the same average, and the nodes become indistinguishable. Most practical GNNs use only 2 to 4 layers.</p>\n</div>\n\n<h2>AlphaFold: protein structure from sequence</h2>\n<p>A protein's function follows from its 3D shape, but determining structure experimentally (X-ray crystallography, cryo-EM, NMR) can take months or years. <span class=\"term\" data-term=\"AlphaFold\">AlphaFold 2</span> (DeepMind; Jumper and colleagues, Nature, 2021) predicts the 3D structure from the amino-acid sequence alone, with accuracy competitive with experiment for many proteins in the CASP14 assessment (2020).</p>\n<ul>\n<li>Input: the sequence plus a multiple sequence alignment (MSA) of evolutionary relatives, whose co-varying positions hint at residues that touch.</li>\n<li>The <strong>Evoformer</strong>, an attention-based network, updates an MSA representation and a residue-pair representation (a graph-like view: every pair of residues is an edge with features).</li>\n<li>A <strong>structure module</strong> outputs 3D atom coordinates, with a per-residue confidence score (pLDDT).</li>\n<li>The AlphaFold Protein Structure Database now holds predicted structures for over 200 million proteins; AlphaFold 3 (2024) extends prediction to complexes with DNA, RNA and small molecules. Demis Hassabis and John Jumper shared the 2024 Nobel Prize in Chemistry (with David Baker) for this work.</li>\n</ul>\n<div class=\"callout clinical\">\n<p>Where deep networks earn their keep in systems biology: protein structure prediction, protein-protein and drug-target interaction prediction, molecular property prediction for drug discovery, gene-regulation and expression modelling, and variant-effect prediction. Patient scheduling, billing or record standardisation are hospital-operations tasks, not systems biology.</p>\n</div>\n\n<h2>Prediction is not causation</h2>\n<p>Every model in this course so far learns associations. A causal question (\"does this drug lower mortality?\", \"which variable drives which?\") needs more: a causal graph (a directed acyclic graph, DAG), assumptions such as no unmeasured confounding, or an experiment.</p>\n<ul>\n<li><strong>Causal discovery</strong> tries to learn the DAG among variables from data (for example the PC algorithm, or structure learning of Bayesian networks).</li>\n<li><strong>Causal effect estimation</strong> uses models of how variables relate: regression, propensity scores, and machine-learning estimators such as causal forests (built from decision trees) or neural networks adapted to estimate treatment effects.</li>\n<li>Methods that model only how <em>samples</em> group together, such as density-based clustering (DBSCAN) or k-means, say nothing about how <em>variables</em> influence each other, so they are the wrong tool for causal relations.</li>\n</ul>\n<div class=\"callout key\">\n<p>A model's suitability for causal work depends on whether it represents relations <em>between variables</em> (a tree's splits, a network's input-output mapping, a Bayesian network's edges). A clustering algorithm only groups patients. Even the suitable models give causal answers only under explicit assumptions.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Two past questions sit here: a common application of deep networks in systems biology (protein structure prediction) and which technique is unsuitable for learning causal relations among variables (DBSCAN, a clustering method).</p>\n</div>\n",
      "keyPoints": [
        "GNN layer: each node aggregates (sum, mean or max) its neighbours' features plus its own, then applies shared weights and a nonlinearity",
        "k layers = k-hop receptive field; too many layers over-smooth node representations",
        "Biomedical graphs: molecules, protein interaction networks, knowledge graphs, connectomes, patient-similarity graphs",
        "AlphaFold 2 (2021) predicts 3D protein structure from sequence plus MSA, using the attention-based Evoformer and a structure module, with pLDDT confidence",
        "A standard application of deep networks in systems biology is protein structure prediction",
        "Clustering (DBSCAN, k-means) groups samples and cannot learn causal relations among variables; causal claims need a DAG, assumptions or experiments"
      ],
      "videos": [
        {
          "id": "GXhBEj1ZtE8",
          "note": "Core: graph neural networks from the ground up (message passing)."
        },
        {
          "id": "gg7WjuFs8F4",
          "note": "Medical / biology: the making of AlphaFold."
        },
        {
          "id": "zCEYiCxrL_0",
          "note": "Deep dive: Microsoft Research introduction to GNN models and applications."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Node v has feature 3 and neighbours with features 1 and 5. Using sum aggregation including v, weight 0.2, bias 0 and ReLU, what is the new feature of v?",
          "answer": 1.8,
          "tolerance": 0.001,
          "explain": "Sum \\(= 3 + 1 + 5 = 9\\); \\(0.2 \\times 9 = 1.8\\); ReLU keeps 1.8."
        },
        {
          "type": "mcq",
          "q": "What does AlphaFold 2 take as input and predict?",
          "options": [
            "A protein structure as input, its sequence as output",
            "An amino-acid sequence (with related sequences) as input, a 3D structure as output",
            "Gene expression as input, a disease label as output",
            "A chest X-ray as input, a report as output"
          ],
          "answer": 1,
          "explain": "AlphaFold predicts 3D coordinates from the sequence and its multiple sequence alignment."
        },
        {
          "type": "tf",
          "q": "Adding more and more message-passing layers always improves a GNN, because each node sees a larger neighbourhood.",
          "answer": false,
          "explain": "Beyond a few layers, node representations over-smooth and become nearly identical, which hurts performance."
        },
        {
          "type": "mcq",
          "q": "Which method is least able to learn causal relations among clinical variables?",
          "options": [
            "Bayesian network structure learning",
            "DBSCAN clustering",
            "Causal forest",
            "Regression with confounder adjustment"
          ],
          "answer": 1,
          "explain": "DBSCAN groups samples by density; it has no representation of how variables affect each other. The others model relations among variables (under assumptions)."
        }
      ],
      "examQuestions": [
        "1403-115",
        "1403-072",
        "1403-074",
        "1403-092"
      ]
    }
  ],
  "flashcards": [
    {
      "id": "m10-f01",
      "front": "Autoencoder: the three parts, and the loss?",
      "back": "Encoder \\(z = f(x)\\) → low-dimensional latent code → decoder \\(\\hat{x} = g(z)\\). Loss: reconstruction error, e.g. \\(\\lVert x - \\hat{x} \\rVert^2\\). No labels needed.",
      "topics": [
        "GEN-01"
      ]
    },
    {
      "id": "m10-f02",
      "front": "What does a VAE encoder output, and how is z sampled?",
      "back": "A mean \\(\\mu\\) and standard deviation \\(\\sigma\\) per latent dimension. Reparameterisation trick: \\(z = \\mu + \\sigma \\varepsilon\\), \\(\\varepsilon \\sim \\mathcal{N}(0, 1)\\).",
      "topics": [
        "GEN-01"
      ]
    },
    {
      "id": "m10-f03",
      "front": "VAE loss, and the KL term for one dimension?",
      "back": "Reconstruction + \\(D_{KL}(\\mathcal{N}(\\mu, \\sigma^2) \\Vert \\mathcal{N}(0, 1)) = \\tfrac{1}{2}(\\sigma^2 + \\mu^2 - 1 - \\ln \\sigma^2)\\). Zero only at \\(\\mu = 0, \\sigma = 1\\).",
      "topics": [
        "GEN-01"
      ]
    },
    {
      "id": "m10-f04",
      "front": "How do you interpolate between two faces with a VAE?",
      "back": "Encode each face to its latent vector, take \\((1 - t) z_A + t z_B\\) (midpoint: the average), and decode. Never average the pixels.",
      "topics": [
        "GEN-01"
      ]
    },
    {
      "id": "m10-f05",
      "front": "GAN: what do the generator and the discriminator do?",
      "back": "Generator: maps a latent noise vector \\(z\\) to a realistic-looking sample. Discriminator: outputs the probability that a sample is real rather than generated.",
      "topics": [
        "GEN-02"
      ]
    },
    {
      "id": "m10-f06",
      "front": "GAN minimax objective, and what G minimises?",
      "back": "\\(\\min_G \\max_D \\mathbb{E}[\\log D(x)] + \\mathbb{E}[\\log(1 - D(G(z)))]\\). G minimises \\(\\tfrac{1}{m}\\sum \\log(1 - D(G(z)))\\) (non-saturating: \\(-\\tfrac{1}{m}\\sum \\log D(G(z))\\)).",
      "topics": [
        "GEN-02"
      ]
    },
    {
      "id": "m10-f07",
      "front": "Optimal GAN discriminator?",
      "back": "\\(D^*(x) = \\dfrac{p_{data}(x)}{p_{data}(x) + p_G(x)}\\) = P(real). P(generated) \\(= 1 - D^*\\). Example: \\(p_{data} = 1/100\\), \\(p_G = 1/50\\) → \\(D^* = 1/3\\), P(generated) \\(= 2/3\\).",
      "topics": [
        "GEN-02"
      ]
    },
    {
      "id": "m10-f08",
      "front": "GAN equilibrium: what are \\(p_G\\), \\(D^*\\) and V?",
      "back": "\\(p_G = p_{data}\\), \\(D^* = \\tfrac{1}{2}\\) everywhere, \\(V = -\\log 4\\). G minimises the Jensen-Shannon divergence.",
      "topics": [
        "GEN-02"
      ]
    },
    {
      "id": "m10-f09",
      "front": "Mode collapse?",
      "back": "The GAN generator produces only a few kinds of output that fool the discriminator, ignoring the diversity of the data.",
      "topics": [
        "GEN-02"
      ]
    },
    {
      "id": "m10-f10",
      "front": "Diffusion model: forward process, reverse process, training target?",
      "back": "Forward (fixed): add Gaussian noise, \\(x_t = \\sqrt{\\bar{\\alpha}_t} x_0 + \\sqrt{1 - \\bar{\\alpha}_t} \\varepsilon\\). Reverse (learned): denoise step by step. Network predicts the noise \\(\\varepsilon\\) (MSE).",
      "topics": [
        "GEN-03"
      ]
    },
    {
      "id": "m10-f11",
      "front": "VAE vs GAN vs diffusion in one line each?",
      "back": "VAE: stable, fast, blurry. GAN: sharp, fast, unstable, mode collapse. Diffusion: sharp, diverse, stable, slow sampling.",
      "topics": [
        "GEN-01",
        "GEN-02",
        "GEN-03"
      ]
    },
    {
      "id": "m10-f12",
      "front": "What does an RL agent learn?",
      "back": "A policy \\(\\pi(a \\mid s)\\): how to respond (which action) in each state to maximise expected discounted return.",
      "topics": [
        "ADV-01"
      ]
    },
    {
      "id": "m10-f13",
      "front": "Discounted return?",
      "back": "\\(G_t = r_{t+1} + \\gamma r_{t+2} + \\gamma^2 r_{t+3} + \\cdots\\). Rewards 1, 0, 2 with \\(\\gamma = 0.9\\): \\(2.62\\).",
      "topics": [
        "ADV-01"
      ]
    },
    {
      "id": "m10-f14",
      "front": "Q-learning update rule?",
      "back": "\\(Q(s, a) \\leftarrow Q(s, a) + \\alpha[r + \\gamma \\max_{a'} Q(s', a') - Q(s, a)]\\). With \\(\\alpha = 1\\): \\(Q(s, a) = r + \\gamma \\max_{a'} Q(s', a')\\).",
      "topics": [
        "ADV-01"
      ]
    },
    {
      "id": "m10-f15",
      "front": "Q-learning vs SARSA?",
      "back": "Q-learning is off-policy (target uses \\(\\max_{a'} Q(s', a')\\)); SARSA is on-policy (target uses the action actually taken next).",
      "topics": [
        "ADV-01"
      ]
    },
    {
      "id": "m10-f16",
      "front": "Main promise of deep RL in personalised medicine?",
      "back": "Learning optimal (dynamic) treatment policies from interaction or logged trajectories, e.g. fluid and vasopressor dosing in sepsis.",
      "topics": [
        "ADV-01"
      ]
    },
    {
      "id": "m10-f17",
      "front": "Goal of contrastive learning?",
      "back": "Learn representations in which positive pairs are similar (maximise similarity) and negative pairs are dissimilar (minimise similarity).",
      "topics": [
        "ADV-02"
      ]
    },
    {
      "id": "m10-f18",
      "front": "SimCLR vs CLIP positive pairs?",
      "back": "SimCLR: two augmentations of the same image (negatives = rest of batch). CLIP: an image and its own caption.",
      "topics": [
        "ADV-02"
      ]
    },
    {
      "id": "m10-f19",
      "front": "\"A model pretrained on natural images used as the starting point for medical images\" is called?",
      "back": "Transfer learning (linear probing or fine-tuning). Not reinforcement learning.",
      "topics": [
        "ADV-02"
      ]
    },
    {
      "id": "m10-f20",
      "front": "One GNN message-passing layer?",
      "back": "Each node aggregates (sum, mean or max) its neighbours' features with its own, applies shared weights and a nonlinearity. \\(k\\) layers = \\(k\\)-hop view; too many → over-smoothing.",
      "topics": [
        "ADV-03"
      ]
    },
    {
      "id": "m10-f21",
      "front": "AlphaFold: input, output, key parts?",
      "back": "Amino-acid sequence + MSA → 3D structure. Evoformer (attention over MSA and residue pairs) + structure module; pLDDT confidence.",
      "topics": [
        "ADV-03"
      ]
    },
    {
      "id": "m10-f22",
      "front": "Why is DBSCAN unsuitable for learning causal relations?",
      "back": "It clusters samples by density; it has no representation of how variables relate to or influence each other.",
      "topics": [
        "ADV-03"
      ]
    }
  ],
  "glossary": [
    {
      "term": "Autoencoder",
      "def": "A network trained to reconstruct its own input through a narrow latent bottleneck, learning a compressed representation without labels."
    },
    {
      "term": "Latent space",
      "def": "The low-dimensional space of codes produced by an encoder (or fed to a generator), in which similar inputs lie close together."
    },
    {
      "term": "Denoising autoencoder",
      "def": "An autoencoder that receives a noise-corrupted input and is trained to output the clean input."
    },
    {
      "term": "VAE",
      "def": "Variational autoencoder: an autoencoder whose encoder outputs a Gaussian distribution over codes and whose loss adds a KL penalty towards N(0, I), making the latent space smooth enough to sample from."
    },
    {
      "term": "Reparameterisation trick",
      "def": "Writing a sampled code as z = μ + σ·ε with ε ~ N(0, I), so that gradients can flow through μ and σ."
    },
    {
      "term": "ELBO",
      "def": "Evidence lower bound: reconstruction log-likelihood minus the KL divergence from the prior; the VAE maximises it."
    },
    {
      "term": "KL divergence",
      "def": "A non-negative measure of how one probability distribution differs from another; zero only when they are equal."
    },
    {
      "term": "GAN",
      "def": "Generative adversarial network: a generator and a discriminator trained against each other in a minimax game until generated samples resemble real data."
    },
    {
      "term": "Generator",
      "def": "In a GAN, the network that maps a latent noise vector to a synthetic sample."
    },
    {
      "term": "Discriminator",
      "def": "In a GAN, the classifier that outputs the probability that a sample is real rather than generated."
    },
    {
      "term": "Mode collapse",
      "def": "A GAN failure in which the generator produces only a narrow set of outputs instead of the full variety of the data."
    },
    {
      "term": "Diffusion model",
      "def": "A generative model that learns to reverse a fixed process of gradually adding Gaussian noise, generating data by iterative denoising from pure noise."
    },
    {
      "term": "Reinforcement learning",
      "def": "Learning a policy by trial and error from rewards received while interacting with an environment."
    },
    {
      "term": "Policy",
      "def": "The agent's rule for choosing actions in each state, π(a | s)."
    },
    {
      "term": "Markov decision process",
      "def": "The formal model of RL: states, actions, transition probabilities, rewards and a discount factor, with the next state depending only on the current state and action."
    },
    {
      "term": "Discount factor",
      "def": "γ between 0 and 1 that weights future rewards; γ = 0 values only the immediate reward."
    },
    {
      "term": "Q-value",
      "def": "Q(s, a): the expected discounted return from taking action a in state s and acting optimally afterwards."
    },
    {
      "term": "Q-learning",
      "def": "An off-policy, model-free RL algorithm that updates Q(s, a) towards r + γ max Q(s', a')."
    },
    {
      "term": "Epsilon-greedy",
      "def": "An exploration rule: take a random action with probability ε, otherwise the action with the highest Q-value."
    },
    {
      "term": "Self-supervised learning",
      "def": "Pretraining on unlabelled data with targets derived from the data itself, such as masked parts or augmented views."
    },
    {
      "term": "Contrastive learning",
      "def": "Self-supervised (or supervised) learning that pulls representations of positive pairs together and pushes negative pairs apart."
    },
    {
      "term": "Cosine similarity",
      "def": "The dot product of two vectors divided by the product of their lengths; 1 means same direction, 0 orthogonal."
    },
    {
      "term": "CLIP",
      "def": "A model trained contrastively on image-caption pairs to share one embedding space for images and text, enabling zero-shot classification."
    },
    {
      "term": "Transfer learning",
      "def": "Reusing a model pretrained on one task or dataset as the starting point for another, by linear probing or fine-tuning."
    },
    {
      "term": "Foundation model",
      "def": "A large model pretrained (usually self-supervised) on broad data and adapted to many downstream tasks."
    },
    {
      "term": "Graph neural network",
      "def": "A neural network that operates on graphs by repeatedly passing and aggregating messages between connected nodes."
    },
    {
      "term": "AlphaFold",
      "def": "DeepMind's deep-learning system that predicts a protein's 3D structure from its amino-acid sequence and related sequences."
    },
    {
      "term": "Causal discovery",
      "def": "Learning the directed graph of cause-and-effect relations among variables from data, under explicit assumptions."
    }
  ],
  "cheatsheet": "\n<h3>Autoencoders and VAEs</h3>\n<ul>\n<li>Encoder → <strong>lower-dimensional</strong> latent (most salient features) → decoder; loss = reconstruction. Unsupervised.</li>\n<li>Denoising AE: noise on the <em>input</em>. Linear AE ≈ PCA.</li>\n<li>VAE encoder outputs \\(\\mu, \\sigma\\) (a latent <em>distribution</em>); \\(z = \\mu + \\sigma\\varepsilon\\).</li>\n<li>VAE loss = reconstruction + KL; per dimension \\(\\tfrac{1}{2}(\\sigma^2 + \\mu^2 - 1 - \\ln\\sigma^2)\\).</li>\n<li>Interpolation: encode both → average latent vectors → decode. Never average pixels.</li>\n</ul>\n<h3>GANs</h3>\n<ul>\n<li>G: latent noise → real-looking sample. D: sample → P(real). Diagram: noise → G → fake; real + fake → D → \"is D correct?\".</li>\n<li>\\(\\min_G\\max_D \\mathbb{E}\\log D(x) + \\mathbb{E}\\log(1 - D(G(z)))\\). G minimises \\(\\tfrac{1}{m}\\sum\\log(1 - D(G(z)))\\); non-saturating: \\(-\\tfrac{1}{m}\\sum\\log D(G(z))\\). Trap: \\(G(D(z))\\) is nonsense.</li>\n<li>\\(D^* = p_{data}/(p_{data} + p_G)\\) = P(real); P(generated) = \\(p_G/(p_{data} + p_G)\\). 1/100 vs 1/50 → generated 2/3.</li>\n<li>Equilibrium: \\(p_G = p_{data}\\), \\(D^* = 1/2\\), \\(V = -\\log 4\\). Problems: mode collapse, oscillation. G can make unseen samples.</li>\n</ul>\n<h3>Diffusion</h3>\n<ul>\n<li>\\(x_t = \\sqrt{\\bar\\alpha_t}x_0 + \\sqrt{1 - \\bar\\alpha_t}\\varepsilon\\), \\(\\bar\\alpha_t = \\prod(1 - \\beta_s)\\). Forward fixed, reverse learned; network predicts noise (MSE). Slow sampling.</li>\n<li>VAE blurry / GAN unstable / diffusion slow.</li>\n</ul>\n<h3>Reinforcement learning</h3>\n<ul>\n<li>Agent learns a <strong>policy</strong> (how to respond to states) from rewards. MDP = S, A, P, R, γ.</li>\n<li>\\(G_t = \\sum_k \\gamma^k r_{t+k+1}\\). ε-greedy: P(greedy) = \\(1 - \\varepsilon + \\varepsilon/|A|\\).</li>\n<li>Q-learning: \\(Q(s,a) \\leftarrow Q + \\alpha[r + \\gamma\\max_{a'}Q(s',a') - Q]\\); α = 1 → overwrite with target. s' = next listed state; use the updated table; max over all actions.</li>\n<li>Off-policy (Q-learning) vs on-policy (SARSA). DQN = neural Q + replay + target net.</li>\n<li>Deep RL in medicine: learn optimal treatment policies.</li>\n</ul>\n<h3>Self-supervised, contrastive, foundation</h3>\n<ul>\n<li>Contrastive: maximise similarity of positives, minimise for negatives. SimCLR: 2 augmentations; CLIP: image + caption.</li>\n<li>Cosine = \\(u\\cdot v/(\\lVert u\\rVert\\lVert v\\rVert)\\). InfoNCE = softmax cross-entropy over candidates, temperature τ.</li>\n<li>Pretrained model reused = transfer learning (not RL). Several losses = multi-task. Fixed reasoning instruction = prompt engineering. Aligning parts of two images = attention.</li>\n</ul>\n<h3>Graphs, proteins, causality</h3>\n<ul>\n<li>GNN: aggregate neighbours (sum/mean/max) + shared weights; k layers = k hops; over-smoothing.</li>\n<li>AlphaFold 2: sequence + MSA → 3D structure (Evoformer, pLDDT). DNNs in systems biology → protein structure.</li>\n<li>Clustering (DBSCAN) cannot learn causal relations among variables.</li>\n</ul>\n",
  "answerGuides": {
    "1400-065": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "With learning rate 1, each update overwrites: Q(s, a) = r + γ max_a' Q(s', a')",
        "The next state s' of each transition is the next state listed in the sequence",
        "Q(1,a) = 1 + 0.9 × 0 = 1; then Q(3,b) = −1 + 0.9 × max(Q(1,a), Q(1,b)) = −1 + 0.9 = −0.1",
        "Second (1,a): Q(1,a) = 1 + 0.9 × max(Q(3,a) = 0, Q(3,b) = −0.1) = 1"
      ],
      "model": "<p><strong>A (1) is correct.</strong> Q-learning updates \\(Q(s, a) \\leftarrow Q(s, a) + \\alpha[r + \\gamma \\max_{a'} Q(s', a') - Q(s, a)]\\). With \\(\\alpha = 1\\) this becomes \\(Q(s, a) = r + \\gamma \\max_{a'} Q(s', a')\\), with \\(\\gamma = 0.9\\). All six Q-values start at 0. Each observed pair is followed by the next listed state.</p>\n<table class=\"data\">\n<thead><tr><th>Step</th><th>Transition</th><th>\\(\\max_{a'} Q(s', \\cdot)\\)</th><th>New value</th></tr></thead>\n<tbody>\n<tr><td>1</td><td>(1, a), r = 1, s' = 3</td><td>max(Q(3,a), Q(3,b)) = max(0, 0) = 0</td><td>Q(1,a) = 1 + 0.9 × 0 = 1</td></tr>\n<tr><td>2</td><td>(3, b), r = −1, s' = 1</td><td>max(Q(1,a), Q(1,b)) = max(1, 0) = 1</td><td>Q(3,b) = −1 + 0.9 × 1 = −0.1</td></tr>\n<tr><td>3</td><td>(1, a), r = 1, s' = 3</td><td>max(Q(3,a), Q(3,b)) = max(0, −0.1) = 0</td><td>Q(1,a) = 1 + 0.9 × 0 = 1</td></tr>\n</tbody>\n</table>\n<p>The final (3, a) is only where the episode ends; no reward is given for it, so no further update of Q(1,a) happens. Q(1,a) = 1.</p>\n<p><strong>Why the others are wrong.</strong> −0.1 (D) is the value of Q(3,b), not Q(1,a). 0.1 (C) comes from plugging the raw reward −1 of the (3, b) step in place of the max of the next state's Q-values: 1 + 0.9 × (−1) = 0.1; the update uses Q-values, not rewards, and the max over actions in state 3 is max(0, −0.1) = 0. 2 (B) comes from adding the two rewards of 1 without discounting, as if the updates accumulated instead of overwriting.</p>",
      "mistakes": [
        "Taking Q(3,b) = −0.1 in the max instead of max(0, −0.1) = 0",
        "Summing rewards across visits (giving 2) instead of overwriting with α = 1",
        "Reporting the value of another cell (Q(3,b) = −0.1)"
      ],
      "lessons": [
        "m10-l05"
      ]
    },
    "1400-091": {
      "correct": 1,
      "confidence": "medium",
      "keyPoints": [
        "The discriminator is trained to tell real (training) images from generated ones, not oranges from non-oranges",
        "The generator learns the distribution of orange images and can produce new oranges it never saw",
        "At the theoretical equilibrium D outputs 1/2 everywhere, so its loss settles at a constant (−log 4 for V)",
        "The NOT-true statement is the one that misdescribes the discriminator's task"
      ],
      "model": "<p><strong>B is the statement that is not true</strong> (our best reading of an ambiguous item). A GAN's discriminator is a real-versus-generated classifier. It is trained only on real orange images and the generator's fake oranges; it never sees apples or other non-oranges, so it has not learned to separate \"orange\" from \"non-orange\". And once the GAN generates oranges well, the discriminator cannot even tell real from fake: at equilibrium \\(D^*(x) = \\tfrac{1}{2}\\).</p>\n<ul>\n<li><strong>A (true):</strong> the generator's goal is to learn the distribution of orange images, so that its samples look like them.</li>\n<li><strong>C (true in theory):</strong> at the optimum \\(p_G = p_{data}\\), the discriminator outputs ½ for every input, so its error converges to a constant (the value function reaches \\(-\\log 4\\)). In practice GAN losses often oscillate, which is the source of ambiguity here, but the textbook statement is that the game converges to this fixed point.</li>\n<li><strong>D (true):</strong> the generator models a distribution, not a list of training images, so it can produce new oranges it has never seen.</li>\n</ul>\n<p>Ambiguity: a candidate thinking about practical GAN training (non-convergence, oscillating losses) could choose C. One could also argue that a trained discriminator would score an apple as \"fake\", since it looks unlike the real data; but that is a side effect, not the task D is trained or guaranteed to do. We judge B more clearly false because it misstates what the discriminator is for, while C matches the theoretical result taught with GANs. No official key exists for this item.</p>",
      "mistakes": [
        "Thinking the discriminator is a class-versus-class classifier",
        "Believing a generator can only reproduce training images",
        "Choosing C from the practical observation that GAN losses oscillate, ignoring the theoretical equilibrium"
      ],
      "lessons": [
        "m10-l02"
      ]
    },
    "1400-093": {
      "correct": 0,
      "confidence": "medium",
      "keyPoints": [
        "GAN value: V(D, G) = E[log D(x)] + E[log(1 − D(G(z)))]; D maximises, G minimises",
        "Only the fake term depends on G, so G minimises (1/m)Σ log(1 − D(G(z⁽ᵏ⁾)))",
        "The composition is D(G(z)): the discriminator judges the generator's output",
        "−(1/m)Σ log D(G(z)) is the non-saturating alternative used in practice"
      ],
      "model": "<p><strong>A is correct.</strong> In the original GAN, the two networks play \\(\\min_G \\max_D \\; \\mathbb{E}_x[\\log D(x)] + \\mathbb{E}_z[\\log(1 - D(G(z)))]\\). The first term does not depend on G, so the quantity <em>minimised</em> during the generator step is exactly the minibatch average</p>\n\\[ L = \\frac{1}{m}\\sum_{k=1}^{m} \\log\\Big(1 - D\\big(G(z^{(k)})\\big)\\Big), \\]\n<p>which is what Goodfellow and colleagues' training algorithm descends. Minimising it makes \\(D(G(z))\\) approach 1, i.e. fools the discriminator.</p>\n<ul>\n<li><strong>B</strong>, \\(-\\tfrac{1}{m}\\sum \\log D(G(z))\\), is the <em>non-saturating</em> generator loss, proposed in the same paper as a practical substitute because it gives stronger gradients early in training. It is also minimised in practice, which makes the item ambiguous, but it is a heuristic replacement rather than the minimax loss itself. A question written from the standard formula expects A.</li>\n<li><strong>C and D</strong> compose the networks backwards: \\(G(D(z))\\) would feed noise to the discriminator and its scalar output to the generator, which has no meaning. Eliminate them first.</li>\n</ul>",
      "mistakes": [
        "Writing G(D(z)) instead of D(G(z))",
        "Thinking the generator maximises log(1 − D(G(z)))",
        "Not recognising the non-saturating loss as a variant of the same objective"
      ],
      "lessons": [
        "m10-l02"
      ]
    },
    "1401-094": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Optimal discriminator: D*(x) = p_data(x) / (p_data(x) + p_G(x)) is the probability of REAL",
        "D* = (1/100) / (1/100 + 2/100) = 1/3",
        "Probability judged generated = 1 − D* = 2/3"
      ],
      "model": "<p><strong>C (2/3) is correct.</strong> For a fixed generator the optimal discriminator is</p>\n\\[ D^*(x) = \\frac{p_{data}(x)}{p_{data}(x) + p_G(x)} = \\frac{1/100}{1/100 + 1/50} = \\frac{1/100}{1/100 + 2/100} = \\frac{1}{3}. \\]\n<p>\\(D^*(x)\\) is the probability that the sample is <em>real</em>. The question asks for the probability that the discriminator decides the sample was <em>generated</em>:</p>\n\\[ 1 - D^*(x) = \\frac{p_G(x)}{p_{data}(x) + p_G(x)} = \\frac{2/100}{3/100} = \\frac{2}{3}. \\]\n<p>Intuition: the generator produces this sample twice as often as the real data does, so given that we see it, the odds are 2 : 1 that it came from the generator.</p>\n<p><strong>Distractors.</strong> 1/3 (A) is \\(D^*\\) itself, the probability of real. 1/2 (B) is the equilibrium value when \\(p_G = p_{data}\\), which is not the case here. 1/4 (D) has no derivation from these numbers.</p>",
      "mistakes": [
        "Answering D* = 1/3 (probability real) when the question asks for generated",
        "Assuming the equilibrium value 1/2",
        "Swapping p_data and p_G in the formula"
      ],
      "lessons": [
        "m10-l02"
      ]
    },
    "1402-078": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "Interpolation happens in latent space, where the VAE has learned a smooth map of faces",
        "Encode each face separately to get two latent vectors",
        "Average (or mix) the latent vectors and pass the result to the decoder",
        "Averaging pixels, before or after the VAE, gives a ghostly double exposure"
      ],
      "model": "<p><strong>B is correct.</strong> A VAE learns a smooth latent space: nearby codes decode to similar, realistic faces, and the path between two codes passes through plausible faces. So the right procedure is: encode face A to \\(z_A\\), encode face B to \\(z_B\\), take the midpoint \\(\\tfrac{1}{2}(z_A + z_B)\\), and decode it. The output mixes features of both faces, like the figure (a face sharing the glasses and hair of one and features of the other).</p>\n<ul>\n<li><strong>A</strong> averages the images in pixel space first. The average of two faces is two superimposed half-transparent faces, which is not a face; the encoder maps it to an odd code.</li>\n<li><strong>C</strong> averages the two reconstructions: again a pixel-space average, giving the same double exposure (only slightly blurrier).</li>\n<li><strong>D</strong> averages a reconstruction with the other raw image: still pixel averaging, and asymmetric.</li>\n</ul>",
      "mistakes": [
        "Averaging in pixel space instead of latent space",
        "Thinking the decoder can 'repair' a pixel average into a face"
      ],
      "lessons": [
        "m10-l01"
      ]
    },
    "1403-072": {
      "correct": 1,
      "confidence": "medium",
      "keyPoints": [
        "Causal questions concern relations among variables (which variable affects which)",
        "DBSCAN is density-based clustering: it groups samples and models no relation among variables",
        "Trees and neural networks model input-output relations among variables and are used (with assumptions) in causal effect estimation",
        "No purely predictive method proves causation from observational data on its own"
      ],
      "model": "<p><strong>B (DBSCAN) is correct.</strong> DBSCAN is an unsupervised clustering algorithm: it groups <em>samples</em> (patients) that lie in dense regions of feature space. It produces cluster memberships and outliers, nothing about how one <em>variable</em> depends on another, so it cannot represent, let alone learn, causal relations among variables.</p>\n<ul>\n<li><strong>Decision trees</strong> represent how an outcome depends on variables through splits; tree-based methods (for example causal forests) are standard tools for estimating treatment effects.</li>\n<li><strong>A simple perceptron</strong> and a <strong>multi-layer network</strong> model a mapping from input variables to an output, and neural networks are used in causal effect estimation under explicit assumptions. The perceptron is weak (linear), but it still models relations between variables.</li>\n</ul>\n<p>Caveat: strictly, none of these methods learns causation from observational data without causal assumptions (a DAG, no unmeasured confounding). The question asks which is <em>unsuitable</em>, and the clustering method is the clear odd one out.</p>",
      "mistakes": [
        "Picking the simple perceptron because it is the 'weakest' model rather than the one that models no variable relations at all",
        "Assuming any supervised model automatically learns causation"
      ],
      "lessons": [
        "m10-l07"
      ]
    },
    "1403-076": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "An RL agent learns a policy: a mapping from the states (inputs) it observes to actions",
        "It learns how to respond so as to maximise long-term reward",
        "Classifying training data is supervised learning; RL has no labelled training set"
      ],
      "model": "<p><strong>B is correct.</strong> In reinforcement learning the agent observes a state, chooses an action, and receives a reward. What it learns is a <strong>policy</strong> \\(\\pi(a \\mid s)\\): how to respond to each input (state) so as to maximise expected discounted return.</p>\n<ul>\n<li><strong>A (how to search the environment):</strong> exploration is part of how the agent gathers experience, but it is a means, not what is learned. Search is a separate family of AI methods (BFS, A*) that plans with a known model.</li>\n<li><strong>C (how to classify training data):</strong> that is supervised learning.</li>\n<li><strong>D (how to collect new training data):</strong> the agent does generate experience by acting, but that is a by-product; the learned object is the decision rule.</li>\n</ul>",
      "mistakes": [
        "Confusing exploration (a means) with the policy (what is learned)",
        "Mixing RL with supervised classification"
      ],
      "lessons": [
        "m10-l04"
      ]
    },
    "1403-115": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "Systems biology studies molecules, genes, proteins and their interactions",
        "Protein structure prediction (AlphaFold) is the flagship deep-learning application",
        "Scheduling, record standardisation and billing are hospital operations, not systems biology"
      ],
      "model": "<p><strong>C (predicting protein structures) is correct.</strong> Systems biology models biological systems at the molecular level: genes, proteins, pathways and their interactions. Deep networks are used there for protein structure prediction (AlphaFold 2, 2021), protein-protein and drug-target interaction prediction, and gene-expression modelling.</p>\n<p>Patient scheduling (A), standardising medical records (B) and automating billing (D) are healthcare administration and informatics tasks. They may use AI, but they are not systems biology.</p>",
      "mistakes": [
        "Reading 'systems' as hospital information systems",
        "Not linking AlphaFold to systems biology"
      ],
      "lessons": [
        "m10-l07"
      ]
    },
    "1404-084": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Latent space plus noise feeds a Generator G that outputs generated fake samples",
        "Real samples and fake samples are switched into a Discriminator D",
        "'Is D correct?' feeds back to fine-tune both G and D: the adversarial loop of a GAN"
      ],
      "model": "<p><strong>A (GAN) is correct.</strong> The diagram has every hallmark of a generative adversarial network: a latent vector combined with noise enters a block labelled <em>G (Generator)</em>, which produces \"generated fake samples\"; a switch feeds either those or \"real samples\" to <em>D (Discriminator)</em>; the decision \"Is D correct?\" drives fine-tuning of both networks.</p>\n<ul>\n<li><strong>VAE (B)</strong> would show an encoder producing \\(\\mu\\) and \\(\\sigma\\), a sampled latent vector, and a decoder reconstructing the input; there is no discriminator and no real-versus-fake switch.</li>\n<li><strong>LSTM (C)</strong> is a recurrent cell with input, forget and output gates and a cell state.</li>\n<li><strong>CNN (D)</strong> is a stack of convolution and pooling layers ending in a classifier.</li>\n</ul>",
      "mistakes": [
        "Picking VAE because the diagram mentions a latent space",
        "Ignoring the explicit Generator and Discriminator labels"
      ],
      "lessons": [
        "m10-l02"
      ]
    },
    "1404-089": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "Contrastive learning shapes a representation space",
        "Positive pairs (same image under augmentation, or same patient or disease) are pulled together",
        "Negative pairs are pushed apart; the loss is typically InfoNCE",
        "It exploits unlabelled data rather than avoiding it"
      ],
      "model": "<p><strong>D is correct.</strong> The defining objective of contrastive learning is to make the representations of positive pairs similar and those of negative pairs dissimilar, usually with an InfoNCE loss over cosine similarities. The option's example (patients with the same disease as positives) is strictly <em>supervised</em> contrastive learning; in self-supervised versions such as SimCLR, positives are two augmentations of the same image. Either way, the goal described is the contrastive one.</p>\n<ul>\n<li><strong>A</strong> describes an ordinary supervised classifier with a softmax output.</li>\n<li><strong>B</strong> (fixed basis functions) describes classical transforms such as PCA or Fourier and wavelet bases, not learned contrastive representations.</li>\n<li><strong>C</strong> is the opposite of the point: contrastive learning is valued precisely because it can learn from unlabelled data.</li>\n</ul>",
      "mistakes": [
        "Thinking contrastive learning is a classifier that outputs disease probabilities",
        "Missing that its main benefit is learning from unlabelled data"
      ],
      "lessons": [
        "m10-l06"
      ]
    },
    "1404-095": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "Using a model pretrained on natural images as the starting point for medical images is transfer learning",
        "Reinforcement learning learns a policy from rewards through interaction",
        "Aligning parts of two images with a layer that attends to similar parts is attention",
        "Several losses for several goals is multi-task learning; a fixed step-by-step instruction to an LLM is prompt engineering"
      ],
      "model": "<p><strong>A is the incorrect statement.</strong> Starting from a model pretrained on general natural-image data and adapting it to specialised medical data is <strong>transfer learning</strong> (fine-tuning or linear probing), not reinforcement learning. Reinforcement learning is about an agent learning a policy from rewards it receives while acting in an environment; nothing of the sort happens here.</p>\n<ul>\n<li><strong>B (correct):</strong> a layer that, for each part of one image, focuses on the matching parts of another image is an attention mechanism (cross-attention).</li>\n<li><strong>C (correct):</strong> combining several loss functions so one model pursues several goals (image quality and classification accuracy) is multi-task learning.</li>\n<li><strong>D (correct):</strong> a fixed textual instruction that tells a language model to reason in a set order is prompt engineering (a chain-of-thought style prompt).</li>\n</ul>",
      "mistakes": [
        "Confusing transfer learning with reinforcement learning",
        "Thinking a prompt is a form of fine-tuning"
      ],
      "lessons": [
        "m10-l06"
      ]
    },
    "1404-097": {
      "correct": 2,
      "confidence": "high",
      "keyPoints": [
        "A compressive (undercomplete) autoencoder has a latent space smaller than the input",
        "The bottleneck forces it to keep the most salient features: a compact representation",
        "Noise corruption is applied to the input in a denoising autoencoder, not defined as the latent space",
        "Linear separability is not the reconstruction objective"
      ],
      "model": "<p><strong>C is correct.</strong> In a compressive autoencoder the encoder maps the input to a latent space of <em>lower</em> dimension, and the decoder must rebuild the input from it. The squeeze forces the code to keep the most salient features of the input: a compact representation.</p>\n<ul>\n<li><strong>A</strong> is the opposite: a latent space larger than the input is an overcomplete autoencoder, which is not compressive.</li>\n<li><strong>B</strong> describes the hidden space of a classifier or a kernel method. An autoencoder is trained to reconstruct, not to separate classes; linear separability may happen but is not its purpose.</li>\n<li><strong>D</strong> mixes up the denoising autoencoder, where noise corrupts the <em>input</em> during training. The latent space is not defined as a place where points are corrupted.</li>\n</ul>",
      "mistakes": [
        "Confusing compressive with overcomplete autoencoders",
        "Thinking the denoising noise is added in the latent space"
      ],
      "lessons": [
        "m10-l01"
      ]
    },
    "1404-113": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "The VAE encoder maps an image to the parameters (μ, σ) of a latent distribution",
        "That is a compressed latent distribution of the input",
        "Generating from noise and reconstructing are the decoder's jobs; real-versus-fake is a GAN discriminator"
      ],
      "model": "<p><strong>D is correct.</strong> The encoder of a variational autoencoder takes a medical image and outputs the mean and standard deviation of a Gaussian over a low-dimensional latent space. It learns a <em>compressed latent distribution</em> of the input, regularised by the KL term towards \\(\\mathcal{N}(0, I)\\).</p>\n<ul>\n<li><strong>A</strong> (generate new images from noise) is what the <em>decoder</em> does at sampling time.</li>\n<li><strong>B</strong> (reconstruct the input from the code) is also the decoder's job.</li>\n<li><strong>C</strong> (discriminate real from synthetic) is the discriminator of a GAN; a VAE has none.</li>\n</ul>",
      "mistakes": [
        "Swapping the roles of encoder and decoder",
        "Importing GAN vocabulary (discriminator) into a VAE"
      ],
      "lessons": [
        "m10-l01"
      ]
    },
    "1404-114": {
      "correct": 2,
      "confidence": "medium",
      "keyPoints": [
        "The generator takes a latent (noise) vector and outputs an image",
        "It is trained so that its outputs look real to the discriminator",
        "It learns the data distribution only implicitly; it does not estimate a probability density",
        "Distinguishing real from fake is the discriminator; encoding to a compressed space is an encoder"
      ],
      "model": "<p><strong>C is correct.</strong> The generator is a function \\(G(z)\\) that maps a latent vector sampled from simple noise to a synthetic brain MRI, trained until those images look real to the discriminator. That is exactly \"map a latent vector to a real-like image\".</p>\n<ul>\n<li><strong>A</strong> (distinguish real from fake) is the discriminator's task.</li>\n<li><strong>B</strong> (learn the probability distribution of real images) is close: by matching \\(p_G\\) to \\(p_{data}\\), the generator learns the distribution <em>implicitly</em>. But a GAN never learns or outputs an explicit probability distribution; it only learns to sample. Option C states precisely what the generator does, so it is the better answer. This is the item's main ambiguity.</li>\n<li><strong>D</strong> (encode images into a compressed space) describes an encoder (autoencoder or VAE); a standard GAN has no encoder.</li>\n</ul>",
      "mistakes": [
        "Choosing B because the GAN's overall goal is to match the data distribution",
        "Confusing the generator with the discriminator or with an encoder"
      ],
      "lessons": [
        "m10-l02"
      ]
    },
    "1404-115": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "RL learns policies (what action to take in each state) from rewards",
        "In personalised medicine the action is a treatment decision and the state is the patient's condition",
        "Deep RL can learn dynamic treatment policies, e.g. sepsis fluids and vasopressors",
        "Synthetic data (GAN, diffusion), cleaning records and compression are other tools"
      ],
      "model": "<p><strong>B is correct.</strong> Deep reinforcement learning combines RL (an agent learning a policy that maximises long-term reward) with deep networks that can read high-dimensional patient states. In personalised medicine the attraction is learning <em>optimal treatment policies</em>: which dose or intervention to choose for this patient now, given how similar patients' trajectories unfolded, as in RL studies of fluid and vasopressor dosing in sepsis.</p>\n<ul>\n<li><strong>A</strong> (synthetic patient data) is the job of generative models (GANs, VAEs, diffusion).</li>\n<li><strong>C</strong> (preprocess and clean records) is data engineering.</li>\n<li><strong>D</strong> (compress images) is the job of autoencoders or codecs.</li>\n</ul>",
      "mistakes": [
        "Attributing generative-model tasks to reinforcement learning"
      ],
      "lessons": [
        "m10-l04"
      ]
    }
  }
});
