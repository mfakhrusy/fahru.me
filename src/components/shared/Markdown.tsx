import { ExternalLinkIcon } from "@chakra-ui/icons";
import type { Components } from "react-markdown/lib/ast-to-react";
import { ReactMarkdown } from "react-markdown/lib/react-markdown";
import rehypeRaw from "rehype-raw";

type Props = {
  children: string;
};

// Custom tags usable inside markdown strings. rehype-raw parses raw HTML, so
// `<ExternalLinkIcon />` arrives as a lowercase `externallinkicon` element.
const components = {
  externallinkicon: () => <ExternalLinkIcon mx="2px" />,
} as Components;

export function Markdown({ children }: Props) {
  return (
    <ReactMarkdown
      className="react-markdown"
      rehypePlugins={[rehypeRaw]}
      components={components}
    >
      {children}
    </ReactMarkdown>
  );
}
