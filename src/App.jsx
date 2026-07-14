import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Entrance/Login";
import SignUp from "./pages/Entrance/SignUp";
import Profile from "./pages/Profile/ProfilePage";
import MyRoomsPage from "./pages/Profile/MyRoomsPage/MyRoomsPage";
import FavoriteRoomsPage from "./pages/Profile/FavoriteRoomsPage/FavoriteRoomsPage";
import ArchivePage from "./pages/Profile/ArchivePage/ArchivePage";
import Chats from "./pages/Chat/ChatPage";
import AIPage from "./pages/AI/AIPage";
import RoommateSearchPage from "./pages/RoommateSearch/RoommateSearchPage";
import RoommateDetailPage from "./pages/RoommateSearch/RoommateDetailPage";
import RoomSearchPage from "./pages/RoomSearch/RoomSearchPage";
import RoomDetails from "./pages/RoomSearch/RoomDetails";
import CreatePropertAd from "./pages/Property/CreatePropertyPage";
import { hasAccessToken } from "./lib/api";

function ProtectedRoute({ children }) {
  if (!hasAccessToken()) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/my-rooms" element={<ProtectedRoute><MyRoomsPage /></ProtectedRoute>} />
        <Route path="/favorite-rooms" element={<ProtectedRoute><FavoriteRoomsPage /></ProtectedRoute>} />
        <Route path="/archive" element={<ProtectedRoute><ArchivePage /></ProtectedRoute>} />
        <Route path="/chats" element={<ProtectedRoute><Chats /></ProtectedRoute>} />
        <Route path="/Chats" element={<Navigate to="/chats" replace />} />
        <Route path="/ai" element={<ProtectedRoute><AIPage /></ProtectedRoute>} />
        <Route path="/roommate-search" element={<ProtectedRoute><RoommateSearchPage /></ProtectedRoute>} />
        <Route path="/roommate-search/:id" element={<ProtectedRoute><RoommateDetailPage /></ProtectedRoute>} />
        <Route path="/room-search" element={<ProtectedRoute><RoomSearchPage /></ProtectedRoute>} />
        <Route path="/room-search/:id" element={<ProtectedRoute><RoomDetails /></ProtectedRoute>} />
        <Route path="/create-property" element={<ProtectedRoute><CreatePropertAd /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;