// Prompts for hunt-live.mjs: each asks for a long answer of one rendering kind (KaTeX, code,
// tables, long prose, mixed CJK), so the real streams cover what Butter's containment, throttle and
// rail handle. No personal content. Every prompt is sent once per lab, so 18 prompts cost 36 sends.
export default [
  { kind: 'math', text: 'Derive the convergence rate of gradient descent for an L-smooth convex function, step by step, with every inequality in display LaTeX. Then do the strongly convex case and give a numeric example.' },
  { kind: 'code', text: 'Write a complete, well-commented Python implementation of a red-black tree with insert, delete and in-order traversal, followed by a pytest test file with at least 12 tests.' },
  { kind: 'table', text: 'Make a large markdown table comparing 20 sorting algorithms: columns for best, average and worst time complexity, space, stability, in-place, and a one-line note. Then a second table ranking them for 5 practical scenarios.' },
  { kind: 'prose', text: 'Write a detailed 2000-word explainer on how TCP congestion control evolved from Tahoe to BBR, with headings, bullet lists and a short summary at the end.' },
  { kind: 'cjk-math', text: '请详细讲解拉格朗日对偶：对偶函数的定义、弱对偶的证明、Slater 条件与强对偶，并完整求解一个带两个不等式约束的二次规划例题，所有公式用 LaTeX。' },
  { kind: 'mixed', text: 'Explain the Fast Fourier Transform: the math (with LaTeX), a recursive and an iterative Python implementation, a complexity table, and a worked 8-point example shown as a table of intermediate values.' },
  { kind: 'code-multi', text: 'Show the same REST API (CRUD for a "books" resource with validation and pagination) implemented in TypeScript Express, Go net/http and Rust axum, each as a full file, then a table comparing them.' },
  { kind: 'math', text: 'Prove the spectral theorem for real symmetric matrices in full detail, then show 3 worked examples of diagonalizing 3x3 symmetric matrices with every computation in LaTeX.' },
  { kind: 'list', text: 'Give me a 60-item checklist for reviewing a web application\'s security, grouped under 8 headings, each item with a one-sentence explanation and a nested sub-bullet on how to test it.' },
  { kind: 'table', text: 'Create a markdown table of the 50 largest cities in the world with columns: rank, city, country, continent, metro population estimate, area, and one notable fact. Then summarize the table by continent in a second table.' },
  { kind: 'math', text: 'Explain Newton\'s method for optimization: derive the update, prove local quadratic convergence with all inequalities in LaTeX, and perform 5 full iterations on f(x)=x^4-3x^2+2 from x0=2 in a table.' },
  { kind: 'code', text: 'Write a full single-file HTML/CSS/JavaScript implementation of a Kanban board with drag and drop, local persistence and keyboard shortcuts, then explain each section of the code.' },
  { kind: 'cjk-prose', text: '请写一篇约2000字的文章，介绍现代浏览器的渲染流水线：解析、样式计算、布局、分层、绘制、合成，每部分配小标题和列表，最后给一张对比表。' },
  { kind: 'mixed', text: 'Teach me the simplex method: standard form, basic feasible solutions, pivoting rules, then solve a 3-variable 3-constraint LP by hand showing every tableau as a markdown table, with LaTeX for the formulas.' },
  { kind: 'code', text: 'Implement a small Lisp interpreter in Python (tokenizer, parser, evaluator with lambda, define, if, let and tail calls), then show 10 example programs and their outputs.' },
  { kind: 'prose', text: 'Write a long, structured guide (around 1800 words) to designing database indexes: B-trees, hash, GIN, BRIN, covering and partial indexes, with SQL examples in code blocks and a decision table.' },
  { kind: 'math', text: 'Derive the closed-form solution of ordinary least squares, then solve it with QR and SVD, compare numerical stability, and work a full 4x2 example with every matrix written in LaTeX.' },
  { kind: 'summary', text: 'Summarize everything we covered in this conversation as one big table: topic, key formula or idea (in LaTeX where relevant), and one sentence on when it matters.' },
];
