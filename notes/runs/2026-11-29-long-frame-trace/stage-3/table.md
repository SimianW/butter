# Stage 3 and Stage 2 analyzer arm tables

## Stage 3

| Window | Arm | Repeats | Longest task per repeat (ms) | Median | Range | Tasks ≥500 / ≥1000 / ≥2000 ms | Forced style+layout in the longest (ms) |
|---|---|---|---|---|---|---|---|
| completion | butter 0.1.0-alpha.23 off:container | 1 | 883.5 | 883.5 | 883.5–883.5 | 2 / 0 / 0 | 229.5 |
| completion | butter 0.1.0-alpha.23 off:cv | 1 | 1600.1 | 1600.1 | 1600.1–1600.1 | 2 / 1 / 0 | 1043.5 |
| completion | butter 0.1.0-alpha.23 off:layout | 1 | 912.2 | 912.2 | 912.2–912.2 | 2 / 0 / 0 | 116.4 |
| completion | butter 0.1.0-alpha.23 off:older,seek | 1 | 807.3 | 807.3 | 807.3–807.3 | 2 / 0 / 0 | 97.2 |
| completion | butter 0.1.0-alpha.23 off:throttle | 1 | 775.1 | 775.1 | 775.1–775.1 | 2 / 0 / 0 | 228.6 |
| sweep-up | butter 0.1.0-alpha.23 off:container | 1 | 4102.4 | 4102.4 | 4102.4–4102.4 | 1 / 1 / 1 | 3284.1 |
| sweep-up | butter 0.1.0-alpha.23 off:cv | 1 | 4445.1 | 4445.1 | 4445.1–4445.1 | 3 / 3 / 3 | 3554.8 |
| sweep-up | butter 0.1.0-alpha.23 off:layout | 1 | 4412.1 | 4412.1 | 4412.1–4412.1 | 1 / 1 / 1 | 3499.9 |
| sweep-up | butter 0.1.0-alpha.23 off:older,seek | 1 | 4313.2 | 4313.2 | 4313.2–4313.2 | 1 / 1 / 1 | 3427.5 |
| sweep-up | butter 0.1.0-alpha.23 off:throttle | 1 | 4485.6 | 4485.6 | 4485.6–4485.6 | 1 / 1 / 1 | 3589 |
| sweep-down | butter 0.1.0-alpha.23 off:container | 1 | 1667.8 | 1667.8 | 1667.8–1667.8 | 2 / 1 / 0 | 1323.8 |
| sweep-down | butter 0.1.0-alpha.23 off:cv | 1 | 1716.4 | 1716.4 | 1716.4–1716.4 | 2 / 2 / 0 | 1376.4 |
| sweep-down | butter 0.1.0-alpha.23 off:layout | 1 | 1663.2 | 1663.2 | 1663.2–1663.2 | 2 / 1 / 0 | 1318.7 |
| sweep-down | butter 0.1.0-alpha.23 off:older,seek | 1 | 1590.7 | 1590.7 | 1590.7–1590.7 | 2 / 1 / 0 | 1246 |
| sweep-down | butter 0.1.0-alpha.23 off:throttle | 1 | 1643.8 | 1643.8 | 1643.8–1643.8 | 2 / 1 / 0 | 1290.1 |
| reload-nav | butter 0.1.0-alpha.23 off:container | 1 | 2319.8 | 2319.8 | 2319.8–2319.8 | 3 / 1 / 1 | 1121.4 |
| reload-nav | butter 0.1.0-alpha.23 off:cv | 1 | 2140.4 | 2140.4 | 2140.4–2140.4 | 5 / 3 / 1 | 972.1 |
| reload-nav | butter 0.1.0-alpha.23 off:layout | 1 | 2157.2 | 2157.2 | 2157.2–2157.2 | 3 / 1 / 1 | 974.1 |
| reload-nav | butter 0.1.0-alpha.23 off:older,seek | 1 | 2228.1 | 2228.1 | 2228.1–2228.1 | 3 / 1 / 1 | 973.4 |
| reload-nav | butter 0.1.0-alpha.23 off:throttle | 1 | 2252.9 | 2252.9 | 2252.9–2252.9 | 3 / 1 / 1 | 1077.7 |
| reload-ready | butter 0.1.0-alpha.23 off:container | 1 | 2459.5 | 2459.5 | 2459.5–2459.5 | 4 / 2 / 1 | 2399 |
| reload-ready | butter 0.1.0-alpha.23 off:cv | 1 | 3553.6 | 3553.6 | 3553.6–3553.6 | 2 / 2 / 1 | 3163.1 |
| reload-ready | butter 0.1.0-alpha.23 off:layout | 1 | 3121.3 | 3121.3 | 3121.3–3121.3 | 3 / 1 / 1 | 2723.4 |
| reload-ready | butter 0.1.0-alpha.23 off:older,seek | 1 | 3091.7 | 3091.7 | 3091.7–3091.7 | 2 / 1 / 1 | 2684.4 |
| reload-ready | butter 0.1.0-alpha.23 off:throttle | 1 | 2502.1 | 2502.1 | 2502.1–2502.1 | 3 / 1 / 1 | 2434.9 |

