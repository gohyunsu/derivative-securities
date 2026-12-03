# 10. 연속시간 주가과정과 옵션가격의 기본 PDE

이항모형의 시간 간격을 줄여 주가의 움직임을 연속시간 과정으로 나타낸다. 확률미적분으로 옵션의 변화를 계산한 뒤, 델타 헤지와 무차익 원리로 가격방정식을 얻는다.

## 슬라이드 01 · 이항나무에서 연속시간으로

이항나무에서는 한 단계마다 주식 수량을 바꿔 옵션을 복제했다. 이제 주가가 연속해서 움직이고 그에 맞춰 거래 수량도 계속 바꿀 수 있는 시장을 생각하자. Brownian motion은 주가의 충격을, Itô 공식은 그 충격을 받은 옵션가격의 변화를 나타낸다.

## 슬라이드 02 · 무작위 충격을 시간에 걸쳐 더하기

짧은 구간마다 독립적인 충격을 더하면 경로가 만들어진다. 시간 변화에 비례하는 항은 구간을 합치면 전체 기간에 비례한다. 확률 충격은 각 구간에서 $\sqrt{\Delta t}$ 크기여서 한 번의 충격은 작아지지만, 분산은 $\Delta t$씩 쌓여 전체 기간에 걸친 불확실성이 남는다.

## 슬라이드 03 · Wiener process의 증가분

표준 Brownian motion $W_t$의 길이 $\Delta t$인 증가분은 $\Delta W_t=\varepsilon_t\sqrt{\Delta t}$, $\varepsilon_t\sim N(0,1)$이다. 서로 겹치지 않는 구간의 증가분은 독립이므로 $E[\Delta W_t]=0$, $\operatorname{Var}(\Delta W_t)=\Delta t$이고 $W_T-W_0\sim N(0,T)$다. $T$를 $N$개로 나누면

$$
W_T-W_0=\sum_{i=1}^{N}\varepsilon_i\sqrt{\Delta t},\qquad
\operatorname{Var}(W_T-W_0)=N\Delta t=T.
$$

옵션처럼 휘어진 가격함수에서는 충격의 제곱도 가치에 영향을 준다. 이 제곱항이 시간 간격을 줄였을 때 얼마나 남는지 계산하자.

같은 길이의 $n$개 구간에서 $A_n=\sum_{i=1}^n(\Delta W_i)^2$라 두자. 표준정규변수는 제곱의 평균이 1이고 네제곱의 평균이 3이므로, 각 제곱 증가분의 평균은 $\Delta t$, 분산은 $3(\Delta t)^2-(\Delta t)^2=2(\Delta t)^2$다. 증가분이 독립이므로

$$
E[A_n]=T,\qquad
\operatorname{Var}(A_n)=2n(T/n)^2=\frac{2T^2}{n}\longrightarrow0.
$$

제곱합의 평균은 $T$이고 분산은 0으로 줄어든다. 이렇게 제곱변동이 전체 시간 길이로 수렴한다는 관계를 $(dW_t)^2=dt$로 쓴다.

## 슬라이드 04 · 경로 그림과 불확실성의 폭

Brownian motion의 한 경로는 위아래로 불규칙하게 움직인다. 각 고정된 시각 $t$에서 $W_t-W_0$의 표준편차는 $\sqrt t$이므로 정규분포의 대략 95% 범위는 $W_0\pm1.96\sqrt t$다. 그래프의 경계는 **각 시각의 분포를 나타내는 범위**이며, 한 경로가 모든 시각에 계속 그 안에 머문다는 95% 보장은 아니다. 시간을 촘촘히 나눌수록 개별 변화는 작아져도 경로의 거친 움직임은 남는다.

## 슬라이드 05 · drift와 diffusion

상수 $a,b$를 둔 일반화된 과정 $dX_t=a\,dt+b\,dW_t$는

$$
X_T=X_0+aT+b(W_T-W_0),\qquad
X_T\sim N(X_0+aT,b^2T)
$$

를 만족한다. $a$는 시간당 평균 변화인 **drift**, $b$는 충격에 대한 민감도인 **diffusion**이다. 두 계수가 현재 상태와 시간에 따라 달라지면 $dX_t=a(X_t,t)dt+b(X_t,t)dW_t$인 Itô 과정이 된다. 이때는 상수계수의 정규분포 결과를 일반적으로 그대로 쓰지 않는다.

