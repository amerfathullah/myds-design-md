# @govtechmy/myds-standard

## 1.0.13

### Patch Changes

- Updated dependencies [f34f516]
  - @amerfathullah/myds-react@3.0.1

## 1.0.12

### Patch Changes

- Updated dependencies [53b5173]
- Updated dependencies [69e8523]
- Updated dependencies [6d72776]
- Updated dependencies [62679fa]
- Updated dependencies [801c55c]
- Updated dependencies [fb2c88d]
- Updated dependencies [2ed8624]
- Updated dependencies [119bc30]
- Updated dependencies [435f708]
- Updated dependencies [deb5c3a]
- Updated dependencies [eb9e677]
- Updated dependencies [fa9a85d]
  - @amerfathullah/myds-react@3.0.0
  - @amerfathullah/myds-style@2.5.0

## 1.0.11

### Patch Changes

- Updated dependencies [ee85029]
- Updated dependencies [9cbf499]
- Updated dependencies [9a7252d]
- Updated dependencies [e3f466d]
  - @amerfathullah/myds-react@2.4.0
  - @amerfathullah/myds-style@2.4.0

## 1.0.10

### Patch Changes

- Updated dependencies [32da2a6]
- Updated dependencies [32da2a6]
  - @amerfathullah/myds-style@2.3.0
  - @amerfathullah/myds-react@2.3.0

## 1.0.9

### Patch Changes

- Updated dependencies [b602f9d]
  - @amerfathullah/myds-react@2.2.2

## 1.0.8

### Patch Changes

- Updated dependencies [89b98c7]
  - @amerfathullah/myds-style@2.2.0

## 1.0.7

### Patch Changes

- Updated dependencies [b582f99]
  - @amerfathullah/myds-react@2.2.1
  - @amerfathullah/myds-style@2.1.1

## 1.0.6

### Patch Changes

- Updated dependencies [7bd11e5]
  - @amerfathullah/myds-react@2.2.0

## 1.0.5

### Patch Changes

- 7b427c3: The docs and standard sites and Storybook now take the scroll, focus and underline rules from `@amerfathullah/myds-style`. Storybook drops its own copies of them, the box-sizing pair included, so stories render as an app on the Tailwind import does. The docs and standard sites set `html { scroll-padding-top: 0 }`, so a Fumadocs heading still lands 112px from the top (its `scroll-m-28`) rather than 177px. They also drop their own unconditional smooth scrolling, so they scroll smoothly only when the user hasn't asked for reduced motion.
- b72f44b: Every page of both sites opens with MYDS's skip link, "Skip to main content" or "Langkau ke kandungan utama" (#421). Only the docs pages had one, which came with Fumadocs 17 and was in English on Malay pages too. It's hidden now, so there's one link per page.

  - **Where it goes.** To the page's content, after the site's header. The page title shows below the sticky bars, which covered it on phones.
  - **One `<main>` per page.** The home and not-found pages had one inside another, and Fumadocs' held the site's header. Now each page's `<main>` holds only its content, and the site's footer is a `<footer>` after it.
  - **apps/standard has its own not-found page,** in Malay and in the site's frame. It showed Next.js's English one.
  - **The Skiplink page's preview** no longer puts a second `<main>` on the page.

