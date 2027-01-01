import { ExternalLinkIcon } from "@chakra-ui/icons";
import { Button, Flex, Heading, Text } from "@chakra-ui/react";
import { useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { AppLayout } from "@/components/desktop/apps/layout/AppLayout";
import { ChalkDots } from "@/components/shared/ChalkDots";
import type { App } from "@/lib/apps/apps";
import useDelayRenderOnTouchDevice from "@/lib/useDelayRenderOnTouchDevice";
import useIsTouchDevice from "@/lib/useIsTouchDevice";
import type { RootState } from "@/store";
import {
  setActiveDesktopApp as setActiveDesktopAppAction,
  SetActiveDesktopAppAction,
} from "@/store/desktop";

type Site = {
  title: string;
  intro?: { heading: string; action: string };
  url: string;
  loading?: { background: string; indicator: React.ReactNode };
};

export function AppBlog() {
  return (
    <SiteWindow
      title="Blog"
      intro={{ heading: "My Blog", action: "Read Here" }}
      url="https://blog.fahru.me"
    />
  );
}

export function AppCreative() {
  return <SiteWindow title="Creative" url="https://creative.fahru.me" />;
}

export function AppChalkboardCannons() {
  return (
    <SiteWindow
      title="Chalkboard Cannons"
      loading={{ background: "#23292c", indicator: <ChalkDots /> }}
      url="https://chalkboard-cannons.fahru.me/"
    />
  );
}

function SiteWindow({ title, intro, url, loading }: Site) {
  const dispatch = useDispatch();
  const shouldRenderContent = useDelayRenderOnTouchDevice({ delayAmount: 150 });
  const isFullScreen = useSelector(
    (state: RootState) => state.desktop.isActiveAppFullScreen,
  );
  const isTouchDevice = useIsTouchDevice();
  const [isIntro, setIsIntro] = useState(true);
  const setActiveDesktopApp = useCallback<
    (args: App) => SetActiveDesktopAppAction
  >((payload) => dispatch(setActiveDesktopAppAction(payload)), [dispatch]);

  const onClose = () => setActiveDesktopApp("DesktopMainView");

  return (
    <AppLayout
      title={title}
      onClose={onClose}
      bgColor={loading?.background}
      noPadding
    >
      {(shouldRenderContent || loading) && (
        <Flex
          pos="relative"
          w="100%"
          flex={isFullScreen && !isTouchDevice ? "1" : undefined}
          h={
            isTouchDevice
              ? "calc(100vh - 55px)"
              : isFullScreen
                ? undefined
                : "600px"
          }
        >
          <SiteFrame
            title={title}
            url={url}
            loading={loading}
            mountFrame={shouldRenderContent}
          />
          {intro && isIntro ? (
            <IntroView
              {...intro}
              url={url}
              hideIntro={() => setIsIntro(false)}
            />
          ) : null}
        </Flex>
      )}
    </AppLayout>
  );
}

// Keep readiness local to the frame: switching fullscreen remounts it.
function SiteFrame({
  title,
  url,
  loading,
  mountFrame,
}: Site & { mountFrame: boolean }) {
  const [ready, setReady] = useState(!loading);
  return (
    <>
      {!ready && (
        <div style={{ position: "absolute", inset: 0 }}>
          {loading?.indicator}
        </div>
      )}
      {mountFrame && (
        <iframe
          src={url}
          title={title.toLowerCase()}
          onLoad={() => setReady(true)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            border: 0,
            backgroundColor: loading?.background,
            visibility: ready ? "visible" : "hidden",
          }}
        />
      )}
    </>
  );
}

type IntroViewProps = NonNullable<Site["intro"]> & {
  url: string;
  hideIntro: () => void;
};

function IntroView({ heading, action, url, hideIntro }: IntroViewProps) {
  const isTouchDevice = useIsTouchDevice();

  return (
    <Flex
      bgColor="white"
      pos="absolute"
      top="0"
      left="0"
      w="100%"
      h="100%"
      flexDir="column"
      justifyContent="center"
      alignItems="center"
    >
      <Heading fontSize="2xl" color="gray.600" mb={8}>
        {heading}
      </Heading>
      <Flex>
        <Button
          onClick={() => hideIntro()}
          w={isTouchDevice ? "150px" : "180px"}
          mr={4}
        >
          {action}
        </Button>
        <Button
          as="a"
          w="180px"
          display="flex"
          alignItems="center"
          href={url}
          target="_blank"
        >
          <Text as="span" mr={2}>
            Open in New Tab
          </Text>
          <ExternalLinkIcon />
        </Button>
      </Flex>
    </Flex>
  );
}
