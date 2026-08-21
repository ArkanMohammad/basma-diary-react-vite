import { Globe, Rainbow, Star, Lock as PrivacyLockIcon, Calendar, MapPin, Trash2, Pencil, BookOpen } from "lucide-react";
import { db } from "../../services/firebase";
import { doc, deleteDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./MemoryCard.css";

/* Memory Card Component */
function MemoryCard({ memory }) {
  const navigate = useNavigate();
  const storedUser = JSON.parse(localStorage.getItem("basma_user"));
  const currentUserId = storedUser?.id || "";

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [momentsCount, setMomentsCount] = useState(0);


  useEffect(() => {
    if (memory.favorites) {
      setIsFavorite(memory.favorites.includes(currentUserId));
      setFavoritesCount(memory.favorites.length);
    }
    if (memory.moments) {
      setMomentsCount(memory.moments.length);
    }
  }, [memory.favorites, memory.moments, currentUserId]);

  const handleDeleteMemory = async (e) => {
    e.stopPropagation(); 
    const memoryId = memory.id || memory.docId; 

    if (!memoryId) {
      alert("Error: Memory ID is missing. Check your data fetch! ⚠️");
      return;
    }

    const confirmDelete = window.confirm("Are you sure you want to delete this memory permanently? 🗑️");
    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "memories", memoryId));
      alert("Memory deleted successfully! ✨");
      window.location.reload(); 
    } catch (error) {
      console.error("Error deleting document:", error);
      alert("Failed to delete memory.");
    }
  };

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

 /* Memory Card Render Section */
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
          {isPrivate ? <PrivacyLockIcon size={14} /> : <Globe size={14} />}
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

        <div className="memoryMetaRow">
          {memory.date && (
            <span className="metaItem">
              <Calendar size={14} />
              <small>{formatDate(memory.date)}</small>
            </span>
          )}
          {memory.location && (
            <span className="metaItem">
              <MapPin size={14} />
              <small>{memory.location}</small>
            </span>
          )}
        </div>

        {/* Interaction bar configured for privacy controls */}
        <div className="cardActions">
          <button 
            type="button" 
            onClick={handleFavoriteClick}
            className={`fav-btn ${isFavorite ? 'active' : ''}`}
          >
            <Star size={18} fill={isFavorite ? "#ae5638" : "none"} />
            <span>{favoritesCount}</span>
          </button>

          <button 
            type="button" 
            className="moments-btn"
            onClick={(e) => e.stopPropagation()}
          >
            <BookOpen size={18} />
            <span>{momentsCount} Moments</span>
          </button>
            
          {/* Security check: Controls only visible to the memory author */}
          {memory.authorId === currentUserId ? (
            <div className="owner-controls">
              {/* Edit Button */}
              <button 
                type="button" 
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/edit-memory/${memory.id || memory.docId}`);
                }}
                className="edit-btn"
                title="Edit"
              >
                <Pencil size={18} />
              </button>
              
              {/* Immediate Delete Button */}
              <button 
                type="button" 
                onClick={handleDeleteMemory}
                className="delete-btn"
                title="Delete"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ) : (
            <div className="empty-space"></div> /* Visual balance spacing if not the owner */
          )}
       </div>
      </div>
    </article>
  );
}

export default MemoryCard;
