import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solfmt import *
o = INTRO
o += "## Đề số 1\n\n" + debai(1)
o += "### Phần 1. Trắc nghiệm nhiều phương án\n\n" + mcq(r"""
1|D|Sai vì số 5 chia hết cho 5 nhưng tận cùng bằng 5. A, B, C đều đúng.
2|D|$P(5)$: $5 + 15 = 20 \le 25$ đúng; $P(0), P(3), P(4)$ đều sai.
3|A|$\overline{P}$: “$\exists x \in \mathbb{R} : x^2 + x + 1 = 0$”; vì $x^2 + x + 1 = \left(x + \tfrac12\right)^2 + \tfrac34 > 0$ nên $\overline{P}$ sai.
4|B|A sai ($x = -\tfrac14$); C sai khi $c \le 0$; D sai (tứ giác có hai đường chéo vuông góc chưa chắc là hình thoi).
5|D|Hai tam giác có diện tích bằng nhau chưa chắc bằng nhau. A, B, C đều đúng.
6|C|$x^2 + x + 1 = 0$ vô nghiệm thực nên $X = \varnothing$.
7|C|Hình C có $A$ nằm trong $B$.
8|D|$A \cap B = \{2; 4\}$.
9|A|$X \cup Y = \{1; 2; 3; 5\}$.
10|B|$0 < x \le 2$: $A = (0; 2]$.
11|D|Với $x = \tfrac12$: $x^2 = \tfrac14 < x$. A sai tại $x = 0$; B sai vì $\sqrt2$ vô tỉ; C sai vì nghiệm $-1, -2 \notin \mathbb{N}$.
12|C|$A = \{0; 2\}$, $B = \{-2; 2\}$, $A \setminus B = \{0\}$.
""", "Đáp án nhanh – Đề 1, Phần 1")
o += "### Phần 2. Trắc nghiệm đúng sai\n\n" + ds(r"""
1|Đ S S S|$A = \left\{0; 2; -\tfrac12\right\}$; $B = \{2; 3; 4; 5\}$.;;**a) Đúng**.;;**b) Sai**: $A \cap B = \{2\}$.;;**c) Sai**: $A \subset C \Leftrightarrow m - 1 < -\tfrac12$ và $m + 3 > 2 \Leftrightarrow -1 < m < \tfrac12$, chỉ có $m = 0$.;;**d) Sai**: với $m$ nguyên, $C$ chứa các số nguyên $m, m + 1, m + 2$; $B \cap C$ có đúng 3 phần tử khi $m \in \{2; 3\}$ — có 2 giá trị.
2|S Đ Đ Đ|**a) Sai** ($x = 0$).;;**b) Đúng** ($a = \tfrac12$).;;**c) Đúng**: $n^2 + n + 2 = n(n + 1) + 2$ chẵn.;;**d) Đúng**: 5 là số nguyên tố nên $n^2 \,\vdots\, 5 \Rightarrow n \,\vdots\, 5$.
3|Đ S Đ Đ|**a) Đúng**: $A \cap B = (1; 3]$.;;**b) Sai**: $B \cap \mathbb{N} = \{0; 1; 2; 3\}$ có 4 phần tử.;;**c) Đúng**.;;**d) Đúng**: $B \cap C = \left(\tfrac{m - 1}{3}; 3\right]$ có đúng 3 số nguyên $1; 2; 3$ $\Leftrightarrow 0 \le \tfrac{m - 1}{3} < 1 \Leftrightarrow 1 \le m < 4$; tổng $1 + 2 + 3 = 6$.
4|Đ S Đ S|**a) Đúng**.;;**b) Sai**: $A \setminus B = (-1; 0) \cup (5; 10)$.;;**c) Đúng**.;;**d) Sai**: $C_A B = (-1; 0) \cup (5; 10)$.
""", "Đáp án nhanh – Đề 1, Phần 2")
o += "### Phần 3. Trả lời ngắn\n\n" + tln(r"""
1|6|Mỗi thang máy dừng ở 3 tầng nên “phục vụ” 3 cặp tầng; 4 thang phục vụ tối đa 12 cặp. Gọi $k = n - 1$ là số tầng (trừ tầng 1) thì $\mathrm{C}_k^2 \le 12 \Rightarrow k \le 5$, tức $n \le 6$. Với $n = 6$ có cách xếp: $\{2;3;5\}$, $\{2;4;5\}$, $\{2;5;6\}$, $\{3;4;6\}$ (không có bộ ba tầng liên tiếp) thỏa mãn. Vậy $n$ lớn nhất là 6.
2|1|$x^2 + 2 - a > 0\ \forall x \Leftrightarrow a < 2$. Số nguyên dương: $a = 1$.
3|13|Thích ít nhất một môn: $40 - 20 = 20$; cả hai: $18 + 15 - 20 = 13$.
4|360|Số có 3 chữ số chia hết cho 4: 225; cho 5: 180; cho 20: 45. Đáp số $225 + 180 - 45 = 360$.
5|5|$A = \{-2; \ldots; 2\}$, $A \setminus B = \{-2; -1; 2\}$; $C = \{1; 2; 3\}$. $(A \setminus B) \cup C = \{-2; -1; 1; 2; 3\}$.
6|5|$A \subset B \Leftrightarrow m^2 + 2m \ge 2m - 1$ (luôn đúng) và $m^2 + 2m + 1 \le 2m + 5 \Leftrightarrow -2 \le m \le 2$.
""", "Đáp án nhanh – Đề 1, Phần 3")
o += "## Đề số 2\n\n" + debai(5)
o += "### Phần 1. Trắc nghiệm nhiều phương án\n\n" + mcq(r"""
1|D|D là khẳng định (sai) nên là mệnh đề; A, B chứa biến; C là câu hỏi.
2|B|$0$ là phần tử của $\{0\}$.
3|B|Phủ định của “$>$ với mọi $x$” là “tồn tại $x$ để $\le$”.
4|D|$x \ge 2 \Rightarrow x > 1$ nên “$x \ge 2$” là điều kiện đủ.
5|A|(1) sai ($\varnothing$ không là phần tử của $\{0\}$); (3) sai. (2), (4) đúng.
6|C|$m \in \{0; \ldots; 5\}$ nên $M = \{0; 1; 2; 3; 4; 5\}$ có 6 phần tử.
7|C|$x \in \{0; 1; 2\}$ cho $y \in \{5; 4; 1\}$: tập có 3 phần tử nên có $2^3 = 8$ tập con.
8|A|$B = (-\infty; -1]$, $A \setminus B = \{0; 1; 2\}$.
9|D|$B = [1; +\infty)$, $A \setminus B = \{-1; 0\}$.
10|C|$B \cup C$ (hình chữ nhật hoặc hình thoi) không bằng $D$. A, B, D đúng.
11|A|$C_{\mathbb{R}} B = (-\infty; 1] \cup [2; +\infty)$; hợp với $(a; +\infty)$ bằng $\mathbb{R}$ khi $a \le 1$.
12|B|$f(x) g(x) = 0 \Leftrightarrow f(x) = 0$ hoặc $g(x) = 0$.
""", "Đáp án nhanh – Đề 2, Phần 1")
o += "### Phần 2. Trắc nghiệm đúng sai\n\n" + ds(r"""
1|Đ Đ Đ S|**a) Đúng**. **b) Đúng**. **c) Đúng**. **d) Sai**: $\tfrac34 \notin \mathbb{Z}$.
2|Đ S Đ S|**a) Đúng**: $A$ sai tại $n = 1$ nên $\overline{A}$ đúng.;;**b) Sai**: $2x + 3 = 0 \Leftrightarrow x = -\tfrac32 \notin \mathbb{Z}$ nên $B$ sai, $\overline{B}$ đúng.;;**c) Đúng**: $x = \tfrac12 \in \mathbb{Q}$ nên $C$ đúng, $\overline{C}$ sai.;;**d) Sai**: $n^2$ chia 3 dư 0 hoặc 1 nên $n^2 + 1$ không chia hết cho 3; $D$ đúng, $\overline{D}$ sai.
3|Đ Đ Đ S|**a) Đúng**. **b) Đúng**. **c) Đúng**.;;**d) Sai**: $(A \setminus B) \cup (A \setminus C) = \{1; 5; 7; 9\}$ có 4 phần tử.
4|Đ Đ S S|**a) Đúng**. **b) Đúng**: $A \cup B = \{1; 2; 4; 5; 7; 8; 9\}$.;;**c) Sai**: $A \setminus B = \{1; 5\}$.;;**d) Sai**: $B \setminus A = \{2; 7; 9\}$.
""", "Đáp án nhanh – Đề 2, Phần 2")
o += "### Phần 3. Trả lời ngắn\n\n" + tln(r"""
1|2|a) đúng; b) sai (số 0); c) đúng.
2|4|$B$ phải chứa 3 và $B \subset \{1; 2; 3\}$: $B = \{3\} \cup Y$, $Y \subset \{1; 2\}$ — có 4 tập.
3|2|$A \cap B = (-2; -1]$ (a sai); $A \setminus B = (-\infty; -2]$ (b sai); $A \cup B = (-\infty; 4]$ (c đúng); $B \setminus A = (-1; 4]$ (d đúng). Có 2 mệnh đề đúng.
4|12|Thích ít nhất một môn: $36 - 10 = 26$; cả hai: $20 + 14 - 26 = 8$; thích bóng rổ mà không thích bóng bàn: $20 - 8 = 12$.
5|12|$46 - 34 = 12$ cửa hàng.
6|10|$55 + 65 - 30 = 90$ người thêm đường hoặc sữa; $100 - 90 = 10$.
""", "Đáp án nhanh – Đề 2, Phần 3")
open(sys.argv[1], "w", encoding="utf-8").write(o)
