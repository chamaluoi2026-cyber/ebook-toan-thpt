from fractions import Fraction as F
import itertools
def vertices(cons):
    # cons: list of (a,b,c) meaning a x + b y <= c
    V=[]
    for (a1,b1,c1),(a2,b2,c2) in itertools.combinations(cons,2):
        a1,b1,c1,a2,b2,c2=[F(str(v)) for v in (a1,b1,c1,a2,b2,c2)]
        d=a1*b2-a2*b1
        if d==0: continue
        x=(c1*b2-c2*b1)/d; y=(a1*c2-a2*c1)/d
        if all(F(str(a))*x+F(str(b))*y<=F(str(c)) for a,b,c in cons) and (x,y) not in V: V.append((x,y))
    return V
def opt(cons,f):
    V=vertices(cons); vals=[(f(x,y),(x,y)) for x,y in V]
    return V, max(vals), min(vals)
