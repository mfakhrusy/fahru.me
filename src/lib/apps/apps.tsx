import { AppAboutMe } from "@/components/desktop/apps/AppAboutMe";
import { AppAboutSite } from "@/components/desktop/apps/AppAboutSite";
import {
  AppBlog,
  AppChalkboardCannons,
  AppCreative,
} from "@/components/desktop/apps/AppBlog";
import { AppContacts } from "@/components/desktop/apps/AppContacts";
import { AppEducation } from "@/components/desktop/apps/AppEducation";
// import { AppProjects } from "@/components/desktop/apps/AppProjects";
import { AppTerminal } from "@/components/desktop/apps/AppTerminal";
// import { AppTodo } from "@/components/desktop/apps/AppTodo";
import { AppWorkHistory } from "@/components/desktop/apps/AppWorkHistory";

const apps = [
  "DesktopMainView",
  "AppTerminal",
  "AppAboutMe",
  "AppAboutSite",
  "AppWorkHistory",
  "AppEducation",
  "AppContacts",
  "AppProjects",
  "AppBlog",
  "AppCreative",
  "AppChalkboardCannons",
  "AppTodo",
  "AppGuestBook",
] as const;

export type App = (typeof apps)[number];

type DesktopIcon = {
  iconName: string;
  title: string;
  appName: App;
  component: React.ReactNode;
};

export function makeMarkdownBasedApps(): Array<DesktopIcon> {
  return [
    {
      iconName: "slate/profile.svg",
      appName: "AppAboutMe",
      title: "About Me",
      component: <AppAboutMe />,
    },
    {
      iconName: "slate/site.svg",
      appName: "AppAboutSite",
      title: "About Site",
      component: <AppAboutSite />,
    },
    {
      iconName: "slate/mail.svg",
      appName: "AppContacts",
      title: "Contacts",
      component: <AppContacts />,
    },
    {
      iconName: "slate/education.svg",
      appName: "AppEducation",
      title: "Education",
      component: <AppEducation />,
    },
    {
      iconName: "slate/work.svg",
      appName: "AppWorkHistory",
      title: "Work History",
      component: <AppWorkHistory />,
    },
    // To-Dos is disabled.
    // {
    //   iconName: "puzzle.png",
    //   appName: "AppTodo",
    //   title: "To-Dos",
    //   component: <AppTodo />,
    // },
    // Hidden for now; re-add `import { AppGuestBook } ...` when enabling.
    // {
    //   iconName: "puzzle.png", // TODO: change
    //   appName: "AppGuestBook",
    //   title: "Guest Book",
    //   component: <AppGuestBook />,
    // },
  ];
}

export function makeLocalApps(): Array<DesktopIcon> {
  return [
    // Hobby Projects is temporarily hidden.
    // {
    //   iconName: "slate/projects.svg",
    //   appName: "AppProjects",
    //   title: "Hobby Projects",
    //   component: <AppProjects />,
    // },
    {
      iconName: "slate/blog.svg",
      appName: "AppBlog",
      title: "Blog",
      component: <AppBlog />,
    },
    {
      iconName: "slate/creative.svg",
      appName: "AppCreative",
      title: "Creative",
      component: <AppCreative />,
    },
    {
      iconName: "slate/cannons.svg",
      appName: "AppChalkboardCannons",
      title: "Chalkboard Cannons",
      component: <AppChalkboardCannons />,
    },
    {
      iconName: "slate/terminal.svg",
      appName: "AppTerminal",
      title: "Terminal",
      component: <AppTerminal />,
    },
  ];
}
