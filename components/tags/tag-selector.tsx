"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Check, ChevronsUpDown, X, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

interface Tag {
  tag_id: string
  tag_name: string
  tag_type: "SUBCATEGORY" | "DESCRIPTIVE"
  category?: string
  color?: string
}

interface TagSelectorProps {
  selectedTags: string[]
  onTagsChange: (tags: string[]) => void
  category?: string
  className?: string
}

export function TagSelector({ selectedTags, onTagsChange, category, className }: TagSelectorProps) {
  const [open, setOpen] = useState(false)
  const [availableTags, setAvailableTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(false)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [newTagName, setNewTagName] = useState("")
  const [newTagType, setNewTagType] = useState<"SUBCATEGORY" | "DESCRIPTIVE">("SUBCATEGORY")
  const [newTagColor, setNewTagColor] = useState("#3b82f6")
  const [creating, setCreating] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchTags()
  }, [category])

  const fetchTags = async () => {
    setLoading(true)
    try {
      const url = category ? `/api/tags?category=${category}` : "/api/tags"
      const response = await fetch(url)
      const data = await response.json()
      setAvailableTags(data)
    } catch (error) {
      console.error("[v0] Error fetching tags:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleTagSelect = (tagId: string) => {
    const newTags = selectedTags.includes(tagId) ? selectedTags.filter((id) => id !== tagId) : [...selectedTags, tagId]
    onTagsChange(newTags)
  }

  const handleTagRemove = (tagId: string) => {
    onTagsChange(selectedTags.filter((id) => id !== tagId))
  }

  const handleCreateTag = async () => {
    if (!newTagName.trim()) {
      toast({
        title: "Validation Error",
        description: "Tag name is required",
        variant: "destructive",
      })
      return
    }

    setCreating(true)
    try {
      const response = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tag_name: newTagName.trim(),
          tag_type: newTagType,
          color: newTagColor,
          category_id: category || null,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to create tag")
      }

      const newTag = await response.json()

      setAvailableTags((prev) => [...prev, newTag])

      onTagsChange([...selectedTags, newTag.tag_id])

      setNewTagName("")
      setNewTagType("SUBCATEGORY")
      setNewTagColor("#3b82f6")
      setShowCreateDialog(false)

      toast({
        title: "Tag Created",
        description: `"${newTag.tag_name}" has been created and added`,
      })
    } catch (error: any) {
      console.error("[v0] Error creating tag:", error)
      toast({
        title: "Creation Failed",
        description: error.message || "Failed to create tag",
        variant: "destructive",
      })
    } finally {
      setCreating(false)
    }
  }

  const selectedTagObjects = availableTags.filter((tag) => selectedTags.includes(tag.tag_id))

  return (
    <div className={cn("space-y-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between bg-transparent"
          >
            {selectedTags.length > 0
              ? `${selectedTags.length} tag${selectedTags.length > 1 ? "s" : ""} selected`
              : "Select tags..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0">
          <Command>
            <CommandInput placeholder="Search tags..." />
            <CommandList>
              <CommandEmpty>No tags found.</CommandEmpty>
              <CommandGroup className="max-h-64 overflow-auto">
                <CommandItem
                  onSelect={() => {
                    setShowCreateDialog(true)
                    setOpen(false)
                  }}
                  className="border-b"
                >
                  <Plus className="mr-2 h-4 w-4 text-primary" />
                  <span className="font-medium text-primary">Create New Tag</span>
                </CommandItem>
                {availableTags.map((tag) => (
                  <CommandItem key={tag.tag_id} value={tag.tag_name} onSelect={() => handleTagSelect(tag.tag_id)}>
                    <Check
                      className={cn("mr-2 h-4 w-4", selectedTags.includes(tag.tag_id) ? "opacity-100" : "opacity-0")}
                    />
                    <div className="flex items-center gap-2">
                      <span>{tag.tag_name}</span>
                      <Badge variant="secondary" className="text-xs">
                        {tag.tag_type}
                      </Badge>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Tag</DialogTitle>
            <DialogDescription>
              Add a new tag to categorize your assets. The tag will be available for future use.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="tag-name">Tag Name *</Label>
              <Input
                id="tag-name"
                placeholder="Enter tag name..."
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                maxLength={50}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tag-type">Tag Type *</Label>
              <Select value={newTagType} onValueChange={(value: any) => setNewTagType(value)}>
                <SelectTrigger id="tag-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SUBCATEGORY">Subcategory</SelectItem>
                  <SelectItem value="DESCRIPTIVE">Descriptive</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {newTagType === "SUBCATEGORY"
                  ? "Subcategory tags are specific to this asset category"
                  : "Descriptive tags can be used across all asset categories"}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tag-color">Color</Label>
              <div className="flex gap-2">
                <Input
                  id="tag-color"
                  type="color"
                  value={newTagColor}
                  onChange={(e) => setNewTagColor(e.target.value)}
                  className="h-10 w-20"
                />
                <Input
                  type="text"
                  value={newTagColor}
                  onChange={(e) => setNewTagColor(e.target.value)}
                  placeholder="#3b82f6"
                  className="flex-1"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)} disabled={creating}>
              Cancel
            </Button>
            <Button onClick={handleCreateTag} disabled={creating || !newTagName.trim()}>
              {creating ? "Creating..." : "Create Tag"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {selectedTagObjects.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedTagObjects.map((tag) => (
            <Badge
              key={tag.tag_id}
              variant="secondary"
              className="flex items-center gap-1"
              style={{ backgroundColor: tag.color }}
            >
              {tag.tag_name}
              <button onClick={() => handleTagRemove(tag.tag_id)} className="ml-1 rounded-full hover:bg-muted">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
