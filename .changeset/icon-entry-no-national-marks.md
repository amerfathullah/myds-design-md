---
"@amerfathullah/myds-react": major
"@govtechmy/myds-docs": patch
---

`@amerfathullah/myds-react/icon` no longer exports `MalaysiaFlagIcon` or `JataNegaraIcon`, which 2.x deprecated. Both are national marks, not icons: they tell citizens that the Government runs a site, so only an official service may show one. The entry's other 218 icons haven't changed. The Masthead still shows the flag, and renders as before. The Jata Negara is no longer in the package.

The docs' National marks page (EN/MS) says that version 3 removed them.

### Migrating from 2.x

- **`MalaysiaFlagIcon`**: if your official service showed the flag with it, use the Masthead, which shows the flag itself.

  ```tsx
  import {
    Masthead,
    MastheadHeader,
    MastheadTitle,
  } from "@amerfathullah/myds-react/masthead";

  <Masthead>
    <MastheadHeader>
      <MastheadTitle>Official Malaysian Government Website</MastheadTitle>
    </MastheadHeader>
  </Masthead>;
  ```

- **`JataNegaraIcon`**: if your official service shows the Jata Negara, supply the image yourself, through the Navbar or Footer logo slot, as you supply an agency logo.

  ```tsx
  import { NavbarLogo } from "@amerfathullah/myds-react/navbar";
  import { FooterLogo } from "@amerfathullah/myds-react/footer";

  <NavbarLogo src="/jata-negara.svg" alt="">
    Jabatan Digital Negara
  </NavbarLogo>;

  <FooterLogo
    logo={<img src="/jata-negara.svg" alt="" width={28} height={28} />}
    logoTitle="Jabatan Digital Negara"
  />;
  ```

- **Any other site**: remove both. Only an official service may show a national mark.
