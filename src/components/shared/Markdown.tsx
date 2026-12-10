import { ExternalLinkIcon } from "@chakra-ui/icons";
import ReactMarkdown, { type Components } from "react-markdown";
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
    // react-markdown 10 has no className prop; styles in markdown.css
    // target this wrapper
    <div className="react-markdown">
      <ReactMarkdown rehypePlugins={[rehypeRaw]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