## 슬라이드 06 · GBM과 Itô 공식

주가가 양수로 남고 충격의 크기가 현재 주가에 비례하도록

$$
dS_t=\mu S_t\,dt+\sigma S_t\,dW_t
$$

라고 두는 것이 기하브라운운동(GBM)이다. $dS_t/S_t$의 순간 평균은 $\mu dt$, 순간 분산은 $\sigma^2dt$다. 충분히 매끄러운 가격함수 $G(S,t)$를 두 변수에 대해 Taylor 전개하면

$$
\Delta G\approx G_t\Delta t+G_S\Delta S
+\tfrac12G_{SS}(\Delta S)^2
+G_{tS}\Delta t\Delta S+\tfrac12G_{tt}(\Delta t)^2.
$$

확률 충격에 따른 $\Delta S$의 크기는 $\sqrt{\Delta t}$ 정도이므로 $(\Delta S)^2$는 $\Delta t$와 같은 차수다. 반면 교차항과 시간 제곱항은 각각 $(\Delta t)^{3/2}$, $(\Delta t)^2$ 차수여서 극한에서 사라진다. 구체적으로

$$
\begin{aligned}
(dS)^2&=\mu^2S^2(dt)^2+2\mu\sigma S^2dt\,dW
+\sigma^2S^2(dW)^2\\
&=\sigma^2S^2dt.
\end{aligned}
$$

이를 전개식에 넣고 $dt$항과 $dW$항을 모으면 Itô 공식을 얻는다.

$$
dG=\left(G_t+\mu S_tG_S+\tfrac12\sigma^2S_t^2G_{SS}\right)dt
+\sigma S_tG_S\,dW_t.
$$

평균이 0인 작은 주가 충격도 제곱하면 양수다. 따라서 볼록한 옵션에서는 상승과 하락의 효과가 단순히 상쇄되지 않고, $\tfrac12\sigma^2S^2G_{SS}$라는 **곡률의 평균 효과**가 시간당 가격변화에 남는다.

## 슬라이드 07 · 로그주가의 분포와 평균

$G(S)=\ln S$에 Itô 공식을 적용하면 $G_S=1/S$, $G_{SS}=-1/S^2$이므로

$$
d\ln S_t=(\mu-\tfrac12\sigma^2)dt+\sigma dW_t.
$$

상수 $\mu,\sigma$ 아래에서 양변을 0부터 $T$까지 적분하면

$$
\ln(S_T/S_0)=(\mu-\tfrac12\sigma^2)T+\sigma(W_T-W_0).
$$

따라서 로그수익률은 $N((\mu-\sigma^2/2)T,\sigma^2T)$를 따른다. 정규변수 $X\sim N(m,v^2)$에 대해 $E[e^{aX}]=e^{am+a^2v^2/2}$이므로

$$
\begin{aligned}
E[S_T]&=S_0e^{(\mu-\sigma^2/2)T+\sigma^2T/2},\\
E[S_T^2]&=S_0^2e^{2(\mu-\sigma^2/2)T+2\sigma^2T}
=S_0^2e^{2\mu T+\sigma^2T}.
\end{aligned}
$$

분산은 $E[S_T^2]-E[S_T]^2$이므로

$$
E[S_T]=S_0e^{\mu T},\qquad
\operatorname{Var}(S_T)=S_0^2e^{2\mu T}(e^{\sigma^2T}-1).
$$

$\mu-\sigma^2/2$는 **단위시간당 평균 로그수익률**, $\mu$는 **주가 수준의 기대성장률**이다. 둘의 차이는 지수함수의 볼록성과 확률적 변동에서 생긴다.

## 슬라이드 08 · 로그정규분포 수치 검산

$S_0=50$, $\mu=0.12$, $\sigma=0.30$, $T=0.25$라면 $E[S_T]=50e^{0.03}\approx51.52$다. 분산은 $51.52^2(e^{0.09(0.25)}-1)\approx60.41$이고 표준편차는 약 7.77이다. 주가는 0 아래로 가지 않고 큰 상승은 가능한 **오른쪽 꼬리가 긴 분포**다. 정규분포를 주가 수준에 직접 두면 음의 주가가 가능한 모형이 되므로, 여기서는 로그주가에 정규성을 둔다.

