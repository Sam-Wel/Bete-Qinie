# Changes to measures in the app

| Date | Item | Old value | New value | Books and pages |
|---|---|---|---|---|
| 2026-12-29 | /bet, ግእዝ ጉባኤ ቃና, የቤት መምቻ መደብ, ተጣይ reading | 5-7 | 6-7 | Old: ቅኔ ቍንቍኔ PDF p.211-212. New: ግስ ወሰዋስው p.453; የቅኔ ሞያ p.56-57; ጎሐ ጽባሕ p.53 |
| 2026-12-29 | /bet, ዕዝል ጉባኤ ቃና, የቤት መምቻ መደብ ተቀባይ after a ተጣይ | 3-4 | 2-3 | Old: ቅኔ ቍንቍኔ PDF p.214-215. New: ግስ ወሰዋስው p.453; የቅኔ ሞያ p.57; ጎሐ ጽባሕ p.54 |

To undo: in `src/data/bet.json` restore the ranges, remove the two parts' `note` and `refNote`, and set review item n:3 back to `"status": "open"` with chosen "3–4, as printed".
In the first row the single range `["tenesh","tetay"]: [5,7]` was split into `tenesh [5,7]` and `tetay [6,7]`.
