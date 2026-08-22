import { Globe, Star, Lock as PrivacyLockIcon, Calendar, MapPin, Trash2, Pencil, BookOpen } from "lucide-react";
import { db } from "../../services/firebase";
import { doc, deleteDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MOODS_DATA } from "../../utils/memoriesData";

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
  const handleShareMomentClick = async (e) => {
    e.stopPropagation();

    if (!currentUserId) {
      alert("Please log in to share a moment! 🙏");
      return;
    }

    const newMomentText = window.prompt("Write a new moment for this memory:");
    if (!newMomentText || !newMomentText.trim()) return;

    const memoryRef = doc(db, "memories", memory.id);

    // تجهيز كائن المومنت الجديد يحتوي على النص، مع الـ id والاسم الكامل للمستخدم الحالي
    const momentObject = {
      text: newMomentText.trim(),
      userId: currentUserId,
      userFullName: storedUser?.fullName || "Anonymous User",
      createdAt: new Date().toISOString() // اختيار اختياري لحفظ وقت إضافة المومنت
    };

    try {
      await updateDoc(memoryRef, {
        moments: arrayUnion(momentObject)
      });
      setMomentsCount(prev => prev + 1);
      alert("Moment shared successfully! ✨");
    } catch (error) {
      console.error("Error sharing moment:", error);
      alert("Failed to share moment.");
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
    <article className="card" onClick={() => navigate(`/memory/${memory.id || memory.docId}`)} style={{ cursor: 'pointer' }}>
      {/* Card Cover Image & Badges */}
      <div 
        className="cardImage" 
        style={{ backgroundImage: `url(${memory.image})` }}
      >
        {/** emoji of mood such as in MOOD_DATA */}
        {(() => {
          const currentMood = MOODS_DATA.find(m => m.name === memory.mood);
          return (
            <span 
              className="moodBadge" 
              style={{
                '--mood-bg': currentMood?.color || "rgba(253, 232, 220, 0.95)",
                '--mood-text': currentMood?.textColor || "#8a4a2b"
              }}
            >
              <span className="moodCardIcon">{currentMood?.icon || "🤗"}</span>
              {memory.mood}
            </span>
          );
        })()}
  
        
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
        <div className="whatHappened">
          <span className="whatHappened">
          <small>
            {memory.whatHappened && memory.whatHappened.length > 200
              ? `${memory.whatHappened.substring(0,200)}...`
              : memory.whatHappened}
          </small>
          </span>
        </div>

        {/* Interaction bar configured for privacy controls */}
        <div className="cardActions">
          <div className="interactions-wrapper">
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
          </div>

          <button 
            type="button" 
            className="share-moment-btn"
            onClick={handleShareMomentClick}
          >
            Share Moment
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
