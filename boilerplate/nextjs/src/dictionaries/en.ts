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
  },
  dashboard: {
    title: "Dashboard",
    description: "See the applications this service has received, by status.",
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
