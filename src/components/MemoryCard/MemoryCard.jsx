import { Globe, Star, Lock as PrivacyLockIcon, Calendar, MapPin, Trash2, Pencil, BookOpen, X, Send, Image as ImageIcon } from "lucide-react";
import { MOODS_DATA, getUserInitials } from "../../utils/memoriesData";
import { useMemoryCardLogic } from "../../hooks/useMemoryCardLogic"; 
import { deleteEntireMemory } from "../../hooks/useMemoryActions";

import "./MemoryCard.css";

/* Memory Card Component */
function MemoryCard({ memory , onDeleteSuccess}) {
  const {
    navigate,
    fileInputRef,
    currentUserId,
    currentUserFullName,
    isFavorite,
    favoritesCount,
    momentsCount,
    isModalOpen,
    setIsModalOpen,
    newMomentInput,
    setNewMomentInput,
    savingMoment,
    momentImagePreview,
    handleFavoriteClick,
    handleShareMomentClick,
    handleMomentImageChange,
    removeSelectedMomentImage,
    handleAddMomentSubmit
  } = useMemoryCardLogic({ memory });

  const isPrivate = memory.privacy === "private";
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };
const handleDeleteMemory = async (e) => {
  e.stopPropagation(); 
  const memoryId = memory.id || memory.docId; 
  if (!memoryId) {
    alert("Error: Memory ID is missing. Check your data fetch! ⚠️");
    return;
  }
  
  const success = await deleteEntireMemory(memoryId);
  if (success) {
    if (typeof onDeleteSuccess === 'function') {
      onDeleteSuccess(memoryId);
    } else {
      const cardElement = e.target.closest('.card');
      if (cardElement) {
        cardElement.style.display = 'none';
      }
  }
}
};
  /* Memory Card Render Section */
  return (
    <article className="card" onClick={() => navigate(`/memory/${memory.id || memory.docId}`)} style={{ cursor: 'pointer' }}>
      {/* Card Cover Image & Badges */}
<div className="cardImageContainer">
  <img 
    src={memory.image} 
    className="cardActualImage" 
    alt={memory.title || "Memory Image"} 
  />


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
          <span className="avatar">{getUserInitials(memory.author)}</span>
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
            <button 
              type="button" 
              className="more-details-btn"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/memory/${memory.id || memory.docId}`);
              }}
            >
              For more details
            </button>
        {/* Interaction bar configured for privacy controls */}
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
            
          <div className="right-controls-column">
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
</div>
    {isModalOpen && (
      <div className="card-moment-modal-overlay" onClick={(e) => e.stopPropagation()}>
        <div className="card-moment-modal-content">
          <div className="card-moment-modal-header">
            <h3>Share My Moment</h3>
            <button type="button" className="close-modal-btn" onClick={() => setIsModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleAddMomentSubmit} className="moment-creation-form">
            <div className="moment-input-row">
              <span className="moment-user-avatar-circle">{getUserInitials(currentUserFullName)}</span>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <textarea
                  value={newMomentInput}
                  onChange={(e) => setNewMomentInput(e.target.value)}
                  placeholder="Share a feeling, experience, or personal story inspired by this memory..."
                  rows="3"
                  disabled={savingMoment}
                  required
                />
                {momentImagePreview && (
                  <div className="moment-preview-upload-box" style={{ position: 'relative', width: 'fit-content' }}>
                    <img src={momentImagePreview} alt="Upload preview" style={{ maxHeight: '100px', borderRadius: '8px', border: '1px solid #e6ddd0' }} />
                    <button type="button" onClick={removeSelectedMomentImage} style={{ position: 'absolute', top: '-8px', right: '-8px', background: '#e63946', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '20px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><X size={10} /></button>
                  </div>
                )}
              </div>
            </div>
            
            <input type="file" ref={fileInputRef} accept="image/*" onChange={handleMomentImageChange} style={{ display: 'none' }} />

            <div className="moment-form-actions-row">
              <button type="button" onClick={() => fileInputRef.current?.click()} className="moment-add-img-btn" disabled={savingMoment}>
                <ImageIcon size={16} />
                <span>Add Image</span>
              </button>
              <button type="submit" className="moment-submit-btn" disabled={savingMoment || !newMomentInput.trim()}>
                <span>{savingMoment ? "Sharing..." : "Share Moment"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

 </article>
  );
}  

export default MemoryCard;
