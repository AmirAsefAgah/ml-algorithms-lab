(function () {
  "use strict";
  var A = window.AIM, h = A.util.h;
  var groups = [
    {name:"Foundations", ids:["m00","m01","m02"], note:"Build the mathematical and data intuition behind every model."},
    {name:"Machine learning", ids:["m03","m04","m05","m06","m07","m08","m09","m10","m11","m12"], note:"Move from classical methods to neural networks and modern AI."},
    {name:"Algorithms", ids:["m13"], note:"Reason about complexity, data structures, search and optimization."}
  ];
  function tag(text) { return h("span", {class:"lab-tag"}, text); }
  function illustration() {
    return '<svg viewBox="0 0 530 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustration of gradient descent on a loss landscape">'+
      '<defs><pattern id="lab-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M 28 0 L 0 0 0 28" fill="none" stroke="#244755" stroke-width=".7"/></pattern><radialGradient id="lab-glow"><stop stop-color="#2dd4bf" stop-opacity=".15"/><stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/></radialGradient></defs>'+ 
      '<rect width="530" height="360" fill="url(#lab-grid)"/><ellipse cx="280" cy="190" rx="225" ry="150" fill="url(#lab-glow)"/>'+
      '<g transform="translate(277 196) rotate(-23)" fill="none" stroke="#4acbb2"><ellipse rx="207" ry="123" opacity=".24"/><ellipse rx="171" ry="100" opacity=".38"/><ellipse rx="136" ry="78" opacity=".52"/><ellipse rx="102" ry="58" opacity=".68"/><ellipse rx="68" ry="38" opacity=".82"/><ellipse rx="33" ry="18"/></g>'+
      '<path d="M 94 97 L 155 113 L 178 163 L 227 159 L 246 192 L 271 192" fill="none" stroke="#ffad87" stroke-width="2.5"/>'+
      '<g fill="#ffad87">'+[ [94,97],[155,113],[178,163],[227,159],[246,192] ].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4"/>';}).join('')+'</g><circle cx="277" cy="196" r="6" fill="#c6fff0"/><circle cx="277" cy="196" r="12" fill="none" stroke="#c6fff0" opacity=".4"/>'+
      '<g font-family="Consolas,monospace" font-size="13" fill="#b8d6da"><text x="32" y="38">OPTIMIZATION / LOSS LANDSCAPE</text><text x="57" y="80" fill="#ffbd9f">θ₀</text><text x="294" y="185">θ*</text><text x="28" y="331">θₜ₊₁ = θₜ − η ∇ℒ(θₜ)</text><text x="408" y="331" fill="#64d8c0">∇ℒ → 0</text></g></svg>';
  }
  A.route("/", function (el) {
    var page = h("div", {class:"page lab-home"});
    var lessons = A.allLessons(), mods = A.moduleList(), ov = A.progress.overall();
    var last = A.store.get("last",null), first = lessons[0];
    var continueTo = last && /^#\/[lm]\//.test(last) ? last : first ? "#/l/"+first.id : "#/m/m00";
    page.appendChild(h("div",{class:"lab-eyebrow"},"COURSE RESOURCES",h("span",null,"SEYED AMIR ASEF AGAH")));
    var hero = h("section", {class:"lab-hero"},
      h("div",{class:"lab-hero-copy"},h("h1",null,"Machine Learning & Algorithms"),
        h("p",null,"Study notes, interactive demonstrations, and practice questions covering mathematical foundations, machine learning methods, and algorithmic reasoning."),
        h("div",{class:"lab-actions"},h("a",{class:"btn primary",href:continueTo},ov.done ? "Continue lesson" : "Course introduction"),h("a",{class:"btn lab-secondary",href:"#/lab"},"Interactive lab"))),
      h("div",{class:"lab-landscape",html:illustration()}));
    page.appendChild(hero);
    var widgets = Object.keys(A.widgets).length, cards = mods.reduce(function(n,m){return n+(m.flashcards||[]).length;},0);
    page.appendChild(h("section",{class:"lab-metrics","aria-label":"Learning library"},
      [[mods.length,"learning modules"],[lessons.length,"guided lessons"],[widgets,"interactive experiments"],[cards,"review flashcards"]].map(function(x){return h("div",null,h("strong",null,String(x[0])),h("span",null,x[1]));})));
    var intro = h("div",{class:"lab-section-head"},h("div",null,h("h2",null,"Course modules")),h("a",{href:"#/plan",class:"lab-text-link"},"Suggested study sequence"));
    page.appendChild(intro);
    var filters = h("div",{class:"lab-filters",role:"group","aria-label":"Filter learning modules"});
    var list = h("div",{class:"lab-module-grid"});
    function render(group) {
      list.innerHTML="";
      mods.filter(function(m){return !group || group.ids.indexOf(m.id)>=0;}).forEach(function(m){
        var meta=A.moduleMeta(m.id)||{}, pr=A.progress.module(m.id), g=groups.filter(function(x){return x.ids.indexOf(m.id)>=0;})[0];
        var tile=h("a",{class:"lab-module",href:"#/m/"+m.id,style:"--tile-color:"+(meta.color||"#087f8c")},
          h("div",{class:"lab-module-top"},h("span",{class:"lab-module-code"},m.id.toUpperCase()),h("span",{class:"lab-module-group"},g?g.name:"Explore")),
          h("h3",null,meta.short||m.title),h("p",null,(m.summary||"").replace(/<[^>]*>/g,"").slice(0,145)),
          h("div",{class:"lab-module-footer"},h("span",null,m.lessons.length+" lessons"),h("span",null,pr.done ? pr.done+" completed" : "Explore module")),A.ui.progressBar(pr.frac,meta.color));
        list.appendChild(tile);
      });
    }
    [{name:"All modules"}].concat(groups).forEach(function(g,i){var b=h("button",{class:"lab-filter"+(i===0?" selected":""),"aria-pressed":String(i===0),onclick:function(){Array.prototype.forEach.call(filters.children,function(x){x.classList.remove("selected");x.setAttribute("aria-pressed","false");});b.classList.add("selected");b.setAttribute("aria-pressed","true");render(g.ids?g:null);}},g.name);filters.appendChild(b);});
    page.appendChild(filters);page.appendChild(list);render(null);
    page.appendChild(h("section",{class:"lab-explore"},
      h("div",{class:"lab-explore-copy"},h("h2",null,"Interactive demonstrations"),h("p",null,"Parameter controls and step-by-step visualizations for optimization, statistical learning, neural networks, and graph algorithms."),h("a",{class:"btn primary",href:"#/lab"},"View demonstrations")),
      h("div",{class:"lab-experiment-links"},[["gradient-descent","∇","Gradient descent","Follow the slope toward a minimum."],["pca","Σ","Principal components","See data through a different basis."],["graph-algos","G","Graph algorithms","Trace connections, paths and traversal."]].filter(function(x){return !!A.widgets[x[0]];}).map(function(x){return h("a",{href:"#/lab/"+x[0]},h("span",{class:"lab-experiment-symbol","aria-hidden":"true"},x[1]),h("div",null,h("strong",null,x[2]),h("p",null,x[3])));})))) ;
    page.appendChild(h("section",{class:"lab-review-grid"},
      h("div",{class:"lab-review-card"},h("h2",null,"Flashcards and review"),h("p",null,"Spaced review cards, lesson self-checks, and personal notes. Review history and progress are stored in this browser."),h("a",{href:"#/cards",class:"lab-text-link"},"Review flashcards")),
      h("div",{class:"lab-review-card"},h("h2",null,"Past examination questions"),h("p",null,"Iranian PhD exam past questions, presented in English with worked answer guides and references to related topics."),h("a",{href:"#/q",class:"lab-text-link"},"Browse past questions"))));
    if(ov.done) page.appendChild(h("div",{class:"lab-personal-progress"},h("strong",null,"Your learning, in progress"),h("span",null,ov.done+" of "+ov.total+" lessons completed"),A.ui.progressBar(ov.frac)));
    page.appendChild(h("footer",{class:"lab-footer"},h("div",null,h("strong",null,"ML & Algorithms Lab"),h("p",null,"Seyed Amir Asef Agah")),h("a",{href:"https://github.com/AmirAsefAgah/ml-algorithms-lab",target:"_blank",rel:"noopener"},"Source repository")));
    el.appendChild(page);
  });
})();
