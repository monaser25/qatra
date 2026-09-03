import { draftMode } from "next/headers";

import styles from "./DraftModeBanner.module.css";

type Props = Readonly<{
  exitLabel: string;
  message: string;
}>;

export function DraftModeBanner({ exitLabel, message }: Props) {
  async function disableDraftMode() {
    "use server";

    // Clearing this browser's preview cookie remains safe if its admin session expired.
    const draft = await draftMode();
    draft.disable();
  }

  return (
    <aside className={styles.banner}>
      <p>{message}</p>
      <form action={disableDraftMode}>
        <button type="submit">{exitLabel}</button>
      </form>
    </aside>
  );
}
