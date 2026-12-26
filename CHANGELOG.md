# Patch notes

## 21 to 27 December 2026: the table became a game

Until this week the project was a table and nothing else: a CSV, a JSON, a chart and a README
(commit `f52b536`, 22 September 2026).

### Added

- **Acre a Day.** Three fields a day that were really sold, seen from the air with their soil, size
  and date. Slide to a price and see what the land went for. The closer you are, the more points.
- **Countries.** The table itself as a round: two countries side by side, in which one does farmland
  cost more? All 37 are in it. Every card says which year and which kind of land its price is for.
- **More or less?** Two fields, and you say which one went for more. It goes on until you miss.
- **Prices you can see.** Slide, and the field rises out of its photo: one layer of wood for every $1,000 an
  acre. In the other two rounds both prices stand side by side in one scale.
- **Sounds.** A click of wood for every layer, a thud when the field is sold. One button switches them off.
- **Ask a neighbor.** When you are stuck, see what land close by sold for. Each answer costs 5 points.
- **Someone to beat.** Furrow's estimate for the same field, worked out without the sale itself.
- **Four languages, three units.** English, French, Spanish, Polish. Dollars an acre, euros or złoty a hectare.
- **Share your day.** It copies your points and gives no price away.
- **A copy you can run yourself**, in `play/`, and 19 tests that stop the game from ever showing a
  price that is not in the table.

### Changed

- Germany and Japan show 2025 prices instead of 2021 and 2024, and Uruguay the whole of 2025. (These
  three figures were collected on 20 December, the day before the week began.)
- Every conversion uses the exchange rates of 22 December instead of 18 September. Three pairs of
  neighbors in the ranking swapped places: Canada and Serbia, France and Australia, Uruguay and Brazil.

### Fixed

- The README said that every figure comes from a government. Four of the 37 do not: Belgium, Japan,
  New Zealand and Australia. It now says so and names who publishes them.

### Good to know

- The game was written on 22 and 23 December and has been live on furrow.land since 23 December, 12:35
  Polish time. The first commit with its code here is later than that. The blocks and the sounds came on
  26 December.
- The daily fields come from the United States (Indiana and New Jersey), France and Poland, because
  those registers can be used. More countries need more open registers.
- The table compares unlike things: kinds of land and years differ from country to country. That is why
  two countries less than 30 % apart never meet in the game.
