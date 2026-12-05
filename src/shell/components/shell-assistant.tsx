"use client"

import * as React from "react"

import { Dropdown, Drawer, Label } from "@heroui/react"
import { ApprovalCard } from "@heroui-pro/react/approval-card"
import { ChainOfThought } from "@heroui-pro/react/chain-of-thought"
import {
  ChatAttachment,
  ChatAttachmentGroup,
} from "@heroui-pro/react/chat-attachment"
import { ChatConversation } from "@heroui-pro/react/chat-conversation"
import { ChatListView } from "@heroui-pro/react/chat-list-view"
import { ChatLoader } from "@heroui-pro/react/chat-loader"
import { ChatMessage } from "@heroui-pro/react/chat-message"
import { ChatMessageActions } from "@heroui-pro/react/chat-message-actions"
import { ChatSource, ChatSources } from "@heroui-pro/react/chat-source"
import { ChatTool } from "@heroui-pro/react/chat-tool"
import { CodeBlock } from "@heroui-pro/react/code-block"
import { Loader } from "@heroui-pro/react/loader"
import { Markdown } from "@heroui-pro/react/markdown"
import {
  ModelSelector,
  type ModelSelectorModel,
} from "@heroui-pro/react/model-selector"
import { PromptInput } from "@heroui-pro/react/prompt-input"
import { PromptSuggestion } from "@heroui-pro/react/prompt-suggestion"
import { Reasoning } from "@heroui-pro/react/reasoning"
import { TextShimmer } from "@heroui-pro/react/text-shimmer"
import { useTheme } from "next-themes"
import {
  ChevronDown,
  Ellipsis,
  ExternalLink,
  History,
  Paperclip,
  Sparkles,
  SquarePen,
  X,
} from "lucide-react"

import { cn } from "../lib/cn"
import type { RenderLink } from "../lib/render-link"
import type { ShellAssistant } from "../lib/shell-nav"
import { ICON_BUTTON, TOUCH_ROW } from "./shell-context"

/**
 * The assistant panel at the right of the content ("Ask Assistant").
 *
 * Built from the HeroUI Pro AI parts: Chat Conversation, Chat Message,
 * Message Actions, Reasoning, Chain of Thought, Chat Source, Chat
 * Attachment, Approval Card, Loader, Text Shimmer, Chat Loader, Prompt
 * Suggestion, Prompt Input, Model Selector, Chat List View, Chat Tool,
 * Markdown and Code Block.
 *
 * DEMO CONVERSATION. Nothing here is real and nothing is sent anywhere: no
 * model call, no network request. A message typed into the composer gets a
 * scripted answer. A real chat replaces it through the assistant's `body`
 * and `composer` (see docs/using-the-shell.md).
 *
 * At 1024px and wider it is a column that slides in beside the content
 * (width 0 to 380 plus the 7px gap from 1280px up, 326 from 1024 to 1279;
 * 460ms). Below that it opens in a drawer from the right with an opaque
 * backdrop.
 */

const DEFAULT_ASSISTANT: ShellAssistant = {
  name: "Assistant",
  buttonLabel: "Ask Assistant",
  icon: <Sparkles />,
}

// DEMO DATA for the scripted conversation. Invented names and numbers.
const SAMPLE_CHATS = [
  { id: "spring-launch", title: "Spring launch: where it stands", preview: "Two images are still missing for the landing page.", age: "Now" },
  { id: "weekly-sync", title: "Weekly sync notes", preview: "Agenda ready; three owners named.", age: "2h" },
  { id: "vendor-quote", title: "Vendor quote update", preview: "The revised quote moves delivery to Dec 4.", age: "Mon" },
] as const

const SUGGESTIONS = [
  { title: "Summarize a project", description: "Where the spring launch stands and what is due" },
  { title: "Draft a reply", description: "Answer Jordan about the design review" },
  { title: "Find records", description: "Orders over $10K since January" },
] as const

const MODELS: ModelSelectorModel[] = [
  {
    id: "demo-everyday",
    name: "Everyday (demo)",
    shortName: "Everyday",
    provider: "Demo",
    description: "Quick answers.",
    intelligence: 3,
    speed: 5,
  },
  {
    id: "demo-deep",
    name: "Deep (demo)",
    shortName: "Deep",
    provider: "Demo",
    description: "Slower, reads more sources first.",
    intelligence: 5,
    speed: 2,
  },
]

