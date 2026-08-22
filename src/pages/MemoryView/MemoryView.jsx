import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { db } from "../../services/firebase";
import { ArrowLeft, Lock as PrivacyLockIcon, Globe as PrivacyGlobeIcon, Calendar, MapPin, Heart, ChevronDown, ChevronUp, MessageSquare, PlusCircle, Image as ImageIcon, X } from "lucide-react";
import { MOODS_DATA } from "../../utils/memoriesData";
import "./MemoryView.css";

function MemoryView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const storedUser = JSON.parse(localStorage.getItem("basma_user"));
  const currentUserId = storedUser?.id || "";
  const currentUserFullName = storedUser?.fullName || "Anonymous";

  const [loading, setLoading] = useState(true);
  const [savingMoment, setSavingMoment] = useState(false);
  const [memory, setMemory] = useState(null);
  const [isAccordionOpen, setIsAccordionOpen] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [newMomentInput, setNewMomentInput] = useState("");
  const [momentImageFile, setMomentImageFile] = useState(null);
  const [momentImagePreview, setMomentImagePreview] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchMemory = async () => {
      try {
        const docRef = doc(db, "memories", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists() && isMounted) {
          const data = docSnap.data();
          setMemory({ id: docSnap.id, ...data });
          setFavoritesCount(data.favorites?.length || 0);
          setIsFavorite(data.favorites?.includes(currentUserId) || false);
        } else if (isMounted) {
          alert("Memory not found!");
          navigate("/my-book");
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Error fetching memory details:", error);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMemory();
    return () => {
      isMounted = false;
    };
  }, [id, currentUserId, navigate]);

  const handleFavoriteClick = async () => {
    if (!currentUserId) {
      alert("Please log in to add to favorites! 🙏");
      return;
    }
    const memoryRef = doc(db, "memories", memory.id);
    try {
      if (isFavorite) {
        setIsFavorite(false);
        setFavoritesCount(prev => prev - 1);
        await updateDoc(memoryRef, { favorites: arrayRemove(currentUserId) });
      } else {
        setIsFavorite(true);
        setFavoritesCount(prev => prev + 1);
        await updateDoc(memoryRef, { favorites: arrayUnion(currentUserId) });
      }
    } catch (error) {
      console.error("Error updating favorites:", error);
    }
  };

  const handleMomentImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMomentImageFile(file);
      setMomentImagePreview(URL.createObjectURL(file));
    }
  };

  const removeSelectedMomentImage = () => {
    setMomentImageFile(null);
    setMomentImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAddMomentSubmit = async (e) => {
    e.preventDefault();
    if (!currentUserId) {
      alert("Please log in to share a moment! 🙏");
      return;
    }
    if (!newMomentInput.trim()) return;

    setSavingMoment(true);
    const memoryRef = doc(db, "memories", memory.id);

    try {
      let momentAttachedImageUrl = "";
      
      if (momentImageFile) {
        momentAttachedImageUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(momentImageFile);
          reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
              const canvas = document.createElement("canvas");
              const MAX_WIDTH = 800;
              const scaleSize = MAX_WIDTH / img.width;
              
              if (img.width > MAX_WIDTH) {
                canvas.width = MAX_WIDTH;
                canvas.height = img.height * scaleSize;
              } else {
                canvas.width = img.width;
                canvas.height = img.height;
              }
              
              const ctx = canvas.getContext("2d");
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              const dataUrl = canvas.toDataURL("image/jpeg", 0.7); 
              resolve(dataUrl);
            };
            img.onerror = (error) => reject(error);
          };
          reader.onerror = (error) => reject(error);
        });
      }

      const momentObject = {
        text: newMomentInput.trim(),
        userId: currentUserId,
        userFullName: currentUserFullName,
        createdAt: new Date().toISOString(),
        image: momentAttachedImageUrl,
        likes: []
      };

      await updateDoc(memoryRef, {
        moments: arrayUnion(momentObject)
      });
      
      setMemory(prev => ({
        ...prev,
        moments: prev.moments ? [...prev.moments, momentObject] : [momentObject]
      }));
      
      setNewMomentInput("");
      setMomentImageFile(null);
      setMomentImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      alert("Moment shared successfully! ✨");
    } catch (error) {
      console.error("Error saving new moment:", error);
      alert("Failed to share moment.");
    } finally {
      setSavingMoment(false);
    }
  };

  const handleMomentLike = async (momentIndex) => {
    if (!currentUserId) {
      alert("Please log in to like this moment! 🙏");
      return;
    }
    const memoryRef = doc(db, "memories", memory.id);
    const updatedMoments = [...memory.moments];
    const targetMoment = updatedMoments[momentIndex];

    if (!targetMoment.likes) targetMoment.likes = [];

    if (targetMoment.likes.includes(currentUserId)) {
      targetMoment.likes = targetMoment.likes.filter(uid => uid !== currentUserId);
    } else {
      targetMoment.likes.push(currentUserId);
    }

    try {
      setMemory(prev => ({ ...prev, moments: updatedMoments }));
      await updateDoc(memoryRef, { moments: updatedMoments });
    } catch (error) {
      console.error("Error updating moment likes:", error);
    }
  };

  if (loading) return <div className="view-loading">Loading your memory...</div>;

  const currentMood = MOODS_DATA.find(m => m.name === memory.mood);
  const isPrivate = memory.privacy === "private";
  const formatDate = (d) => d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "";
  const getUserInitials = (name) => {
    const parts = name.split(" ");
    if (parts.length >= 2) return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };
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
            <span className="hero-avatar">{memory.author ? memory.author.charAt(0) : "U"}</span>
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
                      <span className="moment-avatar">{authorName.charAt(0)}</span>
                      <div>
                        <h5>{authorName}</h5>
                        <small>{isMomentObj && moment.createdAt ? new Date(moment.createdAt).toLocaleDateString("en-US") : "Recent"}</small>
                      </div>
                    </div>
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
    </div>
  );
}

export default MemoryView;