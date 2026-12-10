import Markdown from "react-markdown"

/**
 * Renders assistant replies as Markdown. Raw HTML is not parsed, so model
 * output can never inject markup into the page.
 */
const STYLES = [
  "text-sm leading-6 break-words",
  "space-y-3",
  "[&_h1]:text-base [&_h1]:font-semibold",
  "[&_h2]:text-base [&_h2]:font-semibold",
  "[&_h3]:text-sm [&_h3]:font-semibold",
  "[&_h4]:text-sm [&_h4]:font-semibold",
  "[&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5",
  "[&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5",
  "[&_hr]:border-border",
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground",
  "[&_code]:rounded [&_code]:bg-background [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em]",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-[#0f172a] [&_pre]:p-3 [&_pre]:text-slate-100",
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[0.75rem] [&_pre_code]:text-inherit",
].join(" ")

export function MarkdownMessage({ text }: { text: string }) {
  return (
    <div className={STYLES}>
      <Markdown>{text}</Markdown>
    </div>
  )
}
