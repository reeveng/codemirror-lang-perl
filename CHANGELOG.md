# Changelog

## 0.2.0 (2026-08-04)

- A float is read in a tokenizer, which can look past the decimal point. Perl
  takes the point only when a second dot does not follow it, and now so does
  this: `1..10` is a range and the bare `1.` is a float again, where 0.1.0 gave
  up the second to get the first. A version keeps its own reading, so
  `use POSIX 1.02;` is a version and not a float.
- The digits 8 and 9 count as digits. `isDigit` and `isHex` both stopped at 7,
  so `length8()` did not parse and `"\x39"` highlighted as `\x3` beside a stray
  `9`.
- Upstream's dependency updates are merged in.

Neither corpus moves against 0.1.0: 205 of 300 Rosetta Code solutions and 1248
of the 1553 files of the Perl 5.42 standard library parse with no error node,
either way. Both releases read the ranges. What 0.2.0 adds is the literals the
0.1.0 fix gave up, and they are rare enough in real code to leave a whole-file
count alone. Against the published 0.1.8, which reads 57.67% and 79.91% of
those two, the gain is 0.1.0's.

The Rosetta Code corpus is a re-fetch of the one 0.1.0 quoted, so its numbers
here are not comparable to the ones in that entry. Both figures above were
measured on the new one.

## 0.1.0 (2026-08-01)

First release under `@codincod`, forked from
[codemirror-lang-perl](https://github.com/drgrice1/codemirror-lang-perl) 0.1.8
by Glenn Rice.

- A float's fraction now takes at least one digit, so the first dot of a range
  stays with the range. `1..10` was read as the float `1.` followed by `.10`,
  which is where every numeric range failed. The bare `1.` is no longer a
  float; that is the cost of the fix.
- An array or hash name can no longer open with a digit, which no Perl name
  does. `$n%4` and `5%2` were reading `%4` and `%2` as hashes and leaving the
  modulus without a right operand.
- `$|` is recognized as a special scalar variable. It fell outside the
  characters they are drawn from, so `$| = 1;` read as a dereference of nothing
  followed by a bitwise or.
- Added `test/corpus.ts`, which parses a directory of Perl and counts the files
  that come back with no error node.

Over 300 Perl programs from Rosetta Code, files parsing with no error node go
from 62.0% to 76.7%. Over the 1553 files of the Perl 5.42 standard library,
from 79.91% to 80.36%.
