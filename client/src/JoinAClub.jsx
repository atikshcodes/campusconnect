// src/JoinAClub.jsx
import { useEffect, useState } from "react";
import api from "./api";

export default function JoinAClub() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const token = localStorage.getItem("token");
  const rawUser = localStorage.getItem("user");
  const user = rawUser ? JSON.parse(rawUser) : null;

  useEffect(() => {
    loadRecruitingClubs();
    const handler = () => loadRecruitingClubs();
    window.addEventListener("recruitmentsUpdated", handler);
    window.addEventListener("clubsUpdated", handler);
    return () => {
      window.removeEventListener("recruitmentsUpdated", handler);
      window.removeEventListener("clubsUpdated", handler);
    };
  }, []);

  async function loadRecruitingClubs() {
    setLoading(true);
    setMsg("");
    try {
      const res = await api.fetchRecruitingClubs();
      const arr = Array.isArray(res) ? res : [];
      const seen = new Set();
      const dedup = [];
      for (const c of arr) {
        const id = c._id || c.id;
        if (!seen.has(String(id))) {
          seen.add(String(id));
          dedup.push(c);
        }
      }
      setClubs(dedup);
    } catch (err) {
      console.error("loadRecruitingClubs", err);
      setMsg("Could not load recruiting clubs");
    } finally {
      setLoading(false);
    }
  }
async function handleJoin(club) {
  setMsg("");

  if (!club.googleFormLink) {
    setMsg("This club has not provided a Google Form link yet.");
    return;
  }
  //Open form in a new tab
  window.open(club.googleFormLink, "_blank");
}

  return (
    <div style={{ maxWidth: 1000, margin: "20px auto", padding: 16 }}>
      <h1>Clubs Recruiting Now</h1>

      {loading && <div>Loading…</div>}
      {msg && <div style={{ marginBottom: 12, color: "orange" }}>{msg}</div>}
      {!loading && (!clubs || clubs.length === 0) && <p>No clubs currently recruiting.</p>}

      <div style={{ display: "grid", gap: 14 }}>
        {clubs.map((c) => {
          const cid = c._id || c.id;
          const alreadyMember = user && user.clubs && user.clubs.some((cl) => String(cl._id || cl) === String(cid));
          return (
            <div key={cid} style={{ padding: 14, border: "1px solid #eee", borderRadius: 8 }}>
              <h3>{c.name}</h3>
              <p>{c.description}</p>
              <div>
        <button
          onClick={() => handleJoin(c)}
          disabled={alreadyMember}
          style={{ padding: "10px 16px", marginTop: 6 }}
        >
          {alreadyMember
          ? "Already a Member"
          : c.googleFormLink
          ? "Open Google Form"
          : "Form Not Available"}
        </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
