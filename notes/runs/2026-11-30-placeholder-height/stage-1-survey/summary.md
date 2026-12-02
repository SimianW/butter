# Stage 1 survey

Native ChatGPT, lab 2, send guard on. Heights are non-wide block border boxes in CSS px. Turn counts include turns without an answer root.

| Run | Fixture | Turns | Answer roots | Non-wide blocks | Wide blocks | Mean | Median | p10 | p90 | Most common heights (share) | Root width |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| ats12 | ats12 | 12/12 | 12 | 746 | 8 | 38.8 | 26.0 | 26.0 | 56.5 | 26px 49.2%, 56.22px 16.9%, 28px 7.1%, 26.22px 5.6%, 1px 3.6% | 768.0 |
| rest | math9 | 9/9 | 9 | 5610 | 22 | 41.6 | 26.2 | 26.0 | 71.6 | 26px 44.1%, 56.22px 15.1%, 1px 4.9%, 26.22px 4.8%, 28px 3.7% | 768.0 |
| rest | math12 | 12/12 | 12 | 6453 | 31 | 42.3 | 26.2 | 26.0 | 75.7 | 26px 44.9%, 56.22px 13.0%, 26.22px 4.7%, 1px 4.7%, 28px 4.3% | 768.0 |
| rest | demo-en12 | 12/12 | 12 | 2324 | 21 | 42.2 | 26.2 | 26.0 | 78.5 | 26px 39.6%, 56.22px 9.8%, 26.22px 8.3%, 28px 6.1%, 52px 4.6% | 768.0 |
| ats12-b | ats12 | 12/12 | 12 | 746 | 8 | 38.8 | 26.0 | 26.0 | 56.5 | 26px 49.2%, 56.22px 16.9%, 28px 7.1%, 26.22px 5.6%, 1px 3.6% | 768.0 |
| narrow | ats12 | 12/12 | 12 | 746 | 8 | 40.4 | 26.2 | 26.0 | 60.3 | 26px 45.3%, 56.22px 16.9%, 28px 7.0%, 52px 6.2%, 26.22px 4.7% | 599.0 |
| narrow | math9 | 9/9 | 9 | 5610 | 22 | 42.0 | 26.2 | 26.0 | 71.8 | 26px 43.3%, 56.22px 15.1%, 1px 4.9%, 26.22px 4.6%, 28px 3.7% | 599.0 |

## Verdicts

```text
PASS collected ats12
PASS collected math9
PASS collected math12
PASS collected demo-en12
PASS collected ats12
PASS collected ats12
PASS collected math9
```

REPORT math12: 10 turns missing after the sweep down, wheeling back up

## Survey JSON

| Run | Bytes | Copy |
|---|---:|---|
| ph131-ats12 | 132145 | [survey-ph131-ats12.json](survey-ph131-ats12.json) |
| ph131-rest | 2493438 | Local captures only (600 kB limit) |
| ph131-ats12-b | 132147 | [survey-ph131-ats12-b.json](survey-ph131-ats12-b.json) |
| ph131-narrow | 1102356 | Local captures only (600 kB limit) |

## ats12 repeat

Shared turn ordinals 12. First only 0. Repeat only 0. Shared turns with different root counts 0. Shared turns with different block counts 0.

First run 754 blocks. Repeat 754 blocks. Matched by turn, root and block index 754. First only 0. Repeat only 0. Different tags 0. Identical heights 754. Heights within 1 px 754. Heights more than 1 px apart 0. Maximum difference 0 px.

## Narrow run

Requested viewport width 1,000 px.

- ats12 root widths 768 → 599 px.
- math9 root widths 768 → 599 px.

## Default-width simulation

### 1500 px rendered

