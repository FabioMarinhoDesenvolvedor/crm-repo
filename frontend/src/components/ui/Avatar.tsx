import { cn, getInitials } from "@/lib/utils";

interface AvatarProps {
  firstName: string;
  lastName: string;
  avatar?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizes = {
  sm: "w-7 h-7 text-xs",
  md: "w-9 h-9 text-sm",
  lg: "w-12 h-12 text-base",
  xl: "w-16 h-16 text-lg",
};

export function Avatar({ firstName, lastName, avatar, size = "md", className }: AvatarProps) {
  const initials = getInitials(firstName, lastName);

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={`${firstName} ${lastName}`}
        className={cn("rounded-full object-cover flex-shrink-0", sizes[size], className)}
      />
    );
  }

  const colors = [
    "bg-ct-gold/20 text-ct-gold",
    "bg-ct-blue/20 text-ct-blue",
    "bg-ct-green/20 text-ct-green",
    "bg-ct-amber/20 text-ct-amber",
  ];
  const colorIndex = (firstName.charCodeAt(0) + lastName.charCodeAt(0)) % colors.length;

  return (
    <div className={cn(
      "rounded-full flex items-center justify-center flex-shrink-0 font-display font-600",
      sizes[size],
      colors[colorIndex],
      className
    )}>
      {initials}
    </div>
  );
}
