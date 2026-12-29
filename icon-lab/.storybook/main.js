export default {
  staticDirs: [
    "../public",
    { from: "../../public/icons", to: "/moka" },
    { from: "../../public/icons/slate", to: "/slate" },
    { from: "../../public/images/desktop-bg", to: "/wallpapers" },
  ],
  framework: "@storybook/react-vite",
  stories: ["../*.stories.jsx"],
  typescript: { reactDocgen: false },
  core: { disableTelemetry: true },
};