- Updated dependencies [e9f3022]
- Updated dependencies [095eb25]
- Updated dependencies [248a593]
- Updated dependencies [bac8dd2]
- Updated dependencies [61e0580]
- Updated dependencies [c06b8d2]
- Updated dependencies [9a19da4]
- Updated dependencies [8166794]
- Updated dependencies [337ddbe]
- Updated dependencies [f14d40f]
- Updated dependencies [3c79a46]
- Updated dependencies [0a12ff0]
- Updated dependencies [9377211]
- Updated dependencies [8b4f54a]
- Updated dependencies [c457555]
- Updated dependencies [40ae1bc]
- Updated dependencies [6846b4f]
- Updated dependencies [94e4e68]
- Updated dependencies [1155e74]
- Updated dependencies [73ae476]
- Updated dependencies [0f54355]
- Updated dependencies [d46a8a7]
- Updated dependencies [c1736f0]
- Updated dependencies [01e7c41]
- Updated dependencies [9859bd4]
- Updated dependencies [f6d8bf8]
- Updated dependencies [d7f56c1]
- Updated dependencies [5188b32]
- Updated dependencies [b524c9a]
- Updated dependencies [c7723da]
- Updated dependencies [e62a54d]
- Updated dependencies [4373f7b]
- Updated dependencies [abad11c]
- Updated dependencies [7deeb05]
- Updated dependencies [adc33c5]
- Updated dependencies [675059f]
- Updated dependencies [2d7ae32]
- Updated dependencies [a350f9b]
- Updated dependencies [63af946]
- Updated dependencies [9472d1b]
- Updated dependencies [91f81f3]
- Updated dependencies [697b46f]
- Updated dependencies [b4a959f]
- Updated dependencies [f6715a0]
- Updated dependencies [8e41f09]
- Updated dependencies [23c9bc0]
- Updated dependencies [adaef1d]
- Updated dependencies [6e96b86]
- Updated dependencies [1afbb83]
- Updated dependencies [9cc1a9f]
- Updated dependencies [fd7d814]
- Updated dependencies [496cf6e]
- Updated dependencies [e86676d]
- Updated dependencies [ff4c2e4]
- Updated dependencies [db9cc57]
- Updated dependencies [59fd000]
- Updated dependencies [b7d15c7]
- Updated dependencies [02b360f]
- Updated dependencies [3cd435e]
- Updated dependencies [bd661d3]
- Updated dependencies [ac62af1]
- Updated dependencies [dcd87e7]
- Updated dependencies [9f05052]
- Updated dependencies [32b909c]
- Updated dependencies [2ad3972]
- Updated dependencies [6e3979f]
- Updated dependencies [f60b247]
- Updated dependencies [3466600]
- Updated dependencies [ba3756f]
- Updated dependencies [ce3c779]
- Updated dependencies [4821ac8]
- Updated dependencies [5808095]
- Updated dependencies [5ebd36d]
- Updated dependencies [48c1ad8]
- Updated dependencies [21c632d]
- Updated dependencies [7dfcd6d]
- Updated dependencies [75f291e]
- Updated dependencies [3de9527]
- Updated dependencies [efe0620]
- Updated dependencies [ee02243]
- Updated dependencies [747ea47]
- Updated dependencies [2e872fb]
- Updated dependencies [a0d594f]
- Updated dependencies [780f859]
- Updated dependencies [5f219bc]
- Updated dependencies [0e682dc]
- Updated dependencies [0f2e20c]
- Updated dependencies [032f281]
- Updated dependencies [46d3d9e]
- Updated dependencies [3d924cc]
- Updated dependencies [8a69b5f]
- Updated dependencies [a8f4788]
- Updated dependencies [a4c05a6]
- Updated dependencies [737eea1]
- Updated dependencies [6d0d3b0]
- Updated dependencies [73321a8]
- Updated dependencies [b9b03c8]
- Updated dependencies [4d9f843]
- Updated dependencies [17d368c]
- Updated dependencies [499cf29]
- Updated dependencies [dcb4409]
- Updated dependencies [626d987]
- Updated dependencies [ef48a3a]
- Updated dependencies [1e26a74]
- Updated dependencies [1afef8a]
- Updated dependencies [62a7514]
- Updated dependencies [a47cd61]
- Updated dependencies [b47ddb6]
- Updated dependencies [93d642c]
- Updated dependencies [f8bf6ca]
- Updated dependencies [5188b32]
- Updated dependencies [594485a]
- Updated dependencies [099bc3a]
- Updated dependencies [09a9ad2]
- Updated dependencies [fbfd2e0]
- Updated dependencies [65815bd]
- Updated dependencies [5e75405]
- Updated dependencies [193d8b1]
- Updated dependencies [be02fd4]
- Updated dependencies [eb4591b]
- Updated dependencies [2f1dcbd]
- Updated dependencies [5fd6cd3]
- Updated dependencies [d0aed3a]
- Updated dependencies [5b65fd4]
- Updated dependencies [dead670]
- Updated dependencies [a8f4788]
- Updated dependencies [cffb31d]
- Updated dependencies [7baa1a2]
- Updated dependencies [c87bdef]
- Updated dependencies [ee9b229]
- Updated dependencies [5e57344]
- Updated dependencies [75be647]
- Updated dependencies [65d5194]
- Updated dependencies [e0f307d]
- Updated dependencies [1b25edc]
- Updated dependencies [f60f853]
- Updated dependencies [f73a96d]
- Updated dependencies [5fbf505]
- Updated dependencies [2c25201]
- Updated dependencies [6591296]
- Updated dependencies [dce477b]
- Updated dependencies [b38270e]
- Updated dependencies [5bfa2bc]
- Updated dependencies [62127ab]
- Updated dependencies [5b4bc2c]
- Updated dependencies [803fcb0]
- Updated dependencies [ba4baf7]
- Updated dependencies [f2a8536]
- Updated dependencies [548ec9d]
- Updated dependencies [016c018]
- Updated dependencies [40cf7ef]
- Updated dependencies [7b808b2]
- Updated dependencies [7be6695]
- Updated dependencies [bb329b5]
- Updated dependencies [c9fe45b]
- Updated dependencies [cae6623]
- Updated dependencies [df16338]
- Updated dependencies [a5002a3]
- Updated dependencies [b72f44b]
- Updated dependencies [0f1a7ca]
- Updated dependencies [3b1c9d5]
- Updated dependencies [73ac5f4]
- Updated dependencies [cda3853]
- Updated dependencies [6e2ff6c]
- Updated dependencies [ee5dd92]
- Updated dependencies [4877613]
- Updated dependencies [fa92e36]
- Updated dependencies [2868dd6]
- Updated dependencies [ba86cf6]
- Updated dependencies [5057e46]
- Updated dependencies [ed151c9]
- Updated dependencies [93e922c]
- Updated dependencies [0efbfe7]
- Updated dependencies [13079dd]
- Updated dependencies [211e3e0]
- Updated dependencies [3935cb9]
- Updated dependencies [07246f7]
- Updated dependencies [0752301]
- Updated dependencies [6efd81b]
- Updated dependencies [3cc1318]
- Updated dependencies [4667648]
- Updated dependencies [0868970]
- Updated dependencies [80936a8]
  - @amerfathullah/myds-react@2.1.0
  - @amerfathullah/myds-style@2.1.0