```text
REPORT settings RENDERED_PX 1500 MIN_SAMPLE 8 answers-with-held 40 blocks-surveyed 15133
REPORT rendered-per-answer median 28.5 min 19 max 34
REPORT rule fixed 120: n 40 median 2.307 p10 1.782 p90 2.453 min 1.138 max 2.523 within15 2.5% within30 2.5% block-error 79.3px
REPORT rule fixed 60.5: n 40 median 1.316 p10 1.191 p90 1.370 min 1.039 max 1.403 within15 10.0% within30 42.5% block-error 27.3px
REPORT rule fixed 41.5: n 40 median 0.990 p10 0.939 p90 1.033 min 0.880 max 1.084 within15 100.0% within30 100.0% block-error 21.2px
REPORT rule adaptive: n 40 median 0.996 p10 0.889 p90 1.094 min 0.849 max 1.257 within15 90.0% within30 100.0% block-error 21.4px
REPORT rule adaptive fb 41.5: n 40 median 0.996 p10 0.889 p90 1.094 min 0.849 max 1.257 within15 90.0% within30 100.0% block-error 21.4px
REPORT rule oracle: n 40 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0% block-error 21.3px
REPORT best-fixed 41.5 median|log ratio| 0.0206
REPORT collision candidates hit 40 of 193: 26=44.0% 28=4.5% 32=2.4% 42=0.1% 52=1.3% 56.5=1.0% 58.5=0.0% 60.5=0.0% 61=0.1% 61.5=0.3% 62=0.0% 63.5=0.0% 64=0.1% 64.5=1.8% 65=0.0% 65.5=0.2% 68=0.0% 68.5=0.0% 72.5=0.0% 74.5=0.0% 76.5=0.0% 78=0.2% 78.5=0.0% 79=0.0% 79.5=0.0% 80=0.0% 81.5=0.0% 84=0.6% 85=0.0% 88.5=0.0% 90=0.0% 93.5=0.0% 94=0.0% 96=0.0% 99.5=0.0% 103=0.0% 104=0.1% 104.5=0.0% 107.5=0.0% 114.5=0.0%
REPORT collision 120: 0.0%
REPORT collision 60.5: 0.0%
REPORT collision 41.5: 0.0%
```

<details>
<summary>Per-fixture split</summary>

```text
REPORT fixture ats12 best-fixed 36.5 median|log ratio| 0.0146
REPORT fixture ats12 rule fixed 120: n 8 median 1.812 p10 1.307 p90 2.251 min 1.138 max 2.439 within15 12.5% within30 12.5%
REPORT fixture ats12 rule fixed 60.5: n 8 median 1.217 p10 1.041 p90 1.364 min 1.039 max 1.403 within15 37.5% within30 75.0%
REPORT fixture ats12 rule fixed 41.5: n 8 median 1.027 p10 0.936 p90 1.076 min 0.930 max 1.084 within15 100.0% within30 100.0%
REPORT fixture ats12 rule adaptive: n 8 median 0.989 p10 0.895 p90 1.029 min 0.890 max 1.034 within15 100.0% within30 100.0%
REPORT fixture ats12 rule adaptive fb 41.5: n 8 median 0.989 p10 0.895 p90 1.029 min 0.890 max 1.034 within15 100.0% within30 100.0%
REPORT fixture ats12 rule oracle: n 8 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture math9 best-fixed 42 median|log ratio| 0.0070
REPORT fixture math9 rule fixed 120: n 9 median 2.394 p10 2.347 p90 2.480 min 2.329 max 2.483 within15 0.0% within30 0.0%
REPORT fixture math9 rule fixed 60.5: n 9 median 1.330 p10 1.315 p90 1.375 min 1.307 max 1.379 within15 0.0% within30 0.0%
REPORT fixture math9 rule fixed 41.5: n 9 median 0.990 p10 0.984 p90 1.022 min 0.981 max 1.026 within15 100.0% within30 100.0%
REPORT fixture math9 rule adaptive: n 9 median 1.015 p10 0.894 p90 1.099 min 0.878 max 1.133 within15 100.0% within30 100.0%
REPORT fixture math9 rule adaptive fb 41.5: n 9 median 1.015 p10 0.894 p90 1.099 min 0.878 max 1.133 within15 100.0% within30 100.0%
REPORT fixture math9 rule oracle: n 9 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture math12 best-fixed 43 median|log ratio| 0.0166
REPORT fixture math12 rule fixed 120: n 11 median 2.363 p10 2.168 p90 2.471 min 2.002 max 2.523 within15 0.0% within30 0.0%
REPORT fixture math12 rule fixed 60.5: n 11 median 1.319 p10 1.220 p90 1.369 min 1.218 max 1.393 within15 0.0% within30 36.4%
REPORT fixture math12 rule fixed 41.5: n 11 median 0.985 p10 0.935 p90 1.017 min 0.918 max 1.032 within15 100.0% within30 100.0%
REPORT fixture math12 rule adaptive: n 11 median 0.967 p10 0.855 p90 1.214 min 0.849 max 1.257 within15 72.7% within30 100.0%
REPORT fixture math12 rule adaptive fb 41.5: n 11 median 0.967 p10 0.855 p90 1.214 min 0.849 max 1.257 within15 72.7% within30 100.0%
REPORT fixture math12 rule oracle: n 11 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture demo-en12 best-fixed 40.5 median|log ratio| 0.0159
REPORT fixture demo-en12 rule fixed 120: n 12 median 2.155 p10 2.009 p90 2.336 min 1.783 max 2.362 within15 0.0% within30 0.0%
REPORT fixture demo-en12 rule fixed 60.5: n 12 median 1.279 p10 1.202 p90 1.341 min 1.098 max 1.343 within15 8.3% within30 58.3%
REPORT fixture demo-en12 rule fixed 41.5: n 12 median 0.999 p10 0.941 p90 1.023 min 0.880 max 1.026 within15 100.0% within30 100.0%
REPORT fixture demo-en12 rule adaptive: n 12 median 0.996 p10 0.932 p90 1.072 min 0.857 max 1.153 within15 91.7% within30 100.0%
REPORT fixture demo-en12 rule adaptive fb 41.5: n 12 median 0.996 p10 0.932 p90 1.072 min 0.857 max 1.153 within15 91.7% within30 100.0%
REPORT fixture demo-en12 rule oracle: n 12 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
```

