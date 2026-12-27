import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Masthead,
  MastheadHeader,
  MastheadContent,
  MastheadTrigger,
  MastheadSection,
  MastheadTitle,
} from "@amerfathullah/myds-react/masthead";
import {
  Lock2Icon,
  PutrajayaIcon,
  LockFillIcon,
} from "@amerfathullah/myds-react/icon";
import { createStory } from "../utils";

/**
 * ### Overview
 * The Masthead component is a standardized header for Malaysian government websites.
 * It includes official website verification elements and security information to help
 * users identify legitimate government platforms.
 *
 * ### Features
 * - Official website indicator with Malaysia flag
 * - Collapsible information panel
 * - Domain verification guidance (.gov.my)
 * - HTTPS security awareness
 * - Responsive design for all devices
 * - Keyboard navigation support
 *
 * ### Accessibility
 * - Tab reaches the trigger, and Enter or Space toggles the panel
 * - A page region named by its `MastheadTitle`. An `aria-label` on `Masthead`
 *   renames it, and `role="none"` opts out. With no title and no name of its
 *   own it has no role, so always include a title
 * - On a server-rendered page, the title names the region once the page has
 *   hydrated. To have it in the server's HTML too, pass `role="region"` and
 *   `aria-labelledby` to `Masthead`, pointing at an `id` on `MastheadTitle`
 * - Screen reader friendly content structure
 * - High contrast text and icons
 *
 * > Laman web kerajaan yang sah,
 * > Masthead menjadi penanda arah,
 * > Keselamatan terjamin sudah,
 * > Rakyat boleh berurusan dengan cerah.
 *
 * ### Usage
 * ```tsx
 * import {
 *   Lock2Icon,
 *   LockFillIcon,
 *   PutrajayaIcon,
 * } from "@amerfathullah/myds-react/icon";
 * import {
 *   Masthead,
 *   MastheadContent,
 *   MastheadHeader,
 *   MastheadSection,
 *   MastheadTitle,
 *   MastheadTrigger,
 * } from "@amerfathullah/myds-react/masthead";
 *
 * const OfficialMasthead = () => (
 *   <Masthead>
 *     <MastheadHeader>
 *       <MastheadTitle>Official Malaysian Government Website</MastheadTitle>
 *       <MastheadTrigger>Here's how you know</MastheadTrigger>
 *     </MastheadHeader>
 *     <MastheadContent>
 *       <MastheadSection
 *         icon={<PutrajayaIcon />}
 *         title="Official government websites end with .gov.my"
 *       >
 *         If the link does not end with <b>.gov.my</b>, exit the website immediately
 *         even if it looks similar.
 *       </MastheadSection>
 *       <MastheadSection
 *         icon={<Lock2Icon className="inline-block size-3.5" />}
 *         title="Secure websites use HTTPS"
 *       >
 *         Look for a lock (<LockFillIcon className="inline-block size-3.5" />) or
 *         https:// as an added precaution. If not present, do not share any
 *         sensitive information.
 *       </MastheadSection>
 *     </MastheadContent>
 *   </Masthead>
 * );
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/Masthead",
  component: Masthead,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  argTypes: {
    className: {
      control: "text",
      description: "CSS classes to apply to the Masthead",
    },
    children: {
      control: false,
      description: "Content for the Masthead (header and/or content sections)",
      table: {
        type: { summary: "React.ReactNode" },
      },
    },
  },
} satisfies Meta<typeof Masthead>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = createStory({
  children: (
    <>
      <MastheadHeader>
        <MastheadTitle>Portal Rasmi Kerajaan Malaysia</MastheadTitle>
        <MastheadTrigger>Ketahui Lebih Lanjut</MastheadTrigger>
      </MastheadHeader>

      <MastheadContent>
        <MastheadSection
          icon={<PutrajayaIcon />}
          title={"Official government websites end with .gov.my"}
        >
          If the link does not end with <b>.gov.my</b>, exit the website
          immediately even if it looks similar.
        </MastheadSection>
        <MastheadSection
          icon={<Lock2Icon />}
          title={"Secure websites use HTTPS"}
        >
          Look for a lock (<LockFillIcon className="inline-block" />) or
          https:// as an added precaution. If not present, do not share any
          sensitive information.
        </MastheadSection>
      </MastheadContent>
    </>
  ),
});

export const DefaultDark: Story = createStory(
  {
    className: "dark",
    children: (
      <>
        <MastheadHeader>
          <MastheadTitle>Portal Rasmi Kerajaan Malaysia</MastheadTitle>
          <MastheadTrigger>Ketahui Lebih Lanjut</MastheadTrigger>
        </MastheadHeader>

        <MastheadContent>
          <MastheadSection
            icon={<PutrajayaIcon />}
            title={"Official government websites end with .gov.my"}
          >
            If the link does not end with <b>.gov.my</b>, exit the website
            immediately even if it looks similar.
          </MastheadSection>
          <MastheadSection
            icon={<Lock2Icon />}
            title={"Secure websites use HTTPS"}
          >
            Look for a lock (<LockFillIcon className="inline-block" />) or
            https:// as an added precaution. If not present, do not share any
            sensitive information.
          </MastheadSection>
        </MastheadContent>
      </>
    ),
  },
  "dark",
);

// export const CustomHeader: Story = {
//   render: () => (
//     <Masthead>
//       <MastheadHeader>
//         <MastheadTitle>
//           Portal Rasmi Kerajaan Malaysia
//         </MastheadTitle>
//         <MastheadTrigger>Ketahui Lebih Lanjut</MastheadTrigger>
//       </MastheadHeader>
//     </Masthead>
//   ),
// };

// export const CustomHeaderDark: Story = {
//   ...createStory({}, "dark"),
//   render: () => {
//     return (
//       <div className="dark">
//         <Masthead>
//           <MastheadHeader>
//             <MastheadTitle>
//               Portal Rasmi Kerajaan Malaysia
//             </MastheadTitle>
//             <MastheadTrigger>Ketahui Lebih Lanjut</MastheadTrigger>
//           </MastheadHeader>
//         </Masthead>
//       </div>
//     );
//   },
// };

// export const CustomContent: Story = {
//   render: () => (
//     <Masthead>
//       <MastheadContent>
//         <MastheadSection icon={<PutrajayaIcon />}>
//           <MastheadSectionTitle>
//             Laman web rasmi kerajaan berakhir dengan .gov.my
//           </MastheadSectionTitle>
//           <MastheadSectionBody>
//             Sekiranya pautan tidak berakhir dengan
//             <span className="font-semibold"> .gov.my</span>, sila keluar dari
//             laman web dengan segera walaupun ia kelihatan serupa.
//           </MastheadSectionBody>
//         </MastheadSection>
//       </MastheadContent>
//     </Masthead>
//   ),
// };

// export const CustomContentDark: Story = {
//   render: () => (
//     <div className="dark">
//       <Masthead>
//         <MastheadContent>
//           <MastheadSection icon={<PutrajayaIcon />}>
//             <MastheadSectionTitle>
//               Laman web rasmi kerajaan berakhir dengan .gov.my
//             </MastheadSectionTitle>
//             <MastheadSectionBody>
//               Sekiranya pautan tidak berakhir dengan
//               <span className="font-semibold"> .gov.my</span>, sila keluar dari
//               laman web dengan segera walaupun ia kelihatan serupa.
//             </MastheadSectionBody>
//           </MastheadSection>
//         </MastheadContent>
//       </Masthead>
//     </div>
//   ),
// };

// // Fully customized
// export const FullyCustomized: Story = {
//   render: () => (
//     <Masthead>
//       <MastheadHeader>
//         <MastheadOfficialIndicator>
//           Portal Rasmi Kerajaan Malaysia
//         </MastheadOfficialIndicator>
//         <MastheadTrigger>Ketahui Lebih Lanjut</MastheadTrigger>
//       </MastheadHeader>
//       <MastheadContent>
//         <MastheadSection icon={<PutrajayaIcon />}>
//           <MastheadSectionTitle>
//             Laman web rasmi kerajaan berakhir dengan .gov.my
//           </MastheadSectionTitle>
//           <MastheadSectionBody>
//             Sekiranya pautan tidak berakhir dengan
//             <span className="font-semibold"> .gov.my</span>, sila keluar dari
//             laman web dengan segera walaupun ia kelihatan serupa.
//           </MastheadSectionBody>
//         </MastheadSection>
//         <MastheadSection icon={<Lock2Icon />}>
//           <MastheadSectionTitle>
//             Laman web selamat menggunakan HTTPS
//           </MastheadSectionTitle>
//           <MastheadSectionBody>
//             Cari ikon kunci (
//             <LockIcon className="mb-0.5 inline size-3.5" />) atau
//             <span className="font-semibold"> https:// </span>
//             sebagai langkah berjaga-jaga tambahan. Jika tiada, jangan kongsi
//             sebarang maklumat sensitif.
//           </MastheadSectionBody>
//         </MastheadSection>
//       </MastheadContent>
//     </Masthead>
//   ),
// };

// // Fully customized
// export const FullyCustomizedDark: Story = {
//   render: () => (
//     <div className="dark">
//       <Masthead>
//         <MastheadHeader>
//           <MastheadOfficialIndicator>
//             Portal Rasmi Kerajaan Malaysia
//           </MastheadOfficialIndicator>
//           <MastheadTrigger>Ketahui Lebih Lanjut</MastheadTrigger>
//         </MastheadHeader>
//         <MastheadContent>
//           <MastheadSection icon={<PutrajayaIcon />}>
//             <MastheadSectionTitle>
//               Laman web rasmi kerajaan berakhir dengan .gov.my
//             </MastheadSectionTitle>
//             <MastheadSectionBody>
//               Sekiranya pautan tidak berakhir dengan
//               <span className="font-semibold"> .gov.my</span>, sila keluar dari
//               laman web dengan segera walaupun ia kelihatan serupa.
//             </MastheadSectionBody>
//           </MastheadSection>
//           <MastheadSection icon={<Lock2Icon />}>
//             <MastheadSectionTitle>
//               Laman web selamat menggunakan HTTPS
//             </MastheadSectionTitle>
//             <MastheadSectionBody>
//               Cari ikon kunci (
//               <LockIcon className="mb-0.5 inline size-3.5" />) atau
//               <span className="font-semibold"> https:// </span>
//               sebagai langkah berjaga-jaga tambahan. Jika tiada, jangan kongsi
//               sebarang maklumat sensitif.
//             </MastheadSectionBody>
//           </MastheadSection>
//         </MastheadContent>
//       </Masthead>
//     </div>
//   ),
// };
