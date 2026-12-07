/**
 * The company's contact details, in one place: the contact page, the footer
 * and the menu overlay all read from here. The office address lives in the
 * dictionaries (`footer.address`) with the rest of the copy.
 */
export const CONTACT = {
  email: "solutionweb.swi@gmail.com",
  whatsapp: {
    display: "0877-5091-2008",
    href: "https://wa.me/6287750912008",
  },
  instagram: {
    display: "@solutionweb.swi",
    href: "https://www.instagram.com/solutionweb.swi/",
  },
  facebook: {
    display: "Solution Web Infotech",
    href: "https://www.facebook.com/profile.php?id=61589188077884",
  },
} as const;

/** The footer's social column, in display order. */
export const SOCIAL_LINKS = [
  { label: "WhatsApp", href: CONTACT.whatsapp.href },
  { label: "Instagram", href: CONTACT.instagram.href },
  { label: "Facebook", href: CONTACT.facebook.href },
  { label: "Email", href: `mailto:${CONTACT.email}` },
] as const;