</details>

### 2700 px rendered

```text
REPORT settings RENDERED_PX 2700 MIN_SAMPLE 8 answers-with-held 38 blocks-surveyed 15133
REPORT rendered-per-answer median 53 min 40 max 59
REPORT rule fixed 120: n 38 median 2.186 p10 1.643 p90 2.395 min 1.139 max 2.460 within15 2.6% within30 7.9% block-error 79.2px
REPORT rule fixed 60.5: n 38 median 1.289 p10 1.121 p90 1.346 min 1.007 max 1.376 within15 10.5% within30 65.8% block-error 27.4px
REPORT rule fixed 42: n 38 median 0.996 p10 0.950 p90 1.029 min 0.909 max 1.067 within15 100.0% within30 100.0% block-error 21.4px
REPORT rule adaptive: n 38 median 0.973 p10 0.903 p90 1.024 min 0.889 max 1.182 within15 97.4% within30 100.0% block-error 21.2px
REPORT rule adaptive fb 42: n 38 median 0.973 p10 0.903 p90 1.024 min 0.889 max 1.182 within15 97.4% within30 100.0% block-error 21.2px
REPORT rule oracle: n 38 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0% block-error 21.4px
REPORT best-fixed 42 median|log ratio| 0.0174
REPORT collision candidates hit 40 of 193: 26=44.0% 28=4.5% 32=2.4% 42=0.1% 52=1.3% 56.5=1.0% 58.5=0.0% 60.5=0.0% 61=0.1% 61.5=0.3% 62=0.0% 63.5=0.0% 64=0.1% 64.5=1.8% 65=0.0% 65.5=0.2% 68=0.0% 68.5=0.0% 72.5=0.0% 74.5=0.0% 76.5=0.0% 78=0.2% 78.5=0.0% 79=0.0% 79.5=0.0% 80=0.0% 81.5=0.0% 84=0.6% 85=0.0% 88.5=0.0% 90=0.0% 93.5=0.0% 94=0.0% 96=0.0% 99.5=0.0% 103=0.0% 104=0.1% 104.5=0.0% 107.5=0.0% 114.5=0.0%
REPORT collision 120: 0.0%
REPORT collision 60.5: 0.0%
REPORT collision 42: 0.1%
```

<details>
<summary>Per-fixture split</summary>

