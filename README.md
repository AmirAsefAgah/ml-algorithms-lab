<p align="center">
  <img src="assets/img/social-preview.svg" alt="Machine Learning & Algorithms — study notes, interactive demonstrations, and practice questions" width="100%">
</p>

# ML & Algorithms Lab

English study notes, interactive demonstrations, and practice questions covering machine learning and algorithms. Created and maintained by **[Seyed Amir Asef Agah](https://github.com/AmirAsefAgah)**.

[Website](https://AmirAsefAgah.github.io/ml-algorithms-lab/) · [Interactive demonstrations](https://AmirAsefAgah.github.io/ml-algorithms-lab/#/lab) · [Past questions](https://AmirAsefAgah.github.io/ml-algorithms-lab/#/q)

## Contents

| Study notes | Demonstrations | Review tools |
| :--- | :--- | :--- |
| Lessons with equations, examples, glossary entries, and linked videos. | Parameter controls and step-by-step illustrations of machine learning methods and algorithms. | Flashcards, lesson self-checks, personal notes, and saved progress. |

The question bank includes **Iranian PhD exam past questions**, presented in English with worked answer guides and links to related lessons.

## Curriculum

Modules are organized from mathematical foundations through models, evaluation, deployment, and algorithms. They can be read sequentially or accessed individually. A study plan is available in the app.

| Module | Subject |
| :--- | :--- |
| M00 | Getting started and building a learning routine |
| M01 | Mathematics and statistics foundations |
| M02 | Data and data engineering |
| M03 | Core machine learning concepts |
| M04 | Classical supervised algorithms |
| M05 | Unsupervised learning |
| M06 | Model evaluation and validation |
| M07 | Neural networks and deep learning |
| M08 | Computer vision and imaging |
| M09 | Sequences, natural language processing, and language models |
| M10 | Generative and advanced methods |
| M11 | Explainability, fairness, robustness, and privacy |
| M12 | Applied AI: evaluation and deployment |
| M13 | Algorithms and data structures |

## Using the material

1. Read the relevant lesson and its definitions, equations, and examples.
2. Use a related demonstration to inspect parameter changes or algorithm steps.
3. Complete lesson self-checks or past questions and compare with the answer guides.
4. Review flashcards and notes as needed.

Search covers lessons, questions, and terminology. Reference sheets and a glossary provide compact summaries. The interface includes light and dark themes.

## Run locally

The app is a static website with no build step or package installation required. From the repository directory, start a local web server:

```sh
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in a modern browser. The published version is hosted with GitHub Pages.

## Progress and privacy

Learning progress, review history, settings, and personal notes are saved in your browser on the current device. No account is required to use the app. Use the progress export and import controls in Settings to transfer or back up your learning record. Clearing site data can remove the saved record.

The lesson interface and bundled mathematical typesetting run locally. External videos, video thumbnails, and linked learning resources require an internet connection and are served by their respective providers.

## Repository map

```text
index.html          App entry point
assets/css/         Interface and visual design
assets/js/          Learning tools and interactive experiments
assets/img/         Scientific figures and repository artwork
assets/vendor/      Bundled third-party dependencies and notices
data/               Curriculum, lessons, questions, and video references
```

## Author and notices

**Seyed Amir Asef Agah** is the sole author and maintainer of this project.

Mathematical rendering uses [KaTeX](https://katex.org/). Its MIT license and copyright notice are preserved in [assets/vendor/katex/LICENSE.txt](assets/vendor/katex/LICENSE.txt). External exam material, linked resources, and third-party dependencies retain their respective rights and notices.

© Seyed Amir Asef Agah. No project-wide reuse license is granted by this repository.