## 슬라이드 09 · 확률과정에서 가격방정식으로

[이항모형](09.html#s07)에서는 상승과 하락의 지급액 차이를 주식 수량으로 맞췄다. 연속시간에는 옵션과 주식에 같은 순간 충격이 들어오므로, 그 충격에 대한 민감도를 맞춘다. 주식을 함께 거래해 가격위험을 없애면 남은 수익은 같은 자금을 예금하거나 빌릴 때의 금리로 설명할 수 있어야 한다.

## 슬라이드 10 · 옵션과 주식의 공통 충격

옵션을 $C(S_t,t)$라 하고 충분히 매끄럽다고 가정한다. Itô 공식에 따라

$$
dC=(C_t+\mu S C_S+\tfrac12\sigma^2S^2C_{SS})dt
+\sigma S C_S\,dW_t.
$$

옵션을 복제할 포트폴리오를 **주식 $\delta_t$주와 현금계정 잔액 $B_t$**로 구성하자. 총가치는 $V_t=\delta_tS_t+B_t$이며 $B_t<0$이면 차입이다. 배당·거래비용 없이 같은 금리 $r$로 예금과 차입을 할 수 있다고 가정한다.

$$
dV_t=\delta_t\,dS_t+rB_t\,dt.
$$

주식을 더 살 때는 예금을 꺼내거나 차입하고, 팔 때는 그 돈을 현금계정에 넣는다. 외부에서 돈을 보태지 않는 이 **자기금융 조건** 때문에 재조정 대금은 주식과 현금 사이에서 상쇄된다. 총가치는 수량 조정 직전의 보유 주식에서 생긴 손익과 현금계정의 이자만큼 바뀐다.

옵션과 포트폴리오의 $dW_t$ 계수를 맞추면 $\delta_t\sigma S=\sigma SC_S$이므로 $\delta_t=C_S$다. 그 시점에 옵션 하나와 복제 거래의 가치가 같도록 $B_t=C-SC_S$를 둔다. **델타만큼의 주식을 보유하고, 옵션가격과 주식 매입비의 차액을 예금하거나 차입한다.** [MIT의 확률미적분·복제가격 강의](https://www.ocw.mit.edu/courses/15-450-analytics-of-finance-fall-2010/0d1260b891a96241316d883d4f5bfaec_MIT15_450F10_lec02.pdf).

## 슬라이드 11 · 공통 충격에 대한 위험보상

옵션의 순간 평균 가격변화를 $a_Cdt$, 충격항을 $b_CdW_t$라 쓰자. Itô 공식의 두 계수는 다음과 같다.

$$
\begin{aligned}
a_C&=C_t+\mu SC_S+\tfrac12\sigma^2S^2C_{SS},\\
b_C&=\sigma SC_S.
\end{aligned}
$$

옵션을 매수하고 그와 같은 가치의 주식·현금 포트폴리오를 매도하자. 처음 순비용은 0이고, 두 거래의 공통 충격도 상쇄된다. 주식 수량을 연속해서 조정할 수 있는 모형에서 남은 $dt$ 항이 0이 아니면, 이 거래나 반대 거래로 위험 없이 이익을 얻을 수 있다. 따라서 $a_C=\delta\mu S+r(C-\delta S)$다. 양변에서 $rC$를 빼면 $a_C-rC=\delta S(\mu-r)$다. 이를 $b_C=\delta\sigma S$로 나누면

$$
\frac{a_C-rC}{b_C}=\frac{\mu-r}{\sigma}.
$$

이 비율은 $b_C\ne0$일 때 충격 노출 한 단위당 기대초과수익을 나타낸다. 주가와 반대로 움직이는 풋에서는 $b_C<0$이므로 표준편차 $|b_C|$를 쓰는 Sharpe ratio와 부호가 달라진다.

## 슬라이드 12 · Black–Scholes 기본 PDE

앞에서 정한 $\delta=C_S$, $B=C-SC_S$를 자기금융 식에 대입하면

$$
dV=[\mu SC_S+r(C-SC_S)]dt+\sigma SC_SdW.
$$

충격항을 맞춘 두 거래의 $dt$ 계수를 [무차익 조건](#s11)에 따라 같게 놓는다.

$$
\begin{aligned}
C_t+\mu SC_S+\tfrac12\sigma^2S^2C_{SS}
&=\mu SC_S+r(C-SC_S),\\
C_t+\tfrac12\sigma^2S^2C_{SS}
&=rC-rSC_S.
\end{aligned}
$$

두 거래가 같은 수량의 주식을 보유한 것과 같은 노출을 가지므로 $\mu SC_S$가 양변에서 소거된다. 항을 왼쪽으로 모으면

$$
\boxed{C_t+\tfrac12\sigma^2S^2C_{SS}+rSC_S-rC=0.}
$$

이 식을 $C_t+\tfrac12\sigma^2S^2C_{SS}=r(C-SC_S)$로 보면, 시간 경과와 곡률이 만드는 가격변화의 합은 복제에 쓰인 현금계정의 이자와 같다.

## 슬라이드 13 · 위험중립가격과 PDE의 연결

[이항모형의 위험중립 가중치](09.html#s08)는 주식의 기대 성장배수를 채권의 성장배수와 맞췄다. 연속시간에서도 할인한 주가의 기댓값이 그대로 유지되도록, 무배당 주식의 위험중립 과정에 $dS_t=rS_tdt+\sigma S_tdW_t^Q$를 쓴다. 이 가중치는 만기 상태의 지급액을 가격으로 바꾸는 데 쓰인다.

옵션에도 같은 할인을 적용하자. $e^{-rt}$는 시간에 따라 $-re^{-rt}dt$만큼 변한다. 여기에 $Q$ 아래 옵션가격의 Itô 전개를 곱의 미분법으로 합치면

$$
\begin{aligned}
d(e^{-rt}C)&=e^{-rt}[C_t+rSC_S
+\tfrac12\sigma^2S^2C_{SS}-rC]dt\\
&\quad+e^{-rt}\sigma SC_SdW_t^Q.
\end{aligned}
$$

대괄호는 PDE에 의해 0이다. 남은 확률적 적분의 계수는 매 시점에 이미 아는 정보로 정한다. 유한 만기의 GBM에서 주가의 이차 모멘트가 유한하고 콜·풋의 델타가 유계이므로 $E^Q[\int_t^T(e^{-ru}\sigma S_uC_S)^2du]<\infty$다. 따라서 $t$에서 $T$까지 적분한 확률항의 조건부 기댓값은 0이다.

$$
E_t^Q[e^{-rT}C(S_T,T)]-e^{-rt}C(S_t,t)=0.
$$

만기조건 $C(S_T,T)=H(S_T)$를 대입하고 $e^{rt}$를 곱하면 $C(S_t,t)=e^{-r(T-t)}E_t^Q[H(S_T)]$다. 할인한 복제 포트폴리오가 위험중립 평균에서 성장하지 않으므로, 오늘 가치는 만기 지급액의 할인기댓값이 된다. [MIT의 무차익 가격 강의](https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/pages/video-lectures-and-slides/options/).

## 슬라이드 14 · 선도가치로 PDE를 검산하기

만기 $T$에 $S_T-K$를 받는 무배당 주식 선도 매수의 시점 $t$ 가치는 $f(S,t)=S-Ke^{-r(T-t)}$다. $f_S=1$, $f_{SS}=0$, $f_t=-rKe^{-r(T-t)}$를 대입하면

$$
f_t+\tfrac12\sigma^2S^2f_{SS}+rSf_S-rf
=-rKe^{-r(T-t)}+rS-r(S-Ke^{-r(T-t)})=0.
$$

선도는 주식 1주와 만기 $K$를 갚을 채무로 복제되므로, 같은 기초자산에 대한 가격방정식을 만족한다.

## 슬라이드 15 · 해를 얻으려면 만기조건이 필요하다

기본 PDE만으로는 계약을 정할 수 없다. 유럽형 콜에는 $C(S,T)=(S-K)^+$, 풋에는 $P(S,T)=(K-S)^+$를 준다. 배당, 조기행사, 장벽 같은 계약 조건이 달라지면 과정과 경계조건도 바뀐다. 다음 장은 콜의 만기 지급액을 위험중립 로그정규분포에 적분해 닫힌 형태의 Black–Scholes 가격을 얻는다.
