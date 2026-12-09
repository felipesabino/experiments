<!-- Original theme brief, saved verbatim from the request that started the Simulation theme (2026-12-09). Do not edit; record changes in DECISIONS.md or ROADMAP.md. -->

# Simulation — An Interactive Laboratory for Computational Science and Complex Systems

## 1. Project context

This project is a new theme within an existing experiments repository, named **Simulation**.

The repository contains experimental applications and interactive explorations. This theme will introduce a collection of browser-based computational simulations designed to explore scientific questions, complex systems, emergent phenomena and different approaches to modeling reality.

The intended audience is initially myself: an experienced software engineer with a strong technical background, an interest in science, and curiosity about how computational simulations can be used to investigate real-world phenomena.

I am not trying to learn programming.

I want to learn how to:

- Think about problems through computational models.
- Translate real-world phenomena into simplified artificial systems.
- Identify relevant variables, mechanisms and constraints.
- Understand how complex behavior emerges from simple rules.
- Select appropriate simulation methodologies.
- Design meaningful computational experiments.
- Evaluate the consequences of modeling assumptions.
- Distinguish genuine emergent behavior from artifacts of implementation.
- Compare competing explanations for the same phenomenon.
- Understand uncertainty, sensitivity, reproducibility and scientific validation.
- Eventually construct my own simulations to investigate questions of interest.

Programming is a means of expressing and testing ideas, not the educational objective.

The project should resemble a collection of interactive scientific investigations, explorable explanations and research laboratories rather than a conventional programming course.

---

## 2. Core product vision

Build a collection of interactive, browser-based scientific experiments, each centered on an interesting question or counterintuitive phenomenon.

Every module should begin with a question that creates genuine curiosity.

Examples:

- Can tolerant individuals create a highly segregated society?
- Can inequality emerge among initially equal individuals?
- How does cooperation survive in a competitive environment?
- Why do systems sometimes collapse suddenly?
- How does coordinated behavior emerge without centralized leadership?
- Can evolution discover solutions that humans would never intentionally design?
- Why do different models of the same phenomenon produce different predictions?
- Under what environmental conditions does a particular size of nomadic group maximize survival?

Each module should provide a fully functional simulation from the beginning.

The user should be able to immediately observe the phenomenon, interact with the simulation, challenge its assumptions, modify its implementation and conduct experiments.

Do not require the user to build basic functionality before exploring the scientific question.

The experience should progress naturally through the following stages:

**Observe → Question → Predict → Experiment → Explain → Challenge → Modify → Discover**

The ultimate objective is to develop the ability to independently investigate new questions using computational simulations.

---

## 3. Educational philosophy

### 3.1. Scientific curiosity comes first

Every module must be motivated by an interesting scientific question.

Do not organize modules around programming concepts, frameworks, algorithms or implementation milestones.

For example, avoid lessons such as:

- Implementing a two-dimensional grid.
- Writing a simulation clock.
- Creating an agent interface.
- Implementing a random number generator.
- Rendering entities using Canvas.

These may be necessary implementation details, but they are not meaningful educational modules for the intended audience.

Instead, introduce these mechanisms when they are relevant to understanding a phenomenon.

### 3.2. Start with a working world

Each module must ship with a complete and functional baseline model.

The user should be able to begin experimenting immediately without reading extensive documentation or writing code.

Provide enough context to understand the question and the essential assumptions, but allow deeper explanations to be discovered progressively.

### 3.3. Encourage prediction before observation

Whenever appropriate, invite the user to predict an outcome before running an experiment.

Examples:

- Will increasing resource availability reduce inequality?
- Will a small minority of selfish agents destabilize a cooperative population?
- Will increasing the average number of connections always accelerate disease transmission?
- Will increasing the size of a nomadic group improve its resilience?

The prediction mechanism should be optional and lightweight.

Do not turn the experience into a school-style quiz.

### 3.4. Embrace unexpected outcomes

Do not artificially constrain models to produce a predetermined educational conclusion.

Experiments may:

- Confirm a hypothesis.
- Reject a hypothesis.
- Produce ambiguous results.
- Reveal unexpected mechanisms.
- Demonstrate that the model is inadequate.
- Expose flaws in the implementation.
- Suggest new research questions.

All of these are valuable outcomes.

### 3.5. Make assumptions explicit

Every simulation is a simplification of reality.

The application should clearly distinguish between:

- Established scientific observations.
- Mathematical relationships.
- Empirical parameters.
- Simplifying assumptions.
- Arbitrary implementation choices.
- Hypothetical behavioral rules.
- Unknown or uncertain mechanisms.

Never present a simulation result as proof of a real-world causal explanation merely because it reproduces an observed phenomenon.

### 3.6. Enable open-ended exploration

Guided investigations are starting points, not restrictions.

The user must be free to:

- Ignore suggested experiments.
- Modify parameters outside suggested ranges when technically valid.
- Change the source code.
- Introduce new mechanisms.
- Remove existing mechanisms.
- Compare alternative implementations.
- Create entirely new experiments using an existing model.

There should be no artificial progression locks, mandatory exercises, grading system or gamification.

---

## 4. Scientific knowledge to develop

Across the collection, introduce the following concepts through practical investigations.

### Modeling and abstraction

- State representation.
- Model boundaries.
- Levels of abstraction.
- Individual versus aggregate representations.
- Spatial versus non-spatial models.
- Discrete versus continuous time.
- Deterministic versus stochastic systems.
- Endogenous versus exogenous variables.
- Model assumptions and simplifications.

### Complex systems

- Emergence.
- Self-organization.
- Local versus global behavior.
- Positive and negative feedback loops.
- Nonlinearity.
- Equilibrium and stability.
- Oscillation.
- Phase transitions.
- Critical thresholds.
- Tipping points.
- Path dependence.
- Hysteresis.
- Resilience.
- Network effects.
- Heterogeneity.

### Behavior and adaptation

