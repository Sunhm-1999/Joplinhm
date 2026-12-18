# softmax\-2

第一节

![image\.png](图片和附件/image%201.png)

第二节

![image\.png](图片和附件/image%209.png)

第三节

![image\.png](图片和附件/image%2014.png)

第四节

![image\.png](图片和附件/image%2017.png)

![image\.png](图片和附件/image%205.png)

第五节

![image\.png](图片和附件/image%2010.png)

第六节

![image\.png](图片和附件/image%203.png)

第七节


![image\.png](图片和附件/image%2011.png)

第八节

![image\.png](图片和附件/image.png)

第九节


![image\.png](图片和附件/image%2016.png)

第十节


![image\.png](图片和附件/image%2015.png)

```Python
# 基线：数值试探。把一个分数挪一点点，看损失变多少，再和公式「预测减答案」比。
import numpy as np

LABELS = ["账单", "故障", "建议"]
z = np.array([1.0, 2.0, -1.0])     # 替身分类器给一封工单的三个分数
y = 0                              # 正确答案：账单

def softmax(z):
    e = np.exp(z - z.max())        # 先减最大值，和第 1 章一样
    return e / e.sum()

def loss(z, y):
    return -np.log(softmax(z)[y])  # 交叉熵：正确答案概率的负对数

p = softmax(z)
print("概率:", " ".join(f"{LABELS[i]} {p[i]:.4f}" for i in range(3)))
print(f"损失 L = {loss(z, y):.4f}")

h = 1e-5                           # 试探的步长：把一个分数挪 0.00001
print("\n分数    数值试探      p - 答案     差")
nums = []
for i in range(3):
    up, dn = z.copy(), z.copy()
    up[i] += h
    dn[i] -= h
    num = (loss(up, y) - loss(dn, y)) / (2 * h)
    nums.append(num)
    formula = p[i] - (1.0 if i == y else 0.0)
    print(f"{LABELS[i]}  {num:>10.6f}  {formula:>10.6f}  {abs(num - formula):.1e}")
print(f"三个数值坡度加起来 = {sum(nums):.1e}")

# 换 2000 组随机的分数和答案（10 个类），看最大的误差
rng = np.random.default_rng(0)
worst = 0.0
for _ in range(2000):
    zz = rng.normal(0, 3, 10)
    yy = int(rng.integers(10))
    pp = softmax(zz)
    for i in range(10):
        up, dn = zz.copy(), zz.copy()
        up[i] += h
        dn[i] -= h
        num = (loss(up, yy) - loss(dn, yy)) / (2 * h)
        worst = max(worst, abs(num - (pp[i] - (i == yy))))
print(f"\n2000 组随机分数 x 10 个类，数值试探和公式最大差 {worst:.1e}")
```

![image\.png](图片和附件/image%202.png)

第十一节

![image\.png](图片和附件/image%207.png)

```Python
# 变体 1：越有把握地猜错。只改损失：交叉熵 vs 平方误差，看谁对正确答案的分数「坡度」更大。
import numpy as np

def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()

def ce(z, y):
    return -np.log(softmax(z)[y])

def mse(z, y):                      # 平方误差：概率和答案(独热)逐项相减再平方
    t = np.zeros(len(z)); t[y] = 1.0
    return float(((softmax(z) - t) ** 2).sum())

def slope(f, z, y, k, h=1e-6):      # 数值试探：第 k 个分数的坡度
    up, dn = z.copy(), z.copy()
    up[k] += h
    dn[k] -= h
    return (f(up, y) - f(dn, y)) / (2 * h)

y = 0                               # 正确答案是第 0 类，它的分数固定为 0
print("错误类分数 s | 正确答案概率 | 交叉熵 | 交叉熵坡度 | 平方误差 | 平方误差坡度")
for s in [0, 2, 4, 6, 8, 10, 12]:
    z = np.array([0.0, float(s), 0.0])   # 第 1 类越来越有把握，答案却是第 0 类
    p = softmax(z)
    print(f"{s:>8}     | {p[0]:>11.6f}  | {ce(z, y):>6.3f} | {slope(ce, z, y, 0):>10.4f} "
          f"| {mse(z, y):>7.4f}  | {slope(mse, z, y, 0):>11.6f}")
```

![image\.png](图片和附件/image%2013.png)

第十二节


![image\.png](图片和附件/image%2019.png)

```Python
# 变体 2：一批工单里谁说了算。5 封工单，4 封判得不错，1 封自信地判错。
import numpy as np

def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()

Z = np.array([[3.0, 0, 0],      # 答案 账单，判得很准
              [0, 2.5, 0],      # 答案 故障，判得很准
              [0, 0, 2.0],      # 答案 建议，判得挺准
              [2.0, 1.0, 0],    # 答案 账单，判对但没把握
              [4.0, 0, 0]])     # 答案 故障，却自信地判成了账单
Y = np.array([0, 1, 2, 0, 1])

def report(Z, Y, tag):
    P = np.array([softmax(z) for z in Z])
    L = -np.log(P[np.arange(len(Y)), Y])
    acc = (P.argmax(1) == Y).mean()
    G = P.copy(); G[np.arange(len(Y)), Y] -= 1      # 每封的坡度：预测减答案
    g = np.linalg.norm(G, axis=1) / len(Y)           # 平均损失里，每封贡献的坡度长度
    print(f"[{tag}] 准确率 {acc:.2f}，平均交叉熵 {L.mean():.4f}")
    print("  每封的损失:", " ".join(f"{v:.3f}" for v in L))
    print(f"  最后一封占总损失 {L[-1] / L.sum():.1%}，占总坡度长度 {g[-1] / g.sum():.1%}")

report(Z, Y, "原样")
Z2 = Z.copy()
Z2[4] = [1.0, 0.5, 0]        # 最后一封仍然判错，只是没那么自信了
report(Z2, Y, "没那么自信")
Z3 = Z.copy()
Z3[4] = [0, 4.0, 0]          # 最后一封改判对了
report(Z3, Y, "判对了")
```

![image\.png](图片和附件/image%206.png)

第十三节

![image\.png](图片和附件/image%2018.png)

![image\.png](图片和附件/image%2012.png)

第十四节

![image\.png](图片和附件/image%204.png)

第十五节


![image\.png](图片和附件/image%208.png)