// DEMO DATA: a scripted tool call and its answer.
const TOOL_INPUT = { minValue: 10_000, since: "2026-01-01" }
const TOOL_OUTPUT = {
  count: 3,
  orders: [
    { id: "ORD-1042", customer: "Blue Harbor Co.", value: "$48K" },
    { id: "ORD-1077", customer: "Summit Supply", value: "$22K" },
    { id: "ORD-1103", customer: "Lakeside Studio", value: "$14K" },
  ],
}
const TOOL_ANSWER = `Three orders over **$10K** since January:

1. **ORD-1042**: $48K, Blue Harbor Co.
2. **ORD-1077**: $22K, Summit Supply
3. **ORD-1103**: $14K, Lakeside Studio

The first two are *paid*; the third is due Dec 20.`
const FILTER = `value  > 10000
placed >= 2026-01-01`

type Turn = { id: number; role: "user" | "assistant"; text: string }

/** The link to a full assistant page, when the app has one. */
function OpenLink({
  assistant,
  Link,
}: {
  assistant: ShellAssistant
  Link: RenderLink
}) {
  if (!assistant.openHref) return null
  return (
    <Link
      href={assistant.openHref}
      className="text-accent inline-flex items-center gap-1 rounded-sm text-[13px] font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-focus"
    >
      {assistant.openLabel ?? "Open assistant"}
    </Link>
  )
}

/** The assistant's mark beside each answer: its icon in a round chip. */
function AssistantAvatar({ icon }: { icon: React.ReactNode }) {
  return (
    <span
      aria-hidden
      className="bg-default text-foreground flex size-7 shrink-0 items-center justify-center rounded-full [&_svg]:size-4"
    >
      {icon}
    </span>
  )
}

/** The filter the assistant used, as a code block that follows the theme. */
function FilterBlock() {
  const { resolvedTheme } = useTheme()
  return (
    <CodeBlock className="min-w-0 max-w-full">
      <CodeBlock.Header>
        <span className="text-muted text-xs">Orders filter</span>
        <CodeBlock.CopyButton code={FILTER} />
      </CodeBlock.Header>
      <CodeBlock.Code
        code={FILTER}
        language="sql"
        theme={resolvedTheme === "dark" ? "github-dark" : "github-light"}
      />
    </CodeBlock>
  )
}