- Individual decision-making.
- Partial observability.
- Utility functions.
- Behavioral heuristics.
- Memory.
- Learning.
- Cooperation and competition.
- Collective decision-making.
- Adaptation.
- Evolutionary selection.
- Fitness landscapes.
- Environmental constraints.

### Computational experimentation

- Experimental controls.
- Random seeds.
- Reproducibility.
- Monte Carlo methods.
- Parameter sweeps.
- Replicated experiments.
- Ablation studies.
- Counterfactual experiments.
- Sensitivity analysis.
- Uncertainty quantification.
- Confidence intervals.
- Distribution analysis.
- Statistical interpretation.
- Parameter calibration.
- Model verification.
- Model validation.
- Identifiability.
- Equifinality: different mechanisms producing similar outcomes.

### Optimization and search

- Objective functions.
- Fitness functions.
- Search spaces.
- Local and global optima.
- Evolutionary algorithms.
- Genetic algorithms.
- Multi-objective optimization.
- Exploration versus exploitation.
- Robustness versus optimality.
- Overfitting to simulated environments.

These concepts should appear progressively and naturally. Do not force every module to cover every concept.

---

## 5. Proposed module roadmap

The following roadmap defines the initial direction of the theme.

It is intentionally provisional. Future modules should evolve based on feedback, discoveries and interests arising from completed modules.

Do not implement the entire roadmap at once.

### Module 01 — The emergence of segregation

**Central question:** Can relatively tolerant individuals produce a highly segregated society without intending to do so?

**Baseline model:** Thomas Schelling's segregation model.

A spatial environment contains individuals belonging to two abstract categories. Individuals evaluate their local neighborhood and may relocate when their preferences are not satisfied.

**Scientific concepts:**

- Emergence.
- Microbehavior versus macrobehavior.
- Local interactions.
- Spatial clustering.
- Unintended consequences.
- Equilibrium.
- Update-order effects.

**Suggested investigations:**

- How much individual preference is required to produce segregation?
- Is there a critical threshold?
- How does housing availability influence the result?
- How sensitive are outcomes to initial conditions?
- What happens when individuals have heterogeneous preferences?
- What happens when some individuals actively prefer diversity?
- How does relocation cost change collective outcomes?
- Does the order in which individuals act matter?
- Can initially segregated neighborhoods become integrated?

**Suggested metrics:**

- Average neighborhood similarity.
- Proportion of satisfied individuals.
- Spatial clustering.
- Number of relocations.
- Time to equilibrium.
- Distribution of individual satisfaction.
- Segregation measures.

**Important scientific caveat:** The model demonstrates that particular local preferences can generate segregation under particular assumptions. It does not establish that these preferences explain actual residential segregation, which may involve economic constraints, discrimination, institutions, historical conditions and other mechanisms.

### Module 02 — The emergence of inequality

**Central question:** Can substantial inequality emerge among individuals who start with equal resources and capabilities?

**Baseline model:** A simplified Sugarscape-inspired resource accumulation system.

Individuals move through an environment containing regenerating resources. They collect resources, consume them and accumulate reserves.

Initially, individuals should have identical capabilities so that inequality can be investigated without deliberately introducing inequality through agent attributes.

**Scientific concepts:**

- Stochasticity.
- Path dependence.
- Resource distribution.
- Positive feedback.
- Wealth distributions.
- Heterogeneity.
- Carrying capacity.
- Cumulative advantage.

**Suggested investigations:**

- Does inequality emerge when agents have identical abilities?
- Does the geography of resources influence inequality?
- What happens when resources are uniformly distributed?
- Does resource abundance reduce inequality?
- What happens when accumulated wealth provides additional opportunities?
- Can inheritance amplify existing inequality?
- How does redistribution change long-term outcomes?
- Can inequality coexist with improving living conditions for everyone?

**Suggested metrics:**

- Gini coefficient.
- Median wealth.
- Mean wealth.
- Wealth percentiles.
- Wealth concentration.
- Poverty and starvation rates.
- Population survival.
- Resource consumption.
- Intergenerational mobility, if inheritance is introduced.

Do not assume that inequality is inherently beneficial or harmful. Investigate different measurable outcomes independently.

### Module 03 — The evolution of cooperation

**Central question:** Why does cooperation emerge and persist when selfish behavior can provide individual advantages?

**Baseline model:** An iterated or spatial prisoner's dilemma.

Agents follow strategies that determine whether they cooperate or defect during interactions.

**Scientific concepts:**

- Game theory.
- Reciprocity.
- Evolutionary stability.
- Spatial clustering.
- Reputation.
- Selection pressure.
- Collective versus individual fitness.

**Suggested investigations:**

- When does cooperation outperform defection?
- How does repeated interaction influence cooperation?
- Does cooperation survive when agents interact randomly?
- What happens when agents remember previous interactions?
- Can reputation stabilize cooperation?
- Can spatial clustering protect cooperative strategies?
- How sensitive are outcomes to interaction payoffs?
- What happens when agents make mistakes?
- Can several strategies coexist indefinitely?

**Suggested metrics:**

- Cooperation rate.
- Strategy frequencies.
- Individual payoff.
- Population payoff.
- Strategy persistence.
- Spatial clustering.
- Resistance to invasion by alternative strategies.

Where possible, isolate different mechanisms instead of introducing them simultaneously.

### Module 04 — Collapse, tipping points and resilience

**Central question:** Why can gradually changing environmental conditions lead to sudden systemic collapse?

**Baseline model:** A regenerating resource ecosystem containing consumers.

Consumers may reproduce, consume resources, migrate and die. Resources regenerate according to explicit environmental rules.

Consider including forest-fire percolation as a smaller complementary investigation if it helps explain critical thresholds.

**Scientific concepts:**

- Nonlinear dynamics.
- Feedback loops.
- Carrying capacity.
- Equilibrium.
- Overshoot.
- Phase transitions.
- Resilience.
- Hysteresis.