```text
REPORT fixture ats12 best-fixed 39 median|log ratio| 0.0226
REPORT fixture ats12 rule fixed 120: n 6 median 1.494 p10 1.159 p90 2.031 min 1.139 max 2.238 within15 16.7% within30 50.0%
REPORT fixture ats12 rule fixed 60.5: n 6 median 1.122 p10 1.019 p90 1.279 min 1.007 max 1.345 within15 50.0% within30 83.3%
REPORT fixture ats12 rule fixed 42: n 6 median 1.011 p10 0.953 p90 1.063 min 0.923 max 1.067 within15 100.0% within30 100.0%
REPORT fixture ats12 rule adaptive: n 6 median 0.983 p10 0.936 p90 1.004 min 0.903 max 1.005 within15 100.0% within30 100.0%
REPORT fixture ats12 rule adaptive fb 42: n 6 median 0.983 p10 0.936 p90 1.004 min 0.903 max 1.005 within15 100.0% within30 100.0%
REPORT fixture ats12 rule oracle: n 6 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture math9 best-fixed 42.5 median|log ratio| 0.0071
REPORT fixture math9 rule fixed 120: n 9 median 2.339 p10 2.266 p90 2.404 min 2.229 max 2.424 within15 0.0% within30 0.0%
REPORT fixture math9 rule fixed 60.5: n 9 median 1.316 p10 1.291 p90 1.351 min 1.277 max 1.359 within15 0.0% within30 33.3%
REPORT fixture math9 rule fixed 42: n 9 median 0.996 p10 0.986 p90 1.025 min 0.982 max 1.028 within15 100.0% within30 100.0%
REPORT fixture math9 rule adaptive: n 9 median 0.949 p10 0.892 p90 1.024 min 0.889 max 1.037 within15 100.0% within30 100.0%
REPORT fixture math9 rule adaptive fb 42: n 9 median 0.949 p10 0.892 p90 1.024 min 0.889 max 1.037 within15 100.0% within30 100.0%
REPORT fixture math9 rule oracle: n 9 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture math12 best-fixed 41.5 median|log ratio| 0.0208
REPORT fixture math12 rule fixed 120: n 11 median 2.318 p10 2.070 p90 2.424 min 1.828 max 2.460 within15 0.0% within30 0.0%
REPORT fixture math12 rule fixed 60.5: n 11 median 1.307 p10 1.199 p90 1.358 min 1.169 max 1.376 within15 0.0% within30 45.5%
REPORT fixture math12 rule fixed 42: n 11 median 0.993 p10 0.935 p90 1.026 min 0.929 max 1.039 within15 100.0% within30 100.0%
REPORT fixture math12 rule adaptive: n 11 median 0.962 p10 0.901 p90 1.033 min 0.895 max 1.182 within15 90.9% within30 100.0%
REPORT fixture math12 rule adaptive fb 42: n 11 median 0.962 p10 0.901 p90 1.033 min 0.895 max 1.182 within15 90.9% within30 100.0%
REPORT fixture math12 rule oracle: n 11 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture demo-en12 best-fixed 41 median|log ratio| 0.0171
REPORT fixture demo-en12 rule fixed 120: n 12 median 1.979 p10 1.793 p90 2.169 min 1.487 max 2.201 within15 0.0% within30 0.0%
REPORT fixture demo-en12 rule fixed 60.5: n 12 median 1.221 p10 1.157 p90 1.296 min 1.046 max 1.299 within15 8.3% within30 100.0%
REPORT fixture demo-en12 rule fixed 42: n 12 median 0.997 p10 0.957 p90 1.027 min 0.909 max 1.031 within15 100.0% within30 100.0%
REPORT fixture demo-en12 rule adaptive: n 12 median 0.988 p10 0.959 p90 1.015 min 0.916 max 1.045 within15 100.0% within30 100.0%
REPORT fixture demo-en12 rule adaptive fb 42: n 12 median 0.988 p10 0.959 p90 1.015 min 0.916 max 1.045 within15 100.0% within30 100.0%
REPORT fixture demo-en12 rule oracle: n 12 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
```

</details>

### 4000 px rendered

```text
REPORT settings RENDERED_PX 4000 MIN_SAMPLE 8 answers-with-held 35 blocks-surveyed 15133
REPORT rendered-per-answer median 78 min 65 max 87
REPORT rule fixed 120: n 35 median 2.078 p10 1.632 p90 2.343 min 1.239 max 2.388 within15 0.0% within30 5.7% block-error 79.1px
REPORT rule fixed 60.5: n 35 median 1.260 p10 1.123 p90 1.328 min 1.031 max 1.355 within15 14.3% within30 71.4% block-error 27.3px
REPORT rule fixed 42: n 35 median 0.994 p10 0.963 p90 1.026 min 0.933 max 1.059 within15 100.0% within30 100.0% block-error 21.5px
REPORT rule adaptive: n 35 median 0.969 p10 0.906 p90 1.014 min 0.885 max 1.076 within15 100.0% within30 100.0% block-error 21.0px
REPORT rule adaptive fb 42: n 35 median 0.969 p10 0.906 p90 1.014 min 0.885 max 1.076 within15 100.0% within30 100.0% block-error 21.0px
REPORT rule oracle: n 35 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0% block-error 21.5px
REPORT best-fixed 42 median|log ratio| 0.0175
REPORT collision candidates hit 40 of 193: 26=44.0% 28=4.5% 32=2.4% 42=0.1% 52=1.3% 56.5=1.0% 58.5=0.0% 60.5=0.0% 61=0.1% 61.5=0.3% 62=0.0% 63.5=0.0% 64=0.1% 64.5=1.8% 65=0.0% 65.5=0.2% 68=0.0% 68.5=0.0% 72.5=0.0% 74.5=0.0% 76.5=0.0% 78=0.2% 78.5=0.0% 79=0.0% 79.5=0.0% 80=0.0% 81.5=0.0% 84=0.6% 85=0.0% 88.5=0.0% 90=0.0% 93.5=0.0% 94=0.0% 96=0.0% 99.5=0.0% 103=0.0% 104=0.1% 104.5=0.0% 107.5=0.0% 114.5=0.0%
REPORT collision 120: 0.0%
REPORT collision 60.5: 0.0%
REPORT collision 42: 0.1%
```

