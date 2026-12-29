// The page multistep.test.mjs checks: a form's four steps, on the second, or
// with `?show=invalid`, five, on the third, with every other one invalid
import { createRoot } from "react-dom/client";

import {
  Multistep,
  MultistepDescription,
  MultistepItem,
  MultistepTitle,
} from "../../react/src/components/multistep";

const Application = () => (
  <Multistep current={2} aria-label="Application">
    <MultistepItem>
      <MultistepTitle href="#account">Account</MultistepTitle>
      <MultistepDescription>Your email and password</MultistepDescription>
    </MultistepItem>
    <MultistepItem>
      <MultistepTitle href="#details">
        Your details and those of everyone in your household
      </MultistepTitle>
      <MultistepDescription>As on your MyKad</MultistepDescription>
    </MultistepItem>
    <MultistepItem>
      <MultistepTitle>Documents</MultistepTitle>
    </MultistepItem>
    <MultistepItem>
      <MultistepTitle>Review</MultistepTitle>
    </MultistepItem>
  </Multistep>
);

const Invalid = () => (
  <Multistep current={3} aria-label="Application">
    {["Account", "Details", "Documents", "Pay", "Review"].map(
      (title, index) => (
        <MultistepItem key={title} invalid={index % 2 === 0}>
          <MultistepTitle>{title}</MultistepTitle>
        </MultistepItem>
      ),
    )}
  </Multistep>
);

const invalid = new URLSearchParams(location.search).get("show") === "invalid";
createRoot(document.getElementById("root")).render(
  invalid ? <Invalid /> : <Application />,
);