**Suggested investigations:**

- At what consumption rate does the system become unstable?
- Can abundant resources encourage unsustainable population growth?
- Does the system recover when favorable conditions return?
- Can early-warning indicators predict collapse?
- Does migration improve resilience or simply transfer pressure?
- How does environmental variability change the probability of collapse?
- What happens when resource regeneration is nonlinear?

**Suggested metrics:**

- Population size.
- Resource availability.
- Extinction probability.
- Time to collapse.
- Time to recovery.
- Resource depletion.
- Population oscillation.
- Variance and autocorrelation where relevant.

### Module 05 — The optimal size of nomadic societies

**Central question:** Under which environmental and behavioral conditions does a particular size of nomadic group maximize its probability of survival?

This module should build on concepts explored in earlier investigations.

Begin with a simple ecological and demographic model. Increase complexity only when doing so helps answer a meaningful question.

**Potential mechanisms:**

- Spatially distributed resources.
- Resource regeneration.
- Seasonal variation.
- Individual energy requirements.
- Limited environmental knowledge.
- Group movement.
- Food sharing.
- Births and deaths.
- Individual variation.
- Group formation.
- Group fragmentation.
- Specialization.
- Environmental memory.
- Cooperation and competition between groups.

**Scientific concepts:**

- Multilevel agent-based modeling.
- Collective survival.
- Environmental adaptation.
- Resource constraints.
- Division of labor.
- Risk sharing.
- Multi-objective optimization.
- Competing hypotheses.

**Suggested investigations:**

- How does group size affect survival under different resource conditions?
- Do larger groups better absorb individual losses?
- Do larger groups exhaust local resources more quickly?
- Does food sharing change the relationship between group size and survival?
- Under what conditions does specialization become advantageous?
- Can optimal group sizes emerge without being explicitly encoded?
- What happens when groups can split or merge?
- Does environmental knowledge provide greater benefits to larger groups?
- Is there an optimal size, or a range of viable sizes?
- Do different objectives produce different optimal configurations?

**Suggested metrics:**

- Group survival probability.
- Individual survival probability.
- Population growth.
- Average health and energy.
- Resource consumption.
- Starvation frequency.
- Migration distance.
- Group fragmentation rate.
- Resilience to environmental shocks.
- Long-term population viability.

Carefully distinguish model assumptions from established anthropological knowledge.

Avoid introducing rules that directly encode the conclusion the experiment is intended to discover.

For example, do not introduce an arbitrary social coordination penalty that guarantees the failure of large groups and then claim to have discovered an optimal group size.

### Future module candidates

These modules are potential directions rather than immediate implementation requirements:

- Boids and decentralized coordination.
- Predator–prey population dynamics.
- Infectious disease diffusion.
- Network formation and information propagation.
- Cultural evolution and transmission.
- Evolution of virtual creatures.
- Traffic and spontaneous congestion.
- Queueing systems and discrete-event simulation.
- Urban growth and spatial economic activity.
- Language evolution.
- Market formation and specialization.
- Collective decision-making.
- Emergence of institutions.
- Evolutionary optimization and fitness landscapes.

Additional modules should introduce new simulation methodologies rather than simply applying the same agent-based engine to different topics.

---

## 6. Comparing simulation paradigms

A major educational objective is understanding that no single simulation methodology is universally appropriate.

Over time, the theme should expose the user to:

| Methodology | Typical representation |
|---|---|
| Agent-based modeling | Independent entities with state and behavior |
| Cellular automata | Spatial cells governed by local rules |
| System dynamics | Aggregate stocks, flows and feedback |
| Differential equations | Continuous mathematical relationships |
| Discrete-event simulation | Events scheduled at specific times |
| Network simulation | Nodes and relationships |
| Monte Carlo simulation | Repeated stochastic sampling |
| Physics-based simulation | Forces, constraints and physical laws |
| Evolutionary simulation | Variation, selection and inheritance |
| Reinforcement learning | Policies learned through interaction |

Whenever scientifically useful, implement multiple representations of the same phenomenon.

For example, an infectious disease module could compare:

- A compartmental SIR model based on differential equations.
- A spatial agent-based model.
- A cellular automaton.
- A social network model.

The educational value comes from investigating:

- What each representation assumes.
- What information it discards.
- What phenomena it can reproduce.
- Where its predictions diverge from alternative models.
- Which questions it is suitable for answering.
- How its computational requirements differ.

Do not force every simulation methodology into a universal engine.

---

## 7. Standard structure of an investigation

Each module should contain the following components, adapted to the specific scientific question.

### 7.1. Introduction

A concise, engaging introduction that establishes:

- The central question.
- Why the question is interesting.
- Relevant real-world phenomena.
- The scientific or historical context.
- What the baseline simulation attempts to represent.

Avoid unnecessarily long introductory text.

The simulation should be available early in the experience.

### 7.2. Interactive baseline model

Provide an immediately usable visual simulation with sensible default parameters.

The user should be able to:

- Start.
- Pause.
- Resume.
- Advance one step.
- Advance multiple steps.
- Reset.
- Generate new initial conditions.
- Reuse an existing random seed.
- Change simulation speed.
- Inspect individual entities.
- Modify relevant parameters.

Where meaningful, allow comparisons between initial and current conditions.

### 7.3. Model explanation

Describe the model in plain language and, where useful, mathematical notation.

Include:

- Environment representation.
- Entity types.
- State variables.
- Initialization.
- Behavioral rules.
- Time representation.
- Update scheduling.
- Sources of randomness.
- Boundary conditions.
- Termination conditions.
- Metrics.

A technically experienced user should be able to understand the model without reverse-engineering the entire application.

### 7.4. Guided investigations

Provide approximately three to six genuinely interesting investigations per module.

Each investigation should contain:

1. A scientific question.
2. Relevant background or intuition.
3. An optional prediction.
4. A proposed experimental procedure.
5. The metrics to observe.
6. Questions for interpreting the results.
7. Potential alternative explanations.
8. Suggestions for challenging the model.

