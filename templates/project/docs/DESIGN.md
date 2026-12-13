# Design

Own interfaces and behavior. Use this for decisions that a future change must respect; do not use it as a scratchpad.

## Scope

<What interface or behavior does this document cover? What is out of scope?>

## Contracts

| Contract | Inputs | Outputs | Errors | Compatibility |
| --- | --- | --- | --- | --- |
| <name> | <shape> | <shape> | <failure semantics> | <versioning rule> |

## States and transitions

<List the meaningful states and the events that move between them. Include empty, loading, error, denied, cancelled, and partial-success states where they exist.>

## Error behavior

- Validation failure: `<message and recovery>`
- Permission or authorization failure: `<message and recovery>`
- Dependency failure: `<retry, timeout, fallback>`
- Partial completion: `<what is retained, what is rolled back>`

## User experience

- Visual intent — <primary action, hierarchy, density, typography and layout across supported sizes and locales>
- Interaction — <feedback, focus, keyboard and touch, motion preferences and recovery without lost work>

## Security and privacy

<Trust boundaries, authorization checks, sensitive data, logging/redaction, and destructive actions.>

## Compatibility and migration

<Versioning, deprecation, data migration, rollout, and rollback.>

## Decisions

Link existing decision records here or use the table for durable decisions.

| Date and owner | Choice and alternatives | Rationale and cost | Revisit when |
| --- | --- | --- | --- |
| <date and owner> | <options for the same outcome> | <trade-off and evidence> | <observable trigger> |

## Related documents

- Product: [PRODUCT.md](PRODUCT.md)
- Architecture: [ARCHITECTURE.md](ARCHITECTURE.md)
- Verification: [QUALITY.md](QUALITY.md)
