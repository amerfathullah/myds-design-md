"use client";

import { CharacterCount } from "@amerfathullah/myds-react/character-count";

export const CharacterCountLabelsExample = () => (
  <CharacterCount
    aria-label="Maklum balas"
    limit={200}
    remainingLabel={(count) => `Tinggal ${count} aksara`}
    nearLabel={(count) => `Hanya tinggal ${count} aksara`}
    overLabel={(count) => `Terlebih ${count} aksara`}
  />
);