## 1.0.4

### Patch Changes

- Updated dependencies [e8bc6e6]
  - @amerfathullah/myds-react@2.0.1
  - @amerfathullah/myds-style@2.0.1

## 1.0.3

### Patch Changes

- b6abdbc: upgrade `next` to 14.2.35 for security fixes backported to Next.js 14
- 56b9af8: Load MYDS through the Tailwind 4 `@amerfathullah/myds-style` import. The docs and standard sites drop `@config`, their `tailwind.config.ts` and their own Fumadocs colour mapping for `@amerfathullah/myds-style/fumadocs.css`, and the placeholder and button-cursor defaults now come from the package's preflight additions. Storybook moves from Tailwind 3 to Tailwind 4 through `@tailwindcss/vite`. The docs' Style Configuration page (EN/MS) shows the Tailwind 4 setup.
- 839fbb4: MYDS is now published as `@amerfathullah/myds-react` and `@amerfathullah/myds-style`, continuing `@govtechmy/myds-*` 1.x under names this repository can publish. The migration guide's first step covers the switch. The docs, standard site and Storybook import the new names, and the docs installation pages install them.
- 327d985: Move the docs and standard sites to Next.js 16, React 19, Fumadocs 16 (fumadocs-mdx 15) and Tailwind 4, with every other dependency on its latest stable release. Locale routing runs in `proxy.ts`, route `params` are awaited, search is per locale, and the standard site now lints with ESLint. Each site's `app/global.css` is the Tailwind 4 entry point: it loads the MYDS v1 preset through `@config`, maps the former `preset_fumadocs` colours onto Fumadocs 16's theme variables, and scans `@amerfathullah/myds-react` with `@source`. Google Fonts load from `<link>` tags, since Turbopack drops remote CSS imports. Fumadocs `<Tabs items>` in MDX no longer pass `defaultValue`: Fumadocs 13 ignored it, and Fumadocs 16 would select no tab.
- Updated dependencies [fca197a]
- Updated dependencies [3f92068]
- Updated dependencies [382b4a5]
- Updated dependencies [b34ece5]
- Updated dependencies [56b9af8]
- Updated dependencies [56b9af8]
- Updated dependencies [839fbb4]
- Updated dependencies [2481545]
- Updated dependencies [f488281]
- Updated dependencies [f488281]
- Updated dependencies [d9b8018]
  - @amerfathullah/myds-react@2.0.0
  - @amerfathullah/myds-style@2.0.0

## 1.0.2

### Patch Changes

- 4259c83: standardise `Masthead`, `Navbar` and container padding
- Updated dependencies [4259c83]
  - @govtechmy/myds-react@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies [2673812]
  - @govtechmy/myds-react@1.0.1

## 1.0.0

### Major Changes

- :q
- ee2d39a: :q

### Patch Changes

- Updated dependencies
- Updated dependencies
- Updated dependencies [ee2d39a]
  - @govtechmy/myds-react@1.0.0
  - @govtechmy/myds-style@1.0.0

## 0.0.26

### Patch Changes

- Updated dependencies [d2e231e]
  - @govtechmy/myds-react@0.0.24

## 0.0.25

### Patch Changes

- Updated dependencies [348f449]
  - @govtechmy/myds-react@0.0.23

## 0.0.24

### Patch Changes

- Updated dependencies [c6a904f]
  - @govtechmy/myds-react@0.0.22
  - @govtechmy/myds-style@0.0.10

## 0.0.23

### Patch Changes

- Updated dependencies [e71f6dc]
  - @govtechmy/myds-react@0.0.21