<details>
<summary>Per-fixture split</summary>

```text
REPORT fixture ats12 best-fixed 37 median|log ratio| 0.0070
REPORT fixture ats12 rule fixed 120: n 3 median 1.535 p10 1.302 p90 1.931 min 1.244 max 2.029 within15 0.0% within30 33.3%
REPORT fixture ats12 rule fixed 60.5: n 3 median 1.123 p10 1.084 p90 1.256 min 1.074 max 1.289 within15 66.7% within30 100.0%
REPORT fixture ats12 rule fixed 42: n 3 median 1.021 p10 1.001 p90 1.052 min 0.996 max 1.059 within15 100.0% within30 100.0%
REPORT fixture ats12 rule adaptive: n 3 median 1.002 p10 0.970 p90 1.011 min 0.962 max 1.013 within15 100.0% within30 100.0%
REPORT fixture ats12 rule adaptive fb 42: n 3 median 1.002 p10 0.970 p90 1.011 min 0.962 max 1.013 within15 100.0% within30 100.0%
REPORT fixture ats12 rule oracle: n 3 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture math9 best-fixed 42.5 median|log ratio| 0.0105
REPORT fixture math9 rule fixed 120: n 9 median 2.280 p10 2.177 p90 2.343 min 2.115 max 2.358 within15 0.0% within30 0.0%
REPORT fixture math9 rule fixed 60.5: n 9 median 1.302 p10 1.264 p90 1.329 min 1.241 max 1.339 within15 0.0% within30 44.4%
REPORT fixture math9 rule fixed 42: n 9 median 0.994 p10 0.979 p90 1.019 min 0.970 max 1.022 within15 100.0% within30 100.0%
REPORT fixture math9 rule adaptive: n 9 median 0.923 p10 0.894 p90 0.984 min 0.885 max 0.997 within15 100.0% within30 100.0%
REPORT fixture math9 rule adaptive fb 42: n 9 median 0.923 p10 0.894 p90 0.984 min 0.885 max 0.997 within15 100.0% within30 100.0%
REPORT fixture math9 rule oracle: n 9 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture math12 best-fixed 43.5 median|log ratio| 0.0229
REPORT fixture math12 rule fixed 120: n 11 median 2.261 p10 1.972 p90 2.373 min 1.631 max 2.388 within15 0.0% within30 0.0%
REPORT fixture math12 rule fixed 60.5: n 11 median 1.290 p10 1.181 p90 1.347 min 1.123 max 1.355 within15 9.1% within30 54.5%
REPORT fixture math12 rule fixed 42: n 11 median 0.988 p10 0.935 p90 1.028 min 0.933 max 1.034 within15 100.0% within30 100.0%
REPORT fixture math12 rule adaptive: n 11 median 0.940 p10 0.919 p90 1.040 min 0.898 max 1.076 within15 100.0% within30 100.0%
REPORT fixture math12 rule adaptive fb 42: n 11 median 0.940 p10 0.919 p90 1.040 min 0.898 max 1.076 within15 100.0% within30 100.0%
REPORT fixture math12 rule oracle: n 11 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture demo-en12 best-fixed 40.5 median|log ratio| 0.0144
REPORT fixture demo-en12 rule fixed 120: n 12 median 1.839 p10 1.635 p90 2.003 min 1.239 max 2.066 within15 0.0% within30 8.3%
REPORT fixture demo-en12 rule fixed 60.5: n 12 median 1.184 p10 1.125 p90 1.259 min 1.031 max 1.264 within15 16.7% within30 100.0%
REPORT fixture demo-en12 rule fixed 42: n 12 median 1.003 p10 0.963 p90 1.020 min 0.961 max 1.031 within15 100.0% within30 100.0%
REPORT fixture demo-en12 rule adaptive: n 12 median 0.997 p10 0.967 p90 1.015 min 0.964 max 1.019 within15 100.0% within30 100.0%
REPORT fixture demo-en12 rule adaptive fb 42: n 12 median 0.997 p10 0.967 p90 1.015 min 0.964 max 1.019 within15 100.0% within30 100.0%
REPORT fixture demo-en12 rule oracle: n 12 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
```