/** The scripted demo conversation: every Pro AI part, once. */
function SampleConversation({
  onDecided,
  decided,
  avatar,
  name,
}: {
  onDecided: (text: string) => void
  decided: string | null
  avatar: React.ReactNode
  name: string
}) {
  return (
    <>
      <ChatMessage.User>
        <ChatMessage.Bubble>
          <ChatMessage.Content>
            Where does the spring launch stand, and what is due this week?
          </ChatMessage.Content>
        </ChatMessage.Bubble>
      </ChatMessage.User>

      <ChatMessage.Assistant>
        {avatar}
        <ChatMessage.Body>
          <Reasoning duration="6s">
            <Reasoning.Trigger />
            <Reasoning.Content>
              <ChainOfThought>
                <ChainOfThought.Step status="complete">
                  <ChainOfThought.StepTitle>Read the launch project</ChainOfThought.StepTitle>
                  <ChainOfThought.StepDescription>Stage: Design review. Due Dec 16.</ChainOfThought.StepDescription>
                </ChainOfThought.Step>
                <ChainOfThought.Step status="complete">
                  <ChainOfThought.StepTitle>Checked the project files</ChainOfThought.StepTitle>
                  <ChatSources>
                    <ChatSources.Trigger>3 files</ChatSources.Trigger>
                    <ChatSources.Content>
                      <ChatSources.List maxVisible={2}>
                        <ChatSource sourceType="document" title="Launch brief.pdf" />
                        <ChatSource sourceType="document" title="Landing page copy.docx" />
                        <ChatSource sourceType="document" title="Budget.xlsx" />
                      </ChatSources.List>
                    </ChatSources.Content>
                  </ChatSources>
                </ChainOfThought.Step>
                <ChainOfThought.Step status="complete">
                  <ChainOfThought.StepTitle>Wrote the summary</ChainOfThought.StepTitle>
                </ChainOfThought.Step>
              </ChainOfThought>
            </Reasoning.Content>
          </Reasoning>
          <ChatMessage.Content>
            <p>
              The spring launch is in design review and due in 3 days. The
              landing page still needs two images; the budget is final (
              <ChatSource sourceType="document" title="Budget.xlsx" />
              ).
            </p>
          </ChatMessage.Content>
          <ChatMessage.Media>
            <ChatAttachmentGroup>
              <ChatAttachment name="Landing page copy.docx" size={248_320} />
              <ChatAttachment name="Budget.xlsx" size={86_016} />
            </ChatAttachmentGroup>
          </ChatMessage.Media>
          <ChatMessageActions>
            <ChatMessageActions.Copy aria-label="Copy" tooltip="Copy" />
            <ChatMessageActions.ThumbsUp aria-label="Good answer" tooltip="Good answer" />
            <ChatMessageActions.ThumbsDown aria-label="Bad answer" tooltip="Bad answer" />
            <ChatMessageActions.Regenerate aria-label="Try again" tooltip="Try again" />
          </ChatMessageActions>
        </ChatMessage.Body>
      </ChatMessage.Assistant>

      <ChatMessage.User>
        <ChatMessage.Bubble>
          <ChatMessage.Content>Ask Jordan for the two images by Friday.</ChatMessage.Content>
        </ChatMessage.Bubble>
      </ChatMessage.User>

      <ChatMessage.Assistant>
        {avatar}
        <ChatMessage.Body>
          {decided ? (
            <ChatMessage.Content>{decided}</ChatMessage.Content>
          ) : (
            <ApprovalCard
              questions={[
                {
                  id: "send",
                  title: "Send this request to Jordan Lee?",
                  options: [
                    { id: "email", label: "Send by email" },
                    { id: "chat", label: "Send in chat" },
                  ],
                },
              ]}
              onSubmit={() =>
                onDecided(
                  "This is a demo, so nothing was sent. A connected assistant sends requests like this for real.",
                )
              }
              onSkip={() => onDecided("Skipped. Nothing was sent.")}
            />
          )}
        </ChatMessage.Body>
      </ChatMessage.Assistant>

      <ChatMessage.User>
        <ChatMessage.Bubble>
          <ChatMessage.Content>Find orders over $10K since January.</ChatMessage.Content>
        </ChatMessage.Bubble>
      </ChatMessage.User>

      <ChatMessage.Assistant>
        {avatar}
        <ChatMessage.Body>
          <ChatTool
            toolName="searchOrders"
            triggerPrefix="Searched: "
            state="output-available"
            input={TOOL_INPUT}
            output={TOOL_OUTPUT}
            defaultExpanded={false}
          />
          <ChatMessage.Content>
            <Markdown className="text-[13px]">{TOOL_ANSWER}</Markdown>
          </ChatMessage.Content>
          <FilterBlock />
        </ChatMessage.Body>
      </ChatMessage.Assistant>

      <ChatMessage.Assistant>
        {avatar}
        <ChatMessage.Body>
          <div className="flex items-center gap-2 text-[13px]">
            <Loader variant="dots" size="sm" aria-label={name + " is working"} />
            <TextShimmer>Checking the vendor quote</TextShimmer>
          </div>
        </ChatMessage.Body>
      </ChatMessage.Assistant>
    </>
  )
}

