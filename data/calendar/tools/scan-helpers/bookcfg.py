"""Which book the scan helpers work on: SCAN_BOOK=wer (የወር ታሪክ, the default) or SCAN_BOOK=sem (ሰምና ወርቅ)."""
import os
BK = os.environ.get("SCAN_BOOK", "wer")
SCR = "/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad"
WORK = f"{SCR}/{BK}"                                    # raw/, bands/, ocr/ for this book
REVIEW = f"{SCR}/review" if BK == "wer" else f"{SCR}/{BK}-review"
BOOK = os.path.expanduser("~/Projects/Bete-Qinie/data/calendar/" + {"wer": "wer-tarik", "sem": "sem-ena-werq"}[BK])
