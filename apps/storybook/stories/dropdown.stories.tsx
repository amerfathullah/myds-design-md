import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRender, createStory } from "../utils";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownItemIcon,
  DropdownTrigger,
} from "@amerfathullah/myds-react/dropdown";
import {
  CopyIcon,
  EditIcon,
  LogoutIcon,
  EllipsisIcon,
  SettingIcon,
} from "@amerfathullah/myds-react/icon";
import { Button, ButtonIcon } from "@amerfathullah/myds-react/button";
import { Link } from "@amerfathullah/myds-react/link";

/**
 * ### Overview
 * The Dropdown component is a versatile and customizable component that allows users to select an option from a list of choices. It can be used in various scenarios, such as navigation menus, settings, and forms. The component supports different variants and can include icons for better visual representation.
 *
 * ### Pantun
 *
 * Jalan-jalan ke kota Mekah,
 * Singgah sebentar di tepi jalan.
 * Dropdown cantik penuh anugerah,
 * Pilihan mudah, hati pun senang.
 *
 * -- Copilot
 *
 * ### Usage
 * ```tsx
 * import { ButtonIcon } from "@amerfathullah/myds-react/button";
 * import {
 *   Dropdown,
 *   DropdownContent,
 *   DropdownItem,
 *   DropdownItemIcon,
 *   DropdownTrigger,
 * } from "@amerfathullah/myds-react/dropdown";
 * import {
 *   CopyIcon,
 *   EditIcon,
 *   EllipsisIcon,
 *   LogoutIcon,
 *   SettingIcon,
 * } from "@amerfathullah/myds-react/icon";
 *
 * // Basic
 * const Basic = () => (
 *   <Dropdown>
 *     <DropdownTrigger aria-label="Options">
 *       <ButtonIcon>
 *         <EllipsisIcon />
 *       </ButtonIcon>
 *     </DropdownTrigger>
 *     <DropdownContent>
 *       <DropdownItem>Profile</DropdownItem>
 *       <DropdownItem disabled>Billing</DropdownItem>
 *       <DropdownItem>Team</DropdownItem>
 *       <DropdownItem>Subscription</DropdownItem>
 *     </DropdownContent>
 *   </Dropdown>
 * );
 *
 * // With icon
 * const WithIcon = () => (
 *   <Dropdown>
 *     <DropdownTrigger aria-label="Options">
 *       <ButtonIcon>
 *         <EllipsisIcon />
 *       </ButtonIcon>
 *     </DropdownTrigger>
 *     <DropdownContent side="bottom" align="end">
 *       <DropdownItem>
 *         <DropdownItemIcon>
 *           <EditIcon />
 *         </DropdownItemIcon>
 *         Edit
 *       </DropdownItem>
 *       <DropdownItem>
 *         <DropdownItemIcon>
 *           <CopyIcon />
 *         </DropdownItemIcon>
 *         Copy link
 *       </DropdownItem>
 *       <DropdownItem>
 *         <DropdownItemIcon>
 *           <SettingIcon />
 *         </DropdownItemIcon>
 *         Settings
 *       </DropdownItem>
 *       <DropdownItem variant="danger">
 *         <DropdownItemIcon>
 *           <LogoutIcon />
 *         </DropdownItemIcon>
 *         Logout
 *       </DropdownItem>
 *     </DropdownContent>
 *   </Dropdown>
 * );
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/Dropdown",
  component: Dropdown,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  args: { children: "basic" },

  argTypes: {
    children: {
      type: "string",
      control: "select",
      options: ["basic", "custom_trigger", "with_icon"],
      description: "Select different dropdown scenarios",
      mapping: {
        basic: [
          <DropdownTrigger>User</DropdownTrigger>,
          <DropdownContent>
            <DropdownItem>Profile</DropdownItem>
            <DropdownItem disabled>Billing</DropdownItem>
            <DropdownItem>Team</DropdownItem>
            <DropdownItem>Subscription</DropdownItem>
          </DropdownContent>,
        ],
        custom_trigger: [
          <DropdownTrigger asChild>
            {/* asChild is used here because interactive controls must not be nested as per https://dequeuniversity.com/rules/axe/4.10/nested-interactive?application=axeAPI */}
            <Link href="#" primary underline="always">
              hello
            </Link>
          </DropdownTrigger>,
          <DropdownContent>
            <DropdownItem>Profile</DropdownItem>
            <DropdownItem disabled>Billing</DropdownItem>
            <DropdownItem>Team</DropdownItem>
            <DropdownItem>Subscription</DropdownItem>
          </DropdownContent>,
        ],
        with_icon: [
          <DropdownTrigger aria-label="Options">
            <ButtonIcon>
              <EllipsisIcon />
            </ButtonIcon>
          </DropdownTrigger>,
          <DropdownContent side="bottom" align="end">
            <DropdownItem>
              <DropdownItemIcon>
                <EditIcon />
              </DropdownItemIcon>
              Edit
            </DropdownItem>
            <DropdownItem>
              <DropdownItemIcon>
                <CopyIcon />
              </DropdownItemIcon>
              Copy link
            </DropdownItem>
            <DropdownItem>
              <DropdownItemIcon>
                <SettingIcon />
              </DropdownItemIcon>
              Settings
            </DropdownItem>
            <DropdownItem variant="danger">
              <DropdownItemIcon>
                <LogoutIcon />
              </DropdownItemIcon>
              Logout
            </DropdownItem>
          </DropdownContent>,
        ],
      },
    },
  },
} satisfies Meta<typeof Dropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = createStory({
  children: "basic",
});

export const CustomTrigger: Story = createStory({
  children: "custom_trigger",
});

export const WithIcon: Story = createStory({
  children: "with_icon",
});

// A disabled fieldset disables the trigger, with no `disabled` prop on
// DropdownTrigger: a press doesn't open the menu
const InDisabledFieldset = () => (
  <fieldset disabled>
    <legend className="text-body-sm text-txt-black-900 mb-2">Document</legend>
    <Dropdown>
      <DropdownTrigger asChild>
        <Button variant="default-outline">Options</Button>
      </DropdownTrigger>
      <DropdownContent>
        <DropdownItem>Edit</DropdownItem>
        <DropdownItem>Copy link</DropdownItem>
      </DropdownContent>
    </Dropdown>
  </fieldset>
);
export const DisabledFieldset = createRender(InDisabledFieldset, "light");
