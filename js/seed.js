// Dữ liệu mẫu cho chế độ chạy thử
window.SAMPLE_TEX = String.raw`\begin{ex}
Họ tất cả các nguyên hàm của hàm số $f(x)=2x$ là
\choice{$2+C$}{\True $x^2+C$}{$2x^2+C$}{$\dfrac{x^2}{2}+C$}
\loigiai{Ta có $\displaystyle\int 2x\,\mathrm{d}x = 2\cdot\dfrac{x^2}{2}+C = x^2+C$.}
\end{ex}
\begin{ex}
$\displaystyle\int \cos x\,\mathrm{d}x$ bằng
\choice{\True $\sin x+C$}{$-\sin x+C$}{$\cos x+C$}{$-\cos x+C$}
\loigiai{Vì $(\sin x)'=\cos x$ nên $\displaystyle\int \cos x\,\mathrm{d}x=\sin x+C$.}
\end{ex}
\begin{ex}
Cho hàm số $f(x)=3x^2-3$. Xét tính đúng sai của các khẳng định sau.
\choiceTF
{\True $\displaystyle\int f(x)\,\mathrm{d}x=x^3-3x+C$}
{\True Hàm số $G(x)=x^3-3x+5$ là một nguyên hàm của $f(x)$}
{\True Nếu $F(x)$ là nguyên hàm của $f(x)$ và $F(0)=1$ thì $F(2)=3$}
{Nếu $F(x)$ là nguyên hàm của $f(x)$ và $F(0)=1$ thì $F(1)=1$}
\loigiai{Ta có $F(x)=x^3-3x+C$. Từ $F(0)=1$ suy ra $C=1$, nên $F(x)=x^3-3x+1$. Do đó $F(2)=8-6+1=3$ và $F(1)=1-3+1=-1$.}
\end{ex}
\begin{ex}
Cho $F(x)$ là một nguyên hàm của $f(x)=4x+1$ và $F(0)=2$. Tính $F(1)$.
\shortans{$5$}
\loigiai{$F(x)=2x^2+x+C$. Từ $F(0)=2$ suy ra $C=2$. Vậy $F(1)=2+1+2=5$.}
\end{ex}`;
window.SEED = function () {
  const p = window.TeX.parse(window.SAMPLE_TEX), now = Date.now();
  return {
    users: { hs1: { name: "Học sinh An", email: "an@example.com", lop: "12A10", status: "approved", createdAt: now }, hs2: { name: "Học sinh Bình", email: "binh@example.com", lop: "12A10", status: "pending", createdAt: now } },
    lessons: {
      l1: { grade: "12", chapter: "Nguyên hàm và tích phân", order: 1, title: "Nguyên hàm", published: true, public: true, video: "", pdf: "", theory: "**Định nghĩa.** Hàm số $F(x)$ là một nguyên hàm của $f(x)$ trên $K$ nếu $F'(x)=f(x)$ với mọi $x\\in K$.\n\n**Tính chất.** Nếu $F(x)$ là một nguyên hàm của $f(x)$ thì mọi nguyên hàm của $f(x)$ đều có dạng $F(x)+C$.\n\n**Công thức hay dùng.**\n$$\\int x^{n}\\,\\mathrm{d}x=\\frac{x^{n+1}}{n+1}+C\\quad(n\\ne -1)$$" },
      l2: { grade: "12", chapter: "Nguyên hàm và tích phân", order: 2, title: "Tích phân", published: true, public: false, video: "", pdf: "", theory: "**Định nghĩa.** $\\displaystyle\\int_a^b f(x)\\,\\mathrm{d}x=F(b)-F(a)$, với $F$ là một nguyên hàm của $f$ trên $[a;b]$." }
    },
    exams: {
      e1: { title: "Luyện tập Nguyên hàm", lessonId: "l1", minutes: 0, openAt: 0, closeAt: 0, revealed: true, published: true, count: p.questions.length },
      e2: { title: "Thi thử 15 phút", lessonId: "", minutes: 15, openAt: 0, closeAt: 0, revealed: false, published: true, count: p.questions.length }
    },
    content: { e1: { questions: p.questions }, e2: { questions: p.questions } },
    keys: { e1: { keys: p.keys, tex: window.SAMPLE_TEX }, e2: { keys: p.keys, tex: window.SAMPLE_TEX } },
    submissions: {}, qa: {}, progress: {}, sessions: {}, secrets: {}, att: {}, parents: {}, site: {},
    drills: {
      d1: { title: "Nguyên hàm cơ bản", order: 1, published: true, public: true, tex: "", questions: p.questions.slice(0, 2), keys: p.keys.slice(0, 2) },
      d2: { title: "Tìm nguyên hàm thỏa điều kiện", order: 2, published: true, public: false, tex: "", questions: p.questions.slice(2), keys: p.keys.slice(2) }
    }
  };
};
