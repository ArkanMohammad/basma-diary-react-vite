import { Globe, Rainbow } from "lucide-react";
import "./MemoryCard.css";

/* Memory Card Component */
function MemoryCard({ memory }) {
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
        <span className="publicBadge">
          <Globe size={14} />
          Public
        </span>
      </div>

      {/* Card Content & Author Details */}
      <div className="cardBody">
        <div className="author">
          <span className="avatar">{memory.author.charAt(0)}</span>
          <small>{memory.author}</small>
        </div>
        <h3>{memory.title}</h3>
      </div>
    </article>
  );
}
export default MemoryCard;