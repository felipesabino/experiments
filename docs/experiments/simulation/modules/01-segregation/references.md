# Module 01: Segregation. References

Checked on 2026-12-09. Each item was checked against a real page (DOI resolver, publisher, JSTOR listing, arXiv, RePEc, or the original PDF).
"UNVERIFIED" marks a detail we did not confirm. Page numbers for Schelling 1971 come from an OCR scan of the original article (University of Zurich course copy).

## 1. Primary sources

- **Schelling, T. C. (1969).** Models of segregation. *American Economic Review*, 59(2), Papers and Proceedings, 488–493. JSTOR: https://www.jstor.org/stable/1823701
  The first short journal version. It comes from RAND memorandum RM-6014-RC (May 1969): https://www.rand.org/pubs/research_memoranda/RM6014.html
  Note: we confirmed the JSTOR ID only through secondary listings. We did not open the JSTOR page.
- **Schelling, T. C. (1971).** Dynamic models of segregation. *Journal of Mathematical Sociology*, 1(2), 143–186. https://doi.org/10.1080/0022250X.1971.9989794
  The full paper. It contains the linear model, the checkerboard ("area") model, the bounded-neighbourhood model and the tipping analysis. **This is the main source for the spec.**
- **Schelling, T. C. (1978).** *Micromotives and Macrobehavior*. New York: W. W. Norton. ISBN 0-393-09009-4 (paperback), 0-393-05701-1 (hardcover). Revised edition 2006, ISBN 0-393-32946-1.
  The popular version. Chapter 4, "Sorting and Mixing", repeats the models (UNVERIFIED: we did not check the chapter title or its content).
- **Sakoda, J. M. (1971).** The checkerboard model of social interaction. *Journal of Mathematical Sociology*, 1(1), 119–132. https://doi.org/10.1080/0022250X.1971.9989791
  An independent, more general checkerboard model. Two groups move on a grid according to their attitudes to each other. Schelling's model is a special case of it (see Hegselmann 2017).

## 2. Later scientific analysis

- **Zhang, J. (2004).** Residential segregation in an all-integrationist world. *Journal of Economic Behavior & Organization*, 54(4), 533–550. https://doi.org/10.1016/j.jebo.2003.03.005
  Segregation still emerges when every agent prefers integrated neighbourhoods. It uses analytical results and simulation.
- **Pancs, R., & Vriend, N. J. (2007).** Schelling's spatial proximity model of segregation revisited. *Journal of Public Economics*, 91(1–2), 1–24. https://doi.org/10.1016/j.jpubeco.2006.03.008
  Under best-response dynamics, segregation appears even when all agents strictly prefer perfect integration. The 1D and 2D versions behave differently.
- **Vinković, D., & Kirman, A. (2006).** A physical analogue of the Schelling model. *PNAS*, 103(51), 19261–19265. https://doi.org/10.1073/pnas.0609371103 (open access: PMC1748214)
  Maps agents to particles and utility to internal energy. Cluster formation then resembles physical phase separation (e.g. liquid or solid behaviour, depending on the move rule).
- **Clark, W. A. V., & Fossett, M. (2008).** Understanding the social context of the Schelling segregation model. *PNAS*, 105(11), 4109–4114. https://doi.org/10.1073/pnas.0708155105
  Replies to Vinković & Kirman. It uses survey data to argue that "mild" own-group preferences are strong enough to drive real residential segregation.
- **Dall'Asta, L., Castellano, C., & Marsili, M. (2008).** Statistical physics of the Schelling model of segregation. *J. Stat. Mech.*, L07002. https://doi.org/10.1088/1742-5468/2008/07/L07002 (arXiv:0707.1681)
  Statistical-physics analysis in 1D and 2D. It finds static phase transitions, coarsening dynamics and percolation effects.
- **Gauvin, L., Vannimenus, J., & Nadal, J.-P. (2009).** Phase diagram of a Schelling segregation model. *European Physical Journal B*, 70(2), 293–304. https://doi.org/10.1140/epjb/e2009-00234-0 (arXiv:0903.4694)
  Gives a phase diagram in (tolerance, vacancy density). It shows frozen, segregated, mixed and diluted regimes (see section 4).