function ShellAssistantPanel({
  assistant,
  Link,
  onClose,
  headingRef,
}: {
  assistant: ShellAssistant
  Link: RenderLink
  onClose: () => void
  headingRef?: React.Ref<HTMLHeadingElement>
}) {
  const avatar = <AssistantAvatar icon={assistant.icon} />
  const demo = assistant.demo
  const chats = demo?.chats?.length ? demo.chats : SAMPLE_CHATS
  const suggestions = demo?.suggestions ?? SUGGESTIONS
  const models = demo?.models?.length ? (demo.models as ModelSelectorModel[]) : MODELS
  const reply =
    demo?.reply ??
    "I am a demo here and cannot answer yet. Connect a real assistant to ask for real."
  const [view, setView] = React.useState<"sample" | "new" | "history">("sample")
  const [chatId, setChatId] = React.useState<string>(chats[0].id)
  const [turns, setTurns] = React.useState<Turn[]>([])
  const [draft, setDraft] = React.useState("")
  const [thinking, setThinking] = React.useState(false)
  const [decided, setDecided] = React.useState<string | null>(null)
  const timer = React.useRef<number | null>(null)
  React.useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const title =
    view === "new"
      ? "New chat"
      : view === "history"
        ? "Chat history"
        : (chats.find((chat) => chat.id === chatId)?.title ?? "Chat")

  const startNew = () => {
    setView("new")
    setTurns([])
    setDecided(null)
  }

  // A scripted answer after a short wait. Nothing leaves the browser.
  const send = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || thinking) return
    if (view !== "sample") setView("new")
    setTurns((all) => [...all, { id: Date.now(), role: "user", text: trimmed }])
    setDraft("")
    setThinking(true)
    timer.current = window.setTimeout(() => {
      setThinking(false)
      setTurns((all) => [
        ...all,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: reply,
        },
      ])
    }, 1200)
  }

  const body =
    view === "history" ? (
      <ChatListView aria-label="Recent chats">
        {chats.map((chat) => (
          <ChatListView.Item
            key={chat.id}
            textValue={chat.title}
            onPress={() => {
              setChatId(chat.id)
              setView("sample")
            }}
          >
            <ChatListView.ItemContent>
              <ChatListView.Text>
                <ChatListView.Title>{chat.title}</ChatListView.Title>
                <ChatListView.Preview>{chat.preview}</ChatListView.Preview>
              </ChatListView.Text>
              <ChatListView.Meta>{chat.age}</ChatListView.Meta>
            </ChatListView.ItemContent>
          </ChatListView.Item>
        ))}
      </ChatListView>
    ) : (
      <>
        {view === "new" && turns.length === 0 ? (
          <PromptSuggestion>
            <PromptSuggestion.Header>
              <PromptSuggestion.Title className="text-base">
                What can I help with?
              </PromptSuggestion.Title>
            </PromptSuggestion.Header>
            <PromptSuggestion.Items>
              {suggestions.map((item) => (
                <PromptSuggestion.Item key={item.title} onPress={() => send(item.description)}>
                  <PromptSuggestion.ItemHeader>
                    <PromptSuggestion.ItemTitle>{item.title}</PromptSuggestion.ItemTitle>
                  </PromptSuggestion.ItemHeader>
                </PromptSuggestion.Item>
              ))}
            </PromptSuggestion.Items>
          </PromptSuggestion>
        ) : null}
        {view === "sample"
          ? (demo?.conversation ?? (
              <SampleConversation
                decided={decided}
                onDecided={setDecided}
                avatar={avatar}
                name={assistant.name}
              />
            ))
          : null}
        {turns.map((turn) =>
          turn.role === "user" ? (
            <ChatMessage.User key={turn.id}>
              <ChatMessage.Bubble>
                <ChatMessage.Content>{turn.text}</ChatMessage.Content>
              </ChatMessage.Bubble>
            </ChatMessage.User>
          ) : (
            <ChatMessage.Assistant key={turn.id}>
              {avatar}
              <ChatMessage.Body>
                <ChatMessage.Content>{turn.text}</ChatMessage.Content>
                <OpenLink assistant={assistant} Link={Link} />
              </ChatMessage.Body>
            </ChatMessage.Assistant>
          ),
        )}
        {thinking ? (
          <ChatLoader.Skeleton label={assistant.name + " is answering"} size="sm" />
        ) : null}
      </>
    )

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="border-border flex h-[42px] shrink-0 items-center gap-1 border-b pr-2.5 pl-3">
        <Dropdown>
          <Dropdown.Trigger
            aria-label={title + ", recent chats"}
            className="hover:bg-default/60 flex min-w-0 items-center gap-1 rounded-md px-1.5 py-1 outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-foreground min-w-0 truncate text-[13px] font-semibold outline-none"
            >
              {title}
            </h2>
            <ChevronDown aria-hidden className="text-muted size-3 shrink-0" />
          </Dropdown.Trigger>
          <Dropdown.Popover placement="bottom start" className="w-[240px]">
            <Dropdown.Menu
              aria-label="Recent chats"
              onAction={(key) => {
                setChatId(String(key))
                setView("sample")
              }}
            >
              {chats.map((chat) => (
                <Dropdown.Item key={chat.id} id={chat.id} textValue={chat.title} className={TOUCH_ROW}>
                  <Label>{chat.title}</Label>
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
        <span className="flex-1" />
        <button type="button" aria-label="New chat" onClick={startNew} className={ICON_BUTTON}>
          <SquarePen aria-hidden />
        </button>
        <Dropdown>
          <Dropdown.Trigger aria-label="More" className={ICON_BUTTON}>
            <Ellipsis aria-hidden />
          </Dropdown.Trigger>
          <Dropdown.Popover placement="bottom end" className="w-[200px]">
            <Dropdown.Menu
              aria-label="More"
              onAction={(key) => {
                if (key === "history") setView("history")
              }}
            >
              <Dropdown.Item id="history" textValue="Chat history" className={TOUCH_ROW}>
                <History aria-hidden className="text-muted size-4" />
                <Label>Chat history</Label>
              </Dropdown.Item>
              {assistant.openHref ? (
                <Dropdown.Item
                  id="open"
                  textValue={assistant.openLabel ?? "Open assistant"}
                  href={assistant.openHref}
                  className={TOUCH_ROW}
                >
                  <ExternalLink aria-hidden className="text-muted size-4" />
                  <Label>{assistant.openLabel ?? "Open assistant"}</Label>
                </Dropdown.Item>
              ) : null}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
        <button
          type="button"
          aria-label={"Close " + assistant.name}
          onClick={onClose}
          className={ICON_BUTTON}
        >
          <X aria-hidden />
        </button>
      </header>
      <ChatConversation
        role="log"
        aria-label={assistant.name + " conversation"}
        aria-busy={thinking || undefined}
        className="relative min-h-0 flex-1 overflow-x-hidden [scrollbar-color:color-mix(in_oklab,var(--foreground)_18%,transparent)_transparent] [scrollbar-width:thin]"
      >
        {/* The column keeps to the panel: everything may shrink and long
            words wrap, so nothing runs past the right edge. */}
        <ChatConversation.Content className="flex min-w-0 max-w-full flex-col gap-4 px-3 py-4 [overflow-wrap:anywhere] [&_[data-slot=chat-message-body]]:min-w-0 [&_[data-slot=chat-message-body]]:max-w-full">
          {assistant.body ?? body}
        </ChatConversation.Content>
        <ChatConversation.ScrollButton />
      </ChatConversation>
      {/* Pinned to the bottom of the panel; only the messages scroll. */}
      <div className="border-border shrink-0 border-t p-2.5">
        {assistant.composer ?? (
          <PromptInput
            value={draft}
            onValueChange={setDraft}
            onSubmit={() => send(draft)}
            status={thinking ? "submitted" : "ready"}
            size="sm"
          >
            {/* One bordered box on the white panel, as in the reference. */}
            <PromptInput.Shell className="border-border bg-surface rounded-xl border">
              <PromptInput.Content>
                <PromptInput.TextArea
                  aria-label={"Message " + assistant.name}
                  placeholder={"Message " + assistant.name}
                  // The box (the shell) owns the background and border; the
                  // text area inside it draws none.
                  className="border-0 bg-transparent shadow-none"
                />
              </PromptInput.Content>
              <PromptInput.Toolbar>
                <PromptInput.ToolbarStart>
                  <PromptInput.Action
                    aria-label="Attach a file (coming in a later release)"
                    tooltip="Attach a file: coming in a later release"
                    aria-disabled="true"
                  >
                    <Paperclip aria-hidden className="size-4" />
                  </PromptInput.Action>
                  <ModelSelector models={models} defaultValue={models[0].id} aria-label="Model">
                    <ModelSelector.Trigger size="sm" />
                    <ModelSelector.Popover />
                  </ModelSelector>
                </PromptInput.ToolbarStart>
                <PromptInput.ToolbarEnd>
                  <PromptInput.Send aria-label="Send" />
                </PromptInput.ToolbarEnd>
              </PromptInput.Toolbar>
            </PromptInput.Shell>
          </PromptInput>
        )}
      </div>
    </div>
  )
}

/** The desktop column. Closed, it has no width and is inert. */
function ShellAssistantColumn({
  open,
  onClose,
  children,
  label,
}: {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  label: string
}) {
  return (
    <div
      className={cn(
        // `relative` makes the column clip its positioned children too.
        "relative h-full shrink-0 overflow-hidden transition-[width] duration-[460ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none max-lg:hidden",
        // 380 + the 7px gap from 1280px up; 326 + 7 from 1024 to 1279, so
        // the page beside it keeps room to work.
        open ? "w-[333px] xl:w-[387px]" : "w-0",
      )}
      inert={!open}
      aria-hidden={!open || undefined}
    >
      <aside
        aria-label={label}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.defaultPrevented) {
            event.stopPropagation()
            onClose()
          }
        }}
        className="bg-surface ml-[7px] flex h-full w-[326px] flex-col overflow-hidden rounded-xl xl:w-[380px] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_5%,transparent)]"
      >
        {children}
      </aside>
    </div>
  )
}

/** Below 1024px: a drawer from the right, opaque backdrop, no blur. */
function ShellAssistantDrawer({
  open,
  onOpenChange,
  label,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  label: string
  children: React.ReactNode
}) {
  return (
    <Drawer.Backdrop variant="opaque" isOpen={open} onOpenChange={onOpenChange}>
      <Drawer.Content placement="right">
        <Drawer.Dialog
          aria-label={label}
          // The dialog carries the drawer's width: full width on a phone,
          // 380 from `sm`.
          className="bg-surface h-full max-h-none w-full max-w-full rounded-none p-0 sm:w-[380px] sm:max-w-[380px]"
        >
          {children}
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  )
}

export {
  DEFAULT_ASSISTANT,
  ShellAssistantColumn,
  ShellAssistantDrawer,
  ShellAssistantPanel,
}
