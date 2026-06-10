# Composition Spec — The Live Assembler

**Lives in:** `/web` (`/lib/name-composition.ts`, `/app/api/names/[entity_id]/route.ts`) · **Companion to:** schema-spec.md v3, pages-and-generator-spec.md

Composes display names from approved components at request time. **No LLM is ever called here.** Target: < 100ms server time per batch.

---

## 1. Endpoint

`GET /api/names/[entity_id]`

| Param | Default | Notes |
|---|---|---|
| `count` | 12 | max 24 |
| `gender` | any | one of the entity's `gender_options`; `any` mixes, with neutral components valid for every gender |
| `length` | any | filters each component's stored `length_bucket` |
| `mode` | `default` | `child` switches the pattern (see §5) |
| `lock_<type>` | — | a **component id** per locked type, e.g. `lock_given=<uuid>`; repeated across the whole batch |

No session state, no exclude lists. Repeat-avoidance is the client's job (§6).

**Response:**

```json
{
  "names": [
    {
      "text": "Aelindra Galanwen",
      "pronunciation": "ay-LIN-druh GAL-an-wen",
      "parts": [
        {"component_id": "…", "type": "given",  "value": "Aelindra",
         "pronunciation": "ay-LIN-druh", "meaning": "starlight-born"},
        {"component_id": "…", "type": "family", "value": "Galanwen",
         "pronunciation": "GAL-an-wen", "meaning": "moon-song"}
      ]
    }
  ]
}
```

The composed `pronunciation` is the parts' respellings joined with spaces. `parts` carries ids so the client can lock specific components and show per-part meanings.

## 2. Pipeline

1. Load the entity (must be `published` for the public route); parse `naming_pattern` (e.g. `{given} {family}`, `{given} {epithet?}`). `?` marks optional types.
2. Per required type: query `name_components` for `entity_id` + `component_type` + `status='approved'`, applying gender (requested gender OR `gender is null`) and length filters. Uses the `(entity_id, component_type, gender, status)` index.
3. If any **required** type's filtered pool is empty → return `200` with `names: []` and a `reason` field; the UI shows the empty state with "clear filters". Optional types with empty pools are simply omitted.
4. Sample and compose per §3–4.

## 3. Sampling and diversity

Per slot, sample uniformly at random from the filtered pool, then apply within-batch diversity: reject the candidate if, against any same-type component already chosen for this batch, **normalized Levenshtein similarity ≥ 0.7** (i.e. `1 − distance/maxLen`) **or the first 4 characters match** (case-insensitive). Retry up to 12 times per slot, then accept the last candidate (graceful degradation beats failure on small pools). Also reject exact duplicate *composed* names within the batch.

Optional types (`{epithet?}`) are included with probability 0.5 per name, giving natural variety between "Vornaxis" and "Vornaxis the Cinderwing".

## 4. Locks

A `lock_<type>` id is validated (must be an approved component of that type for this entity; otherwise ignored) and substituted into every name in the batch; only unlocked slots are sampled. Diversity rules apply to unlocked slots only.

## 5. Child mode

`mode=child` is a convention, not config: the effective pattern becomes exactly `{child}`. The UI shows the toggle only when the entity has ≥1 approved `child` component (the entity payload includes per-type approved counts for this). Gender filter is ignored in child mode (child names are traditionally neutral); length still applies.

## 6. Initial render and repeat-avoidance

- **First batch:** the entity page calls the composition function **directly server-side** (no HTTP hop) at render time and passes the result as props. ISR caches the page, so the initial batch changes on each revalidation — stable per cached page (no hydration mismatch), fresh over time.
- **"Generate more":** client fetch. The client keeps a per-session set of seen `text` values, silently drops repeats, and over-fetches to compensate (request `count + 4`, display `count`). If the visible result still falls short after two fetches, show what exists — small pools exhaust honestly rather than looping.
- Locked rerolls naturally repeat the locked part; the seen-set keys on the full composed text, so lock variations still read as new.

## 7. Implementation notes

- Pool sizes are small (≤ a few hundred rows per type); load the filtered pool into memory per request and sample there. No fancy SQL sampling needed.
- Levenshtein: implement once in `/lib`, shared by tests; cap input length at 40 chars.
- The public route runs with the **anon key under RLS** — even a query bug cannot leak pending/rejected components. The preview route uses the same composition function with the service-role client and no `status` guarantee needed beyond its own filter.
- Cache header on the API: `no-store` (each click should feel alive; the payload is tiny).

## 8. Tests (Vitest)

Filters (gender incl. neutral-mixing, length), optional-type probability bounds, lock substitution and invalid-lock fallback, diversity rejection + retry-cap acceptance, child-mode pattern swap, empty-pool response shape, composed-pronunciation join.