Do not immediately reveal the expected outcome.

Where there is an established theoretical result, allow the user to explore first and reveal the explanation afterward.

### 7.5. Model assumptions and limitations

Make assumptions visible and inspectable.

For each important assumption, explain:

- What the assumption is.
- Why it was introduced.
- Whether it is necessary or merely convenient.
- How it might affect the results.
- How it could be tested or replaced.

Consider presenting assumptions using categories such as:

- Empirically motivated.
- Theoretically motivated.
- Simplifying assumption.
- Arbitrary implementation choice.
- Experimental variable.

### 7.6. Open-ended challenges

Suggest modifications that introduce alternative mechanisms or challenge the baseline explanation.

These should not be mandatory programming exercises.

For example:

> The current model assumes that every individual has the same neighborhood preferences. What happens when preferences vary between individuals? Modify the model, design an experiment and compare the results.

The interesting challenge is deciding how to represent heterogeneous preferences and how to measure their effects, not writing a loop.

### 7.7. References

Provide relevant references to:

- Foundational papers.
- Scientific publications.
- Books.
- Established models.
- Existing implementations.
- Relevant mathematical concepts.
- Further reading.

Clearly distinguish primary scientific sources from educational explanations.

Verify references before including them. Do not invent citations, publications or URLs.

---

## 8. User experience

### 8.1. Overall identity

The experience should feel like a modern scientific research workstation combined with an explorable explanation.

It should not resemble:

- A beginner programming tutorial.
- A school learning management system.
- A generic administration dashboard.
- A collection of disconnected sliders.
- A video game with artificial achievement systems.
- A dense academic paper reproduced as a web page.

The interface should encourage curiosity, experimentation and reflection.

### 8.2. Recommended desktop layout

Consider a layout containing:

- Investigation and scientific context.
- Main simulation visualization.
- Parameter controls.
- Live measurements.
- Experiment results.
- Model assumptions.
- Expandable source editor.
- Research notes.

The exact layout should depend on the simulation.

Do not impose a rigid dashboard structure on every module.

The simulation should generally be the most prominent visual element.

Allow secondary panels to collapse or expand.

### 8.3. Progressive disclosure

Initially expose:

- The central question.
- A working visualization.
- Essential controls.
- A small number of meaningful measurements.

Reveal more advanced capabilities as requested:

- Additional parameters.
- Individual entity inspection.
- Detailed assumptions.
- Alternative visualizations.
- Source code.
- Batch execution.
- Statistical analysis.
- Experimental comparisons.

The interface should remain approachable despite its technical depth.

### 8.4. Parameter exploration

Parameters should be:

- Clearly named.
- Accompanied by concise explanations.
- Expressed in meaningful units where applicable.
- Associated with valid ranges and defaults.
- Grouped according to their scientific role.

Distinguish between:

- Environmental parameters.
- Initial conditions.
- Agent characteristics.
- Behavioral mechanisms.
- Simulation execution settings.
- Visualization settings.

Changing visual settings or simulation speed must not unintentionally alter scientific outcomes.

Make it clear whether changing a parameter affects the current simulation immediately or requires reinitialization.

### 8.5. Entity inspection

Where applicable, selecting an entity should expose its current state.

Depending on the module, this could include:

- Position.
- Energy.
- Wealth.
- Health.
- Strategy.
- Local environment.
- Decision-making inputs.
- Recent actions.
- Group membership.
- Relevant historical state.

Whenever feasible, explain why an entity performed a particular action.

This is important for understanding the connection between microscopic rules and macroscopic outcomes.

### 8.6. Time and history

Support useful forms of temporal exploration:

- Step-by-step execution.
- Configurable playback speed.
- Historical charts.
- Event inspection.
- Initial versus current state comparisons.
- Checkpoints or snapshots when practical.

Full replay, reverse execution and persistent event histories are potential enhancements, not mandatory features for the first module.

---

## 9. Editable model source code

The ability to modify simulation implementations is a central requirement.

The platform must not be limited to parameter adjustment.

The user should eventually be able to modify:

- Environment generation.
- Initialization rules.
- Agent state.
- Behavioral mechanisms.
- Agent interactions.
- Simulation scheduling.
- Resource dynamics.
- Termination conditions.
- Measurement functions.
- Experiment definitions.

### 9.1. Source editor behavior

Provide an embedded source editor with appropriate syntax highlighting and useful diagnostics.

The workflow should be:

1. Inspect the existing model.
2. Modify its implementation.
3. Compile or interpret the changes.
4. Report errors clearly.
5. Execute the modified simulation.
6. Compare the results with the baseline model.

Keep the original implementation accessible.

The user must be able to restore the baseline without losing previously saved experiments or variants.

### 9.2. Avoid artificial educational restrictions

Do not restrict the editor to isolated functions solely because a module is considered introductory.

The audience is technically experienced.

It is acceptable to initially highlight the most relevant function for a particular investigation, but the complete model implementation should remain accessible.

### 9.3. Model variants

Treat modifications as experimental variants.

Where practical, support:

- Named model variants.
- Forking the baseline.
- Local persistence.
- Source comparison.
- Metadata and descriptions.
- Explicit model version identifiers.
- Comparing experiments across variants.

A model variant must be associated with the exact source used to generate its results.

Do not silently overwrite previous experimental configurations when the source changes.

### 9.4. AI-assisted implementation

The user may use external coding agents to implement new mechanisms or experimental variations.

The repository should make this easy by keeping:

- Model source files accessible.
- Interfaces explicit.
- Dependencies understandable.
- Assumptions documented.
- Execution contracts stable.
- Tests available.
- Experimental configuration serializable.

Do not require an integrated AI assistant or external API for the initial implementation.

---

## 10. Scientific experiment runner

The experiment runner is as important as the visual simulations.

Watching a single simulation is useful for developing intuition, but it is generally insufficient for drawing reliable conclusions about stochastic systems.

