import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { BlogListPage } from './pages/BlogListPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { BlogEditorPage } from './pages/BlogEditorPage';
import { BookmarksPage } from './pages/BookmarksPage';
import { ToolsPage } from './pages/ToolsPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/blog" element={<BlogListPage />} />
        <Route path="/blog/editor" element={<BlogEditorPage />} />
        <Route path="/blog/editor/:id" element={<BlogEditorPage />} />
        <Route path="/blog/:slug" element={<BlogDetailPage />} />
        <Route path="/bookmarks" element={<BookmarksPage />} />
        <Route path="/tools" element={<ToolsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
