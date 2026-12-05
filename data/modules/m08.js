AIM.registerModule({
  "id": "m08",
  "title": "Computer vision and imaging",
  "summary": "How computers see images: from classical filters, edges and histograms to convolutional neural networks, their parameter counts and output shapes, the landmark architectures, transfer learning, segmentation with U-Net, detection, Vision Transformers and radiomics. The exams ask the CNN arithmetic (output sizes, parameter counts, 1×1 convolutions, pooling, layer cost) almost every year, so those lessons are built around many fully worked numeric examples; the later lessons connect the methods to radiology, pathology, ophthalmology and dermatology.",
  "objectives": [
    "Compute the output size of a convolution or pooling layer from input size, kernel, stride and padding, including non-square kernels and unequal strides",
    "Count the trainable parameters of convolutional, 1×1, pooling, batch-normalisation and fully connected layers, and spot impossible answer options",
    "Explain what pooling and 1×1 convolutions change (height, width or channels) and rank layers by computational cost",
    "Describe LeNet, AlexNet, VGG, Inception, ResNet, DenseNet and EfficientNet by the one idea each introduced",
    "Choose a transfer-learning strategy (feature extraction or fine-tuning) for a small medical dataset",
    "Compute Dice and IoU for a segmentation or detection and convert one into the other",
    "Explain how a Vision Transformer turns an image into tokens, and count its patches",
    "Outline a radiomics pipeline and the main classical image-processing operations (filtering, edges, histogram equalisation, morphology, Fourier transform)",
    "Match an architecture to medical data: 3D CNN for volumes, multimodal fusion for images plus clinical data, CNN-LSTM for EEG or video, encoder-decoder for image-to-report generation"
  ],
  "lessons": [
    {
      "id": "m08-l01",
      "title": "Digital images and classical image processing",
      "minutes": 35,
      "topics": [
        "IMG-09"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Emphasis: foundation and further study. No past paper has yet asked classical image processing (topic IMG-09) directly, but it is prescribed, and the sliding weighted sum here is exactly what the CNN questions in the next three lessons test. What to recognise: a smoothing kernel has positive weights that sum to 1; an edge (derivative) kernel sums to 0; the median filter removes salt-and-pepper noise; histogram equalisation spreads crowded grey levels through the cumulative histogram; opening removes specks and closing fills holes; a low-pass filter blurs. Tiny example: Sobel x on a patch whose left two columns are 10 and right column is 50 gives 160, and on a flat patch 0. Common trap: swapping opening (erosion then dilation) and closing. Lab, 3 minutes: the Sobel exercise under the lab below.</p>\n</div>\n\n\n<p>Before neural networks, image analysis was done with hand-designed operations: smoothing, sharpening, edge detection, contrast stretching, shape clean-up. They are still inside every scanner console and preprocessing pipeline, and the very first layer of a trained CNN rediscovers many of them. This lesson gives you the vocabulary and the arithmetic.</p>\n\n<h2>An image is a grid of numbers</h2>\n<p>A grayscale image is a matrix: each <strong>pixel</strong> (picture element) holds one intensity, typically 0 (black) to 255 (white) for 8-bit images. A colour photograph has three channels (red, green, blue), so it is an array of size height × width × 3. A CT or MRI volume adds depth: its elements are <strong>voxels</strong>, and a CT voxel stores a Hounsfield unit (HU) value, roughly −1000 for air, 0 for water and +1000 or more for dense bone.</p>\n<div class=\"callout clinical\">\n<p>Windowing is image processing you already do. A CT \"brain window\" of width 80 and level 40 maps HU 0 to 80 onto the full black-to-white range, and everything outside is clipped. A \"lung window\" (width 1500, level −600) shows HU −1350 to +150. The data are the same; only the display mapping changes. Many imaging AI pipelines apply one or several windows before feeding the image to a network.</p>\n</div>\n\n<h2>Filtering: a small kernel slides over the image</h2>\n<p>A linear filter replaces every pixel with a weighted sum of its neighbourhood. The weights form a small matrix called a <span class=\"term\" data-term=\"Kernel\">kernel</span> (or mask). Sliding it across the image and computing the weighted sum at every position is <strong>convolution</strong> (strictly, image libraries and CNNs compute cross-correlation, which is convolution without flipping the kernel; for symmetric kernels they are identical).</p>\n<table class=\"data\">\n<thead><tr><th>Kernel</th><th>Weights (3×3)</th><th>Effect</th></tr></thead>\n<tbody>\n<tr><td>Box (mean) blur</td><td>all 1, divided by 9</td><td>Smooths, reduces noise, blurs edges</td></tr>\n<tr><td>Gaussian blur</td><td>[1 2 1; 2 4 2; 1 2 1] / 16</td><td>Smoother blur, centre-weighted; low-pass filter</td></tr>\n<tr><td>Sharpen</td><td>[0 −1 0; −1 5 −1; 0 −1 0]</td><td>Boosts the centre against its neighbours</td></tr>\n<tr><td>Sobel x</td><td>[−1 0 1; −2 0 2; −1 0 1]</td><td>Responds to vertical edges (horizontal intensity change)</td></tr>\n<tr><td>Sobel y</td><td>[−1 −2 −1; 0 0 0; 1 2 1]</td><td>Responds to horizontal edges</td></tr>\n<tr><td>Laplacian</td><td>[0 1 0; 1 −4 1; 0 1 0]</td><td>Second derivative: edges in all directions, very noise-sensitive</td></tr>\n</tbody>\n</table>\n<p>Two rules of thumb: <strong>smoothing kernels have positive weights that sum to 1</strong> (so a flat region keeps its brightness), and <strong>derivative (edge) kernels sum to 0</strong> (so a flat region gives 0).</p>\n\n<div class=\"callout example\">\n<p><strong>Worked example: Sobel on an edge.</strong> A 3×3 patch straddles the border between dark tissue (10) and bright tissue (50):</p>\n\\[ \\begin{bmatrix} 10 & 10 & 50 \\\\ 10 & 10 & 50 \\\\ 10 & 10 & 50 \\end{bmatrix} \\quad \\ast \\quad \\begin{bmatrix} -1 & 0 & 1 \\\\ -2 & 0 & 2 \\\\ -1 & 0 & 1 \\end{bmatrix} \\]\n<p>Multiply element by element and add: row 1 gives \\(-10 + 0 + 50 = 40\\), row 2 gives \\(-20 + 0 + 100 = 80\\), row 3 gives \\(40\\). Total \\(= 160\\): a strong response. On a uniform patch of 10s the result is \\(-10 - 20 - 10 + 10 + 20 + 10 = 0\\). The edge \"lights up\"; flat tissue goes dark.</p>\n<p><strong>Worked example: box blur.</strong> The same patch under the box blur: sum of the nine values \\(= 6 \\times 10 + 3 \\times 50 = 210\\), divided by 9 gives \\(23.3\\). The sharp 10-to-50 jump becomes a gradual ramp.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"convolution\" data-opts='{\"image\": \"xray\", \"kernel\": \"sobel-x\"}'></div>\n<p><strong>Try it (3 minutes).</strong> In the lab, set <strong>Synthetic grayscale image</strong> to <strong>Geometric edge</strong> (a diagonal border, 0.1 below it and 0.9 above it) and keep the <strong>Sobel x</strong> kernel. The readout under the maps shows the first window (row 0, column 0): sum(image × kernel) = 2.40000, that is 2.4. Switch the kernel preset to <strong>Sobel y</strong>: −2.40000, because a diagonal edge also changes intensity vertically, and brightness falls as you go down. The gradient magnitude is \\(\\sqrt{2.4^2 + 2.4^2} \\approx 3.39\\). Choose <strong>box blur</strong>: the first window becomes 0.36667 (\\(3.3/9\\)), a smooth ramp instead of a step. Finally choose <strong>Sobel x</strong> again and click a feature-map cell far from the diagonal (row 0, column 9): the sum is 0.00000, because a kernel whose weights sum to 0 gives 0 on a flat region. The lab image is synthetic, not a diagnostic image.</p>\n\n<h3>Non-linear filters</h3>\n<p>The <strong>median filter</strong> replaces a pixel by the median of its neighbourhood. It removes \"salt-and-pepper\" (impulse) noise while keeping edges sharp, which a mean filter cannot do. For the five values 12, 13, 255, 12, 14 (one corrupted pixel at 255) the mean is \\(306/5 = 61.2\\), badly pulled by the outlier, while the median is 13.</p>\n\n<h2>Edge detection</h2>\n<p>An edge is a place where intensity changes quickly, so edge detectors estimate the image gradient. With Sobel responses \\(G_x\\) and \\(G_y\\), the gradient magnitude is \\(\\sqrt{G_x^2 + G_y^2}\\) and its direction is \\(\\arctan(G_y / G_x)\\). The <strong>Canny</strong> detector is the classic full pipeline: Gaussian smoothing, gradient, non-maximum suppression (thin the edges to one pixel), then hysteresis thresholding with a high and a low threshold.</p>\n<div class=\"callout example\">\n<p>If \\(G_x = 160\\) and \\(G_y = 120\\) at a pixel, the magnitude is \\(\\sqrt{160^2 + 120^2} = \\sqrt{25600 + 14400} = \\sqrt{40000} = 200\\).</p>\n</div>\n\n<h2>Histogram equalisation</h2>\n<p>The <span class=\"term\" data-term=\"Histogram equalisation\">histogram</span> counts how many pixels have each intensity. A low-contrast image crowds its pixels into a narrow band. Histogram equalisation remaps intensities through the cumulative distribution so that the output uses the full range more evenly:</p>\n<div class=\"callout math\">\n\\[ s_k = \\operatorname{round}\\Big( (L - 1) \\sum_{j=0}^{k} p_j \\Big), \\qquad p_j = \\frac{n_j}{N} \\]\n<p>where \\(L\\) is the number of grey levels, \\(n_j\\) the count at level \\(j\\) and \\(N\\) the number of pixels. The mapping is monotonic (it never swaps the order of two intensities). <strong>CLAHE</strong> (contrast-limited adaptive histogram equalisation) does this in small tiles with a cap on amplification, and is common for chest X-rays and fundus photographs.</p>\n</div>\n<div class=\"callout example\">\n<p>A 16-pixel image with \\(L = 4\\) levels has counts 6, 6, 2, 2 at levels 0, 1, 2, 3 (dark-heavy). Cumulative fractions: \\(6/16 = 0.375\\), \\(12/16 = 0.75\\), \\(14/16 = 0.875\\), \\(16/16 = 1\\). Multiply by \\(L - 1 = 3\\): 1.125, 2.25, 2.625, 3, which round to <strong>1, 2, 3, 3</strong>. The two crowded dark levels move up and apart; the image is brighter and uses the top of the range.</p>\n</div>\n\n<h2>Morphology: operations on shapes</h2>\n<p>Morphological operations act on binary masks (or grey images) with a small <strong>structuring element</strong>:</p>\n<ul>\n<li><strong>Erosion</strong>: a pixel stays 1 only if the whole structuring element fits inside the object. Objects shrink; thin protrusions and specks vanish.</li>\n<li><strong>Dilation</strong>: a pixel becomes 1 if the element touches the object. Objects grow; small holes fill.</li>\n<li><strong>Opening</strong> = erosion then dilation: removes small bright specks and thin bridges while roughly keeping the size of large objects.</li>\n<li><strong>Closing</strong> = dilation then erosion: fills small holes and gaps.</li>\n</ul>\n<div class=\"callout clinical\">\n<p>Cleaning up a lung mask from a threshold: opening removes isolated noise pixels outside the lungs; closing fills the holes left by vessels inside them. Post-processing of AI segmentations often uses exactly these steps, plus \"keep the largest connected component\".</p>\n</div>\n\n<h2>The Fourier transform: images as frequencies</h2>\n<p>Any image can be written as a sum of sinusoidal patterns of different spatial frequencies. Low frequencies carry the slowly varying content (overall brightness, large structures); high frequencies carry edges, fine texture and noise. A <strong>low-pass filter</strong> keeps the low frequencies and blurs; a <strong>high-pass filter</strong> keeps the high ones and emphasises edges.</p>\n<div class=\"callout math\">\n<p><strong>Convolution theorem.</strong> Convolution in the image domain equals multiplication in the frequency domain: \\(\\mathcal{F}\\{f \\ast g\\} = \\mathcal{F}\\{f\\} \\cdot \\mathcal{F}\\{g\\}\\). This is why large blurs are often computed with the fast Fourier transform (FFT), whose cost grows as \\(N \\log N\\) for \\(N\\) pixels.</p>\n</div>\n<div class=\"callout clinical\">\n<p>MRI is acquired in the frequency domain: the raw data, called <strong>k-space</strong>, is the Fourier transform of the image, and the scanner reconstructs the image with an inverse FFT. The centre of k-space holds contrast; the periphery holds fine detail. Under-sampling k-space speeds up scans, and deep learning reconstruction is one of the most successful clinical uses of AI in MRI.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Do not mix up the two families: <strong>median</strong> filtering (non-linear) is the answer for salt-and-pepper noise, <strong>Gaussian</strong> smoothing for random (Gaussian) noise. And erosion followed by dilation is <em>opening</em>, not closing.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>No past paper has asked this topic directly yet. If it appears, expect definitional items: which kernel detects edges, what histogram equalisation does to contrast, which morphological operation fills holes, what a low-pass filter does. The arithmetic you need is the same weighted sum as a CNN layer, which the next lesson builds on.</p>\n</div>\n",
      "keyPoints": [
        "A grayscale image is an H × W matrix; colour adds 3 channels (H × W × 3); CT voxels store Hounsfield units",
        "Linear filtering = sliding a kernel and taking a weighted sum; smoothing kernels sum to 1, edge kernels sum to 0",
        "Sobel estimates the gradient; magnitude = √(Gx² + Gy²); Canny = smooth, gradient, non-maximum suppression, hysteresis",
        "Median filter removes salt-and-pepper noise and preserves edges; mean and Gaussian filters blur edges",
        "Histogram equalisation maps intensities through the cumulative histogram, s = round((L − 1) × CDF), to stretch contrast",
        "Opening = erosion then dilation (removes specks); closing = dilation then erosion (fills holes)",
        "Convolution in space = multiplication in frequency; MRI raw data (k-space) is the Fourier transform of the image"
      ],
      "videos": [
        {
          "id": "-LD9MxBUFQo",
          "note": "Linear filters, convolution and smoothing from first principles."
        },
        {
          "id": "tEzgtbnbXgQ",
          "note": "The Fourier transform of images; optional depth."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "A chest radiograph is corrupted by scattered single white and black pixels (salt-and-pepper noise). Which filter removes them best while keeping edges sharp?",
          "options": [
            "3×3 mean filter",
            "3×3 median filter",
            "Laplacian filter",
            "Histogram equalisation"
          ],
          "answer": 1,
          "explain": "The median ignores outliers, so an isolated 255 or 0 is replaced by a typical neighbour value and edges are not smeared. The mean is pulled by the outlier and blurs edges; the Laplacian amplifies noise; histogram equalisation changes contrast, not noise."
        },
        {
          "type": "numeric",
          "q": "Apply the Sobel x kernel [−1 0 1; −2 0 2; −1 0 1] to the patch [20 20 20; 20 20 20; 80 80 80] (a horizontal edge). What is the response?",
          "answer": 0,
          "tolerance": 0,
          "explain": "Each row is constant, so in every row \\(-a + a = 0\\) and \\(-2a + 2a = 0\\). Sobel x detects intensity change from left to right only; this edge runs horizontally, so Sobel y would respond instead (\\(-20 - 40 - 20 + 80 + 160 + 80 = 240\\))."
        },
        {
          "type": "tf",
          "q": "Closing (dilation followed by erosion) fills small holes in a binary mask.",
          "answer": true,
          "explain": "Dilation fills the holes, and the following erosion restores the outer boundary to about its original size. Opening is the reverse order and removes small specks."
        },
        {
          "type": "mcq",
          "q": "Which statement about the Fourier transform of an image is correct?",
          "options": [
            "Edges and noise live mainly in the low frequencies",
            "A low-pass filter sharpens an image",
            "Convolution in the image domain corresponds to multiplication in the frequency domain",
            "MRI k-space is the histogram of the image"
          ],
          "answer": 2,
          "explain": "That is the convolution theorem. Edges and noise are high-frequency; a low-pass filter blurs; k-space is the Fourier transform of the MR image, not its histogram."
        },
        {
          "type": "multi",
          "q": "Which of these kernels have weights that sum to zero? (choose all that apply)",
          "options": [
            "Gaussian blur",
            "Sobel x",
            "Laplacian",
            "Box blur"
          ],
          "answer": [
            1,
            2
          ],
          "explain": "Derivative (edge) kernels sum to 0, so flat regions give 0. Smoothing kernels sum to 1 so that the average brightness is preserved."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m08-l02",
      "title": "The convolution layer: kernels, stride, padding and output size",
      "minutes": 40,
      "topics": [
        "IMG-01"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Past questions taught here: 1401-073 (output shape with several filters), 1401-095 (rectangular input and kernel, then flatten), 1404-098 (a different stride in each dimension), 1400-095 (translation equivariance), and two English-section items on why CNNs suit images, 1404-101 and 1404-106. What to do: apply \\(n_{out} = \\lfloor (n + 2p - k)/s \\rfloor + 1\\) once for height and once for width, each with its own kernel size and stride; the output depth is the number of filters. Tiny example: a \\(32 \\times 32 \\times 3\\) input with five 3 × 3 filters, stride 1, no padding gives \\(32 - 3 + 1 = 30\\), so \\(30 \\times 30 \\times 5\\). Common traps: using the input depth as the output depth, dropping the +1, and pairing a kernel side with the wrong image side. Lab, 3 minutes: below.</p>\n</div>\n\n\n<p>A convolutional neural network (CNN) uses the same sliding weighted sum as the classical filters of the previous lesson, with one decisive difference: <strong>the kernel weights are learned from data</strong> instead of being designed by hand. This lesson covers what a convolution layer computes and how to find the size of its output, the calculation the exam asks most often.</p>\n\n<h2>Why convolution suits images</h2>\n<ul>\n<li><strong>Local connectivity.</strong> Each output value looks only at a small neighbourhood (the receptive field), because nearby pixels are the ones that form edges and textures.</li>\n<li><strong>Weight sharing.</strong> The same kernel is used at every position, so a feature detector learned in one corner works everywhere, and the number of parameters does not depend on image size.</li>\n<li><strong>Feature hierarchy.</strong> Stacking layers lets early layers detect edges and gradients, middle layers textures and parts, and deep layers whole structures (a nodule, a fracture line, a haemorrhage). The network learns its features directly from raw pixels; there is no manual feature engineering.</li>\n</ul>\n<div class=\"callout clinical\">\n<p>This mirrors the visual cortex that inspired it: V1 simple cells respond to oriented edges in small receptive fields, and later areas combine them into shapes and objects (Hubel and Wiesel's work was an explicit inspiration for early CNNs).</p>\n</div>\n\n<h2>What one convolution layer computes</h2>\n<p>The input is a volume of size \\(H \\times W \\times C_{in}\\) (height, width, channels). Each <strong>filter</strong> has size \\(k \\times k \\times C_{in}\\): it always spans <em>all</em> input channels. At each position it computes one number, the sum over all \\(k \\cdot k \\cdot C_{in}\\) products plus one bias. Sliding it over the input produces one 2-D <strong>feature map</strong>. A layer with \\(C_{out}\\) filters produces \\(C_{out}\\) feature maps, stacked as the output volume.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 230\" role=\"img\" aria-label=\"An input volume, one filter spanning all input channels, and the output volume whose depth equals the number of filters\">\n  <g fill=\"none\" stroke=\"currentColor\">\n    <rect x=\"30\" y=\"50\" width=\"140\" height=\"140\"/>\n    <rect x=\"40\" y=\"40\" width=\"140\" height=\"140\"/>\n    <rect x=\"50\" y=\"30\" width=\"140\" height=\"140\"/>\n  </g>\n  <rect x=\"50\" y=\"30\" width=\"42\" height=\"42\" fill=\"var(--accent)\" fill-opacity=\"0.25\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"110\" y=\"215\" text-anchor=\"middle\" font-size=\"13\">input H × W × C_in</text>\n  <g fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\">\n    <rect x=\"250\" y=\"95\" width=\"42\" height=\"42\"/>\n    <rect x=\"258\" y=\"87\" width=\"42\" height=\"42\"/>\n    <rect x=\"266\" y=\"79\" width=\"42\" height=\"42\"/>\n  </g>\n  <text x=\"280\" y=\"165\" text-anchor=\"middle\" font-size=\"13\">one filter</text>\n  <text x=\"280\" y=\"182\" text-anchor=\"middle\" font-size=\"13\">k × k × C_in</text>\n  <line x1=\"200\" y1=\"100\" x2=\"245\" y2=\"105\" stroke=\"currentColor\" marker-end=\"url(#m08a1)\"/>\n  <line x1=\"320\" y1=\"105\" x2=\"410\" y2=\"105\" stroke=\"currentColor\" marker-end=\"url(#m08a1)\"/>\n  <text x=\"365\" y=\"95\" text-anchor=\"middle\" font-size=\"12\">slide + sum + bias</text>\n  <g fill=\"none\" stroke=\"currentColor\">\n    <rect x=\"430\" y=\"70\" width=\"100\" height=\"100\"/>\n    <rect x=\"445\" y=\"60\" width=\"100\" height=\"100\"/>\n    <rect x=\"460\" y=\"50\" width=\"100\" height=\"100\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  </g>\n  <text x=\"500\" y=\"200\" text-anchor=\"middle\" font-size=\"13\">output H' × W' × C_out</text>\n  <text x=\"500\" y=\"217\" text-anchor=\"middle\" font-size=\"12\">(one map per filter)</text>\n  <defs><marker id=\"m08a1\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n</svg>\n<figcaption>Every filter is as deep as the input. The output depth is the number of filters, never the input depth.</figcaption>\n</figure>\n\n<h2>Stride and padding</h2>\n<p><strong>Stride</strong> \\(s\\) is the step between successive kernel positions; stride 2 skips every other position and roughly halves the output size. <strong>Padding</strong> \\(p\\) adds a border of (usually zero) pixels on each side so that the kernel can be centred on edge pixels. \"Valid\" convolution means no padding; \"same\" padding (with stride 1) chooses \\(p = (k - 1)/2\\) so that the output has the input's size.</p>\n\n<div class=\"callout math\">\n<p>For an input of size \\(n\\) along one dimension, kernel size \\(k\\), padding \\(p\\) and stride \\(s\\):</p>\n\\[ n_{out} = \\left\\lfloor \\frac{n + 2p - k}{s} \\right\\rfloor + 1 \\]\n<p>Apply it <strong>separately</strong> to height and width (each can have its own \\(k\\), \\(p\\) and \\(s\\)). The output depth is \\(C_{out}\\), the number of filters. The floor means a last partial window that does not fit is dropped.</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Example 1 (basic).</strong> Input \\(32 \\times 32 \\times 3\\), five 3×3 filters, stride 1, no padding: \\((32 - 3)/1 + 1 = 30\\). Output \\(30 \\times 30 \\times 5\\).</p>\n<p><strong>Example 2 (same padding).</strong> Same layer with \\(p = 1\\): \\((32 + 2 - 3)/1 + 1 = 32\\). Output \\(32 \\times 32 \\times 5\\): the spatial size is preserved.</p>\n<p><strong>Example 3 (stride 2).</strong> With \\(p = 1\\) and \\(s = 2\\): \\(\\lfloor (32 + 2 - 3)/2 \\rfloor + 1 = \\lfloor 15.5 \\rfloor + 1 = 16\\). Output \\(16 \\times 16 \\times 5\\).</p>\n<p><strong>Example 4 (a famous one).</strong> AlexNet's first layer: input 227 × 227 × 3, 96 filters of 11 × 11, stride 4, no padding: \\((227 - 11)/4 + 1 = 54 + 1 = 55\\). Output \\(55 \\times 55 \\times 96\\). ResNet's first layer: input 224, 7 × 7 kernel, stride 2, padding 3: \\(\\lfloor (224 + 6 - 7)/2 \\rfloor + 1 = 111 + 1 = 112\\).</p>\n<p><strong>Example 5 (non-square kernel, unequal strides).</strong> Input 100 × 60, one 5 × 3 kernel, stride 1 along rows and 2 along columns, no padding. Rows: \\((100 - 5)/1 + 1 = 96\\). Columns: \\(\\lfloor (60 - 3)/2 \\rfloor + 1 = \\lfloor 28.5 \\rfloor + 1 = 29\\). Output \\(96 \\times 29\\). Keep each dimension with its own kernel size and stride.</p>\n<p><strong>Example 6 (flatten the result).</strong> Input 12 × 15, kernel 3 × 3, stride 2, no padding. Rows: \\(\\lfloor 9/2 \\rfloor + 1 = 5\\); columns: \\(\\lfloor 12/2 \\rfloor + 1 = 7\\). Writing the rows of the 5 × 7 output one after another gives a vector of length \\(5 \\times 7 = 35\\).</p>\n<p><strong>Example 7 (depth comes from the filters).</strong> Input \\(20 \\times 20 \\times 3\\) with four 2 × 2 filters, stride 2, no padding: \\((20 - 2)/2 + 1 = 10\\), output \\(10 \\times 10 \\times 4\\). The 3 input channels are summed inside each filter and do not appear in the output shape. Whether the filters have a bias makes no difference to the shape.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"convolution\" data-opts='{\"image\": \"digit\", \"stride\": 2, \"padding\": \"valid\"}'></div>\n<p><strong>Try it (3 minutes).</strong> The lab convolves a 12 × 12 image with a 3 × 3 kernel. Predict each size before you change the control, then check the first line of the readout. Stride 1, valid: \\(\\lfloor (12 + 0 - 3)/1 \\rfloor + 1 = 10\\). Set <strong>Stride</strong> to 2: \\(\\lfloor 9/2 \\rfloor + 1 = 5\\), a 5 × 5 map, and the 2 × 2 pooling below it becomes 2 × 2 (the floor drops the fifth row and column). Set stride back to 1 and <strong>Padding</strong> to same: \\(\\lfloor (12 + 2 - 3)/1 \\rfloor + 1 = 12\\), the input size is kept. Same padding with stride 2: \\(\\lfloor 11/2 \\rfloor + 1 = 6\\).</p>\n\n<div class=\"callout exam\">\n<p>The exams ask the output size in three flavours: a square input with stride 2 and several filters (the output depth is the number of filters); a rectangular input with a rectangular kernel, then \"flatten the rows\" (multiply the two output sides); and different strides in the two directions (compute each dimension separately). In Persian stems, «with padding zero» usually means \"with padding 0\", that is, no padding. If the no-padding answer is among the options and the padded one is not, that settles it.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>Three classic slips: (1) using the number of <em>input</em> channels as the output depth; (2) forgetting the \"+1\"; (3) pairing the kernel's first dimension with the input's second dimension. Write the formula once for rows and once for columns before looking at the options.</p>\n</div>\n\n<h2>Equivariance and invariance</h2>\n<p>Because the same kernel is applied everywhere, shifting the input shifts the feature map by the same amount: convolution is <span class=\"term\" data-term=\"Translation equivariance\">translation equivariant</span>, \\(\\text{conv}(\\text{shift}(x)) = \\text{shift}(\\text{conv}(x))\\). Pooling and global average pooling then make the network's final output approximately <strong>translation invariant</strong> (the class does not change when the lesion moves). Convolution is <strong>not</strong> built to be invariant to rotation or scale: a kernel tuned to a vertical edge does not respond to a horizontal one, and a nodule twice as large activates different filters. Those robustness properties must be learned, usually with data augmentation (random rotations, flips, rescaling).</p>\n<div class=\"callout key\">\n<p>If an exam option set offers scale-, rotation- and translation-invariance for a CNN, translation is the one convolution provides by design (strictly, equivariance in the feature maps, which pooling turns into approximate invariance).</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: dilated convolution and receptive field</summary>\n<p>A <strong>dilated</strong> (atrous) convolution spreads the kernel taps apart with gaps of \\(d - 1\\) pixels, so a \\(k \\times k\\) kernel covers an effective size \\(k + (k - 1)(d - 1)\\): a 3 × 3 kernel with dilation 2 covers 5 × 5 with only 9 weights. Stacking \\(L\\) stride-1 layers of \\(k \\times k\\) kernels gives a receptive field of \\(L(k - 1) + 1\\): two 3 × 3 layers see 5 × 5, three see 7 × 7. Strides and pooling grow it much faster.</p>\n</details>\n",
      "keyPoints": [
        "Output size per dimension = floor((n + 2p − k) / s) + 1; apply it separately to height and width",
        "Each filter spans all input channels; the output depth equals the number of filters",
        "Same padding with stride 1: p = (k − 1)/2 keeps the size; valid means p = 0",
        "Weight sharing and local connectivity make convolution efficient; early layers learn edges, deep layers whole structures",
        "Convolution is translation equivariant; pooling gives approximate translation invariance; rotation and scale invariance are not built in",
        "A bias does not change the output shape; flattening an a × b × c output gives a vector of length a·b·c",
        "Two stacked 3 × 3 layers have a 5 × 5 receptive field, three have 7 × 7"
      ],
      "videos": [
        {
          "id": "HGwBXDKFk9I",
          "note": "StatQuest: filters, feature maps and pooling, gently."
        },
        {
          "id": "bNb2fEVKeEo",
          "note": "Stanford CS231n lecture 5: the convolution layer, stride, padding and output size in full."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Input 64 × 64 × 3, eight 5 × 5 filters, stride 1, padding 2. What is the output height?",
          "answer": 64,
          "tolerance": 0,
          "explain": "\\((64 + 4 - 5)/1 + 1 = 64\\). Padding 2 is \"same\" padding for a 5 × 5 kernel. The output is 64 × 64 × 8."
        },
        {
          "type": "mcq",
          "q": "Input 50 × 40, one 4 × 2 kernel, stride 2 in both directions, no padding. What is the output size?",
          "options": [
            "24 × 20",
            "23 × 20",
            "24 × 19",
            "25 × 20"
          ],
          "answer": 0,
          "explain": "Rows: \\(\\lfloor (50 - 4)/2 \\rfloor + 1 = 23 + 1 = 24\\). Columns: \\(\\lfloor (40 - 2)/2 \\rfloor + 1 = 19 + 1 = 20\\)."
        },
        {
          "type": "mcq",
          "q": "A 28 × 28 × 16 volume goes through a convolution layer with 32 filters of 3 × 3, stride 1 and same padding. What is the output shape?",
          "options": [
            "28 × 28 × 16",
            "26 × 26 × 32",
            "28 × 28 × 32",
            "28 × 28 × 48"
          ],
          "answer": 2,
          "explain": "Same padding keeps 28 × 28, and the depth equals the number of filters, 32."
        },
        {
          "type": "tf",
          "q": "A single convolution layer produces the same class score whether a lesion is upright or rotated by 90°.",
          "answer": false,
          "explain": "Convolution is translation equivariant, not rotation invariant. Rotation robustness has to be learned, usually through augmentation."
        },
        {
          "type": "numeric",
          "q": "Input 20 × 17, kernel 3 × 4, stride 2, no padding. The output rows are concatenated into one vector. How long is it?",
          "answer": 63,
          "tolerance": 0,
          "explain": "Rows \\(\\lfloor 17/2 \\rfloor + 1 = 9\\); columns \\(\\lfloor 13/2 \\rfloor + 1 = 7\\); \\(9 \\times 7 = 63\\)."
        }
      ],
      "examQuestions": [
        "1401-073",
        "1401-095",
        "1404-098",
        "1400-095",
        "1404-106"
      ]
    },
    {
      "id": "m08-l03",
      "title": "Counting the parameters of a CNN",
      "minutes": 40,
      "topics": [
        "IMG-01",
        "IMG-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> , asked in every year from 1400 to 1404. Past questions taught here: 1400-096 (which layer has the fewest parameters: pooling, 0), 1401-077 (the number of biases equals the number of output channels), 1403-093 (four \\(3 \\times 3 \\times 3\\) filters: 108 weights + 4 biases), 1404-099 (a small network drawn as a figure: Conv-2 has 2,064), and 1400-100 with 1402-099 (a 1 × 1 filter on 16 channels has 17). What to do: params \\(= (k_h k_w C_{in} + 1) \\times C_{out}\\); pooling, activations and flatten have 0. Tiny example: 16 filters of 3 × 3 on an RGB image: \\((27 + 1) \\times 16 = 448\\). Common trap: forgetting that every filter spans all input channels. Lab, 4 minutes: below.</p>\n</div>\n\n\n<p>\"How many trainable parameters does this layer have?\" has appeared in almost every past paper, sometimes as a direct count, sometimes as \"which statement is correct\" about what the count depends on. Once you know the one formula and the zero-parameter layers, these are among the safest marks on the exam.</p>\n\n<h2>The formula</h2>\n<div class=\"callout math\">\n<p><strong>Convolution layer</strong> with \\(C_{out}\\) filters of size \\(k_h \\times k_w\\) on an input with \\(C_{in}\\) channels:</p>\n\\[ \\text{params} = \\underbrace{(k_h \\cdot k_w \\cdot C_{in}}_{\\text{weights per filter}} + \\underbrace{1}_{\\text{bias}}) \\times C_{out} \\]\n<p>Weights alone: \\(k_h k_w C_{in} C_{out}\\). Biases: exactly \\(C_{out}\\), one per filter (= one per output channel).</p>\n<p><strong>Fully connected (dense) layer</strong> from \\(n_{in}\\) to \\(n_{out}\\) units: \\((n_{in} + 1) \\times n_{out}\\).</p>\n<p><strong>No trainable parameters:</strong> max pooling, average pooling, global average pooling, ReLU and other activations, flatten, dropout.</p>\n<p><strong>Batch normalisation:</strong> 2 trainable parameters per channel (scale \\(\\gamma\\) and shift \\(\\beta\\)), plus 2 non-trainable running statistics (mean and variance) per channel.</p>\n</div>\n\n<div class=\"callout key\">\n<p>The parameter count of a convolution layer depends on the kernel size, the input depth and the number of filters. It does <strong>not</strong> depend on the input's height and width, the stride or the padding. Those change the output <em>size</em> and the amount of computation, not the number of weights.</p>\n</div>\n\n<h2>Worked examples</h2>\n<div class=\"callout example\">\n<p><strong>Example 1 (colour input).</strong> Input \\(32 \\times 32 \\times 3\\), 16 filters of 3 × 3. Each filter: \\(3 \\times 3 \\times 3 = 27\\) weights + 1 bias = 28. Layer: \\(28 \\times 16 = 448\\) parameters (432 weights + 16 biases).</p>\n<p><strong>Example 2 (the next layer).</strong> 32 filters of 3 × 3 on that 16-channel output: \\((3 \\times 3 \\times 16 + 1) \\times 32 = 145 \\times 32 = 4{,}640\\). The input depth is now 16 because the previous layer had 16 filters.</p>\n<p><strong>Example 3 (grayscale).</strong> Ten 3 × 3 filters on a grayscale (1-channel) image: \\((9 + 1) \\times 10 = 100\\). Eight 5 × 5 filters: \\((25 + 1) \\times 8 = 208\\).</p>\n<p><strong>Example 4 (AlexNet conv1).</strong> 96 filters of \\(11 \\times 11 \\times 3\\): \\((363 + 1) \\times 96 = 34{,}944\\).</p>\n<p><strong>Example 5 (a 1 × 1 filter).</strong> On an input with 32 channels, one 1 × 1 filter is really a \\(1 \\times 1 \\times 32\\) filter: 32 weights + 1 bias = 33. The input's height and width (whatever they are) are irrelevant.</p>\n<p><strong>Example 6 (dense layers dominate).</strong> VGG-16 flattens a \\(7 \\times 7 \\times 512 = 25{,}088\\)-value volume into a 4,096-unit dense layer: \\((25{,}088 + 1) \\times 4{,}096 = 102{,}764{,}544\\) parameters, about three quarters of the network's roughly 138 million in one layer.</p>\n<p><strong>Example 7 (stride does not matter).</strong> Four \\(3 \\times 3 \\times 3\\) filters on a \\(5 \\times 5 \\times 3\\) image have \\(3 \\cdot 3 \\cdot 3 \\cdot 4 = 108\\) weights and 4 biases (112 in total), whether the stride is 1 (output 3 × 3 × 4) or 2 (output 2 × 2 × 4).</p>\n</div>\n\n<h2>A whole small network, layer by layer</h2>\n<p>A LeNet-style network for 28 × 28 grayscale images. Shapes use the output-size formula from the previous lesson.</p>\n<table class=\"data\">\n<thead><tr><th>Layer</th><th>Output shape</th><th class=\"num\">Parameters</th><th>Working</th></tr></thead>\n<tbody>\n<tr><td>Input</td><td>28 × 28 × 1</td><td class=\"num\">0</td><td></td></tr>\n<tr><td>Conv, 6 filters 5 × 5, s 1, p 0</td><td>24 × 24 × 6</td><td class=\"num\">156</td><td>(5·5·1 + 1) × 6</td></tr>\n<tr><td>Max pool 2 × 2, s 2</td><td>12 × 12 × 6</td><td class=\"num\">0</td><td>no weights</td></tr>\n<tr><td>Conv, 16 filters 5 × 5, s 1, p 0</td><td>8 × 8 × 16</td><td class=\"num\">2,416</td><td>(5·5·6 + 1) × 16 = 151 × 16</td></tr>\n<tr><td>Max pool 2 × 2, s 2</td><td>4 × 4 × 16</td><td class=\"num\">0</td><td></td></tr>\n<tr><td>Flatten</td><td>256</td><td class=\"num\">0</td><td>4 · 4 · 16</td></tr>\n<tr><td>Dense 256 → 10</td><td>10</td><td class=\"num\">2,570</td><td>(256 + 1) × 10</td></tr>\n<tr><th>Total</th><td></td><td class=\"num\"><strong>5,142</strong></td><td></td></tr>\n</tbody>\n</table>\n<div class=\"widget\" data-widget=\"cnn-pipeline\" data-opts='{\"input\": [28, 28, 1]}'></div>\n<p><strong>Try it (4 minutes).</strong> Rebuild the table above in the lab. Set <strong>Image height</strong> and <strong>Image width</strong> to 28 and keep 1 input channel. Convolution 1: Filters 6, Kernel size 5, Padding valid, pooling ticked. Convolution 2: Filters 16, Kernel size 5, Padding valid, pooling ticked. Output classes 10. Expected: Conv 1 has 156 parameters (output 24 × 24 × 6), Conv 2 has 2,416 (8 × 8 × 16), flatten 256, dense 2,570, total 5,142. Now set <strong>Input channels</strong> to 3: only Conv 1 changes, to \\((75 + 1) \\times 6 = 456\\) (total 5,442). Set channels back to 1 and untick pooling after layer 2: the flatten length becomes \\(8 \\times 8 \\times 16 = 1{,}024\\) and the dense layer jumps to 10,250 (total 12,822). That is why pooling, or global average pooling, keeps classifier heads small.</p>\n\n<div class=\"callout example\">\n<p><strong>Why weight sharing matters.</strong> The first convolution above maps 784 input pixels to \\(24 \\times 24 \\times 6 = 3{,}456\\) outputs with 156 parameters. A fully connected layer making the same 3,456 outputs from 784 inputs would need \\(784 \\times 3{,}456 = 2{,}709{,}504\\) weights (plus 3,456 biases), more than 17,000 times as many.</p>\n</div>\n\n<h2>Sanity checks that eliminate options fast</h2>\n<ul>\n<li>A convolution layer's total (with biases) is \\(C_{out}(k_h k_w C_{in} + 1)\\), so it must be a <strong>multiple of the number of filters</strong>. For 8 filters of 5 × 5, the possible totals are \\(8 \\times (25 C_{in} + 1) = 208, 408, 608, \\dots\\) for \\(C_{in} = 1, 2, 3, \\dots\\); a claimed 216 is impossible for any input depth.</li>\n<li>A flattened volume of size \\(H \\times W \\times C\\) must be a <strong>multiple of \\(C\\)</strong>. After a layer with 16 filters, a flatten length of 206 is impossible (206 / 16 is not a whole number).</li>\n<li>Any option giving a pooling layer trainable parameters is wrong.</li>\n<li>If the question says \"excluding bias\", count only \\(k_h k_w C_{in} C_{out}\\); if an answer adds \\(C_{out}\\), it has included the biases.</li>\n</ul>\n\n<div class=\"callout exam\">\n<p>Patterns from the past papers: \"which layer has the fewest parameters\" (a pooling layer, with 0, beats any conv or dense layer); \"the number of biases equals the number of output channels\" (true); \"parameters depend on stride / padding / input size\" (false); \"a 1 × 1 filter on an \\(H \\times W \\times C\\) input has \\(C + 1\\) parameters\" (true, not 1, not 2, not \\(H W + 1\\)); and a full small network drawn as a figure, where you count each layer and check flatten sizes. For a figure question, compute every layer's output shape in a table like the one above before reading the options.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>The most common error is forgetting that a filter extends through all input channels: a \"3 × 3 filter\" on an RGB image has 27 weights, not 9, and on a 64-channel feature map it has 576. The second most common is multiplying by the output height and width: weights are shared across positions, so they are counted once.</p>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: depthwise separable convolution (MobileNet, EfficientNet)</summary>\n<p>A standard 3 × 3 convolution from 64 to 128 channels has \\(9 \\times 64 \\times 128 = 73{,}728\\) weights. A <strong>depthwise separable</strong> convolution splits it into a depthwise step (one 3 × 3 kernel per input channel: \\(9 \\times 64 = 576\\) weights) and a pointwise 1 × 1 step mixing channels (\\(64 \\times 128 = 8{,}192\\)): 8,768 weights in total, about 8.4 times fewer. Mobile and efficient architectures are built from these blocks.</p>\n</details>\n",
      "keyPoints": [
        "Conv params = (k_h · k_w · C_in + 1) × C_out; weights only: k_h k_w C_in C_out; biases = C_out",
        "Dense params = (n_in + 1) × n_out",
        "Pooling, activations, flatten and dropout have 0 trainable parameters; batch norm has 2 per channel (γ, β)",
        "Parameter count is independent of input height and width, stride and padding",
        "A 1 × 1 filter on an H × W × C input has C weights + 1 bias",
        "A conv layer's total must be a multiple of its number of filters; a flatten length must be a multiple of the channel count",
        "In classic CNNs (VGG, AlexNet) most parameters sit in the first fully connected layer"
      ],
      "videos": [
        {
          "id": "bNb2fEVKeEo",
          "note": "CS231n lecture 5: the parameter-count examples (around the middle of the lecture)."
        },
        {
          "id": "HGwBXDKFk9I",
          "note": "Revisit if the idea of a filter spanning channels is still shaky."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A convolution layer has 64 filters of size 3 × 3 and its input has 32 channels. How many trainable parameters does it have, including biases?",
          "answer": 18496,
          "tolerance": 0,
          "explain": "\\((3 \\times 3 \\times 32 + 1) \\times 64 = 289 \\times 64 = 18{,}496\\)."
        },
        {
          "type": "mcq",
          "q": "For a grayscale image, which layer has the fewest trainable parameters?",
          "options": [
            "Conv with 4 filters of 3 × 3",
            "Conv with 2 filters of 5 × 5",
            "Max pooling 2 × 2, stride 2",
            "Dense from 5 units to 3"
          ],
          "answer": 2,
          "explain": "Pooling has no weights: 0. The others: \\((9 + 1) \\times 4 = 40\\), \\((25 + 1) \\times 2 = 52\\), \\((5 + 1) \\times 3 = 18\\)."
        },
        {
          "type": "multi",
          "q": "Which of these change the number of trainable parameters in a convolution layer? (choose all that apply)",
          "options": [
            "Number of filters",
            "Stride",
            "Kernel size",
            "Number of input channels",
            "Zero padding",
            "Input height and width"
          ],
          "answer": [
            0,
            2,
            3
          ],
          "explain": "Params \\(= (k_h k_w C_{in} + 1) C_{out}\\). Stride, padding and the input's spatial size change only the output size and the computation."
        },
        {
          "type": "numeric",
          "q": "How many trainable parameters (weights + bias) does one 1 × 1 filter have on a 56 × 56 × 128 input?",
          "answer": 129,
          "tolerance": 0,
          "explain": "It is a \\(1 \\times 1 \\times 128\\) filter: 128 weights + 1 bias = 129."
        },
        {
          "type": "tf",
          "q": "A batch normalisation layer after a 64-channel convolution adds 128 trainable parameters.",
          "answer": true,
          "explain": "One \\(\\gamma\\) and one \\(\\beta\\) per channel: \\(2 \\times 64 = 128\\). The running mean and variance (another 128 numbers) are stored but not trained by gradient descent."
        }
      ],
      "examQuestions": [
        "1400-096",
        "1401-077",
        "1403-093",
        "1404-099",
        "1400-100",
        "1402-099"
      ]
    },
    {
      "id": "m08-l04",
      "title": "Pooling, 1×1 convolutions and the cost of each layer",
      "minutes": 35,
      "topics": [
        "IMG-01",
        "IMG-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Past questions taught here: 1401-084 (what a 1 × 1 convolution and a pooling layer can change), 1400-089 and 1401-089 (which layer runs fastest: max pooling), 1403-096 and 1404-108 (the main role of pooling: shrink the spatial size step by step, and so the computation), and 1404-096 (a NOT-correct item whose true statement B describes max pooling; its full guide is in the neural-networks course). What to remember: <strong>1 × 1 convolution changes channels; pooling changes height and width</strong>, and pooling has no parameters. Tiny example: \\(56 \\times 56 \\times 64\\) through 2 × 2 max pooling with stride 2 gives \\(28 \\times 28 \\times 64\\). Common trap: an option saying pooling reduces the channel count. Lab, 2 minutes: below.</p>\n</div>\n\n\n<p>Three short, recurring exam themes live here: what pooling is for, what a 1 × 1 convolution can and cannot change, and which layer is cheapest to run.</p>\n\n<h2>Pooling</h2>\n<p>A pooling layer slides a window (typically 2 × 2 with stride 2) over each feature map <strong>separately</strong> and summarises it: <strong>max pooling</strong> keeps the largest value, <strong>average pooling</strong> the mean. The same output-size formula applies, \\(\\lfloor (n + 2p - k)/s \\rfloor + 1\\), but the number of channels never changes, and there are no weights to learn.</p>\n<div class=\"callout example\">\n<p>Pool the 4 × 4 feature map below with 2 × 2 windows, stride 2:</p>\n\\[ \\begin{bmatrix} 1 & 3 & 2 & 0 \\\\ 4 & 6 & 1 & 2 \\\\ 0 & 2 & 5 & 7 \\\\ 1 & 1 & 3 & 8 \\end{bmatrix} \\;\\xrightarrow{\\text{max}}\\; \\begin{bmatrix} 6 & 2 \\\\ 2 & 8 \\end{bmatrix} \\qquad \\xrightarrow{\\text{average}}\\; \\begin{bmatrix} 3.5 & 1.25 \\\\ 1 & 5.75 \\end{bmatrix} \\]\n<p>Top-left window: 1, 3, 4, 6, so max 6 and mean \\(14/4 = 3.5\\). Bottom-right: 5, 7, 3, 8, so max 8 and mean \\(23/4 = 5.75\\). A \\(56 \\times 56 \\times 64\\) volume becomes \\(28 \\times 28 \\times 64\\): four times fewer values, same depth.</p>\n</div>\n<p>Why pool?</p>\n<ul>\n<li><strong>Reduce the spatial dimensions step by step</strong>, which cuts computation and memory in every later layer and the parameter count of the first dense layer.</li>\n<li><strong>Enlarge the receptive field</strong> of later layers, so they see more context.</li>\n<li><strong>Add a little translation invariance</strong>: a feature that moves by one pixel within a window gives the same max.</li>\n<li>Some resistance to overfitting, as a side effect of having fewer values downstream.</li>\n</ul>\n<p>Pooling does <em>not</em> add non-linearity in the sense activations do (that is ReLU's job), does not normalise data (batch norm), does not add parameters or depth, and does not make the final classification (the dense/softmax head does).</p>\n<div class=\"callout example\">\n<p><strong>Global average pooling (GAP)</strong> averages each whole feature map to one number: \\(7 \\times 7 \\times 512 \\rightarrow 512\\). A 1,000-class head after GAP needs \\((512 + 1) \\times 1{,}000 = 513{,}000\\) parameters; after flattening instead it would need \\((25{,}088 + 1) \\times 1{,}000 = 25{,}089{,}000\\). GAP (from Network in Network, used by GoogLeNet and ResNet) is the reason modern CNNs are so much smaller than VGG.</p>\n</div>\n\n<h2>1 × 1 convolutions</h2>\n<p>A 1 × 1 convolution looks at one pixel position at a time, across all channels: each filter computes a weighted sum of the \\(C_{in}\\) channel values at that pixel. It is a small dense layer applied identically at every position. With stride 1 and no padding, height and width are unchanged; the output depth equals the number of 1 × 1 filters.</p>\n<table class=\"data\">\n<thead><tr><th>Operation (stride 1 for conv, no padding)</th><th>Height and width</th><th>Channels</th><th>Parameters</th></tr></thead>\n<tbody>\n<tr><td>1 × 1 convolution</td><td>unchanged</td><td>changed to the number of filters (reduce or increase)</td><td>\\((C_{in} + 1) C_{out}\\)</td></tr>\n<tr><td>Max or average pooling 2 × 2, stride 2</td><td>halved</td><td>unchanged</td><td>0</td></tr>\n<tr><td>Global average pooling</td><td>to 1 × 1</td><td>unchanged</td><td>0</td></tr>\n</tbody>\n</table>\n<div class=\"callout key\">\n<p><strong>1 × 1 conv changes channels; pooling changes height and width.</strong> Memorise that pair: it answers a whole family of questions.</p>\n</div>\n<div class=\"callout example\">\n<p><strong>Example 1.</strong> \\(28 \\times 28 \\times 192\\) through 32 filters of 1 × 1: output \\(28 \\times 28 \\times 32\\), parameters \\((192 + 1) \\times 32 = 6{,}176\\).</p>\n<p><strong>Example 2 (the Inception bottleneck).</strong> Going from \\(28 \\times 28 \\times 192\\) to \\(28 \\times 28 \\times 32\\) with 5 × 5 convolutions (same padding) costs \\(28 \\cdot 28 \\cdot 32 \\times (5 \\cdot 5 \\cdot 192) = 120{,}422{,}400\\) multiplications. First squeezing to 16 channels with 1 × 1 filters costs \\(28 \\cdot 28 \\cdot 16 \\times 192 = 2{,}408{,}448\\), then the 5 × 5 convolution on 16 channels costs \\(28 \\cdot 28 \\cdot 32 \\times (5 \\cdot 5 \\cdot 16) = 10{,}035{,}200\\): about 12.4 million in total, roughly ten times cheaper.</p>\n<p><strong>Example 3 (the ResNet bottleneck).</strong> A 3 × 3 convolution from 256 to 256 channels has \\(9 \\times 256 \\times 256 = 589{,}824\\) weights. The bottleneck block 1 × 1 (256→64), 3 × 3 (64→64), 1 × 1 (64→256) has \\(16{,}384 + 36{,}864 + 16{,}384 = 69{,}632\\), about 8.5 times fewer.</p>\n</div>\n\n<h2>How expensive is each layer to run?</h2>\n<div class=\"callout math\">\n<p>Multiplications in a convolution layer:</p>\n\\[ \\underbrace{H_{out} \\cdot W_{out} \\cdot C_{out}}_{\\text{output values}} \\times \\underbrace{k_h \\cdot k_w \\cdot C_{in}}_{\\text{multiplications per value}} \\]\n<p>Pooling with a \\(k \\times k\\) window: about \\(k^2 - 1\\) comparisons (max) or \\(k^2 - 1\\) additions plus one division (average) per output value. Batch normalisation at inference: one multiply and one add per element of its (full-size) input; in training it must also compute the batch mean and variance.</p>\n</div>\n<div class=\"callout example\">\n<p>For a \\(56 \\times 56 \\times 64\\) input (200,704 values):</p>\n<table class=\"data\">\n<thead><tr><th>Layer</th><th class=\"num\">Approximate operations</th></tr></thead>\n<tbody>\n<tr><td>3 × 3 conv, 64 → 64, same padding</td><td class=\"num\">\\(56 \\cdot 56 \\cdot 64 \\times 576 = 115{,}605{,}504\\) multiplications</td></tr>\n<tr><td>Batch normalisation (inference)</td><td class=\"num\">\\(200{,}704 \\times 2 = 401{,}408\\)</td></tr>\n<tr><td>2 × 2 average pooling, stride 2</td><td class=\"num\">\\(50{,}176\\) outputs × (3 additions + 1 division) = 200,704</td></tr>\n<tr><td>2 × 2 max pooling, stride 2</td><td class=\"num\">\\(50{,}176 \\times 3\\) comparisons = 150,528</td></tr>\n</tbody>\n</table>\n<p>The convolution is hundreds of times more expensive than the rest; max pooling, which only compares, is the cheapest.</p>\n</div>\n<div class=\"callout exam\">\n<p>\"Which layer runs fastest?\" with options convolution, max pooling, average pooling and batch normalisation: the intended answer is <strong>max pooling</strong> (no parameters, no multiplications, only comparisons on a window, and its output is smaller than its input). In practice on a GPU both pooling layers are limited by memory traffic rather than arithmetic and run in similar time, but by operation count max pooling wins. \"The main purpose of pooling\" is to <strong>reduce the spatial dimensions</strong>, and therefore the computational cost.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Pooling never reduces the number of channels, and a 1 × 1 convolution with stride 1 never reduces height or width. An option saying \"max pooling can reduce h, w and c\" or \"1 × 1 convolution can reduce h, w and c\" is wrong.</p>\n</div>\n<div class=\"widget\" data-widget=\"convolution\" data-opts='{\"image\": \"xray\", \"pool\": \"max\"}'></div>\n<p><strong>Try it (2 minutes).</strong> Keep the lab's defaults (digit-like image, Sobel x, stride 1, valid). The feature map is 10 × 10 and the pooled map 5 × 5: height and width halve, and there is still one map, so pooling never touches the channel count. Click the four feature-map cells in the top-left 2 × 2 block (rows 0 and 1, columns 0 and 1); the readout shows 0.00000, 0.85000, 0.00000 and 2.55000. Max pooling keeps 2.55; average pooling gives \\((0 + 0.85 + 0 + 2.55)/4 = 0.85\\). Switch <strong>2 × 2 pooling</strong> between max and average and compare the top-left pooled square: max keeps the strongest edge response, average dilutes it.</p>\n",
      "keyPoints": [
        "Pooling works on each channel separately: it shrinks height and width, never the number of channels, and has 0 parameters",
        "Main purpose of pooling: reduce spatial dimensions (and hence computation), enlarge the receptive field, add some translation invariance",
        "A 1 × 1 convolution (stride 1) keeps height and width and changes the channel count to the number of filters",
        "1 × 1 bottlenecks (Inception, ResNet) cut computation and parameters about ten-fold",
        "Conv multiplications = H_out · W_out · C_out × k_h · k_w · C_in",
        "Cost ranking for one layer: convolution ≫ batch norm > average pooling > max pooling",
        "Global average pooling turns H × W × C into C values and removes the huge flatten-to-dense layer"
      ],
      "videos": [
        {
          "id": "HGwBXDKFk9I",
          "note": "Pooling is shown in the second half."
        },
        {
          "id": "bNb2fEVKeEo",
          "note": "CS231n: pooling layers and why they are used."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "An input of size \\(h \\times w \\times c\\) passes through a convolution with 1 × 1 filters, stride 1, no padding. Which is correct?",
          "options": [
            "It can reduce h and w but not c",
            "It can reduce c but not h and w",
            "It can reduce h, w and c",
            "It cannot change any dimension"
          ],
          "answer": 1,
          "explain": "Height and width stay \\((h - 1)/1 + 1 = h\\). The depth becomes the number of filters, so choosing fewer filters than \\(c\\) reduces it."
        },
        {
          "type": "numeric",
          "q": "A 2 × 2 max pooling layer with stride 2 is applied to a 64 × 64 × 32 volume. How many values does the output contain?",
          "answer": 32768,
          "tolerance": 0,
          "explain": "Output \\(32 \\times 32 \\times 32 = 32{,}768\\) values; the 32 channels are unchanged."
        },
        {
          "type": "mcq",
          "q": "What is the main role of pooling layers in a CNN classifier?",
          "options": [
            "Introduce non-linearity",
            "Reduce the spatial dimensions step by step",
            "Make the final class decision",
            "Normalise the activations"
          ],
          "answer": 1,
          "explain": "Pooling downsamples height and width. Non-linearity comes from activations, normalisation from batch norm, and the decision from the dense/softmax head."
        },
        {
          "type": "numeric",
          "q": "How many multiplications does a 3 × 3 convolution with 8 filters perform on a 10 × 10 × 4 input with stride 1 and no padding? (ignore biases)",
          "answer": 18432,
          "tolerance": 0,
          "explain": "Output side \\((10 - 3)/1 + 1 = 8\\), so the output is \\(8 \\times 8 \\times 8 = 512\\) values, each needing \\(3 \\cdot 3 \\cdot 4 = 36\\) multiplications: \\(512 \\times 36 = 18{,}432\\)."
        },
        {
          "type": "tf",
          "q": "Max pooling has trainable parameters that decide which value in each window is kept.",
          "answer": false,
          "explain": "The max is a fixed operation; pooling has no trainable parameters."
        }
      ],
      "examQuestions": [
        "1401-084",
        "1403-096",
        "1404-108",
        "1400-089",
        "1401-089",
        "1404-096"
      ]
    },
    {
      "id": "m08-l05",
      "title": "Landmark CNN architectures: LeNet to EfficientNet",
      "minutes": 35,
      "topics": [
        "IMG-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> for 1404-100 and 1403-095, foundation for the rest. Past questions taught here: 1404-100 (which statement is NOT correct about ResNet skips, cross-entropy, U-Net-style skips and multi-head attention) and 1403-095 (the last-layer activation of a multiclass image classifier: softmax; its full guide is in the neural-networks course). What to recognise: each landmark network by its one idea (table below). Tiny example: a residual block outputs \\(y = F(x) + x\\), so \\(\\partial y / \\partial x = \\partial F / \\partial x + 1\\) and the gradient cannot vanish through the skip. Common traps: multi-head attention <em>concatenates</em> its heads (it does not average them); ResNet adds, DenseNet and U-Net concatenate. No lab: learn the table.</p>\n</div>\n\n\n<p>Each famous architecture is remembered for one idea. Learn the idea, and the year roughly, and you can answer nearly any \"which network introduced...\" question. Most medical imaging papers still use one of these as a backbone.</p>\n\n<table class=\"data\">\n<thead><tr><th>Network (year)</th><th>Key idea</th><th>Remember</th></tr></thead>\n<tbody>\n<tr><td>LeNet-5 (1998)</td><td>Conv → pool → conv → pool → dense, trained end to end with backpropagation</td><td>Handwritten digits; about 60 thousand parameters; tanh and average pooling (\"subsampling\")</td></tr>\n<tr><td>AlexNet (2012)</td><td>A deep CNN trained on GPUs with ReLU, dropout and data augmentation</td><td>Won ImageNet 2012 by a wide margin (top-5 error about 15% against about 26%); about 60 million parameters; 5 conv + 3 dense layers</td></tr>\n<tr><td>VGG (2014)</td><td>Only small 3 × 3 convolutions, stacked deep (16 or 19 layers)</td><td>Simple and uniform; VGG-16 has about 138 million parameters, mostly in the dense layers</td></tr>\n<tr><td>GoogLeNet / Inception (2014)</td><td>Inception module: parallel 1 × 1, 3 × 3, 5 × 5 convolutions and pooling, concatenated, with 1 × 1 bottlenecks; global average pooling</td><td>22 layers yet far fewer parameters than AlexNet</td></tr>\n<tr><td>ResNet (2015)</td><td>Residual (skip) connections: each block learns \\(F(x)\\) and outputs \\(F(x) + x\\)</td><td>Made 50, 101, 152 and more layers trainable; won ImageNet 2015; the default backbone today</td></tr>\n<tr><td>DenseNet (2017)</td><td>Each layer receives the concatenated feature maps of <em>all</em> earlier layers in its block</td><td>Feature reuse, few parameters; DenseNet-121 is common in chest X-ray work</td></tr>\n<tr><td>EfficientNet (2019)</td><td>Compound scaling: grow depth, width and input resolution together with fixed ratios</td><td>B0 to B7; high accuracy per parameter; built from depthwise separable blocks</td></tr>\n</tbody>\n</table>\n\n<h2>VGG: why stacks of 3 × 3?</h2>\n<div class=\"callout example\">\n<p>Two stacked 3 × 3 convolutions see a 5 × 5 region, three see 7 × 7. With \\(C\\) channels in and out (ignoring biases), one 7 × 7 layer has \\(49C^2\\) weights while three 3 × 3 layers have \\(3 \\times 9C^2 = 27C^2\\): 45% fewer, and with three non-linearities instead of one. For \\(C = 64\\): \\(49 \\times 4{,}096 = 200{,}704\\) versus \\(27 \\times 4{,}096 = 110{,}592\\).</p>\n</div>\n\n<h2>ResNet and the vanishing gradient</h2>\n<p>Before ResNet, simply adding layers made networks <em>worse</em>, even on training data: gradients shrank as they were multiplied back through many layers (vanishing gradients), and very deep plain networks were hard to optimise (the degradation problem). A residual block adds its input back to its output:</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 560 200\" role=\"img\" aria-label=\"Residual block: input x goes through two weight layers to give F(x), and a skip path carries x around them to an addition node\">\n  <defs><marker id=\"m08a2\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <text x=\"30\" y=\"125\" font-size=\"15\">x</text>\n  <line x1=\"45\" y1=\"120\" x2=\"110\" y2=\"120\" stroke=\"currentColor\" marker-end=\"url(#m08a2)\"/>\n  <rect x=\"110\" y=\"100\" width=\"110\" height=\"40\" rx=\"6\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"165\" y=\"125\" text-anchor=\"middle\" font-size=\"13\">conv + BN + ReLU</text>\n  <line x1=\"220\" y1=\"120\" x2=\"270\" y2=\"120\" stroke=\"currentColor\" marker-end=\"url(#m08a2)\"/>\n  <rect x=\"270\" y=\"100\" width=\"100\" height=\"40\" rx=\"6\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"320\" y=\"125\" text-anchor=\"middle\" font-size=\"13\">conv + BN</text>\n  <line x1=\"370\" y1=\"120\" x2=\"420\" y2=\"120\" stroke=\"currentColor\" marker-end=\"url(#m08a2)\"/>\n  <circle cx=\"435\" cy=\"120\" r=\"15\" fill=\"none\" stroke=\"currentColor\"/>\n  <text x=\"435\" y=\"126\" text-anchor=\"middle\" font-size=\"18\">+</text>\n  <line x1=\"450\" y1=\"120\" x2=\"510\" y2=\"120\" stroke=\"currentColor\" marker-end=\"url(#m08a2)\"/>\n  <text x=\"480\" y=\"108\" text-anchor=\"middle\" font-size=\"13\">ReLU</text>\n  <text x=\"490\" y=\"150\" text-anchor=\"middle\" font-size=\"13\">F(x) + x</text>\n  <path d=\"M70 120 L70 50 L435 50 L435 103\" fill=\"none\" stroke=\"var(--ok)\" stroke-width=\"2\" marker-end=\"url(#m08a2)\"/>\n  <text x=\"250\" y=\"42\" text-anchor=\"middle\" font-size=\"13\">identity skip connection (x)</text>\n  <text x=\"240\" y=\"170\" text-anchor=\"middle\" font-size=\"13\">residual branch learns F(x)</text>\n</svg>\n<figcaption>A residual block. If the best thing a block can do is nothing, it only has to learn F(x) = 0.</figcaption>\n</figure>\n<div class=\"callout math\">\n<p>With \\(y = F(x) + x\\), the gradient is \\(\\dfrac{\\partial y}{\\partial x} = \\dfrac{\\partial F}{\\partial x} + 1\\). The \"+1\" path carries the gradient straight back through every block, so it cannot vanish just because \\(\\partial F / \\partial x\\) is small. That is why skip connections are described as the fix for vanishing gradients in very deep networks.</p>\n</div>\n\n<h2>DenseNet and EfficientNet in numbers</h2>\n<div class=\"callout example\">\n<p><strong>DenseNet growth rate.</strong> If a dense block starts with \\(k_0 = 64\\) channels and every layer adds \\(k = 32\\) new feature maps, layer \\(\\ell\\) receives \\(k_0 + k(\\ell - 1)\\) channels: layer 6 receives \\(64 + 5 \\times 32 = 224\\). Because inputs are <em>concatenated</em> (not added as in ResNet), the channel count grows linearly through the block; transition layers with 1 × 1 convolutions and pooling shrink it between blocks.</p>\n<p><strong>EfficientNet compound scaling.</strong> Depth is multiplied by \\(\\alpha^\\phi\\), width by \\(\\beta^\\phi\\) and resolution by \\(\\gamma^\\phi\\), with \\(\\alpha = 1.2\\), \\(\\beta = 1.1\\), \\(\\gamma = 1.15\\) chosen so that \\(\\alpha \\beta^2 \\gamma^2 = 1.2 \\times 1.21 \\times 1.3225 \\approx 1.92 \\approx 2\\). Computation scales roughly with depth × width² × resolution², so each step of \\(\\phi\\) about doubles the FLOPs.</p>\n</div>\n\n<h2>Other building blocks you will see named</h2>\n<ul>\n<li><strong>Batch normalisation</strong> (2015): normalises each channel over the mini-batch, then rescales with learned \\(\\gamma, \\beta\\); speeds and stabilises training.</li>\n<li><strong>Dropout</strong>: randomly zeroes units during training to reduce overfitting (used in AlexNet's dense layers).</li>\n<li><strong>Encoder-decoder with skip connections</strong> (U-Net, next lessons): the decoder concatenates high-resolution encoder features; removing those skips loses spatial detail and blurs boundaries.</li>\n<li><strong>Cross-entropy loss</strong>: the standard classification loss; minimising it minimises the mismatch (KL divergence) between the predicted distribution and the true labels.</li>\n<li><strong>Softmax output</strong>: when an image belongs to exactly one of \\(K\\) classes (normal, benign, malignant), the last layer turns \\(K\\) scores into probabilities that sum to 1, \\(p_k = e^{z_k} / \\sum_j e^{z_j}\\). Scores (2, 1, 0) give 0.665, 0.245 and 0.090. When several findings can be present together (multi-label), each output uses a sigmoid instead. ReLU and tanh are hidden-layer activations.</li>\n<li><strong>Multi-head attention</strong> (transformers): several attention heads run in parallel and their outputs are <strong>concatenated</strong> and passed through a linear projection, not averaged.</li>\n</ul>\n<div class=\"callout exam\">\n<p>\"Which statement is NOT correct\" questions mix true facts about ResNet (skip connections against vanishing gradients), cross-entropy (matching the predicted to the true distribution), U-Net-style skips (removing them loses spatial detail) with one false detail. The favourite false detail is \"multi-head attention outputs are averaged\": they are concatenated and linearly projected.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>ResNet <em>adds</em> the skip (\\(F(x) + x\\), same shape needed); DenseNet and U-Net <em>concatenate</em> (channels stack up). Inception concatenates its parallel branches along the channel axis too.</p>\n</div>\n<div class=\"callout clinical\">\n<p>CheXNet (Rajpurkar and colleagues, 2017) was a 121-layer DenseNet trained on the ChestX-ray14 dataset to detect pneumonia and other findings on frontal chest radiographs; diabetic-retinopathy and skin-lesion classifiers of the same era used Inception-v3. Knowing the backbone tells you how many parameters had to be learned and how much data that implies.</p>\n</div>\n",
      "keyPoints": [
        "LeNet: first end-to-end CNN (digits); AlexNet 2012: GPUs + ReLU + dropout, won ImageNet; VGG: stacks of 3 × 3",
        "Inception: parallel multi-size convolutions with 1 × 1 bottlenecks; GoogLeNet uses global average pooling",
        "ResNet: y = F(x) + x; the identity path keeps gradients from vanishing, allowing 100+ layers",
        "DenseNet concatenates all previous feature maps (growth rate k); ResNet adds them",
        "EfficientNet scales depth, width and resolution together (compound scaling)",
        "Three 3 × 3 convolutions = 7 × 7 receptive field with 27C² instead of 49C² weights",
        "Multi-head attention concatenates the heads and projects; it does not average them"
      ],
      "videos": [
        {
          "id": "-IHxe4-09e4",
          "note": "The architecture timeline and AlexNet."
        },
        {
          "id": "q_IlqYlYhlo",
          "note": "ResNet and residual blocks."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which architecture introduced identity skip connections so that very deep networks could be trained?",
          "options": [
            "VGG",
            "AlexNet",
            "ResNet",
            "LeNet"
          ],
          "answer": 2,
          "explain": "ResNet's residual blocks output \\(F(x) + x\\). VGG went deeper with small kernels but without skips."
        },
        {
          "type": "numeric",
          "q": "In a DenseNet block starting with 32 channels and growth rate 12, how many input channels does the 5th layer receive?",
          "answer": 80,
          "tolerance": 0,
          "explain": "\\(k_0 + k(\\ell - 1) = 32 + 12 \\times 4 = 80\\)."
        },
        {
          "type": "mcq",
          "q": "Which statement is NOT correct?",
          "options": [
            "ResNet skip connections ease the vanishing-gradient problem",
            "Minimising cross-entropy pushes the predicted distribution towards the true one",
            "Removing encoder-decoder skip connections in a U-Net tends to lose spatial detail",
            "Multi-head attention combines its heads by averaging them"
          ],
          "answer": 3,
          "explain": "The heads are concatenated and multiplied by an output projection matrix. The other three statements are correct."
        },
        {
          "type": "tf",
          "q": "Three stacked 3 × 3 convolutions have the same receptive field as one 7 × 7 convolution but fewer weights.",
          "answer": true,
          "explain": "Receptive field \\(3 \\times 2 + 1 = 7\\); weights \\(27C^2\\) versus \\(49C^2\\)."
        },
        {
          "type": "mcq",
          "q": "What does EfficientNet scale jointly?",
          "options": [
            "Learning rate, batch size and epochs",
            "Depth, width and input resolution",
            "Number of heads, layers and tokens",
            "Dropout, weight decay and augmentation"
          ],
          "answer": 1,
          "explain": "Compound scaling grows depth, width (channels) and resolution with fixed ratios."
        }
      ],
      "examQuestions": [
        "1404-100",
        "1403-095"
      ]
    },
    {
      "id": "m08-l06",
      "title": "Transfer learning and fine-tuning",
      "minutes": 30,
      "topics": [
        "IMG-03"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Past questions taught here: 1403-114 (the major purpose of transfer learning in medical image analysis: fine-tune a pre-trained model on a new dataset) and 1404-102 (from a reading passage: transfer learning overcomes the shortage of annotated medical data). What to do: choose feature extraction (freeze the backbone, train a new head) for small datasets and fine-tuning with a small learning rate when there is more data; count the trainable head. Tiny example: a backbone ending in 2,048 features with a new 3-class head trains \\((2{,}048 + 1) \\times 3 = 6{,}147\\) parameters. Common traps: confusing transfer learning with augmentation (which enlarges the data) and calling saved computation the main purpose. No lab.</p>\n</div>\n\n\n<p>Medical imaging lives in the \"small data\" world: labelled studies need expert time, rare diseases have few cases, and privacy limits sharing. A ResNet-50 has about 25 million parameters; training them from scratch on 2,000 radiographs would overfit badly. <span class=\"term\" data-term=\"Transfer learning\">Transfer learning</span> is the standard answer.</p>\n\n<h2>The idea</h2>\n<p>Take a network already trained on a large dataset (classically ImageNet: about 1.2 million natural photographs in 1,000 classes), keep what it learned, and adapt it to your task. It works because the early layers learn generic visual building blocks (edges, blobs, textures) that are useful in any domain; only the later, more task-specific layers need much change. The benefits: far less labelled medical data, less computation, faster development, and usually better accuracy than training from scratch on a small dataset.</p>\n<div class=\"callout key\">\n<p>The main purpose of transfer learning in medical image analysis is to <strong>fine-tune a pre-trained model on a new (smaller) dataset</strong>, which overcomes the <strong>limited amount of annotated medical data</strong>. It does not enlarge the dataset (that is augmentation), and saving computation is a welcome side effect rather than the main goal.</p>\n</div>\n\n<h2>Two strategies</h2>\n<ul>\n<li><strong>Feature extraction</strong>: freeze all the pre-trained convolutional layers, remove the original classification head, and train only a new head for your classes.</li>\n<li><strong>Fine-tuning</strong>: start from the pre-trained weights and continue training some or all layers on your data, with a small learning rate (often smaller again for early layers) so the useful features are adjusted, not destroyed. A common recipe: train the new head first with the backbone frozen, then unfreeze the last blocks, then possibly everything.</li>\n</ul>\n<table class=\"data\">\n<thead><tr><th></th><th>Target data similar to source</th><th>Target data very different (e.g. histology, MRI)</th></tr></thead>\n<tbody>\n<tr><th>Small dataset</th><td>Feature extraction: train only the head</td><td>Freeze early layers; fine-tune later layers carefully; consider a domain-specific pre-trained model</td></tr>\n<tr><th>Large dataset</th><td>Fine-tune most or all layers</td><td>Fine-tune all layers (or train from scratch if very large)</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout example\">\n<p><strong>Counting what is trained.</strong> ResNet-50 ends with global average pooling to 2,048 features and a dense layer to 1,000 ImageNet classes: \\((2{,}048 + 1) \\times 1{,}000 = 2{,}049{,}000\\) parameters. For a three-class chest X-ray task (normal, pneumonia, COVID-19), replace it with \\((2{,}048 + 1) \\times 3 = 6{,}147\\) parameters. In feature extraction those 6,147 are the only trainable weights; the roughly 23.5 million backbone weights stay frozen.</p>\n<p><strong>Adapting the input.</strong> ImageNet networks expect 3-channel colour images of about 224 × 224, normalised with ImageNet's channel means and standard deviations. A grayscale radiograph is resized and copied into all three channels (or the first convolution is modified to accept one channel by summing its weights over the colour axis).</p>\n</div>\n\n<pre class=\"code\"><code class=\"lang-python\">import torch.nn as nn\nfrom torchvision import models\n\nmodel = models.resnet50(weights=\"IMAGENET1K_V2\")    # pre-trained backbone\nfor p in model.parameters():\n    p.requires_grad = False                          # freeze everything\nmodel.fc = nn.Linear(2048, 3)                        # new head, trainable by default\n# later, to fine-tune the last block as well:\nfor p in model.layer4.parameters():\n    p.requires_grad = True\n</code></pre>\n\n<div class=\"callout clinical\">\n<p>Landmark medical models were built this way: the diabetic-retinopathy screening model of Gulshan and colleagues (JAMA, 2016) and the dermatologist-level skin-lesion classifier of Esteva and colleagues (Nature, 2017) both fine-tuned an ImageNet-pre-trained Inception-v3. Today there are also medical pre-training sources (for example RadImageNet) and self-supervised foundation models trained on large unlabelled collections of radiographs or pathology slides.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>(1) Fine-tuning with a large learning rate wipes out the pre-trained features (catastrophic forgetting). (2) Transfer learning does not remove the need for an independent, patient-level test set; leakage between training and test patients still inflates results. (3) Data augmentation and transfer learning are different tools: augmentation creates altered copies of your own images; transfer learning brings in knowledge from another dataset.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Two English-section items test this directly: \"the major purpose of transfer learning in medical image analysis\" (fine-tune a pre-trained model on a new dataset) and, in a reading passage, what transfer learning overcomes (the limited availability of annotated medical data). For passage questions, the answer is the one the passage states: there, the \"small data\" problem.</p>\n</div>\n",
      "keyPoints": [
        "Transfer learning = reuse a network pre-trained on a large dataset (often ImageNet) and adapt it to the target task",
        "Its main purpose in medical imaging: overcome scarce annotated data by fine-tuning a pre-trained model on the new dataset",
        "Early layers learn generic features (edges, textures) that transfer; later layers are task-specific",
        "Feature extraction freezes the backbone and trains a new head; fine-tuning continues training some or all layers with a small learning rate",
        "Small, similar dataset → train the head only; large or very different dataset → fine-tune more layers",
        "Replacing ResNet-50's 1,000-class head with a 3-class head leaves 2,049 × 3 = 6,147 trainable parameters in feature extraction",
        "Augmentation enlarges your own data; transfer learning imports knowledge; both reduce overfitting"
      ],
      "videos": [
        {
          "id": "5T-iXNNiwIs",
          "note": "Fine-tuning explained in a few minutes."
        },
        {
          "id": "OkQRtm9JY1k",
          "note": "Transfer learning strategies in more depth."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "What is the major purpose of transfer learning in medical image analysis?",
          "options": [
            "To train a new model from scratch",
            "To fine-tune a pre-trained model on a new dataset",
            "To increase the size of the training dataset",
            "To make the model run faster at inference"
          ],
          "answer": 1,
          "explain": "Transfer learning starts from pre-trained weights and adapts them, which is what lets small labelled medical datasets suffice. Increasing the dataset is augmentation; speed is not the aim."
        },
        {
          "type": "numeric",
          "q": "A frozen backbone outputs 1,024 features after global average pooling. You add a dense head for 5 classes. How many trainable parameters are there?",
          "answer": 5125,
          "tolerance": 0,
          "explain": "\\((1{,}024 + 1) \\times 5 = 5{,}125\\). Everything else is frozen."
        },
        {
          "type": "mcq",
          "q": "You have 800 labelled dermoscopy images and an ImageNet-pre-trained network. What is the most sensible first step?",
          "options": [
            "Train all layers from random initialisation",
            "Freeze the backbone and train a new classification head",
            "Fine-tune all layers with a large learning rate",
            "Use the ImageNet classifier unchanged"
          ],
          "answer": 1,
          "explain": "With a small dataset, start with feature extraction; then optionally unfreeze the last blocks with a small learning rate."
        },
        {
          "type": "tf",
          "q": "In a pre-trained CNN, the earliest layers are the most task-specific and are usually the first to be retrained.",
          "answer": false,
          "explain": "Early layers learn generic edges and textures and are usually kept frozen longest; the later layers are the task-specific ones."
        }
      ],
      "examQuestions": [
        "1403-114"
      ]
    },
    {
      "id": "m08-l07",
      "title": "Segmentation, U-Net and the Dice and IoU scores",
      "minutes": 40,
      "topics": [
        "IMG-04"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> for the choice of metric, further study for the arithmetic. Past question: 1403-097 (which metric is used for brain-tumour segmentation on MRI: the Dice coefficient; its full guide is in the evaluation course). U-Net skip connections also appear inside 1404-100. No past paper has yet asked a Dice or IoU calculation, but topic IMG-04 is prescribed, so learn both formulas. What to do: Dice \\(= 2TP/(2TP + FP + FN)\\), IoU \\(= TP/(TP + FP + FN)\\), Dice \\(= 2\\,\\text{IoU}/(1 + \\text{IoU})\\). Tiny example: masks of 100 and 80 pixels sharing 60 give Dice 0.667 and IoU 0.5. Common trap: pixel accuracy looks excellent when a small lesion is missed. Lab, 3 minutes: below.</p>\n</div>\n\n\n<p>Classification answers \"is there a tumour?\"; segmentation answers \"which pixels are tumour?\". Contouring organs at risk for radiotherapy, measuring tumour volume, quantifying a haemorrhage: all are segmentation tasks, and all are judged with the Dice coefficient.</p>\n\n<h2>Kinds of segmentation</h2>\n<ul>\n<li><strong>Semantic segmentation</strong>: a class label for every pixel (liver, tumour, background). Two touching nodules are one \"nodule\" region.</li>\n<li><strong>Instance segmentation</strong>: separate masks for each object (nodule 1, nodule 2). Mask R-CNN is the classic method.</li>\n<li><strong>Panoptic segmentation</strong>: both together.</li>\n</ul>\n\n<h2>U-Net</h2>\n<p>U-Net (Ronneberger, Fischer and Brox, 2015, designed for biomedical images) is an <strong>encoder-decoder</strong> network shaped like a U:</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 600 260\" role=\"img\" aria-label=\"U-Net: an encoder going down with pooling, a bottleneck, a decoder going up, and skip connections across\">\n  <defs><marker id=\"m08a3\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n  <g fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\">\n    <rect x=\"40\" y=\"20\" width=\"30\" height=\"80\"/>\n    <rect x=\"100\" y=\"90\" width=\"30\" height=\"60\"/>\n    <rect x=\"160\" y=\"150\" width=\"30\" height=\"45\"/>\n    <rect x=\"285\" y=\"200\" width=\"30\" height=\"35\"/>\n    <rect x=\"410\" y=\"150\" width=\"30\" height=\"45\"/>\n    <rect x=\"470\" y=\"90\" width=\"30\" height=\"60\"/>\n    <rect x=\"530\" y=\"20\" width=\"30\" height=\"80\"/>\n  </g>\n  <line x1=\"70\" y1=\"100\" x2=\"98\" y2=\"118\" stroke=\"currentColor\" marker-end=\"url(#m08a3)\"/>\n  <line x1=\"130\" y1=\"150\" x2=\"158\" y2=\"168\" stroke=\"currentColor\" marker-end=\"url(#m08a3)\"/>\n  <line x1=\"190\" y1=\"195\" x2=\"283\" y2=\"215\" stroke=\"currentColor\" marker-end=\"url(#m08a3)\"/>\n  <line x1=\"315\" y1=\"215\" x2=\"408\" y2=\"195\" stroke=\"currentColor\" marker-end=\"url(#m08a3)\"/>\n  <line x1=\"440\" y1=\"168\" x2=\"468\" y2=\"150\" stroke=\"currentColor\" marker-end=\"url(#m08a3)\"/>\n  <line x1=\"500\" y1=\"118\" x2=\"528\" y2=\"100\" stroke=\"currentColor\" marker-end=\"url(#m08a3)\"/>\n  <g stroke=\"var(--ok)\" stroke-width=\"2\" stroke-dasharray=\"6 4\">\n    <line x1=\"70\" y1=\"50\" x2=\"528\" y2=\"50\" marker-end=\"url(#m08a3)\"/>\n    <line x1=\"130\" y1=\"115\" x2=\"468\" y2=\"115\" marker-end=\"url(#m08a3)\"/>\n    <line x1=\"190\" y1=\"170\" x2=\"408\" y2=\"170\" marker-end=\"url(#m08a3)\"/>\n  </g>\n  <text x=\"300\" y=\"42\" text-anchor=\"middle\" font-size=\"13\">skip connections: copy and concatenate</text>\n  <text x=\"95\" y=\"215\" text-anchor=\"middle\" font-size=\"13\">encoder</text>\n  <text x=\"95\" y=\"232\" text-anchor=\"middle\" font-size=\"12\">conv + pool (down)</text>\n  <text x=\"505\" y=\"215\" text-anchor=\"middle\" font-size=\"13\">decoder</text>\n  <text x=\"505\" y=\"232\" text-anchor=\"middle\" font-size=\"12\">up-conv + conv (up)</text>\n  <text x=\"300\" y=\"255\" text-anchor=\"middle\" font-size=\"12\">bottleneck</text>\n</svg>\n<figcaption>The encoder captures what is in the image (context); the decoder recovers where (localisation); the skip connections hand the fine spatial detail across.</figcaption>\n</figure>\n<ul>\n<li><strong>Encoder (contracting path)</strong>: repeated 3 × 3 convolutions and 2 × 2 max pooling; the image shrinks while the channels grow (64, 128, 256, ...). Deep features know <em>what</em> is present but have lost exact position.</li>\n<li><strong>Decoder (expanding path)</strong>: up-sampling (transposed \"up-convolutions\") back to full resolution.</li>\n<li><strong>Skip connections</strong>: the encoder feature maps at each level are concatenated with the decoder maps of the same size, restoring sharp boundaries. Without them, the output is blurry and small structures are lost.</li>\n<li>A final 1 × 1 convolution maps the channels to one score per class at every pixel.</li>\n</ul>\n<div class=\"callout math\">\n<p><strong>Transposed convolution output size</strong> (the inverse of the convolution formula): \\(n_{out} = (n - 1)s - 2p + k\\). A 2 × 2 transposed convolution with stride 2 doubles the size: \\((16 - 1) \\times 2 + 2 = 32\\).</p>\n</div>\n<p><strong>nnU-Net</strong> (Isensee and colleagues, Nature Methods, 2021) is a \"no-new-net\" framework that automatically configures a U-Net (2D, 3D or cascaded; patch size, spacing, normalisation, augmentation, post-processing) from the properties of a dataset. Without architectural novelty it won or placed highly in many medical segmentation challenges, and it is the standard baseline to beat. 3D U-Net and V-Net extend the idea to volumes.</p>\n\n<h2>Measuring overlap: Dice and IoU</h2>\n<div class=\"callout math\">\n<p>With \\(A\\) the predicted mask and \\(B\\) the ground truth (as sets of pixels):</p>\n\\[ \\text{Dice} = \\frac{2\\,|A \\cap B|}{|A| + |B|} = \\frac{2\\,TP}{2\\,TP + FP + FN}, \\qquad \\text{IoU (Jaccard)} = \\frac{|A \\cap B|}{|A \\cup B|} = \\frac{TP}{TP + FP + FN} \\]\n\\[ \\text{Dice} = \\frac{2\\,\\text{IoU}}{1 + \\text{IoU}}, \\qquad \\text{IoU} = \\frac{\\text{Dice}}{2 - \\text{Dice}} \\]\n<p>Both run from 0 (no overlap) to 1 (perfect). Dice is always at least as large as IoU (equal only at 0 and 1). Dice is the F1 score computed over pixels. Neither counts true negatives, which is the point: background pixels are overwhelmingly numerous.</p>\n</div>\n<div class=\"callout example\">\n<p><strong>Example 1 (from areas).</strong> The radiologist's tumour mask has 100 pixels, the model's mask 80, and they share 60. Dice \\(= 2 \\times 60 / (100 + 80) = 120/180 = 0.667\\). Union \\(= 100 + 80 - 60 = 120\\), so IoU \\(= 60/120 = 0.5\\). Check: \\(2 \\times 0.5 / 1.5 = 0.667\\).</p>\n<p><strong>Example 2 (from TP, FP, FN).</strong> TP = 45, FP = 5, FN = 15 pixels. Dice \\(= 90 / (90 + 5 + 15) = 90/110 = 0.818\\). IoU \\(= 45 / (45 + 5 + 15) = 45/65 = 0.692\\). Pixel sensitivity \\(= 45/60 = 0.75\\); precision \\(= 45/50 = 0.9\\).</p>\n<p><strong>Example 3 (conversions).</strong> IoU 0.6 → Dice \\(= 1.2/1.6 = 0.75\\). Dice 0.8 → IoU \\(= 0.8/1.2 = 0.667\\).</p>\n<p><strong>Example 4 (why not pixel accuracy).</strong> A 256 × 256 slice (65,536 pixels) contains a 100-pixel metastasis. A model that predicts \"no tumour\" everywhere has pixel accuracy \\(65{,}436 / 65{,}536 = 0.9985\\) and Dice \\(= 0\\). Accuracy rewards the background; Dice exposes the failure.</p>\n</div>\n<div class=\"widget\" data-widget=\"seg-metrics\" data-opts='{\"preset\": \"small-lesion\"}'></div>\n<p><strong>Try it (3 minutes).</strong> The lab starts with a 6 × 6 ground-truth lesion and a 6 × 6 prediction shifted 2 columns right and 1 row down, on a 24 × 24 grid. Read TP 20, FP 16, FN 16: Dice \\(= 40/72 = 55.6\\%\\), IoU \\(= 20/52 = 38.5\\%\\), and the check line 2 IoU / (1 + IoU) = 0.55556 equals Dice. Pixel accuracy is already 94.4%, because 524 background pixels count as true negatives. Press <strong>Small lesion / all background</strong>: a 2 × 2 lesion and an empty prediction give pixel accuracy 99.3% (572/576) but Dice 0.0%. Press <strong>Perfect overlap</strong>: Dice and IoU are both 100%.</p>\n\n<h2>Training losses for segmentation</h2>\n<p>Pixel-wise cross-entropy treats every pixel equally, so a tiny lesion contributes almost nothing. <strong>Soft Dice loss</strong> uses predicted probabilities \\(p_i\\) and labels \\(g_i\\): \\(1 - \\dfrac{2\\sum p_i g_i}{\\sum p_i + \\sum g_i}\\), directly optimising overlap and coping with class imbalance. nnU-Net uses the sum of Dice and cross-entropy losses. Boundary quality is reported with the <strong>Hausdorff distance</strong> (often its 95th percentile, HD95), the worst-case distance between the two contours.</p>\n\n<div class=\"callout pitfall\">\n<p>Do not confuse the formulas: Dice has <strong>2</strong>TP on top and \\(|A| + |B|\\) below; IoU has TP on top and the <em>union</em> below. Adding \\(|A| + |B|\\) counts the overlap twice, which is why Dice needs the factor 2. And a Dice of 0.5 does not mean IoU 0.5: it means IoU = 0.333.</p>\n</div>\n<div class=\"callout exam\">\n<p>The past item 1403-097 asks which metric is used for brain-tumour segmentation: Dice, because pixel accuracy is dominated by background. Removing U-Net-style skip connections (losing spatial detail) appears as a true statement inside 1404-100. Be ready as well for a Dice or IoU calculation and a conversion between the two: the topic is prescribed even though the arithmetic has not been asked yet.</p>\n</div>\n",
      "keyPoints": [
        "Semantic segmentation labels every pixel; instance segmentation separates individual objects (Mask R-CNN)",
        "U-Net = encoder (context) + decoder (localisation) + skip connections that concatenate encoder features to keep spatial detail",
        "nnU-Net self-configures a U-Net pipeline from the dataset and is the standard medical segmentation baseline",
        "Dice = 2TP / (2TP + FP + FN) = 2|A∩B| / (|A| + |B|); IoU = TP / (TP + FP + FN) = |A∩B| / |A∪B|",
        "Dice = 2 IoU / (1 + IoU); IoU = Dice / (2 − Dice); Dice ≥ IoU",
        "Pixel accuracy is misleading for small structures; Dice and IoU ignore true negatives",
        "Transposed convolution output = (n − 1)s − 2p + k; a 2 × 2, stride-2 up-convolution doubles the size"
      ],
      "videos": [
        {
          "id": "nDPWywWRIRo",
          "note": "Stanford CS231n lecture 11: semantic segmentation, up-sampling and transposed convolution (first part)."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Ground truth 200 pixels, prediction 150 pixels, overlap 120 pixels. What is the Dice coefficient? (3 decimals)",
          "answer": 0.686,
          "tolerance": 0.002,
          "explain": "\\(2 \\times 120 / (200 + 150) = 240/350 = 0.686\\)."
        },
        {
          "type": "numeric",
          "q": "Same masks (200 and 150 pixels, overlap 120). What is the IoU? (3 decimals)",
          "answer": 0.522,
          "tolerance": 0.002,
          "explain": "Union \\(= 200 + 150 - 120 = 230\\); IoU \\(= 120/230 = 0.522\\). Check: \\(2 \\times 0.522 / 1.522 = 0.686\\)."
        },
        {
          "type": "mcq",
          "q": "A model has IoU 0.5 on a liver segmentation. What is its Dice?",
          "options": [
            "0.25",
            "0.5",
            "0.667",
            "1.0"
          ],
          "answer": 2,
          "explain": "\\(2 \\times 0.5 / (1 + 0.5) = 0.667\\)."
        },
        {
          "type": "mcq",
          "q": "What is the main role of the skip connections between encoder and decoder in U-Net?",
          "options": [
            "To reduce the number of parameters",
            "To pass high-resolution spatial detail to the decoder for precise boundaries",
            "To normalise the activations",
            "To make the network rotation invariant"
          ],
          "answer": 1,
          "explain": "Encoder features at full resolution are concatenated into the decoder, restoring the localisation lost by pooling."
        },
        {
          "type": "tf",
          "q": "For a tiny lesion, pixel accuracy can be above 99% even when the model misses the lesion completely.",
          "answer": true,
          "explain": "Almost all pixels are background, so predicting background everywhere gives very high accuracy and a Dice of 0."
        }
      ],
      "examQuestions": [
        "1403-097"
      ]
    },
    {
      "id": "m08-l08",
      "title": "Object detection and Vision Transformers",
      "minutes": 35,
      "topics": [
        "IMG-05",
        "IMG-06"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Emphasis: further study. No past paper has yet asked about object detection or Vision Transformers (topics IMG-05 and IMG-06); they are prescribed curriculum. The closest past item is 1404-100, where multi-head attention outputs are concatenated, not averaged (lesson 5). What to do: tell one-stage (YOLO, SSD) from two-stage (R-CNN family) detectors; explain non-maximum suppression; compute a box IoU; count ViT tokens as \\((H/P)(W/P) + 1\\). Tiny example: 224 × 224 with 16 × 16 patches gives 196 patches + [CLS] = 197 tokens. Common traps: forgetting the [CLS] token, and counting a box with IoU 0.39 as a hit at the usual 0.5 threshold. No lab.</p>\n</div>\n\n\n<h2>Detection: what and where</h2>\n<p>An object detector outputs a list of <strong>bounding boxes</strong>, each with a class label and a confidence score: \"nodule, 0.93, at (x, y, width, height)\". Clinical examples: lung nodules on CT, polyps in colonoscopy video, fractures on radiographs, mitotic figures in pathology.</p>\n\n<h3>Two families</h3>\n<table class=\"data\">\n<thead><tr><th>Family</th><th>Members</th><th>How it works</th><th>Trade-off</th></tr></thead>\n<tbody>\n<tr><td>Two-stage</td><td>R-CNN (2014), Fast R-CNN, Faster R-CNN, Mask R-CNN</td><td>First propose candidate regions, then classify and refine each one. R-CNN used about 2,000 selective-search proposals per image, each run through a CNN; Fast R-CNN shared one CNN pass with RoI pooling; Faster R-CNN learned the proposals with a Region Proposal Network using anchor boxes; Mask R-CNN adds a mask branch for instance segmentation</td><td>Accurate, slower</td></tr>\n<tr><td>One-stage</td><td>YOLO (2016 onwards), SSD, RetinaNet</td><td>Predict boxes and classes in a single pass over a grid of locations. YOLO (\"You Only Look Once\") divides the image into an \\(S \\times S\\) grid; each cell predicts \\(B\\) boxes (x, y, w, h, confidence) and \\(C\\) class probabilities. RetinaNet's focal loss down-weights the many easy background boxes</td><td>Fast enough for real-time video</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p><strong>YOLO v1 output size.</strong> With \\(S = 7\\), \\(B = 2\\) boxes per cell and \\(C = 20\\) classes, each cell outputs \\(B \\times 5 + C = 10 + 20 = 30\\) numbers, so the output tensor is \\(7 \\times 7 \\times 30 = 1{,}470\\) values.</p>\n</div>\n\n<h3>Box IoU, non-maximum suppression and mAP</h3>\n<div class=\"callout example\">\n<p><strong>Box IoU.</strong> Ground truth from (20, 20) to (60, 60), area \\(40 \\times 40 = 1{,}600\\). Prediction from (30, 30) to (70, 70), also 1,600. The intersection runs from (30, 30) to (60, 60): \\(30 \\times 30 = 900\\). Union \\(= 1{,}600 + 1{,}600 - 900 = 2{,}300\\). IoU \\(= 900 / 2{,}300 = 0.39\\). At the usual threshold of 0.5 this detection counts as a <em>false positive</em>, even though it clearly overlaps the lesion.</p>\n<p><strong>Non-maximum suppression (NMS).</strong> Detectors fire several boxes on the same object. NMS keeps the highest-scoring box, deletes every other box whose IoU with it exceeds a threshold (say 0.5), and repeats. Boxes A (score 0.9; from (10, 10) to (50, 50)), B (0.8; (12, 12) to (52, 52)) and C (0.7; (100, 100) to (140, 140)): IoU(A, B) \\(= 38^2 / (1{,}600 + 1{,}600 - 1{,}444) = 1{,}444 / 1{,}756 = 0.82\\), so B is suppressed; C does not overlap A and is kept. Output: A and C.</p>\n</div>\n<p>Detectors are scored with <strong>mean average precision (mAP)</strong>: for each class, the area under the precision-recall curve, with a detection counted as correct when its IoU with a ground-truth box is at least a threshold (mAP@0.5), averaged over classes (and, in the COCO convention, over IoU thresholds 0.5 to 0.95). In medical screening, <strong>FROC</strong> curves (sensitivity against false positives per image) are also common.</p>\n\n<h2>Vision Transformers (ViT)</h2>\n<p>Transformers were built for text: a sequence of tokens, each attending to all others. The Vision Transformer (Dosovitskiy and colleagues, \"An Image is Worth 16x16 Words\", 2020/2021) makes an image look like a sentence:</p>\n<ol>\n<li>Cut the image into non-overlapping <strong>patches</strong>, typically 16 × 16 pixels.</li>\n<li>Flatten each patch and map it with a learned linear layer to a vector of size \\(D\\) (the <strong>patch embedding</strong>).</li>\n<li>Add a learned <strong>position embedding</strong> to each (otherwise the model would not know where a patch came from), and prepend a learnable <strong>[CLS] token</strong>.</li>\n<li>Run a standard transformer encoder (multi-head self-attention + MLP blocks); classify from the final [CLS] vector.</li>\n</ol>\n<div class=\"callout example\">\n<p><strong>Counting tokens.</strong> A 224 × 224 × 3 image with 16 × 16 patches: \\(224/16 = 14\\) patches per side, \\(14 \\times 14 = 196\\) patches, plus [CLS] = <strong>197 tokens</strong>. Each patch holds \\(16 \\times 16 \\times 3 = 768\\) numbers. With \\(D = 768\\) (ViT-Base) the patch embedding has \\(768 \\times 768 + 768 = 590{,}592\\) parameters.</p>\n<p><strong>Why patch size matters.</strong> Self-attention compares every token with every other, so its cost grows with the square of the token count. With 8 × 8 patches the same image gives \\(28 \\times 28 = 784\\) patches (785 tokens): \\(785^2 / 197^2 \\approx 16\\) times more attention computation. A 384 × 384 input with 16 × 16 patches gives \\(24^2 = 576\\) patches.</p>\n</div>\n<div class=\"callout key\">\n<p><strong>CNN versus ViT.</strong> A CNN has built-in <em>inductive biases</em>: locality and translation equivariance. A ViT has almost none; every patch can attend to every other from the first layer, giving a global receptive field. The price is data hunger: ViTs beat CNNs only when pre-trained on very large datasets (the original used JFT-300M) or trained with heavy augmentation and distillation (DeiT). On small medical datasets, a pre-trained CNN or a pre-trained ViT, fine-tuned, is the realistic choice.</p>\n</div>\n<p>Hybrids are common in medical imaging: <strong>Swin Transformer</strong> uses local windows and a hierarchy like a CNN; <strong>TransUNet</strong> and <strong>UNETR</strong> put transformer encoders inside U-Net-style segmentation networks. Self-attention maps also give a built-in (if imperfect) view of which patches influenced the decision.</p>\n<div class=\"callout pitfall\">\n<p>A ViT's \"words\" are patches, not pixels: tokenising every pixel of a 224 × 224 image would give 50,176 tokens and an impossibly large attention matrix. And the [CLS] token is extra: 196 patches give 197 tokens.</p>\n</div>\n<div class=\"callout exam\">\n<p>No past paper has asked these yet. Plausible items: one-stage versus two-stage detectors (YOLO versus Faster R-CNN), what NMS does, a box IoU calculation, how many patches or tokens a ViT creates, and why ViTs need more data than CNNs (weaker inductive bias).</p>\n</div>\n",
      "keyPoints": [
        "Two-stage detectors (R-CNN, Fast, Faster, Mask R-CNN) propose regions then classify; one-stage (YOLO, SSD, RetinaNet) predict boxes in one pass",
        "Faster R-CNN learns proposals with a Region Proposal Network and anchors; Mask R-CNN adds a mask branch",
        "Box IoU = intersection / union; a detection is usually a true positive when IoU ≥ 0.5",
        "Non-maximum suppression keeps the best box and removes overlapping duplicates; mAP summarises precision-recall over classes",
        "ViT: 16 × 16 patches → linear embedding + position embedding + [CLS] token → transformer encoder",
        "224 × 224 with 16 × 16 patches = 196 patches + 1 [CLS] = 197 tokens; attention cost grows with tokens²",
        "ViTs lack CNN inductive biases (locality, translation equivariance), so they need large pre-training data"
      ],
      "videos": [
        {
          "id": "pqIcoskUuWs",
          "note": "MIT 6.S191: CNNs, then detection and segmentation in the later part."
        },
        {
          "id": "TrdevFK_am4",
          "note": "The ViT paper explained."
        },
        {
          "id": "nDPWywWRIRo",
          "note": "CS231n lecture 11: the R-CNN family and YOLO/SSD (second half)."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "A ViT takes 256 × 256 images and uses 16 × 16 patches plus a [CLS] token. How many tokens enter the transformer?",
          "answer": 257,
          "tolerance": 0,
          "explain": "\\(256/16 = 16\\) per side, \\(16^2 = 256\\) patches, plus [CLS] = 257."
        },
        {
          "type": "numeric",
          "q": "Box A spans (0, 0) to (4, 4) and box B spans (2, 2) to (6, 6). What is their IoU? (3 decimals)",
          "answer": 0.143,
          "tolerance": 0.002,
          "explain": "Each area 16; intersection (2, 2) to (4, 4) = 4; union \\(16 + 16 - 4 = 28\\); IoU \\(= 4/28 = 0.143\\)."
        },
        {
          "type": "mcq",
          "q": "Which detector is a one-stage design?",
          "options": [
            "R-CNN",
            "Fast R-CNN",
            "Faster R-CNN",
            "YOLO"
          ],
          "answer": 3,
          "explain": "YOLO predicts boxes and classes in a single pass over a grid; the R-CNN family first proposes regions."
        },
        {
          "type": "mcq",
          "q": "Why does a Vision Transformer usually need more training data than a CNN of similar size?",
          "options": [
            "It has more convolution layers",
            "It lacks the built-in locality and translation equivariance of convolution",
            "It cannot use GPUs",
            "It only works on grayscale images"
          ],
          "answer": 1,
          "explain": "With weaker inductive biases, a ViT must learn from data what a CNN assumes by design."
        },
        {
          "type": "tf",
          "q": "Non-maximum suppression removes boxes that overlap a higher-scoring box by more than an IoU threshold.",
          "answer": true,
          "explain": "That is exactly its job: one box per object."
        }
      ],
      "examQuestions": []
    },
    {
      "id": "m08-l09",
      "title": "Deep learning across medical imaging: radiology, pathology, ophthalmology, dermatology",
      "minutes": 35,
      "topics": [
        "IMG-07"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Past questions taught here: 1403-092 (early Alzheimer's detection from brain MRI plus clinical data: a 3D CNN combined with a multimodal network), 1404-085 (spatiotemporal EEG features: CNN-LSTM). The sequence-model question is also linked from the sequences module. What to do: match the architecture to the data: 3D CNN for volumes, multimodal fusion for images plus tabular data, CNN-LSTM for space plus time, encoder-decoder for image to text. Common traps: a graph neural network for MRI plus a table, and reading the alignment box in the report figure as image registration. Lab, 4 minutes: below.</p>\n</div>\n\n\n<p>The methods of the previous lessons meet the realities of medical data: three-dimensional volumes, gigapixel slides, multiple modalities and hospitals that differ. This lesson is about matching the architecture to the data, and about the classic failure modes.</p>\n\n<h2>Know your data</h2>\n<table class=\"data\">\n<thead><tr><th>Specialty</th><th>Data</th><th>Typical approach</th></tr></thead>\n<tbody>\n<tr><td>Radiography (chest X-ray, mammography)</td><td>2D grayscale, high resolution (mammograms several thousand pixels per side)</td><td>2D CNN, often ImageNet-pre-trained; detection for nodules and masses</td></tr>\n<tr><td>CT and MRI</td><td>3D volumes (DICOM series), CT in Hounsfield units, MRI with several sequences (T1, T2, FLAIR, DWI)</td><td>3D CNNs or 3D U-Net on patches; or 2D/2.5D slices; windowing and intensity normalisation first</td></tr>\n<tr><td>Pathology (whole-slide images)</td><td>Gigapixel RGB slides, e.g. 100,000 × 100,000 pixels at 40×; usually only a slide-level label</td><td>Tile into patches; multiple-instance learning (MIL) to go from patch features to a slide diagnosis; stain normalisation</td></tr>\n<tr><td>Ophthalmology</td><td>Fundus photographs, OCT volumes</td><td>2D CNNs (diabetic retinopathy grading); 3D for OCT</td></tr>\n<tr><td>Dermatology</td><td>Clinical and dermoscopic colour photographs</td><td>2D CNNs, fine-tuned from ImageNet</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p><strong>Why volumes and slides are hard.</strong> A CT of 512 × 512 × 300 voxels holds 78,643,200 values; stored as 32-bit floats that is about 315 MB for one input, before any feature maps. Networks therefore train on 3D patches (for example 128 × 128 × 128) and stitch predictions. A 100,000 × 100,000 slide cut into 256 × 256 tiles gives \\(10^{10} / 65{,}536 \\approx 152{,}600\\) tiles per slide.</p>\n<p><strong>3D convolution parameters.</strong> A 3 × 3 × 3 kernel spans depth too: 32 such filters on a single-channel volume have \\((27 \\times 1 + 1) \\times 32 = 896\\) parameters; the next layer with 64 filters on those 32 channels has \\((27 \\times 32 + 1) \\times 64 = 55{,}360\\). The same formula as 2D, with \\(k^3\\) instead of \\(k^2\\).</p>\n</div>\n\n<h2>Combining images with clinical data</h2>\n<p>A diagnosis rarely rests on one image. <strong>Multimodal</strong> networks combine sources:</p>\n<ul>\n<li><strong>Early fusion</strong>: concatenate raw inputs (for example several MRI sequences as channels).</li>\n<li><strong>Intermediate (joint) fusion</strong>: each modality has its own encoder (a 3D CNN for the MRI, a small dense network for age, cognitive scores, APOE status and CSF biomarkers); their feature vectors are concatenated and trained together. The most common design.</li>\n<li><strong>Late fusion</strong>: separate models whose predictions are averaged or voted.</li>\n</ul>\n<div class=\"callout clinical\">\n<p>Early Alzheimer's disease detection from brain MRI plus clinical data is the textbook case: a 3D CNN is needed to read the volumetric MRI (hippocampal and cortical atrophy patterns), and a multimodal architecture is needed to join it with the clinical variables. The best design is the <strong>combination</strong>: a 3D CNN branch inside a multimodal network.</p>\n</div>\n\n<h2>CNNs inside larger systems: time series and text</h2>\n<p>A CNN is often only the <em>encoder</em> of a larger model. What follows it depends on the output you need.</p>\n<ul>\n<li><strong>CNN-LSTM for data that vary in space and time.</strong> A multichannel EEG is a grid of electrodes by time samples. A convolutional layer applied to each short window learns local <em>spatial</em> patterns, such as a spike-wave complex over neighbouring electrodes; an LSTM then reads the sequence of window features and models how they evolve over seconds. A CNN alone sees local patterns but not long temporal dependencies, an LSTM alone ignores the spatial layout of the electrodes, and a GAN generates data rather than extracting features for a decision. The same CNN plus recurrent (or CNN plus transformer) design handles ultrasound or endoscopy video.</li>\n<li><strong>Encoder-decoder for image to text.</strong> Automatic radiology report generation and image captioning use an image encoder (a CNN or ViT) that turns the image into feature vectors, and a language decoder (an LSTM or transformer) that writes the text word by word while attending to those features. It is the encoder-decoder, or sequence-to-sequence, design introduced for <strong>machine translation</strong>, with an image in place of the source sentence. A system that describes change between a baseline and a follow-up chest film first aligns (registers) the two films, but that is a pre-processing step: the overall task is generating text, not registration, classification or dimensionality reduction.</li>\n</ul>\n<div class=\"callout example\">\n<p><strong>Sizes in a CNN-LSTM.</strong> Thirty seconds of 19-channel EEG sampled at 256 Hz is a \\(19 \\times 7{,}680\\) array. Cut it into 30 one-second windows of \\(19 \\times 256\\). The CNN turns each window into one feature vector (say 64 numbers), so the LSTM reads a sequence of 30 vectors of length 64 and outputs the seizure class. The CNN answers \"what pattern is in this second?\", the LSTM \"how does it develop over half a minute?\".</p>\n</div>\n\n<h2>Landmarks worth naming</h2>\n<ul>\n<li><strong>Diabetic retinopathy</strong>: Gulshan and colleagues (JAMA, 2016) showed high sensitivity and specificity for referable retinopathy from fundus photographs; in 2018 the FDA authorised IDx-DR as the first autonomous AI diagnostic system (no clinician needed to interpret the image).</li>\n<li><strong>Dermatology</strong>: Esteva and colleagues (Nature, 2017) matched dermatologists in classifying skin lesions from photographs.</li>\n<li><strong>Chest radiographs</strong>: CheXNet (2017), a DenseNet-121 trained on ChestX-ray14.</li>\n<li><strong>Pathology</strong>: the CAMELYON16 challenge on detecting lymph-node metastases of breast cancer in whole-slide images.</li>\n</ul>\n\n<h2>How imaging AI fails</h2>\n<ul>\n<li><strong>Shortcut learning</strong>: the model learns a confounder instead of the disease. Zech and colleagues (PLOS Medicine, 2018) showed a pneumonia model could identify which hospital an X-ray came from, and hospital correlated with prevalence; portable-film markers, rulers and surgical skin markings are other known shortcuts.</li>\n<li><strong>Dataset shift</strong>: different scanners, protocols, populations or prevalence lower performance at a new site; external validation is essential.</li>\n<li><strong>Label noise</strong>: labels mined from reports by NLP are imperfect.</li>\n<li><strong>Leakage</strong>: several images of one patient split across training and test sets inflate results; split by patient.</li>\n</ul>\n<div class=\"widget\" data-widget=\"saliency\"></div>\n<div class=\"widget\" data-widget=\"dataset-shift\"></div>\n<p><strong>Try it (4 minutes).</strong> In <strong>Dataset shift</strong>, move only the <strong>Label-shift disease prevalence</strong> slider: calibration moves while the AUC stays about 0.921, so a deployment site with a different prevalence needs recalibration, not a new model. Restore the training population, then set <strong>Concept shift</strong> to 1: the biomarker loses all its signal and the AUC falls to 0.5, which no recalibration can repair. In the saliency lab above, switch between the lesion model and the shortcut model, then remove the marker: the shortcut model's apparent evidence disappears, which is how a hospital-marker shortcut like the one in the pneumonia study is exposed.</p>\n\n<div class=\"callout exam\">\n<p>Architecture-choice questions reward matching the data: 3D CNN for volumes, multimodal fusion for images plus tabular clinical data, and the combination when both apply. Reading passages on CNNs stress that they learn features directly from pixels, that transfer learning addresses scarce labels, and that saliency maps and Grad-CAM let clinicians check what the model looked at.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>A graph neural network is the right tool for data that are naturally a graph (connectomes, molecules, patient networks), not for an MRI volume plus a table of clinical variables. And a heat map showing where a model \"looked\" does not prove the model is right; it can reveal shortcuts, but it is not an explanation of the reasoning.</p>\n</div>\n",
      "keyPoints": [
        "CT/MRI are 3D: use 3D CNNs (or patches, 2.5D); windowing and normalisation come first",
        "Whole-slide pathology images are gigapixel: tile into patches and use multiple-instance learning from slide-level labels",
        "Multimodal fusion: early (inputs), intermediate (joint features, most common) or late (predictions)",
        "MRI plus clinical data for early Alzheimer's: a 3D CNN branch inside a multimodal network",
        "IDx-DR (2018) was the first FDA-authorised autonomous AI diagnostic; Gulshan 2016 (retinopathy) and Esteva 2017 (skin) are landmark papers",
        "Shortcut learning, dataset shift, label noise and patient-level leakage are the classic failure modes; validate externally",
        "3D conv params = (k³ · C_in + 1) × C_out"
      ],
      "videos": [
        {
          "id": "2ZXYM1h9pgY",
          "note": "MIT lecture: machine learning for mammography, a full clinical case study."
        },
        {
          "id": "PKCMH5KOcxQ",
          "note": "MIT lecture: machine learning for pathology and whole-slide images."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "For early Alzheimer's detection from brain MRI plus clinical data, which design fits best?",
          "options": [
            "A 2D CNN on one axial slice",
            "A graph neural network",
            "A 3D CNN branch for the MRI combined with clinical features in a multimodal network",
            "A recurrent network on the clinical data alone"
          ],
          "answer": 2,
          "explain": "The MRI is volumetric (3D CNN) and must be fused with tabular clinical data (multimodal)."
        },
        {
          "type": "numeric",
          "q": "How many parameters (with biases) does a 3D convolution layer with 16 filters of 3 × 3 × 3 have on a 2-channel input (for example T1 and FLAIR)?",
          "answer": 880,
          "tolerance": 0,
          "explain": "\\((27 \\times 2 + 1) \\times 16 = 55 \\times 16 = 880\\)."
        },
        {
          "type": "mcq",
          "q": "A whole-slide image has only a slide-level label \"metastasis present\". Which approach fits?",
          "options": [
            "Resize the slide to 224 × 224",
            "Multiple-instance learning over tiles",
            "Histogram equalisation alone",
            "A single dense layer on all pixels"
          ],
          "answer": 1,
          "explain": "MIL treats the slide as a bag of tiles with one bag label; resizing a gigapixel slide destroys the cellular detail."
        },
        {
          "type": "tf",
          "q": "A pneumonia classifier that performs well on internal test data from the same hospitals is guaranteed to perform equally well at a new hospital.",
          "answer": false,
          "explain": "Dataset shift and shortcut learning mean external validation is needed."
        },
        {
          "type": "mcq",
          "q": "A model must classify seizure type from 30 seconds of 19-channel EEG, using both the pattern across electrodes and how it evolves over time. Which design fits best?",
          "options": [
            "A generative adversarial network",
            "A CNN on each short window followed by an LSTM over the windows",
            "A single dense layer on the raw signal",
            "Histogram equalisation followed by k-means"
          ],
          "answer": 1,
          "explain": "The CNN extracts the spatial pattern in each window and the LSTM models its course over time (CNN-LSTM). A GAN generates data; a single dense layer ignores both structure in space and order in time; the last option is image preprocessing plus clustering."
        }
      ],
      "examQuestions": [
        "1403-092",
        "1404-085"
      ]
    },
    {
      "id": "m08-l10",
      "title": "Radiomics: turning images into numbers",
      "minutes": 30,
      "topics": [
        "IMG-08"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Emphasis: further study. No past paper has yet asked about radiomics (topic IMG-08); it is prescribed curriculum. What to do: give the pipeline in order (acquisition, segmentation, pre-processing, feature extraction, feature selection, modelling); name the feature families (shape, first-order histogram, texture such as GLCM and GLRLM); state the two weaknesses (poor reproducibility across scanners and contours, and overfitting when features outnumber patients). Tiny example: for the 3 × 3 image below, GLCM contrast for the right-hand neighbour is 0.333. Common trap: selecting features on the whole dataset before cross-validation, which leaks the test folds. No lab.</p>\n</div>\n\n\n<p><span class=\"term\" data-term=\"Radiomics\">Radiomics</span> extracts large numbers of quantitative, hand-defined features from medical images (shape, intensity, texture) and relates them to diagnosis, genotype or outcome. The premise is that images contain information about tumour biology and heterogeneity that the eye does not quantify. It is the \"classical machine learning\" counterpart of end-to-end deep learning.</p>\n\n<h2>The pipeline</h2>\n<ol>\n<li><strong>Image acquisition</strong> with known, ideally standardised protocols (scanner, slice thickness, reconstruction kernel).</li>\n<li><strong>Segmentation</strong> of the region of interest (tumour), manual, semi-automatic or with a U-Net. Inter-observer variation in contours changes the features.</li>\n<li><strong>Pre-processing</strong>: resampling to isotropic voxels, intensity normalisation, discretisation of grey levels into bins.</li>\n<li><strong>Feature extraction</strong> (often hundreds to thousands of features, e.g. with the open-source PyRadiomics library):\n  <ul>\n  <li><em>Shape</em>: volume, surface area, sphericity, maximum diameter.</li>\n  <li><em>First-order (histogram)</em>: mean, variance, skewness, kurtosis, energy, entropy of the intensities.</li>\n  <li><em>Texture (second and higher order)</em>: GLCM (grey-level co-occurrence matrix), GLRLM (run lengths), GLSZM (size zones), NGTDM; features such as contrast, homogeneity, correlation.</li>\n  <li><em>Filtered</em>: the same features after wavelet or Laplacian-of-Gaussian filtering.</li>\n  </ul></li>\n<li><strong>Feature selection and modelling</strong>: remove unstable and redundant features, select with LASSO or similar, then fit a model (logistic or Cox regression, random forest) and validate, ideally externally.</li>\n</ol>\n\n<h2>A texture feature by hand</h2>\n<div class=\"callout example\">\n<p>A 3 × 3 image with two grey levels:</p>\n\\[ \\begin{bmatrix} 0 & 0 & 1 \\\\ 0 & 1 & 1 \\\\ 1 & 1 & 1 \\end{bmatrix} \\]\n<p>The GLCM for the offset \"one pixel to the right\" counts the horizontal neighbour pairs (left value, right value). Row 1 gives (0, 0) and (0, 1); row 2 gives (0, 1) and (1, 1); row 3 gives (1, 1) twice. Counts: (0, 0) = 1, (0, 1) = 2, (1, 0) = 0, (1, 1) = 3, total 6. As probabilities: 1/6, 2/6, 0, 3/6.</p>\n<p><strong>GLCM contrast</strong> \\(= \\sum_{i,j} (i - j)^2 p(i, j) = (0 - 1)^2 \\times 2/6 = 0.333\\): only the (0, 1) pairs differ. <strong>Energy</strong> (angular second moment) \\(= \\sum p^2 = (1 + 4 + 9)/36 = 0.389\\). A uniform region would have contrast 0 and energy 1; a heterogeneous tumour has high contrast and low energy.</p>\n<p><strong>First-order entropy</strong> of the intensity histogram \\(-\\sum_k p_k \\log_2 p_k\\): here 3 zeros and 6 ones, so \\(-(\\tfrac{1}{3}\\log_2 \\tfrac{1}{3} + \\tfrac{2}{3}\\log_2 \\tfrac{2}{3}) \\approx 0.918\\) bits. Four equally frequent grey levels would give exactly 2 bits.</p>\n</div>\n\n<h2>The big problems: reproducibility and overfitting</h2>\n<ul>\n<li><strong>Many features, few patients.</strong> 1,000 features on 100 patients will always find something that \"predicts\" the outcome by chance. Strict feature selection inside cross-validation (never before splitting), and an independent test cohort, are mandatory.</li>\n<li><strong>Feature instability.</strong> Texture features change with scanner, slice thickness, reconstruction kernel, bin width and contour. Test-retest and inter-observer studies (with the intraclass correlation coefficient) identify stable features; ComBat harmonisation adjusts for scanner or site effects.</li>\n<li><strong>Standardisation.</strong> The Image Biomarker Standardisation Initiative (IBSI) defines features and their computation so that software packages agree; the Radiomics Quality Score (RQS, Lambin and colleagues, 2017) grades study methodology.</li>\n</ul>\n<div class=\"callout clinical\">\n<p>Aerts and colleagues (Nature Communications, 2014) showed a radiomic signature of tumour heterogeneity on CT was prognostic in lung and head-and-neck cancer cohorts. Radiomics has been studied for predicting mutation status, treatment response and survival, but few signatures have reached routine practice because of the reproducibility problems above.</p>\n</div>\n\n<table class=\"data\">\n<thead><tr><th></th><th>Radiomics</th><th>Deep learning</th></tr></thead>\n<tbody>\n<tr><td>Features</td><td>Hand-defined (shape, histogram, texture), interpretable by name</td><td>Learned from pixels, abstract</td></tr>\n<tr><td>Needs segmentation?</td><td>Yes, usually</td><td>Not necessarily</td></tr>\n<tr><td>Data needed</td><td>Smaller cohorts workable</td><td>Larger datasets, or transfer learning</td></tr>\n<tr><td>Main risk</td><td>Overfitting many features; instability across scanners</td><td>Overfitting; shortcut learning; opacity</td></tr>\n</tbody>\n</table>\n<p>Hybrid \"deep radiomics\" uses CNN feature vectors in place of, or alongside, hand-crafted features.</p>\n\n<div class=\"callout pitfall\">\n<p>Selecting the \"best\" features on the whole dataset and then cross-validating the model is leakage: the selection has already seen the test folds. Selection must be repeated inside each training fold.</p>\n</div>\n<div class=\"callout exam\">\n<p>No past paper has asked radiomics yet. If it appears, expect definitions: what radiomics is (high-throughput extraction of quantitative features), the order of the pipeline (acquisition, segmentation, pre-processing, extraction, selection, modelling), the feature classes (shape, first-order, texture such as GLCM) and its weaknesses (reproducibility, overfitting with many features).</p>\n</div>\n",
      "keyPoints": [
        "Radiomics = high-throughput extraction of quantitative features from images, related to diagnosis, biology or outcome",
        "Pipeline: acquisition → segmentation → pre-processing (resampling, discretisation) → feature extraction → selection → modelling and validation",
        "Feature classes: shape, first-order (histogram: mean, skewness, kurtosis, entropy), texture (GLCM, GLRLM, GLSZM), filtered (wavelet, LoG)",
        "GLCM counts pairs of grey levels at a given offset; contrast = Σ (i − j)² p(i, j)",
        "Main problems: many features and few patients (overfitting), instability across scanners and contours",
        "IBSI standardises feature definitions; the Radiomics Quality Score grades studies; ComBat harmonises sites",
        "Feature selection must happen inside cross-validation folds to avoid leakage"
      ],
      "videos": [
        {
          "id": "oN-qZx8VjQc",
          "note": "What radiomics is and how a study is organised."
        },
        {
          "id": "ZF1rTtRW3eQ",
          "note": "PyRadiomics: feature classes and extraction in practice."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which is the correct order of a radiomics workflow?",
          "options": [
            "Feature extraction → segmentation → acquisition → modelling",
            "Acquisition → segmentation → feature extraction → feature selection and modelling",
            "Segmentation → acquisition → modelling → feature extraction",
            "Acquisition → modelling → segmentation → feature extraction"
          ],
          "answer": 1,
          "explain": "You need images, then the region of interest, then features from it, then selection and a model."
        },
        {
          "type": "multi",
          "q": "Which are texture (second-order or higher) feature families? (choose all that apply)",
          "options": [
            "GLCM",
            "Sphericity",
            "GLRLM",
            "Mean intensity"
          ],
          "answer": [
            0,
            2
          ],
          "explain": "Co-occurrence and run-length matrices describe spatial patterns of grey levels. Sphericity is a shape feature; mean intensity is first-order."
        },
        {
          "type": "numeric",
          "q": "For the row of pixels 0 1 0 1 (offset: one to the right, 3 pairs), what is the GLCM contrast? (pairs are (0,1), (1,0), (0,1))",
          "answer": 1,
          "tolerance": 0,
          "explain": "All three pairs differ by 1, so contrast \\(= \\sum (i - j)^2 p = 1 \\times 1 = 1\\)."
        },
        {
          "type": "tf",
          "q": "Radiomic texture features are stable across scanners and slice thicknesses, so harmonisation is rarely needed.",
          "answer": false,
          "explain": "They are notoriously sensitive to acquisition and reconstruction; test-retest studies and harmonisation (e.g. ComBat) address this."
        }
      ],
      "examQuestions": []
    }
  ],
  "flashcards": [
    {
      "id": "m08-f01",
      "front": "Which filter removes salt-and-pepper noise while keeping edges sharp?",
      "back": "The <strong>median</strong> filter (non-linear). Mean and Gaussian filters blur edges and are pulled by outliers.",
      "topics": [
        "IMG-09"
      ]
    },
    {
      "id": "m08-f02",
      "front": "Opening versus closing in morphology?",
      "back": "<strong>Opening</strong> = erosion then dilation: removes small specks. <strong>Closing</strong> = dilation then erosion: fills small holes.",
      "topics": [
        "IMG-09"
      ]
    },
    {
      "id": "m08-f03",
      "front": "Histogram equalisation: what does it do and how?",
      "back": "Stretches contrast by mapping each grey level through the cumulative histogram: \\(s_k = \\operatorname{round}((L-1)\\,\\text{CDF}(k))\\). CLAHE does it locally with a clip limit.",
      "topics": [
        "IMG-09"
      ]
    },
    {
      "id": "m08-f04",
      "front": "Convolution theorem?",
      "back": "Convolution in the image domain = multiplication in the frequency (Fourier) domain. Low-pass blurs; high-pass keeps edges. MRI k-space is the image's Fourier transform.",
      "topics": [
        "IMG-09"
      ]
    },
    {
      "id": "m08-f05",
      "front": "Output size of a convolution or pooling layer?",
      "back": "\\(\\left\\lfloor \\dfrac{n + 2p - k}{s} \\right\\rfloor + 1\\), separately for height and width. Output depth = number of filters (pooling: unchanged).",
      "topics": [
        "IMG-01"
      ]
    },
    {
      "id": "m08-f06",
      "front": "Input 128 × 128, kernel 3 × 5, stride 1 (rows) and 3 (columns), no padding: output?",
      "back": "Rows \\(128 - 3 + 1 = 126\\); columns \\(\\lfloor 123/3 \\rfloor + 1 = 42\\). Output \\(126 \\times 42\\).",
      "topics": [
        "IMG-01"
      ]
    },
    {
      "id": "m08-f07",
      "front": "Is a convolution layer invariant to translation, rotation or scale?",
      "back": "Translation <strong>equivariant</strong> by design (pooling makes it approximately invariant). Not rotation or scale invariant: those come from augmentation.",
      "topics": [
        "IMG-01"
      ]
    },
    {
      "id": "m08-f08",
      "front": "Parameters of a convolution layer?",
      "back": "\\((k_h k_w C_{in} + 1) \\times C_{out}\\). Biases = \\(C_{out}\\). Independent of input height/width, stride and padding.",
      "topics": [
        "IMG-01",
        "IMG-02"
      ]
    },
    {
      "id": "m08-f09",
      "front": "Parameters of one 1 × 1 filter on a 64 × 64 × 16 input?",
      "back": "\\(16 + 1 = 17\\) (it is a \\(1 \\times 1 \\times 16\\) filter plus a bias).",
      "topics": [
        "IMG-01"
      ]
    },
    {
      "id": "m08-f10",
      "front": "Trainable parameters in max pooling, ReLU, flatten, batch norm?",
      "back": "0, 0, 0, and batch norm 2 per channel (\\(\\gamma, \\beta\\)); its running mean and variance are not trained.",
      "topics": [
        "IMG-01"
      ]
    },
    {
      "id": "m08-f11",
      "front": "1 × 1 convolution versus pooling: which dimensions does each change?",
      "back": "1 × 1 conv (stride 1): changes <strong>channels</strong>, keeps H and W. Pooling: changes <strong>H and W</strong>, keeps channels.",
      "topics": [
        "IMG-01",
        "IMG-02"
      ]
    },
    {
      "id": "m08-f12",
      "front": "Main purpose of pooling, and which layer runs fastest?",
      "back": "Pooling reduces spatial dimensions (and so computation), enlarges the receptive field and adds some translation invariance. Max pooling is cheapest: only comparisons, no weights.",
      "topics": [
        "IMG-01"
      ]
    },
    {
      "id": "m08-f13",
      "front": "Multiplications in a convolution layer?",
      "back": "\\(H_{out} W_{out} C_{out} \\times k_h k_w C_{in}\\).",
      "topics": [
        "IMG-01"
      ]
    },
    {
      "id": "m08-f14",
      "front": "One idea each: AlexNet, VGG, Inception, ResNet, DenseNet, EfficientNet.",
      "back": "AlexNet: deep CNN on GPUs + ReLU + dropout. VGG: stacked 3 × 3. Inception: parallel branches + 1 × 1 bottlenecks. ResNet: \\(F(x) + x\\) skips. DenseNet: concatenate all earlier maps. EfficientNet: compound scaling of depth, width, resolution.",
      "topics": [
        "IMG-02"
      ]
    },
    {
      "id": "m08-f15",
      "front": "Why do residual connections help very deep networks?",
      "back": "\\(y = F(x) + x\\) gives \\(\\partial y / \\partial x = \\partial F / \\partial x + 1\\): an identity path for the gradient, which counters vanishing gradients and the degradation problem.",
      "topics": [
        "IMG-02"
      ]
    },
    {
      "id": "m08-f16",
      "front": "Feature extraction versus fine-tuning?",
      "back": "Feature extraction: freeze the pre-trained backbone, train a new head. Fine-tuning: also update some or all pre-trained layers with a small learning rate.",
      "topics": [
        "IMG-03"
      ]
    },
    {
      "id": "m08-f17",
      "front": "Main purpose of transfer learning in medical imaging?",
      "back": "To overcome scarce annotated data by fine-tuning a model pre-trained on a large dataset (e.g. ImageNet) on the smaller medical dataset.",
      "topics": [
        "IMG-03"
      ]
    },
    {
      "id": "m08-f18",
      "front": "Dice and IoU formulas and their relation?",
      "back": "Dice \\(= \\dfrac{2TP}{2TP + FP + FN}\\); IoU \\(= \\dfrac{TP}{TP + FP + FN}\\). Dice \\(= \\dfrac{2\\,\\text{IoU}}{1 + \\text{IoU}}\\), IoU \\(= \\dfrac{\\text{Dice}}{2 - \\text{Dice}}\\).",
      "topics": [
        "IMG-04"
      ]
    },
    {
      "id": "m08-f19",
      "front": "What do U-Net's skip connections do?",
      "back": "Concatenate high-resolution encoder feature maps into the decoder, restoring the spatial detail lost by pooling for precise boundaries.",
      "topics": [
        "IMG-04"
      ]
    },
    {
      "id": "m08-f20",
      "front": "What is nnU-Net?",
      "back": "A self-configuring U-Net framework (Isensee et al., Nature Methods 2021) that sets preprocessing, architecture, training and post-processing from the dataset's properties; the standard medical segmentation baseline.",
      "topics": [
        "IMG-04"
      ]
    },
    {
      "id": "m08-f21",
      "front": "One-stage versus two-stage detectors?",
      "back": "Two-stage (R-CNN, Fast/Faster/Mask R-CNN): propose regions, then classify. One-stage (YOLO, SSD, RetinaNet): predict boxes in one pass; faster.",
      "topics": [
        "IMG-05"
      ]
    },
    {
      "id": "m08-f22",
      "front": "ViT on 224 × 224 with 16 × 16 patches: how many tokens?",
      "back": "\\(14 \\times 14 = 196\\) patches + 1 [CLS] = 197 tokens.",
      "topics": [
        "IMG-06"
      ]
    },
    {
      "id": "m08-f23",
      "front": "Why do ViTs need more data than CNNs?",
      "back": "They lack the inductive biases of convolution (locality, translation equivariance), so they must learn them from data.",
      "topics": [
        "IMG-06"
      ]
    },
    {
      "id": "m08-f24",
      "front": "Best architecture for MRI volume + clinical variables (e.g. early Alzheimer's)?",
      "back": "A multimodal network with a 3D CNN branch for the volume and a branch for the tabular clinical data, fused (usually at the feature level).",
      "topics": [
        "IMG-07"
      ]
    },
    {
      "id": "m08-f25",
      "front": "How are gigapixel whole-slide images handled?",
      "back": "Tiled into patches; multiple-instance learning aggregates patch features to a slide-level prediction; stain normalisation reduces site differences.",
      "topics": [
        "IMG-07"
      ]
    },
    {
      "id": "m08-f26",
      "front": "Radiomics pipeline?",
      "back": "Acquisition → segmentation → pre-processing → feature extraction (shape, first-order, texture, filtered) → feature selection → modelling and (external) validation.",
      "topics": [
        "IMG-08"
      ]
    },
    {
      "id": "m08-f27",
      "front": "Two main weaknesses of radiomics?",
      "back": "Overfitting (many features, few patients) and poor reproducibility across scanners, protocols and contours (addressed by IBSI, test-retest studies, harmonisation).",
      "topics": [
        "IMG-08"
      ]
    },
    {
      "id": "m08-f28",
      "front": "Which structure extracts spatiotemporal information from EEG (or video), and why?",
      "back": "CNN-LSTM: the convolution learns local spatial patterns in each short window; the LSTM models how those window features evolve over time. A CNN alone misses long temporal dependencies; an LSTM alone ignores the spatial layout.",
      "topics": [
        "IMG-07"
      ]
    },
    {
      "id": "m08-f29",
      "front": "An image encoder feeds a text decoder that writes a radiology report. What architecture is this, and where is it best known from?",
      "back": "An encoder-decoder (sequence-to-sequence) model, best known from machine translation; with an image as input it does image captioning and report generation. Aligning two films first is only pre-processing, not the task.",
      "topics": [
        "IMG-07"
      ]
    }
  ],
  "glossary": [
    {
      "term": "Kernel",
      "def": "A small matrix of weights slid over an image; in classical processing designed by hand, in a CNN learned (also called a filter)."
    },
    {
      "term": "Feature map",
      "def": "The 2-D output of one filter applied across the whole input; a convolution layer outputs one per filter."
    },
    {
      "term": "Stride",
      "def": "The step size between successive positions of a kernel or pooling window; stride 2 roughly halves the output size."
    },
    {
      "term": "Padding",
      "def": "Extra border pixels (usually zeros) added around the input; 'same' padding keeps the output size, 'valid' means none."
    },
    {
      "term": "Receptive field",
      "def": "The region of the input image that influences one output value; it grows with depth, stride and pooling."
    },
    {
      "term": "Pooling",
      "def": "A parameter-free downsampling of each feature map (max or average over a window) that reduces height and width but not the number of channels."
    },
    {
      "term": "Global average pooling",
      "def": "Averaging each entire feature map to one number, turning H × W × C into a vector of C values."
    },
    {
      "term": "1×1 convolution",
      "def": "A convolution with a 1 × 1 kernel that mixes channels at each pixel; it changes the number of channels without changing height and width."
    },
    {
      "term": "Translation equivariance",
      "def": "The property that shifting the input shifts the output by the same amount; convolution has it by design."
    },
    {
      "term": "Weight sharing",
      "def": "Using the same kernel weights at every position of the image, so the parameter count does not depend on image size."
    },
    {
      "term": "Residual connection",
      "def": "A skip path that adds a block's input to its output (y = F(x) + x), introduced by ResNet to train very deep networks."
    },
    {
      "term": "Batch normalisation",
      "def": "Normalising each channel over the mini-batch and rescaling with learned γ and β; 2 trainable parameters per channel."
    },
    {
      "term": "Transfer learning",
      "def": "Reusing a model pre-trained on a large dataset as the starting point for a related task with less data."
    },
    {
      "term": "Fine-tuning",
      "def": "Continuing to train some or all pre-trained layers on the new dataset, usually with a small learning rate."
    },
    {
      "term": "Semantic segmentation",
      "def": "Assigning a class label to every pixel of an image."
    },
    {
      "term": "U-Net",
      "def": "An encoder-decoder segmentation network with skip connections that concatenate encoder features into the decoder (2015, designed for biomedical images)."
    },
    {
      "term": "Dice coefficient",
      "def": "Overlap score 2|A∩B| / (|A| + |B|), equal to the pixel-wise F1 score; 0 = no overlap, 1 = perfect."
    },
    {
      "term": "IoU",
      "def": "Intersection over union (Jaccard index), |A∩B| / |A∪B|; used for masks and bounding boxes."
    },
    {
      "term": "Non-maximum suppression",
      "def": "Post-processing in detection that keeps the highest-scoring box and removes boxes overlapping it above an IoU threshold."
    },
    {
      "term": "Vision Transformer",
      "def": "A transformer applied to a sequence of image patches with position embeddings and a [CLS] token (ViT, 2020)."
    },
    {
      "term": "Multiple-instance learning",
      "def": "Learning from labelled bags of unlabelled instances, e.g. a slide-level diagnosis over thousands of tiles."
    },
    {
      "term": "Hounsfield unit",
      "def": "The CT intensity scale: about −1000 for air, 0 for water, higher for dense tissue such as bone."
    },
    {
      "term": "Radiomics",
      "def": "High-throughput extraction of quantitative shape, intensity and texture features from medical images for diagnosis or prognosis."
    },
    {
      "term": "GLCM",
      "def": "Grey-level co-occurrence matrix: counts how often pairs of grey levels occur at a given offset; the basis of many texture features."
    },
    {
      "term": "Histogram equalisation",
      "def": "A contrast enhancement that remaps grey levels through the cumulative histogram so they spread over the full range."
    },
    {
      "term": "Morphological operations",
      "def": "Shape operations on images with a structuring element: erosion, dilation, opening and closing."
    },
    {
      "term": "CNN-LSTM",
      "def": "A hybrid network in which a CNN extracts spatial features from each time window and an LSTM models how they change over time; used for EEG, ultrasound and endoscopy video."
    },
    {
      "term": "Encoder-decoder",
      "def": "A network with an encoder that compresses the input into features and a decoder that generates the output from them; the design behind machine translation, image captioning, report generation and U-Net."
    }
  ],
  "cheatsheet": "\n<h3>Convolution arithmetic</h3>\n<ul>\n<li>Output size (each dimension separately): \\(\\lfloor (n + 2p - k)/s \\rfloor + 1\\). Depth = number of filters. Same padding (s = 1): \\(p = (k-1)/2\\).</li>\n<li>Conv params \\(= (k_h k_w C_{in} + 1) C_{out}\\); weights only \\(k_h k_w C_{in} C_{out}\\); biases \\(= C_{out}\\). Not affected by H, W, stride, padding.</li>\n<li>Dense params \\(= (n_{in} + 1) n_{out}\\). Pooling, ReLU, flatten, dropout: 0. Batch norm: 2 per channel.</li>\n<li>1 × 1 filter on \\(H \\times W \\times C\\): \\(C + 1\\) params. 3D conv: \\((k^3 C_{in} + 1) C_{out}\\).</li>\n<li>Conv multiplications \\(= H_{out} W_{out} C_{out} \\times k_h k_w C_{in}\\). Cost: conv ≫ BN > avg pool > max pool.</li>\n<li>Sanity: a conv total must be a multiple of \\(C_{out}\\); a flatten length must be a multiple of the channel count.</li>\n<li>Stacked 3 × 3: receptive field \\(L(k-1)+1\\) (2 → 5 × 5, 3 → 7 × 7). Transposed conv: \\((n-1)s - 2p + k\\).</li>\n</ul>\n<table class=\"data\">\n<thead><tr><th>Quick checks</th><th>Answer</th></tr></thead>\n<tbody>\n<tr><td>(10,10,3), three 2 × 2 filters, s 2, p 0</td><td>(5, 5, 3)</td></tr>\n<tr><td>128 × 128, 3 × 5 kernel, strides 1 and 3</td><td>126 × 42</td></tr>\n<tr><td>16 × 19, 4 × 3 kernel, s 2, p 0, flattened</td><td>7 × 9 = 63</td></tr>\n<tr><td>5 × 5 × 3 input, four 3 × 3 × 3 filters</td><td>108 weights + 4 biases = 112</td></tr>\n<tr><td>Conv 16 filters 4 × 4 on 8 channels</td><td>(128 + 1) × 16 = 2,064</td></tr>\n</tbody>\n</table>\n<h3>What changes what</h3>\n<ul>\n<li>1 × 1 conv (s 1): channels only. Pooling: H and W only, 0 params. GAP: H × W × C → C.</li>\n<li>Pooling purpose: shrink spatial size → less computation; bigger receptive field; some translation invariance.</li>\n<li>Convolution: translation <em>equivariant</em>; not rotation or scale invariant (use augmentation).</li>\n</ul>\n<h3>Architectures</h3>\n<ul>\n<li>LeNet (digits) · AlexNet 2012 (GPU, ReLU, dropout) · VGG (3 × 3 stacks, 138M) · Inception (parallel + 1 × 1) · ResNet (\\(F(x)+x\\), vanishing gradients) · DenseNet (concatenate all) · EfficientNet (compound scaling).</li>\n<li>Multi-head attention: heads <em>concatenated</em> + projection, not averaged. U-Net skips: keep spatial detail.</li>\n</ul>\n<h3>Transfer learning</h3>\n<ul>\n<li>Purpose: fine-tune a pre-trained model on a small new dataset → overcomes scarce labels. Small data: freeze backbone, train head; more data: fine-tune more layers, small learning rate.</li>\n</ul>\n<h3>Segmentation and detection</h3>\n<ul>\n<li>Dice \\(= 2TP/(2TP+FP+FN)\\); IoU \\(= TP/(TP+FP+FN)\\); Dice \\(= 2I/(1+I)\\); IoU \\(= D/(2-D)\\). Pixel accuracy misleads for small lesions.</li>\n<li>U-Net = encoder + decoder + skip (concatenate). nnU-Net = self-configuring baseline.</li>\n<li>Two-stage: R-CNN → Fast → Faster (RPN) → Mask R-CNN. One-stage: YOLO, SSD, RetinaNet. NMS removes duplicate boxes; mAP@0.5.</li>\n<li>ViT: (224/16)² = 196 patches + CLS = 197 tokens; weaker inductive bias → needs more data.</li>\n</ul>\n<h3>Medical imaging and radiomics</h3>\n<ul>\n<li>Volumes → 3D CNN; image + clinical data → multimodal fusion; MRI + clinical (Alzheimer's) → 3D CNN inside multimodal network. WSI → tiles + MIL.</li>\n<li>EEG or video (space + time) → CNN-LSTM. Image → report text → encoder-decoder (seq2seq, as in machine translation). Multiclass output → softmax; multi-label → sigmoid.</li>\n<li>Failures: shortcut learning, dataset shift, patient-level leakage → external validation.</li>\n<li>Radiomics: acquisition → segmentation → pre-processing → features (shape, first-order, GLCM/GLRLM texture) → selection (inside CV) → model. Weak points: reproducibility, overfitting.</li>\n<li>Image processing: median for salt-and-pepper; Sobel/Laplacian edges (kernels sum to 0); histogram equalisation via CDF; opening removes specks, closing fills holes; conv in space = product in frequency.</li>\n</ul>\n",
  "answerGuides": {
    "1400-089": {
      "correct": 1,
      "keyPoints": [
        "Pooling layers have no trainable parameters and do almost no arithmetic",
        "Max pooling: only comparisons (k² − 1 per output value)",
        "Average pooling: k² − 1 additions plus one division per output value",
        "Convolution (many multiply-adds per output) is the slowest; batch norm needs statistics plus subtract, divide, scale and shift for every element"
      ],
      "model": "<p><strong>B (max pooling) is the best answer.</strong> Compare the work each layer does for one output value, using a 2×2 window as an example.</p>\n<ul>\n<li><strong>Convolution</strong>: a \\(k \\times k \\times C_{in}\\) filter needs \\(k^2 C_{in}\\) multiplications and about as many additions for <em>every</em> output position of <em>every</em> filter. For a 3×3 filter over 64 channels that is \\(3 \\cdot 3 \\cdot 64 = 576\\) multiply-adds per output value. This is by far the most expensive layer in a CNN.</li>\n<li><strong>Batch normalization</strong>: for each element it subtracts the mean, divides by the standard deviation, multiplies by \\(\\gamma\\) and adds \\(\\beta\\) (and in training it must first compute the batch mean and variance). Cheap compared with convolution, but more work per element than pooling, and it does not shrink the tensor.</li>\n<li><strong>Average pooling</strong>: 2×2 window: 3 additions and 1 division per output value.</li>\n<li><strong>Max pooling</strong>: 2×2 window: 3 comparisons per output value, nothing else.</li>\n</ul>\n<p>Both pooling layers are parameter-free and reduce the tensor size, so they are the fastest. Between them, max pooling avoids the final division, so it is the lightest. Note on ambiguity: in practice on a GPU max and average pooling run in almost identical time (both are limited by memory reads, not arithmetic), so the question is really testing \"pooling is cheapest, and max pooling does the fewest operations\".</p>",
      "mistakes": [
        "Choosing batch normalization because it has few parameters (it still does several operations per element)",
        "Thinking average and max pooling differ in parameter count (both have zero)",
        "Confusing parameter count with run time"
      ],
      "lessons": [
        "m08-l04"
      ]
    },
    "1400-095": {
      "correct": 2,
      "keyPoints": [
        "Convolution shares one filter across all positions: shifting the input shifts the output (translation equivariance)",
        "Convolution is not built to handle rescaling or rotation; those need data augmentation or special architectures",
        "Strict translation invariance comes from pooling and global pooling, not from the convolution alone",
        "Of the four options, only the translation property belongs to convolution"
      ],
      "model": "<p><strong>C (translation) is the best answer.</strong> A convolution slides the same filter over every position of the image. If a lesion moves 10 pixels to the right in the input, the same filter response appears 10 pixels to the right in the feature map. Formally this is <em>translation equivariance</em>: \\(f(\\text{shift}(x)) = \\text{shift}(f(x))\\). It is the only one of the three properties built into convolution by weight sharing.</p>\n<ul>\n<li><strong>A (scale)</strong>: a filter tuned to a 5-pixel edge pattern does not respond the same way to the structure enlarged 2×. CNNs gain some robustness to scale only through training data (augmentation) or multi-scale designs.</li>\n<li><strong>B (rotation)</strong>: a vertical-edge filter does not detect a horizontal edge. Rotation robustness again has to be learned from augmented data.</li>\n<li><strong>D (all three)</strong>: wrong, because A and B are wrong.</li>\n</ul>\n<p>Ambiguity: strictly, a single convolution layer is translation <em>equivariant</em>, not invariant; the output map moves with the input. True invariance (same output wherever the object is) needs pooling, especially global pooling, on top. The exam uses \"independent of shift\" loosely, and C is clearly the intended answer.</p>",
      "mistakes": [
        "Picking 'all three' because CNNs are known to be robust in general",
        "Not knowing the difference between equivariance (output shifts with the input) and invariance (output does not change)"
      ],
      "lessons": [
        "m08-l02"
      ]
    },
    "1400-096": {
      "correct": 2,
      "keyPoints": [
        "Conv layer parameters = (k·k·C_in + 1) × number of filters",
        "Grayscale input means C_in = 1",
        "Pooling layers have 0 trainable parameters",
        "Fully connected parameters = n_in × n_out + n_out"
      ],
      "model": "<p><strong>C (the max-pooling layer) is correct.</strong> Count each option with grayscale input (\\(C_{in} = 1\\)).</p>\n<ul>\n<li><strong>A</strong>: 10 filters of 3×3: \\(10 \\times (3 \\cdot 3 \\cdot 1 + 1) = 10 \\times 10 = 100\\) parameters (90 without biases).</li>\n<li><strong>B</strong>: 8 filters of 5×5: \\(8 \\times (5 \\cdot 5 \\cdot 1 + 1) = 8 \\times 26 = 208\\) parameters (200 without biases).</li>\n<li><strong>C</strong>: max pooling from 10×10 to 5×5 (a 2×2 window with stride 2) just takes the largest value in each window. There is nothing to learn: <strong>0 parameters</strong>.</li>\n<li><strong>D</strong>: fully connected 20 → 4: \\(20 \\times 4 + 4 = 84\\) parameters.</li>\n</ul>\n<p>Zero is the minimum, so C wins regardless of whether biases are counted. The amount by which pooling shrinks the image (10×10 to 5×5) has no effect on the parameter count; it is there to distract you.</p>",
      "mistakes": [
        "Counting the 100 input or 25 output pixels of the pooling layer as parameters",
        "Choosing D because 84 is the smallest number that actually gets calculated, forgetting pooling has none",
        "Forgetting the bias terms (it does not change the answer here)"
      ],
      "lessons": [
        "m08-l03"
      ]
    },
    "1400-100": {
      "correct": 3,
      "keyPoints": [
        "A filter always spans the full input depth: a 1×1 filter on 16 channels is really 1×1×16",
        "Weights = 1 × 1 × 16 = 16; plus 1 bias = 17",
        "The spatial size 64×64 does not affect the parameter count"
      ],
      "model": "<p><strong>D (17) is correct.</strong> A convolution filter covers its spatial window <em>and all input channels</em>. With 16 input channels, a \"1×1\" filter is a \\(1 \\times 1 \\times 16\\) block of weights:</p>\n\\[ \\text{weights} = 1 \\times 1 \\times 16 = 16, \\qquad \\text{parameters} = 16 + 1\\ (\\text{bias}) = 17. \\]\n<p>The filter is then slid over all \\(64 \\times 64\\) positions using the same 17 numbers (weight sharing), so the image size does not enter the count.</p>\n<ul>\n<li><strong>A (2)</strong>: one weight plus one bias, which forgets the 16 channels.</li>\n<li><strong>B (1)</strong>: a single weight, forgetting both depth and bias.</li>\n<li><strong>C (4097)</strong>: \\(64 \\times 64 + 1\\), which wrongly treats the filter as having one weight per pixel, as a fully connected neuron would.</li>\n</ul>",
      "mistakes": [
        "Treating a 1×1 filter as a single number instead of 1×1×C_in",
        "Multiplying by the spatial size 64×64 (ignoring weight sharing)",
        "Forgetting the bias"
      ],
      "lessons": [
        "m08-l03"
      ]
    },
    "1401-073": {
      "correct": 1,
      "keyPoints": [
        "Output side = floor((N − k + 2p) / s) + 1",
        "(10 − 2 + 0)/2 + 1 = 5",
        "Output depth = number of filters = 3 (not input depth + 1)",
        "Bias adds parameters, not channels"
      ],
      "model": "<p><strong>B, (5, 5, 3), is correct.</strong> Use the output-size formula for each spatial side:</p>\n\\[ O = \\left\\lfloor \\frac{N - k + 2p}{s} \\right\\rfloor + 1 = \\left\\lfloor \\frac{10 - 2 + 0}{2} \\right\\rfloor + 1 = 4 + 1 = 5. \\]\n<p>So height and width are both 5. Each filter is \\(2 \\times 2 \\times 3\\) (it spans the 3 input channels) and produces one 2D feature map, so 3 filters give an output depth of 3. Output: \\((5, 5, 3)\\).</p>\n<ul>\n<li><strong>A (5,5,4)</strong> and <strong>C (4,4,4)</strong>: the \"4\" comes from adding the bias as an extra channel. A bias is one number added to each filter's output; it creates no new channel.</li>\n<li><strong>D (4,4,3)</strong>: comes from forgetting the \"+1\" in the formula (\\(8/2 = 4\\)).</li>\n</ul>\n<p>Quick check: with stride 2 and a 2×2 window, the windows tile the 10×10 image exactly (columns 1-2, 3-4, 5-6, 7-8, 9-10), which is 5 windows per side.</p>",
      "mistakes": [
        "Dropping the +1 in the output-size formula",
        "Counting the bias as an extra output channel",
        "Setting output depth equal to input depth instead of the number of filters"
      ],
      "lessons": [
        "m08-l02"
      ]
    },
    "1401-077": {
      "correct": 1,
      "keyPoints": [
        "Conv parameters = (k_h · k_w · C_in) · C_out weights + C_out biases",
        "One bias per filter, and one filter per output channel, so biases = output channels",
        "Weights depend on the input depth C_in",
        "Stride and padding change the output size, never the parameter count"
      ],
      "model": "<p><strong>B is correct.</strong> Write the parameter count of a convolution layer:</p>\n\\[ \\text{params} = \\underbrace{k_h \\, k_w \\, C_{in} \\, C_{out}}_{\\text{weights}} + \\underbrace{C_{out}}_{\\text{biases}}. \\]\n<p>Each filter has exactly one bias, and each filter makes one output channel, so the number of biases equals the number of (output) channels. Example: 16 filters of 3×3 on an RGB image have \\(3 \\cdot 3 \\cdot 3 \\cdot 16 = 432\\) weights and 16 biases.</p>\n<ul>\n<li><strong>A</strong>: false. \\(C_{in}\\) appears in the weight count; the same 3×3 filters on a 64-channel input need \\(3 \\cdot 3 \\cdot 64\\) weights each instead of \\(3 \\cdot 3 \\cdot 3\\).</li>\n<li><strong>C</strong> and <strong>D</strong>: false. Stride and padding only decide where the filter is placed and therefore the output size; the same weights are reused at every position.</li>\n</ul>\n<p>Small caveat: \"channels\" in B must mean output channels; if read as input channels it would be false. In the context of the question the output-channel reading is the intended one.</p>",
      "mistakes": [
        "Believing a filter is only k×k and ignores input depth",
        "Thinking stride or padding change the number of learned weights",
        "Reading 'channels' as input channels"
      ],
      "lessons": [
        "m08-l03"
      ]
    },
    "1401-084": {
      "correct": 1,
      "keyPoints": [
        "1×1 conv with stride 1, padding 0 keeps h and w unchanged",
        "1×1 conv changes the channel count to the number of filters (can reduce c)",
        "Max pooling works on each channel separately: reduces h and w, keeps c",
        "So: 1×1 conv controls depth, pooling controls spatial size"
      ],
      "model": "<p><strong>B is correct.</strong></p>\n<p><strong>1×1 convolution, stride 1, padding 0.</strong> Output side: \\(\\lfloor (h - 1 + 0)/1 \\rfloor + 1 = h\\), and likewise \\(w\\). So h and w <em>cannot</em> be reduced. Each 1×1 filter is \\(1 \\times 1 \\times c\\) and mixes the c channels at one pixel into one number; with \\(c'\\) filters the output is \\(h \\times w \\times c'\\). Choosing \\(c' < c\\) (for example 256 channels down to 64, as in Inception and ResNet bottlenecks) reduces depth.</p>\n<p><strong>Max pooling</strong> (for example 2×2, stride 2) is applied to each channel independently: \\(h \\times w \\times c \\rightarrow h/2 \\times w/2 \\times c\\). It shrinks the spatial size but keeps the channel count.</p>\n<ul>\n<li><strong>A</strong>: reversed; 1×1 conv reduces c, not h and w.</li>\n<li><strong>C</strong>: wrong for h and w (stride 1, no padding keeps them).</li>\n<li><strong>D</strong>: wrong for c (standard pooling is per channel).</li>\n</ul>",
      "mistakes": [
        "Swapping the roles of 1×1 conv and pooling (option A)",
        "Thinking any convolution must shrink the spatial size",
        "Thinking pooling mixes channels"
      ],
      "lessons": [
        "m08-l04"
      ]
    },
    "1401-089": {
      "correct": 1,
      "keyPoints": [
        "Same idea as 1400-089: pooling is cheapest, convolution is most expensive",
        "Max pooling: only comparisons, no learned parameters",
        "Average pooling: additions plus a division",
        "Batch normalization: subtract, divide, scale and shift per element, plus batch statistics"
      ],
      "model": "<p><strong>B (max pooling) is the best answer.</strong> Per output value with a 2×2 window:</p>\n<ul>\n<li><strong>Convolution with bias</strong>: \\(k^2 C_{in}\\) multiply-adds plus one bias addition, repeated for every position and every filter. Example: a 3×3 filter on 32 channels is \\(3 \\cdot 3 \\cdot 32 = 288\\) multiply-adds per output. Slowest.</li>\n<li><strong>Batch normalization</strong>: about four operations per element (subtract mean, divide by standard deviation, multiply by \\(\\gamma\\), add \\(\\beta\\)), plus computing mean and variance during training, and the tensor does not get smaller.</li>\n<li><strong>Average pooling</strong>: 3 additions + 1 division.</li>\n<li><strong>Max pooling</strong>: 3 comparisons.</li>\n</ul>\n<p>Max pooling does the fewest and simplest operations, so it has the shortest run time. As with the 1400 version of this question, real GPU timings of max and average pooling are nearly equal, but on an operation count max pooling is lightest.</p>",
      "mistakes": [
        "Picking batch normalization because it has only two parameters per channel",
        "Ignoring that convolution's cost grows with kernel size and input depth",
        "Treating max and average pooling as identical and guessing"
      ],
      "lessons": [
        "m08-l04"
      ]
    },
    "1401-095": {
      "correct": 3,
      "keyPoints": [
        "Here 'zero padding' means padding p = 0 (no padding)",
        "Rows: floor((16 − 4)/2) + 1 = 7",
        "Columns: floor((19 − 3)/2) + 1 = 9",
        "Flattened length = 7 × 9 = 63"
      ],
      "model": "<p><strong>D (63) is correct.</strong> Apply the output-size formula separately to each dimension, with \\(p = 0\\) and \\(s = 2\\).</p>\n<p><strong>Rows</strong> (input 16, kernel height 4):</p>\n\\[ O_r = \\left\\lfloor \\frac{16 - 4}{2} \\right\\rfloor + 1 = \\lfloor 6 \\rfloor + 1 = 7. \\]\n<p><strong>Columns</strong> (input 19, kernel width 3):</p>\n\\[ O_c = \\left\\lfloor \\frac{19 - 3}{2} \\right\\rfloor + 1 = \\lfloor 8 \\rfloor + 1 = 9. \\]\n<p>The output is a \\(7 \\times 9\\) matrix; placing its rows one after another gives a vector of length \\(7 \\times 9 = 63\\).</p>\n<ul>\n<li><strong>B (56)</strong> \\(= 7 \\times 8\\): either pairing the kernel the wrong way round (rows \\(\\lfloor (16 - 3)/2 \\rfloor + 1 = 7\\), columns \\(\\lfloor (19 - 4)/2 \\rfloor + 1 = 8\\)) or forgetting the +1 on the columns (\\(16/2 = 8\\)). The kernel is 4 × 3 in the same (rows × columns) order as the 16 × 19 input, so 4 goes with 16 and 3 with 19.</li>\n<li><strong>C (64)</strong> \\(= 8 \\times 8\\): wrong arithmetic on both sides (for example \\(16/2\\) and \\(16/2\\)).</li>\n<li><strong>A (58)</strong>: does not correspond to any consistent calculation.</li>\n</ul>\n<p>Ambiguity: the Persian \"with padding zero\" could be read as \"padded with zeros\" (same padding). With \"same\" padding and stride 2 the output would be \\(\\lceil 16/2 \\rceil \\times \\lceil 19/2 \\rceil = 8 \\times 10 = 80\\), which is not an option, so \"padding = 0\" is the intended reading.</p>",
      "mistakes": [
        "Dropping the +1 in one dimension",
        "Using the kernel width with the row count (pairing 4 with 19 and 3 with 16)",
        "Reading 'zero padding' as same padding"
      ],
      "lessons": [
        "m08-l02"
      ]
    },
    "1402-099": {
      "correct": 1,
      "keyPoints": [
        "Same question as 1400-100 with options reordered",
        "1×1 filter on 16 channels = 1×1×16 = 16 weights",
        "16 + 1 bias = 17"
      ],
      "model": "<p><strong>B (17) is correct.</strong> A convolution filter always extends through the whole input depth. On a \\(64 \\times 64 \\times 16\\) input, a 1×1 filter is a \\(1 \\times 1 \\times 16\\) block:</p>\n\\[ 1 \\times 1 \\times 16 = 16 \\text{ weights}, \\qquad 16 + 1 \\text{ bias} = 17 \\text{ parameters}. \\]\n<p>The 64×64 spatial size does not matter, because the same 17 numbers are reused at every pixel position.</p>\n<ul>\n<li><strong>A (2)</strong>: 1 weight + 1 bias, forgetting the 16 channels.</li>\n<li><strong>C (4097)</strong>: \\(64 \\cdot 64 + 1\\), treating the filter like a fully connected neuron.</li>\n<li><strong>D (1)</strong>: a single weight with no depth and no bias.</li>\n</ul>\n<p>Note that this question appeared in two different years (1400 and 1402); in the 1400 version 17 is option D.</p>",
      "mistakes": [
        "Ignoring the input depth",
        "Multiplying by 64×64",
        "Memorising the option letter from the other year instead of the number 17"
      ],
      "lessons": [
        "m08-l03"
      ]
    },
    "1403-092": {
      "correct": 3,
      "keyPoints": [
        "MRI is a 3D volume: a 3D CNN extracts volumetric features (e.g. hippocampal atrophy)",
        "Clinical data (age, cognitive scores, APOE status) are tabular and need their own branch",
        "A multimodal network fuses the image branch with the clinical branch",
        "Best design: 3D CNN as the imaging encoder inside a multimodal fusion network"
      ],
      "model": "<p><strong>D (a combination of a 3D CNN and a multimodal network) is the best answer.</strong> The task has two kinds of input.</p>\n<ul>\n<li><strong>Brain MRI</strong> is a 3D volume. A 3D CNN uses 3D kernels (for example 3×3×3) to capture structure across neighbouring slices, such as hippocampal and medial temporal atrophy, which a 2D slice-by-slice model can miss.</li>\n<li><strong>Clinical data</strong> (age, MMSE or MoCA scores, APOE genotype, CSF markers) are tabular and are handled by a small fully connected branch.</li>\n</ul>\n<p>A multimodal network merges the two feature vectors (for example by concatenation) before the final classifier. Option D names both pieces: the 3D CNN as the image encoder and multimodal fusion on top.</p>\n<ul>\n<li><strong>A (3D CNN alone)</strong>: handles the MRI well but ignores the clinical data.</li>\n<li><strong>B (multimodal network alone)</strong>: correct in spirit, but does not say how the 3D volume is encoded; D is more specific and complete.</li>\n<li><strong>C (graph neural network)</strong>: suited to graph-structured data such as brain connectivity networks or patient-similarity graphs, not the natural first choice for raw MRI plus tabular data.</li>\n</ul>\n<p>Some ambiguity: a multimodal network (B) would in practice contain a 3D CNN, so B is not wrong as such; D is the option that states the full design and is the intended answer.</p>",
      "mistakes": [
        "Choosing A and ignoring the clinical data",
        "Choosing C because 'graph' sounds advanced",
        "Not seeing that B and D overlap and D is the more complete statement"
      ],
      "lessons": [
        "m08-l09"
      ]
    },
    "1403-093": {
      "correct": 1,
      "keyPoints": [
        "Weights = 3·3·3 per filter × 4 filters = 108",
        "Biases = one per filter = 4; total with biases = 112",
        "Stride 2 changes the output size (2×2×4), not the parameter count",
        "The stem says 'excluding bias' but every option has a +term; B (108 + 4) is the only correct formula"
      ],
      "model": "<p><strong>B (3·3·3·4 + 4) is the best answer.</strong></p>\n<p>Each filter is \\(3 \\times 3 \\times 3\\) (its depth matches the 3 colour channels), so it has \\(3 \\cdot 3 \\cdot 3 = 27\\) weights. Four filters give</p>\n\\[ \\text{weights} = 27 \\times 4 = 108, \\qquad \\text{biases} = 4, \\qquad \\text{total} = 108 + 4 = 112. \\]\n<p>The stride (2) and the input size (5×5) only decide the output size: \\(\\lfloor (5 - 3)/2 \\rfloor + 1 = 2\\), so the output is \\(2 \\times 2 \\times 4\\). They do not change how many weights each filter has.</p>\n<ul>\n<li><strong>A (3·3·4 + 4)</strong>: forgets the filter depth of 3.</li>\n<li><strong>C (3·3·3·4 + 4·9)</strong>: adds a bias for each of 9 output positions per filter. Biases are shared across positions, and with stride 2 the output has only \\(2 \\times 2 = 4\\) positions anyway (9 would be the stride-1 output, \\(3 \\times 3\\)).</li>\n<li><strong>D (7·7·7·4 + 4)</strong>: uses a padded size (5 + 2) as if it were the kernel size; meaningless.</li>\n</ul>\n<p>Flaw in the question: the stem says \"without counting the bias\", which would give 108, yet every option adds a second term. B is the only option whose weight term is right, and its \"+4\" is exactly the bias count, so it is the intended answer (the setter likely meant \"including bias\").</p>",
      "mistakes": [
        "Forgetting that each filter spans all 3 input channels",
        "Thinking stride changes the parameter count",
        "Giving each output position its own bias"
      ],
      "lessons": [
        "m08-l03"
      ]
    },
    "1403-096": {
      "correct": 1,
      "keyPoints": [
        "Pooling shrinks the spatial size of feature maps (e.g. 2×2 stride 2 halves height and width)",
        "Smaller maps mean fewer computations and fewer parameters in later layers",
        "Pooling has zero trainable parameters and gives some robustness to small shifts",
        "It does not add depth or normalise data"
      ],
      "model": "<p><strong>B (reduce computational complexity) is correct.</strong> A 2×2 max or average pooling with stride 2 turns a \\(64 \\times 64 \\times 32\\) feature map into \\(32 \\times 32 \\times 32\\): four times fewer values. Every later convolution then runs over a quarter as many positions, and the first fully connected layer after flattening needs four times fewer weights. A useful side effect is a degree of robustness to small shifts of the input.</p>\n<ul>\n<li><strong>A (increase parameters)</strong>: the opposite; pooling has no parameters and reduces those of later dense layers.</li>\n<li><strong>C (increase depth)</strong>: pooling keeps the channel count, and adding a parameter-free layer is not what \"depth\" means as a design goal.</li>\n<li><strong>D (normalise data)</strong>: that is batch normalisation or input preprocessing.</li>\n</ul>",
      "mistakes": [
        "Confusing pooling with batch normalization",
        "Thinking pooling adds learnable parameters"
      ],
      "lessons": [
        "m08-l04"
      ]
    },
    "1403-114": {
      "correct": 1,
      "keyPoints": [
        "Transfer learning = reuse a model pre-trained on a large dataset (e.g. ImageNet) and fine-tune it on the medical task",
        "Main motivation in medical imaging: few labelled images",
        "Saving compute is a welcome side effect, not the defining purpose",
        "It does not add new images to the dataset"
      ],
      "model": "<p><strong>B (to fine-tune a pre-trained model on a new dataset) is correct.</strong> Transfer learning takes a network already trained on a large dataset, such as ImageNet with over a million natural images, and continues training it (fine-tuning) on a smaller medical dataset, for example a few thousand chest X-rays. Early layers already detect edges, textures and shapes, so the model needs far fewer labelled medical images.</p>\n<ul>\n<li><strong>A (train from scratch)</strong>: the opposite of transfer learning.</li>\n<li><strong>C (increase dataset size)</strong>: that is data augmentation or collecting more data; transfer learning reuses knowledge, not images.</li>\n<li><strong>D (reduce computational cost)</strong>: true as a benefit, but the question asks for the major purpose, and B describes what transfer learning actually is.</li>\n</ul>",
      "mistakes": [
        "Choosing D because compute savings are often mentioned",
        "Confusing transfer learning with data augmentation (C)"
      ],
      "lessons": [
        "m08-l06"
      ]
    },
    "1404-098": {
      "correct": 1,
      "keyPoints": [
        "Work each dimension separately with its own kernel size and stride",
        "Dimension 1: kernel 3, stride 1: (128 − 3)/1 + 1 = 126",
        "Dimension 2: kernel 5, stride 3: floor((128 − 5)/3) + 1 = 41 + 1 = 42",
        "Output 126 × 42"
      ],
      "model": "<p><strong>B (126 × 42) is correct.</strong> The filter is 3×5: size 3 in the first dimension and 5 in the second. No padding (\\(p = 0\\)).</p>\n<p><strong>First dimension</strong> (kernel 3, stride 1):</p>\n\\[ O_1 = \\left\\lfloor \\frac{128 - 3}{1} \\right\\rfloor + 1 = 125 + 1 = 126. \\]\n<p><strong>Second dimension</strong> (kernel 5, stride 3):</p>\n\\[ O_2 = \\left\\lfloor \\frac{128 - 5}{3} \\right\\rfloor + 1 = \\left\\lfloor \\frac{123}{3} \\right\\rfloor + 1 = 41 + 1 = 42. \\]\n<p>Output feature map: \\(126 \\times 42\\).</p>\n<ul>\n<li><strong>A (126×124)</strong>: uses stride 1 in both dimensions (\\(128 - 5 + 1 = 124\\)).</li>\n<li><strong>C (42×42)</strong>: applies stride 3 to both dimensions.</li>\n<li><strong>D (42×126)</strong>: the right numbers in the wrong order; the stride of 3 belongs to the second dimension.</li>\n</ul>",
      "mistakes": [
        "Applying one stride to both dimensions",
        "Swapping the order of the dimensions",
        "Pairing the kernel size 3 with stride 3 instead of kernel 5 with stride 3"
      ],
      "lessons": [
        "m08-l02"
      ]
    },
    "1404-099": {
      "correct": 1,
      "keyPoints": [
        "Conv-2 input has 8 channels (from Conv-1's 8 filters; pooling and ReLU keep channels)",
        "Conv-2 params = 16 × (4·4·8 + 1) = 16 × 129 = 2064",
        "Conv-1 params = 8 × (25·C_in + 1): 208 for grayscale, 608 for RGB, never 216",
        "Pooling layers have 0 trainable parameters",
        "Flatten size = 16 × H × W, a multiple of 16; 206 is not"
      ],
      "model": "<p><strong>B (Conv-2 has 2064 trainable parameters) is correct.</strong> Use \\(\\text{params} = C_{out} \\times (k \\cdot k \\cdot C_{in} + 1)\\).</p>\n<p><strong>Conv-2.</strong> Its input is the output of Conv-1 → AvgPool-1 → ReLU. Conv-1 has 8 filters, so it outputs 8 channels; average pooling and ReLU act on each channel separately and keep 8 channels. So Conv-2's 16 filters are each \\(4 \\times 4 \\times 8\\):</p>\n\\[ \\text{Conv-2} = 16 \\times (4 \\cdot 4 \\cdot 8 + 1) = 16 \\times (128 + 1) = 16 \\times 129 = 2064. \\]\n<p>Padding 1 and stride 1 change only the output size, not this count. So B is true.</p>\n<p><strong>Check the others.</strong></p>\n<ul>\n<li><strong>A (Conv-1 = 216)</strong>: \\(8 \\times (5 \\cdot 5 \\cdot C_{in} + 1)\\). Grayscale (\\(C_{in} = 1\\)): \\(8 \\times 26 = 208\\). RGB (\\(C_{in} = 3\\)): \\(8 \\times 76 = 608\\). Without biases: \\(200\\) or \\(600\\). No input depth gives 216 (that would need \\(25 C_{in} + 1 = 27\\)), so A is false whatever the input.</li>\n<li><strong>C (pooling layers have one parameter)</strong>: average pooling just averages each window; it has <strong>0</strong> trainable parameters.</li>\n<li><strong>D (flatten has 206 features)</strong>: the flatten layer receives Conv-2 → AvgPool-2 → ReLU output with 16 channels, so its length is \\(16 \\times H_2 \\times W_2\\), always a multiple of 16. \\(206 / 16 = 12.875\\), not an integer, so D is impossible. (For example, a 32×32 input would give: Conv-1 → 28×28×8; AvgPool-1 → 7×7×8; Conv-2 → \\((7 - 4 + 2)/1 + 1 = 6\\), so 6×6×16; AvgPool-2 → 3×3×16; flatten = 144.)</li>\n</ul>\n<p>The input size is not given, but it is not needed: B depends only on the channel counts, and A, C and D are false for every possible input.</p>",
      "mistakes": [
        "Using 1 or 3 as Conv-2's input depth instead of 8 (the number of Conv-1 filters)",
        "Thinking pooling layers learn a parameter",
        "Forgetting the bias (16 × 128 = 2048) or adding the padding to the kernel size"
      ],
      "lessons": [
        "m08-l03"
      ]
    },
    "1404-100": {
      "correct": 3,
      "keyPoints": [
        "Multi-head attention concatenates the head outputs and applies a learned linear projection W^O; it does not average them",
        "ResNet skip connections let gradients flow and ease vanishing gradients (true)",
        "Cross-entropy measures the gap between predicted and true distributions (true)",
        "Encoder-decoder skip connections (U-Net style) carry fine spatial detail; removing them blurs the output (true)"
      ],
      "model": "<p><strong>D is the statement that is NOT correct</strong>, so D is the answer.</p>\n<p>In multi-head attention each head computes its own attention output, then the outputs are <em>concatenated</em> and multiplied by a learned matrix:</p>\n\\[ \\text{MultiHead}(Q,K,V) = \\text{Concat}(\\text{head}_1, \\dots, \\text{head}_h)\\, W^O. \\]\n<p>For example, 8 heads of size 64 are concatenated into a 512-dimensional vector and projected. Concatenation keeps the distinct information each head learned; averaging would blur it. (Averaging across heads is used in some special settings, such as the final layer of graph attention networks, but it is not the usual method.)</p>\n<ul>\n<li><strong>A</strong>: true. ResNet's identity shortcuts \\(y = F(x) + x\\) give the gradient a direct path backward, easing vanishing gradients and degradation in very deep networks.</li>\n<li><strong>B</strong>: true. Minimising cross-entropy \\(-\\sum_k y_k \\log \\hat{y}_k\\) is equivalent to minimising the KL divergence between the true and predicted distributions.</li>\n<li><strong>C</strong>: true. In encoder-decoder (U-Net style) networks the skip connections pass high-resolution feature maps from encoder to decoder; without them fine spatial detail is lost and reconstruction or segmentation edges become blurred.</li>\n</ul>",
      "mistakes": [
        "Missing the word NOT and choosing a true statement",
        "Assuming heads are averaged 'to reduce noise' because it sounds reasonable",
        "Doubting C because it mentions multimodal fusion; the skip-connection logic is the same as in U-Net"
      ],
      "lessons": [
        "m08-l05"
      ]
    },
    "1404-106": {
      "correct": 1,
      "keyPoints": [
        "The convolutional layer is the defining part of a CNN",
        "Stacked convolutions learn a hierarchy: edges → textures → shapes → lesions",
        "Recurrent layers are for sequences; embedding layers are for tokens; fully connected layers exist in many networks"
      ],
      "model": "<p><strong>B (the convolutional layer, for learning a feature hierarchy) is correct.</strong> Convolutional layers apply small learned filters across the whole image with shared weights. Early layers pick up edges and gradients; deeper layers combine them into textures, shapes and finally structures such as nodules, fractures or haemorrhages. This local, hierarchical, weight-shared feature learning is what makes CNNs suited to images.</p>\n<ul>\n<li><strong>A (recurrent layer)</strong>: belongs to RNNs and LSTMs for sequences, not a CNN component.</li>\n<li><strong>C (fully connected layer)</strong>: a CNN often ends with one for classification, but it is found in every kind of network and is not what makes CNNs special.</li>\n<li><strong>D (embedding layer)</strong>: maps discrete tokens (words) to vectors, used in NLP.</li>\n</ul>",
      "mistakes": [
        "Choosing C because the final decision happens in the fully connected layer"
      ],
      "lessons": [
        "m08-l02"
      ]
    },
    "1404-108": {
      "correct": 2,
      "keyPoints": [
        "Pooling progressively reduces the spatial size (height and width) of feature maps",
        "Non-linearity comes from activations such as ReLU",
        "The final decision comes from fully connected + softmax layers",
        "Pooling discards fine detail rather than increasing sensitivity to it"
      ],
      "model": "<p><strong>C (reduce the spatial dimensions step by step) is correct.</strong> In a typical classification CNN, blocks of convolution + ReLU are followed by pooling (for example 2×2, stride 2), so a 224×224 map becomes 112, 56, 28, 14 and so on. This cuts computation, enlarges the receptive field of later layers and gives some tolerance to small shifts.</p>\n<ul>\n<li><strong>A (increase sensitivity to small details)</strong>: the opposite; pooling summarises a window and throws away fine positional detail.</li>\n<li><strong>B (introduce non-linearity)</strong>: done by activation functions such as ReLU. (Max is technically a non-linear operation, but that is not the role of pooling in the design.)</li>\n<li><strong>D (final classification decision)</strong>: done by the fully connected layer(s) and softmax at the end.</li>\n</ul>",
      "mistakes": [
        "Choosing B because max is a non-linear function",
        "Confusing the pooling layer's role with the classifier head"
      ],
      "lessons": [
        "m08-l04"
      ]
    }
  }
});