### 10.1. Single-run mode

Single-run mode prioritizes visualization and understanding individual behavior.

It should expose:

- Current timestep.
- Simulation seed.
- Current model version.
- Active parameters.
- Current measurements.
- Entity state where relevant.

### 10.2. Batch mode

Batch mode prioritizes execution and measurement.

It should:

- Execute the simulation without unnecessary rendering.
- Run multiple independent repetitions.
- Accept reproducible random seeds.
- Support parameter sweeps.
- Report progress.
- Support cancellation.
- Collect consistent metrics.
- Record failed runs separately.
- Avoid blocking the main browser interface.

Example experiment:

```typescript
{
  name: "Group size and survival",
  parameters: {
    groupSize: [5, 10, 20, 40, 80, 160],
    regeneration: [0.1, 0.3, 0.5],
    cooperation: [true, false]
  },
  repetitions: 50,
  maxSteps: 3650,
  metrics: [
    "survival",
    "meanEnergy",
    "population",
    "distanceTravelled"
  ]
}
```

This configuration produces 1,800 independent runs.

### 10.3. Experimental controls

Encourage comparisons that isolate the mechanism being investigated.

Support, when scientifically meaningful:

- Identical initial conditions.
- Shared seed sets across configurations.
- Independent repetitions.
- Parameter changes one at a time.
- Factorial combinations.
- Alternative model variants.
- Mechanism ablations.

Do not confuse a seed with a complete guarantee of equivalent stochastic events when two models consume random numbers differently.

### 10.4. Results metadata

Every experiment result should retain sufficient metadata to understand and reproduce it.

Where relevant, store:

- Experiment identifier.
- Module identifier.
- Model version or source hash.
- Complete parameters.
- Initial conditions or initialization specification.
- Random seeds.
- Number of repetitions.
- Termination conditions.
- Metric definitions.
- Runtime.
- Execution errors.
- Execution environment or runtime version when relevant.
- Timestamp.

Do not display experimental results without associating them with the conditions that generated them.

### 10.5. Statistical interpretation

Support appropriate summaries, including:

- Mean.
- Median.
- Variance.
- Standard deviation.
- Quantiles.
- Distributions.
- Outcome probabilities.
- Confidence intervals where appropriate.
- Number of observations.
- Individual trajectories.

Avoid presenting a mean curve as the only evidence when different runs have radically different outcomes.

For example, a population may either survive or become extinct. Averaging the two categories could produce a trajectory that represents neither outcome.

Keep underlying observations accessible.

---

## 11. Visualization and evidence

Choose visualizations according to the scientific question.

Potential visualizations include:

- Spatial grids.
- Continuous two-dimensional environments.
- Agent movement trajectories.
- Resource heatmaps.
- Network graphs.
- Population time series.
- Histograms.
- Empirical cumulative distributions.
- Scatter plots.
- Box plots.
- Parameter sweep heatmaps.
- Phase diagrams.
- Strategy distributions.
- Correlation plots.
- Genealogies.
- Event timelines.
- Side-by-side model comparisons.

Do not add charts solely for decorative purposes.

Every chart should help answer a question or expose something about the simulation.

All charts must clearly identify:

- The metric being displayed.
- Its units, where applicable.
- The applicable time or experimental dimension.
- The relevant simulation or model variant.
- Whether the data represents a single run or multiple runs.

Never present fabricated demonstration results as actual simulation output.

Placeholder data is acceptable during development only when explicitly labeled and removed or isolated before module completion.

---

## 12. Research notebook

Consider providing lightweight facilities for recording:

- Questions.
- Hypotheses.
- Predictions.
- Observations.
- Unexpected outcomes.
- Experimental configurations.
- Model modifications.
- Conclusions.
- Remaining uncertainties.

The notebook should ideally associate entries with actual experiments or model variants.

Initially, simple local persistence or exportable Markdown is sufficient.

Do not build an elaborate note-taking application.

The purpose is preserving the intellectual progression of an investigation.

---

## 13. Technical principles

### 13.1. Respect the existing repository

Before implementation:

- Inspect the repository structure.
- Read existing architectural and contributor documentation.
- Identify established technology choices.
- Understand how existing experiments are organized.
- Identify shared components and infrastructure.
- Review existing styling and design conventions.
- Understand routing, deployment, testing and build processes.

The simulation theme must integrate naturally into the repository.

Do not introduce a separate application architecture or replace existing infrastructure without a demonstrated need.

### 13.2. Browser-first execution

Initial simulations should run entirely in the browser.

Prefer:

- Static deployment.
- No mandatory accounts.
- No mandatory backend.
- No external API dependency for simulation execution.
- Local state persistence.
- Exportable experimental results.
- Offline-compatible assets where practical.

The browser should be sufficient for the initial modules.

### 13.3. Prefer TypeScript or the repository's existing language

If compatible with the repository, TypeScript is the preferred initial implementation language.

It provides:

- Readable simulation code.
- Straightforward browser execution.
- Accessible source editing.
- Type safety.
- Easy integration with existing JavaScript tooling.
- Support for isolated execution in Web Workers.

Do not introduce Python, Rust, C++ or other languages unless there is a specific scientific, educational or performance justification.

### 13.4. Separate the model from presentation

Simulation logic should not depend directly on:

- React or other UI frameworks.
- DOM elements.
- Canvas rendering.
- Chart libraries.
- Browser events.
- Application routing.

A model should be executable independently of the visual interface.

A conceptual simulation contract might look like:

```typescript
interface SimulationModel<State, Config, Metrics> {
  initialize(config: Config, seed: number): State;

  step(state: State): void;

  measure(state: State): Metrics;

  isFinished(state: State): boolean;
}
```

This is illustrative, not a mandatory interface.

Adapt it to the actual needs of the simulations and existing repository conventions.

Different simulation paradigms may require different execution contracts.

### 13.5. Separate simulation time from rendering time

