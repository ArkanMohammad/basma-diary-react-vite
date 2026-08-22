import { ArrowLeft, Lock as PrivacyLockIcon, Trash2, Pencil, Globe as PrivacyGlobeIcon, Calendar, MapPin, Heart, ChevronDown, ChevronUp, MessageSquare, PlusCircle, Image as ImageIcon, X } from "lucide-react";
import { MOODS_DATA, getUserInitials } from "../../utils/memoriesData";
import { useMemoryViewLogic } from "../../hooks/useMemoryViewLogic"; // تأكدي من مسار ملف الـ Hook الجديد
import "./MemoryView.css";

function MemoryView() {
  const {
    navigate,
    fileInputRef,
    editFileInputRef,
    currentUserId,
    currentUserFullName,
    loading,
    savingMoment,
    memory,
    isAccordionOpen,
    setIsAccordionOpen,
    isFavorite,
    favoritesCount,
    newMomentInput,
    setNewMomentInput,
    momentImagePreview,
    isEditModalOpen,
    setIsEditModalOpen,
    editMomentInput,
    setEditMomentInput,
    editMomentImagePreview,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    handleFavoriteClick,
    handleMomentImageChange,
    removeSelectedMomentImage,
    handleAddMomentSubmit,
    handleMomentLike,
    handleDeleteMoment,
    handleConfirmDeleteSubmit,
    handleOpenEditModal,
    handleEditMomentImageChange,
    removeEditMomentImage,
    handleEditMomentSubmit
  } = useMemoryViewLogic();

  if (loading) return <div className="view-loading">Loading your memory...</div>;

  const currentMood = MOODS_DATA.find(m => m.name === memory.mood);
  const isPrivate = memory.privacy === "private";
  const formatDate = (d) => d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "";

  return (
    <div className="memory-view-page">
      <nav className="view-navbar">
        <button onClick={() => navigate(-1)} className="nav-btn"><ArrowLeft size={20} /></button>
        <span className="nav-title">{memory.title}</span>
      </nav>

      <header className="view-hero" style={{ backgroundImage: `url(${memory.image})` }}>
        {/* top row contains privacy and title*/}
        <div className="hero-top-row">
          <div className="hero-author-badge">
            <span className="hero-avatar">{getUserInitials(memory.author)}</span>
            <span className="hero-author-name">{memory.author}</span>
          </div>

          <span className={isPrivate ? "privateBadge" : "publicBadge"}>
            {isPrivate ? <PrivacyLockIcon size={14} /> : <PrivacyGlobeIcon size={14} />}
            {isPrivate ? "Private" : "Public"}
          </span>
        </div>

        {/* below row that contains mood above of title*/}
        <div className="hero-badges-row">
          <span className="moodBadge" style={{ '--mood-bg': currentMood?.color || "#fde8dc", '--mood-text': currentMood?.textColor || "#8a4a2b" }}>
            <span className="moodCardIcon">{currentMood?.icon || "🤗"}</span>
            {memory.mood}
          </span>
        </div>

        <div className="hero-text-content">
          <h1>{memory.title}</h1>
          <div className="hero-meta">
            {memory.date && <span><Calendar size={14} /> {formatDate(memory.date)}</span>}
            {memory.location && <span><MapPin size={14} /> {memory.location}</span>}
          </div>
        </div>
      </header>

      <main className="view-container">
        <section className="tags-section">
          {memory.category && <span className="category-tag">{memory.category}</span>}
        </section>

        <section className="action-bar">
          <div className="action-left">
            <button onClick={handleFavoriteClick} className={`action-link-btn ${isFavorite ? "active" : ""}`}>
              <Heart size={18} fill={isFavorite ? "#ae5638" : "none"} />
              <span>{favoritesCount}</span>
            </button>
          </div>
          <div className="action-right">
            <span>✨ {memory.moments?.length || 0} moments</span>
          </div>
        </section>

        <section className="story-accordion">
          <div className="accordion-header" onClick={() => setIsAccordionOpen(!isAccordionOpen)}>
            <div className="accordion-title-wrapper">
              <MessageSquare size={18} />
              <h3>Memory Story</h3>
            </div>
            {isAccordionOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>

          {isAccordionOpen && (
            <div className="accordion-body">
              <div className="story-block">
                <h4>WHAT HAPPENED?</h4>
                <p>{memory.whatHappened}</p>
              </div>
              {memory.whoWith && (
                <div className="story-block">
                  <h4>WHO WAS WITH YOU?</h4>
                  <p>{memory.whoWith}</p>
                </div>
              )}
              {memory.whySpecial && (
                <div className="story-block">
                  <h4>WHY IS THIS MEMORY SPECIAL?</h4>
                  <p>{memory.whySpecial}</p>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="add-moment-panel-section">
          <div className="add-moment-panel-header">
            <div className="panel-header-icon"><PlusCircle size={18} /></div>
            <div className="panel-header-titles">
              <h4>Share My Moment</h4>
              <p>What did this memory make you remember?</p>
            </div>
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
                    <img src={momentImagePreview} alt="Upload preview" style={{ maxHeight: '120px', borderRadius: '8px', border: '1px solid #e6ddd0' }} />
                    <button type="button" onClick={removeSelectedMomentImage} style={{ position: 'absolute', top: '-8px', right: '-8px', background: '#e63946', color: '#fff', border: 'none', borderRadius: '50%', width: '20px', height: '20px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><X size={12} /></button>
                  </div>
                )}
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              accept="image/*" 
              onChange={handleMomentImageChange} 
              style={{ display: 'none' }} 
            />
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
        </section>

        <section className="moments-section">
          <h3>✨ Moments Inspired By This Memory <span className="moments-badge-count">{memory.moments?.length || 0}</span></h3>
          <div className="moments-list">
            {memory.moments && memory.moments.map((moment, index) => {
              const isMomentObj = typeof moment === "object" && moment !== null;
              const momentText = isMomentObj ? moment.text : moment;
              const authorName = isMomentObj ? moment.userFullName : "Anonymous";
              const likesCount = isMomentObj && moment.likes ? moment.likes.length : 0;
              const isLikedByMe = isMomentObj && moment.likes?.includes(currentUserId);

              return (
                <div key={index} className="moment-item-card">
                               <div className="moment-card-header">
                    <div className="moment-user-info">
                      <span className="moment-avatar">{getUserInitials(authorName)}</span>
                      <div>
                        <h5>{authorName}</h5>
                        <small>{isMomentObj && moment.createdAt ? new Date(moment.createdAt).toLocaleDateString("en-US") : "Recent"}</small>
                      </div>
                    </div>

                    {isMomentObj && moment.userId === currentUserId && (
                      <div className="moment-owner-controls" style={{ display: 'flex', gap: '10px' }}>
                        <button 
                          type="button" 
                          onClick={() => handleOpenEditModal(index, momentText, moment.image)} 
                          className="moment-edit-icon-btn"
                          style={{ background: 'none', border: 'none', color: '#725f4b', cursor: 'pointer' }}
                        >
                          <Pencil size={15} />
                        </button>
                        <button 
                          type="button" 
                          onClick={() => handleConfirmDeleteSubmit(index)} 
                          className="moment-delete-icon-btn"
                          style={{ background: 'none', border: 'none', color: '#e63946', cursor: 'pointer' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="moment-card-text">{momentText}</p>    
                  {isMomentObj && moment.image && (
                    <div className="moment-attached-image-wrapper" style={{ margin: '12px 0', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e6ddd0', maxWidth: '100%' }}>
                      <img src={moment.image} alt="Attached moment" style={{ width: '100%', maxHeight: '250px', objectFit: 'cover', display: 'block' }} />
                    </div>
                  )}
                  <div className="moment-card-actions">
                    <button 
                      onClick={() => handleMomentLike(index)} 
                      className={`moment-like-btn ${isLikedByMe ? "liked" : ""}`}
                    >
                      <Heart size={16} fill={isLikedByMe ? "#e63946" : "none"} />
                      <span>{likesCount}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
            {/* Elegant Edit Moment Popup Modal Container */}
      {isEditModalOpen && (
        <div className="card-moment-modal-overlay" onClick={(e) => e.stopPropagation()}>
          <div className="card-moment-modal-content">
            <div className="card-moment-modal-header">
              <h3>Edit My Moment</h3>
              <button type="button" className="close-modal-btn" onClick={() => setIsEditModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEditMomentSubmit} className="moment-creation-form">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <textarea
                  value={editMomentInput}
                  onChange={(e) => setEditMomentInput(e.target.value)}
                  rows="4"
                  required
                />
                {editMomentImagePreview && (
                  <div className="moment-preview-upload-box" style={{ position: 'relative', width: 'fit-content' }}>
                    <img src={editMomentImagePreview} alt="Upload preview" style={{ maxHeight: '120px', borderRadius: '8px', border: '1px solid #e6ddd0' }} />
                    <button type="button" onClick={removeEditMomentImage} style={{ position: 'absolute', top: '-8px', right: '-8px', background: '#e63946', color: '#fff', border: 'none', borderRadius: '50%', width: '20px', height: '20px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><X size={12} /></button>
                  </div>
                )}
              </div>
              <input 
                type="file" 
                ref={editFileInputRef} 
                accept="image/*" 
                onChange={handleEditMomentImageChange} 
                style={{ display: 'none' }} 
              />
              <div className="moment-form-actions-row" style={{ marginTop: '12px' }}>
                <button type="button" onClick={() => editFileInputRef.current?.click()} className="moment-add-img-btn">
                  <ImageIcon size={16} />
                  <span>{editMomentImagePreview ? "Change Image" : "Add Image"}</span>
                </button>
                <button type="submit" className="moment-submit-btn" style={{ background: '#b15838', color: '#fff' }}>
                  Save Updates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MemoryView;