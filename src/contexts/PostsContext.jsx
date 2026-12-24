/**
 * src/contexts/PostsContext.jsx
 * 文章全局状态：初始化读取 mockAPI，提供新增 / 编辑 / 删除方法
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchPosts,
  createPost,
  updatePost,
  deletePost,
  isOffline as apiIsOffline,
} from '../api/blogApi';
import { sortPostsByDate } from '../utils/helpers';

const PostsContext = createContext(null);

export function PostsProvider({ children }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);

  /** 初始化 / 重新读取文章列表 */
  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const loaded = await fetchPosts();
      setPosts(sortPostsByDate(loaded || []));
      setOffline(apiIsOffline());
    } catch (err) {
      console.error('[PostsContext] 读取文章失败', err);
      setError(err.message || '读取文章失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  /** 新增文章：POST /posts，成功后放到列表最前 */
  const addPost = useCallback(async (postData) => {
    const created = await createPost(postData);
    // mockAPI 会把 id 转为字符串；本地兜底也返回带 id 的对象
    const newPost = { ...postData, ...(created || {}), id: String(created?.id ?? postData.id) };
    setPosts((prev) => sortPostsByDate([newPost, ...prev]));
    setOffline(apiIsOffline());
    return newPost;
  }, []);

  /** 编辑文章：PUT /posts/:id */
  const editPost = useCallback(async (id, postData) => {
    const updated = await updatePost(id, { ...postData, id: String(id) });
    const merged = { ...postData, ...(updated || {}), id: String(id) };
    setPosts((prev) =>
      sortPostsByDate(prev.map((item) => (String(item.id) === String(id) ? merged : item)))
    );
    setOffline(apiIsOffline());
    return merged;
  }, []);

  /** 删除文章：DELETE /posts/:id */
  const removePost = useCallback(async (id) => {
    await deletePost(id);
    setPosts((prev) => prev.filter((item) => String(item.id) !== String(id)));
    setOffline(apiIsOffline());
  }, []);

  /** 按 id 查找文章 */
  const getPostById = useCallback(
    (id) => posts.find((item) => String(item.id) === String(id)),
    [posts]
  );

  const value = useMemo(
    () => ({ posts, loading, error, offline, refresh, addPost, editPost, removePost, getPostById }),
    [posts, loading, error, offline, refresh, addPost, editPost, removePost, getPostById]
  );

  return <PostsContext.Provider value={value}>{children}</PostsContext.Provider>;
}

export function usePosts() {
  const ctx = useContext(PostsContext);
  if (!ctx) throw new Error('usePosts 必须在 PostsProvider 内部使用');
  return ctx;
}