Do not couple scientific outcomes to animation frame rates.

The simulation should support:

- Fixed or otherwise explicitly defined timesteps.
- Execution independent of rendering.
- Headless execution.
- Rendering at configurable frequencies.
- Batch execution without visual updates.

Running the same deterministic configuration at different playback speeds should produce the same scientific result.

### 13.6. Randomness and reproducibility

Use explicit, seeded random number generation.

Avoid uncontrolled uses of `Math.random()` within simulation logic.

Ensure that:

- Initialization is reproducible.
- Behavioral randomness is reproducible.
- Random seeds are visible.
- Experiment configurations record their seeds.
- Rendering does not consume simulation randomness.
- Resetting the same configuration reproduces the same trajectory, subject to documented runtime limitations.

Consider independent random streams for different mechanisms if this becomes useful for experimental comparisons.

### 13.7. Browser execution isolation

Editable model code must execute outside the main application UI thread.

Consider Web Workers for simulation execution and cancellation.

For arbitrary editable source, establish appropriate execution isolation. Web Workers alone are not a complete security sandbox.

Depending on the deployment model, consider:

- Sandboxed execution contexts.
- Isolated origins.
- Restrictive Content Security Policy.
- Controlled message protocols.
- Execution time limits.
- Worker termination.
- Resource limits where feasible.
- Restrictions on network and storage access.
- Validation of incoming and outgoing messages.

An infinite loop or faulty user modification must not permanently freeze the application.

Do not execute arbitrary edited code in the primary application context.

### 13.8. In-browser compilation

Investigate suitable browser-based source transformation or compilation tools.

Potential options:

- Native JavaScript modules.
- TypeScript transpilation.
- `esbuild-wasm`.
- Existing repository tooling.

The initial goal is a reliable edit–execute–inspect cycle.

Do not build an elaborate browser IDE unless necessary.

### 13.9. WebAssembly

WebAssembly is not an initial requirement.

JavaScript and TypeScript should be sufficient for the early simulations.

Investigate WASM when:

- Profiling reveals an actual performance bottleneck.
- Large parameter sweeps become impractical.
- An existing scientific library provides substantial value.
- A module specifically explores computational performance.
- A simulation requires an established native physics engine.

AssemblyScript could be interesting because its compiler can be used programmatically, including in browser-based environments.

Pyodide could be useful for Python-based scientific models.

However, these approaches have different capabilities and trade-offs.

If introduced, verify:

- Browser compilation feasibility.
- Compiler loading costs.
- Compilation latency.
- Memory management.
- Debugging experience.
- Interoperability with JavaScript.
- Reproducibility.
- Actual performance improvements.

Do not assume WASM is faster for every workload.

A future experiment comparing equivalent implementations in JavaScript, optimized JavaScript and WASM could itself become an educational module.

### 13.10. Performance

Favor simplicity and correctness before optimization.

Potential optimizations, when justified:

- Typed arrays.
- Efficient spatial indexing.
- Reduced allocations.
- Worker pools.
- Transferable buffers.
- Incremental metric collection.
- Batched rendering.
- Canvas 2D.
- WebGL.
- WebGPU.
- WebAssembly.

Establish actual performance measurements before introducing significant architectural complexity.

Do not optimize hypothetical workloads that do not yet exist.

---

## 14. Architecture evolution

Avoid prematurely creating a universal simulation engine.

The first module should be relatively self-contained.

Extract shared abstractions only when:

- A second module demonstrates the same need.
- The abstraction is scientifically appropriate for both.
- Sharing meaningfully reduces duplication.
- The resulting interface does not obscure model behavior.

Potential reusable capabilities include:

- Seeded random number generation.
- Execution lifecycle.
- Worker communication.
- Parameter definitions.
- Source compilation.
- Experiment execution.
- Statistical summaries.
- Result persistence.
- Charts.
- Entity inspection.
- Model variants.
- Research notes.

Do not force shared abstractions for:

- All environment types.
- All agent representations.
- All simulation schedules.
- All rendering strategies.
- All scientific measurements.

Some duplication between early modules is preferable to a poorly designed abstraction.

The architecture should evolve from concrete implementations rather than speculative requirements.

---

## 15. Scientific verification and testing

Testing must extend beyond normal application correctness.

### 15.1. Software correctness

Verify:

- Model initialization.
- State transitions.
- Parameter validation.
- Execution controls.
- Error handling.
- Source compilation.
- Worker cancellation.
- Persistence.
- Reset behavior.
- Rendering.
- Batch execution.

### 15.2. Scientific correctness

Verify model-specific invariants.

Examples:

- A closed population cannot gain individuals without a birth or immigration mechanism.
- An entity cannot occupy an invalid spatial position.
- Conserved quantities remain conserved.
- Resource levels remain within defined bounds.
- Identical seeds and configurations reproduce identical outcomes where expected.
- Playback speed does not alter model behavior.
- Disabling a mechanism actually removes its influence.
- Metrics are calculated according to their documented definitions.

Use limiting cases where possible.

For example:

- A population with no movement cannot produce movement-driven spatial segregation.
- An environment with zero resource regeneration cannot replenish consumed resources.
- A cooperation model with no interactions cannot generate interaction-based rewards.

### 15.3. Verification versus validation

Clearly distinguish:

**Verification:** Does the implementation correctly execute the intended model?

**Validation:** Does the model adequately represent the real-world phenomenon for the intended scientific question?

Passing software tests does not establish real-world validity.

### 15.4. Expected scientific behavior

Where the baseline model has established theoretical or empirical properties, verify that the implementation reproduces appropriate qualitative behavior.

Do not tune arbitrary parameters solely to produce an attractive demonstration.

If the implementation differs from the original scientific model, document those differences.

### 15.5. Statistical testing

For stochastic behavior:

- Avoid relying on one arbitrarily selected seed.
- Use multiple repetitions.
- Establish tolerances appropriately.
- Record unusual outcomes.
- Avoid fragile tests that assume every run produces the same qualitative result.

