import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage } from "../../services/firebase";
import { Loader2 } from "lucide-react";
import "../AddMemory/AddMemory.css";

const CATEGORIES = ["All", "Family", "Friends", "Travel", "Nature", "Achievement", "Work", "Birthday", "Wedding"];
const MOODS = ["Happy", "Joyful", "Relaxed", "Chill", "Good", "Grateful", "Peaceful", "Excited", "Loved", "Adventurous", "Sad"];

function EditMemory() {
  const { id } = useParams(); // Get the memory ID from the URL parameters
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    date: "",
    location: "",
    mood: "",
    category: "",
    whatHappened: "",
    whoWith: "",
    whySpecial: "",
    privacy: "public"
  });

//get the memory data from firestore and populate the form
  useEffect(() => {
    const fetchMemoryData = async () => {
      try {
        const docRef = doc(db, "memories", id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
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
            privacy: data.privacy || "public"
          });
          if (data.image) setImagePreview(data.image);
        } else {
          alert("Memory not found!");
          navigate("/my-book");
        }
      } catch (error) {
        console.error("Error fetching memory:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMemoryData();
  }, [id, navigate]);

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
    setSaving(true);
    
    try {
      let imageUrl = imagePreview;
      
      if (imageFile) {
        const imageRef = ref(storage, `memories/${Date.now()}_${imageFile.name}`);
        const uploadTask = uploadBytesResumable(imageRef, imageFile);
        
        await new Promise((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              setUploadProgress(progress);
            },
            (error) => reject(error),
            () => resolve()
          );
        });
        imageUrl = await getDownloadURL(uploadTask.snapshot.ref);
      }
      //update the document in Firestore with the new data
      const docRef = doc(db, "memories", id);
      await updateDoc(docRef, {
        ...formData,
        image: imageUrl
      });

      alert("Memory updated successfully! ✨");
      navigate("/my-book");
    } catch (error) {
      console.error("Error updating document:", error);
      alert("Failed to update memory.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="myBookLoading">Loading memory data...</div>;

  return (
    <article className="add-memory-page">
      <header>
        <h2>✏️ Edit Your Memory</h2>
      </header>
      
      {saving && (
        <div className="loading-overlay">
          <div className="loading-content">
            <Loader2 className="spinner" size={48} />
            <p className="loading-text">Saving updates...</p>
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <section className="form-section">
          <div className="form-group">
            <label htmlFor="memory-image">Update Image (Optional)</label>
            <input type="file" id="memory-image" accept="image/*" onChange={handleImage} />
            {imagePreview && (
              <figure className="image-preview">
                <img src={imagePreview} alt="Memory preview" />
              </figure>
            )}
          </div>
        </section>

        <section className="form-section">
          <fieldset>
            <legend>Basic Information</legend>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title">Title *</label>
                <input type="text" id="title" name="title" value={formData.title} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="date">Date</label>
                <input type="date" id="date" name="date" value={formData.date} onChange={handleChange} />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="location">Location</label>
              <input type="text" id="location" name="location" value={formData.location} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label htmlFor="mood">Mood *</label>
              <select id="mood" name="mood" value={formData.mood} onChange={handleChange} required>
                {MOODS.map(mood => <option key={mood} value={mood}>{mood}</option>)}
              </select>
            </div>
          </fieldset>
        </section>

        <section className="form-section">
          <fieldset>
            <legend>Categories</legend>
            <div className="categoryies">
              {CATEGORIES.filter(c => c !== "All").map(cat => (
                <button
                  key={cat}
                  type="button"
                  className={`category ${formData.category === cat ? "active" : ""}`} 
                  onClick={() => toggleCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="form-section">
          <fieldset>
            <legend>Memory Story</legend>
            <div className="form-group">
              <label htmlFor="whatHappened">What Happened? *</label>
              <textarea id="whatHappened" name="whatHappened" value={formData.whatHappened} onChange={handleChange} rows="3" required />
            </div>
            <div className="form-group">
              <label htmlFor="whoWith">Who Was With You?</label>
              <textarea id="whoWith" name="whoWith" value={formData.whoWith} onChange={handleChange} rows="2" />
            </div>
            <div className="form-group">
              <label htmlFor="whySpecial">Why is it Special?</label>
              <textarea id="whySpecial" name="whySpecial" value={formData.whySpecial} onChange={handleChange} rows="2" />
            </div>
            <div className="form-group">
              <label htmlFor="privacy">Privacy</label>
              <select id="privacy" name="privacy" value={formData.privacy} onChange={handleChange}>
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
          </fieldset>
        </section>

        <button type="submit" className="submit-btn" disabled={saving}>
          ✨ Save Updates
        </button>
      </form>
    </article>
  );
}

export default EditMemory;
