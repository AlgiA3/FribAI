// Sidebar.jsx
import React, { useContext } from "react";
import { dataContext } from "../Context/user_context";
import "./sidebar.css";

const Sidebar = ({ onClose }) => {
  const { history, loadConversationFromHistory, refreshHistory, startNewSession } = useContext(dataContext);

  const handleNewSession = () => {
    startNewSession();
    onClose();
  };

  const handleDelete = (sessionId) => {
    const storedHistory = JSON.parse(localStorage.getItem("chatHistory") || "[]");
    const updatedHistory = storedHistory.filter(
      (item) => item.sessionId !== sessionId
    );
    localStorage.setItem("chatHistory", JSON.stringify(updatedHistory));
    refreshHistory();
  };

  const handleSelectSession = (sessionId) => {
    loadConversationFromHistory(sessionId);
    onClose();
  };

  return (
    <div className="sidebar-overlay" onClick={onClose}>
      <div className="sidebar-container" onClick={(e) => e.stopPropagation()}>
        <div className="sidebar-header">
          <h2>
            Sesi <span>Percakapan</span>
          </h2>
          <button className="sidebar-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="sidebar-body">
            <button className="new-session-btn" onClick={handleNewSession}>
                + Sesi Baru
            </button>
            <div className="sidebar-sessions">
            {history.length === 0 ? (
                <p className="empty-history">Belum ada sesi</p>
            ) : (
                history.map((s) => (
                <div key={s.sessionId} className="session-item">
                    <p
                    className="session-title"
                    onClick={() => handleSelectSession(s.sessionId)}
                    >
                    {s.prompt?.slice(0, 50) || "Tanpa judul"}
                    </p>
                    <button
                    onClick={() => handleDelete(s.sessionId)}
                    className="delete-btn"
                    >
                    🗑
                    </button>
                </div>
                ))
            )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;