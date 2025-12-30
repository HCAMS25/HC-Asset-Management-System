"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { X, Plus, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { TagSelector } from "./tag-selector"
import { cn } from "@/lib/utils"

interface Tag {
  id: string
  name: string
  type: "SUBCATEGORY" | "DESCRIPTIVE"
  color?: string
  category?: string
}

interface AssetTag {
  tag_id: string
  tag_name: string
  tag_type: "SUBCATEGORY" | "DESCRIPTIVE"
  color?: string
  assigned_at?: string
  assigned_by?: string
}

interface AssetTagManagerProps {
  assetId: string
  assetCategory: string
  initialTags?: AssetTag[]
  onUpdate?: (tags: AssetTag[]) => void
  readOnly?: boolean
}

export function AssetTagManager({
  assetId,
  assetCategory,
  initialTags = [],
  onUpdate,
  readOnly = false,
}: AssetTagManagerProps) {
  const [tags, setTags] = useState<AssetTag[]>(initialTags)
  const [isAdding, setIsAdding] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  // Fetch current tags
  useEffect(() => {
    fetchTags()
  }, [assetId])

  const fetchTags = async () => {
    try {
      const response = await fetch(`/api/assets/${assetId}/tags`)
      if (!response.ok) throw new Error("Failed to fetch tags")
      const data = await response.json()
      setTags(data.tags || [])
    } catch (error) {
      console.error("[v0] Error fetching tags:", error)
    }
  }

  const handleAddTags = async (selectedTagIds: string[]) => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/assets/${assetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tags: [...tags.map((t) => t.tag_id), ...selectedTagIds],
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to add tags")
      }

      const data = await response.json()

      // Refresh tags
      await fetchTags()

      toast({
        title: "Tags Added",
        description: `Successfully added ${selectedTagIds.length} tag(s) to asset.`,
      })

      setIsAdding(false)
      onUpdate?.(data.asset.tags)
    } catch (error) {
      console.error("[v0] Error adding tags:", error)
      toast({
        title: "Failed to Add Tags",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemoveTag = async (tagId: string) => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/assets/${assetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tags: tags.filter((t) => t.tag_id !== tagId).map((t) => t.tag_id),
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to remove tag")
      }

      const data = await response.json()

      // Update local state
      setTags(tags.filter((t) => t.tag_id !== tagId))

      toast({
        title: "Tag Removed",
        description: "Tag has been removed from asset.",
      })

      onUpdate?.(data.asset.tags)
    } catch (error) {
      console.error("[v0] Error removing tag:", error)
      toast({
        title: "Failed to Remove Tag",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Tags</h3>
        {!readOnly && !isAdding && (
          <Button onClick={() => setIsAdding(true)} size="sm" variant="outline" className="gap-2">
            <Plus className="w-4 h-4" />
            Add Tags
          </Button>
        )}
      </div>

      {/* Tag Selection Mode */}
      {isAdding && (
        <div className="border border-border rounded-lg p-4 bg-muted/50">
          <TagSelector
            assetCategory={assetCategory}
            selectedTags={tags.map((t) => t.tag_id)}
            onTagsChange={handleAddTags}
            onCancel={() => setIsAdding(false)}
            disabled={isLoading}
          />
        </div>
      )}

      {/* Current Tags Display */}
      <div className="flex flex-wrap gap-2">
        {tags.length === 0 ? (
          <p className="text-sm text-muted-foreground">No tags assigned</p>
        ) : (
          tags.map((tag) => (
            <Badge
              key={tag.tag_id}
              variant="secondary"
              className={cn("text-sm gap-2", readOnly ? "" : "pr-1")}
              style={{ backgroundColor: tag.color }}
            >
              <span>{tag.tag_name}</span>
              {tag.tag_type === "SUBCATEGORY" && <span className="text-xs opacity-70">(Subcategory)</span>}
              {!readOnly && (
                <button
                  onClick={() => handleRemoveTag(tag.tag_id)}
                  disabled={isLoading}
                  className="ml-1 rounded-full p-0.5 hover:bg-background/50 transition-colors"
                  aria-label="Remove tag"
                >
                  {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <X className="w-3 h-3" />}
                </button>
              )}
            </Badge>
          ))
        )}
      </div>

      {/* Tag Metadata */}
      {tags.length > 0 && tags[0].assigned_at && (
        <div className="text-xs text-muted-foreground">
          Last updated: {new Date(tags[0].assigned_at).toLocaleDateString()}
          {tags[0].assigned_by && ` by ${tags[0].assigned_by}`}
        </div>
      )}
    </div>
  )
}