- **Rogers, T., & McKane, A. J. (2011).** A unified framework for Schelling's model of segregation. *J. Stat. Mech.*, P07006. https://doi.org/10.1088/1742-5468/2011/07/P07006 (arXiv:1104.1971)
  A single mathematical framework that covers Schelling's model and many of its variants.
- **Hegselmann, R. (2017).** Thomas C. Schelling and James M. Sakoda: The intellectual, technical, and social history of a model. *JASSS*, 20(3), 15. https://doi.org/10.18564/jasss.3511 (full text: https://www.jasss.org/20/3/15.html)
  History of the model. Sakoda had a precursor in his 1949 dissertation. In one sense, Schelling's model is an instance of Sakoda's model.

## 3. Implementations and educational material (NOT primary sources)

These are teaching tools. They change Schelling's rules. Do not cite them for what Schelling specified.

- **Wilensky, U. (1997).** NetLogo Segregation model. Center for Connected Learning and Computer-Based Modeling, Northwestern University, Evanston, IL. http://ccl.northwestern.edu/netlogo/models/Segregation
  License: CC BY-NC-SA 3.0. Source: https://github.com/NetLogo/models (`Sample Models/Social Science/Segregation.nlogox`). The CCL asks you to cite NetLogo itself as Wilensky (1999).
- **Hart, V., & Case, N. (2014).** Parable of the Polygons. https://ncase.me/polygons/
  Interactive essay. Key line: "Small individual bias can lead to large collective bias." The authors call it public domain. The year comes from press links on the page (December 2014). The page does not list the authors in its text. The CC link slug names Vi Hart and Nicky Case.

## 4. Model facts for the spec

### 4a. Confirmed from Schelling 1971 (page numbers from the article)

**Linear model (pp. 149–151)**
- 70 people on a line (35 stars, 35 zeros), from random digits.
- Neighbourhood: the 4 nearest neighbours on each side (8 total). Near the end of the line, use the 4 on the inward side plus the 1–3 on the outer side.
- Demand: at least half of one's neighbours are like oneself (4 of 8).
- Move: a discontented person moves to the **nearest** point that meets the demand at the moment of arrival. "Nearest" means passing the fewest neighbours. He inserts himself between two others.
- Order: the original discontents move in turn, from left to right. A person who is content when his turn comes does not move. People who become discontent move after the original discontents have all had their turn. Repeat rounds until everyone is content. Schelling notes that the number of rounds needed is not fixed.
- No one anticipates the moves of others.
- Result (first example): 6 clusters, mean size 12. 440 of 540 neighbour links are same-colour.

**Area (checkerboard) model (pp. 154–160)**
- Grid of squares. Each square has one chip or is blank. People can move only into blank squares.
- Example board: 13 rows × 16 columns = 208 squares. Blanks "usually equal to about 30%". He says 25–30% vacancies allow fair movement.
- Initial state: random placement of both colours **and** of the blanks. He says that this choice "makes some difference".
- Neighbourhood: the 8 surrounding squares (3×3 with self). He mentions 5×5 (24 squares) as an option. **Edges do not wrap**: an edge square has 5 neighbours and a corner square has 3. He treats bounded edges as realistic.
- Demand: you can state it as an absolute count or as a ratio of like to unlike neighbours. Blanks do not count as neighbours. So the demand must be defined for each possible number of occupied neighbours (0–8). Base case: at least half of one's neighbours are like oneself.
- Move: to the **nearest satisfactory blank square**. Distance is counted in horizontal plus vertical steps (Manhattan distance).
- Order: not fixed. He tried left-to-right / top-left downward, center outwards, and one colour first. The cases were "done by hand and eye", so he followed no exact rule. The order changes the particular outcome much, and the character of the outcome only a little.
- Stop: continue to move the newly discontent until the board is in equilibrium (everyone content). He notes that a suitable blank may not exist for everyone.
- Results with equal numbers and a demand of one half: like-neighbour share rose from about 50% to about 90% (Fig. 8). About two-thirds of both colours had no unlike neighbours.
- **Demand of about one-third gives "slight" segregation.** A demand of one half gives "striking" segregation (p. 158). Segregation rises steeply as the demand goes from about 35% to 50%.
- If the demands of the two colours add up to more than one, segregation is extreme.
- Vacancies limit how much the two colours' like-neighbour ratios can differ. The more demanding colour packs more densely, and vacancy rates differ between territories ("density phenomenon", pp. 159–163).

