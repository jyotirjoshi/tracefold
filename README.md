# Tracefold

[Open the review desk](https://tracefold-jj26.vercel.app/) · MIT · Nebius AI Builder Hackathon

A bid can echo every word in a brief and still promise twelve months where the buyer asked for thirty-six. Tracefold puts the exact supporting line beside each requirement so a reviewer can inspect that difference.

## Try it in a minute

1. Open the sample and inspect the flagged rows. Compare the warranty periods and find the missing maintenance schedule.
2. Edit the proposal. Change 12 months to 36 months and add a line promising a maintenance schedule.
3. Run the comparison again and export the review. Try changing the numbers back.

## Run and test

Use Node 22 or later. No package install is needed. Run `node server.mjs` and open http://127.0.0.1:4176. Run `node test.mjs` for offline checks including a mocked provider response.

## How the two modes work

- Local checks in core.js compare lines by wording and look for discrepancies. Documents stay in the browser in this mode. Similar wording can mislead the matcher.
- The optional Nebius action sends the two lists through api/review.js to Nebius Token Factory for semantic comparison. The server asks for structured rows, checks their references and maps evidence to the original text. A valid line index does not prove a conclusion. Always read the cited text.
- Set NEBIUS_API_KEY and REVIEW_PASS in the server environment, restart and use the access code in the Nebius dialog. NEBIUS_MODEL overrides the default Qwen/Qwen3.5-397B-A17B. For Vercel use the repository root with the supplied vercel.json and redeploy after changing secrets. Do not put keys in browser code. Use only synthetic or authorized data and check credit limits.

The initial public preview demonstrates local checks. Live inference is pending credentials and a provider test. This prototype supports human review, not automated procurement decisions.

## Credits

Created for Jyotir Joshi with OpenAI Codex. The AI agent developed the concept, interface, sample, implementation, tests and documentation and assisted with deployment. Preview narration uses synthetic speech. No endorsement by the provider is implied.