## 0.0.22

### Patch Changes

- Updated dependencies [d92931f]
- Updated dependencies [d897cd3]
  - @govtechmy/myds-react@0.0.20

## 0.0.21

### Patch Changes

- Updated dependencies [02810f0]
- Updated dependencies [fe0b3be]
- Updated dependencies [b73a362]
  - @govtechmy/myds-react@0.0.19

## 0.0.20

### Patch Changes

- Updated dependencies [2558fb8]
  - @govtechmy/myds-react@0.0.18
  - @govtechmy/myds-style@0.0.9

## 0.0.19

### Patch Changes

- Updated dependencies [1ae118c]
- Updated dependencies [6fe6aa7]
- Updated dependencies [8ec3c92]
- Updated dependencies [2f311ad]
- Updated dependencies [105565f]
- Updated dependencies [263f775]
  - @govtechmy/myds-react@0.0.17
  - @govtechmy/myds-style@0.0.8

## 0.0.18

### Patch Changes

- Updated dependencies [07e9ffb]
  - @govtechmy/myds-react@0.0.16
  - @govtechmy/myds-style@0.0.7

## 0.0.17

### Patch Changes

- Updated dependencies [9d51bae]
- Updated dependencies [353589f]
  - @govtechmy/myds-react@0.0.15
  - @govtechmy/myds-style@0.0.6

## 0.0.16

### Patch Changes

- Updated dependencies [7964da7]
  - @govtechmy/myds-style@0.0.5

## 0.0.15

### Patch Changes

- Updated dependencies [4ce2d50]
  - @govtechmy/myds-react@0.0.14

## 0.0.14

### Patch Changes

- Updated dependencies [40b8a2b]
- Updated dependencies [d4ed3ec]
  - @govtechmy/myds-react@0.0.13

## 0.0.13

### Patch Changes

- Updated dependencies [7eeb60d]
- Updated dependencies [57bebb9]
  - @govtechmy/myds-react@0.0.12

## 0.0.12

### Patch Changes

- Updated dependencies [6ddcc13]
- Updated dependencies [6ddcc13]
- Updated dependencies [6956a40]
  - @govtechmy/myds-style@0.0.4
  - @govtechmy/myds-react@0.0.11

## 0.0.11

### Patch Changes

- Updated dependencies [1f49811]
  - @govtechmy/myds-react@0.0.10

## 0.0.10

### Patch Changes

- Updated dependencies [f50b423]
- Updated dependencies [2f6d05d]
  - @govtechmy/myds-react@0.0.9

## 0.0.9

### Patch Changes

- Updated dependencies [a61fba9]
- Updated dependencies [26ed81e]
- Updated dependencies [c45e030]
  - @govtechmy/myds-react@0.0.8

## 0.0.8

### Patch Changes

- Updated dependencies [3d24986]
  - @govtechmy/myds-react@0.0.7

## 0.0.7

### Patch Changes

- Updated dependencies [c309fd9]
- Updated dependencies [3c99cca]
  - @govtechmy/myds-react@0.0.6

## 0.0.6

### Patch Changes

- Updated dependencies [475d3c6]
- Updated dependencies [2c925c1]
- Updated dependencies [2efcf8e]
- Updated dependencies [3535a3d]
  - @govtechmy/myds-react@0.0.5

## 0.0.5

### Patch Changes

- Updated dependencies [1a9e476]
- Updated dependencies [6181ab0]
- Updated dependencies [650a846]
- Updated dependencies [7711524]
- Updated dependencies [6e4317e]
- Updated dependencies [3495d7f]
- Updated dependencies [0903c8f]
- Updated dependencies [6e4317e]
- Updated dependencies [8a0cb3b]
- Updated dependencies [c0f469a]
- Updated dependencies [6e4317e]
  - @govtechmy/myds-react@0.0.4

## 0.0.4

### Patch Changes

- Updated dependencies [a973f87]
- Updated dependencies [a973f87]
  - @govtechmy/myds-react@0.0.3

## 0.0.3

### Patch Changes

- Updated dependencies [97ed561]
  - @govtechmy/myds-style@0.0.3

## 0.0.2

### Patch Changes

- Updated dependencies [23aa39e]
- Updated dependencies [23aa39e]
  - @govtechmy/myds-react@0.0.2
  - @govtechmy/myds-style@0.0.2

## 0.0.1

### Patch Changes

- Updated dependencies [eeb6bd4]
  - @govtechmy/myds-style@0.0.1
  - @govtechmy/myds-react@0.0.1

## 0.0.1-beta.0

### Patch Changes

- Updated dependencies
  - @govtechmy/myds-style@0.0.1-beta.0
  - @govtechmy/myds-react@0.0.1-beta.0