**Bounded-neighbourhood model (later sections)**: each person cares about the colour ratio of a whole fixed neighbourhood, not about adjacent cells. It leads to the tipping analysis. This module does not need it.

### 4b. NetLogo Segregation model (confirmed from source code)

- World: 51×51 patches. It **wraps** on both axes (a torus). This differs from Schelling's bounded board.
- Setup: each patch is occupied with probability `density` (slider 50–99%, default 95%). Each agent gets a random colour (about 50/50).
- Neighbourhood: the 8 surrounding patches (Moore). The model counts only occupied patches.
- Happy if `similar-nearby >= %-similar-wanted * total-nearby / 100` (slider 0–100, default 30). An agent with no neighbours is happy.
- Move: **random walk**, not nearest satisfactory. Turn to a random heading, step forward a random distance from 0 to 10, and repeat until the patch is empty. **The new spot is not checked for satisfaction.**
- Order: all unhappy agents move each tick (`ask` order is random). Then the model updates everyone.
- Stop: when all agents are happy. The model has no step limit. The Info tab asks the user to find settings where the model "never finishes running".
- Stated outcome: at 30% wanted, the mean same-colour share is about 70%.

### 4c. Results from later literature (confirmed from abstract or paper)

- Gauvin et al. 2009 (Moore neighbourhood, free edges, random agent chosen, moves to a random satisfactory vacancy). Tolerance T = the maximum share of unlike neighbours. Regimes:
  - Low T: a **frozen**, mixed state. Agents reject all vacancies, so the grid stays near its random start.
  - Intermediate T: segregated.
  - High T: mixed.
  - Vacancy above about 50%: diluted segregation.
  - More vacancies move segregation to lower T. The segregated-to-mixed transition is discontinuous at low vacancy. (Approximate values from their Table 1, read through a summary. Check them before quoting numbers.)
- Pancs & Vriend 2007, Zhang 2004: segregation emerges even when agents prefer integration.
- Dall'Asta et al. 2008: phase transitions, coarsening and percolation effects.
- Parable of the Polygons: a 1/3 rule ("move if less than 1/3 of my neighbors are like me") gives visible segregation. 50% gives more.

### 4d. Commonly stated, NOT confirmed

- "Schelling showed that a 1/3 preference produces near-total segregation." This was not confirmed. In the 1971 paper, about one-third gave **slight** segregation on his small hand-run board. The strong results at 1/3 come from later implementations (NetLogo, Parable), which use other rules: wrapping, random moves, and high density.
- "Schelling used a random-relocation rule." This is false for 1971: he used the nearest satisfactory spot.
- "Schelling used coins on a checkerboard." This is partly confirmed. He suggests pennies and nickels on a sheet with 16 columns of one-inch squares (p. 156). We did not confirm anecdotes about his own process.
- Exact content and figures of *Micromotives and Macrobehavior* chapter 4: UNVERIFIED.
- High thresholds (e.g. above 70–80%) never converge in NetLogo: we did not confirm this from a source. It follows from the code (random moves are not checked for satisfaction, and there is no stop limit), but test it in our own build.

## 5. Follow-up check (2026-12-09)

- RAND page confirmed: Schelling, T. C. (1969). *Models of Segregation*. RAND Corporation, RM-6014-RC, 89 pp. Its abstract describes a simulation that "distributes individuals within an area". It does not state the dimension.
- JSTOR 1823701 (AER 59(2)): still UNVERIFIED, because the JSTOR page returned a bot challenge. The page now cites the RAND memo and mentions the AER version as unchecked.
- Parable of the Polygons: the page has no byline and no date. Its press links are dated December 2014. A Creative Commons link slug names "Vi Hart and Nicky Case". The page states this as "about 2014; no byline on the page".
