# Changelog

## 0.1.0 (2026-08-01)

First release under `@codincod`, forked from
[codemirror-lang-perl](https://github.com/drgrice1/codemirror-lang-perl) 0.1.8
by Glenn Rice.

* A float's fraction now takes at least one digit, so the first dot of a range
  stays with the range. `1..10` was read as the float `1.` followed by `.10`,
  which is where every numeric range failed. The bare `1.` is no longer a
  float; that is the cost of the fix.
* An array or hash name can no longer open with a digit, which no Perl name
  does. `$n%4` and `5%2` were reading `%4` and `%2` as hashes and leaving the
  modulus without a right operand.
* `$|` is recognized as a special scalar variable. It fell outside the
  characters they are drawn from, so `$| = 1;` read as a dereference of nothing
  followed by a bitwise or.
* Added `test/corpus.ts`, which parses a directory of Perl and counts the files
  that come back with no error node.

Over 300 Perl programs from Rosetta Code, files parsing with no error node go
from 62.0% to 76.7%. Over the 1553 files of the Perl 5.42 standard library,
from 79.91% to 80.36%.
