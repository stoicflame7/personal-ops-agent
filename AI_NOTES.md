# AI Notes

What the AI wrote, and what I fixed.

## Day 1 (3 Dec)
- **AI wrote:** an agent that answered a food-spending question and listed a source file called `december_expenses.csv`.
  **I fixed:** that file doesn't exist, so the AI had invented it. Sources now come from the tools that actually ran, not from the model's text.
- **AI wrote:** an answer using `$` for expenses.
  **I fixed:** my amounts are in rupees, so I added the currency to the system prompt.
- **AI wrote:** an error message saying "taking too long" even when the API key was invalid.
  **Still to fix:** the friendly message should tell timeouts and bad keys apart.

## Website
- **AI wrote:** one long API route file. Pasted into my editor, it got cut off partway, and the build failed with "Unterminated template" and "Unexpected eof".
  **I fixed:** I split it into three smaller files (`config.ts`, `agent.ts`, `route.ts`) so each one is short and easy to check.
- **AI wrote:** route settings (`runtime` and `maxDuration`) that Next.js 16 does not allow when Cache Components is turned on.
  **I fixed:** I read the build error, removed those two lines, and the route compiled.
- **AI wrote:** a bullet list that showed as one line of text.
  **I fixed:** I changed the prompt so the model puts each list item on its own line, and made the page draw real bullets.
- **AI wrote:** a headline font that looked cramped.
  **I fixed:** I swapped it for Newsreader and split the headline into two lines.

## Deployment
- **AI wrote:** a deployment plan for Render in the Singapore region.
  **I fixed:** the live app showed my polite error message every time. The logs showed Gemini saying "User location is not supported for the API use." I created a second service in Oregon (US), the same question worked, and I deleted the Singapore one.
- **What I learned:** the error screen did its job, because the page failed politely instead of crashing. The server logs are where the real cause showed up.