# Context

The shared vocabulary of the Qatra admin. Terms here mean exactly what this file
says they mean, in code, in UI copy, and in conversation.

This is a glossary. It records what words mean, never how anything is built.

## Content entity

One of the six kinds of thing the studio publishes: **project**, **collection**,
**service**, **package**, **blog post**, **testimonial**. Each has its own
fields, but all six share the same publish states.

## Publish state

Which audience can see a content entity.

- **Draft** — saved, visible only inside the admin. The state everything starts in.
- **Published** — live on the public site, in both locales.
- **Archived** — removed from the site and from the working list, but not deleted.

## Publish

An **action**, not a field. A person publishes a content entity; they do not
"set its state to published". Publishing is deliberate, happens at one moment,
and is the last thing that happens to a draft.

The inverse is **unpublish**, which returns the entity to draft. Unpublishing is
not archiving: an unpublished entity is still being worked on.

**Restoring** brings an archived entity back — always to draft, never to
whatever it was before. Leaving the archive returns work to the desk, not to the
public site; putting it back there is a separate, deliberate act.

## Publish gate

A condition a content entity must satisfy before it can be published. A gate
protects the public site from an entity that would render broken.

Only two entities have gates:

- A **project** needs a cover image and English alt text for it.
- A **collection** needs at least one published project linked to it.

An unmet gate is never a reason to reject a save. Drafts may be as incomplete as
their author likes; a gate only stands between a draft and publication.

A gate judges a draft **and its surroundings**, not the draft alone. A
collection's gate depends on the publish state of projects that are not part of
it, so a gate can stop being satisfied without its author touching anything.
This is why the server, never the screen, is the authority on whether something
may be published: what the author sees is an accurate report of a moment that
has already passed.

## Warning

Something the author should know before publishing, which does **not** block
publication. Distinct from a gate. Missing Arabic content is a warning: the
project will publish, and its Arabic page will be thin.

## Wizard

The guided, step-by-step path for creating a project or a collection. It exists
so an author meets every gate in order instead of discovering it by rejection.

## Step

One screen of the wizard, covering a group of related decisions. Steps are
**named after what the author is doing**, not after which database columns they
fill.

Every step is in one of three states, and the distinction between the last two
is the whole point of the wizard:

- **Complete** — nothing left on it.
- **Blocking** — it holds an unmet gate. Publication waits on this.
- **Open** — it has empty fields, none of which are gates. Normal and permanent;
  most projects publish with open steps.

An open step is never marked the same way as a blocking one. Only gates get the
alarm colour, or the colour stops meaning anything.

## Intake

Filling a whole draft in one paste, from a brief prepared outside the admin,
instead of answering the steps one at a time. Intake is an entrance to the
wizard, not a replacement for it: after an intake the author still walks the
steps, but reviewing rather than composing.

## Abandoned draft

A draft whose author left the wizard partway. It is not a failure state and is
never cleaned up automatically — it is simply a draft that can be **continued**
from wherever it stopped. Which step that is, is read from what the draft
already contains.

**Continuing returns everything the author had written**, including a sentence
they were halfway through when they walked away — not only the steps they
finished. This is a promise the admin makes, not a detail of how it is built: a
draft is never unsaved work, and nothing in the wizard may be built in a way
that makes that untrue.

## Preview

Seeing a draft rendered as the public page, exactly as a visitor would meet it,
before deciding to publish. A preview is **the real page**, never a likeness of
it drawn elsewhere in the admin: a likeness is believed, then drifts, and a
preview that misrepresents is worse than none.

Only drafts are previewable. Archived content is not — archiving is a deliberate
removal, not work in progress.

## Form

The single-screen editor used to change a content entity that already exists.
The form assumes the author knows what they are looking for. Every entity has
one; the wizard is an alternative entrance, not a replacement.
