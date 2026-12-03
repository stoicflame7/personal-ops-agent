# AI Notes

What the AI wrote, and what I fixed.

## Day 1 (3 Dec)
- **AI wrote:** an agent that answered a food-spending question and listed a source file called `december_expenses.csv`.
  **I fixed:** that file doesn't exist, so the AI had invented it. Sources now come from the tools that actually ran, not from the model's text.
- **AI wrote:** an answer using `$` for expenses.
  **I fixed:** my amounts are in rupees, so I added the currency to the system prompt.
- **AI wrote:** an error message saying "taking too long" even when the API key was invalid.
  **Still to fix:** the friendly message should tell timeouts and bad keys apart.