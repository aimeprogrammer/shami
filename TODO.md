# TODO — Professional-grade standardization for the weather app

## Plan summary (from analysis)
1. Remove hardcoded OpenWeather API key (security emergency)
2. Add robust loading/error/empty states + fetch hardening
3. Replace DOM manipulation in CityInput with React state (controlled input)
4. Make initial rendering defensive (gate UI until data exists)
5. Replace fragile getDayIndices with proper date/time parsing/grouping
6. Modernize React patterns (replace onKeyPress/keyCode, consider hooks)
7. Improve accessibility (labels, aria-live status)
8. Improve maintainability/testing (unit tests for parsing and fetch error flows)
9. Optional: cache results + minor performance improvements

## Steps to implement
- [ ] Step 1: Confirm backend/proxy approach and required changes to package scripts
- [ ] Step 2: Refactor API layer into a single function (client calls /api/weather)
- [ ] Step 3: Implement UI state machine in App: idle/loading/success/error
- [ ] Step 4: Rewrite CityInput as controlled component using onKeyDown
- [ ] Step 5: Rewrite day selection using Date parsing and “closest to noon” logic
- [ ] Step 6: Gate MainWeatherWindow + WeatherBoxes render until data is ready
- [ ] Step 7: Add aria-live status + input label
- [ ] Step 8: Add tests (mock fetch) for success + error

