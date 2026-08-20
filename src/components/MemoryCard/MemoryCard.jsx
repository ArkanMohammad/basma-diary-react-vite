import { Globe, Rainbow, Star, Lock, Calendar, MapPin } from "lucide-react";
import { db } from "../../services/firebase";
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { useState, useEffect } from "react";
import "./MemoryCard.css";

/* Memory Card Component */
function MemoryCard({ memory }) {
  const storedUser = JSON.parse(localStorage.getItem("basma_user"));
  const currentUserId = storedUser?.id || "";

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoritesCount, setFavoritesCount] = useState(0);

  useEffect(() => {
    if (memory.favorites) {
      setIsFavorite(memory.favorites.includes(currentUserId));
      setFavoritesCount(memory.favorites.length);
    }
  }, [memory.favorites, currentUserId]);

  const handleFavoriteClick = async (e) => {
    e.stopPropagation();
    
    if (!currentUserId) {
      alert("Please log in to add to favorites! 🙏");
      return;
    }

    const memoryRef = doc(db, "memories", memory.id);

    try {
      if (isFavorite) {
        setIsFavorite(false);
        setFavoritesCount(prev => prev - 1);
        await updateDoc(memoryRef, {
          favorites: arrayRemove(currentUserId)
        });
      } else {
        setIsFavorite(true);
        setFavoritesCount(prev => prev + 1);
        await updateDoc(memoryRef, {
          favorites: arrayUnion(currentUserId)
        });
      }
    } catch (error) {
      console.error("Error updating favorites:", error);
      setIsFavorite(!isFavorite);
      setFavoritesCount(memory.favorites?.length || 0);
    }
  };

  const isPrivate = memory.privacy === "private";

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  return (
    <article className="card">
      {/* Card Cover Image & Badges */}
      <div 
        className="cardImage" 
        style={{ backgroundImage: `url(${memory.image})` }}
      >
        <span className="moodBadge">
          <Rainbow size={15} />
          {memory.mood}
        </span>
        
        <span className={isPrivate ? "privateBadge" : "publicBadge"}>
          {isPrivate ? <Lock size={14} /> : <Globe size={14} />}
          {isPrivate ? "Private" : "Public"}
        </span>
      </div>

      {/* Card Content & Author Details */}
      <div className="cardBody">
        <div className="author">
          <span className="avatar">{memory.author ? memory.author.charAt(0) : "U"}</span>
          <small>{memory.author}</small>
        </div>
        <h3>{memory.title}</h3>

        <div className="memoryMetaRow" style={{ display: "flex", gap: "16px", marginTop: "6px", marginBottom: "6px", color: "#725f4b" }}>
          {memory.date && (
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Calendar size={14} />
              <small style={{ fontSize: "13px" }}>{formatDate(memory.date)}</small>
            </span>
          )}
          {memory.location && (
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <MapPin size={14} />
              <small style={{ fontSize: "13px" }}>{memory.location}</small>
            </span>
          )}
        </div>

        <div className="cardActions" style={{ display: "flex", marginTop: "12px", paddingTop: "12px", borderTop: "1px solid #ddd6ca" }}>
          <button 
            type="button" 
            onClick={handleFavoriteClick}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              fontWeight: "600",
              color: isFavorite ? "#ae5638" : "#755e48"
            }}
          >
            <Star size={18} fill={isFavorite ? "#ae5638" : "none"} color={isFavorite ? "#ae5638" : "#755e48"} />
            <span>{favoritesCount}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default MemoryCard;
