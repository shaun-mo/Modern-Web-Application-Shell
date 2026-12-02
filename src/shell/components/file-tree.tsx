"use client"

import * as React from "react"

import { FileTree } from "@heroui-pro/react/file-tree"
import {
  File,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  Image as ImageIcon,
} from "lucide-react"

/**
 * A folder of files as a tree, on HeroUI Pro `FileTree`.
 *
 * It takes `ShellFile` items. The shape follows a common cloud-drive item
 * (Microsoft Graph's `driveItem`: id, name, folder or file, size, last
 * modified, web link), so sample data today and a real storage call later
 * render the same way. A file with a `webUrl` opens that address.
 */

type ShellFile = {
  /** The storage item id (Graph `driveItem.id`). */
  id: string
  name: string
  kind: "folder" | "file"
  /** Bytes; files only. */
  size?: number
  /** ISO date of the last change. */
  modified?: string
  /** Who changed it last. */
  modifiedBy?: string
  /** Opens the item (for example in the storage provider's web view). */
  webUrl?: string
  children?: ShellFile[]
}

function iconFor(name: string) {
  const ext = name.split(".").pop()?.toLowerCase()
  if (ext === "xlsx" || ext === "csv") return <FileSpreadsheet aria-hidden />
  if (ext === "pdf" || ext === "docx" || ext === "doc") return <FileText aria-hidden />
  if (ext === "png" || ext === "jpg" || ext === "svg") return <ImageIcon aria-hidden />
  return <File aria-hidden />
}

function formatSize(bytes?: number) {
  if (bytes == null) return ""
  if (bytes < 1024) return bytes + " B"
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB"
  return (bytes / (1024 * 1024)).toFixed(1) + " MB"
}

function renderItem(item: ShellFile): React.ReactElement {
  const isFolder = item.kind === "folder"
  const meta = isFolder
    ? item.children && item.children.length === 0
      ? "Empty"
      : ""
    : [formatSize(item.size), item.modifiedBy].filter(Boolean).join(" · ")
  return (
    <FileTree.Item
      key={item.id}
      id={item.id}
      textValue={item.name}
      href={item.webUrl || undefined}
      icon={
        isFolder
          ? ({ isExpanded }: { isExpanded?: boolean }) =>
              isExpanded ? <FolderOpen aria-hidden /> : <Folder aria-hidden />
          : iconFor(item.name)
      }
      title={
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="truncate">{item.name}</span>
          {meta ? (
            <span className="text-muted shrink-0 text-[11px] tabular-nums">{meta}</span>
          ) : null}
        </span>
      }
    >
      {isFolder ? (item.children ?? []).map(renderItem) : null}
    </FileTree.Item>
  )
}

/** The top-level folders start open. */
function folderIds(items: ShellFile[]): string[] {
  return items.filter((item) => item.kind === "folder").map((item) => item.id)
}

function ShellFileTree({
  items,
  label,
  className,
}: {
  items: ShellFile[]
  /** The tree's accessible name ("Project files"). */
  label: string
  className?: string
}) {
  return (
    <FileTree
      aria-label={label}
      size="sm"
      showGuideLines="hover"
      defaultExpandedKeys={folderIds(items)}
      className={className}
    >
      {items.map(renderItem)}
    </FileTree>
  )
}

export { ShellFileTree }
export type { ShellFile }
