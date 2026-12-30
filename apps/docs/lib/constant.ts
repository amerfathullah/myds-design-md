export const links = {
  figma:
    "https://www.figma.com/design/BwyAzgDaGno8QhaoTtLBMx/MYDS--Beta-?node-id=7-20696&t=xrPkDdDl0w2DqlwX-1",
  standard: "https://standard.digital.gov.my/",
  github: "https://github.com/amerfathullah/myds-design-md",
  github_issue: "https://github.com/amerfathullah/myds-design-md/issues",
};

export const darkify = (src: string) => {
  return src.replace(/(\.[\w\d_-]+)$/i, "-dark$1");
};