Scientific findings should not depend on conveniently selected demonstrations.

---

## 16. Design and implementation workflow

This theme must be developed sequentially.

The user intends to personally explore each module before deciding how the next one should be built.

### 16.1. One module at a time

Do not implement multiple scientific modules in parallel.

Do not automatically move on to the next module after completing the current one.

The initial assignment is Module 01 only.

Later modules require explicit authorization.

Shared infrastructure may be introduced during the current module when it directly supports its requirements.

Do not implement future infrastructure merely because it appears on the roadmap.

### 16.2. Before implementing a module

Prepare a concise module specification containing:

1. The central scientific question.
2. Relevant scientific background.
3. Verified references.
4. The selected simulation paradigm.
5. The baseline model.
6. Explicit model assumptions.
7. State variables.
8. Behavioral and environmental mechanisms.
9. Scheduling and update rules.
10. Experimental parameters.
11. Proposed metrics.
12. Guided investigations.
13. Visualization requirements.
14. Editable source requirements.
15. Known limitations.
16. Acceptance criteria.

Identify important alternatives and explain why the selected model is appropriate.

Do not spend excessive time on administrative planning.

Resolve ordinary implementation decisions autonomously and document meaningful decisions.

Ask the user only when a genuinely consequential ambiguity cannot reasonably be resolved from the specification and repository context.

### 16.3. During implementation

Maintain a clear separation between:

- Scientific modeling decisions.
- Software architecture decisions.
- UX decisions.
- Implementation details.

Record decisions that could materially affect experimental outcomes.

Use the repository's existing conventions for documentation, task tracking and testing.

Do not introduce a separate management system unless necessary.

### 16.4. Before declaring completion

Perform:

- Automated tests.
- Browser-based functional verification.
- Scientific invariant checks.
- Reproducibility checks.
- Basic performance profiling.
- Review of assumptions and documentation.
- Verification that visualizations reflect actual simulation state.
- Verification that editable source is genuinely executable.
- Verification that experimental results can be reproduced.

Where multiple agents are involved, assign independent verification to an agent that did not implement the relevant mechanism, when practical.

Do not treat an implementation agent's claim of completion as sufficient evidence.

### 16.5. Module handoff

At the end of each module, provide a handoff containing:

- What was built.
- How to access it.
- Scientific concepts introduced.
- The baseline model and important assumptions.
- Suggested experiments to try first.
- Interesting observations discovered during testing.
- Known limitations.
- Deviations from the specification.
- Architectural decisions.
- Test results.
- Remaining issues.
- Potential improvements.
- Questions that could inform subsequent modules.

Clearly distinguish actual observed simulation results from theoretical expectations.

Then stop.

Do not begin the next module until the user has explored the current one and provided feedback or explicit authorization.

### 16.6. Incorporate user feedback

After the user has explored a module:

- Review their observations.
- Identify sources of confusion.
- Identify interesting discoveries.
- Improve scientific explanations where necessary.
- Fix usability issues.
- Reconsider the proposed roadmap.
- Determine which new scientific question would be most valuable next.

Treat the roadmap as adaptable, not contractual.

---

## 17. First implementation assignment — Module 01

Implement the first module: **The emergence of segregation**.

This module should establish the initial educational experience and technical foundations of the simulation theme.

### 17.1. Scientific objective

Investigate how local individual preferences can produce macroscopic spatial segregation under simplified conditions.

Research Thomas Schelling's original model and relevant educational or scientific implementations before defining the baseline rules.

Clearly document how the implemented version relates to the original model.

### 17.2. Initial model

A reasonable starting point is:

- A two-dimensional grid.
- Two abstract categories of individuals.
- Empty cells representing available locations.
- Configurable population composition.
- Configurable vacancy proportion.
- A neighborhood definition.
- A similarity-based satisfaction criterion.
- Relocation by dissatisfied individuals.
- A seeded initialization process.
- Explicit update scheduling.

Important choices that must be documented include:

- Moore versus von Neumann neighborhoods.
- Edge behavior.
- Whether vacant cells count toward neighborhood composition.
- Behavior when an individual has no occupied neighbors.
- Whether relocation destinations must satisfy preferences.
- Whether destinations are randomly selected.
- Whether actions are sequential or simultaneous.
- How individuals are selected to act.
- How conflicts over destinations are resolved.
- How convergence is defined.

These choices are scientifically meaningful and should not remain hidden implementation details.

### 17.3. Baseline visualization

Provide:

- An interactive spatial grid.
- Distinguishable colors for both categories.
- Clearly visible vacant cells.
- Current simulation timestep.
- Number of dissatisfied individuals.
- A meaningful measure of neighborhood similarity.
- Relocation activity.
- Historical measurements.

Consider an optional visualization highlighting dissatisfied individuals or showing local similarity.

Selecting an individual should reveal:

- Its category.
- Its position.
- Its neighborhood.
- Its similarity ratio.
- Its satisfaction threshold.
- Whether it is satisfied.

### 17.4. Parameters

Initial configurable parameters should include:

- Grid size.
- Population composition.
- Vacancy proportion.
- Minimum preferred similarity.
- Random seed.
- Execution speed.
- Maximum simulation duration.

Additional mechanisms may be introduced as model variants rather than immediately increasing the number of baseline controls.

### 17.5. Guided investigations

Implement at least the following investigations.

#### Investigation A — Individual preferences and collective outcomes

Explore how changing the similarity threshold changes spatial patterns.

Questions:

- Can individuals who tolerate a substantial number of dissimilar neighbors still generate segregation?
- Does spatial segregation increase smoothly as preferences change?
- Under what conditions does the simulation fail to converge?

#### Investigation B — Initial conditions and randomness

Run the same parameters with several random seeds.

Questions:

- Do different initial arrangements generate different final outcomes?
- Is the average behavior consistent?
- Are some spatial patterns difficult to reproduce?
- How much information is lost by examining only a single run?

