import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Search from "./pages/Search.jsx";
import Browse from "./pages/Browse.jsx";
import Artist from "./pages/Artist.jsx";
import NowPlaying from "./pages/NowPlaying.jsx";
import Videos from "./pages/Videos.jsx";
import Library from "./pages/Library.jsx";
import LikedSongs from "./pages/LikedSongs.jsx";
import Stats from "./pages/Stats.jsx";
import SmartMixBuilder from "./pages/SmartMixBuilder.jsx";
import PlaylistDetail from "./pages/PlaylistDetail.jsx";
import Profile from "./pages/Profile.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import NotFound from "./pages/NotFound.jsx";

const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

// 15 pages. Login and Register have their own full screen layout; the rest share the main Layout.
export default function App() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register />} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<Search />} />
        <Route path="browse/:type/:value" element={<Browse />} />
        <Route path="artist/:name" element={<Artist />} />
        <Route path="now-playing" element={<NowPlaying />} />
        <Route path="videos" element={<Videos />} />
        <Route path="library" element={guard(<Library />)} />
        <Route path="liked" element={guard(<LikedSongs />)} />
        <Route path="stats" element={guard(<Stats />)} />
        <Route path="profile" element={guard(<Profile />)} />
        <Route path="smartmix/new" element={guard(<SmartMixBuilder />)} />
        <Route path="smartmix/:id/edit" element={guard(<SmartMixBuilder />)} />
        <Route path="playlist/:id" element={guard(<PlaylistDetail />)} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
