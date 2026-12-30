/** Every word the site shows or a screen reader announces, in English. */
export const en = {
  /** This language's own name, and the short form shown on phones */
  language: { name: "English", code: "EN" },
  site: {
    name: "Sample Permits",
    agency: "Agency name",
  },
  skipLink: "Skip to main content",
  masthead: {
    title: "Official Malaysian Government Website",
    trigger: "Here's how you know",
    domain: {
      title: "Official government websites end with .gov.my",
      text: "If the link does not end with .gov.my, exit the website immediately even if it looks similar.",
    },
    https: {
      title: "Secure websites use HTTPS",
      text: "Look for a lock or https:// as an added precaution. If not present, do not share any sensitive information.",
    },
  },
  navbar: {
    /** Names the navigation for screen readers */
    navigation: "Main",
    /** Names the button that opens the mobile menu, and the menu */
    menu: "Menu",
    home: "Home",
  },
  /** Names the links to the pages above a page, for screen readers */
  breadcrumb: "Breadcrumb",
  /** Names the theme switch for screen readers, by the theme the page is in */
  theme: { light: "Theme: light", dark: "Theme: dark" },
  footer: {
    links: "Quick links",
    copyright: "All rights reserved",
  },
  notFound: {
    title: "Page not found",
    description:
      "There is no page at this address. It may have been mistyped, or the page may have moved.",
    action: "Go to the home page",
  },
  login: {
    title: "Sign in",
    description: "Enter your email address and password to open the dashboard.",
    email: {
      label: "Email address",
      /** Shown beside the field, when it's empty or isn't an email address */
      errors: {
        missing: "Enter your email address",
        malformed:
          "Enter an email address in the right format, such as name@example.com",
      },
    },
    password: {
      label: "Password",
      errors: { missing: "Enter your password" },
    },
    action: "Sign in",
    noAccount: "New here?",
    /** Leads to the registration page */
    register: "Create an account",
  },
  register: {
    title: "Create an account",
    description: "Use your account to send applications and follow them.",
    name: {
      label: "Full name",
      errors: { missing: "Enter your full name" },
    },
    password: {
      label: "Password",
      hint: "At least 12 characters",
      /** Name the button that shows or hides what was typed */
      show: "Show password",
      hide: "Hide password",
      errors: {
        missing: "Enter a password",
        short: "Enter a password with at least 12 characters",
      },
    },
    terms: {
      label: "I agree to the terms of use",
      link: "Read the terms of use (opens in a new tab)",
      errors: { missing: "Agree to the terms of use to create an account" },
    },
    action: "Create account",
    hasAccount: "Already have an account?",
    signIn: "Sign in",
    /** The second screen, once the details are sent */
    code: {
      title: "Check your email",
      /** `{email}` is the address that was typed */
      description: "Enter the 6-digit code we sent to {email}.",
      notice: {
        title: "This is a sample, so no email was sent",
        text: "Enter any 6 digits to go on. No account is created.",
      },
      label: "Code",
      errors: {
        missing: "Enter the code from the email",
        malformed: "Enter all 6 digits of the code",
      },
      action: "Confirm",
      changeEmail: "Use another email address",
    },
  },
  terms: {
    title: "Terms of use",
    description:
      "These terms are a sample. Replace them with the terms your agency has approved.",
    sections: [
      {
        title: "Using this service",
        text: "Say who may use the service, and what they may use it for.",
      },
      {
        title: "Your account",
        text: "Say what people must do to keep their account safe, and when you may close it.",
      },
      {
        title: "Your information",
        text: "Say what you collect and why, and link to your privacy notice.",
      },
    ],
  },
  apply: {
    title: "Apply for a permit",
    description:
      "Answer the questions about your permit, check your answers and send them.",
    /** Warns that nothing is kept until the end */
    memory:
      "Answer everything in one go. If you reload or leave this page, your answers are lost.",
    steps: {
      /** Names the list of steps for screen readers */
      name: "Steps of your application",
      /** `{step}` is the current step's number, and `{steps}` how many there are */
      progress: "Step {step} of {steps}",
      completed: "Completed",
      applicant: "About you",
      activity: "The activity",
      documents: "Documents",
      review: "Check your answers",
    },
    fields: {
      name: "Full name",
      email: "Email address",
      kind: "Who is the permit for?",
      organisation: "Name of the organisation",
      activity: "Type of activity",
      place: "State or federal territory",
      start: "First day",
      end: "Last day",
      description: "What will happen",
      plan: "Plan of the place",
      notes: "Anything else (optional)",
    },
    hints: {
      email: "We send the decision to this address",
      description: "Say what people will do there, and how many you expect",
      plan: "Show the entrances, the stage or stalls, and where people will stand.",
      planTypes: "PDF, JPG or PNG, up to 4 MB",
      notes: "Don't include identity card numbers",
    },
    kinds: {
      self: { label: "Myself", hint: "You organise the activity" },
      organisation: {
        label: "An organisation",
        hint: "Such as a company, a school or an association",
      },
    },
    activities: {
      event: "Event",
      filming: "Filming",
      market: "Market or stalls",
      exhibition: "Exhibition",
    },
    menus: {
      choose: "Choose",
      search: "Search",
      noResults: "No results",
    },
    /** Under the description, as people type */
    count: {
      left: "Characters left: {count}",
      over: "Characters over the limit: {count}",
    },
    files: { choose: "Choose a file", remove: "Remove file" },
    errors: {
      name: { missing: "Enter your full name" },
      email: {
        missing: "Enter your email address",
        malformed:
          "Enter an email address in the right format, such as name@example.com",
      },
      kind: { missing: "Choose who the permit is for" },
      organisation: { missing: "Enter the organisation's name" },
      activity: { missing: "Choose a type of activity" },
      place: { missing: "Choose a state or federal territory" },
      start: {
        missing: "Enter the first day",
        past: "Enter a first day that is today or later",
      },
      end: {
        missing: "Enter the last day",
        early: "Enter a last day that isn't before the first day",
      },
      description: {
        missing: "Say what will happen",
        long: "Shorten this to 200 characters or fewer",
      },
      plan: {
        missing: "Choose a plan of the place",
        type: "Choose a PDF, JPG or PNG file",
        size: "Choose a file of 4 MB or less",
      },
    },
    next: "Continue",
    back: "Back",
    /** Goes back to change a step's answers */
    change: "Change",
    /** Stands for an optional answer left empty */
    notGiven: "Not given",
    send: "Send application",
    sending: "Sending…",
    failed: {
      title: "Your application wasn't sent",
      text: "Check your connection, then send it again. Your answers are still here.",
    },
    /** What replaces the form once it's sent */
    sent: {
      title: "Application sent",
      reference: "Your reference number:",
      notice: {
        title: "This is a sample, so nothing was sent or saved",
        text: "Everyone gets this reference number, and no one reviews the application.",
      },
      next: {
        title: "What happens next",
        text: "An officer reviews your application. Sign in again to see the decision.",
      },
      dashboard: "Go to the dashboard",
    },
  },
  dashboard: {
    title: "Dashboard",
    description: "See the applications this service has received, by status.",
    /** Leads to the application form */
    apply: "New application",
    signOut: "Sign out",
    /** Heads the number of applications of each status */
    totals: "Totals by status",
    /** Heads the table, and names it for screen readers */
    applications: "Applications",
    /** Announced when the filter or page changes */
    found: "Applications found: {matches}. Page {page} of {pages}.",
    noMatches: "No matching applications",
    notice: {
      title: "Warning: sample data, on a page open to anyone",
      text: "These applications are made up. Anyone can open this page until you add authentication, so don't show real records here before then.",
    },
    all: "All",
    pagination: {
      /** Names the page buttons for screen readers */
      name: "Pages of applications",
      previous: "Previous page",
      next: "Next page",
      /** Names each page's button. `{page}` is its number. */
      page: "Page {page}",
      /** Stands for the pages that have no button */
      more: "More pages",
    },
    statuses: {
      new: "New",
      "in-review": "In review",
      approved: "Approved",
      rejected: "Rejected",
      withdrawn: "Withdrawn",
    },
    columns: {
      reference: "Reference",
      applicant: "Applicant",
      submitted: "Date submitted",
      status: "Status",
    },
  },
  /** An application's own page */
  application: {
    /** `{reference}` is the application's reference */
    title: "Application {reference}",
    description: "See what this application says, and what is left to do.",
    back: "Back to the dashboard",
    details: "Details",
    tasks: {
      title: "Before the decision",
      details: {
        title: "Check the details",
        hint: "They can't change once the review starts",
      },
      terms: { title: "Read the terms of use" },
      decision: {
        title: "Get the decision",
        hint: "An officer decides once the review is over",
      },
      completed: "Completed",
      incomplete: "Incomplete",
      notYet: "Cannot start yet",
    },
    withdraw: {
      action: "Withdraw application",
      /** Asks first, in a dialog */
      title: "Withdraw this application?",
      description:
        "No one will review {reference}. To get a permit, you would have to apply again.",
      cancel: "Keep it",
      confirm: "Withdraw",
      /** Messages in the corner, once it's done */
      done: {
        title: "Request received",
        description:
          "This is a sample, so the application's status stays the same.",
      },
      failed: {
        title: "The application wasn't withdrawn",
        description: "Check your connection, then try again.",
      },
    },
  },
  /** Names for the messages in the corner, which only screen readers announce */
  toasts: {
    /** `{hotkey}` is the key that moves to them */
    region: "Notifications ({hotkey})",
    message: "Notification",
    close: "Close",
  },
  /** The landing page, by section */
  home: {
    hero: {
      description:
        "Apply for a permit online, and follow your application until it is decided.",
      /** The main action, which leads to the login page */
      action: "Start your application",
    },
    highlights: {
      title: "What you can do",
      apply: {
        title: "Apply at any time",
        text: "Send your application online, day or night, without visiting an office.",
      },
      follow: {
        title: "Follow your application",
        text: "See whether it is new, in review or decided.",
      },
      language: {
        title: "Use your language",
        text: "Switch between English and Malay on any page.",
      },
    },
    howItWorks: {
      title: "How it works",
      signIn: {
        title: "Sign in",
        text: "Use your email address and password.",
      },
      send: {
        title: "Send your application",
        text: "Answer the questions about your permit, check your answers and send them.",
      },
      decision: {
        title: "Get a decision",
        text: "An officer reviews your application. Sign in again to see the decision.",
      },
    },
  },
};
