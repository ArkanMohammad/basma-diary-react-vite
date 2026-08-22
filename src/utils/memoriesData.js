export const CATEGORIES = [
  "All",
  "Family", 
  "Friends", 
  "Travel", 
  "Nature", 
  "Achievement", 
  "Work", 
  "Birthday", 
  "Wedding"
];

export const MOODS_DATA = [
  { name: "Happy", icon: "🤗", color: "#FFF9E6", textColor: "#B28900" },      
  { name: "Joyful", icon: "🥳", color: "#FCEBF3", textColor: "#A83E6D" },     
  { name: "Relaxed", icon: "😌", color: "#EBF7EE", textColor: "#3D8C55" },    
  { name: "Chill", icon: "😎", color: "#EEF2FC", textColor: "#4A6FA5" },      
  { name: "Good", icon: "👍", color: "#FFF2E6", textColor: "#B86200" },       
  { name: "Grateful", icon: "🙏", color: "#EBF7EE", textColor: "#3D8C55" },   
  { name: "Peaceful", icon: "🌅", color: "#EEF2FC", textColor: "#4A6FA5" },   
  { name: "Excited", icon: "🤩", color: "#FFF0F5", textColor: "#C71585" },    
  { name: "Loved", icon: "💗", color: "#FCEBF3", textColor: "#A83E6D" },      
  { name: "Adventurous", icon: "🏔️", color: "#FDF0ED", textColor: "#B85438" },
  { name: "Sad", icon: "😰", color: "#F0F0F0", textColor: "#666666" }         
];

export const getUserInitials = (name) => {
  if (!name || !name.trim()) return "U";
  const parts = name.trim().split(/\s+/); 
  if (parts.length >= 2) {
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};