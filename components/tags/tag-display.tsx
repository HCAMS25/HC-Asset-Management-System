import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface Tag {
  tag_id: string
  tag_name: string
  tag_type: "SUBCATEGORY" | "DESCRIPTIVE"
  color?: string
}

interface TagDisplayProps {
  tags: Tag[]
  className?: string
  maxDisplay?: number
}

export function TagDisplay({ tags, className, maxDisplay }: TagDisplayProps) {
  if (!tags || tags.length === 0) {
    return <span className="text-muted-foreground text-sm">No tags</span>
  }

  const displayTags = maxDisplay ? tags.slice(0, maxDisplay) : tags
  const remainingCount = maxDisplay && tags.length > maxDisplay ? tags.length - maxDisplay : 0

  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {displayTags.map((tag) => (
        <Badge key={tag.tag_id} variant="secondary" className="text-xs" style={{ backgroundColor: tag.color }}>
          {tag.tag_name}
        </Badge>
      ))}
      {remainingCount > 0 && (
        <Badge variant="outline" className="text-xs">
          +{remainingCount} more
        </Badge>
      )}
    </div>
  )
}
