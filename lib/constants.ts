export interface TagOption {
  value: string;
  label: string;
  color: string; // hex used for charts + dots
}

export const TAGS: TagOption[] = [
  { value: "study", label: "Study", color: "#2E9F5B" },
  { value: "coding", label: "Coding", color: "#1B653A" },
  { value: "reading", label: "Reading", color: "#54BE7C" },
  { value: "work", label: "Work", color: "#87D6A3" },
  { value: "writing", label: "Writing", color: "#0E7C66" },
  { value: "other", label: "Other", color: "#8CA096" },
];

export function tagColor(tagValue: string): string {
  return TAGS.find((t) => t.value === tagValue)?.color ?? "#8CA096";
}

export function tagLabel(tagValue: string): string {
  return TAGS.find((t) => t.value === tagValue)?.label ?? tagValue;
}

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