</details>

## Narrow-width simulation

### 1500 px rendered

```text
REPORT settings RENDERED_PX 1500 MIN_SAMPLE 8 answers-with-held 17 blocks-surveyed 6356
REPORT rendered-per-answer median 28 min 24 max 34
REPORT rule fixed 120: n 17 median 2.341 p10 1.530 p90 2.447 min 1.106 max 2.472 within15 5.9% within30 5.9% block-error 79.6px
REPORT rule fixed 60.5: n 17 median 1.315 p10 1.077 p90 1.369 min 1.013 max 1.396 within15 17.6% within30 35.3% block-error 26.8px
REPORT rule fixed 42: n 17 median 0.996 p10 0.959 p90 1.046 min 0.921 max 1.074 within15 100.0% within30 100.0% block-error 20.9px
REPORT rule adaptive: n 17 median 1.002 p10 0.884 p90 1.123 min 0.874 max 1.174 within15 88.2% within30 100.0% block-error 21.4px
REPORT rule adaptive fb 42: n 17 median 1.002 p10 0.884 p90 1.123 min 0.874 max 1.174 within15 88.2% within30 100.0% block-error 21.4px
REPORT rule oracle: n 17 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0% block-error 20.9px
REPORT best-fixed 42 median|log ratio| 0.0176
REPORT collision candidates hit 29 of 193: 26=43.6% 28=4.1% 32=2.5% 42=0.1% 52=1.8% 56=0.0% 56.5=0.8% 58.5=0.0% 61=0.0% 61.5=0.3% 62=0.0% 63.5=0.0% 64=0.1% 64.5=1.7% 65.5=0.2% 68=0.1% 68.5=0.0% 72.5=0.0% 74.5=0.0% 76.5=0.0% 78=0.3% 80=0.0% 84=0.5% 85=0.1% 93.5=0.0% 94=0.0% 103=0.0% 104=0.1% 104.5=0.0%
REPORT collision 120: 0.0%
REPORT collision 60.5: 0.0%
REPORT collision 42: 0.1%
```

<details>
<summary>Per-fixture split</summary>

```text
REPORT fixture ats12@1000 best-fixed 38 median|log ratio| 0.0186
REPORT fixture ats12@1000 rule fixed 120: n 8 median 1.776 p10 1.284 p90 2.214 min 1.106 max 2.430 within15 12.5% within30 12.5%
REPORT fixture ats12@1000 rule fixed 60.5: n 8 median 1.196 p10 1.023 p90 1.341 min 1.013 max 1.396 within15 37.5% within30 75.0%
REPORT fixture ats12@1000 rule fixed 42: n 8 median 1.012 p10 0.923 p90 1.070 min 0.921 max 1.074 within15 100.0% within30 100.0%
REPORT fixture ats12@1000 rule adaptive: n 8 median 0.994 p10 0.885 p90 1.014 min 0.881 max 1.032 within15 100.0% within30 100.0%
REPORT fixture ats12@1000 rule adaptive fb 42: n 8 median 0.994 p10 0.885 p90 1.014 min 0.881 max 1.032 within15 100.0% within30 100.0%
REPORT fixture ats12@1000 rule oracle: n 8 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture math9@1000 best-fixed 42.5 median|log ratio| 0.0062
REPORT fixture math9@1000 rule fixed 120: n 9 median 2.380 p10 2.337 p90 2.465 min 2.318 max 2.472 within15 0.0% within30 0.0%
REPORT fixture math9@1000 rule fixed 60.5: n 9 median 1.323 p10 1.304 p90 1.368 min 1.302 max 1.373 within15 0.0% within30 0.0%
REPORT fixture math9@1000 rule fixed 42: n 9 median 0.994 p10 0.985 p90 1.026 min 0.983 max 1.031 within15 100.0% within30 100.0%
REPORT fixture math9@1000 rule adaptive: n 9 median 1.045 p10 0.920 p90 1.161 min 0.874 max 1.174 within15 77.8% within30 100.0%
REPORT fixture math9@1000 rule adaptive fb 42: n 9 median 1.045 p10 0.920 p90 1.161 min 0.874 max 1.174 within15 77.8% within30 100.0%
REPORT fixture math9@1000 rule oracle: n 9 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
```

