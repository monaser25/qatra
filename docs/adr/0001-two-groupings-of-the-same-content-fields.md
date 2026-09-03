# Two independent groupings of the same content fields

The 41 fields of a project are grouped twice, on purpose, by two things that do not know about each other.

`ContentField.section` (`src/lib/content/config.ts`) groups every entity's fields into `english | arabic | details | seo | theme`. That is the edit form's layout, and it applies to all six content entities.

The publish wizard groups the same project fields again, into its five steps, from a separate constant that lists field names per step. The two partitions are not compatible and are not meant to be: the wizard's first step holds `title_en`, `slug`, `client_name` and `year`, which sit in two different sections. Sections describe **what kind of field it is**; steps describe **when the author is asked for it**.

The obvious-looking alternative is a `step` property on `ContentField`, next to `section`. It was rejected for two reasons. It would put wizard-specific data into a table read by six entities, only two of which have a wizard, leaving four carrying a column that means "not mine". And ordering within a step matters — `title_en` is asked before `slug` — which an array expresses for free and a per-field property cannot express at all.

**If you are here because you found two groupings and want to merge them into one: that is the thing this file exists to prevent.** Merging them forces the form's layout and the wizard's pacing to be the same decision, and they are not. Changing how the form is laid out should not silently re-order the wizard, and re-pacing the wizard should not rearrange the form for four entities that never had one.

Related: [Does the wizard reuse ContentForm, or stand apart from it?](https://github.com/monaser25/qatra/issues/36), under the map [Map: the guided publish flow](https://github.com/monaser25/qatra/issues/35). See `CONTEXT.md` for what *step* means here.