## Stage 2

| Window | Arm | Repeats | Longest task per repeat (ms) | Median | Range | Tasks ≥500 / ≥1000 / ≥2000 ms | Forced style+layout in the longest (ms) |
|---|---|---|---|---|---|---|---|
| completion | butter 0.1.0-alpha.23 all-on | 2 | 795, 791.5 | 793.3 | 791.5–795 | 4 / 0 / 0 | 90.1, 241.2 |
| completion | butter 0.1.0-alpha.23 off:layout,older,seek | 1 | 756.1 | 756.1 | 756.1–756.1 | 2 / 0 / 0 | 93 |
| completion | none | 2 | 1022.1, 974.7 | 998.4 | 974.7–1022.1 | 4 / 1 / 0 | 336.9, 330.5 |
| sweep-up | butter 0.1.0-alpha.23 all-on | 2 | 4346.5, 4556.7 | 4451.6 | 4346.5–4556.7 | 2 / 2 / 2 | 3438.4, 3672.9 |
| sweep-up | butter 0.1.0-alpha.23 off:layout,older,seek | 1 | 4372.9 | 4372.9 | 4372.9–4372.9 | 1 / 1 / 1 | 3455.8 |
| sweep-up | none | 2 | 4511.1, 4118.6 | 4314.9 | 4118.6–4511.1 | 8 / 8 / 8 | 3587.7, 3230.1 |
| sweep-down | butter 0.1.0-alpha.23 all-on | 2 | 1625.4, 1739.1 | 1682.3 | 1625.4–1739.1 | 4 / 3 / 0 | 1273.9, 1358.9 |
| sweep-down | butter 0.1.0-alpha.23 off:layout,older,seek | 1 | 1609.1 | 1609.1 | 1609.1–1609.1 | 2 / 1 / 0 | 1247.8 |
| sweep-down | none | 2 | 1655.9, 1654.9 | 1655.4 | 1654.9–1655.9 | 4 / 3 / 0 | 1335.6, 1343.9 |
| reload-nav | butter 0.1.0-alpha.23 all-on | 2 | 2356.3, 2194.6 | 2275.5 | 2194.6–2356.3 | 6 / 2 / 2 | 969.9, 973.7 |
| reload-nav | butter 0.1.0-alpha.23 off:layout,older,seek | 1 | 2130 | 2130 | 2130–2130 | 3 / 1 / 1 | 966.8 |
| reload-nav | none | 2 | 2206.8, 2067.5 | 2137.2 | 2067.5–2206.8 | 8 / 4 / 2 | 968.5, 890.1 |
| reload-ready | butter 0.1.0-alpha.23 all-on | 2 | 3033, 3413.8 | 3223.4 | 3033–3413.8 | 5 / 2 / 2 | 2638.6, 3004.5 |
| reload-ready | butter 0.1.0-alpha.23 off:layout,older,seek | 1 | 3190.5 | 3190.5 | 3190.5–3190.5 | 3 / 1 / 1 | 2800.1 |
| reload-ready | none | 2 | 3395.3, 3254.9 | 3325.1 | 3254.9–3395.3 | 7 / 5 / 3 | 3079, 2941.8 |