</details>

### 2700 px rendered

```text
REPORT settings RENDERED_PX 2700 MIN_SAMPLE 8 answers-with-held 15 blocks-surveyed 6356
REPORT rendered-per-answer median 52 min 48 max 58
REPORT rule fixed 120: n 15 median 2.271 p10 1.226 p90 2.384 min 1.194 max 2.408 within15 0.0% within30 20.0% block-error 79.3px
REPORT rule fixed 60.5: n 15 median 1.293 p10 1.043 p90 1.343 min 0.996 max 1.351 within15 20.0% within30 53.3% block-error 26.8px
REPORT rule fixed 42.5: n 15 median 1.000 p10 0.984 p90 1.036 min 0.912 max 1.070 within15 100.0% within30 100.0% block-error 21.2px
REPORT rule adaptive: n 15 median 0.975 p10 0.906 p90 1.034 min 0.897 max 1.063 within15 100.0% within30 100.0% block-error 20.8px
REPORT rule adaptive fb 42.5: n 15 median 0.975 p10 0.906 p90 1.034 min 0.897 max 1.063 within15 100.0% within30 100.0% block-error 20.8px
REPORT rule oracle: n 15 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0% block-error 21.1px
REPORT best-fixed 42.5 median|log ratio| 0.0157
REPORT collision candidates hit 29 of 193: 26=43.6% 28=4.1% 32=2.5% 42=0.1% 52=1.8% 56=0.0% 56.5=0.8% 58.5=0.0% 61=0.0% 61.5=0.3% 62=0.0% 63.5=0.0% 64=0.1% 64.5=1.7% 65.5=0.2% 68=0.1% 68.5=0.0% 72.5=0.0% 74.5=0.0% 76.5=0.0% 78=0.3% 80=0.0% 84=0.5% 85=0.1% 93.5=0.0% 94=0.0% 103=0.0% 104=0.1% 104.5=0.0%
REPORT collision 120: 0.0%
REPORT collision 60.5: 0.0%
REPORT collision 42.5: 0.0%
```

<details>
<summary>Per-fixture split</summary>

```text
REPORT fixture ats12@1000 best-fixed 38 median|log ratio| 0.0188
REPORT fixture ats12@1000 rule fixed 120: n 6 median 1.482 p10 1.195 p90 2.018 min 1.194 max 2.233 within15 0.0% within30 50.0%
REPORT fixture ats12@1000 rule fixed 60.5: n 6 median 1.122 p10 1.014 p90 1.265 min 0.996 max 1.340 within15 50.0% within30 83.3%
REPORT fixture ats12@1000 rule fixed 42.5: n 6 median 1.009 p10 0.948 p90 1.054 min 0.912 max 1.070 within15 100.0% within30 100.0%
REPORT fixture ats12@1000 rule adaptive: n 6 median 0.981 p10 0.933 p90 1.010 min 0.897 max 1.010 within15 100.0% within30 100.0%
REPORT fixture ats12@1000 rule adaptive fb 42.5: n 6 median 0.981 p10 0.933 p90 1.010 min 0.897 max 1.010 within15 100.0% within30 100.0%
REPORT fixture ats12@1000 rule oracle: n 6 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture math9@1000 best-fixed 43 median|log ratio| 0.0085
REPORT fixture math9@1000 rule fixed 120: n 9 median 2.325 p10 2.261 p90 2.390 min 2.221 max 2.408 within15 0.0% within30 0.0%
REPORT fixture math9@1000 rule fixed 60.5: n 9 median 1.309 p10 1.284 p90 1.346 min 1.273 max 1.351 within15 0.0% within30 33.3%
REPORT fixture math9@1000 rule fixed 42.5: n 9 median 1.000 p10 0.987 p90 1.030 min 0.987 max 1.031 within15 100.0% within30 100.0%
REPORT fixture math9@1000 rule adaptive: n 9 median 0.966 p10 0.912 p90 1.053 min 0.900 max 1.063 within15 100.0% within30 100.0%
REPORT fixture math9@1000 rule adaptive fb 42.5: n 9 median 0.966 p10 0.912 p90 1.053 min 0.900 max 1.063 within15 100.0% within30 100.0%
REPORT fixture math9@1000 rule oracle: n 9 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
```

