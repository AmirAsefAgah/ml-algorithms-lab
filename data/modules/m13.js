AIM.registerModule({
  "id": "m13",
  "title": "Programming, algorithms and classical AI",
  "summary": "How to read code and count its steps; the data structures that clinical software is built from (arrays and linked lists, stacks and queues, trees, heaps, hash tables and graphs); the classic algorithms for sorting, searching, graphs and optimisation; the limits of efficient computation; and the classical AI methods of search, games, constraints, logic and Bayesian networks. Since 1402 every paper has a 20-question section on data structures and algorithm design, and most of its questions are answered by tracing a few lines, counting operations or recognising the right method, which are exactly the habits this module trains. The classical-AI lessons cover the 1400 and 1402 questions on search, games, logic and probabilistic reasoning.",
  "objectives": [
    "Trace short programs and pointer code, and state their running time with O, Ω and Θ",
    "Solve recurrences with recursion trees and the master theorem, and trace recursive functions",
    "Choose the right data structure (array, linked list, stack, queue, tree, heap, balanced search tree, hash table) and give the cost of each operation",
    "Trace and compare the classic sorting and searching algorithms, including the n lg n lower bound and the linear-time sorts",
    "Recognise divide and conquer, greedy and dynamic programming, and fill dynamic-programming tables for the knapsack and the longest common subsequence",
    "Run BFS, DFS, topological sort, Kruskal, Prim, Dijkstra, Bellman–Ford and Floyd–Warshall by hand, state their costs, and prove a maximum flow with a minimum cut",
    "Explain P, NP, NP-hard and NP-complete, and the guarantees of simple approximation algorithms",
    "Apply classical AI methods: uninformed search and A*, minimax with alpha-beta, CSP heuristics and arc consistency, resolution and chaining, and independence in Bayesian networks"
  ],
  "lessons": [
    {
      "id": "m13-l01",
      "title": "Reading code and counting steps: Big-O and growth rates",
      "minutes": 50,
      "topics": [
        "PRG-01",
        "ALG-A01",
        "ALG-A02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Start here: what the exam asks.</strong> Algorithm questions in the 1402–1404 papers repeatedly ask about running time, step counts or order of growth, and several ask you to follow a few lines of code. This lesson gives you the three skills underneath all of them:</p>\n<ol>\n<li><strong>Trace</strong> a short C, C++ or Python fragment by hand with a small table.</li>\n<li><strong>Count</strong> how often a loop runs: a counter that grows by adding gives about \\(n\\) passes; by doubling or halving, about \\(\\lg n\\); by squaring, about \\(\\lg\\lg n\\). Nested loops multiply; loops one after another add.</li>\n<li><strong>Rank</strong> functions by growth: \\(1 \\lt \\lg^* n \\lt \\lg\\lg n \\lt \\lg n \\lt \\sqrt{n} \\lt n \\lt n\\lg n \\lt n^2 \\lt 2^n \\lt n!\\).</li>\n</ol>\n<p><strong>Tiny example.</strong> <code>for (i = 1; i &lt; 1000; i = i * 2)</code> runs 10 times (i = 1, 2, 4, …, 512), and \\(\\lg 1000 \\approx 10\\).</p>\n<p><strong>Most common trap.</strong> Logarithms with different bases have the same order (\\(\\log_3 n = \\Theta(\\lg n)\\)); exponentials with different bases do not (\\(1.5^n\\) is negligible next to \\(2^n\\)).</p>\n<p><strong>Past questions for this lesson:</strong> 1402-067 and 1403-064 (loops), 1402-056 and 1403-053 (ranking growth), 1403-052 (which report costs most), 1403-099 (reading a training loop), 1404-074 (choosing a language); 1401-088 is shared with the neural-network module. <strong>Lab, 3 minutes:</strong> in the growth lab below, compare \\(n\\lg n\\) with \\(n^2\\) at \\(n = 1000\\).</p>\n</div>\n\n<h2>Reading code: five building blocks</h2>\n<p>An <span class=\"term\" data-term=\"Algorithm\">algorithm</span> is a recipe a computer follows exactly. Exam code is short, usually 3 to 15 lines of C, C++, Python or <span class=\"term\" data-term=\"Pseudocode\">pseudocode</span>. You never have to write it; you have to <em>follow</em> it, the way you follow a dosing protocol line by line without skipping a step. Almost every fragment is built from five blocks:</p>\n<table class=\"data\">\n<thead><tr><th>Block</th><th>C or C++</th><th>Python</th><th>What it does</th></tr></thead>\n<tbody>\n<tr><td>Assignment</td><td><code>x = x + 1;</code> also <code>x++;</code> or <code>x += 1;</code></td><td><code>x = x + 1</code> or <code>x += 1</code></td><td>Work out the right-hand side, then store it in <code>x</code>. The \"=\" is an instruction, not an equation.</td></tr>\n<tr><td>Condition</td><td><code>if (x == 3) {…} else {…}</code></td><td><code>if x == 3: … else: …</code></td><td><code>==</code> tests equality and <code>!=</code> means \"not equal\"; <code>&amp;&amp;</code> / <code>and</code> and <code>||</code> / <code>or</code> combine tests.</td></tr>\n<tr><td>Counting loop</td><td><code>for (i = 0; i &lt; n; i++)</code></td><td><code>for i in range(n):</code></td><td>Repeats with i = 0, 1, …, n − 1: exactly \\(n\\) passes.</td></tr>\n<tr><td>Conditional loop</td><td><code>while (i &gt; 1) { i /= 2; }</code></td><td><code>while i &gt; 1: i //= 2</code></td><td>Repeats while the test is true. Something in the body must change the test, or the loop never ends.</td></tr>\n<tr><td>Function</td><td><code>int sq(int x) { return x * x; }</code></td><td><code>def sq(x): return x * x</code></td><td>A named mini-recipe; <code>return</code> hands back a value and ends that call.</td></tr>\n</tbody>\n</table>\n<p>A C <code>for</code> loop has three parts separated by semicolons: where the counter starts, the test checked <em>before</em> every pass, and the update done <em>after</em> every pass. So <code>for (i = 1; i &lt;= n; i = i * 2)</code> means: start at 1, keep going while \\(i \\le n\\), double after each pass.</p>\n<p><strong>Arrays</strong> are numbered lists. In C and Python <code>a[0]</code> is the first item; textbook pseudocode often writes <code>A[1..n]</code> and starts at 1, so check the convention before you count. Two C details cause exam errors: <span class=\"term\" data-term=\"Integer division\">integer division</span> drops the remainder (<code>7 / 2</code> is 3, and <code>i /= 2</code> means <code>i = i / 2</code>), and <code>cout &lt;&lt; x</code> or <code>printf(…)</code> simply prints. Pointers such as <code>L-&gt;next</code> come later in this module, with linked lists.</p>\n\n<h3>The trace table: your main tool</h3>\n<p>A <span class=\"term\" data-term=\"Trace table\">trace table</span> has one column for each variable and one row for each pass through the loop; write the values <em>after</em> each line has run. Here is a five-line Python fragment:</p>\n<pre class=\"code\"><code class=\"lang-python\">s = 0\ni = 1\nwhile i &lt;= 10:\n    s = s + i\n    i = i * 2\nprint(s)</code></pre>\n<div class=\"callout example\">\n<table class=\"data\">\n<thead><tr><th>Pass</th><th class=\"num\">i when tested</th><th>Is i ≤ 10?</th><th class=\"num\">s after the pass</th><th class=\"num\">i after the pass</th></tr></thead>\n<tbody>\n<tr><td>1</td><td class=\"num\">1</td><td>yes</td><td class=\"num\">1</td><td class=\"num\">2</td></tr>\n<tr><td>2</td><td class=\"num\">2</td><td>yes</td><td class=\"num\">3</td><td class=\"num\">4</td></tr>\n<tr><td>3</td><td class=\"num\">4</td><td>yes</td><td class=\"num\">7</td><td class=\"num\">8</td></tr>\n<tr><td>4</td><td class=\"num\">8</td><td>yes</td><td class=\"num\">15</td><td class=\"num\">16</td></tr>\n<tr><td>–</td><td class=\"num\">16</td><td>no, so stop</td><td class=\"num\">15</td><td class=\"num\">–</td></tr>\n</tbody>\n</table>\n<p>The program prints 15 and the loop body ran 4 times. Notice why it was only 4: <code>i</code> doubles, so about \\(\\lg 10 \\approx 3.3\\) doublings are enough to pass 10, rounded up to 4 passes. Counting passes like this is complexity analysis in miniature.</p>\n</div>\n\n<h3>Two real-world readings</h3>\n<p><strong>A model-training loop (1403-099).</strong> Machine-learning code is read the same way, one line at a time:</p>\n<pre class=\"code\"><code class=\"lang-python\">for x, y in loader:            # one mini-batch of patients at a time\n    optimizer.zero_grad()      # 1. clear gradients left over from the last batch\n    pred = model(x)            # 2. forward pass: make predictions\n    loss = loss_fn(pred, y)    # 3. measure how wrong they are\n    loss.backward()            # 4. backpropagation: a gradient for every weight\n    optimizer.step()           # 5. change the weights using those gradients</code></pre>\n<p>Each line has one job: <code>backward()</code> <em>computes</em> the gradients, <code>step()</code> <em>uses</em> them to update the weights, and <code>zero_grad()</code> wipes the old ones. The neural-network module explains the mathematics behind steps 4 and 5.</p>\n<p><strong>Which language for which job (1404-074).</strong> The exam expects each language's classic strength:</p>\n<table class=\"data\">\n<thead><tr><th>Language</th><th>Classic strength</th><th>Note</th></tr></thead>\n<tbody>\n<tr><td>Python</td><td>General programming, deep learning, text and image processing libraries</td><td>Free; today also the main language for large-scale machine learning</td></tr>\n<tr><td>R</td><td>Statistics and statistical modelling</td><td>Free and open source, with a very large library of statistics packages</td></tr>\n<tr><td>MATLAB</td><td>Matrix computation and numerical engineering (the name means \"matrix laboratory\")</td><td>Commercial licence, with toolboxes</td></tr>\n<tr><td>C or C++</td><td>Speed and control of memory</td><td>Runs inside libraries such as PyTorch; most exam tracing code is C-like</td></tr>\n</tbody>\n</table>\n\n<h2>Counting steps instead of seconds</h2>\n<p>Seconds depend on the computer. The number of <em>basic steps</em> depends only on the algorithm and the <strong>input size</strong> \\(n\\): the number of patients, records or array items. We count each simple action (an assignment, a comparison, one arithmetic operation) as one step and ask how the count grows as \\(n\\) grows. That growth is the algorithm's <span class=\"term\" data-term=\"Time complexity\">time complexity</span>, and for large \\(n\\) only its fastest-growing part matters.</p>\n<div class=\"callout clinical\">\n<p>A registry holds \\(n = 10^6\\) patient records and you want to find duplicate registrations. Comparing every record with every other takes about \\(n^2/2 = 5\\times10^{11}\\) comparisons; at roughly \\(10^8\\) simple steps per second that is about 5,000 seconds, well over an hour. Sorting the records by a key and then checking neighbours takes about \\(n\\lg n \\approx 2\\times10^{7}\\) steps: a fifth of a second. Same data, same computer; the growth rate decided. Question 1403-052 suggests an all-pairs drug-interaction model, costing Θ(Nk²) for N prescriptions with k drugs each versus Θ(Nk) scans. With fixed k all these terms are Θ(N); the source does not specify a cost model, so its guide discloses the ambiguity and excludes it from scoring.</p>\n</div>\n\n<h2>Five loop patterns that cover most exam questions</h2>\n<table class=\"data\">\n<thead><tr><th>Pattern</th><th>Example</th><th>Body runs about</th><th>Order</th></tr></thead>\n<tbody>\n<tr><td>1. Counter grows by adding a constant</td><td><code>for (i = 0; i &lt; n; i += 3)</code></td><td>\\(n/3\\)</td><td>\\(\\Theta(n)\\)</td></tr>\n<tr><td>2. Counter multiplied or divided by a constant</td><td><code>for (i = n; i &gt; 1; i /= 2)</code></td><td>\\(\\log_2 n\\)</td><td>\\(\\Theta(\\lg n)\\)</td></tr>\n<tr><td>3. Counter squared each pass</td><td><code>for (i = 2; i &lt;= n; i = i * i)</code></td><td>\\(\\log_2\\log_2 n\\)</td><td>\\(\\Theta(\\lg\\lg n)\\)</td></tr>\n<tr><td>4. Nested, inner loop independent of the outer one</td><td>outer \\(n\\) passes, inner \\(m\\) passes</td><td>\\(n\\times m\\)</td><td>\\(\\Theta(nm)\\)</td></tr>\n<tr><td>5. Nested, inner loop depends on the outer one</td><td><code>for i in 1..n: for j in 1..i</code></td><td>\\(1+2+\\dots+n = \\tfrac{n(n+1)}{2}\\)</td><td>\\(\\Theta(n^2)\\)</td></tr>\n</tbody>\n</table>\n<p>Two rules combine them: loops <strong>one after another add</strong> (\\(n + n^2 = \\Theta(n^2)\\), so the bigger one wins), and loops <strong>inside one another multiply</strong>. When the inner count changes with the outer variable, write down the inner count for each outer pass and add them up.</p>\n<div class=\"callout math\">\n<p><strong>Why halving gives \\(\\lg n\\).</strong> \\(\\lg n\\) means \\(\\log_2 n\\): how many times you must double 1 to reach \\(n\\). So \\(\\lg 8 = 3\\), \\(\\lg 1024 = 10\\) and \\(\\lg 10^6 \\approx 20\\). After \\(k\\) doublings a counter that started at 1 equals \\(2^k\\); the loop stops once \\(2^k \\ge n\\), that is after about \\(\\lg n\\) passes. Halving from \\(n\\) down to 1 is the same count run backwards.</p>\n<p><strong>Why squaring gives \\(\\lg\\lg n\\).</strong> Starting at 2, after \\(k\\) squarings the counter is \\(2^{2^k}\\). The loop continues while \\(2^{2^k} \\le n\\), that is while \\(2^k \\le \\lg n\\), or \\(k \\le \\lg\\lg n\\). So it makes about \\(\\lg\\lg n\\) passes (exactly \\(\\lfloor \\lg\\lg n\\rfloor + 1\\)): for \\(n = 2^{64}\\), about \\(1.8\\times10^{19}\\), only 7.</p>\n</div>\n<div class=\"callout example\">\n<p><strong>Worked example: a loop inside a halving loop.</strong> How often does the marked line run?</p>\n<pre class=\"code\"><code class=\"lang-c\">i = n;\nwhile (i &gt; 1) {\n    i = i / 2;\n    j = i;\n    while (j &gt; 1)\n        j = j / 2;     /* count this line */\n}</code></pre>\n<p>Take \\(n = 64\\). The outer loop sets \\(i\\) to 32, 16, 8, 4, 2 and 1: six passes, which is \\(\\lg 64\\). For each of those values the inner loop halves \\(j\\) from \\(i\\) down to 1, so it runs 5, 4, 3, 2, 1 and 0 times. Total: \\(5+4+3+2+1+0 = 15\\).</p>\n<p>In general the inner counts are \\(\\lg n - 1, \\lg n - 2, \\dots, 0\\), whose sum is \\(\\tfrac{\\lg n\\,(\\lg n - 1)}{2} = \\Theta(\\lg^2 n)\\), read \"log squared n\" and the same as \\(\\lg n \\cdot \\lg n\\). Question 1402-067 has this structure with the inner loop dividing by 3 instead of 2: each inner count becomes \\(\\log_3\\) of the current value, which changes the constant but not the order.</p>\n</div>\n\n<h2>Big-O, Big-Omega and Big-Theta</h2>\n<p>Exact step counts are messy, for example \\(3n^2 + 5n + 2\\). We keep only the <strong>order of growth</strong>: drop constant factors and lower-order terms, because for large \\(n\\) they stop mattering. Three symbols compare a running time \\(f(n)\\) with a simple reference function \\(g(n)\\):</p>\n<table class=\"data\">\n<thead><tr><th>Notation</th><th>Read as</th><th>Means, for all large \\(n\\) and some constant \\(c \\gt 0\\)</th><th>Think of it as</th></tr></thead>\n<tbody>\n<tr><td>\\(f = O(g)\\)</td><td><span class=\"term\" data-term=\"Big-O notation\">big-O</span>: grows at most like \\(g\\)</td><td>\\(f(n) \\le c\\,g(n)\\)</td><td>\\(\\le\\), an upper bound</td></tr>\n<tr><td>\\(f = \\Omega(g)\\)</td><td><span class=\"term\" data-term=\"Big-Omega notation\">big-Omega</span>: grows at least like \\(g\\)</td><td>\\(f(n) \\ge c\\,g(n)\\)</td><td>\\(\\ge\\), a lower bound</td></tr>\n<tr><td>\\(f = \\Theta(g)\\)</td><td><span class=\"term\" data-term=\"Big-Theta notation\">big-Theta</span>: grows exactly like \\(g\\)</td><td>both of the above (the two constants may differ)</td><td>\\(=\\), the same order</td></tr>\n</tbody>\n</table>\n<p>\"For all large \\(n\\)\" means for every \\(n\\) from some starting point \\(n_0\\) onwards; small inputs are allowed to misbehave.</p>\n<div class=\"callout example\">\n<p>Show that \\(f(n) = 3n^2 + 5n + 2 = \\Theta(n^2)\\).</p>\n<p><strong>Upper bound:</strong> for \\(n \\ge 1\\) we have \\(5n \\le 5n^2\\) and \\(2 \\le 2n^2\\), so \\(f(n) \\le 3n^2 + 5n^2 + 2n^2 = 10n^2\\). Take \\(c = 10\\) and \\(n_0 = 1\\).</p>\n<p><strong>Lower bound:</strong> \\(f(n) \\ge 3n^2\\) for every \\(n \\ge 1\\). Take \\(c = 3\\).</p>\n<p>Both hold, so \\(f = \\Theta(n^2)\\): the 3, the \\(5n\\) and the 2 do not change the order.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Big-O is only an upper bound, so \"\\(n = O(n^2)\\)\" is a <em>true</em> statement, and so is \"building a heap, which takes \\(\\Theta(n)\\) time, is \\(O(n\\lg n)\\)\". When a question asks for <em>the</em> order of something, give the tight answer (the \\(\\Theta\\)). When it asks which items \"are \\(O(\\cdot)\\)\", remember that anything growing more slowly also qualifies.</p>\n</div>\n\n<h2>Ranking growth rates</h2>\n<p>From slowest to fastest, with values that make the gaps real:</p>\n<table class=\"data\">\n<thead><tr><th>Function</th><th class=\"num\">\\(n = 10\\)</th><th class=\"num\">\\(n = 100\\)</th><th class=\"num\">\\(n = 10^6\\)</th><th>Typical source</th></tr></thead>\n<tbody>\n<tr><td>\\(\\lg n\\)</td><td class=\"num\">3.3</td><td class=\"num\">6.6</td><td class=\"num\">19.9</td><td>binary search, halving loops</td></tr>\n<tr><td>\\(\\sqrt{n}\\)</td><td class=\"num\">3.2</td><td class=\"num\">10</td><td class=\"num\">1,000</td><td>loops up to a square root</td></tr>\n<tr><td>\\(n\\)</td><td class=\"num\">10</td><td class=\"num\">100</td><td class=\"num\">\\(10^6\\)</td><td>one pass over the data</td></tr>\n<tr><td>\\(n\\lg n\\)</td><td class=\"num\">33</td><td class=\"num\">664</td><td class=\"num\">\\(2.0\\times10^7\\)</td><td>good sorting algorithms</td></tr>\n<tr><td>\\(n^2\\)</td><td class=\"num\">100</td><td class=\"num\">\\(10^4\\)</td><td class=\"num\">\\(10^{12}\\)</td><td>comparing all pairs</td></tr>\n<tr><td>\\(2^n\\)</td><td class=\"num\">1,024</td><td class=\"num\">\\(1.3\\times10^{30}\\)</td><td class=\"num\">about 301,030 digits</td><td>trying every subset</td></tr>\n<tr><td>\\(n!\\)</td><td class=\"num\">3,628,800</td><td class=\"num\">\\(9.3\\times10^{157}\\)</td><td class=\"num\">far larger still</td><td>trying every ordering</td></tr>\n</tbody>\n</table>\n<h3>Six rules that settle most ranking questions</h3>\n<ol>\n<li><strong>Logarithm bases do not matter.</strong> \\(\\log_a n = \\dfrac{\\lg n}{\\lg a}\\), a constant multiple of \\(\\lg n\\), so \\(\\log_3 n\\), \\(\\log_{10} n\\) and \\(\\ln n\\) are all \\(\\Theta(\\lg n)\\).</li>\n<li><strong>Exponential bases do matter.</strong> \\(1.5^n / 2^n = 0.75^n\\) shrinks to 0, so \\(1.5^n\\) grows strictly more slowly than \\(2^n\\). And \\((2/3)^n\\) itself <em>shrinks</em> towards 0: it ranks below every constant.</li>\n<li><strong>Any power of \\(n\\) beats any power of \\(\\lg n\\)</strong>, and any exponential \\(c^n\\) with \\(c \\gt 1\\) beats any power of \\(n\\). So \\((\\lg n)^{10}\\) is eventually smaller than \\(\\sqrt{n}\\), and \\(n^{100}\\) is eventually smaller than \\(1.01^n\\).</li>\n<li><strong>\\(n^{1/\\lg n} = 2\\).</strong> Because \\(n = 2^{\\lg n}\\), raising it to the power \\(1/\\lg n\\) leaves \\(2^1\\): a constant, however large \\(n\\) is.</li>\n<li><strong>\\(\\lg(n!) = \\Theta(n\\lg n)\\).</strong> \\(n!\\) multiplies \\(n\\) numbers that are at most \\(n\\), and half of them are at least \\(n/2\\), so \\(\\lg(n!)\\) lies between \\(\\tfrac{n}{2}\\lg\\tfrac{n}{2}\\) and \\(n\\lg n\\).</li>\n<li><strong>The <span class=\"term\" data-term=\"Iterated logarithm\">iterated logarithm</span> \\(\\lg^* n\\)</strong> counts how many times you must apply \\(\\lg\\) before the value drops to 1 or below: \\(\\lg^* 16 = 3\\), \\(\\lg^* 65536 = 4\\) and \\(\\lg^* 2^{65536} = 5\\). It grows more slowly than \\(\\lg\\lg n\\), but it grows without limit, so it eventually exceeds any constant, even 6.</li>\n</ol>\n<div class=\"callout example\">\n<p><strong>Worked example: rank \\(\\sqrt{n}\\), \\(\\lg^2 n\\), \\(n^{1/\\lg n}\\), \\(n\\lg n\\) and \\(2^{\\lg n}\\).</strong></p>\n<p>\\(n^{1/\\lg n} = 2\\) is a constant, so it comes first (rule 4). \\(\\lg^2 n\\) is a power of a logarithm, so it sits below \\(\\sqrt{n}\\) (rule 3). \\(2^{\\lg n} = n\\), which sits below \\(n\\lg n\\). Order: \\(n^{1/\\lg n} \\lt \\lg^2 n \\lt \\sqrt{n} \\lt 2^{\\lg n} \\lt n\\lg n\\).</p>\n<p>When an expression looks strange, rewrite it as a power of 2 (\\(x = 2^{\\lg x}\\)) or take \\(\\lg\\) of both candidates and compare the results; 1402-056 and 1403-053 both yield to these two moves.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"complexity-growth\" data-opts='{}'></div>\n<p><strong>Try it (3 minutes).</strong> In Growth of functions, move <strong>n for the table</strong> to 1,000. Compare \\(n\\lg n\\) with \\(n^2\\): about 9,966 against 1,000,000, a hundredfold gap. Then set n to 10 and 20 and compare \\(2^n\\) with \\(n^3\\): 1,024 against 1,000, then 1,048,576 against 8,000. Read the operations table; the chart has its own horizontal range. By hand, compare \\(\\lg n\\) with \\(\\sqrt{n}\\) at n = 8, 16 and 256 (3 against 2.8, a tie at 4, then 8 against 16), and check \\(2^9 = 512 \\lt 9^3 = 729\\). Small inputs can mislead; exam growth questions concern large inputs.</p>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>A loop whose counter halves or doubles is \\(\\Theta(\\lg n)\\), not \\(\\Theta(n)\\): read the update part of the loop first.</li>\n<li>When the inner loop's limit uses the outer variable (<code>j &lt;= i</code> or <code>j = i</code>), do not just multiply the two largest counts; add the inner counts pass by pass.</li>\n<li>Do not treat logarithm bases (irrelevant) the way you treat exponential bases (decisive).</li>\n<li>A strange-looking expression may be a constant (\\(n^{1/\\lg n}\\)) or may shrink (\\((2/3)^n\\)).</li>\n<li>Off-by-one details (\\(\\lg n\\) against \\(\\lg n + 1\\) passes) matter for an exact count but never for the order.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: the limit test, useful sums and why \\((\\lg n)!\\) is not polynomial</summary>\n<p><strong>The limit test.</strong> To compare \\(f\\) and \\(g\\), look at \\(f(n)/g(n)\\) as \\(n\\) grows. If it tends to 0, \\(f\\) grows more slowly (\\(f = O(g)\\) but not \\(\\Theta(g)\\)); if it tends to a positive constant, \\(f = \\Theta(g)\\); if it grows without limit, \\(f\\) grows faster. For products and powers, compare \\(\\lg f\\) with \\(\\lg g\\) instead, but read the result carefully: logarithms of the same order do not guarantee functions of the same order (\\(\\lg 2^n = n\\) and \\(\\lg 4^n = 2n\\) are both \\(\\Theta(n)\\), yet \\(4^n\\) is not \\(\\Theta(2^n)\\)).</p>\n<p><strong>Sums you will meet.</strong> \\(\\sum_{i=1}^{n} i = \\tfrac{n(n+1)}{2} = \\Theta(n^2)\\); \\(\\sum_{i=1}^{n} i^2 = \\Theta(n^3)\\); \\(\\sum_{j=1}^{n}\\sum_{i=1}^{j} i = \\tfrac{n(n+1)(n+2)}{6} = \\Theta(n^3)\\); a geometric sum such as \\(1 + 2 + 4 + \\dots + 2^k = 2^{k+1} - 1\\) is dominated by its last term; the harmonic sum \\(1 + \\tfrac12 + \\dots + \\tfrac1n = \\Theta(\\lg n)\\).</p>\n<p><strong>\\((\\lg n)!\\) against \\(n^3\\).</strong> Write \\(k = \\lg n\\). Then \\(n^3 = 2^{3k} = 8^k\\), while \\(k! \\approx (k/e)^k\\) eventually beats \\(8^k\\) because \\(k/e\\) keeps growing. So \\((\\lg n)! = n^{\\Theta(\\lg\\lg n)}\\), faster than any fixed power of \\(n\\). The overtaking happens late, from \\(\\lg n = 20\\) (\\(20! \\approx 2.4\\times10^{18}\\) against \\(8^{20} \\approx 1.2\\times10^{18}\\)), but asymptotic questions ask only about the long run.</p>\n<p><strong>Formal definitions.</strong> \\(f = O(g)\\) if there are constants \\(c \\gt 0\\) and \\(n_0\\) with \\(0 \\le f(n) \\le c\\,g(n)\\) for all \\(n \\ge n_0\\); \\(f = \\Omega(g)\\) if there are \\(c \\gt 0\\) and \\(n_0\\) with \\(f(n) \\ge c\\,g(n) \\ge 0\\) for all \\(n \\ge n_0\\); \\(f = \\Theta(g)\\) if both hold.</p>\n</details>",
      "keyPoints": [
        "Trace code with a table: one column per variable, one row per loop pass, values written after each line runs.",
        "Loop counts: counter + constant → Θ(n); × or ÷ a constant → Θ(lg n); squared → Θ(lg lg n). Loops one after another add; nested loops multiply.",
        "If the inner loop depends on the outer variable, add the inner counts: 1 + 2 + … + n = n(n+1)/2 = Θ(n²).",
        "O is an upper bound (≤), Ω a lower bound (≥), Θ both (same order); drop constant factors and lower-order terms.",
        "Order of growth: 1 < lg* n < lg lg n < lg n < √n < n < n lg n < n² < n³ < 2ⁿ < n! < nⁿ.",
        "Logarithm bases change only a constant factor; exponential bases change the order: 1.5ⁿ is far smaller than 2ⁿ, and (2/3)ⁿ shrinks to 0.",
        "Traps: n^(1/lg n) = 2 (a constant); lg(n!) = Θ(n lg n); (lg n)! eventually beats every polynomial.",
        "At n = 10⁶ records, n lg n ≈ 2 × 10⁷ steps (a fraction of a second) but n² ≈ 10¹² (hours): the growth rate decides what is feasible."
      ],
      "videos": [
        {
          "id": "l26oaHV7D40",
          "note": "Statements, variables, conditionals, loops and functions for a complete beginner."
        },
        {
          "id": "9TlHvipP5yA",
          "note": "Counting how many times single and nested loops run."
        },
        {
          "id": "9SgLBjXqwd4",
          "note": "Loops that halve, double or square their counter: the lg n, √n and lg lg n patterns behind 1402-067 and 1403-064."
        },
        {
          "id": "A03oI0znAoc",
          "note": "Big-O, Big-Omega and Big-Theta, and the usual order of common functions."
        },
        {
          "id": "SQCPZYAXoZs",
          "note": "Practice: predict the output of a short C program with conditionals and loops."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "What does this Python fragment print?<pre class=\"code\"><code class=\"lang-python\">s = 0\nfor i in range(1, 5):\n    s = s + i * i\nprint(s)</code></pre>",
          "answer": 30,
          "tolerance": 0,
          "explain": "<code>range(1, 5)</code> gives i = 1, 2, 3, 4 and stops <em>before</em> 5. So s = 1 + 4 + 9 + 16 = 30."
        },
        {
          "type": "numeric",
          "q": "How many times does the body of <code>for (i = 1; i &lt;= 64; i = i * 2)</code> run?",
          "answer": 7,
          "tolerance": 0,
          "explain": "i takes the values 1, 2, 4, 8, 16, 32 and 64: seven passes, which is \\(\\lg 64 + 1\\). The +1 matters for an exact count, never for the order \\(\\Theta(\\lg n)\\)."
        },
        {
          "type": "mcq",
          "q": "What is the order of the number of times <code>x++</code> runs? <code>for (i = 1; i &lt;= n; i++) for (j = 1; j &lt;= i; j++) x++;</code>",
          "options": [
            "\\(\\Theta(n)\\)",
            "\\(\\Theta(n\\lg n)\\)",
            "\\(\\Theta(n^2)\\)",
            "\\(\\Theta(2^n)\\)"
          ],
          "answer": 2,
          "explain": "The inner loop runs \\(i\\) times on outer pass \\(i\\): \\(1 + 2 + \\dots + n = \\tfrac{n(n+1)}{2} = \\Theta(n^2)\\). \\(\\Theta(n\\lg n)\\) would need the inner loop to halve or double its counter; \\(\\Theta(n)\\) ignores the inner loop."
        },
        {
          "type": "multi",
          "q": "Which of these are \\(\\Theta(n^2)\\)? (choose all that apply)",
          "options": [
            "\\(3n^2 + 100n\\)",
            "\\(n^2/1000\\)",
            "\\(n\\lg n\\)",
            "\\(1 + 2 + \\dots + n\\)"
          ],
          "answer": [
            0,
            1,
            3
          ],
          "explain": "Constant factors and lower-order terms do not change the order, and \\(1 + \\dots + n = \\tfrac{n(n+1)}{2}\\). \\(n\\lg n\\) grows more slowly than \\(n^2\\)."
        },
        {
          "type": "tf",
          "q": "The statement \\(n = O(n^2)\\) is true.",
          "answer": true,
          "explain": "Big-O is an upper bound: \\(n \\le 1\\cdot n^2\\) for all \\(n \\ge 1\\). It is true but not tight; the tight statement is \\(n = \\Theta(n)\\). Exam options sometimes rely on this."
        },
        {
          "type": "mcq",
          "q": "Which function grows the most slowly? (\\(\\lg\\) is the logarithm base 2.)",
          "options": [
            "\\(\\lg n\\)",
            "\\(\\sqrt{n}\\)",
            "\\(n^{1/\\lg n}\\)",
            "\\(\\lg\\lg n\\)"
          ],
          "answer": 2,
          "explain": "\\(n^{1/\\lg n} = 2^{\\lg n/\\lg n} = 2\\) for every \\(n \\gt 1\\): a constant, which grows more slowly than anything that grows. \\(\\lg\\lg n\\) grows, very slowly. The same identity appears as an option in 1402-056."
        }
      ],
      "examQuestions": [
        "1402-067",
        "1403-064",
        "1402-056",
        "1403-053",
        "1403-052",
        "1403-099",
        "1404-074",
        "1401-088"
      ]
    },
    {
      "id": "m13-l02",
      "title": "Memory, pointers, arrays and linked lists",
      "minutes": 40,
      "topics": [
        "PRG-02",
        "DS-01"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> List and array questions ask you to (1) follow pointers through a few lines of C (<code>L-&gt;next</code>, <code>x.prev.next</code>) and say what the code does or prints, (2) give the cost of an operation on a linked list or an array, and (3) count the memory an array layout needs. Essentials: reaching a node means walking from the head, so search is \\(O(n)\\); changing the links around a node you already hold is \\(O(1)\\); an \\(n \\times n\\) symmetric matrix needs only \\(n(n+1)/2\\) cells. Tiny example: in a singly linked list, deleting the <em>last</em> node needs the node before it, so it costs \\(O(n)\\) even if you keep a tail pointer. Common trap: overwriting a <code>next</code> pointer before saving where it pointed, which loses the rest of the list. Past questions: 1403-051 (operation costs), 1404-058 (what does this pointer procedure do?), 1403-056 (storing symmetric matrices), 1403-060 (a circular list that deletes every second node); 1403-059 is traced in the recursion lesson. Lab, 3 minutes: build 3 → 8 → 5 in the linked-list lab below and delete 8.</p>\n</div>\n\n<h2>Memory, addresses and pointers</h2>\n<p>Think of memory as a long corridor of numbered lockers. Each locker has an <strong>address</strong> (its number) and holds a <strong>value</strong>. A variable such as <code>x</code> is a name for one locker. A <span class=\"term\" data-term=\"Pointer\">pointer</span> is a variable whose value is an address: it does not hold the patient's data, it holds the number of the locker where the data lives, like a bed number on a ward list.</p>\n<table class=\"data\">\n<thead><tr><th>C syntax</th><th>Read it as</th><th>Example</th></tr></thead>\n<tbody>\n<tr><td><code>int *p;</code></td><td>p is a pointer to an int</td><td>p can hold the address of an int</td></tr>\n<tr><td><code>&amp;x</code></td><td>the address of x</td><td><code>p = &amp;x;</code> makes p point to x</td></tr>\n<tr><td><code>*p</code></td><td>the value at the address in p (dereferencing)</td><td><code>*p = 7;</code> changes x</td></tr>\n<tr><td><code>p-&gt;next</code></td><td>the field next of the record p points to</td><td>the same as <code>(*p).next</code></td></tr>\n<tr><td><code>NULL</code></td><td>\"points nowhere\"</td><td>marks the end of a list</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p>Trace this fragment, writing the value of x after each line:</p>\n<pre class=\"code\"><code class=\"lang-c\">int x = 5;      /* x = 5 */\nint *p = &amp;x;    /* p holds the address of x; x is still 5 */\n*p = *p + 2;    /* the locker p points to becomes 5 + 2, so x = 7 */\np = NULL;       /* p now points nowhere; x is still 7 */</code></pre>\n<p>Changing <code>*p</code> changes the data; changing <code>p</code> only changes where p points. Most pointer bugs come from mixing these two up.</p>\n</div>\n<p>Records created while a program runs (for example a new list node made with <code>malloc</code>) live in a memory region called the <strong>heap</strong> and stay until they are freed; local variables live on the call <strong>stack</strong> and disappear when their function returns. (This memory \"heap\" is unrelated to the heap data structure of a later lesson.)</p>\n\n<h2>Arrays: one block, constant-time access</h2>\n<p>An array stores its items side by side in one block, so the address of item i is a single calculation: \\(\\text{address}(a[i]) = \\text{base} + i \\times \\text{size}\\). That is why <code>a[i]</code> takes \\(O(1)\\) time whatever i is. The price: inserting or deleting in the middle means shifting every later item, \\(O(n)\\).</p>\n<p>A two-dimensional array is stored row after row (<span class=\"term\" data-term=\"Row-major order\">row-major order</span>, used by C and by default in Python's NumPy). For an array with c columns, \\(\\text{address}(A[i][j]) = \\text{base} + (i \\times c + j) \\times \\text{size}\\), counting rows and columns from 0.</p>\n<div class=\"callout example\">\n<p>A[3][4] holds 4-byte integers starting at address 1000. Where is A[2][1]? Rows 0 and 1 come first (2 × 4 = 8 items), then 1 more item in row 2: an offset of 9 items × 4 bytes = 36. Address 1000 + 36 = <strong>1036</strong>.</p>\n</div>\n<h3>Storing only what you need</h3>\n<p>A symmetric matrix (\\(a_{ij} = a_{ji}\\)), such as a table of distances between hospitals or a correlation matrix, repeats itself above the diagonal. Store only the diagonal and the lower triangle: row 0 has 1 item, row 1 has 2, …, row \\(n-1\\) has \\(n\\), so \\(1 + 2 + \\dots + n = \\tfrac{n(n+1)}{2}\\) cells instead of \\(n^2\\). Packed into a one-dimensional array row by row, item \\((i, j)\\) with \\(i \\ge j\\) sits at position \\(\\tfrac{i(i+1)}{2} + j\\).</p>\n<div class=\"callout example\">\n<p>A symmetric 4×4 matrix needs \\(4 \\times 5 / 2 = 10\\) cells rather than 16. In a 5×5 one (15 cells), item (3, 1) is at position \\(3 \\times 4/2 + 1 = 7\\) of the packed array. Two triangles can also share one rectangular array: one triangle with its diagonal in the lower part and the other, shifted one column to the right, in the upper part, so an \\(n \\times (n+1)\\) array holds both with nothing wasted.</p>\n</div>\n\n<h2>Linked lists</h2>\n<p>A <span class=\"term\" data-term=\"Linked list\">linked list</span> keeps each item in a separate <strong>node</strong> holding the data and a pointer to the next node; the list itself is just a pointer to the first node (the <strong>head</strong>), and the last node's <code>next</code> is NULL. Nodes can sit anywhere in memory, so growing the list never needs shifting, but reaching the k-th item means following k pointers.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 210\" role=\"img\" aria-label=\"A singly linked list A to B to C ending in NULL; a doubly linked list with arrows in both directions; a circular list in which C points back to A\">\n<defs><marker id=\"m13l02arrow\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n<g fill=\"currentColor\" font-size=\"14\"><text x=\"10\" y=\"36\">singly</text><text x=\"10\" y=\"106\">doubly</text><text x=\"10\" y=\"176\">circular</text></g>\n<g fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\">\n<rect x=\"110\" y=\"15\" width=\"70\" height=\"30\" rx=\"5\"/><rect x=\"260\" y=\"15\" width=\"70\" height=\"30\" rx=\"5\"/><rect x=\"410\" y=\"15\" width=\"70\" height=\"30\" rx=\"5\"/>\n<rect x=\"110\" y=\"85\" width=\"70\" height=\"30\" rx=\"5\"/><rect x=\"260\" y=\"85\" width=\"70\" height=\"30\" rx=\"5\"/><rect x=\"410\" y=\"85\" width=\"70\" height=\"30\" rx=\"5\"/>\n<rect x=\"110\" y=\"155\" width=\"70\" height=\"30\" rx=\"5\"/><rect x=\"260\" y=\"155\" width=\"70\" height=\"30\" rx=\"5\"/><rect x=\"410\" y=\"155\" width=\"70\" height=\"30\" rx=\"5\"/>\n</g>\n<g fill=\"currentColor\" font-size=\"14\" text-anchor=\"middle\">\n<text x=\"145\" y=\"35\">A</text><text x=\"295\" y=\"35\">B</text><text x=\"445\" y=\"35\">C</text><text x=\"555\" y=\"35\">NULL</text>\n<text x=\"145\" y=\"105\">A</text><text x=\"295\" y=\"105\">B</text><text x=\"445\" y=\"105\">C</text>\n<text x=\"145\" y=\"175\">A</text><text x=\"295\" y=\"175\">B</text><text x=\"445\" y=\"175\">C</text>\n</g>\n<g stroke=\"currentColor\" fill=\"none\" marker-end=\"url(#m13l02arrow)\">\n<line x1=\"180\" y1=\"30\" x2=\"256\" y2=\"30\"/><line x1=\"330\" y1=\"30\" x2=\"406\" y2=\"30\"/><line x1=\"480\" y1=\"30\" x2=\"522\" y2=\"30\"/>\n<line x1=\"180\" y1=\"94\" x2=\"256\" y2=\"94\"/><line x1=\"330\" y1=\"94\" x2=\"406\" y2=\"94\"/>\n<line x1=\"180\" y1=\"170\" x2=\"256\" y2=\"170\"/><line x1=\"330\" y1=\"170\" x2=\"406\" y2=\"170\"/>\n<path d=\"M445,185 L445,202 L145,202 L145,189\"/>\n</g>\n<g stroke=\"currentColor\" fill=\"none\" marker-start=\"url(#m13l02arrow)\">\n<line x1=\"184\" y1=\"106\" x2=\"260\" y2=\"106\"/><line x1=\"334\" y1=\"106\" x2=\"410\" y2=\"106\"/>\n</g>\n</svg>\n<figcaption>Singly linked (one pointer per node), doubly linked (next and prev) and circular (the last node points back to the first).</figcaption>\n</figure>\n<table class=\"data\">\n<thead><tr><th>Operation</th><th>Array</th><th>Singly linked list</th><th>Doubly linked list with tail</th></tr></thead>\n<tbody>\n<tr><td>Read the k-th item</td><td>\\(O(1)\\)</td><td>\\(O(k)\\)</td><td>\\(O(k)\\)</td></tr>\n<tr><td>Search for a value</td><td>\\(O(n)\\), or \\(O(\\lg n)\\) if sorted</td><td>\\(O(n)\\)</td><td>\\(O(n)\\)</td></tr>\n<tr><td>Insert or delete at the front</td><td>\\(O(n)\\) (shifting)</td><td>\\(O(1)\\)</td><td>\\(O(1)\\)</td></tr>\n<tr><td>Insert after a node you hold</td><td>\\(O(n)\\)</td><td>\\(O(1)\\)</td><td>\\(O(1)\\)</td></tr>\n<tr><td>Delete a node you hold</td><td>\\(O(n)\\)</td><td>\\(O(n)\\): its predecessor must be found</td><td>\\(O(1)\\): prev gives the predecessor</td></tr>\n<tr><td>Delete the last item</td><td>\\(O(1)\\)</td><td>\\(O(n)\\), even with a tail pointer</td><td>\\(O(1)\\)</td></tr>\n</tbody>\n</table>\n<h3>Changing links: draw before you write</h3>\n<p>Every list operation is a few pointer assignments. Draw the boxes, change one arrow at a time, and save any pointer before you overwrite it. Inserting a new node x at the front of a doubly linked list:</p>\n<pre class=\"code\"><code class=\"lang-c\">x-&gt;next = head;          /* 1. x points forward to the old first node */\nif (head != NULL)\n    head-&gt;prev = x;      /* 2. the old first node points back to x */\nhead = x;                /* 3. the list now starts at x */\nx-&gt;prev = NULL;          /* 4. nothing comes before x */</code></pre>\n<p>Deleting reverses the idea: make the node's neighbours point past it (the node before it skips forward over it, the node after it points back over it), and move the head if the node was first. Once you can draw this, you can recognise a deletion procedure in any notation.</p>\n<div class=\"callout example\">\n<p><strong>Trace: a loop that deletes every second node.</strong> The list is 1 → 2 → 3 → 4 → 5 → 6.</p>\n<pre class=\"code\"><code class=\"lang-c\">p = head;\nwhile (p != NULL &amp;&amp; p-&gt;next != NULL) {\n    p-&gt;next = p-&gt;next-&gt;next;   /* skip the node after p */\n    p = p-&gt;next;               /* move to the new next node */\n}</code></pre>\n<table class=\"data\">\n<thead><tr><th>p at the start of the pass</th><th>Node skipped</th><th>List afterwards</th><th>p moves to</th></tr></thead>\n<tbody>\n<tr><td>1</td><td>2</td><td>1 → 3 → 4 → 5 → 6</td><td>3</td></tr>\n<tr><td>3</td><td>4</td><td>1 → 3 → 5 → 6</td><td>5</td></tr>\n<tr><td>5</td><td>6</td><td>1 → 3 → 5</td><td>NULL (5's next is now NULL), so the loop stops</td></tr>\n</tbody>\n</table>\n<p>Result: 1 → 3 → 5. On a <em>circular</em> list there is no NULL, so the same idea keeps going round, removing every second survivor, until one node points to itself.</p>\n</div>\n\n<h2>Circular lists and the \"every second one leaves\" pattern</h2>\n<p>In a <span class=\"term\" data-term=\"Circular linked list\">circular linked list</span> the last node points back to the first, which suits round-robin tasks (cycling through beds on a ward round, or through programs sharing a processor). A classic exam trace removes every second node around the circle until one remains: the Josephus problem with step 2. There is a shortcut. Number the nodes 1 to n in the order the elimination meets them, with node 1 the first to act (so node 2 is removed first). Write \\(n = 2^m + L\\), where \\(2^m\\) is the largest power of 2 not above n. The survivor is node \\(2L + 1\\).</p>\n<div class=\"callout example\">\n<p>n = 10: \\(10 = 8 + 2\\), so the survivor is node \\(2 \\times 2 + 1 = 5\\). Check by hand: removals 2, 4, 6, 8, 10, then 3, 7, then 1, then 9; node 5 remains. When n is a power of 2 (L = 0), the node that started survives.</p>\n</div>\n<div class=\"callout pitfall\">\n<p>Getting position 1 right is most of the work. It is the node that acts first (removes its successor), which in pointer code is the node the starting pointer refers to, not the first node removed.</p>\n</div>\n\n<div class=\"callout clinical\">\n<p>An electronic record listing a patient's encounters in time order behaves like a doubly linked list: a late-entered visit can be spliced between two existing ones by changing four pointers, and the record can be read forwards or backwards. A table of daily lab values indexed by day number behaves like an array: you can jump straight to day 37, but inserting a missing day in the middle means shifting everything after it.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"linked-list\" data-opts='{}'></div>\n<p><strong>Try it (3 minutes).</strong> Build the list 3 → 8 → 5, then delete 8. In a singly linked list only one pointer changes (3's next now points to 5); in doubly linked mode a second one changes too (5's prev now points to 3). Then insert 1 at the front and watch the head move to the new node.</p>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>Order of pointer updates: <code>p-&gt;next = x; x-&gt;next = p-&gt;next;</code> makes x point to itself and loses the rest of the list. Set the new node's pointer first.</li>\n<li>A tail pointer makes <em>inserting</em> at the end \\(O(1)\\), but not <em>deleting</em> at the end of a singly linked list.</li>\n<li>Following NULL (<code>p-&gt;next</code> when p is NULL) crashes a C program, so loops test <code>p != NULL</code> first.</li>\n<li>Index conventions: C and Python count from 0, many pseudocode questions from 1. Redo address formulas in the convention the question uses.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: pointer arithmetic, memory leaks and the Josephus recurrence</summary>\n<p>In C, adding 1 to a pointer moves it by the size of the item it points to, so <code>*(a + i)</code> is exactly <code>a[i]</code>. Memory taken with <code>malloc</code> must be returned with <code>free</code>; a program that unlinks nodes without freeing them leaks memory. Arrays are also faster in practice than their big-O suggests, because neighbouring items share cache lines while scattered list nodes each cost a separate memory access.</p>\n<p>The Josephus shortcut follows from one trip around the circle. With 2k nodes, every even position leaves and the starter begins again with k nodes, so \\(J(2k) = 2J(k) - 1\\); with 2k + 1 nodes, the round also removes position 1, giving \\(J(2k+1) = 2J(k) + 1\\); and \\(J(1) = 1\\). For example \\(J(2) = 1\\), \\(J(5) = 3\\), \\(J(10) = 5\\). Unwinding these gives \\(2L + 1\\).</p>\n</details>",
      "keyPoints": [
        "A pointer holds an address. In C an ampersand gives an address (the address of x), *p is the value p points to, and p->next is the next field of the node p points to.",
        "Arrays: a[i] is at base + i·size, so access is O(1); inserting or deleting in the middle shifts items, O(n). Row-major A[i][j] is at base + (i·c + j)·size.",
        "A symmetric or triangular n×n matrix needs n(n+1)/2 cells; packed position of (i, j), i ≥ j, is i(i+1)/2 + j (counting from 0).",
        "Linked lists: search O(n); insert or delete at the head O(1); re-linking around a node you hold O(1).",
        "Singly linked list: deleting the last node is O(n) even with a tail pointer, because the predecessor must be found; doubly linked with a tail: O(1).",
        "Pointer code: draw the boxes, save a pointer before overwriting it, and test for NULL before following it.",
        "Removing every second node around a circle (Josephus, step 2): write n = 2^m + L; the survivor is position 2L + 1, counting the first node to act as 1."
      ],
      "videos": [
        {
          "id": "h-HBipu_1P0",
          "note": "Addresses, pointer variables, & and * with memory diagrams."
        },
        {
          "id": "lC-yYCOnN8Q",
          "note": "Arrays against linked lists: memory layout and the cost of each operation."
        },
        {
          "id": "cEphEIMaqms",
          "note": "Practice: predicting what pointer code prints."
        },
        {
          "id": "58YbpRDc4yw",
          "note": "Optional and long: singly, doubly and circular lists built step by step; watch the doubly and circular parts."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "What is the final value of x?<pre class=\"code\"><code class=\"lang-c\">int x = 5;\nint *p = &amp;x;\n*p = *p * 3;\nx = x + 1;</code></pre>",
          "answer": 16,
          "tolerance": 0,
          "explain": "p points to x, so <code>*p = *p * 3</code> sets x to 15; then x becomes 16."
        },
        {
          "type": "mcq",
          "q": "A singly linked list keeps both a head and a tail pointer. Which operation is <em>not</em> \\(O(1)\\)?",
          "options": [
            "Insert at the front",
            "Insert at the end",
            "Delete the first node",
            "Delete the last node"
          ],
          "answer": 3,
          "explain": "Deleting the last node means setting the second-to-last node's next to NULL, and in a singly linked list that node can only be reached by walking from the head: \\(O(n)\\). The tail pointer helps insertion at the end, not deletion."
        },
        {
          "type": "numeric",
          "q": "<code>int A[4][6]</code> is stored in row-major order starting at address 2000, with 4-byte integers. What is the address of A[2][3]?",
          "answer": 2060,
          "tolerance": 0,
          "explain": "Offset \\((2 \\times 6 + 3) \\times 4 = 15 \\times 4 = 60\\) bytes, so 2000 + 60 = 2060."
        },
        {
          "type": "tf",
          "q": "In a doubly linked list, deleting a node you already hold a pointer to takes \\(O(1)\\) time.",
          "answer": true,
          "explain": "Its prev pointer gives the predecessor, so only the two neighbours' pointers (and possibly the head) change."
        },
        {
          "type": "mcq",
          "q": "How many cells does a symmetric 6×6 matrix need if only the necessary entries are stored?",
          "options": [
            "18",
            "21",
            "36",
            "15"
          ],
          "answer": 1,
          "explain": "The diagonal plus one triangle: \\(6 \\times 7 / 2 = 21\\). 36 stores everything; 15 forgets the diagonal (that is \\(6 \\times 5/2\\))."
        },
        {
          "type": "numeric",
          "q": "Twelve nodes stand in a circle and every second one is removed, the first node acting first (node 2 leaves first). Which node survives?",
          "answer": 9,
          "tolerance": 0,
          "explain": "\\(12 = 8 + 4\\), so \\(L = 4\\) and the survivor is \\(2 \\times 4 + 1 = 9\\)."
        }
      ],
      "examQuestions": [
        "1403-051",
        "1404-058",
        "1403-056",
        "1403-060",
        "1403-059"
      ]
    },
    {
      "id": "m13-l03",
      "title": "Stacks, queues and deques",
      "minutes": 45,
      "topics": [
        "DS-02",
        "DS-03"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> These questions ask you to pick the right structure for a job (undo, scheduling, expression evaluation), trace a short program that uses queues or stacks, convert or evaluate an expression with a stack, or count operations when one structure is built from another. Essentials: a <strong>stack</strong> is last in, first out (push and pop at the top); a <strong>queue</strong> is first in, first out (enqueue at the rear, dequeue at the front); both operations take \\(O(1)\\). Tiny example: push 1, 2, 3 then pop gives 3; enqueue 1, 2, 3 then dequeue gives 1. Common trap: precedence <em>and</em> associativity decide when an operator is popped during conversion, and a question can redefine both. Past questions: 1404-056 (undo), 1404-057 and 1403-057 (expressions and stack size), 1402-055 and 1404-054 (queue traces and pointers), 1403-058 and 1404-059 (one structure built from another). Lab, 3 minutes: push, pop, enqueue and dequeue in the stack-queue lab below.</p>\n</div>\n\n<h2>Stacks: last in, first out</h2>\n<p>A <span class=\"term\" data-term=\"Stack\">stack</span> is a pile of trays: you can only add (<strong>push</strong>) or remove (<strong>pop</strong>) at the top. An array with an index <code>top</code> implements it: push writes at <code>top</code> and increases it; pop decreases it and reads. Both take \\(O(1)\\). Popping an empty stack is <em>underflow</em>; pushing onto a full fixed-size array is <em>overflow</em>.</p>\n<div class=\"callout clinical\">\n<p>Undo in a medication-order system must reverse the most recent action first: order drug A, change its dose, order drug B; the first undo removes B, the next restores the dose. That is a stack of actions. The same structure runs every program: each function call pushes a frame onto the call stack, which is why the recursion lesson talks about stack depth.</p>\n</div>\n\n<h2>Expressions: infix, postfix and two stack algorithms</h2>\n<p>We write <strong>infix</strong>, \\(a + b \\times c\\), with operators between operands and precedence rules and parentheses to settle the order. <span class=\"term\" data-term=\"Postfix notation\">Postfix</span> notation (reverse Polish) puts each operator after its operands: <code>a b c * +</code>. It needs no parentheses and no precedence rules, so a computer can evaluate it in one left-to-right pass with a stack.</p>\n<h3>Evaluating postfix (a stack of operands)</h3>\n<p>Read left to right. An operand is pushed. An operator pops the top two values, <strong>right operand first</strong>, applies the operator and pushes the result. At the end the stack holds the answer.</p>\n<div class=\"callout example\">\n<p>Evaluate <code>2 6 5 3 − * 4 / +</code>:</p>\n<table class=\"data\">\n<thead><tr><th>Token</th><th>Action</th><th>Stack (top on the right)</th></tr></thead>\n<tbody>\n<tr><td>2, 6, 5, 3</td><td>push each</td><td>2 6 5 3</td></tr>\n<tr><td>−</td><td>pop 3, pop 5, push 5 − 3</td><td>2 6 2</td></tr>\n<tr><td>*</td><td>pop 2, pop 6, push 6 × 2</td><td>2 12</td></tr>\n<tr><td>4</td><td>push</td><td>2 12 4</td></tr>\n<tr><td>/</td><td>pop 4, pop 12, push 12 / 4</td><td>2 3</td></tr>\n<tr><td>+</td><td>pop 3, pop 2, push 2 + 3</td><td>5</td></tr>\n</tbody>\n</table>\n<p>Result 5; the stack held at most 4 values. Note the operand order: for − and / the value popped <em>second</em> is on the left.</p>\n</div>\n<h3>Converting infix to postfix (a stack of operators)</h3>\n<p>The shunting-yard method keeps operators waiting on a stack:</p>\n<ol>\n<li>Operand: write it to the output.</li>\n<li>\"(\": push it. \")\": pop operators to the output until \"(\", then discard the pair.</li>\n<li>Operator op: first pop to the output every operator on top that has <em>higher</em> precedence than op, or <em>equal</em> precedence when op is left-associative; then push op.</li>\n<li>At the end, pop everything to the output.</li>\n</ol>\n<div class=\"callout example\">\n<p>Convert \\(a + b \\times (c - d) / e\\) with the usual rules (× and / above + and −, all left-associative):</p>\n<table class=\"data\">\n<thead><tr><th>Token</th><th>Output so far</th><th>Operator stack</th></tr></thead>\n<tbody>\n<tr><td>a</td><td>a</td><td></td></tr>\n<tr><td>+</td><td>a</td><td>+</td></tr>\n<tr><td>b</td><td>a b</td><td>+</td></tr>\n<tr><td>×</td><td>a b</td><td>+ ×</td></tr>\n<tr><td>(</td><td>a b</td><td>+ × (</td></tr>\n<tr><td>c</td><td>a b c</td><td>+ × (</td></tr>\n<tr><td>−</td><td>a b c</td><td>+ × ( −</td></tr>\n<tr><td>d</td><td>a b c d</td><td>+ × ( −</td></tr>\n<tr><td>)</td><td>a b c d −</td><td>+ ×</td></tr>\n<tr><td>/</td><td>a b c d − ×</td><td>+ /</td></tr>\n<tr><td>e</td><td>a b c d − × e</td><td>+ /</td></tr>\n<tr><td>end</td><td>a b c d − × e / +</td><td></td></tr>\n</tbody>\n</table>\n<p>At \"/\" the × on top has equal precedence and both are left-associative, so × is popped first. The operator stack peaked at 4 items. With a = 2, b = 6, c = 5, d = 3 and e = 4 this is exactly the postfix evaluated above, and both give \\(2 + 6 \\times 2 / 4 = 5\\).</p>\n</div>\n<div class=\"callout key\">\n<p>If a question invents its own precedence or associativity, keep the algorithm and change only the comparison in step 3. For a <strong>right-associative</strong> operator (such as exponentiation, or any operator a question declares to group \"right to left\"), do <em>not</em> pop an equal-precedence operator before pushing.</p>\n</div>\n\n<h2>Queues: first in, first out</h2>\n<p>A <span class=\"term\" data-term=\"Queue\">queue</span> is a waiting line: enqueue at the <strong>rear</strong>, dequeue at the <strong>front</strong>, both \\(O(1)\\). Breadth-first search, print spooling and an outpatient waiting list are queues.</p>\n<h3>Array queues and their two indices</h3>\n<p>In the simplest array version each insertion advances <code>rear</code> by 1 and each deletion advances <code>front</code> by 1, so the number of items is <code>rear − front</code>. Textbooks differ on whether front marks the first item or the slot just before it, so follow the convention a question states; the counting idea is the same.</p>\n<div class=\"callout example\">\n<p>Start with front = rear = 0. Six insertions: rear = 6. Four deletions: front = 4. Two more insertions: rear = 8. Items left: 8 − 4 = 4.</p>\n</div>\n<p>A linear array queue wastes the slots in front of <code>front</code>. A <span class=\"term\" data-term=\"Circular queue\">circular queue</span> reuses them by wrapping the indices: the physical slot is the index modulo the array size N, so with N = 6 the logical position 8 is slot 8 mod 6 = 2. To tell \"full\" from \"empty\" (in both, front and rear meet), keep a count or always leave one slot empty.</p>\n<h3>Deques and priority queues</h3>\n<p>A <span class=\"term\" data-term=\"Deque\">deque</span> (double-ended queue) allows insertion and deletion at both ends in \\(O(1)\\), so it can behave as a stack or a queue. A <em>priority queue</em> serves the most urgent item first rather than the oldest, like emergency triage; it is built with a heap, covered in the trees lesson.</p>\n\n<h2>Building one structure from another</h2>\n<p>Exam questions like to restrict you to one structure and ask for the cost:</p>\n<table class=\"data\">\n<thead><tr><th>Goal</th><th>Method</th><th>Cost</th></tr></thead>\n<tbody>\n<tr><td>Reverse a queue using a stack</td><td>dequeue everything onto the stack, then pop everything back</td><td>\\(O(n)\\)</td></tr>\n<tr><td>Reverse a queue using only queues</td><td>to reach the current last item you must cycle all the others into another queue; repeat for each item</td><td>\\(\\Theta(n^2)\\) operations</td></tr>\n<tr><td>Stack from two queues</td><td>push = enqueue (cheap); pop = move all but the newest item to the other queue, remove the newest, swap the queues' roles (or the mirror image: costly push, cheap pop)</td><td>one operation \\(O(1)\\), the other \\(O(n)\\)</td></tr>\n<tr><td>Queue from two stacks</td><td>push onto an \"in\" stack; to dequeue, if the \"out\" stack is empty pour \"in\" into it (which reverses it), then pop</td><td>\\(O(1)\\) amortised per operation</td></tr>\n</tbody>\n</table>\n<p>When a question asks for the number of insertions and deletions, count a move between structures as two operations (one deletion, one insertion), write the cost of one round, add up the rounds, and check whether the result must be moved back into the original structure at the end.</p>\n<div class=\"callout example\">\n<p><strong>Trace with three queues.</strong> Q1 = 4, 9, 2, 7 and Q2 = 5, 3, 8, 1 (front on the left). While both are non-empty: x = dequeue(Q1), y = dequeue(Q2), and enqueue the smaller of x and y into Q3. The pairs (4, 5), (9, 3), (2, 8), (7, 1) give Q3 = 4, 3, 2, 1. Keep one column per queue and one row per loop pass, as in any trace table.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"stack-queue\" data-opts='{}'></div>\n<p><strong>Try it (3 minutes).</strong> On the stack, push 1, 2, 3 and pop twice: you get 3, then 2. On the queue, enqueue 1, 2, 3 and dequeue twice: you get 1, then 2. If the lab shows array indices, watch rear advance on every enqueue and front on every dequeue, and see where they wrap in a circular queue.</p>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>Postfix evaluation: the first value popped is the <em>right</em> operand (for <code>8 2 −</code>, compute 8 − 2, not 2 − 8).</li>\n<li>During conversion the stack holds operators (and parentheses), not operands; during evaluation it holds operands. Count the right thing when asked for a stack size.</li>\n<li>Equal precedence: a left-associative operator pops it, a right-associative operator does not.</li>\n<li>Queue indices: insertions move only rear, deletions move only front.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: why a queue from two stacks is O(1) amortised, and prefix notation</summary>\n<p>Each item is pushed onto \"in\" once, moved to \"out\" once and popped once: three operations over its whole life, however the operations interleave. A single dequeue can cost \\(O(n)\\) when \"out\" is empty, but those expensive moves are paid for by the cheap operations before them, so n operations cost \\(O(n)\\) in total. Prefix (Polish) notation puts the operator first (<code>+ a * b c</code>); it can be evaluated by scanning from the right with the same stack method.</p>\n</details>",
      "keyPoints": [
        "Stack: last in, first out; push and pop at the top in O(1). Used for undo, function calls and expression processing.",
        "Queue: first in, first out; enqueue at the rear and dequeue at the front in O(1). Used for scheduling and breadth-first search.",
        "Postfix evaluation keeps operands on a stack; an operator pops the right operand first, then the left.",
        "Infix → postfix keeps operators on a stack: before pushing, pop higher precedence, and equal precedence only when left-associative.",
        "Array queue: insertions advance rear, deletions advance front, items = rear − front; a circular queue wraps indices modulo N.",
        "Reversing a queue: O(n) with a stack, Θ(n²) with queues only. A stack from two queues makes one of push or pop O(n).",
        "A queue from two stacks costs O(1) amortised per operation."
      ],
      "videos": [
        {
          "id": "MeRb_1bddWg",
          "note": "Evaluating postfix and prefix expressions with a stack."
        },
        {
          "id": "vq-nUF0G4fI",
          "note": "Infix to postfix with an operator stack, including precedence and parentheses."
        },
        {
          "id": "okr-XE8yTO8",
          "note": "An array queue and why its indices must wrap around (circular queue)."
        },
        {
          "id": "IITnvmnfi_Y",
          "note": "Stacks, queues and deques side by side."
        },
        {
          "id": "zxvEOvb5z1g",
          "note": "Practice: multiple-choice exam problems on stacks."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "What is the value of the postfix expression <code>5 1 2 + 4 * + 3 −</code>?",
          "options": [
            "14",
            "12",
            "18",
            "9"
          ],
          "answer": 0,
          "explain": "5, then 1 2 + gives 3, times 4 gives 12, 5 + 12 = 17, and 17 − 3 = 14. It is the infix \\(5 + (1 + 2) \\times 4 - 3\\)."
        },
        {
          "type": "numeric",
          "q": "Using the usual precedence rules, what is the largest number of items on the operator stack while converting \\(a \\times (b + c) - d\\) to postfix?",
          "answer": 3,
          "tolerance": 0,
          "explain": "After \"×\", \"(\" and \"+\" are pushed the stack holds × ( +: three items. \")\" pops +, then \"−\" pops × before being pushed. Postfix: <code>a b c + * d −</code>."
        },
        {
          "type": "tf",
          "q": "A queue of n items can be reversed with one auxiliary stack using \\(O(n)\\) operations.",
          "answer": true,
          "explain": "Dequeue all n items and push them (2n operations), then pop all and enqueue them back (2n more): 4n operations. Using only queues would need \\(\\Theta(n^2)\\)."
        },
        {
          "type": "mcq",
          "q": "An array queue starts with front = rear = 0. After 8 insertions, 5 deletions and 4 more insertions, what are front and rear?",
          "options": [
            "front 5, rear 12",
            "front 4, rear 12",
            "front 5, rear 11",
            "front 8, rear 12"
          ],
          "answer": 0,
          "explain": "Insertions move only rear: 8 + 4 = 12. Deletions move only front: 5. The queue holds 12 − 5 = 7 items."
        },
        {
          "type": "mcq",
          "q": "A drug-ordering system must let the clinician undo the last three dose changes, newest first. Which structure fits?",
          "options": [
            "Queue",
            "Stack",
            "Sorted array",
            "Circular queue"
          ],
          "answer": 1,
          "explain": "Undo reverses the most recent action first: last in, first out. A queue would undo the oldest change first."
        },
        {
          "type": "multi",
          "q": "Which of these rely on a stack? (choose all that apply)",
          "options": [
            "Function calls and recursion",
            "Breadth-first search",
            "Evaluating a postfix expression",
            "A first-come, first-served printer queue"
          ],
          "answer": [
            0,
            2
          ],
          "explain": "Calls and postfix evaluation are last in, first out. Breadth-first search and a printer spool are first in, first out: queues."
        }
      ],
      "examQuestions": [
        "1402-055",
        "1403-057",
        "1403-058",
        "1404-054",
        "1404-056",
        "1404-057",
        "1404-059"
      ]
    },
    {
      "id": "m13-l04",
      "title": "Recursion, recurrences and the master theorem",
      "minutes": 55,
      "topics": [
        "ALG-A03",
        "ALG-A04"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Recursion questions ask you to <strong>trace</strong> a recursive function (what it prints or returns) or to <strong>cost</strong> it: write \\(T(n)\\), the running time on an input of size \\(n\\), as a recurrence and solve it. Recipe for \\(T(n) = aT(n/b) + n^c\\): compare \\(c\\) with \\(\\log_b a\\); the larger exponent wins, and a tie adds a factor \\(\\lg n\\). Tiny example: \\(8T(n/2) + n^2\\) has \\(\\log_2 8 = 3 \\gt 2\\), so \\(T(n) = \\Theta(n^3)\\). Common trap: recurrences on \\(n - 1\\) are outside the master theorem, and \\(2T(n-1) + 1\\) is exponential (\\(2^n - 1\\)). Past questions: 1404-062 and 1402-057 (solve and rank recurrences), 1404-070 (a recursive function on an array), 1403-059 (a recursive print on a linked list). Big-O notation and \\(\\lg\\) are introduced in the lesson \"Reading code and counting steps\". Lab, 3 minutes: count the calls of fib(5) in the recursion-tree lab below.</p>\n</div>\n\n<p>A recursive function solves a problem by calling itself on a smaller version of the same problem. The exam tests recursion in two ways: <strong>trace it</strong> (what does it print or return?) and <strong>cost it</strong> (write the recurrence \\(T(n)\\) and solve it). This lesson does both, ending with the master theorem, which answers most \"order of this recurrence\" questions in one line.</p>\n\n<div class=\"callout clinical\">\n<p>Recursion is delegation down a hierarchy: the consultant asks the registrar to handle half the list, who asks a resident to handle half of that, and so on until a list is small enough to do directly (the <em>base case</em>). Each person waits for the answers from below before reporting up. The cost is the total work done at every level of that hierarchy.</p>\n</div>\n\n<h2>Anatomy of a recursive function</h2>\n<pre class=\"code\"><code class=\"lang-c\">int fact(int n) {\n    if (n &lt;= 1) return 1;          /* base case: stops the recursion */\n    return n * fact(n - 1);        /* recursive case: smaller input */\n}\n</code></pre>\n<p>Each call gets its own <strong>frame</strong> on the call stack with its own copy of n. <code>fact(4)</code> pushes frames for n = 4, 3, 2, 1; the base case returns 1, then the frames unwind: 2 × 1 = 2, 3 × 2 = 6, 4 × 6 = 24. Maximum stack depth is n, so the memory used is \\(\\Theta(n)\\) even though no array is allocated.</p>\n\n<h2>Tracing: where is the print?</h2>\n<p>The order of output depends on whether the print comes before the recursive call (on the way <em>down</em>), after it (on the way <em>up</em>), or between two calls. Expand the calls as a tree and read the prints left to right.</p>\n<pre class=\"code\"><code class=\"lang-c\">void f(int n) { if (n &gt; 0) { printf(\"%d\", n); f(n - 1); printf(\"%d\", n); } }\nvoid g(int n) { if (n &gt; 0) { g(n - 1); printf(\"%d\", n); g(n - 1); } }\nvoid h(int n) { if (n &gt; 0) { printf(\"%d\", n); h(n - 1); h(n - 1); printf(\"%d\", n); } }\n</code></pre>\n<div class=\"callout example\">\n<table class=\"data\">\n<thead><tr><th>Call</th><th>Expansion</th><th>Output</th></tr></thead>\n<tbody>\n<tr><td>f(3)</td><td>3 · f(2) · 3 = 3 · (2 · f(1) · 2) · 3</td><td><strong>321123</strong></td></tr>\n<tr><td>g(1)</td><td>g(0) · 1 · g(0)</td><td>1</td></tr>\n<tr><td>g(2)</td><td>g(1) · 2 · g(1)</td><td>121</td></tr>\n<tr><td>g(3)</td><td>g(2) · 3 · g(2)</td><td><strong>1213121</strong> (7 = \\(2^3 - 1\\) digits)</td></tr>\n<tr><td>h(1)</td><td>1 · h(0) · h(0) · 1</td><td>11</td></tr>\n<tr><td>h(2)</td><td>2 · h(1) · h(1) · 2</td><td>211112</td></tr>\n<tr><td>h(3)</td><td>3 · h(2) · h(2) · 3</td><td><strong>32111122111123</strong> (14 digits)</td></tr>\n</tbody>\n</table>\n<p>Build the small cases first and substitute them into the bigger ones; never try to hold the whole stack in your head. Count check: h prints 2 digits per call and makes \\(2^n - 1\\) calls with \\(n \\gt 0\\), so \\(2(2^n - 1) = 14\\) digits for n = 3. The same method works on a linked list: replace n by the node and n − 1 by <code>L-&gt;next</code>.</p>\n</div>\n\n<h3>The cost of naive Fibonacci</h3>\n<pre class=\"code\"><code class=\"lang-python\">def fib(n):\n    if n &lt;= 1: return n\n    return fib(n - 1) + fib(n - 2)\n</code></pre>\n<p>The number of calls satisfies \\(C(n) = 1 + C(n-1) + C(n-2)\\) with \\(C(0) = C(1) = 1\\): 1, 1, 3, 5, 9, 15, 25, 41 for n = 0 to 7. So <code>fib(5)</code> makes 15 calls and the running time grows like \\(\\varphi^n \\approx 1.618^n\\): exponential, because the same subproblems are recomputed again and again. Storing them (memoisation, <a href=\"#/l/m13-l08\">lesson 8</a>) brings it down to \\(\\Theta(n)\\).</p>\n<div class=\"widget\" data-widget=\"recursion-tree\" data-opts='{\"tab\": \"trace\", \"fn\": \"fib\"}'></div>\n<p><strong>Try it (3 minutes).</strong> In the trace view, run fib(5) and count the calls: 15, matching \\(C(5)\\) above. Then count how often each subproblem is solved: fib(3) twice, fib(2) three times, fib(1) five times. Those repeated subtrees are exactly the work that memoisation removes.</p>\n\n<h2>From code to recurrence</h2>\n<p>Write \\(T(n)\\) = (number of recursive calls) × T(size of each) + (work done outside the calls).</p>\n<table class=\"data\">\n<thead><tr><th>Code shape</th><th>Recurrence</th><th>Solution</th></tr></thead>\n<tbody>\n<tr><td>One call on n − 1, constant work (factorial, list length)</td><td>\\(T(n) = T(n-1) + 1\\)</td><td>\\(\\Theta(n)\\)</td></tr>\n<tr><td>One call on n − 1, linear work (selection sort recursively)</td><td>\\(T(n) = T(n-1) + n\\)</td><td>\\(\\Theta(n^2)\\)</td></tr>\n<tr><td>Two calls on n − 1 (Towers of Hanoi, g and h above)</td><td>\\(T(n) = 2T(n-1) + 1\\)</td><td>\\(\\Theta(2^n)\\), exactly \\(2^n - 1\\)</td></tr>\n<tr><td>One call on half (binary search)</td><td>\\(T(n) = T(n/2) + 1\\)</td><td>\\(\\Theta(\\lg n)\\)</td></tr>\n<tr><td>Two calls on halves, constant combine (recursive maximum)</td><td>\\(T(n) = 2T(n/2) + 1\\)</td><td>\\(\\Theta(n)\\)</td></tr>\n<tr><td>Two calls on halves, linear combine (merge sort)</td><td>\\(T(n) = 2T(n/2) + n\\)</td><td>\\(\\Theta(n \\lg n)\\)</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p><strong>Unrolling \\(T(n) = 2T(n-1) + 1\\), \\(T(0) = 0\\):</strong> \\(T(n) = 2(2T(n-2) + 1) + 1 = 4T(n-2) + 3 = 8T(n-3) + 7 = \\dots = 2^k T(n-k) + 2^k - 1\\). At \\(k = n\\): \\(T(n) = 2^n - 1\\). Any \"subtract and conquer\" recurrence \\(T(n) = aT(n-b) + \\dots\\) with \\(a \\gt 1\\) is exponential, so it outranks every polynomial recurrence.</p>\n</div>\n\n<h2>Recursion trees</h2>\n<p>Draw the calls as a tree, write the non-recursive work in each node, add up each level, then add the levels.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 230\" role=\"img\" aria-label=\"Recursion tree of T(n) = 2T(n/2) + n with lg n levels each costing n\">\n  <rect x=\"280\" y=\"10\" width=\"80\" height=\"30\" rx=\"6\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"320\" y=\"31\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">n</text>\n  <line x1=\"300\" y1=\"40\" x2=\"190\" y2=\"70\" stroke=\"currentColor\"/>\n  <line x1=\"340\" y1=\"40\" x2=\"450\" y2=\"70\" stroke=\"currentColor\"/>\n  <rect x=\"150\" y=\"70\" width=\"80\" height=\"30\" rx=\"6\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"190\" y=\"91\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">n/2</text>\n  <rect x=\"410\" y=\"70\" width=\"80\" height=\"30\" rx=\"6\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\"/>\n  <text x=\"450\" y=\"91\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">n/2</text>\n  <line x1=\"175\" y1=\"100\" x2=\"120\" y2=\"130\" stroke=\"currentColor\"/>\n  <line x1=\"205\" y1=\"100\" x2=\"255\" y2=\"130\" stroke=\"currentColor\"/>\n  <line x1=\"435\" y1=\"100\" x2=\"385\" y2=\"130\" stroke=\"currentColor\"/>\n  <line x1=\"465\" y1=\"100\" x2=\"520\" y2=\"130\" stroke=\"currentColor\"/>\n  <text x=\"120\" y=\"148\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">n/4</text>\n  <text x=\"255\" y=\"148\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">n/4</text>\n  <text x=\"385\" y=\"148\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">n/4</text>\n  <text x=\"520\" y=\"148\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">n/4</text>\n  <text x=\"320\" y=\"182\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">. . .   n leaves of size 1   . . .</text>\n  <text x=\"600\" y=\"31\" text-anchor=\"end\" font-size=\"13\" fill=\"var(--accent)\">level total n</text>\n  <text x=\"600\" y=\"91\" text-anchor=\"end\" font-size=\"13\" fill=\"var(--accent)\">n</text>\n  <text x=\"600\" y=\"148\" text-anchor=\"end\" font-size=\"13\" fill=\"var(--accent)\">n</text>\n  <text x=\"320\" y=\"215\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">lg n + 1 levels × n per level = Θ(n lg n)</text>\n</svg>\n<figcaption>Merge sort's recursion tree: every level does n work in total and there are about lg n levels.</figcaption>\n</figure>\n<p>Uneven splits work the same way. For \\(T(n) = T(n/3) + T(2n/3) + n\\) every full level still sums to n, and the longest path has \\(\\log_{3/2} n\\) levels, so \\(T(n) = \\Theta(n \\lg n)\\). The same holds for \\(T(n/9) + T(8n/9) + n\\): the fractions add to 1, giving \\(\\Theta(n\\lg n)\\). If the fractions add to less than 1, as in \\(T(n/4) + T(n/2) + n\\), the level sums shrink geometrically and \\(T(n) = \\Theta(n)\\).</p>\n\n<h2>The master theorem</h2>\n<div class=\"callout math\">\n<p>For \\(T(n) = a\\,T(n/b) + f(n)\\) with \\(a \\ge 1\\), \\(b \\gt 1\\), compare \\(f(n)\\) with the <strong>watershed</strong> \\(n^{\\log_b a}\\) (the number of leaves of the recursion tree):</p>\n<ol>\n<li>If \\(f(n) = O(n^{\\log_b a - \\varepsilon})\\) for some \\(\\varepsilon \\gt 0\\) (f polynomially smaller): \\(T(n) = \\Theta(n^{\\log_b a})\\). The leaves dominate.</li>\n<li>If \\(f(n) = \\Theta(n^{\\log_b a})\\): \\(T(n) = \\Theta(n^{\\log_b a} \\lg n)\\). Every level costs the same. Extended form: if \\(f(n) = \\Theta(n^{\\log_b a} \\lg^k n)\\) with \\(k \\ge 0\\), then \\(T(n) = \\Theta(n^{\\log_b a} \\lg^{k+1} n)\\).</li>\n<li>If \\(f(n) = \\Omega(n^{\\log_b a + \\varepsilon})\\) (f polynomially larger) <strong>and</strong> the regularity condition \\(a f(n/b) \\le c f(n)\\) holds for some \\(c \\lt 1\\): \\(T(n) = \\Theta(f(n))\\). The root dominates.</li>\n</ol>\n</div>\n<div class=\"callout example\">\n<table class=\"data\">\n<thead><tr><th>Recurrence</th><th>\\(n^{\\log_b a}\\)</th><th>f(n)</th><th>Case</th><th>Answer</th></tr></thead>\n<tbody>\n<tr><td>\\(2T(n/2) + n\\)</td><td>\\(n\\)</td><td>\\(n\\)</td><td>2</td><td>\\(\\Theta(n\\lg n)\\)</td></tr>\n<tr><td>\\(8T(n/2) + n^2\\)</td><td>\\(n^3\\)</td><td>\\(n^2\\)</td><td>1</td><td>\\(\\Theta(n^3)\\)</td></tr>\n<tr><td>\\(4T(n/2) + n^2\\)</td><td>\\(n^2\\)</td><td>\\(n^2\\)</td><td>2</td><td>\\(\\Theta(n^2 \\lg n)\\)</td></tr>\n<tr><td>\\(3T(n/2) + n\\) (Karatsuba)</td><td>\\(n^{1.585}\\)</td><td>\\(n\\)</td><td>1</td><td>\\(\\Theta(n^{\\lg 3}) \\approx \\Theta(n^{1.585})\\)</td></tr>\n<tr><td>\\(7T(n/2) + n^2\\) (Strassen)</td><td>\\(n^{2.807}\\)</td><td>\\(n^2\\)</td><td>1</td><td>\\(\\Theta(n^{\\lg 7})\\)</td></tr>\n<tr><td>\\(T(n/2) + 1\\) (binary search)</td><td>\\(n^0 = 1\\)</td><td>1</td><td>2</td><td>\\(\\Theta(\\lg n)\\)</td></tr>\n<tr><td>\\(2T(n/2) + 1\\) (recursive max)</td><td>\\(n\\)</td><td>1</td><td>1</td><td>\\(\\Theta(n)\\)</td></tr>\n<tr><td>\\(3T(n/4) + n\\lg n\\)</td><td>\\(n^{0.793}\\)</td><td>\\(n \\lg n\\)</td><td>3; regularity: \\(3 \\cdot \\frac{n}{4}\\lg\\frac{n}{4} \\le \\frac{3}{4} n\\lg n\\)</td><td>\\(\\Theta(n\\lg n)\\)</td></tr>\n<tr><td>\\(2T(n/2) + n\\lg n\\)</td><td>\\(n\\)</td><td>\\(n\\lg n\\)</td><td>extended 2 (k = 1)</td><td>\\(\\Theta(n\\lg^2 n)\\)</td></tr>\n<tr><td>\\(3T(n/2) + n\\sqrt n\\)</td><td>\\(n^{1.585}\\)</td><td>\\(n^{1.5}\\)</td><td>1 (1.5 &lt; 1.585)</td><td>\\(\\Theta(n^{\\lg 3})\\)</td></tr>\n</tbody>\n</table>\n<p>Recipe: compute \\(\\log_b a\\), compare its exponent with the exponent of f, and the bigger one wins; a tie adds one \\(\\lg n\\) factor.</p>\n</div>\n<div class=\"widget\" data-widget=\"recursion-tree\" data-opts='{\"tab\": \"master\"}'></div>\n<p><strong>Try it (3 minutes).</strong> In the master-theorem view, set b = 2, c = 2 and k = 0 (so \\(f(n) = n^2\\)), then change a and press Apply each time. With \\(a = 8\\) the leaves win: \\(\\Theta(n^3)\\) (case 1). With \\(a = 4\\) the watershed is \\(n^2\\), a tie: \\(\\Theta(n^2\\lg n)\\) (case 2). With \\(a = 2\\) the root wins: \\(\\Theta(n^2)\\) (case 3; regularity \\(2(n/2)^2 = n^2/2\\)). One parameter walks you through all three cases.</p>\n\n<h3>When the master theorem does not apply</h3>\n<ul>\n<li><strong>Subtraction instead of division</strong> (\\(T(n-1)\\)): unroll it.</li>\n<li><strong>Unequal splits</strong> (\\(T(n/3) + T(2n/3)\\)): recursion tree.</li>\n<li><strong>A gap that is not polynomial</strong>, such as \\(2T(n/2) + n/\\lg n\\): f is smaller than n, but only by a log factor, so case 1 fails (the answer is \\(\\Theta(n \\lg\\lg n)\\)).</li>\n<li><strong>Square roots</strong>: change variables. For \\(T(n) = 2T(\\sqrt n) + \\lg n\\), set \\(m = \\lg n\\) and \\(S(m) = T(2^m)\\): \\(S(m) = 2S(m/2) + m = \\Theta(m\\lg m)\\), so \\(T(n) = \\Theta(\\lg n \\cdot \\lg\\lg n)\\). For \\(T(n) = \\sqrt{n}\\,T(\\sqrt n) + n\\), divide by n: \\(\\frac{T(n)}{n} = \\frac{T(\\sqrt n)}{\\sqrt n} + 1\\), so \\(T(n)/n = \\Theta(\\lg\\lg n)\\) and \\(T(n) = \\Theta(n\\lg\\lg n)\\).</li>\n</ul>\n\n<div class=\"callout pitfall\">\n<p>In case 3, do not forget that the answer is \\(\\Theta(f(n))\\), not \\(\\Theta(n^{\\log_b a})\\): for \\(T(n) = 2T(n/2) + n^2\\) the answer is \\(\\Theta(n^2)\\). And do not answer with the number of leaves when the combine step is bigger than the leaves.</p>\n</div>\n\n<div class=\"callout exam\">\n<p>Past papers ask: (1) \"the complexity of \\(T(n) = aT(n/b) + n^c\\)\", often dressed in a medical story (a DNA-alignment or imaging algorithm); compare \\(c\\) with \\(\\log_b a\\); (2) \"which recurrence has the highest order\" with a mix of master-theorem forms, an uneven split, a square-root recurrence and \\(2T(n-1) + 1\\): the exponential one wins whenever it is present; (3) a recursive function in C to identify (for example a divide-and-conquer maximum) and cost: write the recurrence from the code, then solve it.</p>\n</div>\n",
      "keyPoints": [
        "Every recursion needs a base case; each call has its own stack frame, so recursion depth costs memory",
        "Print before the call → output on the way down; after → on the way up; between two calls → in-order pattern (g(3) prints 1213121)",
        "Naive Fibonacci makes 1, 1, 3, 5, 9, 15, 25 calls for n = 0..6: exponential; memoisation makes it linear",
        "T(n) = 2T(n−1) + 1 = 2ⁿ − 1 (exponential); T(n) = T(n−1) + n = Θ(n²); T(n) = 2T(n/2) + 1 = Θ(n)",
        "Master theorem: compare f(n) with n^(log_b a); smaller → Θ(n^(log_b a)); equal → multiply by lg n; larger (plus regularity) → Θ(f(n))",
        "Uneven splits whose fractions sum to 1 (n/3 + 2n/3) give Θ(n lg n); fractions summing to less than 1 give Θ(n)",
        "Square-root recurrences: substitute m = lg n (T(n) = 2T(√n) + lg n → Θ(lg n lg lg n))"
      ],
      "videos": [
        {
          "id": "OynWkEj0S-s",
          "note": "The master theorem for dividing functions."
        },
        {
          "id": "kGcO-nAm9Vc",
          "note": "Master theorem practice examples."
        },
        {
          "id": "dxyYP3BSdcQ",
          "note": "How a recursive call tree unfolds, with Fibonacci."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Solve \\(T(n) = 9T(n/3) + n\\).",
          "options": [
            "\\(\\Theta(n)\\)",
            "\\(\\Theta(n \\lg n)\\)",
            "\\(\\Theta(n^2)\\)",
            "\\(\\Theta(n^2 \\lg n)\\)"
          ],
          "answer": 2,
          "explain": "\\(n^{\\log_3 9} = n^2\\) is polynomially larger than \\(f(n) = n\\): case 1, \\(\\Theta(n^2)\\)."
        },
        {
          "type": "mcq",
          "q": "Solve \\(T(n) = 2T(n/2) + n^2\\).",
          "options": [
            "\\(\\Theta(n \\lg n)\\)",
            "\\(\\Theta(n^2)\\)",
            "\\(\\Theta(n^2\\lg n)\\)",
            "\\(\\Theta(n^3)\\)"
          ],
          "answer": 1,
          "explain": "Watershed \\(n^1\\); \\(f = n^2\\) is larger; regularity \\(2(n/2)^2 = n^2/2 \\le \\tfrac12 n^2\\) holds: case 3, \\(\\Theta(n^2)\\)."
        },
        {
          "type": "numeric",
          "q": "How many calls (including the first) does the naive recursive <code>fib(6)</code> make?",
          "answer": 25,
          "tolerance": 0,
          "explain": "\\(C(n) = 1 + C(n-1) + C(n-2)\\): 1, 1, 3, 5, 9, 15, 25."
        },
        {
          "type": "mcq",
          "q": "What does <code>void g(int n) { if (n &gt; 0) { g(n-1); printf(\"%d\", n); g(n-1); } }</code> print for g(3)?",
          "options": [
            "123",
            "321123",
            "1213121",
            "3212123"
          ],
          "answer": 2,
          "explain": "g(1) = 1, g(2) = g(1) 2 g(1) = 121, g(3) = 121 3 121 = 1213121."
        },
        {
          "type": "tf",
          "q": "\\(T(n) = T(n/4) + T(n/2) + n\\) is \\(\\Theta(n)\\).",
          "answer": true,
          "explain": "Level sums are \\(n, \\tfrac34 n, (\\tfrac34)^2 n, \\dots\\), a decreasing geometric series bounded by 4n."
        }
      ],
      "examQuestions": [
        "1402-057",
        "1404-062",
        "1404-070",
        "1403-059"
      ]
    },
    {
      "id": "m13-l05",
      "title": "Trees, binary search trees and heaps",
      "minutes": 50,
      "topics": [
        "DS-04",
        "DS-05",
        "ALG-A09"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Tree questions ask you to list a traversal, count tree shapes or nodes, store a tree compactly, use a decision tree, choose a priority queue for a triage problem, or state heap costs. Essentials: preorder = node, left, right; inorder = left, node, right; postorder = left, right, node; level order = row by row. A binary search tree keeps left &lt; node &lt; right, so its inorder listing is sorted. A max-heap keeps every parent at least as large as its children, lives in an array, gives the maximum in \\(O(1)\\), inserts and extracts in \\(O(\\lg n)\\), and can be built from n items in only \\(O(n)\\). Tiny example: in the tree whose root 1 has children 2 and 3, where 2 has children 4 and 5, the postorder is 4 5 2 3 1. Common trap: a heap is <em>not</em> sorted, and no traversal of a heap lists its keys in order. Past questions: 1402-061 (counting binary trees), 1402-053 (storing a tree in the fewest bytes), 1404-053 (using a clinical decision tree), 1404-055 (allocating ICU beds), 1402-052 (which task is cheapest); also 1403-061, 1402-058 and 1402-063. Lab, 3 minutes: build a heap from 4, 1, 3, 2, 16, 9, 10, 14, 8, 7 in the heap lab below.</p>\n</div>\n\n<h2>Tree vocabulary and counting facts</h2>\n<p>A tree is a hierarchy: one <strong>root</strong>, every other node has exactly one <strong>parent</strong>, and nodes without children are <strong>leaves</strong>. A <strong>binary tree</strong> gives each node at most a left and a right child. ICD chapters → blocks → codes, or a hospital's management chart, are trees.</p>\n<table class=\"data\">\n<thead><tr><th>Term</th><th>Meaning</th></tr></thead>\n<tbody>\n<tr><td>Depth of a node</td><td>edges from the root to it (the root has depth 0)</td></tr>\n<tr><td>Height of the tree</td><td>the largest depth; a single node has height 0</td></tr>\n<tr><td>Level</td><td>many textbooks number the root as level 1, so a tree of height h has h + 1 levels</td></tr>\n<tr><td>Full (strict) binary tree</td><td>every node has 0 or 2 children</td></tr>\n<tr><td>Perfect binary tree</td><td>all leaves on the same level; height h holds \\(2^{h+1} - 1\\) nodes</td></tr>\n<tr><td><span class=\"term\" data-term=\"Complete binary tree\">Complete binary tree</span></td><td>every level full except possibly the last, which is filled from the left; with n nodes its height is \\(\\lfloor \\log_2 n \\rfloor\\), that is \\(\\lfloor \\log_2 n \\rfloor + 1\\) levels</td></tr>\n</tbody>\n</table>\n<p>Two counts come up in exams. Any binary tree with n nodes has n − 1 edges and n + 1 empty child slots. And the number of different <em>shapes</em> of binary trees with n nodes is the <span class=\"term\" data-term=\"Catalan number\">Catalan number</span> \\(C_n = \\frac{1}{n+1}\\binom{2n}{n}\\): 1, 1, 2, 5, 14, 42, 132 for n = 0 to 6. (Placing n different labels on each shape gives \\(n!\\) times as many labelled trees.)</p>\n<div class=\"callout example\">\n<p>With 3 nodes there are \\(C_3 = \\frac{1}{4}\\binom{6}{3} = \\frac{20}{4} = 5\\) shapes: a root with two children, and four \"chains\" in which each of the two steps goes left or right.</p>\n</div>\n\n<h2>Traversals</h2>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 235\" role=\"img\" aria-label=\"Binary tree: F has children B and G; B has children A and D; D has children C and E; G has right child I; I has left child H\">\n<g stroke=\"currentColor\">\n<line x1=\"320\" y1=\"30\" x2=\"180\" y2=\"90\"/><line x1=\"320\" y1=\"30\" x2=\"460\" y2=\"90\"/>\n<line x1=\"180\" y1=\"90\" x2=\"110\" y2=\"150\"/><line x1=\"180\" y1=\"90\" x2=\"250\" y2=\"150\"/>\n<line x1=\"460\" y1=\"90\" x2=\"530\" y2=\"150\"/>\n<line x1=\"250\" y1=\"150\" x2=\"210\" y2=\"205\"/><line x1=\"250\" y1=\"150\" x2=\"290\" y2=\"205\"/>\n<line x1=\"530\" y1=\"150\" x2=\"490\" y2=\"205\"/>\n</g>\n<g fill=\"var(--surface)\" stroke=\"var(--accent)\" stroke-width=\"2\">\n<circle cx=\"320\" cy=\"30\" r=\"16\"/><circle cx=\"180\" cy=\"90\" r=\"16\"/><circle cx=\"460\" cy=\"90\" r=\"16\"/>\n<circle cx=\"110\" cy=\"150\" r=\"16\"/><circle cx=\"250\" cy=\"150\" r=\"16\"/><circle cx=\"530\" cy=\"150\" r=\"16\"/>\n<circle cx=\"210\" cy=\"205\" r=\"16\"/><circle cx=\"290\" cy=\"205\" r=\"16\"/><circle cx=\"490\" cy=\"205\" r=\"16\"/>\n</g>\n<g fill=\"currentColor\" font-size=\"14\" text-anchor=\"middle\">\n<text x=\"320\" y=\"35\">F</text><text x=\"180\" y=\"95\">B</text><text x=\"460\" y=\"95\">G</text>\n<text x=\"110\" y=\"155\">A</text><text x=\"250\" y=\"155\">D</text><text x=\"530\" y=\"155\">I</text>\n<text x=\"210\" y=\"210\">C</text><text x=\"290\" y=\"210\">E</text><text x=\"490\" y=\"210\">H</text>\n</g>\n</svg>\n<figcaption>Example tree used in the table below.</figcaption>\n</figure>\n<table class=\"data\">\n<thead><tr><th>Traversal</th><th>Rule at every node</th><th>Result for the tree above</th><th>Typical use</th></tr></thead>\n<tbody>\n<tr><td>Preorder</td><td>visit, then left subtree, then right subtree</td><td>F B A D C E G I H</td><td>copying a tree; prefix expressions</td></tr>\n<tr><td>Inorder</td><td>left, visit, right</td><td>A B C D E F G H I</td><td>sorted order of a binary search tree; infix expressions</td></tr>\n<tr><td>Postorder</td><td>left, right, visit</td><td>A C E D B H I G F</td><td>deleting a tree; postfix expressions</td></tr>\n<tr><td>Level order</td><td>row by row, left to right, using a queue</td><td>F B G A D I C E H</td><td>breadth-first processing</td></tr>\n</tbody>\n</table>\n<p>The first three are depth-first and take three lines of recursive code each; only the position of \"visit\" moves. Preorder plus inorder (or postorder plus inorder) determine a binary tree uniquely: preorder reveals the root, and inorder splits the other nodes into the left and right subtrees.</p>\n<div class=\"callout clinical\">\n<p>A clinical decision tree asks a yes/no question at each internal node (\"Fever?\", \"Neck stiffness?\") and ends at a diagnosis in a leaf. <em>Using</em> it is not a full traversal: you follow one root-to-leaf path chosen by the answers, a depth-first descent that costs only the height of the tree.</p>\n</div>\n<h3>Storing a tree compactly</h3>\n<p>Pointer-based nodes spend two addresses per node on structure. A complete tree needs no pointers at all: store it level by level in an array, and the children of the node at position i (counting from 1) are at 2i and 2i + 1, its parent at \\(\\lfloor i/2 \\rfloor\\). Any binary tree can be serialised with just <strong>2 bits per node</strong>: walk it in preorder and write, for each node, \"has a left child?\" and \"has a right child?\", then store the values in the same order. That is close to the theoretical minimum, because telling apart the roughly \\(4^n\\) shapes counted by \\(C_n\\) needs about \\(\\log_2 4^n = 2n\\) bits.</p>\n\n<h2>Binary search trees</h2>\n<p>A <span class=\"term\" data-term=\"Binary search tree\">binary search tree</span> (BST) keeps every key in a node's left subtree smaller than the node and every key in its right subtree larger. Search starts at the root and goes left or right at each step; insertion searches for the key and attaches it where the search fell off the tree. Both cost \\(O(h)\\), where h is the height.</p>\n<div class=\"callout example\">\n<p>Insert 50, 30, 70, 20, 40, 60, 80: the root 50 has children 30 and 70; 30 has 20 and 40; 70 has 60 and 80. The height is 2, so any search takes at most 3 comparisons, and the inorder listing 20 30 40 50 60 70 80 is sorted.</p>\n<p><strong>Delete 30.</strong> There are three cases: a leaf is simply removed; a node with one child is replaced by that child; a node with two children (30 here) is replaced by its <em>inorder successor</em>, the smallest key in its right subtree (40), which is then removed from its old place. Result: 50 with children 40 and 70, and 40 has left child 20.</p>\n<p>Now insert 1, 2, 3, 4, 5, 6, 7 in sorted order into an empty BST: each key goes to the right of the previous one, giving a chain of height 6 in which a search costs \\(O(n)\\). Balanced trees, covered in <a href=\"#/l/m13-l15\">the AVL and red-black lesson</a>, prevent this.</p>\n</div>\n\n<h2>Heaps and priority queues</h2>\n<p>A binary <span class=\"term\" data-term=\"Heap\">heap</span> is a complete binary tree stored in an array with the <strong>heap property</strong>: in a max-heap every parent is at least as large as its children, so the maximum sits at the root. Only parent–child order is guaranteed; siblings and cousins are in no particular order. Counting positions from 0, the children of i are at \\(2i+1\\) and \\(2i+2\\) and its parent is at \\(\\lfloor (i-1)/2 \\rfloor\\).</p>\n<table class=\"data\">\n<thead><tr><th>Operation</th><th>How</th><th>Cost</th></tr></thead>\n<tbody>\n<tr><td>Find the maximum</td><td>read the root</td><td>\\(O(1)\\)</td></tr>\n<tr><td>Insert</td><td>add at the end, then <em>sift up</em> (swap with the parent while larger)</td><td>\\(O(\\lg n)\\)</td></tr>\n<tr><td>Extract the maximum</td><td>move the last item to the root, then <em>sift down</em> (swap with the larger child while smaller)</td><td>\\(O(\\lg n)\\)</td></tr>\n<tr><td>Change a priority</td><td>sift up or down from that position</td><td>\\(O(\\lg n)\\)</td></tr>\n<tr><td>Build a heap from n items</td><td>sift down every non-leaf, from the last one back to the root</td><td>\\(O(n)\\)</td></tr>\n<tr><td>Heapsort</td><td>build, then extract the maximum n − 1 times</td><td>\\(O(n \\lg n)\\), in place, not stable</td></tr>\n<tr><td>Search for an arbitrary key</td><td>no order to exploit</td><td>\\(O(n)\\)</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p><strong>Build a max-heap from</strong> [4, 1, 3, 2, 16, 9, 10, 14, 8, 7]. The non-leaves are positions 4 down to 0. Sifting each down in turn gives [16, 14, 10, 8, 7, 9, 3, 2, 4, 1]: 16 has risen to the root and every parent beats its children.</p>\n<p><strong>Insert 15:</strong> append it at position 10 (parent position 4, holding 7): swap; now at 4 (parent 1, holding 14): swap; now at 1 (parent 0, holding 16): stop. Heap [16, 15, 10, 8, 14, 9, 3, 2, 4, 1, 7].</p>\n<p><strong>Extract the maximum</strong> from [16, 14, 10, 8, 7, 9, 3, 2, 4, 1]: remove 16, move the last item (1) to the root and sift it down past 14, then 8, then 4. Heap [14, 8, 10, 4, 7, 9, 3, 2, 1].</p>\n</div>\n<div class=\"callout math\">\n<p><strong>Why building a heap is linear.</strong> Half the nodes are leaves and need no work; a quarter sit one level up and sift down at most 1 step; an eighth at most 2 steps; and so on. Total work \\(\\le n\\left(\\tfrac{1}{4} \\cdot 1 + \\tfrac{1}{8} \\cdot 2 + \\tfrac{1}{16} \\cdot 3 + \\dots\\right) = n \\cdot 1 = O(n)\\). Inserting the items one at a time would instead cost \\(O(n \\lg n)\\).</p>\n</div>\n<div class=\"callout clinical\">\n<p>Giving the next free ICU bed to the most critical patient, while severity scores keep changing, is a <span class=\"term\" data-term=\"Priority queue\">priority queue</span>: a max-heap keyed by severity names the next patient in \\(O(1)\\), admits a patient or assigns a bed in \\(O(\\lg n)\\), and updates a deteriorating patient's score in \\(O(\\lg n)\\). A stack (last freed bed) or an unsorted list (search every time) ignores severity or wastes time.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"bst-avl\" data-opts='{}'></div>\n<p><strong>Try it (3 minutes).</strong> In plain BST mode (no balancing), insert 50, 30, 70, 20, 40, 60, 80 and delete 30: 40 takes its place. Then clear the tree and insert 1 to 7 in order: you get a chain of height 6.</p>\n<div class=\"widget\" data-widget=\"heap\" data-opts='{}'></div>\n<p><strong>Try it (3 minutes).</strong> Build a max-heap from 4, 1, 3, 2, 16, 9, 10, 14, 8, 7: the array should read 16, 14, 10, 8, 7, 9, 3, 2, 4, 1. Extract the maximum once: 14 becomes the root and the array reads 14, 8, 10, 4, 7, 9, 3, 2, 1.</p>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>A heap is not a binary search tree: its preorder, inorder and level order are not sorted, and searching it is \\(O(n)\\).</li>\n<li>Building a heap is \\(O(n)\\), not \\(O(n \\lg n)\\); heapsort as a whole is \\(O(n \\lg n)\\).</li>\n<li>Depth, height and level: check whether a question counts edges (root depth 0) or levels (root level 1).</li>\n<li>Catalan numbers count unlabelled shapes; with labels, multiply by \\(n!\\).</li>\n<li>A BST built from sorted input degenerates into a chain.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: the Catalan recurrence and d-ary heaps</summary>\n<p>Choose the root; if i of the other n − 1 nodes go into the left subtree, n − 1 − i go into the right, so \\(C_n = \\sum_{i=0}^{n-1} C_i\\,C_{n-1-i}\\) with \\(C_0 = 1\\). For n = 3: \\(C_0C_2 + C_1C_1 + C_2C_0 = 2 + 1 + 2 = 5\\). A d-ary heap gives each node d children: it is shallower (height \\(\\log_d n\\)), so insertion is cheaper, but extraction compares d children per level.</p>\n</details>",
      "keyPoints": [
        "Preorder: node, left, right. Inorder: left, node, right. Postorder: left, right, node. Level order uses a queue.",
        "A complete binary tree with n nodes has height ⌊log₂ n⌋ (edges), i.e. ⌊log₂ n⌋ + 1 levels; in an array, the children of i are at 2i + 1 and 2i + 2 (from 0).",
        "Binary-tree shapes with n nodes: Catalan C_n = C(2n, n)/(n + 1) = 1, 1, 2, 5, 14, 42, 132; about 2n bits encode a shape.",
        "BST: left < node < right; search, insert and delete cost O(h); inorder is sorted; sorted insertions produce a chain.",
        "BST deletion: remove a leaf; replace a one-child node by its child; replace a two-child node by its inorder successor.",
        "Max-heap: only parent ≥ children; find-max O(1); insert, extract-max and change-key O(lg n); build O(n); heapsort O(n lg n), in place, not stable.",
        "A priority queue (a heap) serves the most urgent item first: triage and bed allocation by severity.",
        "A heap is not sorted: no traversal lists it in order, and searching it is O(n)."
      ],
      "videos": [
        {
          "id": "9RHO6jU--GU",
          "note": "Level order and the three depth-first traversals on one example tree."
        },
        {
          "id": "pYT9F8_LFTM",
          "note": "The binary search tree property and its costs, balanced against skewed."
        },
        {
          "id": "gcULXE7ViZw",
          "note": "BST deletion: leaf, one child and two children."
        },
        {
          "id": "pLIajuc31qk",
          "note": "Heaps in arrays, sifting up and down, building a heap, heapsort and priority queues."
        },
        {
          "id": "PoBGyrIWisE",
          "note": "Practice: rebuilding a tree from its preorder and inorder listings."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Root A has left child B and right child C; B has children D (left) and E (right); C has only a right child F. What is the inorder traversal?",
          "options": [
            "D B E A C F",
            "A B D E C F",
            "D E B F C A",
            "A B C D E F"
          ],
          "answer": 0,
          "explain": "Inorder visits the left subtree (D B E), then A, then the right subtree (C, then its right child F). The others are preorder, postorder and level order."
        },
        {
          "type": "numeric",
          "q": "How many different binary-tree shapes have exactly 4 nodes?",
          "answer": 14,
          "tolerance": 0,
          "explain": "\\(C_4 = \\frac{1}{5}\\binom{8}{4} = \\frac{70}{5} = 14\\). Check with the recurrence: \\(C_0C_3 + C_1C_2 + C_2C_1 + C_3C_0 = 5 + 2 + 2 + 5 = 14\\)."
        },
        {
          "type": "mcq",
          "q": "Build a max-heap bottom-up from the array [3, 9, 2, 1, 4, 5]. What is the resulting array?",
          "options": [
            "[9, 4, 5, 1, 3, 2]",
            "[9, 5, 4, 3, 2, 1]",
            "[9, 3, 5, 1, 4, 2]",
            "[1, 2, 3, 4, 5, 9]"
          ],
          "answer": 0,
          "explain": "Sift down position 2 (2 swaps with 5): [3, 9, 5, 1, 4, 2]; position 1 (9 beats 1 and 4): no change; position 0 (3 swaps with 9, then with 4): [9, 4, 5, 1, 3, 2]. A heap need not be sorted; option 3 forgets to keep sifting 3 down."
        },
        {
          "type": "tf",
          "q": "An inorder traversal of a binary search tree lists its keys in sorted order.",
          "answer": true,
          "explain": "Everything in the left subtree is smaller and everything in the right subtree larger, so left–node–right is ascending order."
        },
        {
          "type": "numeric",
          "q": "How many levels does a complete binary tree with 100 nodes have (root = level 1)?",
          "answer": 7,
          "tolerance": 0,
          "explain": "\\(\\lfloor \\log_2 100 \\rfloor + 1 = 6 + 1 = 7\\): six full levels hold 63 nodes, and the seventh holds the remaining 37. Its height counted in edges is 6."
        },
        {
          "type": "mcq",
          "q": "Which operation on a binary max-heap of n items is <em>not</em> \\(O(\\lg n)\\)?",
          "options": [
            "Insert",
            "Extract the maximum",
            "Increase a key",
            "Search for an arbitrary key"
          ],
          "answer": 3,
          "explain": "A heap orders only parents against children, so an arbitrary key may be anywhere: \\(O(n)\\). The other three walk one root-to-leaf path."
        }
      ],
      "examQuestions": [
        "1402-053",
        "1402-061",
        "1404-053",
        "1404-055",
        "1402-052",
        "1403-061",
        "1402-058",
        "1402-063"
      ]
    },
    {
      "id": "m13-l06",
      "title": "Comparison sorting: simple sorts, merge sort and quicksort",
      "minutes": 45,
      "topics": [
        "ALG-A06",
        "ALG-A07",
        "ALG-A08"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Sorting questions ask you to (1) choose the algorithm that fits a situation (nearly sorted data, a need for stability, a guaranteed worst case, little spare memory), (2) give the best, average or worst cost of a named sort, and (3) recognise the steps of a sort. Essentials: insertion sort is fast on nearly sorted data; merge sort is \\(\\Theta(n \\lg n)\\) on every input and stable, but needs extra memory; quicksort is \\(\\Theta(n \\lg n)\\) on average but \\(\\Theta(n^2)\\) when the pivot is always the smallest or largest item. Tiny example: [3, 1, 2] has two out-of-order pairs, so insertion sort shifts items exactly twice. Common trap: \"quicksort is always \\(n \\lg n\\)\". Past questions: 1403-066 (nearly sorted records), 1404-061 (stable with a guaranteed \\(n \\log n\\)), 1404-068 (quicksort's worst case), 1404-069 (the steps of merge sort); 1402-058 and 1402-052 mix sorting with heaps and linear-time sorts. Lab, 4 minutes: race insertion sort against merge sort below.</p>\n</div>\n\n<h2>What a sorting algorithm is judged on</h2>\n<p>Every sort in this lesson learns about the data only by <strong>comparing</strong> two items, and then moves them. Four properties decide which one to use:</p>\n<ul>\n<li><strong>Time</strong> in the best, average and worst case, counted in comparisons (sometimes also in swaps).</li>\n<li><strong>Extra memory</strong>: an <span class=\"term\" data-term=\"In-place algorithm\">in-place</span> sort needs only \\(O(1)\\) memory besides the array (or a small recursion stack).</li>\n<li><strong>Stability</strong>: a <span class=\"term\" data-term=\"Stable sort\">stable</span> sort keeps items with equal keys in their original order.</li>\n<li><strong>Adaptivity</strong>: whether it runs faster when the input is already nearly sorted.</li>\n</ul>\n<div class=\"callout clinical\">\n<p>An emergency-department list is already in order of arrival. Re-sorting it by triage level with a stable sort keeps arrival order inside each level, so among patients of equal urgency the one who has waited longest stays first. An unstable sort may shuffle them.</p>\n</div>\n<p>Disorder is measured in <span class=\"term\" data-term=\"Inversion\">inversions</span>: pairs of positions \\(i \\lt j\\) with \\(A[i] \\gt A[j]\\). A sorted array has none; a reversed array of n items has the maximum, \\(n(n-1)/2\\). Example: [3, 1, 2] has two inversions, (3, 1) and (3, 2).</p>\n\n<h2>Three simple sorts, all \\(O(n^2)\\)</h2>\n<h3>Bubble sort</h3>\n<p>Walk along the array and swap each neighbouring pair that is out of order. After the first pass the largest item has \"bubbled\" to the end; after pass k the k largest items are in place. One pass on [5, 1, 4, 2, 8]: swap 5 and 1, swap 5 and 4, swap 5 and 2, leave 5 and 8, giving [1, 4, 2, 5, 8]. With a flag that stops as soon as a pass makes no swap, sorted input costs a single pass, \\(O(n)\\); otherwise bubble sort is \\(O(n^2)\\). It is stable and in place, but rarely used in practice.</p>\n<h3>Selection sort</h3>\n<p>Find the smallest item of the unsorted part and swap it to the front of that part; repeat. It always makes \\((n-1) + (n-2) + \\dots + 1 = n(n-1)/2\\) comparisons (15 for n = 6), even on sorted input, but at most \\(n - 1\\) swaps. Its long-distance swap can jump an item over an equal one, so selection sort is <em>not</em> stable.</p>\n<h3>Insertion sort</h3>\n<p>Take the next item and slide it left past every larger item, like sorting a hand of cards. Each slide step removes exactly one inversion, so the work is \\(\\Theta(n + I)\\), where I is the number of inversions.</p>\n<div class=\"callout example\">\n<p><strong>Insertion sort on [5, 2, 4, 6, 1, 3]</strong> (this array has 9 inversions).</p>\n<table class=\"data\">\n<thead><tr><th>Item inserted</th><th>Array afterwards</th><th>Larger items shifted right</th></tr></thead>\n<tbody>\n<tr><td>2</td><td>2 5 4 6 1 3</td><td>1 (the 5)</td></tr>\n<tr><td>4</td><td>2 4 5 6 1 3</td><td>1 (the 5)</td></tr>\n<tr><td>6</td><td>2 4 5 6 1 3</td><td>0</td></tr>\n<tr><td>1</td><td>1 2 4 5 6 3</td><td>4 (6, 5, 4, 2)</td></tr>\n<tr><td>3</td><td>1 2 3 4 5 6</td><td>3 (6, 5, 4)</td></tr>\n</tbody>\n</table>\n<p>Total shifts 1 + 1 + 0 + 4 + 3 = 9, one per inversion. On sorted input there are no shifts and only \\(n - 1\\) comparisons: \\(\\Theta(n)\\). On reversed input every pair is an inversion: \\(n(n-1)/2\\) shifts, \\(\\Theta(n^2)\\).</p>\n</div>\n<p>Insertion sort is stable, in place and adaptive, which makes it the method of choice for small arrays and for data that are already nearly in order; library sorts switch to it for short pieces.</p>\n\n<h2>Merge sort: split, sort the halves, merge</h2>\n<p>Merge sort is the standard example of <strong>divide and conquer</strong>: split the array into two halves, sort each half by the same method, then <strong>merge</strong> the two sorted halves. A single item is already sorted, which stops the recursion.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 280\" role=\"img\" aria-label=\"Merge sort on 38 27 43 3 9 82 10: the array is split into halves down to single items, then merged back in sorted order to 3 9 10 27 38 43 82\">\n<g stroke=\"currentColor\" stroke-width=\"1\" fill=\"none\" opacity=\"0.55\">\n<line x1=\"300\" y1=\"30\" x2=\"185\" y2=\"50\"/><line x1=\"340\" y1=\"30\" x2=\"455\" y2=\"50\"/>\n<line x1=\"160\" y1=\"70\" x2=\"105\" y2=\"90\"/><line x1=\"180\" y1=\"70\" x2=\"240\" y2=\"90\"/>\n<line x1=\"460\" y1=\"70\" x2=\"415\" y2=\"90\"/><line x1=\"480\" y1=\"70\" x2=\"540\" y2=\"90\"/>\n<line x1=\"90\" y1=\"110\" x2=\"72\" y2=\"130\"/><line x1=\"100\" y1=\"110\" x2=\"118\" y2=\"130\"/>\n<line x1=\"240\" y1=\"110\" x2=\"222\" y2=\"130\"/><line x1=\"250\" y1=\"110\" x2=\"268\" y2=\"130\"/>\n<line x1=\"405\" y1=\"110\" x2=\"387\" y2=\"130\"/><line x1=\"415\" y1=\"110\" x2=\"433\" y2=\"130\"/>\n<line x1=\"545\" y1=\"110\" x2=\"545\" y2=\"130\"/>\n<line x1=\"72\" y1=\"150\" x2=\"90\" y2=\"170\"/><line x1=\"118\" y1=\"150\" x2=\"100\" y2=\"170\"/>\n<line x1=\"222\" y1=\"150\" x2=\"240\" y2=\"170\"/><line x1=\"268\" y1=\"150\" x2=\"250\" y2=\"170\"/>\n<line x1=\"387\" y1=\"150\" x2=\"405\" y2=\"170\"/><line x1=\"433\" y1=\"150\" x2=\"415\" y2=\"170\"/>\n<line x1=\"545\" y1=\"150\" x2=\"545\" y2=\"170\"/>\n<line x1=\"105\" y1=\"190\" x2=\"160\" y2=\"210\"/><line x1=\"240\" y1=\"190\" x2=\"180\" y2=\"210\"/>\n<line x1=\"415\" y1=\"190\" x2=\"460\" y2=\"210\"/><line x1=\"540\" y1=\"190\" x2=\"480\" y2=\"210\"/>\n<line x1=\"185\" y1=\"230\" x2=\"300\" y2=\"250\"/><line x1=\"455\" y1=\"230\" x2=\"340\" y2=\"250\"/>\n</g>\n<g fill=\"currentColor\" font-size=\"14\" text-anchor=\"middle\">\n<text x=\"320\" y=\"24\">38 27 43 3 9 82 10</text>\n<text x=\"170\" y=\"64\">38 27 43 3</text><text x=\"470\" y=\"64\">9 82 10</text>\n<text x=\"95\" y=\"104\">38 27</text><text x=\"245\" y=\"104\">43 3</text><text x=\"410\" y=\"104\">9 82</text><text x=\"545\" y=\"104\">10</text>\n<text x=\"70\" y=\"144\">38</text><text x=\"120\" y=\"144\">27</text><text x=\"220\" y=\"144\">43</text><text x=\"270\" y=\"144\">3</text><text x=\"385\" y=\"144\">9</text><text x=\"435\" y=\"144\">82</text><text x=\"545\" y=\"144\">10</text>\n<text x=\"95\" y=\"184\">27 38</text><text x=\"245\" y=\"184\">3 43</text><text x=\"410\" y=\"184\">9 82</text><text x=\"545\" y=\"184\">10</text>\n<text x=\"170\" y=\"224\">3 27 38 43</text><text x=\"470\" y=\"224\">9 10 82</text>\n</g>\n<g fill=\"var(--accent)\" font-size=\"14\" text-anchor=\"middle\"><text x=\"320\" y=\"264\">3 9 10 27 38 43 82</text></g>\n<g fill=\"var(--accent)\" font-size=\"13\"><text x=\"4\" y=\"64\">split</text><text x=\"4\" y=\"224\">merge</text></g>\n</svg>\n<figcaption>Splitting stops at single items, which are sorted by definition; every level of merging handles all seven items once.</figcaption>\n</figure>\n<p><strong>Merging</strong> two sorted lists works like combining two sorted piles of lab reports: look at the top of each pile, take the earlier report, repeat. Each comparison places one item, so merging m items takes at most \\(m - 1\\) comparisons. On a tie, take the item from the left half; that keeps merge sort stable.</p>\n<div class=\"callout math\">\n<p>The cost follows from the recurrence \\(T(n) = 2T(n/2) + n\\): there are about \\(\\lg n\\) levels of halving, and the merges on each level handle all n items once, so \\(T(n) = \\Theta(n \\lg n)\\). This holds for every input (best, average and worst case), because the splitting ignores the data. The recurrence is solved with the master theorem in <a href=\"#/l/m13-l04\">Recursion, recurrences and the master theorem</a>. For \\(10^6\\) records that is about \\(2 \\times 10^7\\) comparisons, against about \\(5 \\times 10^{11}\\) for a quadratic sort.</p>\n</div>\n<p>The price: merging needs a second array, so merge sort uses \\(\\Theta(n)\\) extra memory and is not in place. Its guaranteed \\(n \\lg n\\), its stability and its sequential access make it the choice for linked lists and for files too large for memory.</p>\n\n<h2>Quicksort: partition around a pivot</h2>\n<p>Quicksort also divides and conquers, but does its work <em>before</em> the recursive calls. Choose a <span class=\"term\" data-term=\"Pivot\">pivot</span> item and <span class=\"term\" data-term=\"Partition\">partition</span> the array so that items not larger than the pivot come first, then the pivot, then the larger items. The pivot is now in its final place; sort the two sides the same way. No merge step is needed.</p>\n<pre class=\"code\"><code class=\"lang-python\">def partition(a, lo, hi):          # Lomuto scheme: the pivot is the last item\n    x = a[hi]\n    i = lo - 1                     # a[lo..i] holds the items &lt;= x found so far\n    for j in range(lo, hi):\n        if a[j] &lt;= x:\n            i += 1\n            a[i], a[j] = a[j], a[i]\n    a[i + 1], a[hi] = a[hi], a[i + 1]   # the pivot goes between the two parts\n    return i + 1</code></pre>\n<div class=\"callout example\">\n<p><strong>Partition [2, 8, 7, 1, 3, 5, 6, 4] around the pivot 4.</strong> Only items not larger than 4 cause a swap.</p>\n<table class=\"data\">\n<thead><tr><th>j (item)</th><th>Not larger than 4?</th><th>Array afterwards</th></tr></thead>\n<tbody>\n<tr><td>0 (2)</td><td>yes: i = 0, swaps with itself</td><td>2 8 7 1 3 5 6 4</td></tr>\n<tr><td>1 (8), 2 (7)</td><td>no</td><td>unchanged</td></tr>\n<tr><td>3 (1)</td><td>yes: i = 1, swap 8 and 1</td><td>2 1 7 8 3 5 6 4</td></tr>\n<tr><td>4 (3)</td><td>yes: i = 2, swap 7 and 3</td><td>2 1 3 8 7 5 6 4</td></tr>\n<tr><td>5 (5), 6 (6)</td><td>no</td><td>unchanged</td></tr>\n<tr><td>end</td><td>swap the pivot with a[3]</td><td>2 1 3 <strong>4</strong> 7 5 6 8</td></tr>\n</tbody>\n</table>\n<p>The pivot 4 now sits at index 3, its final position; quicksort continues on [2, 1, 3] and [7, 5, 6, 8].</p>\n</div>\n<h3>Best, average and worst case</h3>\n<p>If each pivot splits its range roughly in half, the recurrence is again \\(T(n) = 2T(n/2) + n = \\Theta(n \\lg n)\\); with random pivots this is also the <em>average</em> (about \\(1.39\\, n \\lg n\\) comparisons). If the pivot is always the smallest or largest item, one side is empty and the other has \\(n - 1\\) items: \\(T(n) = T(n-1) + (n-1)\\), which adds up to \\(n(n-1)/2\\) comparisons, \\(\\Theta(n^2)\\). That is exactly what happens on already sorted (or reversed) input when the first or last item is the pivot: 10 sorted items cost 45 comparisons. The recursion tree becomes a chain n levels deep instead of \\(\\lg n\\). The cure is to choose the pivot at random, or as the median of the first, middle and last items.</p>\n<p>Quicksort is in place (apart from the recursion stack, \\(O(\\lg n)\\) on average) and usually the fastest sort in practice, but it is not stable.</p>\n\n<h2>Choosing a sort</h2>\n<table class=\"data\">\n<thead><tr><th>Algorithm</th><th>Best</th><th>Average</th><th>Worst</th><th>Extra memory</th><th>Stable</th></tr></thead>\n<tbody>\n<tr><td>Bubble (stops when a pass makes no swap)</td><td>\\(n\\)</td><td>\\(n^2\\)</td><td>\\(n^2\\)</td><td>\\(O(1)\\)</td><td>yes</td></tr>\n<tr><td>Selection</td><td>\\(n^2\\)</td><td>\\(n^2\\)</td><td>\\(n^2\\)</td><td>\\(O(1)\\)</td><td>no</td></tr>\n<tr><td>Insertion</td><td>\\(n\\)</td><td>\\(n^2\\)</td><td>\\(n^2\\)</td><td>\\(O(1)\\)</td><td>yes</td></tr>\n<tr><td>Merge</td><td>\\(n \\lg n\\)</td><td>\\(n \\lg n\\)</td><td>\\(n \\lg n\\)</td><td>\\(\\Theta(n)\\)</td><td>yes</td></tr>\n<tr><td>Quick</td><td>\\(n \\lg n\\)</td><td>\\(n \\lg n\\)</td><td>\\(n^2\\)</td><td>\\(O(\\lg n)\\) stack</td><td>no</td></tr>\n<tr><td>Heap (lesson on trees and heaps)</td><td>\\(n \\lg n\\)</td><td>\\(n \\lg n\\)</td><td>\\(n \\lg n\\)</td><td>\\(O(1)\\)</td><td>no</td></tr>\n</tbody>\n</table>\n<div class=\"callout key\">\n<p>Nearly sorted data: insertion sort. Must be stable with a guaranteed \\(n \\lg n\\): merge sort. Fastest on average, in memory: quicksort with a random pivot. Guaranteed \\(n \\lg n\\) with \\(O(1)\\) extra memory: heapsort. Equal keys whose order matters: avoid selection sort, quicksort and heapsort.</p>\n</div>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>Merge sort's best case is also \\(n \\lg n\\): it is not adaptive. Insertion sort, and bubble sort with the stopping flag, are the ones that become linear on sorted input.</li>\n<li>Selection sort makes few swaps but always \\(n(n-1)/2\\) comparisons; \"how many swaps\" and \"how many comparisons\" are different questions.</li>\n<li>In place and stable are independent properties: quicksort is in place but not stable; merge sort is stable but not in place.</li>\n<li>Quicksort's worst case comes from the pivot rule, not from bad luck alone: with the first or last item as pivot, sorted input is the worst case.</li>\n</ul>\n</div>\n\n<div class=\"widget\" data-widget=\"sorting\" data-opts='{}'></div>\n<p><strong>Try it (4 minutes).</strong> Run insertion sort and then merge sort on two lists of eight items: the nearly sorted 1 2 3 5 4 6 7 8 (one inversion) and the reversed 8 7 6 5 4 3 2 1. Insertion sort needs 8 comparisons and a single shift on the first list, but 28 comparisons and 28 shifts on the second. Merge sort needs 13 and 12, and never more than 17 for eight items, whatever their order. If the lab's quicksort takes the first or last item as pivot, give it 1 2 3 4 5 6 7 8: 28 comparisons, its worst case.</p>\n\n<details class=\"deep\"><summary>Go deeper: why quicksort averages n lg n, and what real libraries use</summary>\n<p>With a random pivot, two items are compared only if one of them is the first pivot chosen from the range of values between them. Items that are k places apart in sorted order are therefore compared with probability \\(2/(k+1)\\); adding this over all pairs gives about \\(2n \\ln n \\approx 1.39\\, n \\lg n\\) expected comparisons. Real libraries combine methods: Python's built-in sort (Timsort, a merge-sort hybrid) merges runs that are already in order and uses insertion sort for short pieces, so it is stable and fast on partly sorted data; common C++ implementations of std::sort (introsort) start as quicksort and switch to heapsort if the recursion grows too deep, guaranteeing \\(O(n \\lg n)\\). Why no comparison sort can beat \\(n \\lg n\\), and how counting-based sorts avoid the limit, is the subject of the lesson on linear-time sorting.</p>\n</details>",
      "keyPoints": [
        "Judge a sort by its best, average and worst time, its extra memory (in place or not) and its stability (equal keys keep their order).",
        "Insertion sort costs Θ(n + I), I = number of inversions: linear on nearly sorted data, n(n−1)/2 shifts on reversed data; stable and in place.",
        "Selection sort always makes n(n−1)/2 comparisons but at most n − 1 swaps and is not stable; after pass k of bubble sort the k largest items are in place.",
        "Merge sort: split in halves, sort each, merge in linear time; T(n) = 2T(n/2) + n = Θ(n lg n) on every input; stable; Θ(n) extra memory.",
        "Quicksort: partition around a pivot, which lands in its final place; Θ(n lg n) on average, Θ(n²) when every pivot is the smallest or largest item (sorted input with a first or last pivot).",
        "Random or median-of-three pivots make quicksort’s worst case unlikely; quicksort is in place but not stable.",
        "Choose: nearly sorted → insertion; stable with a guaranteed n lg n → merge; fastest on average → quicksort with a random pivot; guaranteed n lg n in O(1) memory → heapsort."
      ],
      "videos": [
        {
          "id": "GUDLRan2DWM",
          "note": "Selection sort step by step: a calm introduction to the sorting problem."
        },
        {
          "id": "mB5HXBb_HY8",
          "note": "Merge sort traced on a whiteboard, with its n lg n analysis."
        },
        {
          "id": "7h1s2SojIRw",
          "note": "Quicksort: the partition step with two moving pointers."
        },
        {
          "id": "-qOVVRIZzao",
          "note": "Quicksort best, average and worst cases, and why sorted input is the worst with a fixed pivot."
        },
        {
          "id": "gcRUIO-8r3U",
          "note": "Optional and long: bubble, insertion, selection, merge, quick and counting sort coded in Python."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which sort makes exactly \\(n(n-1)/2\\) comparisons on <em>every</em> input of n items?",
          "options": [
            "Selection sort",
            "Insertion sort",
            "Merge sort",
            "Quicksort with a random pivot"
          ],
          "answer": 0,
          "explain": "Selection sort scans the whole unsorted part each time, whatever the data: \\((n-1) + (n-2) + \\dots + 1\\). Insertion sort needs only \\(n - 1\\) comparisons on sorted input; merge sort and random-pivot quicksort need about \\(n \\lg n\\)."
        },
        {
          "type": "numeric",
          "q": "How many inversions does [4, 1, 3, 2] contain, and so how many shifts does insertion sort make on it?",
          "answer": 4,
          "tolerance": 0,
          "explain": "The out-of-order pairs are (4, 1), (4, 3), (4, 2) and (3, 2). Insertion sort shifts once per inversion: 4 shifts."
        },
        {
          "type": "tf",
          "q": "Quicksort that always takes the last item as pivot runs in \\(\\Theta(n \\lg n)\\) on an array that is already sorted.",
          "answer": false,
          "explain": "Every pivot is the largest item of its range, so each partition removes only the pivot: \\((n-1) + (n-2) + \\dots + 1 = n(n-1)/2\\) comparisons, \\(\\Theta(n^2)\\)."
        },
        {
          "type": "mcq",
          "q": "What is the array after the first pass of bubble sort on [6, 2, 9, 1, 5]?",
          "options": [
            "[2, 6, 1, 5, 9]",
            "[1, 2, 5, 6, 9]",
            "[2, 1, 5, 6, 9]",
            "[6, 2, 1, 5, 9]"
          ],
          "answer": 0,
          "explain": "Swap 6 and 2, keep 6 and 9, swap 9 and 1, swap 9 and 5: the largest item, 9, has reached the end. A fully sorted array needs more passes."
        },
        {
          "type": "multi",
          "q": "Which of these sorts are stable? (choose all that apply)",
          "options": [
            "Merge sort",
            "Insertion sort",
            "Selection sort",
            "Quicksort (Lomuto partition)"
          ],
          "answer": [
            0,
            1
          ],
          "explain": "Merge sort takes the left item on ties, and insertion sort never moves an item past an equal one. Selection sort's long swaps and quicksort's partition swaps can reorder equal keys."
        },
        {
          "type": "mcq",
          "q": "A device with very little spare memory must sort readings with a guaranteed \\(O(n \\lg n)\\) worst case. Which algorithm fits?",
          "options": [
            "Merge sort",
            "Heapsort",
            "Quicksort",
            "Insertion sort"
          ],
          "answer": 1,
          "explain": "Heapsort is \\(\\Theta(n \\lg n)\\) in the worst case and sorts in place. Merge sort needs \\(\\Theta(n)\\) extra memory, quicksort can degrade to \\(\\Theta(n^2)\\), and insertion sort is \\(\\Theta(n^2)\\) in the worst case."
        }
      ],
      "examQuestions": [
        "1403-066",
        "1404-061",
        "1404-068",
        "1404-069",
        "1402-058",
        "1402-052"
      ]
    },
    {
      "id": "m13-l07",
      "title": "Linear-time sorting, the sorting lower bound and binary search",
      "minutes": 45,
      "topics": [
        "ALG-A10",
        "ALG-A11"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Two kinds of question meet here. (1) Sorting below \\(n \\lg n\\): why no comparison sort can do it, and which sorts escape the limit by not comparing at all (counting, radix and bucket sort, each with a condition). (2) Binary search: how many comparisons it makes, on average or at most, and problems that look different but are solved by halving a sorted range in \\(O(\\lg n)\\). Essentials: comparison sorts need at least \\(\\lceil \\lg n! \\rceil\\) comparisons, which is \\(\\Theta(n \\lg n)\\); counting sort is \\(\\Theta(n + k)\\) for integer keys from 0 to k; radix sort needs a stable sort for each digit; bucket sort is linear only on average and only for evenly spread keys; binary search on n items makes at most \\(\\lfloor \\lg n \\rfloor + 1\\) comparisons. Tiny example: 15 sorted items need at most 4 comparisons. Common trap: \"bucket sort is \\(O(n)\\) whatever the data\". Past questions: 1402-058 (statements about radix sort, bucket sort and heaps), 1403-054 (average comparisons of binary search), 1403-055 and 1402-062 (halving a cleverly chosen sorted sequence), 1404-051 (one pass with constant memory); 1402-069 (an \\(n \\lg n\\) lower bound) is taught with dynamic programming.</p>\n</div>\n\n<h2>Why comparison sorting cannot beat n lg n</h2>\n<p>A sort that learns about the data only by comparing two items can be drawn as a <span class=\"term\" data-term=\"Comparison tree\">comparison tree</span> (also called a decision tree): each inner node is one comparison, its two branches are the two answers, and each leaf is one final order. Here is the tree of insertion sort on three items a, b and c.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 250\" role=\"img\" aria-label=\"Comparison tree of insertion sort on three items: the root compares a and b; six leaves give the six possible orders; the longest path has three comparisons\">\n<g stroke=\"currentColor\" stroke-width=\"1\" fill=\"none\">\n<line x1=\"320\" y1=\"40\" x2=\"175\" y2=\"88\"/><line x1=\"320\" y1=\"40\" x2=\"465\" y2=\"88\"/>\n<line x1=\"175\" y1=\"112\" x2=\"85\" y2=\"158\"/><line x1=\"175\" y1=\"112\" x2=\"265\" y2=\"158\"/>\n<line x1=\"465\" y1=\"112\" x2=\"375\" y2=\"158\"/><line x1=\"465\" y1=\"112\" x2=\"555\" y2=\"158\"/>\n<line x1=\"265\" y1=\"182\" x2=\"215\" y2=\"222\"/><line x1=\"265\" y1=\"182\" x2=\"315\" y2=\"222\"/>\n<line x1=\"555\" y1=\"182\" x2=\"505\" y2=\"222\"/><line x1=\"555\" y1=\"182\" x2=\"605\" y2=\"222\"/>\n</g>\n<g fill=\"var(--surface)\" stroke=\"var(--accent)\" stroke-width=\"2\">\n<rect x=\"275\" y=\"14\" width=\"90\" height=\"28\" rx=\"6\"/>\n<rect x=\"130\" y=\"86\" width=\"90\" height=\"28\" rx=\"6\"/><rect x=\"420\" y=\"86\" width=\"90\" height=\"28\" rx=\"6\"/>\n<rect x=\"220\" y=\"156\" width=\"90\" height=\"28\" rx=\"6\"/><rect x=\"510\" y=\"156\" width=\"90\" height=\"28\" rx=\"6\"/>\n</g>\n<g fill=\"currentColor\" font-size=\"14\" text-anchor=\"middle\">\n<text x=\"320\" y=\"33\">a ≤ b ?</text>\n<text x=\"175\" y=\"105\">b ≤ c ?</text><text x=\"465\" y=\"105\">a ≤ c ?</text>\n<text x=\"85\" y=\"175\">a b c</text><text x=\"265\" y=\"175\">a ≤ c ?</text><text x=\"375\" y=\"175\">b a c</text><text x=\"555\" y=\"175\">b ≤ c ?</text>\n<text x=\"215\" y=\"240\">a c b</text><text x=\"315\" y=\"240\">c a b</text><text x=\"505\" y=\"240\">b c a</text><text x=\"605\" y=\"240\">c b a</text>\n</g>\n<g fill=\"var(--accent)\" font-size=\"12\" text-anchor=\"middle\">\n<text x=\"235\" y=\"58\">yes</text><text x=\"405\" y=\"58\">no</text>\n<text x=\"118\" y=\"132\">yes</text><text x=\"232\" y=\"132\">no</text><text x=\"408\" y=\"132\">yes</text><text x=\"522\" y=\"132\">no</text>\n<text x=\"228\" y=\"204\">yes</text><text x=\"302\" y=\"204\">no</text><text x=\"518\" y=\"204\">yes</text><text x=\"592\" y=\"204\">no</text>\n</g>\n</svg>\n<figcaption>Six leaves for the 3! = 6 possible orders; the longest root-to-leaf path has 3 comparisons, the fewest any comparison sort can guarantee for three items.</figcaption>\n</figure>\n<p>The tree needs a leaf for every possible order of the input, and n items can arrive in \\(n!\\) orders. A tree whose longest path has h comparisons has at most \\(2^h\\) leaves, so \\(2^h \\ge n!\\), that is \\(h \\ge \\lceil \\lg n! \\rceil\\): some input forces at least that many comparisons.</p>\n<div class=\"callout math\">\n\\[ \\lg n! \\;\\ge\\; \\lg \\left(\\frac{n}{2}\\right)^{n/2} \\;=\\; \\frac{n}{2}\\,\\lg \\frac{n}{2} \\;=\\; \\Omega(n \\lg n) \\]\n<p>because at least half of the factors of \\(n!\\) are at least \\(n/2\\). Small cases: 3 items have 6 orders, so \\(\\lceil \\lg 6 \\rceil = 3\\) comparisons are needed in the worst case; 4 items have 24 orders, \\(\\lceil \\lg 24 \\rceil = 5\\). Merge sort and heapsort reach \\(\\Theta(n \\lg n)\\), so they are asymptotically optimal comparison sorts.</p>\n</div>\n\n<h2>Counting sort: count instead of compare</h2>\n<p>When the keys are small integers from 0 to k (triage levels, ages in years, single digits), there is no need to compare: count how often each key occurs, turn the counts into positions, and place each item directly.</p>\n<div class=\"callout example\">\n<p><strong>Sort A = [2, 5, 3, 0, 2, 3, 0, 3] with keys 0 to 5.</strong></p>\n<table class=\"data\">\n<thead><tr><th>Key</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead>\n<tbody>\n<tr><td>Count</td><td>2</td><td>0</td><td>2</td><td>3</td><td>0</td><td>1</td></tr>\n<tr><td>Running total</td><td>2</td><td>2</td><td>4</td><td>7</td><td>7</td><td>8</td></tr>\n</tbody>\n</table>\n<p>The running total says where each key's block ends: the 0s fill positions 1–2, the 2s positions 3–4, the 3s positions 5–7 and the 5 position 8. Output: [0, 0, 2, 2, 3, 3, 3, 5]. Placing the items while scanning A from right to left, each into the last free place of its block, keeps equal keys in their original order, so counting sort is stable.</p>\n</div>\n<p>Cost: one pass to count, one over the \\(k + 1\\) counters and one to place: \\(\\Theta(n + k)\\) time and \\(\\Theta(n + k)\\) extra memory. It is linear when k is \\(O(n)\\), and useless for keys with a huge range: sorting 100 nine-digit patient identifiers this way would need a billion counters.</p>\n<div class=\"callout clinical\">\n<p>Counting sort fits clinical codes with a small fixed range: sorting 50,000 emergency visits by triage level 1 to 5 takes one counting pass and one placing pass, with no comparisons at all.</p>\n</div>\n\n<h2>Radix sort: one digit at a time</h2>\n<p>Radix sort orders numbers by their <em>least</em> significant digit first, then by the next digit, and so on, each time with a <strong>stable</strong> sort (usually counting sort with k = 10 for decimal digits).</p>\n<div class=\"callout example\">\n<p><strong>Sort 329, 457, 657, 839, 436, 720, 355.</strong></p>\n<table class=\"data\">\n<thead><tr><th>Pass</th><th>Sorted by</th><th>Result</th></tr></thead>\n<tbody>\n<tr><td>1</td><td>units digit</td><td>720, 355, 436, 457, 657, 329, 839</td></tr>\n<tr><td>2</td><td>tens digit</td><td>720, 329, 436, 839, 355, 457, 657</td></tr>\n<tr><td>3</td><td>hundreds digit</td><td>329, 355, 436, 457, 657, 720, 839</td></tr>\n</tbody>\n</table>\n<p>In pass 3, 329 and 355 share the hundreds digit 3. Because the pass is stable, 329 stays ahead of 355, the order pass 2 gave them (tens digit 2 before 5). An unstable digit sort could swap them and leave the result unsorted.</p>\n</div>\n<p>With d digits, each from 0 to \\(k - 1\\), radix sort costs \\(\\Theta(d(n + k))\\): linear when d is fixed and k is small. Using merge sort for each digit still sorts correctly (merge sort is stable) but costs \\(\\Theta(n \\lg n)\\) per pass, which throws the whole advantage away.</p>\n\n<div class=\"widget\" data-widget=\"sorting\" data-opts='{\"alg\":\"counting\",\"input\":\"2 5 3 0 2 3 0 3\"}'></div>\n<p><strong>Try it (4 minutes).</strong> The lab opens on Counting sort with the example above (chip \"Counting: 2 5 3 0 2 3 0 3\"). Before stepping, predict the count array C = [2, 0, 2, 3, 0, 1] and its running totals [2, 2, 4, 7, 7, 8]. Then step through the placing passes: the scan runs from right to left, so the last 3 (labelled 3c) is placed first, at position 7, and the copies of each key come out in their original order (0a before 0b). That is stability, and the run ends with 0 comparisons. Next choose Radix sort (LSD) and the chip \"Radix: 329 457 657 839 436 720 355\": after pass 1 (ones digit) the list reads 720, 355, 436, 457, 657, 329, 839, and after the third pass it is sorted, again with 0 comparisons, which is why the \\(n \\lg n\\) bound does not apply.</p>\n\n<h2>Bucket sort: for evenly spread values</h2>\n<p>For n values spread evenly over [0, 1), make n buckets, put each value x into bucket \\(\\lfloor n x \\rfloor\\), sort each bucket with insertion sort and read the buckets in order. The ten values 0.78, 0.17, 0.39, 0.26, 0.72, 0.94, 0.21, 0.12, 0.23, 0.68 land as: bucket 1: 0.12, 0.17; bucket 2: 0.21, 0.23, 0.26; bucket 3: 0.39; bucket 6: 0.68; bucket 7: 0.72, 0.78; bucket 9: 0.94. Each bucket holds about one value on average, so the <em>expected</em> time is \\(\\Theta(n)\\). If the values crowd together (all between 0.50 and 0.59, say) they share one bucket, and insertion sort costs \\(\\Theta(n^2)\\). Bucket sort's linear time is a promise about how the data are spread, not about every input.</p>\n\n<h2>Binary search</h2>\n<p>In a sorted array, compare the target with the middle item: equal means found; smaller means it can only be in the left half; larger, in the right half. Each comparison halves the range, so n items need at most \\(\\lfloor \\lg n \\rfloor + 1\\) comparisons (one three-way comparison per step): 4 for 15 items, 10 for 1,000, and 14 for a formulary of 10,000 drugs.</p>\n<pre class=\"code\"><code class=\"lang-python\">def binary_search(a, x):           # a is sorted; returns an index of x, or -1\n    lo, hi = 0, len(a) - 1\n    while lo &lt;= hi:\n        mid = (lo + hi) // 2\n        if a[mid] == x:\n            return mid\n        if a[mid] &lt; x:\n            lo = mid + 1               # x can only be to the right\n        else:\n            hi = mid - 1               # x can only be to the left\n    return -1</code></pre>\n<h3>Average number of comparisons</h3>\n<p>Draw the search as a tree: the middle item is found with 1 comparison, the two quarter points with 2, the next four items with 3, and so on, so level i holds up to \\(2^{i-1}\\) items. The average for a successful search is the sum, over the levels, of (level number × items on that level), divided by n.</p>\n<div class=\"callout example\">\n<table class=\"data\">\n<thead><tr><th>n</th><th>Items found with 1, 2, 3, 4 comparisons</th><th>Total comparisons</th><th>Average</th><th>Maximum</th></tr></thead>\n<tbody>\n<tr><td>7</td><td>1, 2, 4</td><td>1 + 4 + 12 = 17</td><td>17/7 ≈ 2.43</td><td>3</td></tr>\n<tr><td>10</td><td>1, 2, 4, 3 (last level partly filled)</td><td>17 + 3 × 4 = 29</td><td>29/10 = 2.9</td><td>4</td></tr>\n<tr><td>15</td><td>1, 2, 4, 8</td><td>1 + 4 + 12 + 32 = 49</td><td>49/15 ≈ 3.27</td><td>4</td></tr>\n</tbody>\n</table>\n<p>For any n: fill complete levels until the items run out, put the rest on the next level, add up and divide by n. Some books count depth from 0 (the middle item at depth 0); their average is exactly 1 less.</p>\n</div>\n\n<h2>Binary search beyond \"find x\"</h2>\n<p>Halving works whenever a yes/no test is false on one side of some point and true on the other, even when no item equals a target:</p>\n<ul>\n<li><strong>First value at or above a threshold</strong>: the first day a rising creatinine series reaches 2.0 mg/dL. Keep the half where the answer must lie.</li>\n<li><strong>A rotated sorted array</strong> (a sorted list cut and its two parts swapped, such as 45 50 70 5 20 30): compare the middle item with the last item of the range. If the middle item is larger, the drop (the minimum) is to its right; otherwise the minimum is the middle item or to its left. Here: 70 is larger than 30, go right; 20 is not larger than 30, keep the left part; 5 is not larger than 20, keep the left part: minimum 5 after 3 steps.</li>\n<li><strong>A derived sequence</strong>: if a sorted array holds distinct integers, each item is at least 1 more than the one before, so \\(a[i] - i\\) never decreases; asking where \\(a[i] - i\\) turns from negative to non-negative is again a binary search.</li>\n</ul>\n<p>Each of these takes \\(O(\\lg n)\\). What makes them work is monotonicity, not the word \"search\" in the question. On a linked list, by contrast, reaching the middle item costs \\(O(n)\\) steps, so binary search loses its advantage.</p>\n\n<h2>One pass, constant memory: the majority vote</h2>\n<p>To find a value that fills more than half of an array, sorting (\\(n \\lg n\\)) or counting with a hash table (\\(O(n)\\) extra memory) both work, but the Boyer–Moore vote needs one pass and two variables: a candidate and a counter. A value equal to the candidate adds 1; a different value subtracts 1; when the counter is 0, the next value becomes the candidate. Pairs of different values cancel each other, and a true majority cannot be cancelled completely.</p>\n<div class=\"callout example\">\n<table class=\"data\">\n<thead><tr><th>Value read</th><th>2</th><th>2</th><th>1</th><th>1</th><th>1</th><th>2</th><th>2</th></tr></thead>\n<tbody>\n<tr><td>Candidate</td><td>2</td><td>2</td><td>2</td><td>2</td><td>1</td><td>1</td><td>2</td></tr>\n<tr><td>Counter</td><td>1</td><td>2</td><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td></tr>\n</tbody>\n</table>\n<p>Candidate 2. A second pass confirms it: 2 occurs 4 times out of 7, more than half. Without a majority the candidate can be wrong, which is why the check is needed.</p>\n</div>\n<p>The same idea finds values that occur more than \\(n/3\\) times: at most two values can, so keep two candidates and two counters, and let a value that matches neither (when both counters are positive) decrease both. One pass finds the candidates and one verifies them: \\(O(n)\\) time, \\(O(1)\\) memory. Every item has to be read at least once, so no algorithm can beat \\(O(n)\\) here.</p>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>The \\(n \\lg n\\) lower bound is for comparison sorts only; counting and radix sort do not compare keys and are not bound by it.</li>\n<li>Radix sort needs a stable sort for each digit, and a linear-time one (counting sort) to stay linear.</li>\n<li>Bucket sort's \\(\\Theta(n)\\) is an expected time for evenly spread input; its worst case is \\(\\Theta(n^2)\\).</li>\n<li>Binary search needs sorted data with direct access by index; sorting first costs \\(n \\lg n\\), which pays off only if you search many times.</li>\n<li>Average-comparison questions: check whether depth is counted from 1 (comparisons) or from 0.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: lower bounds for searching and for other problems</summary>\n<p>The comparison-tree argument also bounds searching: a search in a sorted array of n items has n + 1 possible outcomes (found at one of n places, or absent), so any comparison-based search needs about \\(\\lg n\\) comparisons, and binary search is optimal. Some problems that are not sorting inherit the sorting bound: the longest increasing subsequence of n numbers needs \\(\\Omega(n \\lg n)\\) comparisons in the worst case, matched by an \\(O(n \\lg n)\\) method that combines dynamic programming with binary search (see the lesson on design paradigms). Lower bounds are statements about every possible algorithm in a model, which is why they are rarer, and harder to prove, than upper bounds.</p>\n</details>",
      "keyPoints": [
        "Any comparison sort needs at least ⌈lg n!⌉ comparisons in the worst case, which is Θ(n lg n); merge sort and heapsort are therefore optimal.",
        "Counting sort (integer keys 0 to k): count, take running totals, place from the right; Θ(n + k) time and memory; stable.",
        "Radix sort: a stable sort per digit, least significant digit first; Θ(d(n + k)); with a comparison sort per digit it loses its advantage.",
        "Bucket sort: expected Θ(n) only when the keys are evenly spread; Θ(n²) if they crowd into one bucket.",
        "Binary search on n sorted items: at most ⌊lg n⌋ + 1 comparisons; average for a successful search = Σ (level × items on that level) / n, e.g. 17/7 ≈ 2.43 for n = 7.",
        "Binary search works on any monotone yes/no test: a threshold crossing, the minimum of a rotated sorted array, a[i] − i for distinct sorted integers.",
        "Boyer–Moore vote: one pass, O(1) memory, O(n) time; two candidates find values occurring more than n/3 times; always verify with a second pass."
      ],
      "videos": [
        {
          "id": "pJ1IQD5rv4o",
          "note": "Counting, radix and bucket sort compared, with the condition each one needs."
        },
        {
          "id": "C2apEw9pgtw",
          "note": "Binary search traced with low, high and mid."
        },
        {
          "id": "Nz1KZXbghj8",
          "note": "Optional MIT lecture: counting and radix sort, and the comparison-sorting lower bound."
        },
        {
          "id": "uEUXGcc2VXM",
          "note": "Optional: binary search written recursively, with its analysis."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "At least how many comparisons must any comparison sort make, in the worst case, to sort 6 items?",
          "answer": 10,
          "tolerance": 0,
          "explain": "6 items have \\(6! = 720\\) possible orders. \\(2^9 = 512 \\lt 720 \\le 1024 = 2^{10}\\), so \\(\\lceil \\lg 720 \\rceil = 10\\)."
        },
        {
          "type": "mcq",
          "q": "Counting sort is used on n = 1,000 integers between 0 and 9. Its running time is best described as",
          "options": [
            "\\(\\Theta(n \\lg n)\\)",
            "\\(\\Theta(n + k)\\): about 1,000 + 10 steps",
            "\\(\\Theta(nk)\\)",
            "\\(\\Theta(k \\lg n)\\)"
          ],
          "answer": 1,
          "explain": "One pass counts the n keys, one pass runs over the k + 1 = 10 counters, one pass places the items: \\(\\Theta(n + k)\\), linear here because k is tiny."
        },
        {
          "type": "tf",
          "q": "Radix sort gives a correct result whatever method is used to sort by each digit.",
          "answer": false,
          "explain": "Each digit pass must be stable; otherwise items with the same current digit can lose the order the earlier passes gave them. (It must also be linear-time, such as counting sort, for radix sort to be linear.)"
        },
        {
          "type": "numeric",
          "q": "At most how many comparisons does binary search make in a sorted array of 100 items?",
          "answer": 7,
          "tolerance": 0,
          "explain": "\\(\\lfloor \\lg 100 \\rfloor + 1 = 6 + 1 = 7\\): six halvings take 100 items down to one, and that last item needs one more comparison."
        },
        {
          "type": "multi",
          "q": "Which of these take \\(O(n)\\) time with only \\(O(1)\\) extra memory? (choose all that apply)",
          "options": [
            "Finding a majority value with the Boyer–Moore vote",
            "Counting sort on keys from 0 to n",
            "Finding the largest item of an unsorted array",
            "Merge sort"
          ],
          "answer": [
            0,
            2
          ],
          "explain": "The vote and the maximum each need one pass and a couple of variables. Counting sort needs \\(\\Theta(n + k)\\) extra memory for its counters and output; merge sort needs \\(\\Theta(n \\lg n)\\) time and \\(\\Theta(n)\\) memory."
        },
        {
          "type": "mcq",
          "q": "Bucket sort with n buckets runs in expected linear time when",
          "options": [
            "the values are spread evenly over their range",
            "the values are integers",
            "the input is nearly sorted",
            "the values are clustered in a narrow part of the range"
          ],
          "answer": 0,
          "explain": "Even spread puts about one value in each bucket. Integers may still crowd together, nearly sorted order helps insertion sort rather than buckets, and clustered values share a few buckets, making it quadratic."
        }
      ],
      "examQuestions": [
        "1402-058",
        "1403-054",
        "1403-055",
        "1402-062",
        "1404-051",
        "1402-069"
      ]
    },
    {
      "id": "m13-l08",
      "title": "Design paradigms: divide and conquer, greedy and dynamic programming",
      "minutes": 55,
      "topics": [
        "ALG-A05",
        "ALG-A12",
        "ALG-A13"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Paradigm questions are the most frequent single pattern in the algorithms section: name the design method behind a problem, an algorithm or a description. Recipe, in this order: (1) do the same subproblems come up again and again? Then store their answers: <strong>dynamic programming</strong>. (2) Can one locally best choice be proved safe at every step? Then <strong>greedy</strong>. (3) Does the problem split into independent parts whose answers combine? Then <strong>divide and conquer</strong>. Classic map: merge sort, closest pair of points and counting inversions are divide and conquer; activity selection, Huffman coding, the fractional knapsack, Dijkstra, Prim and Kruskal are greedy; the 0-1 knapsack, longest common subsequence, Floyd–Warshall, Bellman–Ford, matrix-chain order and longest increasing subsequence are dynamic programming. Tiny example: with coins of 1, 3 and 4, greedy pays 6 as 4 + 1 + 1 (three coins), dynamic programming finds 3 + 3 (two). Common trap: greedy is optimal for the fractional knapsack but not for the 0-1 knapsack. Past questions: 1402-064, 1403-065 and 1404-069 (divide and conquer), 1404-063 and 1402-070 (greedy), 1402-066, 1404-065 and 1402-069 (dynamic programming); 1404-070, a divide-and-conquer function, is traced in the recursion lesson.</p>\n</div>\n\n<h2>Three ways to break a problem down</h2>\n<table class=\"data\">\n<thead><tr><th></th><th>Divide and conquer</th><th>Greedy</th><th>Dynamic programming</th></tr></thead>\n<tbody>\n<tr><td>Subproblems</td><td>independent: no overlap</td><td>one smaller problem left after each choice</td><td>overlapping: the same ones recur</td></tr>\n<tr><td>How it decides</td><td>combines the answers of all parts</td><td>takes the locally best choice and never revisits it</td><td>compares every choice, reusing stored answers</td></tr>\n<tr><td>Needs</td><td>a cheap way to combine</td><td>greedy-choice property and optimal substructure</td><td>optimal substructure and overlapping subproblems</td></tr>\n<tr><td>Examples</td><td>merge sort, closest pair, counting inversions</td><td>activity selection, Huffman, fractional knapsack</td><td>0-1 knapsack, LCS, Floyd–Warshall</td></tr>\n</tbody>\n</table>\n\n<h2>Divide and conquer</h2>\n<p><span class=\"term\" data-term=\"Divide and conquer\">Divide and conquer</span> splits the input into parts of the same kind, solves each part recursively and combines the answers. Its cost comes from a recurrence such as \\(T(n) = 2T(n/2) + n = \\Theta(n \\lg n)\\), solved in <a href=\"#/l/m13-l04\">Recursion, recurrences and the master theorem</a>. Merge sort is the model: divide into halves, sort each, merge. Two more classics:</p>\n<ul>\n<li><strong>Counting inversions</strong> (out-of-order pairs, a measure of how far two rankings disagree) in \\(O(n \\lg n)\\) instead of checking all \\(n(n-1)/2\\) pairs: count inside each half recursively, then count the pairs that cross between the halves while merging.</li>\n<li><strong>Closest pair of points</strong> in the plane in \\(O(n \\lg n)\\): split the points by x-coordinate, solve each half, then check only a narrow strip around the dividing line.</li>\n</ul>\n<div class=\"callout example\">\n<p><strong>Counting crossing inversions during a merge.</strong> Left half (sorted) [3, 7, 9], right half (sorted) [2, 8]. Merging: 2 is taken first while 3, 7 and 9 are still waiting on the left, so 2 forms an inversion with each of them: +3. Then 3 and 7 come from the left. 8 is taken while 9 is still waiting: +1. Then 9. Crossing inversions: 4, found without comparing every pair (check: 3, 7 and 9 are each larger than 2, and 9 is larger than 8).</p>\n</div>\n\n<h2>Greedy algorithms</h2>\n<p>A <span class=\"term\" data-term=\"Greedy algorithm\">greedy algorithm</span> builds its answer one piece at a time, always taking the choice that looks best now and never undoing it. That is correct only when two properties hold: the <strong>greedy-choice property</strong> (some optimal solution starts with the greedy choice) and <span class=\"term\" data-term=\"Optimal substructure\">optimal substructure</span> (what remains after the choice is a smaller problem of the same kind, whose optimal solution completes an optimal whole). When they hold, greedy is simple and fast; when they do not, it can be badly wrong.</p>\n<h3>Activity selection</h3>\n<p>To schedule as many non-overlapping activities as possible in one room, repeatedly take the activity that <em>finishes first</em> among those starting after the last one chosen.</p>\n<div class=\"callout example\">\n<p>Eleven requests (start, finish): (1, 4), (3, 5), (0, 6), (5, 7), (3, 9), (5, 9), (6, 10), (8, 11), (8, 12), (2, 14), (12, 16). Sorted by finish time, greedy takes (1, 4); the first later request starting at 4 or after is (5, 7); then (8, 11); then (12, 16). Four activities, which is the maximum. Finishing first leaves the most time for the rest; choosing the shortest activity, or the one that starts first, can fail.</p>\n</div>\n<div class=\"callout clinical\">\n<p>The same rule fills one operating theatre with the largest number of non-overlapping procedures once their times are fixed. If cases carry different weights (urgency, duration of benefit) and the aim is the largest total weight, the problem becomes weighted interval scheduling, which needs dynamic programming.</p>\n</div>\n<h3>Huffman coding</h3>\n<p>To compress text, give frequent symbols short binary codes and rare symbols long ones, with no code being the beginning of another (a prefix code). Huffman's greedy rule: repeatedly merge the two least frequent symbols (or groups) into one node whose frequency is their sum. Each symbol's code length is its depth in the final tree.</p>\n<div class=\"callout example\">\n<p>Frequencies per 100 characters: a 45, b 13, c 12, d 16, e 9, f 5.</p>\n<table class=\"data\">\n<thead><tr><th>Step</th><th>Merge the two smallest</th><th>New node</th></tr></thead>\n<tbody>\n<tr><td>1</td><td>f 5 + e 9</td><td>14</td></tr>\n<tr><td>2</td><td>c 12 + b 13</td><td>25</td></tr>\n<tr><td>3</td><td>14 + d 16</td><td>30</td></tr>\n<tr><td>4</td><td>25 + 30</td><td>55</td></tr>\n<tr><td>5</td><td>a 45 + 55</td><td>100 (the root)</td></tr>\n</tbody>\n</table>\n<p>Code lengths: a 1 bit; b, c and d 3 bits; e and f 4 bits. Total \\(45 \\times 1 + (13 + 12 + 16) \\times 3 + (9 + 5) \\times 4 = 45 + 123 + 56 = 224\\) bits per 100 characters, against 300 with a fixed 3-bit code: about 25% smaller. With a priority queue the algorithm takes \\(O(n \\lg n)\\) for n symbols. Huffman coding is the final stage of common compressors such as ZIP (DEFLATE) and baseline JPEG, including JPEG-compressed medical images.</p>\n</div>\n<h3>Fractional knapsack, and where greedy stops working</h3>\n<p>A bag holds weight W; item i has value \\(v_i\\) and weight \\(w_i\\). If items can be split (powders, hours of a budget), take them in order of value per unit of weight and split the last one. Example: W = 50 and items (value, weight) (60, 10), (100, 20), (120, 30), with ratios 6, 5 and 4. Take the first two whole (value 160, weight 30), then 20 of the 30 units of the third (value 80): 240, which is optimal.</p>\n<p>If items must be taken whole (the 0-1 knapsack), the same rule takes the first two items (160) and then cannot fit the third; the best choice is the second and third items, 100 + 120 = 220. No greedy rule is optimal for the 0-1 knapsack; it needs dynamic programming. Coins behave the same way: for coins of 1, 3 and 4, always taking the largest coin pays 6 with three coins (4 + 1 + 1) instead of two (3 + 3).</p>\n\n<h2>Dynamic programming</h2>\n<p><span class=\"term\" data-term=\"Dynamic programming\">Dynamic programming</span> applies when a problem has optimal substructure <em>and</em> <span class=\"term\" data-term=\"Overlapping subproblems\">overlapping subproblems</span>: a plain recursion would solve the same subproblems many times. Solve each subproblem once and store its answer, either top-down with <span class=\"term\" data-term=\"Memoization\">memoization</span> (recursion plus a lookup table) or bottom-up, filling a table in an order where every entry's ingredients are ready. Naive recursive Fibonacci makes an exponential number of calls (counted in the recursion lesson); a table of fib(0) to fib(10), 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, takes only 9 additions.</p>\n<div class=\"callout key\">\n<p>Four steps for any dynamic program: (1) define a table entry in words (\"the best value using the first i items with capacity c\"); (2) write the recurrence that builds an entry from smaller ones; (3) fill the table in a safe order; (4) read the answer from the right cell, and trace back through the table when you need the choices, not just their value.</p>\n</div>\n<h3>0-1 knapsack</h3>\n<p>Let \\(K(i, c)\\) be the best value using only the first i items with capacity c. Item i is either left out or, if it fits, put in:</p>\n\\[ K(i, c) = \\begin{cases} K(i-1, c) &amp; \\text{if } w_i \\gt c \\\\ \\max\\big(K(i-1, c),\\; K(i-1, c - w_i) + v_i\\big) &amp; \\text{otherwise} \\end{cases} \\]\n<div class=\"callout example\">\n<p>W = 5; items (value, weight): 1: (3, 2), 2: (4, 3), 3: (5, 4), 4: (6, 5).</p>\n<table class=\"data\">\n<thead><tr><th>Items allowed</th><th>c = 0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead>\n<tbody>\n<tr><td>none</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>\n<tr><td>item 1</td><td>0</td><td>0</td><td>3</td><td>3</td><td>3</td><td>3</td></tr>\n<tr><td>items 1–2</td><td>0</td><td>0</td><td>3</td><td>4</td><td>4</td><td>7</td></tr>\n<tr><td>items 1–3</td><td>0</td><td>0</td><td>3</td><td>4</td><td>5</td><td>7</td></tr>\n<tr><td>items 1–4</td><td>0</td><td>0</td><td>3</td><td>4</td><td>5</td><td><strong>7</strong></td></tr>\n</tbody>\n</table>\n<p>One cell in detail: \\(K(2, 5) = \\max(K(1, 5),\\; K(1, 5 - 3) + 4) = \\max(3,\\; 3 + 4) = 7\\). The answer is 7 (items 1 and 2, weight 2 + 3 = 5). The table has \\((n + 1)(W + 1)\\) cells, each filled in constant time: \\(\\Theta(nW)\\). This is called pseudo-polynomial, because W can be exponentially large compared with the number of digits needed to write it.</p>\n</div>\n<h3>Longest common subsequence</h3>\n<p>A subsequence keeps the order of characters but may skip some: ACT is a subsequence of ACGT. Comparing two DNA fragments, or two versions of a clinical note, starts from their longest common subsequence (LCS). Let \\(L(i, j)\\) be the LCS length of the first i characters of X and the first j characters of Y:</p>\n\\[ L(i, j) = \\begin{cases} L(i-1, j-1) + 1 &amp; \\text{if } x_i = y_j \\\\ \\max\\big(L(i-1, j),\\; L(i, j-1)\\big) &amp; \\text{otherwise} \\end{cases} \\]\n<div class=\"callout example\">\n<p>X = ACGT (rows) and Y = AGCT (columns):</p>\n<table class=\"data\">\n<thead><tr><th></th><th>–</th><th>A</th><th>G</th><th>C</th><th>T</th></tr></thead>\n<tbody>\n<tr><td>–</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>\n<tr><td>A</td><td>0</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>\n<tr><td>C</td><td>0</td><td>1</td><td>1</td><td>2</td><td>2</td></tr>\n<tr><td>G</td><td>0</td><td>1</td><td>2</td><td>2</td><td>2</td></tr>\n<tr><td>T</td><td>0</td><td>1</td><td>2</td><td>2</td><td><strong>3</strong></td></tr>\n</tbody>\n</table>\n<p>LCS length 3 (ACT or AGT). An \\(m \\times n\\) table costs \\(\\Theta(mn)\\) time; trying all \\(2^m\\) subsequences of X would be exponential.</p>\n</div>\n<h3>Other dynamic programs to recognise</h3>\n<ul>\n<li><strong>All-pairs shortest paths (Floyd–Warshall)</strong>: allow intermediate vertices 1, 2, …, k one at a time: \\(d_k(i, j) = \\min\\big(d_{k-1}(i, j),\\; d_{k-1}(i, k) + d_{k-1}(k, j)\\big)\\), \\(\\Theta(V^3)\\). Bellman–Ford (one source, negative edges allowed) is also dynamic programming. Both are worked through in the lesson on shortest paths.</li>\n<li><strong>Matrix-chain order</strong>: the order of multiplication changes the cost. With \\(A_1\\) of size 10×30, \\(A_2\\) 30×5 and \\(A_3\\) 5×60, \\((A_1A_2)A_3\\) costs \\(10 \\cdot 30 \\cdot 5 + 10 \\cdot 5 \\cdot 60 = 4{,}500\\) scalar multiplications and \\(A_1(A_2A_3)\\) costs \\(30 \\cdot 5 \\cdot 60 + 10 \\cdot 30 \\cdot 60 = 27{,}000\\). A dynamic program over all split points finds the best order in \\(\\Theta(n^3)\\).</li>\n<li><strong>Longest increasing subsequence</strong>: a simple dynamic program takes \\(O(n^2)\\); combined with binary search it takes \\(O(n \\lg n)\\), which is optimal for comparison-based methods. For 3, 1, 4, 1, 5, 9, 2, 6 the length is 4 (for example 1, 4, 5, 9).</li>\n</ul>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>Divide and conquer versus dynamic programming: both use smaller subproblems; the difference is overlap. Merge sort's halves never repeat, so storing answers gains nothing; Fibonacci's subproblems repeat, so they should be stored.</li>\n<li>\"Greedy works here\" needs a reason: it is right for activity selection, Huffman coding and the fractional knapsack, wrong for the 0-1 knapsack and for some coin systems.</li>\n<li>Dijkstra, Prim and Kruskal are greedy; Floyd–Warshall and Bellman–Ford are dynamic programming.</li>\n<li>\\(\\Theta(nW)\\) for the knapsack is not polynomial in the size of the input; the 0-1 knapsack is NP-hard.</li>\n<li>Memoization (storing results) is not \"memorization\".</li>\n</ul>\n</div>\n\n<div class=\"widget\" data-widget=\"dp-table\" data-opts='{}'></div>\n<p><strong>Try it (4 minutes).</strong> If the lab offers the longest common subsequence, enter ACGT and AGCT and predict three cells before revealing them: row C, column C is 2; row G, column G is 2; the bottom-right cell is 3. If it offers the 0-1 knapsack, enter the four items above with W = 5 and check that the answer cell is 7 and that the trace-back picks items 1 and 2.</p>\n\n<details class=\"deep\"><summary>Go deeper: proving a greedy rule, and the O(n) fractional knapsack</summary>\n<p>Greedy rules are usually proved with an <strong>exchange argument</strong>: take any optimal solution that does not start with the greedy choice and swap the greedy choice in without making the solution worse. For activity selection, replace the first activity of an optimal schedule with the activity that finishes earliest; it ends no later, so everything after it still fits and the count is unchanged. Huffman's rule is proved the same way: the two rarest symbols can always be the two deepest siblings of an optimal tree.</p>\n<p>The fractional knapsack is usually taught with sorting by value per weight, \\(O(n \\lg n)\\). Sorting is not essential: find the median ratio in linear time, check whether all the items with a higher ratio fit, and continue with only the half that still matters. The work halves each round, \\(n + n/2 + n/4 + \\dots \\le 2n\\), so the best possible time is \\(O(n)\\).</p>\n</details>",
      "keyPoints": [
        "Divide and conquer: independent subproblems solved recursively and combined (merge sort, closest pair, counting inversions); cost from a recurrence such as T(n) = 2T(n/2) + n = Θ(n lg n).",
        "Greedy: one locally best, never-revisited choice per step; correct only with the greedy-choice property and optimal substructure.",
        "Greedy examples: activity selection (earliest finish first), Huffman coding, fractional knapsack (best value per weight), Dijkstra, Prim, Kruskal.",
        "Dynamic programming: optimal substructure plus overlapping subproblems; each subproblem solved once and stored (memoization top-down, tables bottom-up).",
        "0-1 knapsack: K(i, c) = max(K(i−1, c), K(i−1, c − wᵢ) + vᵢ), Θ(nW); greedy by ratio fails. Fractional knapsack: greedy, O(n lg n) with sorting, O(n) with linear-time selection.",
        "LCS: L(i, j) = L(i−1, j−1) + 1 on a match, otherwise max(L(i−1, j), L(i, j−1)); Θ(mn).",
        "Floyd–Warshall (Θ(V³)), Bellman–Ford, matrix-chain order and longest increasing subsequence (Θ(n lg n)) are dynamic programming."
      ],
      "videos": [
        {
          "id": "2Rr2tW9zvRg",
          "note": "Short introduction to divide and conquer: split, solve, combine."
        },
        {
          "id": "co4_ahEDCho",
          "note": "Huffman coding built step by step from symbol frequencies."
        },
        {
          "id": "vYquumk4nWw",
          "note": "What dynamic programming is, using Fibonacci and memoization."
        },
        {
          "id": "sSno9rV8Rhg",
          "note": "Longest common subsequence: the recurrence and the table filled by hand."
        },
        {
          "id": "ocZMDMZwhCY",
          "note": "Optional MIT lecture: dynamic programming for parenthesization, edit distance and the knapsack."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Which problem is solved optimally by a greedy algorithm?",
          "options": [
            "Fractional knapsack",
            "0-1 knapsack",
            "Longest common subsequence",
            "All-pairs shortest paths"
          ],
          "answer": 0,
          "explain": "Taking items by value per unit weight and splitting the last one is optimal when items can be split. The 0-1 knapsack, LCS and all-pairs shortest paths (Floyd–Warshall) need dynamic programming."
        },
        {
          "type": "numeric",
          "q": "Huffman coding is applied to symbol frequencies (per 100 symbols) A 50, B 20, C 15, D 10, E 5. How many bits does the encoded text use per 100 symbols?",
          "answer": 195,
          "tolerance": 0,
          "explain": "Merges: 5 + 10 = 15; 15 + 15 = 30; 20 + 30 = 50; 50 + 50 = 100. Code lengths A 1, B 2, C 3, D 4, E 4: \\(50 + 40 + 45 + 40 + 20 = 195\\) bits (a fixed 3-bit code would use 300)."
        },
        {
          "type": "tf",
          "q": "Taking whole items in order of value per unit weight always gives an optimal 0-1 knapsack.",
          "answer": false,
          "explain": "Counterexample: W = 50, items (60, 10), (100, 20), (120, 30). The ratio rule takes the first two (160) and the third no longer fits; the second and third together give 220."
        },
        {
          "type": "numeric",
          "q": "What is the length of the longest common subsequence of ABCBDAB and BDCABA?",
          "answer": 4,
          "tolerance": 0,
          "explain": "Filling the 7 × 6 table gives 4 in the bottom-right cell; BCBA, BCAB and BDAB are longest common subsequences."
        },
        {
          "type": "multi",
          "q": "Which of these algorithms are dynamic programming? (choose all that apply)",
          "options": [
            "Floyd–Warshall",
            "Bellman–Ford",
            "Dijkstra",
            "Kruskal"
          ],
          "answer": [
            0,
            1
          ],
          "explain": "Floyd–Warshall and Bellman–Ford build optimal paths from stored optimal sub-paths. Dijkstra and Kruskal make one irrevocable greedy choice at a time."
        },
        {
          "type": "mcq",
          "q": "Activities (start, finish): (1, 3), (2, 5), (4, 6), (6, 8), (5, 9), (8, 10); an activity may start when the previous one finishes. How many does the earliest-finish greedy rule schedule?",
          "options": [
            "4",
            "3",
            "5",
            "2"
          ],
          "answer": 0,
          "explain": "In order of finish time: (1, 3), then (4, 6), then (6, 8), then (8, 10). (2, 5) and (5, 9) overlap chosen activities."
        }
      ],
      "examQuestions": [
        "1402-064",
        "1403-065",
        "1404-069",
        "1404-063",
        "1402-070",
        "1402-066",
        "1404-065",
        "1402-069",
        "1404-070"
      ]
    },
    {
      "id": "m13-l09",
      "title": "Graphs: representations, BFS, DFS and topological order",
      "minutes": 45,
      "topics": [
        "DS-08",
        "GR-01",
        "GR-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Graph questions ask you to (1) run breadth-first or depth-first search by hand and give the order of visits (neighbours are usually taken in alphabetical order), (2) state the cost of a graph task for V vertices and E edges, very often \\(O(V + E)\\), and (3) recognise a property that one traversal can test: two-colourability, an Euler circuit, an order that respects dependencies. Essentials: an adjacency list takes \\(\\Theta(V + E)\\) memory and a matrix \\(\\Theta(V^2)\\); BFS uses a queue and visits vertices in rings of increasing distance; DFS goes as deep as it can and backtracks only at a dead end. Tiny example: from A with neighbours B and C, BFS visits B and C before any of their neighbours, while DFS visits B and then B's first unvisited neighbour before ever reaching C. Common trap: stopping a DFS at the first dead end instead of backtracking. Past questions: 1403-063 (DFS route on a drawn graph), 1402-051 (cost of making a graph Eulerian), 1402-054 (cost of 2- and 3-colouring), 1402-065 (finding an even cycle), 1404-053 (following a clinical decision tree). Lab, 4 minutes: run BFS and DFS on the example graph below.</p>\n</div>\n\n<h2>Vocabulary</h2>\n<p>A <span class=\"term\" data-term=\"Graph\">graph</span> \\(G = (V, E)\\) is a set of vertices (nodes) joined by edges. Edges may be <strong>directed</strong> (arrows: \"referral from A to B\") or <strong>undirected</strong> (lines: \"A and B were in contact\"), and may carry <strong>weights</strong> (distance, time, cost). The <strong>degree</strong> of a vertex is the number of edges touching it (in a directed graph: in-degree and out-degree). A <strong>path</strong> follows edges from vertex to vertex; a <strong>cycle</strong> is a path that returns to its start; a graph is <strong>connected</strong> if every vertex can reach every other; a directed graph with no cycle is a <strong>DAG</strong> (directed acyclic graph).</p>\n<div class=\"callout key\">\n<p>Each edge adds 1 to the degree of each of its two ends, so the degrees always add up to \\(2E\\). Degrees 3, 3, 2, 2, 2 mean \\(12/2 = 6\\) edges. A simple undirected graph has at most \\(V(V-1)/2\\) edges, so E can be as large as about \\(V^2\\) (a dense graph) or as small as V − 1 for a connected one.</p>\n</div>\n<div class=\"callout clinical\">\n<p>Contact tracing is a graph: patients are vertices and contacts are edges. \"Everyone within two contacts of the index case\" is exactly what breadth-first search computes. A care pathway whose steps depend on earlier steps is a DAG, and a valid schedule is a topological order of it.</p>\n</div>\n\n<h2>Storing a graph</h2>\n<p>An <span class=\"term\" data-term=\"Adjacency matrix\">adjacency matrix</span> is a V × V table with a 1 (or the weight) in row u, column v when the edge u–v exists. An <span class=\"term\" data-term=\"Adjacency list\">adjacency list</span> keeps, for each vertex, a list of its neighbours.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 220\" role=\"img\" aria-label=\"Example undirected graph: A joined to B and C; B joined to D and E; C joined to F; E joined to F\">\n<g stroke=\"currentColor\" stroke-width=\"2\">\n<line x1=\"90\" y1=\"110\" x2=\"230\" y2=\"50\"/><line x1=\"90\" y1=\"110\" x2=\"230\" y2=\"170\"/>\n<line x1=\"230\" y1=\"50\" x2=\"380\" y2=\"30\"/><line x1=\"230\" y1=\"50\" x2=\"380\" y2=\"110\"/>\n<line x1=\"230\" y1=\"170\" x2=\"380\" y2=\"190\"/><line x1=\"380\" y1=\"110\" x2=\"380\" y2=\"190\"/>\n</g>\n<g fill=\"var(--surface)\" stroke=\"var(--accent)\" stroke-width=\"2\">\n<circle cx=\"90\" cy=\"110\" r=\"18\"/><circle cx=\"230\" cy=\"50\" r=\"18\"/><circle cx=\"230\" cy=\"170\" r=\"18\"/>\n<circle cx=\"380\" cy=\"30\" r=\"18\"/><circle cx=\"380\" cy=\"110\" r=\"18\"/><circle cx=\"380\" cy=\"190\" r=\"18\"/>\n</g>\n<g fill=\"currentColor\" font-size=\"15\" text-anchor=\"middle\">\n<text x=\"90\" y=\"115\">A</text><text x=\"230\" y=\"55\">B</text><text x=\"230\" y=\"175\">C</text>\n<text x=\"380\" y=\"35\">D</text><text x=\"380\" y=\"115\">E</text><text x=\"380\" y=\"195\">F</text>\n</g>\n<g fill=\"currentColor\" font-size=\"14\">\n<text x=\"450\" y=\"45\">A: B, C</text><text x=\"450\" y=\"70\">B: A, D, E</text><text x=\"450\" y=\"95\">C: A, F</text>\n<text x=\"450\" y=\"120\">D: B</text><text x=\"450\" y=\"145\">E: B, F</text><text x=\"450\" y=\"170\">F: C, E</text>\n</g>\n</svg>\n<figcaption>The example graph used below, with its adjacency list on the right (neighbours in alphabetical order).</figcaption>\n</figure>\n<table class=\"data\">\n<thead><tr><th>Operation</th><th>Adjacency matrix</th><th>Adjacency list</th></tr></thead>\n<tbody>\n<tr><td>Memory</td><td>\\(\\Theta(V^2)\\)</td><td>\\(\\Theta(V + E)\\)</td></tr>\n<tr><td>Is u–v an edge?</td><td>\\(O(1)\\)</td><td>\\(O(\\text{degree of } u)\\)</td></tr>\n<tr><td>List the neighbours of u</td><td>\\(\\Theta(V)\\)</td><td>\\(O(\\text{degree of } u)\\)</td></tr>\n<tr><td>Visit the whole graph (BFS or DFS)</td><td>\\(\\Theta(V^2)\\)</td><td>\\(O(V + E)\\)</td></tr>\n<tr><td>Best for</td><td>dense graphs, quick edge tests</td><td>sparse graphs (most real networks)</td></tr>\n</tbody>\n</table>\n\n<h2>Breadth-first search</h2>\n<p><span class=\"term\" data-term=\"Breadth-first search\">Breadth-first search</span> (BFS) explores in rings: first the start, then all its neighbours, then all their unvisited neighbours, and so on. A <strong>queue</strong> (first in, first out) keeps the frontier in order. In an unweighted graph the ring number is the fewest edges from the start.</p>\n<div class=\"callout example\">\n<p><strong>BFS from A on the example graph</strong> (neighbours in alphabetical order).</p>\n<table class=\"data\">\n<thead><tr><th>Take from the queue</th><th>New neighbours added (distance)</th><th>Queue afterwards</th></tr></thead>\n<tbody>\n<tr><td>A</td><td>B (1), C (1)</td><td>B, C</td></tr>\n<tr><td>B</td><td>D (2), E (2); A already seen</td><td>C, D, E</td></tr>\n<tr><td>C</td><td>F (2)</td><td>D, E, F</td></tr>\n<tr><td>D</td><td>none</td><td>E, F</td></tr>\n<tr><td>E</td><td>none (B and F already seen)</td><td>F</td></tr>\n<tr><td>F</td><td>none</td><td>empty</td></tr>\n</tbody>\n</table>\n<p>Visit order A, B, C, D, E, F; distances B and C 1, D, E and F 2. Each vertex enters the queue once and each adjacency list is read once: \\(O(V + E)\\).</p>\n</div>\n\n<h2>Depth-first search</h2>\n<p><span class=\"term\" data-term=\"Depth-first search\">Depth-first search</span> (DFS) follows one path as deep as it can, and only at a dead end (no unvisited neighbour) backs up to the most recent vertex that still has an unvisited neighbour. Recursion, or an explicit stack, remembers the way back.</p>\n<pre class=\"code\"><code class=\"lang-python\">def dfs(u):\n    visited.add(u)\n    print(u)                       # the visit order\n    for v in sorted(graph[u]):     # neighbours in alphabetical order\n        if v not in visited:\n            dfs(v)                 # go deeper before trying u's next neighbour</code></pre>\n<div class=\"callout example\">\n<p><strong>DFS from A on the example graph.</strong> A → B (A's first neighbour) → D (B's first unvisited neighbour). D is a dead end, so back up to B → E → F → C (F's unvisited neighbour). Every neighbour of C, F, E and B is now visited, so the search backs up to A, whose other neighbour C is already visited, and stops.</p>\n<p>Visit order A, B, D, E, F, C. Note that C, a direct neighbour of A, is reached last, through F: DFS commits to depth first.</p>\n</div>\n<p>DFS also costs \\(O(V + E)\\) with adjacency lists. It is the engine behind cycle detection, connected components, topological order and maze-like searches. Following a clinical decision tree from the root to a diagnosis is the simplest depth-first descent: at each question exactly one branch is taken, so the cost is the height of the tree, not its size.</p>\n\n<h2>Tests that one traversal answers</h2>\n<ul>\n<li><strong>Two-colouring</strong>. Colour the start red, its neighbours blue, their neighbours red, and so on, during a BFS. If an edge ever joins two vertices of the same colour, the graph has an odd cycle and cannot be two-coloured; otherwise it is <span class=\"term\" data-term=\"Bipartite graph\">bipartite</span>. Cost \\(O(V + E)\\). A 4-cycle is bipartite, a triangle is not, every tree is. Three colours are a different story: deciding three-colourability is NP-complete (see the lesson on NP-completeness).</li>\n<li><strong>Euler circuit</strong> (a closed walk using every edge exactly once). It exists exactly when the graph is connected (ignoring isolated vertices) and every vertex has even degree; an Euler path that is not closed needs exactly two odd-degree vertices, its two ends. Example: the square A–B–C–D–A plus the diagonal A–C has degrees A 3, B 2, C 3, D 2, so it has an Euler path from A to C but no circuit; one extra edge between A and C makes every degree even. Counting degrees and checking connectivity takes \\(O(V + E)\\).</li>\n<li><strong>Connected components</strong>: start a new BFS or DFS from any vertex not yet visited; each start finds one component.</li>\n</ul>\n\n<h2>Topological order</h2>\n<p>A <span class=\"term\" data-term=\"Topological sort\">topological sort</span> lists the vertices of a DAG so that every edge points forward: each step comes after everything it depends on. Kahn's algorithm repeatedly outputs a vertex with no remaining incoming edges and deletes its outgoing edges. If vertices remain but none has in-degree 0, there is a cycle and no valid order exists.</p>\n<div class=\"callout example\">\n<p>Dependencies: consent → anaesthesia, fasting → anaesthesia, anaesthesia → incision, incision → closure. In-degree 0 at the start: consent and fasting (take them alphabetically). Removing both frees anaesthesia, then incision, then closure. Order: consent, fasting, anaesthesia, incision, closure. \"Fasting, consent, …\" is equally valid: a DAG usually has several topological orders.</p>\n</div>\n<p>Kahn's algorithm, or DFS listing vertices in reverse order of finishing, takes \\(O(V + E)\\).</p>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>The visit order depends on the order in which neighbours are taken; exams usually mean alphabetical (or numerical) order. Read arrow directions carefully in directed figures.</li>\n<li>DFS backtracks: when it reaches a dead end it continues from the most recent vertex with an unvisited neighbour; it does not stop.</li>\n<li>BFS gives shortest paths only when every edge counts the same; weighted graphs need Dijkstra (next lesson).</li>\n<li>With an adjacency matrix a traversal costs \\(\\Theta(V^2)\\), not \\(O(V + E)\\).</li>\n<li>\\(O(V + E)\\) cannot be shortened to \\(O(E)\\) unless the graph is connected (then \\(E \\ge V - 1\\)); isolated vertices still have to be visited.</li>\n</ul>\n</div>\n\n<div class=\"widget\" data-widget=\"graph-algos\" data-opts='{}'></div>\n<p><strong>Try it (4 minutes).</strong> Enter the example graph (A–B, A–C, B–D, B–E, C–F, E–F) and run BFS from A: the order should be A, B, C, D, E, F, with D, E and F at distance 2. Then run DFS from A: A, B, D, E, F, C. If the lab takes neighbours in a different order, predict its sequence first and check that every vertex is still visited exactly once.</p>\n\n<details class=\"deep\"><summary>Go deeper: DFS edge types, strongly connected components and cycles of a given parity</summary>\n<p>During DFS every edge is a tree edge (it discovers a new vertex) or, in an undirected graph, a back edge to an ancestor; a back edge means a cycle. In a directed graph, the strongly connected components (groups in which every vertex reaches every other) are found with two DFS passes (Kosaraju) or one (Tarjan), both \\(O(V + E)\\). Cycles of a given parity also come from one traversal: an odd cycle exists exactly when the graph is not bipartite. An even cycle can be found in linear time too, from the cycles that the non-tree edges of a single spanning tree close (two odd cycles that overlap along a path always contain an even cycle).</p>\n</details>",
      "keyPoints": [
        "A graph has V vertices and E edges, directed or undirected, possibly weighted; the degrees add up to 2E.",
        "Adjacency list: Θ(V + E) memory, traversal O(V + E). Adjacency matrix: Θ(V²) memory, O(1) edge test, traversal Θ(V²).",
        "BFS uses a queue and visits vertices in rings of distance; in an unweighted graph it gives the fewest edges from the start.",
        "DFS (recursion or a stack) goes as deep as possible and backtracks only at a dead end; the visit order depends on the neighbour order, usually alphabetical in exams.",
        "Bipartite (2-colourable) exactly when there is no odd cycle: one BFS, O(V + E). Three-colouring is NP-complete.",
        "Euler circuit: connected and every degree even; Euler path: exactly two odd-degree vertices; checking costs O(V + E).",
        "A topological order exists only for a DAG; Kahn’s algorithm repeatedly removes a vertex with in-degree 0, O(V + E)."
      ],
      "videos": [
        {
          "id": "eQA-m22wjTQ",
          "note": "Graph vocabulary: directed, undirected, weighted, trees and DAGs."
        },
        {
          "id": "k1wraWzqtvQ",
          "note": "Building an adjacency list and comparing it with a matrix."
        },
        {
          "id": "pcKY4hjDrxk",
          "note": "BFS and DFS traced by hand, with the queue and the stack."
        },
        {
          "id": "eL-KzMXSXXI",
          "note": "Topological ordering of a DAG."
        },
        {
          "id": "s-CYnVz-uh4",
          "note": "Optional MIT lecture: BFS and shortest paths in unweighted graphs."
        },
        {
          "id": "AfSk24UTFS8",
          "note": "Optional MIT lecture: DFS, edge types and topological sort."
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Undirected graph with edges A–B, A–C, B–D, C–D, D–E. In what order does BFS from A visit the vertices (neighbours in alphabetical order)?",
          "options": [
            "A, B, C, D, E",
            "A, B, D, C, E",
            "A, B, D, E, C",
            "A, C, D, B, E"
          ],
          "answer": 0,
          "explain": "A's neighbours B and C come first (distance 1); then D (distance 2, discovered from B); then E (distance 3). Option 2 is the DFS order."
        },
        {
          "type": "tf",
          "q": "On the same graph, DFS from A (neighbours in alphabetical order) visits C before E.",
          "answer": true,
          "explain": "A → B → D; at D the first unvisited neighbour is C, so C is visited; C is then a dead end, the search backs up to D and visits E. Order A, B, D, C, E."
        },
        {
          "type": "numeric",
          "q": "A simple undirected graph has vertex degrees 3, 3, 2, 2 and 2. How many edges does it have?",
          "answer": 6,
          "tolerance": 0,
          "explain": "The degrees add up to twice the number of edges: \\(3 + 3 + 2 + 2 + 2 = 12 = 2E\\), so \\(E = 6\\)."
        },
        {
          "type": "mcq",
          "q": "How much memory does an adjacency list need for a graph with V vertices and E edges?",
          "options": [
            "\\(\\Theta(V + E)\\)",
            "\\(\\Theta(V^2)\\)",
            "\\(\\Theta(E^2)\\)",
            "\\(\\Theta(VE)\\)"
          ],
          "answer": 0,
          "explain": "One list head per vertex plus one entry per edge end (two per undirected edge). \\(\\Theta(V^2)\\) is the adjacency matrix."
        },
        {
          "type": "multi",
          "q": "Which graphs can be coloured with two colours so that no edge joins two vertices of the same colour? (choose all that apply)",
          "options": [
            "A cycle of 4 vertices",
            "A triangle",
            "Any tree",
            "A cycle of 5 vertices"
          ],
          "answer": [
            0,
            2
          ],
          "explain": "A graph is two-colourable exactly when it has no odd cycle. A 4-cycle is even and a tree has no cycle at all; the triangle and the 5-cycle are odd."
        },
        {
          "type": "mcq",
          "q": "Tasks: blood test → diagnosis, scan → diagnosis, diagnosis → treatment (each arrow means \"must come before\"). Which order is valid?",
          "options": [
            "scan, blood test, diagnosis, treatment",
            "blood test, diagnosis, scan, treatment",
            "diagnosis, blood test, scan, treatment",
            "treatment, diagnosis, scan, blood test"
          ],
          "answer": 0,
          "explain": "Both tests must precede the diagnosis, which must precede treatment; the two tests may come in either order. The other options put a test after the diagnosis or reverse the arrows."
        }
      ],
      "examQuestions": [
        "1403-063",
        "1402-051",
        "1402-054",
        "1402-065",
        "1404-053"
      ]
    },
    {
      "id": "m13-l10",
      "title": "Shortest paths and minimum spanning trees",
      "minutes": 55,
      "topics": [
        "GR-03",
        "GR-04"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Minimum-spanning-tree questions ask which edge is in (or not in) the MST of a drawn graph, which statement about MSTs is false, how fast Prim's or Kruskal's algorithm runs with a given data structure, and how to update an MST after a change. Shortest-path questions ask which algorithm suits which weights and what it costs. Essentials: an MST has \\(V - 1\\) edges and no cycle; Kruskal adds edges from lightest to heaviest, skipping any that closes a cycle; Prim grows one tree by its cheapest outgoing edge; Dijkstra needs non-negative weights; Bellman–Ford handles negative edges in \\(O(VE)\\); Floyd–Warshall finds all pairs in \\(\\Theta(V^3)\\). Tiny example: in a triangle with weights 1, 2 and 3 the MST keeps 1 and 2 and drops the heaviest edge of the cycle. Common trap: a minimum spanning tree is not a shortest-path tree. Past questions: 1404-064 (an edge not in a drawn MST), 1404-052 (a false MST statement), 1404-066 (negative weights with Kruskal and Dijkstra), 1403-067 (Prim with a Fibonacci heap), 1402-059 and 1402-060 (updating an MST), 1402-063 (which costs are \\(O(n \\lg n)\\)), 1402-066 (the paradigm of all-pairs shortest paths). Lab, 5 minutes: run Kruskal, Prim and Dijkstra on the example graph.</p>\n</div>\n\n<h2>Spanning trees and two rules that decide them</h2>\n<p>A spanning tree of a connected graph keeps all V vertices and just enough edges to connect them: exactly \\(V - 1\\) edges and no cycle. A <span class=\"term\" data-term=\"Minimum spanning tree\">minimum spanning tree</span> (MST) is a spanning tree with the smallest total weight: the cheapest way to cable every clinic in a network to every other, directly or indirectly.</p>\n<div class=\"callout key\">\n<p><strong>Cut rule</strong>: split the vertices into two groups; the lightest edge crossing between the groups belongs to an MST. <strong>Cycle rule</strong>: the heaviest edge on any cycle does not (when weights are distinct). Every MST algorithm is these two rules applied in some order. With all weights distinct, the MST is unique.</p>\n</div>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 230\" role=\"img\" aria-label=\"Example weighted graph on vertices A to F. Edges: A–B 4, A–C 2, B–C 1, B–D 5, C–D 8, C–E 10, D–E 2, D–F 6, E–F 3. The minimum spanning tree edges B–C, A–C, D–E, E–F and B–D are highlighted, total weight 13\">\n<g stroke=\"currentColor\" stroke-width=\"1.5\" opacity=\"0.5\">\n<line x1=\"70\" y1=\"115\" x2=\"220\" y2=\"40\"/><line x1=\"220\" y1=\"190\" x2=\"380\" y2=\"40\"/>\n<line x1=\"220\" y1=\"190\" x2=\"380\" y2=\"190\"/><line x1=\"380\" y1=\"40\" x2=\"530\" y2=\"115\"/>\n</g>\n<g stroke=\"var(--accent)\" stroke-width=\"5\">\n<line x1=\"70\" y1=\"115\" x2=\"220\" y2=\"190\"/><line x1=\"220\" y1=\"40\" x2=\"220\" y2=\"190\"/>\n<line x1=\"220\" y1=\"40\" x2=\"380\" y2=\"40\"/><line x1=\"380\" y1=\"40\" x2=\"380\" y2=\"190\"/>\n<line x1=\"380\" y1=\"190\" x2=\"530\" y2=\"115\"/>\n</g>\n<g fill=\"var(--surface)\" stroke=\"currentColor\" stroke-width=\"2\">\n<circle cx=\"70\" cy=\"115\" r=\"18\"/><circle cx=\"220\" cy=\"40\" r=\"18\"/><circle cx=\"220\" cy=\"190\" r=\"18\"/>\n<circle cx=\"380\" cy=\"40\" r=\"18\"/><circle cx=\"380\" cy=\"190\" r=\"18\"/><circle cx=\"530\" cy=\"115\" r=\"18\"/>\n</g>\n<g fill=\"currentColor\" font-size=\"15\" text-anchor=\"middle\">\n<text x=\"70\" y=\"120\">A</text><text x=\"220\" y=\"45\">B</text><text x=\"220\" y=\"195\">C</text>\n<text x=\"380\" y=\"45\">D</text><text x=\"380\" y=\"195\">E</text><text x=\"530\" y=\"120\">F</text>\n</g>\n<g fill=\"currentColor\" font-size=\"14\" text-anchor=\"middle\">\n<text x=\"132\" y=\"68\">4</text><text x=\"132\" y=\"172\">2</text><text x=\"234\" y=\"120\">1</text><text x=\"300\" y=\"30\">5</text>\n<text x=\"292\" y=\"108\">8</text><text x=\"300\" y=\"210\">10</text><text x=\"394\" y=\"120\">2</text><text x=\"466\" y=\"68\">6</text><text x=\"466\" y=\"172\">3</text>\n</g>\n<g fill=\"var(--accent)\" font-size=\"13\"><text x=\"560\" y=\"200\">MST = 13</text></g>\n</svg>\n<figcaption>Thick edges form the minimum spanning tree (1 + 2 + 2 + 3 + 5 = 13). Thin edges are left out: each is the heaviest edge of some cycle.</figcaption>\n</figure>\n\n<h2>Kruskal's algorithm</h2>\n<p><span class=\"term\" data-term=\"Kruskal's algorithm\">Kruskal's algorithm</span> sorts all edges by weight and adds them from lightest to heaviest, skipping any edge whose two ends are already connected (it would close a cycle). A union–find structure answers \"already connected?\" almost instantly.</p>\n<div class=\"callout example\">\n<table class=\"data\">\n<thead><tr><th>Edge (weight)</th><th>Decision</th><th>Reason</th></tr></thead>\n<tbody>\n<tr><td>B–C (1)</td><td>add</td><td>joins two separate vertices</td></tr>\n<tr><td>A–C (2)</td><td>add</td><td></td></tr>\n<tr><td>D–E (2)</td><td>add</td><td></td></tr>\n<tr><td>E–F (3)</td><td>add</td><td></td></tr>\n<tr><td>A–B (4)</td><td>skip</td><td>A and B already connected through C</td></tr>\n<tr><td>B–D (5)</td><td>add</td><td>joins the groups {A, B, C} and {D, E, F}; 5 edges = V − 1, done</td></tr>\n<tr><td>D–F (6), C–D (8), C–E (10)</td><td>skip</td><td>each would close a cycle</td></tr>\n</tbody>\n</table>\n<p>Total weight \\(1 + 2 + 2 + 3 + 5 = 13\\). Edges of equal weight (A–C and D–E) may be taken in either order; the total does not change.</p>\n</div>\n<p>Cost: sorting dominates, \\(O(E \\lg E) = O(E \\lg V)\\) (because \\(E \\le V^2\\), \\(\\lg E \\le 2 \\lg V\\)).</p>\n\n<h2>Prim's algorithm</h2>\n<p><span class=\"term\" data-term=\"Prim's algorithm\">Prim's algorithm</span> grows a single tree from a start vertex, each time adding the cheapest edge that leaves the tree.</p>\n<div class=\"callout example\">\n<table class=\"data\">\n<thead><tr><th>Tree so far</th><th>Edges leaving the tree</th><th>Cheapest, added</th></tr></thead>\n<tbody>\n<tr><td>A</td><td>A–B 4, A–C 2</td><td>A–C (2)</td></tr>\n<tr><td>A, C</td><td>A–B 4, C–B 1, C–D 8, C–E 10</td><td>C–B (1)</td></tr>\n<tr><td>A, B, C</td><td>B–D 5, C–D 8, C–E 10</td><td>B–D (5)</td></tr>\n<tr><td>A, B, C, D</td><td>D–E 2, D–F 6, C–E 10</td><td>D–E (2)</td></tr>\n<tr><td>A, B, C, D, E</td><td>E–F 3, D–F 6</td><td>E–F (3)</td></tr>\n</tbody>\n</table>\n<p>The same tree, total 13, found in a different order.</p>\n</div>\n<p>Prim's cost depends on how the cheapest leaving edge is found: \\(O(V^2)\\) with a plain array (best for dense graphs), \\(O(E \\lg V)\\) with a binary heap, and \\(O(E + V \\lg V)\\) with a Fibonacci heap (V extract-min operations at \\(O(\\lg V)\\) each, and up to E decrease-key operations at \\(O(1)\\) each, amortised).</p>\n\n<h2>Keeping an MST up to date</h2>\n<ul>\n<li><strong>An edge outside the tree becomes lighter.</strong> Add it to the tree: this closes exactly one cycle (the tree path between its ends plus the edge). Remove the heaviest edge on that cycle. Finding the tree path is a DFS in the tree, \\(O(V)\\), far cheaper than recomputing. Example: if C–D drops from 8 to 3, the tree path from C to D is C–B–D; the cycle C–B–D–C has weights 1, 5 and 3, so B–D (5) leaves and C–D joins: new total \\(13 - 5 + 3 = 11\\).</li>\n<li><strong>An edge inside the tree becomes lighter.</strong> Nothing changes.</li>\n<li><strong>A new vertex arrives with edges to many old vertices.</strong> Any old edge that was not in the tree is still the heaviest edge of a cycle, so the new MST uses only the old tree's edges plus the new ones: about 2V edges instead of E, which an MST algorithm (or a single DFS-based pass) handles quickly.</li>\n</ul>\n\n<h2>Shortest paths from one source</h2>\n<p>All single-source methods repeat one operation, <span class=\"term\" data-term=\"Relaxation\">relaxation</span>: if going through u gives a shorter route to v, that is \\(d[u] + w(u, v) \\lt d[v]\\), then set \\(d[v] = d[u] + w(u, v)\\).</p>\n<p><span class=\"term\" data-term=\"Dijkstra's algorithm\">Dijkstra's algorithm</span> is greedy: it repeatedly takes the unvisited vertex with the smallest tentative distance, declares that distance final, and relaxes its edges. This is safe only when no edge weight is negative.</p>\n<div class=\"callout example\">\n<p><strong>Dijkstra from A on the example graph.</strong></p>\n<table class=\"data\">\n<thead><tr><th>Finalise (distance)</th><th>Relaxations that improve a distance</th></tr></thead>\n<tbody>\n<tr><td>A (0)</td><td>B = 4, C = 2</td></tr>\n<tr><td>C (2)</td><td>B = 2 + 1 = 3, D = 2 + 8 = 10, E = 2 + 10 = 12</td></tr>\n<tr><td>B (3)</td><td>D = 3 + 5 = 8</td></tr>\n<tr><td>D (8)</td><td>E = 8 + 2 = 10, F = 8 + 6 = 14</td></tr>\n<tr><td>E (10)</td><td>F = 10 + 3 = 13</td></tr>\n<tr><td>F (13)</td><td>none</td></tr>\n</tbody>\n</table>\n<p>Distances from A: B 3, C 2, D 8, E 10, F 13.</p>\n</div>\n<p>Dijkstra costs the same as Prim: \\(O(V^2)\\) with an array, \\(O((V + E)\\lg V)\\) with a binary heap, \\(O(E + V \\lg V)\\) with a Fibonacci heap.</p>\n<h3>Negative edges: Bellman–Ford</h3>\n<p>Take S → A with weight 1, S → B with weight 3 and B → A with weight −3. Dijkstra finalises A at distance 1 before it looks at B, but the route S → B → A costs \\(3 - 3 = 0\\). The <span class=\"term\" data-term=\"Bellman–Ford algorithm\">Bellman–Ford algorithm</span> instead relaxes every edge, \\(V - 1\\) times over (a shortest path has at most \\(V - 1\\) edges); here it finds A = 0 and B = 3. Cost \\(O(VE)\\). If one more round still improves a distance, the graph has a negative cycle and shortest paths are undefined. Bellman–Ford is dynamic programming.</p>\n\n<h2>All pairs: Floyd–Warshall</h2>\n<p>The <span class=\"term\" data-term=\"Floyd–Warshall algorithm\">Floyd–Warshall algorithm</span> computes the distance between every pair of vertices by allowing intermediate vertices one at a time: \\(d_k(i, j) = \\min\\big(d_{k-1}(i, j),\\; d_{k-1}(i, k) + d_{k-1}(k, j)\\big)\\). Example: with edges 1 → 2 of weight 4, 2 → 3 of weight 1 and 1 → 3 of weight 7, allowing vertex 2 as a stop improves \\(d(1, 3)\\) from 7 to \\(4 + 1 = 5\\). Three nested loops over the vertices: \\(\\Theta(V^3)\\) time, \\(\\Theta(V^2)\\) memory. Negative edges are allowed (negative cycles are not). For sparse graphs with non-negative weights, running Dijkstra from every vertex is faster.</p>\n\n<table class=\"data\">\n<thead><tr><th>Problem</th><th>Algorithm</th><th>Weights allowed</th><th>Cost</th><th>Paradigm</th></tr></thead>\n<tbody>\n<tr><td>MST</td><td>Kruskal</td><td>any</td><td>\\(O(E \\lg V)\\)</td><td>greedy</td></tr>\n<tr><td>MST</td><td>Prim</td><td>any</td><td>\\(O(V^2)\\), \\(O(E \\lg V)\\), \\(O(E + V \\lg V)\\)</td><td>greedy</td></tr>\n<tr><td>One source</td><td>BFS</td><td>none (unweighted)</td><td>\\(O(V + E)\\)</td><td>traversal</td></tr>\n<tr><td>One source</td><td>Dijkstra</td><td>non-negative</td><td>\\(O(V^2)\\), \\(O((V + E) \\lg V)\\), \\(O(E + V \\lg V)\\)</td><td>greedy</td></tr>\n<tr><td>One source</td><td>Bellman–Ford</td><td>negative allowed; detects negative cycles</td><td>\\(O(VE)\\)</td><td>dynamic programming</td></tr>\n<tr><td>All pairs</td><td>Floyd–Warshall</td><td>negative allowed, no negative cycle</td><td>\\(\\Theta(V^3)\\)</td><td>dynamic programming</td></tr>\n</tbody>\n</table>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>A minimum spanning tree is not a shortest-path tree. Triangle A–B 2, B–C 2, A–C 3: the MST is {A–B, B–C} (total 4), but the shortest route from A to C is the direct edge (3), not A–B–C (4).</li>\n<li>MST algorithms only compare weights, so negative weights are fine (adding a constant to every weight changes no comparison). Dijkstra is a shortest-path algorithm, not an MST algorithm, and fails with negative edges.</li>\n<li>The heaviest edge of the whole graph can be in the MST when it is a bridge (the only link to some vertex). What the MST never contains is the unique heaviest edge of a cycle.</li>\n<li>\"Is it \\(O(n \\lg n)\\)?\" for a graph algorithm depends on E: with n vertices a dense graph has about \\(n^2\\) edges, so \\(O(V + E)\\) or \\(O(E \\lg V)\\) is not \\(O(n \\lg n)\\) in general.</li>\n</ul>\n</div>\n\n<div class=\"widget\" data-widget=\"graph-algos\" data-opts='{}'></div>\n<p><strong>Try it (5 minutes).</strong> Enter the weighted example graph (A–B 4, A–C 2, B–C 1, B–D 5, C–D 8, C–E 10, D–E 2, D–F 6, E–F 3). Run Kruskal: it accepts B–C, A–C, D–E, E–F, B–D and rejects the rest, total 13. Run Prim from A: A–C, C–B, B–D, D–E, E–F. Run Dijkstra from A: B 3, C 2, D 8, E 10, F 13. Then change C–D to 3 and run Kruskal again: total 11, with C–D replacing B–D.</p>\n\n<details class=\"deep\"><summary>Go deeper: why the cut rule holds, and why Dijkstra needs non-negative weights</summary>\n<p>Cut rule, by exchange: suppose an MST T avoids the lightest edge e crossing some cut. Adding e to T closes a cycle, and that cycle must cross the cut a second time through some edge f at least as heavy as e. Swapping f for e gives a spanning tree no heavier than T, so a minimum tree containing e exists. Dijkstra's greedy step assumes that a distance, once smallest among the unvisited vertices, cannot later be improved; any later route has to pass through vertices that are already at least as far away, and only a negative edge could bring the total back down. Johnson's algorithm handles negative edges for all pairs by re-weighting the graph once with Bellman–Ford, then running Dijkstra from every vertex.</p>\n</details>",
      "keyPoints": [
        "A spanning tree connects all V vertices with V − 1 edges and no cycle; the MST has the least total weight and is unique when all weights are distinct.",
        "Cut rule: the lightest edge crossing a cut is in an MST. Cycle rule: the heaviest edge of a cycle is not (distinct weights).",
        "Kruskal: edges from lightest to heaviest, skipping any that closes a cycle (union–find); O(E lg V).",
        "Prim: grow one tree by its cheapest leaving edge; O(V²) with an array, O(E lg V) with a binary heap, O(E + V lg V) with a Fibonacci heap.",
        "MST algorithms accept negative weights; the MST can contain the graph’s heaviest edge if it is a bridge. A lighter non-tree edge: add it and drop the heaviest edge on its cycle, O(V).",
        "Dijkstra (non-negative weights only): finalise the closest unvisited vertex, relax its edges; same costs as Prim.",
        "Bellman–Ford relaxes every edge V − 1 times, O(VE), allows negative edges and detects negative cycles; Floyd–Warshall gives all pairs in Θ(V³). Both are dynamic programming.",
        "An MST is not a shortest-path tree: it minimises the total weight of the tree, not the distance from one vertex."
      ],
      "videos": [
        {
          "id": "4ZlRH0eK-qQ",
          "note": "Prim and Kruskal building minimum spanning trees step by step."
        },
        {
          "id": "XB4MIexjvY0",
          "note": "Dijkstra traced on a small graph, with relaxation."
        },
        {
          "id": "FtN3BYH2Zes",
          "note": "Bellman–Ford: repeated relaxation and negative edges."
        },
        {
          "id": "oNI0rf2P9gE",
          "note": "Floyd–Warshall: all-pairs distances filled table by table."
        },
        {
          "id": "tKwnms5iRBU",
          "note": "Optional MIT lecture: why the greedy MST algorithms are correct."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Edges P–Q 1, Q–R 2, P–R 3, R–S 4, Q–S 5. What is the total weight of the minimum spanning tree?",
          "answer": 7,
          "tolerance": 0,
          "explain": "Kruskal: P–Q (1) and Q–R (2) are added; P–R (3) would close the cycle P–Q–R; R–S (4) is added. Three edges for four vertices: \\(1 + 2 + 4 = 7\\)."
        },
        {
          "type": "mcq",
          "q": "Directed edges S → A (4), S → B (1), B → A (2), A → C (1), B → C (5). What is the shortest distance from S to C?",
          "options": [
            "4",
            "5",
            "6",
            "3"
          ],
          "answer": 0,
          "explain": "Dijkstra finalises S (0), B (1), then A via B (1 + 2 = 3, better than 4), then C via A (3 + 1 = 4, better than 1 + 5 = 6)."
        },
        {
          "type": "tf",
          "q": "Kruskal's algorithm still finds a minimum spanning tree when some edge weights are negative.",
          "answer": true,
          "explain": "Kruskal only compares weights to sort them; negative values sort like any others. Adding a constant to every weight would not change which tree is minimal."
        },
        {
          "type": "mcq",
          "q": "What is the running time of Prim's algorithm with a binary heap?",
          "options": [
            "\\(O(E \\lg V)\\)",
            "\\(O(V^3)\\)",
            "\\(O(V + E)\\)",
            "\\(O(VE)\\)"
          ],
          "answer": 0,
          "explain": "Up to E heap updates and V extractions, each \\(O(\\lg V)\\). \\(O(VE)\\) is Bellman–Ford and \\(O(V^3)\\) Floyd–Warshall; \\(O(V + E)\\) is a plain traversal."
        },
        {
          "type": "multi",
          "q": "Which algorithms give correct shortest paths when some edge weights are negative (but there is no negative cycle)? (choose all that apply)",
          "options": [
            "Bellman–Ford",
            "Floyd–Warshall",
            "Dijkstra",
            "Breadth-first search"
          ],
          "answer": [
            0,
            1
          ],
          "explain": "Both dynamic-programming methods allow negative edges. Dijkstra may finalise a vertex too early, and BFS ignores weights altogether."
        },
        {
          "type": "mcq",
          "q": "In a connected graph with all edge weights distinct, which edge is certainly <em>not</em> in the minimum spanning tree?",
          "options": [
            "The heaviest edge of any cycle",
            "The lightest edge of the whole graph",
            "An edge that is the only link to some vertex",
            "The lightest edge leaving vertex A"
          ],
          "answer": 0,
          "explain": "Cycle rule. The lightest edge of the graph and the lightest edge leaving any vertex are always in the MST (cut rule), and a bridge must be in every spanning tree."
        }
      ],
      "examQuestions": [
        "1404-052",
        "1404-064",
        "1404-066",
        "1403-067",
        "1402-059",
        "1402-060",
        "1402-063",
        "1402-066"
      ]
    },
    {
      "id": "m13-l11",
      "title": "Network flow, NP-completeness and approximation",
      "minutes": 50,
      "topics": [
        "GR-05",
        "ALG-A14"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Two topics share this lesson. <strong>Network flow</strong>: compute the maximum flow of a small drawn network, or judge statements about flows; the tool is the max-flow min-cut theorem. <strong>Hard problems</strong>: definitions of P, NP, NP-hard and NP-complete, which problems belong where, and approximation algorithms with their guaranteed ratios. Essentials: the maximum flow equals the capacity of a minimum cut; augmenting paths increase the flow until none is left; NP means a proposed answer can be <em>checked</em> in polynomial time; an approximation ratio is a worst-case guarantee. Tiny example: a pipeline s → a → t with capacities 4 and 3 carries at most 3, its bottleneck. Common traps: reading NP as \"not polynomial\", and confusing NP-hard with NP-complete. Past questions: 1403-068 (maximum flow of a drawn network), 1402-068 (statements about flows), 1404-067 (the definition of NP), 1403-069 (the ratio of a vertex-cover algorithm), 1403-070 (limits on approximating bin packing); 1402-054 (cost of 2- and 3-colouring) also starts in the graphs lesson.</p>\n</div>\n\n<h2>Flow networks</h2>\n<p>A <span class=\"term\" data-term=\"Flow network\">flow network</span> is a directed graph whose edges have <strong>capacities</strong>, with a source s and a sink t. A flow assigns each edge an amount that (1) never exceeds its capacity and (2) is conserved: at every vertex other than s and t, what flows in flows out. The value of the flow is the net amount leaving s.</p>\n<div class=\"callout clinical\">\n<p>Patient flow through an emergency department is a flow network: arrivals → triage → assessment bays → beds or discharge, each stage with a capacity per hour. The department's maximum throughput is set not by its biggest stage but by the narrowest set of stages that every patient must pass through: a minimum cut.</p>\n</div>\n\n<h2>Augmenting paths and the residual graph</h2>\n<p>The Ford–Fulkerson method: while there is a path from s to t along which more flow can be pushed, push as much as its tightest edge (the bottleneck) allows. \"More flow can be pushed\" is judged in the <span class=\"term\" data-term=\"Residual graph\">residual graph</span>: each edge with spare capacity, plus a backward edge for every edge already carrying flow, so that a later path can cancel (reroute) earlier flow.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 220\" role=\"img\" aria-label=\"Flow network: s to a capacity 10, s to b capacity 5, a to b capacity 15, a to t capacity 5, b to t capacity 10\">\n<defs><marker id=\"m13l11arrow\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n<g stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#m13l11arrow)\">\n<line x1=\"108\" y1=\"104\" x2=\"292\" y2=\"48\"/><line x1=\"108\" y1=\"118\" x2=\"292\" y2=\"172\"/>\n<line x1=\"310\" y1=\"60\" x2=\"310\" y2=\"160\"/>\n<line x1=\"328\" y1=\"48\" x2=\"512\" y2=\"104\"/><line x1=\"328\" y1=\"172\" x2=\"512\" y2=\"118\"/>\n</g>\n<g fill=\"var(--surface)\" stroke=\"var(--accent)\" stroke-width=\"2\">\n<circle cx=\"90\" cy=\"110\" r=\"18\"/><circle cx=\"310\" cy=\"42\" r=\"18\"/><circle cx=\"310\" cy=\"178\" r=\"18\"/><circle cx=\"530\" cy=\"110\" r=\"18\"/>\n</g>\n<g fill=\"currentColor\" font-size=\"15\" text-anchor=\"middle\">\n<text x=\"90\" y=\"115\">s</text><text x=\"310\" y=\"47\">a</text><text x=\"310\" y=\"183\">b</text><text x=\"530\" y=\"115\">t</text>\n</g>\n<g fill=\"currentColor\" font-size=\"14\" text-anchor=\"middle\">\n<text x=\"190\" y=\"62\">10</text><text x=\"190\" y=\"165\">5</text><text x=\"328\" y=\"114\">15</text><text x=\"430\" y=\"62\">5</text><text x=\"430\" y=\"165\">10</text>\n</g>\n</svg>\n<figcaption>Capacities on the edges. The maximum flow is 15.</figcaption>\n</figure>\n<div class=\"callout example\">\n<table class=\"data\">\n<thead><tr><th>Augmenting path</th><th>Bottleneck</th><th>Total flow</th></tr></thead>\n<tbody>\n<tr><td>s → a → t</td><td>5 (a → t)</td><td>5</td></tr>\n<tr><td>s → a → b → t</td><td>5 (s → a has 10 − 5 left)</td><td>10</td></tr>\n<tr><td>s → b → t</td><td>5 (s → b)</td><td>15</td></tr>\n</tbody>\n</table>\n<p>Now both edges leaving s are full, so no augmenting path remains. Check conservation at a: 10 in, 5 + 5 out; at b: 5 + 5 in, 10 out. Maximum flow 15.</p>\n</div>\n\n<h2>The max-flow min-cut theorem</h2>\n<p>An s–t cut splits the vertices into a side S containing s and a side T containing t; its capacity is the sum of the capacities of edges going <em>from S to T</em> (edges from T back to S do not count). Every unit of flow must cross every cut, so no flow exceeds any cut's capacity. The theorem says the two meet: the maximum flow equals the capacity of a <span class=\"term\" data-term=\"Minimum cut\">minimum cut</span>. In the example, the cut S = {s} has capacity 10 + 5 = 15, and so does S = {s, a, b} (a → t 5 plus b → t 10): both prove that 15 is the maximum.</p>\n<div class=\"callout key\">\n<p>Exam method for a drawn network: find augmenting paths until you get stuck, then find a cut whose capacity equals your flow. If they match, you are done; if not, look again for a path, possibly one that uses a backward edge.</p>\n</div>\n<p>Costs: with integer capacities Ford–Fulkerson stops after at most \\(f^*\\) augmentations (\\(f^*\\) the maximum flow), \\(O(E f^*)\\); choosing each augmenting path by BFS (Edmonds–Karp) gives \\(O(VE^2)\\) whatever the capacities. With integer capacities there is always an integer maximum flow. Facts that statement questions test: the maximum flow <em>value</em> is unique, but the flow achieving it need not be, even when all capacities differ; adding an edge or capacity can never lower the maximum flow and may raise it, because it can open a new route.</p>\n\n<div class=\"widget\" data-widget=\"graph-algos\" data-opts='{}'></div>\n<p><strong>Try it (5 minutes).</strong> Tick Directed edges and enter the network above with s = A, a = B, b = C, t = D: A B 10, A C 5, B C 15, B D 5, C D 10. Press Apply, set the sink to D and choose Edmonds–Karp. It finds the three paths of the table (A → B → D, A → C → D, A → B → C → D, 5 each), maximum flow 15 and the minimum cut with source side {A}. Now switch to Ford–Fulkerson (DFS paths). It first pushes 10 along A → B → C → D, and then its only remaining path is A → C → B → D, which goes <em>backwards</em> along B → C and cancels 5 units of the earlier flow: the same total, 15, reached through a residual edge. Finally pick the preset \"CLRS max flow\" and set the sink to F: Edmonds–Karp reaches 23, and the minimum cut has source side {A, B, C, E} (B → D 12 + E → D 7 + E → F 4 = 23).</p>\n<h2>P, NP and NP-completeness</h2>\n<p>Complexity classes are about <strong>decision problems</strong> (yes/no questions) and how running time grows with the size of the input.</p>\n<ul>\n<li><strong>P</strong>: solvable in polynomial time (\\(O(n^k)\\) for some fixed k). Sorting, shortest paths, minimum spanning trees, maximum flow, two-colouring and Euler circuits are in P.</li>\n<li><strong>NP</strong>: a proposed \"yes\" answer (a certificate) can be <em>checked</em> in polynomial time. Given a colouring, checking that no edge joins equal colours takes one pass over the edges; finding a three-colouring may be far harder. Every problem in P is in NP. Whether P = NP is the best-known open question in computer science.</li>\n<li><span class=\"term\" data-term=\"Polynomial-time reduction\">Polynomial-time reduction</span> from A to B: a fast translation of any instance of A into an instance of B with the same answer. Then B is at least as hard as A.</li>\n<li><span class=\"term\" data-term=\"NP-hard\">NP-hard</span>: every problem in NP reduces to it. <span class=\"term\" data-term=\"NP-complete\">NP-complete</span>: NP-hard <em>and</em> in NP. SAT (can a logical formula be made true?) was the first (Cook–Levin theorem); 3-SAT, three-colouring, vertex cover, clique, Hamiltonian cycle, subset sum, partition, the 0-1 knapsack and bin packing (as yes/no questions) followed by reductions.</li>\n</ul>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"Diagram assuming P is not NP: P inside NP; NP-hard overlapping NP; the overlap is NP-complete\">\n<g fill=\"none\" stroke-width=\"2\">\n<ellipse cx=\"230\" cy=\"120\" rx=\"200\" ry=\"95\" stroke=\"currentColor\"/>\n<ellipse cx=\"150\" cy=\"120\" rx=\"85\" ry=\"55\" stroke=\"var(--accent)\"/>\n<ellipse cx=\"470\" cy=\"120\" rx=\"165\" ry=\"105\" stroke=\"var(--accent)\" stroke-dasharray=\"6 4\"/>\n</g>\n<g fill=\"currentColor\" font-size=\"15\" text-anchor=\"middle\">\n<text x=\"270\" y=\"50\">NP</text><text x=\"150\" y=\"100\">P</text><text x=\"368\" y=\"105\">NP-complete</text><text x=\"540\" y=\"105\">NP-hard</text>\n</g>\n<g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\">\n<text x=\"150\" y=\"122\">shortest paths</text><text x=\"150\" y=\"140\">max flow, sorting</text>\n<text x=\"368\" y=\"125\">SAT, 3-colouring</text><text x=\"368\" y=\"143\">vertex cover</text>\n<text x=\"550\" y=\"125\">halting problem</text><text x=\"550\" y=\"143\">(not even in NP)</text>\n</g>\n</svg>\n<figcaption>The usual picture, drawn assuming P ≠ NP. If P = NP, the classes P, NP and NP-complete would coincide (apart from trivial problems).</figcaption>\n</figure>\n<p>Pairs that look alike but sit on opposite sides: Euler circuit (P) against Hamiltonian cycle (NP-complete); two-colouring (P) against three-colouring (NP-complete); shortest path (P) against longest simple path (NP-hard). For three-colouring the obvious exact method tries all \\(3^V\\) colourings and checks the E edges for each, \\(O(E \\cdot 3^V)\\); cleverer exact algorithms are still exponential. A polynomial algorithm for any single NP-complete problem would give one for every problem in NP.</p>\n\n<h2>Approximation: good answers with a guarantee</h2>\n<p>For NP-hard optimisation problems we often settle for a fast algorithm with a proven <span class=\"term\" data-term=\"Approximation ratio\">approximation ratio</span> ρ: on <em>every</em> input its answer is within a factor ρ of the optimum (for minimisation, ALG ≤ ρ × OPT).</p>\n<h3>Vertex cover: ratio 2</h3>\n<p>A vertex cover is a set of vertices touching every edge (for example, the fewest monitors so that every corridor is watched). Finding the smallest is NP-hard, but this rule is never worse than twice the optimum:</p>\n<pre class=\"code\"><code class=\"lang-python\">def approx_vertex_cover(edges):\n    cover, left = set(), set(edges)\n    while left:\n        u, v = left.pop()                  # any edge not yet covered\n        cover |= {u, v}                    # take both of its ends\n        left = {e for e in left if u not in e and v not in e}\n    return cover</code></pre>\n<p>Why 2: the edges picked share no endpoints (each pick removes every edge touching its ends), and any cover, including the best one, needs a different vertex for each of them. So OPT ≥ (number of picked edges) and the algorithm returns exactly twice that.</p>\n<div class=\"callout example\">\n<p>Edges a–b, b–c, c–d, d–e, b–e. Picking a–b first removes a–b, b–c and b–e; picking c–d removes c–d and d–e. Cover {a, b, c, d}, size 4. The optimum is {b, d}, size 2, so on this graph the ratio of 2 is reached exactly.</p>\n</div>\n<h3>Bin packing: fast heuristics and a hard limit</h3>\n<p>Pack items of sizes between 0 and 1 into the fewest bins of size 1 (fitting operating lists into theatre sessions is a version of this). <strong>First Fit</strong> puts each item into the first bin with room. Items 0.5, 0.7, 0.5, 0.2, 0.4, 0.2, 0.5, 0.1, 0.6 in this order fill 5 bins: [0.5, 0.5], [0.7, 0.2, 0.1], [0.4, 0.2], [0.5], [0.6]. Their total size is 3.7, so at least 4 bins are needed; <strong>First Fit Decreasing</strong> (largest items first) uses 4: [0.7, 0.2, 0.1], [0.6, 0.4], [0.5, 0.5], [0.5, 0.2]. First Fit never uses more than about 1.7 times the optimum and First Fit Decreasing about 11/9 times. No polynomial algorithm can guarantee a ratio below 3/2 unless P = NP: deciding whether items fit into 2 bins is the NP-complete partition problem, and a ratio below 3/2 would always answer 2 rather than 3 for such inputs.</p>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>NP stands for \"nondeterministic polynomial\", not \"not polynomial\": every problem in P is also in NP.</li>\n<li>NP-hard problems need not be in NP (the halting problem is NP-hard and not even decidable); NP-complete = NP-hard and in NP.</li>\n<li>To show a new problem B is hard, reduce a known hard problem <em>to</em> B, not B to it.</li>\n<li>An approximation ratio is a worst-case promise; on many inputs the answer is better, sometimes optimal.</li>\n<li>\"Unless SAT is NP-complete\" is an empty condition: SAT is NP-complete. The meaningful condition is \"unless P = NP\".</li>\n<li>A minimum cut counts only edges from the s side to the t side.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: matching as flow, and \"weakly\" NP-hard problems</summary>\n<p>Many assignment problems are flows in disguise. To assign residents to rotations, draw s → each resident (capacity 1), resident → each rotation they may take (capacity 1), rotation → t (capacity = places): the maximum flow is the largest possible assignment, found in polynomial time. A cut argument also shows that flow is \"transitive\": if at least f units can go from s to u and from u to t, at least f can go from s to t, since every s–t cut separates s from u or u from t. On the hard side, the 0-1 knapsack is NP-hard, yet its \\(\\Theta(nW)\\) dynamic program is fast when W is small: it is only \"weakly\" NP-hard, and its value can be approximated within any factor \\(1 + \\varepsilon\\) in polynomial time. Bin packing and vertex cover have no such scheme unless P = NP.</p>\n</details>",
      "keyPoints": [
        "A flow obeys the capacities and conservation (in = out at every vertex except s and t); its value is the net flow leaving s.",
        "Ford–Fulkerson pushes flow along augmenting paths of the residual graph (whose backward edges allow rerouting) until none is left; Edmonds–Karp (BFS paths) is O(VE²).",
        "Max-flow min-cut: the maximum flow equals the smallest total capacity of edges from the s side to the t side of a cut; a cut of equal capacity proves a flow is maximum.",
        "The max-flow value is unique but the flow achieving it need not be; adding edges or capacity never lowers the maximum flow.",
        "P: solvable in polynomial time. NP: a proposed answer can be checked in polynomial time. P ⊆ NP; P = NP is open.",
        "NP-hard: every NP problem reduces to it in polynomial time; NP-complete: NP-hard and in NP (SAT, 3-colouring, vertex cover, Hamiltonian cycle, subset sum, bin packing).",
        "Approximation ratio ρ: within a factor ρ of the optimum on every input; taking both ends of uncovered edges is a 2-approximation for vertex cover.",
        "Bin packing: First Fit and First Fit Decreasing are fast heuristics; no polynomial algorithm guarantees a ratio below 3/2 unless P = NP."
      ],
      "videos": [
        {
          "id": "YX40hbAHx3s",
          "note": "P, NP, NP-complete and NP-hard explained with a short animated overview."
        },
        {
          "id": "moPtwq_cVH8",
          "note": "Optional MIT lecture: complexity classes and reductions."
        }
      ],
      "check": [
        {
          "type": "numeric",
          "q": "Edges with capacities: s → a 3, s → b 2, a → b 1, a → t 2, b → t 3. What is the maximum flow from s to t?",
          "answer": 5,
          "tolerance": 0,
          "explain": "Augment s → a → t (2), s → a → b → t (1) and s → b → t (2): 5. The cut S = {s} has capacity 3 + 2 = 5, so no larger flow exists."
        },
        {
          "type": "mcq",
          "q": "A problem is NP-complete when it is",
          "options": [
            "in NP, and every problem in NP reduces to it in polynomial time",
            "impossible to solve in polynomial time",
            "solvable in exponential time but not in polynomial time",
            "harder than every problem that needs exponential time"
          ],
          "answer": 0,
          "explain": "NP-complete = NP-hard plus membership in NP. Nobody has proved that NP-complete problems cannot be solved in polynomial time; that is the P = NP question."
        },
        {
          "type": "tf",
          "q": "If a polynomial-time algorithm were found for one NP-complete problem, every problem in NP could be solved in polynomial time.",
          "answer": true,
          "explain": "Every problem in NP reduces to it in polynomial time; reduce, then solve. That would prove P = NP."
        },
        {
          "type": "mcq",
          "q": "The take-both-endpoints vertex-cover algorithm returns a cover of 6 vertices on some graph. What do you know about the smallest cover?",
          "options": [
            "It has between 3 and 6 vertices",
            "It has exactly 3 vertices",
            "It has exactly 6 vertices",
            "It has at most 3 vertices"
          ],
          "answer": 0,
          "explain": "The algorithm picked 3 edges with no shared endpoints, and any cover needs a separate vertex for each, so OPT ≥ 3; the returned cover is itself valid, so OPT ≤ 6."
        },
        {
          "type": "multi",
          "q": "Which of these can be solved in polynomial time? (choose all that apply)",
          "options": [
            "Maximum flow in a network",
            "Deciding whether a graph is two-colourable",
            "Deciding whether a graph is three-colourable",
            "Deciding whether a graph has a Hamiltonian cycle"
          ],
          "answer": [
            0,
            1
          ],
          "explain": "Maximum flow (Edmonds–Karp \\(O(VE^2)\\)) and two-colouring (one BFS) are in P. Three-colouring and Hamiltonian cycle are NP-complete; no polynomial algorithm is known."
        },
        {
          "type": "numeric",
          "q": "Items of sizes 0.6, 0.5, 0.4, 0.3 and 0.2 are packed by First Fit, in that order, into bins of size 1. How many bins are used?",
          "answer": 2,
          "tolerance": 0,
          "explain": "0.6 opens bin 1; 0.5 does not fit there and opens bin 2; 0.4 completes bin 1 (1.0); 0.3 and 0.2 go into bin 2 (0.8, then 1.0). Two bins, which is optimal (total size 2.0)."
        }
      ],
      "examQuestions": [
        "1402-068",
        "1403-068",
        "1404-067",
        "1403-069",
        "1403-070",
        "1402-054"
      ]
    },
    {
      "id": "m13-l12",
      "title": "What AI is: agents, problem-solving search and game search",
      "minutes": 50,
      "topics": [
        "CAI-06",
        "CAI-01",
        "CAI-02"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> In this bank, classical-AI questions come from two papers: 1400 (search, games, constraints, logic and Bayesian networks) and 1402 (definitions of AI). That is lower frequency than the algorithm topics, so study this lesson after them; frequency guides priority but does not predict. The questions ask for (1) definitions: the four ways of defining AI, the Turing test and what it requires; (2) properties of search strategies: complete or not, optimal or not, time and memory in terms of the branching factor b and the depth d; (3) small traces: which node A* expands next, the value of a game tree, and α and β during alpha-beta pruning. Tiny example: A* frontier nodes with (g, h) = (3, 5), (6, 1) and (1, 8) have f = 8, 7 and 9, so the second is expanded. Common trap: choosing by the smallest g (that is uniform-cost search) or the smallest h (greedy search) instead of the smallest f = g + h. Past questions: 1402-038 (the Turing test), 1402-040 (where cognitive science belongs), 1400-083 (true statements about search), 1400-084 (which node A* expands), 1400-085 (optimal search with unequal costs), 1400-082 (α and β at a MAX node). Lab, 6 minutes: two searches and one game tree below.</p>\n</div>\n\n<h2>What counts as AI</h2>\n<p>Definitions of AI differ on two questions: is the goal <em>thinking</em> or <em>acting</em>, and is the standard <em>human</em> performance or <em>ideal rational</em> performance? The four combinations (Russell and Norvig) are often asked with their Persian names:</p>\n<table class=\"data\">\n<thead><tr><th></th><th>Like humans</th><th>Rationally</th></tr></thead>\n<tbody>\n<tr><td>Thinking</td><td><strong>Thinking humanly</strong> (thinking humanly): model how people think; this is the home of cognitive science, which tests computer models against psychology experiments.</td><td><strong>Thinking rationally</strong> (thinking rationally): the \"laws of thought\", correct inference with logic.</td></tr>\n<tr><td>Acting</td><td><strong>Acting humanly</strong> (acting humanly): behave indistinguishably from a person; the Turing test.</td><td><strong>Acting rationally</strong> (acting rationally): build rational agents that do the best expected thing; the standard approach today.</td></tr>\n</tbody>\n</table>\n<p>In the <span class=\"term\" data-term=\"Turing test\">Turing test</span> (Turing, 1950) an interrogator holds a typed conversation with a hidden person and a hidden machine; the machine passes if the interrogator cannot reliably tell which is which. To pass, a machine needs natural language processing (natural language processing), knowledge representation, automated reasoning (automated reasoning) and machine learning (machine learning). Because the conversation is text only, it does <em>not</em> need computer vision (computer vision) or robotics; those are added by the <strong>total</strong> Turing test, which includes a video signal and handing over physical objects.</p>\n<p>A short history: the name \"artificial intelligence\" comes from the 1956 Dartmouth workshop; early optimism was followed by \"AI winters\" when promises outran results; in the 1970s and 1980s rule-based expert systems such as MYCIN (Stanford, advising on antibiotics for bacterial infections) showed what encoded clinical knowledge could do; from the 1990s probabilistic and statistical methods took over, and since about 2012 deep learning has driven most progress.</p>\n\n<h2>Rational agents</h2>\n<p>An agent perceives its environment through sensors and acts on it through actuators. A <span class=\"term\" data-term=\"Rational agent\">rational agent</span> chooses, for every sequence of percepts, the action expected to maximise its performance measure, given what it perceives and knows. Rational does not mean omniscient or always successful: it means doing the best expected thing with the information available.</p>\n<div class=\"callout clinical\">\n<p>Describe a task with PEAS. A sepsis-alert agent: <strong>P</strong>erformance (early detection, few false alarms, patient outcomes), <strong>E</strong>nvironment (ward patients, electronic record, clinicians), <strong>A</strong>ctuators (alerts on screen, suggested order sets), <strong>S</strong>ensors (vital signs, laboratory results, notes). Its environment is partially observable, stochastic and sequential, which is why such agents need probabilistic reasoning and learning.</p>\n</div>\n<p>Agent designs grow in power: simple reflex agents (condition–action rules), model-based reflex agents (keep an internal state), goal-based agents (plan to reach goals), utility-based agents (trade off how desirable outcomes are) and learning agents (improve with experience).</p>\n\n<h2>Problem solving as search</h2>\n<p>A search problem has an initial state, actions, a transition model (the result of each action), a goal test and a path cost. Search algorithms grow a tree of paths from the initial state; the <strong>frontier</strong> holds the paths not yet expanded, and the strategy is the rule for choosing which one to expand next. Costs are measured with b (branching factor), d (depth of the shallowest goal) and m (maximum depth).</p>\n<table class=\"data\">\n<thead><tr><th>Strategy</th><th>Expands first</th><th>Complete?</th><th>Optimal?</th><th>Time</th><th>Memory</th></tr></thead>\n<tbody>\n<tr><td>Breadth-first</td><td>the shallowest node (queue)</td><td>yes</td><td>only if all steps cost the same</td><td>\\(O(b^d)\\)</td><td>\\(O(b^d)\\)</td></tr>\n<tr><td><span class=\"term\" data-term=\"Uniform-cost search\">Uniform-cost</span></td><td>the cheapest path so far, smallest g (priority queue)</td><td>yes, if every step costs at least some ε \\(\\gt\\) 0</td><td>yes</td><td>\\(O(b^{1 + \\lfloor C^*/\\varepsilon \\rfloor})\\)</td><td>same as time</td></tr>\n<tr><td>Depth-first</td><td>the deepest node (stack)</td><td>no: infinite paths and loops</td><td>no</td><td>\\(O(b^m)\\)</td><td>\\(O(bm)\\)</td></tr>\n<tr><td><span class=\"term\" data-term=\"Iterative deepening search\">Iterative deepening</span></td><td>depth-first with limits 0, 1, 2, …</td><td>yes</td><td>only if all steps cost the same</td><td>\\(O(b^d)\\)</td><td>\\(O(bd)\\)</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p><strong>Breadth-first against uniform-cost.</strong> Roads S → A (1), S → B (5), A → G (10), B → G (2). Breadth-first search finds S–A–G first, because it has the fewest steps, but it costs 11. Uniform-cost search expands S (0), A (1), B (5) and then G at cost 7: the route S–B–G. The goal is tested when a node is <em>taken off</em> the frontier, not when it is first generated; testing earlier would have accepted the cost-11 route.</p>\n</div>\n<p>Iterative deepening repeats depth-first searches with growing depth limits. It looks wasteful, but most nodes are on the deepest level: with b = 10 and d = 5 it generates 123,450 nodes against 111,110 for breadth-first search, about 11% more, while needing only \\(O(bd)\\) memory instead of \\(O(b^d)\\). That makes it the preferred uninformed search when the depth of the solution is unknown.</p>\n\n<h2>Informed search: heuristics and A*</h2>\n<p>A heuristic \\(h(n)\\) estimates the cost from n to the nearest goal, such as the straight-line distance for an ambulance route. Greedy best-first search expands the node with the smallest h: often fast, never guaranteed optimal. <span class=\"term\" data-term=\"A* search\">A* search</span> expands the node with the smallest \\(f(n) = g(n) + h(n)\\): the cost so far plus the estimated cost still to come.</p>\n<ul>\n<li>h is <span class=\"term\" data-term=\"Admissible heuristic\">admissible</span> if it never overestimates the true remaining cost. A* tree search with an admissible h is optimal.</li>\n<li>h is <span class=\"term\" data-term=\"Consistent heuristic\">consistent</span> if for every step from n to n′ with cost c, \\(h(n) \\le c + h(n')\\) (a triangle inequality). A* graph search with a consistent h is optimal. Every consistent heuristic is admissible; the reverse fails. Example: steps S → A (1), A → G (4), with h(S) = 5 and h(A) = 1. Both values are admissible (true costs 5 and 4), but \\(5 \\gt 1 + 1\\), so h is not consistent.</li>\n</ul>\n<div class=\"callout example\">\n<p><strong>A* trace.</strong> Steps S → A (2), S → B (4), A → B (1), A → G (7), B → G (3); heuristic h(S) = 5, h(A) = 3, h(B) = 2, h(G) = 0 (consistent).</p>\n<table class=\"data\">\n<thead><tr><th>Expand (g, f)</th><th>Frontier afterwards, as node (g + h = f)</th></tr></thead>\n<tbody>\n<tr><td>S (0, 5)</td><td>A (2 + 3 = 5), B (4 + 2 = 6)</td></tr>\n<tr><td>A (2, 5)</td><td>B via A (3 + 2 = 5), G via A (9 + 0 = 9); the older B (6) is now worse</td></tr>\n<tr><td>B (3, 5)</td><td>G via B (6 + 0 = 6), G via A (9)</td></tr>\n<tr><td>G (6, 6)</td><td>goal reached</td></tr>\n</tbody>\n</table>\n<p>Path S–A–B–G with cost 6. Note that G entered the frontier at f = 9 but was not accepted until it was the smallest f on the frontier, by then with the better cost 6.</p>\n</div>\n<p>Local search is different: hill climbing keeps only one current state and moves to a better neighbour until none is better. It uses almost no memory but can stop at a local optimum or a plateau, so it is neither complete nor optimal; random restarts and simulated annealing reduce the problem.</p>\n\n<h2>Games: minimax and alpha-beta pruning</h2>\n<p>In a two-player, zero-sum game, MAX chooses moves to maximise the final score and MIN to minimise it. The <span class=\"term\" data-term=\"Minimax\">minimax</span> value of a position is computed from the leaves up: a MAX node takes the largest value of its children, a MIN node the smallest.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 210\" role=\"img\" aria-label=\"Game tree: MAX root with three MIN children; leaves 3 12 8, 2 4 6 and 14 5 2. MIN values 3, at most 2, and 2; root value 3. Leaves 4 and 6 are pruned\">\n<g stroke=\"currentColor\" stroke-width=\"1.5\">\n<line x1=\"320\" y1=\"48\" x2=\"120\" y2=\"86\"/><line x1=\"320\" y1=\"48\" x2=\"320\" y2=\"86\"/><line x1=\"320\" y1=\"48\" x2=\"520\" y2=\"86\"/>\n<line x1=\"120\" y1=\"122\" x2=\"60\" y2=\"168\"/><line x1=\"120\" y1=\"122\" x2=\"120\" y2=\"168\"/><line x1=\"120\" y1=\"122\" x2=\"180\" y2=\"168\"/>\n<line x1=\"320\" y1=\"122\" x2=\"260\" y2=\"168\"/>\n<line x1=\"520\" y1=\"122\" x2=\"460\" y2=\"168\"/><line x1=\"520\" y1=\"122\" x2=\"520\" y2=\"168\"/><line x1=\"520\" y1=\"122\" x2=\"580\" y2=\"168\"/>\n</g>\n<g stroke=\"currentColor\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\" opacity=\"0.5\">\n<line x1=\"320\" y1=\"122\" x2=\"320\" y2=\"168\"/><line x1=\"320\" y1=\"122\" x2=\"380\" y2=\"168\"/>\n</g>\n<g fill=\"var(--surface)\" stroke=\"var(--accent)\" stroke-width=\"2\">\n<polygon points=\"320,12 298,48 342,48\"/>\n<polygon points=\"98,86 142,86 120,122\"/><polygon points=\"298,86 342,86 320,122\"/><polygon points=\"498,86 542,86 520,122\"/>\n<rect x=\"44\" y=\"168\" width=\"32\" height=\"26\"/><rect x=\"104\" y=\"168\" width=\"32\" height=\"26\"/><rect x=\"164\" y=\"168\" width=\"32\" height=\"26\"/>\n<rect x=\"244\" y=\"168\" width=\"32\" height=\"26\"/>\n<rect x=\"444\" y=\"168\" width=\"32\" height=\"26\"/><rect x=\"504\" y=\"168\" width=\"32\" height=\"26\"/><rect x=\"564\" y=\"168\" width=\"32\" height=\"26\"/>\n</g>\n<g fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\" stroke-dasharray=\"5 4\" opacity=\"0.5\">\n<rect x=\"304\" y=\"168\" width=\"32\" height=\"26\"/><rect x=\"364\" y=\"168\" width=\"32\" height=\"26\"/>\n</g>\n<g fill=\"currentColor\" font-size=\"14\" text-anchor=\"middle\">\n<text x=\"320\" y=\"42\">3</text><text x=\"120\" y=\"103\">3</text><text x=\"320\" y=\"103\">≤2</text><text x=\"520\" y=\"103\">2</text>\n<text x=\"60\" y=\"186\">3</text><text x=\"120\" y=\"186\">12</text><text x=\"180\" y=\"186\">8</text>\n<text x=\"260\" y=\"186\">2</text><text x=\"460\" y=\"186\">14</text><text x=\"520\" y=\"186\">5</text><text x=\"580\" y=\"186\">2</text>\n</g>\n<g fill=\"currentColor\" font-size=\"14\" text-anchor=\"middle\" opacity=\"0.5\"><text x=\"320\" y=\"186\">4</text><text x=\"380\" y=\"186\">6</text></g>\n<g fill=\"var(--accent)\" font-size=\"13\"><text x=\"352\" y=\"36\">MAX</text><text x=\"552\" y=\"108\">MIN</text><text x=\"400\" y=\"150\">pruned</text></g>\n</svg>\n<figcaption>Minimax value 3. With alpha-beta, the middle MIN node is abandoned after its first leaf, so the dashed leaves 4 and 6 are never looked at.</figcaption>\n</figure>\n<p>The MIN nodes are worth min(3, 12, 8) = 3, min(2, 4, 6) = 2 and min(14, 5, 2) = 2, so the root, a MAX node, is worth 3: MAX should take the first move.</p>\n<h3>Alpha-beta pruning</h3>\n<p><span class=\"term\" data-term=\"Alpha-beta pruning\">Alpha-beta pruning</span> computes the same value while skipping branches that cannot matter. Along the current path it keeps α, the best value MAX can already guarantee (starting at −∞, raised only at MAX nodes), and β, the best value MIN can already guarantee (starting at +∞, lowered only at MIN nodes). As soon as \\(\\alpha \\ge \\beta\\) at a node, the rest of its children are skipped.</p>\n<div class=\"callout example\">\n<p>In the tree above, the first MIN node returns 3, so at the root α = 3. In the second MIN node the first leaf is 2, so β = 2 there: MIN can force a value of at most 2, which MAX (already guaranteed 3) will never choose. Since \\(\\alpha = 3 \\ge \\beta = 2\\), the leaves 4 and 6 are pruned. The third MIN node is examined in full (14, then 5, then 2) and returns 2. Seven of the nine leaves are evaluated, and the root value is still 3.</p>\n</div>\n<p>Pruning never changes the result, only the work. With the best moves examined first, alpha-beta looks at about \\(b^{d/2}\\) leaves instead of \\(b^d\\), so in the same time it can search about twice as deep.</p>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>Breadth-first search is optimal only when all steps cost the same; with unequal positive costs use uniform-cost search (or A* with an admissible heuristic).</li>\n<li>Depth-first search is not complete on infinite or cyclic spaces; its memory is only linear, \\(O(bm)\\).</li>\n<li>Iterative deepening's memory is \\(O(bd)\\), polynomial (linear in the depth); its time is \\(O(b^d)\\).</li>\n<li>Admissible does not imply consistent; consistent implies admissible. \"A* with any heuristic is optimal\" is false.</li>\n<li>A* expands the smallest f = g + h; the smallest g is uniform-cost search, the smallest h greedy best-first search.</li>\n<li>At a MAX node α rises to the best child value returned so far; β is set at MIN nodes. Alpha-beta does not change the root's value.</li>\n</ul>\n</div>\n\n<div class=\"widget\" data-widget=\"search-algorithms\" data-opts='{}'></div>\n<p><strong>Try it (3 minutes).</strong> Build the road example (S → A 1, S → B 5, A → G 10, B → G 2) or the closest preset. Breadth-first search returns S–A–G (cost 11); uniform-cost search returns S–B–G (cost 7). If the lab runs A* with your own heuristic, enter the A* example (h: S 5, A 3, B 2, G 0): it should expand S, A, B, G and return S–A–B–G with cost 6.</p>\n\n<div class=\"widget\" data-widget=\"minimax\" data-opts='{}'></div>\n<p><strong>Try it (3 minutes).</strong> Enter a MAX root with three MIN children and leaves 3, 12, 8 | 2, 4, 6 | 14, 5, 2. The root value is 3. Switch on alpha-beta pruning: the leaves 4 and 6 should be skipped (7 of 9 leaves evaluated). Then reorder the second group as 4, 6, 2 and predict the effect: no pruning happens there any more (4 and 6 are both above α = 3), so all three of its leaves are evaluated, yet the root value stays 3.</p>\n\n<details class=\"deep\"><summary>Go deeper: where heuristics come from, and how game programs go further</summary>\n<p>Good admissible heuristics come from relaxed problems, which drop a rule of the real one: for the 8-puzzle, \"tiles may move through each other\" gives the Manhattan distance, which never overestimates. Of two admissible heuristics, the larger (dominating) one makes A* expand fewer nodes. A* keeps every frontier node, so memory is its weak point; iterative-deepening A* (IDA*) trades time for memory as iterative deepening does. In games, real programs cut the search at a depth limit and score positions with an evaluation function; Monte Carlo tree search, combined with learned evaluation by deep networks, took Go programs past the best human players in 2016.</p>\n</details>",
      "keyPoints": [
        "Four approaches to AI: thinking humanly (cognitive modelling, cognitive science), acting humanly (Turing test), thinking rationally (logic), acting rationally (rational agents, the standard today).",
        "The Turing test is a typed conversation: it needs language processing, knowledge representation, reasoning and learning; computer vision and robotics only for the total Turing test.",
        "A rational agent chooses the action expected to maximise its performance measure given its percepts; describe a task with PEAS (performance, environment, actuators, sensors).",
        "Breadth-first: complete, optimal only for equal step costs, O(b^d) time and memory. Uniform-cost (smallest g): optimal for unequal positive costs. Depth-first: O(bm) memory, neither complete nor optimal.",
        "Iterative deepening: complete, optimal for equal step costs, O(b^d) time and only O(bd) memory.",
        "A* expands the smallest f = g + h; optimal with an admissible h (tree search) or a consistent h (graph search); consistent implies admissible, not the reverse.",
        "Minimax: MAX nodes take the largest child value, MIN nodes the smallest. Alpha-beta keeps α (raised at MAX nodes) and β (lowered at MIN nodes) and prunes when α ≥ β, never changing the root value.",
        "Hill climbing keeps one state and can stop at a local optimum: neither complete nor optimal."
      ],
      "videos": [],
      "check": [
        {
          "type": "mcq",
          "q": "The rational-agent approach to defining AI belongs to which category?",
          "options": [
            "Acting rationally",
            "Thinking humanly",
            "Acting humanly",
            "Thinking rationally"
          ],
          "answer": 0,
          "explain": "Rational agents are judged by what they do: acting to achieve the best expected outcome. Thinking humanly is cognitive modelling, acting humanly is the Turing test, thinking rationally is logic."
        },
        {
          "type": "tf",
          "q": "Breadth-first search always finds the cheapest path when actions have different costs.",
          "answer": false,
          "explain": "It finds the path with the fewest steps. With roads S → A (1), A → G (10), S → B (5), B → G (2) it returns S–A–G (cost 11) instead of S–B–G (cost 7). Uniform-cost search is optimal here."
        },
        {
          "type": "mcq",
          "q": "A* has three frontier nodes with (g, h) = P (4, 6), Q (7, 2) and R (2, 9). Which does it expand next?",
          "options": [
            "P",
            "Q",
            "R",
            "Any of them (a tie)"
          ],
          "answer": 1,
          "explain": "f = g + h gives P 10, Q 9, R 11; the smallest is Q. Uniform-cost search would pick R (smallest g) and greedy search Q (smallest h), here by coincidence."
        },
        {
          "type": "numeric",
          "q": "A MAX root has two MIN children; the first has leaves 7 and 3, the second leaves 5 and 9. What is the minimax value of the root?",
          "answer": 5,
          "tolerance": 0,
          "explain": "The MIN nodes are worth min(7, 3) = 3 and min(5, 9) = 5; the MAX root takes max(3, 5) = 5."
        },
        {
          "type": "multi",
          "q": "Which properties does iterative deepening search have when every step costs the same? (choose all that apply)",
          "options": [
            "Complete",
            "Optimal",
            "Memory \\(O(bd)\\)",
            "Memory \\(O(b^d)\\)"
          ],
          "answer": [
            0,
            1,
            2
          ],
          "explain": "It finds the shallowest goal like breadth-first search (complete, and optimal for equal costs) while storing only one path at a time like depth-first search: \\(O(bd)\\) memory. \\(O(b^d)\\) is its time, not its memory."
        },
        {
          "type": "mcq",
          "q": "A heuristic never overestimates the true remaining cost to the goal. It is therefore",
          "options": [
            "admissible",
            "consistent",
            "both admissible and consistent",
            "neither"
          ],
          "answer": 0,
          "explain": "That is the definition of admissible. Consistency (\\(h(n) \\le c + h(n')\\) for every step) is a stronger condition that does not follow: S → A (1), A → G (4) with h(S) = 5, h(A) = 1 is admissible but not consistent."
        }
      ],
      "examQuestions": [
        "1402-038",
        "1402-040",
        "1400-083",
        "1400-084",
        "1400-085",
        "1400-082"
      ]
    },
    {
      "id": "m13-l13",
      "title": "Constraint satisfaction, logic and Bayesian networks",
      "minutes": 55,
      "topics": [
        "CAI-03",
        "CAI-04",
        "CAI-05"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> These questions come from the 1400 paper (a Bayes question on a small network is also taught in the probability module). Three topics: <strong>constraint satisfaction</strong> (which variable to assign first, the cost of arc consistency, which variable to condition on to leave a tree), <strong>propositional logic</strong> (which clauses can be resolved, forward against backward chaining) and <strong>Bayesian networks</strong> (what the graph says about independence, what it represents, how hard inference is). Tiny examples: minimum remaining values picks the variable with the fewest legal values; resolving (P ∨ Q) with (¬Q ∨ R) gives (P ∨ R); in A → C ← B, the causes A and B are independent until C, or a descendant of C, is observed. Common traps: making one arc consistent costs \\(O(d^2)\\), and the number of variables does not enter; resolution needs clauses, so an implication must be rewritten first; observing a common effect makes its causes dependent. Past questions: 1400-079 (conditioning to leave a tree), 1400-080 (variable ordering), 1400-081 (cost of one arc), 1400-077 (resolution), 1400-078 (forward against backward chaining), 1400-075 (independence after an observation), 1400-076 (a false statement about Bayesian networks), 1400-071 (a posterior in a three-node chain).</p>\n</div>\n\n<h2>Constraint satisfaction problems</h2>\n<p>A <span class=\"term\" data-term=\"Constraint satisfaction problem\">constraint satisfaction problem</span> (CSP) has variables, a domain of possible values for each, and constraints on which combinations are allowed. A solution assigns every variable a value without breaking any constraint. Timetabling is the clinical classic: the variables are clinic appointments, the domains are time slots, and the constraints say that no clinician or room is used twice at the same time.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 280\" role=\"img\" aria-label=\"Constraint graph of the Australia map-colouring problem: WA joined to NT and SA; NT joined to SA and Q; SA joined to Q, NSW and V; Q joined to NSW; NSW joined to V; T has no neighbours\">\n<g stroke=\"currentColor\" stroke-width=\"2\">\n<line x1=\"70\" y1=\"130\" x2=\"190\" y2=\"60\"/><line x1=\"70\" y1=\"130\" x2=\"210\" y2=\"150\"/><line x1=\"190\" y1=\"60\" x2=\"210\" y2=\"150\"/>\n<line x1=\"190\" y1=\"60\" x2=\"330\" y2=\"70\"/><line x1=\"210\" y1=\"150\" x2=\"330\" y2=\"70\"/><line x1=\"210\" y1=\"150\" x2=\"350\" y2=\"160\"/>\n<line x1=\"210\" y1=\"150\" x2=\"290\" y2=\"215\"/><line x1=\"330\" y1=\"70\" x2=\"350\" y2=\"160\"/><line x1=\"350\" y1=\"160\" x2=\"290\" y2=\"215\"/>\n</g>\n<g fill=\"var(--surface)\" stroke=\"var(--accent)\" stroke-width=\"2\">\n<circle cx=\"70\" cy=\"130\" r=\"21\"/><circle cx=\"190\" cy=\"60\" r=\"21\"/><circle cx=\"330\" cy=\"70\" r=\"21\"/>\n<circle cx=\"350\" cy=\"160\" r=\"21\"/><circle cx=\"290\" cy=\"215\" r=\"21\"/><circle cx=\"330\" cy=\"255\" r=\"21\"/>\n</g>\n<circle cx=\"210\" cy=\"150\" r=\"21\" fill=\"var(--surface)\" stroke=\"var(--accent)\" stroke-width=\"4\"/>\n<g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\">\n<text x=\"70\" y=\"135\">WA</text><text x=\"190\" y=\"65\">NT</text><text x=\"210\" y=\"155\">SA</text><text x=\"330\" y=\"75\">Q</text>\n<text x=\"350\" y=\"165\">NSW</text><text x=\"290\" y=\"220\">V</text><text x=\"330\" y=\"260\">T</text>\n</g>\n<g fill=\"currentColor\" font-size=\"13\">\n<text x=\"420\" y=\"80\">Domains: {red, green, blue}.</text>\n<text x=\"420\" y=\"104\">All tie on remaining values (3),</text>\n<text x=\"420\" y=\"128\">so the degree rule picks SA (5).</text>\n<text x=\"420\" y=\"170\">Assign SA and what is left</text>\n<text x=\"420\" y=\"194\">(WA–NT–Q–NSW–V, and T)</text>\n<text x=\"420\" y=\"218\">is a tree: a cycle cutset.</text>\n</g>\n</svg>\n<figcaption>Colour the regions of Australia with three colours so that neighbours differ. SA (thick outline) touches five regions; Tasmania (T) touches none.</figcaption>\n</figure>\n<h3>Backtracking with good choices</h3>\n<p>Backtracking search assigns one variable at a time, checks the constraints, and undoes the latest choice when a variable has no legal value left. Three rules make it far faster:</p>\n<ul>\n<li><span class=\"term\" data-term=\"Minimum remaining values\">Minimum remaining values</span> (MRV): choose next the variable with the fewest legal values left (\"fail first\": problems show up early).</li>\n<li><strong>Degree heuristic</strong>: to break MRV ties, choose the variable involved in the most constraints with unassigned variables. At the start of the Australia problem every region has 3 values, so the degree rule picks SA, which touches 5.</li>\n<li><strong>Least constraining value</strong>: for the chosen variable, try first the value that rules out the fewest options for its neighbours.</li>\n</ul>\n<p>Forward checking removes, after each assignment, the values that the neighbours can no longer take; if a domain becomes empty, backtrack immediately.</p>\n<h3>Arc consistency</h3>\n<p>The arc X → Y is <span class=\"term\" data-term=\"Arc consistency\">arc consistent</span> if every value left in X's domain has at least one compatible value in Y's domain. Making it so (the REVISE step) checks each of X's d values against up to d values of Y: \\(O(d^2)\\) per arc, whatever the number of variables. The AC-3 algorithm keeps a queue of arcs and re-checks the arcs pointing into X whenever X loses a value; with c constraints it costs \\(O(c\\,d^3)\\) in the worst case, at most \\(O(n^2 d^3)\\) for n variables.</p>\n<div class=\"callout example\">\n<p>Constraint X \\(\\lt\\) Y with both domains {1, 2, 3}. Revise X → Y: X = 3 has no larger Y, so 3 is removed; X becomes {1, 2}. Revise Y → X: Y = 1 has no smaller X, so Y becomes {2, 3}. Each revision of this arc compares 3 × 3 = 9 pairs; with domains of size 5 it would be 25.</p>\n</div>\n<h3>Trees and cycle cutsets</h3>\n<p>If the constraint graph is a tree, the CSP is solvable in \\(O(n d^2)\\) without backtracking: order the variables from a root, make every arc from parent to child consistent working up from the leaves, then assign values from the root down. A graph with cycles can be reduced to this case: choose a <span class=\"term\" data-term=\"Cycle cutset\">cycle cutset</span>, a set of variables whose removal leaves a tree, try each assignment of the cutset (\\(d^c\\) of them for c variables), and solve the remaining tree each time: \\(O(d^c (n - c) d^2)\\). For Australia, the single variable SA is a cutset. With several cycles, a single variable works only if it lies on every cycle.</p>\n\n<h2>Propositional logic and resolution</h2>\n<p>Propositional logic combines true/false symbols with ¬ (not), ∧ (and), ∨ (or), ⇒ (implies) and ⇔ (if and only if). P ⇒ Q is false only when P is true and Q is false, which is why P ⇒ Q is the same as ¬P ∨ Q. A knowledge base KB <strong>entails</strong> a sentence α (written KB ⊨ α) when α is true in every situation (model) where KB is true.</p>\n<h3>Conjunctive normal form</h3>\n<p>Resolution works on clauses: disjunctions (∨) of literals, where a literal is a symbol or its negation. A sentence in <span class=\"term\" data-term=\"Conjunctive normal form\">conjunctive normal form</span> (CNF) is an ∧ of clauses. To convert: (1) replace A ⇔ B by (A ⇒ B) ∧ (B ⇒ A); (2) replace A ⇒ B by ¬A ∨ B; (3) push ¬ inward with De Morgan's laws, ¬(A ∧ B) ≡ ¬A ∨ ¬B and ¬(A ∨ B) ≡ ¬A ∧ ¬B; (4) distribute ∨ over ∧.</p>\n<div class=\"callout example\">\n<p>Sepsis ⇒ (Fever ∨ Hypothermia) becomes one clause, ¬Sepsis ∨ Fever ∨ Hypothermia. Allergy ⇒ (¬Amoxicillin ∧ ¬Ampicillin) becomes two clauses, (¬Allergy ∨ ¬Amoxicillin) ∧ (¬Allergy ∨ ¬Ampicillin): an implication with an ∧ on the right splits into one clause per conjunct.</p>\n</div>\n<h3>The resolution rule</h3>\n<p>From two clauses that contain a complementary pair, one with a literal x and the other with ¬x, <span class=\"term\" data-term=\"Resolution\">resolution</span> infers the clause made of everything else: from (A ∨ x) and (B ∨ ¬x), infer (A ∨ B). Two clauses with no complementary pair cannot be resolved. To prove KB ⊨ α by refutation, add ¬α to the clauses of KB and keep resolving; deriving the empty clause (a contradiction) proves α. Resolution is sound and complete for propositional logic, but can take exponential time.</p>\n<div class=\"callout example\">\n<p>KB: Allergy, and (¬Allergy ∨ ¬Amoxicillin). Query: ¬Amoxicillin. Add its negation, Amoxicillin. Resolve Allergy with (¬Allergy ∨ ¬Amoxicillin) to get ¬Amoxicillin; resolve that with Amoxicillin to get the empty clause. So the KB entails ¬Amoxicillin: do not prescribe amoxicillin.</p>\n</div>\n<h3>Horn clauses: forward and backward chaining</h3>\n<p>A <span class=\"term\" data-term=\"Horn clause\">Horn clause</span> has at most one positive literal; the useful ones read as rules \"premises ⇒ conclusion\" (such as Fever ∧ Cough ⇒ RespiratoryInfection) or as facts. With Horn clauses, inference needs no general resolution:</p>\n<ul>\n<li><strong>Forward chaining</strong> (data-driven): start from the known facts, fire every rule whose premises are all known, add its conclusion, and repeat until the query appears or nothing new can be added.</li>\n<li><strong>Backward chaining</strong> (goal-driven): start from the query and work back through rules that conclude it, trying to establish their premises in turn.</li>\n</ul>\n<div class=\"callout example\">\n<p>Rules: Fever ∧ Cough ⇒ RespiratoryInfection; RespiratoryInfection ∧ Hypoxia ⇒ Admit; Rash ⇒ DermatologyReferral. Facts: Fever, Cough, Hypoxia, Rash. Query: Admit. Forward chaining derives RespiratoryInfection, Admit and also DermatologyReferral, which the question did not need. Backward chaining asks \"Admit?\", which needs RespiratoryInfection and Hypoxia; RespiratoryInfection needs Fever and Cough, both known; done, without ever touching Rash.</p>\n</div>\n<p>Both methods run in time linear in the size of a Horn knowledge base. Backward chaining touches only what the query depends on, so for answering a specific question it is usually the more efficient; forward chaining suits keeping all conclusions up to date as facts arrive. Checking entailment by enumerating a truth table is exponential: \\(2^n\\) rows for n symbols.</p>\n\n<h2>Bayesian networks</h2>\n<p>A <span class=\"term\" data-term=\"Bayesian network\">Bayesian network</span> is a directed acyclic graph whose nodes are random variables; each node stores a table \\(P(X \\mid \\text{parents of } X)\\). Together they define the full joint distribution as a product:</p>\n\\[ P(x_1, \\dots, x_n) = \\prod_{i=1}^{n} P\\big(x_i \\mid \\text{parents}(X_i)\\big) \\]\n<p>This saves numbers. Five binary variables need \\(2^5 - 1 = 31\\) numbers for an unrestricted joint table; the network A → C ← B with C → D and C → E needs only \\(1 + 1 + 4 + 2 + 2 = 10\\) (one for each root, four for C given its two parents, two each for D and E).</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 210\" role=\"img\" aria-label=\"Three connection patterns: chain A to B to C; fork B to A and B to C; collider A to B and C to B\">\n<defs><marker id=\"m13l13arrow\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"currentColor\"/></marker></defs>\n<g stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#m13l13arrow)\">\n<line x1=\"60\" y1=\"75\" x2=\"88\" y2=\"75\"/><line x1=\"130\" y1=\"75\" x2=\"158\" y2=\"75\"/>\n<line x1=\"308\" y1=\"56\" x2=\"278\" y2=\"97\"/><line x1=\"332\" y1=\"56\" x2=\"362\" y2=\"97\"/>\n<line x1=\"482\" y1=\"56\" x2=\"516\" y2=\"98\"/><line x1=\"578\" y1=\"56\" x2=\"544\" y2=\"98\"/>\n</g>\n<g fill=\"var(--surface)\" stroke=\"var(--accent)\" stroke-width=\"2\">\n<circle cx=\"40\" cy=\"75\" r=\"18\"/><circle cx=\"110\" cy=\"75\" r=\"18\"/><circle cx=\"180\" cy=\"75\" r=\"18\"/>\n<circle cx=\"320\" cy=\"40\" r=\"18\"/><circle cx=\"265\" cy=\"115\" r=\"18\"/><circle cx=\"375\" cy=\"115\" r=\"18\"/>\n<circle cx=\"470\" cy=\"40\" r=\"18\"/><circle cx=\"590\" cy=\"40\" r=\"18\"/><circle cx=\"530\" cy=\"115\" r=\"18\"/>\n</g>\n<g fill=\"currentColor\" font-size=\"15\" text-anchor=\"middle\">\n<text x=\"40\" y=\"80\">A</text><text x=\"110\" y=\"80\">B</text><text x=\"180\" y=\"80\">C</text>\n<text x=\"320\" y=\"45\">B</text><text x=\"265\" y=\"120\">A</text><text x=\"375\" y=\"120\">C</text>\n<text x=\"470\" y=\"45\">A</text><text x=\"590\" y=\"45\">C</text><text x=\"530\" y=\"120\">B</text>\n</g>\n<g fill=\"var(--accent)\" font-size=\"13\" text-anchor=\"middle\">\n<text x=\"110\" y=\"160\">chain</text><text x=\"320\" y=\"160\">fork: common cause</text><text x=\"530\" y=\"160\">collider: common effect</text>\n</g>\n<g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\">\n<text x=\"110\" y=\"180\">A, C independent</text><text x=\"110\" y=\"196\">given B</text>\n<text x=\"320\" y=\"180\">A, C independent</text><text x=\"320\" y=\"196\">given B</text>\n<text x=\"530\" y=\"180\">A, C independent until B</text><text x=\"530\" y=\"196\">(or a descendant) is observed</text>\n</g>\n</svg>\n<figcaption>The three ways a path can pass through a node B. Observing B blocks a chain or a fork but opens a collider.</figcaption>\n</figure>\n<p>These three patterns are the rules of <span class=\"term\" data-term=\"d-separation\">d-separation</span>: two variables are guaranteed independent, given the observed evidence, when every path between them is blocked. A path is blocked at a chain or fork node that is observed, or at a collider that is not observed and has no observed descendant.</p>\n<div class=\"callout clinical\">\n<p>Explaining away. Flu → Fever ← Meningitis, and Fever → Thermometer reading. With illustrative numbers (P(flu) = 0.1, P(meningitis) = 0.01; fever in 5% with neither, 80% with flu, 90% with meningitis, 98% with both), flu and meningitis are independent before anything is observed. A fever raises P(meningitis) from 1% to about 6.8%; learning that the patient also has flu brings it back to about 1.2%, because flu already explains the fever. The thermometer reading, a descendant of Fever, opens the collider in the same way.</p>\n</div>\n<p>Two facts that statement questions test. First, the graph shows the independencies that are <em>guaranteed</em> by its structure; particular numbers in the tables can create extra independencies that the graph does not show, so not every independence can be read from the structure. Second, exact inference (computing a posterior such as \\(P(\\text{disease} \\mid \\text{findings})\\)) is NP-hard in general networks, although it is linear in tree-like ones (polytrees); large networks use approximate methods such as sampling.</p>\n<div class=\"callout example\">\n<p>Inference in the smallest network, Disease → Alert, is Bayes' rule. With P(disease) = 0.1, sensitivity 0.9 and false-positive rate 0.2: P(disease | alert) = \\(0.09 / (0.09 + 0.18) = 1/3\\); P(disease | no alert) = \\(0.1 \\times 0.1 / (0.1 \\times 0.1 + 0.9 \\times 0.8) = 0.01 / 0.73 \\approx 0.014\\).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<ul>\n<li>MRV chooses the variable with the <em>fewest</em> legal values; ties are broken by the degree heuristic (the most constraints with unassigned variables).</li>\n<li>One arc costs \\(O(d^2)\\); a whole AC-3 run costs \\(O(c\\,d^3)\\). The number of variables n does not appear in the cost of one arc.</li>\n<li>A conditioning variable must break every cycle; check each cycle of the constraint graph.</li>\n<li>Resolution needs one complementary pair in two clauses; rewrite ⇒ as a disjunction first, and an implication with ∧ on the right gives two clauses.</li>\n<li>Forward and backward chaining are both linear on Horn clauses; backward chaining is goal-directed, truth tables are exponential.</li>\n<li>Observing a common effect (or any of its descendants) makes its causes dependent; observing the middle of a chain or a fork makes the ends independent.</li>\n</ul>\n</div>\n\n<details class=\"deep\"><summary>Go deeper: SAT solvers, first-order logic and medical Bayesian networks</summary>\n<p>Satisfiability is NP-complete, yet modern SAT solvers based on DPLL (backtracking with unit propagation and the pure-symbol rule) and on clause learning handle millions of clauses, and are used to verify hardware and software. Propositional logic cannot say \"for every patient\"; first-order logic adds objects, relations and the quantifiers ∀ and ∃, at the cost of undecidability in general. Bayesian networks have a long medical history: Pathfinder (lymph-node pathology) and QMR-DT (a diagnostic network of hundreds of diseases and thousands of findings, using noisy-OR tables so that each finding needs one number per possible cause rather than a table over all combinations). Exact inference there is intractable, which is why sampling and variational approximations were developed.</p>\n</details>",
      "keyPoints": [
        "A CSP has variables, domains and constraints; backtracking assigns one variable at a time and undoes the latest choice at a dead end.",
        "Minimum remaining values picks the variable with the fewest legal values; ties go to the degree heuristic (most constraints with unassigned variables); try the least constraining value first.",
        "Revising one arc costs O(d²); AC-3 costs O(c·d³). Tree-structured CSPs take O(n·d²); a cycle cutset of c variables costs O(dᶜ·(n − c)·d²).",
        "CNF: replace A ⇒ B by ¬A ∨ B, push ¬ inward (De Morgan), distribute ∨ over ∧. Resolution combines two clauses containing x and ¬x.",
        "Resolution refutation: add the negated query and derive the empty clause; sound and complete for propositional logic.",
        "Horn clauses: forward chaining (data-driven) and backward chaining (goal-driven, touches only what the query needs) are both linear; truth tables cost 2ⁿ.",
        "A Bayesian network is a DAG with P(node | parents) at each node; the joint is their product (31 numbers become 10 in the example).",
        "Chain and fork: independent given the middle node. Collider: independent until the common effect or a descendant is observed. The graph shows guaranteed independencies only; exact inference is NP-hard in general."
      ],
      "videos": [],
      "check": [
        {
          "type": "mcq",
          "q": "During backtracking, variables X, Y and Z have 3, 1 and 2 legal values left. Which does the minimum-remaining-values rule choose?",
          "options": [
            "X",
            "Y",
            "Z",
            "Any of them"
          ],
          "answer": 1,
          "explain": "MRV picks the variable most likely to fail, the one with the fewest values left: Y. If it has no consistent value, the search learns that at once."
        },
        {
          "type": "numeric",
          "q": "Domains X ∈ {1, 2, 3, 4} and Y ∈ {1, 2, 3, 4}, constraint X \\(\\gt\\) Y + 1. After making the arcs X → Y and Y → X consistent, how many values remain in X's domain?",
          "answer": 2,
          "tolerance": 0,
          "explain": "X needs some Y with \\(Y \\lt X - 1\\): X = 3 (Y = 1) and X = 4 (Y = 1 or 2) survive, X = 1 and 2 do not. Y keeps {1, 2}. So X = {3, 4}: 2 values."
        },
        {
          "type": "mcq",
          "q": "What does resolving (A ∨ ¬B) with (B ∨ C) give?",
          "options": [
            "A ∨ C",
            "A ∨ B ∨ C",
            "¬B ∨ C",
            "Nothing: they cannot be resolved"
          ],
          "answer": 0,
          "explain": "The complementary pair is ¬B and B; the resolvent keeps everything else: A ∨ C."
        },
        {
          "type": "tf",
          "q": "In the network Flu → Fever ← Meningitis, flu and meningitis become dependent once the patient's fever is observed.",
          "answer": true,
          "explain": "Fever is a collider (common effect). Unobserved it blocks the path; observed it opens it, so evidence for one cause changes the probability of the other (explaining away)."
        },
        {
          "type": "numeric",
          "q": "P(disease) = 0.2; an alert has sensitivity 0.8 and a false-positive rate of 0.1. What is P(disease | no alert)? Give a decimal.",
          "answer": 0.0526,
          "tolerance": 0.003,
          "explain": "\\(P(D, \\text{no alert}) = 0.2 \\times 0.2 = 0.04\\); \\(P(\\bar D, \\text{no alert}) = 0.8 \\times 0.9 = 0.72\\). So \\(0.04 / 0.76 \\approx 0.053\\)."
        },
        {
          "type": "multi",
          "q": "Which statements about Bayesian networks are true? (choose all that apply)",
          "options": [
            "The graph is a directed acyclic graph",
            "Each node stores the probability of the node given its parents",
            "Every independence in the distribution can be read from the graph",
            "Exact inference is fast for every network"
          ],
          "answer": [
            0,
            1
          ],
          "explain": "The structure guarantees some independencies (d-separation), but the numbers can add others the graph does not show; exact inference is NP-hard in general."
        }
      ],
      "examQuestions": [
        "1400-079",
        "1400-080",
        "1400-081",
        "1400-077",
        "1400-078",
        "1400-075",
        "1400-076",
        "1400-071"
      ]
    },
    {
      "id": "m13-l15",
      "title": "Balanced search trees: AVL, red-black and B-trees",
      "minutes": 50,
      "topics": [
        "DS-06"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Learning overview.</strong> Recognise which tree rules guarantee logarithmic search, distinguish a rotation from a full operation, and identify the red-black deletion case from the sibling and nephews. For a complete tree with 7 nodes there are 3 levels but only 2 edges from root to deepest leaf. An AVL node may have one child; “binary” does not mean “full”. AVL has a tighter worst-case height bound than red-black, but it is not strictly shorter for every individual tree.</p>\n<p><strong>Direct exam:</strong> 1403-061 (tree statements and depth convention), 1403-062 (black sibling with two black nephews: recolour and move the extra black upward), 1404-060 (cost and height claims). Read each guide's source disclosure before treating an option as a key. <strong>Lab, 4 minutes:</strong> insert 10, 20, 30, 25, 28 in the AVL widget and predict its rotations and final root.</p>\n</div>\n\n<p><strong>Before you start.</strong> In a binary search tree (BST), smaller keys go into the left subtree and larger keys into the right subtree. Inorder traversal visits left subtree, node, then right subtree, producing sorted keys. Height is the length of the longest downward path; check whether it counts edges or levels.</p>\n<p>A plain BST can degrade into a chain. <strong>Balanced</strong> search trees repair their shape after every insertion and deletion, using <em>rotations</em> and recolouring, so that the height stays \\(O(\\log n)\\) and search, insert and delete are all \\(O(\\log n)\\) in the <em>worst</em> case.</p>\n\n<h2>Rotations: the one move behind all of them</h2>\n<p>A rotation changes the shape of a BST locally in \\(O(1)\\) while keeping the inorder (sorted) order intact.</p>\n<figure class=\"diagram\">\n<svg viewBox=\"0 0 640 190\" role=\"img\" aria-label=\"Right rotation at y turns y with left child x into x with right child y; subtree B moves from x's right to y's left\">\n  <g stroke=\"currentColor\">\n    <line x1=\"140\" y1=\"35\" x2=\"90\" y2=\"85\"/><line x1=\"140\" y1=\"35\" x2=\"200\" y2=\"85\"/>\n    <line x1=\"90\" y1=\"85\" x2=\"50\" y2=\"140\"/><line x1=\"90\" y1=\"85\" x2=\"130\" y2=\"140\"/>\n    <line x1=\"480\" y1=\"35\" x2=\"420\" y2=\"85\"/><line x1=\"480\" y1=\"35\" x2=\"530\" y2=\"85\"/>\n    <line x1=\"530\" y1=\"85\" x2=\"490\" y2=\"140\"/><line x1=\"530\" y1=\"85\" x2=\"570\" y2=\"140\"/>\n  </g>\n  <g fill=\"var(--surface)\" stroke=\"var(--accent)\" stroke-width=\"2\">\n    <circle cx=\"140\" cy=\"35\" r=\"16\"/><circle cx=\"90\" cy=\"85\" r=\"16\"/>\n    <circle cx=\"480\" cy=\"35\" r=\"16\"/><circle cx=\"530\" cy=\"85\" r=\"16\"/>\n  </g>\n  <g fill=\"currentColor\" font-size=\"14\" text-anchor=\"middle\">\n    <text x=\"140\" y=\"40\">y</text><text x=\"90\" y=\"90\">x</text><text x=\"200\" y=\"98\">C</text><text x=\"50\" y=\"155\">A</text><text x=\"130\" y=\"155\">B</text>\n    <text x=\"480\" y=\"40\">x</text><text x=\"530\" y=\"90\">y</text><text x=\"420\" y=\"98\">A</text><text x=\"490\" y=\"155\">B</text><text x=\"570\" y=\"155\">C</text>\n    <text x=\"320\" y=\"70\">right rotation at y →</text><text x=\"320\" y=\"100\">← left rotation at x</text>\n  </g>\n</svg>\n<figcaption>A, B and C are subtrees. Inorder stays A x B y C on both sides; only the heights change.</figcaption>\n</figure>\n\n<h2>AVL trees</h2>\n<p>An <span class=\"term\" data-term=\"AVL tree\">AVL tree</span> keeps, at every node, the <strong>balance factor</strong> \\(\\text{bf} = h(\\text{left}) - h(\\text{right}) \\in \\{-1, 0, +1\\}\\) (empty subtree height −1, leaf height 0). After an insertion, walk up from the new node; at the <em>lowest</em> node with \\(|\\text{bf}| = 2\\), apply one of four fixes:</p>\n<table class=\"data\">\n<thead><tr><th>Case</th><th>New key went into</th><th>Fix</th></tr></thead>\n<tbody>\n<tr><td>LL</td><td>left subtree of the left child</td><td>single right rotation at the unbalanced node</td></tr>\n<tr><td>RR</td><td>right subtree of the right child</td><td>single left rotation</td></tr>\n<tr><td>LR</td><td>right subtree of the left child</td><td>left rotation at the child, then right rotation at the node</td></tr>\n<tr><td>RL</td><td>left subtree of the right child</td><td>right rotation at the child, then left rotation at the node</td></tr>\n</tbody>\n</table>\n<div class=\"callout example\">\n<p><strong>Insert 10, 20, 30, 25, 28 into an empty AVL tree.</strong></p>\n<table class=\"data\">\n<thead><tr><th>Insert</th><th>Tree before fixing</th><th>Unbalanced node (bf)</th><th>Fix</th><th>Tree after</th></tr></thead>\n<tbody>\n<tr><td>10, 20</td><td>10 → right 20</td><td>none (bf(10) = −1)</td><td></td><td>10(−, 20)</td></tr>\n<tr><td>30</td><td>chain 10 → 20 → 30</td><td>10 (−2)</td><td>RR: left rotation at 10</td><td>20(10, 30)</td></tr>\n<tr><td>25</td><td>25 is the left child of 30</td><td>none (bf(30) = +1, bf(20) = −1)</td><td></td><td>20(10, 30(25, −))</td></tr>\n<tr><td>28</td><td>28 is the right child of 25</td><td>30 (+2) is the lowest; 20 is −2 too</td><td>LR at 30: left rotation at 25, right rotation at 30</td><td>20(10, 28(25, 30))</td></tr>\n</tbody>\n</table>\n<p>Fixing the lowest unbalanced node restores its old height, so 20 is balanced again automatically: one single or double rotation always suffices after an insertion. (A deletion may need rotations at several levels, up to \\(O(\\log n)\\).)</p>\n</div>\n<div class=\"callout math\">\n<p><strong>Why AVL height is logarithmic.</strong> Let \\(N(h)\\) be the fewest nodes an AVL tree of height h can have. The sparsest tree has one subtree of height \\(h-1\\) and one of height \\(h-2\\):</p>\n\\[ N(h) = N(h-1) + N(h-2) + 1, \\qquad N(0) = 1,\\; N(1) = 2 \\]\n<p>giving 1, 2, 4, 7, 12, 20, 33, 54 for h = 0 to 7 (Fibonacci-like growth). Hence \\(h=O(\\log n)\\), with leading logarithmic coefficient approximately \\(1/\\log_2\\varphi\\approx1.44042\\) where \\(\\varphi=(1+\\sqrt5)/2\\): the maximum height of an AVL tree with n nodes is \\(O(\\log n)\\). Example: 12 nodes can reach height 4, but not 5 (that needs at least 20 nodes).</p>\n</div>\n\n<h2>Red-black trees</h2>\n<p>A <span class=\"term\" data-term=\"Red-black tree\">red-black tree</span> colours each node red or black and enforces:</p>\n<ol>\n<li>The root is black; every NIL leaf is black.</li>\n<li>A red node has no red child (no two reds in a row).</li>\n<li>Every path from a node down to a NIL leaf contains the same number of black nodes (the black-height).</li>\n</ol>\n<p>So the longest root-to-leaf path (alternating red and black) is at most twice the shortest (all black): \\(h \\le 2 \\log_2(n + 1)\\). A red-black tree is <em>roughly</em> balanced, not perfectly balanced.</p>\n<p><strong>Family names.</strong> NIL denotes an empty-child marker. A node’s sibling is its parent’s other child; its uncle is its parent’s sibling. In deletion, the sibling’s children are the two nephews: when x is the left child, the near nephew is the sibling’s left child and the far nephew its right child; mirror the names when x is on the right.</p>\n<h3>Insertion</h3>\n<p>Insert as in a BST and colour the new node red. If its parent is red, look at the <strong>uncle</strong>: if the uncle is red, recolour (parent and uncle black, grandparent red) and continue from the grandparent; if the uncle is black, rotate (a triangle first becomes a line by rotating at the parent; a line is fixed by rotating at the grandparent and swapping the colours of parent and grandparent). At most 2 rotations per insertion.</p>\n<h3>Deletion: fixing a double black</h3>\n<p>Deleting a black node leaves one path short of a black; the node x that took its place is called \"double black\". With w = x's sibling (the CLRS cases):</p>\n<table class=\"data\">\n<thead><tr><th>Case</th><th>Situation</th><th>Fix</th></tr></thead>\n<tbody>\n<tr><td>1</td><td>sibling w red</td><td>rotate at the parent and swap the colours of w and the parent; this turns it into case 2, 3 or 4</td></tr>\n<tr><td>2</td><td>w black, both of w's children (x's nephews) black; parent either colour</td><td>colour w red and push the extra black up to the parent: a red parent becomes black and we stop; a black parent becomes the new double black and we repeat higher up. x is left singly black</td></tr>\n<tr><td>3</td><td>w black, near nephew red, far nephew black</td><td>if x is the left child, rotate right at w (mirror: rotate left when x is the right child), then swap the colours of w and the near nephew; this becomes case 4</td></tr>\n<tr><td>4</td><td>w black, far nephew red</td><td>rotate at the parent; w takes the parent's colour, the parent and the far nephew become black; done</td></tr>\n</tbody>\n</table>\n<p>At most 3 rotations per deletion; recolouring may travel up the tree, so deletion is \\(O(\\log n)\\).</p>\n\n<h2>AVL versus red-black</h2>\n<table class=\"data\">\n<thead><tr><th></th><th>AVL</th><th>Red-black</th></tr></thead>\n<tbody>\n<tr><td>Balance rule</td><td>subtree heights differ by at most 1</td><td>colour rules; longest path ≤ 2 × shortest</td></tr>\n<tr><td>Worst-case height</td><td>about \\(1.44 \\log_2 n\\) (more tightly balanced)</td><td>at most \\(2 \\log_2(n+1)\\)</td></tr>\n<tr><td>Search, insert, delete</td><td>\\(O(\\log n)\\)</td><td>\\(O(\\log n)\\)</td></tr>\n<tr><td>Rotations</td><td>insert ≤ 2 (one single or double); delete up to \\(O(\\log n)\\)</td><td>insert ≤ 2; delete ≤ 3</td></tr>\n<tr><td>Typical use</td><td>lookup-heavy workloads</td><td>general-purpose ordered maps and sets (for example C++ std::map in common implementations, Java TreeMap)</td></tr>\n</tbody>\n</table>\n<div class=\"callout pitfall\">\n<p>Distractors to reject on sight: \"a red-black tree is perfectly balanced\" (no, only within a factor of 2); \"an AVL tree is a strict (full) binary tree\" (no: a two-node AVL tree has a node with exactly one child); \"deletion in AVL or red-black trees is O(1) because only pointers change\" (no: finding the node and rebalancing take \\(O(\\log n)\\)).</p><p><strong>Two more traps.</strong> In a complete tree, height in edges is \\(\\lfloor\\lg n\\rfloor\\); the number of levels is one more. State the convention before interpreting a bracketed formula (1403-061). AVL's tighter worst-case height bound does not mean every AVL tree is strictly shorter than every red-black tree with the same keys; both can have the same shape (1404-060).</p>\n</div>\n\n<h2>B-trees: wide trees for disks</h2>\n<p>A <span class=\"term\" data-term=\"B-tree\">B-tree</span> stores many keys per node so that the tree is very shallow; each node is one disk block, and the number of disk reads equals the height. In CLRS notation with minimum degree \\(t \\ge 2\\):</p>\n<ul>\n<li>Every non-root node has between \\(t - 1\\) and \\(2t - 1\\) keys; an internal non-root node has between t and 2t children. Leaves have no children; a nonempty root has at least 1 key.</li>\n<li>All leaves are at the same depth. Height \\(h \\le \\log_t \\frac{n+1}{2}\\).</li>\n<li>Insertion goes into a leaf; a full node is <strong>split</strong> and its middle key moves up. The tree grows only at the root.</li>\n</ul>\n<p>In \"order m\" notation a node has at most m children (m − 1 keys) and every internal node except the root at least \\(\\lceil m/2 \\rceil\\) children. A 2-3 tree is a B-tree of order 3. In a <strong>B+ tree</strong> all records live in the leaves, which are linked for fast range queries; databases and file systems use B+ trees.</p>\n<div class=\"callout example\">\n<p><strong>Insert 10, 20, 30, 40, 50, 60, 70 into a 2-3 tree (at most 2 keys per node).</strong></p>\n<table class=\"data\">\n<thead><tr><th>Insert</th><th>What happens</th><th>Tree</th></tr></thead>\n<tbody>\n<tr><td>10, 20</td><td>fit in the root</td><td>[10 20]</td></tr>\n<tr><td>30</td><td>[10 20 30] overflows: split, 20 moves up</td><td>[20] → [10], [30]</td></tr>\n<tr><td>40</td><td>joins the leaf [30]</td><td>[20] → [10], [30 40]</td></tr>\n<tr><td>50</td><td>[30 40 50] splits, 40 moves up</td><td>[20 40] → [10], [30], [50]</td></tr>\n<tr><td>60</td><td>joins [50]</td><td>[20 40] → [10], [30], [50 60]</td></tr>\n<tr><td>70</td><td>[50 60 70] splits, 60 up; root [20 40 60] splits, 40 up: new root</td><td>[40] → [20], [60]; then [10], [30] under 20 and [50], [70] under 60</td></tr>\n</tbody>\n</table>\n</div>\n\n<div class=\"widget\" data-widget=\"bst-avl\" data-opts='{\"mode\": \"avl\"}'></div>\n<p><strong>Try it (4 minutes).</strong> Choose <strong>AVL balanced</strong>. In <strong>Patient record keys: operations</strong>, enter <code>insert 10; insert 20; insert 30; insert 25; insert 28</code> and press <strong>Apply</strong>. Use Next or click trace rows: after inserting 30, expect a left rotation at 10; after inserting 28, expect a left rotation at 25 followed by a right rotation at 30 (LR). Press <strong>Last step</strong>. The final tree is \\(20(10,\\,28(25,30))\\): root 20, inorder 10 → 20 → 25 → 28 → 30, level order 20 → 10 → 28 → 25 → 30. The widget counts height in levels (empty 0, leaf 1); the text above counts edges (empty −1, leaf 0). Balance factors and rotations are identical in both conventions.</p>\n\n<div class=\"callout exam\">\n<p>Past papers ask: which statement about AVL / red-black / complete trees is correct or false (height bounds, \"perfectly balanced\", \"strict binary tree\", cost of deletion, library use); and which fix applies in a given red-black deletion case (both nephews black means recolour the sibling red and push the black up).</p>\n</div>\n",
      "keyPoints": [
        "Rotations restructure a BST in O(1) and preserve the inorder order",
        "AVL: |h(left) − h(right)| ≤ 1 at every node; four cases LL, RR (single rotation), LR, RL (double rotation)",
        "Minimum nodes of an AVL tree of height h: N(h) = N(h−1) + N(h−2) + 1 → 1, 2, 4, 7, 12, 20, 33; logarithmic height (asymptotic coefficient about 1.44)",
        "Red-black rules: black root and NIL leaves, no red-red parent-child, equal black-height on all paths; height ≤ 2 log₂(n + 1)",
        "RB deletion, sibling black with both nephews black: colour the sibling red and move the extra black up to the parent",
        "All operations in AVL and red-black trees are O(log n) worst case; deletion is not O(1)",
        "AVL is more tightly balanced (faster lookups); red-black does fewer rotations and is the usual library choice",
        "B-tree of minimum degree t: t − 1 to 2t − 1 keys per non-root node, all leaves at one depth, split on overflow, grows at the root"
      ],
      "videos": [
        {
          "id": "jDM6_TnYIqE",
          "note": "AVL insertion and the four rotations, built from a sequence"
        },
        {
          "id": "A3JZinzkMpk",
          "note": "Red-black insertions case by case in 5 minutes"
        },
        {
          "id": "aZjYr87r1b8",
          "note": "Optional: B-trees and B+ trees and why databases use them"
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Keys 30, 20, 10 are inserted into an empty AVL tree. Which fix is applied and what is the root afterwards?",
          "options": [
            "LL case, right rotation; root 20",
            "RR case, left rotation; root 20",
            "LR case, double rotation; root 10",
            "No rotation; root 30"
          ],
          "answer": 0,
          "explain": "10 goes into the left subtree of 30's left child 20: bf(30) = +2, LL case. A right rotation at 30 makes 20 the root with children 10 and 30."
        },
        {
          "type": "numeric",
          "q": "What is the minimum number of nodes in an AVL tree of height 5 (a single node has height 0)?",
          "answer": 20,
          "tolerance": 0,
          "explain": "N(h) = N(h−1) + N(h−2) + 1: 1, 2, 4, 7, 12, 20."
        },
        {
          "type": "tf",
          "q": "In a red-black tree, the longest path from the root to a leaf is at most twice as long as the shortest.",
          "answer": true,
          "explain": "All paths have the same number of black nodes and no two reds are adjacent, so a path can at most interleave one red after each black."
        },
        {
          "type": "multi",
          "q": "Which statements are true? (choose all that apply)",
          "options": [
            "Every AVL tree is a full (strict) binary tree",
            "Search in a red-black tree with n keys is O(log n) in the worst case",
            "Deleting from an AVL tree is O(1)",
            "A B-tree keeps all its leaves at the same depth"
          ],
          "answer": [
            1,
            3
          ],
          "explain": "An AVL tree may contain nodes with a single child, and deletion requires an O(log n) search plus rebalancing. Red-black height ≤ 2 log₂(n+1), and B-trees grow only at the root so all leaves stay level."
        },
        {
          "type": "mcq",
          "q": "During red-black deletion, x is double black, its sibling w is black and w's far child is red. What is the fix?",
          "options": [
            "Colour w red and move the black up",
            "Rotate at the parent; w takes the parent's colour; the parent and the far nephew become black",
            "Rotate at w and swap the colours of w and the near nephew",
            "Recolour the root red"
          ],
          "answer": 1,
          "explain": "That is case 4, which ends the fix-up. Option 1 is case 2 (both nephews black); option 3 is case 3 (near nephew red, far nephew black)."
        }
      ],
      "examQuestions": [
        "1403-061",
        "1403-062",
        "1404-060"
      ]
    },
    {
      "id": "m13-l16",
      "title": "Hash tables: chaining and open addressing",
      "minutes": 35,
      "topics": [
        "DS-07"
      ],
      "html": "<div class=\"callout exam\">\n<p><strong>Study overview — further study.</strong> Hashing is prescribed by DS-07; no hashing question appears in the supplied 1400–1404 papers. Practise tracing slots, counting probes and recognising collision/deletion traps. A hash function maps a key k to a slot; a collision means two keys share a home slot. With m = 7, both 50 and 85 have home slot 1; linear probing puts 85 in slot 2 if slot 1 is occupied.</p>\n<p><strong>Essential notation:</strong> \\(\\alpha=n/m\\) is load factor (stored keys divided by slots). Expected constant-time lookup assumes a suitable hash distribution and controlled load; worst-case lookup is linear. <strong>Trap:</strong> deletion must preserve a probe chain with a tombstone. <strong>Lab, 4 minutes:</strong> reproduce the seven-key example below, then change only the collision rule.</p>\n</div>\n\n<p>A <span class=\"term\" data-term=\"Hash table\">hash table</span> stores keys in an array of m slots and computes the slot directly from the key with a <strong>hash function</strong> \\(h(k)\\). Search, insert and delete then take \\(O(1)\\) on average, which no comparison-based structure can match. The catch: two keys can hash to the same slot (a <span class=\"term\" data-term=\"Collision\">collision</span>), and the worst case is \\(O(n)\\).</p>\n<div class=\"callout clinical\">\n<p>Looking up a patient by national ID among millions of records: a balanced tree needs about 20 comparisons, a hash table about one or two probes. Hashing is also how de-identification pipelines map identifiers to pseudonyms consistently (with cryptographic hashes, a different family from the table-indexing hashes here).</p>\n</div>\n\n<h2>Hash functions</h2>\n<ul>\n<li><strong>Division method</strong>: \\(h(k) = k \\bmod m\\). Choose m prime and not close to a power of 2.</li>\n<li><strong>Multiplication method</strong>: \\(h(k) = \\lfloor m \\,(kA \\bmod 1) \\rfloor\\) with a constant \\(0 \\lt A \\lt 1\\) (Knuth suggests \\(A \\approx (\\sqrt5 - 1)/2\\)); here m can be a power of 2.</li>\n<li>A good hash spreads keys uniformly and is fast to compute. The <strong>load factor</strong> is \\(\\alpha = n/m\\).</li>\n</ul>\n\n<h2>Resolving collisions</h2>\n<h3>Separate chaining</h3>\n<p>Each slot holds a linked list of all keys hashed there. Insert at the head \\(O(1)\\); search costs \\(\\Theta(1 + \\alpha)\\) on average under uniform hashing; \\(\\alpha\\) may exceed 1.</p>\n<h3>Open addressing</h3>\n<p>All keys live in the table itself (\\(\\alpha \\le 1\\)). On a collision, probe a sequence of slots \\(h(k, 0), h(k, 1), \\dots\\) until an empty one:</p>\n<div class=\"callout math\">\n<ul>\n<li>Linear probing: \\(h(k, i) = (h'(k) + i) \\bmod m\\). Simple, cache-friendly, suffers <em>primary clustering</em> (long runs of filled slots grow).</li>\n<li>Quadratic probing: \\(h(k, i) = (h'(k) + c_1 i + c_2 i^2) \\bmod m\\), often \\((h'(k) + i^2) \\bmod m\\). Avoids primary clustering but has secondary clustering; may fail to find a free slot unless m and the constants are chosen well.</li>\n<li>Double hashing: \\(h(k, i) = (h_1(k) + i\\,h_2(k)) \\bmod m\\), with \\(h_2(k) \\ne 0\\) and coprime to m. Closest to ideal uniform hashing.</li>\n</ul>\n<p>Expected probes under uniform hashing, with \\(0\\lt\\alpha\\lt1\\) and the successful-search bound averaged over stored keys: unsuccessful search \\(\\le \\dfrac{1}{1 - \\alpha}\\); successful search \\(\\le \\dfrac{1}{\\alpha} \\ln \\dfrac{1}{1-\\alpha}\\). At \\(\\alpha = 0.5\\): at most 2 and about 1.39. For linear probing Knuth's estimates are \\(\\tfrac12\\big(1 + \\tfrac{1}{(1-\\alpha)^2}\\big)\\) and \\(\\tfrac12\\big(1 + \\tfrac{1}{1-\\alpha}\\big)\\).</p>\n</div>\n\n<div class=\"callout example\">\n<p><strong>Insert 50, 700, 76, 85, 92, 73, 101 into a table of size m = 7 with \\(h(k) = k \\bmod 7\\).</strong> Home slots: 50 → 1, 700 → 0, 76 → 6, 85 → 1, 92 → 1, 73 → 3, 101 → 3.</p>\n<table class=\"data\">\n<thead><tr><th>Key</th><th>h(k)</th><th>Linear probing: slots tried</th><th>Placed</th><th>Probes</th></tr></thead>\n<tbody>\n<tr><td>50</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>\n<tr><td>700</td><td>0</td><td>0</td><td>0</td><td>1</td></tr>\n<tr><td>76</td><td>6</td><td>6</td><td>6</td><td>1</td></tr>\n<tr><td>85</td><td>1</td><td>1 (full), 2</td><td>2</td><td>2</td></tr>\n<tr><td>92</td><td>1</td><td>1, 2 (full), 3</td><td>3</td><td>3</td></tr>\n<tr><td>73</td><td>3</td><td>3 (full), 4</td><td>4</td><td>2</td></tr>\n<tr><td>101</td><td>3</td><td>3, 4 (full), 5</td><td>5</td><td>3</td></tr>\n</tbody>\n</table>\n<p>Final table (slot: key): 0: 700, 1: 50, 2: 85, 3: 92, 4: 73, 5: 101, 6: 76. Average probes for a successful search = \\((1+1+1+2+3+2+3)/7 = 13/7 \\approx 1.86\\). The filled slots form one long run: primary clustering in action.</p>\n<p><strong>Quadratic probing</strong> \\((h(k) + i^2) \\bmod 7\\) on the same keys: 85 tries 1, then 2 → slot 2; 92 tries 1, 2, then \\(1 + 4 = 5\\) → slot 5; 73 → slot 3; 101 tries 3, then 4 → slot 4. Table: 0: 700, 1: 50, 2: 85, 3: 73, 4: 101, 5: 92, 6: 76.</p>\n<p><strong>Chaining</strong> instead: slot 0: 700; slot 1: 50 → 85 → 92; slot 3: 73 → 101; slot 6: 76 (insertion at the tail shown; at the head the order reverses).</p>\n</div>\n\n<div class=\"callout pitfall\">\n<p>In open addressing you cannot simply empty a slot on deletion: a later search would stop at the hole and miss keys that probed past it. Mark it \"deleted\" (a tombstone) instead, which search skips over and insertion may reuse.</p>\n</div>\n\n<div class=\"widget\" data-widget=\"hashing\"></div>\n<p><strong>Try it (4 minutes).</strong> Choose <strong>Linear probing</strong>, <strong>k mod m (division)</strong>, and set <strong>Table size m</strong> to 7. In <strong>Operations</strong>, enter <code>insert 50 700 76 85 92 73 101</code>, press <strong>Run</strong>. Run opens the final state; use First step and Next to replay the probe trace. Slots 0 through 6 should contain 700, 50, 85, 92, 73, 101, 76; the successful-search average is \\(13/7\\approx1.86\\) probes. Now choose <strong>Quadratic probing</strong>, set c1 = 0 and c2 = 1, and press Run again to see the final state. Key 92 probes 1, 2, 5 and lands at slot 5; final slots are 700, 50, 85, 73, 101, 92, 76. This example succeeds despite filling the table; quadratic probing does not generally guarantee finding an empty slot at high load. The uniform-hashing bounds containing \\(1/(1-\\alpha)\\) require \\(\\alpha&lt;1\\) and do not give a finite guarantee for this full-table example.</p>\n\n<div class=\"callout exam\">\n<p>further study: no hashing question appears in the 1400–1404 papers. Standard textbook exercises include the final table after inserting keys with linear or quadratic probing (keep a table of slots tried), the average number of probes, the effect of load factor, and the average versus worst-case cost (\\(O(1)\\) versus \\(O(n)\\)). Watch whether a question numbers slots from 0 or 1 and whether chains insert at the head or tail.</p>\n</div>\n",
      "keyPoints": [
        "Hash table: average O(1) search, insert and delete; worst case O(n) when all keys collide",
        "Load factor α = n/m; chaining allows α > 1, open addressing needs α ≤ 1",
        "Division method h(k) = k mod m with m prime, away from powers of 2",
        "Linear probing (h + i) mod m causes primary clustering; quadratic (h + i²) mod m and double hashing h₁ + i·h₂ reduce clustering",
        "Uniform hashing: unsuccessful search ≤ 1/(1 − α) probes; chaining: Θ(1 + α)",
        "Deletion under open addressing uses a 'deleted' marker, not an empty slot",
        "For traces, list every slot tried for every key and count probes"
      ],
      "videos": [
        {
          "id": "KyUTuwz_b7Q",
          "note": "Hash functions, collisions and linear probing, visually"
        },
        {
          "id": "zeMa9sg-VJM",
          "note": "Practice: chaining and linear probing by hand"
        },
        {
          "id": "0M_kIqhwbFo",
          "note": "Optional: MIT lecture on hashing with chaining and why it is O(1) on average"
        }
      ],
      "check": [
        {
          "type": "mcq",
          "q": "Keys 12, 22, 32 are inserted with linear probing into a table of size 10 using \\(h(k) = k \\bmod 10\\). Where does 32 go?",
          "options": [
            "Slot 2",
            "Slot 3",
            "Slot 4",
            "Slot 5"
          ],
          "answer": 2,
          "explain": "All three hash to 2: 12 takes 2, 22 probes 2 then 3, 32 probes 2, 3, then 4."
        },
        {
          "type": "numeric",
          "q": "With uniform hashing and open addressing at load factor α = 0.75, what is the upper bound on the expected number of probes in an unsuccessful search?",
          "answer": 4,
          "tolerance": 0,
          "explain": "\\(1/(1 - \\alpha) = 1/0.25 = 4\\)."
        },
        {
          "type": "tf",
          "q": "Separate chaining allows a load factor greater than 1.",
          "answer": true,
          "explain": "Each slot holds a list of any length, so n can exceed m; the average search cost is Θ(1 + α)."
        },
        {
          "type": "mcq",
          "q": "Which problem is specific to linear probing?",
          "options": [
            "Primary clustering",
            "Chains longer than the table",
            "Keys cannot be found after insertion",
            "It needs two hash functions"
          ],
          "answer": 0,
          "explain": "Filled slots form long contiguous runs that keep growing because any key landing in the run extends it. Double hashing needs two functions; chaining has chains."
        }
      ],
      "examQuestions": []
    }
  ],
  "flashcards": [
    {
      "id": "m13-f40",
      "topics": [
        "PRG-01"
      ],
      "front": "How do you trace code by hand? And in C, what are <code>7 / 2</code> and <code>i /= 2</code> for integers?",
      "back": "One column per variable, one row per loop pass; write the values after each line runs. <code>7 / 2</code> is 3 (integer division drops the remainder); <code>i /= 2</code> means <code>i = i / 2</code>."
    },
    {
      "id": "m13-f41",
      "topics": [
        "ALG-A02"
      ],
      "front": "A loop counter (a) increases by a constant, (b) doubles or halves, (c) is squared on each pass. How many passes?",
      "back": "(a) \\(\\Theta(n)\\) (b) \\(\\Theta(\\lg n)\\) (c) \\(\\Theta(\\lg\\lg n)\\). Nested loops multiply; loops one after another add; a dependent inner loop needs a sum such as \\(1 + \\dots + n = \\tfrac{n(n+1)}{2}\\)."
    },
    {
      "id": "m13-f42",
      "topics": [
        "ALG-A01"
      ],
      "front": "Define \\(O\\), \\(\\Omega\\) and \\(\\Theta\\) in one line each.",
      "back": "\\(f = O(g)\\): \\(f(n) \\le c\\,g(n)\\) for all large \\(n\\) (upper bound). \\(f = \\Omega(g)\\): \\(f(n) \\ge c\\,g(n)\\) for all large \\(n\\) (lower bound). \\(f = \\Theta(g)\\): both, so the same order."
    },
    {
      "id": "m13-f43",
      "topics": [
        "ALG-A01"
      ],
      "front": "Put in order of growth: \\(n\\lg n\\), \\(\\lg\\lg n\\), \\(2^n\\), \\(\\sqrt{n}\\), \\(n!\\), \\(\\lg^* n\\), \\(n^2\\), \\(\\lg n\\), \\(n^{1/\\lg n}\\).",
      "back": "\\(n^{1/\\lg n} = 2\\) (a constant) \\(\\lt \\lg^* n \\lt \\lg\\lg n \\lt \\lg n \\lt \\sqrt{n} \\lt n\\lg n \\lt n^2 \\lt 2^n \\lt n!\\)."
    },
    {
      "id": "m13-f44",
      "topics": [
        "ALG-A03"
      ],
      "front": "How do you trace a recursive print function?",
      "back": "Write the base case first. Build the smallest non-base output, then substitute it into the next size; preserve the order of every print and recursive call. Two calls on the same tail duplicate its output."
    },
    {
      "id": "m13-f45",
      "topics": [
        "ALG-A03"
      ],
      "front": "How many calls does naive fib(5) make, and why can memoisation help?",
      "back": "15 calls: \\(C(n)=1+C(n-1)+C(n-2)\\), \\(C(0)=C(1)=1\\). fib(3) is solved twice and fib(2) three times. Storing each subproblem result removes repeated work, giving linear time."
    },
    {
      "id": "m13-f46",
      "topics": [
        "ALG-A04"
      ],
      "front": "For \\(T(n)=aT(n/b)+n^c\\), how do you choose the master-theorem case?",
      "back": "Compare \\(c\\) with \\(\\log_b a\\). Smaller: \\(\\Theta(n^{\\log_b a})\\); equal: multiply by \\(\\lg n\\); larger: \\(\\Theta(n^c)\\), after checking case-3 regularity. For pure powers with c larger, \\(a/b^c&lt;1\\) supplies it."
    },
    {
      "id": "m13-f47",
      "topics": [
        "ALG-A04"
      ],
      "front": "Can the master theorem solve \\(2T(n-1)+1\\)? What is the answer with T(0)=0?",
      "back": "No: the child size is n−1 rather than n/b. Unroll: \\(T(n)=2^n-1\\), exponential. Unequal splits and square-root arguments also need another method."
    },
    {
      "id": "m13-f48",
      "topics": [
        "DS-06"
      ],
      "front": "What does an AVL rotation preserve, and what does the balance factor measure?",
      "back": "It preserves inorder/sorted key order. \\(bf=h(left)-h(right)\\) must be −1,0,+1 at every node. LL/RR need one rotation; LR/RL need two. The height convention may shift by one, but bf does not change."
    },
    {
      "id": "m13-f49",
      "topics": [
        "DS-06"
      ],
      "front": "Insert 10, 20, 30, 25, 28 in an AVL tree. What rotations and final shape result?",
      "back": "After 30: left rotation at 10 (RR). After 28: left at 25, then right at 30 (LR). Final \\(20(10,28(25,30))\\); inorder10,20,25,28,30."
    },
    {
      "id": "m13-f50",
      "topics": [
        "DS-06"
      ],
      "front": "Red-black deletion: sibling black and both nephews black. What happens?",
      "back": "Recolour the sibling red and move the extra black to the parent; no rotation in this case. A red parent becomes black and stops the fix; a black parent carries the extra black upward."
    },
    {
      "id": "m13-f51",
      "topics": [
        "DS-06"
      ],
      "front": "A complete tree has 7 nodes. Height? Levels? Is AVL always strictly shorter than red-black?",
      "back": "2 edges of height, 3 levels. In general complete height \\(\\lfloor\\lg n\\rfloor\\), levels one more. AVL has a tighter worst-case bound; individual AVL/RB trees may have the same height."
    },
    {
      "id": "m13-f52",
      "topics": [
        "DS-07"
      ],
      "front": "What is load factor, and what do average constant-time hash operations assume?",
      "back": "\\(\\alpha=n/m\\), stored keys divided by slots. Good distribution and controlled load. Chaining has expected \\(\\Theta(1+\\alpha)\\) search; open-addressing search bounds need \\(\\alpha&lt;1\\). Worst-case search can be linear."
    },
    {
      "id": "m13-f53",
      "topics": [
        "DS-07"
      ],
      "front": "How do linear probing, quadratic probing and double hashing resolve collisions?",
      "back": "Linear: \\((h(k)+i)\\bmod m\\). Quadratic: \\((h(k)+c_1i+c_2i^2)\\bmod m\\). Double: \\((h_1(k)+ih_2(k))\\bmod m\\); h2 must be nonzero and coprime to m. Count each examined slot as one probe."
    },
    {
      "id": "m13-f54",
      "topics": [
        "DS-07"
      ],
      "front": "Why use a tombstone when deleting from an open-addressed hash table?",
      "back": "An empty slot ends an unsuccessful search. Clearing a slot can hide later collided keys; a tombstone preserves the search path and may be reused on insertion."
    },
    {
      "id": "m13-f55",
      "topics": [
        "DS-07"
      ],
      "front": "m = 7, linear probing, keys 50, 700, 76, 85, 92, 73, 101. Final slots and average successful probes?",
      "back": "Slots 0..6: 700, 50, 85, 92, 73, 101, 76. Probe counts 1,1,1,2,3,2,3: average \\(13/7\\approx1.86\\). With quadratic c1=0,c2=1,92 lands in slot 5."
    },
    {
      "id": "m13-f56",
      "topics": [
        "ALG-A06"
      ],
      "front": "Insertion sort: running time in terms of inversions; best and worst case.",
      "back": "\\(\\Theta(n + I)\\), where I is the number of inversions (pairs \\(i \\lt j\\) with \\(A[i] \\gt A[j]\\)). Best \\(\\Theta(n)\\) on sorted input; worst \\(\\Theta(n^2)\\) on reversed input (\\(I = n(n-1)/2\\)). Stable, in place, adaptive."
    },
    {
      "id": "m13-f57",
      "topics": [
        "ALG-A07"
      ],
      "front": "Merge sort: recurrence, running time, memory, stability.",
      "back": "\\(T(n) = 2T(n/2) + \\Theta(n) = \\Theta(n \\lg n)\\) in the best, average and worst case; \\(\\Theta(n)\\) extra memory; stable (take the left item on ties)."
    },
    {
      "id": "m13-f58",
      "topics": [
        "ALG-A08"
      ],
      "front": "Quicksort: when is it \\(\\Theta(n^2)\\), and how is that avoided?",
      "back": "When every pivot is the smallest or largest item of its range, for example sorted input with the first or last item as pivot: \\(T(n) = T(n-1) + \\Theta(n)\\). A random or median-of-three pivot gives \\(\\Theta(n \\lg n)\\) expected time."
    },
    {
      "id": "m13-f59",
      "topics": [
        "ALG-A06",
        "ALG-A07",
        "ALG-A08"
      ],
      "front": "Which comparison sorts are stable, and which are in place?",
      "back": "Stable: insertion, bubble, merge. Not stable: selection, quick, heap. In place: insertion, bubble, selection, heap, and quick (plus its \\(O(\\lg n)\\) stack). Not in place: merge (\\(\\Theta(n)\\) extra)."
    },
    {
      "id": "m13-f60",
      "topics": [
        "ALG-A10"
      ],
      "front": "The lower bound for comparison sorting, and the reason for it.",
      "back": "At least \\(\\lceil \\lg n! \\rceil = \\Theta(n \\lg n)\\) comparisons in the worst case: the comparison tree needs a leaf for each of the \\(n!\\) orders, and a tree of height h has at most \\(2^h\\) leaves."
    },
    {
      "id": "m13-f61",
      "topics": [
        "ALG-A10"
      ],
      "front": "Counting, radix and bucket sort: running time and the condition each needs.",
      "back": "Counting: \\(\\Theta(n + k)\\) for integer keys 0 to k (stable). Radix: \\(\\Theta(d(n + k))\\) with a stable linear sort per digit, least significant first. Bucket: expected \\(\\Theta(n)\\) for evenly spread keys, worst case \\(\\Theta(n^2)\\)."
    },
    {
      "id": "m13-f62",
      "topics": [
        "ALG-A11"
      ],
      "front": "Binary search: maximum comparisons, and the average for a successful search.",
      "back": "At most \\(\\lfloor \\lg n \\rfloor + 1\\). Average: \\(\\sum (\\text{level} \\times \\text{items on that level}) / n\\), with up to \\(2^{i-1}\\) items on level i. Examples: n = 7 gives 17/7 ≈ 2.43; n = 15 gives 49/15 ≈ 3.27."
    },
    {
      "id": "m13-f63",
      "topics": [
        "ALG-A11"
      ],
      "front": "Find a value occurring more than n/2 (or n/3) times in \\(O(n)\\) time and \\(O(1)\\) memory.",
      "back": "Boyer–Moore vote: a candidate and a counter; equal +1, different −1, at 0 take the next value as candidate. For more than n/3 keep two candidates and two counters. Verify the candidates in a second pass."
    },
    {
      "id": "m13-f64",
      "topics": [
        "ALG-A05",
        "ALG-A12",
        "ALG-A13"
      ],
      "front": "Divide and conquer, greedy or dynamic programming: the one-question test for each.",
      "back": "Do subproblems repeat? Dynamic programming (store their answers). Can one locally best choice be proved safe? Greedy. Independent parts whose answers combine? Divide and conquer."
    },
    {
      "id": "m13-f65",
      "topics": [
        "ALG-A12"
      ],
      "front": "Huffman coding: the rule, its cost, and the code lengths for a 45, b 13, c 12, d 16, e 9, f 5.",
      "back": "Repeatedly merge the two least frequent nodes; \\(O(n \\lg n)\\) with a priority queue. Lengths a 1; b, c, d 3; e, f 4: 224 bits per 100 characters against 300 for a fixed 3-bit code."
    },
    {
      "id": "m13-f66",
      "topics": [
        "ALG-A13"
      ],
      "front": "0-1 knapsack: recurrence and running time. Why not greedy?",
      "back": "\\(K(i, c) = K(i-1, c)\\) if \\(w_i \\gt c\\), otherwise \\(\\max(K(i-1, c),\\, K(i-1, c - w_i) + v_i)\\); \\(\\Theta(nW)\\), pseudo-polynomial. The ratio rule fails: W = 50 with (60, 10), (100, 20), (120, 30) gives 160 instead of 220."
    },
    {
      "id": "m13-f67",
      "topics": [
        "ALG-A13"
      ],
      "front": "Longest common subsequence: recurrence and cost.",
      "back": "\\(L(i, j) = L(i-1, j-1) + 1\\) if \\(x_i = y_j\\), otherwise \\(\\max(L(i-1, j), L(i, j-1))\\); \\(\\Theta(mn)\\) time. Example: ACGT and AGCT have LCS length 3 (ACT or AGT)."
    },
    {
      "id": "m13-f68",
      "topics": [
        "DS-08"
      ],
      "front": "Adjacency list against adjacency matrix: memory, edge test, full traversal.",
      "back": "List: \\(\\Theta(V + E)\\) memory, edge test \\(O(\\text{degree})\\), traversal \\(O(V + E)\\). Matrix: \\(\\Theta(V^2)\\) memory, edge test \\(O(1)\\), traversal \\(\\Theta(V^2)\\). Lists suit sparse graphs, matrices dense ones."
    },
    {
      "id": "m13-f69",
      "topics": [
        "GR-01"
      ],
      "front": "BFS against DFS: data structure, visiting pattern, typical use.",
      "back": "BFS: queue, rings of increasing distance, fewest-edge paths in unweighted graphs. DFS: recursion or a stack, deep first with backtracking, cycles, components and topological order. Both \\(O(V + E)\\) with adjacency lists."
    },
    {
      "id": "m13-f70",
      "topics": [
        "GR-01"
      ],
      "front": "Two quick graph tests: bipartite, and Euler circuit or path.",
      "back": "Bipartite (two-colourable) exactly when there is no odd cycle: colour by BFS layers, \\(O(V + E)\\). Euler circuit: connected and all degrees even; Euler path: exactly two odd-degree vertices (its ends)."
    },
    {
      "id": "m13-f71",
      "topics": [
        "GR-02"
      ],
      "front": "Topological sort: when does one exist, how is it found, and what does it cost?",
      "back": "Only for a DAG (no directed cycle). Kahn: repeatedly output a vertex of in-degree 0 and delete its edges; or list vertices in reverse DFS finishing order. \\(O(V + E)\\)."
    },
    {
      "id": "m13-f72",
      "topics": [
        "GR-04"
      ],
      "front": "Kruskal against Prim: the rule and the running times.",
      "back": "Kruskal: edges in increasing weight, skip any that closes a cycle; \\(O(E \\lg V)\\). Prim: grow one tree by its cheapest leaving edge; \\(O(V^2)\\) array, \\(O(E \\lg V)\\) binary heap, \\(O(E + V \\lg V)\\) Fibonacci heap."
    },
    {
      "id": "m13-f73",
      "topics": [
        "GR-04"
      ],
      "front": "Five facts about minimum spanning trees that statement questions test.",
      "back": "\\(V - 1\\) edges and no cycle; unique when weights are distinct; negative weights are fine; the heaviest edge of the graph can be in it (a bridge); the unique heaviest edge of a cycle is never in it."
    },
    {
      "id": "m13-f74",
      "topics": [
        "GR-03"
      ],
      "front": "Dijkstra's algorithm: the rule, the requirement, the costs.",
      "back": "Finalise the unvisited vertex with the smallest distance and relax its edges. Non-negative weights only. \\(O(V^2)\\) array, \\(O((V + E) \\lg V)\\) binary heap, \\(O(E + V \\lg V)\\) Fibonacci heap."
    },
    {
      "id": "m13-f75",
      "topics": [
        "GR-03"
      ],
      "front": "Which shortest-path algorithm for which situation?",
      "back": "Unweighted: BFS, \\(O(V + E)\\). Non-negative weights: Dijkstra. Negative edges or negative-cycle detection: Bellman–Ford, \\(O(VE)\\). All pairs: Floyd–Warshall, \\(\\Theta(V^3)\\) (dynamic programming)."
    },
    {
      "id": "m13-f76",
      "topics": [
        "GR-05"
      ],
      "front": "Max-flow min-cut theorem, and how to use it on a drawn network.",
      "back": "Maximum flow value = minimum capacity of an s–t cut (edges from the s side to the t side only). Find augmenting paths until stuck, then exhibit a cut with the same capacity as your flow: that proves it is maximal."
    },
    {
      "id": "m13-f77",
      "topics": [
        "GR-05"
      ],
      "front": "Residual graph, Ford–Fulkerson and Edmonds–Karp.",
      "back": "Residual graph: spare capacity forward plus a backward edge for every unit of flow (to reroute). Ford–Fulkerson augments along any residual s–t path, \\(O(E f^*)\\) for integer capacities; Edmonds–Karp uses BFS paths, \\(O(VE^2)\\)."
    },
    {
      "id": "m13-f78",
      "topics": [
        "ALG-A14"
      ],
      "front": "Define P, NP, NP-hard and NP-complete.",
      "back": "P: solvable in polynomial time. NP: yes-answers checkable in polynomial time. NP-hard: every NP problem reduces to it. NP-complete: NP-hard and in NP (e.g. SAT, 3-colouring, vertex cover). P ⊆ NP; P = NP is open."
    },
    {
      "id": "m13-f79",
      "topics": [
        "ALG-A14"
      ],
      "front": "Approximation ratios to remember: vertex cover and bin packing.",
      "back": "Vertex cover: take both ends of any uncovered edge, ratio 2. Bin packing: First Fit about 1.7, First Fit Decreasing about 11/9; nothing below 3/2 unless P = NP (2-bin packing is the partition problem)."
    },
    {
      "id": "m13-f80",
      "topics": [
        "CAI-06"
      ],
      "front": "The four approaches to defining AI. Where do the Turing test and cognitive science belong?",
      "back": "Thinking humanly (cognitive modelling: cognitive science), acting humanly (the Turing test), thinking rationally (logic, laws of thought), acting rationally (rational agents). The text-only Turing test needs no computer vision; the total Turing test does."
    },
    {
      "id": "m13-f81",
      "topics": [
        "CAI-01"
      ],
      "front": "Breadth-first, uniform-cost, depth-first and iterative deepening: complete, optimal, memory?",
      "back": "BFS: complete, optimal for equal costs, \\(O(b^d)\\) memory. UCS: complete and optimal for positive costs. DFS: neither, \\(O(bm)\\) memory. IDS: complete, optimal for equal costs, \\(O(b^d)\\) time, \\(O(bd)\\) memory."
    },
    {
      "id": "m13-f82",
      "topics": [
        "CAI-01"
      ],
      "front": "A*: which node is expanded, and when is it optimal?",
      "back": "The frontier node with the smallest \\(f = g + h\\). Optimal with an admissible h (never overestimates) for tree search, a consistent h (\\(h(n) \\le c + h(n')\\)) for graph search. Consistent implies admissible."
    },
    {
      "id": "m13-f83",
      "topics": [
        "CAI-02"
      ],
      "front": "Alpha-beta pruning: what are α and β, and when is a branch pruned?",
      "back": "α: the best value MAX can guarantee so far (raised at MAX nodes). β: the best value MIN can guarantee (lowered at MIN nodes). Prune the remaining children when \\(\\alpha \\ge \\beta\\). Same result as minimax; about \\(b^{d/2}\\) leaves with perfect ordering."
    },
    {
      "id": "m13-f84",
      "topics": [
        "CAI-03"
      ],
      "front": "CSP backtracking: which variable next, which value first, and what does forward checking do?",
      "back": "Variable: minimum remaining values (fewest legal values), ties by the degree heuristic (most constraints with unassigned variables). Value: least constraining first. Forward checking deletes the neighbours' values that the new assignment rules out and backtracks on an empty domain."
    },
    {
      "id": "m13-f85",
      "topics": [
        "CAI-03"
      ],
      "front": "Costs: one arc revision, AC-3, a tree-structured CSP, cutset conditioning.",
      "back": "One arc \\(O(d^2)\\); AC-3 \\(O(c\\,d^3)\\); tree CSP \\(O(n d^2)\\) without backtracking; cutset of size c: \\(O(d^c (n - c) d^2)\\). A cutset variable must lie on every cycle it is meant to break."
    },
    {
      "id": "m13-f86",
      "topics": [
        "CAI-04"
      ],
      "front": "Converting to CNF, the resolution rule, forward against backward chaining.",
      "back": "A ⇒ B becomes ¬A ∨ B; push ¬ inward; distribute ∨ over ∧. From (A ∨ x) and (B ∨ ¬x) infer (A ∨ B). Horn KBs: forward chaining is data-driven, backward chaining goal-driven; both linear, backward usually cheaper for one query."
    },
    {
      "id": "m13-f87",
      "topics": [
        "CAI-05"
      ],
      "front": "Bayesian networks: chain, fork and collider rules.",
      "back": "Chain A → B → C and fork A ← B → C: A and C are dependent, but independent given B. Collider A → B ← C: A and C are independent, but dependent once B or a descendant of B is observed (explaining away)."
    },
    {
      "id": "m13-f130",
      "topics": [
        "PRG-02"
      ],
      "front": "What do <code>&amp;x</code>, <code>*p</code> and <code>p-&gt;next</code> mean in C?",
      "back": "<code>&amp;x</code>: the address of x. <code>*p</code>: the value stored at the address in p. <code>p-&gt;next</code>: the next field of the record p points to, the same as <code>(*p).next</code>."
    },
    {
      "id": "m13-f131",
      "topics": [
        "DS-01"
      ],
      "front": "Singly linked list: cost of search, insert at the head, delete the head, delete the last node?",
      "back": "\\(O(n)\\), \\(O(1)\\), \\(O(1)\\), \\(O(n)\\). Deleting the last node needs its predecessor, even with a tail pointer; a doubly linked list with a tail does it in \\(O(1)\\)."
    },
    {
      "id": "m13-f132",
      "topics": [
        "DS-01"
      ],
      "front": "Array address formulas: one dimension, row-major two dimensions, packed symmetric matrix.",
      "back": "\\(\\text{base} + i \\cdot \\text{size}\\); \\(\\text{base} + (i \\cdot c + j) \\cdot \\text{size}\\) for c columns; an \\(n \\times n\\) symmetric matrix needs \\(n(n+1)/2\\) cells, with \\((i, j)\\), \\(i \\ge j\\), at position \\(i(i+1)/2 + j\\) (from 0)."
    },
    {
      "id": "m13-f133",
      "topics": [
        "DS-01"
      ],
      "front": "Every second node removed around a circle of n: who survives?",
      "back": "Write \\(n = 2^m + L\\) with \\(2^m \\le n\\) as large as possible; the survivor is position \\(2L + 1\\), counting the first node to act as 1. Example: \\(n = 10\\) gives 5."
    },
    {
      "id": "m13-f134",
      "topics": [
        "DS-02",
        "DS-03"
      ],
      "front": "Stack against queue: order, operations and cost.",
      "back": "Stack: last in, first out; push and pop at the top. Queue: first in, first out; enqueue at the rear, dequeue at the front. All \\(O(1)\\)."
    },
    {
      "id": "m13-f135",
      "topics": [
        "DS-02"
      ],
      "front": "Infix → postfix with an operator stack: when do you pop before pushing an operator?",
      "back": "Pop while the top has higher precedence, or equal precedence and the incoming operator is left-associative; never pop past \"(\". Right-associative operators do not pop equals."
    },
    {
      "id": "m13-f136",
      "topics": [
        "DS-02"
      ],
      "front": "How do you evaluate postfix, and which operand is popped first?",
      "back": "Push operands; on an operator pop the right operand, then the left, compute left op right and push the result. <code>8 2 −</code> = 6."
    },
    {
      "id": "m13-f137",
      "topics": [
        "DS-02",
        "DS-03"
      ],
      "front": "Costs: stack from two queues; queue from two stacks; reverse a queue with a stack or with queues only.",
      "back": "Stack from two queues: one of push or pop \\(O(n)\\), the other \\(O(1)\\). Queue from two stacks: \\(O(1)\\) amortised. Reversal: \\(O(n)\\) with a stack, \\(\\Theta(n^2)\\) with queues only."
    },
    {
      "id": "m13-f138",
      "topics": [
        "DS-04"
      ],
      "front": "Preorder, inorder, postorder and level order: the rule for each.",
      "back": "Preorder: node, left, right. Inorder: left, node, right. Postorder: left, right, node. Level order: row by row with a queue."
    },
    {
      "id": "m13-f139",
      "topics": [
        "DS-04"
      ],
      "front": "How many binary-tree shapes have n nodes, and how many bits does a shape need?",
      "back": "Catalan \\(C_n = \\binom{2n}{n}/(n+1)\\): 1, 1, 2, 5, 14, 42, 132 for n = 0 to 6. About \\(2n\\) bits (two child flags per node in preorder)."
    },
    {
      "id": "m13-f140",
      "topics": [
        "ALG-A09"
      ],
      "front": "Binary max-heap: array positions and operation costs.",
      "back": "From 0: children \\(2i+1, 2i+2\\), parent \\(\\lfloor (i-1)/2 \\rfloor\\). Find-max \\(O(1)\\); insert, extract-max, change-key \\(O(\\lg n)\\); build \\(O(n)\\); heapsort \\(O(n \\lg n)\\); search \\(O(n)\\)."
    },
    {
      "id": "m13-f141",
      "topics": [
        "DS-05"
      ],
      "front": "BST deletion: the three cases, and the range of the height.",
      "back": "Leaf: remove it. One child: replace the node by the child. Two children: replace by the inorder successor (smallest key on the right). Height lies between \\(\\lfloor \\lg n \\rfloor\\) and \\(n - 1\\)."
    }
  ],
  "glossary": [
    {
      "term": "Algorithm",
      "def": "A finite, exact sequence of steps that solves a problem, such as sorting records or finding a shortest route."
    },
    {
      "term": "Pseudocode",
      "def": "Code-like notation that describes an algorithm without the details of a real programming language; many exam questions use it."
    },
    {
      "term": "Trace table",
      "def": "A hand-made table with one column per variable and one row per step or loop pass, used to follow exactly what a program does."
    },
    {
      "term": "Integer division",
      "def": "Division that discards the remainder, as in C, where 7 / 2 is 3 for integers, or Python, where 7 // 2 is 3."
    },
    {
      "term": "Time complexity",
      "def": "How the number of basic steps an algorithm takes grows with the input size n, ignoring constant factors."
    },
    {
      "term": "Big-O notation",
      "def": "f(n) = O(g(n)) means f grows no faster than g: f(n) ≤ c·g(n) for some constant c and all large n. An upper bound."
    },
    {
      "term": "Big-Omega notation",
      "def": "f(n) = Ω(g(n)) means f grows at least as fast as g: f(n) ≥ c·g(n) for some constant c > 0 and all large n. A lower bound."
    },
    {
      "term": "Big-Theta notation",
      "def": "f(n) = Θ(g(n)) means f and g grow at the same rate: both the O and the Ω statements hold."
    },
    {
      "term": "Logarithm (lg)",
      "def": "lg n is log₂ n, the number of times 1 must be doubled to reach n (lg 1024 = 10). Logarithms to other bases differ only by a constant factor."
    },
    {
      "term": "Iterated logarithm",
      "def": "lg* n is the number of times lg must be applied before the result is at most 1; lg* 65536 = 4. It grows extremely slowly but without limit."
    },
    {
      "term": "Recursion",
      "def": "A function solving a problem by calling itself on smaller inputs; a base case terminates each chain of calls."
    },
    {
      "term": "Recurrence",
      "def": "An equation relating an algorithm’s running time on an input to its running time on smaller inputs, plus the work outside the recursive calls."
    },
    {
      "term": "Master theorem",
      "def": "A comparison rule for recurrences T(n)=aT(n/b)+f(n), comparing f with n^(log_b a); its cases have specific growth and regularity conditions."
    },
    {
      "term": "Memoisation",
      "def": "Store a subproblem’s result the first time it is computed and reuse it when the same subproblem appears again."
    },
    {
      "term": "Binary search tree",
      "def": "A tree in which all keys in a node’s left subtree are smaller and all in its right subtree larger, under the unique-key convention used here."
    },
    {
      "term": "AVL tree",
      "def": "A binary search tree with left and right subtree heights differing by at most one at every node; rotations maintain this invariant after updates."
    },
    {
      "term": "Red-black tree",
      "def": "A binary search tree whose colour rules forbid red parent–red child pairs and require equal black counts along paths to NIL leaves, keeping height logarithmic."
    },
    {
      "term": "B-tree",
      "def": "A balanced search tree with several ordered keys and children per internal node and all leaves at the same depth; its wide nodes suit block storage."
    },
    {
      "term": "B+ tree",
      "def": "A balanced multiway index with data records at linked leaves; internal nodes guide searches and leaf links support range scans."
    },
    {
      "term": "Rotation",
      "def": "A local change of parent/child links that preserves the inorder key order of a binary search tree."
    },
    {
      "term": "Balance factor",
      "def": "Height of the left subtree minus height of the right subtree; an AVL node requires −1,0,or1."
    },
    {
      "term": "Complete binary tree",
      "def": "A binary tree with every level full except possibly the last, whose nodes occupy the leftmost positions."
    },
    {
      "term": "Hash table",
      "def": "An array-based dictionary using a hash function to map keys to slots; collisions require an additional resolution rule."
    },
    {
      "term": "Hash function",
      "def": "A deterministic rule mapping a key to a table slot; a suitable table hash distributes the relevant keys well and is cheap to compute."
    },
    {
      "term": "Collision",
      "def": "Two different keys mapping to the same home slot in a hash table."
    },
    {
      "term": "Load factor",
      "def": "The number n of stored keys divided by the number m of table slots: α=n/m."
    },
    {
      "term": "Open addressing",
      "def": "Resolve collisions by probing other slots in the same array; all stored keys remain within that array."
    },
    {
      "term": "Separate chaining",
      "def": "Resolve a collision by storing the keys with the same home slot in a list or other collection at that slot."
    },
    {
      "term": "Tombstone",
      "def": "A deleted-slot marker that keeps an open-addressed search moving through a probe sequence rather than stopping at a false empty slot."
    },
    {
      "term": "Pointer",
      "def": "A value that stores a memory address; two pointers may refer to the same object."
    },
    {
      "term": "Array",
      "def": "Equal-size elements stored in consecutive positions; a known index permits direct address arithmetic."
    },
    {
      "term": "Linked list",
      "def": "Nodes connected by explicit address links instead of consecutive array positions."
    },
    {
      "term": "Doubly linked list",
      "def": "Each node stores both next and previous links; known-node unlinking updates neighbouring links."
    },
    {
      "term": "Circular linked list",
      "def": "The tail links to the head; traversal must stop after a known count or when returning to its starting node."
    },
    {
      "term": "Row-major order",
      "def": "Storing a two-dimensional array one row after another, so A[i][j] with c columns is at offset (i·c + j) items from the start."
    },
    {
      "term": "Stack",
      "def": "A last-in, first-out collection: items are pushed onto and popped from the top, each in O(1)."
    },
    {
      "term": "Queue",
      "def": "A first-in, first-out collection: items are added at the rear and removed from the front, each in O(1)."
    },
    {
      "term": "Deque",
      "def": "A double-ended queue that allows insertion and deletion at both ends in O(1)."
    },
    {
      "term": "Postfix notation",
      "def": "Writing each operator after its operands (a b + for a + b); it needs no parentheses and is evaluated with a stack."
    },
    {
      "term": "Circular queue",
      "def": "An array queue whose indices wrap around modulo the array size, so freed slots at the front are reused."
    },
    {
      "term": "Catalan number",
      "def": "C_n = C(2n, n)/(n + 1): 1, 1, 2, 5, 14, 42, 132, …; among other things, the number of binary-tree shapes with n nodes."
    },
    {
      "term": "Heap",
      "def": "As a data structure: a complete binary tree in an array in which every parent is at least as large (max-heap) or as small (min-heap) as its children. Not to be confused with the heap memory region."
    },
    {
      "term": "Priority queue",
      "def": "A collection that always returns the item with the highest priority next; usually implemented with a heap, giving O(lg n) insert and extract."
    },
    {
      "term": "Tree traversal",
      "def": "Visiting every node of a tree in a fixed order: preorder, inorder, postorder (depth-first) or level order (breadth-first)."
    },
    {
      "term": "Stable sort",
      "def": "A sort that keeps items with equal keys in their original relative order. Merge, insertion and bubble sort are stable; selection sort, quicksort and heapsort are not."
    },
    {
      "term": "In-place algorithm",
      "def": "An algorithm that needs only a constant amount of memory besides its input (sometimes allowing a small recursion stack). Quicksort and heapsort sort in place; merge sort does not."
    },
    {
      "term": "Inversion",
      "def": "A pair of positions whose items are out of order: an earlier item larger than a later one. A sorted array has none, a reversed one n(n − 1)/2; insertion sort makes one shift per inversion."
    },
    {
      "term": "Pivot",
      "def": "The item quicksort partitions around; afterwards it sits in its final sorted position. A pivot that is always the smallest or largest item makes quicksort quadratic."
    },
    {
      "term": "Partition",
      "def": "Rearranging an array around a pivot so that items not larger than the pivot come before it and larger items after it, in linear time; the core step of quicksort."
    },
    {
      "term": "Comparison tree",
      "def": "A binary tree (also called a decision tree) that models a comparison-based algorithm: each inner node is one comparison and each leaf one possible outcome. Its height is the worst-case number of comparisons."
    },
    {
      "term": "Counting sort",
      "def": "A non-comparison sort for integer keys from 0 to k: count each key, turn the counts into running totals (positions) and place each item; Θ(n + k) time, stable."
    },
    {
      "term": "Radix sort",
      "def": "Sorting numbers digit by digit, from the least significant digit, with a stable sort for each digit; Θ(d(n + k)) for d digits with k possible values each."
    },
    {
      "term": "Bucket sort",
      "def": "Distributing values spread over a known range into n buckets, sorting each bucket and concatenating; expected linear time when the values are evenly spread, quadratic in the worst case."
    },
    {
      "term": "Binary search",
      "def": "Searching a sorted array by comparing with the middle item and keeping only the half that can contain the target; at most ⌊lg n⌋ + 1 comparisons."
    },
    {
      "term": "Divide and conquer",
      "def": "A design method that splits a problem into independent smaller problems of the same kind, solves them recursively and combines their answers (merge sort, closest pair of points)."
    },
    {
      "term": "Greedy algorithm",
      "def": "An algorithm that builds a solution by repeatedly making the choice that looks best at the moment and never revisiting it; optimal only when the greedy-choice property and optimal substructure hold."
    },
    {
      "term": "Dynamic programming",
      "def": "A design method for problems whose subproblems overlap: each subproblem is solved once and its answer stored in a table, top-down (memoization) or bottom-up."
    },
    {
      "term": "Memoization",
      "def": "Storing the result of each function call the first time it is computed, so that later calls with the same arguments are looked up instead of recomputed."
    },
    {
      "term": "Optimal substructure",
      "def": "A problem has optimal substructure when an optimal solution contains optimal solutions of its subproblems; both greedy algorithms and dynamic programming rely on it."
    },
    {
      "term": "Overlapping subproblems",
      "def": "The same smaller problems recur many times inside a recursive solution, which is what makes storing their answers (dynamic programming) pay off."
    },
    {
      "term": "Graph",
      "def": "A set of vertices joined by edges, which may be directed or undirected and may carry weights; written G = (V, E)."
    },
    {
      "term": "Adjacency matrix",
      "def": "A V × V table whose entry in row u, column v records whether (or with what weight) the edge u–v exists; Θ(V²) memory, O(1) edge test."
    },
    {
      "term": "Adjacency list",
      "def": "For each vertex, a list of its neighbours; Θ(V + E) memory, the usual choice for sparse graphs."
    },
    {
      "term": "Breadth-first search",
      "def": "Graph traversal that visits vertices in order of their distance (number of edges) from the start, using a queue; O(V + E) with adjacency lists."
    },
    {
      "term": "Depth-first search",
      "def": "Graph traversal that follows one path as deep as possible and backtracks at dead ends, using recursion or a stack; O(V + E) with adjacency lists."
    },
    {
      "term": "Topological sort",
      "def": "An ordering of the vertices of a directed acyclic graph in which every edge points from an earlier to a later vertex; found in O(V + E)."
    },
    {
      "term": "Bipartite graph",
      "def": "A graph whose vertices split into two groups with every edge running between the groups; equivalently two-colourable, which holds exactly when there is no odd cycle."
    },
    {
      "term": "Minimum spanning tree",
      "def": "A set of V − 1 edges connecting all vertices of a weighted graph without a cycle, with the smallest possible total weight."
    },
    {
      "term": "Kruskal's algorithm",
      "def": "MST algorithm that adds edges in increasing order of weight, skipping any edge that would close a cycle; O(E lg V)."
    },
    {
      "term": "Prim's algorithm",
      "def": "MST algorithm that grows one tree from a start vertex, always adding the cheapest edge that leaves the tree; O(E lg V) with a binary heap."
    },
    {
      "term": "Dijkstra's algorithm",
      "def": "Single-source shortest paths for non-negative weights: repeatedly finalise the closest unvisited vertex and relax its edges."
    },
    {
      "term": "Bellman–Ford algorithm",
      "def": "Single-source shortest paths that relaxes every edge V − 1 times; allows negative edges, detects negative cycles, O(VE)."
    },
    {
      "term": "Floyd–Warshall algorithm",
      "def": "All-pairs shortest paths by dynamic programming over the allowed intermediate vertices; Θ(V³) time."
    },
    {
      "term": "Relaxation",
      "def": "The update d[v] = d[u] + w(u, v) made when the route through u is shorter than the best route to v known so far."
    },
    {
      "term": "Flow network",
      "def": "A directed graph with edge capacities, a source s and a sink t; a flow respects every capacity and is conserved at every other vertex."
    },
    {
      "term": "Residual graph",
      "def": "For a given flow, the graph of remaining capacities, including backward edges that allow flow already sent to be cancelled or rerouted."
    },
    {
      "term": "Minimum cut",
      "def": "A split of the vertices into an s side and a t side whose total capacity of edges from the s side to the t side is as small as possible; it equals the maximum flow."
    },
    {
      "term": "NP-complete",
      "def": "A decision problem that is in NP and to which every problem in NP reduces in polynomial time; SAT, 3-colouring and vertex cover are examples."
    },
    {
      "term": "NP-hard",
      "def": "At least as hard as every problem in NP (every NP problem reduces to it in polynomial time); it need not itself be in NP."
    },
    {
      "term": "Approximation ratio",
      "def": "A guarantee ρ that an algorithm’s answer is within a factor ρ of the optimum on every input (for minimisation, ALG ≤ ρ × OPT)."
    },
    {
      "term": "Polynomial-time reduction",
      "def": "A polynomial-time translation of every instance of problem A into an instance of problem B with the same answer, showing that B is at least as hard as A."
    },
    {
      "term": "Turing test",
      "def": "Turing’s 1950 test of acting humanly: an interrogator converses by text with a hidden person and a hidden machine; the machine passes if it cannot be reliably told apart."
    },
    {
      "term": "Rational agent",
      "def": "An agent that, for each sequence of percepts, chooses the action expected to maximise its performance measure given its knowledge."
    },
    {
      "term": "Uniform-cost search",
      "def": "Uninformed search that always expands the frontier node with the lowest path cost g; optimal when all step costs are positive."
    },
    {
      "term": "Iterative deepening search",
      "def": "Depth-first search repeated with depth limits 0, 1, 2, …; complete, optimal for equal step costs, O(b^d) time and only O(bd) memory."
    },
    {
      "term": "A* search",
      "def": "Best-first search that expands the node with the smallest f(n) = g(n) + h(n); optimal with an admissible (tree search) or consistent (graph search) heuristic."
    },
    {
      "term": "Admissible heuristic",
      "def": "A heuristic that never overestimates the true cost from a node to the nearest goal."
    },
    {
      "term": "Consistent heuristic",
      "def": "A heuristic with h(n) ≤ c + h(n′) for every step from n to n′ of cost c (a triangle inequality); every consistent heuristic is admissible."
    },
    {
      "term": "Minimax",
      "def": "Game-tree evaluation in which MAX nodes take the largest and MIN nodes the smallest value of their children, assuming both players play optimally."
    },
    {
      "term": "Alpha-beta pruning",
      "def": "A way of computing the minimax value that skips branches which cannot affect it, using α (MAX’s guarantee) and β (MIN’s guarantee) and pruning when α ≥ β."
    },
    {
      "term": "Constraint satisfaction problem",
      "def": "A problem given by variables, a domain of values for each and constraints on allowed combinations; a solution assigns every variable without violating a constraint."
    },
    {
      "term": "Arc consistency",
      "def": "The arc X → Y is arc consistent when every value in the domain of X has a compatible value in the domain of Y; enforcing it on one arc costs O(d²)."
    },
    {
      "term": "Minimum remaining values",
      "def": "The variable-ordering rule that assigns next the variable with the fewest legal values left (\"fail first\")."
    },
    {
      "term": "Cycle cutset",
      "def": "A set of variables whose removal turns the constraint graph into a tree; assigning them in every possible way reduces the CSP to tree-structured ones."
    },
    {
      "term": "Conjunctive normal form",
      "def": "A logical sentence written as an AND of clauses, each clause an OR of literals; the input format of resolution."
    },
    {
      "term": "Resolution",
      "def": "The inference rule that combines two clauses containing a complementary pair (x and ¬x) into one clause holding all their other literals; complete for refutation in propositional logic."
    },
    {
      "term": "Horn clause",
      "def": "A clause with at most one positive literal, such as a rule \"premises ⇒ conclusion\" or a fact; Horn knowledge bases allow linear-time forward and backward chaining."
    },
    {
      "term": "Bayesian network",
      "def": "A directed acyclic graph of random variables in which each node stores its probability given its parents; it represents the full joint distribution compactly."
    },
    {
      "term": "d-separation",
      "def": "The graphical test for guaranteed independence in a Bayesian network: two variables are independent given the evidence when every path between them is blocked."
    }
  ],
  "cheatsheet": "<h3>Counting steps</h3>\n<ul>\n<li>Loop counter + c: \\(\\Theta(n)\\); × or ÷ c: \\(\\Theta(\\lg n)\\); squared: \\(\\Theta(\\lg\\lg n)\\). Loops in sequence add, nested loops multiply; \\(1 + 2 + \\dots + n = n(n+1)/2\\).</li>\n<li>\\(1 \\lt \\lg^* n \\lt \\lg\\lg n \\lt \\lg n \\lt \\sqrt n \\lt n \\lt n\\lg n \\lt n^2 \\lt 2^n \\lt n! \\lt n^n\\); \\(\\lg n! = \\Theta(n \\lg n)\\).</li>\n<li>Master theorem for \\(T(n) = aT(n/b) + f(n)\\): compare f with \\(n^{\\log_b a}\\); the larger wins, a tie multiplies by \\(\\lg n\\). Outside it: \\(2T(n-1) + 1 = 2^n - 1\\); \\(T(n-1) + n = \\Theta(n^2)\\).</li>\n</ul>\n<h3>Data structures</h3>\n<table class=\"data\">\n<thead><tr><th>Structure</th><th>Costs to remember</th></tr></thead>\n<tbody>\n<tr><td>Array, linked list</td><td>k-th item \\(O(1)\\), \\(O(k)\\); insert at front \\(O(n)\\), \\(O(1)\\); singly linked delete-last \\(O(n)\\) even with a tail pointer</td></tr>\n<tr><td>Stack, queue</td><td>all operations \\(O(1)\\); calls and postfix use a stack, BFS a queue</td></tr>\n<tr><td>Binary tree</td><td>\\(n\\) nodes, \\(n - 1\\) edges; \\(C_n = \\binom{2n}{n}/(n+1)\\) shapes; complete tree \\(\\lfloor \\lg n \\rfloor + 1\\) levels</td></tr>\n<tr><td>BST, AVL, red-black</td><td>BST \\(O(h)\\), h up to \\(n - 1\\); AVL \\(h \\lt 1.44 \\lg n\\); red-black \\(h \\le 2 \\lg(n+1)\\); operations \\(O(\\lg n)\\), never \\(O(1)\\)</td></tr>\n<tr><td>Binary heap</td><td>max \\(O(1)\\); insert, extract \\(O(\\lg n)\\); build \\(O(n)\\); search \\(O(n)\\)</td></tr>\n<tr><td>Hash table</td><td>average \\(O(1)\\), worst \\(O(n)\\); \\(\\alpha = n/m\\); unsuccessful search \\(\\le 1/(1 - \\alpha)\\) probes</td></tr>\n</tbody>\n</table>\n<h3>Sorting and searching</h3>\n<ul>\n<li>Insertion \\(\\Theta(n + \\text{inversions})\\), stable; selection always \\(n(n-1)/2\\) comparisons; merge \\(\\Theta(n \\lg n)\\) always, stable, \\(\\Theta(n)\\) memory; quick \\(\\Theta(n \\lg n)\\) average, \\(\\Theta(n^2)\\) with extreme pivots; heap \\(\\Theta(n \\lg n)\\) in place.</li>\n<li>Comparison sorts: at least \\(\\lceil \\lg n! \\rceil\\) comparisons. Counting \\(\\Theta(n + k)\\); radix \\(\\Theta(d(n + k))\\) with a stable digit sort; bucket \\(\\Theta(n)\\) expected for evenly spread keys only.</li>\n<li>Binary search: at most \\(\\lfloor \\lg n \\rfloor + 1\\) comparisons; average = (sum of level × items on that level) / n. Majority vote: \\(O(n)\\) time, \\(O(1)\\) memory.</li>\n</ul>\n<h3>Design paradigms</h3>\n<ul>\n<li>Repeated subproblems: dynamic programming (0-1 knapsack \\(\\Theta(nW)\\), LCS \\(\\Theta(mn)\\), Floyd–Warshall, Bellman–Ford, matrix chain, LIS). Provably safe local choice: greedy (activity selection, Huffman, fractional knapsack, Dijkstra, Prim, Kruskal). Independent parts: divide and conquer (merge sort, closest pair, inversions).</li>\n</ul>\n<h3>Graphs, flow and hard problems</h3>\n<ul>\n<li>BFS, DFS, topological sort, bipartite and Euler tests: \\(O(V + E)\\) with lists, \\(\\Theta(V^2)\\) with a matrix.</li>\n<li>MST (\\(V - 1\\) edges, negative weights fine): Kruskal \\(O(E \\lg V)\\); Prim \\(O(V^2)\\), \\(O(E \\lg V)\\), \\(O(E + V \\lg V)\\). Dijkstra (non-negative) costs the same as Prim; Bellman–Ford \\(O(VE)\\); Floyd–Warshall \\(\\Theta(V^3)\\).</li>\n<li>Max flow = min cut (edges from the s side to the t side); Edmonds–Karp \\(O(VE^2)\\).</li>\n<li>P ⊆ NP; NP-complete = NP-hard and in NP (SAT, 3-colouring, vertex cover, Hamiltonian cycle, subset sum, bin packing). Vertex-cover ratio 2; bin packing nothing below 3/2 unless P = NP.</li>\n</ul>\n<h3>Classical AI</h3>\n<ul>\n<li>Thinking or acting, humanly or rationally; the text-only Turing test needs no vision. BFS optimal for equal costs, UCS for unequal; IDS \\(O(bd)\\) memory; A* expands the smallest \\(g + h\\) (admissible or consistent h).</li>\n<li>Alpha-beta: α raised at MAX, β lowered at MIN, prune when \\(\\alpha \\ge \\beta\\); same value as minimax.</li>\n<li>CSP: MRV, then degree; one arc \\(O(d^2)\\); tree CSP \\(O(nd^2)\\). Logic: \\(A \\Rightarrow B \\equiv \\neg A \\lor B\\); resolution needs x and ¬x. Bayesian networks: observing the middle blocks a chain or fork and opens a collider.</li>\n</ul>\n<h3>Traps</h3>\n<ul>\n<li>Levels or edges; depth from 0 or comparisons from 1; \\(O(V + E)\\) is \\(O(E)\\) only for connected graphs; an MST is not a shortest-path tree; \"always\", \"perfectly balanced\" and \"\\(O(1)\\) deletion\" in balanced-tree options.</li>\n</ul>\n<div class=\"callout pitfall\"><p><strong>Source flags.</strong> Read the actual guide for each historical item. A null/disputed item is excluded from scoring; a conditional interpretation is a disclosure, not an official key. Preserve the original question and solve the defensible problem.</p></div>",
  "answerGuides": {
    "1400-075": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "A, B and F are all parents of C; with no evidence they are mutually independent (collider at C)",
        "D is a child of C, so observing D opens the collider: A–B, A–F and B–F become dependent",
        "F → C → E is a chain through unobserved C: F and E are dependent with or without D",
        "No pair becomes independent; the answer is None"
      ],
      "model": "<p><strong>D: None is correct.</strong> The edges give A → C, B → C, F → C, C → D, C → E: C is a common child (a collider) of A, B and F, and has two children D and E.</p>\n<div class=\"table-wrap\">\n<table class=\"data\">\n<thead><tr><th>Pair</th><th>Path</th><th>Nothing observed</th><th>D observed</th></tr></thead>\n<tbody>\n<tr><td>A, B</td><td>A → C ← B (collider)</td><td>independent</td><td>dependent (D is a descendant of C)</td></tr>\n<tr><td>F, A</td><td>F → C ← A (collider)</td><td>independent</td><td>dependent</td></tr>\n<tr><td>F, E</td><td>F → C → E (chain, C unobserved)</td><td>dependent</td><td>dependent</td></tr>\n</tbody>\n</table>\n</div>\n<p>Observing D does the opposite of what the question suggests for A and C: those pairs were independent and <em>become dependent</em> (explaining away through a descendant of the collider). For B, the path F → C → E is blocked only by observing C itself; D is not on that path, so F and E stay dependent. No listed pair becomes independent.</p>\n<p>Check: enumerating the full joint of this network with random conditional tables confirms independence of (A, B) and (F, A) with no evidence, dependence of all three pairs given D, and dependence of (F, E) in both cases.</p>",
      "mistakes": [
        "Thinking that observing a variable always blocks paths (it opens colliders)",
        "Forgetting that observing a descendant of a collider also opens it",
        "Treating D as if it lay on the F → C → E path"
      ],
      "lessons": [
        "m13-l13",
        "m01-l03"
      ]
    },
    "1400-076": {
      "correct": 2,
      "keyPoints": [
        "A Bayesian network is a DAG plus one conditional probability table per node",
        "It encodes the full joint distribution as a product of P(node | parents)",
        "Exact inference in general networks is NP-hard",
        "The graph guarantees some independencies (via d-separation) but cannot show every independence the actual numbers may contain",
        "So the false statement is C"
      ],
      "model": "<p><strong>C is the false statement, so C is the answer.</strong></p>\n<ul>\n<li><strong>A (true):</strong> a Bayesian network is by definition a directed acyclic graph; a cycle would make the product of conditional probabilities ill-defined.</li>\n<li><strong>B (true):</strong> exact probabilistic inference in an arbitrary Bayesian network is NP-hard (it contains SAT as a special case). It is tractable only for special structures such as polytrees (singly connected networks), where it is linear in network size.</li>\n<li><strong>C (false):</strong> the structure tells you which independencies are <em>guaranteed</em>: every d-separation in the graph is a true conditional independence. The converse fails. The conditional probability tables can have numbers that create extra independencies the graph does not show (for example, a CPT where P(C | A) is the same for every value of A makes A and C independent even though the edge A → C is drawn). A graph that captures every independence of a distribution is called a <em>perfect map</em>, and many distributions have none (some independence patterns need an undirected graph instead). So \"all possible conditional independencies can be read from the structure\" is wrong.</li>\n<li><strong>D (true):</strong> the network represents the joint distribution compactly: \\( P(X_1,\\dots,X_n) = \\prod_i P(X_i \\mid \\text{Parents}(X_i)) \\).</li>\n</ul>",
      "mistakes": [
        "Thinking inference is always easy because the network is compact (it is NP-hard in general)",
        "Confusing 'every d-separation is an independence' with 'every independence is a d-separation'",
        "Thinking a Bayesian network may contain cycles"
      ],
      "lessons": [
        "m13-l13"
      ]
    },
    "1400-077": {
      "correct": 0,
      "keyPoints": [
        "Resolution works on clauses (disjunctions of literals) and needs one literal and its negation",
        "C ⇒ A∧B converts to CNF as (¬C ∨ A) ∧ (¬C ∨ B)",
        "¬B and (¬C ∨ B) resolve on B to give ¬C: pair 1 works",
        "C ⇒ A∨B is the single clause ¬C ∨ A ∨ B; with ¬C there is no complementary pair",
        "Pair 3 (A with ¬C∨A, ¬C∨B) has no complementary pair either"
      ],
      "model": "<p><strong>A (item 1) is correct.</strong></p>\n<p><strong>The rule.</strong> Resolution takes two clauses that contain a complementary pair of literals (\\(L\\) in one, \\(\\neg L\\) in the other) and produces a new clause made of everything else: from \\( (\\alpha \\lor L) \\) and \\( (\\beta \\lor \\neg L) \\) infer \\( (\\alpha \\lor \\beta) \\). First convert each sentence to clauses (CNF), using \\( P \\Rightarrow Q \\equiv \\neg P \\lor Q \\).</p>\n<p><strong>Item 1:</strong> \\( C \\Rightarrow A \\land B \\equiv \\neg C \\lor (A \\land B) \\equiv (\\neg C \\lor A) \\land (\\neg C \\lor B) \\). The clause \\( (\\neg C \\lor B) \\) contains \\(B\\), and the other sentence is \\( \\neg B \\). Resolving on \\(B\\): \\( \\neg B \\) and \\( (\\neg C \\lor B) \\) give \\( \\neg C \\). This is exactly modus tollens: if C implied B and B is false, C is false. Resolution applies.</p>\n<p><strong>Item 2:</strong> \\( C \\Rightarrow A \\lor B \\equiv \\neg C \\lor A \\lor B \\), one clause. The other sentence is \\( \\neg C \\). Both contain \\( \\neg C \\) with the same sign; there is no \\(L\\) / \\(\\neg L\\) pair. No resolution step is possible (the two together just repeat each other).</p>\n<p><strong>Item 3:</strong> clauses \\( (\\neg C \\lor A), (\\neg C \\lor B) \\) with \\( A \\). \\(A\\) appears positively in both places; nothing complementary. No resolution.</p>\n<p>Since item 1 works, D (None) is wrong. A small caveat: strictly, resolution is applied after converting the implication to CNF; a reader who refuses to convert might answer \"None\", but the standard textbook procedure (convert to CNF, then resolve) gives item 1.</p>",
      "mistakes": [
        "Looking for the same literal in both sentences instead of a literal and its negation",
        "Converting C ⇒ A∧B incorrectly (it is (¬C∨A)∧(¬C∨B), not ¬C∧A∧B)",
        "Refusing to apply resolution because the implication is not yet in clause form"
      ],
      "lessons": [
        "m13-l13"
      ]
    },
    "1400-078": {
      "correct": 1,
      "keyPoints": [
        "Model checking by enumeration (truth tables) is exponential: 2^n models",
        "Forward and backward chaining on Horn clauses both run in time linear in the KB size",
        "Forward chaining is data-driven and derives every consequence, relevant or not",
        "Backward chaining is goal-driven and touches only facts relevant to the query, so it is often much less than linear",
        "The textbook (Russell and Norvig) answer: backward chaining is usually more efficient for answering a query"
      ],
      "model": "<p><strong>B (backward chaining) is the intended answer.</strong></p>\n<p><strong>Enumeration (C)</strong> checks every model (every true/false assignment of the n symbols): \\(2^n\\) rows of a truth table. It is the slowest of the three, so C is wrong.</p>\n<p><strong>Forward chaining (A)</strong> starts from known facts and fires every rule whose premises are satisfied, adding conclusions until nothing new appears or the query is derived. On a Horn knowledge base it is sound, complete and linear in the size of the KB. But it is <em>data-driven</em>: it derives many facts that have nothing to do with the question.</p>\n<p><strong>Backward chaining (B)</strong> starts from the query and works backwards, looking only for rules that conclude it and then trying to prove their premises. It is <em>goal-driven</em>, so it touches only the relevant part of the KB; Russell and Norvig note that its cost is \"often much less than linear in the size of the KB\". That is why it is called the more efficient method for answering a specific question.</p>\n<p><strong>D</strong> is the trap for students who remember only that both chaining methods are linear in the worst case. That is true, but in practice backward chaining does less work for a single query, which is what the question is after. Clinical analogy: forward chaining is ordering every lab test and seeing what follows; backward chaining is starting from the suspected diagnosis and checking only the findings that would confirm it.</p>",
      "mistakes": [
        "Choosing 'no advantage' because both methods are linear in the worst case",
        "Thinking forward chaining is faster because it 'just runs once'",
        "Forgetting that enumeration (truth-table) inference is exponential"
      ],
      "lessons": [
        "m13-l13"
      ]
    },
    "1400-079": {
      "correct": 0,
      "keyPoints": [
        "Tree-structured CSPs are solvable in O(n d²) by arc consistency plus one pass",
        "Cutset conditioning: assign a cycle cutset, then the rest is a tree",
        "The graph has two cycles: A-B-D-E-C-A and D-E-F",
        "Only a vertex on both cycles can break both alone: D (or E)",
        "Removing D leaves the path B-A-C-E-F, a tree"
      ],
      "model": "<p><strong>A (D) is correct.</strong></p>\n<p><strong>The idea.</strong> A CSP whose constraint graph is a tree can be solved in \\(O(n d^2)\\): order variables from a root, make each arc consistent from the leaves upward, then assign from the root down without backtracking. If the graph has cycles, pick a <em>cycle cutset</em> S (a set of variables whose removal leaves a tree), try every assignment of S, and solve the remaining tree each time. Cost \\(O(d^{|S|} \\cdot (n-|S|) d^2)\\): polynomial when \\(|S|\\) is a constant, here 1.</p>\n<p><strong>Find the cycles.</strong> Edges: A-B, A-C, B-D, C-E, D-E, D-F, E-F. Cycle 1: A-B-D-E-C-A (five vertices). Cycle 2: D-E-F (a triangle). A single variable can break both cycles only if it lies on both: D or E.</p>\n<p><strong>Test each option.</strong></p>\n<ul>\n<li><strong>Remove D:</strong> remaining edges A-B, A-C, C-E, E-F. Five vertices (A, B, C, E, F), four edges, connected: the path B-A-C-E-F. A tree. Conditioning on D works.</li>\n<li><strong>Remove B:</strong> remaining edges A-C, C-E, D-E, D-F, E-F. The triangle D-E-F is still there. Not a tree.</li>\n<li><strong>Remove A:</strong> remaining edges B-D, C-E, D-E, D-F, E-F. The triangle D-E-F is still there. Not a tree.</li>\n</ul>\n<p>So D is the answer (E would also work, but it is not offered), and \"None\" is wrong.</p>",
      "mistakes": [
        "Spotting only the big cycle and forgetting the triangle D-E-F",
        "Picking a vertex with high degree without checking that the remainder is acyclic",
        "Thinking any CSP with cycles is always exponential (cutset conditioning is polynomial for a constant-size cutset)"
      ],
      "lessons": [
        "m13-l13"
      ]
    },
    "1400-080": {
      "correct": 1,
      "keyPoints": [
        "Every Boolean variable starts with domain {T, F}, so MRV is a tie",
        "Tie-break with the degree heuristic: the variable in the most constraints with unassigned variables",
        "b appears in all three clauses and is linked to a, c, d and f",
        "c and d appear in two clauses each; a and f in one each",
        "So b gets the highest priority"
      ],
      "model": "<p><strong>B (b) is the intended answer.</strong></p>\n<p><strong>Variable-ordering heuristics in CSP backtracking.</strong> First choose the variable with the fewest legal values left (MRV, \"most constrained variable\"). If several tie, choose the one involved in the most constraints with other unassigned variables (the degree heuristic): assigning it first prunes the search tree most.</p>\n<p><strong>Apply it.</strong> Nothing is assigned yet and every variable has domain {true, false}, so MRV ties all six. Count constraints (clauses) per variable:</p>\n<table>\n<tr><th>Variable</th><th>Clauses it appears in</th><th>Other variables it shares a clause with</th></tr>\n<tr><td>a</td><td>1 (clause 1)</td><td>b, c (2)</td></tr>\n<tr><td>b</td><td>3 (clauses 1, 2, 3)</td><td>a, c, d, f (4)</td></tr>\n<tr><td>c</td><td>2 (clauses 1, 2)</td><td>a, b, d (3)</td></tr>\n<tr><td>d</td><td>2 (clauses 2, 3)</td><td>b, c, f (3)</td></tr>\n<tr><td>f</td><td>1 (clause 3)</td><td>b, d (2)</td></tr>\n</table>\n<p>By either count, b has the highest degree, so it is assigned first. a, c and d all have lower degree.</p>\n<p><strong>Ambiguity.</strong> A SAT solver using DPLL's \"pure symbol\" heuristic would instead favour a, d or f (each appears with only one sign; d is pure and in two clauses). Because the question is framed as a constraint satisfaction problem, the CSP heuristic (MRV, then degree) is the expected reasoning, which gives b.</p>",
      "mistakes": [
        "Picking a variable at random because all domains have size 2 (forgetting the degree tie-breaker)",
        "Counting only positive occurrences of a variable",
        "Mixing up variable ordering (most constrained first) with value ordering (least constraining value first)"
      ],
      "lessons": [
        "m13-l13"
      ]
    },
    "1400-081": {
      "correct": 1,
      "keyPoints": [
        "Making one arc X→Y consistent = REVISE(X, Y)",
        "For each of the d values of X, look for a supporting value among the d values of Y",
        "Worst case d × d = O(d²) checks",
        "Whole AC-3 run: O(c d³) for c arcs, i.e. O(n² d³) in a dense graph",
        "n does not enter the cost of one arc"
      ],
      "model": "<p><strong>B (O(d²)) is correct.</strong></p>\n<p>An arc \\(X \\to Y\\) is consistent if every value in X's domain has at least one compatible value in Y's domain. The REVISE procedure enforces it:</p>\n<pre class=\"code\">REVISE(X, Y):\n  for each x in Domain(X):            # d values\n    if no y in Domain(Y) satisfies the constraint (x, y):   # up to d checks\n      delete x from Domain(X)</pre>\n<p>The outer loop runs at most d times and the inner search at most d times, so one arc costs at most \\(d \\times d = O(d^2)\\) constraint checks.</p>\n<p>For the full AC-3 algorithm: there are c arcs (at most \\(O(n^2)\\)); each arc can be re-added to the queue at most d times (once each time a value is deleted from its tail's neighbour), so AC-3 is \\(O(c \\cdot d \\cdot d^2) = O(c\\,d^3)\\), which is \\(O(n^2 d^3)\\) for a dense constraint graph.</p>\n<p>Distractors: O(d) forgets the inner loop; O(nd) and O(n²) bring in n, which only matters when you count all arcs, not one.</p>",
      "mistakes": [
        "Giving the cost of the whole AC-3 run instead of one arc",
        "Forgetting that each value of X may need to be compared with all values of Y",
        "Bringing the number of variables n into a single-arc cost"
      ],
      "lessons": [
        "m13-l13"
      ]
    },
    "1400-082": {
      "correct": 0,
      "keyPoints": [
        "Alpha = best value MAX can already guarantee on the path; beta = best value MIN can guarantee",
        "At a MAX root alpha rises as children return; beta stays +∞",
        "After child 1 returns 3: alpha = 3",
        "After child 2 returns 5: alpha = max(3, 5) = 5",
        "So at this moment alpha = 5"
      ],
      "model": "<p><strong>A (alpha = 5) is correct.</strong></p>\n<p><strong>Meaning of the bounds.</strong> \\(\\alpha\\) is the highest value MAX is already sure of along the current path (starts at \\(-\\infty\\)); \\(\\beta\\) is the lowest value MIN is already sure of (starts at \\(+\\infty\\)). A MAX node only ever raises \\(\\alpha\\); a MIN node only ever lowers \\(\\beta\\).</p>\n<p><strong>Trace at the root (MAX).</strong></p>\n<table>\n<tr><th>Step</th><th>Event</th><th>Root \\(\\alpha\\)</th><th>Root \\(\\beta\\)</th></tr>\n<tr><td>0</td><td>Start</td><td>\\(-\\infty\\)</td><td>\\(+\\infty\\)</td></tr>\n<tr><td>1</td><td>First MIN child is searched with window \\((-\\infty, +\\infty)\\) and returns 3</td><td>max(\\(-\\infty\\), 3) = 3</td><td>\\(+\\infty\\)</td></tr>\n<tr><td>2</td><td>Second MIN child is searched with window \\((3, +\\infty)\\); its leaves give 5, which is above 3, so it is not cut off and returns its exact value 5</td><td>max(3, 5) = 5</td><td>\\(+\\infty\\)</td></tr>\n</table>\n<p>After both children are known, \\(\\alpha = 5\\) at the root. Option C (alpha = 3) is the state after only the first child. Options B and D describe beta, but beta at a MAX root never changes from \\(+\\infty\\); the values 3 and 5 were the beta values <em>inside</em> each MIN child while it was being searched, not at the root \"at this moment\".</p>",
      "mistakes": [
        "Stopping after the first child and answering alpha = 3",
        "Thinking a MAX node updates beta",
        "Confusing the beta of a MIN child during its search with the root's bounds"
      ],
      "lessons": [
        "m13-l12"
      ]
    },
    "1400-083": {
      "correct": 1,
      "keyPoints": [
        "IDS memory is O(bd): linear in depth, hence polynomial",
        "Local search (hill climbing) can stop at a local optimum: not optimal",
        "DFS can loop forever on infinite or cyclic spaces: not complete",
        "Consistent implies admissible, but admissible does not imply consistent",
        "Correct statement: B"
      ],
      "model": "<p><strong>B is correct.</strong></p>\n<ul>\n<li><strong>A (false):</strong> local search such as hill climbing keeps only the current state and moves to a better neighbour. It can get stuck on a local maximum, a ridge or a plateau, so it is neither complete nor optimal. Even simulated annealing is optimal only in the limit of an infinitely slow cooling schedule.</li>\n<li><strong>B (true):</strong> iterative deepening search runs depth-limited DFS with limits 0, 1, 2, ... It stores only the current path and its siblings, so its memory is \\(O(bd)\\) (b = branching factor, d = depth of the shallowest goal): linear, and therefore polynomial. Its time is \\(O(b^d)\\), the same order as BFS.</li>\n<li><strong>C (false):</strong> DFS can go down an infinite branch, or around a cycle in a graph without a visited set, and never return. It is complete only in finite state spaces with cycle checking.</li>\n<li><strong>D (false):</strong> every consistent (monotone) heuristic is admissible, not the other way round. Example: goal G with h(G) = 0, node N with true cost 4 to G through M (cost 1 from N to M, then 3 to G); h(N) = 4 and h(M) = 1 are both admissible, but h(N) = 4 > c(N, M) + h(M) = 1 + 1 = 2 violates consistency.</li>\n</ul>",
      "mistakes": [
        "Thinking IDS uses exponential memory because it repeats work (that costs time, not memory)",
        "Reversing the implication between consistency and admissibility",
        "Assuming DFS is complete because it eventually explores 'everything'"
      ],
      "lessons": [
        "m13-l12"
      ]
    },
    "1400-084": {
      "correct": 2,
      "keyPoints": [
        "A* expands the open node with the smallest f = g + h",
        "f values: 2+22 = 24, 9+10 = 19, 10+5 = 15, 8+8 = 16",
        "Smallest f is 15, state 3",
        "Do not pick by smallest g (that is uniform-cost) or smallest h (that is greedy best-first)"
      ],
      "model": "<p><strong>C (state 3) is correct.</strong> A* always expands the frontier node with the lowest \\(f(n) = g(n) + h(n)\\): cost so far plus estimated cost to go.</p>\n<table>\n<tr><th>State</th><th>g</th><th>h</th><th>f = g + h</th></tr>\n<tr><td>1</td><td>2</td><td>22</td><td>24</td></tr>\n<tr><td>2</td><td>9</td><td>10</td><td>19</td></tr>\n<tr><td>3</td><td>10</td><td>5</td><td><strong>15</strong></td></tr>\n<tr><td>4</td><td>8</td><td>8</td><td>16</td></tr>\n</table>\n<p>The minimum is 15 at state 3, so state 3 is expanded next. The distractors are what other algorithms would pick: state 1 has the smallest g (uniform-cost search would choose it); state 3 also has the smallest h (greedy best-first would choose it, coincidentally the same); state 4 has the second-best f (16), a near miss.</p>",
      "mistakes": [
        "Choosing the smallest g (state 1), which is uniform-cost behaviour",
        "Choosing the largest f or adding the wrong pairs of numbers",
        "Using h alone without g"
      ],
      "lessons": [
        "m13-l12"
      ]
    },
    "1400-085": {
      "correct": 2,
      "keyPoints": [
        "UCS expands the node with lowest path cost g(n), so the first goal popped is the cheapest",
        "BFS is optimal only when every step has the same cost",
        "DFS is not optimal (and not complete in infinite spaces)",
        "A* is optimal only with an admissible (tree search) or consistent (graph search) heuristic, not an arbitrary one"
      ],
      "model": "<p><strong>C (uniform-cost search) is correct.</strong> UCS keeps the frontier as a priority queue ordered by \\(g(n)\\), the total cost of the path so far, and tests for the goal when a node is <em>removed</em> from the queue. With all step costs positive, the first goal removed must be the cheapest one, because every other frontier path already costs at least as much. So UCS is optimal for any positive, unequal action costs. (It is Dijkstra's algorithm aimed at one goal.)</p>\n<ul>\n<li><strong>A (DFS):</strong> returns the first goal found along a deep branch, regardless of cost. Not optimal.</li>\n<li><strong>B (BFS):</strong> returns the shallowest goal, the one with the fewest steps. That is the cheapest only if every step costs the same; with unequal costs a two-step path costing 10 beats a one-step path costing 100, and BFS would miss it.</li>\n<li><strong>D (A* with an arbitrary heuristic):</strong> A* is optimal only if h is admissible (never overestimates) for tree search, or consistent for graph search. A heuristic that overestimates can make A* return a suboptimal path. (UCS is A* with h = 0, which is admissible.)</li>\n</ul>",
      "mistakes": [
        "Choosing BFS because it is optimal 'in general' (only for equal step costs)",
        "Forgetting the admissibility condition for A*",
        "Thinking UCS tests for the goal when a node is generated (it must be when it is expanded)"
      ],
      "lessons": [
        "m13-l12"
      ]
    },
    "1402-038": {
      "correct": 3,
      "keyPoints": [
        "Options: natural language processing, automated reasoning, machine learning, computer vision",
        "The (standard) Turing test is a text-only conversation with a human interrogator",
        "It needs NLP, knowledge representation, automated reasoning and machine learning",
        "Computer vision (and robotics) are needed only for the 'total Turing test'",
        "So the capability it does not need is computer vision (D)"
      ],
      "model": "<p>The options are A natural language processing, B automated reasoning, C machine learning, D computer vision. <strong>D (computer vision) is correct.</strong></p>\n<p>In Turing's test a human interrogator types questions to a hidden respondent and must decide, from the text replies alone, whether it is a person or a machine. Russell and Norvig list four capabilities a computer would need to pass it:</p>\n<ul>\n<li><strong>Natural language processing</strong>, to understand and produce the conversation (A is needed);</li>\n<li><strong>Knowledge representation</strong>, to store what it knows or hears;</li>\n<li><strong>Automated reasoning</strong>, to answer questions and draw new conclusions (B is needed);</li>\n<li><strong>Machine learning</strong>, to adapt to new circumstances and detect patterns (C is needed).</li>\n</ul>\n<p>Because there is deliberately no physical contact or video, the machine never has to see anything. Computer vision (and robotics, to manipulate objects) are added only in the <strong>total Turing test</strong>, which includes a video signal and passing objects through a hatch.</p>",
      "mistakes": [
        "Confusing the standard Turing test with the total Turing test",
        "Thinking machine learning is optional (Russell and Norvig list it as required)"
      ],
      "lessons": [
        "m13-l12"
      ]
    },
    "1402-040": {
      "correct": 0,
      "keyPoints": [
        "Options: thinking humanly, acting humanly, thinking rationally, acting rationally",
        "Russell and Norvig's four approaches to defining AI form a 2×2 grid: thinking vs acting, humanly vs rationally",
        "Thinking humanly = the cognitive modelling approach",
        "Cognitive science combines AI models with psychology experiments to build testable theories of the human mind",
        "So cognitive science belongs with thinking humanly (A)"
      ],
      "model": "<p>The options are A thinking humanly, B acting humanly, C thinking rationally, D acting rationally. <strong>A (thinking humanly) is correct.</strong></p>\n<p>Russell and Norvig classify definitions of AI along two axes: whether they concern <em>thought</em> or <em>behaviour</em>, and whether success is measured against <em>human</em> performance or against an ideal of <em>rationality</em>.</p>\n<table>\n<tr><th></th><th>Humanly</th><th>Rationally</th></tr>\n<tr><td>Thinking</td><td>Cognitive modelling: <strong>cognitive science</strong></td><td>\"Laws of thought\": logic</td></tr>\n<tr><td>Acting</td><td>Turing test</td><td>Rational agent</td></tr>\n</table>\n<ul>\n<li><strong>Thinking humanly (A):</strong> to say a program thinks like a human we must know how humans think, through introspection, psychological experiments and brain imaging. The interdisciplinary field of cognitive science brings together computer models from AI and experimental techniques from psychology to build precise, testable theories of the mind. This is where cognitive science has its special place.</li>\n<li><strong>Acting humanly (B):</strong> the Turing test approach; it judges behaviour only, not whether the internal process resembles a human's.</li>\n<li><strong>Thinking rationally (C):</strong> the logicist tradition (Aristotle's syllogisms, formal logic).</li>\n<li><strong>Acting rationally (D):</strong> the rational-agent approach, which the textbook adopts; it does the right thing given what it knows, however it does it internally.</li>\n</ul>",
      "mistakes": [
        "Linking cognitive science to 'acting humanly' because both mention humans (acting humanly is the Turing test)",
        "Choosing 'thinking rationally' because cognition sounds like reasoning (that cell is formal logic)"
      ],
      "lessons": [
        "m13-l12"
      ]
    },
    "1402-051": {
      "correct": 1,
      "keyPoints": [
        "Connected (non-trivial part) + all degrees even ⇔ Euler circuit exists",
        "Needed data: every vertex degree and the connected components",
        "Degrees: one pass over the edges; components: one BFS/DFS; both O(V + E)",
        "Formula (multi-edges allowed): odd/2 edges if one component; otherwise roughly one edge per component plus fixes for odd vertices",
        "Every vertex and edge must be read, so Ω(V + E) is also a lower bound"
      ],
      "model": "<p><strong>B (O(V + E)) is correct.</strong></p>\n<p><strong>Euler's theorem.</strong> An undirected graph has an Euler circuit if and only if all its edges lie in one connected component and every vertex has even degree.</p>\n<p><strong>What the algorithm must compute.</strong></p>\n<ol>\n<li>The degree of every vertex: loop over the edge list and add 1 to both endpoints. Time \\(O(V + E)\\) (initialise V counters, scan E edges).</li>\n<li>The connected components (ignoring isolated vertices) and, for each component, how many odd-degree vertices it has: one BFS or DFS over the whole graph, \\(O(V + E)\\).</li>\n<li>Combine with a formula. If there is a single component with k odd vertices (k is always even), pairing them up needs \\(k/2\\) new edges. If there are several components, the new edges must also join the components into a cycle-like chain: each component needs at least one edge in and one out, and each added edge end fixes one odd vertex; the minimum is \\(\\sum_i \\max(1, k_i/2)\\) over the components when there is more than one (when parallel edges are allowed). Evaluating this is \\(O(V)\\).</li>\n</ol>\n<p>Total \\(O(V + E)\\). It cannot be faster in general: you must at least read all edges (to know degrees) and all vertices (some may be isolated or in separate components), so \\(\\Omega(V + E)\\) is a lower bound and B is tight.</p>\n<p><strong>Distractors.</strong> O(V) ignores the edges; O(E) ignores vertices when the graph is not connected (E can be much smaller than V); O(VE) is what a naive \"try every edge, re-check connectivity\" approach would cost, not the minimum.</p>",
      "mistakes": [
        "Remembering only 'count odd vertices and divide by 2', forgetting connectivity",
        "Answering O(E) on the assumption that the graph is connected (the question does not say so)",
        "Thinking you must actually find the Euler circuit (that is also O(V+E), but not what is asked)"
      ],
      "lessons": [
        "m13-l09"
      ]
    },
    "1402-052": {
      "correct": 2,
      "keyPoints": [
        "Building a heap bottom-up (heapify) is O(n)",
        "Quick sort: O(n log n) average, O(n²) worst",
        "Merge sort: O(n log n) always",
        "Closest pair of n points: O(n log n) by divide and conquer",
        "Comparison sorting has an Ω(n log n) lower bound, but a heap is only partially ordered"
      ],
      "model": "<p><strong>C (building a heap) is correct.</strong></p>\n<ul>\n<li><strong>A, quick sort:</strong> \\(\\Theta(n \\log n)\\) on average, \\(\\Theta(n^2)\\) in the worst case.</li>\n<li><strong>B, merge sort:</strong> \\(\\Theta(n \\log n)\\) in every case. Any comparison sort needs \\(\\Omega(n \\log n)\\).</li>\n<li><strong>C, build-heap:</strong> the bottom-up method calls sift-down on nodes n/2 down to 1. A node at height h costs O(h), and there are at most \\( \\lceil n / 2^{h+1} \\rceil \\) nodes at height h, so the total is\n\\[ \\sum_{h=0}^{\\lg n} \\frac{n}{2^{h+1}} \\cdot O(h) = O\\!\\left(n \\sum_{h \\ge 0} \\frac{h}{2^h}\\right) = O(2n) = O(n). \\]\nMost nodes are near the bottom and move only a step or two, which is why the total is linear. It does not contradict the sorting lower bound because a heap is not fully sorted.</li>\n<li><strong>D, closest pair of n points in the plane:</strong> the classic divide-and-conquer algorithm is \\(\\Theta(n \\log n)\\) (the brute force is \\(\\Theta(n^2)\\)).</li>\n</ul>\n<p>So build-heap, at \\(O(n)\\), is the lowest.</p>",
      "mistakes": [
        "Assuming build-heap is O(n log n) because each insertion costs O(log n) (that is the top-down method)",
        "Thinking closest pair needs O(n²) (that is only the brute force)",
        "Confusing quick sort's average case with its worst case"
      ],
      "lessons": [
        "m13-l05",
        "m13-l06"
      ]
    },
    "1402-053": {
      "correct": 1,
      "keyPoints": [
        "Values: n numbers in 0-255, one byte (8 bits) each = n bytes",
        "Shape: the number of binary-tree shapes with n nodes is the Catalan number C_n ≈ 4^n / (n^1.5 √π)",
        "So the shape needs about log2(4^n) = 2n bits, and 2n bits suffice (two flag bits per node)",
        "2n bits = n/4 bytes",
        "Total ≈ n + n/4 = 5n/4 bytes"
      ],
      "model": "<p><strong>B (5n/4) is correct.</strong> We must store two things: the values and the shape.</p>\n<p><strong>Values.</strong> Each value lies in 0-255, i.e. one of 256 = \\(2^8\\) possibilities, so it needs 8 bits = 1 byte. n nodes need n bytes.</p>\n<p><strong>Shape: how few bits suffice.</strong> Walk the tree in preorder (or level order) and, for each node, write two bits: \"has a left child?\" and \"has a right child?\". That is 2n bits, and the tree can be rebuilt from them (together with the values in the same order). Example with 3 nodes, root R with left child L and right child Q: preorder R, L, Q gives flags 11, 00, 00, and values R, L, Q.</p>\n<p><strong>Shape: why fewer bits will not do.</strong> The number of distinct binary-tree shapes with n nodes is the Catalan number\n\\[ C_n = \\frac{1}{n+1}\\binom{2n}{n} \\approx \\frac{4^n}{n^{3/2}\\sqrt{\\pi}}, \\]\nso distinguishing them needs \\( \\log_2 C_n \\approx 2n - 1.5\\log_2 n \\) bits, which is essentially 2n bits. (Check: \\(C_{10} = 16796\\), and \\(\\log_2 16796 \\approx 14.0\\), close to \\(2 \\times 10 = 20\\) minus the small correction.)</p>\n<p><strong>Total.</strong> \\( n \\text{ bytes} + 2n \\text{ bits} = n + \\frac{2n}{8} = n + \\frac{n}{4} = \\frac{5n}{4} \\text{ bytes}. \\)</p>\n<p><strong>Distractors.</strong> n bytes stores only the values and loses the shape. 2n or 2n−1 bytes come from storing each node's value plus a full byte (or pointer-like marker) of structure, which is wasteful; for instance preorder with a null marker per empty child needs 2n+1 marker slots, but each marker needs only 1 bit.</p>",
      "mistakes": [
        "Storing only the values and forgetting the structure (answer n)",
        "Using a whole byte per structural flag instead of a bit",
        "Using pointers, which cost far more than 2 bits per node"
      ],
      "lessons": [
        "m13-l05"
      ]
    },
    "1402-054": {
      "correct": 2,
      "keyPoints": [
        "2-colouring by BFS/DFS costs O(V+E), equivalent to O(E) for connected nontrivial graphs",
        "C and D have the same first asymptotic bound",
        "Independent-set subset enumeration plus bipartite complement costs O((V+E)2^V), hence O(3^V) on simple graphs",
        "C is tighter under the literal problem-level reading; D describes exhaustive complete-assignment checking",
        "Original source gives no algorithm restriction or official key; interpretation remains disclosed"
      ],
      "model": "<p><strong>C under the literal “most precise” reading: O(V + E) and O(3^V).</strong></p>\n<p>Two-colouring is bipartiteness. BFS or DFS visits each vertex and edge, taking \\(O(V+E)\\). For a connected graph with at least two vertices, \\(E\\ge V-1\\), so this equals \\(O(E)\\). C and D therefore have equivalent first bounds.</p>\n<p>Three-colouring is NP-complete. Checking all \\(3^V\\) assignments against every edge costs \\(O(E3^V)\\), but the stem specifies no such implementation. A faster exact method enumerates vertex subsets S, tests whether S is independent and whether the remaining graph is bipartite. A three-colouring exists exactly when some S passes both tests: S uses one colour and the complement uses two. This takes \\(O((V+E)2^V)\\); on simple graphs the polynomial factor is absorbed by \\(3^V\\), giving \\(O(3^V)\\). Published exact algorithms are faster still.</p>\n<p><strong>Options.</strong> A gives linear time for general three-colouring, for which no such algorithm is known. B gives O(V) for two-colouring, insufficient for arbitrary dense adjacency-list inputs. C gives the tighter valid pair among these options. D is a valid bound for checking every complete assignment, but is looser.</p>\n<p><strong>Source interpretation disclosure.</strong> The original 1402 PDF and DOCX say “connected” and “most precise” without prescribing brute force. A classroom convention restricted to full assignment checking would select D; no supplied source or official key establishes that restriction. We use C for the literal tighter-bound reading and retain this limitation.</p>\n<p>Primary evidence: <a href=\"https://arxiv.org/abs/cs/0006046\">Beigel and Eppstein, 3-Coloring in Time O(1.3289^n)</a>; <a href=\"https://algs4.cs.princeton.edu/code/javadoc/edu/princeton/cs/algs4/Bipartite.html\">Princeton bipartite implementation</a>.</p>",
      "mistakes": [
        "Assuming 3-colouring has a linear algorithm",
        "Treating the cost of one exhaustive implementation as a lower bound for the problem",
        "Claiming an intended key that the original source does not supply"
      ],
      "lessons": [
        "m13-l09",
        "m13-l11"
      ],
      "confidence": "medium"
    },
    "1402-055": {
      "correct": 2,
      "keyPoints": [
        "Each loop iteration removes the fronts of Q1 and Q2 and increments i",
        "x is added to Q3 exactly when y equals the iteration number i",
        "y = i happens at i = 1 (y=1), i = 4 (y=4) and i = 6 (y=6)",
        "The matching x values are 10, 41, 26",
        "Loop stops after 6 iterations when Q2 is empty; 75 stays in Q1"
      ],
      "model": "<p><strong>C (Q3 = 10, 41, 26) is correct.</strong></p>\n<p><strong>The code.</strong></p>\n<pre class=\"code\">Makenull(Q3)\ni = 0\nwhile (not empty(Q1) and not empty(Q2))\n    i = i + 1\n    x = DeleteQ(Q1)      # remove the front of Q1\n    y = DeleteQ(Q2)      # remove the front of Q2\n    if (y = i) then AddQ(Q3, x)\nendwhile</pre>\n<p>The loop pairs the k-th element of Q1 with the k-th element of Q2 and keeps the Q1 element when the Q2 element equals its position k.</p>\n<p><strong>Full trace</strong> (front at the left):</p>\n<table>\n<tr><th>i</th><th>x (from Q1)</th><th>y (from Q2)</th><th>y = i?</th><th>Q1 after</th><th>Q2 after</th><th>Q3 after</th></tr>\n<tr><td>start</td><td></td><td></td><td></td><td>10,25,17,41,19,26,75</td><td>1,5,7,4,9,6</td><td>(empty)</td></tr>\n<tr><td>1</td><td>10</td><td>1</td><td>yes</td><td>25,17,41,19,26,75</td><td>5,7,4,9,6</td><td>10</td></tr>\n<tr><td>2</td><td>25</td><td>5</td><td>no</td><td>17,41,19,26,75</td><td>7,4,9,6</td><td>10</td></tr>\n<tr><td>3</td><td>17</td><td>7</td><td>no</td><td>41,19,26,75</td><td>4,9,6</td><td>10</td></tr>\n<tr><td>4</td><td>41</td><td>4</td><td>yes</td><td>19,26,75</td><td>9,6</td><td>10,41</td></tr>\n<tr><td>5</td><td>19</td><td>9</td><td>no</td><td>26,75</td><td>6</td><td>10,41</td></tr>\n<tr><td>6</td><td>26</td><td>6</td><td>yes</td><td>75</td><td>(empty)</td><td>10,41,26</td></tr>\n</table>\n<p>Q2 is now empty, so the loop condition fails and the loop ends (75 is never removed from Q1). Final Q3 = 10, 41, 26.</p>\n<p><strong>Distractors.</strong> A (1, 4, 6) lists the matching y values instead of the x values. B (10, 25, 17) and D (1, 5, 7) are simply the first three elements of Q1 and Q2.</p>",
      "mistakes": [
        "Adding y to Q3 instead of x",
        "Comparing y with the value of x, or forgetting that i increases every iteration",
        "Continuing the loop after Q2 is empty"
      ],
      "lessons": [
        "m13-l03"
      ]
    },
    "1402-056": {
      "correct": 1,
      "confidence": "high",
      "keyPoints": [
        "lg(n!) = Θ(n lg n) by Stirling",
        "Σⱼ Σᵢ≤ⱼ i = n(n+1)(n+2)/6 = Θ(n³)",
        "n^(1/lg n) = 2 = Θ(1)",
        "(lg n)! = 2^Θ(lg n · lg lg n) = n^Θ(lg lg n): superpolynomial, the largest"
      ],
      "model": "<p><strong>B: \\((\\lg n)!\\) has the highest order.</strong> Evaluate each option:</p>\n<ul>\n<li>A \\(\\lg(n!)\\): by Stirling, \\(\\Theta(n\\lg n)\\).</li>\n<li>C \\(\\sum_{j=1}^{n}\\sum_{i=1}^{j} i = \\sum_{j=1}^{n}\\tfrac{j(j+1)}{2} = \\tfrac{n(n+1)(n+2)}{6} = \\Theta(n^3)\\) (check n = 10: 220 both ways).</li>\n<li>D \\(n^{1/\\lg n} = 2^{\\lg n/\\lg n} = 2\\): a constant.</li>\n<li>B with \\(k = \\lg n\\): \\(\\lg(k!) = \\Theta(k\\lg k)\\), so \\((\\lg n)! = 2^{\\Theta(\\lg n\\,\\lg\\lg n)} = n^{\\Theta(\\lg\\lg n)}\\). Its exponent grows without bound, so it eventually exceeds \\(n^3\\).</li>\n</ul>\n<p><strong>Numerical check</strong> (comparing base-2 logs): at \\(\\lg n = 20\\), \\(\\lg((\\lg n)!) \\approx 61.1\\) versus \\(\\lg n^3 = 60\\); at \\(\\lg n = 64\\), 296 versus 192, and the gap keeps widening. For small n the cubic is larger (at \\(\\lg n = 10\\), 21.8 versus 30), which is why the comparison must be made asymptotically.</p>",
      "mistakes": [
        "Treating (lg n)! as 'small because it contains a log'",
        "Missing that n^(1/lg n) is the constant 2",
        "Judging the order from small values of n"
      ],
      "lessons": [
        "m13-l01",
        "m01-l10"
      ]
    },
    "1402-057": {
      "correct": 2,
      "keyPoints": [
        "A: T(n) = 4√n T(√n) + 2n² solves to Θ(n²) (divide by n, then substitute n = 2^m)",
        "B: T(n/9) + T(8n/9) + Θ(n) = Θ(n lg n) (recursion tree, depth log_{9/8} n, n per level)",
        "C: 2T(n−1) + Θ(1) = Θ(2^n)",
        "D: 3T(n/2) + Θ(n^1.5): log2 3 ≈ 1.585 > 1.5, so Θ(n^1.585)",
        "Highest: C, exponential"
      ],
      "model": "<p><strong>C is correct: \\(T(n) = \\Theta(2^n)\\).</strong> Solve each recurrence.</p>\n<p><strong>A: \\(T(n) = 4\\sqrt{n}\\,T(\\sqrt{n}) + 2n^2\\).</strong> Divide both sides by n and let \\(S(n) = T(n)/n\\):\n\\[ \\frac{T(n)}{n} = 4\\frac{T(\\sqrt n)}{\\sqrt n} + 2n \\;\\Rightarrow\\; S(n) = 4S(\\sqrt n) + 2n. \\]\nSubstitute \\(n = 2^m\\), \\(R(m) = S(2^m)\\): \\( R(m) = 4R(m/2) + 2\\cdot 2^m \\). Master theorem with a = 4, b = 2: \\(m^{\\log_2 4} = m^2\\), while \\(f(m) = 2\\cdot 2^m\\) grows much faster (case 3, and the regularity condition \\(4 \\cdot 2^{m/2} \\le c \\cdot 2^m\\) holds), so \\(R(m) = \\Theta(2^m) = \\Theta(n)\\). Hence \\(S(n) = \\Theta(n)\\) and \\(T(n) = n \\cdot S(n) = \\Theta(n^2)\\). Check by substitution: if \\(T(n) \\approx c n^2\\), the right side is \\(4\\sqrt n \\cdot c n + 2n^2 = 4c\\,n^{1.5} + 2n^2\\), dominated by \\(2n^2\\), consistent with \\(c = 2\\).</p>\n<p><strong>B: \\(T(n) = T(n/9) + T(8n/9) + \\Theta(n)\\).</strong> In the recursion tree each level's pieces add up to at most n (n/9 + 8n/9 = n). The shortest branch has depth \\(\\log_9 n\\) and the longest \\(\\log_{9/8} n\\), both \\(\\Theta(\\lg n)\\). Total \\(\\Theta(n \\lg n)\\) (the same as an unbalanced quick sort split).</p>\n<p><strong>C: \\(T(n) = 2T(n-1) + \\Theta(1)\\).</strong> Unroll: \\( T(n) = 2T(n-1) + 1 = 4T(n-2) + 2 + 1 = \\dots = 2^{n-1}T(1) + (2^{n-1} - 1) = \\Theta(2^n) \\). (This is the Towers of Hanoi recurrence.)</p>\n<p><strong>D: \\(T(n) = 3T(n/2) + \\Theta(n\\sqrt n)\\).</strong> Master theorem: a = 3, b = 2, \\(n^{\\log_2 3} = n^{1.585}\\); \\(f(n) = n^{1.5}\\) is polynomially smaller (1.5 \\(\\lt\\) 1.585), case 1, so \\(T(n) = \\Theta(n^{\\log_2 3}) \\approx \\Theta(n^{1.585})\\).</p>\n<p><strong>Ranking:</strong> \\( n\\lg n \\;(B) \\ll n^{1.585}\\;(D) \\ll n^2\\;(A) \\ll 2^n\\;(C) \\). The exponential one wins.</p>",
      "mistakes": [
        "Applying the master theorem directly to 2T(n−1) (it only handles T(n/b) forms)",
        "In A, treating 4√n as a constant 'a' instead of dividing through by n first",
        "In D, comparing exponents carelessly: log2 3 ≈ 1.585 is larger than 1.5"
      ],
      "lessons": [
        "m13-l04"
      ],
      "confidence": "high"
    },
    "1402-058": {
      "correct": 2,
      "keyPoints": [
        "Statement 1 false: radix sort needs a stable linear-time digit sort; merge sort per digit is slower (n lg n per pass)",
        "Statement 2 false: bucket sort is O(n) only in expectation for uniformly distributed input; skewed input can be O(n²)",
        "Statement 3 false: a heap orders only parent vs children, so preorder is not sorted",
        "Statement 4 true: insertion sort is often faster than bubble sort (fewer swaps and comparisons)",
        "Three statements are false: answer C"
      ],
      "model": "<p><strong>C (three) is correct.</strong></p>\n<ol>\n<li><strong>\"Radix sort works better if merge sort replaces counting sort for the digits\": false.</strong> Radix sort sorts by one digit at a time and needs a <em>stable</em> sort for each pass. Counting sort is stable and costs \\(O(n + k)\\) per digit (k = number of digit values, e.g. 10), giving \\(O(d(n + k))\\), linear for fixed d. Merge sort is also stable, so the result is still correct, but each pass costs \\(O(n \\lg n)\\), so the total \\(O(d\\,n \\lg n)\\) is worse. (If you are using a comparison sort anyway, one merge sort on the whole keys would be simpler.)</li>\n<li><strong>\"Bucket sort with equal-size buckets runs in O(n) regardless of the input distribution\": false.</strong> Bucket sort divides the range into n equal intervals and assumes the inputs are spread uniformly, so each bucket gets O(1) items on average; then the expected time is O(n). If the input is skewed and most items fall into one bucket, sorting that bucket (usually by insertion sort) takes \\(O(n^2)\\). The linear time depends on the distribution.</li>\n<li><strong>\"Preorder traversal of a heap outputs the values sorted\": false.</strong> A heap only guarantees each parent is at least (max-heap) its children; siblings and cousins are unordered. Counter-example, max-heap: root 10, children 9 and 8, and 9's children 1 and 2. Preorder visits 10, 9, 1, 2, 8, which is not sorted (2 comes before 8).</li>\n<li><strong>\"Insertion sort sometimes takes less time than bubble sort\": true.</strong> Both are \\(O(n^2)\\) in the worst case and \\(O(n)\\) on sorted input (bubble sort with the early-exit flag), but insertion sort shifts elements rather than swapping them repeatedly and does fewer comparisons on most inputs; for example, on an array that is sorted except for the smallest element at the end, insertion sort fixes it in one pass while bubble sort needs n − 1 passes. \"Sometimes faster\" is clearly true.</li>\n</ol>\n<p>Statements 1, 2 and 3 are false; only 4 is true. Three false statements: option C.</p>",
      "mistakes": [
        "Calling statement 1 true because merge sort is 'faster than' other comparison sorts (counting sort is linear)",
        "Forgetting the uniform-distribution assumption behind bucket sort's O(n)",
        "Confusing a heap with a binary search tree (inorder of a BST is sorted; no traversal of a heap is)"
      ],
      "lessons": [
        "m13-l05",
        "m13-l06",
        "m13-l07"
      ]
    },
    "1402-059": {
      "correct": 0,
      "keyPoints": [
        "Classic setting: the weight of one edge e = (u, v) is decreased; T is the old MST",
        "If e is already in T, T stays the MST: nothing to do",
        "If e is not in T, adding it to T creates exactly one cycle (the tree path u…v plus e)",
        "DFS in T finds that path in O(V); remove the heaviest edge on the cycle",
        "O(V) beats rerunning Kruskal or Prim (O(E lg V)); Floyd is for all-pairs shortest paths"
      ],
      "model": "<p><strong>A (DFS) is the best answer.</strong> We already have a minimum spanning tree T, and the weight of an edge \\(e = (u, v)\\) goes down. Reuse T instead of starting over.</p>\n<p><strong>Case 1: e is in T.</strong> Every other spanning tree's weight is unchanged or went down by less, and T went down by the full amount, so T is still minimum. Nothing to do.</p>\n<p><strong>Case 2: e is not in T.</strong> Add e to T. A tree plus one edge contains exactly one cycle: e together with the unique tree path from u to v. By the cycle property, the heaviest edge on any cycle can be dropped from the MST. So:</p>\n<ol>\n<li>Run DFS (or BFS) in T from u to find the path to v, recording the heaviest edge on it: O(V), since T has V − 1 edges.</li>\n<li>If that heaviest edge is heavier than the new weight of e, replace it with e; otherwise keep T.</li>\n</ol>\n<p>Total O(V). Rerunning Kruskal (\\(O(E \\lg E)\\)) or Prim (\\(O(E \\lg V)\\) with a binary heap) from scratch is correct but slower. Floyd-Warshall computes all-pairs shortest paths in \\(O(V^3)\\) and does not build spanning trees at all.</p>\n<p><strong>Ambiguity.</strong> The stem says \"edge weights\" in the plural. If many arbitrary edges changed at once, rerunning Kruskal would be reasonable. The standard textbook exercise, and the reason DFS is offered, is the single-edge decrease above; if all edges dropped by the same amount, T would not change at all.</p>",
      "mistakes": [
        "Recomputing the MST from scratch with Kruskal or Prim",
        "Choosing Floyd, which is a shortest-path algorithm, not an MST algorithm",
        "Forgetting that a decreased tree edge leaves T unchanged"
      ],
      "lessons": [
        "m13-l10"
      ]
    },
    "1402-060": {
      "correct": 0,
      "keyPoints": [
        "The new MST uses only edges of T plus the V new edges (old non-tree edges stay excluded by the cycle property)",
        "So solve the MST of H = T ∪ {new edges}: V+1 vertices, about 2V edges",
        "Prim or Kruskal on H costs O(V lg V); rerunning on all of G costs O(E lg V)",
        "A DFS/postorder pass over T can do it in O(V) (Chin and Houck, 1978)",
        "Flagged ambiguous: an exam key may expect Prim (dense graph) instead"
      ],
      "model": "<p><strong>A (DFS) is our best answer, but this question is ambiguous</strong>: an exam key could instead expect Prim. Here is the reasoning.</p>\n<p><strong>Key fact.</strong> Call the new vertex z. Every old edge that is not in T was the heaviest edge on some cycle in G, and that cycle still exists in the new graph, so it still cannot be in the new MST. The new MST therefore uses only edges of \\(H = T \\cup \\{(z, v) : v \\in V\\}\\). H has V + 1 vertices and \\((V - 1) + V = 2V - 1\\) edges: sparse.</p>\n<p><strong>Option 1: run a standard MST algorithm on H.</strong> Kruskal on H: sort the 2V − 1 edges, \\(O(V \\lg V)\\). Prim on H with a binary heap: \\(O(E_H \\lg V) = O(V \\lg V)\\). Either is much better than rerunning on all of G (\\(O(E \\lg V)\\)), and on H the two tie.</p>\n<p><strong>Option 2: a linear-time DFS update.</strong> Root T anywhere and process its vertices in DFS postorder (leaves first). A leaf u of T has exactly two edges in H: \\((u, p)\\) to its parent and \\((u, z)\\). By the cut property the cheaper of the two is in the MST: keep it. The heavier one is only useful as part of a route from p to z through u, so replace u by a single \"virtual\" edge \\((p, z)\\) whose weight is that heavier weight; if p now has two edges to z, keep the lighter and drop the other. Each vertex is handled once in O(1), so the whole update is \\(O(V)\\). This is the vertex-insertion algorithm of Chin and Houck (1978), and it is driven by a DFS of T.</p>\n<p><strong>Choosing.</strong> O(V) via DFS is the most efficient, so A is the strictly best answer. Floyd (B) is an all-pairs shortest-path algorithm and irrelevant. If the examiner's intent was \"the new vertex makes the graph dense, and Prim is the algorithm of choice for dense graphs\" (array-based Prim is \\(O(V^2)\\)), the key would be D; if the intent was \"the reduced graph H is sparse, and Kruskal suits sparse graphs\", it would be C. We flag the question as ambiguous and take the answer that is actually fastest.</p>",
      "mistakes": [
        "Rerunning the MST on the whole new graph instead of only T plus the new edges",
        "Choosing Floyd, which solves shortest paths, not spanning trees",
        "Forgetting the cycle property: old non-tree edges can never re-enter the MST when only edges are added"
      ],
      "lessons": [
        "m13-l10"
      ]
    },
    "1402-061": {
      "correct": 3,
      "confidence": "high",
      "keyPoints": [
        "The number of binary-tree shapes with n nodes is the Catalan number C_n = C(2n, n)/(n + 1)",
        "C_10 = 184756/11 = 16,796",
        "1014, 1024 and 10! = 3,628,800 all differ from 16,796",
        "With labelled nodes the count is 10! × 16,796, also not offered: answer None"
      ],
      "model": "<p><strong>D: none of them.</strong> Differently shaped binary trees with n nodes are counted by the Catalan numbers, \\(C_n = \\tfrac{1}{n+1}\\binom{2n}{n}\\), which satisfy \\(C_n = \\sum_{i=0}^{n-1} C_i C_{n-1-i}\\) (choose the size of the left subtree). For n = 10:</p>\n\\[ C_{10} = \\frac{1}{11}\\binom{20}{10} = \\frac{184756}{11} = 16796 \\]\n<p>The sequence for n = 0 to 10 is 1, 1, 2, 5, 14, 42, 132, 429, 1430, 4862, 16796.</p>\n<p><strong>Why the others are wrong.</strong> A 1014 and B 1024 (\\(= 2^{10}\\)) are not Catalan numbers. C \\(10! = 3{,}628{,}800\\) counts orderings of 10 labels, not tree shapes. If the nodes carried distinct labels in arbitrary positions, the count would be \\(10! \\times 16796\\), still not offered; binary search trees on 10 distinct keys number 16,796. Under every reading, none of A to C is correct.</p>",
      "mistakes": [
        "Using 2^n for the number of trees",
        "Using n! (orderings) instead of Catalan numbers (shapes)"
      ],
      "lessons": [
        "m13-l05",
        "m01-l10"
      ]
    },
    "1402-062": {
      "correct": 1,
      "keyPoints": [
        "A circularly sorted (rotated) array is two sorted runs; the minimum is where the order 'drops'",
        "Compare the middle element with the last element to tell which half holds the drop",
        "a[mid] > a[high] → minimum is right of mid; otherwise it is at mid or to its left",
        "Each step halves the range: O(lg n) (assuming distinct values)",
        "Example 60 70 80 10 15 30 42 55 finds 10 in 3 steps"
      ],
      "model": "<p><strong>B (lg n) is correct</strong> (for distinct elements).</p>\n<p><strong>Idea.</strong> The array is a sorted list rotated by an unknown amount, so it consists of two increasing runs, and the minimum is the first element of the second run. A modified binary search finds it: compare the middle element with the last element of the current range.</p>\n<pre class=\"code\">low = 0, high = n - 1\nwhile low &lt; high:\n    mid = (low + high) // 2\n    if a[mid] &gt; a[high]:  low = mid + 1    # drop is to the right of mid\n    else:                 high = mid       # mid is in the second run\nreturn a[low]</pre>\n<p><strong>Trace on the example</strong> a = [60, 70, 80, 10, 15, 30, 42, 55] (indices 0-7):</p>\n<table>\n<tr><th>Step</th><th>low</th><th>high</th><th>mid</th><th>a[mid]</th><th>a[high]</th><th>Decision</th></tr>\n<tr><td>1</td><td>0</td><td>7</td><td>3</td><td>10</td><td>55</td><td>10 ≤ 55: high = 3</td></tr>\n<tr><td>2</td><td>0</td><td>3</td><td>1</td><td>70</td><td>10</td><td>70 &gt; 10: low = 2</td></tr>\n<tr><td>3</td><td>2</td><td>3</td><td>2</td><td>80</td><td>10</td><td>80 &gt; 10: low = 3</td></tr>\n<tr><td>end</td><td>3</td><td>3</td><td></td><td></td><td></td><td>return a[3] = 10</td></tr>\n</table>\n<p>Three steps for n = 8 = \\(2^3\\): the range halves each time, so the cost is \\(O(\\lg n)\\). A plain linear scan (option D, n) works but ignores the structure; \\(\\lg\\lg n\\) (A) would need extra assumptions such as interpolation on uniformly spread keys; \\(\\lg^2 n\\) (C) is slower than necessary.</p>\n<p><strong>Caveat.</strong> If duplicates are allowed, a case like a[mid] = a[high] gives no information and the worst case becomes O(n). The example has distinct values, so the intended answer is lg n.</p>",
      "mistakes": [
        "Thinking binary search is impossible because the array is not fully sorted",
        "Comparing a[mid] with a[low] and getting the direction wrong in the unrotated case",
        "Ignoring that duplicates can break the O(lg n) guarantee"
      ],
      "lessons": [
        "m13-l07"
      ]
    },
    "1403-068": {
      "correct": 2,
      "keyPoints": [
        "Read each label 0/c as flow 0 out of capacity c; ignore the handwritten extra numbers",
        "Max flow = min cut (max-flow min-cut theorem)",
        "Node 3 receives up to 10 + 2 but can send out only 9 (edge 3→5): a bottleneck",
        "Cut {S,3} | {2,4,5,T} has capacity S→2 (10) + 3→5 (9) = 19",
        "Four augmenting paths (9 + 4 + 1 + 5) reach 19, matching the cut: answer 19"
      ],
      "model": "<p><strong>C (19) is correct.</strong></p>\n<p><strong>The network (capacities).</strong> S→2: 10, S→3: 10, 2→3: 2, 2→4: 4, 2→5: 8, 3→5: 9, 5→4: 6, 4→T: 10, 5→T: 10. Every edge starts with flow 0.</p>\n<p><strong>Step 1: quick upper bounds from cuts.</strong> Capacity of a cut = sum of capacities of edges going from the S side to the T side (edges going backwards are not counted).</p>\n<ul>\n<li>{S} | rest: 10 + 10 = 20.</li>\n<li>Edges into T: 4→T + 5→T = 10 + 10 = 20.</li>\n<li>{S,3} | {2,4,5,T}: S→2 (10) + 3→5 (9) = <strong>19</strong>. (2→3 runs from the T side into the S side, so it is not counted.)</li>\n</ul>\n<p>So the flow can be at most 19. Intuition: node 3 can only push 9 forward, so of the 20 units that could leave S, at most 10 (via 2) + 9 (via 3) can ever arrive.</p>\n<p><strong>Step 2: Ford-Fulkerson trace (augmenting paths, bottleneck = smallest residual capacity on the path).</strong></p>\n<ol>\n<li>Path S→3→5→T: residuals 10, 9, 10. Bottleneck 9. Flows now: S→3 = 9, 3→5 = 9, 5→T = 9. Total = 9.</li>\n<li>Path S→2→4→T: residuals 10, 4, 10. Bottleneck 4. Flows: S→2 = 4, 2→4 = 4, 4→T = 4. Total = 13.</li>\n<li>Path S→2→5→T: residuals 10−4 = 6, 8, 10−9 = 1. Bottleneck 1. Flows: S→2 = 5, 2→5 = 1, 5→T = 10 (saturated). Total = 14.</li>\n<li>Path S→2→5→4→T: residuals 10−5 = 5, 8−1 = 7, 6, 10−4 = 6. Bottleneck 5. Flows: S→2 = 10 (saturated), 2→5 = 6, 5→4 = 5, 4→T = 9. Total = <strong>19</strong>.</li>\n</ol>\n<p><strong>Step 3: check no more augmenting path.</strong> From S in the residual graph: S→2 is saturated (residual 0); S→3 has residual 1, reaching 3. From 3: 3→5 is saturated, and the reverse edge 3→2 has residual 0 because 2→3 carries no flow. So the set reachable from S is {S, 3}: exactly the minimum cut found in step 1, with capacity 19. Flow = cut = 19, so it is maximal.</p>\n<p><strong>Final flows:</strong> S→2 10, S→3 9, 2→3 0, 2→4 4, 2→5 6, 3→5 9, 5→4 5, 4→T 9, 5→T 10. Conservation check: node 5 in = 6 + 9 = 15, out = 5 + 10 = 15; node 4 in = 4 + 5 = 9, out = 9.</p>\n<p><strong>Distractors.</strong> 20 is the tempting answer from looking only at the edges out of S or into T; those cuts are not minimal. 17 and 18 come from stopping before all augmenting paths are used (for example, missing the path through 5→4).</p>",
      "mistakes": [
        "Answering 20 from the capacity leaving S or entering T without checking smaller cuts",
        "Counting a backward edge (2→3) in the cut capacity",
        "Stopping the augmentation early and missing the path S→2→5→4→T"
      ],
      "lessons": [
        "m13-l11"
      ],
      "confidence": "high"
    },
    "1403-069": {
      "correct": 3,
      "keyPoints": [
        "Literal original code returns graph G and uses uppercase {U,V}; it does not return a valid vertex-cover set",
        "The chosen edges form a matching M (no two share a vertex)",
        "Any vertex cover, including the optimum, needs at least one endpoint of each matched edge: |C*| ≥ |M|",
        "Only after explicit return-C/lowercase-endpoint repairs, |C| = 2|M| ≤ 2|C*| gives a 2-approximation",
        "D is the literal no-guarantee reading; only the explicitly repaired return-C/lowercase-endpoint version has the proved factor2"
      ],
      "model": "<p><strong>D (no approximation guarantee) for the code as printed.</strong> The original DOCX and its derived PDF literally return G, a graph, rather than C, a vertex-cover set, and add uppercase {U,V} instead of the selected endpoint variables {u,v}. The graph returned is not a candidate cover to which a minimisation ratio can be applied. No source correction or official key authorises silently repairing this code.</p><p><strong>Conditional textbook reading.</strong> If those two lines are explicitly repaired to add {u,v} and return C, the standard algorithm is a 2-approximation (option C). The proof and trace below apply to that repaired version only.</p>\n<p><strong>Proof of the repaired algorithm’s ratio.</strong> Let A be the set of edges picked in the loop. Every time an edge (u, v) is picked, all edges touching u or v are removed, so no two edges in A share an endpoint: A is a matching.</p>\n<ul>\n<li>Upper bound on the output: each picked edge adds exactly 2 new vertices, so \\( |C| = 2|A| \\).</li>\n<li>Lower bound on the optimum: an optimal cover \\( C^* \\) must cover every edge of A, and because the edges of A are disjoint, one vertex of \\( C^* \\) cannot cover two of them. So \\( |C^*| \\ge |A| \\).</li>\n<li>Combine: \\( |C| = 2|A| \\le 2|C^*| \\).</li>\n</ul>\n<p><strong>Small trace (path a–b–c–d, edges ab, bc, cd).</strong> E′ = {ab, bc, cd}. Pick bc: C = {b, c}; remove ab, bc, cd (all touch b or c); E′ = ∅. Output size 2, optimum {b, c} also size 2: ratio 1. But if the algorithm picks ab first: C = {a, b}, remove ab, bc; E′ = {cd}; pick cd: C = {a, b, c, d}, size 4 = 2 × optimum. The bound 2 is reached, so it is tight.</p>\n<p><strong>Options and source limit.</strong> The literal returned graph supports D, not a cover ratio. Under the explicitly repaired textbook version, the path example rules out guaranteed ratios 1.25 and 1.5 and the matching proof establishes 2. The original source contains both defective lines; which reading an examiner intended is unknown. Preserve this distinction rather than claim a supplied key.</p>",
      "mistakes": [
        "Thinking arbitrary edge choice removes the guarantee in the explicitly repaired algorithm",
        "Confusing vertex cover's ratio 2 with bin packing's 3/2 lower bound",
        "Silently repairing return G and {U,V} and then scoring the repaired algorithm’s key as if it were printed"
      ],
      "lessons": [
        "m13-l11"
      ],
      "confidence": "medium"
    },
    "1403-070": {
      "correct": 1,
      "keyPoints": [
        "Bin packing is NP-hard",
        "Deciding whether items fit in 2 bins is the PARTITION problem (NP-complete)",
        "An algorithm with ratio below 3/2 would answer 2 instead of 3 bins, solving PARTITION",
        "So no α-approximation with α < 3/2 exists unless P = NP",
        "SAT is already NP-complete (Cook-Levin), so 'unless SAT ∈ NP-complete' is a meaningless condition"
      ],
      "model": "<p><strong>B is correct: no polynomial-time α-approximation with α &lt; 1.5 exists unless P = NP.</strong></p>\n<p><strong>Why 3/2.</strong> Take a PARTITION instance: numbers \\( a_1, \\dots, a_n \\) with total \\( S \\). Scale them to item sizes \\( 2a_i / S \\), so they total 2. The items fit into 2 bins of capacity 1 exactly when the numbers can be split into two halves of equal sum. Now suppose an algorithm always returns at most \\( \\alpha \\cdot \\text{OPT} \\) bins with \\( \\alpha &lt; 3/2 \\). If OPT = 2 it returns fewer than 3 bins, that is exactly 2. If OPT ≥ 3 it returns at least 3. So its output answers PARTITION in polynomial time, which is impossible unless P = NP.</p>\n<p><strong>Compare with what is achievable.</strong> First Fit and Next Fit give ratio 2; First Fit Decreasing uses at most \\( \\tfrac{11}{9}\\text{OPT} + \\tfrac{6}{9} \\) bins. These do not contradict the 3/2 barrier, because that barrier concerns the strict ratio on small optimum values (OPT = 2); asymptotic ratios can be close to 1.</p>\n<p><strong>Distractors.</strong> A uses the wrong threshold (2 is achievable, the barrier is 1.5). C and D use the condition \"unless SAT is NP-complete\", but SAT is NP-complete (Cook-Levin theorem), so the condition is always true and the statement says nothing; the correct hypothesis for hardness results is P ≠ NP.</p>",
      "mistakes": [
        "Picking 2 because First Fit achieves 2 (achievable ratio is not the lower bound)",
        "Accepting 'unless SAT ∈ NP-complete' as a meaningful hypothesis",
        "Confusing the strict ratio bound with the asymptotic ratio of FFD"
      ],
      "lessons": [
        "m13-l11"
      ]
    },
    "1403-099": {
      "correct": 0,
      "keyPoints": [
        "Training loop order: optimizer.zero_grad() → loss = criterion(model(x), y) → loss.backward() → optimizer.step()",
        "backward() computes gradients and stores them in each parameter's .grad",
        "step() reads .grad and updates the parameters by the optimizer's rule (e.g. SGD: w ← w − lr·grad)",
        "zero_grad() clears gradients; initialization happens when the layer is created"
      ],
      "model": "<p><strong>A is correct: step() updates the weights using the gradients already computed.</strong></p>\n<pre class=\"code\">optimizer.zero_grad()        # 1. clear old gradients (option C)\npred = model(x)              # 2. forward pass\nloss = criterion(pred, y)\nloss.backward()              # 3. compute gradients (option D)\noptimizer.step()             # 4. update weights (option A)</pre>\n<p><strong>Worked example (plain SGD, lr = 0.1).</strong> A weight w = 2.0 has gradient w.grad = 0.5 after backward(). step() sets w ← 2.0 − 0.1 × 0.5 = 1.95. For Adam or momentum the rule is more elaborate, but step() is still the place where the update happens.</p>\n<p><strong>Distractors.</strong> B: random initialization happens when the layer is constructed (e.g. nn.Linear), not in step(). C: zeroing is optimizer.zero_grad(); without it gradients accumulate across batches. D: gradients are computed by loss.backward() (autograd), not by the optimizer.</p>",
      "mistakes": [
        "Mixing up backward() (computes gradients) and step() (applies them)",
        "Forgetting zero_grad(), which causes gradients to accumulate"
      ],
      "lessons": [
        "m13-l01"
      ],
      "confidence": "high"
    },
    "1404-051": {
      "correct": 0,
      "keyPoints": [
        "At most 2 elements can appear more than n/3 times",
        "Extended Boyer-Moore voting keeps 2 candidates and 2 counters: O(1) memory",
        "One pass to find candidates, one pass to verify counts: O(n) time",
        "Sorting would be O(n log n); hashing needs O(n) memory",
        "Any algorithm must read every element, so O(n) is optimal (O(log n) is impossible)"
      ],
      "model": "<p><strong>A (O(n)) is correct.</strong></p>\n<p><strong>Key fact.</strong> If three different values each appeared more than n/3 times, together they would exceed n elements. So at most 2 values can qualify, and 2 candidate slots are enough.</p>\n<p><strong>Algorithm (Boyer-Moore voting, generalized to n/3).</strong> Keep candidates c1, c2 and counters n1, n2. For each x: if x = c1, n1++; else if x = c2, n2++; else if n1 = 0, set c1 = x, n1 = 1; else if n2 = 0, set c2 = x, n2 = 1; else decrement both n1 and n2 (x \"cancels\" one copy of each candidate). Then a second pass counts c1 and c2 and keeps those with count &gt; n/3.</p>\n<p><strong>Trace on [4, 1, 4, 2, 4, 3] (n = 6, need count &gt; 2).</strong></p>\n<ol>\n<li>x = 4: n1 = 0, so c1 = 4, n1 = 1. State (c1 = 4, n1 = 1; c2 = none, n2 = 0).</li>\n<li>x = 1: not c1, n2 = 0, so c2 = 1, n2 = 1. State (4, 1; 1, 1).</li>\n<li>x = 4: equals c1, n1 = 2. State (4, 2; 1, 1).</li>\n<li>x = 2: matches neither, both counters non-zero, decrement both. State (4, 1; 1, 0).</li>\n<li>x = 4: equals c1, n1 = 2. State (4, 2; 1, 0).</li>\n<li>x = 3: not c1, not c2 (c2 = 1), n2 = 0, so c2 = 3, n2 = 1. State (4, 2; 3, 1).</li>\n</ol>\n<p>Verification pass: 4 appears 3 times (&gt; 2, accepted); 3 appears once (rejected). Answer 4. Memory used: 4 variables, O(1). Time: 2 passes of n steps = 2n, O(n).</p>\n<p><strong>Distractors.</strong> O(log n) is impossible: an unsorted array must be read entirely. O(n log n) is the sort-then-scan approach (in-place heapsort keeps O(1) memory but is slower than voting). O(n²) is the naive \"count each element\" approach.</p>",
      "mistakes": [
        "Choosing O(n log n) because sorting is the first idea",
        "Using a hash map, which violates the O(1) memory condition",
        "Forgetting the verification pass (candidates are not guaranteed to qualify)"
      ],
      "lessons": [
        "m13-l07"
      ]
    },
    "1404-052": {
      "correct": 3,
      "keyPoints": [
        "A spanning tree is a tree: connected, all V vertices, V−1 edges, no cycle",
        "Distinct edge weights ⇒ the MST is unique",
        "The heaviest edge can be in the MST if it is a bridge (the only link to some vertex)",
        "'May contain a cycle' is false by definition: answer D"
      ],
      "model": "<p><strong>D is the false statement.</strong> An MST includes all vertices, but it is a <em>tree</em>, so it can never contain a cycle. Adding any edge to a spanning tree creates a cycle and makes it no longer a tree.</p>\n<ul>\n<li><strong>A (true):</strong> with all weights distinct the MST is unique (if two MSTs differed, the lightest edge in their symmetric difference would let you build a strictly lighter tree).</li>\n<li><strong>B (true):</strong> the heaviest edge is included whenever it is the only way to reach some vertex. Example: triangle a–b (1), b–c (2), a–c (3) plus vertex d attached only by c–d (100). Edge c–d is the heaviest but must be in every spanning tree. What is true is the cycle property: the heaviest edge <em>on a cycle</em> (with distinct weights) is never in the MST.</li>\n<li><strong>C (true):</strong> every tree on V vertices has exactly V − 1 edges.</li>\n</ul>",
      "mistakes": [
        "Thinking the heaviest edge can never be in the MST (true only for the heaviest edge of a cycle)",
        "Reading 'includes all vertices' and accepting D without noticing the cycle clause"
      ],
      "lessons": [
        "m13-l10"
      ]
    },
    "1404-053": {
      "correct": 2,
      "keyPoints": [
        "Diagnosis = one root-to-leaf path chosen by the answers",
        "At each node you follow exactly one child: depth-first descent (recursive or a simple loop)",
        "Cost is O(height), not O(number of nodes)",
        "BFS explores all branches level by level, which ignores the answers"
      ],
      "model": "<p><strong>C is correct.</strong> A decision tree is used by starting at the root, asking its question, and going down the yes or no branch according to the patient's answer, until a leaf (diagnosis) is reached. This is a depth-first descent along a single branch, naturally written recursively:</p>\n<pre class=\"code\">diagnose(node):\n    if node is a leaf: return node.diagnosis\n    if ask(node.question) == yes: return diagnose(node.yes)\n    else: return diagnose(node.no)</pre>\n<p><strong>Trace example.</strong> Root \"Fever?\" → yes → \"Neck stiffness?\" → yes → leaf \"Suspect meningitis\". Only 2 questions asked: cost equals the depth of the path, O(h).</p>\n<p><strong>Distractors.</strong> A: breadth-first traversal visits every node at each level, i.e. asks questions on branches the answers already ruled out. B: dynamic programming solves overlapping subproblems; a tree path has none. D: \"greedy fastest path\" is a shortest-path idea; here there is no choice to optimize, the answer dictates the branch.</p>",
      "mistakes": [
        "Choosing BFS because it 'checks all options'",
        "Confusing using a decision tree (following one path) with building one (greedy splits)"
      ],
      "lessons": [
        "m13-l05",
        "m13-l09"
      ]
    },
    "1404-054": {
      "correct": 3,
      "keyPoints": [
        "Each enqueue advances rear by 1; each dequeue advances front by 1",
        "Start front = rear = 0",
        "rear = 0 + 10 + 3 = 13; front = 0 + 7 = 7",
        "Number of items = rear − front = 6 (10 − 7 + 3): a quick check"
      ],
      "model": "<p><strong>D (Front = 7, Rear = 13) is correct.</strong></p>\n<p><strong>Rule.</strong> In an array queue, insertion moves only rear (rear ← rear + 1, then store) and deletion moves only front (front ← front + 1). They never affect each other.</p>\n<p><strong>Trace.</strong></p>\n<ol>\n<li>Start: front = 0, rear = 0 (empty, since front = rear).</li>\n<li>10 insertions: rear = 1, 2, ..., 10. State front = 0, rear = 10 (10 items).</li>\n<li>7 deletions: front = 1, 2, ..., 7. State front = 7, rear = 10 (3 items).</li>\n<li>3 insertions: rear = 11, 12, 13. State front = 7, rear = 13 (6 items).</li>\n</ol>\n<p>Check: rear − front = 13 − 7 = 6 = 10 − 7 + 3 items. The other common convention (front indexes the first item, rear the next free slot, both starting at 0) gives the same numbers. No array size is given, so there is no circular wrap-around (with a circular array of size N, the values would be taken mod N).</p>\n<p><strong>Distractors.</strong> A, B and C come from off-by-one errors (subtracting 1 from rear, or thinking front lands on 6).</p>",
      "mistakes": [
        "Letting deletions change rear or insertions change front",
        "Off-by-one: subtracting 1 from either pointer"
      ],
      "lessons": [
        "m13-l03"
      ]
    },
    "1404-055": {
      "correct": 1,
      "keyPoints": [
        "Needs: always serve the most severe patient first, with priorities that change",
        "A priority queue (binary heap) gives the top item in O(1), insert and extract in O(log n)",
        "Changing a priority (increase/decrease-key) is O(log n)",
        "Stack = last in, linked list/array = linear search for the best"
      ],
      "model": "<p><strong>B (priority queue by severity) is correct.</strong> The task is \"repeatedly give the next free bed to the most critical patient while severities change\". That is exactly the priority queue abstraction, usually implemented as a binary heap.</p>\n<p><strong>Costs with a binary heap of n patients:</strong> peek most severe O(1); admit a new patient (insert) O(log n); assign a bed (extract-max) O(log n); severity changes (increase-key / decrease-key) O(log n).</p>\n<p><strong>Example.</strong> Heap of severities [9, 7, 4, 3]. A bed frees: extract 9 (the most critical). A patient with severity 4 deteriorates to 8: increase-key moves them up above 7. Next free bed goes to 8.</p>\n<p><strong>Distractors.</strong> A: a fixed array cannot grow and finding the maximum needs O(n). C: a linked list of status changes is a log, not a priority structure; finding the sickest is O(n). D: a stack returns the last freed bed (LIFO), with no notion of severity.</p>",
      "mistakes": [
        "Choosing a stack because 'the last freed bed is the quickest'",
        "Choosing a linked list because it is 'dynamic', ignoring the O(n) search for the maximum"
      ],
      "lessons": [
        "m13-l05"
      ]
    },
    "1404-056": {
      "correct": 0,
      "keyPoints": [
        "Undo must reverse the most recent action first: last in, first out",
        "Push each action; undo = pop, both O(1)",
        "Redo uses a second stack",
        "Queue is FIFO (would undo the oldest action)"
      ],
      "model": "<p><strong>A (stack, LIFO) is correct.</strong></p>\n<p><strong>Trace.</strong> Clinician actions: order drug A, change dose of A, order drug B. Stack after pushes (top on the right): [A, doseA, B]. Undo → pop B (the most recent). Undo again → pop doseA. The order of undoing is exactly the reverse of doing, which is LIFO.</p>\n<p><strong>Distractors.</strong> B: a doubly linked list can also hold history, but used for undo it behaves as a stack anyway; the essential structure is the stack. C: a queue (FIFO) would undo the oldest action first, which is wrong and could be dangerous. D: a hash map gives fast lookup by key but keeps no order of actions.</p>",
      "mistakes": [
        "Choosing a queue because actions are 'recorded in order'",
        "Choosing a doubly linked list because it allows moving both ways"
      ],
      "lessons": [
        "m13-l03"
      ]
    },
    "1404-057": {
      "correct": 2,
      "keyPoints": [
        "Infix → postfix (shunting-yard): a stack holds operators and parentheses",
        "Postfix evaluation: a stack holds operands",
        "(5*weight)+(140−age) becomes 5 weight * 140 age − +",
        "An expression tree is a representation, but the conversion and evaluation algorithms use stacks"
      ],
      "model": "<p><strong>C (stack) is correct.</strong></p>\n<p><strong>Conversion trace</strong> of (5*w)+(140−a) (w = weight, a = age). Output list on the left, operator stack on the right.</p>\n<ol>\n<li>( → push. Stack: (</li>\n<li>5 → output: 5</li>\n<li>* → push. Stack: ( *</li>\n<li>w → output: 5 w</li>\n<li>) → pop until (: output 5 w *. Stack: empty</li>\n<li>+ → push. Stack: +</li>\n<li>( → push. Stack: + (</li>\n<li>140 → output: 5 w * 140</li>\n<li>− → push. Stack: + ( −</li>\n<li>a → output: 5 w * 140 a</li>\n<li>) → pop until (: output 5 w * 140 a −. Stack: +</li>\n<li>End → pop rest: <strong>5 w * 140 a − +</strong></li>\n</ol>\n<p><strong>Evaluation trace</strong> with w = 70, a = 60 (operand stack): push 5 → [5]; push 70 → [5, 70]; * → [350]; push 140 → [350, 140]; push 60 → [350, 140, 60]; − → [350, 80]; + → [430]. Result 430.</p>\n<p><strong>Distractors.</strong> A: precedence is handled by comparing with the top of the operator stack, not by a priority queue. B: an array just stores the characters; it does not solve the ordering. D: an expression tree is a valid way to represent the expression, but the standard conversion and evaluation algorithms the question asks about are stack-based.</p>",
      "mistakes": [
        "Choosing 'tree' because operators form a hierarchy",
        "Choosing priority queue because precedence sounds like priority"
      ],
      "lessons": [
        "m13-l03"
      ]
    },
    "1404-058": {
      "correct": 0,
      "keyPoints": [
        "This is CLRS LIST-DELETE on a doubly linked list K",
        "x.prev.next = x.next: the previous node skips over x",
        "If x had no predecessor, x was the head, so the head moves to x.next",
        "x.next.prev = x.prev: the next node points back past x",
        "O(1) time once x is known"
      ],
      "model": "<p><strong>A (deletes from a linked list) is correct.</strong> The procedure unlinks node x from a doubly linked list K.</p>\n<p><strong>Trace 1: delete middle node B from head → A ⇄ B ⇄ C.</strong></p>\n<ol>\n<li>x = B, x.prev = A ≠ NIL, so A.next = B.next = C. Now A → C.</li>\n<li>x.next = C ≠ NIL, so C.prev = B.prev = A. Now C ← A.</li>\n<li>Result: head → A ⇄ C. B is no longer reachable.</li>\n</ol>\n<p><strong>Trace 2: delete head node A from head → A ⇄ B ⇄ C.</strong></p>\n<ol>\n<li>x = A, x.prev = NIL, so K.head = A.next = B.</li>\n<li>x.next = B ≠ NIL, so B.prev = A.prev = NIL.</li>\n<li>Result: head → B ⇄ C.</li>\n</ol>\n<p><strong>Distractors.</strong> Insertion would create links to x, not bypass it. Sorting needs comparisons of keys and loops; there are none. Reversal would swap the prev and next pointers of every node, not touch only x's neighbours.</p>",
      "mistakes": [
        "Seeing pointer assignments and guessing 'insert'",
        "Missing the head case (else K.head = x.next)"
      ],
      "lessons": [
        "m13-l02"
      ]
    },
    "1404-059": {
      "correct": 1,
      "keyPoints": [
        "In the standard two-queue designs, one of push or pop costs O(n); the other can be O(1)",
        "The scenario describes push = enqueue to Q1 (O(1)) and pop = move n−1 items to Q2, remove the last, move back (O(n))",
        "So push O(1), pop O(n): option B",
        "The mirror design (costly push, cheap pop) gives O(n) and O(1), which is option C"
      ],
      "model": "<p><strong>B (O(1) and O(n)) is correct</strong> for the implementation the question describes.</p>\n<p><strong>Trace (push 1, 2, 3, then undo).</strong></p>\n<ol>\n<li>push 1: Q1 = [1] (front on the left). O(1).</li>\n<li>push 2: Q1 = [1, 2]. push 3: Q1 = [1, 2, 3].</li>\n<li>pop: dequeue 1 → Q2 = [1]; dequeue 2 → Q2 = [1, 2] (n − 1 = 2 moves). Q1 = [3]; dequeue 3 and return it (the last order is undone).</li>\n<li>Q1 is now empty; transfer 1 and 2 back from Q2 to Q1, as the source prescribes: Q1 = [1, 2], Q2 = []. There are four element transfers and one final deletion, or nine enqueue/dequeue primitives. For n items, the count is 4n − 3: Θ(n).</li>\n</ol>\n<p><strong>Why not both O(1)?</strong> A queue only exposes its oldest item, while a stack must return the newest one. Getting the newest item to the front of a queue requires rotating past all older items once per operation, either at push time or at pop time. So in the standard two-queue designs one of the two operations is O(n) in the worst case.</p>\n<p><strong>Alternative design.</strong> Option C (O(n) push, O(1) pop) is equally efficient in general: on each push, enqueue the new item into the empty Q2, move all of Q1 behind it, then swap names; Q1's front is then always the newest item. The question fixes the design in its own description (cheap push, costly undo), so B is intended.</p>",
      "mistakes": [
        "Choosing O(1)/O(1) by thinking of a native stack instead of two queues",
        "Choosing C without reading the described design"
      ],
      "lessons": [
        "m13-l03"
      ],
      "confidence": "high"
    },
    "1404-060": {
      "correct": null,
      "keyPoints": [
        "AVL: subtree heights differ by at most 1; height ≤ about 1.44 log₂ n",
        "Red-black: height ≤ 2 log₂(n+1)",
        "Search, insert and delete are O(log n) in both",
        "Original “always lower” height assertion is false: valid AVL and red-black trees may have equal heights, or AVL may be taller",
        "Deletion is not O(1): you must find the node and rebalance along the path"
      ],
      "model": "<p><strong>Source-disputed: B and D are both false literally; excluded from scoring.</strong> D is false: deletion in both trees costs O(log n): first the node must be found (walk down O(log n) levels), possibly replaced by its in-order successor, then balance is restored on the way up. AVL deletion may need a rotation at every level (O(log n) rotations); red-black deletion needs at most 3 rotations but O(log n) recolorings. Pointer updates are not \"free\" because finding where to update them takes O(log n).</p>\n<ul>\n<li><strong>A (true):</strong> both use rotations to keep height O(log n) in the worst case.</li>\n<li><strong>B (false as printed):</strong> The original Persian says AVL height is <em>always lower</em> for the same node count. A tighter worst-case upper bound does not imply this strict pointwise ordering. A perfect seven-node tree has edge-height 2, is a valid AVL tree, and can be coloured all black to form a valid red-black tree of the same height. The equal-height example already disproves “always lower”; an independently checked seven-node AVL can even have height 3 while that red-black tree has height 2.</li>\n<li><strong>C (library context):</strong> Java TreeMap/TreeSet use red-black trees; common C++ implementations also use them, although the C++ standard specifies operation complexity rather than requiring that internal tree representation. This does not repair the two false statements B and D.</li>\n</ul>\n<p><strong>Numbers.</strong> For n = 1,000,000: log₂ n ≈ 19.9, so AVL height ≤ about 29, red-black height ≤ about 40. Both are tiny compared to an unbalanced BST's possible height of 1,000,000.</p>",
      "mistakes": [
        "Thinking a rotation-only cost means O(1) deletion and forgetting the search",
        "Treating tighter worst-case upper bounds as proof of strict height ordering for every individual tree"
      ],
      "lessons": [
        "m13-l15"
      ],
      "disputed": true,
      "confidence": "low"
    },
    "1404-061": {
      "correct": 1,
      "keyPoints": [
        "Stable = equal keys keep their original relative order",
        "Merge sort: stable (take from the left half on ties), Θ(n log n) in every case",
        "Quick sort: unstable, worst case O(n²)",
        "Selection sort: unstable, O(n²); insertion sort: stable but O(n²) worst case"
      ],
      "model": "<p><strong>B (merge sort) is correct:</strong> it is the only option that is both stable and O(n log n) in the worst case.</p>\n<table><tr><th>Algorithm</th><th>Stable?</th><th>Worst case</th></tr>\n<tr><td>Quick sort</td><td>No</td><td>O(n²)</td></tr>\n<tr><td>Merge sort</td><td>Yes</td><td>O(n log n)</td></tr>\n<tr><td>Selection sort</td><td>No</td><td>O(n²)</td></tr>\n<tr><td>Insertion sort</td><td>Yes</td><td>O(n²)</td></tr></table>\n<p><strong>Stability example.</strong> Patients sorted by triage level: (2, Ali), (1, Sara), (2, Reza). Merge sort by level gives (1, Sara), (2, Ali), (2, Reza): Ali stays before Reza as in the input. Selection sort on [2a, 2b, 1] swaps the minimum 1 with the first element: [1, 2b, 2a], so the two 2s change order (unstable).</p>\n<p><strong>Why merge sort is O(n log n) always:</strong> \\( T(n) = 2T(n/2) + n \\): log₂ n levels, n work per level, regardless of input order.</p>",
      "mistakes": [
        "Picking quick sort because its average case is n log n",
        "Picking insertion sort because it is stable, ignoring its O(n²) worst case"
      ],
      "lessons": [
        "m13-l06"
      ]
    },
    "1404-062": {
      "correct": 2,
      "keyPoints": [
        "Master theorem: T(n) = aT(n/b) + f(n), compare f(n) with n^(log_b a)",
        "a = 4, b = 2: n^(log₂4) = n²",
        "f(n) = n³ is polynomially larger than n² (case 3)",
        "Regularity: 4(n/2)³ = n³/2 ≤ c·n³ with c = 1/2 < 1",
        "T(n) = Θ(n³)"
      ],
      "model": "<p><strong>C (O(n³)) is correct.</strong></p>\n<p><strong>Master theorem.</strong> \\( a = 4 \\), \\( b = 2 \\), \\( f(n) = n^3 \\). Critical exponent \\( \\log_b a = \\log_2 4 = 2 \\), so compare \\( f(n) = n^3 \\) with \\( n^2 \\). Since \\( n^3 = n^{2+\\varepsilon} \\) with \\( \\varepsilon = 1 \\), this is case 3 (the combining work dominates). Regularity condition: \\( a f(n/b) = 4 (n/2)^3 = n^3/2 \\le c\\, n^3 \\) with \\( c = 1/2 &lt; 1 \\). Therefore \\( T(n) = \\Theta(n^3) \\).</p>\n<p><strong>Recursion-tree check (work per level).</strong></p>\n<ul>\n<li>Level 0: 1 problem of size n: \\( n^3 \\).</li>\n<li>Level 1: 4 problems of size n/2: \\( 4 (n/2)^3 = n^3/2 \\).</li>\n<li>Level 2: 16 problems of size n/4: \\( 16 (n/4)^3 = n^3/4 \\).</li>\n<li>Level k: \\( 4^k (n/2^k)^3 = n^3 / 2^k \\).</li>\n</ul>\n<p>Sum: \\( n^3 (1 + 1/2 + 1/4 + \\dots) \\le 2n^3 \\), a decreasing geometric series dominated by the root. So \\( \\Theta(n^3) \\).</p>\n<p><strong>Distractors.</strong> B (n²) would be the answer if f(n) were smaller than n² (case 1, leaves dominate). A (n² log n) is case 2 (f(n) = Θ(n²)). D has no basis here.</p>",
      "mistakes": [
        "Computing only n^(log_b a) = n² and forgetting to compare with f(n)",
        "Adding a log factor as if it were case 2"
      ],
      "lessons": [
        "m13-l04"
      ],
      "confidence": "high"
    },
    "1404-063": {
      "correct": 1,
      "keyPoints": [
        "Greedy works when two properties hold: optimal substructure and the greedy-choice property",
        "Greedy-choice property: a locally optimal choice can always be extended to a global optimum",
        "Greedy never revisits choices",
        "Overlapping subproblems is the hallmark of dynamic programming, not greedy"
      ],
      "model": "<p><strong>B is correct.</strong> If a problem is solvable greedily, it has (1) <em>optimal substructure</em>: an optimal solution contains optimal solutions of its subproblems, and (2) the <em>greedy-choice property</em>: making the best-looking choice now never prevents reaching a global optimum.</p>\n<p><strong>Example where greedy works.</strong> Activity selection: always pick the activity that ends earliest among those still compatible; this provably gives the maximum number of activities. Coins 25, 10, 5, 1 for 30: greedy 25 + 5 = 2 coins, optimal.</p>\n<p><strong>Example where greedy fails.</strong> Coins 1, 3, 4 for amount 6: greedy takes 4 + 1 + 1 = 3 coins, but 3 + 3 = 2 coins is optimal. Here the greedy-choice property is missing, so DP is needed.</p>\n<p><strong>Distractors.</strong> A contradicts the definition (if local optima did not lead to the global optimum, greedy would not solve it). C describes dynamic programming (overlapping subproblems). D describes exhaustive search or backtracking.</p>",
      "mistakes": [
        "Confusing overlapping subproblems (DP) with the greedy-choice property",
        "Thinking greedy always works for optimization problems"
      ],
      "lessons": [
        "m13-l08"
      ]
    },
    "1404-064": {
      "correct": 0,
      "keyPoints": [
        "Kruskal: sort edges by weight, add each edge unless it closes a cycle",
        "Sorted: bc 2, ab 6, gf 8, ag 10, ed 10, fe 15, fd 22, dc 30, ge 50",
        "Accepted: bc, ab, gf, ag, ed, fe (6 edges = 7 − 1)",
        "fd (22) would close the cycle f–e–d: rejected",
        "MST weight = 51; the edge not in it is fd"
      ],
      "model": "<p><strong>A (fd) is correct.</strong></p>\n<p><strong>Graph.</strong> a–g 10, a–b 6, g–f 8, g–e 50, f–e 15, b–c 2, f–d 22, e–d 10, d–c 30. 7 vertices, so the MST has 6 edges.</p>\n<p><strong>Kruskal trace</strong> (components shown after each step):</p>\n<ol>\n<li>bc (2): accept. {b,c} {a} {d} {e} {f} {g}</li>\n<li>ab (6): accept. {a,b,c} {d} {e} {f} {g}</li>\n<li>gf (8): accept. {a,b,c} {f,g} {d} {e}</li>\n<li>ag (10): accept (a and g in different components). {a,b,c,f,g} {d} {e}</li>\n<li>ed (10): accept. {a,b,c,f,g} {d,e}</li>\n<li>fe (15): accept (joins the two components). {a,b,c,d,e,f,g}: 6 edges, done.</li>\n<li>fd (22), dc (30), ge (50): all would close cycles; rejected. In particular fd closes f–e–d.</li>\n</ol>\n<p>MST = {bc, ab, gf, ag, ed, fe}, total 2 + 6 + 8 + 10 + 10 + 15 = <strong>51</strong>.</p>\n<p><strong>Check the options.</strong> gf (8), ed (10) and bc (2) are all in the MST. fd is the heaviest edge on cycle f–e–d (15, 10, 22), so by the cycle property it cannot be in the MST.</p>",
      "mistakes": [
        "Excluding ed because it ties with ag at weight 10 (ties do not matter here; both are accepted)",
        "Taking dc (30) to connect c and d instead of going through the rest of the graph"
      ],
      "lessons": [
        "m13-l10"
      ],
      "confidence": "high"
    },
    "1404-065": {
      "correct": 0,
      "keyPoints": [
        "Dynamic programming = optimal substructure + overlapping subproblems + storing results",
        "Storing results: memoization (top-down) or tabulation (bottom-up)",
        "Divide and conquer uses independent (non-overlapping) subproblems",
        "Greedy makes one local choice per step; backtracking searches and undoes choices"
      ],
      "model": "<p><strong>A (dynamic programming) is correct.</strong> Every phrase in the quoted description is a DP hallmark: optimal solution built from optimal subsolutions (optimal substructure), <em>overlapping</em> subproblems, and <em>storing</em> results to avoid recomputation (memoization / table).</p>\n<p><strong>Example: Fibonacci.</strong> Naive recursion for F(5) calls F(3) twice and F(2) three times (overlap); total calls grow exponentially. With a table: F(0) = 0, F(1) = 1, F(2) = 1, F(3) = 2, F(4) = 3, F(5) = 5, each computed once: O(n).</p>\n<p><strong>Distractors.</strong> B: divide and conquer (merge sort) splits into independent subproblems that never repeat, so nothing is stored. C: greedy picks a local best and never combines subproblem solutions. D: backtracking explores candidate solutions and undoes dead ends, with no reuse of results.</p>",
      "mistakes": [
        "Choosing divide and conquer because it also combines subproblem solutions (it lacks overlap and storage)"
      ],
      "lessons": [
        "m13-l08"
      ]
    },
    "1404-066": {
      "correct": 3,
      "keyPoints": [
        "MST algorithms (Kruskal, Prim) only compare edge weights, so negative weights are fine",
        "Adding a constant to every weight does not change which spanning tree is minimal",
        "Dijkstra is a shortest-path algorithm, not an MST algorithm, and assumes non-negative weights",
        "With negative edges use Bellman-Ford; with negative cycles shortest paths are undefined"
      ],
      "model": "<p><strong>D is correct.</strong></p>\n<p><strong>Kruskal works.</strong> It sorts edges and adds the lightest edge that does not form a cycle. Sorting works the same for negative numbers. Every spanning tree has exactly V − 1 edges, so adding a constant k to every weight adds (V − 1)k to every tree and does not change which one is minimal; a graph with negative weights is equivalent to a positive one.</p>\n<p><strong>Dijkstra fails.</strong> Dijkstra (which computes shortest paths, not an MST) finalizes the closest unvisited vertex, assuming no later path can be shorter. A negative edge breaks this. Example: S→A 2, S→B 5, B→A −4. Dijkstra finalizes A at distance 2, then B at 5, but the real distance to A is 5 − 4 = 1. With a negative cycle, shortest paths are not even defined (you can loop forever to lower the cost).</p>\n<p><strong>Distractors.</strong> A reverses the truth. B is wrong because Dijkstra can fail with a single negative edge, no cycle needed. C is wrong because Kruskal does no relaxation at all. Note the question loosely calls Dijkstra an MST method; the Dijkstra-like MST algorithm is Prim, which also handles negative weights.</p>",
      "mistakes": [
        "Thinking negative weights break MST algorithms",
        "Thinking Dijkstra only fails with negative cycles (one negative edge is enough)"
      ],
      "lessons": [
        "m13-l10"
      ]
    },
    "1404-067": {
      "correct": 1,
      "keyPoints": [
        "NP = decision problems whose 'yes' certificates can be verified in polynomial time",
        "Equivalently: solvable in polynomial time by a non-deterministic machine",
        "P ⊆ NP; whether P = NP is open",
        "Example: SAT — checking a proposed assignment is fast; finding one may not be"
      ],
      "model": "<p><strong>B is correct.</strong> NP (non-deterministic polynomial time) is the class of decision problems for which a proposed solution (certificate) can be <em>checked</em> in polynomial time.</p>\n<p><strong>Example.</strong> SAT: given formula \\( (x_1 \\lor \\lnot x_2) \\land (x_2 \\lor x_3) \\) and a proposed assignment \\( x_1 = 1, x_2 = 0, x_3 = 1 \\): first clause 1 ∨ 1 = 1, second 0 ∨ 1 = 1, so satisfied. Checking takes time linear in the formula, but finding an assignment may require trying up to \\( 2^n \\) combinations.</p>\n<p><strong>Distractors.</strong> A: linear time is a small part of P. C: solvable in exponential time is EXPTIME, a larger class (NP ⊆ EXPTIME). D: greedy solvability is not a complexity class; many NP-hard problems cannot be solved greedily.</p>",
      "mistakes": [
        "Thinking NP means 'not polynomial'",
        "Confusing verifying a solution with finding one"
      ],
      "lessons": [
        "m13-l11"
      ]
    },
    "1404-068": {
      "correct": 1,
      "keyPoints": [
        "Worst case: the pivot is always the smallest or largest element",
        "Partitions are sizes N−1 and 0: the recursion tree becomes a chain of depth N",
        "T(N) = T(N−1) + N ⇒ N(N−1)/2 comparisons = O(N²)",
        "For N = 10⁶: about 5 × 10¹¹ vs about 2 × 10⁷ for N log₂ N",
        "Fix: random or median-of-three pivot"
      ],
      "model": "<p><strong>B is correct: worst-case quick sort is O(N²) because the recursion tree degenerates into a chain.</strong></p>\n<p><strong>Why.</strong> If the pivot is always the minimum (e.g. first-element pivot on already sorted IDs), partitioning N elements costs N − 1 comparisons and leaves one side empty and the other with N − 1 elements:</p>\n<p>\\[ T(N) = T(N-1) + (N-1) = (N-1) + (N-2) + \\dots + 1 = \\frac{N(N-1)}{2} = O(N^2). \\]</p>\n<p><strong>Small trace</strong> on sorted [1, 2, 3, 4] with first-element pivot: pivot 1 → [] and [2, 3, 4] (3 comparisons); pivot 2 → [] and [3, 4] (2); pivot 3 → [] and [4] (1). Total 3 + 2 + 1 = 6 = 4 × 3 / 2.</p>\n<p><strong>Scale for one million records.</strong> \\( N(N-1)/2 \\approx 5.0 \\times 10^{11} \\) comparisons, versus \\( N \\log_2 N \\approx 1.99 \\times 10^7 \\) in the typical case: about 25,000 times more work. Recursion depth also grows to N, which can overflow the stack.</p>\n<p><strong>Distractors.</strong> A: the change is in the growth rate, not just a constant. C: it gets slower, not faster. D: the time does not stay N log N (the extra memory from deep recursion is a side effect, not the defining change).</p>",
      "mistakes": [
        "Thinking quick sort is always N log N",
        "Attributing the slowdown to constants rather than to the skewed recursion"
      ],
      "lessons": [
        "m13-l06"
      ]
    },
    "1404-069": {
      "correct": 2,
      "keyPoints": [
        "Merge sort is divide and conquer",
        "Divide: split the array in halves down to single elements",
        "Conquer: a single element is already sorted",
        "Combine: merge sorted halves in linear time"
      ],
      "model": "<p><strong>C is correct: divide, solve the small pieces, combine.</strong></p>\n<p><strong>Trace on [38, 27, 43, 3].</strong></p>\n<ol>\n<li>Divide: [38, 27] and [43, 3]; then [38] [27] [43] [3].</li>\n<li>Solve: single elements are already sorted.</li>\n<li>Combine: merge [38] + [27] → [27, 38]; merge [43] + [3] → [3, 43].</li>\n<li>Combine: merge [27, 38] + [3, 43]: compare 27 vs 3 → 3; 27 vs 43 → 27; 38 vs 43 → 38; then 43. Result [3, 27, 38, 43].</li>\n</ol>\n<p><strong>Distractors.</strong> A describes dynamic programming. B describes a greedy algorithm with cycle checks (like Kruskal). D describes backtracking search.</p>",
      "mistakes": [
        "Choosing the DP description because merge sort 'combines subproblem solutions'"
      ],
      "lessons": [
        "m13-l06",
        "m13-l08"
      ]
    },
    "1404-070": {
      "correct": 2,
      "keyPoints": [
        "Base case returns the single element; the combine step returns the larger of the two halves",
        "So the function returns the maximum",
        "Recurrence T(N) = 2T(N/2) + O(1)",
        "Master theorem case 1: n^(log₂2) = n dominates ⇒ Θ(N)",
        "Exactly 2N − 1 calls (N leaves, N − 1 internal)"
      ],
      "model": "<p><strong>C (finds max, O(N)) is correct.</strong></p>\n<p><strong>What it computes.</strong> A one-element segment returns that element. For a larger segment it splits at mid, gets a value from each half, and returns the bigger one (if left_val &gt; right_val return left_val, else right_val). By induction, each call returns the maximum of its segment, so compute(array, 0, N−1) returns the overall maximum. The branch low &gt; high is never reached for N ≥ 1.</p>\n<p><strong>Full trace on [3, 9, 2, 7, 5] (N = 5).</strong></p>\n<ol>\n<li>compute(0,4): mid = 0 + (4−0)/2 = 2. Calls compute(0,2) and compute(3,4).</li>\n<li>compute(0,2): mid = 1. Calls compute(0,1) and compute(2,2).</li>\n<li>compute(0,1): mid = 0. compute(0,0) returns 3; compute(1,1) returns 9. 3 &gt; 9? No → return 9.</li>\n<li>compute(2,2) returns 2. Back in compute(0,2): 9 &gt; 2 → return 9.</li>\n<li>compute(3,4): mid = 3. compute(3,3) returns 7; compute(4,4) returns 5. 7 &gt; 5 → return 7.</li>\n<li>Back in compute(0,4): 9 &gt; 7 → return <strong>9</strong>, the maximum.</li>\n</ol>\n<p>Calls made: (0,4), (0,2), (0,1), (0,0), (1,1), (2,2), (3,4), (3,3), (4,4) = 9 = 2 × 5 − 1. Comparisons in combine steps: 4 = N − 1.</p>\n<p><strong>Complexity.</strong> \\( T(N) = 2T(N/2) + c \\). Here \\( a = 2, b = 2 \\), \\( N^{\\log_2 2} = N \\), and \\( f(N) = c \\) is polynomially smaller, so case 1 gives \\( \\Theta(N) \\). Directly: the recursion tree has N leaves and N − 1 internal nodes, each doing O(1) work.</p>\n<p><strong>Distractors.</strong> A (log N) would need only one recursive call per level, like binary search; this makes two. B (N log N) needs O(N) combine work per call, like merge sort; here combine is O(1). D: the comparison keeps the larger value, so it is max, not min.</p>",
      "mistakes": [
        "Seeing halving and answering O(log N) or O(N log N) without checking the combine cost",
        "Misreading the comparison direction and answering min"
      ],
      "lessons": [
        "m13-l04",
        "m13-l08"
      ],
      "confidence": "high"
    },
    "1404-074": {
      "correct": 2,
      "keyPoints": [
        "MATLAB: built around matrix computation (the name means MATrix LABoratory); commercial",
        "R: designed for statistics, free and open source, huge CRAN package library",
        "Python: strong libraries for text (NLTK, spaCy, transformers) and images (OpenCV, PIL, PyTorch)",
        "Matching: A MATLAB, B R, C Python"
      ],
      "model": "<p><strong>C (A: MATLAB, B: R, C: Python) is correct.</strong></p>\n<ul>\n<li><strong>A, heavy matrix computation:</strong> MATLAB is built on fast linear algebra and is the classic matrix tool.</li>\n<li><strong>B, statistics with free open-source libraries:</strong> R is a free, open-source language made for statistics, with thousands of CRAN packages. MATLAB is commercial, so it cannot be B.</li>\n<li><strong>C, text and image processing:</strong> Python has established libraries (spaCy, Hugging Face transformers, OpenCV, PyTorch).</li>\n</ul>\n<p><strong>Elimination.</strong> A and D assign MATLAB to the free/open-source statistics requirement, so fail that requirement. B assigns Python to matrix/large-scale ML and MATLAB to text/image processing; both are technically capable. C matches the conventional textbook pairing MATLAB matrices, R statistics, Python text/images.</p>\n<p><strong>Ambiguity.</strong> In practice Python can also handle large-scale ML (part of A). C is the conventional suitability mapping, not proof that B is impossible or a universal speed ranking. No official key has been supplied.</p>",
      "mistakes": [
        "Choosing B because Python is the default for ML, without checking which language fits text/image processing",
        "Forgetting MATLAB is commercial, not open source"
      ],
      "lessons": [
        "m13-l01"
      ],
      "confidence": "medium"
    },
    "1403-053": {
      "correct": 0,
      "confidence": "high",
      "keyPoints": [
        "g2 = (2/3)^n decreases to 0: smallest",
        "g3 = 6 is constant; g1 = lg*(n^n) = lg* n + O(1) grows without bound, so g3 < g1",
        "Polynomials: g5 = n^(1/3) < g6 = n^(1/2)",
        "g4 = (3/2)^n is exponential: largest. Order g2 < g3 < g1 < g5 < g6 < g4"
      ],
      "model": "<p><strong>A: \\(g_2 < g_3 < g_1 < g_5 < g_6 < g_4\\) is correct.</strong></p>\n<ul>\n<li>\\(g_2 = (2/3)^n \\to 0\\): below every constant, so it is first.</li>\n<li>\\(g_3 = 6\\): a constant.</li>\n<li>\\(g_1 = \\lg^{*}(n^n)\\): one application of \\(\\lg\\) gives \\(n\\lg n\\), so \\(g_1 = 1 + \\lg^{*}(n\\lg n) = \\lg^{*} n + O(1)\\). It grows without bound (extremely slowly), so asymptotically it exceeds any constant, though it is only 5 at \\(n = 16\\) and 6 at \\(n = 2^{64}\\).</li>\n<li>\\(g_5 = n^{1/3} < g_6 = n^{1/2}\\): any power of n beats \\(\\lg^{*}\\), and the larger exponent wins.</li>\n<li>\\(g_4 = (3/2)^n\\): exponential, the fastest.</li>\n</ul>\n<p><strong>Why the others are wrong.</strong> B places the exponential \\(g_4\\) below \\(\\sqrt n\\) and puts \\(g_1\\) at the top, reversing the slowest-growing unbounded function with the fastest. C puts the constant first and the decaying \\(g_2\\) above \\(g_1\\), but \\((2/3)^n\\) falls below 6 (and below everything else). D puts the decaying \\(g_2\\) above \\(g_5\\) and \\(g_1\\) at the top.</p>",
      "mistakes": [
        "Treating (2/3)^n as growing (it decays)",
        "Treating lg* as a constant (it is unbounded, only extremely slow)",
        "Judging by small n instead of the limit"
      ],
      "lessons": [
        "m13-l01",
        "m01-l10"
      ]
    },
    "1403-055": {
      "correct": 0,
      "keyPoints": [
        "Distinct sorted integers rise by at least 1 per step: a(i+1) ≥ a(i) + 1",
        "So b(i) = a(i) − i is non-decreasing",
        "We need b(i) = 0: binary search on b",
        "If a(mid) < mid go right; if a(mid) > mid go left; if equal, found",
        "O(lg n), optimal for comparison-based search"
      ],
      "model": "<p><strong>Answer A: O(lg n).</strong></p>\n<p><strong>Key fact.</strong> Because the integers are distinct and sorted, \\( a_{i+1} \\ge a_i + 1 \\). Subtract \\( i+1 \\): \\( a_{i+1} - (i+1) \\ge a_i - i \\). So \\( b_i = a_i - i \\) never decreases, and we are looking for a zero in a sorted sequence: binary search.</p>\n<ul>\n<li>If \\( a_{mid} &lt; mid \\) then \\( b_{mid} &lt; 0 \\), and every index to the left also has \\( b &lt; 0 \\): search the right half.</li>\n<li>If \\( a_{mid} &gt; mid \\): search the left half.</li>\n<li>If \\( a_{mid} = mid \\): found.</li>\n</ul>\n<p><strong>Trace.</strong> a = (−3, −1, 1, 4, 6, 9) with indices 1..6 (so b = −4, −3, −2, 0, 1, 3).</p>\n<ol>\n<li>lo = 1, hi = 6, mid = 3: a₃ = 1 &lt; 3 → lo = 4.</li>\n<li>lo = 4, hi = 6, mid = 5: a₅ = 6 &gt; 5 → hi = 4.</li>\n<li>lo = 4, hi = 4, mid = 4: a₄ = 4 = 4 → found, i = 4.</li>\n</ol>\n<p>3 probes instead of up to 6 for a linear scan. If lo passes hi, no such index exists.</p>\n<p><strong>Distractors.</strong> O(n) (C) is the linear scan, correct but not optimal; O(√n) (B) and O(n²) (D) correspond to no natural method here.</p>",
      "mistakes": [
        "Doing a linear scan without noticing that a(i) − i is monotone",
        "Forgetting that distinctness is what makes the trick work (with repeats, b can decrease)"
      ],
      "lessons": [
        "m13-l07"
      ]
    },
    "1403-056": {
      "correct": 1,
      "keyPoints": [
        "A symmetric n×n matrix needs only its lower (or upper) triangle including the diagonal",
        "That is n(n+1)/2 entries: 5·6/2 = 15 for n = 5",
        "Two matrices: 2 × 15 = 30 bytes",
        "Classic trick: both fit in one n×(n+1) = 5×6 array (A in the lower part, B in the upper part)"
      ],
      "model": "<p><strong>Answer B: 30 bytes.</strong></p>\n<p>In a symmetric matrix \\( a_{ij} = a_{ji} \\), so the entries above the diagonal repeat those below. Store only the diagonal and one triangle:</p>\n\\[ \\frac{n(n+1)}{2} = \\frac{5 \\times 6}{2} = 15 \\text{ characters per matrix.} \\]\n<p>Row by row for one 5×5 matrix: 1 + 2 + 3 + 4 + 5 = 15. Two matrices: \\( 2 \\times 15 = 30 \\) bytes, one byte per character.</p>\n<p><strong>Packing both in one array.</strong> Use a 5×6 array C: put the lower triangle of A (with its diagonal) in the lower-left part, and the upper triangle of B (with its diagonal) shifted one column right. Exactly \\( 5 \\times 6 = 30 \\) cells, nothing wasted. Element \\( A_{ij} \\) with \\( i \\ge j \\) sits at \\( C[i][j] \\); element \\( B_{ij} \\) with \\( i \\le j \\) sits at \\( C[i][j+1] \\).</p>\n<p><strong>Distractors.</strong> 50 (A) stores both full matrices (2 × 25). 25 (C) is one full matrix. 15 (D) is a single triangle, enough for only one matrix; the diagonals of the two matrices differ, so they cannot share cells.</p>",
      "mistakes": [
        "Counting n²/2 = 12.5 instead of n(n+1)/2 (forgetting the diagonal)",
        "Answering 15 by storing one triangle and forgetting there are two matrices"
      ],
      "lessons": [
        "m13-l02"
      ]
    },
    "1403-057": {
      "correct": 0,
      "keyPoints": [
        "Under the rules, + and / are the HIGH-precedence pair; * and − are the LOW-precedence pair",
        "Equal precedence groups right to left (right associative): an incoming operator does not pop an equal-precedence operator",
        "Fully parenthesised: (a+b) * (c − (d/e)); postfix a b + c d e / − *",
        "The operator stack reaches [*, −, /]: maximum 3 elements (option A)",
        "If you instead evaluate the postfix with an operand stack the peak is 4 (option B): read the stem as conversion"
      ],
      "model": "<p><strong>Answer A: 3.</strong></p>\n<p><strong>Read the rules.</strong> (1) * and − equal; (2) + and / equal; (3) * and − are <em>lower</em> than + and /; (4) ties are resolved right to left. So the high group is {+, /}, the low group is {*, −}, and both are right-associative.</p>\n<p><strong>Parse.</strong> a+b*c−d/e: the high operators bind first: (a+b) and (d/e). The low operators * and − then group right to left: \\( (a+b) * \\big(c - (d/e)\\big) \\). Postfix: <strong>a b + c d e / − *</strong>.</p>\n<p><strong>Conversion trace</strong> (shunting-yard: pop while the top has higher precedence, or equal precedence with left associativity; here ties never pop):</p>\n<ol>\n<li>a → output: a. Stack: [ ]</li>\n<li>+ → stack empty, push. Stack: [+]</li>\n<li>b → output: a b. Stack: [+]</li>\n<li>* → top + is higher than * → pop +, output a b +; stack empty → push *. Stack: [*]</li>\n<li>c → output: a b + c. Stack: [*]</li>\n<li>− → top * has equal precedence, right associative → do not pop; push. Stack: [*, −] (size 2)</li>\n<li>d → output: a b + c d. Stack: [*, −]</li>\n<li>/ → top − is lower than / → push. Stack: [*, −, /] (size 3, the maximum)</li>\n<li>e → output: a b + c d e. Stack: [*, −, /]</li>\n<li>End → pop all: / then − then *. Output: a b + c d e / − *</li>\n</ol>\n<p>Maximum stack size: 3.</p>\n<p><strong>Ambiguity.</strong> If \"computing the postfix\" is read as <em>evaluating</em> a b + c d e / − * with an operand stack, the sizes are 1, 2, 1 (after +), 2, 3, 4 (after e), 3 (after /), 2 (after −), 1 (after *): peak 4 (option B). The stem's elaborate precedence rules only matter for the conversion, so 3 is the intended reading.</p>",
      "mistakes": [
        "Using normal precedence (* above +) and getting a stack of 2",
        "Treating ties as left-to-right, which pops * when − arrives",
        "Counting operands in the stack during conversion (only operators are stacked)"
      ],
      "lessons": [
        "m13-l03"
      ]
    },
    "1403-058": {
      "correct": 3,
      "keyPoints": [
        "A queue only lets you take from the front, so to reach the current last element you cycle the others to an auxiliary queue",
        "Round with k elements: move k−1 to the other queue (2(k−1) ops) and move the last into the result queue (2 ops): 2k ops",
        "Σ_{k=1}^{n} 2k = n(n+1) = n² + n",
        "Moving the reversed result back into the original queue: n deletes + n inserts = 2n",
        "Total n² + 3n (option D)"
      ],
      "model": "<p><strong>Answer D: \\( n^2 + 3n \\).</strong> One insert or one delete counts as one operation; moving an element from one queue to another costs 2 (a delete plus an insert).</p>\n<p><strong>Algorithm</strong> (Q = original, A and B = auxiliary). Repeat until all elements are in B:</p>\n<ol>\n<li>From the queue currently holding k elements, move the first k−1 to the other empty queue: \\( 2(k-1) \\) operations.</li>\n<li>Move the single remaining element (the current last) to B: 2 operations.</li>\n</ol>\n<p>Round cost = 2k. Sum over k = n, n−1, …, 1:</p>\n\\[ \\sum_{k=1}^{n} 2k = n(n+1) = n^2 + n. \\]\n<p>B now holds the reversed order. Copy B back into Q so the original queue is reversed: n deletes + n inserts = 2n. Total \\( n^2 + n + 2n = n^2 + 3n \\).</p>\n<p><strong>Full trace, n = 3,</strong> Q = [1, 2, 3] (front on the left):</p>\n<ul>\n<li>Round 1 (k = 3): move 1, 2 from Q to A (4 ops): Q = [3], A = [1, 2]. Move 3 to B (2 ops): B = [3]. Running total 6.</li>\n<li>Round 2 (k = 2): move 1 from A to Q (2 ops): A = [2], Q = [1]. Move 2 to B (2 ops): B = [3, 2]. Running total 10.</li>\n<li>Round 3 (k = 1): move 1 from Q to B (2 ops): B = [3, 2, 1]. Running total 12 = 3² + 3.</li>\n<li>Copy back: move 3, 2, 1 from B to Q (6 ops): Q = [3, 2, 1]. Total 18 = 3² + 3·3. ✓</li>\n</ul>\n<p><strong>Distractors.</strong> 2n (A) and 3n (B) would be the cost with a stack (pop everything, push back), not with queues. \\( n^2 + 2n \\) (C) miscounts either the per-round moves or the final copy.</p>",
      "mistakes": [
        "Assuming a queue can be reversed in linear operations like a stack can",
        "Forgetting the final copy back into the original queue",
        "Counting a transfer between queues as one operation instead of a delete plus an insert"
      ],
      "lessons": [
        "m13-l03"
      ]
    },
    "1403-059": {
      "correct": null,
      "keyPoints": [
        "WHAT prints the node, recurses twice on the rest, then prints the node again",
        "Output(C) = C + '' + '' + C = CC",
        "Output(B) = B + CC + CC + B = BCCCCB",
        "Output(A) = A + BCCCCB + BCCCCB + A = ABCCCCBBCCCCBA (14 characters)",
        "No option matches exactly; option C (ABCCCCBBCCCCCCBA) has the correct pattern with two extra Cs (a typo), the others are structurally impossible"
      ],
      "model": "<p><strong>Source-disputed: no offered option matches the code. This item is excluded from scoring.</strong> The true output is <strong>ABCCCCBBCCCCBA</strong>.</p>\n<pre class=\"code\">WHAT(list L) {\n  if (L != NULL) {\n    cout &lt;&lt; L-&gt;data;\n    WHAT(L-&gt;next);\n    WHAT(L-&gt;next);\n    cout &lt;&lt; L-&gt;data;\n  }\n}</pre>\n<p><strong>Solve bottom-up.</strong> Write O(X) for the output of WHAT on the list starting at X.</p>\n<ul>\n<li>O(NULL) = empty.</li>\n<li>O(C) = \"C\" + O(NULL) + O(NULL) + \"C\" = <strong>CC</strong>.</li>\n<li>O(B) = \"B\" + O(C) + O(C) + \"B\" = B + CC + CC + B = <strong>BCCCCB</strong>.</li>\n<li>O(A) = \"A\" + O(B) + O(B) + \"A\" = A + BCCCCB + BCCCCB + A = <strong>ABCCCCBBCCCCBA</strong>.</li>\n</ul>\n<p><strong>Call-by-call trace</strong> (indent = recursion depth, \"print\" = output):</p>\n<ol>\n<li>WHAT(A): print A → output so far \"A\"</li>\n<li>&nbsp;WHAT(B) #1: print B → \"AB\"</li>\n<li>&nbsp;&nbsp;WHAT(C) #1: print C, WHAT(NULL), WHAT(NULL), print C → \"ABCC\"</li>\n<li>&nbsp;&nbsp;WHAT(C) #2: print C, print C → \"ABCCCC\"</li>\n<li>&nbsp;print B → \"ABCCCCB\"</li>\n<li>&nbsp;WHAT(B) #2: print B → \"ABCCCCBB\"</li>\n<li>&nbsp;&nbsp;WHAT(C) #1: CC → \"ABCCCCBBCC\"</li>\n<li>&nbsp;&nbsp;WHAT(C) #2: CC → \"ABCCCCBBCCCC\"</li>\n<li>&nbsp;print B → \"ABCCCCBBCCCCB\"</li>\n<li>print A → \"ABCCCCBBCCCCBA\"</li>\n</ol>\n<p>Length check: a node at depth d (A = 0) is visited \\( 2^d \\) times and prints 2 characters each time: \\( 2 + 4 + 8 = 14 \\) characters (A twice, B four times, C eight times).</p>\n<p><strong>Choosing among the options.</strong> The output must start with A (first print) and end with A (last print), and must contain A exactly twice. Option A (ABCCBCC…) ends with C; option B (ACBB…) prints C right after A, impossible because B is visited first; option D starts with C. Only option C starts ABCCCCBB and ends BA, matching the true output except for two extra Cs (16 characters with 10 Cs instead of 14 with 8). The original DOCX and question figure confirm the 16-character printed option; C is only a probable intended answer. No official key or accepted ambiguity decision supports scoring it as correct.</p>",
      "mistakes": [
        "Printing the node only once (forgetting the second cout after the two calls)",
        "Calling WHAT once instead of twice on the next node",
        "Treating the closest printed option as an exact correct answer despite a confirmed source defect"
      ],
      "lessons": [
        "m13-l02",
        "m13-l04"
      ],
      "disputed": true,
      "confidence": "low"
    },
    "1403-060": {
      "correct": 0,
      "keyPoints": [
        "Each call deletes the node after the current one (L->next = L->next->next) and moves to the new next",
        "This is the Josephus problem with every second person eliminated, starting by deleting 2 (the node after 100)",
        "50 nodes: 50 = 32 + 18, survivor is position 2·18 + 1 = 37 in the order 100, 2, 4, …",
        "Position 37 holds 2·36 = 72",
        "Simulation by rounds confirms: survivor 72 (option A)"
      ],
      "model": "<p><strong>Answer A: 72.</strong></p>\n<pre class=\"code\">int s(list *L) {\n  if (L-&gt;next == L)               // only one node left\n    return L-&gt;data;\n  else\n    L-&gt;next = L-&gt;next-&gt;next;     // unlink the node after L\n  return s(L-&gt;next);             // continue from the new next node\n}</pre>\n<p><strong>What one call does.</strong> At node X, delete the node after X, then jump to the node after that. So, starting at 100: delete 2, go to 4; at 4 delete 6, go to 8; and so on. Every second node is eliminated, the Josephus problem with k = 2.</p>\n<p><strong>Round-by-round trace</strong> (50 nodes: 2, 4, …, 100):</p>\n<ol>\n<li><strong>Round 1</strong> (start at 100): deletes 2, 6, 10, 14, …, 98 (the 25 numbers that are 2 mod 4). After 96 deletes 98 the current node is 100. Left (25): 100, 4, 8, 12, …, 96.</li>\n<li><strong>Round 2</strong> (start at 100): deletes 4, 12, 20, 28, 36, 44, 52, 60, 68, 76, 84, 92, and then 96 deletes 100 (13 deletions). Current node: 8. Left (12): 8, 16, 24, …, 96.</li>\n<li><strong>Round 3</strong> (start at 8): deletes 16, 32, 48, 64, 80, 96. Current: 8. Left (6): 8, 24, 40, 56, 72, 88.</li>\n<li><strong>Round 4</strong> (start at 8): deletes 24, 56, 88. Current: 8. Left (3): 8, 40, 72.</li>\n<li><strong>Round 5</strong>: 8 deletes 40, current 72; 72 deletes 8, current 72.</li>\n<li>72's next is itself: return <strong>72</strong>.</li>\n</ol>\n<p><strong>Formula check.</strong> List the nodes in their circular traversal order starting from L: position 1 = 100, position k = 2(k−1) for k ≥ 2. With n = 50 = 2<sup>5</sup> + 18, the Josephus survivor is position \\( J(n) = 2 \\cdot 18 + 1 = 37 \\), holding \\( 2 \\times 36 = 72 \\).</p>\n<p><strong>Distractors.</strong> 100 (D) assumes the start node survives (true only when n is a power of 2); 98 (C) is the node just before L, which dies in round 1; 74 (B) is off by one position (also deleted in round 1).</p>",
      "mistakes": [
        "Starting the count at 2 instead of 100 (L points to 100, so 2 is the first node deleted)",
        "Assuming the starting node survives, which holds only when the list size is a power of 2",
        "Losing track of the current node at the wrap-around between rounds"
      ],
      "lessons": [
        "m13-l02"
      ]
    },
    "1403-061": {
      "correct": null,
      "keyPoints": [
        "Red-black trees are only approximately balanced: height ≤ 2 lg(n+1)",
        "AVL nodes may have one child, so an AVL tree is not a strict (full) binary tree",
        "AVL height is logarithmic, with asymptotic coefficient about 1.44: D is true, but may not be uniquely true",
        "C depends on convention: true if depth counts levels from 1 and [ ] is floor, false if depth counts edges (then it is ⌊log₂ n⌋)",
        "D is true, but the source does not exclude the convention under which C is also true; no unique scored key"
      ],
      "model": "<p><strong>Source-disputed: the original does not specify the depth/bracket convention, so a unique key is not established. Excluded from scoring.</strong></p>\n<ul>\n<li><strong>A (false):</strong> a red-black tree guarantees only that no root-to-leaf path is more than twice as long as any other, giving height \\( \\le 2\\lg(n+1) \\). That is \"roughly balanced\", not perfectly balanced; leaves can differ in depth.</li>\n<li><strong>B (false):</strong> a strict (full) binary tree has 0 or 2 children at every node. In an AVL tree the balance factor may be −1, 0 or +1, so a node can have just one child (e.g. a root with only a left child: balance +1, valid AVL).</li>\n<li><strong>C (convention-dependent):</strong> a complete binary tree with n nodes has \\( \\lfloor \\log_2 n \\rfloor + 1 \\) <em>levels</em>. If \"depth\" means number of levels and [ ] means floor, the statement is true; with the common CS convention that depth/height counts edges, the value is \\( \\lfloor \\log_2 n \\rfloor \\) and the statement is off by one. Example n = 7: 3 levels, height 2 edges.</li>\n<li><strong>D (true):</strong> the sparsest AVL tree of height h has \\( N(h) = N(h-1) + N(h-2) + 1 \\) nodes (Fibonacci-like), so N(h) grows like \\( \\varphi^h \\) and \\( h \\le \\approx 1.44 \\lg(n+2) \\). Hence height is O(log n). Smallest sizes: N(0)=1, N(1)=2, N(2)=4, N(3)=7, N(4)=12.</li>\n</ul>\n<p><strong>Ambiguity.</strong> The original DOCX and its derived PDF print plain square brackets and give no definition of depth. C and D are both true if depth counts levels and the brackets mean floor; under edge-depth only D is true. D’s convention-independent truth does not make it uniquely correct in the printed item. No official key or accepted ambiguity decision is supplied.</p>",
      "mistakes": [
        "Calling red-black trees perfectly balanced",
        "Confusing 'binary' with 'strict/full binary'",
        "Not checking whether depth is counted in levels or in edges"
      ],
      "lessons": [
        "m13-l05",
        "m13-l15"
      ],
      "disputed": true,
      "confidence": "low"
    },
    "1403-062": {
      "correct": 0,
      "keyPoints": [
        "The situation: x is double-black, sibling w is black, and both of w's children are black (CLRS case 2)",
        "Fix: recolor w red and move the extra black up to the parent",
        "If the parent was red it becomes black and the fix-up stops; if it was black it becomes double-black and the loop continues from the parent",
        "No rotation in this case",
        "Rotations belong to case 1 (red sibling) and cases 3-4 (a red nephew)"
      ],
      "model": "<p><strong>Answer A.</strong> This is case 2 of red-black deletion fix-up (CLRS numbering).</p>\n<p><strong>Why it works.</strong> x carries an extra black. Its sibling w is black and both nephews are black, so w can safely turn red without creating a red-red violation. Removing one black from both x (double-black → black) and w (black → red) lowers the black count of both subtrees by one; to keep the black-height correct, that black is added to the parent p:</p>\n<ul>\n<li>p was red → p becomes black. Done.</li>\n<li>p was black → p becomes double-black; set x = p and repeat the fix-up one level higher.</li>\n</ul>\n<p>The stem says \"the parent is red or black\", which fits: case 2 does not depend on the parent's colour.</p>\n<p><strong>The other cases (the distractors).</strong></p>\n<ul>\n<li><strong>B</strong> describes case 1: sibling <em>red</em>: rotate at the parent and swap the colours of parent and sibling, turning it into case 2, 3 or 4.</li>\n<li><strong>C</strong> describes case 3: sibling black, near nephew red, far nephew black: rotate at the sibling and swap the colours of sibling and the near (inner) nephew, turning it into case 4.</li>\n<li><strong>D</strong> resembles the rotation used in the final deletion case, but the original Persian names the non-linear (inner/near) nephew. The standard final case requires a red <em>far</em> nephew and colours that far nephew black. Do not silently substitute the English translation’s “far” for the printed Persian. In this stem both nephews are black, so that rotation case is inapplicable regardless.</li>\n</ul>\n<p>Since the stem says both nephews are black, cases 3 and 4 (which need a red nephew) and case 1 (red sibling) cannot apply.</p>",
      "mistakes": [
        "Reaching for a rotation by reflex: case 2 is recolouring only",
        "Mixing up which nephew (near or far) is red in cases 3 and 4",
        "Thinking the fix-up always ends after case 2 (it continues if the parent was black)"
      ],
      "lessons": [
        "m13-l15"
      ],
      "confidence": "high"
    },
    "1403-063": {
      "correct": 0,
      "keyPoints": [
        "Read edges from the figure: d→c, d→e, c→a (the line passes behind b), c→b, b→f, e→b, e→f, f→a, f→g, g→a",
        "DFS with neighbours in alphabetical order: go as deep as possible, backtrack only at a dead end",
        "d → c → a (dead end) → back to c → b → f → (a visited) → g → back up to d → e",
        "Visit order d, c, a, b, f, g, e (option A)",
        "Option D (d,c,a) stops at the first dead end instead of backtracking"
      ],
      "model": "<p><strong>Answer A: d, c, a, b, f, g, e.</strong></p>\n<p><strong>Edges in the figure</strong> (directed). Note the two lines leaving c: one ends at b (c→b); the other runs straight behind circle b and ends with its arrowhead at a (c→a). There is no b→a edge.</p>\n<ul>\n<li>d → c, d → e</li>\n<li>c → a, c → b</li>\n<li>b → f</li>\n<li>e → b, e → f</li>\n<li>f → a, f → g</li>\n<li>g → a</li>\n<li>a: no outgoing edges</li>\n</ul>\n<p><strong>DFS trace</strong> (neighbours tried alphabetically; stack shown as the current path):</p>\n<ol>\n<li>Visit <strong>d</strong>. Path [d]. Neighbours c, e: go to c.</li>\n<li>Visit <strong>c</strong>. Path [d, c]. Neighbours a, b: go to a.</li>\n<li>Visit <strong>a</strong>. Path [d, c, a]. No out-edges: backtrack to c.</li>\n<li>From c, next neighbour b: visit <strong>b</strong>. Path [d, c, b].</li>\n<li>From b, neighbour f: visit <strong>f</strong>. Path [d, c, b, f].</li>\n<li>From f: a already visited; g not: visit <strong>g</strong>. Path [d, c, b, f, g].</li>\n<li>From g: a visited. Backtrack to f, b, c (all neighbours done), then d.</li>\n<li>From d, next neighbour e: visit <strong>e</strong>. Path [d, e]. Its neighbours b, f are visited. Backtrack. Done.</li>\n</ol>\n<p>Order of first discoveries: d, c, a, b, f, g, e. The source does not specify a neighbour order; alphabetical order reproduces A, and A is the only offered sequence compatible with a complete DFS. This is an abstract discovery order: backtracking returns through the algorithm's stack, so consecutive newly discovered vertices need not have a direct connecting edge. It is not a literal walk that reverses the directed arrows.</p>\n<p><strong>Distractors.</strong> B discovers e before f and g, although visiting b requires exploring its unvisited descendant f before returning to d and starting e. C discovers e before finishing c's reachable a/b branch. D stops at the dead end a; DFS backtracks through its stack and continues until every reachable vertex is visited.</p>",
      "mistakes": [
        "Misreading the long c→a line as an edge b→a, which gives the non-option order d,c,b,a,f,g,e",
        "Following edges against their direction (e.g. b→e)",
        "Stopping at the first dead end instead of backtracking"
      ],
      "lessons": [
        "m13-l09"
      ],
      "confidence": "high"
    },
    "1403-064": {
      "correct": null,
      "keyPoints": [
        "i takes values 3, 3², 3⁴, 3⁸, …: after k squarings i = 3^(2^k)",
        "Loop runs while 3^(2^k) ≤ n, i.e. 2^k ≤ log₃ n, i.e. k ≤ log₂ log₃ n",
        "Exact iterations = floor(log₂ log₃ n)+1 for n≥3; tight order Θ(lg lg n)",
        "Original options A and B are equivalent asymptotic bounds; no unique scored option",
        "Repeated squaring → log log; repeated multiplying by a constant → log"
      ],
      "model": "<p><strong>Source-disputed: A and B give the same tight asymptotic order; excluded from scoring.</strong> The derivation gives \\(\\Theta(\\lg\\lg n)\\).</p>\n<pre class=\"code\">int s = 0;\nfor (int i = 3; i &lt;= n; i = i * i)\n    s++;</pre>\n<p><strong>Values of i.</strong> 3 = 3<sup>1</sup>, 9 = 3<sup>2</sup>, 81 = 3<sup>4</sup>, 6561 = 3<sup>8</sup>, … After k updates, \\( i = 3^{2^k} \\).</p>\n<p><strong>Stopping condition.</strong> The body runs for every k with \\( 3^{2^k} \\le n \\iff 2^k \\le \\log_3 n \\iff k \\le \\log_2 \\log_3 n \\). So the loop runs \\( \\lfloor \\log_2 \\log_3 n \\rfloor + 1 \\) times.</p>\n<p><strong>Trace for n = 100:</strong></p>\n<ol>\n<li>i = 3 ≤ 100 → s = 1; i = 9</li>\n<li>i = 9 ≤ 100 → s = 2; i = 81</li>\n<li>i = 81 ≤ 100 → s = 3; i = 6561</li>\n<li>i = 6561 &gt; 100 → stop. s = 3.</li>\n</ol>\n<p>Formula: \\( \\log_3 100 \\approx 4.19 \\), \\( \\log_2 4.19 \\approx 2.07 \\), \\( \\lfloor 2.07 \\rfloor + 1 = 3 \\). ✓ (For n = 10<sup>6</sup>: log₃ ≈ 12.6, log₂ of that ≈ 3.65, so 4 iterations: i = 3, 9, 81, 6561.)</p>\n<p><strong>Distractors.</strong> \\( \\log_3 \\log_2 n \\) (A) swaps the bases; it equals \\( \\lg\\lg n / \\lg 3 \\), only a constant factor away, so strictly in big-O A and B describe the same class Θ(lg lg n). B is the form produced by the exact-count derivation, but the original DOCX asks for execution order and both A and B have that order. The exact count cannot establish a unique big-O option. \\( \\log_2 n \\) and \\( \\log_3 n \\) (C, D) would be right for i = i*2 or i = i*3.</p>",
      "mistakes": [
        "Treating i = i*i like i = i*3 and answering log₃ n",
        "Assuming different logarithm bases distinguish asymptotic orders",
        "Off-by-one in the iteration count (it is ⌊log₂ log₃ n⌋ + 1)"
      ],
      "lessons": [
        "m13-l01"
      ],
      "disputed": true,
      "confidence": "low"
    },
    "1403-065": {
      "correct": 0,
      "keyPoints": [
        "Definition (garbled in the bank's stem): (i, j) is an inversion when i < j and A[i] > A[j]",
        "Counting inversions is the textbook divide-and-conquer problem: modify merge sort",
        "Inversions = inversions in left half + in right half + split inversions counted during the merge",
        "When an element of the right half is copied before the remaining left elements, it forms an inversion with each of them",
        "T(n) = 2T(n/2) + O(n) = O(n lg n), versus O(n²) brute force",
        "Listing every inversion explicitly can take Θ(n²) output, but the method is still divide and conquer"
      ],
      "model": "<p><strong>Answer A: divide and conquer</strong> (merge-sort based).</p>\n<p><strong>Reading the stem.</strong> In the question bank the condition is garbled (it shows only \"iA[j]\"); characters were lost in the bank extraction; the original references/word/AI_in_Medicine1403.docx preserves both inequalities. The standard definition, which the stem's own example confirms, is: positions \\((i, j)\\) form an inversion when \\(i \\lt j\\) and \\(A[i] \\gt A[j]\\).</p>\n<p><strong>Method.</strong> Split A into halves, recursively sort and count each half, then merge. During the merge, whenever the next element taken comes from the right half while k elements remain in the left half, add k: that right element is smaller than all k of them and comes after them.</p>\n<p><strong>Trace on the stem's example ⟨2, 3, 8, 6, 1⟩</strong> (expected 5 inversions):</p>\n<ol>\n<li>Split into ⟨2, 3⟩ and ⟨8, 6, 1⟩.</li>\n<li>⟨2, 3⟩: halves ⟨2⟩, ⟨3⟩; merge takes 2 then 3: 0 inversions. Sorted ⟨2, 3⟩.</li>\n<li>⟨8, 6, 1⟩: split ⟨8⟩ and ⟨6, 1⟩.\n  <ul>\n  <li>⟨6, 1⟩: merge ⟨6⟩ with ⟨1⟩: 1 comes from the right while 1 left element (6) remains: +1. Sorted ⟨1, 6⟩.</li>\n  <li>Merge ⟨8⟩ with ⟨1, 6⟩: take 1 (right, 1 left element remains: +1), take 6 (right, +1), take 8. Sorted ⟨1, 6, 8⟩. Subtotal for this half: 1 + 2 = 3.</li>\n  </ul></li>\n<li>Merge ⟨2, 3⟩ with ⟨1, 6, 8⟩: take 1 (right, 2 left elements remain: +2), take 2, take 3, take 6, take 8. Split inversions: 2.</li>\n<li>Total: 0 + 3 + 2 = <strong>5</strong> ✓ (pairs (1,5), (2,5), (3,4), (3,5), (4,5)).</li>\n</ol>\n<p>Recurrence \\( T(n) = 2T(n/2) + O(n) \\Rightarrow O(n \\lg n) \\).</p>\n<p><strong>Distractors.</strong> DP (B) has no overlapping subproblems to exploit here; greedy (C) has no safe local choice; branch and bound (D) is for optimisation searches, not counting.</p>",
      "mistakes": [
        "Checking all pairs O(n²) and not recognising the merge-sort pattern",
        "During the merge, adding 1 instead of the number of remaining left elements"
      ],
      "lessons": [
        "m13-l08"
      ],
      "confidence": "high"
    },
    "1403-066": {
      "correct": 0,
      "keyPoints": [
        "Insertion sort runs in O(n + I), where I is the number of inversions (out-of-place pairs)",
        "On nearly sorted input I is small, so it is close to linear",
        "It is adaptive, stable and in place",
        "Quick sort with a first/last pivot degrades toward O(n²) on almost-sorted data",
        "Selection sort is always Θ(n²); merge sort is always Θ(n lg n) regardless of order"
      ],
      "model": "<p><strong>Answer A: insertion sort.</strong></p>\n<p>Insertion sort takes each element and shifts it left past larger elements. Each shift removes exactly one inversion, so the cost is \\( \\Theta(n + I) \\), where I is the number of inversions. In a list that is already sorted except for a small set of misplaced records (here the diabetes patients), I is small and the sort is nearly linear.</p>\n<p><strong>Example.</strong> Sorted by diagnosis code except one misplaced item: 1, 2, 7, 3, 4, 5, 6, 8 (7 is out of place). Passes: 2 needs 0 shifts; 7 needs 0; 3 shifts past 7 (1); 4 shifts past 7 (1); 5 (1); 6 (1); 8 (0). Total 4 shifts plus about n comparisons, against n(n−1)/4 = 14 shifts on average for a random order of 8 items.</p>\n<p><strong>Distractors.</strong></p>\n<ul>\n<li><strong>Quick sort (B):</strong> with the naive first- or last-element pivot, near-sorted input produces very unbalanced partitions: close to \\( O(n^2) \\). Even with good pivots it is \\( \\Theta(n \\lg n) \\), not exploiting the order.</li>\n<li><strong>Selection sort (C):</strong> always scans the whole unsorted part: \\( \\Theta(n^2) \\) comparisons whatever the input.</li>\n<li><strong>Merge sort (D):</strong> \\( \\Theta(n \\lg n) \\) for every input; it does not benefit from presortedness (in its basic form).</li>\n</ul>\n<p><strong>Caveat.</strong> If the diabetic group is large and scattered far from its correct place, I grows and insertion sort loses its advantage; the question signals that only a small part is out of place.</p>",
      "mistakes": [
        "Choosing merge or quick sort because their general-case complexity is better",
        "Forgetting that naive quicksort is at its worst on sorted or nearly sorted input"
      ],
      "lessons": [
        "m13-l06"
      ]
    },
    "1403-067": {
      "correct": 3,
      "keyPoints": [
        "Prim does V Extract-Min and up to E Decrease-Key operations",
        "Fibonacci heap: Extract-Min O(lg V) amortized, Decrease-Key O(1) amortized",
        "Total O(V lg V + E) = O(E + V lg V): option D",
        "Binary heap gives O(E lg V) (option C); adjacency matrix + array gives O(V²)"
      ],
      "model": "<p><strong>Answer D: \\( O(E + V \\lg V) \\).</strong></p>\n<p><strong>Count the priority-queue operations in Prim.</strong></p>\n<ul>\n<li>Each vertex is removed from the queue once: V Extract-Min operations.</li>\n<li>Each edge may lower a neighbour's key once when scanned: up to E Decrease-Key operations (2E scans in an undirected adjacency list, still O(E)).</li>\n</ul>\n<p><strong>Costs by data structure.</strong></p>\n<ul>\n<li>Fibonacci heap: Extract-Min \\( O(\\lg V) \\) amortized, Decrease-Key \\( O(1) \\) amortized → \\( V \\cdot O(\\lg V) + E \\cdot O(1) = O(E + V \\lg V) \\).</li>\n<li>Binary heap: both operations \\( O(\\lg V) \\) → \\( O((V + E)\\lg V) = O(E \\lg V) \\) for a connected graph: option C, the answer for a binary heap, not a Fibonacci heap.</li>\n<li>Unsorted array: \\( O(V^2) \\).</li>\n</ul>\n<p><strong>Numeric feel.</strong> V = 1000, E = 100 000 (dense-ish): binary heap ≈ 100 000 × 10 = 10<sup>6</sup>; Fibonacci ≈ 100 000 + 1000 × 10 = 1.1 × 10<sup>5</sup>.</p>\n<p><strong>Distractors.</strong> \\( O(E^2) \\) (A) corresponds to no standard implementation; \\( O(E \\lg E) \\) (B) is Kruskal's sorting cost (equal to \\( O(E \\lg V) \\) since \\( E \\le V^2 \\)).</p>",
      "mistakes": [
        "Answering O(E lg V), the binary-heap bound",
        "Confusing Prim with Kruskal (O(E lg E) from sorting edges)"
      ],
      "lessons": [
        "m13-l10"
      ]
    },
    "1402-063": {
      "correct": 0,
      "keyPoints": [
        "Build-Heap is O(n) (tight), which is still inside O(n lg n) as an upper bound",
        "Heap-Sort is Θ(n lg n)",
        "DFS is O(V + E): with n vertices E can be about n², so not O(n lg n)",
        "Floyd-Warshall is Θ(n³)",
        "Prim is O(E lg V) with a binary heap or O(E + V lg V) with a Fibonacci heap: not O(n lg n) for dense graphs",
        "Count = 2 (Build-Heap and Heap-Sort): option A"
      ],
      "model": "<p><strong>Answer A (2).</strong> Go through the five algorithms one by one, with n = number of array elements (for the heap algorithms) or number of vertices (for the graph algorithms).</p>\n<ul>\n<li><strong>Build-Heap:</strong> calls Heapify on nodes n/2 down to 1. The quick bound is (n/2) calls × O(lg n) = O(n lg n). The tight analysis (most nodes are near the bottom, where Heapify is cheap) gives \\( \\sum_h \\frac{n}{2^{h+1}} \\cdot O(h) = O(n) \\). Big-O is an upper bound, so an O(n) algorithm is also O(n lg n). <em>Counts.</em></li>\n<li><strong>Heap-Sort:</strong> Build-Heap O(n) plus n−1 Extract-Max steps, each O(lg n): \\( \\Theta(n \\lg n) \\). <em>Counts.</em></li>\n<li><strong>DFS:</strong> \\( O(V+E) \\). On a graph with n vertices, E can reach \\( n(n-1)/2 \\), so DFS can cost \\( \\Theta(n^2) \\), which is not O(n lg n). <em>Does not count.</em></li>\n<li><strong>Floyd-Warshall:</strong> three nested loops over the n vertices: \\( \\Theta(n^3) \\). <em>Does not count.</em></li>\n<li><strong>Prim:</strong> \\( O(E \\lg V) \\) with a binary heap, \\( O(E + V\\lg V) \\) with a Fibonacci heap, \\( O(V^2) \\) with an array. For a dense graph (E about n²) none of these is O(n lg n). <em>Does not count.</em></li>\n</ul>\n<p>Total: 2. Note the ambiguity: if you read O(n lg n) as \"exactly Θ(n lg n)\", only Heap-Sort qualifies (1, which is not an option); if you count Prim on sparse graphs you get 3. The reading that matches an option and is formally correct is \"upper bound O(n lg n) for every input\", giving 2.</p>",
      "mistakes": [
        "Thinking Build-Heap is Θ(n lg n) and then excluding it, or forgetting that O(n) is inside O(n lg n)",
        "Counting Prim because 'E lg V looks like n lg n', forgetting E can be n²",
        "Counting DFS as linear in n when it is linear in V + E"
      ],
      "lessons": [
        "m13-l05",
        "m13-l10"
      ]
    },
    "1402-064": {
      "correct": 1,
      "keyPoints": [
        "Closest pair of points: split by x-coordinate, solve halves, check a strip of width 2δ: O(n lg n)",
        "0-1 knapsack: overlapping subproblems, solved by dynamic programming O(nW)",
        "All-pairs shortest path: dynamic programming (Floyd-Warshall Θ(V³))",
        "So only option B is a classic divide-and-conquer problem"
      ],
      "model": "<p><strong>Answer B: closest pair of points.</strong></p>\n<p><strong>Divide and conquer</strong> means: split into <em>independent</em> subproblems, solve each recursively, combine. It fits when subproblems do not overlap.</p>\n<ul>\n<li><strong>Closest pair (B, correct):</strong> sort points by x; split at the median x into left and right halves; recursively find the closest pair in each half (distances \\( \\delta_L, \\delta_R \\)); let \\( \\delta = \\min(\\delta_L,\\delta_R) \\); then only points within distance δ of the dividing line can form a closer cross pair, and for each such point only a constant number (at most 7) of neighbours in y-order need checking. Recurrence \\( T(n) = 2T(n/2) + O(n) \\Rightarrow O(n \\lg n) \\), versus \\( O(n^2) \\) brute force.</li>\n<li><strong>0-1 knapsack (A):</strong> the choice \"take item i or not\" creates subproblems that overlap heavily (the same remaining capacity recurs). Plain recursion is exponential; the standard method is dynamic programming in \\( O(nW) \\).</li>\n<li><strong>All-pairs shortest paths (C):</strong> the standard methods are dynamic programming (Floyd-Warshall, \\( \\Theta(V^3) \\), or the matrix-multiplication-style DP). It is taught as a DP problem, not divide and conquer.</li>\n<li><strong>D (B and C):</strong> wrong because C is not the D&amp;C problem.</li>\n</ul>",
      "mistakes": [
        "Confusing 'closest pair of points' (geometry, D&C) with 'shortest path between all vertices' (graphs, DP)",
        "Thinking any recursive solution counts as divide and conquer even when subproblems overlap"
      ],
      "lessons": [
        "m13-l08"
      ]
    },
    "1402-065": {
      "correct": 0,
      "keyPoints": [
        "Optimal is linear time O(V + E): a single graph traversal suffices",
        "Build one BFS (or DFS) spanning tree; each non-tree edge closes one fundamental cycle",
        "If any fundamental cycle has even length, done",
        "If two (odd) fundamental cycles share a tree edge, their union is a theta graph, which always contains an even cycle",
        "n runs of BFS/DFS (O(V(V+E))) or Floyd (O(V³)) are correct but not optimal"
      ],
      "model": "<p><strong>Answer A (one BFS), with a caveat about the question's wording.</strong></p>\n<p><strong>Why one traversal is enough (undirected graph).</strong> Run BFS from any vertex to get a spanning tree with levels (depths). Every non-tree edge (u, v) closes a <em>fundamental cycle</em>: the tree path u … LCA … v plus the edge. Its length is \\( \\text{depth}(u) + \\text{depth}(v) - 2\\,\\text{depth}(\\text{LCA}) + 1 \\).</p>\n<ol>\n<li>If any fundamental cycle has even length, report it.</li>\n<li>If all are odd, walk each one's tree path and mark its tree edges. If a tree edge is marked twice, two odd cycles share a path of length ≥ 1. Their union is a \"theta\" (three internally disjoint paths of lengths p, q, r between two vertices). The three cycles have lengths p+q, q+r, p+r; two of p, q, r have the same parity, so one of these sums is even. An even cycle exists.</li>\n<li>If no tree edge is ever marked twice, the marking work is at most V−1 edges in total and there is no even cycle.</li>\n</ol>\n<p>Total cost: \\( O(V + E) \\), the same as a single BFS, which is optimal because you must read the graph.</p>\n<p><strong>Distractors.</strong> B (n runs of DFS) and D (n runs of BFS) cost \\( O(V(V+E)) \\): they work (e.g. for the <em>shortest</em> cycle through each start vertex) but are not optimal. C (Floyd) is \\( \\Theta(V^3) \\).</p>\n<p><strong>Ambiguity.</strong> The stem is loosely worded. If the setter meant \"find the <em>shortest</em> even cycle\", the textbook approach is a BFS from every vertex (option D). For simply finding (detecting) an even cycle, linear time is achievable, so the optimal choice among the options is a single BFS. Compare: odd-cycle detection is the bipartiteness test, also a single BFS.</p>",
      "mistakes": [
        "Assuming you must restart the traversal from every vertex to find a cycle",
        "Applying the bipartite (odd-cycle) test directly: it finds odd cycles, not even ones",
        "Choosing Floyd for a problem that needs only reachability-style traversal"
      ],
      "lessons": [
        "m13-l09"
      ]
    },
    "1402-066": {
      "correct": 0,
      "keyPoints": [
        "All-pairs shortest paths: Floyd-Warshall, a dynamic programming algorithm",
        "Recurrence: d_k(i,j) = min(d_{k-1}(i,j), d_{k-1}(i,k) + d_{k-1}(k,j))",
        "Cost Θ(V³) time, Θ(V²) space",
        "Greedy (Dijkstra) is single-source; running it V times works only with non-negative weights"
      ],
      "model": "<p><strong>Answer A: dynamic programming.</strong></p>\n<p>Floyd-Warshall defines \\( d^{(k)}_{ij} \\) = length of the shortest path from i to j whose intermediate vertices all lie in \\( \\{1,\\dots,k\\} \\). Then</p>\n\\[ d^{(k)}_{ij} = \\min\\left( d^{(k-1)}_{ij},\\; d^{(k-1)}_{ik} + d^{(k-1)}_{kj} \\right), \\qquad d^{(0)}_{ij} = w(i,j). \\]\n<p>Each table entry is reused many times (overlapping subproblems) and an optimal path is built from optimal sub-paths (optimal substructure): the two hallmarks of DP. Three nested loops give \\( \\Theta(V^3) \\).</p>\n<p><strong>Tiny example.</strong> Vertices 1, 2, 3 with w(1,2)=4, w(2,3)=1, w(1,3)=7. Initially d(1,3)=7. With k = 2: d(1,3) = min(7, d(1,2)+d(2,3)) = min(7, 4+1) = 5.</p>\n<p><strong>Distractors.</strong> Greedy (B) is Dijkstra/Prim style: Dijkstra solves single-source paths with non-negative weights; V runs of it is an alternative but fails with negative edges, so it is not the general \"best\" paradigm. Divide and conquer (C) and decrease and conquer (D) do not fit because subproblems overlap.</p>",
      "mistakes": [
        "Picking greedy because Dijkstra is the best-known shortest-path algorithm (it is single-source)",
        "Forgetting that Floyd-Warshall handles negative edges (but not negative cycles)"
      ],
      "lessons": [
        "m13-l08",
        "m13-l10"
      ]
    },
    "1402-067": {
      "correct": 3,
      "keyPoints": [
        "Outer loop: i halves from n, so about lg n iterations",
        "Inner loop for a given i: j = i divided by 3 until ≤ 1, so about log₃ i iterations",
        "Total = Σ log₃(n/2^k) for k = 1..lg n ≈ (lg n)² / (2 lg 3) = Θ(lg² n)",
        "Θ(lg² n) is written lg n · lg n: option D",
        "The inner loop restarts from i each time, so loops multiply rather than add"
      ],
      "model": "<p><strong>Answer D: \\( \\lg n \\cdot \\lg n = \\lg^2 n \\).</strong></p>\n<pre class=\"code\">int i = n;\nwhile (i &gt; 1) {\n    i /= 2;\n    j = i;\n    while (j &gt; 1)\n        j /= 3;\n}</pre>\n<p><strong>Outer loop.</strong> i takes the values n/2, n/4, …, 1, so it runs about \\( \\lg n \\) times.</p>\n<p><strong>Inner loop.</strong> After i becomes \\( n/2^k \\), j starts at that value and is divided by 3 until it is ≤ 1, which takes about \\( \\log_3 (n/2^k) = \\frac{\\lg n - k}{\\lg 3} \\) steps.</p>\n<p><strong>Sum.</strong></p>\n\\[ \\sum_{k=1}^{\\lg n} \\frac{\\lg n - k}{\\lg 3} = \\frac{1}{\\lg 3}\\left(0 + 1 + \\dots + (\\lg n - 1)\\right) = \\frac{(\\lg n)(\\lg n - 1)}{2\\lg 3} = \\Theta(\\lg^2 n). \\]\n<p><strong>Full trace for n = 64</strong> (integer division):</p>\n<ul>\n<li>Iteration 1: i = 64 → 32; j: 32 → 10 → 3 → 1 (3 inner steps)</li>\n<li>Iteration 2: i = 16; j: 16 → 5 → 1 (2 steps)</li>\n<li>Iteration 3: i = 8; j: 8 → 2 → 0 (2 steps)</li>\n<li>Iteration 4: i = 4; j: 4 → 1 (1 step)</li>\n<li>Iteration 5: i = 2; j: 2 → 0 (1 step)</li>\n<li>Iteration 6: i = 1; j = 1, inner loop does not run (0 steps); now i = 1, outer loop stops.</li>\n</ul>\n<p>Outer iterations = 6 = lg 64; inner steps = 3+2+2+1+1+0 = 9. The formula gives \\( 6 \\cdot 5 / (2 \\cdot 1.585) \\approx 9.5 \\). For n = 2<sup>20</sup> the program does 118 inner steps against the formula's ≈ 120 (20 × 19 / 3.17): quadratic in lg n, not linear.</p>\n<p><strong>Distractors.</strong> A (lg lg n) would need i to be square-rooted each time. B and C contain a factor n, but no loop here moves one step at a time.</p>",
      "mistakes": [
        "Adding the loops (lg n + log₃ n = Θ(lg n)) instead of summing the inner cost over every outer iteration",
        "Thinking the inner loop costs a constant because it divides by 3",
        "Seeing 'n' at the start and choosing an n lg n option"
      ],
      "lessons": [
        "m13-l01"
      ],
      "confidence": "high"
    },
    "1402-068": {
      "correct": 1,
      "keyPoints": [
        "Statement 1 false: distinct capacities make the max-flow VALUE unique (it always is) but not the flow itself",
        "Statement 2 false: adding reverse edges can create new s→t routes and increase the max flow",
        "Statement 3 true: every s-t cut is either an s-u cut or a u-t cut, so its capacity is ≥ f",
        "Exactly one true statement: option B"
      ],
      "model": "<p><strong>Answer B (1 true statement).</strong></p>\n<p><strong>Statement 1: false.</strong> Counterexample with all capacities distinct: edges s→a (1), a→t (2), a→b (3), b→t (4). Max flow is 1 (the only edge out of s has capacity 1). That unit can go a→t, or a→b→t, or be split 0.5/0.5: infinitely many maximum flows, all of value 1. The max-flow <em>value</em> is always unique; the flow assignment need not be.</p>\n<p><strong>Statement 2: false.</strong> Counterexample: one edge t→s with capacity 1. Original max flow from s to t is 0 (no path). After adding the reverse edge s→t with capacity 1, the max flow is 1. Adding reverse edges can only keep or increase the max flow, and often increases it.</p>\n<p><strong>Statement 3: true.</strong> Take any s-t cut (S, T), with s in S and t in T. Vertex u is on one side:</p>\n<ul>\n<li>u in T: then (S, T) also separates s from u, so its capacity ≥ max s-u flow ≥ f.</li>\n<li>u in S: then (S, T) separates u from t, so its capacity ≥ max u-t flow ≥ f.</li>\n</ul>\n<p>Every s-t cut has capacity ≥ f, so the minimum cut ≥ f, and by the max-flow min-cut theorem the max s-t flow ≥ f.</p>\n<p>Count: 0 + 0 + 1 = 1.</p>",
      "mistakes": [
        "Confusing uniqueness of the max-flow value with uniqueness of the flow",
        "Thinking reverse edges are harmless because residual graphs already contain reverse edges (residual edges only cancel existing flow)",
        "Rejecting transitivity without trying the cut argument"
      ],
      "lessons": [
        "m13-l11"
      ]
    },
    "1402-069": {
      "correct": 2,
      "keyPoints": [
        "LIS can be solved in O(n lg n) by patience sorting (binary search over the tails of piles)",
        "In the comparison model there is a matching lower bound of Ω(n lg n) (Fredman 1975)",
        "So LIS is Θ(n lg n): any comparison algorithm needs at least order n lg n",
        "The simple O(n²) DP is not optimal"
      ],
      "model": "<p><strong>Answer C: order n lg n.</strong></p>\n<p><strong>Upper bound.</strong> Keep an array tails[k] = smallest possible last value of an increasing subsequence of length k+1. For each new number x, binary-search the first tail ≥ x and replace it (or append x if x is bigger than all tails). Each step costs \\( O(\\lg n) \\), total \\( O(n \\lg n) \\); the final length of tails is the LIS length.</p>\n<p><strong>Worked example:</strong> sequence 3, 1, 4, 1, 5, 9, 2, 6.</p>\n<ul>\n<li>3 → tails = [3]</li>\n<li>1 → replaces 3 → [1]</li>\n<li>4 → append → [1, 4]</li>\n<li>1 → replaces 1 → [1, 4]</li>\n<li>5 → append → [1, 4, 5]</li>\n<li>9 → append → [1, 4, 5, 9]</li>\n<li>2 → replaces 4 → [1, 2, 5, 9]</li>\n<li>6 → replaces 9 → [1, 2, 5, 6]</li>\n</ul>\n<p>LIS length = 4 (e.g. 1, 4, 5, 9).</p>\n<p><strong>Lower bound.</strong> For comparison-based algorithms, Fredman proved \\( \\Omega(n \\lg n) \\) comparisons are needed, so the bound is tight.</p>\n<p><strong>Distractors.</strong> A (lg n) and D (n/lg n) are below the cost of even reading the input. B (n) is the trivial reading bound but is not achievable with comparisons. The question writes O where Ω is meant (\"at least of order\"), a common loose usage.</p>",
      "mistakes": [
        "Answering O(n²) thinking of the textbook DP (not an option, and not optimal)",
        "Choosing O(n) because 'every element must be read' without considering the comparison lower bound"
      ],
      "lessons": [
        "m13-l07",
        "m13-l08"
      ]
    },
    "1402-070": {
      "correct": 0,
      "keyPoints": [
        "Fractional knapsack is solved greedily by value/weight ratio",
        "Sorting by ratio gives the familiar O(n lg n)",
        "The best possible is O(n): find the weighted median ratio by linear-time selection and recurse on one half (CLRS exercise 16.2-6)",
        "O(nW) is the 0-1 knapsack DP, irrelevant here",
        "The question says 'best possible', so O(n)"
      ],
      "model": "<p><strong>Answer A: O(n)</strong> (O(n lg n) is the textbook greedy-with-sorting time, but not the best possible).</p>\n<p><strong>Greedy rule.</strong> Take items in decreasing order of value per unit weight \\( v_i/w_i \\) until the knapsack is full, taking a fraction of the last one. Example: capacity 50, items (value, weight) = (60, 10), (100, 20), (120, 30) with ratios 6, 5, 4. Take item 1 (10 kg, value 60), item 2 (20 kg, value 100), then 20/30 of item 3 (value 80). Total 240.</p>\n<p><strong>Why O(n) is possible.</strong> Full sorting is unnecessary; you only need to know which items are \"fully in\", which one is split, and which are out:</p>\n<ol>\n<li>Find the median ratio r with linear-time selection: O(n).</li>\n<li>Partition items into ratio &gt; r, = r, &lt; r: O(n).</li>\n<li>If the total weight of the high group is ≥ W, recurse into the high group only. Otherwise take all of it and recurse into the rest with the remaining capacity.</li>\n</ol>\n<p>Each step halves the problem: \\( T(n) = T(n/2) + O(n) = O(n) \\).</p>\n<p><strong>Distractors.</strong> B (n²) is a naive implementation; C (nW) is the pseudo-polynomial DP for 0-1 knapsack; D (n lg n) is the common sorting-based answer and the likely trap.</p>\n<p><strong>Ambiguity.</strong> Many course notes state O(n lg n) as \"the\" fractional knapsack time. Because the stem asks for the best possible order, O(n) is the correct choice.</p>",
      "mistakes": [
        "Answering O(n lg n) from the sort-then-greedy algorithm without asking whether sorting is necessary",
        "Answering O(nW) by confusing fractional with 0-1 knapsack"
      ],
      "lessons": [
        "m13-l08"
      ]
    },
    "1403-051": {
      "correct": 1,
      "keyPoints": [
        "Linear search in any linked list: up to n node visits, O(n)",
        "Deleting the last node of a singly linked list requires its predecessor",
        "The predecessor can only be reached by walking from the head: O(n)",
        "Even a tail pointer does not help: after deletion the new tail must be found",
        "Answer: search n, delete-last n"
      ],
      "model": "<p><strong>Answer B: search O(n), delete last O(n).</strong></p>\n<p><strong>Linear search.</strong> Nodes are reached only by following next pointers from the head; in the worst case (record absent or last) all n nodes are visited.</p>\n<p><strong>Delete last.</strong> To remove the last node you must set the second-to-last node's next to NULL. In a singly linked list there is no back pointer, so you walk from the head (the following illustration assumes at least two nodes; handle an empty or singleton list separately):</p>\n<pre class=\"code\">p = head;\nwhile (p-&gt;next-&gt;next != NULL)   // stop at second-to-last\n    p = p-&gt;next;\nfree(p-&gt;next);\np-&gt;next = NULL;</pre>\n<p>Example with A → B → C → D: p = A (A.next.next = C, not NULL), p = B (B.next.next = D), p = C (C.next.next = NULL, stop). Remove D, set C.next = NULL. That is n−2 = 2 moves: O(n).</p>\n<p><strong>Distractors.</strong> A and D claim O(1) linear search, but an absent or last target requires n comparisons. Direct access by a known array index is O(1), which is a different operation; hashing can give expected O(1) key lookup under suitable assumptions. C claims O(1) delete-last, which holds for a doubly linked list with a tail pointer, or for deleting the <em>first</em> node of a singly linked list.</p>",
      "mistakes": [
        "Assuming a tail pointer makes delete-last O(1) in a singly linked list",
        "Confusing delete-first (O(1)) with delete-last (O(n))"
      ],
      "lessons": [
        "m13-l02"
      ]
    },
    "1403-052": {
      "correct": null,
      "keyPoints": [
        "A/D scans cost Θ(Nk); interaction pair checks cost Θ(Nk²) under explicit all-pairs checking",
        "Under explicit all-pairs checking, compare unordered drug pairs within each prescription",
        "With k drugs per prescription that is k(k−1)/2 pairs, each checked against an interaction table, then grouped by type",
        "With fixed k these terms are Θ(N); source supplies no cost model, so a unique answer is not established"
      ],
      "model": "<p><strong>Source-disputed: report costs depend on the unstated drug-count and operation model; excluded from scoring.</strong> B is the plausible all-pairs answer under the assumptions below.</p>\n<p>Let N ≈ 10<sup>6</sup> prescriptions, each with about k drugs.</p>\n<ul>\n<li><strong>A (physicians prescribing most antibiotics):</strong> one pass, counting antibiotic lines per physician in a hash table, then pick the maximum: O(N k).</li>\n<li><strong>B (interactions by type):</strong> for every prescription, every pair of drugs must be checked against an interaction knowledge base: \\( k(k-1)/2 \\) pairs per prescription, so \\( O(N k^2) \\) lookups, plus grouping the hits by interaction type. For k = 6 that is 15 pair checks per prescription versus 6 line reads. If interactions across a patient's several prescriptions are also considered, the pairing grows further. This has an extra factor k under this explicit all-pairs model; it is not an unconditional ordering of report costs.</li>\n<li><strong>C (most prescribed and most expensive drugs):</strong> count per drug (O(N k)) and sort the drug list by count and price, O(D lg D) for D distinct drugs.</li>\n<li><strong>D (price of prescriptions with uninsured drugs):</strong> one pass with a lookup of each drug's insurance status: O(N k).</li>\n</ul>\n<p><strong>Assumption disclosure.</strong> The original DOCX supplies N ≈ one million but no variable k, interaction algorithm or sorting requirement. If k is fixed, all these scans and pair checks are Θ(N); maxima for C can also be selected without sorting. B has a quadratic component in k under explicit all-pairs checking, so it is a plausible textbook choice, not a uniquely established answer as printed. This is the clinical form of the classic \"all pairs\" pattern: comparing items with each other costs more than looking at each item once.</p>",
      "mistakes": [
        "Choosing C because it mentions two criteria (count and price), which are still simple aggregations",
        "Ignoring that interaction checking is a pairwise operation"
      ],
      "lessons": [
        "m13-l01"
      ],
      "disputed": true,
      "confidence": "low"
    },
    "1403-054": {
      "correct": 2,
      "keyPoints": [
        "Model binary search as a decision tree: level i holds up to 2^(i−1) keys, each found with i comparisons",
        "For 200 keys: levels 1-7 are full (127 keys), level 8 holds 73 keys",
        "Total comparisons = Σ_{i=1}^{7} i·2^(i−1) + 8·73 = 769 + 584 = 1353",
        "Average = 1353 / 200 = 6.765 (option C)",
        "5.765 is the average depth counted from 0 (one less than comparisons)"
      ],
      "model": "<p><strong>Answer C: 6.765.</strong></p>\n<p><strong>Decision tree.</strong> The first comparison is with the middle element (1 comparison finds it), the next level has 2 elements (2 comparisons each), then 4 elements (3 comparisons), and so on: level i has up to \\( 2^{i-1} \\) elements, each found after i comparisons.</p>\n<p><strong>Fill levels for n = 200.</strong> Levels 1 to 7 hold \\( 1+2+4+8+16+32+64 = 127 \\) elements. Remaining: \\( 200 - 127 = 73 \\) elements on level 8 (which could hold 128).</p>\n<p><strong>Total comparisons over all successful searches.</strong></p>\n<ul>\n<li>Level 1: 1 × 1 = 1</li>\n<li>Level 2: 2 × 2 = 4</li>\n<li>Level 3: 3 × 4 = 12</li>\n<li>Level 4: 4 × 8 = 32</li>\n<li>Level 5: 5 × 16 = 80</li>\n<li>Level 6: 6 × 32 = 192</li>\n<li>Level 7: 7 × 64 = 448</li>\n<li>Subtotal levels 1-7: 769 (check with \\( \\sum_{i=1}^{k} i\\,2^{i-1} = (k-1)2^k + 1 = 6 \\cdot 128 + 1 = 769 \\))</li>\n<li>Level 8: 8 × 73 = 584</li>\n<li>Total: 769 + 584 = 1353</li>\n</ul>\n<p><strong>Average</strong> (each element equally likely): \\( 1353/200 = 6.765 \\).</p>\n<p><strong>Distractors.</strong> 5.765 (D) = internal path length / n, i.e. depths counted from 0 instead of comparisons; 7.903 and 8.903 are near \\( \\lg 200 \\approx 7.64 \\) plus a guess and do not come from the tree.</p>",
      "mistakes": [
        "Counting the root at depth 0 and getting 5.765",
        "Using lg n as the average instead of building the tree level by level",
        "Forgetting that the last level is only partly filled (73, not 128)"
      ],
      "lessons": [
        "m13-l07"
      ]
    }
  }
});
