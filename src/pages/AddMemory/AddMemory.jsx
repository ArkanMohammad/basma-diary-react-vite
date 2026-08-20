import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage, auth } from "../../services/firebase";
import { Loader2 } from "lucide-react";
import "./AddMemory.css";

const CATEGORIES = ["All", "Family", "Friends", "Travel", "Nature", "Achievement", "Work", "Birthday", "Wedding"];
const MOODS = ["Happy", "Joyful", "Relaxed", "Chill", "Good", "Grateful", "Peaceful", "Excited", "Loved", "Adventurous", "Sad"];

function AddMemory() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    date: new Date().toISOString().split("T")[0],
    location: "",
    mood: "",
    category:"",
    whatHappened: "",
    whoWith: "",
    whySpecial: "",
    privacy: "public",
    favorites: [],     
    moments: []
  });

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

  const toggleCategory = (selectedCategory) => {
    setFormData(prev => ({
      ...prev,
      category: prev.category === selectedCategory ? "" : selectedCategory
    }));
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    // check if user is logged in
    //const currentUser = auth.currentUser;
    const currentUser = JSON.parse(localStorage.getItem("basma_user"));

    if (!currentUser) {
      alert("You must be logged in to add a memory!");
      return;
    }
    
    if (!formData.title || !formData.mood || !formData.whatHappened) {
      alert("Please fill required fields");
      return;
    }

    setLoading(true);
    setUploadProgress(0);
    
    try {
      let imageUrl = "";
      
      if (imageFile) {
        const imageRef = ref(storage, `memories/${Date.now()}_${imageFile.name}`);
        
        // ✅ استخدم uploadBytesResumable بدلاً من uploadBytes للحصول على التقدم
        const uploadTask = uploadBytesResumable(imageRef, imageFile);
        
        await new Promise((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              setUploadProgress(progress);
              console.log(`Upload is ${progress}% done`);
            },
            (error) => {
              console.error("Upload error:", error);
              reject(error);
            },
            () => {
              resolve();
            }
          );
        });
        
        imageUrl = await getDownloadURL(uploadTask.snapshot.ref);
      }

      await addDoc(collection(db, "memories"), {
        ...formData,
        image: imageUrl,
        createdAt: serverTimestamp(),
        authorId: currentUser.id,                         
        author: currentUser.fullName,

      });

      alert("Memory saved successfully! ✨");
      navigate("/Discover");
      
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to save memory. Please try again.");
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <article className="add-memory-page">
      <header>
        <h2>✨ Add New Memory</h2>
      </header>
      
      {/* ✅ Overlay أثناء التحميل */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-content">
            <Loader2 className="spinner" size={48} />
            <p className="loading-text">
              {uploadProgress > 0 
                ? `Uploading image... ${Math.round(uploadProgress)}%`
                : "Saving your memory..."
              }
            </p>
            {uploadProgress > 0 && (
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className={loading ? "disabled" : ""}>
        {/* Image Upload Section */}
        <section className="form-section">
          <div className="form-group">
            <label htmlFor="memory-image">Memory Image</label>
            <input 
              type="file" 
              id="memory-image" 
              accept="image/*" 
              onChange={handleImage}
              disabled={loading}
            />
            {imagePreview && (
              <figure className="image-preview">
                <img src={imagePreview} alt="Memory preview" />
              </figure>
            )}
          </div>
        </section>

        {/* Basic Info Section */}
        <section className="form-section">
          <fieldset>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title">Title *</label>
                <input 
                  type="text" 
                  id="title" 
                  name="title" 
                  value={formData.title} 
                  onChange={handleChange} 
                  required 
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="date">Date</label>
                <input 
                  type="date" 
                  id="date" 
                  name="date" 
                  value={formData.date} 
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="location">Location</label>
              <input 
                type="text" 
                id="location" 
                name="location" 
                value={formData.location} 
                onChange={handleChange} 
                placeholder="Where were you?"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="mood">Mood *</label>
              <select id="mood" name="mood" value={formData.mood} onChange={handleChange} required disabled={loading}>
                <option value="">Select mood...</option>
                {MOODS.map(mood => (
                  <option key={mood} value={mood}>{mood}</option>
                ))}
              </select>
            </div>
          </fieldset>
        </section>

        {/* Categories Section */}
        <section className="form-section">
          <fieldset>
            <div className="categories">
              {CATEGORIES
              .filter(category => category !== "All")
              .map(category => (
                <button
                  key={category }
                  type="button"
                  className={`category ${formData.category === category ? "active" : ""}`} 
                  onClick={() => toggleCategory(category)}
                  aria-pressed={formData.category === category}
                  disabled={loading}
                >
                  {category}
                </button>
              ))}
            </div>
          </fieldset>
        </section>

        {/* Memory Story Section */}
        <section className="form-section">
          <fieldset>
            <div className="form-group">
              <label htmlFor="whatHappened">What Happened? *</label>
              <textarea 
                id="whatHappened" 
                name="whatHappened" 
                value={formData.whatHappened} 
                onChange={handleChange} 
                rows="3" 
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="whoWith">Who Was With You?</label>
              <textarea 
                id="whoWith" 
                name="whoWith" 
                value={formData.whoWith} 
                onChange={handleChange} 
                rows="2"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="whySpecial">Why Is This Special?</label>
              <textarea 
                id="whySpecial" 
                name="whySpecial" 
                value={formData.whySpecial} 
                onChange={handleChange} 
                rows="3"
                disabled={loading}
              />
            </div>
          </fieldset>
        </section>

        {/* Privacy Section */}
        <section className="form-section">
          <fieldset>
            <div className="privacy">
              <label className="radio-label">
                <input 
                  type="radio" 
                  name="privacy" 
                  value="public" 
                  checked={formData.privacy === "public"} 
                  onChange={handleChange}
                  disabled={loading}
                />
                <span>Public (Everyone)</span>
              </label>
              <label className="radio-label">
                <input 
                  type="radio" 
                  name="privacy" 
                  value="private" 
                  checked={formData.privacy === "private"} 
                  onChange={handleChange}
                  disabled={loading}
                />
                <span>Private (Only you)</span>
              </label>
            </div>
          </fieldset>
        </section>

        {/* Actions */}
        <footer className="form-actions">
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="btn-spinner" size={20} />
                <span>Saving...</span>
              </>
            ) : (
              "Save Memory"
            )}
          </button>
        </footer>
      </form>
    </article>
  );
}

export default AddMemory;