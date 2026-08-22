import { useState, useEffect, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { collection, addDoc, doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../services/firebase";
import { Loader2, Type, Calendar, MapPin, Smile, Tag, BookOpen, Users, Heart, Image as ImageIcon, Lock as PrivacyLockIcon, Globe as PrivacyGlobeIcon } from "lucide-react";
import { CATEGORIES, MOODS_DATA } from "../../utils/memoriesData";
import { AuthContext } from "../../hooks/AuthContext"
import "./AddEditMemory.css";

function AddEditMemory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  const {currentUserId, currentUserFullName } = useContext(AuthContext);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    date: new Date().toLocaleDateString('en-CA'),
    location: "",
    mood: "",
    category: "",
    whatHappened: "",
    whoWith: "",
    whySpecial: "",
    privacy: "public",
    favorites: [],     
    moments: []
  });

  useEffect(() => {
    if (!isEditMode) return;

    let isMounted = true;
    const fetchMemoryData = async () => {
      try {
        const docRef = doc(db, "memories", id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists() && isMounted) {
          const data = docSnap.data();
          setFormData({
            title: data.title || "",
            date: data.date || "",
            location: data.location || "",
            mood: data.mood || "",
            category: data.category || "",
            whatHappened: data.whatHappened || "",
            whoWith: data.whoWith || "",
            whySpecial: data.whySpecial || "",
            privacy: data.privacy || "public",
            favorites: data.favorites || [],
            moments: data.moments || []
          });
          if (data.image) setImagePreview(data.image);
        } else if (isMounted) {
          alert("Memory not found!");
          navigate("/my-book");
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error("Error fetching memory:", error);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMemoryData();

    return () => {
      isMounted = false;
    };
  }, [id, isEditMode, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const toggleMood = (selectedMood) => {
    setFormData(prev => ({
      ...prev,
      mood: prev.mood === selectedMood ? "" : selectedMood
    }));
  };

  const toggleCategory = (selectedCategory) => {
    setFormData(prev => ({
      ...prev,
      category: prev.category === selectedCategory ? "" : selectedCategory
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentUserId) {
      alert("You must be logged in to save a memory!");
      return;
    }
    if (!formData.title || !formData.date || !formData.location || 
      !formData.mood || !formData.category || !formData.whatHappened || 
      !formData.whoWith || !formData.whySpecial || (!imageFile && !isEditMode)) 
    {
      alert("Please fill all fields and upload an image! ⚠️");
      return;
    }
    setSaving(true);
    try {
      let finalImageUrl = imagePreview;
      
      if (imageFile) {
        finalImageUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(imageFile);
          reader.onload = () => resolve(reader.result);
          reader.onerror = (error) => reject(error);
        });
      }

      if (isEditMode) {
        const docRef = doc(db, "memories", id);
        await updateDoc(docRef, {
          ...formData,
          image: finalImageUrl
        });
        navigate("/my-book");
      } else {
        await addDoc(collection(db, "memories"), {
          ...formData,
          image: finalImageUrl,
          createdAt: serverTimestamp(),
          authorId: currentUserId,                         
          author: currentUserFullName,
        });
        navigate("/Discover");
      }
      
    } catch (error) {
      console.error("Database Error:", error);
      alert("Failed to save memory. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="myBookLoading">Loading memory data...</div>;
  return (
    <article className="add-memory-page">
      <header>
        <h2>{isEditMode ? "✏️ Edit Your Memory" : "✨ Add New Memory"}</h2>
      </header>
        <p className="add-memory-subtitle" style={{ color: '#725f4b', fontSize: '14.5px', marginTop: '8px', fontStyle: 'italic', lineHeight: '1.6', fontWeight: '500' }}>
      "Every beautiful memory becomes even more beautiful when shared with the ones we love...
      <br></br>Leave your mark now."    </p>
      <br></br>
      
      {saving && (
        <div className="loading-overlay">
          <div className="loading-content">
            <Loader2 className="spinner" size={48} />
            <p className="loading-text">Saving your memory and image...</p>
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className={saving ? "disabled" : ""}>
        <section className="form-section">
          <div className="form-group">
            <legend htmlFor="memory-image">
              <ImageIcon size={16} /> {isEditMode ? "Update Image (Optional)" : "Memory Image"}
            </legend>
            <input 
              type="file" 
              id="memory-image" 
              accept="image/*" 
              onChange={handleImage}
              disabled={saving}
            />
            {imagePreview && (
              <figure className="image-preview">
                <img src={imagePreview} alt="Memory preview" />
              </figure>
            )}
          </div>
        </section>

        <section className="form-section">
          <fieldset>
            <div className="form-row">
              <div className="form-group">
                <legend htmlFor="title"><Type size={16} /> Title </legend>
                <input 
                  type="text" 
                  id="title" 
                  name="title" 
                  value={formData.title} 
                  onChange={handleChange} 
                  placeholder="Give your memory a title"
                  required 
                  disabled={saving}
                />
              </div>
              <div className="form-group">
                <legend htmlFor="date"><Calendar size={16} /> Date</legend>
                <input 
                  type="date" 
                  id="date" 
                  name="date" 
                  value={formData.date} 
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="form-group">
              <legend htmlFor="location"><MapPin size={16} /> Location</legend>
              <input 
                type="text" 
                id="location" 
                name="location" 
                value={formData.location} 
                onChange={handleChange} 
                placeholder="Where did this happen?"
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <legend><Smile size={16} /> Mood</legend>
              <div className="moods-container">
                {MOODS_DATA.map(mood => {
                  const isActive = formData.mood === mood.name;
                  return (
                    <button
                      key={mood.name}
                      type="button"
                      className={`mood-chip ${isActive ? "active" : ""}`}
                      onClick={() => toggleMood(mood.name)}
                      aria-pressed={isActive}
                      disabled={saving}
                      style={{
                        '--mood-active-color': mood.color,
                        '--mood-text-color': mood.textColor
                      }}
                    >
                      <span className="mood-icon">{mood.icon}</span>
                      <span className="mood-text">{mood.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </fieldset>
        </section>

        <section className="form-section">
          <fieldset>
            <legend><Tag size={16} /> Category</legend>
            <div className="categories">
              {CATEGORIES.filter(c => c !== "All").map(cat => (
                <button
                  key={cat}
                  type="button"
                  className={`category ${formData.category === cat ? "active" : ""}`} 
                  onClick={() => toggleCategory(cat)}
                  disabled={saving}
                >
                  {cat}
                </button>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="form-section">
          <fieldset>
            <div className="form-group">
              <legend><BookOpen size={16} /> What happened?</legend>
              <textarea 
                id="whatHappened" 
                name="whatHappened" 
                value={formData.whatHappened} 
                onChange={handleChange} 
                placeholder="Describe what happened during this moment..."
                rows="3" 
                required
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <legend htmlFor="whoWith">
                <Users size={16} /> Who Was With You?
              </legend>
              <textarea 
                id="whoWith" 
                name="whoWith" 
                value={formData.whoWith} 
                onChange={handleChange} 
                placeholder="Who shared this moment with you?"
                rows="2"
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <legend htmlFor="whySpecial">
                <Heart size={16} /> Why Is This Special?
              </legend>
              <textarea 
                id="whySpecial" 
                name="whySpecial" 
                value={formData.whySpecial} 
                onChange={handleChange} 
                placeholder="What makes this moment meaningful and special to you?"
                rows="3"
                disabled={saving}
              />
            </div>
          </fieldset>
        </section>

        <section className="form-section">
          <fieldset>
            <legend>Privacy</legend>
            <div className="privacy">
              <label className={`radio-label ${formData.privacy === "public" ? "active" : ""}`}>
                <input 
                  type="radio" 
                  name="privacy" 
                  value="public" 
                  checked={formData.privacy === "public"} 
                  onChange={handleChange}
                  disabled={saving}
                />
                <div className="privacy-icon-wrapper">
                  <PrivacyGlobeIcon size={20} />
                </div>
                <div className="privacy-text-wrapper">
                  <span className="privacy-label">Public</span>
                  <span className="privacy-desc">Everyone</span>
                </div>
              </label>

              <label className={`radio-label ${formData.privacy === "private" ? "active" : ""}`}>
                <input 
                  type="radio" 
                  name="privacy" 
                  value="private" 
                  checked={formData.privacy === "private"} 
                  onChange={handleChange}
                  disabled={saving}
                />
                <div className="privacy-icon-wrapper">
                  <PrivacyLockIcon size={20} />
                </div>
                <div className="privacy-text-wrapper">
                  <span className="privacy-label">Private</span>
                  <span className="privacy-desc">Only you</span>
                </div>
              </label>
            </div>
          </fieldset>
        </section>

        <footer className="form-actions">
          <button type="submit" className="submit-btn" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="btn-spinner" size={20} />
                <span>Saving...</span>
              </>
            ) : (
              isEditMode ? "Save Updates" : "Save Memory"
            )}
          </button>
        </footer>
      </form>
    </article>
  );
}

export default AddEditMemory;