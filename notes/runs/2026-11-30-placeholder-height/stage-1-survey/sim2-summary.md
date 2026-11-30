# Stage 1, corrected simulator (sim2): fixed and adaptive placeholders against the surveys

Output of `lab/harness/placeholder-sim.mjs` after the padding and never-held corrections (#131): a held
block measures the placeholder plus its vertical padding and border (assumed by tag here: `span` 32 px,
every other tag 0, since these surveys have no `pv`), and an `hr` or a block with no content height is
never held. Collisions and common heights are content heights (h − pad). Logs: `sim2-<px>.log`
(default width: `ph131-ats12.json` + `ph131-rest.json`) and `sim2-narrow-<px>.log` (`ph131-narrow.json`,
1000 px viewport). The JSONs are in the lab captures folder (`block-heights/sim2-*.json`). The first
model's `sim-*.log` and `summary.md` in this folder predate these corrections. Numbers only.

Ratio is predicted/real answer height right after a stream, over answers with held blocks;
block-error is the mean |h − (placeholder + pad)| over held blocks.

## Inputs

- default: 15133 blocks; padding assumed by tag for 15133 (5354 padded, `span`), pv surveyed for 0; never held 711 (hr 703, no content height 8).
- narrow: 6356 blocks; padding assumed by tag for 6356 (2281 padded, `span`), pv surveyed for 0; never held 302 (hr 300, no content height 2).

## default width, RENDERED_PX 1500

Answers with held blocks: 40; rendered blocks per answer: median 27, min 18, max 33. Best fixed 31 (median |log ratio| 0.0185).

| Rule               | Ratio statistics                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| fixed 120          | n 40 · median 2.404 · p10 1.808 · p90 2.563 · min 1.138 · max 2.690 · ±15% 2.5% · ±30% 2.5% · block-error 89.0 px     |
| fixed 60.5         | n 40 · median 1.447 · p10 1.206 · p90 1.528 · min 1.042 · max 1.590 · ±15% 5.0% · ±30% 17.5% · block-error 31.7 px    |
| fixed 42.5         | n 40 · median 1.166 · p10 1.057 · p90 1.214 · min 0.971 · max 1.257 · ±15% 37.5% · ±30% 100.0% · block-error 16.6 px  |
| fixed 34           | n 40 · median 1.036 · p10 0.970 · p90 1.070 · min 0.899 · max 1.106 · ±15% 100.0% · ±30% 100.0% · block-error 10.6 px |
| fixed 32 (best +1) | n 40 · median 1.004 · p10 0.939 · p90 1.035 · min 0.877 · max 1.073 · ±15% 100.0% · ±30% 100.0% · block-error 9.3 px  |
| fixed 31 (best)    | n 40 · median 0.989 · p10 0.923 · p90 1.017 · min 0.867 · max 1.057 · ±15% 100.0% · ±30% 100.0% · block-error 8.7 px  |
| fixed 30 (best −1) | n 40 · median 0.972 · p10 0.908 · p90 1.000 · min 0.856 · max 1.044 · ±15% 100.0% · ±30% 100.0% · block-error 8.2 px  |
| adaptive           | n 40 · median 1.136 · p10 1.022 · p90 1.268 · min 0.929 · max 1.407 · ±15% 62.5% · ±30% 95.0% · block-error 16.6 px   |
| adaptive fb 31     | n 40 · median 1.136 · p10 1.022 · p90 1.268 · min 0.929 · max 1.407 · ±15% 62.5% · ±30% 95.0% · block-error 16.6 px   |
| oracle             | n 40 · median 1.000 · p10 1.000 · p90 1.000 · min 1.000 · max 1.000 · ±15% 100.0% · ±30% 100.0% · block-error 9.0 px  |

Best fixed per fixture: ats12 29.5 (0.0383), math9 31.5 (0.0083), math12 31 (0.0114), demo-en12 33 (0.0252).

## default width, RENDERED_PX 2700

Answers with held blocks: 38; rendered blocks per answer: median 51, min 37, max 58. Best fixed 32.5 (median |log ratio| 0.0178).

| Rule                 | Ratio statistics                                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| fixed 120            | n 38 · median 2.286 · p10 1.670 · p90 2.510 · min 1.150 · max 2.624 · ±15% 0.0% · ±30% 7.9% · block-error 88.9 px     |
| fixed 60.5           | n 38 · median 1.406 · p10 1.206 · p90 1.507 · min 1.022 · max 1.569 · ±15% 10.5% · ±30% 26.3% · block-error 31.7 px   |
| fixed 42.5           | n 38 · median 1.144 · p10 1.048 · p90 1.206 · min 0.947 · max 1.249 · ±15% 52.6% · ±30% 100.0% · block-error 16.7 px  |
| fixed 34             | n 38 · median 1.031 · p10 0.968 · p90 1.063 · min 0.910 · max 1.099 · ±15% 100.0% · ±30% 100.0% · block-error 10.6 px |
| fixed 33.5 (best +1) | n 38 · median 1.023 · p10 0.962 · p90 1.055 · min 0.908 · max 1.090 · ±15% 100.0% · ±30% 100.0% · block-error 10.3 px |
| fixed 32.5 (best)    | n 38 · median 1.008 · p10 0.954 · p90 1.039 · min 0.904 · max 1.072 · ±15% 100.0% · ±30% 100.0% · block-error 9.7 px  |
| fixed 31.5 (best −1) | n 38 · median 0.994 · p10 0.940 · p90 1.025 · min 0.900 · max 1.054 · ±15% 100.0% · ±30% 100.0% · block-error 9.1 px  |
| adaptive             | n 38 · median 1.106 · p10 1.026 · p90 1.183 · min 0.926 · max 1.332 · ±15% 81.6% · ±30% 97.4% · block-error 15.4 px   |
| adaptive fb 32.5     | n 38 · median 1.106 · p10 1.026 · p90 1.183 · min 0.926 · max 1.332 · ±15% 81.6% · ±30% 97.4% · block-error 15.4 px   |
| oracle               | n 38 · median 1.000 · p10 1.000 · p90 1.000 · min 1.000 · max 1.000 · ±15% 100.0% · ±30% 100.0% · block-error 9.1 px  |

Best fixed per fixture: ats12 28 (0.0282), math9 32 (0.0095), math12 31 (0.0146), demo-en12 32 (0.0198).

## default width, RENDERED_PX 4000

Answers with held blocks: 35; rendered blocks per answer: median 74, min 61, max 85. Best fixed 32.5 (median |log ratio| 0.0156).

| Rule                 | Ratio statistics                                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| fixed 120            | n 35 · median 2.177 · p10 1.673 · p90 2.455 · min 1.232 · max 2.551 · ±15% 0.0% · ±30% 5.7% · block-error 88.8 px     |
| fixed 60.5           | n 35 · median 1.387 · p10 1.191 · p90 1.489 · min 1.044 · max 1.543 · ±15% 5.7% · ±30% 28.6% · block-error 31.7 px    |
| fixed 42.5           | n 35 · median 1.130 · p10 1.045 · p90 1.197 · min 0.984 · max 1.238 · ±15% 54.3% · ±30% 100.0% · block-error 16.7 px  |
| fixed 34             | n 35 · median 1.025 · p10 0.973 · p90 1.061 · min 0.956 · max 1.094 · ±15% 100.0% · ±30% 100.0% · block-error 10.7 px |
| fixed 33.5 (best +1) | n 35 · median 1.019 · p10 0.969 · p90 1.053 · min 0.954 · max 1.085 · ±15% 100.0% · ±30% 100.0% · block-error 10.3 px |
| fixed 32.5 (best)    | n 35 · median 1.006 · p10 0.960 · p90 1.036 · min 0.944 · max 1.068 · ±15% 100.0% · ±30% 100.0% · block-error 9.7 px  |
| fixed 31.5 (best −1) | n 35 · median 0.993 · p10 0.951 · p90 1.020 · min 0.930 · max 1.051 · ±15% 100.0% · ±30% 100.0% · block-error 9.1 px  |
| adaptive             | n 35 · median 1.087 · p10 1.046 · p90 1.155 · min 0.998 · max 1.228 · ±15% 88.6% · ±30% 100.0% · block-error 14.6 px  |
| adaptive fb 32.5     | n 35 · median 1.087 · p10 1.046 · p90 1.155 · min 0.998 · max 1.228 · ±15% 88.6% · ±30% 100.0% · block-error 14.6 px  |
| oracle               | n 35 · median 1.000 · p10 1.000 · p90 1.000 · min 1.000 · max 1.000 · ±15% 100.0% · ±30% 100.0% · block-error 9.2 px  |

Best fixed per fixture: ats12 28.5 (0.0099), math9 32 (0.0079), math12 32.5 (0.0151), demo-en12 32 (0.0157).

## narrow width, RENDERED_PX 1500

Answers with held blocks: 17; rendered blocks per answer: median 27, min 23, max 33. Best fixed 32 (median |log ratio| 0.0273).

| Rule               | Ratio statistics                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| fixed 120          | n 17 · median 2.437 · p10 1.504 · p90 2.555 · min 1.106 · max 2.609 · ±15% 5.9% · ±30% 5.9% · block-error 89.3 px     |
| fixed 60.5         | n 17 · median 1.465 · p10 1.123 · p90 1.535 · min 1.013 · max 1.551 · ±15% 11.8% · ±30% 29.4% · block-error 32.0 px   |
| fixed 42.5         | n 17 · median 1.171 · p10 0.994 · p90 1.219 · min 0.961 · max 1.244 · ±15% 41.2% · ±30% 100.0% · block-error 16.7 px  |
| fixed 34           | n 17 · median 1.032 · p10 0.950 · p90 1.075 · min 0.916 · max 1.101 · ±15% 100.0% · ±30% 100.0% · block-error 10.6 px |
| fixed 33 (best +1) | n 17 · median 1.015 · p10 0.942 · p90 1.060 · min 0.906 · max 1.085 · ±15% 100.0% · ±30% 100.0% · block-error 9.9 px  |
| fixed 32 (best)    | n 17 · median 0.999 · p10 0.935 · p90 1.045 · min 0.897 · max 1.068 · ±15% 100.0% · ±30% 100.0% · block-error 9.2 px  |
| fixed 31 (best −1) | n 17 · median 0.982 · p10 0.927 · p90 1.029 · min 0.887 · max 1.051 · ±15% 100.0% · ±30% 100.0% · block-error 8.7 px  |
| adaptive           | n 17 · median 1.116 · p10 0.982 · p90 1.301 · min 0.924 · max 1.348 · ±15% 52.9% · ±30% 88.2% · block-error 18.2 px   |
| adaptive fb 32     | n 17 · median 1.116 · p10 0.982 · p90 1.301 · min 0.924 · max 1.348 · ±15% 52.9% · ±30% 88.2% · block-error 18.2 px   |
| oracle             | n 17 · median 1.000 · p10 1.000 · p90 1.000 · min 1.000 · max 1.000 · ±15% 100.0% · ±30% 100.0% · block-error 8.8 px  |

Best fixed per fixture: ats12@1000 40 (0.0407), math9@1000 32 (0.0067).

## narrow width, RENDERED_PX 2700

Answers with held blocks: 15; rendered blocks per answer: median 50, min 46, max 57. Best fixed 31.5 (median |log ratio| 0.0148).

| Rule                 | Ratio statistics                                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| fixed 120            | n 15 · median 2.359 · p10 1.234 · p90 2.504 · min 1.168 · max 2.525 · ±15% 0.0% · ±30% 20.0% · block-error 89.2 px    |
| fixed 60.5           | n 15 · median 1.446 · p10 1.042 · p90 1.504 · min 1.013 · max 1.521 · ±15% 20.0% · ±30% 33.3% · block-error 31.9 px   |
| fixed 42.5           | n 15 · median 1.160 · p10 0.999 · p90 1.205 · min 0.934 · max 1.217 · ±15% 40.0% · ±30% 100.0% · block-error 16.8 px  |
| fixed 34             | n 15 · median 1.029 · p10 0.967 · p90 1.068 · min 0.896 · max 1.083 · ±15% 100.0% · ±30% 100.0% · block-error 10.6 px |
| fixed 32.5 (best +1) | n 15 · median 1.006 · p10 0.959 · p90 1.043 · min 0.890 · max 1.061 · ±15% 100.0% · ±30% 100.0% · block-error 9.6 px  |
| fixed 31.5 (best)    | n 15 · median 0.993 · p10 0.954 · p90 1.026 · min 0.885 · max 1.047 · ±15% 100.0% · ±30% 100.0% · block-error 9.0 px  |
| fixed 30.5 (best −1) | n 15 · median 0.977 · p10 0.947 · p90 1.009 · min 0.881 · max 1.032 · ±15% 100.0% · ±30% 100.0% · block-error 8.5 px  |
| adaptive             | n 15 · median 1.097 · p10 0.988 · p90 1.207 · min 0.919 · max 1.234 · ±15% 73.3% · ±30% 100.0% · block-error 15.5 px  |
| adaptive fb 31.5     | n 15 · median 1.097 · p10 0.988 · p90 1.207 · min 0.919 · max 1.234 · ±15% 73.3% · ±30% 100.0% · block-error 15.5 px  |
| oracle               | n 15 · median 1.000 · p10 1.000 · p90 1.000 · min 1.000 · max 1.000 · ±15% 100.0% · ±30% 100.0% · block-error 9.0 px  |

Best fixed per fixture: ats12@1000 29 (0.0325), math9@1000 32 (0.0068).

## narrow width, RENDERED_PX 4000

Answers with held blocks: 13; rendered blocks per answer: median 76, min 64, max 84. Best fixed 32 (median |log ratio| 0.0098).

| Rule               | Ratio statistics                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| fixed 120          | n 13 · median 2.311 · p10 1.329 · p90 2.437 · min 1.017 · max 2.451 · ±15% 7.7% · ±30% 15.4% · block-error 89.1 px    |
| fixed 60.5         | n 13 · median 1.418 · p10 1.098 · p90 1.484 · min 1.002 · max 1.491 · ±15% 23.1% · ±30% 23.1% · block-error 31.9 px   |
| fixed 42.5         | n 13 · median 1.162 · p10 1.025 · p90 1.193 · min 0.998 · max 1.204 · ±15% 46.2% · ±30% 100.0% · block-error 16.8 px  |
| fixed 34           | n 13 · median 1.027 · p10 0.996 · p90 1.065 · min 0.965 · max 1.069 · ±15% 100.0% · ±30% 100.0% · block-error 10.7 px |
| fixed 33 (best +1) | n 13 · median 1.011 · p10 0.987 · p90 1.050 · min 0.958 · max 1.055 · ±15% 100.0% · ±30% 100.0% · block-error 10.0 px |
| fixed 32 (best)    | n 13 · median 0.996 · p10 0.975 · p90 1.034 · min 0.951 · max 1.043 · ±15% 100.0% · ±30% 100.0% · block-error 9.4 px  |
| fixed 31 (best −1) | n 13 · median 0.987 · p10 0.961 · p90 1.018 · min 0.944 · max 1.031 · ±15% 100.0% · ±30% 100.0% · block-error 8.8 px  |
| adaptive           | n 13 · median 1.093 · p10 1.008 · p90 1.161 · min 0.998 · max 1.179 · ±15% 76.9% · ±30% 100.0% · block-error 14.5 px  |
| adaptive fb 32     | n 13 · median 1.093 · p10 1.008 · p90 1.161 · min 0.998 · max 1.179 · ±15% 76.9% · ±30% 100.0% · block-error 14.5 px  |
| oracle             | n 13 · median 1.000 · p10 1.000 · p90 1.000 · min 1.000 · max 1.000 · ±15% 100.0% · ±30% 100.0% · block-error 9.1 px  |

Best fixed per fixture: ats12@1000 38.5 (0.0100), math9@1000 32 (0.0098).

## Collisions, 28 to 40 px (content heights)

Share (and count) of surveyed non-wide blocks whose content height equals the candidate within
0.02 px (an `hr` counts with content height 1). It does not depend on RENDERED_PX.

| Candidate | default     | narrow      |
| --------- | ----------- | ----------- |
| 28        | 4.49% (680) | 4.09% (260) |
| 28.5      | 0.01% (1)   | 0.00% (0)   |
| 29        | 0.07% (10)  | 0.05% (3)   |
| 29.5      | 0.25% (38)  | 0.27% (17)  |
| 30        | 0.01% (1)   | 0.02% (1)   |
| 30.5      | 0.00% (0)   | 0.00% (0)   |
| 31        | 0.00% (0)   | 0.00% (0)   |
| 31.5      | 0.02% (3)   | 0.05% (3)   |
| 32        | 2.44% (369) | 2.52% (160) |
| 32.5      | 1.77% (268) | 1.67% (106) |
| 33        | 0.01% (1)   | 0.00% (0)   |
| 33.5      | 0.17% (26)  | 0.19% (12)  |
| 34        | 0.00% (0)   | 0.00% (0)   |
| 34.5      | 0.00% (0)   | 0.00% (0)   |
| 35        | 0.00% (0)   | 0.00% (0)   |
| 35.5      | 0.00% (0)   | 0.00% (0)   |
| 36        | 0.00% (0)   | 0.00% (0)   |
| 36.5      | 0.04% (6)   | 0.03% (2)   |
| 37        | 0.00% (0)   | 0.00% (0)   |
| 37.5      | 0.00% (0)   | 0.00% (0)   |
| 38        | 0.00% (0)   | 0.00% (0)   |
| 38.5      | 0.00% (0)   | 0.00% (0)   |
| 39        | 0.00% (0)   | 0.00% (0)   |
| 39.5      | 0.00% (0)   | 0.00% (0)   |
| 40        | 0.00% (0)   | 0.00% (0)   |

Most common content heights, default: 26 (44.0%), 24.22 (13.5%), 26.22 (5.4%), 1 (4.6%), 28 (4.5%), 32 (2.4%), 32.52 (1.8%), 38.86 (1.5%), 46.45 (1.3%), 52 (1.3%).

Most common content heights, narrow: 26 (43.6%), 24.22 (15.3%), 1 (4.7%), 26.22 (4.6%), 28 (4.1%), 32 (2.5%), 52 (1.8%), 32.52 (1.7%), 23.22 (1.5%), 38.86 (1.3%).

## A per-answer median (offline, added in review)

The simulator's `oracle` is each answer's mean held content height: it makes the answer's height
exact, and is not the number with the least error a block. That is the median. Computed over the
same surveys at `RENDERED_PX=2700` with the committed simulator's `answersFrom`, `splitRendered`
and `blockPad` (a throwaway script, not kept; the simulator has no median rule):

```js
// per answer: c = held blocks' content heights (h - blockPad); mean and median of c;
// sum |x - mean|, |x - median| and |x - 34| over every held block, divided by their count
```

| Surveys                                      | Held blocks | Mean (the oracle) |  Median | Fixed 34 px |
| -------------------------------------------- | ----------: | ----------------: | ------: | ----------: |
| `ph131-ats12` + `ph131-rest` (768 px column) |      12,404 |           9.13 px | 6.51 px |    10.64 px |
| `ph131-narrow` (599 px column)               |       5,188 |           9.00 px | 6.36 px |    10.64 px |