</details>

### 4000 px rendered

```text
REPORT settings RENDERED_PX 4000 MIN_SAMPLE 8 answers-with-held 13 blocks-surveyed 6356
REPORT rendered-per-answer median 79 min 66 max 86
REPORT rule fixed 120: n 13 median 2.199 p10 1.338 p90 2.318 min 1.017 max 2.345 within15 7.7% within30 15.4% block-error 79.1px
REPORT rule fixed 60.5: n 13 median 1.283 p10 1.092 p90 1.318 min 1.002 max 1.332 within15 23.1% within30 76.9% block-error 26.8px
REPORT rule fixed 43: n 13 median 1.004 p10 0.991 p90 1.033 min 0.984 max 1.065 within15 100.0% within30 100.0% block-error 21.4px
REPORT rule adaptive: n 13 median 0.974 p10 0.910 p90 1.008 min 0.906 max 1.012 within15 100.0% within30 100.0% block-error 20.7px
REPORT rule adaptive fb 43: n 13 median 0.974 p10 0.910 p90 1.008 min 0.906 max 1.012 within15 100.0% within30 100.0% block-error 20.7px
REPORT rule oracle: n 13 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0% block-error 21.3px
REPORT best-fixed 43 median|log ratio| 0.0105
REPORT collision candidates hit 29 of 193: 26=43.6% 28=4.1% 32=2.5% 42=0.1% 52=1.8% 56=0.0% 56.5=0.8% 58.5=0.0% 61=0.0% 61.5=0.3% 62=0.0% 63.5=0.0% 64=0.1% 64.5=1.7% 65.5=0.2% 68=0.1% 68.5=0.0% 72.5=0.0% 74.5=0.0% 76.5=0.0% 78=0.3% 80=0.0% 84=0.5% 85=0.1% 93.5=0.0% 94=0.0% 103=0.0% 104=0.1% 104.5=0.0%
REPORT collision 120: 0.0%
REPORT collision 60.5: 0.0%
REPORT collision 43: 0.0%
```

<details>
<summary>Per-fixture split</summary>

```text
REPORT fixture ats12@1000 best-fixed 37.5 median|log ratio| 0.0057
REPORT fixture ats12@1000 rule fixed 120: n 4 median 1.422 p10 1.096 p90 1.884 min 1.017 max 2.023 within15 25.0% within30 50.0%
REPORT fixture ats12@1000 rule fixed 60.5: n 4 median 1.104 p10 1.027 p90 1.235 min 1.002 max 1.283 within15 75.0% within30 100.0%
REPORT fixture ats12@1000 rule fixed 43: n 4 median 1.012 p10 0.996 p90 1.053 min 0.995 max 1.065 within15 100.0% within30 100.0%
REPORT fixture ats12@1000 rule adaptive: n 4 median 1.003 p10 0.981 p90 1.008 min 0.974 max 1.008 within15 100.0% within30 100.0%
REPORT fixture ats12@1000 rule adaptive fb 43: n 4 median 1.003 p10 0.981 p90 1.008 min 0.974 max 1.008 within15 100.0% within30 100.0%
REPORT fixture ats12@1000 rule oracle: n 4 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
REPORT fixture math9@1000 best-fixed 43 median|log ratio| 0.0105
REPORT fixture math9@1000 rule fixed 120: n 9 median 2.267 p10 2.174 p90 2.327 min 2.113 max 2.345 within15 0.0% within30 0.0%
REPORT fixture math9@1000 rule fixed 60.5: n 9 median 1.296 p10 1.260 p90 1.321 min 1.240 max 1.332 within15 0.0% within30 66.7%
REPORT fixture math9@1000 rule fixed 43: n 9 median 1.004 p10 0.988 p90 1.031 min 0.984 max 1.034 within15 100.0% within30 100.0%
REPORT fixture math9@1000 rule adaptive: n 9 median 0.929 p10 0.907 p90 0.997 min 0.906 max 1.012 within15 100.0% within30 100.0%
REPORT fixture math9@1000 rule adaptive fb 43: n 9 median 0.929 p10 0.907 p90 0.997 min 0.906 max 1.012 within15 100.0% within30 100.0%
REPORT fixture math9@1000 rule oracle: n 9 median 1.000 p10 1.000 p90 1.000 min 1.000 max 1.000 within15 100.0% within30 100.0%
```

</details>

## Harness

Harness changes during the survey 0.