#### Investigation C — Housing availability

Vary the proportion of vacant cells.

Questions:

- Does housing availability change the speed of segregation?
- Does it change the final spatial pattern?
- Can low availability prevent dissatisfied individuals from relocating effectively?

#### Investigation D — Challenge the baseline assumptions

Inspect and modify the behavioral rules.

Possible modifications:

- Heterogeneous individual thresholds.
- Diversity-seeking individuals.
- Relocation costs.
- Limited knowledge of vacant locations.
- Different neighborhood definitions.
- Alternative update scheduling.

Compare modified models with the original baseline.

#### Investigation E — Your first computational experiment

Run a parameter sweep across similarity thresholds and multiple random seeds.

Expose:

- Mean outcomes.
- Variation between runs.
- Convergence frequency.
- Spatial similarity.
- Relocation activity.
- Time to convergence.

Encourage interpretation of distributions rather than relying solely on a representative run.

### 17.6. Minimum technical capabilities

Module 01 should establish:

- Integration into the existing experiments repository.
- Simulation theme navigation.
- A working simulation.
- Parameter controls.
- Deterministic initialization and reset.
- Execution controls.
- Entity inspection.
- Scientific explanations.
- Guided investigations.
- Accessible baseline model source.
- In-browser modification and execution of model source.
- Safe handling of invalid or nonterminating source where practical.
- Basic model variant management.
- Batch execution.
- Basic experimental result visualization.
- Exportable experiment configurations and results.
- Scientific and software correctness tests.

Keep each capability proportionate to the needs of this module.

### 17.7. Explicit non-goals

Do not implement:

- Subsequent scientific modules.
- A universal simulation engine.
- A full browser IDE.
- Mandatory authentication.
- Cloud synchronization.
- Collaborative editing.
- Integrated AI assistants.
- Server-based distributed computation.
- WASM optimization without demonstrated need.
- General-purpose experiment dashboards unrelated to the module.
- Complex account or permission systems.
- Artificial educational progression mechanisms.

### 17.8. Acceptance criteria

The module is complete when:

- A user can immediately run and inspect the baseline model.
- The scientific question is understandable without reading source code.
- Relevant assumptions are explicitly documented.
- Parameters have meaningful effects.
- The simulation remains reproducible under equivalent conditions.
- The user can inspect individual behavior.
- The user can modify the actual model implementation and execute the changes in the browser.
- The original implementation can be restored.
- At least one meaningful batch experiment can be executed.
- Experimental results are generated by the actual model.
- Results can be associated with parameters, seeds and model versions.
- Guided investigations encourage reasoning rather than teaching programming.
- Known scientific limitations are clearly explained.
- The module integrates naturally into the existing repository.
- Tests verify the important behavioral and scientific invariants.
- The application has been functionally verified in a browser.

A visually impressive simulation without reliable experimental capabilities does not satisfy these requirements.

An elaborate experiment infrastructure without an engaging scientific investigation does not satisfy them either.

---

## 18. References and inspirations

Investigate these resources as appropriate:

- Thomas Schelling — *Micromotives and Macrobehavior*.
- Joshua Epstein and Robert Axtell — *Growing Artificial Societies*.
- Donella Meadows — *Thinking in Systems*.
- Melanie Mitchell — *Complexity: A Guided Tour*.
- Santa Fe Institute — Complexity Explorer.
- NetLogo Models Library.
- Nicky Case — *The Evolution of Trust*.
- Explorable Explanations.
- Daniel Shiffman — *The Nature of Code*.
- Observable notebooks.

Use these resources as scientific, educational and interaction-design inspiration.

Do not reproduce copyrighted explanatory content or copy existing experiences unnecessarily.

Research additional primary sources separately for each module.

---

## 19. Final implementation instructions

Begin by inspecting the existing repository and identifying the appropriate integration point for the Simulation theme.

Then research and specify Module 01.

Proceed with implementation of that module using the repository's established architecture and conventions wherever reasonable.

Prioritize scientific clarity, interactive experimentation and correctness over architectural sophistication.

Remember:

- The user is an experienced software engineer.
- Programming is not the challenge.
- The scientific investigation is the product.
- The source code is an instrument for expressing alternative hypotheses.
- Every module should be useful before the user writes any code.
- Every important modeling assumption should be open to examination.
- A simulation is not evidence about the real world unless its applicability has been justified.
- Unexpected results are opportunities for investigation.
- Shared architecture should emerge from actual requirements.
- Build one module at a time.

Complete Module 01, verify it, provide the handoff and stop.

Do not proceed to Module 02 without explicit authorization.

---

How I would organize the agent work
Given that we will be developing this through successive coding-agent sessions, I would separate the permanent theme specification from the evolving module specifications and research findings.

Something like this, adapted to your existing repository conventions:
simulation/
├── THEME.md
├── ROADMAP.md
├── DECISIONS.md
├── modules/
│   ├── 01-segregation/
│   │   ├── SPEC.md
│   │   ├── MODEL.md
│   │   ├── REFERENCES.md
│   │   ├── INVESTIGATIONS.md
│   │   ├── HANDOFF.md
│   │   └── ...
│   ├── 02-inequality/
│   ├── 03-cooperation/
│   ├── 04-collapse/
│   └── 05-nomadic-societies/
└── shared/


I would save the original prompt as THEME.md. The individual module specifications should be substantially smaller and generated when I decide to start each module.
Suggested agent responsibilities
Agent	Responsibility
Scientific researcher	Investigate the original models, scientific literature and assumptions
Scientific modeler	Translate the research into explicit computational mechanisms
UX and educational designer	Design the investigation and interactive learning experience
Implementation agent	Implement the simulation and its interface
Independent verification agent	Challenge the model, test invariants and identify misleading results

These are roles, not necessarily five separate concurrent sessions. One agent could perform several of them, but I would keep scientific verification independent whenever possible.
