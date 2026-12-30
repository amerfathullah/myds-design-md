"use client";

import { Button } from "@amerfathullah/myds-react/button";
import { Checkbox } from "@amerfathullah/myds-react/checkbox";
import { Input } from "@amerfathullah/myds-react/input";
import { InputOTP, InputOTPSlot } from "@amerfathullah/myds-react/input-otp";
import { Label } from "@amerfathullah/myds-react/label";
import { Link } from "@amerfathullah/myds-react/link";
import { PasswordInput } from "@amerfathullah/myds-react/password-input";

export default function RegistrationTemplate() {
  return (
    <div className="page-container flex flex-col items-center py-16">
      <div className="flex w-full max-w-100 flex-col gap-8">
        <div className="flex flex-col gap-4 text-center">
          <h1 className="font-heading text-heading-md text-txt-black-900 font-semibold">
            Create an account
          </h1>
          <p className="text-body-md text-txt-black-700">
            Use your account to send applications and follow them.
          </p>
        </div>
        <form className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="register-name">Full name</Label>
            <Input
              id="register-name"
              name="name"
              size="medium"
              autoComplete="name"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="register-email">Email address</Label>
            <Input
              id="register-email"
              name="email"
              type="email"
              size="medium"
              autoComplete="username"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="register-password">Password</Label>
            <PasswordInput
              id="register-password"
              name="password"
              size="medium"
              autoComplete="new-password"
              placeholder=""
              aria-describedby="register-password-hint"
              required
            />
            <p
              id="register-password-hint"
              className="text-body-sm text-txt-black-500"
            >
              At least 12 characters
            </p>
          </div>
          <div className="flex items-start gap-2">
            <Checkbox
              id="register-terms"
              name="terms"
              className="mt-1"
              required
            />
            <div className="flex flex-col gap-1">
              <Label htmlFor="register-terms">
                I agree to the terms of use
              </Label>
              <Link href="#" underline="always" className="text-body-sm w-fit">
                Read the terms of use
              </Link>
            </div>
          </div>
          <Button
            type="submit"
            variant="primary-fill"
            size="medium"
            className="mt-4 w-full justify-center"
          >
            Create account
          </Button>
        </form>
        <p className="text-body-sm text-txt-black-700 text-center">
          Already have an account?{" "}
          <Link href="#" underline="always" primary>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

const slots = [0, 1, 2, 3, 4, 5];

/** The second screen, once the account's email address has been sent a code. */
export function VerifyEmailTemplate() {
  return (
    <div className="page-container flex flex-col items-center py-16">
      <div className="flex w-full max-w-100 flex-col gap-8">
        <div className="flex flex-col gap-4 text-center">
          <h1 className="font-heading text-heading-md text-txt-black-900 font-semibold">
            Check your email
          </h1>
          <p className="text-body-md text-txt-black-700">
            Enter the 6-digit code we sent to name@example.com.
          </p>
        </div>
        <form className="flex flex-col items-center gap-4">
          <Label htmlFor="register-code">Code</Label>
          <InputOTP
            id="register-code"
            name="code"
            maxLength={slots.length}
            autoComplete="one-time-code"
            containerClassName="max-w-full"
            required
          >
            {slots.map((index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTP>
          <Button
            type="submit"
            variant="primary-fill"
            size="medium"
            className="mt-4 w-full justify-center"
          >
            Confirm
          </Button>
        </form>
      </div>
    </div>
  );
}
