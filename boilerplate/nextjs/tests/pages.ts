import { en } from "@/dictionaries/en";

/**
 * Every page the shared checks in `every-page.spec.ts` run on. To check
 * another page, add its address, the dictionary of its language and its main
 * heading here.
 */
export const pages = [{ path: "/en", text: en, heading: en.home.title }];
