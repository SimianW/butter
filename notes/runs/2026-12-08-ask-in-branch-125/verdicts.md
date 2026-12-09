# Harness verdicts

## r01

Exit `1`.

No verdict line. Chromium was still starting and CDP returned `ECONNREFUSED`.

## r02

Exit `1`.

```text
FAIL latest: state=not started no selectable reply for this position
FAIL mounted: state=not started fixture redirected
```

## r03

Exit `1`.

```text
FAIL latest: state=not started no selectable reply for this position
FAIL mounted: state=not started fixture redirected
```

## r04

Exit `1`.

```text
FAIL latest: state=timeout position=false reply=false question=false guarded=true original=true branchMs=12606 pages=0
FAIL mounted: state=timeout position=false reply=false question=false guarded=true original=true branchMs=9335 pages=0
```

## r05

Exit `1`.

```text
FAIL latest: state=timeout position=true reply=false replyAtSend=false question=true guarded=true original=true branchMs=8977 pages=0
FAIL mounted: state=timeout position=true reply=false replyAtSend=false question=true guarded=true original=true branchMs=15347 pages=0
FAIL unmounted: state=timeout position=true reply=false replyAtSend=false question=true guarded=true original=true branchMs=15503 pages=0
FAIL paged: state=timeout position=false reply=false replyAtSend=false question=true guarded=true original=true branchMs=5040 pages=0
FAIL hidden: state=timeout position=false reply=false replyAtSend=false question=true guarded=true original=true branchMs=29452 pages=2
```

## r06

Exit `143`.

```text
FAIL latest: state=timeout position=true reply=false replyAtSend=false question=true guarded=true original=true branchMs=12505 pages=0
```

## r07

Exit `0`.

```text
PASS paged: state=ready position=true reply=true replyAtSend=true question=true guarded=true original=true branchMs=23445 pages=2
PASS hidden: state=ready position=true reply=true replyAtSend=true question=true guarded=true original=true branchMs=48561 pages=2
```

## r08

Exit `1`.

```text
FAIL latest: state=ready position=true reply=true replyAtSend=true question=false guarded=true original=true branchMs=11744 pages=0
```
