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

function hasAccessToken() {
  return !!localStorage.getItem("accessToken");
}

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
        {/* <Route path="/" element={<Login />} /> */}
        <Route path="/" element={<Profile />} />
        <Route path="/signup" element={<SignUp />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="/my-rooms" element={<MyRoomsPage />} />
        <Route path="/favorite-rooms" element={<FavoriteRoomsPage />} />
        <Route path="/archive" element={<ArchivePage />} />
        <Route path="/chats" element={<Chats />} />
        <Route path="/Chats" element={<Navigate to="/chats" replace />} />
        <Route path="/ai" element={<AIPage />} />
        <Route path="/roommate-search" element={<RoommateSearchPage />} />
        <Route path="/roommate-search/:id" element={<RoommateDetailPage />} />
        <Route path="/room-search" element={<RoomSearchPage />} />
        <Route path="/room-search/:id" element={<RoomDetails />} />
        <Route path="/create-property" element={<CreatePropertAd/>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;


